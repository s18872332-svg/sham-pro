/* SHAM PRO — التذكيرات: وقت أو مكان، مرة أو متكررة */
import { $, $$, toAr, icon, todayKey, toast, openSheet, closeSheet, decorateFrames, pad2 } from './util.js';

const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const DAY_LETTER = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']; // الأحد … السبت
const BEFORE = [0, 5, 10, 15, 30, 60];
const RADII = [200, 500, 1000];
const uid = () => 'r-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ------------------------------------------------------------------ */
/* الحالة                                                             */
/* ------------------------------------------------------------------ */
export function items(state) {
  if (!state.reminders || typeof state.reminders !== 'object') state.reminders = { items: [] };
  if (!Array.isArray(state.reminders.items)) state.reminders.items = [];
  return state.reminders.items;
}

export function normalize(it) {
  const o = Object.assign({
    id: uid(), title: '', time: '21:00', repeat: 'daily', days: [], before: 10,
    on: true, place: null, created: Date.now(),
  }, it || {});
  o.days = Array.isArray(o.days) ? o.days.filter((d) => d >= 0 && d <= 6) : [];
  o.before = BEFORE.includes(+o.before) ? +o.before : 10;
  o.repeat = ['once', 'daily', 'days'].includes(o.repeat) ? o.repeat : 'daily';
  if (o.place) {
    o.place = Object.assign({ mode: 'arrive', label: '', radius: 200 }, o.place);
    if (!RADII.includes(+o.place.radius)) o.place.radius = 200;
    o.place.mode = o.place.mode === 'leave' ? 'leave' : 'arrive';
  }
  return o;
}

const parseTime = (t) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ''));
  if (!m) return { h: 21, m: 0 };
  return { h: Math.min(23, +m[1]), m: Math.min(59, +m[2]) };
};

/* الوقت بأرقام عربية-هندية و٢٤ ساعة: ٢١:٠٠ */
export const timeLabel = (t) => {
  const { h, m } = parseTime(t);
  return `${toAr(pad2(h))}:${toAr(pad2(m))}`;
};

const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const minuteOptions = (m) => {
  const set = MINUTES.includes(m) ? MINUTES : MINUTES.concat(m).sort((a, b) => a - b);
  return set.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${toAr(pad2(x))}</option>`).join('');
};
const hourOptions = (h) => Array.from({ length: 24 }, (_, i) =>
  `<option value="${i}" ${i === h ? 'selected' : ''}>${toAr(pad2(i))}</option>`).join('');

export function repeatLabel(it) {
  if (it.place) return it.place.mode === 'leave' ? 'حسب المكان · لما أطلع' : 'حسب المكان · لما أوصل';
  if (it.repeat === 'once') return 'مرة واحدة';
  if (it.repeat === 'daily') return 'كل يوم';
  const d = (it.days || []).slice().sort();
  if (!d.length) return 'أيام محددة';
  if (d.length === 7) return 'كل يوم';
  return d.map((x) => DAY_NAMES[x]).join(' · ');
}

/* أقرب موعد قادم للتذكير (بلا المكان) */
export function nextFire(it, now = new Date()) {
  if (!it || !it.on || it.place) return null;
  const { h, m } = parseTime(it.time);
  for (let i = 0; i < 8; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m, 0, 0);
    if (d.getTime() <= now.getTime()) continue;
    if (it.repeat === 'daily') return d;
    if (it.repeat === 'once') return d;
    if (it.repeat === 'days' && (it.days || []).includes(d.getDay())) return d;
  }
  return null;
}

export function nextOf(state) {
  const now = new Date();
  let best = null;
  for (const it of items(state)) {
    const d = nextFire(it, now);
    if (d && (!best || d < best.at)) best = { at: d, it };
  }
  return best;
}

/* أحداث الويب (متصفح/PWA) — نفس مسار تنبيهات التطبيق */
export function events(state, now = new Date()) {
  const out = [];
  for (const it of items(state)) {
    if (!it.on || it.place) continue;
    const { h, m } = parseTime(it.time);
    for (let i = 0; i < 2; i++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m, 0, 0);
      if (day.getTime() <= now.getTime()) continue;
      if (it.repeat === 'days' && !(it.days || []).includes(day.getDay())) continue;
      out.push({
        key: `user-${it.id}-${todayKey(day)}`,
        at: day,
        title: it.title || 'تذكير',
        body: repeatLabel(it),
        kind: 'user',
        id: it.id,
      });
      /* تنبيه ما قبل الوقت — حدث لحاله حتى يمرق بنفس المسار */
      if (it.before) {
        const pre = new Date(day.getTime() - it.before * 60000);
        if (pre.getTime() > now.getTime()) {
          out.push({
            key: `userpre-${it.id}-${todayKey(day)}`,
            at: pre,
            title: `بعد ${toAr(it.before)} دقيقة: ${it.title || 'تذكير'}`,
            body: timeLabel(it.time),
            kind: 'user',
            id: it.id,
          });
        }
      }
      if (it.repeat === 'once') break;
    }
  }
  return out;
}

/* إضافة تذكير برمجياً (من المساعد مثلاً) */
export function addItem(state, save, rec) {
  const list = items(state);
  const it = normalize(Object.assign({ id: uid() }, rec || {}));
  list.push(it);
  if (typeof save === 'function') save();
  return it;
}

/* بعد ما ينضرب تذكير «مرة واحدة» بينطفي */
export function markFired(state, id) {
  const it = items(state).find((x) => x.id === id);
  if (it && it.repeat === 'once') { it.on = false; return true; }
  return false;
}

/* ------------------------------------------------------------------ */
/* الجسر الأصلي                                                        */
/* ------------------------------------------------------------------ */
const native = () => {
  try { return [window.ShamNative, window.ShamPro].find((x) => x && typeof x === 'object') || null; } catch (e) { return null; }
};

export function push(state) {
  const n = native();
  if (!n || typeof n.setReminders !== 'function') return false;
  try {
    n.setReminders(JSON.stringify({
      version: 1,
      items: items(state).filter((it) => it.on).map((it) => ({
        id: it.id, title: it.title, time: it.time, repeat: it.repeat, days: it.days,
        before: it.before, place: it.place,
      })),
    }));
    return true;
  } catch (e) { return false; }
}

export function placePermission() {
  const n = native();
  try {
    if (n && typeof n.locationPermission === 'function') {
      const v = n.locationPermission();
      if (typeof v === 'boolean') return v ? 'granted' : 'denied';
      const s = String(v || '');
      if (s === 'granted' || s === 'denied' || s === 'prompt') return s;
    }
  } catch (e) { /* bridge optional */ }
  return 'unknown';
}

export function askPlacePermission() {
  const n = native();
  try {
    if (n && typeof n.requestLocationPermission === 'function') { n.requestLocationPermission(); return 'native'; }
  } catch (e) { /* bridge optional */ }
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(() => {}, () => {}, { timeout: 8000 });
    return 'browser';
  }
  return 'none';
}

const canPlace = () => {
  const n = native();
  return !!(n && typeof n.setReminders === 'function');
};

/* ------------------------------------------------------------------ */
/* الشاشة                                                             */
/* ------------------------------------------------------------------ */
export function render(root, state, save, deps = {}) {
  /* الترتيب: الأقرب أولاً، وتذكيرات المكان بآخر القائمة */
  const now0 = new Date();
  const list = items(state).slice().sort((a, b) => {
    const ta = a.place ? Infinity : (nextFire(a, now0) || new Date(8.64e15)).getTime();
    const tb = b.place ? Infinity : (nextFire(b, now0) || new Date(8.64e15)).getTime();
    return ta - tb;
  });
  const on = list.filter((x) => x.on).length;
  const next = nextOf(state);
  const sys = typeof deps.systemReminders === 'function' ? deps.systemReminders() : [];
  const perm = placePermission();
  const hasPlace = list.some((x) => x.place);

  const card = (it) => `
      <div class="frame rm-card" data-id="${it.id}">
        <span class="rm-ico">${icon(it.place ? 'pin' : 'bell', 17)}</span>
        <div class="rm-t">
          <b>${esc(it.title || 'تذكير')}</b>
          <small>${esc(repeatLabel(it))}${!it.place && it.before ? ` · قبلها ${toAr(it.before)} د` : ''}</small>
        </div>
        ${it.place ? '<span class="rm-time rm-place">مكان</span>' : `<span class="rm-time">${timeLabel(it.time)}</span>`}
        <span class="rm-sw ${it.on ? 'on' : ''}" data-sw="1" role="switch" aria-checked="${it.on}"><i></i></span>
      </div>`;

  const sysCard = (s) => `
      <a class="frame rm-card rm-sys" href="${s.href || '#/more'}">
        <span class="rm-ico">${icon(s.ico || 'bell', 17)}</span>
        <div class="rm-t"><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></div>
        <span class="rm-chip">نظام</span>
      </a>`;

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>التذكيرات</h1><div class="sub">تذكيرك الذكي · وقت أو مكان</div></div>
      <div class="spacer"></div>
      <button class="icon-btn" id="rmAdd" aria-label="تذكير جديد">${icon('plus', 18)}</button>
    </div>
    <div class="page">
      <div class="rm-chips">
        <span class="rm-chip-g">${toAr(list.length)} تذكيرات · ${toAr(on)} مفعّلة</span>
        ${next ? `<span class="rm-chip-g">التالي ${timeLabel(next.it.time)}</span>` : ''}
      </div>

      ${list.length === 0 ? `
        <div class="empty">${icon('bell', 28)}
          <div style="margin-top:10px">ما في تذكيرات بعد<br><span class="small">أضف تذكيرًا بوقت أو بمكان</span></div>
        </div>` : list.map(card).join('')}

      <button class="btn solid rm-add" id="rmAdd2">${icon('plus', 17)} تذكير جديد</button>

      ${sys.length ? `<div class="section-title">تذكيرات النظام</div>${sys.map(sysCard).join('')}
        <div class="rm-note">هاي مرتبطة بالنظام — بتنظّمها من شاشتها (الأذكار · الورد · تنبيهات الصلاة · المناسبات) وما بتنحذف من هون.</div>` : ''}

      ${hasPlace && !canPlace() ? `<div class="rm-note rm-warn">التذكيرات حسب المكان بتشتغل جوّا التطبيق (تحتاج الجدولة الأصلية).</div>` : ''}
      ${hasPlace && perm === 'denied' ? `<div class="rm-note rm-warn">بدك تسمح بالموقع حتى تشتغل التذكيرات المكانية.
        <button class="btn rm-perm" id="rmPerm">السماح بالموقع</button></div>` : ''}
    </div>`;

  decorateFrames(root);

  const openNew = () => openEditor(state, save, null, () => render(root, state, save, deps), deps);
  $('#rmAdd', root).addEventListener('click', openNew);
  $('#rmAdd2', root).addEventListener('click', openNew);
  const permBtn = $('#rmPerm', root);
  if (permBtn) permBtn.addEventListener('click', () => {
    askPlacePermission();
    toast('سماح الموقع من إعدادات الجوال', 2600);
    setTimeout(() => render(root, state, save, deps), 1200);
  });

  $$('.rm-card[data-id]', root).forEach((el) => {
    const id = el.dataset.id;
    el.addEventListener('click', (e) => {
      const it = items(state).find((x) => x.id === id);
      if (!it) return;
      if (e.target.closest('[data-sw]')) {
        it.on = !it.on;
        save();
        push(state);
        if (deps.reschedule) deps.reschedule();
        render(root, state, save, deps);
        toast(it.on ? 'التذكير مفعّل' : 'التذكير موقوف');
        return;
      }
      openEditor(state, save, id, () => render(root, state, save, deps), deps);
    });
  });
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ------------------------------------------------------------------ */
/* ورقة التحرير                                                        */
/* ------------------------------------------------------------------ */
export function openEditor(state, save, id, refresh, deps = {}) {
  const list = items(state);
  const existing = id ? list.find((x) => x.id === id) : null;
  const it = normalize(existing || { id: uid(), title: '', time: '21:00' });
  const isNew = !existing;
  const home = (state.location && state.location.city) || 'مكاني';

  const body = `
    <label class="field"><span>العنوان</span>
      <input id="rmTitle" type="text" value="${esc(it.title)}" placeholder="مثال: ذكرني بورد القرآن" />
    </label>
    <div class="field"><span>الوقت</span>
      <div class="rm-time-row">
        <select id="rmHour" class="rm-sel">${hourOptions(parseTime(it.time).h)}</select>
        <span class="rm-colon">:</span>
        <select id="rmMin" class="rm-sel">${minuteOptions(parseTime(it.time).m)}</select>
      </div>
    </div>
    <div class="field"><span>تنبيه قبل الوقت</span>
      <div class="seg rm-before" id="rmBefore">${BEFORE.map((b) => `<button data-b="${b}" class="${it.before === b ? 'on' : ''}">${b ? toAr(b) : 'بدون'}</button>`).join('')}</div>
    </div>
    <div class="field"><span>التكرار</span>
      <div class="seg" id="rmRepeat">
        <button data-r="once" class="${it.repeat === 'once' ? 'on' : ''}">مرة</button>
        <button data-r="daily" class="${it.repeat === 'daily' ? 'on' : ''}">يومي</button>
        <button data-r="days" class="${it.repeat === 'days' ? 'on' : ''}">أيام محددة</button>
      </div>
    </div>
    <div id="rmDays" class="rm-days ${it.repeat === 'days' ? '' : 'hidden'}">
      ${DAY_LETTER.map((l, i) => `<button data-d="${i}" class="${(it.days || []).includes(i) ? 'on' : ''}">${l}</button>`).join('')}
    </div>
    <div class="field"><span>حسب المكان</span>
      <div class="rm-place-row">
        <span class="rm-sw ${it.place ? 'on' : ''}" id="rmPlaceSw"><i></i></span>
        <span class="small muted">${it.place ? 'مفعّل' : 'وقت فقط'}</span>
      </div>
    </div>
    <div id="rmPlaceBox" class="${it.place ? '' : 'hidden'}">
      <div class="field"><span>نوع التذكير</span>
        <div class="seg" id="rmPlaceMode">
          <button data-m="arrive" class="${it.place && it.place.mode === 'arrive' ? 'on' : ''}">لما أوصل</button>
          <button data-m="leave" class="${it.place && it.place.mode === 'leave' ? 'on' : ''}">لما أطلع</button>
        </div>
      </div>
      <label class="field"><span>المكان</span>
        <input id="rmPlaceLabel" type="text" value="${esc((it.place && it.place.label) || home)}" placeholder="اسم المكان" />
      </label>
      <div class="field"><span>دائرة المكان</span>
        <div class="seg" id="rmRadius">${RADII.map((r) => `<button data-r="${r}" class="${(it.place && +it.place.radius === r) ? 'on' : ''}">${toAr(r)} م</button>`).join('')}</div>
      </div>
    </div>
    <div class="rm-actions">
      ${isNew ? '' : '<button class="btn rm-del" id="rmDel">حذف</button>'}
      <button class="btn solid" id="rmSave">حفظ التذكير</button>
    </div>`;

  openSheet(isNew ? 'تذكير جديد' : 'تعديل التذكير', body, (sheet, close) => {
    let repeat = it.repeat;
    let days = (it.days || []).slice();
    let before = it.before;
    let place = it.place ? { ...it.place } : null;
    let radius = place ? +place.radius : 200;

    const paintDays = () => {
      const box = $('#rmDays', sheet);
      if (box) box.classList.toggle('hidden', repeat !== 'days');
      $$('#rmDays button', sheet).forEach((b) => b.classList.toggle('on', days.includes(+b.dataset.d)));
    };

    $$('#rmRepeat button', sheet).forEach((b) => b.addEventListener('click', () => {
      repeat = b.dataset.r;
      $$('#rmRepeat button', sheet).forEach((x) => x.classList.toggle('on', x === b));
      paintDays();
    }));
    $$('#rmDays button', sheet).forEach((b) => b.addEventListener('click', () => {
      const d = +b.dataset.d;
      days = days.includes(d) ? days.filter((x) => x !== d) : days.concat(d);
      paintDays();
    }));
    $$('#rmBefore button', sheet).forEach((b) => b.addEventListener('click', () => {
      before = +b.dataset.b;
      $$('#rmBefore button', sheet).forEach((x) => x.classList.toggle('on', x === b));
    }));
    const sw = $('#rmPlaceSw', sheet);
    if (sw) sw.addEventListener('click', () => {
      place = place ? null : { mode: 'arrive', label: home, radius };
      sw.classList.toggle('on', !!place);
      const box = $('#rmPlaceBox', sheet);
      if (box) box.classList.toggle('hidden', !place);
      const lbl = sw.parentElement.querySelector('.small');
      if (lbl) lbl.textContent = place ? 'مفعّل' : 'وقت فقط';
    });
    $$('#rmPlaceMode button', sheet).forEach((b) => b.addEventListener('click', () => {
      if (place) place.mode = b.dataset.m;
      $$('#rmPlaceMode button', sheet).forEach((x) => x.classList.toggle('on', x === b));
    }));
    $$('#rmRadius button', sheet).forEach((b) => b.addEventListener('click', () => {
      radius = +b.dataset.r;
      if (place) place.radius = radius;
      $$('#rmRadius button', sheet).forEach((x) => x.classList.toggle('on', x === b));
    }));

    $('#rmSave', sheet).addEventListener('click', () => {
      const title = ($('#rmTitle', sheet).value || '').trim();
      if (!title) { toast('اكتب عنوان التذكير'); return; }
      if (repeat === 'days' && !days.length) { toast('اختر يومًا واحدًا على الأقل'); return; }
      const hh = +($('#rmHour', sheet) || {}).value;
      const mm = +($('#rmMin', sheet) || {}).value;
      const time = (Number.isFinite(hh) && Number.isFinite(mm)) ? `${pad2(hh)}:${pad2(mm)}` : it.time;
      const label = ($('#rmPlaceLabel', sheet) || {}).value;
      if (place) {
        place.label = (label || home).trim();
        place.radius = radius;
        const loc = state.location || {};
        if (loc.lat != null) { place.lat = loc.lat; place.lng = loc.lng; }
      }
      const rec = normalize({
        ...it, title, time, repeat, days: repeat === 'days' ? days : [], before,
        place: place || null,
      });
      const i = list.findIndex((x) => x.id === rec.id);
      if (i >= 0) list[i] = rec; else list.push(rec);
      save();
      push(state);
      if (deps.reschedule) deps.reschedule();
      close();
      refresh();
      toast(isNew ? 'انضاف التذكير' : 'انحفظ التعديل');
    });

    const del = $('#rmDel', sheet);
    if (del) del.addEventListener('click', () => {
      const i = list.findIndex((x) => x.id === it.id);
      if (i >= 0) list.splice(i, 1);
      save();
      push(state);
      if (deps.reschedule) deps.reschedule();
      close();
      refresh();
      toast('انحذف التذكير');
    });
  });
}
