/* SHAM PRO — المسابقات: ٦ أبواب، ١٠ أسئلة في الجولة، نتيجة بحلقة ذهبية.
   كل شي محلي: البنك في data/quiz.json، والتقدّم بحالة التطبيق. بلا حساب وبلا شبكة. */
import { $, $$, toAr, icon, toast, openSheet, decorateFrames } from './util.js';

let DATA = null;
let LOADING = null;

const PER_ROUND = 10;
const POINTS_PER_ANSWER = 15;

export function ensure() {
  if (DATA) return Promise.resolve(DATA);
  if (!LOADING) {
    LOADING = fetch('data/quiz.json')
      .then((r) => {
        if (!r.ok) throw new Error('quiz ' + r.status);
        return r.json();
      })
      .then((j) => { DATA = j; return j; })
      .catch((e) => { LOADING = null; throw e; });
  }
  return LOADING;
}

export const isLoaded = () => !!DATA;
export const totalQuestions = () => (DATA ? DATA.categories.reduce((n, c) => n + c.questions.length, 0) : 0);
export const categoryCount = () => (DATA ? DATA.categories.length : 0);

/* ---------- helpers ---------- */
const LETTERS = ['أ', 'ب', 'ج', 'د'];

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
function mixOptions(item) {
  const pairs = shuffle(item.a.map((text, i) => ({ text, correct: i === item.c })));
  return {
    q: item.q,
    opts: pairs.map((x) => x.text),
    c: pairs.findIndex((x) => x.correct),
    cat: item.cat,
  };
}

const mmss = (ms) => {
  const total = Math.max(0, Math.round(ms / 1000));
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
  const cats = DATA.categories;
  let pool = [];
  let title = '';
  let cat = null;
  if (catId === 'daily' || !catId) {
    for (const c of cats) pool = pool.concat(c.questions.map((x) => ({ ...x, cat: c.id })));
    title = 'تحدي اليوم';
  } else {
    cat = cats.find((c) => c.id === catId) || cats[0];
    pool = cat.questions.map((x) => ({ ...x, cat: cat.id }));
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

/* ---------- screens ---------- */
function renderPick(root, state, save) {
  const cats = DATA.categories;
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
  const n = run.idx + 1;
  const total = run.items.length;
  const pct = Math.round(((n - 1) / total) * 100);

  root.innerHTML = `
    <div class="page-head">
      <div><h1 class="quiz-h1">${run.title}</h1><div class="sub">سؤال ${toAr(n)} من ${toAr(total)}</div></div>
    </div>
    <div class="page quiz-page">
      <div class="quiz-prog">
        <div class="track"><i style="width:${pct}%"></i></div>
        <span class="cnt">${toAr(n)} من ${toAr(total)}</span>
      </div>

      <div class="frame quiz-card" id="qCard">
        <span class="quiz-tag">اختر الجواب الصحيح</span>
        <p class="quiz-q">${item.q}</p>
      </div>

      <div class="quiz-ans" id="qAns">
        ${item.opts.map((txt, i) => `<button class="qa" data-i="${i}">
          <span class="qa-l">${LETTERS[i]}</span><span class="qa-t">${txt}</span>
        </button>`).join('')}
      </div>

      <div class="quiz-foot">
        <button class="btn solid quiz-cta" id="qCta" disabled>تأكيد الجواب</button>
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
      : `${icon('info', 15)}<span>الجواب الصحيح: ${item.opts[item.c]}</span>`;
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
  const elapsed = (run.finishedAt || Date.now()) - run.startedAt;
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

export async function render(root, state, save) {
  await ensure();
  const q = quizState(state);
  if (q.run && q.run.score) return renderResult(root, state, save);
  if (q.run) return renderQuestion(root, state, save);
  return renderPick(root, state, save);
}
