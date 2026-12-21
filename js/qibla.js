/* SHAM PRO — qibla compass */
import { $, toAr, icon, toast } from './util.js';
import { qiblaBearing, distanceToKaaba } from './prayer.js';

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
    <circle cx="100" cy="100" r="94" fill="url(#dglow)"/>
    <circle class="d-halo" cx="100" cy="100" r="94" fill="url(#dalign)"/>
    <circle class="d-ring" cx="100" cy="100" r="95" fill="none" stroke-width="1.6"/>
    <circle class="d-ring soft" cx="100" cy="100" r="88.8" fill="none" stroke-width="1"/>
    ${jewels}
    <circle class="d-ring soft" cx="100" cy="100" r="80" fill="none" stroke-width="1"/>
    <circle class="d-ring" cx="100" cy="100" r="72.5" fill="none" stroke-width="1"/>
    ${ticks}
    <text class="d-card" x="100" y="37.5" text-anchor="middle" font-size="6.6" font-family="Cairo, sans-serif" font-weight="600">شمال</text>
    <text class="d-card sub" x="100" y="168" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">جنوب</text>
    <text class="d-card sub" x="37.5" y="102.2" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">غرب</text>
    <text class="d-card sub" x="162.5" y="102.2" text-anchor="middle" font-size="5.4" font-family="Cairo, sans-serif">شرق</text>
    <g id="needle" style="transform-origin:100px 100px; transform:rotate(${bearing}deg)">
      <line class="d-tail" x1="100" y1="100" x2="100" y2="145" stroke-width="1" stroke-linecap="round"/>
      <path class="d-tail" d="M100 150 l3.7 6.9 h-7.4 z"/>
      <line class="d-lit" x1="100" y1="100" x2="100" y2="41" stroke-width="2" stroke-linecap="round"/>
      <path class="d-lit" d="M100 31 l6.2 11.2 h-12.4 z"/>
    </g>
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

export function render(root, state) {
  const { lat, lng, city, country } = state.location;
  const bearing = qiblaBearing(lat, lng);
  const km = distanceToKaaba(lat, lng);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>القبلة</h1>
        <div class="sub">${city}${country ? ' — ' + country : ''}</div>
      </div>
    </div>
    <div class="qibla-wrap">
      <div class="dial" id="dial">${dialSvg(bearing)}</div>
      <div class="qibla-deg">${toAr(Math.round(bearing))}°</div>
      <div class="qibla-meta">
        اتجاه الكعبة من موقعك<br>
        <span class="gold">${toAr(Math.round(km).toLocaleString('en-US').replace(/,/g, '٬'))} كم</span> إلى مكة المكرمة
      </div>
      <div class="qibla-meta" id="compassState" style="margin-top:12px">جارٍ تشغيل البوصلة…</div>
      <button class="btn" id="compassBtn" style="margin-top:14px;display:none">${icon('compass', 18)} تفعيل البوصلة</button>
      <div class="frame" style="margin-top:22px;padding:14px 16px;width:100%">
        <div class="small muted" style="line-height:1.9">
          وجّه هاتفك أفقيًا على راحة يدك بعيدًا عن المعادن، ثم دوّره حتى يشير السهم الذهبي إلى الأعلى.
          الزاوية محسوبة من إحداثيات موقعك إلى الكعبة (${toAr('21.4225')}° شمالًا، ${toAr('39.8262')}° شرقًا).
        </div>
      </div>
    </div>
  `;

  const needle = $('#needle', root);
  const stateEl = $('#compassState', root);
  let heading = null;

  const dialEl = $('#dial', root);
  let aligned = false;

  const setAligned = (on) => {
    dialEl.classList.toggle('aligned', on);
    stateEl.classList.toggle('aligned', on);
    if (on) {
      stateEl.textContent = 'أنت على القبلة ✓';
      if (navigator.vibrate) navigator.vibrate(55);
    } else {
      stateEl.textContent = `البوصلة تعمل — اتجاه الجهاز ${toAr(Math.round(heading))}°`;
    }
  };

  const onOrient = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h == null) return;
    heading = h;
    const angle = bearing - heading;
    needle.style.transform = `rotate(${angle}deg)`;
    const off = Math.abs(((angle + 540) % 360) - 180);
    if (!aligned && off <= 3) { aligned = true; setAligned(true); }
    else if (aligned && off > 6) { aligned = false; setAligned(false); }
    if (!aligned) stateEl.textContent = `البوصلة تعمل — اتجاه الجهاز ${toAr(Math.round(heading))}°`;
  };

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
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
      setTimeout(() => {
        if (heading == null) {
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
  };
}
