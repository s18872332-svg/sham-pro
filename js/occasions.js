/* SHAM PRO — مركز المناسبات الإسلامية: تقويم هجري، عدّاد، وتذكيرات */
import { $, $$, icon, toAr, toast } from './util.js';
import * as Fasting from './fasting.js';

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس',
  'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/* كل التواريخ هجرية ثابتة، وبتنحسب بنفس دالة التقويم اللي بيستعملها تقويم الصيام */
const OCC = [
  {
    id: 'ramadan', m: 9, d: 1, name: 'بداية رمضان', ico: 'crescent',
    what: 'أول يوم من شهر رمضان، شهر الصيام والقرآن.',
    rec: 'الصيام من الفجر للمغرب، وقيام الليل، والإكثار من تلاوة القرآن.',
  },
  {
    id: 'last-ten', m: 9, d: 21, name: 'العشر الأواخر', ico: 'star',
    what: 'العشر الأيام الأخيرة من رمضان، وفيها ليلة القدر.',
    rec: 'شدّ الاجتهاد في القيام والذكر والاعتكاف، وإحياء الليل.',
  },
  {
    id: 'qadr', m: 9, d: 27, name: 'ليلة القدر', ico: 'star',
    what: 'الليلة المرجّحة عند أكثر العلماء: ليلة السابع والعشرين من رمضان.',
    rec: 'قيامها إيمانًا واحتسابًا، والدعاء: «اللهم إنك عفوٌّ تحبّ العفو فاعفُ عنّي».',
  },
  {
    id: 'eid-fitr', m: 10, d: 1, name: 'عيد الفطر', ico: 'crescent',
    what: 'أول أيام شوال، ونهاية صيام رمضان.',
    rec: 'إخراج زكاة الفطر قبل صلاة العيد، وصلاة العيد، والتكبير.',
  },
  {
    id: 'six-shawwal', m: 10, d: 2, name: 'ستة من شوال', ico: 'crescent',
    what: 'بداية أيام صيام الستّ من شوال بعد يوم العيد.',
    rec: 'صيام ستة أيام من شوال بعد الفطر، منفّلةً لا متتابعة بالضرورة.',
  },
  {
    id: 'ten-dhulhijja', m: 12, d: 1, name: 'عشر ذي الحجة', ico: 'star',
    what: 'أول عشر أيام من ذي الحجة، وهي أفضل أيام السنة للعمل الصالح.',
    rec: 'الإكثار من التكبير والتهليل والذكر، والصيام في التسع الأول لغير الحاج.',
  },
  {
    id: 'arafah', m: 12, d: 9, name: 'يوم عرفة', ico: 'crescent',
    what: 'اليوم التاسع من ذي الحجة، ويقف فيه الحجاج على جبل عرفة.',
    rec: 'صيامه لغير الحاج يكفّر سنتين: ماضية وباقية.',
  },
  {
    id: 'adha', m: 12, d: 10, name: 'عيد الأضحى', ico: 'crescent',
    what: 'اليوم العاشر من ذي الحجة، يوم النحر.',
    rec: 'صلاة العيد، والأضحية بعد الصلاة، والتكبير.',
  },
  {
    id: 'tasua', m: 1, d: 9, name: 'تاسوعاء', ico: 'crescent',
    what: 'اليوم التاسع من محرم.',
    rec: 'صيامه مع عاشوراء، مخالفةً لأهل الكتاب.',
  },
  {
    id: 'ashura', m: 1, d: 10, name: 'عاشوراء', ico: 'crescent',
    what: 'اليوم العاشر من محرم.',
    rec: 'صيامه يكفّر السنة الماضية.',
  },
  {
    id: 'newyear', m: 1, d: 1, name: 'رأس السنة الهجرية', ico: 'star',
    what: 'أول يوم من محرم، وبداية عام هجري جديد.',
    rec: 'مراجعة العام ومحاسبة النفس؛ ولا صيام مخصّص فيه.',
  },
];

/* ---------- الحالة ---------- */
export function occState(state) {
  if (!state.occasions || typeof state.occasions !== 'object') state.occasions = {};
  const o = state.occasions;
  if (!o.on || typeof o.on !== 'object') o.on = {};
  if (!/^\d{2}:\d{2}$/.test(o.beforeTime || '')) o.beforeTime = '20:00';
  if (!/^\d{2}:\d{2}$/.test(o.dayTime || '')) o.dayTime = '09:00';
  return o;
}

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayDiff = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / 86400000);

const hijriLine = (y, m, d) => `${toAr(d)} ${HIJRI_MONTHS[m - 1]} ${toAr(y)}هـ`;
const gregLine = (date) => `${toAr(date.getDate())} ${GREG_MONTHS[date.getMonth()]} ${toAr(date.getFullYear())}`;

/* تحويل هجري → ميلادي لأي شهر، من نفس مصدر التقويم (أم القرى عبر Intl)
   — بحث ثنائي على الأيام، والنتيجة مطابقة دائمًا لِما يحسبه تقويم الصيام */
const BASE = new Date(2000, 0, 1);
const dayAt = (n) => new Date(BASE.getFullYear(), BASE.getMonth(), BASE.getDate() + n);
const hVal = (n) => { const h = Fasting.hijri(dayAt(n)); return h.y * 10000 + h.m * 100 + h.d; };
const gCache = new Map();

export function gregorianFor(y, m, d) {
  const key = `${y}-${m}-${d}`;
  if (gCache.has(key)) return gCache.get(key);
  const target = y * 10000 + m * 100 + d;
  let lo = 0;
  let hi = 365 * 160; /* حتى سنة ٢١٦٠م — أوسع من أي حاجة */
  if (hVal(lo) > target || hVal(hi) < target) { gCache.set(key, null); return null; }
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (hVal(mid) < target) lo = mid + 1;
    else hi = mid;
  }
  const out = hVal(lo) === target ? dayAt(lo) : null;
  gCache.set(key, out);
  return out;
}

/* أقرب موعد قادم لكل مناسبة (السنة الحالية أو القادمة) */
function nextFor(o, now) {
  const h = Fasting.hijri(now);
  for (const y of [h.y, h.y + 1]) {
    const date = gregorianFor(y, o.m, o.d);
    if (!date) continue;
    const days = dayDiff(date, now);
    if (days >= 0) return { y, date, days };
  }
  return null;
}

export function list(state, now = new Date()) {
  return OCC.map((o) => {
    const nx = nextFor(o, now);
    return nx ? { ...o, ...nx, hijri: hijriLine(nx.y, o.m, o.d), greg: gregLine(nx.date) } : null;
  }).filter(Boolean).sort((a, b) => a.days - b.days);
}

export function nextOne(state, now = new Date()) {
  return list(state, now)[0] || null;
}

/* سطر قصير لصفّ «المزيد» */
export function nextLine(state, now = new Date()) {
  const n = nextOne(state, now);
  if (!n) return 'التقويم الهجري';
  if (n.days === 0) return `اليوم ${n.name}`;
  if (n.days === 1) return `غدًا ${n.name}`;
  return `باقي ${toAr(n.days)} ${daysWord(n.days)} · ${n.name}`;
}

/* صيغة الجمع العربية: ١ يوم · ٢ يومان · ٣–١٠ أيام · ١١+ يوم */
const daysWord = (n) => {
  if (n === 1) return 'يوم';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return 'أيام';
  return 'يوم';
};
const countdown = (days) => (days === 0 ? 'اليوم' : days === 1 ? 'غدًا' : `باقي ${toAr(days)} ${daysWord(days)}`);

/* ---------- التذكيرات: قبلها بيوم + يومها ---------- */
/* قائمة أوقات عربية (كل نصف ساعة) — بدل حقل الوقت الإنجليزي */
function timeOptions(sel) {
  const out = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 30]) {
      const v = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const h12 = h % 12 === 0 ? 12 : h % 12;
      const label = `${toAr(h12)}:${toAr(m === 0 ? '00' : m)} ${h < 12 ? 'ص' : 'م'}`;
      out.push(`<option value="${v}" ${v === sel ? 'selected' : ''}>${label}</option>`);
    }
  }
  return out.join('');
}

const timeParts = (s) => {
  const [hh, mm] = String(s || '09:00').split(':').map(Number);
  return { hh: Number.isFinite(hh) ? hh : 9, mm: Number.isFinite(mm) ? mm : 0 };
};

export function events(state, now = new Date()) {
  const o = occState(state);
  const out = [];
  for (const it of list(state, now)) {
    if (o.on[it.id] !== true) continue;
    const day = startOfDay(it.date);
    const before = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1);
    const b = timeParts(o.beforeTime);
    const d = timeParts(o.dayTime);
    const atBefore = new Date(before.getFullYear(), before.getMonth(), before.getDate(), b.hh, b.mm, 0, 0);
    const atDay = new Date(day.getFullYear(), day.getMonth(), day.getDate(), d.hh, d.mm, 0, 0);
    const key = `${it.y}-${it.m}-${it.d}`;
    if (atBefore.getTime() > now.getTime()) {
      out.push({
        key: `occ-${it.id}-${key}-before`,
        at: atBefore,
        title: `${it.name} غدًا`,
        body: `${it.hijri} · ${it.greg}`,
        kind: 'event',
      });
    }
    if (atDay.getTime() > now.getTime()) {
      out.push({
        key: `occ-${it.id}-${key}-day`,
        at: atDay,
        title: `اليوم ${it.name}`,
        body: it.hijri,
        kind: 'event',
      });
    }
  }
  return out;
}

/* ---------- الشاشة ---------- */
export function render(root, state, save, hooks = {}) {
  const now = new Date();
  const items = list(state, now);
  const o = occState(state);
  const next = items[0];
  const onCount = items.filter((i) => o.on[i.id] === true).length;

  const row = (it) => `
    <button class="row occ-row" data-id="${it.id}">
      <span class="ico">${icon(it.ico, 20)}</span>
      <span class="txt"><b>${it.name}</b><small>${it.hijri} · ${it.greg}</small></span>
      <span class="occ-cd ${it.days <= 1 ? 'hot' : ''}">${countdown(it.days)}</span>
    </button>`;

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>المناسبات الإسلامية</h1><div class="sub">التقويم الهجري · عدّاد وتذكير</div></div>
    </div>
    <div class="page">
      <div class="frame occ-hero">
        <div class="oh-label">المناسبة القادمة</div>
        <div class="oh-name">${next ? next.name : '—'}</div>
        <div class="oh-dates">${next ? `${next.hijri} · ${next.greg}` : ''}</div>
        <div class="oh-cd">${next ? countdown(next.days) : ''}</div>
      </div>

      <div class="section-title">كل المناسبات</div>
      ${items.map(row).join('')}

      <div class="center small muted" style="margin-top:16px;line-height:1.7">
        التواريخ حسب تقويم التطبيق الهجري — قد تفرق يومًا عن الرؤية المحلية.<br>
        ${onCount ? `التذكير مفعّل على ${toAr(onCount)} ${onCount === 1 ? 'مناسبة' : 'مناسبات'}` : 'ما في تذكيرات مناسبات مفعّلة'}
      </div>
    </div>`;

  $$('.occ-row', root).forEach((el) => el.addEventListener('click', () => {
    openOcc(el.dataset.id, state, save, () => render(root, state, save, hooks), hooks);
  }));
}

function openOcc(id, state, save, refresh, hooks) {
  const now = new Date();
  const it = list(state, now).find((x) => x.id === id);
  if (!it) return;
  const o = occState(state);
  let on = o.on[id] === true;

  hooks.openSheet(it.name, `
    <div class="occ-sheet">
      <div class="os-dates">${it.hijri} · ${it.greg}</div>
      <div class="os-cd">${countdown(it.days)}</div>

      <p class="os-what">${it.what}</p>
      <div class="os-rec">${icon('star', 15)}<span>${it.rec}</span></div>

      <div class="row" style="margin-top:16px">
        <span class="txt"><b>تذكير بالمناسبة</b><small>قبلها بيوم، ويومها</small></span>
        <span class="switch ${on ? 'on' : ''}" id="ocSw"></span>
      </div>

      <div id="ocTimes" class="occ-times ${on ? '' : 'hidden'}">
        <label class="field"><span>قبلها بيوم</span>
          <select id="ocBefore">${timeOptions(o.beforeTime)}</select>
        </label>
        <label class="field"><span>يوم المناسبة</span>
          <select id="ocDay">${timeOptions(o.dayTime)}</select>
        </label>
      </div>
      <div class="${on ? '' : 'hidden'}" id="ocTestWrap">
        <button class="btn" id="ocTest" style="width:100%;margin-top:8px">${icon('bell', 17)} جرّب الإشعار الآن</button>
      </div>

      <button class="btn solid" id="ocSave" style="width:100%;margin-top:14px">تم</button>
    </div>
  `, (sheet, close) => {
    const sw = $('#ocSw', sheet);
    const times = $('#ocTimes', sheet);
    sw.addEventListener('click', () => {
      on = !on;
      sw.classList.toggle('on', on);
      times.classList.toggle('hidden', !on);
      const tw = $('#ocTestWrap', sheet);
      if (tw) tw.classList.toggle('hidden', !on);
      o.on[id] = on;
      save();
      hooks.reschedule();
      toast(on ? `التذكير مفعّل — ${it.name}` : 'التذكير متوقّف');
    });

    $('#ocBefore', sheet).addEventListener('change', (e) => {
      o.beforeTime = e.target.value || '20:00';
      save();
      hooks.reschedule();
    });
    $('#ocDay', sheet).addEventListener('change', (e) => {
      o.dayTime = e.target.value || '09:00';
      save();
      hooks.reschedule();
    });

    $('#ocTest', sheet).addEventListener('click', () => {
      hooks.testNotify(it);
    });

    $('#ocSave', sheet).addEventListener('click', () => { close(); refresh(); });
  });
}
