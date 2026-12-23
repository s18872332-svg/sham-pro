/* SHAM PRO — Quran module */
import { $, $$, toAr, icon, toast, openSheet, hijriShort, asList, sectionUnavailable } from './util.js';
import * as Wird from './wird.js';

let DATA = null;
let LOADING = null;

export function ensure() {
  if (DATA) return Promise.resolve(DATA);
  if (!LOADING) {
    LOADING = fetch('data/quran.json')
      .then((r) => {
        if (!r.ok) throw new Error('quran ' + r.status);
        return r.json();
      })
      .then((j) => { DATA = j; return j; })
      .catch((e) => { LOADING = null; throw e; });
  }
  return LOADING;
}

export const isLoaded = () => !!DATA;

const REV = { Meccan: 'مكية', Medinan: 'مدنية' };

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
    return sectionUnavailable(root, 'المصحف الشريف', 'ما قدرنا نحمّل المصحف', () => { LOADING = null; renderList(root, state, save); });
  }
  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>المصحف الشريف</h1>
        <div class="sub">${toAr(114)} سورة · ${toAr(6236)} آية</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="bmBtn" title="المفضلة">${icon('bookmarks', 20)}</button>
    </div>
    <div class="page tight">
      <div style="padding:0 16px 12px">
        <div class="seg">
          <button class="on">المصحف</button>
          <a href="#/quran/wird">رحلتي مع القرآن</a>
        </div>
      </div>
      <div style="padding:0 16px 12px">
        ${resumeCard(state)}
        <div class="q-tools">
          <button class="btn" id="qMark">${icon('bookmarks', 15)} علامة</button>
          <button class="btn" id="qMarks">علاماتي</button>
          <button class="btn" id="qKhatma">ختمة</button>
        </div>
      </div>
      <div style="padding:0 16px 10px">
        <input id="surahSearch" class="surah-search" placeholder="ابحث عن سورة…" />
      </div>
      <div class="surah-list" id="surahList" style="padding:0 16px"></div>
    </div>
  `;

  /* كرت «متابعة القراءة» (التصميم ٢) */
  function resumeCard(st) {
    const last = st.quran.last;
    const pct = progressPct();
    const k = khatma();
    const sn = last ? surahName(last.s) : (k ? surahName(k.from) : 'الفاتحة');
    const ay = last ? toAr(last.a) : toAr(1);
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
        <div class="q-ring" style="--p:${pct}"><span>${toAr(pct)}٪</span></div>
        <div class="q-resume-txt">
          <small>${last ? 'آخر ما قرأت' : 'ابدأ من'}</small>
          <b>${sn} · آية ${ay}</b>
          ${snippet ? `<em>${snippet}</em>` : ''}
          ${k ? `<small class="q-khat">ختمتك: ${surahName(k.from)} ← ${surahName(k.to)}</small>` : ''}
        </div>
      </div>
      <a class="btn solid q-go" href="${href}">أكمل القراءة</a>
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
          <span class="name">${s.name}</span>
          <span class="meta"><span>${REV[s.rev] || s.rev}</span><span>${toAr(s.ayahs.length)} آية</span></span>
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
    if (exists) { toast('هالموضع محفوظ من قبل', 2200); return; }
    state.quran.bookmarks.unshift({ s: last.s, a: last.a, t: Date.now() });
    save();
    toast(`انحفظت علامة: ${surahName(last.s)} · آية ${toAr(last.a)}`, 2600);
  });

  /* علاماتي */
  $('#qMarks', root).addEventListener('click', () => openMarks(state, save, root));

  /* ختمة */
  $('#qKhatma', root).addEventListener('click', () => openKhatma(state, save, root));

  $('#bmBtn', root).addEventListener('click', () => {
    const bms = state.quran.bookmarks;
    openSheet('المواضع المحفوظة', bms.length ? bms.map((b, i) => `
      <a class="opt" href="#/quran/${b.s}" data-i="${i}">
        <span class="check">${icon('bookmarks', 16)}</span>
        <span style="flex:1">${surahName(b.s)} · الآية ${toAr(b.a)}</span>
        <span class="val small muted">${hijriShort(new Date(b.t || Date.now()))}</span>
      </a>`).join('') : '<div class="empty">لا مواضع محفوظة بعد</div>', (sheet, close) => {
      $$('.opt', sheet).forEach((a) => a.addEventListener('click', () => close()));
    });
  });
}

function surahName(n) {
  return DATA && DATA.surahs[n - 1] ? DATA.surahs[n - 1].name : '';
}

/* نافذة «علاماتي» */
function openMarks(state, save, root) {
  const bms = (state.quran && state.quran.bookmarks) || [];
  openSheet('علاماتي', bms.length ? bms.map((b, i) => `
    <a class="opt" href="#/quran/${b.s}" data-i="${i}">
      <span class="check">${icon('bookmarks', 16)}</span>
      <span style="flex:1">${surahName(b.s)} · الآية ${toAr(b.a)}</span>
      <span class="val small muted">${hijriShort(new Date(b.t || Date.now()))}</span>
    </a>`).join('') + '<div class="center small muted" style="margin-top:10px">اضغط علامة على أي آية من داخل السورة</div>'
    : '<div class="empty">لا علامات بعد — افتح أي سورة واضغط أيقونة العلامة فوق</div>', (sheet, close) => {
    $$('.opt', sheet).forEach((a) => a.addEventListener('click', () => close()));
  });
}

/* نافذة «ختمة»: من سورة لسورة + نسبة الإنجاز */
function openKhatma(state, save, root) {
  const k = khatma();
  const opts = (sel) => DATA.surahs.map((s) => `<option value="${s.n}" ${sel === s.n ? 'selected' : ''}>${toAr(s.n)} · ${s.name}</option>`).join('');
  openSheet('ختمتي', `
    <div class="small muted" style="line-height:1.8;margin-bottom:10px">حدّد من وين لوين بدك تختم، والتقدّم بيمشي لحاله مع قراءتك.</div>
    <label class="field"><span>من سورة</span><select id="khFrom">${opts(k ? k.from : 1)}</select></label>
    <label class="field"><span>لـ سورة</span><select id="khTo">${opts(k ? k.to : 114)}</select></label>
    <div class="q-khbar"><div class="bar"><i style="width:${progressPct()}%"></i></div><small>${toAr(progressPct())}٪ من ختمتك</small></div>
    <button class="btn solid" id="khSave" style="width:100%;margin-top:10px">احفظ الختمة</button>
    ${k ? '<button class="btn" id="khClear" style="width:100%;margin-top:8px">شيل الختمة</button>' : ''}
  `, (sheet, close) => {
    $('#khSave', sheet).addEventListener('click', () => {
      const from = +$('#khFrom', sheet).value;
      const to = +$('#khTo', sheet).value;
      if (from > to) { toast('البداية لازم تكون قبل النهاية', 2600); return; }
      setKhatma(from, to);
      close();
      toast('انحفظت ختمتك', 2400);
      renderList(root, state, save);
    });
    const cl = $('#khClear', sheet);
    if (cl) cl.addEventListener('click', () => {
      try { localStorage.removeItem(KHATMA_KEY); } catch (e) { /* ignore */ }
      close(); toast('انشالت الختمة', 2200); renderList(root, state, save);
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
    if (next > ayahCount(playState.s)) { stopAudio(); toast('خلصت السورة', 2400); return; }
    playAyah(playState.s, next, true);
  });
  audioEl.addEventListener('error', () => {
    stopAudio();
    toast('ما في اتصال — القارئ بيحتاج إنترنت', 3200);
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
  bar.innerHTML = `<button class="qp-btn" id="qpToggle" aria-label="تشغيل/إيقاف">${playState.paused ? icon('play', 16) : icon('pause', 16)}</button>
    <div class="qp-txt"><b>${surahName(playState.s)}</b><small>آية ${toAr(playState.a)} · ${reciter().name}</small></div>
    <select class="qp-sel" id="qpRec">${RECITERS.map((r) => `<option value="${r.id}" ${r.id === reciter().id ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
    <button class="qp-x" id="qpClose" aria-label="إغلاق">✕</button>`;
  $('#qpToggle', bar).addEventListener('click', () => {
    const na = nativeAudio();
    if (playState.paused) {
      if (na && typeof na.audioResume === 'function') { na.audioResume(); playState.paused = false; }
      else if (audioEl) { audioEl.play().then(() => { playState.paused = false; paintBar(); }).catch(() => toast('ما قدرنا نشغّل الصوت', 2400)); }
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
    if (navigator.onLine === false) { toast('ما في اتصال — القارئ بيحتاج إنترنت', 3200); return; }
  } catch (e) { /* ignore */ }
  playState = { s, a, seq: !!seq, on: true, paused: false };
  const url = ayahUrl(s, a);
  const na = nativeAudio();
  if (na) {
    try { na.audioPlay(url, surahName(s), 'آية ' + toAr(a) + ' · ' + reciter().name); } catch (e) { /* ignore */ }
  } else {
    const el = ensureAudio();
    el.src = url;
    el.play().catch(() => { toast('ما قدرنا نشغّل الصوت — تأكد من الاتصال', 3000); stopAudio(); });
  }
  highlightAyah(s, a);
  paintBar();
}

/* الباني بينادي هالدالة من الخدمة لما تخلص الآية */
window.ShamAudioEnded = function () {
  if (!playState.seq) { stopAudio(); return; }
  const next = playState.a + 1;
  if (next > ayahCount(playState.s)) { stopAudio(); toast('خلصت السورة', 2400); return; }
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
    return sectionUnavailable(root, 'المصحف الشريف', 'ما قدرنا نحمّل هذه السورة', () => { LOADING = null; renderReader(root, n, state, save); });
  }
  const meta = surahMeta(n);
  const font = (state.quran && state.quran.font) || 25;

  const ayahHtml = asList(surah.ayahs).map((t, i) => {
    const text = i === 0 ? stripBasmala(n, t) : t;
    return `<span class="ay" data-a="${i + 1}">${text}<span class="amark">${toAr(i + 1)}</span><button class="ay-play" data-a="${i + 1}" aria-label="سمّعني">${icon('play', 12)}</button></span> `;
  }).join('');

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/quran" aria-label="رجوع">${icon('back', 20)}</a>
      <div>
        <h1>${surah.name}</h1>
        <div class="sub">${meta.rev} · ${toAr(meta.count)} آية · السورة ${toAr(n)}</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="playSurah" title="سمّعني السورة">${icon('speaker', 20)}</button>
      <button class="icon-btn" id="bmAdd" title="حفظ الموضع">${icon('bookmarks', 20)}</button>
    </div>
    <div class="reader-wrap">
      ${n !== 1 && n !== 9 ? '<div class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''}
      <div class="quran-text" id="qtext" style="--qfs:${font}px">${ayahHtml}</div>
      <div class="surah-nav">
        ${n > 1 ? `<a href="#/quran/${n - 1}">${icon('chevron', 16)} ${surahName(n - 1)}</a>` : '<span></span>'}
        ${n < 114 ? `<a href="#/quran/${n + 1}">${surahName(n + 1)} ${icon('back', 16)}</a>` : '<span></span>'}
      </div>
      <div class="center small muted" style="margin-top:18px">النص العثماني — مشروع تنزيل (Tanzil)</div>
    </div>
    <div class="reader-bar">
      <button id="fMinus">${icon('minus', 16)}</button>
      <span class="small gold" id="fVal">${toAr(font)}</span>
      <button id="fPlus">${icon('plus', 16)}</button>
      <span class="sep"></span>
      <a href="#/quran" style="padding:6px 10px;font-size:12px">السور</a>
    </div>
  `;

  const qtext = $('#qtext', root);

  /* إذا فتحنا السورة اللي وقفنا فيها، منرجع على نفس الآية */
  try {
    const last = state.quran && state.quran.last;
    if (last && last.s === n && last.a > 1) {
      const el = qtext.querySelector(`.ay[data-a="${last.a}"]`);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'center' }));
    }
  } catch (e) { /* ignore */ }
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

  const collect = () => {
    const els = $$('.ay', qtext);
    const vh = window.innerHeight;
    const seen = [];
    let first = null;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 96 && r.top < vh - 70) {
        seen.push(+el.dataset.a);
        if (first == null) first = +el.dataset.a;
      }
    }
    if (first != null) {
      markRead(n, first);            /* تقدّم الختمة بينحفظ محلي */
      const prev = state.quran.last;
      if (!prev || prev.s !== n || prev.a !== first) {
        state.quran.last = { s: n, a: first, t: Date.now() };
        touch();
      }
    }
    if (seen.length) {
      const added = Wird.addSeen(state, n, seen);
      if (added) {
        state.goals.quran = true;
        touch();
      }
    }
  };

  let scrollPending = false;
  const onScroll = () => {
    if (scrollPending) return;
    scrollPending = true;
    setTimeout(() => { scrollPending = false; collect(); }, 450);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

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
    window.removeEventListener('scroll', onScroll);
    clearInterval(clock);
    clearTimeout(saveTimer);
    save();
  };

  if (!state.quran.last || state.quran.last.s !== n) {
    state.quran.last = { s: n, a: 1, t: Date.now() };
    save();
  }

  window.scrollTo(0, 0);
  if (state.quran.last.s === n && state.quran.last.a > 1) {
    const el = $(`.ay[data-a="${state.quran.last.a}"]`, qtext);
    if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 80);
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
    toast('عم نتلو السورة كاملة', 2200);
  });

  $('#bmAdd', root).addEventListener('click', () => {
    const a = state.quran.last ? state.quran.last.a : 1;
    const exists = state.quran.bookmarks.find((b) => b.s === n && b.a === a);
    if (exists) {
      state.quran.bookmarks = state.quran.bookmarks.filter((b) => !(b.s === n && b.a === a));
      toast('تم حذف الموضع');
    } else {
      state.quran.bookmarks.unshift({ s: n, a, t: Date.now() });
      state.quran.bookmarks = state.quran.bookmarks.slice(0, 30);
      toast(`حُفظ ${surah.name} · الآية ${toAr(a)}`);
    }
    save();
  });
}
