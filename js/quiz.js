/* SHAM PRO — المسابقات: ٦ أبواب، ١٠ أسئلة في الجولة، نتيجة بحلقة ذهبية.
   كل شي محلي: البنك في data/quiz.json، والتقدّم بحالة التطبيق. بلا حساب وبلا شبكة. */
import { $, $$, toAr, icon, toast, openSheet, decorateFrames, asList, sectionUnavailable } from './util.js';
import { t, lang } from './i18n.js';

let DATA = null;
let LOADING = null;

const PER_ROUND = 10;
const POINTS_PER_ANSWER = 15;

/* ترجمات بنك الأسئلة: data/quiz-i18n.json → { tr: { quran: [{q, a:[…]}, …] }, en: {…} }
   مفتاح كل سؤال = ترتيبه داخل بابِه، والخيارات بنفس ترتيب الأصل حتى يضل الجواب الصحيح مربوط. */
export let QI = null;
function loadQuizI18n() {
  if (QI) return Promise.resolve(QI);
  return fetch('data/quiz-i18n.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => { QI = j && typeof j === 'object' ? j : {}; return QI; })
    .catch(() => { QI = {}; return QI; });
}

export function ensure() {
  if (DATA) return Promise.resolve(DATA);
  if (!LOADING) {
    LOADING = fetch('data/quiz.json')
      .then((r) => {
        if (!r.ok) throw new Error('quiz ' + r.status);
        return r.json();
      })
      .then((j) => { DATA = j; return loadQuizI18n().then(() => j); })
      .catch((e) => { LOADING = null; throw e; });
  }
  return LOADING;
}

export const isLoaded = () => !!DATA;
export const totalQuestions = () => asList(DATA && DATA.categories).reduce((n, c) => n + asList(c && c.questions).length, 0);
export const categoryCount = () => asList(DATA && DATA.categories).length;

/* ---------- helpers ---------- */
/* حروف الخيارات بلغة الواجهة: عربي أ/ب/ج/د، وغيره A/B/C/D (بلا أي لاحقة) */
const LETTERS = () => (lang() === 'ar' ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D']);

const quizState = (state) => {
  if (!state.quiz || typeof state.quiz !== 'object') state.quiz = { best: {} };
  if (!state.quiz.best || typeof state.quiz.best !== 'object') state.quiz.best = {};
  return state.quiz;
};

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* الأجوبة بتنخلط لكل سؤال: الجواب الصحيح بينتقل لأي خانة (أ/ب/ج/د)،
   وبنتبعه بالهوية (نصه) مو بالفهرس، فالتصحيح بيضل صح مهما كان الترتيب. */
/* سؤال مترجم إذا موجود بلغة الواجهة — نفس ترتيب الخيارات، فالفهرس الصحيح ما بيتغيّر */
function localizeQ(item) {
  const code = lang();
  if (code === 'ar' || !QI) return item;
  const pack = QI[code];
  const rows = pack && pack[item.cat];
  const row = rows && rows[item.idx];
  if (!row || !row.q || !Array.isArray(row.a) || row.a.length !== item.a.length) return item;
  return { ...item, q: row.q, a: row.a };
}

function mixOptions(item) {
  const src = localizeQ(item);
  const pairs = shuffle(src.a.map((text, i) => ({ text, correct: i === src.c })));
  return {
    q: src.q,
    opts: pairs.map((x) => x.text),
    c: pairs.findIndex((x) => x.correct),
    cat: item.cat,
    idx: item.idx,
  };
}

const mmss = (ms) => {
  const total = Math.max(0, Math.round((Number.isFinite(ms) ? ms : 0) / 1000));
  return `${toAr(Math.floor(total / 60))}:${toAr(String(total % 60).padStart(2, '0'))}`;
};

/* حلقة النتيجة الكبيرة */
function bigRing(pct) {
  const r = 84;
  const c = 2 * Math.PI * r;
  const off = c * (1 - pct);
  return `<svg class="quiz-ring" viewBox="0 0 196 196" width="196" height="196" aria-hidden="true">
    <defs><linearGradient id="quizGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="var(--ring-a)"/><stop offset="50%" stop-color="var(--ring-b)"/><stop offset="100%" stop-color="var(--ring-c)"/>
    </linearGradient></defs>
    <circle cx="98" cy="98" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="10"/>
    <circle cx="98" cy="98" r="${r}" fill="none" stroke="url(#quizGold)" stroke-width="10" stroke-linecap="round"
            stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 98 98)"/>
  </svg>`;
}

/* ---------- run lifecycle ---------- */
function startRun(state, save, catId) {
  const q = quizState(state);
  const cats = asList(DATA && DATA.categories);
  if (!cats.length) return false;
  let pool = [];
  let title = '';
  let cat = null;
  if (catId === 'daily' || !catId) {
    for (const c of cats) pool = pool.concat(asList(c && c.questions).map((x, i) => ({ ...x, cat: c.id, idx: i })));
    title = 'تحدي اليوم';
  } else {
    cat = cats.find((c) => c.id === catId) || cats[0];
    pool = asList(cat && cat.questions).map((x, i) => ({ ...x, cat: cat.id, idx: i }));
    title = cat.name;
  }
  const picked = shuffle(pool).slice(0, Math.min(PER_ROUND, pool.length)).map(mixOptions);
  q.run = {
    catId: cat ? cat.id : 'daily',
    title,
    items: picked,
    idx: 0,
    picked: null,
    locked: false,
    answers: [],
    startedAt: Date.now(),
  };
  save();
}

function finishRun(state, save) {
  const q = quizState(state);
  const run = q.run;
  if (!run) return;
  const correct = run.answers.filter((a) => a.ok).length;
  const total = run.answers.length || run.items.length;
  const pct = total ? correct / total : 0;
  const key = run.catId || 'daily';
  const prev = q.best[key];
  if (!prev || pct > prev.pct) q.best[key] = { pct, correct, total, at: Date.now() };
  run.finishedAt = Date.now();
  run.score = { correct, total, pct, points: correct * POINTS_PER_ANSWER };
  save();
}

/* الخروج من القسم بيرجّع الجولة من الأول: أي جولة ناقصة تنمسح (سؤال ١ من ١٠،
   عدّاد جديد). أفضل نتيجة (best) بتضل محفوظة. */
function clearRun(state, save) {
  const q = quizState(state);
  if (!q.run) return;
  q.run = null;
  save();
}

/* ---------- screens ---------- */
function renderPick(root, state, save) {
  const cats = asList(DATA && DATA.categories);
  if (!cats.length) return renderUnavailable(root, state, save);
  const q = quizState(state);
  const total = totalQuestions();

  root.innerHTML = `
    <div class="page-head">
      <div><h1>المسابقات</h1><div class="sub">${toAr(cats.length)} أبواب · ${toAr(total)} سؤالًا</div></div>
    </div>
    <div class="page">
      <button class="quiz-hero" id="qDaily">
        <span class="qh-txt">
          <span class="k">تحدي اليوم</span>
          <b>${toAr(PER_ROUND)} أسئلة من كل باب</b>
          <small>${toAr(POINTS_PER_ANSWER)} نقطة للسؤال · بلا وقت</small>
        </span>
        <span class="qh-go">ابدأ</span>
      </button>

      <div class="section-title">الأبواب</div>
      <div class="quiz-cats">
        ${cats.map((c) => {
          const best = q.best[c.id];
          return `<button class="quiz-cat" data-cat="${c.id}">
            <span class="qc-med">${icon(c.icon || 'star', 19)}</span>
            <span class="qc-txt"><b>${c.name}</b><small>${c.desc}</small></span>
            <span class="qc-n">${toAr(c.questions.length)}</span>
            ${best ? `<span class="qc-best">أفضل ${toAr(best.correct)}/${toAr(best.total)}</span>` : ''}
          </button>`;
        }).join('')}
      </div>
    </div>`;

  $('#qDaily').addEventListener('click', () => { startRun(state, save, 'daily'); render(root, state, save); });
  $$('.quiz-cat', root).forEach((b) => b.addEventListener('click', () => {
    startRun(state, save, b.dataset.cat);
    render(root, state, save);
  }));
}

function renderQuestion(root, state, save) {
  const q = quizState(state);
  const run = q.run;
  const item = run.items[run.idx];
  /* سؤال ناقص أو جولة قديمة بلا خيارات: نلغي الجولة ونرجع لشاشة الأبواب بدل ما تنكسر */
  if (!item || !Array.isArray(item.opts) || !item.opts.length) {
    q.run = null;
    save();
    return render(root, state, save);
  }
  /* جولة رجعت مقفولة (تأكيد جواب بعدها انقطع التطبيق): منفكّ القفل ونشيل
     الجواب المعلّق حتى ما تعلق الشاشة بلا قدرة تختار أو تكمل */
  if (run.locked) {
    const last = run.answers[run.answers.length - 1];
    if (last && last.q === item.q) run.answers.pop();
    run.locked = false;
    run.picked = null;
    save();
  }
  const n = run.idx + 1;
  const total = run.items.length;
  const pct = Math.round(((n - 1) / total) * 100);

  root.innerHTML = `
    <div class="page-head">
      <div><h1 class="quiz-h1">${run.title}</h1><div class="sub">${t('quiz.qOf', { n: toAr(n), m: toAr(total) })}</div></div>
    </div>
    <div class="page quiz-page">
      <div class="quiz-prog">
        <div class="track"><i style="width:${pct}%"></i></div>
        <span class="cnt">${t('quiz.qOf', { n: toAr(n), m: toAr(total) })}</span>
      </div>

      <div class="frame quiz-card" id="qCard">
        <span class="quiz-tag">${t('quiz.pick')}</span>
        <p class="quiz-q">${item.q}</p>
      </div>

      <div class="quiz-ans" id="qAns">
        ${item.opts.map((txt, i) => `<button class="qa" data-i="${i}">
          <span class="qa-l">${LETTERS()[i]}</span><span class="qa-t">${txt}</span>
        </button>`).join('')}
      </div>

      <div class="quiz-foot">
        <button class="btn solid quiz-cta" id="qCta" disabled>${t('quiz.confirm')}</button>
      </div>
    </div>`;

  decorateFrames(root);

  const cta = $('#qCta', root);
  const ansBtns = $$('.qa', root);

  const select = (i) => {
    if (run.locked) return;
    run.picked = i;
    ansBtns.forEach((b) => b.classList.toggle('sel', +b.dataset.i === i));
    cta.disabled = false;
  };

  const lock = () => {
    if (run.locked || run.picked == null) return;
    run.locked = true;
    const ok = run.picked === item.c;
    run.answers.push({
      q: item.q,
      pickedText: item.opts[run.picked],
      correctText: item.opts[item.c],
      ok,
    });
    ansBtns.forEach((b) => {
      const i = +b.dataset.i;
      b.disabled = true;
      b.classList.remove('sel');
      if (i === item.c) b.classList.add('ok');
      else if (i === run.picked) b.classList.add('bad');
    });
    $('#qCard', root).classList.add(ok ? 'ok' : 'bad');
    const note = document.createElement('div');
    note.className = 'quiz-note ' + (ok ? 'ok' : 'bad');
    note.innerHTML = ok
      ? `${icon('check', 15)}<span>إجابة صحيحة · +${toAr(POINTS_PER_ANSWER)} نقطة</span>`
      : `${icon('info', 15)}<span>${t('quiz.correctWas', { a: item.opts[item.c] })}</span>`;
    $('.quiz-foot', root).insertBefore(note, cta);
    cta.textContent = run.idx + 1 >= run.items.length ? 'أظهر النتيجة' : 'التالي';
    cta.disabled = false;
    save();
  };

  ansBtns.forEach((b) => b.addEventListener('click', () => select(+b.dataset.i)));
  cta.addEventListener('click', () => {
    if (!run.locked) { lock(); return; }
    run.idx += 1;
    run.picked = null;
    run.locked = false;
    if (run.idx >= run.items.length) { finishRun(state, save); render(root, state, save); return; }
    save();
    render(root, state, save);
  });
}

function renderResult(root, state, save) {
  const q = quizState(state);
  const run = q.run;
  const s = run.score || { correct: 0, total: run.items.length, pct: 0, points: 0 };
  const startedAt = Number.isFinite(run.startedAt) ? run.startedAt : Date.now();
  const elapsed = (Number.isFinite(run.finishedAt) ? run.finishedAt : Date.now()) - startedAt;
  const acc = Math.round(s.pct * 100);
  const wrong = run.answers.filter((a) => !a.ok);
  const verdict = acc >= 90 ? 'ممتاز' : acc >= 70 ? 'أحسنت، نتيجة طيبة' : acc >= 50 ? 'جيد، وتقدر أحسن' : 'لا بأس، أعِد المحاولة';
  const best = quizState(state).best[run.catId];
  const bestLine = best ? `${toAr(best.correct)} من ${toAr(best.total)}` : `${toAr(s.correct)} من ${toAr(s.total)}`;

  root.innerHTML = `
    <div class="page-head">
      <div><h1 class="quiz-h1">النتيجة</h1><div class="sub">${run.title} · الجولة الأولى</div></div>
      <span class="spacer"></span>
      <button class="icon-btn" id="qClose" aria-label="إغلاق">${icon('back', 18)}</button>
    </div>
    <div class="page quiz-page">
      <div class="quiz-res">
        <div class="quiz-ring-wrap">
          ${bigRing(s.pct)}
          <div class="quiz-ring-val"><b>${toAr(s.correct)}</b><small>من ${toAr(s.total)}</small></div>
        </div>
        <div class="quiz-rt">${verdict}</div>
        <div class="quiz-rs">أجبت ${toAr(s.correct)} إجابات صحيحة من ${toAr(s.total)}</div>

        <div class="quiz-stats">
          <div class="stat"><b>${mmss(elapsed)}</b><small>الوقت</small></div>
          <div class="stat"><b>${toAr(acc)}٪</b><small>الدقة</small></div>
          <div class="stat"><b>${toAr(s.points)}</b><small>النقاط</small></div>
        </div>

        <div class="quiz-best">أفضل نتيجة لك في هذا الباب <b>${bestLine}</b></div>

        <div class="quiz-review">
          <span class="rv"><i class="dot ok"></i>${toAr(s.correct)} صحيحة</span>
          <span class="rv"><i class="dot bad"></i>${toAr(wrong.length)} خاطئة</span>
          ${wrong.length ? `<button class="rv link" id="qReview">راجع الأخطاء ›</button>` : `<span class="rv link">كل الأجوبة صحيحة</span>`}
        </div>
      </div>

      <div class="quiz-acts">
        <button class="btn quiz-again" id="qBack">باب آخر</button>
        <button class="btn solid" id="qRetry">أعد المحاولة</button>
      </div>
    </div>`;

  $('#qBack').addEventListener('click', () => { q.run = null; save(); render(root, state, save); });
  $('#qRetry').addEventListener('click', () => { startRun(state, save, run.catId); render(root, state, save); });
  const rev = $('#qReview');
  if (rev) rev.addEventListener('click', () => {
    openSheet('الأخطاء', `
      <div class="quiz-miss">
        ${wrong.map((w) => `<div class="qm">
          <div class="qm-q">${w.q}</div>
          <div class="qm-a">الجواب الصحيح: <b>${w.correctText}</b></div>
        </div>`).join('')}
      </div>`, () => {});
  });
  $('#qClose').addEventListener('click', () => { q.run = null; save(); render(root, state, save); });
}

/* جولة محفوظة من نسخة أقدم (٣.٣٧ كانت تحفظ السؤال {q, a, c} بلا opts) — نصلّحها أو نلغيها،
   بدل ما تصير item.opts.map على شي مش موجود */
function normalizeRun(state, save) {
  const q = quizState(state);
  const run = q.run;
  if (!run || typeof run !== 'object' || Array.isArray(run)) { if (q.run) { q.run = null; save(); } return null; }
  const items = asList(run.items);
  if (!items.length) { q.run = null; save(); return null; }
  let changed = false;
  run.items = items.map((it) => {
    if (it && Array.isArray(it.opts) && it.opts.length) return it;
    const a = asList(it && it.a);
    const c = Number.isInteger(it && it.c) && it.c >= 0 && it.c < a.length ? it.c : 0;
    const opts = a.length ? a.slice() : ['—'];
    changed = true;
    return { q: (it && it.q) || '', opts, c, correct: opts[c] || '', cat: (it && it.cat) || run.catId || 'daily' };
  });
  if (!Array.isArray(run.answers)) { run.answers = []; changed = true; }
  if (!Number.isInteger(run.idx) || run.idx < 0 || run.idx > run.items.length) { run.idx = 0; run.picked = null; run.locked = false; changed = true; }
  if (changed) save();
  return run;
}

function renderUnavailable(root, state, save) {
  return sectionUnavailable(root, 'المسابقات', 'ما قدرنا نحمّل أسئلة المسابقات',
    () => { LOADING = null; render(root, state, save); });
}

export async function render(root, state, save) {
  /* أول ما يخرج من تحدي اليوم (أي انتقال لشاشة تانية) الجولة بتنمسح */
  window.__screenCleanup = () => { clearRun(state, save); window.__screenCleanup = null; };
  const run = normalizeRun(state, save);
  if (run) {
    const answered = asList(run.answers).length;
    if (run.score || (answered >= run.items.length && run.idx >= run.items.length)) return renderResult(root, state, save);
    return renderQuestion(root, state, save);
  }
  try { await ensure(); } catch (e) { return renderUnavailable(root, state, save); }
  if (!asList(DATA && DATA.categories).length) return renderUnavailable(root, state, save);
  return renderPick(root, state, save);
}
