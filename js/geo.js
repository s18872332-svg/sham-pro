/* SHAM PRO — جسر الموقع الوحيد
   الإذن والقراءة: النيتف أولاً (requestLocationPermission / requestLocation / locationPermission /
   openAppSettings / openLocationSettings)، وإذا ما في جسر — المتصفح.
   كل طلب موقع واحد بس بنفس الوقت، والشيت ما بينعاد فتحه وقت الانتظار (بلا رجفة). */
import { $, $$, icon, toast, openSheet, CITIES, loadCities } from './util.js';
import { t, lang } from './i18n.js';

/* ------------------------------------------------------------------ */
/* الجسر                                                              */
/* ------------------------------------------------------------------ */
export function bridge() {
  try { return window.ShamNative || window.ShamPro || null; } catch (e) { return null; }
}

/* granted / denied / prompt / unknown */
export function perm() {
  const b = bridge();
  if (b && typeof b.locationPermission === 'function') {
    try {
      const v = b.locationPermission();
      if (typeof v === 'boolean') return v ? 'granted' : 'denied';
      const s = String(v || '');
      if (s === 'granted' || s === 'denied' || s === 'prompt') return s;
    } catch (e) { /* الجسر اختياري */ }
  }
  return 'unknown';
}

/* مستلم واحد للرد من النيتف — بيتثبّت مرة وحدة وما بينشال،
   فأي نداء متأخر أو مكرر من الجسر بينتجاهل بهدوء بدل ما يكسّر الصفحة */
let waiter = null;
let inflight = null;
/* قفل: إذا الإذن مرفوض نهائيًا أو الـGPS مقفول بالنظام، ما منعيد الطلب أبدًا.
   كل نداء بعدها بيرجع فورًا بلا ما نلمس النيتف — فما تطلع نافذة إذن كل مرة ولا ترجف الشاشة. */
let blocked = null;                 /* 'denied' | 'gps-off' | null */
let permAsked = false;              /* طلب إذن النظام مرة وحدة بالجلسة بس */
export function blockedReason() { return blocked; }
export function clearBlocked() { blocked = null; }
/* «جرّب مرة ثانية»: بفكّ القفل وبيسمح بطلب إذن جديد — وإلا الزر ما بيعمل شي */
export function retryPermission() { blocked = null; permAsked = false; }
const HARD = ['denied', 'permission', 'gps_off', 'gps-off'];
const hardReason = (e) => {
  const s = String(e || '');
  if (s === 'gps_off' || s === 'gps-off') return 'gps-off';
  if (s === 'denied' || s === 'permission') return 'denied';
  return null;
};

/* الغلاف بينادي هالدالة (أو بيطلق حدث) أول ما يرجع المستخدم من إعدادات النظام */
function installGrantHook() {
  if (typeof window === 'undefined' || window.__shamGeoGrant) return;
  window.__shamGeoGrant = true;
  const onGranted = () => {
    retryPermission();
    try { window.dispatchEvent(new CustomEvent('shampro:locationGranted')); } catch (e) { /* ignore */ }
  };
  window.shamGeoPermissionGranted = onGranted;
  window.shamGeoResume = onGranted;
  ['permissionGranted', 'shampro:permissionGranted', 'locationGranted'].forEach((ev) => {
    try { window.addEventListener(ev, onGranted); } catch (e) { /* ignore */ }
  });
  try {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && perm() === 'granted') onGranted();
    });
  } catch (e) { /* ignore */ }
}

function installHook() {
  if (typeof window === 'undefined') return;
  installGrantHook();
  if (window.__shamGeoHook) return;
  window.__shamGeoHook = true;
  window.shamGeoResult = (raw) => {
    let j = raw;
    try { if (typeof raw === 'string') j = JSON.parse(raw); } catch (e) { j = null; }
    const w = waiter;
    if (!w) return;                       /* رد متأخر/مكرر: ما في حدا مستني */
    const la = j ? Number(j.lat) : NaN;
    const ln = j ? Number(j.lng) : NaN;
    if (j && j.ok !== false && Number.isFinite(la) && Number.isFinite(ln)) {
      w.done(true, { lat: la, lng: ln, acc: Number(j.acc) || null, source: 'native' });
    } else {
      const err = (j && (j.error || j.state)) || 'failed';
      w.done(false, { error: String(err) });
    }
  };
}

/* قراءة موقع واحدة. بترجع { lat, lng, acc }، وبترفض { error }
   - مرة وحدة بس بنفس الوقت (أي نداء تاني بيرجع نفس الوعد)
   - بتطلب إذن النظام أول مرة إذا الجسر فيه requestLocationPermission */
export function fix(ms) {
  if (blocked) return Promise.reject({ error: blocked });   /* مقفول: بلا محاولة جديدة */
  if (inflight) return inflight;
  const wait = Number(ms) || 20000;
  inflight = new Promise((resolve, reject) => {
    installHook();
    let done = false;
    const fin = (ok, v) => {
      if (done) return;
      done = true;
      waiter = null;
      clearTimeout(timer);
      inflight = null;
      if (ok) { blocked = null; resolve(v); }
      else {
        const hard = hardReason(v && v.error);
        if (hard) blocked = hard;
        reject(v || { error: 'failed' });
      }
    };
    waiter = { done: fin };
    const timer = setTimeout(() => fin(false, { error: 'timeout' }), wait);
    const b = bridge();
    if (b && typeof b.requestLocation === 'function') {
      /* الإذن أولاً — هاد اللي بيفتح نافذة أندرويد (مرة وحدة) */
      try {
        if (perm() !== 'granted' && !permAsked && typeof b.requestLocationPermission === 'function') {
          permAsked = true;
          b.requestLocationPermission();
        }
      } catch (e) { /* ignore */ }
      try { b.requestLocation(); } catch (e) { fin(false, { error: 'bridge' }); }
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) { fin(false, { error: 'no-geo' }); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => fin(true, { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, source: 'web' }),
      (e) => fin(false, { error: e && e.code === 1 ? 'denied' : 'failed' }),
      { enableHighAccuracy: true, timeout: Math.max(4000, wait - 2000), maximumAge: 60000 },
    );
  });
  return inflight;
}

/* فتح الإعدادات: 'gps' = إعدادات الموقع بالجهاز، 'app' = أذونات التطبيق */
export function openSettings(kind) {
  const b = bridge();
  try {
    if (kind === 'gps') {
      if (b && typeof b.openLocationSettings === 'function' && b.openLocationSettings()) return true;
    }
    if (b && typeof b.openAppSettings === 'function') { b.openAppSettings(); return true; }
    if (b && typeof b.openSettings === 'function') { b.openSettings(); return true; }
    if (b && typeof b.openLocationSettings === 'function' && b.openLocationSettings()) return true;
  } catch (e) { /* ignore */ }
  return false;
}

/* ------------------------------------------------------------------ */
/* الشيتات                                                            */
/* ------------------------------------------------------------------ */
let cssDone = false;
function injectCss() {
  if (cssDone || typeof document === 'undefined') return;
  cssDone = true;
  if (document.getElementById('geoCss')) return;
  const st = document.createElement('style');
  st.id = 'geoCss';
  st.textContent = `
.geo-ask{padding:4px 2px 2px;text-align:center}
.geo-ico{width:62px;height:62px;margin:2px auto 12px;border-radius:20px;display:grid;place-items:center;
  background:rgba(217,193,139,.16);border:1.3px solid rgba(217,193,139,.5);color:#E8D3A4}
.geo-t{font-size:16.5px;font-weight:700;color:var(--ivory,#F5F2E9);line-height:1.55;margin-bottom:8px;min-height:52px}
.geo-s{font-size:13px;font-weight:600;color:var(--muted,rgba(245,242,233,.65));line-height:1.65;margin-bottom:16px;min-height:44px}
.geo-yes{width:100%;height:56px;border-radius:18px;border:none;font:inherit;font-size:16px;font-weight:800;
  display:flex;align-items:center;justify-content:center;gap:8px;
  background:var(--grad-gold,linear-gradient(135deg,#B99A5C,#D9C18B 48%,#F0E0B8));color:#3A2C12}
.geo-yes[disabled]{opacity:.6}
.geo-no{width:100%;height:52px;margin-top:10px;border-radius:18px;font:inherit;font-size:15px;font-weight:700;
  border:1.5px solid rgba(217,193,139,.32);background:transparent;color:var(--ivory,#F5F2E9)}
.geo-skip{width:100%;height:44px;margin-top:4px;border:none;background:transparent;font:inherit;font-size:14px;
  font-weight:700;color:var(--muted,rgba(245,242,233,.6))}
.geo-wait{display:flex;align-items:center;justify-content:center;gap:10px;font-size:14px;font-weight:700;
  color:#F0E0B8;padding:18px 0 22px}
.geo-spin{width:18px;height:18px;border-radius:50%;border:2.4px solid rgba(240,224,184,.28);
  border-top-color:#F0E0B8;animation:geoSpin .9s linear infinite}
@keyframes geoSpin{to{transform:rotate(360deg)}}
.geo-in{width:100%;height:52px;border-radius:16px;border:1.4px solid rgba(217,193,139,.3);background:rgba(10,32,28,.4);
  color:var(--ivory,#F5F2E9);font:inherit;font-size:15px;font-weight:600;padding:0 16px;text-align:right}
.geo-list{margin-top:12px;max-height:46vh;overflow-y:auto;text-align:right}
.geo-hint{font-size:13px;font-weight:600;color:var(--muted,rgba(245,242,233,.6));padding:12px 4px}
.geo-row{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 12px;
  border:none;border-bottom:1px solid rgba(217,193,139,.14);background:transparent;font:inherit;color:inherit;text-align:right}
.geo-row b{font-size:15px;font-weight:700;color:var(--ivory,#F5F2E9)}
.geo-row small{font-size:12px;font-weight:600;color:var(--muted,rgba(245,242,233,.6))}`;
  document.head.appendChild(st);
}

/* شيت طلب الإذن قبل أي طلب */
export function askSheet(o) {
  injectCss();
  const opt = o || {};
  openSheet(opt.title || 'موقعك', `
    <div class="geo-ask">
      <div class="geo-ico">${icon('target', 30)}</div>
      <div class="geo-t">${opt.text || 'بنحتاج موقعك لنعرضلك الأقرب إليك'}</div>
      <div class="geo-s">موقعك بيضل على جهازك — ما منخزّنه ولا منبعته لأي حد.</div>
      <button class="geo-yes" id="geoYes">سماح</button>
      <button class="geo-no" id="geoNo">${opt.laterLabel || 'بعدين'}</button>
    </div>`, (sheet, close) => {
    $('#geoYes', sheet).addEventListener('click', () => { close(); if (opt.onAllow) opt.onAllow(); });
    $('#geoNo', sheet).addEventListener('click', () => { close(); if (opt.onLater) opt.onLater(); });
  });
}

/* شيت الحالة: بيفضل مفتوح، وبيتبدّل محتواه بالنتيجة — بلا ما ينعاد فتحه (ما في رجفة) */
export function blockedSheet(o) {
  injectCss();
  const opt = o || {};
  const why = String(opt.reason || blocked || 'failed');
  let busy = false;
  const isDenied = () => why === 'denied' || why === 'no-geo' || perm() === 'denied';
  const isGps = () => why === 'gps-off';
  const hard = isDenied() || isGps();      /* مرفوض نهائيًا أو الـGPS مقفول: بلا إعادة محاولة */
  let locked = hard;                        /* الحالة النهائية الثابتة */

  /* شيت واحد بس: إذا في شيت مفتوح ما منفتح تاني ولا منعيد رسمه */
  if (typeof document !== 'undefined' && document.querySelector('.sheet.on')) return;

  const title = opt.title || (isGps() ? t('geo.gpsTitle') : isDenied() ? t('geo.deniedTitle') : t('geo.noLocation'));
  openSheet(title, '<div id="geoBody"></div>', (sheet, close0) => {
    const body = $('#geoBody', sheet);
    /* مستمع الرجوع من الإعدادات بينشال أول ما بينسكّر الشيت */
    const stopWatch = () => {
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onBack);
      if (typeof window !== 'undefined') window.removeEventListener('focus', onBack);
    };
    const close = () => { stopWatch(); close0(); };
    const head = opt.headline || t('geo.noLocation');
    const sub = opt.note || 'إذا اخترت مدينة بتنحسب المسافات من مركزها، وأول ما يرجع الموقع يشتغل بيرجع لموقعك.';
    const FINAL_T = t('geo.enableFromSettings');
    const FINAL_S = t('geo.explain');

    /* الهيكل نفسه بكل الحالات (عنوان + سطر + ٣ أزرار) — فالارتفاع ما بيتغيّر ولا بكسل،
       والفرق بس بالنص وبلون الزر. ولا حالة «جاري…» منفصلة. */
    const draw = () => {
      body.innerHTML = `<div class="geo-ask">
        <div class="geo-ico">${icon('pin', 30)}</div>
        <div class="geo-t">${locked ? FINAL_T : head}</div>
        <div class="geo-s">${locked ? FINAL_S : sub}</div>
        <button class="geo-yes" id="geoMain"><span>${locked ? t('geo.openSettings') : t('geo.retry')}</span></button>
        ${opt.onCity ? `<button class="geo-no" id="geoCity">${t('geo.pickCity')}</button>` : ''}
        <button class="geo-skip" id="geoSkip">${t('geo.later')}</button>
      </div>`;
      const main = $('#geoMain', body);
      main.addEventListener('click', () => {
        if (busy) return;                       /* ضغطة وحدة بس */
        if (locked) {                            /* نهائي: بنفتح الإعدادات، بلا أي محاولة موقع */
          const opened = openSettings(isGps() ? 'gps' : 'app');
          if (!opened) toast(isGps() ? 'افتح إعدادات الجهاز ← الموقع' : 'افتح إعدادات التطبيق ← الأذونات ← الموقع');
          return;
        }
        busy = true;
        main.disabled = true;
        const lbl = main.querySelector('span');
        if (lbl) lbl.textContent = t('geo.locating');   /* نفس الزر، نفس الارتفاع */
        fix(25000).then((p) => {
          busy = false;
          close();
          if (opt.onFix) opt.onFix(p);
        }).catch((e) => {
          busy = false;
          if (hardReason(e && e.error)) locked = true;  /* صار نهائي → الحالة النهائية تثبت */
          draw();
        });
      });
      const cb = $('#geoCity', body);
      if (cb) cb.addEventListener('click', () => { close(); citySheet({ onPick: opt.onCity }); });
      const sk = $('#geoSkip', body);
      if (sk) sk.addEventListener('click', () => close());
    };
    /* رجع من الإعدادات والإذن صار مفتوح → محاولة وحدة بس، وبلا أي إعادة أخرى */
    let resumed = false;
    const onBack = () => {
      if (resumed || busy) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (perm() !== 'granted') return;
      resumed = true;
      clearBlocked();
      busy = true;
      const main = $('#geoMain', body);
      if (main) { main.disabled = true; const lbl = main.querySelector('span'); if (lbl) lbl.textContent = t('geo.locating'); }
      fix(20000).then((p) => { busy = false; close(); if (opt.onFix) opt.onFix(p); })
        .catch(() => { busy = false; resumed = false; draw(); });
    };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onBack);
    if (typeof window !== 'undefined') window.addEventListener('focus', onBack);
    draw();
  });
}

/* اختيار المدينة: قائمة سريعة + بحث بكل المدن */
export function citySheet(o) {
  injectCss();
  const opt = o || {};
  openSheet(opt.title || 'اختار مدينتك', `
    <div class="geo-ask">
      <input id="geoQ" class="geo-in" type="search" placeholder="دوّر على مدينة…" autocomplete="off" />
      <div id="geoList" class="geo-list"></div>
    </div>`, (sheet, close) => {
    const q = $('#geoQ', sheet);
    const list = $('#geoList', sheet);
    let all = null;
    const label = (c) => c.country || c.cc || '';
    const rows = (items) => items.map((c, i) => `<button class="geo-row" data-k="${i}">
        <b>${lang() === 'ar' ? c.city : (c.latin || c.city)}</b><small>${label(c)}</small></button>`).join('');
    const paint = () => {
      const t = String(q.value || '').trim().toLowerCase();
      let items = CITIES.slice(0, 14);
      if (t.length >= 2) {
        const pool = (all && all.length) ? all : CITIES;
        items = pool.filter((c) => String(c.city || '').toLowerCase().indexOf(t) >= 0
          || String(c.latin || '').toLowerCase().indexOf(t) >= 0).slice(0, 40);
      }
      if (!items.length) { list.innerHTML = '<div class="geo-hint">ما في مدينة بهالاسم — جرّب بالإنجليزي كمان.</div>'; return; }
      list.innerHTML = rows(items);
      $$('.geo-row', list).forEach((el) => el.addEventListener('click', () => {
        const c = items[Number(el.dataset.k)];
        if (!c) return;
        close();
        if (opt.onPick) opt.onPick(c);
      }));
    };
    q.addEventListener('input', paint);
    paint();
    loadCities().then((d) => { if (d && Array.isArray(d.cities) && d.cities.length) { all = d.cities; if (q.value.trim()) paint(); } });
    setTimeout(() => { try { q.focus(); } catch (e) { /* ignore */ } }, 140);
  });
}
