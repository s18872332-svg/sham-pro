/* SHAM PRO — adhkar */
import { $, $$, toAr, icon, toast, vibrate, openSheet, asList, sectionUnavailable } from './util.js';
import { t } from './i18n.js';

let DATA = null;
let loading = null;

export function ensure() {
  if (DATA) return Promise.resolve(DATA);
  if (!loading) {
    loading = fetch('data/adhkar.json')
      .then((r) => r.json())
      .then((j) => { DATA = j; return j; })
      .catch((e) => { loading = null; throw e; });
  }
  return loading;
}

export const sets = () => (DATA ? DATA.sets : []);

export function setProgress(state, setId) {
  const set = asList(DATA && DATA.sets).find((s) => s.id === setId);
  const done = (state.adhkar && state.adhkar.done && state.adhkar.done[setId]) || {};
  if (!set) return { total: 0, completed: 0, pct: 0 };
  const items = asList(set.items);
  const total = items.length;
  const completed = items.reduce((n, it, i) => n + ((done[i] || 0) >= targetFor(setId, i, it.count) ? 1 : 0), 0);
  return { total, completed, pct: total ? completed / total : 0 };
}

export function setsCompleted(state) {
  return asList(DATA && DATA.sets).reduce((n, s) => n + (setProgress(state, s.id).completed === asList(s.items).length ? 1 : 0), 0);
}

/* ── tasbih dial — design ١: mosque arch hugging the counter ── */
const DIAL_BEADS = 33;
const CIRC = 2 * Math.PI * 104;
let activeI = 0;
let activeSetId = null;
const targets = {}; // `${setId}:${i}` -> chosen target (session only)

const tKey = (setId, i) => setId + ':' + i;
const targetFor = (setId, i, own) => targets[tKey(setId, i)] || own;

/* عنوان الذكر داخل القوس: أول جملة كاملة، وبحد أقصى ثماني كلمات، بلا نقاط قطع */

/* أسماء مجموعات الأذكار وأوصافها بلغة الواجهة (نصوص الأذكار نفسها بتضل عربي) */
function setLabel(set) {
  const id = set && set.id;
  if (id === 'morning') return t('adh.morning');
  if (id === 'evening') return t('adh.evening');
  if (id === 'after') return t('adh.afterPrayer');
  return String((set && set.title) || '').replace('أذكار ', '');
}
function setSub(set) {
  const id = set && set.id;
  if (id === 'morning') return t('adh.subMorning');
  if (id === 'evening') return t('adh.subEvening');
  if (id === 'after') return t('adh.subAfter');
  return (set && set.subtitle) || '';
}

function titleOf(t) {
  const clean = String(t || '').replace(/\s+/g, ' ').trim();
  const first = (clean.split(/[،.؟!﴿\n]/)[0] || '').trim() || clean;
  const words = first.split(' ');
  if (words.length <= 8) return first;
  return words.slice(0, 8).join(' ');
}

/* لا نقاط قطع أبداً: نصغّر الخط حتى يدخل في سطرين */
function fitTitle(el) {
  if (!el) return;
  let size = 15;
  el.style.fontSize = size + 'px';
  const fits = () => {
    const lh = parseFloat(getComputedStyle(el).lineHeight) || size * 1.85;
    return el.scrollHeight <= Math.round(lh * 2) + 1;
  };
  while (size > 11.5 && !fits()) { size -= 0.5; el.style.fontSize = size + 'px'; }
}

function targetsHtml(set, items, i) {
  const own = items[i].count;
  const target = targetFor(set.id, i, own);
  const chips = Array.from(new Set([own, 33, 100])).sort((a, b) => a - b);
  return `<span class="td-targets-label">${t('adh.target')}</span>`
    + chips.map((c) => `<button class="td-chip ${c === target ? 'on' : ''}" data-t="${c}">${toAr(c)}</button>`).join('');
}

function dialHtml(set, items, i) {
  const it = items[i];
  return `
    <div class="tasbih-dial" id="tasbihDial">
      <div class="td-pattern"></div>
      <button class="td-reset" id="tdReset" title="تصفير" aria-label="تصفير"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.2v4.6h4.6"/></svg></button>
      <svg class="td-arch" viewBox="0 0 300 440" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="tdArchG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#E3CB98" stop-opacity=".9"/>
            <stop offset=".5" stop-color="#C9A96A" stop-opacity=".6"/>
            <stop offset="1" stop-color="#8E7442" stop-opacity=".3"/>
          </linearGradient>
          <linearGradient id="tdArchFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#17492F" stop-opacity=".55"/>
            <stop offset=".55" stop-color="#0E3527" stop-opacity=".35"/>
            <stop offset="1" stop-color="#0A251D" stop-opacity=".15"/>
          </linearGradient>
          <linearGradient id="tdProg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F4E3BB"/>
            <stop offset=".55" stop-color="#D5B87C"/>
            <stop offset="1" stop-color="#A98A50"/>
          </linearGradient>
        </defs>
        <path class="td-arch-fill" d="M0 440 L0 176 C0 88 54 20 150 0 C246 20 300 88 300 176 L300 440 Z"/>
        <path class="td-arch-line" d="M0 440 L0 176 C0 88 54 20 150 0 C246 20 300 88 300 176 L300 440"/>
        <path class="td-arch-line td-arch-in" d="M9 440 L9 178 C9 94 60 29 150 10 C240 29 291 94 291 178 L291 440"/>
      </svg>
      <div class="td-body">
        <div class="td-orn"><i></i><b></b><i></i></div>
        <div class="td-text" id="tdText">${titleOf(it.text)}</div>
        <div class="td-sub" id="tdSub">${t('adh.dhikrOf', { i: toAr(i + 1), n: toAr(items.length) })}</div>
        <div class="td-dial">
          <div class="td-beads" id="tdBeads"></div>
          <svg class="td-prog" viewBox="0 0 240 240">
            <circle class="td-prog-bg" cx="120" cy="120" r="104"/>
            <circle class="td-prog-fg" id="tdProgFg" cx="120" cy="120" r="104"/>
          </svg>
          <button class="td-tap" id="tdTap">
            <span class="td-count"><span class="td-num" id="tdNum">٠</span><span class="td-of" id="tdOf">/ ٣٣</span></span>
            <span class="td-hint">${t('adh.tapToCount')}</span>
          </button>
        </div>
        <div class="td-targets" id="tdTargets">${targetsHtml(set, items, i)}</div>
      </div>
    </div>`;
}

function buildBeads(root) {
  const wrap = $('#tdBeads', root);
  if (!wrap || wrap.childElementCount) return;
  const R = 120;
  for (let k = 0; k < DIAL_BEADS; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / DIAL_BEADS;
    const b = document.createElement('i');
    b.className = 'bead';
    b.style.transform = `translate(-50%,-50%) translate(${(R * Math.cos(a)).toFixed(2)}px, ${(R * Math.sin(a)).toFixed(2)}px)`;
    wrap.appendChild(b);
  }
}

function paint(root, set, items, state) {
  const store = state.adhkar.done[set.id] || {};
  const it = items[activeI];
  const own = it.count;
  const target = targetFor(set.id, activeI, own);
  const goal = target;
  const c = store[activeI] || 0;
  const pct = goal ? Math.min(1, c / goal) : 0;

  const num = $('#tdNum', root);
  if (num) num.textContent = toAr(c);
  const of = $('#tdOf', root);
  if (of) of.textContent = '/ ' + toAr(goal);
  const fg = $('#tdProgFg', root);
  if (fg) fg.style.strokeDashoffset = (CIRC * (1 - pct)).toFixed(2);
  const doneN = Math.round(pct * DIAL_BEADS);
  $$('#tdBeads .bead', root).forEach((b, k) => b.classList.toggle('done', k < doneN));

  $$('.dhikr', root).forEach((card) => {
    const i = +card.dataset.i;
    const max = targetFor(set.id, i, items[i].count);
    const cc = store[i] || 0;
    const isDone = cc >= max;
    card.classList.toggle('done', isDone);
    card.classList.toggle('active', i === activeI);
    const btn = $('.counter-btn', card);
    if (btn) btn.innerHTML = `${isDone ? icon('check', 15) : ''}<span>${toAr(cc)} / ${toAr(max)}</span>`;
  });

  const p = setProgress(state, set.id);
  const line = $('.progress-line i', root);
  if (line) line.style.width = Math.round(p.pct * 100) + '%';
  const sum = $('#setSum', root);
  if (sum) sum.textContent = t('adh.doneOf', { a: toAr(p.completed), b: toAr(p.total) });
}

function setActive(root, set, items, i) {
  activeI = i;
  const t = $('#tdText', root);
  if (t) { t.textContent = titleOf(items[i].text); fitTitle(t); }
  const sub = $('#tdSub', root);
  if (sub) sub.textContent = `الذكر ${toAr(i + 1)} من ${toAr(items.length)}`;
  const tg = $('#tdTargets', root);
  if (tg) {
    tg.innerHTML = targetsHtml(set, items, i);
    bindChips(root, set, items, null, null);
  }
}

function bindChips(root, set, items, state, save) {
  $$('#tdTargets .td-chip', root).forEach((b) => {
    b.onclick = () => {
      targets[tKey(set.id, activeI)] = +b.dataset.t;
      $$('#tdTargets .td-chip', root).forEach((x) => x.classList.toggle('on', +x.dataset.t === +b.dataset.t));
      if (state) paint(root, set, items, state);
    };
  });
}

function bump(root, set, items, state, save, i, wrap) {
  const store = state.adhkar.done[set.id] || (state.adhkar.done[set.id] = {});
  const it = items[i];
  const goal = targetFor(set.id, i, it.count);
  let c = store[i] || 0;
  if (c >= goal) {
    if (!wrap) return;      // the dial stops at its target; the card tap still clears it
    store[i] = 0;
  } else {
    c += 1;
    store[i] = c;
    vibrate(10);
  }
  activeI = i;
  paint(root, set, items, state);
  save();
  const p = setProgress(state, set.id);
  if (c >= goal && p.completed === p.total) {
    vibrate([20, 40, 20]);
    toast(t('adh.setDone', { s: setLabel(set) }));
  }
}

export function render(root, state, save, activeId = 'morning') {
  const sets = asList(DATA && DATA.sets);
  if (!sets.length) return sectionUnavailable(root, t('adh.title'), t('adh.loadFail'), () => { loading = null; render(root, state, save); });
  const set = sets.find((s) => s.id === activeId) || sets[0];
  const items = asList(set.items);
  if (!state.adhkar) state.adhkar = { done: {} };
  if (!state.adhkar.done) state.adhkar.done = {};
  const store = state.adhkar.done[set.id] || (state.adhkar.done[set.id] = {});
  const prog = setProgress(state, set.id);

  if (activeSetId !== set.id) {
    activeSetId = set.id;
    const f = items.findIndex((it, i) => (store[i] || 0) < it.count);
    activeI = f >= 0 ? f : 0;
  } else if (!(activeI >= 0 && activeI < items.length)) {
    activeI = 0;
  }

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${t('adh.title')}</h1>
        <div class="sub">${setSub(set)}</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="resetSet" title="إعادة">${icon('target', 18)}</button>
    </div>
    <div class="page">
      <div class="seg" id="seg">
        ${sets.map((s) => `<button data-id="${s.id}" class="${s.id === set.id ? 'on' : ''}">${setLabel(s)}</button>`).join('')}
      </div>
      ${dialHtml(set, items, activeI)}
      <div class="progress-line"><i style="width:${Math.round(prog.pct * 100)}%"></i></div>
      <div class="center small muted" id="setSum" style="margin-bottom:14px">${t('adh.doneOf', { a: toAr(prog.completed), b: toAr(prog.total) })}</div>
      <div id="dhikrList">
        ${items.map((it, i) => {
          const c = store[i] || 0;
          const isDone = c >= it.count;
          return `
          <div class="dhikr ${isDone ? 'done' : ''} ${i === activeI ? 'active' : ''}" data-i="${i}" data-c="${c}" data-max="${it.count}">
            <div class="txt">${it.text}</div>
            <div class="foot">
              <span class="ref">${it.ref}${it.when ? ' · ' + it.when : ''}</span>
              <button class="counter-btn">${isDone ? icon('check', 15) : ''}<span>${toAr(c)} / ${toAr(it.count)}</span></button>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="center small muted" style="margin-top:16px">${t('adh.source', { s: DATA.source })}</div>
    </div>
  `;

  $$('#seg button', root).forEach((b) => {
    b.addEventListener('click', () => render(root, state, save, b.dataset.id));
  });

  $('#resetSet', root).addEventListener('click', () => {
    state.adhkar.done[set.id] = {};
    save();
    render(root, state, save, set.id);
    toast(t('adh.resetSet'));
  });

  buildBeads(root);
  fitTitle($('#tdText', root));
  bindChips(root, set, items, state, save);

  $('#tdTap', root).addEventListener('click', () => bump(root, set, items, state, save, activeI, false));

  $('#tdReset', root).addEventListener('click', () => {
    state.adhkar.done[set.id][activeI] = 0;
    save();
    paint(root, set, items, state);
  });

  $$('.dhikr', root).forEach((card) => {
    card.addEventListener('click', () => {
      const i = +card.dataset.i;
      if (i !== activeI) setActive(root, set, items, i);
      bump(root, set, items, state, save, i, true);
    });
  });

  paint(root, set, items, state);
}
