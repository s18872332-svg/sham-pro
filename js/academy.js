/* SHAM PRO — أكاديمية القرآن: مستويات · حفظ · تلاوة · تصحيح · شهادة */
import { $, $$, toAr, icon, toast, decorateFrames, todayKey, openSheet } from './util.js';
import { t, lang } from './i18n.js';
import { surahName as surahLatin } from './places.js';

const ENDPOINT = 'https://sham-ai.sweets-subhi.workers.dev';
const RECITER = 'https://everyayah.com/data/Alafasy_128kbps/';

const NAMES = {
  67: 'الملك', 68: 'القلم', 69: 'الحاقة', 70: 'المعارج', 71: 'نوح', 72: 'الجن',
  73: 'المزمل', 74: 'المدثر', 75: 'القيامة', 76: 'الإنسان', 77: 'المرسلات',
};
const LEVELS = [
  { n: 1, title: 'قصار السور', surahs: [112, 113, 114, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101, 100], sub: 'سور قصيرة سهلة الحفظ' },
  { n: 2, title: 'سورة الملك', surahs: [67], sub: 'من الآية ١ إلى ٣٠' },
  { n: 3, title: 'سورة القلم', surahs: [68], sub: 'المقطع الأول' },
  { n: 4, title: 'جزء تبارك كامل', surahs: [69, 70, 71, 72, 73, 74, 75, 76, 77], sub: 'مراجعة متصلة' },
  { n: 5, title: 'الإتقان والتلاوة', surahs: [], sub: 'تلاوة كاملة بشهادة' },
];

const pad3 = (n) => String(n).padStart(3, '0');
const audioUrl = (s, a) => `${RECITER}${pad3(s)}${pad3(a)}.mp3`;
const bare = (t) => String(t || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08FF]/g, '');

/* ------------------------------------------------------------------ */
/* الحالة                                                             */
/* ------------------------------------------------------------------ */
export function ensure(state) {
  if (!state.academy || typeof state.academy !== 'object') state.academy = {};
  const a = state.academy;
  if (!a.surahs || typeof a.surahs !== 'object') a.surahs = {};
  if (typeof a.points !== 'number') a.points = 0;
  if (typeof a.streak !== 'number') a.streak = 0;
  if (typeof a.lastDay !== 'string') a.lastDay = '';
  if (!a.certs || typeof a.certs !== 'object') a.certs = {};
  if (!Array.isArray(a.recites)) a.recites = [];
  if (typeof a.device !== 'string' || a.device.length < 6) a.device = 'd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const t = todayKey();
  if (!a.plan || a.plan.day !== t) a.plan = newPlan(state, a, t);
  return a;
}

function quran() {
  const d = window.__quran || null;
  return d;
}

export async function loadQuran() {
  if (window.__quran) return window.__quran;
  try {
    const r = await fetch('data/quran.json', { cache: 'force-cache' });
    const d = await r.json();
    if (d && Array.isArray(d.surahs)) { window.__quran = d.surahs; return window.__quran; }
  } catch (e) { /* بلا نص */ }
  return null;
}

const surahOf = (n) => (quran() || [])[n - 1] || null;
const surahName = (n) => {
  const ar = NAMES[n] || bare((surahOf(n) || {}).name || '').replace(/^ٱ/, '') || '';
  if (lang() === 'ar') return ar || String(n);
  return surahLatin(n, ar);
};
const surahLabel = (n) => t('academy.surahLabel', { name: surahName(n) });
const ayahsOf = (n) => { const s = surahOf(n); return s && Array.isArray(s.ayahs) ? s.ayahs : []; };

function surahState(a, n) {
  const rec = a.surahs[n] || { mem: [] };
  const total = ayahsOf(n).length;
  const mem = (rec.mem || []).filter((x) => x >= 1 && x <= total);
  if (total && mem.length >= total) return { code: 'done', label: t('academy.stDone'), mem, total };
  if (mem.length) return { code: 'now', label: t('academy.stNow'), mem, total };
  return { code: 'new', label: t('academy.stNew'), mem, total };
}

function levelProgress(a, lv) {
  if (!lv.surahs.length) return 100;
  let mem = 0, total = 0;
  for (const n of lv.surahs) { const st = surahState(a, n); mem += st.mem.length; total += st.total; }
  return total ? Math.round((mem / total) * 100) : 0;
}

const currentLevel = (a) => {
  for (const lv of LEVELS) if (levelProgress(a, lv) < 100) return lv;
  return LEVELS[LEVELS.length - 1];
};

function newPlan(state, a, day) {
  const lv = currentLevel(a);
  const surah = lv.surahs.find((n) => surahState(a, n).code !== 'done') || lv.surahs[0] || 67;
  const st = surahState(a, surah);
  const next = (st.mem.length ? Math.max(...st.mem) : 0) + 1;
  const from = Math.min(next, Math.max(1, st.total - 4));
  const to = Math.min(st.total, from + 4);
  const revTo = from > 1 ? from - 1 : 0;
  const revFrom = revTo ? Math.max(1, revTo - 4) : 0;
  return { day, surah, from, to, revFrom, revTo, doneNew: [], doneReview: [], reciteDone: false };
}

function addPoints(a, p) { a.points += p; }

function touchDay(a) {
  const t = todayKey();
  if (a.lastDay === t) return;
  const y = new Date(Date.now() - 86400000);
  const yk = todayKey(y);
  a.streak = a.lastDay === yk ? a.streak + 1 : 1;
  a.lastDay = t;
}

function markNew(state, save, n, ayah) {
  const a = ensure(state);
  const rec = a.surahs[n] || (a.surahs[n] = { mem: [] });
  if (!rec.mem.includes(ayah)) {
    rec.mem.push(ayah);
    rec.mem.sort((x, y) => x - y);
    if (!a.plan.doneNew.includes(ayah)) a.plan.doneNew.push(ayah);
    addPoints(a, 10);
    touchDay(a);
    save();
    return true;
  }
  return false;
}

function markReview(state, save, n, ayah) {
  const a = ensure(state);
  if (!a.plan.doneReview.includes(ayah)) {
    a.plan.doneReview.push(ayah);
    addPoints(a, 5);
    touchDay(a);
    save();
    return true;
  }
  return false;
}

const todayPct = (a) => {
  const p = a.plan;
  const newTotal = Math.max(1, p.to - p.from + 1);
  const revTotal = p.revTo ? Math.max(1, p.revTo - p.revFrom + 1) : 0;
  const done = Math.min(newTotal, p.doneNew.length) + (revTotal ? Math.min(revTotal, p.doneReview.length) : 0) + (p.reciteDone ? 1 : 0);
  return Math.round((done / (newTotal + revTotal + 1)) * 100);
};

/* ------------------------------------------------------------------ */
/* الصفحة الرئيسية — لوحة اليوم                                        */
/* ------------------------------------------------------------------ */
export function render(root, state, save, deps = {}) {
  const a = ensure(state);
  const p = a.plan;
  const lv = currentLevel(a);
  const st = surahState(a, p.surah);
  const pct = todayPct(a);
  const newTotal = p.to - p.from + 1;
  const revTotal = p.revTo ? p.revTo - p.revFrom + 1 : 0;

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>أكاديمية القرآن</h1><div class="sub">خطتك اليوم · سلسلة · نقاط</div></div>
      <div class="spacer"></div>
      <a class="icon-btn" href="#/academy/levels" aria-label="المستويات">${icon('medal', 18)}</a>
    </div>
    <div class="page">
      <div class="frame ac-today">
        <div class="ac-top"><span class="badge-ico">${icon('book', 17)}</span>
          <div class="t"><small>خطة اليوم · المستوى ${toAr(lv.n)}</small><b>سورة ${surahName(p.surah)} · ${toAr(p.from)}–${toAr(p.to)}</b></div>
          <span class="ac-cd">${toAr(newTotal)} آيات</span></div>
        <div class="ac-task"><span class="dot ${p.doneNew.length >= newTotal ? '' : 'now'}"></span><span class="ac-t">حفظ جديد · الآيات ${toAr(p.from)}–${toAr(p.to)}</span><span class="ac-v">${toAr(p.doneNew.length)} من ${toAr(newTotal)}</span></div>
        ${revTotal ? `<div class="ac-task"><span class="dot ${p.doneReview.length >= revTotal ? '' : 'now'}"></span><span class="ac-t">مراجعة · الآيات ${toAr(p.revFrom)}–${toAr(p.revTo)}</span><span class="ac-v">${toAr(p.doneReview.length)} من ${toAr(revTotal)}</span></div>`
          : `<div class="ac-task"><span class="dot"></span><span class="ac-t">مراجعة · ما في مراجعة اليوم</span><span class="ac-v">—</span></div>`}
        <div class="ac-task"><span class="dot ${p.reciteDone ? '' : 'now'}"></span><span class="ac-t">تلاوة بصوتك · صفحة واحدة</span><span class="ac-v">${p.reciteDone ? 'تم' : '٠ من ١'}</span></div>
        <div class="ac-btnrow">
          <button class="btn solid" id="acStart">ابدأ الحفظ</button>
          <button class="btn" id="acRecite">تلاوة</button>
        </div>
      </div>

      <div class="ac-stats">
        <div class="frame ac-st"><div class="ac-ring">${ring(pct)}</div><small>تقدّم اليوم</small><b>${pctHtml(pct)}</b></div>
        <div class="frame ac-st"><span class="ac-ico">${icon('star', 18)}</span><small>سلسلة الأيام</small><b>${toAr(a.streak)} ${a.streak === 1 ? 'يوم' : 'أيام'}</b></div>
        <div class="frame ac-st"><span class="ac-ico">${icon('medal', 18)}</span><small>النقاط</small><b>${toAr(a.points)}</b></div>
      </div>

      <div class="section-title">اختصارات</div>
      <div class="ac-quick">
        <a class="frame ac-q" href="#/academy/surah/${p.surah}?m=memorize"><span class="badge-ico">${icon('book', 17)}</span><b>حفظ</b><small>آيات جديدة</small></a>
        <a class="frame ac-q" href="#/academy/surah/${p.surah}?m=recite"><span class="badge-ico">${icon('mic', 17)}</span><b>تلاوة</b><small>سجّل صوتك</small></a>
        <a class="frame ac-q" href="#/academy/surah/${p.surah}?m=test"><span class="badge-ico">${icon('help', 17)}</span><b>اختبار</b><small>كمّل الآية</small></a>
      </div>

      <div class="section-title">الأكاديمية</div>
      <a class="row" href="#/academy/levels"><span class="ico badge">${icon('medal', 17)}</span><span class="txt"><b>مسار المستويات</b><small>المستوى الحالي ${toAr(lv.n)} · ${lv.title}</small></span><span class="val">${icon('chevron', 18)}</span></a>
      <a class="row" href="#/academy/surahs"><span class="ico badge">${icon('bookmarks', 17)}</span><span class="txt"><b>مكتبة السور</b><small>جزء تبارك · ${toAr(11)} سورة</small></span><span class="val">${icon('chevron', 18)}</span></a>
    </div>`;

  decorateFrames(root);
  $('#acStart', root).addEventListener('click', () => { window.location.hash = `#/academy/surah/${p.surah}?m=memorize`; });
  $('#acRecite', root).addEventListener('click', () => { window.location.hash = `#/academy/surah/${p.surah}?m=recite`; });
}

/* ------------------------------------------------------------------ */
/* مسار المستويات                                                     */
/* ------------------------------------------------------------------ */
export function renderLevels(root, state, save, deps = {}) {
  const a = ensure(state);
  const cur = currentLevel(a);
  const rows = LEVELS.map((lv) => {
    const pct = levelProgress(a, lv);
    const done = pct >= 100;
    const isNow = lv.n === cur.n && !done;
    const locked = lv.n > cur.n + 1;
    return `
      <div class="ac-lv ${done ? 'done' : ''} ${isNow ? 'now' : ''} ${locked ? 'lock' : ''}">
        <div class="ac-line"></div>
        <span class="ac-badge ${done ? 'done' : ''} ${isNow ? 'now' : ''}">${done ? icon('check', 13) : toAr(lv.n)}</span>
        <div class="frame ac-lvcard">
          <div class="ac-lvtop"><b>${lv.title}</b><span class="ac-count">${lv.surahs.length ? toAr(lv.surahs.length) + ' سورة' : 'شهادة'}</span></div>
          <small>${lv.sub}</small>
          <div class="bar"><i style="width:${pct}%"></i></div>
          <div class="ac-lvfoot">${pctHtml(pct)}${isNow ? `<a class="ac-cta" href="#/academy/surah/${a.plan.surah}?m=memorize">كمّل</a>` : done ? `<a class="ac-cta ghost" href="#/academy/cert/${lv.n}">الشهادة</a>` : ''}</div>
        </div>
      </div>`;
  }).join('');

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/academy" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>مسار المستويات</h1><div class="sub">حفظ متدرّج · شهادة عند الإتمام</div></div>
      <div class="spacer"></div>
    </div>
    <div class="page"><div class="ac-path">${rows}</div></div>`;
  decorateFrames(root);
}

/* ------------------------------------------------------------------ */
/* مكتبة السور                                                        */
/* ------------------------------------------------------------------ */
export function renderSurahs(root, state, save, deps = {}) {
  const a = ensure(state);
  const list = Object.keys(NAMES).map(Number);
  const paint = (q) => {
    const items = list.filter((n) => !q || NAMES[n].includes(q) || String(n).includes(q));
    const doneCount = list.filter((n) => surahState(a, n).code === 'done').length;
    const nowCount = list.filter((n) => surahState(a, n).code === 'now').length;
    $('#acList', root).innerHTML = items.map((n) => {
      const st = surahState(a, n);
      const pct = st.total ? Math.round((st.mem.length / st.total) * 100) : 0;
      return `
        <a class="frame ac-sr ${st.code}" href="#/academy/surah/${n}">
          <span class="ac-num">${toAr(list.indexOf(n) + 1)}</span>
          <div class="ac-srt"><b>${surahLabel(n)}</b><small>${bare(ayahsOf(n)[0] || '').slice(0, 26)}… · <span>${toAr(st.total)} آية</span></small>
            <div class="bar"><i style="width:${pct}%"></i></div></div>
          <span class="ac-state ${st.code}">${st.label}</span>
        </a>`;
    }).join('') || '<div class="empty">ما في سورة بهذا الاسم</div>';
    decorateFrames(root);
  };

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/academy" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>مكتبة السور</h1><div class="sub">جزء تبارك</div></div>
      <div class="spacer"></div>
    </div>
    <div class="page">
      <div class="ac-search">${icon('search', 15)}<input id="acQ" type="search" placeholder="ابحث عن سورة" autocomplete="off" /></div>
      <div class="ac-chips" id="acChips"></div>
      <div class="ac-slist" id="acList"></div>
    </div>`;
  const q = $('#acQ', root);
  q.addEventListener('input', () => paint(q.value.trim()));
  $('#acChips', root).innerHTML = `
    <span class="chip-g">جزء تبارك · ${toAr(list.length)} سورة</span>
    <span class="chip-g">محفوظ ${toAr(list.filter((n) => surahState(a, n).code === 'done').length)} · قيد الحفظ ${toAr(list.filter((n) => surahState(a, n).code === 'now').length)}</span>`;
  paint('');
}

/* ------------------------------------------------------------------ */
/* صفحة السورة                                                        */
/* ------------------------------------------------------------------ */
let player = null;
const stopAudio = () => { try { if (player) { player.pause(); player = null; } } catch (e) { /* ignore */ } };

export function renderSurah(root, state, save, deps = {}, num, mode = 'read') {
  const a = ensure(state);
  const n = Number(num) || 67;
  const ayahs = ayahsOf(n);
  stopAudio();
  if (!ayahs.length) {
    root.innerHTML = `<div class="page-head"><a class="icon-btn" href="#/academy/surahs">${icon('back', 20)}</a><div><h1>${surahLabel(n)}</h1></div><div class="spacer"></div></div>
      <div class="page"><div class="empty">تعذّر تحميل نص السورة</div></div>`;
    return;
  }
  const st = surahState(a, n);
  const tabs = [['read', 'قراءة'], ['memorize', 'حفظ'], ['test', 'اختبار'], ['recite', 'تلاوة']];

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/academy/surahs" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>${surahLabel(n)}</h1><div class="sub">${t('academy.ayahsN', { n: toAr(ayahs.length) })} · ${st.label}</div></div>
      <div class="spacer"></div>
      <button class="icon-btn" id="acPlayAll" aria-label="تشغيل">${icon('play', 18)}</button>
    </div>
    <div class="page">
      <div class="ac-tabs" id="acTabs">${tabs.map(([k, l]) => `<button data-m="${k}" class="${k === mode ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div id="acBody"></div>
    </div>`;

  $('#acTabs', root).addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    stopAudio();
    window.location.hash = `#/academy/surah/${n}?m=${b.dataset.m}`;
  });
  $('#acPlayAll', root).addEventListener('click', () => playRange(n, 1, ayahs.length, root));

  const body = $('#acBody', root);
  if (mode === 'memorize') bodyMemorize(body, state, save, n, ayahs, a);
  else if (mode === 'test') bodyTest(body, state, save, n, ayahs, a);
  else if (mode === 'recite') bodyRecite(body, state, save, n, ayahs, a, deps);
  else bodyRead(body, n, ayahs, a);
  decorateFrames(root);
}

function bodyRead(body, n, ayahs, a) {
  const st = surahState(a, n);
  body.innerHTML = `<div class="ac-ayat">${ayahs.map((ay, i) => `
    <div class="frame ac-ayah" data-i="${i + 1}">
      <div class="ac-atxt">${ay} <span class="ac-mark">${toAr(i + 1)}</span></div>
      <div class="ac-arow">
        <button class="ac-play" data-play="${i + 1}">${icon('play', 14)}</button>
        <button class="ac-rep" data-rep="${i + 1}">${t('academy.repeat')}</button>
        <span class="ac-mem ${st.mem.includes(i + 1) ? 'on' : ''}">${st.mem.includes(i + 1) ? t('academy.memorized') : ''}</span>
      </div>
    </div>`).join('')}</div>`;
  body.addEventListener('click', (e) => {
    const p = e.target.closest('[data-play]');
    if (p) { playRange(n, +p.dataset.play, +p.dataset.play, body); return; }
    const r = e.target.closest('[data-rep]');
    if (r) { playRange(n, +r.dataset.rep, +r.dataset.rep, body, 3); }
  });
}

function playRange(n, from, to, root, times = 1) {
  stopAudio();
  let i = from, rep = 0;
  const next = () => {
    if (i > to) {
      rep += 1;
      if (rep < times) { i = from; next(); }
      return;
    }
    player = new Audio(audioUrl(n, i));
    player.addEventListener('ended', () => { i += 1; next(); });
    player.addEventListener('error', () => { i += 1; next(); });
    player.play().catch(() => toast(t('academy.playFail')));
  };
  next();
  const cards = $$('.ac-ayah', root);
  const mark = () => cards.forEach((c) => c.classList.toggle('playing', +c.dataset.i === i));
  const poll = setInterval(() => { mark(); if (!player) clearInterval(poll); }, 300);
  mark();
}

function bodyMemorize(body, state, save, n, ayahs, a) {
  const st = surahState(a, n);
  let reveal = 0; /* 0 = كامل · 3 = مخفي */
  const paint = () => {
    body.innerHTML = `
      <div class="ac-mem-bar">
        <button class="btn" id="acLess">${t('academy.hideMore')}</button>
        <button class="btn" id="acMore">${t('academy.showMore')}</button>
        <span class="ac-hint">${t('academy.hideHint', { p: toAr(reveal * 25) })}</span>
      </div>
      <div class="ac-ayat">${ayahs.map((ay, i) => {
        const words = ay.split(/\s+/);
        const hideN = Math.round(words.length * (reveal * 0.25));
        const html = words.map((w, k) => (k >= words.length - hideN && hideN > 0 ? '<span class="hide">▁▁</span>' : w)).join(' ');
        return `<div class="frame ac-ayah ${st.mem.includes(i + 1) ? 'done' : ''}">
          <div class="ac-atxt">${html} <span class="ac-mark">${toAr(i + 1)}</span></div>
          <div class="ac-arow">
            <button class="ac-play" data-play="${i + 1}">${icon('play', 14)}</button>
            <button class="ac-done" data-done="${i + 1}">${st.mem.includes(i + 1) ? t('academy.memorizedTick') : t('academy.iMemorized')}</button>
          </div>
        </div>`;
      }).join('')}</div>`;
    decorateFrames(body);
  };
  paint();
  body.addEventListener('click', (e) => {
    if (e.target.closest('#acLess')) { reveal = Math.min(3, reveal + 1); paint(); return; }
    if (e.target.closest('#acMore')) { reveal = Math.max(0, reveal - 1); paint(); return; }
    const pl = e.target.closest('[data-play]');
    if (pl) { playRange(n, +pl.dataset.play, +pl.dataset.play, body); return; }
    const d = e.target.closest('[data-done]');
    if (d) {
      if (markNew(state, save, n, +d.dataset.done)) { toast(t('academy.verseSaved')); paint(); }
    }
  });
}

function bodyTest(body, state, save, n, ayahs, a) {
  let game = 'complete';
  const paint = () => {
    body.innerHTML = `
      <div class="ac-tabs small" id="acGame">
        <button data-g="complete" class="${game === 'complete' ? 'on' : ''}">كمّل الآية</button>
        <button data-g="order" class="${game === 'order' ? 'on' : ''}">${t('academy.orderVerses')}</button>
      </div>
      <div id="acGameBody"></div>`;
    const gb = $('#acGameBody', body);
    if (game === 'complete') gameComplete(gb, state, save, n, ayahs);
    else gameOrder(gb, state, save, n, ayahs);
    $('#acGame', body).addEventListener('click', (e) => {
      const b = e.target.closest('[data-g]');
      if (b) { game = b.dataset.g; paint(); }
    });
  };
  paint();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function gameComplete(gb, state, save, n, ayahs) {
  const idx = Math.floor(Math.random() * ayahs.length);
  const words = ayahs[idx].split(/\s+/);
  const cut = Math.max(1, Math.floor(words.length / 2));
  const head = words.slice(0, cut).join(' ');
  const tail = words.slice(cut).join(' ');
  const wrongs = shuffle(ayahs.filter((_, i) => i !== idx)).slice(0, 2).map((t) => t.split(/\s+/).slice(cut).join(' ') || t);
  const opts = shuffle([tail, ...wrongs]);
  gb.innerHTML = `
    <div class="frame ac-quiz">
      <small>كمّل الآية</small>
      <div class="ac-qtext">${head} …</div>
      <div class="ac-opts">${opts.map((o, i) => `<button class="ac-opt" data-o="${i}">${o}</button>`).join('')}</div>
    </div>`;
  decorateFrames(gb);
  gb.addEventListener('click', (e) => {
    const b = e.target.closest('[data-o]');
    if (!b || b.disabled) return;
    const ok = b.textContent === tail;
    b.classList.add(ok ? 'ok' : 'bad');
    if (ok) {
      const a = ensure(state);
      addPoints(a, 5);
      touchDay(a);
      save();
      toast(t('academy.correct'));
      setTimeout(() => gameComplete(gb, state, save, n, ayahs), 700);
    } else {
      $$('.ac-opt', gb).forEach((x) => { if (x.textContent === tail) x.classList.add('ok'); });
      toast(t('academy.wrongMarked'));
    }
  });
}

function gameOrder(gb, state, save, n, ayahs) {
  const start = Math.floor(Math.random() * Math.max(1, ayahs.length - 3));
  const group = ayahs.slice(start, start + Math.min(4, ayahs.length));
  const order = group.map((_, i) => i);
  const shown = shuffle(order);
  const picked = [];
  gb.innerHTML = `
    <div class="frame ac-quiz">
      <small>${t('academy.orderVerses')}</small>
      <div class="ac-order" id="acOrder">${shown.map((i) => `<button class="ac-ocard" data-i="${i}"><span>${group[i]}</span></button>`).join('')}</div>
      <div class="ac-picked" id="acPicked"></div>
    </div>`;
  decorateFrames(gb);
  const pickedEl = $('#acPicked', gb);
  gb.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b || b.disabled) return;
    const i = +b.dataset.i;
    picked.push(i);
    b.disabled = true;
    b.classList.add('picked');
    pickedEl.innerHTML = picked.map((k, pos) => `<span class="ac-pill">${toAr(pos + 1)} · ${group[k].slice(0, 18)}…</span>`).join('');
    if (picked.length === group.length) {
      const ok = picked.every((v, k) => v === k);
      if (ok) {
        const a = ensure(state);
        addPoints(a, 15);
        touchDay(a);
        save();
        toast(t('academy.orderOk'));
      } else {
        toast(t('academy.orderBad'));
      }
      setTimeout(() => gameOrder(gb, state, save, n, ayahs), 900);
    }
  });
}

/* ---------------- تلاوة + تصحيح (تصميم ١: أعمدة حيّة + زر دائري) ---------------- */
const REC_SAFE_MS = 5 * 60 * 1000;   /* سقف أمان مخفي — ما بينعرض للمستخدم */
const BAR_N = 30;
const PEAK_N = 26;

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  return `${toAr(String(m).padStart(2, '0'))}:${toAr(String(s % 60).padStart(2, '0'))}`;
}

function micMsg(e) {
  const name = String((e && e.name) || '');
  const msg = String((e && e.message) || '');
  if (/NotAllowed|Permission/i.test(name) || /not allowed|denied/i.test(msg)) return t('academy.micDenied');
  if (/NotFound|Devices/i.test(name) || /device not found/i.test(msg)) return t('academy.micNone');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return t('academy.micNoSupport');
  return t('academy.recError');
}

/* إيقاف أي تسجيل شغّال لما نغادر الشاشة (المايك ما يضل مفتوح) */
let ACTIVE_REC = null;
let ACTIVE_RECITER = null;
function stopActiveRec() {
  const qq = ACTIVE_RECITER;
  ACTIVE_RECITER = null;
  if (qq) { try { qq.on = false; qq.audio.pause(); qq.audio.src = ''; } catch (e) { /* ignore */ } }
  const r = ACTIVE_REC;
  ACTIVE_REC = null;
  if (!r) return;
  try { cancelAnimationFrame(r.raf); } catch (e) { /* ignore */ }
  try { clearTimeout(r.auto); } catch (e) { /* ignore */ }
  try { r.stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
  try { r.ctx.close(); } catch (e) { /* ignore */ }
}
if (typeof window !== 'undefined') window.addEventListener('hashchange', stopActiveRec);

function bodyRecite(body, state, save, n, ayahs, a, deps) {
  stopActiveRec();
  const p = a.plan;
  const from = Math.max(1, Math.min(p.from, ayahs.length));
  const to = Math.max(from, Math.min(p.to, ayahs.length));
  const range = ayahs.slice(from - 1, to);
  body.innerHTML = `
    <div class="frame ac-ay"><div class="ac-atxt">${range.map((ay, i) => `${bare(ay)} <span class="ac-mark">${toAr(from + i)}</span>`).join(' ')}</div></div>

    <div class="frame ac-stage">
      <div class="ac-live" id="acLive" hidden><span class="ac-dot"></span><span>${t('academy.recording')}</span></div>
      <div class="ac-time" id="acTime">٠٠:٠٠</div>
      <div class="ac-bars" id="acBars">${'<i></i>'.repeat(BAR_N)}</div>
      <div class="ac-ctl">
        <button class="ac-big" id="acBig">${icon('mic', 24)}<span>سجّل</span></button>
        <button class="ac-qbar" id="acQ" aria-pressed="false">
          <span class="ac-qico" id="acQico">${icon('play', 15)}</span>
          <span class="ac-qbody">
            <b>${t('academy.reciter', { name: lang() === 'ar' ? 'العفاسي' : 'Alafasy' })}</b>
            <span class="ac-qprog"><i id="acQprog"></i></span>
          </span>
          <span class="ac-qtime" id="acQtime">٠٠:٠٠ / ٠٠:٠٠</span>
        </button>
      </div>
      <div class="ac-note" id="acNote">${t('academy.recNote')}</div>
    </div>

    <div class="frame ac-rec" id="acAfter" hidden>
      <div class="ac-rectop">
        <span class="badge-ico">${icon('mic', 16)}</span>
        <div class="t"><small>${t('academy.yourRec')}</small><b>${t('academy.recTitle', { surah: '<span>' + surahLabel(n) + '</span>', a: toAr(from), b: toAr(to) })}</b></div>
        <span class="ac-dur" id="acDur">٠٠:٠٠</span>
      </div>
      <div class="ac-player">
        <button class="pp" id="acPlay">${icon('play', 14)}</button>
        <div class="ac-mini" id="acMini">${'<i></i>'.repeat(PEAK_N)}</div>
        <span class="ac-seek" id="acSeek">٠٠:٠٠ / ٠٠:٠٠</span>
      </div>
      <div class="ac-recrow ac-recrow2">
        <button class="btn solid" id="acCheck" disabled>${icon('spark', 15)} ${t('academy.checkAi')}</button>
        <button class="btn" id="acListen">${icon('speaker', 15)} ${t('academy.listenReciter')}</button>
      </div>
      <div id="acCheckOut"></div>
    </div>`;
  decorateFrames(body);

  const big = $('#acBig', body);
  const timeEl = $('#acTime', body);
  const liveEl = $('#acLive', body);
  const noteEl = $('#acNote', body);
  const bars = $$('#acBars i', body);
  const after = $('#acAfter', body);
  const durEl = $('#acDur', body);
  const playBtn = $('#acPlay', body);
  const mini = $('#acMini', body);
  const miniBars = $$('#acMini i', body);
  const seekEl = $('#acSeek', body);
  const checkBtn = $('#acCheck', body);
  const out = $('#acCheckOut', body);
  const audio = new Audio();
  let rec = null;
  let last = null;

  const setBars = (vals) => bars.forEach((el, i) => {
    el.style.transform = `scaleY(${Math.max(0.08, Math.min(1, vals[i] || 0)).toFixed(3)})`;
  });

  /* القارئ جنب زر التسجيل — شريط بيشغّل ويوقّف وقت ما بدّه */
  const qBtn = $('#acQ', body);
  const qIco = $('#acQico', body);
  const qProg = $('#acQprog', body);
  const qTime = $('#acQtime', body);
  const q = {
    audio: new Audio(),
    urls: range.map((_, i) => `${RECITER}${pad3(n)}${pad3(from + i)}.mp3`),
    durs: [],
    idx: 0,
    on: false,
    meta: false,
  };
  ACTIVE_RECITER = q;
  const qTotal = () => q.durs.reduce((t, d) => t + (d || 0), 0);
  const qElapsed = () => {
    let e = 0;
    for (let i = 0; i < q.idx; i++) e += q.durs[i] || 0;
    return e + (q.audio.currentTime || 0);
  };
  const qPaint = () => {
    const total = qTotal();
    qTime.textContent = `${fmtTime(qElapsed())} / ${total ? fmtTime(total) : '٠٠:٠٠'}`;
    qProg.style.width = total ? `${Math.min(100, (qElapsed() / total) * 100).toFixed(1)}%` : '0%';
  };
  const qLoadMeta = () => {
    if (q.meta) return;
    q.meta = true;
    q.urls.forEach((u, i) => {
      const t = new Audio();
      t.preload = 'metadata';
      t.addEventListener('loadedmetadata', () => { q.durs[i] = t.duration || 0; qPaint(); });
      t.src = u;
    });
  };
  const qStop = () => {
    q.on = false;
    try { q.audio.pause(); } catch (e) { /* ignore */ }
    qBtn.classList.remove('on');
    qBtn.setAttribute('aria-pressed', 'false');
    qIco.innerHTML = icon('play', 15);
  };
  /* إرجاع الشريط لحالة الانتظار من أول السورة (بيستعملها زر التسجيل) */
  const qReset = () => {
    qStop();
    q.idx = 0;
    try { q.audio.pause(); q.audio.currentTime = 0; } catch (e) { /* ignore */ }
    qPaint();
  };
  const qPlayIdx = () => {
    q.audio.src = q.urls[q.idx];
    q.audio.play().catch(() => { qStop(); toast(t('academy.reciterFail')); });
  };
  q.audio.addEventListener('timeupdate', qPaint);
  q.audio.addEventListener('ended', () => {
    if (q.idx + 1 < q.urls.length) { q.idx += 1; qPaint(); if (q.on) qPlayIdx(); }
    else { q.idx = 0; qStop(); q.audio.currentTime = 0; qPaint(); }
  });
  q.audio.addEventListener('error', () => { qStop(); toast(t('academy.reciterFail')); });
  const qToggle = () => {
    if (q.on) { qStop(); return; }
    if (rec) { toast(t('academy.reciterBusy')); return; }
    qLoadMeta();
    q.on = true;
    qBtn.classList.add('on');
    qBtn.setAttribute('aria-pressed', 'true');
    qIco.innerHTML = icon('stop', 15);
    if (!q.audio.src) qPlayIdx();
    else q.audio.play().catch(() => { qStop(); toast(t('academy.reciterFail')); });
    qPaint();
  };
  qBtn.addEventListener('click', qToggle);
  $('#acListen', body).addEventListener('click', qToggle);
  qPaint();

  big.addEventListener('click', () => { if (rec) stopRec(); else startRec(); });

  async function startRec() {
    if (rec) return;
    qReset();   /* القارئ يوقف ويرجع للانتظار فورًا لما يبلّش التسجيل */
    noteEl.textContent = t('academy.micPreparing');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    } catch (e) { noteEl.textContent = micMsg(e); return; }
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    try { await ctx.resume(); } catch (e) { /* ignore */ }
    const src = ctx.createMediaStreamSource(stream);
    let node;
    try {
      const code = `class PCM extends AudioWorkletProcessor { process(inputs){ const ch=inputs[0][0]; if(ch) this.port.postMessage(ch.slice(0)); return true; } } registerProcessor('pcm', PCM);`;
      const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
      await ctx.audioWorklet.addModule(url);
      node = new AudioWorkletNode(ctx, 'pcm');
      src.connect(node);
    } catch (e) {
      try { stream.getTracks().forEach((t) => t.stop()); } catch (_) { /* ignore */ }
      try { await ctx.close(); } catch (_) { /* ignore */ }
      noteEl.textContent = t('academy.micUnsupported');
      return;
    }
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.72;
    src.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const chunks = [];
    node.port.onmessage = (e) => chunks.push(new Float32Array(e.data));
    rec = { ctx, stream, src, node, analyser, data, chunks, started: Date.now(), raf: 0, auto: 0 };
    ACTIVE_REC = rec;
    liveEl.hidden = false;
    big.classList.add('on');
    big.innerHTML = `${icon('stop', 24)}<span>انتهيت</span>`;
    noteEl.textContent = 'عم يسجّل — اضغط «انتهيت» وقت ما تخلص';
    after.hidden = true;
    timeEl.textContent = '٠٠:٠٠';
    const loop = () => {
      if (!rec) return;
      rec.analyser.getByteFrequencyData(rec.data);
      /* نعرض نطاق الكلام (٠–٤ ك.هز) مو كل الطيف، وإلا الأعمدة كلها بتضل نازلة */
      const nyq = rec.ctx.sampleRate / 2;
      const top = Math.max(BAR_N, Math.min(rec.data.length, Math.round((4000 / nyq) * rec.data.length)));
      const step = Math.max(1, top / BAR_N);
      const vals = [];
      for (let i = 0; i < BAR_N; i++) {
        let v = 0;
        for (let k = Math.floor(i * step); k < Math.min(top, Math.ceil((i + 1) * step)); k++) v = Math.max(v, rec.data[k]);
        vals.push(Math.min(1, (v / 190) * 0.94 + 0.06));
      }
      setBars(vals);
      const t = fmtTime((Date.now() - rec.started) / 1000);
      if (timeEl.textContent !== t) timeEl.textContent = t;
      rec.raf = requestAnimationFrame(loop);
    };
    rec.raf = requestAnimationFrame(loop);
    rec.auto = setTimeout(() => { if (rec) stopRec(); }, REC_SAFE_MS);
  }

  async function stopRec() {
    const r = rec;
    if (!r) return;
    rec = null;
    if (ACTIVE_REC === r) ACTIVE_REC = null;
    cancelAnimationFrame(r.raf);
    clearTimeout(r.auto);
    try { r.src.disconnect(); } catch (e) { /* ignore */ }
    try { r.stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
    const seconds = (Date.now() - r.started) / 1000;
    const rate = r.ctx.sampleRate;
    try { await r.ctx.close(); } catch (e) { /* ignore */ }
    setBars([]);
    liveEl.hidden = true;
    big.classList.remove('on');
    big.innerHTML = `${icon('mic', 26)}<span>سجّل</span>`;
    const total = r.chunks.reduce((s, c) => s + c.length, 0);
    if (seconds < 1.2 || total < rate) { noteEl.textContent = t('academy.recShort'); return; }
    const flat = new Float32Array(total);
    let off = 0;
    for (const c of r.chunks) { flat.set(c, off); off += c.length; }
    const dst = seconds > 100 ? 8000 : 16000;   /* تسجيلات طويلة: ٨ كيلو لتوفير الحجم */
    const wav = encodeWav(flat, rate, dst);
    const peaks = peaksOf(wav.pcm, PEAK_N);
    last = { b64: wav.b64, seconds };
    timeEl.textContent = fmtTime(seconds);
    durEl.textContent = fmtTime(seconds);
    after.hidden = false;
    miniBars.forEach((el, i) => {
      el.style.height = `${Math.max(3, Math.round(peaks[i] * 22))}px`;
      el.classList.remove('on');
    });
    seekEl.textContent = `٠٠:٠٠ / ${fmtTime(seconds)}`;
    try { audio.src = URL.createObjectURL(wav.blob); } catch (e) { /* ignore */ }
    checkBtn.disabled = false;
    noteEl.textContent = t('academy.recDone', { n: toAr(Math.round(seconds)) });
  }

  playBtn.addEventListener('click', () => {
    if (!last) return;
    if (audio.paused) audio.play().catch(() => { /* ignore */ });
    else audio.pause();
  });
  audio.addEventListener('play', () => { playBtn.innerHTML = icon('pause', 14); });
  audio.addEventListener('pause', () => { playBtn.innerHTML = icon('play', 14); });
  audio.addEventListener('timeupdate', () => {
    const d = audio.duration || (last && last.seconds) || 0;
    const pos = audio.currentTime || 0;
    seekEl.textContent = `${fmtTime(pos)} / ${fmtTime(d)}`;
    const k = d ? Math.round((pos / d) * PEAK_N) : 0;
    miniBars.forEach((el, i) => el.classList.toggle('on', i < k));
  });
  mini.addEventListener('click', (e) => {
    if (!last) return;
    const rect = mini.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (rect.right - e.clientX) / rect.width));
    audio.currentTime = ratio * (audio.duration || last.seconds);
  });

  checkBtn.addEventListener('click', async () => {
    if (!last) return;
    checkBtn.disabled = true;
    out.innerHTML = `<div class="ac-verdict">${t('academy.checkListening')}</div>`;
    try {
      const text = range.map(bare).join('\n');
      const r = await fetch(`${ENDPOINT}/recite`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ deviceId: a.device, text, mime: 'audio/wav', audio: last.b64 }),
      });
      const d = await r.json().catch(() => null);
      if (d && d.ok) {
        out.innerHTML = `<div class="ac-verdict"><b><span class="ac-score"><span>${toAr(d.score)}</span><span>٪</span></span></b> · ${d.note}
          ${(d.fixes || []).map((f) => `<div class="ac-fix">• ${f}</div>`).join('')}
          <small>${t('academy.checkRemaining', { n: toAr(d.remaining) })}</small></div>`;
        if (!a.plan.reciteDone) { a.plan.reciteDone = true; addPoints(a, 20); touchDay(a); save(); }
      } else {
        out.innerHTML = `<div class="ac-verdict bad">${(d && d.message) || t('academy.checkFail')}</div>`;
      }
    } catch (e) {
      out.innerHTML = `<div class="ac-verdict bad">${t('academy.checkOffline')}</div>`;
    }
    checkBtn.disabled = false;
  });
}

/* تحويل PCM إلى WAV 16-bit mono + حساب قمم الموجة للعرض */
function encodeWav(samples, srcRate, dstRate) {
  const ratio = srcRate / dstRate;
  const len = Math.max(1, Math.floor(samples.length / ratio));
  const pcm = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    let s = 0;
    let c = 0;
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
    for (let j = start; j < end; j++) { s += samples[j]; c++; }
    const v = c ? s / c : 0;
    pcm[i] = Math.max(-1, Math.min(1, v)) * 0x7fff;
  }
  const buf = new ArrayBuffer(44 + pcm.length * 2);
  const v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE');
  w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, dstRate, true); v.setUint32(28, dstRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
  new Int16Array(buf, 44).set(pcm);
  const blob = new Blob([buf], { type: 'audio/wav' });
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return { blob, b64: btoa(bin), pcm };
}

function peaksOf(pcm, count) {
  const out = new Array(count).fill(0);
  const step = Math.max(1, Math.floor(pcm.length / count));
  for (let i = 0; i < count; i++) {
    let m = 0;
    for (let j = i * step; j < (i + 1) * step && j < pcm.length; j++) m = Math.max(m, Math.abs(pcm[j]));
    out[i] = Math.min(1, m / 22000);
  }
  const top = Math.max(0.15, ...out);
  return out.map((v) => Math.min(1, v / top));
}

/* ------------------------------------------------------------------ */
/* الشهادة                                                            */
/* ------------------------------------------------------------------ */
export function renderCert(root, state, save, deps = {}, num) {
  const a = ensure(state);
  const lv = LEVELS.find((x) => x.n === Number(num)) || LEVELS[0];
  const pct = levelProgress(a, lv);
  const ok = pct >= 100;
  const date = a.certs[lv.n] || (ok ? todayKey() : '');
  if (ok && !a.certs[lv.n]) { a.certs[lv.n] = date; save(); }
  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/academy/levels" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>${t('academy.certHead', { n: toAr(lv.n) })}</h1><div class="sub">${lv.title}</div></div>
      <div class="spacer"></div>
    </div>
    <div class="page">
      <div class="frame ac-cert">
        <div class="ac-cert-top">${icon('medal', 26)}</div>
        <h2>${t('academy.certTitle')}</h2>
        <p>${t('academy.certBody')}</p>
        <b class="ac-name">صبحي قديحة</b>
        <p>${t('academy.certDone', { t: '<b>' + lv.title + '</b>' })}${ok ? '' : ` ${t('academy.certRemaining', { p: pctHtml(100 - pct) })}`}</p>
        <div class="ac-cert-date">${ok ? date.split('-').reverse().join(' / ') : t('academy.certPending')}</div>
        ${ok ? `<button class="btn solid" id="acShare">${t('academy.copyCert')}</button>` : `<a class="btn solid" href="#/academy/surah/${a.plan.surah}?m=memorize">كمّل الحفظ</a>`}
      </div>
    </div>`;
  decorateFrames(root);
  const sh = $('#acShare', root);
  if (sh) sh.addEventListener('click', () => {
    const lvTxt = (($('.ac-cert p b', root) || {}).textContent || lv.title).trim();
    const txt = t('academy.certTextFull', { t: lvTxt, d: date });
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast(t('academy.copiedCert'))).catch(() => toast(t('academy.copyFail')));
    else toast(t('academy.copyFail'));
  });
}

/* ------------------------------------------------------------------ */
/* أدوات                                                              */
/* ------------------------------------------------------------------ */
function ring(pct) {
  const size = 62, r = (size - 8) / 2, c = 2 * Math.PI * r, on = (c * pct) / 100;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="5"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#D9C18B" stroke-width="5" stroke-linecap="round"
      ${pct > 0 ? `stroke-dasharray="${on.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"` : 'stroke-dasharray="0 999" opacity="0"'}/></svg>`;
}
const pctHtml = (p) => `<span class="ac-pct"><span>${toAr(p)}</span><span>٪</span></span>`;
