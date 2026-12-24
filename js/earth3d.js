/* SHAM PRO — ISLAMIC 3D EARTH
 * كرة أرضية حقيقية: تكستشر NASA Blue Marble، حدود Natural Earth (المملكة العامة)،
 * إحداثيات المدن من GeoNames (CC BY 4.0)، ومواقيت الصلاة من محرك التطبيق نفسه.
 */
import * as THREE from '../vendor/earth/three.module.js';
import {
  computeTimes, qiblaBearing, distanceToKaaba, KAABA, methodForCountry,
  PRAYER_KEYS, PRAYER_NAMES,
} from './prayer.js';

const $ = (s, r = document) => r.querySelector(s);
const rad = Math.PI / 180;
const AR = '٠١٢٣٤٥٦٧٨٩';
const toAr = (v) => String(v).replace(/[0-9]/g, (d) => AR[+d]);
const wrap360 = (d) => ((d % 360) + 360) % 360;

/* ---------- بيانات ثابتة حقيقية: إحداثيات من GeoNames / مواقع معروفة ---------- */
const MOSQUES = [
  ['المسجد الحرام', 'مكة المكرمة', 21.4225, 39.8262],
  ['المسجد النبوي', 'المدينة المنورة', 24.4672, 39.6111],
  ['المسجد الأقصى', 'القدس', 31.7781, 35.2359],
  ['الجامع الأموي', 'دمشق', 33.5114, 36.3064],
  ['جامع السلطان أحمد', 'إستنبول', 41.0054, 28.9768],
  ['آيا صوفيا', 'إستنبول', 41.0086, 28.9802],
  ['جامع السليمانية', 'إستنبول', 41.0161, 28.9639],
  ['الجامع الأزهر', 'القاهرة', 30.0459, 31.2625],
  ['جامع القيروان', 'القيروان', 35.6813, 10.0963],
  ['جامع قرطبة', 'قرطبة', 37.8790, -4.7794],
  ['مسجد الشيخ زايد', 'أبو ظبي', 24.4129, 54.4748],
  ['مسجد الاستقلال', 'جاكرتا', -6.1703, 106.8306],
  ['مسجد بادشاهي', 'لاهور', 31.5881, 74.3105],
  ['مسجد الحسن الثاني', 'الدار البيضاء', 33.6086, -7.6326],
  ['مسجد بيت المكرم', 'دكا', 23.7226, 90.4075],
  ['مسجد كريستال', 'كوالالمبور', 3.1416, 101.6879],
];
const HISTORIC = [
  ['دمشق', 'سوريا', 33.5138, 36.2765],
  ['بغداد', 'العراق', 33.3152, 44.3661],
  ['القاهرة', 'مصر', 30.0444, 31.2357],
  ['قرطبة', 'إسبانيا', 37.8882, -4.7794],
  ['سمرقند', 'أوزبكستان', 39.6542, 66.9597],
  ['بخارى', 'أوزبكستان', 39.7747, 64.4286],
  ['فاس', 'المغرب', 34.0331, -5.0003],
  ['القيروان', 'تونس', 35.6781, 10.0963],
  ['أصفهان', 'إيران', 32.6546, 51.6680],
  ['حلب', 'سوريا', 36.2021, 37.1343],
  ['تمبكتو', 'مالي', 16.7735, -3.0074],
  ['إستنبول', 'تركيا', 41.0082, 28.9784],
];
const LANDMARKS = [
  ['قبة الصخرة', 'القدس', 31.7780, 35.2354],
  ['قصر الحمراء', 'غرناطة', 37.1761, -3.5881],
  ['تاج محل', 'أغرا', 27.1751, 78.0421],
  ['مسجد الجمعة', 'أصفهان', 32.6695, 51.6848],
  ['قلعة حلب', 'حلب', 36.1994, 37.1628],
  ['مدينة الزهراء', 'قرطبة', 37.8861, -4.8674],
];
const CENTERS = [
  ['المركز الإسلامي في لندن', 'لندن', 51.5295, -0.1755],
  ['المركز الإسلامي في باريس', 'باريس', 48.8422, 2.3545],
  ['المركز الإسلامي في نيويورك', 'نيويورك', 40.7831, -73.9660],
  ['المركز الإسلامي في برلين', 'برلين', 52.5027, 13.3163],
  ['المركز الإسلامي في طوكيو', 'طوكيو', 35.6528, 139.7286],
];
const MUSLIM_CC = ['TR','SY','JO','LB','PS','IQ','SA','AE','QA','KW','BH','OM','YE','EG','SD','LY','TN','DZ','MA','MR','SO','DJ','KM','SN','ML','NE','NG','TD','GM','GN','SL','CI','BF','TG','BJ','CM','GA','ER','ET','KE','TZ','UG','MZ','MW','ZA','AZ','KZ','KG','TJ','TM','UZ','AF','PK','BD','ID','MY','BN','MV','IR','AL','BA','XK','GM'];

/* ---------- حساب المسافات والقبلة: نفس محرك التطبيق ---------- */
const bearingTo = (lat, lng) => qiblaBearing(lat, lng);
const kmTo = (lat, lng) => distanceToKaaba(lat, lng);

/* ---------- تحويلات جغرافية/كروية ---------- */
function latLngToVec(lat, lng, r = 1) {
  const phi = (90 - lat) * rad;
  const theta = (lng + 180) * rad;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}
function vecToLatLng(v) {
  const n = v.clone().normalize();
  const lat = 90 - Math.acos(n.y) * (180 / Math.PI);
  const lng = ((Math.atan2(n.z, -n.x) * (180 / Math.PI)) + 360) % 360 - 180;
  return { lat, lng };
}
function greatCircle(a, b, steps = 96, lift = 0.045) {
  const va = latLngToVec(a.lat, a.lng, 1).normalize();
  const vb = latLngToVec(b.lat, b.lng, 1).normalize();
  const pts = [];
  const q = new THREE.Quaternion();
  const dot = Math.min(1, Math.max(-1, va.dot(vb)));
  const ang = Math.acos(dot);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (ang < 1e-6) { pts.push(va.clone().multiplyScalar(1.004)); continue; }
    const s = Math.sin(ang);
    const w1 = Math.sin((1 - t) * ang) / s;
    const w2 = Math.sin(t * ang) / s;
    const p = va.clone().multiplyScalar(w1).add(vb.clone().multiplyScalar(w2)).normalize();
    p.multiplyScalar(1.004 + Math.sin(Math.PI * t) * lift);
    pts.push(p);
  }
  q.identity();
  return pts;
}

/* ---------- التوقيت المحلي الحقيقي لكل مدينة ---------- */
function tzOffsetHours(tz, date = new Date()) {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const p = {};
    for (const { type, value } of dtf.formatToParts(date)) p[type] = value;
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return (asUTC - Math.floor(date.getTime() / 1000) * 1000) / 3600000;
  } catch (e) { return 0; }
}
function localHours(tz, date = new Date()) {
  const off = tzOffsetHours(tz, date);
  const utc = date.getTime() / 3600000;
  return ((utc + off) % 24 + 24) % 24;
}
function hm(h) {
  if (h == null || !Number.isFinite(h)) return '—';
  const t = ((h % 24) + 24) % 24;
  const hh = Math.floor(t);
  const mm = Math.round((t - hh) * 60) % 60;
  return toAr(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
}
function prayerTable(city) {
  const date = new Date();
  const off = tzOffsetHours(city.tz, date);
  const method = methodForCountry('', city.cc);
  const times = computeTimes({ date, lat: city.lat, lng: city.lng, method, tzOffset: off });
  const nowH = localHours(city.tz, date);
  let next = null;
  for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    if (times[k] != null && times[k] > nowH) { next = { key: k, at: times[k] }; break; }
  }
  if (!next && times.fajr != null) next = { key: 'fajr', at: times.fajr + 24 };
  const remain = next ? next.at - nowH : null;
  return { times, nowH, next, remain, method, off };
}

/* ================= الحالة ================= */
const state = {
  user: null,             // {lat,lng,acc}
  sel: null,              // {type:'city'|'country'|'place', ...}
  layers: { mosques: true, cities: true, landmarks: true, holy: true, centers: false, muslim: false, prayermap: false },
  qiblaOn: false,
  auto: false,   /* الكرة ساكنة دايماً — ما في دوران تلقائي */
  cities: [],             // [{city,latin,cc,lat,lng,pop,tz}]
  countries: null,
  geojson: null,
};

let renderer = null;
let scene = null;
let camera = null;
let globe = null;
let kaabaSprite = null;
let userSprite = null;
let arcLine = null;
let borders = null;
let muslimMesh = null;
let stars = null;
let cityPoints = null;
let cityColors = null;
let raycastTargets = [];
let fly = null;           // {fromQ,toQ,t,dur}
let dragging = null;
let pinch = null;
let lastPointer = null;

const layers3d = { mosques: null, cities: null, landmarks: null, holy: null, centers: null };

const SPRITE_CACHE = {};
function glowTexture(color) {
  if (SPRITE_CACHE[color]) return SPRITE_CACHE[color];
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, color);
  grd.addColorStop(0.25, color);
  grd.addColorStop(0.55, color.replace('1)', '0.35)'));
  grd.addColorStop(1, color.replace('1)', '0)'));
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  SPRITE_CACHE[color] = t;
  return t;
}
function makeSprite(color, size = 0.045) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(color), transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(m);
  sp.scale.set(size, size, 1);
  return sp;
}

/* ================= تحميل البيانات ================= */
async function loadCities() {
  try {
    const r = await fetch('data/cities.json', { cache: 'force-cache' });
    const d = await r.json();
    const rows = (d.cities || []).map(([city, latin, cc, lat, lng, pop, tz]) => ({ city, latin, cc, lat, lng, pop, tz }));
    rows.sort((a, b) => (b.pop || 0) - (a.pop || 0));
    state.cities = rows;
  } catch (e) {
    state.cities = [];
  }
}
async function loadGeo() {
  try {
    const r = await fetch('vendor/earth/countries.geojson', { cache: 'force-cache' });
    state.geojson = await r.json();
  } catch (e) { state.geojson = null; }
}

/* ================= المشهد ثلاثي الأبعاد ================= */
function init3d() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.01, 200);
  camera.position.set(0, 0, fitDist());

  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  const key = new THREE.DirectionalLight(0xfff3d6, 2.1);
  key.position.set(-2.2, 1.6, 2.6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x2f6f5e, 1.1);
  rim.position.set(2.4, -1.4, -2.2);
  scene.add(rim);

  globe = new THREE.Group();
  scene.add(globe);

  const tex = new THREE.TextureLoader().load('vendor/earth/earth.jpg');
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 }),
  );
  globe.add(sphere);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(1.035, 64, 48),
    new THREE.MeshBasicMaterial({ color: 0x2b7f68, transparent: true, opacity: 0.16, side: THREE.BackSide }),
  );
  globe.add(halo);

  /* نجوم */
  const N = 1400;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(38 + Math.random() * 30);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xdfe9e4, size: 0.16, sizeAttenuation: true, transparent: true, opacity: 0.75 }));
  scene.add(stars);

  /* الكعبة */
  kaabaSprite = makeSprite('rgba(217,193,139,1)', 0.075);
  kaabaSprite.position.copy(latLngToVec(KAABA.lat, KAABA.lng, 1.012));
  globe.add(kaabaSprite);

  /* نقطة المستخدم */
  userSprite = makeSprite('rgba(110,193,228,1)', 0.06);
  userSprite.visible = false;
  globe.add(userSprite);

  /* خط القبلة */
  const ag = new THREE.BufferGeometry();
  ag.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 100), 3));
  arcLine = new THREE.Line(ag, new THREE.LineBasicMaterial({ color: 0xD9C18B, transparent: true, opacity: 0.9 }));
  arcLine.visible = false;
  globe.add(arcLine);

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
}

/* مسافة تملأ عرض الشاشة بالكرة (بلا قص) — الكرة كرة، ما بتتقصّ */
function fitDist() {
  const vFov = 42 * rad;
  const aspect = innerWidth / innerHeight;
  const halfH = Math.atan(Math.tan(vFov / 2) * aspect);
  const d = 1.02 / Math.sin(halfH);
  return Math.min(7.2, Math.max(1.9, d));
}

function buildBorders() {
  if (!state.geojson) return;
  const verts = [];
  const push = (ring) => {
    for (let i = 0; i < ring.length - 1; i++) {
      const a = latLngToVec(ring[i][1], ring[i][0], 1.0022);
      const b = latLngToVec(ring[i + 1][1], ring[i + 1][0], 1.0022);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  };
  for (const f of state.geojson.features) {
    const g = f.geometry;
    if (!g) continue;
    if (g.type === 'Polygon') g.coordinates.forEach(push);
    else if (g.type === 'MultiPolygon') g.coordinates.forEach((poly) => poly.forEach(push));
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  borders = new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: 0xD9C18B, transparent: true, opacity: 0.26 }));
  globe.add(borders);
}

function buildMuslimFill() {
  if (!state.geojson) return;
  const W = 2048;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,0)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(217,193,139,0.30)';
  const proj = ([lng, lat]) => [((lng + 180) / 360) * W, ((90 - lat) / 180) * H];
  for (const f of state.geojson.features) {
    const iso = f.properties.ISO_A2 || f.properties.ADM0_A3;
    const name = f.properties.NAME;
    if (!MUSLIM_CC.includes(iso) && !MUSLIM_CC.includes(name)) continue;
    const geom = f.geometry;
    if (!geom) continue;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    for (const poly of polys) {
      poly.forEach((ring, ri) => {
        g.beginPath();
        ring.forEach((pt, i) => {
          const [x, y] = proj(pt);
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        });
        g.closePath();
        if (ri === 0) g.fill('evenodd');
      });
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  muslimMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.0018, 96, 64),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  muslimMesh.visible = false;
  globe.add(muslimMesh);
}

function buildCityPoints() {
  const top = state.cities.slice(0, 900);
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(top.length * 3);
  const col = new Float32Array(top.length * 3);
  top.forEach((c, i) => {
    const v = latLngToVec(c.lat, c.lng, 1.006);
    pos.set([v.x, v.y, v.z], i * 3);
    col.set([0.85, 0.76, 0.55], i * 3);
  });
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  cityColors = g.getAttribute('color');
  cityPoints = new THREE.Points(g, new THREE.PointsMaterial({
    size: 0.016, vertexColors: true, transparent: true, opacity: 0.9, sizeAttenuation: true,
  }));
  cityPoints.visible = state.layers.prayermap;
  globe.add(cityPoints);
  state._top = top;
}

function buildLayerMarkers() {
  const mk = (list, color, size) => {
    const grp = new THREE.Group();
    for (const [name, where, lat, lng] of list) {
      const sp = makeSprite(color, size);
      sp.position.copy(latLngToVec(lat, lng, 1.008));
      sp.userData = { name, where, lat, lng };
      grp.add(sp);
    }
    globe.add(grp);
    return grp;
  };
  layers3d.mosques = mk(MOSQUES, 'rgba(240,220,174,1)', 0.032);
  layers3d.cities = mk(HISTORIC, 'rgba(110,193,228,1)', 0.030);
  layers3d.landmarks = mk(LANDMARKS, 'rgba(245,242,233,1)', 0.026);
  layers3d.centers = mk(CENTERS, 'rgba(120,200,160,1)', 0.026);
  layers3d.holy = mk([['مكة المكرمة', 'السعودية', KAABA.lat, KAABA.lng], ['المدينة المنورة', 'السعودية', 24.4672, 39.6111]], 'rgba(255,225,150,1)', 0.040);
  for (const k of Object.keys(layers3d)) layers3d[k].visible = !!state.layers[k];
}

/* ================= التفاعل ================= */
function screenOf(v3) {
  const p = v3.clone().applyMatrix4(globe.matrixWorld).project(camera);
  return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight, z: p.z };
}
function pickSphere(ev) {
  if (!renderer) return null;
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster();
  rc.setFromCamera(ndc, camera);
  const hit = rc.intersectObject(globe.children[0], false)[0];
  if (!hit) return null;
  const local = globe.worldToLocal(hit.point.clone());
  return vecToLatLng(local);
}
function countryAt(lat, lng) {
  if (!state.geojson) return null;
  const inRing = (ring, x, y) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };
  for (const f of state.geojson.features) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) {
      if (poly[0] && inRing(poly[0], lng, lat)) return { props: f.properties, geom: f.geometry };
    }
  }
  return null;
}
function nearestCity(lat, lng, maxKm) {
  let best = null;
  let bestD = Infinity;
  for (const c of state.cities) {
    const dy = (c.lat - lat) * 111;
    const dx = (c.lng - lng) * 111 * Math.cos(lat * rad);
    const d = Math.hypot(dx, dy);
    if (d < bestD) { bestD = d; best = c; }
  }
  return bestD <= (maxKm || 260) ? best : null;
}

function flyTo(lat, lng, dist, dur = 1100) {
  if (!renderer) { fly2d(lat, lng); return; }
  const p = latLngToVec(lat, lng, 1).normalize();
  const toQ = new THREE.Quaternion().setFromUnitVectors(p, new THREE.Vector3(0, 0, 1));
  fly = { fromQ: globe.quaternion.clone(), toQ, t: 0, dur, fromD: camera.position.z, toD: dist || camera.position.z };
  state.auto = false;
}
function resetGlobe() {
  hideMap();
  if (!renderer) { reset2d(); return; }
  flyTo(21.4225, 39.8262, fitDist(), 900);
  state.qiblaOn = false;
  arcLine.visible = false;
  state.auto = false;
  toast('رجعت الكرة لوضعها');
}

/* ================= واجهة المعلومات ================= */
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('on'), 2200);
}
function setInfo(name, sub) {
  $('#infoName').textContent = name;
  $('#infoSub').textContent = sub;
}
function openSheet(html) {
  $('#sheetCard').innerHTML = html;
  $('#sheet').classList.add('on');
}
function closeSheet() { $('#sheet').classList.remove('on'); }

function citySheet(c) {
  const t = prayerTable(c);
  const rows = PRAYER_KEYS.map((k) => {
    const isNext = t.next && t.next.key === k;
    const label = k === 'sunrise' ? 'الشروق' : PRAYER_NAMES[k];
    return `<div class="prow${isNext ? ' next' : ''}"><span>${label}</span><b class="t">${hm(t.times[k])}</b></div>`;
  }).join('');
  const remain = t.remain == null ? '—' : `${toAr(Math.floor(t.remain))} س ${toAr(String(Math.round((t.remain % 1) * 60)).padStart(2, '0'))} د`;
  const dist = state.user ? `${toAr(Math.round(kmTo(c.lat, c.lng)).toLocaleString('en-US'))} كم` : '—';
  const qib = toAr(bearingTo(c.lat, c.lng).toFixed(1)) + '°';
  const countryName = (state.geojson && countryAr(c.cc)) || c.cc;
  openSheet(`
    <div class="sheet-head"><h2>${c.city}</h2><button class="iconbtn" data-close="sheet">✕</button></div>
    <div class="grid2">
      <div class="kv"><span>الدولة</span><b>${countryName}</b></div>
      <div class="kv"><span>الوقت المحلي</span><b class="num">${hm(t.nowH)}</b></div>
      <div class="kv"><span>القبلة</span><b class="num">${qib}</b></div>
      <div class="kv"><span>المسافة إلى مكة</span><b class="num">${dist}</b></div>
      <div class="kv"><span>الصلاة القادمة</span><b>${t.next ? (t.next.key === 'sunrise' ? 'الشروق' : PRAYER_NAMES[t.next.key]) : '—'}</b></div>
      <div class="kv"><span>باقي</span><b class="num">${remain}</b></div>
    </div>
    <div class="prayer-list">${rows}</div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button class="go" id="adhanBtn" style="flex:1">تشغيل أذان المدينة</button>
      <button class="go" id="goCityQibla" style="flex:1">اتجاه القبلة</button>
    </div>
    <div style="font-size:10px;color:rgba(245,242,233,.55);margin-top:10px;line-height:1.8">
      المواقيت محسوبة لمحرك شام برو (${t.method}) لموقع المدينة نفسها وتوقيتها المحلي (UTC${t.off >= 0 ? '+' : ''}${t.off}).
    </div>`);
  const ab = $('#adhanBtn');
  if (ab) ab.onclick = () => {
    const a = $('#adhanAudio') || Object.assign(document.createElement('audio'), { id: 'adhanAudio', src: 'assets/audio/adhan-alafasy-short.mp3' });
    if (!a.parentNode) document.body.appendChild(a);
    a.currentTime = 0;
    a.play().then(() => toast('أذان — ' + c.city)).catch(() => toast('ما قدرنا نشغّل الصوت'));
  };
  const gq = $('#goCityQibla');
  if (gq) gq.onclick = () => { closeSheet(); qiblaMode(c); };
}
function countryAr(cc) {
  if (!state.geojson) return null;
  const f = state.geojson.features.find((x) => x.properties.ISO_A2 === cc);
  return f ? (f.properties.NAME_AR || f.properties.NAME) : null;
}
function countrySheet(feat) {
  const p = feat.props || feat;
  const name = p.NAME_AR || p.NAME;
  const [lat, lng] = countryCenter(feat.geom);
  const dist = state.user ? `${toAr(Math.round(kmTo(lat, lng)).toLocaleString('en-US'))} كم` : '—';
  openSheet(`
    <div class="sheet-head"><h2>${name}</h2><button class="iconbtn" data-close="sheet">✕</button></div>
    <div class="grid2">
      <div class="kv"><span>الرمز</span><b class="num">${p.ISO_A2 || '—'}</b></div>
      <div class="kv"><span>القارة</span><b>${p.CONTINENT || '—'}</b></div>
      <div class="kv"><span>المسافة إلى مكة</span><b class="num">${dist}</b></div>
      <div class="kv"><span>اتجاه القبلة</span><b class="num">${toAr(bearingTo(lat, lng).toFixed(1))}°</b></div>
    </div>
    <div style="font-size:11px;color:rgba(245,242,233,.62);margin-top:12px;line-height:1.9">
      اضغط أي مدينة على الكرة لعرض مواقيت الصلاة المحلية لها.
    </div>`);
  flyTo(lat, lng, fitDist() * 0.75, 1000);
}
/* مركز الدولة: متوسط إحداثيات أكبر حلقة عندها (هندسة حقيقية من Natural Earth) */
function countryCenter(geom) {
  if (!geom) return [0, 0];
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates || [];
  let best = null;
  let bestN = 0;
  for (const poly of polys) {
    const ring = poly && poly[0];
    if (ring && ring.length > bestN) { bestN = ring.length; best = ring; }
  }
  if (!best) return [0, 0];
  let sx = 0, sy = 0, n = 0;
  for (const [lng, lat] of best) { sx += lng; sy += lat; n++; }
  return [sy / n, sx / n];
}

/* ================= القبلة ================= */
function updateArc() {
  if (!state.user || !arcLine) return;
  const pts = greatCircle({ lat: state.user.lat, lng: state.user.lng }, KAABA);
  const arr = arcLine.geometry.getAttribute('position');
  for (let i = 0; i < pts.length && i < arr.count; i++) {
    arr.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
  }
  arr.needsUpdate = true;
  arcLine.geometry.setDrawRange(0, Math.min(pts.length, arr.count));
}
function setUser(lat, lng, acc) {
  state.user = { lat, lng, acc };
  if (userSprite) {
    userSprite.position.copy(latLngToVec(lat, lng, 1.012));
    userSprite.visible = true;
  }
  updateArc();
  const b = bearingTo(lat, lng);
  $('#qDeg').textContent = toAr(b.toFixed(1)) + '°';
  $('#miniDeg').textContent = toAr(b.toFixed(0)) + '°';
  $('#miniNeedle').style.transform = `rotate(${b}deg)`;
  arcLine.visible = state.qiblaOn;
}
function qiblaMode(city) {
  if (!state.user) { toast('حدّد موقعك أولاً'); locate(true); }
  const b = state.user ? bearingTo(state.user.lat, state.user.lng) : bearingTo(KAABA.lat, KAABA.lng);
  state.qiblaOn = true;
  if (arcLine) arcLine.visible = true;
  $('#miniCompass').style.display = 'grid';
  const mid = state.user ? { lat: (state.user.lat + KAABA.lat) / 2, lng: shortestLngMid(state.user.lng, KAABA.lng) } : KAABA;
  flyTo(mid.lat, mid.lng, fitDist() * 0.62, 1100);
  toast('اتجاه القبلة ' + toAr(b.toFixed(1)) + '° من موقعك');
  if (state.user) setInfo('اتجاه القبلة', `من موقعك إلى الكعبة ${toAr(b.toFixed(1))}° · ${toAr(Math.round(kmTo(state.user.lat, state.user.lng)))} كم`);
}
function shortestLngMid(a, b) {
  let d = b - a;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return a + d / 2;
}

/* ================= موقع المستخدم ================= */
function locate(fly = false) {
  if (!navigator.geolocation) { toast('الجهاز ما بيدعم تحديد الموقع'); return; }
  toast('جارٍ تحديد موقعك…');
  navigator.geolocation.getCurrentPosition((p) => {
    setUser(p.coords.latitude, p.coords.longitude, p.coords.accuracy);
    const city = nearestCity(p.coords.latitude, p.coords.longitude, 400);
    setInfo(city ? city.city : 'موقعك الحالي', `دقة ±${toAr(Math.round(p.coords.accuracy))} م · القبلة ${toAr(bearingTo(p.coords.latitude, p.coords.longitude).toFixed(1))}°`);
    if (fly) flyTo(p.coords.latitude, p.coords.longitude, fitDist() * 0.48, 1100);
    toast('تم تحديد موقعك');
  }, () => toast('ما قدرنا نقرأ الموقع — تأكد من الإذن'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
}

/* ================= مواقيت الصلاة حول العالم ================= */
const PRAYER_COLORS = [[0.43,0.76,0.89],[0.94,0.86,0.68],[0.91,0.71,0.36],[0.85,0.54,0.29],[0.77,0.38,0.31],[0.42,0.35,0.66]];
function prayerIndex(city) {
  const t = prayerTable(city);
  const h = t.nowH;
  const T = t.times;
  const order = [['fajr',0],['sunrise',1],['dhuhr',2],['asr',3],['maghrib',4],['isha',5]];
  let idx = 5;
  for (let i = order.length - 1; i >= 0; i--) {
    const [k, ci] = order[i];
    if (T[k] != null && h >= T[k]) { idx = ci; break; }
  }
  if (T.fajr != null && h < T.fajr) idx = 5;
  return idx;
}
function refreshPrayerMap() {
  if (!cityColors || !state._top) return;
  const arr = cityColors.array;
  for (let i = 0; i < state._top.length; i++) {
    const c = PRAYER_COLORS[prayerIndex(state._top[i])];
    arr[i * 3] = c[0]; arr[i * 3 + 1] = c[1]; arr[i * 3 + 2] = c[2];
  }
  cityColors.needsUpdate = true;
}


/* ================= MapLibre: تكبير حقيقي بمبانٍ ثلاثية الأبعاد + الكعبة ================= */
/* OSM بيجي معه مجسّم جاهز للكعبة (building:colour=black + حزام #ffcc00) طالع
   بعيد عن الكعبة المصوّرة، فمنستثنيه من طبقة المباني حتى ما يطلع صندوق أسود جنبها. */
const NO_KAABA_BLD = ['!', ['in', ['get', 'colour'], ['literal', ['black', '#ffcc00']]]];
/* تصحيح بصري للصور الفضائية (Esri World Imagery):
   قِسنا موقع الكعبة المصوّرة على بلاطات z19 (0.278 م/بكسل): مركز البلاطة المصوّرة
   بيقع على ~١.٥م جنوب-شرق إحداثيات OSM (ضمن حدود مضلّع الكعبة)، فمنعوّض هالفرق
   الصغير حتى تجي العلامة والتسمية فوق الكعبة المصوّرة بالضبط. */
const KAABA_IMG_SHIFT = { dLat: -0.000013, dLng: 0.000004 };
let mlMap = null;
let mlMapRef = null;
let mlLoading = null;
let mlActive = false;
let mlReady = false;

function loadMapLibre() {
  if (mlLoading) return mlLoading;
  mlLoading = new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'vendor/earth/maplibre-gl.css';
    document.head.appendChild(css);
    const s = document.createElement('script');
    s.src = 'vendor/earth/maplibre-gl.js';
    s.onload = () => resolve(window.maplibregl);
    s.onerror = () => reject(new Error('maplibre load failed'));
    document.head.appendChild(s);
  });
  return mlLoading;
}

/* ستايل شام برو: صور فضائية حقيقية (Esri World Imagery) + مبانٍ مجسّمة خفيفة + الكعبة */
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
function shamStyle() {
  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      /* Esri World Imagery: بلاطات z18+ بترجع بلاطة رمادية «Map data not yet available»
       بمعظم المناطق الريفية بالعالم (قِسنا ٢٤ نقطة: وسط إفريقيا، سيبيريا، الأمازون،
       أستراليا، الجزيرة العربية…). z17 كانت موجودة بكل النقاط، فهيي أعلى تغطية
       عالمية موثوقة: منوقف الـsource عند 17 وMapLibre بيكبّر البلاطة لحاله (overzoom)
       لأي زوم أعلى — هيك ما بتطلع رسالة «Map data not yet available» بأي مكان. */
      esri: { type: 'raster', tiles: [ESRI], tileSize: 256, maxzoom: 17, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' },
      openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#0B201C' } },
      { id: 'esri', type: 'raster', source: 'esri', paint: { 'raster-opacity': 1, 'raster-fade-duration': 0 } },
      {
        id: 'sham-3d-buildings', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14.5,
        filter: NO_KAABA_BLD,
        paint: {
          'fill-extrusion-color': '#17483B',
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 8],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.34,
        },
      },
      {
        id: 'sham-building-edges', type: 'line', source: 'openmaptiles', 'source-layer': 'building', minzoom: 15.2,
        filter: NO_KAABA_BLD,
        paint: { 'line-color': '#D9C18B', 'line-width': 0.6, 'line-opacity': 0.5 },
      },
    ],
  };
}

async function ensureMap(lat, lng, zoom) {
  if (mlMap) return mlMap;
  const ml = await loadMapLibre();
  if (!ml) throw new Error('no maplibre');
  mlMapRef = ml;
  const styleObj = shamStyle();
  mlMap = new ml.Map({
    container: 'map3d',
    style: styleObj,
    center: [lng, lat],
    zoom: zoom || 15,
    pitch: 0,
    bearing: 0,
    antialias: false,
    attributionControl: false,
    fadeDuration: 0,
    maxTileCacheSize: 400,
    maxZoom: 17.4,
    /* الخريطة بلا لف وبلا ميل نهائياً: الزوم بس */
    maxPitch: 0,
    dragRotate: false,
    touchPitch: false,
    pitchWithRotate: false,
    keyboard: false,
  });
  try {
    mlMap.touchZoomRotate.disableRotation();
    mlMap.dragRotate.disable();
    mlMap.touchPitch.disable();
  } catch (e) { /* إصدارات أقدم */ }
  mlMap.on('load', () => {
    /* الكعبة: ما في مجسّم. الصورة الفضائية الحقيقية بتبيّن الكعبة، ومنحطّ عليها
       علامة ذهبية HTML (دايرة رفيعة + نبضة) على النقطة المصحّحة، والتسمية فوقها. */
    const pin = document.getElementById('kaabaPin');
    if (pin) pin.addEventListener('click', (ev) => { ev.stopPropagation(); toggleKaabaPhoto(); });
    const kx = document.getElementById('kaabaPhotoX');
    if (kx) kx.addEventListener('click', (ev) => { ev.stopPropagation(); hideKaabaPhoto(true); });
    mlReady = true;
  });
  return mlMap;
}
function firstSymbolLayer() {
  const layers = mlMap.getStyle().layers || [];
  for (const l of layers) if (l.type === 'symbol' && l.layout && l.layout['text-field']) return l.id;
  return undefined;
}

async function showMap(lat, lng, zoom, dur = 0) {
  try {
    await ensureMap(lat, lng, zoom);
  } catch (e) { toast('الخريطة ما حمّلت — تحقّق من الإنترنت'); return; }
  mlMap.on('render', updateLabels);
  mlMap.resize();
  if (dur > 0) {
    /* easeTo مش flyTo: انتقال مستقيم بلا قوس وبلا ميل */
    mlMap.easeTo({ center: [lng, lat], zoom, pitch: 0, bearing: 0, duration: dur, essential: true });
  } else {
    mlMap.jumpTo({ center: [lng, lat], zoom, pitch: 0, bearing: 0 });
  }
  if (!mlActive) {
    mlActive = true;
    $('#map3d').classList.add('on');
    $('#mapFade').classList.add('on');
    $('#mapNote').classList.add('on');
    if (renderer) renderer.domElement.style.opacity = '0';
    $('#mapLabels').classList.add('on');
    if (!labelEls) buildLabels();
    updateLabels();
    state.auto = false;
  }
}
/* تسمياتنا: HTML فوق الخريطة، بخط شام برو، عربي مضبوط */
const MAP_LABELS = [
  { name: 'الكعبة المشرفة', lat: 21.42251 + KAABA_IMG_SHIFT.dLat, lng: 39.82616 + KAABA_IMG_SHIFT.dLng, cls: 'gold big', maxZoom: 99, minZoom: 15.4 },
  { name: 'المسجد الحرام', lat: 21.42280, lng: 39.82590, cls: '', maxZoom: 99, minZoom: 15.4 },
  { name: 'المطاف', lat: 21.42210, lng: 39.82655, cls: '', maxZoom: 99, minZoom: 16.4 },
  { name: 'مكة المكرمة', lat: 21.3891, lng: 39.8579, cls: 'gold', maxZoom: 15.4, minZoom: 9 },
];
let labelEls = null;
function buildLabels() {
  const box = $('#mapLabels');
  if (!box) return;
  box.innerHTML = '';
  labelEls = MAP_LABELS.map((l) => {
    const el = document.createElement('div');
    el.className = 'mlabel ' + (l.cls || '');
    el.textContent = l.name;
    el.style.display = 'none';
    box.appendChild(el);
    return { el, l };
  });
}
/* كارت صورة الكعبة الحقيقية: بتطلع بالضغط على العلامة، أو عند زوم عالي جداً */
const KP_ZOOM_AUTO = 17.0; /* آخر الزوم (18.4) قريب من دقة Esri، والكارت تطلع عند 17.9 */
let kpDismissed = false;
function showKaabaPhoto() { const kp = $('#kaabaPhoto'); if (kp) { kpDismissed = false; kp.classList.add('on'); } }
function hideKaabaPhoto(byUser) { const kp = $('#kaabaPhoto'); if (kp) kp.classList.remove('on'); if (byUser) kpDismissed = true; }
function toggleKaabaPhoto() {
  const kp = $('#kaabaPhoto');
  if (!kp) return;
  if (kp.classList.contains('on')) hideKaabaPhoto(true); else showKaabaPhoto();
}
function updateLabels() {
  if (!mlMap || !labelEls) return;
  const z = mlMap.getZoom();
  const kp = $('#kaabaPhoto');
  if (kp) {
    if (!mlActive) kp.classList.remove('on');
    else if (z < 17.5) { kpDismissed = false; kp.classList.remove('on'); }
    else if (z >= KP_ZOOM_AUTO && !kpDismissed) kp.classList.add('on');
  }
  const pin = $('#kaabaPin');
  if (pin) {
    const k = MAP_LABELS[0];
    if (!mlActive || z < 14.6) pin.style.display = 'none';
    else {
      const pp = mlMap.project([k.lng, k.lat]);
      pin.style.display = 'block';
      pin.style.left = pp.x + 'px';
      pin.style.top = pp.y + 'px';
    }
  }
  const w = innerWidth;
  const h = innerHeight;
  for (const { el, l } of labelEls) {
    if (z < l.minZoom || z > l.maxZoom) { el.style.display = 'none'; continue; }
    const p = mlMap.project([l.lng, l.lat]);
    if (p.x < -60 || p.x > w + 60 || p.y < -40 || p.y > h + 40) { el.style.display = 'none'; continue; }
    el.style.display = 'block';
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
  }
}
function hideMap() {
  if (!mlActive) return;
  mlActive = false;
  $('#map3d').classList.remove('on');
  $('#mapFade').classList.remove('on');
  $('#mapNote').classList.remove('on');
  $('#mapLabels').classList.remove('on');
  if (renderer) renderer.domElement.style.opacity = '1';
}

/* العتبة: لما الكرة تقرب كتير، مننتقل للخريطة على نفس المركز */
function globeCenterLatLng() {
  const p = new THREE.Vector3(0, 0, 1).applyQuaternion(globe.quaternion.clone().invert());
  return vecToLatLng(p);
}
function maybeSwitchToMap() {
  if (!renderer || mlActive) return;
  if (camera.position.z > fitDist() * 0.30) return;
  const c = globeCenterLatLng();
  showMap(c.lat, c.lng, 15.2, 700);
}


/* ===== زوم الكرة حول النقطة اللي تحت الإصبع/المؤشر =====
   منكبّر بتحريك الكاميرا، وبعدها منلفّ الكرة شوي حتى نفس النقطة السطحية تبقى
   تحت الإصبع بالبكسل. القياس رقمي (منشوف كم بكسل بتتحرك النقطة لكل راديان)
   فما في تقريب نظري ولا انحراف. */
const globeRay = new THREE.Raycaster();
function globeLocalAt(x, y) {
  if (!globe || !camera) return null;
  const ndc = new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  globeRay.setFromCamera(ndc, camera);
  const hits = globeRay.intersectObject(globe, true);
  for (const h of hits) {
    if (h.object && h.object.isMesh && h.object.geometry && h.object.geometry.type === 'SphereGeometry') {
      return globe.worldToLocal(h.point.clone()).normalize();
    }
  }
  return null;
}
function projectLocalPoint(local) {
  /* لازم نحدّث مصفوفة الكاميرا قبل الإسقاط، وإلا منقيس على موقع قديم */
  globe.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  const w = local.clone().applyQuaternion(globe.quaternion);
  const v = w.project(camera);
  return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, behind: v.z > 1 };
}
function spinGlobe(axis, ang) {
  if (!ang) return;
  globe.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, ang));
}
/* يزوّم بمقدار dz (سالب = تقريب) مع تثبيت النقطة (x,y) بمكانها */
function zoomGlobeAt(x, y, dz) {
  if (!renderer) { zoom2d(dz * 200); return; }
  const local = globeLocalAt(x, y);
  const z0 = camera.position.z;
  camera.position.z = Math.min(fitDist() * 1.6, Math.max(1.25, z0 + dz));
  if (local) {
    const UP = new THREE.Vector3(0, 1, 0);
    const RIGHT = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < 5; i++) {
      const p = projectLocalPoint(local);
      const dx = x - p.x;
      const dy = y - p.y;
      if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) break;
      const save = globe.quaternion.clone();
      spinGlobe(UP, 0.01); const p1 = projectLocalPoint(local); globe.quaternion.copy(save);
      spinGlobe(RIGHT, 0.01); const p2 = projectLocalPoint(local); globe.quaternion.copy(save);
      const pxY = (p1.x - p.x) / 0.01;
      const pxX = (p2.y - p.y) / 0.01;
      let ay = pxY ? dx / pxY : 0;
      let ax = pxX ? dy / pxX : 0;
      const cap = 0.35;
      ay = Math.max(-cap, Math.min(cap, ay));
      ax = Math.max(-cap, Math.min(cap, ax));
      spinGlobe(UP, ay);
      spinGlobe(RIGHT, ax);
    }
  }
  maybeSwitchToMap();
}

/* ================= الأحداث ================= */
function bindPointer() {
  const el = renderer ? renderer.domElement : $('#cv2d');
  if (!el) return;
  let downAt = 0;
  let moved = 0;
  el.addEventListener('pointerdown', (ev) => {
    el.setPointerCapture(ev.pointerId);
    dragging = { x: ev.clientX, y: ev.clientY };
    lastPointer = { x: ev.clientX, y: ev.clientY };
    downAt = Date.now();
    moved = 0;
    state.auto = false;
  });
  el.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - dragging.x;
    const dy = ev.clientY - dragging.y;
    dragging = { x: ev.clientX, y: ev.clientY };
    moved += Math.abs(dx) + Math.abs(dy);
    if (renderer) {
      const qY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.006);
      const qX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.006);
      globe.quaternion.premultiply(qY).premultiply(qX);
    } else {
      pan2d(dx, dy);
    }
  });
  el.addEventListener('pointerup', (ev) => {
    const wasDrag = moved > 8;
    dragging = null;
    if (!wasDrag && Date.now() - downAt < 600) handleTap(ev);
  });
  el.addEventListener('pointercancel', () => { dragging = null; });
  el.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    if (mlActive) return;
    zoomGlobeAt(ev.clientX, ev.clientY, ev.deltaY * 0.0016);
  }, { passive: false });
  el.addEventListener('touchstart', (ev) => {
    if (ev.touches.length === 2) {
      pinch = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
    }
  }, { passive: true });
  el.addEventListener('touchmove', (ev) => {
    if (ev.touches.length === 2 && pinch) {
      const d = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
      const mx = (ev.touches[0].clientX + ev.touches[1].clientX) / 2;
      const my = (ev.touches[0].clientY + ev.touches[1].clientY) / 2;
      if (renderer) {
        /* الزوم حول منتصف الإصبعين، بلا ما تنزاح النقطة */
        const dz = camera.position.z * (pinch / d - 1);
        zoomGlobeAt(mx, my, dz);
      }
      else zoom2d((pinch - d) * 2);
      pinch = d;
    }
  }, { passive: true });
  el.addEventListener('touchend', () => { pinch = null; }, { passive: true });
}

function handleTap(ev) {
  /* أولاً: أي نقطة طبقة قريبة؟ */
  let best = null;
  let bestD = 26;
  const groups = ['mosques', 'cities', 'landmarks', 'centers', 'holy'];
  for (const g of groups) {
    const grp = layers3d[g];
    if (!grp || !grp.visible) continue;
    for (const sp of grp.children) {
      const s = screenOf(sp.position);
      if (s.z > 1) continue;
      const d = Math.hypot(s.x - ev.clientX, s.y - ev.clientY);
      if (d < bestD) { bestD = d; best = sp; }
    }
  }
  if (best) {
    const { name, where, lat, lng } = best.userData;
    setInfo(name, `${where} · القبلة ${toAr(bearingTo(lat, lng).toFixed(1))}° · ${toAr(Math.round(kmTo(lat, lng)).toLocaleString('en-US'))} كم`);
    state.sel = { type: 'place', name, where, lat, lng };
    openSheet(`
      <div class="sheet-head"><h2>${name}</h2><button class="iconbtn" data-close="sheet">✕</button></div>
      <div class="grid2">
        <div class="kv"><span>الموقع</span><b>${where}</b></div>
        <div class="kv"><span>الإحداثيات</span><b class="num">${toAr(lat.toFixed(4))}, ${toAr(lng.toFixed(4))}</b></div>
        <div class="kv"><span>المسافة إلى مكة</span><b class="num">${toAr(Math.round(kmTo(lat, lng)).toLocaleString('en-US'))} كم</b></div>
        <div class="kv"><span>اتجاه القبلة</span><b class="num">${toAr(bearingTo(lat, lng).toFixed(1))}°</b></div>
      </div>`);
    flyTo(lat, lng, fitDist() * 0.40, 900);
    return;
  }
  /* ثانياً: مدينة (أقرب نقطة ضمن ٢٦ بكسل) */
  const top = state._top || [];
  let cityBest = null;
  let cd = 26;
  for (const c of top.slice(0, 400)) {
    const s = screenOf(latLngToVec(c.lat, c.lng, 1.006));
    if (s.z > 1) continue;
    const d = Math.hypot(s.x - ev.clientX, s.y - ev.clientY);
    if (d < cd) { cd = d; cityBest = c; }
  }
  if (cityBest) { selectCity(cityBest); return; }
  /* ثالثاً: دولة من الشكل الجغرافي */
  const ll = pickSphere(ev);
  if (!ll) return;
  const f = countryAt(ll.lat, ll.lng);
  if (f) {
    countrySheet(f);
    const p = f.props;
    setInfo(p.NAME_AR || p.NAME, `القارة ${p.CONTINENT || '—'} · اضغط مدينة لمواقيتها`);
    return;
  }
  const city = nearestCity(ll.lat, ll.lng, 400);
  if (city) { selectCity(city); return; }
  setInfo('الأرض', `الإحداثيات ${toAr(ll.lat.toFixed(2))}, ${toAr(ll.lng.toFixed(2))}`);
}
function selectCity(c) {
  state.sel = { type: 'city', ...c };
  const t = prayerTable(c);
  const nextName = t.next ? (t.next.key === 'sunrise' ? 'الشروق' : PRAYER_NAMES[t.next.key]) : '—';
  setInfo(c.city, `${nextName} ${hm(t.next && t.next.at)} · القبلة ${toAr(bearingTo(c.lat, c.lng).toFixed(0))}°`);
  citySheet(c);
  flyTo(c.lat, c.lng, fitDist() * 0.42, 950);
}

/* ================= أزرار التحكم ================= */
function bindControls() {
  document.querySelectorAll('.cbtn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.act;
      if (act !== 'layers') closeSheet();
      if (act === 'me') locate(true);
      else if (act === 'kaaba') { flyTo(KAABA.lat, KAABA.lng, fitDist() * 0.42, 1200); setInfo('الكعبة المشرفة', 'مكة المكرمة · ٢١.٤٢٢٥°, ٣٩.٨٢٦٢°'); setTimeout(() => selectCity(state.cities.find((c) => c.city === 'مكة المكرمة') || state.cities[0]), 900); }
      else if (act === 'qibla') { qiblaMode(); document.querySelectorAll('.cbtn').forEach((b) => b.classList.toggle('on', b === btn)); }
      else if (act === 'prayers') {
        state.layers.prayermap = true;
        cityPoints.visible = true;
        $('#legend').classList.add('on');
        const cb = document.querySelector('[data-layer="prayermap"]');
        if (cb) cb.checked = true;
        refreshPrayerMap();
        flyTo(20, 15, fitDist() * 0.92, 1100);
        setInfo('الصلاة حول العالم', 'المدن ملوّنة حسب وقت الصلاة الحالي فيها');
        toast('خريطة مواقيت الصلاة');
      } else if (act === 'mosques') {
        state.layers.mosques = true;
        if (layers3d.mosques) layers3d.mosques.visible = true;
        const m = MOSQUES[0];
        flyTo(m[2], m[3], fitDist() * 0.44, 1100);
        setInfo(m[0], m[1]);
        setTimeout(() => selectCity(nearestCity(m[2], m[3], 400) || state.cities[0]), 950);
      } else if (act === 'countries') {
        state.layers.muslim = true;
        if (muslimMesh) muslimMesh.visible = true;
        const cb = document.querySelector('[data-layer="muslim"]');
        if (cb) cb.checked = true;
        flyTo(24, 20, fitDist() * 0.95, 1100);
        setInfo('الدول ذات الأغلبية المسلمة', 'مظلّلة بالذهبي على الكرة');
      } else if (act === 'layers') {
        $('#layersPanel').classList.add('on');
      } else if (act === 'makkah') {
        showMap(KAABA.lat, KAABA.lng, 17.2, 2600);
        flyTo(KAABA.lat, KAABA.lng, fitDist() * 0.34, 1400);
        state.qiblaOn = true;
        if (arcLine) arcLine.visible = true;
        setInfo('رحلة إلى مكة', 'المسجد الحرام · الكعبة المشرفة');
        setTimeout(() => makkahSheet(), 1300);
      }
    });
  });

  $('#btnReset').addEventListener('click', resetGlobe);
  $('#btnLocate').addEventListener('click', () => locate(true));
  $('#infoGo').addEventListener('click', () => {
    if (state.sel && state.sel.type === 'city') citySheet(state.sel);
    else if (state.sel && state.sel.type === 'place') handleTap({ clientX: innerWidth / 2, clientY: innerHeight / 2 });
    else toast('اضغط مدينة أو دولة على الكرة');
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-close]');
    if (!b) return;
    const t = b.dataset.close;
    if (t === 'sheet') closeSheet();
    if (t === 'layers') $('#layersPanel').classList.remove('on');
  });
  $('#sheet').addEventListener('click', (ev) => { if (ev.target.id === 'sheet') closeSheet(); });
  $('#layersPanel').addEventListener('click', (ev) => { if (ev.target.id === 'layersPanel') $('#layersPanel').classList.remove('on'); });

  document.querySelectorAll('[data-layer]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const k = cb.dataset.layer;
      state.layers[k] = cb.checked;
      if (k === 'muslim') { if (muslimMesh) muslimMesh.visible = cb.checked; }
      else if (k === 'prayermap') { if (cityPoints) cityPoints.visible = cb.checked; $('#legend').classList.toggle('on', cb.checked); if (cb.checked) refreshPrayerMap(); }
      else if (layers3d[k]) layers3d[k].visible = cb.checked;
    });
  });
}

function makkahSheet() {
  const d = state.user ? `${toAr(Math.round(kmTo(state.user.lat, state.user.lng)).toLocaleString('en-US'))} كم` : '—';
  const b = state.user ? toAr(bearingTo(state.user.lat, state.user.lng).toFixed(1)) + '°' : '—';
  const t = prayerTable({ lat: KAABA.lat, lng: KAABA.lng, tz: 'Asia/Riyadh', cc: 'SA' });
  openSheet(`
    <div class="sheet-head"><h2>مكة المكرمة</h2><button class="iconbtn" data-close="sheet">✕</button></div>
    <div class="grid2">
      <div class="kv"><span>المسافة من موقعك</span><b class="num">${d}</b></div>
      <div class="kv"><span>اتجاه القبلة</span><b class="num">${b}</b></div>
      <div class="kv"><span>الوقت المحلي</span><b class="num">${hm(t.nowH)}</b></div>
      <div class="kv"><span>الصلاة القادمة</span><b>${t.next ? PRAYER_NAMES[t.next.key] : '—'} ${hm(t.next && t.next.at)}</b></div>
    </div>
    <div style="font-size:11.5px;color:rgba(245,242,233,.72);margin-top:12px;line-height:1.9">
      الكعبة المشرفة في المسجد الحرام، والمسجد النبوي في المدينة المنورة — هما قبلتنا ومسجدانا.
      هذه الشاشة عرض جغرافي حقيقي، وليست محاكاة لمناسك الحج.
    </div>
    <button class="go" id="hajjBtn" style="width:100%;margin-top:12px">مناسك الحج والعمرة — ملخّص</button>`);
  const hb = $('#hajjBtn');
  if (hb) hb.onclick = () => openSheet(`
    <div class="sheet-head"><h2>مناسك الحج والعمرة</h2><button class="iconbtn" data-close="sheet">✕</button></div>
    <div style="font-size:12.5px;line-height:2.1;color:rgba(245,242,233,.85)">
      <div><span class="chip">عمرة</span>الإحرام → الطواف → السعي → الحلق أو التقصير.</div>
      <div style="margin-top:10px"><span class="chip">حج</span>الإحرام → الطواف → السعي → منى (يوم التروية) → عرفة → مزدلفة → منى (رمي الجمرات) → طواف الإفاضة → السعي → الحلق.</div>
      <div style="margin-top:12px;font-size:10.5px;color:rgba(245,242,233,.55)">
        ملخّص تعريفي فقط — للتفاصيل الشرعية ارجع لأهل العلم.
      </div>
    </div>`);
}

/* ================= الحلقة الرئيسية ================= */
let lastT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (stOn) return;
  const dt = Math.min(64, t - lastT || 16);
  lastT = t;
  if (!renderer) { draw2d(); return; }
  if (fly) {
    fly.t += dt;
    const k = Math.min(1, fly.t / fly.dur);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    globe.quaternion.slerpQuaternions(fly.fromQ, fly.toQ, e);
    camera.position.z = fly.fromD + (fly.toD - fly.fromD) * e;
    if (k >= 1) fly = null;
  }
  if (kaabaSprite) {
    const s = 0.075 + Math.sin(t / 520) * 0.012;
    kaabaSprite.scale.set(s, s, 1);
  }
  if (userSprite && userSprite.visible) {
    const s = 0.06 + Math.sin(t / 460) * 0.008;
    userSprite.scale.set(s, s, 1);
  }
  if (stars) stars.rotation.y += 0.00003 * dt;
  renderer.render(scene, camera);
}

/* ================= وضع 2D بديل (بلا WebGL) ================= */
let cv2d = null;
let ctx2d = null;
let map2d = { x: 0, y: 0, z: 1 };
let img2d = null;
function init2D() {
  cv2d = $('#cv2d');
  ctx2d = cv2d.getContext('2d');
  const resize = () => { cv2d.width = innerWidth * (devicePixelRatio || 1); cv2d.height = innerHeight * (devicePixelRatio || 1); };
  resize();
  addEventListener('resize', resize);
  const img = new Image();
  img.onload = () => { img2d = img; };
  img.src = 'vendor/earth/earth.jpg';
}
function proj2d(lat, lng) {
  const w = cv2d.width / (devicePixelRatio || 1);
  const h = cv2d.height / (devicePixelRatio || 1);
  const base = Math.min(w, h * 2) * map2d.z;
  const x = ((lng + 180) / 360) * base * 2 - base + map2d.x + w / 2;
  const y = ((90 - lat) / 180) * base - base / 2 + map2d.y + h / 2;
  return { x, y };
}
function pan2d(dx, dy) { map2d.x += dx; map2d.y += dy; }
function zoom2d(d) { map2d.z = Math.min(4, Math.max(0.6, map2d.z * (d > 0 ? 0.94 : 1.06))); }
function fly2d(lat, lng) {
  const w = cv2d.width / (devicePixelRatio || 1);
  const h = cv2d.height / (devicePixelRatio || 1);
  const base = Math.min(w, h * 2) * map2d.z;
  map2d.x = -(((lng + 180) / 360) * base * 2 - base);
  map2d.y = -(((90 - lat) / 180) * base - base / 2);
}
function reset2d() { map2d = { x: 0, y: 0, z: 1 }; }
function draw2d() {
  if (!ctx2d) return;
  const dpr = devicePixelRatio || 1;
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx2d.fillStyle = '#08130F';
  ctx2d.fillRect(0, 0, cv2d.width / dpr, cv2d.height / dpr);
  if (img2d) {
    const w = cv2d.width / dpr;
    const h = cv2d.height / dpr;
    const base = Math.min(w, h * 2) * map2d.z;
    ctx2d.drawImage(img2d, map2d.x + w / 2 - base, map2d.y + h / 2 - base / 2, base * 2, base);
  }
  const dot = (lat, lng, color, r) => {
    const p = proj2d(lat, lng);
    ctx2d.beginPath();
    ctx2d.fillStyle = color;
    ctx2d.arc(p.x, p.y, r, 0, 7);
    ctx2d.fill();
  };
  dot(KAABA.lat, KAABA.lng, '#D9C18B', 6);
  if (state.user) {
    dot(state.user.lat, state.user.lng, '#6EC1E4', 5);
    const a = proj2d(state.user.lat, state.user.lng);
    const b = proj2d(KAABA.lat, KAABA.lng);
    ctx2d.strokeStyle = 'rgba(217,193,139,.85)';
    ctx2d.lineWidth = 1.4;
    ctx2d.beginPath();
    ctx2d.moveTo(a.x, a.y);
    ctx2d.lineTo(b.x, b.y);
    ctx2d.stroke();
  }
}

/* ================= الإقلاع ================= */
/* ================= وضع الاستوديو: رندر حتمي للإطارات (للفيديو) ================= */
const PHASES = [
  { name: 'spin', dur: 4.2 },
  { name: 'zoomin', dur: 4.0 },
  { name: 'zoomout', dur: 3.0 },
  { name: 'city', dur: 4.6 },
  { name: 'qibla', dur: 4.2 },
  { name: 'makkah', dur: 5.0 },
];
const STUDIO_TOTAL = PHASES.reduce((a, b) => a + b.dur, 0);
let stOn = false;
let stSheet = '';

const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const quatTo = (lat, lng) => new THREE.Quaternion().setFromUnitVectors(latLngToVec(lat, lng, 1).normalize(), new THREE.Vector3(0, 0, 1));
const spinBase = () => {
  const q = quatTo(KAABA.lat, KAABA.lng);
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.30));
  return q;
};
const spinAt = (p) => {
  const q = spinBase();
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.42 * Math.sin(p * Math.PI) - 0.21));
  return q;
};
function studioPhaseAt(t) {
  let acc = 0;
  for (let i = 0; i < PHASES.length; i++) {
    if (t < acc + PHASES[i].dur || i === PHASES.length - 1) {
      return { i, p: Math.min(1, Math.max(0, (t - acc) / PHASES[i].dur)), name: PHASES[i].name };
    }
    acc += PHASES[i].dur;
  }
  return { i: 0, p: 0, name: 'spin' };
}
function studioSetSheet(which) {
  if (stSheet === which) return;
  stSheet = which;
  if (!which) { closeSheet(); return; }
  const dam = state.cities.find((c) => c.city === 'دمشق');
  if (which === 'city' && dam) citySheet(dam);
  else if (which === 'makkah') makkahSheet();
}
function studioFrame(t) {
  const { p, name } = studioPhaseAt(t);
  const e = easeInOut(p);
  const fit = fitDist();
  const dam = state.cities.find((c) => c.city === 'دمشق');
  const u = state.user || { lat: 38.7345, lng: 35.4582 };
  const mid = { lat: (u.lat + KAABA.lat) / 2, lng: shortestLngMid(u.lng, KAABA.lng) };
  const qDam = quatTo(dam ? dam.lat : 33.5138, dam ? dam.lng : 36.2765);
  const qMid = quatTo(mid.lat, mid.lng);
  const qKaaba = quatTo(KAABA.lat, KAABA.lng);
  const qSpinEnd = spinAt(1);

  if (name === 'spin') {
    globe.quaternion.copy(spinAt(p));
    camera.position.z = fit;
    setInfo('الأرض الإسلامية', 'من موقعك إلى قبلة المسلمين، العالم بين يديك');
    studioSetSheet('');
  } else if (name === 'zoomin') {
    globe.quaternion.copy(qSpinEnd);
    camera.position.z = fit + (fit * 0.52 - fit) * e;
    setInfo('الأرض الإسلامية', 'اقتراب على الشرق الأوسط');
    studioSetSheet('');
  } else if (name === 'zoomout') {
    globe.quaternion.copy(qSpinEnd);
    camera.position.z = fit * 0.52 + (fit - fit * 0.52) * e;
    setInfo('الأرض الإسلامية', '٣١٬٧٢٩ مدينة — اضغط أي مدينة لمواقيتها');
    studioSetSheet('');
  } else if (name === 'city') {
    globe.quaternion.slerpQuaternions(qSpinEnd, qDam, e);
    camera.position.z = fit + (fit * 0.42 - fit) * e;
    setInfo('دمشق', 'مواقيت محسوبة لمحرك شام برو — توقيت المدينة المحلي');
    studioSetSheet(p > 0.34 ? 'city' : '');
  } else if (name === 'qibla') {
    globe.quaternion.slerpQuaternions(qDam, qMid, e);
    camera.position.z = fit * 0.42 + (fit * 0.62 - fit * 0.42) * e;
    state.qiblaOn = true;
    if (arcLine) arcLine.visible = true;
    const b = bearingTo(u.lat, u.lng);
    setInfo('اتجاه القبلة', `من موقعك إلى الكعبة ${toAr(b.toFixed(1))}° · ${toAr(Math.round(kmTo(u.lat, u.lng)).toLocaleString('en-US'))} كم`);
    studioSetSheet('');
  } else if (name === 'makkah') {
    globe.quaternion.slerpQuaternions(qMid, qKaaba, e);
    camera.position.z = fit * 0.62 + (fit * 0.34 - fit * 0.62) * e;
    setInfo('رحلة إلى مكة', 'المسجد الحرام · الكعبة المشرفة');
    studioSetSheet(p > 0.55 ? 'makkah' : '');
  }
  renderer.render(scene, camera);
  return { name, p };
}
function studioOn() {
  stOn = true;
  state.auto = false;
  stSheet = '';
  closeSheet();
  globe.quaternion.copy(spinAt(0));
  camera.position.z = fitDist();
  renderer.render(scene, camera);
}
window.__studio = { on: studioOn, frame: studioFrame, total: STUDIO_TOTAL, phase: studioPhaseAt };

/* ---------- استوديو ٢: كرة → خريطة بمبانٍ → الكعبة (حتمي) ---------- */
const MPHASES = [
  { name: 'spin', dur: 3.2 },
  { name: 'zoom', dur: 2.8 },
  { name: 'enter', dur: 4.0 },
  { name: 'buildings', dur: 2.6 },
  { name: 'approach', dur: 3.8 },
  { name: 'orbit', dur: 3.2 },
];
const M_TOTAL = MPHASES.reduce((a, b) => a + b.dur, 0);
let mOn = false;
let mMapShown = false;
function mphaseAt(t, phases) {
  const PH = phases || MPHASES;
  let acc = 0;
  for (let i = 0; i < PH.length; i++) {
    if (t < acc + PH[i].dur || i === PH.length - 1) {
      return { i, p: Math.min(1, Math.max(0, (t - acc) / PH[i].dur)), name: PH[i].name };
    }
    acc += PH[i].dur;
  }
  return { i: 0, p: 0, name: 'spin' };
}
/* نسخة قصيرة للفيديو: من الكرة لكوكب → الحرم → الكعبة، بدون لقطة الكرة الطويلة */
const MPHASES_CLIP = [
  { name: 'zoom', dur: 2.4 },
  { name: 'enter', dur: 3.4 },
  { name: 'buildings', dur: 2.4 },
  { name: 'approach', dur: 3.4 },
  { name: 'orbit', dur: 3.0 },
];
const CLIP_TOTAL = MPHASES_CLIP.reduce((a, b) => a + b.dur, 0);
async function mapReady() {
  if (!mlMap) await ensureMap(KAABA.lat, KAABA.lng, 11.5);
  if (!mlReady) await new Promise((r) => mlMap.once('load', r));
  return mlMap;
}
async function studio2On() {
  mOn = true;
  stOn = true;
  state.auto = false;
  stSheet = '';
  closeSheet();
  globe.quaternion.copy(spinAt(0));
  camera.position.z = fitDist();
  if (renderer) renderer.render(scene, camera);
  await mapReady();
  /* تسخين البلاطات على المستويات اللي رح نمرق فيها */
  await showMap(KAABA.lat, KAABA.lng, 11.5, 0);
  for (const z of [11.5, 14.0, 15.6, 16.7, 17.65]) {
    mlMap.jumpTo({ center: [KAABA.lng, KAABA.lat], zoom: z, pitch: 0, bearing: 0 });
    await new Promise((r) => { mlMap.once('idle', r); setTimeout(r, 3500); });
  }
  hideMap();
  mMapShown = false;
  window.__kpTapped = false;
  hideKaabaPhoto(false);
  if (renderer) renderer.domElement.style.opacity = '1';
}
async function studio2Frame(t, phases) {
  const { p, name } = mphaseAt(t, phases);
  const e = easeInOut(p);
  const fit = fitDist();
  if (name === 'spin') {
    globe.quaternion.copy(spinAt(p));
    camera.position.z = fit;
    setInfo('الأرض الإسلامية', 'من موقعك إلى قبلة المسلمين، العالم بين يديك');
    if (renderer) renderer.render(scene, camera);
    return { name, p };
  }
  if (name === 'zoom') {
    globe.quaternion.copy(spinAt(1));
    camera.position.z = fit + (fit * 0.34 - fit) * e;
    setInfo('الأرض الإسلامية', 'نقترب من مكة المكرمة');
    if (renderer) renderer.render(scene, camera);
    return { name, p };
  }
  /* من هون ورايح: خريطة حقيقية بمبانٍ */
  if (!mMapShown) {
    mMapShown = true;
    await showMap(KAABA.lat, KAABA.lng, 11.5, 0);
  }
  const m = mlMap;
  if (name === 'enter') {
    m.jumpTo({ center: [KAABA.lng, KAABA.lat], zoom: 11.5 + (15.6 - 11.5) * e, pitch: 0, bearing: 0 });
    setInfo('مكة المكرمة', 'من الكرة إلى الخريطة — مبانٍ وشوارع حقيقية من OpenStreetMap');
  } else if (name === 'buildings') {
    m.jumpTo({ center: [KAABA.lng, KAABA.lat], zoom: 15.6 + 1.2 * e, pitch: 0, bearing: 0 });
    setInfo('الحرم المكي', 'مبانٍ ثلاثية الأبعاد — زوم ١٦+');
  } else if (name === 'approach') {
    m.jumpTo({ center: [KAABA.lng, KAABA.lat - 0.00016], zoom: 17.2 + 1.0 * e, pitch: 0, bearing: 0 });
    setInfo('الكعبة المشرفة', 'المسجد الحرام — موقع الكعبة المشرفة على الإحداثيات الدقيقة');
  } else {
    m.jumpTo({ center: [KAABA.lng, KAABA.lat - 0.00016], zoom: 18.35 + 0.75 * e, pitch: 0, bearing: 0 });
    setInfo('الكعبة المشرفة', 'المسجد الحرام — موقع الكعبة المشرفة على الإحداثيات الدقيقة');
    /* بالكليب: نضغط العلامة حتى تطلع الكارت متل ما بيعمل المستخدم */
    if (p > 0.42 && !window.__kpTapped) { window.__kpTapped = true; showKaabaPhoto(); }
  }
  await new Promise((r) => { let done = false; const fin = () => { if (!done) { done = true; r(); } }; m.once('render', fin); m.triggerRepaint(); setTimeout(fin, 260); });
  return { name, p };
}
window.__studio2 = { on: studio2On, frame: studio2Frame, total: M_TOTAL, phase: mphaseAt,
  clipTotal: CLIP_TOTAL, clipFrame: (t) => studio2Frame(t, MPHASES_CLIP) };

async function boot() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: false });
  } catch (e) { renderer = null; }
  if (!renderer || !renderer.getContext()) {
    document.body.classList.add('flat');
    init2D();
    bindPointer();
  } else {
    init3d();
    bindPointer();
  }
  bindControls();

  await Promise.all([loadCities(), loadGeo()]);
  if (renderer) {
    buildBorders();
    buildMuslimFill();
    buildCityPoints();
    buildLayerMarkers();
  }
  /* مكة في المنتصف عند البداية */
  if (renderer) {
    const p = latLngToVec(KAABA.lat, KAABA.lng, 1).normalize();
    globe.quaternion.setFromUnitVectors(p, new THREE.Vector3(0, 0, 1));
    globe.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.32));
  } else {
    fly2d(KAABA.lat, KAABA.lng);
  }
  setInfo('الأرض الإسلامية', 'اضغط مدينة أو دولة، أو استخدم الأزرار تحت');
  locate(false);
  requestAnimationFrame(loop);
  setTimeout(refreshPrayerMap, 900);
  setInterval(() => { if (state.layers.prayermap) refreshPrayerMap(); }, 60000);
  

window.__earth = { showMap, hideMap, getMap: () => mlMap, isMapActive: () => mlActive, state, flyTo, selectCity, qiblaMode, locate, prayerTable, setUser, layers3d, refreshPrayerMap, KAABA, showKaabaPhoto, hideKaabaPhoto, globeLocalAt, projectLocalPoint, spinGlobe: (a) => spinGlobe(new THREE.Vector3(0,1,0), a), zoomGlobeAt, camZ: () => camera.position.z, globeQuat: () => globe.quaternion.clone() };
}
boot();
