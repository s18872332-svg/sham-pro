/* SHAM PRO — الختمة الجماعية (قسم ٥)
   غرفة بكود من ٦ أرقام: كل واحد بياخد جزء من الثلاثين، والتقدّم بيبين للكل.
   الخادم: نفس worker المزامنة (sham-sync) — بيانات الغرفة بالـKV. */
import { $, toAr, icon, toast, openSheet } from './util.js';
import { t, lang } from './i18n.js';
import * as Account from './account.js';
import * as Quran from './quran.js';

const ENDPOINT = 'https://sham-sync.sweets-subhi.workers.dev';
const POLL_MS = 15000;

const AR = '٠١٢٣٤٥٦٧٨٩';
const toEn = (s) => String(s || '').replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));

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

/* رسائل الأخطاء — كلها من القاموس، بلا نص عربي ثابت */
const MSG = {
  get nocode() { return t('khatma.errCode'); },
  get notmember() { return t('khatma.errNotMember'); },
  get taken() { return t('khatma.errTaken'); },
  get full() { return t('khatma.errFull'); },
  get auth() { return t('khatma.errAuth'); },
  get net() { return t('khatma.errNet'); },
};

export function khatma(state) {
  if (!state.khatma || typeof state.khatma !== 'object') state.khatma = { code: '', name: '' };
  return state.khatma;
}

/* ---------- الشاشة ---------- */
export function render(view, state, save) {
  const k = khatma(state);
  const token = state.account && state.account.token;
  const root = typeof view === 'function' ? view() : view;
  const rerender = () => render(root, state, save);

  if (!token) {
    root.innerHTML = `<div class="page-head"><span class="icon-btn" onclick="history.back()">${icon('back', 20)}</span>
      <div><h1>الختمة الجماعية</h1><div class="sub">اقرأ مع أهلك وأصحابك</div></div><div class="spacer"></div></div>
      <div class="page"><div class="frame kh-gate">
        <div class="kh-gico">${icon('users', 26)}</div>
        <b>الختمة الجماعية بتحتاج حساب</b>
        <small>حتى تعرف مين أخد أي جزء وتضل الأجزاء محفوظة لو بدّلت جهازك.</small>
        <button class="btn solid" id="khSignin">سجّل دخولك</button>
      </div></div>`;
    $('#khSignin').addEventListener('click', () => Account.openAccount(state, save, rerender));
    return;
  }

  return renderStart(root, state, save, rerender);
}

/* اسم الختمة الافتراضي (اللي التطبيق بيحطه لما المستخدم ما بيكتب شي) بينعرض بلغة الواجهة.
   أي اسم كتبو المستخدم بإيدو — حتى لو عربي — بيضل زي ما هو حرفياً. */
const APP_DEFAULT_ROOM_NAME = 'ختمة';
export function roomTitle(name, isDefault) {
  const n = String(name || '').trim();
  if (!n) return t('khatma.defaultName');
  if (isDefault === true) return t('khatma.defaultName');
  if (n === APP_DEFAULT_ROOM_NAME) return t('khatma.defaultName');
  return n;
}

function renderStart(root, state, save, rerender) {
  const k = khatma(state);
  const hasSaved = !!k.code;
  root.innerHTML = `<div class="page-head"><span class="icon-btn" onclick="history.back()">${icon('back', 20)}</span>
    <div><h1>الختمة الجماعية</h1><div class="sub">اقرأ مع أهلك وأصحابك</div></div><div class="spacer"></div></div>
    <div class="page">
      <div id="khSaved"></div>
      <div id="khForms"${hasSaved ? ' hidden' : ''}>
        <div class="frame kh-new">
          <b>أنشئ ختمة جديدة</b>
          <small>بيطلع كود من ٦ أرقام، وبتشاركه مع اللي بدك.</small>
          <div class="kh-field"><input id="khName" type="text" maxlength="40" placeholder="اسم الختمة (مثال: ختمة العائلة)"></div>
          <button class="btn solid" id="khCreate">${icon('plus', 15)} أنشئ الختمة</button>
        </div>

        <div class="frame kh-join">
          <b>عندك كود من صاحبك؟</b>
          <div class="kh-field"><input id="khCode" type="tel" inputmode="numeric" maxlength="6" dir="ltr" placeholder="٤٧٢٩١٨"></div>
          <button class="btn" id="khJoin">انضم</button>
        </div>

        <div class="kh-steps">
          <div><i>١</i><b>أنشئ ختمة</b><small>بيطلع كود من ٦ أرقام</small></div>
          <div><i>٢</i><span class="kh-sb">شارك الكود</span><small>مع أهلك وأصحابك</small></div>
          <div><i>٣</i><b>كل واحد ياخد جزء</b><small>والتقدّم بيبين للكل</small></div>
        </div>
      </div>
      ${hasSaved ? `<button class="kh-toggle" id="khToggle">${icon('plus', 14)} ختمة تانية أو انضمام بكود</button>` : ''}
    </div>`;

  const create = async () => {
    const typed = ($('#khName').value || '').trim();
    const name = typed || APP_DEFAULT_ROOM_NAME;
    const btn = $('#khCreate');
    btn.disabled = true;
    const r = await api('/room/create', { name }, state.account.token);
    btn.disabled = false;
    if (!r.data || !r.data.ok) return toast(MSG[(r.data && r.data.code) || 'net'] || t('khatma.errNet'));
    khatma(state).code = r.data.room.code;
    khatma(state).name = r.data.room.name;
    khatma(state).defaultName = !typed;   /* اسم افتراضي — بينعرض بلغة الواجهة */
    save();
    renderRoom(root, state, save, r.data.room.code);
    toast(t('khatma.doneAll'));
  };
  const join = async () => {
    const code = toEn($('#khCode').value).replace(/\D/g, '').slice(0, 6);
    if (code.length !== 6) return toast(t('khatma.code6'));
    const btn = $('#khJoin');
    btn.disabled = true;
    const r = await api('/room/join', { code }, state.account.token);
    btn.disabled = false;
    if (!r.data || !r.data.ok) return toast(MSG[(r.data && r.data.code) || 'net'] || t('khatma.errNet'));
    khatma(state).code = code;
    khatma(state).name = r.data.room.name;
    save();
    renderRoom(root, state, save, code);
    toast(t('khatma.joined'));
  };
  $('#khCreate').addEventListener('click', create);
  $('#khJoin').addEventListener('click', join);
  $('#khCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });

  const tg = $('#khToggle');
  if (tg) tg.addEventListener('click', () => {
    const f = $('#khForms');
    const hidden = f.hasAttribute('hidden');
    if (hidden) f.removeAttribute('hidden'); else f.setAttribute('hidden', '');
    tg.textContent = hidden ? 'إخفاء' : '+ ختمة تانية أو انضمام بكود';
  });

  if (!hasSaved) return;
  const box = $('#khSaved');
  const bindSaved = (code) => {
    const open = $('#khOpen');
    if (open) open.addEventListener('click', () => renderRoom(root, state, save, code, rerender));
    const lv = $('#khLeaveSaved');
    if (lv) lv.addEventListener('click', () => {
      openSheet(t('khatma.leaveQ'), `<div class="kh-sheet">
        <div class="kh-sheet-line">${t('khatma.leaveBody')}</div>
        <button class="btn solid" id="khS_leave">${t('khatma.leaveYes')}</button>
        <button class="btn" id="khS_cancel">${t('khatma.cancel')}</button>
      </div>`, (sheet, close) => {
        sheet.querySelector('#khS_leave').addEventListener('click', () => {
          close();
          khatma(state).code = '';
          khatma(state).name = '';
          save();
          rerender();
          toast(t('khatma.leftOk'));
        });
        sheet.querySelector('#khS_cancel').addEventListener('click', close);
      });
    });
  };
  box.innerHTML = `<div class="frame kh-saved"><div class="kh-loading">${t('khatma.loading')}</div></div>`;
  api('/room/get?code=' + encodeURIComponent(k.code), null, state.account.token).then((r) => {
    if (r.data && r.data.ok && r.data.room) {
      const room = r.data.room;
      box.innerHTML = `<div class="frame kh-saved">
        <div class="kh-saved-top">
          ${ring(room.done, 30)}
          <div class="kh-t"><b>${roomTitle(room.name)}</b>
            <small>${countLine(room.done, room.count)}</small>
            <div class="kh-code-inline">${t('khatma.code')} <span dir="ltr">${toAr(room.code)}</span></div>
          </div>
        </div>
        <button class="btn solid" id="khOpen">${icon('book', 15)} افتح الختمة</button>
        <button class="btn" id="khLeaveSaved">اطلع من الختمة</button>
        <div class="kh-hint">الختمة محفوظة على جهازك — بتلاقيها هون كل مرة تفتح التطبيق.</div>
      </div>`;
      return bindSaved(room.code);
    }
    box.innerHTML = `<div class="frame kh-saved">
      <div class="kh-saved-top"><div class="kh-t"><b>${roomTitle(k.name, k.defaultName)}</b>
        <small>الكود ${toAr(k.code)} — ما قدرنا نجيب التقدّم هلق</small></div></div>
      <button class="btn solid" id="khOpen">افتح الختمة</button>
      <button class="btn" id="khLeaveSaved">اطلع من الختمة</button></div>`;
    bindSaved(k.code);
  });
}

function memberWord(n) {
  if (n === 1) return t('khatma.members1');
  return t('khatma.membersN', { n: toAr(n) });
}

/* الكلمات بوسوم منفصلة عشان الترجمة تلقط كل كلمة — الرقم لحاله والكلمة لحالها */
function memberHtml(n) {
  return n === 1 ? '<span>عضو واحد</span>'
    : n === 2 ? '<span>عضوان</span>'
      : `<span>${toAr(n)}</span> <span>أعضاء</span>`;
}

function countLine(done, count) {
  const d = done === 0 ? '<span>ولا جزء مكتمل</span>'
    : done === 1 ? '<span>جزء واحد مكتمل</span>'
      : done === 2 ? '<span>جزءان مكتملان</span>'
        : `<span>${toAr(done)}</span> <span>أجزاء مكتملة</span>`;
  return `${d} — ${memberHtml(count)}`;
}

function ring(done, total) {
  const r = 35;
  const c = 2 * Math.PI * r;
  const k = total ? done / total : 0;
  return `<div class="kh-ring"><svg viewBox="0 0 86 86" width="86" height="86">
    <circle cx="43" cy="43" r="${r}" fill="none" stroke="rgba(217,193,139,.16)" stroke-width="6"/>
    <circle cx="43" cy="43" r="${r}" fill="none" stroke="url(#khg)" stroke-width="6" stroke-linecap="round"
      stroke-dasharray="${(c * k).toFixed(1)} ${c.toFixed(1)}"/>
    <defs><linearGradient id="khg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F0DCAE"/><stop offset="1" stop-color="#B99B5F"/></linearGradient></defs>
  </svg><b>${toAr(done)}<small>من ${toAr(total)}</small></b></div>`;
}

/* أسماء الأجزاء بالترتيب: الجزء الأول … الجزء الثلاثون */
const JUZ_WORDS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر',
  'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون',
  'الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون', 'الثلاثون'];
const juzWord = (n) => JUZ_WORDS[n - 1] || String(n);

let JUZ = null;                 /* أسماء بدايات الأجزاء (من بيانات المصحف) */
function juzName(n) {
  const j = JUZ && JUZ[n - 1];
  return j ? j.name : '';
}
function juzAyah(n) {
  const j = JUZ && JUZ[n - 1];
  return j ? j.a : 0;
}
/* اسم الجزء بلغة الواجهة: العربي بأسمائه الترتيبية، وغيره «Juz 12» / «12. cüz» */
function juzLabel(n) {
  if (lang() === 'ar') return `الجزء ${juzWord(n)}`;
  return t('khatma.juz', { n });
}
/* سطر النطاق: «من الفاتحة إلى البقرة» — من حدود الأجزاء الحقيقية */
function juzRange(n) {
  const j = JUZ && JUZ[n - 1];
  if (!j || !j.toName) return '';
  return t('khatma.fromTo', { a: j.name, b: j.toName });
}

function grid(room) {
  let out = '';
  for (let i = 1; i <= 30; i++) {
    const j = room.juz[String(i)];
    let cls = '';
    if (j && j.s === 'done') cls = 'done';
    else if (j) cls = 'taken';
    if (j && j.mine) cls += ' mine';
    const st = !j ? t('khatma.free') : j.s === 'done' ? `✓ ${t('khatma.done')}` : j.n;
    out += `<button class="kh-cell ${cls}" data-j="${i}" data-nm="${juzRange(i)}" aria-label="${juzLabel(i)} — ${juzRange(i)} — ${j ? st : t('khatma.free')}">
      <i class="khn-no">${toAr(i)}</i>
      <b>${juzLabel(i)}</b>
      <span class="khn">${juzRange(i)}</span>
      <small>${st}</small>
    </button>`;
  }
  return out;
}

function roomHtml(room) {
  const members = (room.members || []).map((m) => `<span class="kh-chip${m.id === 'me' ? ' me' : ''}">${m.name}</span>`).join('');
  const mine = Object.keys(room.juz).filter((k) => room.juz[k].mine);
  const me = (room.members.find((m) => m.id === 'me') || {}).name || 'أ';
  let mineCard;
  if (!mine.length) {
    mineCard = `<div class="frame kh-mine kh-empty"><small>${t('khatma.mineEmpty')}</small></div>`;
  } else if (mine.every((k) => room.juz[k].s === 'done')) {
    const lbl = mine.map((k) => juzLabel(+k)).join(' · ');
    mineCard = `<div class="frame kh-mine">
        <div class="kh-mine-top"><span class="kh-chip me">${me}</span>
          <div><b>${t('khatma.mineDoneTitle', { juz: lbl })}</b>
          <small>${t('khatma.mineDoneHint')}</small></div></div>
        <button class="btn" id="khRelease">${t('khatma.releasePart')}</button>
      </div>`;
  } else {
    const open = mine.filter((k) => room.juz[k].s !== 'done');
    const lbl = open.map((k) => juzLabel(+k)).join(' · ');
    mineCard = `<div class="frame kh-mine">
        <div class="kh-mine-top"><span class="kh-chip me">${me}</span>
          <div><b>${t('khatma.mineTakenTitle', { juz: lbl })}</b>
          <small>${t('khatma.mineTakenHint')}</small></div></div>
        <button class="btn solid" id="khDone">${icon('check', 15)} ${t('khatma.markDone', { juz: juzLabel(+open[0]) })}</button>
      </div>`;
  }

  return `<div class="frame kh-head">
      <div class="kh-head-top">
        ${ring(room.done, 30)}
        <div class="kh-t"><b>${roomTitle(room.name)}</b><small>${countLine(room.done, room.count)}</small>
          <div class="kh-chips">${members}</div></div>
      </div>
      <div class="kh-code" id="khCodeChip">${t('khatma.code')} <span dir="ltr">${toAr(room.code)}</span></div>
    </div>
    <div class="kh-grid">${grid(room)}</div>
    <div class="kh-legend"><span><i class="free"></i>${t('khatma.free')}</span><span><i class="tk"></i>${t('khatma.taken')}</span><span><i class="dn"></i>${t('khatma.done')}</span></div>
    ${mineCard}`;
}

function renderRoom(root, state, save, code, rerender) {
  root.innerHTML = `<div class="page-head"><span class="icon-btn" onclick="history.back()">${icon('back', 20)}</span>
    <div><h1>${roomTitle(khatma(state).name, khatma(state).defaultName)}</h1><div class="sub" id="khSub">الكود ${toAr(code)}</div></div>
    <div class="spacer"></div><span class="icon-btn" id="khLeave">${icon('close', 18)}</span></div>
    <div class="page" id="khBody"><div class="kh-loading">${t('khatma.loadingRoom')}</div></div>`;

  let alive = true;
  let last = null;

  if (!JUZ) Quran.juzList().then((l) => { if (l && l.length) { JUZ = l; if (alive && last) paint(last); } });

  const paint = (room) => {
    last = room;
    const body = $('#khBody');
    if (!body) return;
    body.innerHTML = roomHtml(room);
    const sub = $('#khSub');
    if (sub) sub.textContent = `${t('khatma.code')} ${toAr(room.code)} · ${memberWord(room.count)}`;
    body.querySelectorAll('.kh-cell').forEach((b) => {
      b.addEventListener('click', () => onCell(+b.dataset.j, b.dataset.nm || ''));
    });
    const done = $('#khDone');
    if (done) done.addEventListener('click', () => onDone());
    const rel = $('#khRelease');
    if (rel) rel.addEventListener('click', () => {
      const mine = Object.keys((last && last.juz) || {}).filter((k) => last.juz[k].mine);
      if (mine.length) act(+mine[0], 'release');
    });
  };

  const load = async (silent) => {
    const r = await api('/room/get?code=' + encodeURIComponent(code), null, state.account.token);
    if (!alive) return;
    if (!r.data || !r.data.ok) {
      if (!silent) {
        if (r.data && r.data.code === 'nocode') { khatma(state).code = ''; save(); rerender(); toast(MSG.nocode); }
        else toast(MSG[(r.data && r.data.code) || 'net'] || t('khatma.errNet'));
      }
      return;
    }
    paint(r.data.room);
  };

  const act = async (juz, what) => {
    const r = await api('/room/juz', { code, juz, act: what }, state.account.token);
    if (!r.data || !r.data.ok) return toast(MSG[(r.data && r.data.code) || 'net'] || t('khatma.errNet'));
    paint(r.data.room);
  };

  const onCell = (juz, cellName) => {
    const j = last && last.juz[String(juz)];
    if (j && j.mine) {
      openSheet(juzLabel(juz), `
        <div class="kh-sheet">
          <div class="kh-sheet-line">${j.s === 'done' ? t('khatma.mineDoneHint') : t('khatma.mineTakenHint')}</div>
          <button class="btn solid" id="khS_done">${icon('check', 15)} ${t('khatma.markDone', { juz: juzLabel(juz) })}</button>
          <button class="btn" id="khS_rel">${t('khatma.releasePart')}</button>
        </div>`, (sheet, close) => {
        sheet.querySelector('#khS_done').addEventListener('click', () => { close(); act(juz, 'done'); });
        sheet.querySelector('#khS_rel').addEventListener('click', () => { close(); act(juz, 'release'); });
      });
      return;
    }
    if (j) return toast(t('khatma.takenBy', { juz: juzLabel(juz), n: j.n }));
    const rng = cellName || juzRange(juz);   /* نفس سطر المربع حرفياً */
    const stName = juzName(juz);
    openSheet(t('khatma.takeQ', { juz: juzLabel(juz) }), `
      <div class="kh-sheet">
        <div class="kh-sheet-line">${rng ? rng + '.' : juzLabel(juz) + '.'}</div>
        ${stName && juzAyah(juz) ? `<div class="kh-sheet-line kh-sheet-dim">${t('khatma.startsAt', { s: stName, a: toAr(juzAyah(juz)) })}</div>` : ''}
        <div class="kh-sheet-line kh-sheet-dim">${t('khatma.whenDoneHint')}</div>
        <button class="btn solid" id="khS_take">${icon('check', 15)} ${t('khatma.takeYes')}</button>
        <button class="btn" id="khS_cancel">${t('khatma.cancel')}</button>
      </div>`, (sheet, close) => {
      sheet.querySelector('#khS_take').addEventListener('click', () => { close(); act(juz, 'take'); });
      sheet.querySelector('#khS_cancel').addEventListener('click', close);
    });
  };

  const onDone = () => {
    const mine = Object.keys((last && last.juz) || {}).filter((k) => last.juz[k].mine && last.juz[k].s !== 'done');
    if (!mine.length) return;
    act(+mine[0], 'done');
  };

  $('#khLeave').addEventListener('click', () => {
    if (window.__screenCleanup) window.__screenCleanup();
    rerender();
    toast(t('khatma.savedToast'));
  });

  load(false);
  const poll = setInterval(() => { if (alive) load(true); }, POLL_MS);
  window.__screenCleanup = () => { alive = false; clearInterval(poll); };
}

export function rowSub(state) {
  const k = khatma(state);
  if (!state.account || !state.account.token) return 'اقرأ مع أهلك وأصحابك';
  return k.code ? `ختمتك · كود ${toAr(k.code)}` : 'اقرأ مع أهلك وأصحابك';
}
