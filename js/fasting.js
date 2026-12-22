/* SHAM PRO — تقويم الصيام: الاثنين والخميس، الأيام البيض، القضاء */
import { $, $$, toAr, icon, todayKey, toast, openSheet, decorateFrames } from './util.js';

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const WEEK_SHORT = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
const WEEK_FULL = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const hFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });

/* التاريخ الهجري من تقويم أم القرى — نفس المصدر اللي بيستعمله النظام */
export function hijri(d = new Date()) {
  const p = hFmt.formatToParts(d);
  const g = (t) => (p.find((x) => x.type === t) || {}).value || '0';
  return { y: parseInt(g('year'), 10), m: parseInt(g('month'), 10), d: parseInt(g('day'), 10) };
}

const cmp = (a, b) => a.y * 10000 + a.m * 100 + a.d - (b.y * 10000 + b.m * 100 + b.d);
const clone = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/* أول يوم من شهر هجري: نمشي من تاريخ قريب يوم يوم لحد ما نوصل */
function monthStart(y, m, probe) {
  const p = clone(probe || new Date());
  for (let i = 0; i < 90; i++) {
    const h = hijri(p);
    if (h.y === y && h.m === m && h.d === 1) return p;
    p.setDate(p.getDate() + (cmp(h, { y, m, d: 1 }) > 0 ? -1 : 1));
  }
  return null;
}

/* تاريخ ميلادي ليوم هجري معيّن */
export function hijriToDate(y, m, d) {
  const s = monthStart(y, m, new Date());
  if (!s) return null;
  const out = clone(s);
  out.setDate(out.getDate() + (d - 1));
  return out;
}

const gregShort = (d) => `${toAr(d.getDate())} ${GREG_MONTHS[d.getMonth()]}`;

function monthDays(y, m) {
  const start = monthStart(y, m, new Date());
  if (!start) return [];
  const out = [];
  const p = clone(start);
  for (let i = 0; i < 31; i++) {
    const h = hijri(p);
    if (h.y !== y || h.m !== m) break;
    out.push({ date: clone(p), key: todayKey(p), hd: h.d, wd: p.getDay() });
    p.setDate(p.getDate() + 1);
  }
  return out;
}

const isMonThu = (wd) => wd === 1 || wd === 4;
const isWhite = (hd) => hd >= 13 && hd <= 15;

function fasting(state) {
  if (!state.fasting) state.fasting = { days: {}, qada: 0, suhoor: true, iftar: true };
  const f = state.fasting;
  if (!f.days) f.days = {};
  if (typeof f.qada !== 'number') f.qada = 0;
  if (typeof f.suhoor !== 'boolean') f.suhoor = true;
  if (typeof f.iftar !== 'boolean') f.iftar = true;
  return f;
}

/* كم يوم صامه بشهر هجري معيّن */
export function fastedInMonth(state, y, m) {
  const f = fasting(state);
  return monthDays(y, m).filter((x) => f.days[x.key]).length;
}

/* أيام شوال الستة للسنة الهجرية الحالية */
export function shawwalCount(state, y) {
  const f = fasting(state);
  return monthDays(y, 10).filter((x) => f.days[x.key]).length;
}

let shown = null;

export function render(root, state, save) {
  const f = fasting(state);
  const h = hijri(new Date());
  shown = { y: h.y, m: h.m };
  paint(root, state, save, f);
}

function paint(root, state, save, f) {
  const today = new Date();
  const hToday = hijri(today);
  const days = monthDays(shown.y, shown.m);
  const lead = days.length ? days[0].wd : 0;
  const fastedThisMonth = days.filter((d) => f.days[d.key]).length;
  const whiteDone = days.filter((d) => isWhite(d.hd) && f.days[d.key]).length;
  const whiteTotal = days.filter((d) => isWhite(d.hd)).length;

  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<td></td>');
  days.forEach((d) => {
    const cls = ['d'];
    if (d.hd === hToday.d && shown.m === hToday.m && shown.y === hToday.y) cls.push('today');
    if (isWhite(d.hd)) cls.push('white');
    if (isMonThu(d.wd)) cls.push('mt');
    const dot = f.days[d.key] ? (isWhite(d.hd) ? '<i class="hollow"></i>' : '<i></i>') : '';
    cells.push(`<td><span class="${cls.join(' ')}" data-key="${d.key}" data-past="${d.date <= today ? 1 : 0}">${toAr(d.hd)}${dot}</span></td>`);
  });
  while (cells.length % 7) cells.push('<td></td>');
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);

  const adha = hijriToDate(hToday.y, 12, 9);
  const ashura = hijriToDate(hToday.y, 1, 10);
  const shawwal = shawwalCount(state, hToday.y);

  const logDays = days.filter((d) => f.days[d.key]).slice(-3).reverse();

  root.innerHTML = `
    <div class="m-head">
      <button class="back" id="fBack" aria-label="رجوع">›</button>
      <div><div class="m-title">تقويم الصيام</div>
      <div class="m-sub">الاثنين والخميس · الأيام البيض · القضاء</div></div>
    </div>
    <div class="m-body">
      <div class="frame cal">
        <div class="cal-top">
          <button class="nav" id="fPrev" aria-label="الشهر السابق">›</button>
          <b>${HIJRI_MONTHS[shown.m - 1]} ${toAr(shown.y)}هـ</b>
          <button class="nav" id="fNext" aria-label="الشهر التالي">‹</button>
        </div>
        <table>
          <tr>${WEEK_SHORT.map((w) => `<th>${w}</th>`).join('')}</tr>
          ${rows.join('')}
        </table>
        <div class="legend">
          <span class="lg"><i class="tint"></i> الاثنين والخميس</span>
          <span class="lg"><i></i> صمته</span>
          <span class="lg"><i class="hollow"></i> الأيام البيض</span>
        </div>
        <div class="specials">
          <button class="sp" data-go="12-9"><b>عرفة</b><small>${adha ? gregShort(adha) : '٩ ذو الحجة'}</small></button>
          <button class="sp" data-go="1-10"><b>عاشوراء</b><small>${ashura ? gregShort(ashura) : '١٠ محرم'}</small></button>
          <button class="sp" data-go="10-1"><b>ستة شوال</b><small>${toAr(shawwal)} من ${toAr(6)}</small></button>
          <button class="sp" id="fQada"><b>قضاء</b><small>${f.qada ? toAr(f.qada) + ' أيام' : 'ما في قضاء'}</small></button>
        </div>
      </div>

      <a class="row" href="#/occasions" style="margin-top:9px"><span class="ico">${icon('star', 20)}</span><span class="txt"><b>المناسبات الإسلامية</b><small>نفس التقويم — التواريخ والتذكيرات</small></span><span class="val">${icon('chevron', 18)}</span></a>

      <div class="frame log" style="margin-top:9px">
        <div class="hd"><b>سجل الصيام</b><span class="chip">${toAr(fastedThisMonth)} ${fastedThisMonth === 1 ? 'يوم' : 'أيام'} هذا الشهر</span></div>
        ${logDays.length
          ? logDays.map((d) => `<div class="lrow"><span>${WEEK_FULL[d.wd]} ${toAr(d.hd)} ${HIJRI_MONTHS[shown.m - 1]}</span><em>صمت</em></div>`).join('')
          : `<div class="lrow"><span>ما سجّلت ولا يوم بهالشهر</span><em>—</em></div>`}
        <div class="lrow"><span>الأيام البيض ${toAr(13)}–${toAr(15)}</span><em>${toAr(whiteDone)} من ${toAr(whiteTotal || 3)}</em></div>
      </div>

      <div class="frame tog" style="margin-top:9px">
        <button class="trow" id="fSuhoor" role="switch" aria-checked="${f.suhoor}">
          <span class="tx"><b>تذكير السحور</b><small>قبل الفجر ٤٥ دقيقة</small></span>
          <span class="sw ${f.suhoor ? 'on' : ''}"><i></i></span>
        </button>
        <button class="trow" id="fIftar" role="switch" aria-checked="${f.iftar}">
          <span class="tx"><b>تذكير الإفطار</b><small>قبل المغرب ١٠ دقائق</small></span>
          <span class="sw ${f.iftar ? 'on' : ''}"><i></i></span>
        </button>
      </div>
    </div>`;

  decorateFrames(root);

  $('#fBack', root).addEventListener('click', () => history.back());

  const go = (y, m) => {
    const s = monthStart(y, m, new Date());
    if (!s) return;
    shown = { y, m };
    paint(root, state, save, fasting(state));
  };
  $('#fPrev', root).addEventListener('click', () => {
    const m = shown.m === 1 ? 12 : shown.m - 1;
    go(shown.m === 1 ? shown.y - 1 : shown.y, m);
  });
  $('#fNext', root).addEventListener('click', () => {
    const m = shown.m === 12 ? 1 : shown.m + 1;
    go(shown.m === 12 ? shown.y + 1 : shown.y, m);
  });

  $$('.d[data-key]', root).forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.dataset.key;
      const ff = fasting(state);
      if (!ff.days[key] && el.dataset.past !== '1') { toast('اليوم لسا ما إجا'); return; }
      if (ff.days[key]) delete ff.days[key];
      else ff.days[key] = 1;
      save();
      paint(root, state, save, fasting(state));
    });
  });

  $$('.sp[data-go]', root).forEach((el) => {
    el.addEventListener('click', () => {
      const [m, d] = el.dataset.go.split('-').map(Number);
      const s = monthStart(hToday.y, m, new Date());
      if (!s) return;
      shown = { y: hToday.y, m };
      paint(root, state, save, fasting(state));
    });
  });

  $('#fQada', root).addEventListener('click', () => {
    const ff = fasting(state);
    openSheet('أيام القضاء', `
      <div class="center" style="padding:6px 0 14px">
        <div class="small muted">كم يوم فطرت ومحتاج تقضيها؟</div>
        <div class="goal-stepper" style="max-width:220px;margin:14px auto 0">
          <button class="step-btn" id="qMinus">${icon('minus', 18)}</button>
          <div class="goal-value" id="qVal">${toAr(ff.qada)}</div>
          <button class="step-btn" id="qPlus">${icon('plus', 18)}</button>
        </div>
      </div>
      <button class="opt" id="qSave" style="width:100%;text-align:center">حفظ</button>
    `, (sheet, close) => {
      let v = ff.qada;
      const paintVal = () => { $('#qVal', sheet).textContent = toAr(v); };
      $('#qMinus', sheet).addEventListener('click', () => { v = Math.max(0, v - 1); paintVal(); });
      $('#qPlus', sheet).addEventListener('click', () => { v = Math.min(60, v + 1); paintVal(); });
      $('#qSave', sheet).addEventListener('click', () => {
        ff.qada = v;
        save();
        close();
        paint(root, state, save, fasting(state));
        toast(v ? `باقي ${toAr(v)} ${v === 1 ? 'يوم' : 'أيام'} قضاء` : 'ما في قضاء');
      });
    });
  });

  const bindToggle = (id, field, label, minutes, prayerKey) => {
    $(id, root).addEventListener('click', () => {
      const ff = fasting(state);
      ff[field] = !ff[field];
      save();
      paint(root, state, save, fasting(state));
      if (!ff[field]) { toast(`توقّف ${label}`); return; }
      const t = prayerAt(new Date(), prayerKey);
      toast(t == null ? `${label} مفعّل` : `${label} الساعة ${fmtMin(t - minutes / 60)}`);
    });
  };

  bindToggle('#fSuhoor', 'suhoor', 'تذكير السحور', 45, 'fajr');
  bindToggle('#fIftar', 'iftar', 'تذكير الإفطار', 10, 'maghrib');
}

/* وقت صلاة اليوم بالساعات العشرية — من نفس مصدر المواقيت اللي بيستعمله التطبيق */
let prayerAtFn = null;
export function setPrayerSource(fn) { prayerAtFn = fn; }
function prayerAt(date, key) {
  if (!prayerAtFn) return null;
  const t = prayerAtFn(date);
  return t && t[key] != null ? t[key] : null;
}
function fmtMin(hours) {
  const h = Math.floor(hours + 1e-6);
  const m = Math.round((hours - h) * 60);
  return toAr(`${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
}
