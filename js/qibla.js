/* SHAM PRO — qibla compass */
import { $, toAr, icon, toast } from './util.js';
import { qiblaBearing, distanceToKaaba } from './prayer.js';
import { declinationFor } from './declination.js';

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
    <g id="needle" style="transform-origin:100px 100px; transform:rotate(${bearing}deg)">
      <line class="d-tail" x1="100" y1="100" x2="100" y2="145" stroke-width="1" stroke-linecap="round"/>
      <path class="d-tail" d="M100 150 l3.7 6.9 h-7.4 z"/>
      <line class="d-lit" x1="100" y1="100" x2="100" y2="41" stroke-width="2" stroke-linecap="round"/>
      <path class="d-lit" d="M100 31 l6.2 11.2 h-12.4 z"/>
    </g>
    </g>
    <text class="d-card" data-angle="0" data-r="62.5" x="100" y="37.5" text-anchor="middle" font-size="6.6" font-family="Cairo, sans-serif" font-weight="600">شمال</text>
    <text class="d-card sub" data-angle="180" data-r="68" x="100" y="168" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">جنوب</text>
    <text class="d-card sub" data-angle="270" data-r="62.5" x="37.5" y="102.2" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">غرب</text>
    <text class="d-card sub" data-angle="90" data-r="62.5" x="162.5" y="102.2" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">شرق</text>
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
  const { lat, lng, city, country, source } = state.location;
  const bearing = qiblaBearing(lat, lng);
  const km = distanceToKaaba(lat, lng);
  const fromGps = source === 'gps';
  const decl = declinationFor(lat, lng);
  const sunMoment = qiblaSunMoment(lat, lng, bearing);
  const sunText = sunMoment
    ? toAr(`${String(sunMoment.getHours()).padStart(2, '0')}:${String(sunMoment.getMinutes()).padStart(2, '0')}`)
    : '—';

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>القبلة</h1>
        <div class="sub">${city}${country ? ' — ' + country : ''}</div>
      </div>
    </div>
    <div class="qibla-wrap">
      <div class="qibla-guide" id="qiblaGuide">
        <div class="guide-ico" id="guideIco">${ARROW}</div>
        <div class="guide-text" id="guideText">لف يمين</div>
      </div>

      <div class="dial" id="dial">${dialSvg(bearing)}</div>

      <div class="q-head">
        <div class="q-num" id="qHeading">${toAr(Math.round(bearing))}°</div>
        <div class="q-cap" id="qCap">زاوية القبلة</div>
      </div>

      <div class="q-rows">
        <div class="q-row"><span>زاوية القبلة</span><b>${toAr(bearing.toFixed(1))}°</b></div>
        <div class="q-row"><span>مسافة القبلة</span><b>${toAr(Math.round(km).toLocaleString('en-US').replace(/,/g, '٬'))} كم</b></div>
        <div class="q-row"><span>ساعة القبلة</span><b>${sunText}</b></div>
        <div class="q-row"><span>الانحراف المغناطيسي</span><b>${toAr(Math.abs(decl).toFixed(1))}° ${decl >= 0 ? 'شرقًا' : 'غربًا'}</b></div>
        <div class="q-row"><span>الدولة</span><b>${country || city}</b></div>
      </div>

      <div class="qibla-meta" id="compassState">جارٍ تشغيل البوصلة…</div>
      <div class="calib-note" id="calNote">حرّك الهاتف على شكل رقم ٨ لمعايرة البوصلة</div>
      <button class="btn" id="compassBtn" style="margin-top:14px;display:none">${icon('compass', 18)} تفعيل البوصلة</button>
      ${fromGps ? '' : `<div class="qibla-meta" style="margin-top:8px">
        الموقع من إعداداتك (${city})، لا من مستشعر الهاتف — لتحديد موقعك الحقيقي اسمح بالوصول إلى الموقع أو اختر مدينتك من «المزيد».
      </div>`}

      <div class="frame" style="margin-top:20px;padding:14px 16px;width:100%">
        <div class="small muted" style="line-height:1.9">
          وجّه هاتفك أفقيًا على راحة يدك بعيدًا عن المعادن، ثم دوّره حتى يشير السهم إلى الأعلى.
          الشمال في القرص هو الشمال الحقيقي، ويُضاف الانحراف المغناطيسي (${toAr(Math.abs(decl).toFixed(1))}° ${decl >= 0 ? 'شرقًا' : 'غربًا'} في ${city}) تلقائيًا إلى قراءة المستشعر.
          الزاوية محسوبة من إحداثيات موقعك إلى الكعبة (${toAr('21.4225')}° شمالًا، ${toAr('39.8262')}° شرقًا).
          ${sunMoment ? `ووقت ساعة القبلة اليوم ${sunText} — تكون الشمس فيه في اتجاه القبلة، فتحقّق من ظلّك.` : ''}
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
  const calEl = $('#calNote', root);

  const wrap180 = (d) => ((d + 540) % 360) - 180;
  const wrap360 = (d) => ((d % 360) + 360) % 360;

  let magHeading = null;     // smoothed heading relative to magnetic north
  let trueHeading = null;    // magnetic + declination
  let lastRaw = null;
  let lastAt = 0;
  let deltas = [];
  let aligned = false;
  let lastSide = null;
  let eventHeadingAt = 0;
  let aosOk = false;
  let aosHeading = null;

  const paint = () => {
    if (trueHeading == null) return;
    const angle = wrap360(bearing - trueHeading);
    needle.style.transform = `rotate(${angle}deg)`;
    if (card) card.style.transform = `rotate(${-trueHeading}deg)`;
    // the words ride the dial but stay upright: place each one on its own
    // bearing instead of rotating it with the card
    cardLabels.forEach((el) => {
      const a = ((Number(el.dataset.angle) - trueHeading) * Math.PI) / 180;
      const r = Number(el.dataset.r);
      el.setAttribute('x', (100 + r * Math.sin(a)).toFixed(2));
      el.setAttribute('y', (100 - r * Math.cos(a) + 2.2).toFixed(2));
    });
    headEl.textContent = `${toAr(Math.round(trueHeading))}°`;
    capEl.textContent = 'اتجاه الجهاز';

    const off = wrap180(angle);
    if (!aligned && Math.abs(off) <= 3) { aligned = true; setAligned(true); }
    else if (aligned && Math.abs(off) > 6) { aligned = false; setAligned(false); }
    if (!aligned) {
      setGuide(off > 0 ? 'right' : 'left');
      stateEl.textContent = `البوصلة تعمل — اتجاه الجهاز ${toAr(Math.round(trueHeading))}°`;
    }
  };

  const setGuide = (side) => {
    if (aligned || side === lastSide) return;
    lastSide = side;
    guideEl.classList.toggle('left', side === 'left');
    guideText.textContent = side === 'left' ? 'لف يسار' : 'لف يمين';
  };

  const setAligned = (on) => {
    dialEl.classList.toggle('aligned', on);
    stateEl.classList.toggle('aligned', on);
    guideEl.classList.toggle('aligned', on);
    if (on) {
      guideIco.innerHTML = icon('check', 30);
      guideText.textContent = 'أنت على القبلة';
      stateEl.textContent = 'أنت على القبلة ✓';
      if (navigator.vibrate) navigator.vibrate(55);
    } else {
      guideIco.innerHTML = ARROW;
      lastSide = null;
      stateEl.textContent = `البوصلة تعمل — اتجاه الجهاز ${toAr(Math.round(trueHeading))}°`;
    }
  };

  // one shared intake: magnetic heading in degrees, plus the sample time
  const feed = (magnetic, at) => {
    if (!Number.isFinite(magnetic)) return;
    if (lastAt) {
      const dt = at - lastAt;
      const jump = Math.abs(wrap180(magnetic - lastRaw));
      // a real turn cannot be this fast; treat it as sensor noise
      if (dt > 0 && dt < 250 && jump > 45) return;
      deltas.push(jump);
      if (deltas.length > 14) deltas.shift();
      const mean = deltas.reduce((a, b) => a + b, 0) / deltas.length;
      if (calEl) {
        if (deltas.length >= 10 && mean > 9) calEl.classList.add('on');
        else if (mean < 4.5) calEl.classList.remove('on');
      }
    }
    lastRaw = magnetic;
    lastAt = at;
    if (magHeading == null) magHeading = magnetic;
    else magHeading = wrap360(magHeading + 0.22 * wrap180(magnetic - magHeading));
    trueHeading = wrap360(magHeading + decl);
    paint();
  };

  const onOrient = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (typeof e.alpha === 'number' && (e.absolute || e.type === 'deviceorientationabsolute')) h = 360 - e.alpha;
    else if (typeof e.alpha === 'number' && e.absolute === undefined && e.type === 'deviceorientationabsolute') h = 360 - e.alpha;
    if (h == null) return;
    eventHeadingAt = performance.now();
    // the AbsoluteOrientationSensor, when it works, is the better source
    if (aosOk && aosHeading != null) {
      const diff = Math.abs(wrap180(h - aosHeading));
      if (diff < 30) return;
    }
    feed(h, performance.now());
  };

  const startAOS = () => {
    if (typeof AbsoluteOrientationSensor === 'undefined') return;
    try {
      const sensor = new AbsoluteOrientationSensor({ frequency: 30 });
      sensor.onreading = () => {
        const q = sensor.quaternion;
        const alpha = Math.atan2(2 * (q[0] * q[1] + q[3] * q[2]), 1 - 2 * (q[1] * q[1] + q[2] * q[2]));
        const h = wrap360(360 - (alpha * 180) / Math.PI);
        aosOk = true;
        aosHeading = h;
        feed(h, performance.now());
      };
      sensor.onerror = () => { aosOk = false; };
      sensor.start();
      aosSensors.push(sensor);
    } catch (e) { /* older engines */ }
  };
  const aosSensors = [];

  const btn = $('#compassBtn', root);

  const start = async () => {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          stateEl.textContent = 'اسمح بالوصول إلى البوصلة لتشتغل — أو خُذ الزاوية من الشمال';
          btn.style.display = '';
          return;
        }
      }
      startAOS();
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
      setTimeout(() => {
        if (trueHeading == null) {
          stateEl.textContent = 'لا يصل مستشعر بوصلة من هذا الجهاز — الاتجاه محسوب من الشمال';
        }
      }, 3000);
    } catch (err) {
      stateEl.textContent = 'تعذّر تشغيل البوصلة — الاتجاه محسوب من الشمال';
      btn.style.display = '';
    }
  };

  btn.addEventListener('click', () => { btn.style.display = 'none'; start(); });

  start();

  window.__screenCleanup = () => {
    window.removeEventListener('deviceorientationabsolute', onOrient, true);
    window.removeEventListener('deviceorientation', onOrient, true);
    aosSensors.forEach((sensor) => { try { sensor.stop(); } catch (e) { /* ignore */ } });
  };
}
