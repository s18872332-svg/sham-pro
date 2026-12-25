/* SHAM PRO — Quran module */
import { $, $$, toAr, icon, toast, openSheet, hijriShort, asList, sectionUnavailable } from './util.js';
import { t, lang } from './i18n.js';
import { surahName as surahLatin } from './places.js';
import * as Wird from './wird.js';

let DATA = null;
let LOADING = null;
let PAGES = null;
let PAGES_LOADING = null;

/* خرائط الصفحات والأجزاء (مصحف المدينة: ٦٠٤ صفحة، ٣٠ جزء) — من alquran.cloud/meta */
function ensurePages() {
  if (PAGES) return Promise.resolve(PAGES);
  if (!PAGES_LOADING) {
    PAGES_LOADING = fetch('data/quran-pages.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { PAGES = j; return j; })
      .catch(() => null);
  }
  return PAGES_LOADING;
}

function idxOf(list, s, a) {
  let lo = 0; let hi = list.length - 1; let ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const ps = list[mid][0]; const pa = list[mid][1];
    if (ps < s || (ps === s && pa <= a)) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}
/* اسم السورة بصيغة الرفع (بلا كسرة الجر) — لعناوين الأجزاء */
function plainName(n) {
  const nm = surahName(n);
  /* للتسميات بس: بلا تشكيل ولا تطويل — أوضح بالخط الصغير.
     ألف+madda بترجع آ، وألف الوصل ٱ بترجع ألف عادية (وإلا بتطلع «ٱلفاتحة») */
  return nm.replace(/\u0627\u0653/g, '\u0622').replace(/\u0671/g, '\u0627')
    .replace(/[\u064B-\u0652\u0670\u0653\u06D6-\u06ED\u0640]/g, '');
}

/* أجزاء المصحف الـ٣٠: رقم الجزء + السورة اللي بيبدأ فيها (بيانات حقيقية) */
export async function juzList() {
  try {
    await Promise.all([ensure(), ensurePages()]);
    if (!PAGES || !Array.isArray(PAGES.juzs)) return [];
    const st = PAGES.juzs;
    return st.map((r, i) => {
      const s = r[0]; const a = r[1];
      let es; let ea;
      if (i + 1 < st.length) {
        es = st[i + 1][0]; ea = st[i + 1][1];
        if (ea > 1) ea -= 1; else { es -= 1; ea = ayahCount(es); }
      } else { es = 114; ea = ayahCount(114); }
      return { n: i + 1, s, a, name: plainName(s), es, ea, toName: plainName(es) };
    });
  } catch (e) { return []; }
}

function pageOf(s, a) { return PAGES && PAGES.pages ? idxOf(PAGES.pages, s, a) + 1 : 0; }
function juzOf(s, a) { return PAGES && PAGES.juzs ? idxOf(PAGES.juzs, s, a) + 1 : 0; }

export function ensure() {
  if (DATA) return Promise.resolve(DATA);
  if (!LOADING) {
    LOADING = fetch('data/quran.json')
      .then((r) => {
        if (!r.ok) throw new Error('quran ' + r.status);
        return r.json();
      })
      .then((j) => { DATA = j; ensurePages(); return j; })
      .catch((e) => { LOADING = null; throw e; });
  }
  return LOADING;
}

export const isLoaded = () => !!DATA;

const REV = { Meccan: 'quran.meccan', Medinan: 'quran.medinan' };

/* Ayat chosen for "ayah of the day" — short, well known, comforting */
const AYAH_POOL = [
  [2, 255], [2, 286], [3, 139], [3, 173], [4, 86], [6, 17], [9, 51], [10, 62],
  [11, 88], [12, 87], [13, 11], [13, 28], [14, 7], [16, 97], [17, 80], [18, 10],
  [20, 114], [21, 87], [24, 35], [25, 74], [27, 62], [28, 24], [29, 69], [30, 21],
  [33, 3], [33, 41], [35, 2], [39, 53], [40, 60], [41, 30], [46, 13], [48, 29],
  [49, 13], [50, 16], [55, 13], [57, 4], [64, 11], [65, 3], [66, 8], [67, 2],
  [68, 4], [71, 10], [73, 8], [76, 9], [87, 14], [93, 5], [94, 5], [94, 6],
  [99, 7], [103, 3], [110, 3], [112, 1],
];

function dayOfYear(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}

export function poolAyah(i = 0) {
  if (!DATA) return null;
  const n = AYAH_POOL.length;
  const [s, a] = AYAH_POOL[((Math.round(i) % n) + n) % n];
  const surah = DATA.surahs[s - 1];
  return { surah: s, ayah: a, name: surah.name, text: stripBasmala(s, surah.ayahs[a - 1]) };
}

export const poolSize = () => AYAH_POOL.length;

export function ayahOfDay() {
  return poolAyah(dayOfYear());
}

const norm = (t) => t.replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\s+/g, ' ').trim();

function stripBasmala(surahNo, text) {
  if (surahNo === 1 || surahNo === 9 || !DATA) return text;
  const basmala = DATA.surahs[0].ayahs[0];
  if (text.startsWith(basmala)) return text.slice(basmala.length).trim();
  const n = norm(text);
  const nb = norm(basmala);
  if (n.startsWith(nb)) {
    const words = text.split(/\s+/);
    const bw = basmala.split(/\s+/).length;
    return words.slice(bw).join(' ');
  }
  return text;
}

export function surahMeta(n) {
  const s = asList(DATA && DATA.surahs)[n - 1] || {};
  return { name: s.name || '', rev: REV[s.rev] || s.rev || '', count: asList(s.ayahs).length };
}

export function nameOf(n) {
  return DATA && DATA.surahs[n - 1] ? DATA.surahs[n - 1].name : '';
}

/* ---- واجهة صغيرة لوضع كبار السن: نصوص السورة، عدد الآيات، رابط الصوت ---- */
export function ayahsOf(n) {
  const s = asList(DATA && DATA.surahs)[n - 1];
  if (!s) return [];
  return asList(s.ayahs).map((t, i) => ({ a: i + 1, text: i === 0 ? stripBasmala(n, t) : t }));
}
export function ayahTotal(n) { return ayahCount(n); }
export function audioUrl(s, a) { return ayahUrl(s, a); }
export function reciterLabel() { return reciter().name; }

/* ---------------- list ---------------- */
/* ---------------- متابعة القراءة: تقدّم + ختمة + علامات (كلها محلية) ---------------- */
const PROG_KEY = 'quran.prog';
const KHATMA_KEY = 'quran.khatma';

function progMap() {
  try { const m = JSON.parse(localStorage.getItem(PROG_KEY) || '{}'); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; }
}
function markRead(surah, ayah) {
  try {
    const m = progMap();
    const cur = Number(m[surah] || 0);
    if (ayah > cur) { m[surah] = ayah; localStorage.setItem(PROG_KEY, JSON.stringify(m)); }
  } catch (e) { /* ignore */ }
}
function khatma() {
  try { const k = JSON.parse(localStorage.getItem(KHATMA_KEY) || 'null'); return k && k.from && k.to ? k : null; } catch (e) { return null; }
}
function setKhatma(from, to) {
  try { localStorage.setItem(KHATMA_KEY, JSON.stringify({ from, to, at: Date.now() })); } catch (e) { /* ignore */ }
}
const ayahCount = (n) => (DATA && DATA.surahs[n - 1] ? asList(DATA.surahs[n - 1].ayahs).length : 0);

/* نسبة الإنجاز: إذا في ختمة معيّنة بنحسب ضمنها، وإلا التقدّم الكلي */
function progressPct() {
  const m = progMap();
  const k = khatma();
  let done = 0; let total = 0;
  const from = k ? k.from : 1;
  const to = k ? k.to : 114;
  for (let n = from; n <= to; n++) {
    const c = ayahCount(n);
    total += c;
    done += Math.min(Number(m[n] || 0), c);
  }
  if (!total) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

export function renderList(root, state, save) {
  if (!asList(DATA && DATA.surahs).length) {
    return sectionUnavailable(root, t('quran.title'), t('quran.loadFailTitle'), () => { LOADING = null; renderList(root, state, save); });
  }
  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${t('quran.title')}</h1>
        <div class="sub">${t('quran.sub', { s: toAr(114), a: toAr(6236) })}</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="bmBtn" title="${t('quran.fav')}">${icon('bookmarks', 20)}</button>
    </div>
    <div class="page tight">
      <div style="padding:0 16px 12px">
        <div class="seg">
          <button class="on">${t('quran.tabBook')}</button>
          <a href="#/quran/wird">${t('quran.tabJourney')}</a>
        </div>
      </div>
      <div style="padding:0 16px 12px">
        ${resumeCard(state)}
        <div class="q-tools">
          <button class="btn" id="qMark">${icon('bookmarks', 15)} ${t('quran.mark')}</button>
          <button class="btn" id="qMarks">${t('quran.marks')}</button>
          <button class="btn" id="qKhatma">${t('quran.khatma')}</button>
        </div>
      </div>
      <div style="padding:0 16px 10px">
        <input id="surahSearch" class="surah-search" placeholder="${t('quran.searchPh')}" />
      </div>
      <div class="surah-list" id="surahList" style="padding:0 16px"></div>
    </div>
  `;

  /* كرت «متابعة القراءة» (التصميم ٢) */
  function resumeCard(st) {
    const last = st.quran.last;
    const pct = progressPct();
    const k = khatma();
    const sn = last ? surahName(last.s) : (k ? surahName(k.from) : surahName(1));
    const ay = last ? toAr(last.a) : toAr(1);
    const pg = last && last.p ? toAr(last.p) : (last ? toAr(pageOf(last.s, last.a)) : '');
    const jz = last && last.j ? toAr(last.j) : (last ? toAr(juzOf(last.s, last.a)) : '');
    let snippet = '';
    try {
      if (last) {
        const t = asList(DATA.surahs[last.s - 1].ayahs)[last.a - 1] || '';
        snippet = String(t).slice(0, 42) + (String(t).length > 42 ? '…' : '');
      }
    } catch (e) { snippet = ''; }
    const href = last ? `#/quran/${last.s}` : '#/quran/1';
    return `<div class="q-resume">
      <div class="q-resume-top">
        <div class="q-ring" style="--p:${pct}"><span>${pctText(pct)}</span></div>
        <div class="q-resume-txt">
          <small>${last ? t('quran.lastRead') : t('quran.startFrom')}</small>
          <b>${sn} · ${t('quran.ayahWord')} ${ay}${pg && pg !== '٠' ? ` · ${t('quran.page', { n: pg })}` : ''}</b>
          ${snippet ? `<em>${snippet}</em>` : ''}
          ${jz && jz !== '٠' ? `<small class="q-juz">${t('quran.juz', { n: jz })}</small>` : ''}
          ${k ? `<small class="q-khat">${surahName(k.from)} ← ${surahName(k.to)}</small>` : ''}
        </div>
      </div>
      <a class="btn solid q-go" href="${href}">${t('quran.continue')}</a>
    </div>`;
  }

  const list = $('#surahList', root);
  const draw = (q = '') => {
    const qq = norm(q);
    list.innerHTML = DATA.surahs
      .filter((s) => !qq || norm(s.name).includes(qq) || String(s.n) === qq)
      .map((s) => `
        <a class="surah" href="#/quran/${s.n}">
          <span class="no">${toAr(s.n)}</span>
          <span class="name">${surahName(s.n)}</span>
          <span class="meta"><span>${t(REV[s.rev] || 'quran.meccan')}</span><span>${toAr(s.ayahs.length)} ${t('quran.ayahWord')}</span></span>
        </a>`)
      .join('');
  };
  draw();
  const input = $('#surahSearch', root);
  input.addEventListener('input', (e) => draw(e.target.value));

  /* علامة على آخر موضع */
  $('#qMark', root).addEventListener('click', () => {
    const last = state.quran.last || { s: 1, a: 1 };
    if (!Array.isArray(state.quran.bookmarks)) state.quran.bookmarks = [];
    const exists = state.quran.bookmarks.some((b) => b.s === last.s && b.a === last.a);
    if (exists) { toast(t('quran.alreadyMarked'), 2200); return; }
    state.quran.bookmarks.unshift({ s: last.s, a: last.a, t: Date.now() });
    save();
    toast(`${t('quran.mark')}: ${surahName(last.s)} · ${t('quran.ayahWord')} ${toAr(last.a)}`, 2600);
  });

  /* علاماتي */
  $('#qMarks', root).addEventListener('click', () => openMarks(state, save, root));

  /* ختمة */
  $('#qKhatma', root).addEventListener('click', () => openKhatma(state, save, root));

  $('#bmBtn', root).addEventListener('click', () => {
    const bms = state.quran.bookmarks;
    openSheet(t('quran.marks'), bms.length ? bms.map((b, i) => `
      <a class="opt" href="#/quran/${b.s}" data-i="${i}">
        <span class="check">${icon('bookmarks', 16)}</span>
        <span style="flex:1">${surahName(b.s)} · ${t('quran.ayahWord')} ${toAr(b.a)}</span>
        <span class="val small muted">${hijriShort(new Date(b.t || Date.now()))}</span>
      </a>`).join('') : '<div class="empty">' + t('quran.noMarks') + '</div>', (sheet, close) => {
      $$('.opt', sheet).forEach((a) => a.addEventListener('click', () => close()));
    });
  });
}

/* النسبة المئوية: ٪ بالعربي، % بغيره */
function pctText(n) {
  return lang() === 'ar' ? `${toAr(n)}٪` : `${n}%`;
}

function surahName(n) {
  const ar = DATA && DATA.surahs[n - 1] ? DATA.surahs[n - 1].name : '';
  return surahLatin(n, ar);      /* غير العربي: الاسم بالحروف اللاتينية المتعارف عليها */
}

/* نافذة «علاماتي» */
function openMarks(state, save, root) {
  const bms = (state.quran && state.quran.bookmarks) || [];
  openSheet(t('quran.marks'), bms.length ? bms.map((b, i) => `
    <a class="opt" href="#/quran/${b.s}" data-i="${i}">
      <span class="check">${icon('bookmarks', 16)}</span>
      <span style="flex:1">${surahName(b.s)} · ${t('quran.ayahWord')} ${toAr(b.a)}</span>
      <span class="val small muted">${hijriShort(new Date(b.t || Date.now()))}</span>
    </a>`).join('') + '<div class="center small muted" style="margin-top:10px">' + t('quran.marksHint') + '</div>'
    : '<div class="empty">' + t('quran.noMarks') + '</div>', (sheet, close) => {
    $$('.opt', sheet).forEach((a) => a.addEventListener('click', () => close()));
  });
}

/* نافذة «ختمة»: من سورة لسورة + نسبة الإنجاز */
function openKhatma(state, save, root) {
  const k = khatma();
  const opts = (sel) => DATA.surahs.map((s) => `<option value="${s.n}" ${sel === s.n ? 'selected' : ''}>${toAr(s.n)} · ${s.name}</option>`).join('');
  openSheet(t('quran.khatmaTitle'), `
    <div class="small muted" style="line-height:1.8;margin-bottom:10px">${t('quran.khatmaHint')}</div>
    <label class="field"><span>${t('quran.fromSurah')}</span><select id="khFrom">${opts(k ? k.from : 1)}</select></label>
    <label class="field"><span>${t('quran.toSurah')}</span><select id="khTo">${opts(k ? k.to : 114)}</select></label>
    <div class="q-khbar"><div class="bar"><i style="width:${progressPct()}%"></i></div><small>${pctText(progressPct())} · ${t('quran.khatmaTitle')}</small></div>
    <button class="btn solid" id="khSave" style="width:100%;margin-top:10px">${t('quran.saveKhatma')}</button>
    ${k ? `<button class="btn" id="khClear" style="width:100%;margin-top:8px">${t('quran.clearKhatma')}</button>` : ''}
  `, (sheet, close) => {
    $('#khSave', sheet).addEventListener('click', () => {
      const from = +$('#khFrom', sheet).value;
      const to = +$('#khTo', sheet).value;
      if (from > to) { toast(t('quran.orderBad'), 2600); return; }
      setKhatma(from, to);
      close();
      toast(t('quran.saved'), 2400);
      renderList(root, state, save);
    });
    const cl = $('#khClear', sheet);
    if (cl) cl.addEventListener('click', () => {
      try { localStorage.removeItem(KHATMA_KEY); } catch (e) { /* ignore */ }
      close(); toast(t('quran.removed'), 2200); renderList(root, state, save);
    });
  });
}

/* ---------------- القارئ الصوتي (بث من everyayah) ---------------- */
const RECITERS = [
  { id: 'alafasy', name: 'مشاري العفاسي', base: 'https://everyayah.com/data/Alafasy_128kbps/' },
  { id: 'basit', name: 'عبد الباسط', base: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/' },
  { id: 'husary', name: 'محمود الحصري', base: 'https://everyayah.com/data/Husary_128kbps/' },
];
const RECITER_KEY = 'quran.reciter';
const pad3 = (n) => String(n).padStart(3, '0');
let audioEl = null;
let playState = { s: 0, a: 0, seq: false, on: false };

function reciter() {
  let id = 'alafasy';
  try { id = localStorage.getItem(RECITER_KEY) || 'alafasy'; } catch (e) { /* ignore */ }
  return RECITERS.find((r) => r.id === id) || RECITERS[0];
}
function ayahUrl(s, a) { return reciter().base + pad3(s) + pad3(a) + '.mp3'; }

/* جسر اختياري للتطبيق: إذا الباني ضاف ShamNative.audioPlay شغّلنا عبر خدمته (يشتغل بالخلفية) */
function nativeAudio() {
  try {
    const n = window.ShamNative;
    return n && typeof n.audioPlay === 'function' ? n : null;
  } catch (e) { return null; }
}

function ensureAudio() {
  if (audioEl) return audioEl;
  audioEl = document.createElement('audio');
  audioEl.preload = 'none';
  audioEl.setAttribute('playsinline', '');
  audioEl.addEventListener('ended', () => {
    if (!playState.seq) { stopAudio(); return; }
    const next = playState.a + 1;
    if (next > ayahCount(playState.s)) { stopAudio(); toast(t('quran.surahEnded'), 2400); return; }
    playAyah(playState.s, next, true);
  });
  audioEl.addEventListener('error', () => {
    stopAudio();
    toast(t('quran.offline'), 3200);
  });
  document.body.appendChild(audioEl);
  return audioEl;
}

function highlightAyah(s, a) {
  try {
    $$('.ay.playing').forEach((el) => el.classList.remove('playing'));
    if (!s || !a) return;
    const el = document.querySelector(`.ay[data-a="${a}"]`);
    if (el) { el.classList.add('playing'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  } catch (e) { /* ignore */ }
}

function paintBar() {
  let bar = document.getElementById('qPlayer');
  document.body.classList.toggle('has-qplayer', !!playState.on);
  if (!playState.on) { if (bar) bar.remove(); return; }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'qPlayer';
    bar.className = 'q-player';
    document.body.appendChild(bar);
  }
  bar.innerHTML = `<button class="qp-btn" id="qpToggle" aria-label="${t('quran.playToggle')}">${playState.paused ? icon('play', 16) : icon('pause', 16)}</button>
    <div class="qp-txt"><b>${surahName(playState.s)}</b><small>آية ${toAr(playState.a)} · ${reciter().name}</small></div>
    <select class="qp-sel" id="qpRec">${RECITERS.map((r) => `<option value="${r.id}" ${r.id === reciter().id ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
    <button class="qp-x" id="qpClose" aria-label="${t('quran.close')}">✕</button>`;
  $('#qpToggle', bar).addEventListener('click', () => {
    const na = nativeAudio();
    if (playState.paused) {
      if (na && typeof na.audioResume === 'function') { na.audioResume(); playState.paused = false; }
      else if (audioEl) { audioEl.play().then(() => { playState.paused = false; paintBar(); }).catch(() => toast(t('quran.playFail'), 2400)); }
    } else {
      if (na && typeof na.audioPause === 'function') { na.audioPause(); playState.paused = true; }
      else if (audioEl && !audioEl.paused) { audioEl.pause(); playState.paused = true; }
    }
    paintBar();
  });
  $('#qpRec', bar).addEventListener('change', (e) => {
    try { localStorage.setItem(RECITER_KEY, e.target.value); } catch (err) { /* ignore */ }
    if (playState.on) playAyah(playState.s, playState.a, playState.seq);
  });
  $('#qpClose', bar).addEventListener('click', () => stopAudio());
}

function playAyah(s, a, seq) {
  try {
    if (navigator.onLine === false) { toast(t('quran.offline'), 3200); return; }
  } catch (e) { /* ignore */ }
  playState = { s, a, seq: !!seq, on: true, paused: false };
  const url = ayahUrl(s, a);
  const na = nativeAudio();
  if (na) {
    try { na.audioPlay(url, surahName(s), t('quran.ayahLabel', { n: toAr(a) }) + ' · ' + reciter().name); } catch (e) { /* ignore */ }
  } else {
    const el = ensureAudio();
    el.src = url;
    el.play().catch(() => { toast(t('quran.playFailConn'), 3000); stopAudio(); });
  }
  highlightAyah(s, a);
  paintBar();
}

/* الباني بينادي هالدالة من الخدمة لما تخلص الآية */
window.ShamAudioEnded = function () {
  if (!playState.seq) { stopAudio(); return; }
  const next = playState.a + 1;
  if (next > ayahCount(playState.s)) { stopAudio(); toast(t('quran.surahEnded'), 2400); return; }
  playAyah(playState.s, next, true);
};

function stopAudio() {
  try { if (audioEl) { audioEl.pause(); audioEl.removeAttribute('src'); } } catch (e) { /* ignore */ }
  try { const na = nativeAudio(); if (na && typeof na.audioStop === 'function') na.audioStop(); } catch (e) { /* ignore */ }
  playState = { s: 0, a: 0, seq: false, on: false, paused: true };
  highlightAyah(0, 0);
  paintBar();
}

/* ---------------- reader ---------------- */
export function renderReader(root, n, state, save) {
  const surah = asList(DATA && DATA.surahs)[n - 1];
  if (!surah || !asList(surah.ayahs).length) {
    return sectionUnavailable(root, t('quran.mushaf'), t('quran.loadFail'), () => { LOADING = null; renderReader(root, n, state, save); });
  }
  const meta = surahMeta(n);
  const font = (state.quran && state.quran.font) || 25;

  const ayahHtml = asList(surah.ayahs).map((ay, i) => {
    const text = i === 0 ? stripBasmala(n, ay) : ay;
    return `<span class="ay" data-a="${i + 1}">${text}<span class="amark">${toAr(i + 1)}</span><button class="ay-play" data-a="${i + 1}" aria-label="${t('quran.playVerse')}">${icon('play', 12)}</button></span> `;
  }).join('');

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/quran" aria-label="رجوع">${icon('back', 20)}</a>
      <div>
        <h1>${t('academy.surahLabel', { name: surahName(n) })}</h1>
        <div class="sub">${t(meta.rev)} · ${toAr(meta.count)} ${t('quran.ayahWord')} · ${t('quran.surahNo', { n: toAr(n) })}</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="playSurah" title="${t('quran.listenAll')}">${icon('speaker', 20)}</button>
      <button class="icon-btn" id="bmAdd" title="${t('quran.savePos')}">${icon('bookmarks', 20)}</button>
    </div>
    <div class="reader-wrap">
      ${n !== 1 && n !== 9 ? '<div class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''}
      <div class="quran-text" id="qtext" style="--qfs:${font}px">${ayahHtml}</div>
      <div class="surah-nav">
        ${n > 1 ? `<a href="#/quran/${n - 1}">${icon('chevron', 16)} ${surahName(n - 1)}</a>` : '<span></span>'}
        ${n < 114 ? `<a href="#/quran/${n + 1}">${surahName(n + 1)} ${icon('back', 16)}</a>` : '<span></span>'}
      </div>
      <div class="center small muted" style="margin-top:18px">${t('quran.sourceNote')}</div>
    </div>
    <div class="reader-bar">
      <button id="fMinus">${icon('minus', 16)}</button>
      <span class="small gold" id="fVal">${toAr(font)}</span>
      <button id="fPlus">${icon('plus', 16)}</button>
      <span class="sep"></span>
      <a href="#/quran" style="padding:6px 10px;font-size:12px">${t('quran.surahsLink')}</a>
    </div>
  `;

  const qtext = $('#qtext', root);
  const head = $('.page-head', root);
  ensurePages();
  const setFont = (v) => {
    const f = Math.max(18, Math.min(38, v));
    state.quran.font = f;
    qtext.style.setProperty('--qfs', f + 'px');
    $('#fVal', root).textContent = toAr(f);
    save();
  };
  $('#fMinus', root).addEventListener('click', () => setFont((state.quran.font || 25) - 1));
  $('#fPlus', root).addEventListener('click', () => setFont((state.quran.font || 25) + 1));

  /* position + wird tracking */
  let saveTimer = null;
  const touch = () => {
    if (saveTimer) return;
    saveTimer = setTimeout(() => { saveTimer = null; save(); }, 2000);
  };
  /* الموضع بينحفظ أسرع من باقي الحاجات — ما بدنا نضيّع وين وقف لو سكّر التطبيق بسرعة */
  let posTimer = null;
  const touchPos = () => {
    clearTimeout(posTimer);
    posTimer = setTimeout(() => { posTimer = null; save(); }, 350);
  };

  let alive = true;
  const onThisScreen = () => location.hash === '#/quran/' + n;

  /* حدّ القراءة: تحت الهيدر الثابت */
  const topBound = () => {
    try {
      if (!head) return 6;
      const cs = getComputedStyle(head);
      if (cs.position === 'fixed' || cs.position === 'sticky') {
        const r = head.getBoundingClientRect();
        return Math.max(0, Math.min(r.bottom, window.innerHeight * 0.4)) + 8;
      }
      return 6;                        /* الهيدر بيطلع مع السكرول — الحدّ هو أعلى الشاشة */
    } catch (e) { return 6; }
  };

  /* الآية اللي على حدّ القراءة العلوي (اللي فوق الشاشة فعلاً) */
  const topAyah = () => {
    const els = $$('.ay', qtext);
    const b = topBound();
    let cand = null;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top <= b) cand = +el.dataset.a;
      else { if (cand == null) cand = +el.dataset.a; break; }
    }
    return cand;
  };

  const collect = () => {
    if (!alive || !onThisScreen()) return;
    const a = topAyah();
    if (a != null) {
      markRead(n, a);                /* تقدّم الختمة بينحفظ محلي (للأمام بس) */
      const prev = state.quran.last;
      const pg = pageOf(n, a);
      const jz = juzOf(n, a);
      if (!prev || prev.s !== n || prev.a !== a || prev.p !== pg || prev.j !== jz) {
        state.quran.last = { s: n, a, p: pg, j: jz, t: Date.now() };
        touchPos();
      }
    }
    const els = $$('.ay', qtext);
    const vh = window.innerHeight;
    const seen = [];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 96 && r.top < vh - 70) seen.push(+el.dataset.a);
    }
    if (seen.length) {
      const added = Wird.addSeen(state, n, seen);
      if (added) {
        state.goals.quran = true;
        touch();
      }
    }
  };

  let scrollPending = null;
  const onScroll = () => {
    if (!alive) return;
    clearTimeout(scrollPending);
    scrollPending = setTimeout(() => { scrollPending = null; collect(); }, 180);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', onScroll, { passive: true });

  let lastT = Date.now();
  const clock = setInterval(() => {
    const now = Date.now();
    const dt = (now - lastT) / 1000;
    lastT = now;
    if (document.hidden) return;
    if (dt > 0 && dt < 30) {
      Wird.addSeconds(state, dt);
      touch();
    }
  }, 5000);

  window.__screenCleanup = () => {
    alive = false;                    /* ما منحفظ ولا موضع بعد ما نطلع من الشاشة */
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('scrollend', onScroll);
    clearTimeout(scrollPending);
    clearInterval(clock);
    clearTimeout(saveTimer);
    clearTimeout(posTimer);
    save();
  };

  const resumeTo = (a) => {
    const el = $(`.ay[data-a="${a}"]`, qtext);
    if (!el) return 0;
    const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - topBound());
    window.scrollTo(0, y);
    return y;
  };

  const flashAyah = (a) => {
    const el = $(`.ay[data-a="${a}"]`, qtext);
    if (!el) return;
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1800);
  };

  const prevLast = state.quran.last;
  window.scrollTo(0, 0);
  if (prevLast && prevLast.s === n && prevLast.a > 1) {
    /* نرجّعه بحيث نفس الآية تكون بأعلى الشاشة، وبعدها وميض هادئ على رقمها */
    setTimeout(() => { resumeTo(prevLast.a); flashAyah(prevLast.a); }, 90);
    setTimeout(() => {                      /* تصحيح بعد ما تستقر الخطوط */
      const el = $(`.ay[data-a="${prevLast.a}"]`, qtext);
      if (!el) return;
      const drift = el.getBoundingClientRect().top - topBound();
      if (Math.abs(drift) > 10) resumeTo(prevLast.a);
    }, 650);
  } else if (!prevLast || prevLast.s !== n) {
    state.quran.last = { s: n, a: 1, p: pageOf(n, 1), j: juzOf(n, 1), t: Date.now() };
    save();
  }

  qtext.addEventListener('click', (e) => {
    const sp = e.target.closest('.ay-play');
    if (sp) { e.stopPropagation(); playAyah(n, +sp.dataset.a, false); return; }
    const ay = e.target.closest('.ay');
    if (!ay) return;
    $$('.ay.on', qtext).forEach((x) => x.classList.remove('on'));
    ay.classList.add('on');
  });

  $('#playSurah', root).addEventListener('click', () => {
    playAyah(n, 1, true);
    toast(t('quran.playingAll'), 2200);
  });

  $('#bmAdd', root).addEventListener('click', () => {
    const a = state.quran.last ? state.quran.last.a : 1;
    const exists = state.quran.bookmarks.find((b) => b.s === n && b.a === a);
    if (exists) {
      state.quran.bookmarks = state.quran.bookmarks.filter((b) => !(b.s === n && b.a === a));
      toast(t('quran.posDeleted'));
    } else {
      state.quran.bookmarks.unshift({ s: n, a, t: Date.now() });
      state.quran.bookmarks = state.quran.bookmarks.slice(0, 30);
      toast(t('quran.posSaved', { s: surahName(n), n: toAr(a) }));
    }
    save();
  });
}
