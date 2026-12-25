/* SHAM PRO — qibla compass */
import { $, toAr, icon, toast } from './util.js';
import { t, lang } from './i18n.js';
import { fetchPlace, cachedPlace } from './places.js';

/* مسافة القبلة: أرقام وفواصل حسب اللغة */
function kmText(km) {
  const n = Math.round(km);
  const s = Number.isFinite(n) ? n.toLocaleString(lang() === 'ar' ? 'ar-EG' : undefined) : '';
  return t('unit.km', { v: s });
}
import * as Geo from './geo.js';
import { qiblaBearing, distanceToKaaba } from './prayer.js';
import { declinationFor, fieldStrength } from './declination.js';
import { openSunCamera } from './suncam.js';

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

function dialSvg(bearing) {
  const ticks = TICKS.map((deg) => {
    const major = deg % 45 === 0;
    const len = major ? 4.6 : deg % 15 === 0 ? 3.6 : 2.6;
    return `<line class="d-tick${major ? ' major' : ''}" x1="100" y1="27.5" x2="100" y2="${27.5 + len}" transform="rotate(${deg} 100 100)"
      stroke-width="${major ? 0.75 : 0.38}" stroke-linecap="round"/>`;
  }).join('');

  const jewels = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 16;
    const x = (100 + 88.8 * Math.cos(a)).toFixed(2);
    const y = (100 + 88.8 * Math.sin(a)).toFixed(2);
    return `<circle class="d-jewel" cx="${x}" cy="${y}" r="${i % 4 === 0 ? 2.5 : 1.5}" fill-opacity="${i % 4 === 0 ? 1 : 0.65}"/>`;
  }).join('');

  return `
  <svg viewBox="0 0 200 200">
    <defs>
      <radialGradient id="dglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" style="stop-color:var(--dial-ink)" stop-opacity=".26"/>
        <stop offset=".55" style="stop-color:var(--dial-ink)" stop-opacity=".07"/>
        <stop offset="1" style="stop-color:var(--dial-ink)" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="djewel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style="stop-color:var(--jewel-a)"/><stop offset="1" style="stop-color:var(--jewel-b)"/>
      </linearGradient>
      <radialGradient id="dalign" cx="50%" cy="50%" r="50%">
        <stop offset="0" style="stop-color:var(--align-ring)" stop-opacity=".34"/>
        <stop offset=".6" style="stop-color:var(--align-ring)" stop-opacity=".12"/>
        <stop offset="1" style="stop-color:var(--align-ring)" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path class="d-marker" d="M100 3.5 l5.6 11.5 h-11.2 z" fill="var(--marker-ink)"/>
    <circle cx="100" cy="100" r="94" fill="url(#dglow)"/>
    <circle class="d-halo" cx="100" cy="100" r="94" fill="url(#dalign)"/>
    <circle class="d-ring" cx="100" cy="100" r="95" fill="none" stroke-width="1.6"/>
    <circle class="d-ring soft" cx="100" cy="100" r="88.8" fill="none" stroke-width="1"/>
    <g id="card" style="transform-origin:100px 100px">
    ${jewels}
    <circle class="d-ring soft" cx="100" cy="100" r="80" fill="none" stroke-width="1"/>
    <circle class="d-ring" cx="100" cy="100" r="72.5" fill="none" stroke-width="1"/>
    ${ticks}
    </g>
    <g id="needle" style="transform-origin:100px 100px; transform:rotate(${bearing}deg)">
      <line class="d-tail" x1="100" y1="100" x2="100" y2="145" stroke-width="1" stroke-linecap="round"/>
      <path class="d-tail" d="M100 150 l3.7 6.9 h-7.4 z"/>
      <line class="d-lit" x1="100" y1="100" x2="100" y2="41" stroke-width="2" stroke-linecap="round"/>
      <path class="d-lit" d="M100 31 l6.2 11.2 h-12.4 z"/>
    </g>
    <text class="d-card" data-angle="0" data-r="62.5" x="100" y="37.5" text-anchor="middle" font-size="6.6" font-family="Cairo, sans-serif" font-weight="600">${t('qibla.north')}</text>
    <text class="d-card sub" data-angle="180" data-r="68" x="100" y="168" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">${t('qibla.south')}</text>
    <text class="d-card sub" data-angle="270" data-r="62.5" x="37.5" y="102.2" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">${t('qibla.west')}</text>
    <text class="d-card sub" data-angle="90" data-r="62.5" x="162.5" y="102.2" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">${t('qibla.east')}</text>
    <circle cx="100" cy="100" r="16.9" fill="var(--hub-bg)" stroke-width="1"/>
    <circle class="d-hubring" cx="100" cy="100" r="16.9" fill="none" stroke-width="4.4" stroke-opacity=".22"/>
    <circle class="d-hubring" cx="100" cy="100" r="13.1" fill="none" stroke-width="1" stroke-opacity=".45"/>
    <g transform="translate(100 100)">
      <rect x="-6.5" y="-6.5" width="13" height="13" rx="1.2" fill="var(--hub-kaaba)" stroke="currentColor" stroke-width=".8" stroke-opacity=".9"/>
      <rect x="-6.5" y="-3.2" width="13" height="2.1" fill="currentColor" fill-opacity=".95"/>
      <rect x="1.2" y="1.8" width="2.8" height="4" fill="currentColor" fill-opacity=".9"/>
    </g>
  </svg>`;
}

const ARROW = `<svg viewBox="0 0 48 48" width="50" height="50" aria-hidden="true">
  <path d="M37 24a13 13 0 1 1-3.9-9.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M37.5 9.5v8.2h-8.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const rad = Math.PI / 180;
const wrap360b = (d) => ((d % 360) + 360) % 360;

function solarAzAlt(date, lat, lng) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * rad;
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const eps = (23.439 - 0.0000004 * n) * rad;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const H = (gmst * 15 + lng) * rad - ra;
  const latR = lat * rad;
  const alt = Math.asin(Math.sin(latR) * Math.sin(dec) + Math.cos(latR) * Math.cos(dec) * Math.cos(H));
  let az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(latR) - Math.sin(latR) * Math.cos(H)) / rad;
  az = (az + 360) % 360;
  return { az, alt: alt / rad };
}

/* موضع الشمس (NOAA) — دقة أفضل من ٠.١° بالزاوية */
export function solarPosition(date, lat, lng) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * rad;
  const C = Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T))
    + Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) + Math.sin(3 * Mr) * 0.000289;
  const omega = 125.04 - 1934.136 * T;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * rad);
  const sec = 21.448 - T * (46.815 + T * (0.00059 - T * 0.001813));
  const eps = (23 + (26 + sec / 60) / 60) + 0.00256 * Math.cos(omega * rad);
  const decl = Math.asin(Math.sin(eps * rad) * Math.sin(lambda * rad)) / rad;
  const y = Math.tan((eps * rad) / 2) ** 2;
  const eqTime = 4 / rad * (y * Math.sin(2 * L0 * rad) - 2 * e * Math.sin(Mr)
    + 4 * e * y * Math.sin(Mr) * Math.cos(2 * L0 * rad)
    - 0.5 * y * y * Math.sin(4 * L0 * rad) - 1.25 * e * e * Math.sin(2 * Mr));
  /* بالـUTC — مستقل عن توقيت الجهاز (كان ممكن يكون غلط ويزحف الشمس ساعة) */
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  let tst = (minutes + eqTime + 4 * lng) % 1440;
  if (tst < 0) tst += 1440;
  let H = tst / 4;
  H = H < 0 ? H + 180 : H - 180;
  const Hr = H * rad;
  const phi = lat * rad;
  const d = decl * rad;
  const cosZ = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(Hr);
  const zen = Math.acos(Math.min(1, Math.max(-1, cosZ)));
  const alt = 90 - zen / rad;
  const cosAz = (Math.sin(phi) * Math.cos(zen) - Math.sin(d)) / (Math.cos(phi) * Math.sin(zen));
  const azA = Math.acos(Math.min(1, Math.max(-1, cosAz))) / rad;
  const az = H > 0 ? (azA + 180) % 360 : (540 - azA) % 360;
  return { az: wrap360b(az), alt };
}

function qiblaSunMoment(lat, lng, bearing, now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const step = 60000;
  let prev = null;
  for (let m = 0; m <= 24 * 60; m++) {
    const t = new Date(day.getTime() + m * step);
    const { az, alt } = solarAzAlt(t, lat, lng);
    const diff = ((az - bearing + 540) % 360) - 180;
    if (prev && prev.alt > 0 && alt > 0 && prev.diff * diff <= 0 && Math.abs(prev.diff - diff) < 90) {
      const span = Math.abs(prev.diff) + Math.abs(diff) || 1;
      const frac = Math.abs(prev.diff) / span;
      return new Date(prev.t.getTime() + frac * step);
    }
    prev = { t, az, alt, diff };
  }
  return null;
}

export function render(root, state) {
  const loc0 = state.location;
  /* اسم المدينة/البلد بلغة الواجهة إذا عندنا نسخة مترجمة بالكاش (وإلا الاسم الأصلي) */
  let city = loc0.city;
  let country = loc0.country;
  if (lang() !== 'ar') {
    const hit = cachedPlace(loc0.lat, loc0.lng);
    if (hit) { city = hit.city || city; country = hit.country || country; }
    else {
      /* أول مرة: نجيب الاسم المترجم ونعيد رسم الصفحة مرة وحدة بس (بعدها صار بالكاش) */
      fetchPlace(loc0.lat, loc0.lng).then((v) => {
        if (v && lang() !== 'ar' && (location.hash || '').startsWith('#/qibla')) {
          try { render(root, state); } catch (e) { /* ignore */ }
        }
      }).catch(() => {});
    }
  }
  const source = loc0.source;
  let lat = state.location.lat;
  let lng = state.location.lng;
  let gpsAcc = Number.isFinite(state.location.acc) ? state.location.acc : null;
  let bearing = qiblaBearing(lat, lng);
  let km = distanceToKaaba(lat, lng);
  const fromGps = source === 'gps';
  const decl = declinationFor(lat, lng);
  const sunMoment = qiblaSunMoment(lat, lng, bearing);
  const sunText = sunMoment
    ? toAr(`${String(sunMoment.getHours()).padStart(2, '0')}:${String(sunMoment.getMinutes()).padStart(2, '0')}`)
    : '—';

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${t('qibla.title')}</h1>
        <div class="sub">${city}${country ? ' — ' + country : ''}</div>
      </div>
    </div>
    <div class="qibla-wrap">
      <div class="qibla-guide" id="qiblaGuide">
        <div class="guide-ico" id="guideIco">${ARROW}</div>
        <div class="guide-text" id="guideText">${t('qibla.turnRight')}</div>
      </div>

      <div class="dial no-compass" id="dial">${dialSvg(bearing)}</div>
      <button class="q-map-btn" id="qSunCamBtn">${icon('sun', 16)}<span>${t('qibla.sunCam')}</span></button>


      <div class="q-head">
        <div class="q-num" id="qHeading">${toAr(Math.round(bearing))}°</div>
        <div class="q-cap" id="qCap">${t('qibla.angle')}</div>
      </div>

      <div class="q-rows">
        <div class="q-row"><span>${t('qibla.angle')}</span><b>${toAr(bearing.toFixed(1))}°</b></div>
        <div class="q-row"><span>${t('qibla.distance')}</span><b>${kmText(km)}</b></div>
        <div class="q-row"><span>${t('qibla.sunHour')}</span><b>${sunText}</b></div>
        <div class="q-row"><span>${t('qibla.declination')}</span><b>${toAr(Math.abs(decl).toFixed(1))}° ${decl >= 0 ? t('qibla.eastOf') : t('qibla.westOf')}</b></div>
        <div class="q-row"><span>${t('qibla.accuracy')}</span><b id="qGpsAcc">${gpsAcc != null ? '±' + toAr(Math.round(gpsAcc)) + ' م' : t('qibla.unknown')}</b></div>
        <div class="q-row"><span>${t('qibla.sensors')}</span><b id="qSens">${t('qibla.measuring')}</b></div>
        <div class="q-row"><span>${t('qibla.country')}</span><b>${country || city}</b></div>
      </div>
      <div class="q-actions">
        <button class="q-refresh" id="qLocBtn" type="button">${icon('pin', 15)}<span>${t('qibla.updateLoc')}</span></button>
        <button class="q-refresh" id="qCalBtn" type="button">${icon('compass', 15)}<span>${t('qibla.calibrate')}</span></button>
      </div>

      <div class="q-cal" id="qCalSheet" hidden>
        <div class="q-cal-card">
          <div class="q-cal-title">${t('qibla.calibrate')}</div>
          <div class="q-cal-8">
            <svg viewBox="0 0 120 80" aria-hidden="true">
              <path class="cal-path" d="M60 40 C60 18 34 8 24 20 C12 34 24 58 60 40 C96 22 108 46 96 60 C84 72 60 62 60 40"
                fill="none" stroke-width="3" stroke-linecap="round"/>
              <circle class="cal-dot" r="4.6" cx="60" cy="40"/>
            </svg>
          </div>
          <div class="q-cal-text">${t('qibla.calText')}</div>
          <div class="q-cal-text sub">${t('qibla.calSub')}</div>
          <div class="q-cal-ring" id="qCalRing">${Array.from({ length: 12 }, () => '<i></i>').join('')}</div>
          <div class="q-cal-state" id="qCalState">${t('qibla.calZero')}</div>
          <div class="q-cal-btns">
            <button class="btn" id="qCalDone" type="button">${t('qibla.done')}</button>
            <button class="q-cal-close" id="qCalClose" type="button">${t('qibla.close')}</button>
          </div>
        </div>
      </div>

      <div class="qibla-meta" id="compassState">${t('qibla.compassOn')}</div>
      <button class="btn" id="compassBtn" style="margin-top:14px;display:none">${icon('compass', 18)} ${t('qibla.enableCompass')}</button>
      ${fromGps ? '' : `<div class="qibla-meta" style="margin-top:8px">
        ${t('qibla.fromSettings', { city })}
      </div>`}

      <div class="frame" style="margin-top:20px;padding:14px 16px;width:100%">
        <div class="small muted" style="line-height:1.9">
          ${t('qibla.howTo', { decl: toAr(Math.abs(decl).toFixed(1)), side: decl >= 0 ? t('qibla.eastOf') : t('qibla.westOf'), city })}
          ${t('qibla.coords', { lat: toAr('21.4225'), lng: toAr('39.8262') })}
          ${sunMoment ? t('qibla.sunNote', { time: sunText }) : ''}
        </div>
      </div>
    </div>
  `;

  const needle = $('#needle', root);
  const card = $('#card', root);
  const cardLabels = Array.from(root.querySelectorAll('.d-card'));
  const stateEl = $('#compassState', root);
  const dialEl = $('#dial', root);
  const guideEl = $('#qiblaGuide', root);
  const guideIco = $('#guideIco', root);
  const guideText = $('#guideText', root);
  const headEl = $('#qHeading', root);
  const capEl = $('#qCap', root);

  /* ---------- الموقع: دقة GPS + متابعة أثناء الحركة + تحديث يدوي ---------- */
  const accEl = $('#qGpsAcc', root);
  const sensEl = $('#qSens', root);
  const locBtn = $('#qLocBtn', root);
  const rowsEl = root.querySelector('.q-rows');
  const bearingRow = rowsEl ? rowsEl.querySelector('.q-row b') : null;
  const kmRow = rowsEl && rowsEl.children[1] ? rowsEl.children[1].querySelector('b') : null;

  const gpsWord = () => {
    if (gpsAcc == null) return t('qibla.unknown');
    return '±' + toAr(Math.round(gpsAcc)) + ' م';
  };

  const applyLocation = (nlat, nlng, acc) => {
    if (!Number.isFinite(nlat) || !Number.isFinite(nlng)) return;
    if (Math.abs(nlat - lat) < 1e-7 && Math.abs(nlng - lng) < 1e-7 && acc === gpsAcc) return;
    lat = nlat; lng = nlng;
    if (Number.isFinite(acc)) gpsAcc = acc;
    bearing = qiblaBearing(lat, lng);
    km = distanceToKaaba(lat, lng);
    if (bearingRow) bearingRow.textContent = toAr(bearing.toFixed(1)) + '°';
    if (kmRow) kmRow.textContent = kmText(km);
    if (accEl) accEl.textContent = gpsWord();
    paintTrust();
    paint();
  };

  /* القراءة عبر جسر الموقع الموحّد (نيتف أولًا) — وإذا رفض، شيت عربي فيه فعّل الموقع/الإعدادات/اختار مدينتك */
  const readLoc = (manual) => {
    if (readLoc.busy || document.querySelector('.sheet.on')) return;   /* طلب واحد بس، وبلا شي والشيت ظاهر */
    readLoc.busy = true;
    if (manual && locBtn) locBtn.classList.add('busy');
    Geo.fix().then((p) => {
      readLoc.busy = false;
      if (locBtn) locBtn.classList.remove('busy');
      applyLocation(p.lat, p.lng, p.acc);
      if (manual) toast('تم تحديث الموقع');
    }).catch((e) => {
      readLoc.busy = false;
      if (locBtn) locBtn.classList.remove('busy');
      Geo.blockedSheet({
        reason: (e && e.error) || 'failed',
        headline: 'ما قدرنا نحدد موقعك عشان نحسب القبلة.',
        onFix: (p) => applyLocation(p.lat, p.lng, p.acc),
        onCity: (c) => {
          applyLocation(Number(c.lat), Number(c.lng), null);
          toast('القبلة محسوبة من مركز ' + c.city);
        },
      });
    });
  };

  /* ما في متابعة تلقائية للموقع (watchPosition): طلب واحد بس لما يضغط المستخدم.
     المتابعة المستمرة كانت تعيد الرسم والقراءة كل شوية وتعمل رجفة، وخصوصاً لما الإذن مرفوض. */
  if (locBtn) {
    locBtn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); readLoc(true); });
  }

  /* ---------- المعايرة: تغطية حقيقية للدائرة (١٢ قطاع) + إعادة تشغيل الحساس ---------- */
  const calEl = $('#qCalSheet', root);
  const calBtn = $('#qCalBtn', root);
  const calState = $('#qCalState', root);
  const calRing = $('#qCalRing', root);
  const calDoneBtn = $('#qCalDone', root);
  const calCloseBtn = $('#qCalClose', root);

  const paintCal = () => {
    if (!calEl || !calState) return;
    const n = S.calSeen.length;
    if (calRing) {
      Array.from(calRing.children).forEach((el, i) => el.classList.toggle('on', S.calSeen.includes(i)));
    }
    if (n >= 11) calState.textContent = 'تمت المعايرة — الحساسات رجعت من جديد';
    else if (n === 0) calState.textContent = '٠ / ١٢ — لسا ما بلشنا';
    else calState.textContent = `${toAr(n)} / ١٢ — كمّل اللف ببطء`;
    if (calDoneBtn) calDoneBtn.disabled = n < 11;
  };

  const noteCoverage = () => {
    if (!S.calOn || S.true0 == null) return;
    const b = Math.floor(wrap360(S.true0) / 30);
    if (!S.calSeen.includes(b)) {
      S.calSeen.push(b);
      paintCal();
      if (S.calSeen.length === 11) {
        /* المعايرة الحقيقية: نطلب من النيتف يعيد معايرة الحساس، وبعدها نعيد التشغيل */
        try { if (bridge && typeof bridge.compassCalibrate === 'function') bridge.compassCalibrate(); } catch (e) { /* ignore */ }
        S.deltas = [];
        S.lastGood = null;
        S.needle = null;
        try {
          if (bridge && typeof bridge.compassStop === 'function') bridge.compassStop();
          if (bridge && typeof bridge.compassStart === 'function') bridge.compassStart();
        } catch (e) { /* ignore */ }
        S.disp = null;
        if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
      }
    }
  };

  const openCal = (ev) => {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    if (!calEl) return;
    S.calSeen = [];
    S.calOn = true;
    calEl.hidden = false;
    paintCal();
  };

  const closeCal = (ev) => {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    if (!calEl) return;
    S.calOn = false;
    calEl.hidden = true;
  };

  if (calBtn) calBtn.addEventListener('click', openCal);
  if (calCloseBtn) calCloseBtn.addEventListener('click', closeCal);
  if (calDoneBtn) calDoneBtn.addEventListener('click', (ev) => {
    if (S.calSeen.length >= 11) { S.calSeen = []; closeCal(ev); toast('تمت المعايرة'); }
  });

  /* أول ما تفتح الشاشة: نجيب قراءة GPS حقيقية (مع الدقة) حتى لو الموقع محفوظ من قبل */
  if (fromGps || gpsAcc == null) setTimeout(() => { if (gpsAcc == null) readLoc(false); }, 350);

  const wrap180 = (d) => ((d + 540) % 360) - 180;
  const wrap360 = (d) => ((d % 360) + 360) % 360;

  const sunBtn = $('#qSunCamBtn', root);
  if (sunBtn) {
    sunBtn.setAttribute('type', 'button');
    sunBtn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      try {
        openSunCamera({ lat, lng, bearing, city });
      } catch (e) {
        try { toast('الكاميرا ما فتحت'); } catch (e2) { /* ignore */ }
      }
    });
  }


  /* اتجاه أعلى الشاشة (portrait/landscape) — أندرويد بيبعت alpha نسبةً لاتجاه الجهاز الطبيعي */
  const screenAngle = () => {
    try {
      const o = window.screen && window.screen.orientation;
      if (o && typeof o.angle === 'number') return o.angle;
      if (typeof window.orientation === 'number') return wrap360(window.orientation);
    } catch (e) { /* ignore */ }
    return 0;
  };

  const S = {
    src: 'none',        // bridge | do | ios | none
    raw: null,          // قراءة الحساس كما هي (بلا انحراف وبلا تصفير)
    true0: null,        // بعد الانحراف المغناطيسي وقبل التصفير
    disp: null,         // المعروض = true0 + التصفير، منعّم زمنياً
    needle: null,       // زاوية الإبرة متراكمة (unwrap — بلا لفّة عكسية)
    lastAt: 0,
    lastBridgeT: 0,
    deltas: [],
    accClass: null,     // 0..3 من الجسر النيتف
    accDeg: null,       // درجات (iOS) أو تقدير من الاهتزاز
    unreliable: false,  // acc=0 من النظام
    lastGood: null,     // آخر زاوية معقولة — منضل عليها وقت الدقة الضعيفة
    waiting: false,     // الجسر موجود وما بعت بعد: «جارٍ تحديد الاتجاه» بلا مؤقّت
    webOff: false,      // الجسر هو المصدر — مستشعر الويب ممنوع نهائياً
    useAim: false,      // نستعمل محور الكاميرا (−Z) بدل الحد الأعلى
    aligned: false,
    lastSide: null,
    mag: null,          // شدة المجال المغناطيسي µT من الجسر (اختياري)
    dist: false,        // الجسر قال تشويش (اختياري)
    calOn: false,       // نافذة المعايرة مفتوحة
    calSeen: [],        // قطاعات الاتجاه اللي مرقنا عليها أثناء المعايرة
  };

  /* الزاوية اللي بتنعرض: عدد صحيح دايماناً بين ٠ و٣٥٩ — بلا تراكم وبلا ٣٦٠ */
  const shownDeg = (a) => {
    const n = Number.isFinite(a) ? a : 0;
    return ((Math.round(n) % 360) + 360) % 360;
  };

  const ACC_WORD = { high: 'دقة عالية', mid: 'دقة متوسطة', low: 'دقة ضعيفة' };

  const accLevel = () => {
    if (S.accClass != null) {
      if (S.accClass >= 3) return 'high';
      if (S.accClass === 2) return 'mid';
      return 'low';
    }
    let a = S.accDeg;
    if (a == null && S.deltas.length >= 8) {
      const mean = S.deltas.reduce((x, y) => x + y, 0) / S.deltas.length;
      a = Math.max(3, mean * 2.5);
    }
    if (a == null) return null;
    if (a <= 10) return 'high';
    if (a <= 20) return 'mid';
    return 'low';
  };

  const accWord = () => {
    const l = accLevel();
    return l ? ` · ${ACC_WORD[l]}` : '';
  };

  /* ---------- الاتجاه: محور الكاميرا (−Z) أو الحد الأعلى، حسب وضع الإمساك ---------- */
  const bearingOf = (e, n) => {
    const b = Math.atan2(e, n) / rad;
    return Number.isFinite(b) ? wrap360(b) : null;
  };

  /* X, Y, Z: محاور الجهاز معبّرة بالإحداثيات العالمية (شرق، شمال، فوق) */
  const headingFromAxes = (X, Y, Z, ang) => {
    const neg = (v) => [-v[0], -v[1], -v[2]];
    const top = ang === 90 ? neg(X) : ang === 180 ? neg(Y) : ang === 270 ? X : Y;
    const bTop = bearingOf(top[0], top[1]);
    const bAim = bearingOf(-Z[0], -Z[1]);
    const zh = Math.hypot(Z[0], Z[1]);          /* مسقط محور الكاميرا على الأفق: ٠ مسطّح، ١ عمودي */
    /* هايستيريسيس ±٥° حول ٤٥° حتى ما يرفرف بين الطريقتين */
    if (!S.useAim && zh > Math.sin(50 * rad)) S.useAim = true;
    else if (S.useAim && zh < Math.sin(40 * rad)) S.useAim = false;
    const b = S.useAim ? bAim : bTop;
    if (b == null) return S.useAim ? bTop : bAim;
    return b;
  };

  /* مصفوفة الدوران من alpha/beta/gamma (Rz·Rx·Ry) — نفس قاعدة النيتف */
  const axesFromEuler = (alpha, beta, gamma) => {
    const a = alpha * rad;
    const b = beta * rad;
    const g = gamma * rad;
    const ca = Math.cos(a); const sa = Math.sin(a);
    const cb = Math.cos(b); const sb = Math.sin(b);
    const cg = Math.cos(g); const sg = Math.sin(g);
    /* R = Rz(a)·Rx(b)·Ry(g) — الأعمدة هي محاور الجهاز بالإحداثيات العالمية */
    const Ry = [[cg, 0, sg], [0, 1, 0], [-sg, 0, cg]];
    const Rx = [[1, 0, 0], [0, cb, -sb], [0, sb, cb]];
    const Rz = [[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]];
    const mul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((sum, _, k) => sum + row[k] * B[k][j], 0)));
    const R = mul(mul(Rz, Rx), Ry);
    return [[R[0][0], R[1][0], R[2][0]], [R[0][1], R[1][1], R[2][1]], [R[0][2], R[1][2], R[2][2]]];
  };

  /* ---------- كشف اضطراب المجال: شدة µT من الجسر مقابل WMM للموقع نفسه ---------- */
  const fieldBad = () => {
    if (S.dist) return true;
    if (S.mag == null) return false;
    const expect = fieldStrength(lat, lng);   /* µT من نموذج WMM-2025 */
    if (!Number.isFinite(expect) || expect <= 0) return false;
    return S.mag < expect * 0.65 || S.mag > expect * 1.6;
  };

  /* ---------- نظام الثقة: كلمات حقيقية، بلا نسبة مئوية ---------- */
  const sensState = () => {
    const l = accLevel();
    if (S.src === 'none' && !bridge) return 'unavailable';
    if (S.unreliable || fieldBad() || l === 'low') return 'bad';
    if (l === 'mid') return 'mid';
    if (l === 'high') return 'good';
    return 'wait';
  };

  const SENS_WORD = { good: 'مستقرة', mid: 'متوسطة', bad: 'تشويش مغناطيسي', unavailable: 'غير متوفرة', wait: t('qibla.measuring') };

  const paintTrust = () => {
    if (!sensEl) return;
    const st = sensState();
    sensEl.textContent = SENS_WORD[st];
    sensEl.classList.toggle('warn', st === 'bad' || st === 'unavailable');
    if (calEl) paintCal();
  };

  const setWaiting = () => {
    if (S.aligned) {
      S.aligned = false;
      dialEl.classList.remove('aligned');
      stateEl.classList.remove('aligned');
      guideEl.classList.remove('aligned');
    }
    dialEl.classList.add('no-compass');
    guideEl.classList.add('no-compass');
    guideText.textContent = '';
    headEl.textContent = '';
    capEl.textContent = 'جارٍ تحديد الاتجاه';
    stateEl.textContent = '';
  };

  const paint = () => {
    if (S.disp == null) { if (S.waiting) setWaiting(); return; }
    if (S.unreliable && S.lastGood != null) {
      /* دقة منخفضة: ما منطلع رسالة ولا بادج — بيلف بسلاسة على آخر قراءة معقولة */
      S.disp = wrap360(S.disp == null ? S.lastGood : S.disp);
    }
    dialEl.classList.remove('no-compass');
    guideEl.classList.remove('no-compass');
    const target = wrap360(bearing - S.disp);
    if (S.needle == null) S.needle = target;
    else S.needle += wrap180(target - S.needle);
    needle.style.transform = `rotate(${S.needle}deg)`;
    if (card) card.style.transform = `rotate(${-S.disp}deg)`;
    cardLabels.forEach((el) => {
      const a = ((Number(el.dataset.angle) - S.disp) * Math.PI) / 180;
      const r = Number(el.dataset.r);
      el.setAttribute('x', (100 + r * Math.sin(a)).toFixed(2));
      el.setAttribute('y', (100 - r * Math.cos(a) + 2.2).toFixed(2));
    });
    headEl.textContent = `${toAr(shownDeg(S.disp))}°`;
    capEl.textContent = 'اتجاه الجهاز';

    const off = wrap180(wrap360(target));   /* «أنت على القبلة» من الزاوية الملتفّة */
    if (!S.aligned && Math.abs(off) <= 3) { S.aligned = true; setAligned(true); }
    else if (S.aligned && Math.abs(off) > 6) { S.aligned = false; setAligned(false); }
    if (!S.aligned) {
      setGuide(off > 0 ? 'right' : 'left');
      const st = sensState();
      const gpsPart = gpsAcc != null && gpsAcc > 50
        ? ' · الموقع غير دقيق — انتظر تحسين تحديد الموقع'
        : '';
      let trust;
      if (st === 'bad') trust = 'تشويش مغناطيسي — لا تعتمد على الاتجاه الحالي · ابعد الهاتف عن المعادن والمغناطيس';
      else if (st === 'mid') trust = `قراءة متوسطة — يُصح بالمعايرة · اتجاه الجهاز ${toAr(shownDeg(S.disp))}°`;
      else trust = `الاتجاه متاح · اتجاه الجهاز ${toAr(shownDeg(S.disp))}°${accWord()}`;
      stateEl.textContent = trust + gpsPart;
    }
    paintTrust();
    noteCoverage();
  };

  const setGuide = (side) => {
    if (S.aligned || side === S.lastSide) return;
    S.lastSide = side;
    guideEl.classList.toggle('left', side === 'left');
    guideText.textContent = side === 'left' ? t('qibla.turnLeft') : t('qibla.turnRight');
  };

  const setAligned = (on) => {
    dialEl.classList.toggle('aligned', on);
    stateEl.classList.toggle('aligned', on);
    guideEl.classList.toggle('aligned', on);
    if (on) {
      guideIco.innerHTML = icon('check', 30);
      guideText.textContent = t('qibla.aligned');
      stateEl.textContent = t('qibla.aligned') + ' ✓';
      if (navigator.vibrate) navigator.vibrate(55);
    } else {
      guideIco.innerHTML = ARROW;
      S.lastSide = null;
      stateEl.textContent = `البوصلة تعمل — اتجاه الجهاز ${toAr(shownDeg(S.disp || 0))}°${accWord()}`;
    }
  };

  /* لا بوصلة: ما منعرض إبرة كاذبة — بنعطي الزاوية الرقمية ووضع يدوي */
  const noCompass = (why) => {
    dialEl.classList.add('no-compass');
    guideEl.classList.add('no-compass');
    stateEl.textContent = why || t('qibla.noCompassWhy');
    guideText.textContent = t('qibla.noCompass');
  };

  let settleTimer = null;
  const scheduleSettle = () => {
    clearTimeout(settleTimer);
    /* كاميرا الشمس ما بتنسكّر عند إعادة رسم نفس الشاشة — بس عند تنقّل حقيقي */
    const h = (location.hash || '#/').replace(/^#\/?/, '').split('/')[0];
    if (h !== 'qibla' && typeof window.__closeSunCam === 'function') window.__closeSunCam();
    settleTimer = setTimeout(() => {
      if (S.disp == null) return;
      S.disp = S.true0 == null ? S.disp : wrap360(S.true0);
      paint();
    }, 400);
  };

  /* h: زاوية أعلى الجهاز. northIsTrue=true يعني جاية أصلاً من الشمال الحقيقي (iOS أو الجسر) */
  const feed = (h, at, northIsTrue, accClass, accDeg) => {
    if (!Number.isFinite(h)) return;
    h = wrap360(h);
    if (accClass != null) S.accClass = accClass;
    if (accDeg != null) S.accDeg = accDeg;
    if (accClass != null) S.unreliable = accClass <= 0;
    else if (accDeg != null && accDeg < 0) S.unreliable = true;

    const true0 = wrap360(h + (northIsTrue ? 0 : decl));
    const hh = true0;

    const dt = S.lastAt ? at - S.lastAt : 0;
    const delta = S.disp == null ? 0 : wrap180(hh - S.disp);
    if (dt > 0 && dt < 500) {
      S.deltas.push(Math.abs(delta));
      if (S.deltas.length > 14) S.deltas.shift();
    }
    const rate = dt > 0 ? (Math.abs(delta) / dt) * 1000 : 0;

    S.raw = h;
    S.true0 = true0;
    if (!S.unreliable) S.lastGood = hh;
    S.lastAt = at;

    if (S.disp == null || dt <= 0 || rate > 600) {
      /* أول قراءة، أو قفزة غير معقولة (تشويش/إعادة التقاط) → نعيد التأسيس عليها فوراً */
      S.disp = wrap360(hh);
    } else {
      /* تنعيم زمني: τ قصير وقت اللف، طويل وقت الثبات — مستقل عن معدل الأحداث */
      const tau = rate > 40 ? 70 : 220;
      const k = 1 - Math.exp(-dt / tau);
      S.disp = wrap360(S.disp + k * wrap180(hh - S.disp));
    }
    paint();
    scheduleSettle();
  };

  /* ---------- المصدر ١: الجسر النيتف ---------- */
  const bridge = (() => {
    const n = window.ShamNative;
    if (!n) return null;
    /* العقد بيسمح بالشكلين: خاصية أو دالة (بعض نسخ الـAPK بتلفّها بدوال) */
    const v = Number(typeof n.compassVersion === 'function' ? n.compassVersion() : n.compassVersion);
    if (!Number.isFinite(v) || v < 1) return null;
    const cs = typeof n.compassSupported === 'function' ? n.compassSupported() : n.compassSupported;
    if (cs === false) return null;
    return n;
  })();

  const onBridge = (payload) => {
    let m = payload;
    if (typeof m === 'string') {
      try { m = JSON.parse(m); } catch (e) { return; }
    }
    if (!m || typeof m !== 'object') return;
    const t = Number(m.t);
    const at = Number.isFinite(t) ? t : Date.now();
    if (S.lastBridgeT && at <= S.lastBridgeT) return;

    /* العقد ٢: مصفوفة الدوران (٩ أرقام، صفوف: شرق/شمال/فوق، بعد remap دوران الشاشة) */
    let h = null;
    let northTrue = m.north === 'true';
    const M = Array.isArray(m.m) && m.m.length === 9 ? m.m.map(Number) : null;
    if (M && M.every((v) => Number.isFinite(v))) {
      const X = [M[0], M[3], M[6]];
      const Y = [M[1], M[4], M[7]];
      const Z = [M[2], M[5], M[8]];
      h = headingFromAxes(X, Y, Z, 0);       /* النيتف بيعمل remap لدوران الشاشة قبل ما يبعت */
      northTrue = false;                      /* المصفوفة مغناطيسية: الويب بيضيف الانحراف */
    } else {
      const hRaw = Number(m.h);
      if (!Number.isFinite(hRaw)) return;
      h = wrap360(hRaw);   /* عقد ١: لو وصل رقم متراكم (٨٧٠ مثلاً) بينلتف لـ٠-٣٦٠ */
    }
    if (h == null) return;
    S.lastBridgeT = at;
    S.src = 'bridge';
    const mg = Number(m.mag);
    if (Number.isFinite(mg) && mg > 0) S.mag = mg;
    if (typeof m.dist === 'boolean') S.dist = m.dist;
    S.waiting = false;
    if (!S.webOff) stopWeb();
    const acc = Number(m.acc);
    feed(h, at, northTrue, Number.isFinite(acc) ? acc : null, null);
  };

  const startBridge = () => {
    /* الجسر هو المصدر الوحيد: بلا مؤقّت وبلا fallback — بنستنى أول قراءة */
    S.webOff = true;
    S.waiting = true;
    window.ShamCompass = onBridge;
    paint();
    try { if (typeof bridge.compassStart === 'function') bridge.compassStart(); } catch (e) { /* ignore */ }
  };

  /* ---------- المصدر ٢ و٣: مستشعرات الويب ---------- */
  const stopWeb = () => {
    S.webOff = true;
    window.removeEventListener('deviceorientationabsolute', onOrient, true);
    window.removeEventListener('deviceorientation', onOrient, true);
    if (aosSensor) { try { aosSensor.stop(); } catch (e) { /* ignore */ } aosSensor = null; }
  };

  let relSeen = 0;
  const onOrient = (e) => {
    if (S.webOff || S.src === 'bridge' || S.src === 'ios') return;
    if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) {
      S.src = 'ios';
      feed(wrap360(e.webkitCompassHeading + screenAngle()), performance.now(), true, null,
        typeof e.webkitCompassAccuracy === 'number' ? e.webkitCompassAccuracy : null);
      return;
    }
    const abs = e.absolute || e.type === 'deviceorientationabsolute';
    if (!abs || typeof e.alpha !== 'number') {
      /* alpha نسبي: ما بيكفي لاتجاه مطلق — ما منعطي إبرة كاذبة */
      relSeen++;
      if (S.disp == null && relSeen >= 2) noCompass(t('qibla.noCompassRel'));
      return;
    }
    S.src = 'do';
    const ax = axesFromEuler(e.alpha, typeof e.beta === 'number' ? e.beta : 0, typeof e.gamma === 'number' ? e.gamma : 0);
    const h = headingFromAxes(ax[0], ax[1], ax[2], screenAngle());
    if (h != null) feed(h, performance.now(), false, null, null);
  };

  /* آخر خيار: AbsoluteOrientationSensor — ما منستعمله إلا إذا ما في جسر ولا deviceorientationabsolute */
  let aosSensor = null;
  const tryAOS = () => {
    if (typeof window.AbsoluteOrientationSensor === 'undefined') return false;
    try {
      const sensor = new window.AbsoluteOrientationSensor({ frequency: 30 });
      let got = false;
      sensor.onreading = () => {
        const q = sensor.quaternion;
        const yaw = Math.atan2(2 * (q[0] * q[1] + q[3] * q[2]), 1 - 2 * (q[1] * q[1] + q[2] * q[2]));
        got = true;
        S.src = 'aos';
        feed(wrap360(360 - (yaw * 180) / Math.PI + screenAngle()), performance.now(), false, null, null);
      };
      sensor.onerror = () => { try { sensor.stop(); } catch (e) { /* ignore */ } };
      sensor.start();
      aosSensor = sensor;
      return got;
    } catch (e) { return false; }
  };

  const startWeb = () => {
    if (S.webOff || bridge) return;   /* الجسر موجود؟ ما في مستشعر ويب نهائياً */
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    setTimeout(() => {
      if (S.disp != null) return;
      tryAOS();
      setTimeout(() => {
        if (S.disp == null && !dialEl.classList.contains('no-compass')) {
          noCompass('لا يصل مستشعر بوصلة من هذا الجهاز');
        }
      }, 1600);
    }, 2000);
  };

  const onOrientChange = () => { if (S.disp != null) paint(); };
  window.addEventListener('orientationchange', onOrientChange);
  try {
    if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
      window.screen.orientation.addEventListener('change', onOrientChange);
    }
  } catch (e) { /* ignore */ }

  /* ---------- التشغيل ---------- */
  const btn = $('#compassBtn', root);

  const start = async () => {
    if (bridge) { startBridge(); return; }
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          noCompass('اسمح بالوصول إلى البوصلة لتشتغل');
          if (btn) btn.style.display = '';
          return;
        }
      }
      startWeb();
    } catch (err) {
      noCompass('تعذّر تشغيل البوصلة');
      if (btn) btn.style.display = '';
    }
  };

  if (btn) btn.addEventListener('click', () => { btn.style.display = 'none'; start(); });

  start();

  window.__screenCleanup = () => {
    window.removeEventListener('deviceorientationabsolute', onOrient, true);
    window.removeEventListener('deviceorientation', onOrient, true);
    window.removeEventListener('orientationchange', onOrientChange);
    try {
      if (window.screen && window.screen.orientation && window.screen.orientation.removeEventListener) {
        window.screen.orientation.removeEventListener('change', onOrientChange);
      }
    } catch (e) { /* ignore */ }
    clearTimeout(settleTimer);
    /* ما في watch للموقع بعد اليوم — بس نأكد إنو ما ضل ولا واحد شغال */
    try { if (typeof navigator !== 'undefined' && navigator.geolocation && typeof navigator.geolocation.clearWatch === 'function') navigator.geolocation.clearWatch(0); } catch (e) { /* ignore */ }
    if (bridge) { try { if (typeof bridge.compassStop === 'function') bridge.compassStop(); } catch (e) { /* ignore */ } }
    if (aosSensor) { try { aosSensor.stop(); } catch (e) { /* ignore */ } }
    try { delete window.ShamCompass; } catch (e) { window.ShamCompass = undefined; }
  };
}
