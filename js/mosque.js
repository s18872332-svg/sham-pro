/* SHAM PRO — دليل المساجد (Mosque Finder)
   النطاق المعتمد: خريطة · قريب منّي · صفحة مسجد · المساجد المشهورة · المفضلة.
   البيانات حقيقية: مساجد قريبة من OpenStreetMap عبر Overpass، والمشهورة من قائمة موثّقة بإحداثياتها.
   الخريطة: بلاطات OpenStreetMap/CARTO بستايل عاجي، بلا أي مكتبة خارجية. */
import { $, $$, toAr, icon, toast, asList, sectionUnavailable, pad2 } from './util.js';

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
  if (m < 950) return `${toAr(Math.round(m / 10) * 10)} م`;
  return `${toAr((m / 1000).toFixed(1))} كم`;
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

function cacheGet() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (!c || !Array.isArray(c.items)) return null;
    if (Date.now() - (c.at || 0) > 1000 * 60 * 60 * 12) return null;
    return c;
  } catch (e) { return null; }
}
function cacheSet(lat, lng, items) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), lat, lng, items })); } catch (e) { /* ignore */ }
}

/* مساجد قريبة من OpenStreetMap (Overpass API) */
function overpass(lat, lng, radius) {
  const q = `[out:json][timeout:25];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng}););out center tags 120;`;
  return fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(q),
  })
    .then((r) => { if (!r.ok) throw new Error('overpass ' + r.status); return r.json(); })
    .then((j) => asList(j.elements).map((e) => {
      const la = e.lat != null ? e.lat : (e.center && e.center.lat);
      const lo = e.lon != null ? e.lon : (e.center && e.center.lon);
      if (la == null || lo == null) return null;
      const t = e.tags || {};
      return {
        id: 'osm-' + (e.type || 'node') + '-' + e.id,
        name: t.name || t['name:ar'] || t['name:en'] || '',
        type: t.amenity === 'place_of_worship' ? (t.building === 'mosque' ? 'mosque' : 'mosque') : 'mosque',
        lat: la,
        lng: lo,
        city: t['addr:city'] || '',
        address: [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '),
        services: {
          water: t.drinking_water === 'yes' ? true : null,
          wc: t.toilets === 'yes' ? true : null,
          women: t['prayer_hall:women'] === 'yes' ? true : null,
          parking: t.parking === 'yes' ? true : null,
          accessible: t.wheelchair === 'yes' ? true : null,
          library: t.library === 'yes' ? true : null,
        },
        source: 'osm',
      };
    }).filter(Boolean));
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
  wrap.innerHTML = `<div class="ms-tiles"></div><div class="ms-marks"></div>
    <div class="ms-attrib">© مساهمو OpenStreetMap</div>
    <div class="ms-zoom"><button data-z="in" aria-label="تكبير">+</button><button data-z="out" aria-label="تصغير">−</button></div>`;
  host.appendChild(wrap);
  const tiles = wrap.querySelector('.ms-tiles');
  const marks = wrap.querySelector('.ms-marks');
  const st = { z: o.z || 15, lat: o.lat, lng: o.lng };
  let dragging = false;
  let last = null;
  let moved = false;

  function paint() {
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 320;
    const c = project(st.lat, st.lng, st.z);
    const left = c.x - w / 2;
    const top = c.y - h / 2;
    const x0 = Math.floor(left / TILE);
    const y0 = Math.floor(top / TILE);
    const x1 = Math.floor((left + w) / TILE);
    const y1 = Math.floor((top + h) / TILE);
    const max = 2 ** st.z;
    let html = '';
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        if (y < 0 || y >= max) continue;
        const tx = ((x % max) + max) % max;
        const sx = Math.round(x * TILE - left);
        const sy = Math.round(y * TILE - top);
        html += `<img src="${TILE_URL(st.z, tx, y)}" style="left:${sx}px;top:${sy}px" alt="" loading="lazy">`;
      }
    }
    tiles.innerHTML = html;
    marks.querySelectorAll('[data-lat]').forEach((m) => {
      const p = project(Number(m.dataset.lat), Number(m.dataset.lng), st.z);
      m.style.transform = `translate(${Math.round(p.x - left)}px,${Math.round(p.y - top)}px)`;
      m.style.display = (p.x - left < -60 || p.x - left > w + 60 || p.y - top < -60 || p.y - top > h + 60) ? 'none' : '';
    });
  }

  function addMarks(list, onPick, selectedId) {
    marks.innerHTML = list.map((m) => `
      <button class="ms-pin${m.id === selectedId ? ' on' : ''}" data-lat="${m.lat}" data-lng="${m.lng}" data-id="${m.id}" aria-label="${(m.name || 'مسجد').replace(/"/g, '')}">
        <span class="dot">${icon('kaaba', 15)}</span><span class="tail"></span>
      </button>`).join('');
    marks.querySelectorAll('.ms-pin').forEach((b) => b.addEventListener('click', () => {
      if (moved) return;
      if (onPick) onPick(b.dataset.id);
    }));
    paint();
  }

  wrap.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => {
    const next = st.z + (b.dataset.z === 'in' ? 1 : -1);
    st.z = Math.max(3, Math.min(19, next));
    if (o.onZoom) o.onZoom(st.z);
    paint();
  }));

  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-z]') || e.target.closest('.ms-pin')) return;
    dragging = true;
    moved = false;
    last = { x: e.clientX, y: e.clientY };
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    last = { x: e.clientX, y: e.clientY };
    const c = project(st.lat, st.lng, st.z);
    const p = unproject(c.x - dx, c.y - dy, st.z);
    st.lat = p.lat;
    st.lng = p.lng;
    paint();
  });
  wrap.addEventListener('pointerup', () => { dragging = false; setTimeout(() => { moved = false; }, 60); });
  wrap.addEventListener('pointercancel', () => { dragging = false; });

  /* تكبير بالعجلة على الحاسوب */
  wrap.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 12) return;
    e.preventDefault();
    st.z = Math.max(3, Math.min(19, st.z + (e.deltaY < 0 ? 1 : -1)));
    paint();
  }, { passive: false });

  return { wrap, addMarks, paint, state: st, center: () => ({ lat: st.lat, lng: st.lng }) };
}

/* ------------------------------------------------------------------ */
/* الشاشات                                                            */
/* ------------------------------------------------------------------ */
function loc() {
  const l = ctx.state.location || {};
  return { lat: Number(l.lat) || 33.5116, lng: Number(l.lng) || 36.3067, city: l.city || '', country: l.country || '' };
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
  root.innerHTML = `
    <div class="ms-home">
      <div class="ms-mapwrap" id="msMap"></div>
      <div class="ms-search">${icon('search', 18)}<input id="msQ" type="search" placeholder="دوّر على مسجد…" /></div>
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
  const l = loc();
  const map = buildMap($('#msMap'), { lat: l.lat, lng: l.lng, z: 14, tall: true });
  map.paint();

  let nearby = [];
  const meMark = () => {
    const me = document.createElement('div');
    me.className = 'ms-me';
    me.dataset.lat = l.lat;
    me.dataset.lng = l.lng;
    me.innerHTML = '<i></i>';
    $('.ms-marks', map.wrap).appendChild(me);
    map.paint();
  };
  const pins = (items) => {
    if (!items.length) { meMark(); return; }
    map.addMarks(items.slice(0, 80).map((m) => ({ id: m.id, lat: m.lat, lng: m.lng, name: m.name })),
      (id) => { location.hash = '#/mosques/place/' + encodeURIComponent(id); });
    meMark();
  };

  const cached = cacheGet();
  if (cached) { nearby = cached.items; pins(nearby); }
  else meMark();
  overpass(l.lat, l.lng, 5000).then((items) => { nearby = items; cacheSet(l.lat, l.lng, items); pins(items); }).catch(() => { /* بلا نت: بضل موقع المستخدم */ });

  const data = await ensure();
  $('#msStrip').innerHTML = data.map((m) => `
    <a class="ms-card" href="#/mosques/place/${m.id}">
      <span class="ph" style="background-image:url(assets/mosque/${m.photo || 'umayyad.webp'});background-position:${m.pos || 'center'}"></span>
      <span class="nm">${m.name}</span>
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
      const term = norm(q.value).trim();
      if (term.length < 2) { results.hidden = true; results.innerHTML = ''; sections.hidden = false; return; }
      const all = [...data.map((m) => ({ ...m, distance_m: distanceM(l.lat, l.lng, m.lat, m.lng) })),
        ...nearby.map((m) => ({ ...m, distance_m: distanceM(l.lat, l.lng, m.lat, m.lng) }))];
      const seen = new Set();
      const hits = all.filter((m) => {
        if (seen.has(m.id)) return false;
        if (!norm(m.name).includes(term) && !norm(m.city).includes(term)) return false;
        seen.add(m.id);
        return true;
      }).sort((a, b) => a.distance_m - b.distance_m).slice(0, 20);
      sections.hidden = true;
      results.hidden = false;
      results.innerHTML = hits.length ? hits.map((m) => `<a class="ms-row" href="#/mosques/place/${encodeURIComponent(m.id)}">
          <span class="ico badge">${icon('kaaba', 18)}</span>
          <span class="txt"><b>${m.name || 'مسجد بدون اسم مسجّل'}</b><small>${m.city || ''}</small></span>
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
  if (!ctx.state.mosques || !ctx.state.mosques.range) {
    ctx.state.mosques = ctx.state.mosques || { favs: [] };
    ctx.state.mosques.range = 5;
  }
  const l = loc();
  const range = Number(ctx.state.mosques.range) || 5;
  root.innerHTML = `${head('المساجد القريبة منّي', `${l.city}${l.country ? ' — ' + l.country : ''}`, '#/mosques')}
    <div class="page tight">
      <div class="ms-ranges">${RANGES.map((r) => `<button class="ms-range${r === range ? ' on' : ''}" data-r="${r}">${toAr(r)} كم</button>`).join('')}</div>
      <div id="msList"><div class="empty">عم ندوّر على المساجد القريبة…</div></div>
      <div class="ms-src">البيانات من OpenStreetMap — © مساهمو OpenStreetMap (ODbL)</div>
    </div>`;
  const listEl = $('#msList');
  $$('.ms-range', root).forEach((b) => b.addEventListener('click', () => {
    ctx.state.mosques.range = Number(b.dataset.r);
    save();
    renderNearby(root, state, save, go);
  }));

  const paint = (items, offline) => {
    if (!items.length) {
      listEl.innerHTML = `<div class="empty">ما في مساجد مسجّلة بـOpenStreetMap بهالنطاق. جرّب نطاق أوسع.</div>`;
      return;
    }
    const withDist = items
      .map((m) => ({ ...m, distance_m: distanceM(l.lat, l.lng, m.lat, m.lng) }))
      .filter((m) => m.distance_m <= range * 1000)
      .sort((a, b) => a.distance_m - b.distance_m);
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

  const c = cacheGet();
  if (c) paint(c.items, false);
  try {
    const items = await overpass(l.lat, l.lng, Math.max(5000, range * 1000));
    cacheSet(l.lat, l.lng, items);
    paint(items, false);
  } catch (e) {
    if (!c) {
      listEl.innerHTML = `<div class="empty">ما قدرنا نجيب المساجد — لازم إنترنت. جرّب مرة تانية أو شوف «المساجد المشهورة».</div>`;
    }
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
  const svcRow = (k, lb) => `<div class="ms-svc${svc[k] === true ? ' yes' : ''}">
    <span class="d">${svc[k] === true ? '✓' : '—'}</span><span class="t">${lb}</span>
    <span class="s">${svc[k] === true ? 'متوفر' : svc[k] === false ? 'غير متوفر' : 'غير متوفر'}</span></div>`;
  const photo = m.photo ? `assets/mosque/${m.photo}` : '';
  root.innerHTML = `
    <div class="ms-place">
      <div class="ms-hero" ${photo ? `style="background-image:url(${photo})"` : ''}>
        <a class="ms-glass right" href="#/mosques" aria-label="رجوع">${icon('back', 20)}</a>
        <button class="ms-glass left${isFav(m.id) ? ' on' : ''}" id="msFav" aria-label="المفضلة">${icon('bookmarks', 20)}</button>
        <div class="ms-hero-txt">
          <div class="nm">${m.name || 'مسجد بدون اسم مسجّل'}</div>
          <div class="ct">${[m.city, m.country].filter(Boolean).join(' — ') || 'موقع غير معروف'}<span class="ms-badge">${fmtDist(d)}</span></div>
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
        <div class="ms-h2">الخدمات</div>
        <div class="ms-svcs">${svcRow('water', 'ماء')}${svcRow('wc', 'دورات مياه')}${svcRow('women', 'مصلى نساء')}${svcRow('parking', 'موقف سيارات')}${svcRow('accessible', 'مدخل لذوي الاحتياجات')}${svcRow('library', 'مكتبة')}</div>
        ${m.about ? `<div class="ms-h2">نبذة</div><div class="ms-about">${m.about}</div>` : ''}
        <div class="ms-src">${m.source === 'osm' ? 'بيانات المسجد من OpenStreetMap — © مساهمو OpenStreetMap (ODbL)' : 'صورة من ويكيميديا كومنز (رخصة حرة) — الإحداثيات من ويكيبيديا'}</div>
      </div>
    </div>`;
  const mini = buildMap($('#msMini'), { lat: m.lat, lng: m.lng, z: 16 });
  mini.addMarks([{ id: m.id, lat: m.lat, lng: m.lng, name: m.name }], null, m.id);
  $('#msFav').addEventListener('click', () => {
    toggleFav(m);
    $('#msFav').classList.toggle('on', isFav(m.id));
    toast(isFav(m.id) ? 'انضاف للمفضلة' : 'انشال من المفضلة');
  });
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
        <span class="txt"><b>${hero.name}</b><small>${hero.city} — ${hero.country}</small></span>
      </a>
      <div class="ms-grid">
        ${data.slice(1).map((m) => `<a class="ms-tile" href="#/mosques/place/${m.id}">
          <span class="ph" style="background-image:url(assets/mosque/${m.photo})"></span>
          <span class="nm">${m.name}</span><span class="ct">${m.city}</span></a>`).join('')}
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
        <span class="txt"><b>${m.name || 'مسجد'}</b><small>${m.city || ''}</small></span>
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
