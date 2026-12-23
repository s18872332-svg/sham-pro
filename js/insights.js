/* SHAM PRO — الإحصائيات: آخر ٧ أيام من عبادتك داخل التطبيق */
import { toAr, icon, ring, todayKey, decorateFrames } from './util.js';
import * as Adhkar from './adhkar.js';

const GREG_MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const DAY_MS = 86400000;
const EMPTY = { p: 0, a: 0, w: 0, s: 0, f: 0, q: 0, g: 0 };

const keyOf = (d) => todayKey(d);
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/* ------------------------------------------------------------------ */
/* سجل يومي — ينكتب من الحالة الحقيقية، وما بينزل أبداً               */
/* ------------------------------------------------------------------ */
function todayStats(state, goals) {
  const t = todayKey();
  const g = state.goals || {};
  const gPrayers = g.prayers || {};
  const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
    .reduce((n, k) => n + (gPrayers[k] ? 1 : 0), 0);
  const adh = Adhkar.sets().reduce((n, s) => n + Adhkar.setProgress(state, s.id).completed, 0);
  const day = ((state.wird && state.wird.days) || {})[t] || { seen: {}, seconds: 0 };
  const quiz = quizWindow(state, t, t);
  return {
    p: prayers,
    a: adh,
    w: Object.keys(day.seen || {}).length,
    s: Math.round(day.seconds || 0),
    f: ((state.fasting && state.fasting.days) || {})[t] ? 1 : 0,
    q: quiz.correct,
    g: typeof goals === 'function' ? goals().done : 0,
  };
}

/* يحدّث سجل اليوم بلا ما ينقص شي (أعلى قيمة وصلها اليوم) */
export function snapshot(state, goals) {
  try {
    if (!state.stats || typeof state.stats !== 'object') state.stats = { days: {} };
    if (!state.stats.days || typeof state.stats.days !== 'object') state.stats.days = {};
    const t = todayKey();
    const now = todayStats(state, goals);
    const prev = state.stats.days[t] || EMPTY;
    const next = { ...prev };
    for (const k of Object.keys(EMPTY)) next[k] = Math.max(prev[k] || 0, now[k] || 0);
    state.stats.days[t] = next;
    /* ما منحفظ أكتر من سنة */
    const keys = Object.keys(state.stats.days).sort();
    for (const k of keys.slice(0, Math.max(0, keys.length - 370))) delete state.stats.days[k];
  } catch (e) { /* السجل ما بيكسر التطبيق */ }
}

/* ------------------------------------------------------------------ */
/* نافذة أسبوع                                                        */
/* ------------------------------------------------------------------ */
function windowDays(state, endOffset) {
  const out = [];
  const base = shift(new Date(), -endOffset);
  for (let i = 6; i >= 0; i--) {
    const k = keyOf(shift(base, -i));
    out.push({ key: k, ...EMPTY, ...(((state.stats || {}).days || {})[k] || {}) });
  }
  return out;
}

const isActive = (d) => (d.p + d.a + d.w + d.f + d.q + d.g) > 0;

function quizWindow(state, from, to) {
  const best = (state.quiz && state.quiz.best) || {};
  let correct = 0;
  let total = 0;
  let rounds = 0;
  for (const k of Object.keys(best)) {
    const b = best[k];
    if (!b || !b.at) continue;
    const kk = keyOf(new Date(b.at));
    if (kk < from || kk > to) continue;
    rounds++;
    correct += b.correct || 0;
    total += b.total || 0;
  }
  return { correct, total, rounds };
}

function streakOf(state) {
  const days = (state.stats && state.stats.days) || {};
  let n = 0;
  let d = new Date();
  if (!isActive({ ...EMPTY, ...(days[keyOf(d)] || {}) })) d = shift(d, -1);
  for (let i = 0; i < 400; i++) {
    const row = { ...EMPTY, ...(days[keyOf(d)] || {}) };
    if (!isActive(row)) break;
    n++;
    d = shift(d, -1);
  }
  return n;
}

function periodLabel(week) {
  const a = new Date(week[0].key + 'T00:00:00');
  const b = new Date(week[6].key + 'T00:00:00');
  const da = toAr(a.getDate());
  const db = toAr(b.getDate());
  if (a.getMonth() === b.getMonth()) return `${da} إلى ${db} ${GREG_MONTHS[b.getMonth()]}`;
  return `${da} ${GREG_MONTHS[a.getMonth()]} إلى ${db} ${GREG_MONTHS[b.getMonth()]}`;
}

/* ------------------------------------------------------------------ */
/* الشاشة                                                             */
/* ------------------------------------------------------------------ */
export async function render(root, state, save, deps = {}) {
  /* بيانات الأذكار بتنحمّل هنا كمان، حتى المجموع الكلي يكون حقيقي */
  let sets = Adhkar.sets();
  if (!sets.length) { try { await Adhkar.ensure(); sets = Adhkar.sets(); } catch (e) { /* بلا بيانات */ } }
  snapshot(state, deps.goals);

  const week = windowDays(state, 0);
  const prev = windowDays(state, 7);
  const sum = (arr, k) => arr.reduce((n, d) => n + (d[k] || 0), 0);

  const prayers = sum(week, 'p');
  const adhkarDone = sum(week, 'a');
  const adhkarTotal = sets.reduce((n, s) => n + s.items.length, 0) * 7;
  const fastDays = sum(week, 'f');
  const ayat = sum(week, 'w');
  const minutes = Math.round(sum(week, 's') / 60);
  const wGoal = (state.wird && state.wird.goal) || { type: 'ayat', value: 10 };
  const goalType = wGoal.type === 'minutes' ? 'minutes' : 'ayat';
  const goalWeek = Math.max(1, (wGoal.value || 10) * 7);
  const reading = goalType === 'minutes' ? minutes : ayat;
  const quiz = quizWindow(state, week[0].key, week[6].key);
  const goalsToday = typeof deps.goals === 'function' ? deps.goals() : { done: 0, total: 10 };
  const streak = streakOf(state);

  const weekScore = week.reduce((n, d) => n + (d.g || 0), 0) / 70;
  const prevScore = prev.reduce((n, d) => n + (d.g || 0), 0) / 70;
  const prevHasData = prev.some(isActive);
  const hasData = week.some(isActive);
  let pct = null;
  if (prevHasData && prevScore > 0) pct = Math.round(((weekScore - prevScore) / prevScore) * 100);

  const delta = !prevHasData
    ? `<span class="ins-delta flat">أول أسبوع بالقياس</span>`
    : pct === null || pct === 0
      ? `<span class="ins-delta flat">مثل الأسبوع الماضي</span>`
      : pct > 0
        ? `<span class="ins-delta">${toAr(pct)}٪ أعلى من الأسبوع الماضي</span>`
        : `<span class="ins-delta flat">${toAr(Math.abs(pct))}٪ أقل من الأسبوع الماضي</span>`;

  const card = (label, value, sub, ratio) => `
      <div class="frame ins-card">
        <div class="b"><div class="l">${label}</div><div class="v">${value}</div><div class="s">${sub}</div></div>
        <div class="r">${ring(Math.max(0, Math.min(1, ratio)), 44)}</div>
      </div>`;

  const quizSub = quiz.rounds
    ? `${toAr(quiz.rounds)} ${quiz.rounds === 1 ? 'جولة' : 'جولات'} · ${toAr(quiz.total ? Math.round((quiz.correct / quiz.total) * 100) : 0)}٪ دقة`
    : 'ابدأ تحدي اليوم';

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>الإحصائيات</h1><div class="sub">آخر ٧ أيام من عبادتك</div></div>
    </div>
    <div class="page">
      <div class="ins-top"><span class="ins-period">${periodLabel(week)}</span>${delta}</div>

      <div class="frame ins-streak">
        <div class="t"><b>سلسلة الالتزام</b><small>${streak ? `${toAr(streak)} يوم متتالي` : 'ابدأ سلسلتك اليوم'}</small></div>
        <div class="ins-ringbox">${ring(Math.min(1, streak / 30), 62)}<span class="v">${toAr(streak)}</span></div>
      </div>

      <div class="ins-grid">
        ${card('الصلوات', toAr(prayers), `من ${toAr(35)} فريضة`, prayers / 35)}
        ${card('الأذكار', toAr(adhkarDone), adhkarTotal ? `من ${toAr(adhkarTotal)} ذكر` : 'ذكر', adhkarTotal ? adhkarDone / adhkarTotal : 0)}
        ${card('الورد القرآني', toAr(reading), goalType === 'minutes' ? `دقيقة · الهدف ${toAr(goalWeek)}` : `آية · الهدف ${toAr(goalWeek)}`, reading / goalWeek)}
        ${card('الصيام', toAr(fastDays), `من ${toAr(7)} أيام`, fastDays / 7)}
        ${card('المسابقات', toAr(quiz.correct), quizSub, quiz.total ? quiz.correct / quiz.total : 0)}
        ${card('إنجازات اليوم', toAr(goalsToday.done), `من ${toAr(goalsToday.total)} أهداف`, goalsToday.done / Math.max(1, goalsToday.total))}
      </div>

      <div class="ins-note">${hasData
        ? 'كل رقم من عبادتك داخل التطبيق — بلا بيانات خارجية'
        : 'ما في بيانات بعد · ابدأ من «إنجازات اليوم» وبتنبنى إحصائياتك لحالها'}</div>
    </div>`;

  decorateFrames(root);
}
