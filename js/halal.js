/* SHAM PRO — دليل الطعام الحلال (قسم ٢٤)
   الدليل بيمشي على موقع المستخدم بس (بلا مدن).
   بيانات حقيقية من OpenStreetMap (Overpass API). ما في ولا مطعم مخترع:
   إذا المنطقة فاضية، الشاشة بتقول «ما في مطاعم مسجّلة هون».
   حالة الحلال: «حلال» بس إذا المصدر موسوم diet:halal=yes، و«غير حلال» إذا =no،
   وغير هيك «غير معروف». */
import { $, toAr, icon } from './util.js';
import * as Geo from './geo.js';

const ENDPOINTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const CACHE_MS = 60 * 60 * 1000;
const MAX_ITEMS = 40;
const RADIUS = 2000;
const AI_ENDPOINT = 'https://sham-ai.sweets-subhi.workers.dev';
const AI_CACHE = 'halal.ai.v2';
const AI_CACHE_MAX = 600;

const CUISINE = {
  kebab: 'مشاوي', burger: 'برغر', pizza: 'بيتزا', chicken: 'دجاج', doner: 'دونر', turkish: 'تركي',
  regional: 'مأكولات محلية', fish: 'سمك', seafood: 'بحري', sushi: 'سوشي', lahmacun: 'لحم بعجين',
  pide: 'بيدة', cafe: 'مقهى', coffee_shop: 'قهوة', dessert: 'حلويات', ice_cream: 'بوظة',
  sandwich: 'سندويش', asian: 'آسيوي', chinese: 'صيني', arabian: 'عربي', lebanese: 'لبناني',
  syrian: 'سوري', international: 'عالمي', fast_food: 'وجبات سريعة', steak_house: 'ستيك',
  breakfast: 'فطور', grill: 'مشاوي', local: 'محلي', tea: 'شاي', bakery: 'مخبز',
};

let st = { status: 'idle', items: [], centre: null, label: 'موقعك', err: '', ai: {}, aiBusy: false };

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

/* ---------------- الجسر الأصلي (اختياري) ---------------- */
function bridges() {
  try { return [window.ShamNative, window.ShamPro].filter((x) => x && typeof x === 'object'); } catch (e) { return []; }
}
function bridgeCall(name) {
  for (const S of bridges()) {
    if (typeof S[name] !== 'function') continue;
    try { S[name](); return true; } catch (e) { /* تجاهل */ }
  }
  return false;
}
/* طلب إذن الموقع من النظام (بيطلع نافذة السماح داخل التطبيق) */
function askNativeLocation() {
  if (bridgeCall('requestLocationPermission')) return true;
  return false;
}
/* فتح إعدادات الموقع بالهاتف (GPS) — وإذا الجسر ما فيه، منرجع لإعدادات التطبيق */
function openLocationSettings() {
  if (bridgeCall('openLocationSettings')) return true;
  if (bridgeCall('openSettings')) return true;
  if (bridgeCall('openAppSettings')) return true;
  return false;
}

/* القراءة عبر جسر الموقع الموحّد: نيتف أولًا، وبعدها المتصفح */
function devicePosition(ms) {
  return Geo.fix(ms)
    .then((p) => ({ lat: p.lat, lon: p.lng }))
    .catch((e) => {
      const code = (e && e.error === 'denied') ? 1 : 2;
      throw { code, message: (e && e.error) || 'fix-failed' };
    });
}

/* تقدير الحلال بالذكاء الاصطناعي — بينكاش على الجهاز وعلى الـworker (KV) */
function aiCacheRead() {
  try { const o = JSON.parse(localStorage.getItem(AI_CACHE) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
}
function aiCacheWrite(map) {
  try {
    const keys = Object.keys(map);
    if (keys.length > AI_CACHE_MAX) keys.slice(0, keys.length - AI_CACHE_MAX).forEach((k) => delete map[k]);
    localStorage.setItem(AI_CACHE, JSON.stringify(map));
  } catch (e) { /* مساحة ممتلئة */ }
}
const aiKeyOf = (it) => (String(it.name) + '|' + String(it.cuisine)).toLowerCase();
function deviceId() {
  try {
    let d = localStorage.getItem('halal.dev') || '';
    if (d.length < 6) {
      d = 'd-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 24) : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
      localStorage.setItem('halal.dev', d);
    }
    return d;
  } catch (e) { return 'd-unknown-device'; }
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
const DISCLAIMER = 'تقدير — اسأل المطعم قبل ما تاكل.';

function aiOf(it) {
  const a = st.ai[it.id];
  return a && a.v === 'likely' ? a : null;
}

function tagHtml(it) {
  if (it.halal === 'yes') return '<span class="hal-tag hal">حلال</span>';
  if (it.halal === 'no') return '<span class="hal-tag no">غير حلال</span>';
  if (aiOf(it)) return '<span class="hal-tag likely">مرجّح حلال</span>';
  return '<span class="hal-tag unk">غير معروف</span>';
}

function whyHtml(it) {
  const a = aiOf(it);
  if (!a) return '';
  return `<small class="hal-why">${a.r || 'الاسم والنوع بيوحي إنه حلال'}</small><small class="hal-disc">${DISCLAIMER}</small>`;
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
      <span class="hal-t"><b>${it.name}</b><small>${it.cuisine}</small>${whyHtml(it)}</span>
      <span class="hal-d">${fmtDist(it.km)}</span>
      ${tagHtml(it)}
    </button>`;
}

function permHtml(kind) {
  const denied = kind === 'denied';
  /* إذن مرفوض نهائي من النظام: ما في فايدة من «جرّب مرة ثانية» — لازم يفتح أذونات التطبيق */
  const hard = denied && Geo.perm() === 'denied';
  return `<div class="frame hal-perm">
      <span class="ico">${icon('pin', 26)}</span>
      <b>${denied ? 'لازم تشغّل الموقع' : 'ما قدرنا نحدد موقعك'}</b>
      <small>${hard
        ? 'إذن الموقع مرفوض للتطبيق. افتح أذونات التطبيق وشغّل «الموقع»، وبنرجع منحاول لحالنا أول ما ترجع.'
        : denied
          ? 'دليل المطاعم بيمشي على موقعك بس، وبدون تشغيل الموقع ما منقدر نجيب المطاعم القريبة منك. افتح الموقع من الإعدادات وبعدين جرّب مرة ثانية.'
          : 'الجهاز ما عطانا موقع. جرّب مرة ثانية، وإذا ضل ما بيجي شغّل الموقع من إعدادات الهاتف.'}</small>
      ${hard
        ? '<button class="btn solid" id="halAppPerm">افتح صلاحيات التطبيق</button>'
        : '<button class="btn solid" id="halSettings">فتح الموقع</button>'}
      ${hard ? '' : `<button class="btn" id="halRetry">${st.retrying ? 'عم نحاول…' : 'جرّب مرة ثانية'}</button>`}
      <button class="btn" id="halCity">اختار مدينتك</button>
      <div class="hint">${hard
        ? 'الطريق اليدوي: إعدادات الهاتف ← التطبيقات ← شام برو ← الأذونات ← الموقع ← السماح. أو اختار مدينتك.'
        : 'الطريق اليدوي: الإعدادات ← الموقع ← تشغيل. أو اختار مدينة ومنعرض المطاعم حواليها.'}</div>
    </div>`;
}

function listHtml() {
  if (st.status === 'locating') return '<div class="hal-load">عم نحدد موقعك…</div>';
  if (st.status === 'denied' || st.status === 'nofix') return permHtml(st.status);
  if (st.status === 'loading') return '<div class="hal-load">عم نجيب المطاعم القريبة منك من OpenStreetMap…</div>';
  if (st.status === 'error') return `<div class="hal-empty"><b>المصدر مشغول — ما وصلنا الجواب</b><small>OpenStreetMap ما ردّ بسرعة. جرّب مرة ثانية بعد شوي.</small>
      <button class="btn" id="halRetry">حاول مرة ثانية</button></div>`;
  if (!st.items.length) return `<div class="hal-empty"><b>ما في مطاعم مسجّلة هون</b>
      <small>OpenStreetMap ما فيه ولا مطعم مسجّل حواليك (٢ كم). جرّب مرة ثانية إذا كنت بمنطقة تانية.</small></div>`;
  const busy = st.aiBusy ? ' · عم نقدّر الحلال…' : '';
  return `<div class="hal-sect"><b>الأقرب أولاً</b><small>${toAr(st.items.length)} مطعم · حولك ٢ كم${busy}</small></div>` +
    st.items.map((it, n) => rowHtml(it, n)).join('') +
    `<div class="hal-note">المصدر: OpenStreetMap · «حلال» بس إذا المصدر مذكور فيه · «مرجّح حلال» تقدير من الاسم والنوع — مش شهادة.</div>`;
}

export function render(view, state, save) {
  const root = typeof view === 'function' ? view() : view;
  st = { status: 'idle', items: [], centre: null, label: 'موقعك', err: '', ai: {}, aiBusy: false, retrying: false };
  let detail = null;

  const paint = () => {
    const map = st.items.length && st.centre ? mapHtml(st.items, st.centre) : '';
    root.innerHTML = `<div class="page-head"><span class="icon-btn" onclick="history.back()">${icon('back', 20)}</span>
      <div><h1>دليل الطعام الحلال</h1><div class="sub">مطاعم حول موقعك — بيانات OpenStreetMap</div></div>
      <div class="spacer"></div><span class="icon-btn" id="halWhere">${icon('pin', 18)}</span></div>
      <div class="page hal-page">
        ${map}
        ${listHtml()}
      </div>`;
    root.querySelectorAll('.hal-row').forEach((r) => r.addEventListener('click', () => openDetail(+r.dataset.i)));
    root.querySelectorAll('.hal-pin').forEach((p) => p.addEventListener('click', () => openDetail(+p.dataset.i)));
    const rt = $('#halRetry');
    if (rt) rt.addEventListener('click', () => {
      if (st.retrying) return;                 /* ما منكرر الضغط */
      st.retrying = true;
      Geo.retryPermission();                   /* بفكّ قفل الرفض وبيسمح بطلب إذن جديد */
      askNativeLocation();                     /* نافذة إذن النظام من جديد إذا الغلاف سمح */
      paint();                                 /* الزر بيصير «عم نحاول…» */
      start(true);
    });
    const ap = $('#halAppPerm');
    if (ap) ap.addEventListener('click', () => {
      const opened = Geo.openSettings('app') || openLocationSettings();
      if (!opened) {
        const hint = root.querySelector('.hal-perm .hint');
        if (hint) { hint.textContent = 'ما قدرنا نفتح الأذونات من هون — افتحها بيدك: إعدادات الهاتف ← التطبيقات ← شام برو ← الأذونات ← الموقع.'; hint.style.color = 'var(--gold)'; }
      }
    });
    const stb = $('#halSettings');
    if (stb) stb.addEventListener('click', () => {
      const opened = openLocationSettings();
      if (!opened) {
        const hint = root.querySelector('.hal-perm .hint');
        if (hint) { hint.textContent = 'ما قدرنا نفتح الإعدادات من هون — افتحها بيدك: الإعدادات ← الموقع ← تشغيل.'; hint.style.color = 'var(--gold)'; }
      }
    });
    const wh = $('#halWhere');
    if (wh) wh.addEventListener('click', () => start(true));
    const hcity = $('#halCity');
    if (hcity) hcity.addEventListener('click', () => {
      Geo.citySheet({
        onPick: (c) => { st.status = 'loading'; paint(); loadAround(Number(c.lat), Number(c.lng), c.city, true); },
      });
    });
  };

  /* ١) موقع الجهاز  ٢) إذن مرفوض؟ شاشة صريحة  ٣) المطاعم من OSM */
  const start = async (fresh) => {
    detail = null;
    st.items = []; st.centre = null; st.status = 'locating'; st.retrying = true; paint();
    /* حالة التحميل لازم تبان شوي حتى لو الرد رجع فورًا (بلا ما يبين الزر ميت) */
    const shownAt = Date.now();
    const keepLoading = async () => {
      const left = 650 - (Date.now() - shownAt);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
    };
    let pos = null;
    /* الإذن بينطلب جوّا Geo.fix مرة وحدة — ما منكرر الطلب من هون */
    try {
      pos = await devicePosition(14000);
    } catch (e) {
      const code = e && e.code;
      await keepLoading();
      st.retrying = false;
      if (code === 1) {
        st.status = 'denied'; paint(); return;
      }
      st.status = 'nofix'; paint(); return;
    }
    const lat = Number(pos.lat), lon = Number(pos.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) { await keepLoading(); st.retrying = false; st.status = 'nofix'; paint(); return; }
    await keepLoading();          /* حالة «عم نحاول…» لازم تبان قبل ما نروح لجلب المطاعم */
    st.retrying = false;
    await loadAround(lat, lon, 'موقعك', fresh);
  };

  /* أول ما يرجع من إعدادات النظام وبإذن ممنوح — منحاول لحالنا */
  const onGranted = () => {
    if (!root.isConnected) { window.removeEventListener('shampro:locationGranted', onGranted); return; }
    if (st.status === 'denied' || st.status === 'nofix' || st.status === 'idle') start(true);
  };
  window.addEventListener('shampro:locationGranted', onGranted);
  window.__shamHalalRetry = onGranted;
  const onVis = () => {
    if (document.visibilityState !== 'visible') return;
    if (Geo.perm() !== 'granted') return;
    if (st.status === 'denied' || st.status === 'nofix') { Geo.clearBlocked(); start(true); }
  };
  document.addEventListener('visibilitychange', onVis);

  /* جلب المطاعم حول نقطة — موقعك أو مركز المدينة اللي اخترتها */
  const loadAround = async (lat, lon, label, fresh) => {
    st.centre = { lat, lon, label };
    st.label = label;
    const key = `halal.v2.${lat.toFixed(3)},${lon.toFixed(3)}`;
    st.status = 'loading'; paint();
    if (!fresh) {
      const hit = cacheGet(key);
      if (hit) { st.items = hit; st.status = 'ok'; paint(); estimates(); return; }
    }
    try {
      const els = await overpass(lat, lon, RADIUS);
      const items = parse(els, lat, lon);
      st.items = items; st.status = 'ok'; st.err = '';
      cacheSet(key, items);
      paint();
      estimates();
    } catch (e) {
      st.status = 'error'; st.err = String((e && e.message) || '');
    }
    paint();
  };

  /* تقدير الحلال: من الكاش أول، وبعدين من الـworker (اللي بيكاشي بالـKV) */
  const estimates = async () => {
    const local = aiCacheRead();
    const unknown = st.items.filter((it) => it.halal === 'unknown');
    let got = 0;
    for (const it of unknown) {
      const c = local[aiKeyOf(it)];
      if (c && (c.v === 'likely' || c.v === 'unknown')) { st.ai[it.id] = c; got++; }
    }
    const need = unknown.filter((it) => !st.ai[it.id]);
    if (got) paint();
    if (!need.length) return;
    st.aiBusy = true; paint();
    try {
      const r = await fetch(`${AI_ENDPOINT}/halal`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ deviceId: deviceId(), items: need.map((it) => ({ name: it.name, cuisine: it.cuisine })) }),
      });
      const j = await r.json().catch(() => null);
      if (j && j.ok && Array.isArray(j.results)) {
        for (const row of j.results) {
          const it = need[Number(row && row.i)];
          if (!it) continue;
          const rec = { v: row.v === 'likely' ? 'likely' : 'unknown', r: String((row && row.r) || '') };
          st.ai[it.id] = rec;
          local[aiKeyOf(it)] = rec;
        }
        aiCacheWrite(local);
      }
    } catch (e) { /* الشبكة ما ساعدت — بيضل «غير معروف» بلا أي تخمين */ }
    st.aiBusy = false; paint();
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
            <div style="flex:1"><b>${it.name}</b><small>${it.cuisine} · ${fmtDist(it.km)} منك</small>${whyHtml(it)}</div>
            ${tagHtml(it)}
          </div>
          <div class="hal-line">${icon('pin', 16)}<span>${it.street || 'ما في شارع بالمصدر'}</span><small>الشارع</small></div>
          <div class="hal-line">${icon('phone', 16)}<span dir="ltr" style="direction:ltr;unicode-bidi:isolate">${it.phone || 'ما في رقم بالمصدر'}</span><small>تلفون</small></div>
          <div class="hal-line">${icon('nav', 16)}<span>${fmtDist(it.km)}</span><small>توجيهات</small></div>
          <div class="hal-note">${it.halal === 'yes' ? 'المصدر بيقول إنه حلال.' : it.halal === 'no' ? 'المصدر بيقول إنه مش حلال.' : (aiOf(it) ? 'التقدير من اسم المطعم ونوعه — مش شهادة ولا تأكيد.' : 'حالة الحلال مو مذكورة بـOpenStreetMap — إسأل المطعم قبل ما تاكل.')}</div>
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
  start(false);
}

export function rowSub(state) {
  return 'مطاعم حلال قريبة منك — بيانات مفتوحة';
}
