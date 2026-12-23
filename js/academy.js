/* SHAM PRO — أكاديمية القرآن: مستويات · حفظ · تلاوة · تصحيح · شهادة */
import { $, $$, toAr, icon, toast, decorateFrames, todayKey, openSheet } from './util.js';

const ENDPOINT = 'https://sham-ai.sweets-subhi.workers.dev';
const RECITER = 'https://everyayah.com/data/Alafasy_128kbps/';
const MAX_AUDIO_MS = 20000;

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
const surahName = (n) => NAMES[n] || bare((surahOf(n) || {}).name || '').replace(/^ٱ/, '') || 'سورة ' + toAr(n);
const ayahsOf = (n) => { const s = surahOf(n); return s && Array.isArray(s.ayahs) ? s.ayahs : []; };

function surahState(a, n) {
  const rec = a.surahs[n] || { mem: [] };
  const total = ayahsOf(n).length;
  const mem = (rec.mem || []).filter((x) => x >= 1 && x <= total);
  if (total && mem.length >= total) return { code: 'done', label: 'محفوظ', mem, total };
  if (mem.length) return { code: 'now', label: 'قيد الحفظ', mem, total };
  return { code: 'new', label: 'جديد', mem, total };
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
          <div class="ac-srt"><b>سورة ${surahName(n)}</b><small>${bare(ayahsOf(n)[0] || '').slice(0, 26)}… · ${toAr(st.total)} آية</small>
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
    root.innerHTML = `<div class="page-head"><a class="icon-btn" href="#/academy/surahs">${icon('back', 20)}</a><div><h1>سورة ${surahName(n)}</h1></div><div class="spacer"></div></div>
      <div class="page"><div class="empty">تعذّر تحميل نص السورة</div></div>`;
    return;
  }
  const st = surahState(a, n);
  const tabs = [['read', 'قراءة'], ['memorize', 'حفظ'], ['test', 'اختبار'], ['recite', 'تلاوة']];

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/academy/surahs" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>سورة ${surahName(n)}</h1><div class="sub">${toAr(ayahs.length)} آية · ${st.label}</div></div>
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
  body.innerHTML = `<div class="ac-ayat">${ayahs.map((t, i) => `
    <div class="frame ac-ayah" data-i="${i + 1}">
      <div class="ac-atxt">${t} <span class="ac-mark">${toAr(i + 1)}</span></div>
      <div class="ac-arow">
        <button class="ac-play" data-play="${i + 1}">${icon('play', 14)}</button>
        <button class="ac-rep" data-rep="${i + 1}">تكرار</button>
        <span class="ac-mem ${st.mem.includes(i + 1) ? 'on' : ''}">${st.mem.includes(i + 1) ? 'محفوظة' : ''}</span>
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
    player.play().catch(() => toast('تعذّر تشغيل الصوت'));
  };
  next();
  const cards = $$('.ac-ayah', root);
  const mark = () => cards.forEach((c) => c.classList.toggle('playing', +c.dataset.i === i));
  const t = setInterval(() => { mark(); if (!player) clearInterval(t); }, 300);
  mark();
}

function bodyMemorize(body, state, save, n, ayahs, a) {
  const st = surahState(a, n);
  let reveal = 0; /* 0 = كامل · 3 = مخفي */
  const paint = () => {
    body.innerHTML = `
      <div class="ac-mem-bar">
        <button class="btn" id="acLess">أخفِ أكثر</button>
        <button class="btn" id="acMore">أظهر</button>
        <span class="ac-hint">اخفاء تدريجي — ${toAr(reveal * 25)}٪ مخفي</span>
      </div>
      <div class="ac-ayat">${ayahs.map((t, i) => {
        const words = t.split(/\s+/);
        const hideN = Math.round(words.length * (reveal * 0.25));
        const html = words.map((w, k) => (k >= words.length - hideN && hideN > 0 ? '<span class="hide">▁▁</span>' : w)).join(' ');
        return `<div class="frame ac-ayah ${st.mem.includes(i + 1) ? 'done' : ''}">
          <div class="ac-atxt">${html} <span class="ac-mark">${toAr(i + 1)}</span></div>
          <div class="ac-arow">
            <button class="ac-play" data-play="${i + 1}">${icon('play', 14)}</button>
            <button class="ac-done" data-done="${i + 1}">${st.mem.includes(i + 1) ? 'محفوظة ✓' : 'حفظتها'}</button>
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
      if (markNew(state, save, n, +d.dataset.done)) { toast('انحفظت الآية'); paint(); }
    }
  });
}

function bodyTest(body, state, save, n, ayahs, a) {
  let game = 'complete';
  const paint = () => {
    body.innerHTML = `
      <div class="ac-tabs small" id="acGame">
        <button data-g="complete" class="${game === 'complete' ? 'on' : ''}">كمّل الآية</button>
        <button data-g="order" class="${game === 'order' ? 'on' : ''}">رتّب الآيات</button>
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
      toast('صح ✓');
      setTimeout(() => gameComplete(gb, state, save, n, ayahs), 700);
    } else {
      $$('.ac-opt', gb).forEach((x) => { if (x.textContent === tail) x.classList.add('ok'); });
      toast('مو هي — الجواب الصح معلَّم');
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
      <small>رتّب الآيات بالترتيب</small>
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
        toast('ترتيب صحيح ✓');
      } else {
        toast('الترتيب غلط — جرّب مرة ثانية');
      }
      setTimeout(() => gameOrder(gb, state, save, n, ayahs), 900);
    }
  });
}

/* ---------------- تلاوة + تصحيح ---------------- */
function bodyRecite(body, state, save, n, ayahs, a, deps) {
  const p = a.plan;
  const from = Math.max(1, Math.min(p.from, ayahs.length));
  const to = Math.max(from, Math.min(p.to, ayahs.length));
  body.innerHTML = `
    <div class="frame ac-rec">
      <div class="ac-rectop"><span class="badge-ico">${icon('mic', 17)}</span>
        <div class="t"><small>تلاوتك · سورة ${surahName(n)}</small><b>الآيات ${toAr(from)}–${toAr(to)}</b></div></div>
      <div class="ac-qtext small">${ayahs.slice(from - 1, to).map((t) => bare(t)).join(' ')}</div>
      <div class="ac-recrow">
        <button class="btn solid" id="acRec">${icon('mic', 16)} ابدأ التسجيل</button>
        <button class="btn" id="acListen">${icon('play', 16)} اسمع القارئ</button>
      </div>
      <div class="ac-rechint" id="acRecHint">سجّل بصوتك (حتى ٢٠ ثانية) وبعدها اسمع حالك أو خلّي المساعد يصحّح.</div>
      <audio id="acAudio" controls class="ac-audio hidden"></audio>
      <div class="ac-recrow">
        <button class="btn" id="acCheck" disabled>صحّح بالذكاء الاصطناعي</button>
      </div>
      <div id="acCheckOut"></div>
    </div>`;
  decorateFrames(body);

  let lastWav = null;
  let media = null;
  const recBtn = $('#acRec', body);
  const hint = $('#acRecHint', body);
  const audioEl = $('#acAudio', body);
  const checkBtn = $('#acCheck', body);

  $('#acListen', body).addEventListener('click', () => playRange(n, from, to, body));

  recBtn.addEventListener('click', async () => {
    if (media) { stopRec(); return; }
    try {
      const wav = await recordWav();
      lastWav = wav;
      const url = URL.createObjectURL(wav.blob);
      audioEl.src = url;
      audioEl.classList.remove('hidden');
      hint.textContent = `تم التسجيل · ${toAr(Math.round(wav.seconds))} ثانية — اسمع حالك أو صحّح.`;
      checkBtn.disabled = false;
    } catch (e) {
      const n = String((e && e.name) || '');
      hint.textContent = /NotAllowed|Permission/i.test(n) || /not allowed/i.test(String(e && e.message))
        ? 'ما في إذن للمايكروفون — اسمح للتطبيق من إعدادات الجوال'
        : /NotFound|Devices/i.test(n) || /device not found/i.test(String(e && e.message))
          ? 'ما لقيت مايكروفون على الجهاز'
          : 'تعذّر التسجيل — جرّب مرة ثانية';
    }
  });

  function stopRec() { try { media.stop(); } catch (e) { /* ignore */ } media = null; }

  checkBtn.addEventListener('click', async () => {
    if (!lastWav) return;
    checkBtn.disabled = true;
    const out = $('#acCheckOut', body);
    out.innerHTML = '<div class="ac-verdict">عم يسمع التسجيل ويقارن…</div>';
    try {
      const text = ayahs.slice(from - 1, to).map(bare).join('\n');
      const r = await fetch(`${ENDPOINT}/recite`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ deviceId: a.device, text, mime: 'audio/wav', audio: lastWav.b64 }),
      });
      const d = await r.json().catch(() => null);
      if (d && d.ok) {
        out.innerHTML = `<div class="ac-verdict"><b>${toAr(d.score)}٪</b> · ${d.note}
          ${(d.fixes || []).map((f) => `<div class="ac-fix">• ${f}</div>`).join('')}
          <small>باقي ${toAr(d.remaining)} تصحيح اليوم</small></div>`;
        if (!a.plan.reciteDone) { a.plan.reciteDone = true; addPoints(a, 20); touchDay(a); save(); }
      } else {
        out.innerHTML = `<div class="ac-verdict bad">${(d && d.message) || 'ما قدرت أصحّح — جرّب مرة ثانية'}</div>`;
      }
    } catch (e) {
      out.innerHTML = '<div class="ac-verdict bad">ما في اتصال — جرّب لما يرجع الشبك</div>';
    }
    checkBtn.disabled = false;
  });
}

/* تسجيل WAV عبر AudioWorklet (PCM 16k) */
async function recordWav() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('الجهاز ما بيدعم التسجيل');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const src = ctx.createMediaStreamSource(stream);
  const chunks = [];
  let workletOk = true;
  try {
    const code = `class PCM extends AudioWorkletProcessor { process(inputs){ const ch=inputs[0][0]; if(ch) this.port.postMessage(ch.slice(0)); return true; } } registerProcessor('pcm', PCM);`;
    const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
    await ctx.audioWorklet.addModule(url);
    const node = new AudioWorkletNode(ctx, 'pcm');
    node.port.onmessage = (e) => chunks.push(new Float32Array(e.data));
    src.connect(node);
  } catch (e) {
    workletOk = false;
    throw new Error('التسجيل مش مدعوم بهالجهاز');
  }
  const started = Date.now();
  await new Promise((res) => setTimeout(res, MAX_AUDIO_MS));
  try { src.disconnect(); } catch (e) { /* ignore */ }
  stream.getTracks().forEach((t) => t.stop());
  const rate = ctx.sampleRate;
  await ctx.close();
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const flat = new Float32Array(total);
  let off = 0;
  for (const c of chunks) { flat.set(c, off); off += c.length; }
  const wav = encodeWav(flat, rate, 16000);
  return { blob: wav.blob, b64: wav.b64, seconds: (Date.now() - started) / 1000 };
}

function encodeWav(samples, srcRate, dstRate) {
  const ratio = srcRate / dstRate;
  const len = Math.floor(samples.length / ratio);
  const out = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    let s = 0, c = 0;
    const start = Math.floor(i * ratio), end = Math.min(samples.length, Math.floor((i + 1) * ratio));
    for (let j = start; j < end; j++) { s += samples[j]; c++; }
    const v = c ? s / c : 0;
    out[i] = Math.max(-1, Math.min(1, v)) * 0x7fff;
  }
  const buf = new ArrayBuffer(44 + out.length * 2);
  const v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + out.length * 2, true); w(8, 'WAVE');
  w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, dstRate, true); v.setUint32(28, dstRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, out.length * 2, true);
  new Int16Array(buf, 44).set(out);
  const blob = new Blob([buf], { type: 'audio/wav' });
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return { blob, b64: btoa(bin) };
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
      <div><h1>شهادة المستوى ${toAr(lv.n)}</h1><div class="sub">${lv.title}</div></div>
      <div class="spacer"></div>
    </div>
    <div class="page">
      <div class="frame ac-cert">
        <div class="ac-cert-top">${icon('medal', 26)}</div>
        <h2>شهادة إتمام</h2>
        <p>تشهد أكاديمية شام برو أن</p>
        <b class="ac-name">صبحي قديحة</b>
        <p>أتمّ حفظ <b>${lv.title}</b>${ok ? '' : ` — باقي ${pctHtml(100 - pct)}`}</p>
        <div class="ac-cert-date">${ok ? date.split('-').reverse().join(' / ') : 'لسا ما خلص'}</div>
        ${ok ? `<button class="btn solid" id="acShare">انسخ نص الشهادة</button>` : `<a class="btn solid" href="#/academy/surah/${a.plan.surah}?m=memorize">كمّل الحفظ</a>`}
      </div>
    </div>`;
  decorateFrames(root);
  const sh = $('#acShare', root);
  if (sh) sh.addEventListener('click', () => {
    const txt = `شهادة إتمام — ${lv.title}\nأكاديمية شام برو · ${date}`;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('اننسخ نص الشهادة')).catch(() => toast('ما قدرت أنسخ'));
    else toast('ما قدرت أنسخ');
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
