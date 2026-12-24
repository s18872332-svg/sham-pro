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
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'vendor/leaflet/leaflet.css';
    document.head.appendChild(css);
    const js = document.createElement('script');
    js.src = 'vendor/leaflet/leaflet.js';
    js.onload = () => resolve(window.L);
    js.onerror = () => reject(new Error('leaflet'));
    document.head.appendChild(js);
  });
  return leafletLoading;
}

const ROSE = `<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
  <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".35"/>
  <path d="M20 4 L25 20 L20 17 L15 20 Z" fill="currentColor"/>
  <path d="M20 36 L15 20 L20 23 L25 20 Z" fill="currentColor" fill-opacity=".35"/>
  <text x="20" y="12" text-anchor="middle" font-size="7" font-family="Cairo, sans-serif" font-weight="700" fill="currentColor">N</text>
</svg>`;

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
      <button class="map-close" id="qMapClose" aria-label="إغلاق">${icon('close', 20)}</button>
    </div>
    <div class="map-canvas" id="qMapCanvas"></div>
    <div class="map-rose">${ROSE}<span>الشمال فوق</span></div>
    <div class="map-foot">
      <div class="map-cap">وقّف بالاتجاه اللي عليه الخط، وشوف الشوارع حواليك</div>
      <div class="map-off" id="qMapOff" hidden>الخريطة بتحتاج إنترنت — الاتجاه والمسافة ظاهرين برضو</div>
    </div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('sheet-open');

  const close = () => {
    try { if (map) map.remove(); } catch (e) { /* ignore */ }
    wrap.remove();
    document.body.classList.remove('sheet-open');
  };
  wrap.querySelector('#qMapClose').addEventListener('click', close);

  let map = null;
  try {
    const L = await loadLeaflet();
    if (!document.body.contains(wrap)) return;

    const pos = [lat, lng];
    map = L.map(wrap.querySelector('#qMapCanvas'), {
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
    tiles.on('tileerror', () => {
      if (!tileOk) wrap.querySelector('#qMapOff').hidden = false;
    });
    tiles.addTo(map);
    if (navigator.onLine === false) wrap.querySelector('#qMapOff').hidden = false;

    const drawLine = (plat, plng) => {
      const tip = destPoint(plat, plng, bearing, 300);
      const aL = destPoint(plat, plng, bearing - 9, 300 - 34);
      const aR = destPoint(plat, plng, bearing + 9, 300 - 34);
      if (window.__qMapLayer) { try { map.removeLayer(window.__qMapLayer); } catch (e) { /* ignore */ } }
      const g = L.layerGroup();
      L.polyline([[plat, plng], tip], {
        color: '#F0DCAE', weight: 6, opacity: 0.95, lineCap: 'round',
      }).addTo(g);
      L.polyline([[plat, plng], tip], {
        color: '#0A211C', weight: 2, opacity: 0.35, lineCap: 'round', dashArray: '1 7',
      }).addTo(g);
      L.polygon([tip, aL, aR], {
        color: '#F0DCAE', weight: 1, fillColor: '#F0DCAE', fillOpacity: 1,
      }).addTo(g);
      g.addTo(map);
      window.__qMapLayer = g;
    };

    L.circleMarker(pos, {
      radius: 8, color: '#0A211C', weight: 3, fillColor: '#F0DCAE', fillOpacity: 1,
    }).addTo(map);
    L.circleMarker(pos, {
      radius: 16, color: '#F0DCAE', weight: 1, opacity: 0.45, fillOpacity: 0,
    }).addTo(map);
    drawLine(lat, lng);

    /* إن تحدّث الموقع من الـGPS، نحرّك العلامة والخط */
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((p) => {
        if (!document.body.contains(wrap) || !map) return;
        const nl = p.coords.latitude;
        const ng = p.coords.longitude;
        if (Math.abs(nl - lat) < 1e-5 && Math.abs(ng - lng) < 1e-5) return;
        map.setView([nl, ng], 16);
        drawLine(nl, ng);
      }, () => { /* بلا GPS: منضل على موقع الصفحة */ }, { timeout: 6000, maximumAge: 60000 });
    }
    setTimeout(() => { try { map.invalidateSize(); } catch (e) { /* ignore */ } }, 120);
  } catch (e) {
    wrap.querySelector('#qMapOff').hidden = false;
  }
}
