/* SHAM PRO — جسر الموقع الوحيد
   الإذن والقراءة: النيتف أولاً (requestLocation / locationPermission / openAppSettings)،
   وإذا ما في جسر — متصفح. والشيتات العربية الموحّدة: طلب الإذن، حالة الرفض، واختيار المدينة. */
import { $, $$, icon, toast, openSheet, CITIES, loadCities } from './util.js';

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

/* قراءة موقع واحدة. بترجع { lat, lng, acc }، وبترفض { error } */
export function fix(ms) {
  const wait = Number(ms) || 16000;
  return new Promise((resolve, reject) => {
    let done = false;
    const fin = (ok, v) => {
      if (done) return;
      done = true;
      try { window.shamGeoResult = null; } catch (e) { /* ignore */ }
      if (ok) resolve(v);
      else reject(v || { error: 'failed' });
    };
    const b = bridge();
    if (b && typeof b.requestLocation === 'function') {
      window.shamGeoResult = (raw) => {
        let j = raw;
        try { if (typeof raw === 'string') j = JSON.parse(raw); } catch (e) { j = null; }
        const la = j && Number(j.lat);
        const ln = j && Number(j.lng);
        if (j && j.ok !== false && Number.isFinite(la) && Number.isFinite(ln)) {
          fin(true, { lat: la, lng: ln, acc: Number(j.acc) || null, source: 'native' });
        } else {
          fin(false, { error: (j && (j.error || j.state)) || 'failed' });
        }
      };
      try { b.requestLocation(); } catch (e) { fin(false, { error: 'bridge' }); }
      setTimeout(() => fin(false, { error: 'timeout' }), wait);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) { fin(false, { error: 'no-geo' }); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => fin(true, { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, source: 'web' }),
      (e) => fin(false, { error: e && e.code === 1 ? 'denied' : 'failed' }),
      { enableHighAccuracy: true, timeout: Math.max(4000, wait - 1500), maximumAge: 60000 },
    );
  });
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
.geo-t{font-size:16.5px;font-weight:700;color:var(--ivory,#F5F2E9);line-height:1.55;margin-bottom:8px}
.geo-s{font-size:13px;font-weight:600;color:var(--muted,rgba(245,242,233,.65));line-height:1.65;margin-bottom:16px}
.geo-yes{width:100%;height:56px;border-radius:18px;border:none;font:inherit;font-size:16px;font-weight:800;
  display:flex;align-items:center;justify-content:center;gap:8px;
  background:var(--grad-gold,linear-gradient(135deg,#B99A5C,#D9C18B 48%,#F0E0B8));color:#3A2C12}
.geo-no{width:100%;height:52px;margin-top:10px;border-radius:18px;font:inherit;font-size:15px;font-weight:700;
  border:1.5px solid rgba(217,193,139,.32);background:transparent;color:var(--ivory,#F5F2E9)}
.geo-skip{width:100%;height:44px;margin-top:4px;border:none;background:transparent;font:inherit;font-size:14px;
  font-weight:700;color:var(--muted,rgba(245,242,233,.6))}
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

/* شيت حالة الرفض / ما في موقع — مع فعّل الموقع، الإعدادات، واختار مدينتك */
export function blockedSheet(o) {
  injectCss();
  const opt = o || {};
  const why = String(opt.reason || 'failed');
  const denied = why === 'denied' || why === 'no-geo';
  const gps = why === 'gps-off';
  const title = gps ? 'خدمة الموقع مقفولة' : denied ? 'إذن الموقع مقفول' : 'ما قدرنا نحدد موقعك';
  const text = gps
    ? 'خدمة الموقع (GPS) مقفولة بالجهاز. فعّلها وارجع جرّب، أو اختار مدينتك.'
    : denied
      ? 'إذن الموقع مرفوض للتطبيق. افتح الإعدادات وفعّل «الموقع»، أو اختار مدينتك.'
      : 'ما وصلنا موقع من الجهاز. جرّب مرة تانية، أو اختار مدينتك.';
  openSheet(opt.title || title, `
    <div class="geo-ask">
      <div class="geo-ico">${icon('pin', 30)}</div>
      <div class="geo-t">${opt.headline || text}</div>
      <div class="geo-s">${opt.note || 'إذا اخترت مدينة بتنحسب المسافات من مركزها، وأول ما يرجع الموقع يشتغل بيرجع لموقعك.'}</div>
      <button class="geo-yes" id="geoRetry">${icon('target', 18)} فعّل الموقع</button>
      ${denied || gps ? '<button class="geo-no" id="geoSettings">افتح الإعدادات</button>' : ''}
      ${opt.onCity ? '<button class="geo-no" id="geoCity">اختار مدينتك</button>' : ''}
      <button class="geo-skip" id="geoSkip">بعدين</button>
    </div>`, (sheet, close) => {
    $('#geoRetry', sheet).addEventListener('click', () => { close(); if (opt.onRetry) opt.onRetry(); });
    const sb = $('#geoSettings', sheet);
    if (sb) sb.addEventListener('click', () => {
      const opened = openSettings(gps ? 'gps' : 'app');
      if (!opened) toast(gps ? 'افتح إعدادات الجهاز ← الموقع' : 'افتح إعدادات التطبيق ← الأذونات ← الموقع');
    });
    const cb = $('#geoCity', sheet);
    if (cb) cb.addEventListener('click', () => { close(); citySheet({ onPick: opt.onCity }); });
    $('#geoSkip', sheet).addEventListener('click', () => close());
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
        <b>${c.city}</b><small>${label(c)}</small></button>`).join('');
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
