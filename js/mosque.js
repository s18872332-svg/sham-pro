/* SHAM PRO — دليل المساجد (Mosque Finder)
   النطاق المعتمد: خريطة · قريب منّي · صفحة مسجد · المساجد المشهورة · المفضلة.
   البيانات حقيقية: مساجد قريبة من OpenStreetMap عبر Overpass، والمشهورة من قائمة موثّقة بإحداثياتها.
   الخريطة: بلاطات OpenStreetMap/CARTO بستايل عاجي، بلا أي مكتبة خارجية. */
import { $, $$, toAr, icon, toast, asList, sectionUnavailable, pad2 } from './util.js';
import { lang, t } from './i18n.js';
import { fetchPlace, cachedPlace, localMosqueName } from './places.js';
import * as Geo from './geo.js';

let ctx = null;             /* { state, save, go, api } */
let FAMOUS = null;
let FAMOUS_LOADING = null;
const CACHE_KEY = 'sham.mosques.cache';

function injectCss() {
  if (document.getElementById('mosqueCss')) return;
  const l = document.createElement('link');
  l.id = 'mosqueCss';
  l.rel = 'stylesheet';
  l.href = 'css/mosque.css';
  document.head.appendChild(l);
}
injectCss();

/* ------------------------------------------------------------------ */
/* أدوات                                                              */
/* ------------------------------------------------------------------ */
const R = 6371000;
const rad = Math.PI / 180;
function distanceM(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function fmtDist(m) {
  if (!Number.isFinite(m)) return '';
  if (m < 950) return t('unit.m', { v: toAr(Math.round(m / 10) * 10) });
  return t('unit.km', { v: toAr((m / 1000).toFixed(1)) });
}
const TYPE_LABEL = { mosque: 'مسجد', musalla: 'مصلى', centre: 'مركز إسلامي' };

/* ------------------------------------------------------------------ */
/* البيانات                                                           */
/* ------------------------------------------------------------------ */
export function ensure() {
  if (FAMOUS) return Promise.resolve(FAMOUS);
  if (!FAMOUS_LOADING) {
    FAMOUS_LOADING = fetch('data/mosques-famous.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((j) => { FAMOUS = asList(j); return FAMOUS; })
      .catch(() => { FAMOUS_LOADING = null; FAMOUS = []; return []; });
  }
  return FAMOUS_LOADING;
}
export const famous = () => asList(FAMOUS);

function cacheGet(lat, lng) {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (!c || !Array.isArray(c.items)) return null;
    if (Date.now() - (c.at || 0) > 1000 * 60 * 60 * 12) return null;
    if (lat != null && lng != null) {
      const d = distanceM(Number(c.lat) || 0, Number(c.lng) || 0, Number(lat), Number(lng));
      if (!(d <= 25000)) return null;
    }
    return c;
  } catch (e) { return null; }
}
function cacheSet(lat, lng, items) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), lat, lng, items })); } catch (e) { /* ignore */ }
}

/* مساجد قريبة من OpenStreetMap (Overpass API) */
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const OVERPASS_MS = 12000;

/* وسم OSM → ثلاث حالات: true (متوفر) / false (غير متوفر) / null (ما عندنا معلومة)
   — ما مننفي وجود خدمة إذا الوسم مش موجود */
function tri(v) {
  if (v == null || v === '') return null;
  const x = String(v).toLowerCase();
  if (x === 'no' || x === 'none' || x === 'false' || x === '0') return false;
  if (x === 'yes' || x === 'designated' || x === 'separate' || x === 'limited' || x === 'customers' || x === 'public' || x === 'true' || x === '1') return true;
  return null;                              /* قيمة ما منعرف معناها */
}

function parseOverpass(j) {
  return asList(j && j.elements).map((e) => {
    const la = e.lat != null ? e.lat : (e.center && e.center.lat);
    const lo = e.lon != null ? e.lon : (e.center && e.center.lon);
    if (la == null || lo == null) return null;
    const t = e.tags || {};
    return {
      id: 'osm-' + (e.type || 'node') + '-' + e.id,
      name: t.name || t['name:ar'] || t['name:en'] || '',
      type: 'mosque',
      lat: la,
      lng: lo,
      city: t['addr:city'] || '',
      address: [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '),
      services: {
        water: tri(t.drinking_water),
        wc: tri(t.toilets),
        women: tri(t['prayer_hall:women'] || t['toilets:women'] || t.female),
        parking: tri(t.parking),
        accessible: tri(t.wheelchair),
        library: tri(t.library),
      },
      source: 'osm',
    };
  }).filter(Boolean);
}

/* سيرفرات Overpass بالترتيب: أول واحد بيرد منستعملو — محاولة وحدة لكل سيرفر بمهلة ١٢ ثانية */
async function overpass(lat, lng, radius) {
  const q = `[out:json][timeout:25];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng}););out center tags 120;`;
  let last = null;
  for (const url of OVERPASS) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => { try { ac.abort(); } catch (e) { /* ignore */ } }, OVERPASS_MS) : null;
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(q),
        signal: ac ? ac.signal : undefined,
      });
      if (timer) clearTimeout(timer);
      if (!r.ok) { last = new Error('overpass ' + r.status); continue; }
      const j = await r.json();
      return parseOverpass(j);
    } catch (e) {
      if (timer) clearTimeout(timer);
      last = e;
    }
  }
  throw last || new Error('overpass');
}

/* ------------------------------------------------------------------ */
/* خدمات المسجد من البحث (Gemini عبر الـWorker) — مقفولة لحد ما يوصل المفتاح */
/* ------------------------------------------------------------------ */
const AI_SERVICES = true;                       /* مسار /mosque-services صار حي على sham-ai */
const AI_BASE = 'https://sham-ai.sweets-subhi.workers.dev';
const AI_CACHE = 'shampro.mosque.ai.v1';
const AI_DAY = 'shampro.mosque.ai.day';
const AI_DAILY = 5;                             /* سقف يومي لكل جهاز */
const AI_MIN_CONF = 70;                         /* أقل ثقة مقبولة */
const AI_KEYS = ['water', 'wc', 'women', 'parking', 'accessible', 'library'];
const aiInflight = new Map();
const aiTried = new Set();

const aiDevice = () => {
  let d = null;
  try { d = localStorage.getItem('shampro.mosque.dev'); } catch (e) { /* ignore */ }
  if (!d) {
    d = 'm-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    try { localStorage.setItem('shampro.mosque.dev', d); } catch (e) { /* ignore */ }
  }
  return d;
};
const aiCacheAll = () => { try { return JSON.parse(localStorage.getItem(AI_CACHE) || '{}') || {}; } catch (e) { return {}; } };
const aiCacheGet = (id) => { const c = aiCacheAll()[id]; return (c && c.s && typeof c.s === 'object') ? c : null; };
const aiCacheSet = (id, rec) => {
  try {
    const all = aiCacheAll();
    all[id] = rec;
    const ids = Object.keys(all);
    if (ids.length > 400) ids.slice(0, ids.length - 400).forEach((k) => { delete all[k]; });
    localStorage.setItem(AI_CACHE, JSON.stringify(all));
  } catch (e) { /* ignore */ }
};
const aiQuota = () => {
  let q = null;
  try { q = JSON.parse(localStorage.getItem(AI_DAY) || 'null'); } catch (e) { q = null; }
  const today = new Date().toISOString().slice(0, 10);
  if (!q || q.d !== today) q = { d: today, n: 0 };
  return q;
};
const aiQuotaLeft = () => Math.max(0, AI_DAILY - aiQuota().n);
const aiQuotaBump = () => {
  const q = aiQuota();
  q.n += 1;
  try { localStorage.setItem(AI_DAY, JSON.stringify(q)); } catch (e) { /* ignore */ }
};

/* تنظيف رد الـWorker: قيم مسموحة بس، وبلا مصدر = بلا ادّعاء */
function aiSanitize(j) {
  if (!j || j.ok !== true || !j.services || typeof j.services !== 'object') return null;
  const conf = Number(j.confidence);
  const why = String(j.why || '').trim();
  const out = {};
  let any = false;
  AI_KEYS.forEach((k) => {
    const v = j.services[k];
    if (v !== 'yes' && v !== 'no') return;
    out[k] = v === 'yes';
    any = true;
  });
  if (!any) return null;
  if (!why || !(conf >= AI_MIN_CONF)) return null;   /* ما في مصدر أو ثقة ضعيفة → ما منعرض */
  return { s: out, why, conf };
}

/* طلب واحد لكل مسجد، مرة وحدة، بلا حلقات */
function aiFetch(m, onDone) {
  if (!AI_SERVICES || !m || !m.id) return;
  const cached = aiCacheGet(m.id);
  if (cached) { if (onDone) onDone(cached); return; }
  if (aiInflight.has(m.id) || aiTried.has(m.id)) return;   /* محاولة وحدة بس بالجلسة */
  if (aiQuotaLeft() <= 0) return;
  aiTried.add(m.id);
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ac ? setTimeout(() => { try { ac.abort(); } catch (e) { /* ignore */ } }, 6000) : null;
  aiInflight.set(m.id, true);
  fetch(AI_BASE + '/mosque-services', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ deviceId: aiDevice(), lang: lang(), mosque: { name: m.name || '', city: m.city || '', lat: m.lat, lng: m.lng } }),
    signal: ac ? ac.signal : undefined,
  })
    .then((r) => (r && r.ok ? r.json() : null))
    .then((j) => {
      aiQuotaBump();
      const clean = aiSanitize(j);
      if (clean) { aiCacheSet(m.id, clean); if (onDone) onDone(clean); }
    })
    .catch(() => { /* فشل صامت — بيضل المعروف من OSM */ })
    .then(() => { if (timer) clearTimeout(timer); aiInflight.delete(m.id); });
}

/* ------------------------------------------------------------------ */
/* الخريطة: بلاطات بلا مكتبة                                          */
/* ------------------------------------------------------------------ */
const TILE = 256;
const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
function project(lat, lng, z) {
  const s = TILE * 2 ** z;
  const x = ((lng + 180) / 360) * s;
  const sin = Math.sin(lat * rad);
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s;
  return { x, y, s };
}
function unproject(x, y, z) {
  const s = TILE * 2 ** z;
  const lng = (x / s) * 360 - 180;
  const n = Math.PI - 2 * Math.PI * (y / s);
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

function buildMap(host, opts) {
  const o = opts || {};
  const wrap = document.createElement('div');
  wrap.className = 'ms-map' + (o.tall ? ' tall' : '');
  const controls = !o.noControls;
  wrap.innerHTML = `<div class="ms-tiles a"></div><div class="ms-tiles b"></div>
    <div class="ms-tint"></div>
    <div class="ms-marks"></div>
    <div class="ms-clusters"></div>
    <div class="ms-attrib">© مساهمو OpenStreetMap</div>
    ${controls ? `<div class="ms-zoom">
      <button data-z="me" aria-label="موقعي" class="me">${icon('target', 20)}</button>
    </div>` : ''}`;
  host.appendChild(wrap);
  const layers = [wrap.querySelector('.ms-tiles.a'), wrap.querySelector('.ms-tiles.b')];
  let active = 0;
  const marks = wrap.querySelector('.ms-marks');
  const clus = wrap.querySelector('.ms-clusters');
  const clusPool = [];
  const st = { z: o.z || 15, lat: o.lat, lng: o.lng };
  const home = { z: o.z || 15, lat: o.lat, lng: o.lng };
  const ZMIN = 3;
  const ZMAX = 19;
  const clampZ = (z) => Math.max(ZMIN, Math.min(ZMAX, z));
  const ptrs = new Map();
  let dragging = false;
  let last = null;
  let moved = false;
  let pinch = null;
  let lastTap = { t: 0, x: 0, y: 0 };

  /* هندسة العرض الحالية: مركز الخريطة بالبكسل + حجم الشاشة */
  function viewGeom() {
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 320;
    const c = project(st.lat, st.lng, st.z);
    return { w, h, left: c.x - w / 2, top: c.y - h / 2 };
  }

  /* حجم دائرة التجميع حسب العدد */
  const CL_CELL = 76;                    /* خلية التجميع على الشاشة (بكسل) */
  const clSize = (n) => (n > 20 ? 58 : n > 9 ? 52 : n > 3 ? 46 : 42);

  /* علامات المساجد: بتتجمّع لما تقرب من بعضها، وبتنفصل لما تقرّب الخريطة */
  function paintMarks() {
    const g = viewGeom();
    const pts = [];
    /* موقع «أنت» بيضل دايماً ظاهر لحاله */
    marks.querySelectorAll('.ms-me[data-lat]').forEach((m) => {
      const p = project(Number(m.dataset.lat), Number(m.dataset.lng), st.z);
      const x = p.x - g.left, y = p.y - g.top;
      const out = (x < -60 || x > g.w + 60 || y < -60 || y > g.h + 60);
      if (out) { if (m.style.display !== 'none') m.style.display = 'none'; return; }
      m.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      if (m.style.display === 'none') m.style.display = '';
    });

    marks.querySelectorAll('.ms-pin[data-lat]').forEach((m) => {
      const p = project(Number(m.dataset.lat), Number(m.dataset.lng), st.z);
      const x = p.x - g.left, y = p.y - g.top;
      if (x < -40 || x > g.w + 40 || y < -40 || y > g.h + 40) {
        if (m.style.display !== 'none') m.style.display = 'none';
        return;
      }
      pts.push({ el: m, x, y });
    });

    /* تجميع شبكي */
    const cells = new Map();
    pts.forEach((q) => {
      const k = Math.round(q.x / CL_CELL) + ':' + Math.round(q.y / CL_CELL);
      const c = cells.get(k) || { n: 0, x: 0, y: 0, items: [] };
      c.n += 1; c.x += q.x; c.y += q.y; c.items.push(q);
      cells.set(k, c);
    });
    const list = [];
    cells.forEach((c) => list.push({ n: c.n, x: c.x / c.n, y: c.y / c.n, items: c.items }));

    /* حل التداخل: الدوائر ما تركب على بعضها */
    for (let it = 0; it < 20; it++) {
      let moved = false;
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i], c = list[j];
          const min = (clSize(a.n) + clSize(c.n)) / 2 + 4;
          const dx = c.x - a.x, dy = c.y - a.y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d < min) {
            const push = (min - d) / 2 + 0.5, ux = dx / d, uy = dy / d;
            a.x -= ux * push; a.y -= uy * push; c.x += ux * push; c.y += uy * push; moved = true;
          }
        }
      }
      if (!moved) break;
    }

    /* رسم: علامة وحدة = الدبوس نفسه، أكتر = دائرة فيها العدد */
    let used = 0;
    list.forEach((c) => {
      if (c.n === 1) {
        const q = c.items[0];
        q.el.style.transform = `translate3d(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px,0)`;
        if (q.el.style.display === 'none') q.el.style.display = '';
        return;
      }
      c.items.forEach((q) => { if (q.el.style.display !== 'none') q.el.style.display = 'none'; });
      let d = clusPool[used];
      if (!d) {
        d = document.createElement('button');
        d.className = 'ms-cluster';
        d.innerHTML = '<i></i>';
        d.addEventListener('click', () => {
          const lat = Number(d.dataset.lat), lng = Number(d.dataset.lng);
          if (!isFinite(lat)) return;
          const p = project(lat, lng, st.z);
          const gg = viewGeom();
          animateTo(Math.min(ZMAX, st.z + 2), p.x - gg.left, p.y - gg.top, 340);
        });
        clus.appendChild(d);
        clusPool.push(d);
      }
      used += 1;
      const size = clSize(c.n);
      const big = c.n > 20 ? ' c58' : c.n > 9 ? ' c52' : c.n > 3 ? ' c46' : ' c42';
      if (d.className !== 'ms-cluster' + big) d.className = 'ms-cluster' + big;
      d.dataset.lat = c.items[0].el.dataset.lat;
      d.dataset.lng = c.items[0].el.dataset.lng;
      d.style.transform = `translate3d(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px,0)`;
      d.style.display = '';
      const i = d.firstChild;
      const txt = toAr(c.n);
      if (i.textContent !== txt) i.textContent = txt;
      if (i.style.width !== size + 'px') { i.style.width = size + 'px'; i.style.height = size + 'px'; i.style.left = (-size / 2) + 'px'; i.style.top = (-size / 2) + 'px'; }
    });
    for (let k = used; k < clusPool.length; k++) { if (clusPool[k].style.display !== 'none') clusPool[k].style.display = 'none'; }
  }

  /* كل طبقة بلاطات بتعرف مستواها الصحيح، وحجمها بينكبر/بينصغر بشكل متصل بين المستويات
     (بلا ما نعيد تحميل بلاطات لما نضل ضمن نفس المستوى) */
  /* الطبقة كلها بتتحرك وبتنكبر بـtransform واحد — البلايد ما بينعاد رسمها، فالحركة على الـGPU وسلسة */
  function layoutLayer(L) {
    if (!L) return;
    const zt = Number(L.dataset.zt);
    if (!isFinite(zt)) return;
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 320;
    const scale = Math.pow(2, st.z - zt);
    const c = project(st.lat, st.lng, zt);
    const leftT = c.x - (w / 2) / scale;
    const topT = c.y - (h / 2) / scale;
    /* منطرح أصل الطبقة (أول بلاطة) حتى تضل الأرقام صغيرة — بلا فقدان دقة عند الزوم العالي */
    const bx = Number(L.dataset.bx) || 0;
    const by = Number(L.dataset.by) || 0;
    L.style.transform = 'translate3d(' + (-(leftT - bx) * scale).toFixed(2) + 'px,' + (-(topT - by) * scale).toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
  }

  /* كل الحركة بتنرسم مرة وحدة بالإطار (rAF) — بلا رجّة وبلا إعادة بناء */
  let queued = false;
  function frame() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      layoutLayer(layers[0]);
      layoutLayer(layers[1]);
      paintMarks();
    });
  }

  function tileWindow() {
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 320;
    const zt = clampZ(Math.round(st.z));
    const scale = Math.pow(2, st.z - zt);
    const c = project(st.lat, st.lng, zt);
    const leftT = c.x - (w / 2) / scale;
    const topT = c.y - (h / 2) / scale;
    const spanX = w / scale;
    const spanY = h / scale;
    const x0 = Math.floor(leftT / TILE);
    const y0 = Math.floor(topT / TILE);
    const x1 = Math.floor((leftT + spanX) / TILE);
    const y1 = Math.floor((topT + spanY) / TILE);
    return { zt, x0, y0, x1, y1, key: zt + '|' + x0 + '|' + x1 + '|' + y0 + '|' + y1 };
  }

  /* البلاطات المبنية بتغطي نافذة + هامش بلاطة، فما منعيد البناء إلا لما نغيّر المستوى
     أو نطلع عن التغطية — مش مع كل خطوة زوم كسرية */
  const covered = (L, win) => {
    if (!L || !L.childElementCount || L.dataset.zt !== String(win.zt)) return false;
    return win.x0 >= Number(L.dataset.x0) && win.x1 <= Number(L.dataset.x1)
      && win.y0 >= Number(L.dataset.y0) && win.y1 <= Number(L.dataset.y1);
  };

  function paintTiles(keepOld) {
    const win = tileWindow();
    const cur = layers[active];
    if (covered(cur, win)) { frame(); return; }   /* نفس البلاطات: بس تحريك */
    const next = layers[1 - active];
    const prev = layers[active];
    if (!covered(next, win)) {
      const max = Math.pow(2, win.zt);
      const bx0 = win.x0 - 1, bx1 = win.x1 + 1, by0 = win.y0 - 1, by1 = win.y1 + 1;
      let html = '';
      for (let x = bx0; x <= bx1; x++) {
        for (let y = by0; y <= by1; y++) {
          if (y < 0 || y >= max) continue;
          const tx = ((x % max) + max) % max;
          html += `<img data-tx="${x}" data-ty="${y}" src="${TILE_URL(win.zt, tx, y)}" alt="" decoding="async" style="left:${(x - bx0) * TILE}px;top:${(y - by0) * TILE}px">`;
        }
      }
      next.innerHTML = html;
      next.dataset.bx = String(bx0 * TILE);
      next.dataset.by = String(by0 * TILE);
      next.dataset.x0 = String(bx0); next.dataset.x1 = String(bx1);
      next.dataset.y0 = String(by0); next.dataset.y1 = String(by1);
      next.dataset.key = win.key;
    }
    next.dataset.zt = String(win.zt);
    layoutLayer(next);
    next.classList.add('on');
    const imgs = Array.from(next.querySelectorAll('img'));
    let done = false;
    let building = true;
    const swap = () => {
      if (done) return;
      done = true;
      building = false;
      active = 1 - active;
      if (!keepOld) { prev.classList.remove('on'); prev.innerHTML = ''; prev.dataset.key = ''; }
      frame();
    };
    if (!imgs.length) { swap(); return; }
    let pending = 0;
    imgs.forEach((im) => {
      if (im.complete) return;
      pending += 1;
      const fin = () => { pending -= 1; if (pending <= 0) swap(); };
      im.addEventListener('load', fin, { once: true });
      im.addEventListener('error', fin, { once: true });
    });
    if (pending === 0) swap();
    setTimeout(swap, 900);
    frame();
    settle(building);
  }

  /* بعد ما تهدى الحركة: بنشيل طبقة البلاطات القديمة من الذاكرة (بس إذا ما في بناء معلّق) */
  let settleTimer = 0;
  function settle(stillBuilding) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (stillBuilding || ptrs.size) return;
      const idle = layers[1 - active];
      if (idle && idle.childElementCount) {
        idle.classList.remove('on');
        idle.innerHTML = '';
        idle.dataset.zt = ''; idle.dataset.key = '';
        idle.dataset.x0 = ''; idle.dataset.x1 = ''; idle.dataset.y0 = ''; idle.dataset.y1 = '';
        idle.dataset.bx = ''; idle.dataset.by = '';
      }
    }, 700);
  }

  function paint() { paintTiles(false); }

  /* تكبير حول نقطة على الشاشة — بلا تقريب لمستوى صحيح، فالزوم متصل وسلس */
  function zoomTo(nz, sx, sy) {
    const z2 = clampZ(nz);
    if (Math.abs(z2 - st.z) < 0.0005) return;
    const g = viewGeom();
    const ax = sx == null ? g.w / 2 : sx;
    const ay = sy == null ? g.h / 2 : sy;
    const geo = unproject(g.left + ax, g.top + ay, st.z);
    st.z = z2;
    const p2 = project(geo.lat, geo.lng, st.z);
    const nc = unproject(p2.x - ax + g.w / 2, p2.y - ay + g.h / 2, st.z);
    st.lat = nc.lat;
    st.lng = nc.lng;
    if (o.onZoom) o.onZoom(st.z);
    paintTiles(true);
  }

  /* تكبير متحرك (نقر مزدوج / عجلة) — النقطة تحت الإصبع بتضل ثابتة */
  let anim = 0;
  function animateTo(target, ax, ay, ms) {
    cancelAnimationFrame(anim);
    wrap.classList.add('moving');
    const stopMove = () => setTimeout(() => { if (!ptrs.size) wrap.classList.remove('moving'); }, 200);
    const g0 = viewGeom();
    const px = ax == null ? g0.w / 2 : ax;
    const py = ay == null ? g0.h / 2 : ay;
    const anchor = unproject(g0.left + px, g0.top + py, st.z);
    const z0 = st.z;
    const z1 = clampZ(target);
    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const dur = ms || 300;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      st.z = z0 + (z1 - z0) * e;
      const g = viewGeom();
      const pp = project(anchor.lat, anchor.lng, st.z);
      const nc = unproject(pp.x - px + g.w / 2, pp.y - py + g.h / 2, st.z);
      st.lat = nc.lat;
      st.lng = nc.lng;
      paintTiles(true);
      if (k < 1) anim = requestAnimationFrame(tick);
      else { if (o.onZoom) o.onZoom(st.z); stopMove(); }
    };
    anim = requestAnimationFrame(tick);
  }

  /* تطبيق الـpinch: مرة وحدة بالإطار، بقراءة حالة الإصبعين كاملة (مش إصبع إصبع)
     وبمرساة جغرافية ثابتة — هيك ما بيصير انزلاق ولا تراكم */
  let pinchQueued = false;
  function applyPinch() {
    if (pinchQueued) return;
    pinchQueued = true;
    requestAnimationFrame(() => {
      pinchQueued = false;
      if (!pinch || ptrs.size < 2) return;
      const arr = Array.from(ptrs.values());
      const dist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
      if (pinch.dist < 8) return;
      const g = viewGeom();
      const r = wrap.getBoundingClientRect();
      const mx = (arr[0].x + arr[1].x) / 2 - r.left;
      const my = (arr[0].y + arr[1].y) / 2 - r.top;
      const z = clampZ(pinch.z + Math.log2(dist / pinch.dist));
      const p = project(pinch.geo.lat, pinch.geo.lng, z);
      const nc = unproject(p.x - mx + g.w / 2, p.y - my + g.h / 2, z);
      st.z = z;
      st.lat = nc.lat;
      st.lng = nc.lng;
      paintTiles(true);
    });
  }

  function addMarks(list, onPick, selectedId) {
    clusPool.forEach((d) => { d.style.display = 'none'; });
    marks.innerHTML = list.map((m) => `
      <button class="ms-pin${m.id === selectedId ? ' on' : ''}" data-lat="${m.lat}" data-lng="${m.lng}" data-id="${m.id}" aria-label="${(m.name || 'مسجد').replace(/"/g, '')}">
        <span class="dot">${icon('kaaba', 15)}</span><span class="tail"></span>
      </button>`).join('');
    marks.querySelectorAll('.ms-pin').forEach((b) => b.addEventListener('click', () => {
      if (moved) return;
      if (onPick) onPick(b.dataset.id);
    }));
    paintMarks();
  }

  wrap.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.z !== 'me') return;
    if (o.onLocate) { o.onLocate(); return; }
    cancelAnimationFrame(anim);
    st.z = home.z;
    st.lat = home.lat;
    st.lng = home.lng;
    paintTiles(true);
  }));

  const rel = (e) => {
    const r = wrap.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-z]')) return;
    cancelAnimationFrame(anim);
    wrap.classList.add('moving');
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (ptrs.size === 1) {
      dragging = true;
      moved = false;
      last = { x: e.clientX, y: e.clientY };
    } else if (ptrs.size === 2) {
      dragging = false;
      const arr = Array.from(ptrs.values());
      const p = rel({ clientX: (arr[0].x + arr[1].x) / 2, clientY: (arr[0].y + arr[1].y) / 2 });
      const g = viewGeom();
      /* النقطة الجغرافية اللي تحت منتصف الإصبعين بتضل هي المرساة طول الإيماءة —
         مرجع مطلق (مش تراكمي) فما في انزلاق ولا تراكم خطأ */
      const geo = unproject(g.left + p.x, g.top + p.y, st.z);
      pinch = { dist: Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y), z: st.z, geo };
    }
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size >= 2 && pinch) { applyPinch(); return; }
    if (!dragging) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    last = { x: e.clientX, y: e.clientY };
    const c = project(st.lat, st.lng, st.z);
    const p = unproject(c.x - dx, c.y - dy, st.z);
    st.lat = p.lat;
    st.lng = p.lng;
    paintMarks();
    paintTiles(false);
  });

  const up = (e) => {
    const wasSingle = ptrs.size === 1;
    ptrs.delete(e.pointerId);
    if (ptrs.size === 0) setTimeout(() => { if (!ptrs.size) wrap.classList.remove('moving'); }, 320);
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0) dragging = false;
    if (wasSingle && !moved) {
      const now = Date.now();
      const p = rel(e);
      if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 34) {
        animateTo(st.z + 1, p.x, p.y, 320);
        lastTap = { t: 0, x: 0, y: 0 };
      } else {
        lastTap = { t: now, x: p.x, y: p.y };
      }
    }
    setTimeout(() => { moved = false; }, 60);
  };
  wrap.addEventListener('pointerup', up);
  wrap.addEventListener('pointercancel', up);

  wrap.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 12) return;
    e.preventDefault();
    const p = rel(e);
    const d = e.ctrlKey ? (-e.deltaY / 120) : (e.deltaY < 0 ? 0.5 : -0.5);
    animateTo(st.z + d, p.x, p.y, 220);
  }, { passive: false });

  return {
    wrap, addMarks, paint, state: st,
    center: () => ({ lat: st.lat, lng: st.lng }),
    centerOn: (lat, lng, z) => {
      cancelAnimationFrame(anim);
      st.lat = Number(lat);
      st.lng = Number(lng);
      if (z) st.z = clampZ(z);
      paintTiles(true);
    },
  };
}

/* ------------------------------------------------------------------ */
/* الشاشات                                                            */
/* ------------------------------------------------------------------ */
/* مرتكز المساجد: مدينة مختارة يدوياً ← موقع GPS ← موقع التطبيق */
function msState() {
  if (!ctx.state.mosques) ctx.state.mosques = { favs: [] };
  const m = ctx.state.mosques;
  if (!Array.isArray(m.favs)) m.favs = [];
  return m;
}
const GPS_FRESH = 1000 * 60 * 60 * 6;
let nearbyAsked = false;   /* طلب موقع واحد لكل فتحة للشاشة */
function loc() {
  const ms = ctx.state.mosques || {};
  if (ms.city && Number.isFinite(Number(ms.city.lat)) && Number.isFinite(Number(ms.city.lng))) {
    return { lat: Number(ms.city.lat), lng: Number(ms.city.lng), city: ms.city.city || '', country: ms.city.country || '', fromCity: true };
  }
  if (ms.gps && Number.isFinite(Number(ms.gps.lat)) && Date.now() - Number(ms.gps.at || 0) < GPS_FRESH) {
    return { lat: Number(ms.gps.lat), lng: Number(ms.gps.lng), city: '', country: '', fromCity: false };
  }
  const l = ctx.state.location || {};
  return {
    lat: Number(l.lat) || 33.5116,
    lng: Number(l.lng) || 36.3067,
    city: l.city || '',
    country: l.country || '',
    fromCity: l.source !== 'gps',
  };
}

/* طلب الموقع — بيصير بس لما يضغط المستخدم «موقعي» أو «القريبة منّي» */
let geoErr = null;                 /* آخر سبب فشل: gps_off / denied / timeout / failed */
function geolocate() {
  return Geo.fix()
    .then((p) => { geoErr = null; return { lat: p.lat, lng: p.lng }; })
    .catch((e) => { geoErr = String((e && e.error) || 'failed'); return null; });
}
function setGps(pos) {
  const ms = msState();
  ms.gps = { lat: Number(pos.lat), lng: Number(pos.lng), at: Date.now() };
  delete ms.city;
  ctx.save();
}
function setCity(c) {
  const ms = msState();
  ms.city = {
    city: c.city || '', cc: c.cc || '',
    lat: Number(c.lat), lng: Number(c.lng),
    country: c.country || c.cc || '',
  };
  delete ms.gps;
  ctx.save();
}

/* شيتات الموقع — نفس الشكل بدليل المساجد والقبلة والحلال */
function pickCity(after) {
  Geo.citySheet({ onPick: (c) => { setCity(c); if (after) after(); } });
}
function locPanel(opt) {
  const o = opt || {};
  if (document.querySelector('.sheet.on')) return;   /* شيت واحد بس — بلا فتح/تسكير متكرر */
  Geo.blockedSheet({
    reason: Geo.blockedReason() || (Geo.perm() === 'denied' ? 'denied'
      : (geoErr === 'gps_off' || geoErr === 'gps-off') ? 'gps-off' : 'failed'),
    headline: o.text,
    /* الشيت بيضل مفتوح لحتى يوصل الرد — ما بينعاد فتحه، فما في رجفة */
    onFix: (p) => { setGps(p); if (o.onDone) o.onDone(); toast('تم تحديد موقعك'); },
    onCity: (c) => { setCity(c); if (o.onDone) o.onDone(); },
  });
}
function favs() {
  if (!ctx.state.mosques || !Array.isArray(ctx.state.mosques.favs)) ctx.state.mosques = { favs: [] };
  return ctx.state.mosques.favs;
}
function isFav(id) { return favs().some((f) => f.id === id); }
function toggleFav(m) {
  const list = favs();
  const i = list.findIndex((f) => f.id === m.id);
  if (i >= 0) list.splice(i, 1);
  else list.push({ id: m.id, name: m.name, city: m.city || '', lat: m.lat, lng: m.lng, photo: m.photo || '', source: m.source || 'osm' });
  ctx.save();
}

function head(title, sub, back) {
  return `<div class="page-head">
    ${back ? `<a class="icon-btn" href="${back}" aria-label="رجوع">${icon('back', 20)}</a>` : ''}
    <div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
  </div>`;
}

/* ١ — الرئيسية: خريطة + ورقة سفلية */
export async function renderHome(root, state, save, go) {
  ctx = { state, save, go, api: ctx && ctx.api };
  const a0 = loc();
  root.innerHTML = `
    <div class="ms-home">
      <div class="ms-mapwrap" id="msMap"></div>
      <div class="ms-search">${icon('search', 18)}<input id="msQ" type="search" placeholder="دوّر على مسجد…" /></div>
      <div class="ms-place-chip" id="msChip" hidden></div>
      <div class="ms-sheet">
        <div class="ms-grab"></div>
        <div class="ms-actions">
          <button class="ms-act" id="msNear">${icon('pin', 18)} المساجد القريبة منّي</button>
          <button class="ms-act gold" id="msWorld">${icon('target', 18)} استكشف العالم</button>
        </div>
        <div id="msSections">
          <div class="ms-sect-h"><b>مساجد مشهورة</b><a href="#/mosques/famous">عرض الكل</a></div>
          <div class="ms-strip" id="msStrip"></div>
        </div>
        <div id="msResults" hidden></div>
      </div>
    </div>`;
  let nearby = [];
  const chip = $('#msChip');
  const map = buildMap($('#msMap'), {
    lat: a0.lat, lng: a0.lng, z: a0.fromCity ? 12 : 14, tall: true,
    onLocate: () => locate(),
  });
  map.paint();

  const paintChip = () => {
    const a = loc();
    if (!a.fromCity) { chip.hidden = true; chip.innerHTML = ''; return; }
    chip.hidden = false;
    chip.innerHTML = `${icon('pin', 14)}<span>${a.city ? a.city + ' · ' : ''}المسافات من مركز المدينة</span><button id="msChipChange">تغيير</button>`;
    const b = chip.querySelector('#msChipChange');
    if (b) b.addEventListener('click', () => pickCity(refresh));
  };

  const meMark = (a) => {
    const old = $('.ms-me', map.wrap);
    if (old) old.remove();
    const me = document.createElement('div');
    me.className = 'ms-me';
    me.dataset.lat = a.lat;
    me.dataset.lng = a.lng;
    me.innerHTML = '<i></i>';
    $('.ms-marks', map.wrap).appendChild(me);
    map.paint();
  };
  const pins = (items, a) => {
    if (!items.length) { meMark(a); return; }
    map.addMarks(items.slice(0, 80).map((m) => ({ id: m.id, lat: m.lat, lng: m.lng, name: m.name })),
      (id) => { location.hash = '#/mosques/place/' + encodeURIComponent(id); });
    meMark(a);
  };
  const load = (a) => {
    const c = cacheGet(a.lat, a.lng);
    if (c) { nearby = c.items; pins(nearby, a); }
    else { nearby = []; pins(nearby, a); }
    overpass(a.lat, a.lng, 5000)
      .then((items) => { nearby = items; cacheSet(a.lat, a.lng, items); pins(items, a); })
      .catch(() => { toast('ما قدرنا نجيب مساجد الخريطة هلق — جرّب «القريبة منّي»'); });
  };
  const refresh = () => {
    const a = loc();
    paintChip();
    map.centerOn(a.lat, a.lng, a.fromCity ? 12 : 14);
    load(a);
  };
  /* «موقعي»: طلب واحد بس — وإذا فشل بيفتح شيت الحالة مرة وحدة بلا أي حركة للخريطة */
  let locating = false;
  const locate = async () => {
    if (locating || document.querySelector('.sheet.on')) return;
    locating = true;
    toast('عم نحدد موقعك…');
    const pos = await geolocate();
    locating = false;
    if (!pos) { locPanel({ onDone: refresh }); return; }
    setGps(pos);
    refresh();
    toast('تم تحديد موقعك');
  };

  load(a0);
  paintChip();

  const data = await ensure();
  $('#msStrip').innerHTML = data.map((m) => `
    <a class="ms-card" href="#/mosques/place/${m.id}">
      <span class="ph" style="background-image:url(assets/mosque/${m.photo || 'umayyad.webp'});background-position:${m.pos || 'center'}"></span>
      <span class="nm">${localMosqueName(m.name)}</span>
      <span class="ct">${m.city}${m.country ? ' — ' + m.country : ''}</span>
    </a>`).join('') || '<div class="empty">ما قدرنا نحمّل قائمة المساجد المشهورة.</div>';

  /* بحث: على المساجد القريبة + المشهورة */
  const q = $('#msQ');
  const results = $('#msResults');
  const sections = $('#msSections');
  const norm = (t) => String(t || '').toLowerCase().replace(/[\u064B-\u0652\u0670]/g, '');
  let tmr = null;
  q.addEventListener('input', () => {
    clearTimeout(tmr);
    tmr = setTimeout(() => {
      const a = loc();
      const term = norm(q.value).trim();
      if (term.length < 2) { results.hidden = true; results.innerHTML = ''; sections.hidden = false; return; }
      const all = [...data.map((m) => ({ ...m, distance_m: distanceM(a.lat, a.lng, m.lat, m.lng) })),
        ...nearby.map((m) => ({ ...m, distance_m: distanceM(a.lat, a.lng, m.lat, m.lng) }))];
      const seen = new Set();
      const hits = all.filter((m) => {
        if (seen.has(m.id)) return false;
        if (!norm(m.name).includes(term) && !norm(m.city).includes(term)) return false;
        seen.add(m.id);
        return true;
      }).sort((x, y) => x.distance_m - y.distance_m).slice(0, 20);
      sections.hidden = true;
      results.hidden = false;
      results.innerHTML = hits.length ? hits.map((m) => `<a class="ms-row" href="#/mosques/place/${encodeURIComponent(m.id)}">
          <span class="ico badge">${icon('kaaba', 18)}</span>
          <span class="txt"><b>${m.name ? localMosqueName(m.name) : 'مسجد بدون اسم مسجّل'}</b><small>${m.city || ''}</small></span>
          <span class="val">${fmtDist(m.distance_m)}</span></a>`).join('')
        : `<div class="empty">ما في نتائج لـ«${q.value}».</div>`;
    }, 220);
  });

  $('#msNear').addEventListener('click', () => { location.hash = '#/mosques/nearby'; });
  $('#msWorld').addEventListener('click', () => { location.hash = '#/mosques/famous'; });
}

/* ٢ — قريب منّي */
const RANGES = [1, 5, 10, 25, 50];
export async function renderNearby(root, state, save, go) {
  ctx = { state, save, go, api: ctx && ctx.api };
  const ms = msState();
  if (!ms.range) ms.range = 5;
  const range = Number(ms.range) || 5;
  const a0 = loc();
  root.innerHTML = `${head('المساجد القريبة منّي', a0.fromCity && a0.city ? `${a0.city} — المسافات من مركز المدينة` : '', '#/mosques')}
    <div class="page tight">
      <div class="ms-ranges">${RANGES.map((r) => `<button class="ms-range${r === range ? ' on' : ''}" data-r="${r}">${toAr(r)} كم</button>`).join('')}</div>
      <div id="msNote"></div>
      <div id="msList"><div class="empty">عم نحدد موقعك…</div></div>
      <div class="ms-src">البيانات من OpenStreetMap — © مساهمو OpenStreetMap (ODbL)</div>
    </div>`;
  const listEl = $('#msList');
  const noteEl = $('#msNote');
  const subEl = root.querySelector('.page-head .sub');
  const setSub = (t) => { if (subEl) subEl.textContent = t; };

  const notice = (text, withButtons) => {
    noteEl.innerHTML = `<div class="ms-locnote">
      <div class="t">${icon('info', 18)}<span>${text}</span></div>
      ${withButtons ? `<div class="b">
        <button class="ms-btn solid" id="msLocBtn">${icon('target', 18)} فعّل الموقع</button>
        <button class="ms-btn out" id="msCityBtn">${icon('pin', 18)} اختار مدينتك</button>
        ${geoErr === 'gps_off' || geoErr === 'gps-off'
          ? '<button class="ms-btn out" id="msGpsBtn">افتح إعدادات الموقع</button>' : ''}
      </div>` : ''}</div>`;
    const lb = $('#msLocBtn', noteEl);
    const cb = $('#msCityBtn', noteEl);
    const gb = $('#msGpsBtn', noteEl);
    if (lb) lb.addEventListener('click', () => { notice('عم نحدد موقعك…', false); askGps(); });
    if (cb) cb.addEventListener('click', () => pickCity(() => renderNearby(root, state, save, go)));
    if (gb) gb.addEventListener('click', () => {
      if (!Geo.openSettings('gps')) toast('افتح إعدادات الجهاز ← الموقع');
    });
  };

  const paint = (a, items, offline) => {
    if (!items.length) {
      listEl.innerHTML = `<div class="empty">ما في مساجد مسجّلة بـOpenStreetMap بهالنطاق. جرّب نطاق أوسع.</div>`;
      return;
    }
    const withDist = items
      .map((m) => ({ ...m, distance_m: distanceM(a.lat, a.lng, m.lat, m.lng) }))
      .filter((m) => m.distance_m <= range * 1000)
      .sort((x, y) => x.distance_m - y.distance_m);
    if (!withDist.length) {
      listEl.innerHTML = `<div class="empty">ما في مساجد مسجّلة بهالنطاق. جرّب نطاق أوسع.</div>`;
      return;
    }
    listEl.innerHTML = `${offline ? '<div class="ms-offline">ما في نت — هاي آخر قائمة محفوظة.</div>' : ''}
      ${withDist.map((m) => `<a class="ms-row" href="#/mosques/place/${encodeURIComponent(m.id)}">
        <span class="ico badge">${icon('kaaba', 18)}</span>
        <span class="txt"><b>${m.name || 'مسجد بدون اسم مسجّل'}</b>
          <small>${TYPE_LABEL[m.type] || 'مسجد'}${m.address ? ' · ' + m.address : ''}${m.city ? ' · ' + m.city : ''}</small></span>
        <span class="val">${fmtDist(m.distance_m)}</span></a>`).join('')}`;
  };

  const fetchFor = async (a) => {
    const c = cacheGet(a.lat, a.lng);
    if (c) paint(a, c.items, false);
    try {
      const items = await overpass(a.lat, a.lng, Math.max(5000, range * 1000));
      cacheSet(a.lat, a.lng, items);
      paint(a, items, false);
    } catch (e) {
      if (c) { toast('ما قدرنا نحدّث القائمة — هاي آخر قائمة محفوظة'); return; }
      const online = (typeof navigator === 'undefined' || navigator.onLine !== false);
      listEl.innerHTML = `<div class="ms-offline">
        <div class="t">${icon('info', 18)}<span><b>ما قدرنا نوصل لخريطة المساجد هلق</b>
          <small>${online ? 'الإنترنت شغال عندك، بس سيرفر الخريطة ما رد. جرّب مرة تانية.' : 'الجهاز مش موصول بالإنترنت. وصّل النت وجرّب مرة تانية.'}</small></span></div>
        <button class="ms-btn solid" id="msRetryFetch">جرّب مرة تانية</button>
        <div class="ms-src" style="margin-top:8px">أو شوف «المساجد المشهورة» — محفوظة داخل التطبيق.</div>
      </div>`;
      const rb = $('#msRetryFetch', listEl);
      if (rb) rb.addEventListener('click', () => {
        listEl.innerHTML = '<div class="empty">عم نجيب المساجد…</div>';
        fetchFor(a);      /* محاولة وحدة بس — بلا حلقة */
      });
    }
  };

  /* طلب الموقع بيصير هون — لأنو المستخدم هو اللي ضغط «المساجد القريبة منّي» */
  /* طلب واحد بس بنفس الوقت — ما في إعادة طلب تلقائية، وما في إعادة رسم أثناء الانتظار */
  const askGps = async () => {
    if (askGps.busy) return;
    askGps.busy = true;
    let pos = null;
    try { pos = await geolocate(); } catch (e) { pos = null; }
    askGps.busy = false;
    if (!pos) {
      const a = loc();
      const noGps = geoErr === 'gps_off' || geoErr === 'gps-off';
      notice(noGps
        ? (a.city
          ? `خدمة الموقع مقفولة بالجهاز — فعّلها من إعدادات الجهاز، أو اختار مدينتك. عم نعرض مساجد ${a.city}.`
          : 'خدمة الموقع مقفولة بالجهاز — فعّلها من إعدادات الجهاز، أو اختار مدينتك لنعرضلك المساجد حواليها.')
        : (a.city
          ? `ما قدرنا نحدد موقعك. عم نعرض مساجد ${a.city} — المسافات من مركز المدينة.`
          : 'ما قدرنا نحدد موقعك. اسمح للتطبيق بالوصول للموقع، أو اختار مدينتك لنعرضلك المساجد حواليها.'), true);
      if (a.city) { setSub(`${a.city} — المسافات من مركز المدينة`); fetchFor(a); }
      else {
        setSub('');
        listEl.innerHTML = '<div class="empty">ما في موقع محدد — اضغط «فعّل الموقع» أو «اختار مدينتك» من فوق.</div>';
      }
      return;
    }
    setGps(pos);
    nearbyAsked = true;
    const a = loc();
    setSub('موقعك الحالي');
    noteEl.innerHTML = '';
    fetchFor(a);
  };

  $$('.ms-range', root).forEach((b) => b.addEventListener('click', () => {
    msState().range = Number(b.dataset.r);
    save();
    renderNearby(root, state, save, go);
  }));

  if (ms.gps && !ms.city) { setSub('موقعك الحالي'); fetchFor(a0); }
  else if (!nearbyAsked) { nearbyAsked = true; askGps(); }
  else {
    /* رجعنا لنفس الشاشة بعد محاولة سابقة: منعرض الحالة بلا ما نعيد الطلب */
    const a = loc();
    notice(a.city
      ? `ما قدرنا نحدد موقعك. عم نعرض مساجد ${a.city} — المسافات من مركز المدينة.`
      : 'ما قدرنا نحدد موقعك. اسمح للتطبيق بالوصول للموقع، أو اختار مدينتك لنعرضلك المساجد حواليها.', true);
    if (a.city) { setSub(`${a.city} — المسافات من مركز المدينة`); fetchFor(a); }
  }
}
/* ٣ — صفحة مسجد */
export async function renderPlace(root, state, save, go, id) {
  ctx = { state, save, go, api: ctx && ctx.api };
  await ensure();
  const l = loc();
  const decoded = decodeURIComponent(id || '');
  let m = famous().find((x) => x.id === decoded);
  if (!m) {
    const cached = cacheGet();
    const near = cached ? cached.items.find((x) => x.id === decoded) : null;
    const saved = favs().find((x) => x.id === decoded);
    if (near) m = near;
    else if (saved) m = saved;
  }
  if (!m) {
    root.innerHTML = `${head('مسجد', '', '#/mosques')}<div class="page"><div class="empty">ما لقينا هالمسجد. ارجع للقائمة وجرّب من جديد.</div></div>`;
    return;
  }
  const d = distanceM(l.lat, l.lng, m.lat, m.lng);
  const times = ctx.api && ctx.api.timesForPlace ? ctx.api.timesForPlace(m.lat, m.lng) : null;
  const nextKey = times && ctx.api.nextKeyForPlace ? ctx.api.nextKeyForPlace(m.lat, m.lng) : null;
  const names = (ctx.api && ctx.api.PRAYER_NAMES) || {};
  const svc = m.services || {};
  /* الخدمات: منعرض بس اللي عندنا عليها معلومة فعليّة من وسوم OSM (yes/no).
     الخدمة بلا وسم ما بتنعرض أبدًا، وإذا ما في ولا خدمة معروفة بينشال القسم كامل. */
  const SVC = [['water', 'ماء'], ['wc', 'دورات مياه'], ['women', 'مصلى نساء'], ['parking', 'موقف سيارات'], ['accessible', 'مدخل لذوي الاحتياجات'], ['library', 'مكتبة']];
  const svcKnown = SVC.filter(([k]) => svc[k] === true || svc[k] === false);
  /* سطر خدمة: المعروف من OSM حقيقة (متوفر/غير متوفر)، وتقدير الذكاء الاصطناعي بيتكتب
     «متوقع/غير متوقع» بحدود منقّطة حتى يبان إنو تقدير مو حقيقة. */
  const svcRow = (k, lb, v, est) => `<div class="ms-svc${v === true ? ' yes' : ' no'}${est ? ' est' : ''}">
    <span class="d">${v === true ? '✓' : '✕'}</span><span class="t">${lb}</span>
    <span class="s">${est ? (v === true ? 'متوقع' : 'غير متوقع') : (v === true ? 'متوفر' : 'غير متوفر')}</span></div>`;
  const svcHtml = (aiRec) => {
    const ai = (aiRec && aiRec.s) || {};
    const rows = [];
    let anyEst = false;
    SVC.forEach(([k, lb]) => {
      if (svc[k] === true || svc[k] === false) rows.push(svcRow(k, lb, svc[k], false));
      else if (ai[k] === true || ai[k] === false) { rows.push(svcRow(k, lb, ai[k], true)); anyEst = true; }
    });
    if (!rows.length) return '';                 /* ما في معلومة ولا تقدير → القسم مخفي كامل */
    const head = anyEst
      ? '<div class="ms-est-head"><span class="h">الخدمات</span><span class="ms-est-chip">تقدير</span></div>'
        + '<div class="ms-est-note">تقدير من الذكاء الاصطناعي — غير موثّق</div>'
      : '<div class="ms-h2">الخدمات</div>';
    return `${head}<div class="ms-svcs" id="msSvcBox">${rows.join('')}</div>`;
  };
  const photo = m.photo ? `assets/mosque/${m.photo}` : '';
  root.innerHTML = `
    <div class="ms-place">
      <div class="ms-hero" ${photo ? `style="background-image:url(${photo})"` : ''}>
        <a class="ms-glass right" href="#/mosques" aria-label="رجوع">${icon('back', 20)}</a>
        <button class="ms-glass left${isFav(m.id) ? ' on' : ''}" id="msFav" aria-label="المفضلة">${icon('bookmarks', 20)}</button>
        <div class="ms-hero-txt">
          <div class="nm" id="msName">${m.name ? localMosqueName(m.name) : 'مسجد بدون اسم مسجّل'}</div>
          <div class="ct" id="msPlace">${[m.city, m.country].filter(Boolean).join(' — ') || 'موقع غير معروف'}<span class="ms-badge">${fmtDist(d)}</span></div>
        </div>
      </div>
      <div class="ms-body">
        <div class="ms-minimap" id="msMini"></div>
        <div class="ms-2btns">
          <a class="ms-btn solid" href="https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}" target="_blank" rel="noopener">${icon('pin', 18)} الاتجاهات</a>
          <a class="ms-btn out" href="#/qibla">${icon('compass', 18)} القبلة</a>
        </div>
        <div class="ms-h2">مواقيت الصلاة</div>
        <div class="ms-times">${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => `
          <div class="ms-t${k === nextKey ? ' now' : ''}"><span class="n">${names[k] || k}</span>
          <span class="v num">${times && times[k] != null ? ctx.api.fmtClock(times[k]) : '—'}</span></div>`).join('')}</div>
        <div class="ms-iqama">أوقات الإقامة: لم يتم توفير وقت الإقامة</div>
        <div id="msSvcHost">${svcHtml(aiCacheGet(m.id))}</div>
        ${m.about ? `<div class="ms-h2">نبذة</div><div class="ms-about">${m.about}</div>` : ''}
        <div class="ms-src">${m.source === 'osm' ? 'بيانات المسجد من OpenStreetMap — © مساهمو OpenStreetMap (ODbL)' : 'صورة من ويكيميديا كومنز (رخصة حرة) — الإحداثيات من ويكيبيديا'}${l.fromCity && l.city ? ' · المسافات محسوبة من مركز المدينة (' + l.city + ')' : ''}</div>
      </div>
    </div>`;
  /* خدمات ناقصة؟ طلب واحد للبحث (إذا الطبقة مفعّلة) وبعدها إعادة رسم الموضع بس */
  if (svcKnown.length < 2) {
    aiFetch(m, (rec) => {
      const host = $('#msSvcHost');
      if (host) host.innerHTML = svcHtml(rec);
    });
  }
  const mini = buildMap($('#msMini'), { lat: m.lat, lng: m.lng, z: 16, noControls: true });
  mini.paint();
  mini.addMarks([{ id: m.id, lat: m.lat, lng: m.lng, name: m.name }], null, m.id);
  $('#msFav').addEventListener('click', () => {
    toggleFav(m);
    $('#msFav').classList.toggle('on', isFav(m.id));
    toast(isFav(m.id) ? 'انضاف للمفضلة' : 'انشال من المفضلة');
  });

  /* اسم المسجد: الاسم المعتمد للغات (للمشاهير بس)، وإلا الاسم الأصلي كما هو — بلا نقل حرفي */
  if (lang() !== 'ar') {
    const nmEl = $('#msName');
    const plEl = $('#msPlace');
    if (nmEl && m.name && nmEl.isConnected) nmEl.textContent = localMosqueName(m.name);
    const paint = (v) => {
      if (!v || !plEl || !plEl.isConnected) return;
      if (!v.city && !v.country) return;
      const badge = plEl.querySelector('.ms-badge');
      const line = [v.city || m.city, v.country || m.country].filter(Boolean).join(' — ');
      plEl.textContent = line;
      if (badge) plEl.appendChild(badge);
    };
    const hit = cachedPlace(m.lat, m.lng);
    if (hit) paint(hit);
    else fetchPlace(m.lat, m.lng).then(paint).catch(() => {});
  }
}

/* ٤ — المساجد المشهورة */
export async function renderFamous(root, state, save, go) {
  ctx = { state, save, go, api: ctx && ctx.api };
  const data = await ensure();
  if (!data.length) {
    root.innerHTML = `${head('مساجد مشهورة', '', '#/mosques')}<div class="page"><div class="empty">ما قدرنا نحمّل القائمة.</div></div>`;
    return;
  }
  const hero = data[0];
  root.innerHTML = `${head('مساجد مشهورة', 'من العالم الإسلامي', '#/mosques')}
    <div class="page tight">
      <a class="ms-hero-card" href="#/mosques/place/${hero.id}">
        <span class="ph" style="background-image:url(assets/mosque/${hero.photo})"></span>
        <span class="txt"><b>${localMosqueName(hero.name)}</b><small>${hero.city} — ${hero.country}</small></span>
      </a>
      <div class="ms-grid">
        ${data.slice(1).map((m) => `<a class="ms-tile" href="#/mosques/place/${m.id}">
          <span class="ph" style="background-image:url(assets/mosque/${m.photo})"></span>
          <span class="nm">${localMosqueName(m.name)}</span><span class="ct">${m.city}</span></a>`).join('')}
      </div>
    </div>`;
}

/* ٥ — المفضلة */
export function renderFavs(root, state, save, go) {
  ctx = { state, save, go, api: ctx && ctx.api };
  const list = favs();
  root.innerHTML = `${head('مساجدي', list.length ? `مساجد محفوظة · ${toAr(list.length)}` : 'ما في مساجد محفوظة', '#/mosques')}
    <div class="page tight">
      ${list.length ? list.map((m) => `<a class="ms-row" href="#/mosques/place/${encodeURIComponent(m.id)}">
        <span class="ico badge">${icon('kaaba', 18)}</span>
        <span class="txt"><b>${m.name ? localMosqueName(m.name) : 'مسجد'}</b><small>${m.city || ''}</small></span>
        <span class="val">${icon('chevron', 18)}</span></a>`).join('')
    : `<div class="empty">ما في مساجد محفوظة هون. افتح أي مسجد واضغط العلامة ليضل عندك.</div>`}
      <div class="ms-src">المفضلة محفوظة على جهازك.</div>
    </div>`;
}

/* واجهة صغيرة للتطبيق */
export function boot(api) { ctx = { ...(ctx || {}), api }; }
export function rowSub(state) {
  const n = state && state.mosques && Array.isArray(state.mosques.favs) ? state.mosques.favs.length : 0;
  return n ? `مساجد محفوظة · ${toAr(n)} · قريب منّي · مشهورة` : 'خريطة · قريب منّي · مساجد مشهورة';
}
