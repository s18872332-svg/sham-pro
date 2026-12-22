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
      ${state.quran.last ? `
      <div style="padding:0 16px 12px">
        <a class="row" href="#/quran/${state.quran.last.s}">
          <span class="ico">${icon('target', 20)}</span>
          <span class="txt"><b>تابع من وين وقفت</b><small>${surahName(state.quran.last.s)} · الآية ${toAr(state.quran.last.a)}</small></span>
          <span class="val">${icon('chevron', 18)}</span>
        </a>
      </div>` : ''}
      <div style="padding:0 16px 10px">
        <input id="surahSearch" class="surah-search" placeholder="ابحث عن سورة…" />
      </div>
      <div class="surah-list" id="surahList" style="padding:0 16px"></div>
    </div>
  `;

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
    return `<span class="ay" data-a="${i + 1}">${text}<span class="amark">${toAr(i + 1)}</span></span> `;
  }).join('');

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/quran" aria-label="رجوع">${icon('back', 20)}</a>
      <div>
        <h1>${surah.name}</h1>
        <div class="sub">${meta.rev} · ${toAr(meta.count)} آية · السورة ${toAr(n)}</div>
      </div>
      <div class="spacer"></div>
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
    const ay = e.target.closest('.ay');
    if (!ay) return;
    $$('.ay.on', qtext).forEach((x) => x.classList.remove('on'));
    ay.classList.add('on');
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
