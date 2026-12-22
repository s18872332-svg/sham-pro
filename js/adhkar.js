/* SHAM PRO — adhkar */
import { $, $$, toAr, icon, toast, vibrate, openSheet, asList, sectionUnavailable } from './util.js';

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
  const done = (state.adhkar && state.adhkar.done) || {};
  if (!set) return { total: 0, completed: 0, pct: 0 };
  const items = asList(set.items);
  const total = items.length;
  const completed = items.reduce((n, it, i) => n + ((done[i] || 0) >= it.count ? 1 : 0), 0);
  return { total, completed, pct: total ? completed / total : 0 };
}

export function setsCompleted(state) {
  return asList(DATA && DATA.sets).reduce((n, s) => n + (setProgress(state, s.id).completed === asList(s.items).length ? 1 : 0), 0);
}

export function render(root, state, save, activeId = 'morning') {
  const sets = asList(DATA && DATA.sets);
  if (!sets.length) return sectionUnavailable(root, 'الأذكار', 'ما قدرنا نحمّل الأذكار', () => { loading = null; render(root, state, save); });
  const set = sets.find((s) => s.id === activeId) || sets[0];
  const items = asList(set.items);
  const prog = setProgress(state, set.id);
  const done = (state.adhkar && state.adhkar.done && state.adhkar.done[set.id]) || {};

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>الأذكار</h1>
        <div class="sub">${set.subtitle}</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="resetSet" title="إعادة">${icon('target', 18)}</button>
    </div>
    <div class="page">
      <div class="seg" id="seg">
        ${sets.map((s) => `<button data-id="${s.id}" class="${s.id === set.id ? 'on' : ''}">${String(s.title || '').replace('أذكار ', '')}</button>`).join('')}
      </div>
      <div class="progress-line"><i style="width:${Math.round(prog.pct * 100)}%"></i></div>
      <div class="center small muted" style="margin-bottom:14px">${toAr(prog.completed)} من ${toAr(prog.total)} مكتمل</div>
      <div id="dhikrList">
        ${items.map((it, i) => {
          const c = done[i] || 0;
          const isDone = c >= it.count;
          return `
          <div class="dhikr ${isDone ? 'done' : ''}" data-i="${i}" data-c="${c}" data-max="${it.count}">
            <div class="txt">${it.text}</div>
            <div class="foot">
              <span class="ref">${it.ref}${it.when ? ' · ' + it.when : ''}</span>
              <button class="counter-btn">${isDone ? icon('check', 15) : ''}<span>${toAr(c)} / ${toAr(it.count)}</span></button>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="center small muted" style="margin-top:16px">المصدر: ${DATA.source}</div>
    </div>
  `;

  $$('#seg button', root).forEach((b) => {
    b.addEventListener('click', () => render(root, state, save, b.dataset.id));
  });

  $('#resetSet', root).addEventListener('click', () => {
    state.adhkar.done[set.id] = {};
    save();
    render(root, state, save, set.id);
    toast('أُعيدت أذكار هذه المجموعة');
  });

  $$('.dhikr', root).forEach((card) => {
    card.addEventListener('click', () => {
      const i = +card.dataset.i;
      const max = +card.dataset.max;
      const store = state.adhkar.done[set.id] || (state.adhkar.done[set.id] = {});
      let c = store[i] || 0;
      if (c >= max) {
        // tapping a finished dhikr resets it
        store[i] = 0;
      } else {
        c += 1;
        store[i] = c;
        vibrate(10);
      }
      const isDone = c >= max;
      card.dataset.c = c;
      card.classList.toggle('done', isDone);
      const btn = $('.counter-btn', card);
      btn.innerHTML = `${isDone ? icon('check', 15) : ''}<span>${toAr(c)} / ${toAr(max)}</span>`;
      const p = setProgress(state, set.id);
      $('.progress-line i', root).style.width = Math.round(p.pct * 100) + '%';
      $('.page .center.small.muted', root).textContent = `${toAr(p.completed)} من ${toAr(p.total)} مكتمل`;
      save();
      if (isDone && p.completed === p.total) {
        vibrate([20, 40, 20]);
        toast(`تمّت ${set.title} — تقبّل الله`);
      }
    });
  });
}
