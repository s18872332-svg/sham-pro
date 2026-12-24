/* SHAM PRO — خريطة القبلة (Leaflet + OpenStreetMap، الشمال فوق) */
import { icon, toAr } from './util.js';

const R_EARTH = 6371000;
const rad = Math.PI / 180;

/* نقطة على مسافة أمتار باتجاه معيّن */
function destPoint(lat, lng, bearing, meters) {
  const d = meters / R_EARTH;
  const b = bearing * rad;
  const p1 = lat * rad;
  const l1 = lng * rad;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return [p2 / rad, ((l2 / rad + 540) % 360) - 180];
}

let leafletLoading = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoading) return leafletLoading;
  leafletLoading = new Promise((resolve, reject) => {
    try {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'vendor/leaflet/leaflet.css';
      document.head.appendChild(css);
      const js = document.createElement('script');
      js.src = 'vendor/leaflet/leaflet.js';
      js.async = true;
      js.onload = () => (window.L ? resolve(window.L) : reject(new Error('leaflet')));
      js.onerror = () => reject(new Error('leaflet'));
      document.head.appendChild(js);
      setTimeout(() => { if (!window.L) reject(new Error('leaflet-timeout')); }, 7000);
    } catch (e) { reject(e); }
  });
  return leafletLoading;
}

const ROSE = `<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
  <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".35"/>
  <path d="M20 4 L25 20 L20 17 L15 20 Z" fill="currentColor"/>
  <path d="M20 36 L15 20 L20 23 L25 20 Z" fill="currentColor" fill-opacity=".35"/>
  <text x="20" y="12" text-anchor="middle" font-size="7" font-family="Cairo, sans-serif" font-weight="700" fill="currentColor">N</text>
</svg>`;

/* خطة بديلة إذا Leaflet ما تحمّل: سهم اتجاه على خلفية بسيطة */
function fallbackPanel(el, bearing) {
  const w = el.clientWidth || 360;
  const h = el.clientHeight || 520;
  const cx = w / 2;
  const cy = h / 2 - 10;
  const r = Math.min(w, h) * 0.3;
  const a = (bearing - 90) * rad;
  const x2 = cx + r * Math.cos(a);
  const y2 = cy + r * Math.sin(a);
  const hx = x2 - 26 * Math.cos(a - 0.2);
  const hy = y2 - 26 * Math.sin(a - 0.2);
  const hx2 = x2 - 26 * Math.cos(a + 0.2);
  const hy2 = y2 - 26 * Math.sin(a + 0.2);
  const deg = `${toAr(bearing.toFixed(1))}°`;
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
    <circle cx="${cx}" cy="${cy}" r="${r + 30}" fill="none" stroke="#D9C18B" stroke-opacity=".22" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#D9C18B" stroke-opacity=".45" stroke-width="1"/>
    <text x="${cx}" y="${cy - r - 44}" text-anchor="middle" font-size="14" font-family="Cairo, sans-serif" font-weight="700" fill="#D9C18B">الشمال فوق</text>
    <path d="M${cx} ${cy - r - 30} l8 15 h-16 z" fill="#D9C18B"/>
    <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#F0DCAE" stroke-width="8" stroke-linecap="round"/>
    <path d="M${x2} ${y2} L${hx} ${hy} L${hx2} ${hy2} Z" fill="#F0DCAE" stroke="#0A211C" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="10" fill="#F0DCAE" stroke="#0A211C" stroke-width="3"/>
    <text x="${cx}" y="${cy + r + 46}" text-anchor="middle" font-size="13" font-family="Cairo, sans-serif" fill="#CFE0D8">القبلة <tspan fill="#F0DCAE" font-weight="700">${deg}</tspan> من الشمال</text>
  </svg>`;
}

export async function openQiblaMap({ lat, lng, bearing, city }) {
  if (document.querySelector('#qMapScreen')) return;

  const wrap = document.createElement('div');
  wrap.className = 'map-screen';
  wrap.id = 'qMapScreen';
  wrap.innerHTML = `
    <div class="map-top">
      <div>
        <div class="map-title">القبلة على الخريطة</div>
        <div class="map-sub">${city || ''}</div>
      </div>
      <button class="map-close" id="qMapClose" type="button" aria-label="إغلاق">${icon('close', 20)}</button>
    </div>
    <div class="map-canvas" id="qMapCanvas"></div>
    <div class="map-rose">${ROSE}<span>الشمال فوق</span></div>
    <div class="map-foot">
      <div class="map-cap">وقّف بالاتجاه اللي عليه الخط، وشوف الشوارع حواليك</div>
      <div class="map-off" id="qMapOff" hidden>الخريطة بتحتاج إنترنت — الاتجاه والمسافة ظاهرين برضو</div>
    </div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('sheet-open');
  window.__qMapOpened = (window.__qMapOpened || 0) + 1;

  const canvas = wrap.querySelector('#qMapCanvas');
  const offEl = wrap.querySelector('#qMapOff');
  const openedAt = Date.now();
  let map = null;
  let wanted = true;

  const onHash = () => {
    /* تنقّل حقيقي لشاشة تانية → نسكّر الخريطة؛ إعادة رسم نفس الشاشة ما بتسكّرها */
    const h = (location.hash || '#/').replace(/^#\/?/, '');
    if (h.split('/')[0] !== 'qibla') close();
  };
  const prevBack = window.shamproBack;
  const backWrap = function qMapBack() {
    if (document.getElementById('qMapScreen')) { close(); return true; }
    return typeof prevBack === 'function' ? prevBack.apply(this, arguments) : false;
  };

  let guard = null;
  const close = () => {
    if (Date.now() - openedAt < 250) return;      /* لمسة عابرة أول ٢٥٠ms ما بتسكّر */
    wanted = false;
    if (guard) { try { guard.disconnect(); } catch (e) { /* ignore */ } }
    try { if (map) map.remove(); } catch (e) { /* ignore */ }
    map = null;
    wrap.remove();
    document.body.classList.remove('sheet-open');
    window.removeEventListener('hashchange', onHash);
    if (window.__closeQiblaMap === close) window.__closeQiblaMap = null;
    if (window.shamproBack === backWrap) {
      if (typeof prevBack === 'function') window.shamproBack = prevBack;
      else { try { delete window.shamproBack; } catch (e) { window.shamproBack = undefined; } }
    }
  };
  window.__closeQiblaMap = close;
  window.addEventListener('hashchange', onHash);
  if (typeof prevBack === 'function') window.shamproBack = backWrap;
  wrap.querySelector('#qMapClose').addEventListener('click', (ev) => { ev.stopPropagation(); close(); });

  /* الشاشة بتضل مفتوحة: إذا حدا شالها (إعادة رسم/تنقّل داخلي) بترجع مكانها */
  try {
    let remounts = 0;
    guard = new MutationObserver(() => {
      if (!wanted) return;
      if (document.body.contains(wrap)) return;
      if (remounts >= 4) { wanted = false; return; }
      remounts++;
      document.body.appendChild(wrap);
      try { if (map) map.invalidateSize(); } catch (e) { /* ignore */ }
    });
    guard.observe(document.body, { childList: true });
  } catch (e) { /* ignore */ }

  /* نرسم الاتجاه فوراً — قبل ما ينزل Leaflet — حتى الشاشة ما تطلع فاضية */
  try { fallbackPanel(canvas, bearing); } catch (e) { /* ignore */ }

  /* ننتظر تخطيط فعلي قبل ما نرسم — Leaflet ما بيرسم بخريطة بلا ارتفاع */
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (!canvas.clientHeight) canvas.style.height = `${Math.max(260, window.innerHeight - 190)}px`;
  if (canvas.clientWidth && canvas.clientHeight) {
    try { fallbackPanel(canvas, bearing); } catch (e) { /* ignore */ }
  }

  try {
    const L = await loadLeaflet();
    if (!wanted || !document.body.contains(wrap)) return;

    canvas.innerHTML = '';
    const pos = [lat, lng];
    map = L.map(canvas, {
      center: pos,
      zoom: 16,
      zoomControl: false,
      attributionControl: true,
      preferCanvas: true,
    });

    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    });
    let tileOk = false;
    tiles.on('tileload', () => { tileOk = true; });
    tiles.on('tileerror', () => { if (!tileOk) offEl.hidden = false; });
    tiles.addTo(map);
    if (navigator.onLine === false) offEl.hidden = false;

    const drawLine = (plat, plng) => {
      const tip = destPoint(plat, plng, bearing, 300);
      const aL = destPoint(plat, plng, bearing - 9, 300 - 34);
      const aR = destPoint(plat, plng, bearing + 9, 300 - 34);
      if (window.__qMapLayer) { try { map.removeLayer(window.__qMapLayer); } catch (e) { /* ignore */ } }
      const g = L.layerGroup();
      L.polyline([[plat, plng], tip], { color: '#F0DCAE', weight: 6, opacity: 0.95, lineCap: 'round' }).addTo(g);
      L.polyline([[plat, plng], tip], { color: '#0A211C', weight: 2, opacity: 0.35, lineCap: 'round', dashArray: '1 7' }).addTo(g);
      L.polygon([tip, aL, aR], { color: '#F0DCAE', weight: 1, fillColor: '#F0DCAE', fillOpacity: 1 }).addTo(g);
      g.addTo(map);
      window.__qMapLayer = g;
    };

    L.circleMarker(pos, { radius: 8, color: '#0A211C', weight: 3, fillColor: '#F0DCAE', fillOpacity: 1 }).addTo(map);
    L.circleMarker(pos, { radius: 16, color: '#F0DCAE', weight: 1, opacity: 0.45, fillOpacity: 0 }).addTo(map);
    drawLine(lat, lng);

    setTimeout(() => { try { map.invalidateSize(); } catch (e) { /* ignore */ } }, 60);
    setTimeout(() => { try { map.invalidateSize(); } catch (e) { /* ignore */ } }, 400);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((p) => {
        if (!wanted || !document.body.contains(wrap) || !map) return;
        const nl = p.coords.latitude;
        const ng = p.coords.longitude;
        if (Math.abs(nl - lat) < 1e-5 && Math.abs(ng - lng) < 1e-5) return;
        map.setView([nl, ng], 16);
        drawLine(nl, ng);
      }, () => { /* بلا GPS: منضل على موقع الصفحة */ }, { timeout: 6000, maximumAge: 60000 });
    }
  } catch (e) {
    /* Leaflet ما تحمّل — السهم اللي انرسم قبل بيضل، ومنبيّن سطر صغير */
    if (!wanted || !document.body.contains(wrap)) return;
    try { if (!canvas.querySelector('svg')) fallbackPanel(canvas, bearing); } catch (e2) { /* ignore */ }
    offEl.hidden = false;
    offEl.textContent = 'الخريطة ما تحمّل — الاتجاه والمسافة ظاهرين برضو';
  }
}
