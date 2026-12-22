/* SHAM PRO — وضع رمضان: عدّاد الإفطار والسحور، خطة الختمة، وإنجازات اليوم */
import { $, $$, toAr, icon, toast, todayKey, fmtClock, decorateFrames, ring } from './util.js';
import * as Fasting from './fasting.js';
import * as Wird from './wird.js';
import * as Adhkar from './adhkar.js';

const PRAYER_NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };

function ramState(state) {
  if (!state.ramadan) state.ramadan = {};
  const r = state.ramadan;
  if (typeof r.juz !== 'number') r.juz = 0;
  if (!r.tarawih) r.tarawih = {};
  if (!r.days) r.days = {};
  return r;
}

const toArNum = (n) => toAr(String(n));

/* دقائق من الآن لوقت معيّن بالساعات العشرية؛ إذا فات اليوم بيرجع للساعات السالبة */
function minutesTo(hours, nowMin) {
  if (hours == null) return null;
  return Math.round(hours * 60) - nowMin;
}

const hm = (mins) => {
  const m = Math.max(0, mins);
  return `${toAr(String(Math.floor(m / 60)).padStart(2, '0'))}:${toAr(String(m % 60).padStart(2, '0'))}`;
};

export function render(root, state, save, ctx = {}) {
  const r = ramState(state);
  const now = new Date();
  const h = Fasting.hijri(now);
  const inRamadan = h.m === 9;
  const times = typeof ctx.timesFor === 'function' ? ctx.timesFor(now) : {};
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const city = (state.location && state.location.city) || '';
  const country = (state.location && state.location.country) || '';

  /* عدّاد رمضان */
  const nextRamadanYear = h.m < 9 ? h.y : h.y + 1;
  const ramStart = Fasting.hijriToDate(nextRamadanYear, 9, 1);
  const daysToRamadan = ramStart ? Math.max(0, Math.round((ramStart - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000)) : null;
  const ramEnd = Fasting.hijriToDate(inRamadan ? h.y : nextRamadanYear, 9, 30) || Fasting.hijriToDate(nextRamadanYear, 10, 1);
  const daysLeft = inRamadan && ramEnd ? Math.max(0, Math.round((ramEnd - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000)) : null;

  /* إفطار / سحور */
  const maghrib = times.maghrib;
  const fajr = times.fajr;
  const untilIftar = minutesTo(maghrib, nowMin);
  const untilFajr = minutesTo(fajr, nowMin);
  const afterIftar = untilIftar != null && untilIftar < 0;

  /* الختمة */
  const juz = Math.min(30, Math.max(0, r.juz));
  const juzPct = Math.round((juz / 30) * 100);
  const wirdValue = Wird.valueFor(state);
  const wirdGoal = state.wird.goal.value;
  const wirdAfter = maghrib != null && nowMin >= maghrib * 60 ? 'بعد المغرب' : (times.asr != null && nowMin >= times.asr * 60 ? 'بعد العصر' : 'بعد الفجر');

  /* إنجازات اليوم — كلها من بيانات حقيقية */
  const tKey = todayKey(now);
  const prayersDone = Object.keys(state.goals.prayers || {}).filter((k) => state.goals.prayers[k]).length;
  const adhkarSets = Adhkar.sets().length || 3;
  const adhkarDone = Adhkar.setsCompleted(state);
  const fastedToday = !!(state.fasting && state.fasting.days && state.fasting.days[tKey]);
  const tarawih = !!r.tarawih[tKey];
  const wirdMet = wirdGoal > 0 && wirdValue >= wirdGoal;
  const score = prayersDone + (state.goals.tasbih > 0 ? 1 : 0) + (state.goals.quran ? 1 : 0)
    + (wirdMet ? 1 : 0) + (adhkarDone >= adhkarSets ? 1 : 0) + (fastedToday ? 1 : 0) + (tarawih ? 1 : 0);
  const total = 5 + 1 + 1 + 1 + 1 + 1 + 1;
  const scorePct = Math.round((score / total) * 100);

  root.innerHTML = `
    <section class="screen home">
      <div class="ram-hero">
        <div class="stars">
          <i style="top:26px;right:58px"></i><i style="top:48px;right:112px;opacity:.5"></i>
          <i style="top:18px;left:84px;opacity:.6"></i><i style="top:62px;left:38px"></i>
          <i style="top:96px;right:30px;opacity:.45"></i><i style="top:110px;left:120px;opacity:.5"></i>
          <i style="top:40px;left:170px;opacity:.4"></i><i style="top:130px;right:150px;opacity:.35"></i>
        </div>
        <svg width="86" height="86" viewBox="0 0 100 100" style="position:absolute;top:46px;left:50%;margin-left:-43px">
          <defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F0E0B8"/><stop offset="1" stop-color="#B99A5C"/></linearGradient></defs>
          <path d="M62 14a38 38 0 1 0 0 72 30 30 0 0 1 0-72z" fill="url(#mg)" opacity=".95"/>
          <circle cx="72" cy="30" r="2.2" fill="#F0E0B8" opacity=".9"/>
          <circle cx="80" cy="44" r="1.4" fill="#F0E0B8" opacity=".7"/>
        </svg>
        <div class="topscrim"></div>
        <div class="topbar">
          <div class="loc">${icon('pin', 14)}<span>${city}${country ? ' - ' + country : ''}</span></div>
          <div class="title">شام برو</div>
          <div style="width:20px"></div>
        </div>
        <div class="ram-center">
          <h1>${inRamadan ? 'رمضان كريم' : 'استعداد لرمضان'}</h1>
          <p>${toArNum(h.y)} هـ · ${inRamadan ? 'اليوم ' + toArNum(h.d) + ' من رمضان' : (daysToRamadan != null ? 'باقي ' + toArNum(daysToRamadan) + ' يوم لرمضان' : '')}</p>
        </div>
      </div>

      <div class="ram-content">
        <div class="frame cd">
          ${inRamadan && !afterIftar ? `
            <div class="row1">
              <div><div class="big"><bdi>${untilIftar != null ? hm(untilIftar) : '—'}</bdi></div><div class="lbl">باقي للإفطار</div></div>
              <div style="text-align:left"><div class="t">المغرب</div><div style="font-size:14px;color:var(--ivory);font-weight:600"><bdi>${maghrib != null ? fmtClock(maghrib) : '—'}</bdi></div></div>
            </div>
            <div class="div"></div>
            <div class="row2"><span>السحور <b><bdi>${fajr != null ? fmtClock(fajr) : '—'}</bdi></b></span><span>بعد الإفطار بـ<bdi>${untilFajr != null ? hm((untilFajr + 1440) % 1440) : '—'}</bdi></span></div>
          ` : inRamadan && afterIftar ? `
            <div class="row1">
              <div><div class="big"><bdi>${untilFajr != null ? hm((untilFajr + 1440) % 1440) : '—'}</bdi></div><div class="lbl">باقي للسحور</div></div>
              <div style="text-align:left"><div class="t">الفجر</div><div style="font-size:14px;color:var(--ivory);font-weight:600"><bdi>${fajr != null ? fmtClock(fajr) : '—'}</bdi></div></div>
            </div>
            <div class="div"></div>
            <div class="row2"><span>الإفطار كان <b><bdi>${maghrib != null ? fmtClock(maghrib) : '—'}</bdi></b></span><span>${toArNum(h.d)} من رمضان</span></div>
          ` : `
            <div class="row1">
              <div><div class="big"><bdi>${daysToRamadan != null ? toArNum(daysToRamadan) : '—'}</bdi></div><div class="lbl">يوم على رمضان</div></div>
              <div style="text-align:left"><div class="t">١ رمضان</div><div style="font-size:14px;color:var(--ivory);font-weight:600"><bdi>${ramStart ? toArNum(ramStart.getDate()) + ' ' + ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][ramStart.getMonth()] : '—'}</bdi></div></div>
            </div>
            <div class="div"></div>
            <div class="row2"><span>الفجر اليوم <b><bdi>${fajr != null ? fmtClock(fajr) : '—'}</bdi></b></span><span>المغرب <b><bdi>${maghrib != null ? fmtClock(maghrib) : '—'}</bdi></b></span></div>
          `}
        </div>

        <button class="frame kh" id="ramJuz" style="margin-top:12px;width:100%;text-align:right;font-family:inherit;cursor:pointer">
          <div class="hd"><b>خطة الختمة</b><span>${toArNum(juz)} من ${toArNum(30)} جزء</span></div>
          <div class="bar"><i style="width:${juzPct}%"></i></div>
          <div class="sub"><span>وردك اليوم: ${toArNum(wirdValue)} من ${toArNum(wirdGoal)} ${state.wird.goal.type === 'minutes' ? 'دقيقة' : 'آية'}</span><span>${wirdAfter}</span></div>
        </button>

        <div class="frame ach" style="margin-top:12px; padding: 16px 15px;">
          <div class="ringwrap">${ring(scorePct, 44)}<b>${toArNum(score)}/${toArNum(total)}</b></div>
          <div class="meta">
            <b>إنجازات اليوم</b>
            <div class="chips2">
              <button class="chip2 ${fastedToday ? 'on' : ''}" id="ramFast">صمت ${fastedToday ? '✓' : ''}</button>
              <button class="chip2 ${tarawih ? 'on' : ''}" id="ramTarawih">تراويح ${tarawih ? '✓' : ''}</button>
              <a class="chip2 ${wirdMet ? 'on' : ''}" href="#/quran/wird">ورد ${wirdMet ? '✓' : ''}</a>
              <a class="chip2 ${adhkarDone >= adhkarSets ? 'on' : ''}" href="#/adhkar">أذكار ${adhkarDone >= adhkarSets ? '✓' : ''}</a>
            </div>
          </div>
        </div>

        <div class="after">${inRamadan ? `بعد رمضان بيرجع الرئيسية العادي تلقائياً · باقي ${toArNum(daysLeft || 0)} يوم` : 'بيتفعّل لحاله أول يوم رمضان · الرئيسية العادية بتضل متل ما هي'}</div>
      </div>
    </section>`;

  decorateFrames(root);

  $('#ramJuz', root).addEventListener('click', () => {
    r.juz = (juz + 1) % 31;
    save();
    render(root, state, save, ctx);
    toast(r.juz ? `تم — ${toArNum(r.juz)} من ${toArNum(30)} جزء` : 'رجّعنا الختمة للبداية');
  });

  $('#ramFast', root).addEventListener('click', () => {
    if (!state.fasting) state.fasting = { days: {} };
    if (!state.fasting.days) state.fasting.days = {};
    if (state.fasting.days[tKey]) delete state.fasting.days[tKey];
    else state.fasting.days[tKey] = 1;
    save();
    render(root, state, save, ctx);
  });

  $('#ramTarawih', root).addEventListener('click', () => {
    r.tarawih[tKey] = !r.tarawih[tKey];
    save();
    render(root, state, save, ctx);
  });
}

/* هل إحنا برمضان هلق؟ — الرئيسية بتستعملها */
export function isRamadan(date = new Date()) {
  return Fasting.hijri(date).m === 9;
}
