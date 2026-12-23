/* SHAM PRO — دليل الطعام الحلال (قسم ٢٤)
   بيانات حقيقية من OpenStreetMap (Overpass API). ما في ولا مطعم مخترع:
   إذا المنطقة فاضية، الشاشة بتقول «ما في مطاعم مسجّلة هون».
   حالة الحلال: «حلال» بس إذا المصدر موسوم diet:halal=yes، و«غير حلال» إذا =no،
   وغير هيك «غير معروف». */
import { $, toAr, icon } from './util.js';

const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const CACHE_MS = 60 * 60 * 1000;
const MAX_ITEMS = 40;

const PLACES = [
  { id: 'me', name: 'موقعي', r: 1500 },
  { id: 'kayseri', name: 'كيزيري', lat: 38.7225, lon: 35.4875, r: 3000 },
  { id: 'idlib', name: 'إدلب', lat: 35.9315, lon: 36.6300, r: 3000 },
  { id: 'khan', name: 'خان شيخون', lat: 35.4400, lon: 36.6500, r: 5000 },
];

const CUISINE = {
  kebab: 'مشاوي', burger: 'برغر', pizza: 'بيتزا', chicken: 'دجاج', doner: 'دونر', turkish: 'تركي',
  regional: 'مأكولات محلية', fish: 'سمك', seafood: 'بحري', sushi: 'سوشي', lahmacun: 'لحم بعجين',
  pide: 'بيدة', cafe: 'مقهى', coffee_shop: 'قهوة', dessert: 'حلويات', ice_cream: 'بوظة',
  sandwich: 'سندويش', asian: 'آسيوي', chinese: 'صيني', arabian: 'عربي', lebanese: 'لبناني',
  syrian: 'سوري', international: 'عالمي', fast_food: 'وجبات سريعة', steak_house: 'ستيك',
  breakfast: 'فطور', grill: 'مشاوي', local: 'محلي', tea: 'شاي', bakery: 'مخبز',
};

let st = { placeId: 'me', status: 'idle', items: [], centre: null, label: '', err: '' };

const R = 6371;
function dist(a, b, c, d) {
  const p1 = a * Math.PI / 180, p2 = c * Math.PI / 180;
  const dp = p2 - p1, dl = (d - b) * Math.PI / 180;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtDist = (km) => (km < 1 ? `${toAr(Math.round(km * 1000))} م` : `${toAr(km.toFixed(1)).replace('.', '٫')} كم`);

function cuisineOf(tags) {
  const raw = String(tags.cuisine || '').split(';').map((x) => x.trim()).filter(Boolean);
  const ar = raw.map((c) => CUISINE[c.toLowerCase()]).filter(Boolean);
  if (ar.length) return ar.slice(0, 2).join(' · ');
  if (tags.amenity === 'cafe') return 'مقهى';
  if (tags.amenity === 'fast_food') return 'وجبات سريعة';
  return 'مطعم';
}

function halalOf(tags) {
  const v = String(tags['diet:halal'] || tags.halal || '').toLowerCase();
  if (v === 'yes' || v === 'only') return 'yes';
  if (v === 'no') return 'no';
  return 'unknown';
}

function centreFor(place, state) {
  if (place.id === 'me') {
    const loc = state.location || {};
    const lat = Number(loc.lat), lon = Number(loc.lng);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      return { lat, lon, label: loc.city || 'موقعك', r: place.r };
    }
    return { lat: 38.7225, lon: 35.4875, label: 'كيزيري', r: place.r };
  }
  return { lat: place.lat, lon: place.lon, label: place.name, r: place.r };
}

function cacheGet(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    if (raw && raw.t && Date.now() - raw.t < CACHE_MS && Array.isArray(raw.items)) return raw.items;
  } catch (e) { /* ignore */ }
  return null;
}
function cacheSet(key, items) {
  try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), items })); } catch (e) { /* full */ }
}

async function getJson(url, ms) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms);
  try {
    const res = await fetch(url, { signal: ac.signal, headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error('http ' + res.status);
    return await res.json();
  } finally { clearTimeout(timer); }
}

async function overpass(lat, lon, r) {
  const q = `[out:json][timeout:25];(nwr["amenity"~"^(restaurant|fast_food|cafe)$"](around:${r},${lat},${lon}););out center tags 200;`;
  const url = (ep) => ep + '?data=' + encodeURIComponent(q);
  let lastErr = '';
  /* كل خادم إله ١٤ ثانية، وإذا ما رد منمرّ عالتاني — ما منخلّي الشاشة معلّقة */
  for (const ep of ENDPOINTS) {
    try {
      const j = await getJson(url(ep), 14000);
      if (j && Array.isArray(j.elements)) return j.elements;
      lastErr = 'shape';
    } catch (e) { lastErr = String((e && e.message) || e); }
  }
  /* محاولة تانية سريعة على الخادم الأول إذا التاني كمان فشل */
  try {
    const j = await getJson(url(ENDPOINTS[0]), 12000);
    if (j && Array.isArray(j.elements)) return j.elements;
  } catch (e) { lastErr = String((e && e.message) || e); }
  throw new Error(lastErr || 'net');
}

function parse(els, lat, lon) {
  const out = [];
  for (const e of els) {
    const t = e.tags || {};
    const name = String(t.name || t['name:ar'] || '').trim();
    if (!name) continue;
    const c = e.center || e;
    if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) continue;
    out.push({
      id: String(e.type || 'n') + e.id,
      name,
      cuisine: cuisineOf(t),
      halal: halalOf(t),
      phone: String(t.phone || t['contact:phone'] || '').split(';')[0].trim(),
      street: String(t['addr:street'] || '').trim(),
      lat: c.lat,
      lon: c.lon,
      km: dist(lat, lon, c.lat, c.lon),
    });
  }
  out.sort((a, b) => a.km - b.km);
  return out.slice(0, MAX_ITEMS);
}

/* ---------------- الواجهة ---------------- */
function tagHtml(h) {
  if (h === 'yes') return '<span class="hal-tag hal">حلال</span>';
  if (h === 'no') return '<span class="hal-tag no">غير حلال</span>';
  return '<span class="hal-tag unk">غير معروف</span>';
}

function pinsHtml(items, centre) {
  const pts = items.slice(0, 12).map((i) => ({ lat: i.lat, lon: i.lon }));
  pts.push({ lat: centre.lat, lon: centre.lon });
  const lat0 = Math.min(...pts.map((p) => p.lat)), lat1 = Math.max(...pts.map((p) => p.lat));
  const lon0 = Math.min(...pts.map((p) => p.lon)), lon1 = Math.max(...pts.map((p) => p.lon));
  const midLat = (lat0 + lat1) / 2, midLon = (lon0 + lon1) / 2;
  /* نافذة على الأقل ٠٫٠٠٤° (حوالي ٤٤٠ م) حتى ما تلزق الدبابيس فوق بعضها */
  const minSpan = items.length > 1 ? 0.004 : 0.014;
  const spanLat = Math.max((lat1 - lat0) * 1.45, minSpan);
  const spanLon = Math.max((lon1 - lon0) * 1.45, minSpan);
  const px = (p) => 50 + ((p.lon - midLon) / spanLon) * 62;
  const py = (p) => 50 - ((p.lat - midLat) / spanLat) * 56;
  const pins = items.slice(0, 12).map((i, n) => `<div class="hal-pin" style="left:${px(i).toFixed(1)}%;top:${py(i).toFixed(1)}%" data-i="${n}"><i></i></div>`).join('');
  const me = `<div class="hal-me" style="left:${px(centre).toFixed(1)}%;top:${py(centre).toFixed(1)}%"></div>`;
  return pins + me;
}

function mapHtml(items, centre) {
  return `<div class="hal-map">
    <svg viewBox="0 0 380 268" width="100%" height="100%" preserveAspectRatio="none">
      <rect width="380" height="268" fill="#0E2A24"/>
      <path d="M0 46 Q 150 30 380 58" stroke="rgba(217,193,139,.10)" stroke-width="8" fill="none"/>
      <path d="M0 118 Q 170 96 380 132" stroke="rgba(217,193,139,.09)" stroke-width="7" fill="none"/>
      <path d="M0 196 Q 190 172 380 208" stroke="rgba(217,193,139,.08)" stroke-width="6" fill="none"/>
      <path d="M64 0 Q 74 140 58 268" stroke="rgba(217,193,139,.08)" stroke-width="6" fill="none"/>
      <path d="M206 0 Q 218 130 198 268" stroke="rgba(217,193,139,.07)" stroke-width="5" fill="none"/>
      <circle cx="300" cy="210" r="40" fill="rgba(120,160,140,.06)"/>
    </svg>
    ${pinsHtml(items, centre)}
    <div class="hal-credit">© OpenStreetMap</div>
  </div>`;
}

function rowHtml(it, n) {
  return `<button class="hal-row" data-i="${n}">
      <span class="hal-ico">${icon('pin', 18)}</span>
      <span class="hal-t"><b>${it.name}</b><small>${it.cuisine}</small></span>
      <span class="hal-d">${fmtDist(it.km)}</span>
      ${tagHtml(it.halal)}
    </button>`;
}

function listHtml() {
  if (st.status === 'loading') return '<div class="hal-load">عم نجيب المطاعم من OpenStreetMap…</div>';
  if (st.status === 'error') return `<div class="hal-empty"><b>المصدر مشغول — ما وصلنا الجواب</b><small>OpenStreetMap ما ردّ بسرعة. جرّب مرة ثانية بعد شوي.</small>
      <button class="btn" id="halRetry">حاول مرة ثانية</button></div>`;
  if (!st.items.length) return `<div class="hal-empty"><b>ما في مطاعم مسجّلة هون</b>
      <small>OpenStreetMap ما فيه ولا مطعم بهي المنطقة. جرّب مدينة تانية من فوق.</small></div>`;
  return `<div class="hal-sect"><b>الأقرب أولاً</b><small>${toAr(st.items.length)} مطعم · ${st.label}</small></div>` +
    st.items.map((it, n) => rowHtml(it, n)).join('') +
    `<div class="hal-note">المصدر: OpenStreetMap · حالة الحلال «غير معروف» إلا إذا المصدر مذكور فيه.</div>`;
}

export function render(view, state, save) {
  const root = typeof view === 'function' ? view() : view;
  st = { placeId: st.placeId || 'me', status: 'idle', items: [], centre: null, label: '', err: '' };
  let detail = null;

  const paint = () => {
    const chips = PLACES.map((p) => `<button class="hal-chip${p.id === st.placeId ? ' on' : ''}" data-p="${p.id}">${p.name}</button>`).join('');
    const map = st.items.length ? mapHtml(st.items, st.centre) : '';
    root.innerHTML = `<div class="page-head"><span class="icon-btn" onclick="history.back()">${icon('back', 20)}</span>
      <div><h1>دليل الطعام الحلال</h1><div class="sub">مطاعم حولك — بيانات OpenStreetMap</div></div>
      <div class="spacer"></div><span class="icon-btn" id="halWhere">${icon('pin', 18)}</span></div>
      <div class="page hal-page">
        <div class="hal-chips">${chips}</div>
        ${map}
        ${listHtml()}
      </div>`;
    root.querySelectorAll('.hal-chip').forEach((c) => c.addEventListener('click', () => { st.placeId = c.dataset.p; load(); }));
    root.querySelectorAll('.hal-row').forEach((r) => r.addEventListener('click', () => openDetail(+r.dataset.i)));
    root.querySelectorAll('.hal-pin').forEach((p) => p.addEventListener('click', () => openDetail(+p.dataset.i)));
    const rt = $('#halRetry');
    if (rt) rt.addEventListener('click', () => load());
    const wh = $('#halWhere');
    if (wh) wh.addEventListener('click', () => load(true));
  };

  const load = async (force) => {
    const place = PLACES.find((p) => p.id === st.placeId) || PLACES[0];
    const c = centreFor(place, state);
    st.centre = c; st.label = c.label;
    const key = `halal.v1.${place.id}.${c.lat.toFixed(3)},${c.lon.toFixed(3)}`;
    st.status = 'loading'; st.items = []; paint();
    if (!force) {
      const hit = cacheGet(key);
      if (hit) { st.items = hit; st.status = 'ok'; paint(); return; }
    }
    try {
      const els = await overpass(c.lat, c.lon, c.r);
      const items = parse(els, c.lat, c.lon);
      st.items = items; st.status = 'ok'; st.err = '';
      cacheSet(key, items);
    } catch (e) {
      st.status = 'error'; st.err = String((e && e.message) || '');
    }
    paint();
  };

  const openDetail = (n) => {
    const it = st.items[n];
    if (!it) return;
    detail = it;
    root.innerHTML = `<div class="page-head"><span class="icon-btn" id="halBack">${icon('back', 20)}</span>
      <div><h1>${it.name}</h1><div class="sub">${it.cuisine}</div></div><div class="spacer"></div></div>
      <div class="page hal-page">
        ${mapHtml([it], st.centre || it)}
        <div class="frame hal-card">
          <div class="hal-card-top">
            <span class="hal-ico big">${icon('pin', 20)}</span>
            <div style="flex:1"><b>${it.name}</b><small>${it.cuisine} · ${fmtDist(it.km)} منك</small></div>
            ${tagHtml(it.halal)}
          </div>
          <div class="hal-line">${icon('pin', 16)}<span>${it.street || st.label}</span><small>${st.label}</small></div>
          <div class="hal-line">${icon('phone', 16)}<span dir="ltr" style="direction:ltr;unicode-bidi:isolate">${it.phone || 'ما في رقم بالمصدر'}</span><small>تلفون</small></div>
          <div class="hal-line">${icon('nav', 16)}<span>${fmtDist(it.km)}</span><small>توجيهات</small></div>
          <div class="hal-note">${it.halal === 'yes' ? 'المصدر بيقول إنه حلال.' : it.halal === 'no' ? 'المصدر بيقول إنه مش حلال.' : 'حالة الحلال مو مذكورة بـOpenStreetMap — إسأل المطعم قبل ما تاكل.'}</div>
        </div>
      </div>
      <div class="hal-actions">
        ${it.phone ? `<a class="btn solid" href="tel:${it.phone.replace(/[^\d+]/g, '')}">${icon('phone', 16)} اتصل</a>` : `<span class="btn" style="opacity:.5">ما في رقم</span>`}
        <a class="btn" href="geo:${it.lat},${it.lon}?q=${it.lat},${it.lon}(${encodeURIComponent(it.name)})">${icon('nav', 16)} توجيهات</a>
      </div>`;
    const back = $('#halBack');
    if (back) back.addEventListener('click', () => { detail = null; paint(); });
  };

  paint();
  load(false);
}

export function rowSub(state) {
  return 'مطاعم حلال قريبة منك — بيانات مفتوحة';
}
