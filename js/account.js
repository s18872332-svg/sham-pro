/* SHAM PRO — الحساب والمزامنة (قسم ٢١)
   بريد وكلمة السر + Google (لما يوصل من النيتف). كلمة السر بتتشفّر على الجهاز
   PBKDF2-SHA256 (١٥٠ ألف دورة) قبل ما تنبعت — الوركر بيخزّن الناتج بس.
   المزامنة لكل مفتاح بوقت تعديله، فآخر تعديل بيربح وما بيمحي شغل الجهاز التاني. */
import { $, toAr, icon, openSheet, closeSheet, toast } from './util.js';
import { t } from './i18n.js';

const ENDPOINT = 'https://sham-sync.sweets-subhi.workers.dev';

const G_LOGO = '<svg class="gmark" viewBox="0 0 48 48" aria-hidden="true" width="18" height="18">'
  + '<path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.1 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.4 17.6 9.5 24 9.5z"/>'
  + '<path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.5-4.2 6.6-10.3 6.6-17.5z"/>'
  + '<path fill="#FBBC05" d="M10.4 28.7A14.6 14.6 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z"/>'
  + '<path fill="#34A853" d="M24 48c6.1 0 11.3-2 15.5-5.9l-7.6-5.9c-2 1.4-4.7 2.4-7.9 2.4-6.4 0-11.7-3.9-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';

const ITER = 150000;
const NEVER = ['account', 'device', 'fired'];   /* جهازية أو خاصة بالجلسة */

const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const hexToBuf = (h) => new Uint8Array(h.match(/.{1,2}/g).map((x) => parseInt(x, 16)));

async function pbkdf2(pw, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBuf(saltHex), iterations: ITER, hash: 'SHA-256' }, key, 256);
  return hex(bits);
}

/* ---------- حالة الحساب ---------- */
export function acct(state) {
  if (!state.account || typeof state.account !== 'object') state.account = { token: '', email: '', uid: '', at: 0, ts: {}, lastSync: 0 };
  const a = state.account;
  if (typeof a.token !== 'string') a.token = '';
  if (typeof a.email !== 'string') a.email = '';
  if (!a.ts || typeof a.ts !== 'object') a.ts = {};
  return a;
}

export const signedIn = (state) => !!acct(state).token;
export const email = (state) => acct(state).email;

/* ---------- المزامنة ---------- */
let timer = 0;
let pushing = false;
let again = false;

function syncValue(state, k) {
  const v = state[k];
  if (k === 'ai' && v && typeof v === 'object') {
    const c = Object.assign({}, v);
    delete c.device;          /* معرّف الجهاز ما بينزامن */
    return c;
  }
  return v;
}

function syncable(state) {
  const out = {};
  for (const k of Object.keys(state)) {
    if (NEVER.includes(k)) continue;
    if (k === 'location' || k === 'method' || k === 'methodMode' || k === 'theme' || k === 'adhan' ||
        k === 'alerts' || k === 'notifications' || k === 'quran' || k === 'wird' || k === 'organizer' ||
        k === 'adhkar' || k === 'goals' || k === 'stats' || k === 'reminders' || k === 'ai' ||
        k === 'academy' || k === 'fasting' || k === 'quiz' || k === 'occasions' || k === 'studio' ||
        k === 'ramadan' || k === 'insights' || k === 'games' || k === 'shamplay' || k === 'gratitude') {
      out[k] = syncValue(state, k);
    }
  }
  return out;
}

async function api(path, body, token) {
  const r = await fetch(ENDPOINT + path, {
    method: body ? 'POST' : 'GET',
    headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}),
    body: body ? JSON.stringify(body) : undefined,
  });
  let d = null;
  try { d = await r.json(); } catch (e) { d = null; }
  return { status: r.status, data: d };
}

export function schedule(state) {
  if (!signedIn(state)) return;
  clearTimeout(timer);
  timer = setTimeout(() => { push(state); }, 1500);
}

export async function push(state) {
  const a = acct(state);
  if (!a.token) return { ok: false };
  if (pushing) { again = true; return { ok: false }; }
  pushing = true;
  try {
    const now = Date.now();
    const patch = {};
    const cur = syncable(state);
    for (const k of Object.keys(cur)) {
      const s = JSON.stringify(cur[k]);
      if (a.ts[k] && a.ts[k].s === s) continue;
      a.ts[k] = { t: now, s };
      patch[k] = { v: cur[k], t: now };
    }
    if (!Object.keys(patch).length) { pushing = false; return { ok: true, changed: 0 }; }
    const r = await api('/state', { patch }, a.token);
    pushing = false;
    if (r.status === 401) { a.token = ''; return { ok: false, code: 'auth' }; }
    if (r.data && r.data.ok) { a.lastSync = now; return { ok: true, changed: r.data.changed }; }
    return { ok: false };
  } catch (e) {
    pushing = false;
    return { ok: false, code: 'net' };
  } finally {
    if (again) { again = false; setTimeout(() => push(state), 800); }
  }
}

/* الدمج: كل مفتاح بياخد صاحب الوقت الأحدث */
export function mergeRemote(state, keys) {
  const a = acct(state);
  const applied = [];
  let needPush = false;
  for (const k of Object.keys(keys || {})) {
    const r = keys[k];
    if (!r || typeof r.t !== 'number') continue;
    const local = a.ts[k];
    if (!local || r.t > local.t) {
      state[k] = r.v;
      a.ts[k] = { t: r.t, s: JSON.stringify(r.v) };
      applied.push(k);
    } else if (local && JSON.stringify(syncable(state)[k]) !== JSON.stringify(r.v) && local.t > r.t) {
      needPush = true;
    }
  }
  return { applied, needPush };
}

export async function pull(state) {
  const a = acct(state);
  if (!a.token) return { ok: false };
  try {
    const r = await api('/state', null, a.token);
    if (r.status === 401) { a.token = ''; return { ok: false, code: 'auth' }; }
    if (!r.data || !r.data.ok) return { ok: false };
    const m = mergeRemote(state, r.data.keys);
    a.lastSync = Date.now();
    if (m.needPush) push(state);
    return { ok: true, applied: m.applied };
  } catch (e) { return { ok: false, code: 'net' }; }
}

/* ---------- تسجيل الدخول ---------- */
const MSG = {
  email: 'الإيميل مش مظبوط — اكتبه كامل مثل name@mail.com',
  exists: 'في حساب بهذا الإيميل — بدّل لتسجيل الدخول',
  creds: 'الإيميل أو كلمة السر غلط',
  locked: 'محاولات كتير غلط — جرّب بعد ربع ساعة',
  short: 'كلمة السر لازم ٦ حروف على الأقل',
  net: 'ما في اتصال بالإنترنت — جرّب لما يرجع الشبك',
  auth: 'الجلسة انتهت — سجّل دخول من جديد',
  google_off: 'تسجيل Google مش مفعّل بعد',
  google_token: 'تسجيل Google ما نجح — جرّب مرة ثانية أو سجّل بالإيميل',
  google_cancel: 'ألغيت تسجيل Google — سجّل بالإيميل إذا بدك',
  bad_json: 'صار خطأ غير متوقع — جرّب مرة ثانية',
};

async function doSignup(state, mail, pw) {
  const s = await api('/salt', { email: mail });
  if (!s.data || !s.data.salt) return { ok: false, code: 'bad_json' };
  const ph = await pbkdf2(pw, s.data.salt);
  const r = await api('/signup', { email: mail, salt: s.data.salt, ph });
  if (r.data && r.data.ok) return { ok: true, data: r.data };
  return { ok: false, code: (r.data && r.data.code) || 'bad_json' };
}

async function doLogin(state, mail, pw) {
  const s = await api('/salt', { email: mail });
  if (!s.data || !s.data.salt) return { ok: false, code: 'bad_json' };
  const ph = await pbkdf2(pw, s.data.salt);
  const r = await api('/login', { email: mail, ph });
  if (r.data && r.data.ok) return { ok: true, data: r.data };
  return { ok: false, code: (r.data && r.data.code) || 'bad_json' };
}

export async function logout(state) {
  const a = acct(state);
  try { await api('/logout', {}, a.token); } catch (e) { /* ignore */ }
  state.account = { token: '', email: '', uid: '', at: 0, ts: {}, lastSync: 0 };
}

/* ---------- حذف الحساب (شرط هواوي ٧٫٣) ----------
   بينحذف الحساب وكل بياناته من الخادم نهائياً. الواجهة بتسأل تأكيد قبلها. */
export async function deleteAccount(state) {
  const a = acct(state);
  if (!a.token) return { ok: false, code: 'auth' };
  try {
    const r = await api('/delete', { confirm: true }, a.token);
    if (r.data && r.data.ok) {
      state.account = { token: '', email: '', uid: '', at: 0, ts: {}, lastSync: 0 };
      return { ok: true };
    }
    if (r.status === 401) return { ok: false, code: 'auth' };
    return { ok: false, code: (r.data && r.data.code) || 'fail' };
  } catch (e) { return { ok: false, code: 'net' }; }
}

/* ---------- Google (بيتفعّل لما يوصل توكن من النيتف) ---------- */
/* الجسر الأصلي (إس راء): window.ShamGoogle.signIn() — وبعدها إما
   window.__shamGoogleToken(idToken) عند النجاح، أو window.__shamGoogleError('cancel') عند الإلغاء.
   وبيقبل كمان نسخة بترجّع Promise<string> بالتوكن. */
export const hasGoogle = () => !!(window.ShamGoogle && (typeof window.ShamGoogle.signIn === 'function' || typeof window.ShamGoogle.requestToken === 'function'));

function googleToken() {
  return new Promise((resolve, reject) => {
    let done = false;
    const t = setTimeout(() => { if (!done) { done = true; reject(new Error('timeout')); } }, 120000);
    const fin = (fn, v) => { if (done) return; done = true; clearTimeout(t); fn(v); };
    window.__shamGoogleToken = (tok) => fin(resolve, tok);
    window.__shamGoogleError = (m) => fin(reject, new Error(m || 'fail'));
    try {
      const api = window.ShamGoogle;
      const r = (typeof api.signIn === 'function' ? api.signIn() : api.requestToken());
      if (r && typeof r.then === 'function') r.then((tok) => fin(resolve, tok)).catch((e) => fin(reject, e));
    } catch (e) { fin(reject, e); }
  });
}

export async function googleAuth(state) {
  try {
    const idToken = await googleToken();
    const r = await api('/google', { idToken });
    if (r.data && r.data.ok) return { ok: true, data: r.data };
    return { ok: false, code: (r.data && r.data.code) || 'google_token' };
  } catch (e) {
    const m = String((e && e.message) || '');
    return { ok: false, code: /cancel|canceled|cancelled|12501/i.test(m) ? 'google_cancel' : 'google_token' };
  }
}

/* ---------- تطبيق نتيجة الدخول ---------- */
function applySession(state, data) {
  const a = acct(state);
  a.token = data.token;
  a.email = data.email;
  a.uid = data.uid || '';
  a.at = Date.now();
  a.ts = {};
  /* المفاتيح اللي رجعت مع الدخول بتتدمج، والباقي بيندفع */
  mergeRemote(state, data.keys);
}

/* ---------- الواجهة ---------- */
const row = (state) => {
  const a = acct(state);
  const sub = a.token
    ? `${a.email} · مزامن`
    : 'زائر · سجّل لمزامنة تقدّمك';
  return `<a class="row" id="acctRow"><span class="ico badge">${icon('user', 17)}</span>` +
    `<span class="txt"><b>حسابي</b><small>${sub}</small></span>` +
    `<span class="val">${icon('chevron', 18)}</span></a>`;
};

export function moreRow(state) { return row(state); }

function fmtWhen(ts) {
  if (!ts) return 'ما زامن بعد';
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `آخر مزامنة <span dir="ltr" style="unicode-bidi:isolate">${toAr(hh)}:${toAr(mm)}</span>`;
}

export function openAccount(state, save, rerender) {
  const a = acct(state);
  if (a.token) return openSigned(state, save, rerender);
  return openForm(state, save, rerender, 'up');
}

function openSigned(state, save, rerender) {
  const a = acct(state);
  const body = `
    <div class="acct-box">
      <div class="acct-mail">${a.email}</div>
      <div class="acct-when" id="acctWhen">${fmtWhen(a.lastSync)}</div>
    </div>
    <div class="acct-acts">
      <button class="btn solid" id="acctNow">${icon('cloudUp', 15)} مزامنة الآن</button>
      <button class="btn" id="acctOut">تسجيل الخروج</button>
    </div>
    <div class="acct-note">بياناتك محفوظة على حسابك — بتوصل معك على أي جهاز تسجّل فيه.</div>
    <div class="acct-rows">
      <button class="acct-row" id="acctPriv"><span>${t('more.privacy')}</span>${icon('chevron', 17)}</button>
      <button class="acct-row del" id="acctDel"><span>${t('acct.delete')}</span></button>
    </div>
    <div class="acct-delbox" id="acctDelBox" hidden>
      <div class="acct-warn">${t('acct.deleteWarn')}</div>
      <button class="btn danger" id="acctDelYes">${t('acct.deleteConfirm')}</button>
      <button class="btn" id="acctDelNo">${t('acct.deleteCancel')}</button>
    </div>`;
  const close = openSheet('حسابي', body, (sheet) => {
    sheet.querySelector('#acctNow').addEventListener('click', async () => {
      const btn = sheet.querySelector('#acctNow');
      btn.disabled = true;
      const p = await push(state);
      const q = await pull(state);
      btn.disabled = false;
      save();
      const w = sheet.querySelector('#acctWhen');
      if (w) w.innerHTML = fmtWhen(acct(state).lastSync);   /* fmtWhen بترجّع HTML — لازم innerHTML */
      if (p.ok || q.ok) toast('تمّت المزامنة');
      else toast(p.code === 'net' || q.code === 'net' ? MSG.net : 'ما زبطت المزامنة — جرّب مرة ثانية');
      if (rerender) rerender();
    });
    sheet.querySelector('#acctOut').addEventListener('click', async () => {
      await logout(state);
      save();
      close();
      if (rerender) rerender();
      toast(t('acct.loggedOut'));
    });
    /* سياسة الخصوصية: صفحة داخلية بالتطبيق */
    const priv = sheet.querySelector('#acctPriv');
    if (priv) priv.addEventListener('click', () => { close(); location.hash = '#/privacy'; });
    /* حذف الحساب: ضغطة أولى بتكشف التأكيد، والثانية بتحذف فعلاً */
    const delBtn = sheet.querySelector('#acctDel');
    const delBox = sheet.querySelector('#acctDelBox');
    const delYes = sheet.querySelector('#acctDelYes');
    const delNo = sheet.querySelector('#acctDelNo');
    if (delBtn && delBox) delBtn.addEventListener('click', () => { delBtn.hidden = true; delBox.hidden = false; });
    if (delNo && delBox) delNo.addEventListener('click', () => { delBox.hidden = true; if (delBtn) delBtn.hidden = false; });
    if (delYes) delYes.addEventListener('click', async () => {
      if (delYes.disabled) return;
      delYes.disabled = true;
      const label = delYes.textContent;
      delYes.textContent = t('acct.deleting');
      const r = await deleteAccount(state);
      delYes.disabled = false;
      delYes.textContent = label;
      if (!r.ok) {
        toast(r.code === 'net' ? t('acct.deleteNoNet') : (r.code === 'auth' ? MSG.auth : t('acct.deleteFail')), 3200);
        if (r.code === 'auth') { save(); close(); if (rerender) rerender(); }
        return;
      }
      save();
      close();
      if (rerender) rerender();
      toast(t('acct.deleted'), 3200);
    });
  });
  return close;
}

function openForm(state, save, rerender, mode) {
  const g = hasGoogle();
  const body = `
    <div class="acct-lead">${t('acct.lead')}</div>
    ${g ? `<button class="gbtn" id="acctGoogle">${G_LOGO} <span>المتابعة بحساب Google</span></button><div class="or">أو بالبريد</div>` : ''}
    <label class="acct-field"><input id="acctMail" type="email" inputmode="email" dir="ltr" autocomplete="email" placeholder="${t('acct.email')}"></label>
    <label class="acct-field"><input id="acctPw" type="password" dir="ltr" autocomplete="current-password" placeholder="${t('acct.password')}"></label>
    <div class="acct-err" id="acctErr" hidden></div>
    <button class="btn solid acct-main" id="acctGo">${mode === 'up' ? t('acct.create') : t('acct.login')}</button>
    <button class="acct-switch" id="acctSwitch">${mode === 'up' ? t('acct.haveAccount') : t('acct.noAccount')}</button>
    <div class="acct-note">${t('acct.keepLocal')}</div>`;

  const close = openSheet(mode === 'up' ? t('acct.title') : t('acct.loginTitle'), body, (sheet) => {
    /* ما في طريق تاني لسكّرها: لا ضغطة برّا ولا زر «بعدين».
       بتنزل بس بتسجيل دخول أو إنشاء حساب. */
    const bg = document.querySelector('.sheet-bg');
    if (bg) bg.onclick = null;
    const mail = sheet.querySelector('#acctMail');
    const pw = sheet.querySelector('#acctPw');
    const err = sheet.querySelector('#acctErr');
    const go = sheet.querySelector('#acctGo');
    const show = (m) => { err.hidden = !m; err.textContent = m || ''; };

    const run = async () => {
      const m = String(mail.value || '').trim();
      const p = String(pw.value || '');
      show('');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) return show(MSG.email);
      if (mode === 'up' && p.length < 6) return show(MSG.short);
      if (!p) return show(MSG.creds);
      go.disabled = true;
      const label = go.textContent;
      go.textContent = t('acct.working');
      const r = mode === 'up' ? await doSignup(state, m, p) : await doLogin(state, m, p);
      go.disabled = false;
      go.textContent = label;
      if (!r.ok) return show(MSG[r.code] || 'ما زبط — جرّب مرة ثانية');
      applySession(state, r.data);
      await push(state);
      save();
      close();
      if (rerender) rerender();
      toast(mode === 'up' ? 'تم إنشاء حسابك — صار تقدّمك بينحفظ' : 'أهلًا رجعت — بياناتك رجعت معك');
    };

    go.addEventListener('click', run);
    pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
    sheet.querySelector('#acctSwitch').addEventListener('click', () => {
      close();
      openForm(state, save, rerender, mode === 'up' ? 'in' : 'up');
    });
    const gb = sheet.querySelector('#acctGoogle');
    if (gb) {
      gb.addEventListener('click', async () => {
        show('');
        gb.disabled = true;
        const r = await googleAuth(state);
        gb.disabled = false;
        if (!r.ok) return show(MSG[r.code] || MSG.google_token);
        applySession(state, r.data);
        await push(state);
        save();
        close();
        if (rerender) rerender();
        toast('تم — بياناتك صارت على حسابك');
      });
    }
  });
  return close;
}

/* ---------- الإقلاع: سحب من السحابة ودمج، وبعدها ورقة الحساب ---------- */
/* القاعدة: كل فتحة للتطبيق وما في حساب مسجّل → الورقة تطلع لحالها فوق الرئيسية.
   «بعدين» بتسكّرها لهالجلسة بس (بلا flag محفوظ)، فأول فتحة جاية بترجع تطلع.
   وأول ما يصير في حساب مسجّل، ما بترجع تطلع أبدًا. */
function autoOpen(state, save) {
  if (signedIn(state)) return;
  /* صفحة الخصوصية لازم تنقرأ بلا ما تنقز فوقها ورقة التسجيل (شرط مراجعة المتاجر) */
  try { if (String(location.hash || '').indexOf('#/privacy') === 0) return; } catch (e) { /* ignore */ }
  const anyOpen = () => !!document.querySelector('.sheet.on');
  setTimeout(() => {
    if (signedIn(state) || anyOpen()) return;
    openAccount(state, save, null);
  }, 900);
}

export async function boot(state, save, rerender) {
  const a = acct(state);
  if (!a.token) { autoOpen(state, save); return; }
  const r = await pull(state);
  if (!r.ok) {
    if (r.code === 'auth') { save(); if (rerender) rerender(); }
    autoOpen(state, save);
    return;
  }
  autoOpen(state, save);
  if (r.applied && r.applied.length) {
    save();
    if (rerender) rerender();
  }
}
