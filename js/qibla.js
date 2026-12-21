/* SHAM PRO — qibla compass */
import { $, toAr, icon, toast } from './util.js';
import { qiblaBearing, distanceToKaaba } from './prayer.js';

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

function dialSvg(bearing) {
  const ticks = TICKS.map((deg) => {
    const major = deg % 45 === 0;
    const len = major ? 9 : deg % 15 === 0 ? 6 : 3.5;
    return `<line x1="100" y1="${14}" x2="100" y2="${14 + len}" transform="rotate(${deg} 100 100)"
      stroke="currentColor" stroke-opacity="${major ? 0.75 : 0.35}" stroke-width="${major ? 1 : 0.6}" stroke-linecap="round"/>`;
  }).join('');

  return `
  <svg viewBox="0 0 200 200">
    <defs>
      <linearGradient id="qg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#B99A5C"/><stop offset=".5" stop-color="#D9C18B"/><stop offset="1" stop-color="#F0E0B8"/>
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-opacity=".38"/>
    <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-opacity=".18"/>
    <circle cx="100" cy="100" r="76" fill="none" stroke="currentColor" stroke-opacity=".12"/>
    ${ticks}
    <text x="100" y="34" text-anchor="middle" fill="currentColor" font-size="9" font-family="Cairo, sans-serif">شمال</text>
    <text x="100" y="172" text-anchor="middle" fill="currentColor" fill-opacity=".55" font-size="9" font-family="Cairo, sans-serif">جنوب</text>
    <text x="40" y="103" text-anchor="middle" fill="currentColor" fill-opacity=".55" font-size="8.5" font-family="Cairo, sans-serif">غرب</text>
    <text x="160" y="103" text-anchor="middle" fill="currentColor" fill-opacity=".55" font-size="8.5" font-family="Cairo, sans-serif">شرق</text>
    <g id="needle" style="transform-origin:100px 100px; transform:rotate(${bearing}deg)">
      <line x1="100" y1="126" x2="100" y2="52" stroke="url(#qg)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M100 40 l9 16 h-18 z" fill="url(#qg)"/>
      <rect x="93" y="96" width="14" height="14" rx="3" fill="none" stroke="url(#qg)" stroke-width="1.2"/>
      <path d="M93 100h14M100 96v14" stroke="url(#qg)" stroke-width=".8" stroke-opacity=".8"/>
    </g>
    <circle cx="100" cy="100" r="4" fill="#102D28" stroke="#D9C18B" stroke-width="1"/>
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
      <button class="btn" id="compassBtn" style="margin-top:18px">${icon('compass', 18)} تفعيل البوصلة</button>
      <div class="qibla-meta" id="compassState" style="margin-top:10px">البوصلة غير مفعّلة — الاتجاه محسوب من الشمال</div>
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

  const onOrient = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h == null) return;
    heading = h;
    const angle = bearing - heading;
    needle.style.transform = `rotate(${angle}deg)`;
    stateEl.textContent = `البوصلة تعمل — اتجاه الجهاز ${toAr(Math.round(heading))}°`;
  };

  const start = async () => {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') { toast('لم يُسمح بالوصول إلى البوصلة'); return; }
      }
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
      setTimeout(() => {
        if (heading == null) {
          stateEl.textContent = 'لا توجد بوصلة في هذا الجهاز — الاتجاه محسوب من الشمال';
          toast('جهازك لا يوفّر بوصلة');
        }
      }, 1800);
    } catch (err) {
      toast('تعذّر تشغيل البوصلة');
    }
  };

  $('#compassBtn', root).addEventListener('click', start);

  window.__screenCleanup = () => {
    window.removeEventListener('deviceorientationabsolute', onOrient, true);
    window.removeEventListener('deviceorientation', onOrient, true);
  };
}
