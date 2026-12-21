/* SHAM PRO — organizer: notes, dated items and reminders */
import { $, $$, toAr, icon, toast, openSheet, closeSheet, todayKey } from './util.js';
import { PRAYER_NAMES } from './prayer.js';

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const items = (state) => state.organizer.items;

const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function parseDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function dayKey(d) {
  return todayKey(d);
}

export function describeTime(item) {
  const t = item.time || { kind: 'none' };
  if (t.kind === 'clock') {
    return toAr(`${String(t.hh).padStart(2, '0')}:${String(t.mm).padStart(2, '0')}`);
  }
  if (t.kind === 'prayer') {
    const off = t.offset || 0;
    const name = PRAYER_NAMES[t.prayer] || '';
    if (!off) return `مع ${name}`;
    return `${off > 0 ? 'بعد' : 'قبل'} ${name} بـ${toAr(Math.abs(off))} د`;
  }
  return '';
}

export function describeDate(item) {
  if (!item.date) return item.time && item.time.kind !== 'none' ? 'بدون تاريخ' : 'ملاحظة';
  const d = parseDay(item.date);
  const today = new Date();
  const diff = Math.round((parseDay(item.date) - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  const base = `${WEEKDAYS[d.getDay()]} ${toAr(d.getDate())} ${MONTHS[d.getMonth()]}`;
  if (diff === 0) return 'اليوم · ' + base;
  if (diff === 1) return 'غدًا · ' + base;
  if (diff === -1) return 'أمس · ' + base;
  return base;
}

/* when should this item's reminder fire? searches today and the next 7 days */
export function reminderDate(item, timesForDate, from = new Date()) {
  if (!item.time || item.time.kind === 'none' || item.done) return null;
  const start = item.date ? parseDay(item.date) : new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 8; i++) {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    let at = null;
    if (item.time.kind === 'clock') {
      at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), item.time.hh, item.time.mm, 0, 0);
    } else {
      const t = timesForDate(day);
      const base = t[item.time.prayer];
      if (base == null) continue;
      at = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      at.setTime(at.getTime() + (base + (item.time.offset || 0) / 60) * 3600 * 1000);
    }
    if (at && at > from) return at;
    if (item.date) break; // a dated item does not repeat
  }
  return null;
}

export function render(root, state, save) {
  const list = items(state).slice().sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const ad = a.date || '9999-99-99';
    const bd = b.date || '9999-99-99';
    if (ad !== bd) return ad < bd ? -1 : 1;
    return (b.created || 0) - (a.created || 0);
  });

  const today = dayKey(new Date());
  const tomorrow = dayKey(new Date(Date.now() + 86400000));
  const groups = { today: [], tomorrow: [], later: [], notes: [], done: [] };
  for (const it of list) {
    if (it.done) groups.done.push(it);
    else if (!it.date) groups.notes.push(it);
    else if (it.date === today) groups.today.push(it);
    else if (it.date === tomorrow) groups.tomorrow.push(it);
    else groups.later.push(it);
  }

  const row = (it) => `
    <div class="org-item ${it.done ? 'done' : ''}" data-id="${it.id}">
      <button class="org-check" data-check="${it.id}" aria-label="تم">${it.done ? icon('check', 14) : ''}</button>
      <div class="org-main">
        <b>${escapeHtml(it.title)}</b>
        <small>${[describeDate(it), describeTime(it)].filter(Boolean).join(' · ')}</small>
      </div>
      <span class="org-chev">${icon('chevron', 16)}</span>
    </div>`;

  const section = (title, arr) => arr.length ? `
    <div class="section-title">${title}</div>
    ${arr.map(row).join('')}` : '';

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>المنظم</h1>
        <div class="sub">ملاحظات ومواعيد وتذكيرات</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn" id="orgAdd" aria-label="إضافة">${icon('plus', 20)}</button>
    </div>
    <div class="page">
      ${list.length === 0 ? `
        <div class="empty">
          ${icon('star', 28)}
          <div style="margin-top:10px">لا شيء بعد — أضف ملاحظة أو موعدًا<br><span class="small">يمكنك ربط التذكير بوقت الصلاة</span></div>
        </div>` : ''}
      ${section('اليوم', groups.today)}
      ${section('غدًا', groups.tomorrow)}
      ${section('لاحقًا', groups.later)}
      ${section('ملاحظات', groups.notes)}
      ${section('منتهية', groups.done)}
    </div>
  `;

  $('#orgAdd', root).addEventListener('click', () => openEditor(state, save, null, () => render(root, state, save)));

  $$('.org-item', root).forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.dataset.id;
      if (e.target.closest('[data-check]')) {
        const it = items(state).find((x) => x.id === id);
        if (!it) return;
        it.done = !it.done;
        save();
        render(root, state, save);
        if (it.done) toast('تم');
        return;
      }
      openEditor(state, save, id, () => render(root, state, save));
    });
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function openEditor(state, save, id, refresh) {
  const existing = id ? items(state).find((x) => x.id === id) : null;
  const it = existing || {
    id: uid(),
    title: '',
    note: '',
    date: todayKey(),
    time: { kind: 'none' },
    done: false,
    created: Date.now(),
  };
  const t = it.time || { kind: 'none' };
  const dateVal = it.date || '';

  const body = `
    <label class="field"><span>العنوان</span>
      <input id="fTitle" type="text" value="${escapeHtml(it.title)}" placeholder="مثال: موعد الدكتور" />
    </label>
    <label class="field"><span>ملاحظة (اختياري)</span>
      <textarea id="fNote" rows="2" placeholder="تفاصيل إضافية">${escapeHtml(it.note || '')}</textarea>
    </label>
    <label class="field"><span>التاريخ</span>
      <input id="fDate" type="date" value="${dateVal}" />
    </label>
    <div class="field"><span>التذكير</span>
      <div class="seg" id="fKind">
        <button data-k="none" class="${t.kind === 'none' ? 'on' : ''}">بدون</button>
        <button data-k="clock" class="${t.kind === 'clock' ? 'on' : ''}">وقت محدد</button>
        <button data-k="prayer" class="${t.kind === 'prayer' ? 'on' : ''}">مع الصلاة</button>
      </div>
    </div>
    <div id="clockBox" class="${t.kind === 'clock' ? '' : 'hidden'}">
      <label class="field"><span>الساعة</span>
        <input id="fTime" type="time" value="${t.kind === 'clock' ? `${String(t.hh).padStart(2, '0')}:${String(t.mm).padStart(2, '0')}` : '09:00'}" />
      </label>
    </div>
    <div id="prayerBox" class="${t.kind === 'prayer' ? '' : 'hidden'}">
      <label class="field"><span>الصلاة</span>
        <select id="fPrayer">
          ${['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => `<option value="${k}" ${t.prayer === k ? 'selected' : ''}>${PRAYER_NAMES[k]}</option>`).join('')}
        </select>
      </label>
      <label class="field"><span>الفرق بالدقائق</span>
        <select id="fOffset">
          ${[-30, -15, -10, 0, 10, 15, 30, 45, 60].map((v) => `<option value="${v}" ${(t.offset || 0) === v ? 'selected' : ''}>${v === 0 ? 'مع الأذان' : v > 0 ? 'بعد ' + v + ' دقيقة' : 'قبل ' + Math.abs(v) + ' دقيقة'}</option>`).join('')}
        </select>
      </label>
    </div>
    <div style="display:flex;gap:10px;margin-top:16px">
      <button class="btn solid" id="fSave" style="flex:1">حفظ</button>
      ${existing ? `<button class="btn" id="fDelete" style="border-color:rgba(220,120,110,.5);color:#E8A9A2">حذف</button>` : ''}
    </div>
  `;

  openSheet(existing ? 'تعديل' : 'إضافة', body, (sheet, close) => {
    let kind = t.kind || 'none';
    $$('#fKind button', sheet).forEach((b) => b.addEventListener('click', () => {
      kind = b.dataset.k;
      $$('#fKind button', sheet).forEach((x) => x.classList.toggle('on', x === b));
      $('#clockBox', sheet).classList.toggle('hidden', kind !== 'clock');
      $('#prayerBox', sheet).classList.toggle('hidden', kind !== 'prayer');
    }));

    $('#fSave', sheet).addEventListener('click', () => {
      const title = $('#fTitle', sheet).value.trim();
      if (!title) { toast('اكتب عنوانًا'); return; }
      it.title = title;
      it.note = $('#fNote', sheet).value.trim();
      it.date = $('#fDate', sheet).value || '';
      if (kind === 'clock') {
        const v = $('#fTime', sheet).value || '09:00';
        const [hh, mm] = v.split(':').map(Number);
        it.time = { kind: 'clock', hh, mm };
      } else if (kind === 'prayer') {
        it.time = { kind: 'prayer', prayer: $('#fPrayer', sheet).value, offset: +$('#fOffset', sheet).value };
      } else {
        it.time = { kind: 'none' };
      }
      if (!existing) items(state).push(it);
      save();
      close();
      refresh && refresh();
      toast(existing ? 'تم التعديل' : 'تمت الإضافة');
    });

    if (existing) {
      $('#fDelete', sheet).addEventListener('click', () => {
        state.organizer.items = items(state).filter((x) => x.id !== it.id);
        save();
        close();
        refresh && refresh();
        toast('تم الحذف');
      });
    }
  });
}
