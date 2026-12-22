/* SHAM PRO — daily Quran wird tracker */
import { $, $$, toAr, icon, ring, todayKey, saveState, toast } from './util.js';

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function day(state, key = todayKey()) {
  if (!state.wird.days[key]) state.wird.days[key] = { seen: {}, seconds: 0 };
  const d = state.wird.days[key];
  if (!d.seen) d.seen = {};
  if (!d.seconds) d.seconds = 0;
  return d;
}

export function addSeen(state, surahNo, ayahList) {
  const d = day(state);
  let added = 0;
  for (const a of ayahList) {
    const k = surahNo + ':' + a;
    if (!d.seen[k]) { d.seen[k] = 1; added++; }
  }
  return added;
}

export function addSeconds(state, sec) {
  const d = day(state);
  d.seconds += sec;
  return d.seconds;
}

export function valueFor(state, key = todayKey()) {
  const d = state.wird.days[key] || { seen: {}, seconds: 0 };
  const goal = state.wird.goal;
  if (goal.type === 'minutes') return Math.floor((d.seconds || 0) / 60);
  return Object.keys(d.seen || {}).length;
}

export function progress(state, key = todayKey()) {
  const goal = state.wird.goal;
  const value = valueFor(state, key);
  const pct = goal.value ? Math.min(1, value / goal.value) : 0;
  return { value, goal: goal.value, pct, met: value >= goal.value && goal.value > 0 };
}

export function streak(state) {
  let n = 0;
  const today = new Date();
  // today counts only when already met; otherwise the run is measured up to yesterday
  if (progress(state).met) n++;
  for (let i = 1; i < 400; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = todayKey(d);
    const goal = state.wird.goal;
    const v = valueFor(state, key);
    if (v >= goal.value && goal.value > 0) n++;
    else break;
  }
  return n;
}

export function prune(state) {
  const keys = Object.keys(state.wird.days).sort();
  while (keys.length > 60) {
    delete state.wird.days[keys.shift()];
  }
}

function last7(state) {
  const out = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = todayKey(d);
    const v = valueFor(state, key);
    out.push({
      key,
      day: d.getDate(),
      weekday: WEEKDAYS[d.getDay()],
      value: v,
      pct: state.wird.goal.value ? Math.min(1, v / state.wird.goal.value) : 0,
      isToday: i === 0,
    });
  }
  return out;
}

export function render(root, state, save, quranApi) {
  const p = progress(state);
  const st = streak(state);
  const hist = last7(state);
  const pos = state.quran.last;
  const goal = state.wird.goal;
  const unit = goal.type === 'minutes' ? 'دقيقة' : 'آية';
  const today = new Date();

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/quran" aria-label="رجوع">${icon('back', 20)}</a>
      <div>
        <h1>رحلتي مع القرآن</h1>
        <div class="sub">${WEEKDAYS[today.getDay()]} ${toAr(today.getDate())} ${MONTHS[today.getMonth()]}</div>
      </div>
      <div class="spacer"></div>
      <div class="streak-badge">${icon('star', 15)} <span>${toAr(st)}</span></div>
    </div>
    <div class="page">
      <div class="frame wird-hero">
        <div class="wird-ring">${bigRing(p.pct)}</div>
        <div class="wird-numbers">
          <div class="wird-value">${toAr(p.value)}<span> / ${toAr(p.goal)}</span></div>
          <div class="small muted">${unit} اليوم</div>
          <div class="wird-state ${p.met ? 'met' : ''}">${p.met ? 'أتممت وردك اليوم' : 'باقي ' + toAr(Math.max(0, p.goal - p.value)) + ' ' + unit}</div>
        </div>
      </div>

      <div class="section-title">تابع القراءة</div>
      ${pos ? `
      <a class="row" href="#/quran/${pos.s}">
        <span class="ico">${icon('book', 20)}</span>
        <span class="txt"><b>تابع من وين وقفت</b><small>${quranApi.nameOf(pos.s)} · الآية ${toAr(pos.a)}</small></span>
        <span class="val">${icon('chevron', 18)}</span>
      </a>` : `
      <a class="row" href="#/quran">
        <span class="ico">${icon('book', 20)}</span>
        <span class="txt"><b>ابدأ القراءة</b><small>لم تفتح المصحف بعد</small></span>
        <span class="val">${icon('chevron', 18)}</span>
      </a>`}

      <div class="section-title">هدف اليوم</div>
      <div class="frame wird-goal">
        <div class="seg" id="goalType">
          <button data-t="ayat" class="${goal.type === 'ayat' ? 'on' : ''}">آيات</button>
          <button data-t="minutes" class="${goal.type === 'minutes' ? 'on' : ''}">دقائق</button>
        </div>
        <div class="goal-stepper">
          <button class="step-btn" data-d="-1">${icon('minus', 16)}</button>
          <div class="goal-value">${toAr(goal.value)} <span>${unit}</span></div>
          <button class="step-btn" data-d="1">${icon('plus', 16)}</button>
        </div>
        <div class="small muted center" style="margin-top:6px">الهدف اليومي — يُحفظ تلقائيًا</div>
      </div>

      <div class="section-title">آخر ٧ أيام</div>
      <div class="frame hist">
        ${hist.map((h) => `
          <div class="hist-col ${h.isToday ? 'today' : ''}">
            <div class="hist-bar"><i style="height:${Math.round(h.pct * 100)}%"></i></div>
            <div class="hist-num">${toAr(h.value)}</div>
            <div class="hist-day">${h.isToday ? 'اليوم' : toAr(h.day)}</div>
          </div>`).join('')}
      </div>
      <div class="center small muted" style="margin-top:14px">يُحسب من الآيات التي تقرأها فعليًا في المصحف</div>
    </div>
  `;

  $$('#goalType button', root).forEach((b) => b.addEventListener('click', () => {
    state.wird.goal.type = b.dataset.t;
    state.wird.goal.value = b.dataset.t === 'minutes' ? 10 : 10;
    save();
    render(root, state, save, quranApi);
  }));

  $$('.step-btn', root).forEach((b) => b.addEventListener('click', () => {
    const step = state.wird.goal.type === 'minutes' ? 5 : 5;
    const next = Math.max(5, Math.min(300, state.wird.goal.value + (+b.dataset.d) * step));
    state.wird.goal.value = next;
    save();
    render(root, state, save, quranApi);
  }));
}

function bigRing(pct) {
  const r = 62;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, pct)));
  return `<svg viewBox="0 0 150 150" width="150" height="150">
    <defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style="stop-color:var(--ring-a)"/><stop offset=".5" style="stop-color:var(--ring-b)"/><stop offset="1" style="stop-color:var(--ring-c)"/>
    </linearGradient></defs>
    <circle cx="75" cy="75" r="${r}" fill="none" style="stroke:var(--ring-track)" stroke-width="5"/>
    <circle cx="75" cy="75" r="${r}" fill="none" stroke="url(#wg)" stroke-width="5" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 75 75)"/>
    <circle cx="75" cy="75" r="52" fill="none" style="stroke:var(--ring-inner)"/>
  </svg>`;
}
