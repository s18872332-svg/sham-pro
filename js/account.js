/* SHAM PRO — الحساب والمزامنة (قسم ٢١)
   بريد وكلمة السر + Google (لما يوصل من النيتف). كلمة السر بتتشفّر على الجهاز
   PBKDF2-SHA256 (١٥٠ ألف دورة) قبل ما تنبعت — الوركر بيخزّن الناتج بس.
   المزامنة لكل مفتاح بوقت تعديله، فآخر تعديل بيربح وما بيمحي شغل الجهاز التاني. */
import { $, toAr, icon, openSheet, closeSheet, toast } from './util.js';

const ENDPOINT = 'https://sham-sync.sweets-subhi.workers.dev';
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
        k === 'ramadan' || k === 'insights' || k === 'games' || k === 'shamplay') {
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
  google_token: 'تسجيل Google ما نجح — جرّب مرة ثانية',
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

/* ---------- Google (بيتفعّل لما يوصل توكن من النيتف) ---------- */
export const hasGoogle = () => !!(window.ShamGoogle && typeof window.ShamGoogle.signIn === 'function');

function googleToken() {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), 120000);
    window.__shamGoogleToken = (tok) => { clearTimeout(t); resolve(tok); };
    window.__shamGoogleError = (m) => { clearTimeout(t); reject(new Error(m || 'fail')); };
    try { window.ShamGoogle.signIn(); } catch (e) { clearTimeout(t); reject(e); }
  });
}

export async function googleAuth(state) {
  try {
    const idToken = await googleToken();
    const r = await api('/google', { idToken });
    if (r.data && r.data.ok) return { ok: true, data: r.data };
    return { ok: false, code: (r.data && r.data.code) || 'google_token' };
  } catch (e) { return { ok: false, code: 'google_token' }; }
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
    <div class="acct-note">بياناتك محفوظة على حسابك — بتوصل معك على أي جهاز تسجّل فيه.</div>`;
  const close = openSheet('حسابي', body, (sheet) => {
    sheet.querySelector('#acctNow').addEventListener('click', async () => {
      const btn = sheet.querySelector('#acctNow');
      btn.disabled = true;
      const p = await push(state);
      const q = await pull(state);
      btn.disabled = false;
      save();
      const w = sheet.querySelector('#acctWhen');
      if (w) w.textContent = fmtWhen(acct(state).lastSync);
      if (p.ok || q.ok) toast('تمّت المزامنة');
      else toast(p.code === 'net' || q.code === 'net' ? MSG.net : 'ما زبطت المزامنة — جرّب مرة ثانية');
      if (rerender) rerender();
    });
    sheet.querySelector('#acctOut').addEventListener('click', async () => {
      await logout(state);
      save();
      close();
      if (rerender) rerender();
      toast('خرجت من حسابك — بياناتك ضلّت على الجهاز');
    });
  });
  return close;
}

function openForm(state, save, rerender, mode) {
  const g = hasGoogle();
  const body = `
    <div class="acct-lead">بياناتك بتنتقل معك: الورد، الحفظ، الملاحظات، التذكيرات والإحصائيات.</div>
    ${g ? `<button class="gbtn" id="acctGoogle"><span class="gmark-slot"></span> المتابعة بحساب Google</button><div class="or">أو بالبريد</div>` : ''}
    <label class="acct-field"><input id="acctMail" type="email" inputmode="email" dir="ltr" autocomplete="email" placeholder="البريد الإلكتروني"></label>
    <label class="acct-field"><input id="acctPw" type="password" dir="ltr" autocomplete="current-password" placeholder="كلمة السر"></label>
    <div class="acct-err" id="acctErr" hidden></div>
    <button class="btn solid acct-main" id="acctGo">${mode === 'up' ? 'إنشاء حساب' : 'تسجيل الدخول'}</button>
    <button class="acct-switch" id="acctSwitch">${mode === 'up' ? 'عندي حساب — تسجيل الدخول' : 'ما عندي حساب — إنشاء حساب'}</button>
    <div class="acct-guest" id="acctGuest">بعدين — تابع كضيف</div>
    <div class="acct-note">كل شي شغّال بلا حساب. إذا سجّلت، تقدّمك بينحفظ وبيوصل معك على جهاز تاني.</div>`;

  const close = openSheet(mode === 'up' ? 'سجّل حسابك' : 'تسجيل الدخول', body, (sheet) => {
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
      go.textContent = 'عم نجهّز…';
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
    sheet.querySelector('#acctGuest').addEventListener('click', () => close());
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

/* ---------- الإقلاع: سحب من السحابة ودمج ---------- */
export async function boot(state, save, rerender) {
  const a = acct(state);
  if (!a.token) return;
  const r = await pull(state);
  if (!r.ok) {
    if (r.code === 'auth') { save(); if (rerender) rerender(); }
    return;
  }
  if (r.applied && r.applied.length) {
    save();
    if (rerender) rerender();
  }
}
