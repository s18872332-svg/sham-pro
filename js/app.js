/* SHAM PRO — app shell, home, settings, reminders */
import * as Prayer from './prayer.js';
import * as Util from './util.js';
import * as Quran from './quran.js';
import * as Adhkar from './adhkar.js';
import * as Qibla from './qibla.js';
import * as Wird from './wird.js';
import * as Diyanet from './diyanet.js';
import * as Organizer from './organizer.js';
import * as Fasting from './fasting.js';
import * as Studio from './studio.js';
import * as Stickers from './stickers.js';
import * as Ramadan from './ramadan.js';
import * as Quiz from './quiz.js';
import * as ShamPlay from './shamplay.js';
import * as Occasions from './occasions.js';
import * as Insights from './insights.js';
import * as Reminders from './reminders.js';
import * as Ai from './ai.js';
import * as Academy from './academy.js';
import * as Account from './account.js';
import * as Privacy from './privacy.js';
import * as Khatma from './khatma.js';
import * as Halal from './halal.js';
import * as Gratitude from './gratitude.js';
import * as Senior from './senior.js';
import * as Mosque from './mosque.js';
import { initBridge } from './bridge.js';
import { initI18n, t, lang, dir, LANGS, savedChoice, saveChoice, setLang, detectLang } from './i18n.js';
import { showLangChange } from './langswitch.js';
import { startLocalize } from './i18n-dom.js';
import { phrase } from './i18n-phrases.js';
import { NATIVE_UI } from './i18n-native.js';
import { fetchPlace, cachedPlace, surahName } from './places.js';
import {
  $, $$, toAr, icon, ARCH_SVG, decorateFrames, toast, openSheet, closeSheet, ring, headsUp,
  loadState, saveState, BUILD, fmtClock, fmtClock24, fmtCountdown, hijriLine, hijriShort, gregorianLine, todayKey, CITIES, pad2,
} from './util.js';

let state = loadState();
const save = () => { Insights.snapshot(state, goalsScore); saveState(state); Account.schedule(state); };
const view = () => document.getElementById('view');

/* ------------------------------------------------------------------ */
/* prayer helpers                                                      */
/* ------------------------------------------------------------------ */
const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const ROW = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const PRAYER_ICON = { fajr: 'crescent', sunrise: 'sunrise', dhuhr: 'sun', asr: 'asr', maghrib: 'sunset', isha: 'isha' };

const activeMethod = () => (state.methodMode === 'manual'
  ? (Prayer.METHODS[state.method] ? state.method : 'MWL')
  : Prayer.methodForCountry(state.location.country, state.location.cc));

const methodLabel = () => Prayer.METHODS[activeMethod()].label;

const deviceTz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } })();
const cityTz = () => state.location.tz || deviceTz;
const zoneChanged = () => cityTz() !== deviceTz;

const zoneFmtCache = new Map();
function zoneParts(date, tz) {
  let fmt = zoneFmtCache.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    zoneFmtCache.set(tz, fmt);
  }
  const p = {};
  for (const part of fmt.formatToParts(date)) p[part.type] = part.value;
  return { y: +p.year, m: +p.month, d: +p.day, H: +p.hour % 24, M: +p.minute, S: +p.second };
}

/** Hours east of UTC for a zone at a given instant. */
function zoneOffset(date, tz) {
  const p = zoneParts(date, tz);
  const asUTC = Date.UTC(p.y, p.m - 1, p.d, p.H, p.M, p.S);
  const secs = Math.floor(date.getTime() / 1000) * 1000;
  return (asUTC - secs) / 3600000;
}

/** The wall clock in the selected city, in hours. */
function hoursInCity(now = new Date()) {
  const p = zoneParts(now, cityTz());
  return p.H + p.M / 60 + p.S / 3600;
}

/** The instant at which the selected city's clock reads `hours` on its own date. */
function instantAtCityHours(base, hours, tz) {
  const p = zoneParts(base, tz);
  const guess = Date.UTC(p.y, p.m - 1, p.d) + hours * 3600000;
  const off = zoneOffset(new Date(guess), tz);
  return new Date(guess - off * 3600000);
}

function dateAtHours(base, hours) {
  return instantAtCityHours(base, hours, cityTz());
}

const zoneLabel = () => {
  const tz = cityTz();
  const city = state.location.city || '';
  return city ? `${city} · ${tz.replace('_', ' ')}` : tz.replace('_', ' ');
};

/* fetch or refresh the Diyanet table for the current city, then redraw if it landed late */
function syncDiyanet(force) {
  return Diyanet.ensureMap().then(() => {
    const d = Diyanet.districtFor(state.location);
    if (!d) return null;
    return Diyanet.refresh(d.id, force).then((t) => {
      if (t && (!location.hash || location.hash === '#/' || location.hash === '')) route();
      /* الجدول وصل بعد الإقلاع: نبلّغ التطبيق حتى يعيد سحب المواقيت ويضبط المنبّهات عليها */
      if (t) {
        try { document.dispatchEvent(new CustomEvent('shampro:settings', { detail: { name: 'diyanet', on: true } })); } catch (e) { /* ignore */ }
      }
      return t;
    });
  }).catch(() => null);
}

function timesFor(date) {
  const tz = cityTz();
  const p = zoneParts(date, tz);
  const dayKey = `${p.y}-${pad2(p.m)}-${pad2(p.d)}`;
  /* Turkish city with a Diyanet table: the table is the source of truth */
  const dist = Diyanet.districtFor(state.location);
  if (dist) {
    const h = Diyanet.dayHours(dist.id, dayKey);
    if (h) return h;
  }
  const day = new Date(Date.UTC(p.y, p.m - 1, p.d, 12));
  return Prayer.computeTimes({
    date: day,
    lat: state.location.lat,
    lng: state.location.lng,
    method: activeMethod(),
    tzOffset: zoneOffset(day, tz),
  });
}

function nextPrayer(now = new Date()) {
  const tz = cityTz();
  const today = timesFor(now);
  const nowH = hoursInCity(now);
  for (const k of PRAYERS) {
    if (today[k] != null && today[k] > nowH + 1 / 3600) {
      return { key: k, at: instantAtCityHours(now, today[k], tz), hours: today[k], times: today };
    }
  }
  const p = zoneParts(now, tz);
  const tomorrow = new Date(Date.UTC(p.y, p.m - 1, p.d + 1, 12));
  const t2 = timesFor(tomorrow);
  return { key: 'fajr', at: instantAtCityHours(tomorrow, t2.fajr, tz), hours: t2.fajr, times: today, tomorrow: true };
}

function currentPrayerKey(now = new Date()) {
  const t = timesFor(now);
  const nowH = hoursInCity(now);
  let cur = 'isha';
  for (const k of PRAYERS) if (t[k] != null && t[k] <= nowH) cur = k;
  return cur;
}

/* ------------------------------------------------------------------ */
/* weather                                                             */
/* ------------------------------------------------------------------ */
const WMO = {
  0: ['صافٍ', 'sun'], 1: ['صافٍ غالبًا', 'sun'], 2: ['غائم جزئيًا', 'partly'], 3: ['غائم', 'cloud'],
  45: ['ضباب', 'fog'], 48: ['ضباب متجمد', 'fog'],
  51: ['رذاذ خفيف', 'rain'], 53: ['رذاذ', 'rain'], 55: ['رذاذ كثيف', 'rain'], 56: ['رذاذ متجمد', 'rain'], 57: ['رذاذ متجمد', 'rain'],
  61: ['مطر خفيف', 'rain'], 63: ['مطر', 'rain'], 65: ['مطر غزير', 'rain'], 66: ['مطر متجمد', 'rain'], 67: ['مطر متجمد غزير', 'rain'],
  71: ['ثلج خفيف', 'snow'], 73: ['ثلج', 'snow'], 75: ['ثلج غزير', 'snow'], 77: ['حبيبات ثلج', 'snow'],
  80: ['زخات مطر', 'rain'], 81: ['زخات مطر', 'rain'], 82: ['زخات غزيرة', 'rain'], 85: ['زخات ثلج', 'snow'], 86: ['زخات ثلج غزيرة', 'snow'],
  95: ['عاصفة رعدية', 'storm'], 96: ['عاصفة رعدية', 'storm'], 99: ['عاصفة رعدية', 'storm'],
};

/* درجة مع إشارة سالبة بمكانها الصح: بالعربي "-١" بتنقلب "١-" بلا dir=ltr */
const deg = (n) => `<span dir="ltr">${n < 0 ? '\u2212' : ''}${toAr(Math.abs(Math.round(n)))}\u00b0</span>`;

function weatherCacheKey() {
  return `shampro.weather3.${state.location.lat.toFixed(2)},${state.location.lng.toFixed(2)}`;
}

function getWeather() {
  return new Promise((resolve) => {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(weatherCacheKey()) || 'null'); } catch { cached = null; }
    if (cached && cached.data && cached.data.days && Date.now() - cached.t < 30 * 60 * 1000) return resolve(cached.data);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${state.location.lat}&longitude=${state.location.lng}` +
      `&current=temperature_2m,apparent_temperature,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`;
    fetch(url).then((r) => r.json()).then((j) => {
      if (!j || !j.current || !j.daily || !j.daily.time) return resolve(null);
      const days = j.daily.time.slice(0, 3).map((iso, i) => ({
        iso,
        code: j.daily.weather_code[i],
        max: Math.round(j.daily.temperature_2m_max[i]),
        min: Math.round(j.daily.temperature_2m_min[i]),
      }));
      const data = {
        temp: Math.round(j.current.temperature_2m),
        feels: Math.round(j.current.apparent_temperature),
        code: j.current.weather_code,
        max: days[0].max,
        min: days[0].min,
        days,
      };
      try { localStorage.setItem(weatherCacheKey(), JSON.stringify({ t: Date.now(), data })); } catch { /* ignore */ }
      resolve(data);
    }).catch(() => resolve(null));
  });
}

/* ------------------------------------------------------------------ */
/* home                                                               */
/* ------------------------------------------------------------------ */
let tickTimer = null;

function renderHome() {
  clearInterval(tickTimer);
  const loc = state.location;
  const np = nextPrayer();
  const times = np.times;
  const cur = currentPrayerKey();
  /* المدينة اللي اختارها المستخدم بلغة الواجهة — مو اسم المنطقة من الخريطة */
  const heroCity = cityDisplay() || loc.city;
  const heroPlace = lang() === 'ar' ? null : cachedPlace(loc.lat, loc.lng);
  const heroCountry = heroPlace ? (heroPlace.country || '') : (lang() === 'ar' ? (loc.country || '') : '');

  view().innerHTML = `
  <section class="screen home fade-in">
    <div class="hero">
      <img class="hero-img" src="assets/hero.jpg" alt="">
      <div class="hero-scrim"></div>
      <div class="topbar">
        <div class="loc">${icon('pin', 15)}<span id="heroLoc">${heroCity}${heroCountry ? ' - ' + heroCountry : ''}</span></div>
        <div class="title">${t('app.name')}</div>
        <div class="topbar-left" aria-hidden="true"></div>
      </div>
      <div class="wstrip" id="wStrip" role="button" tabindex="0" aria-label="${t('home.weather')}" hidden></div>
      <div class="hero-center">
        <span class="hero-crescent">${icon('crescent', 24)}</span>
        <div class="hc-label">${t('home.remaining')}</div>
        <div class="hc-time" id="npCount" dir="ltr">—</div>
        <div class="hc-name" id="npName">${t('prayer.' + np.key)} · ${fmtClock(np.hours)}</div>
        <div class="hc-date" id="heroDate">${gregorianLine()} · ${hijriShort()}</div>
        ${zoneChanged() ? `<div class="hc-zone">${zoneLabel()}</div>` : ''}
      </div>
    </div>

    <div class="content stack">
      <div class="frame times">
        ${ROW.map((k) => `
          <div class="t ${k === cur ? 'now' : ''}" data-k="${k}">
            ${icon(PRAYER_ICON[k], 17)}
            <span>${t(k === 'sunrise' ? 'prayer.sunrise.short' : 'prayer.' + k)}</span>
            <b>${fmtClock24(times[k])}</b>
          </div>`).join('')}
      </div>
      ${(() => {
        const p = zoneParts(new Date(), cityTz());
        const src = Diyanet.source(state.location, `${p.y}-${pad2(p.m)}-${pad2(p.d)}`);
        if (src.kind === 'diyanet') return `<div class="small muted" style="padding:2px 18px 0">${t('home.srcDiyanet', { label: src.label })}</div>`;
        if (state.location.cc === 'SY') return `<div class="small muted" style="padding:2px 18px 0">${t('home.srcSy')}</div>`;
        if (src.label || src.tr) return `<div class="small muted" style="padding:2px 18px 0">${t('home.srcCalc')}</div>`;
        return '';
      })()}

      <div class="frame ayah" id="ayahCard">
        <div class="ayah-label">${t('home.ayah')}</div>
        <p class="ayah-text" id="ayahText">…</p>
        <div class="ayah-ref" id="ayahRef"></div>
      </div>

      <button class="sn-shortcut" id="snShortcut">${icon('users', 20)} ${t('home.senior')}</button>

      <div class="counters">
        <a class="frame counter" href="#/adhkar">
          <span class="meta"><small>${t('home.adhkar')}</small><strong id="adhkarCount">٠ / ٣</strong></span>
          <span id="adhkarRing">${ring(0)}</span>
        </a>
        <a class="frame counter" href="#/more" id="goalsCard">
          <span class="meta"><small>${t('home.goals')}</small><strong id="goalsCount">٠ / ١٠</strong></span>
          <span id="goalsRing">${ring(0)}</span>
        </a>
      </div>
    </div>
  </section>`;

  decorateFrames(view());
  updateCounters();

  /* اسم المدينة/البلد بلغة الواجهة — من الكاش أولاً، وبعدها طلب واحد بس لكل مدينة/لغة */
  const locEl = $('#heroLoc');
  if (locEl && lang() !== 'ar' && !heroPlace) {
    /* بس اسم البلد بينحدّث من الخريطة — اسم المدينة بيضل اللي اختاره هو */
    const paintLoc = (v) => {
      if (!v || !locEl.isConnected) return;
      const city = cityDisplay() || loc.city;
      const country = v.country || '';
      locEl.textContent = `${city}${country ? ' - ' + country : ''}`;
    };
    fetchPlace(loc.lat, loc.lng).then(paintLoc).catch(() => {});
  }

  const goalsCard = $('#goalsCard');
  if (goalsCard) goalsCard.addEventListener('click', (e) => { e.preventDefault(); openGoals(); });
  const snBtn = $('#snShortcut');
  if (snBtn) snBtn.addEventListener('click', (e) => Senior.open(state, save, goSeniorRoute, seniorApi(), { x: e.clientX, y: e.clientY }));

  // ayah of the day (needs the Quran file)
  Quran.ensure().then(() => {
    const a = Quran.ayahOfDay();
    if (!a) return;
    const el = $('#ayahText');
    if (el) el.textContent = `﴿ ${a.text} ﴾`;
    const ref = $('#ayahRef');
    if (ref) ref.textContent = `${t('home.ayahRef', { surah: surahName(a.surah, a.name), n: toAr(a.ayah) })}`;
  }).catch(() => {
    const el = $('#ayahText');
    if (el) el.textContent = 'تعذّر تحميل النص';
  });

  // weather: 3-day strip, top-left of the hero
  getWeather().then((w) => {
    const strip = $('#wStrip');
    if (!strip) return;
    if (!w || !w.days || !w.days.length) { strip.hidden = true; return; }
    strip.hidden = false;
    strip.innerHTML = w.days.map((d, i) => {
      const [, ic] = WMO[d.code] || WMO[0];
      return `${i ? '<span class="wsep"></span>' : ''}<span class="wd">${icon(ic, 15)}<b>${deg(d.max)}</b></span>`;
    }).join('');
    const openW = () => {
      const [label] = WMO[w.code] || ['—'];
      const dayName = (i) => (i === 0 ? 'اليوم' : i === 1 ? 'غدًا' : 'بعد غد');
      openSheet('الطقس ٣ أيام', `
        <div class="center" style="padding:2px 0 12px">
          <div class="wnow">${toAr(w.temp)}<span>°</span></div>
          <div class="gold" style="margin-top:2px">${label}</div>
          <div class="small muted" style="margin-top:5px">يشعر وكأنه ${deg(w.feels)}</div>
        </div>
        <div class="wdays">${w.days.map((d, i) => {
          const [lab, ic] = WMO[d.code] || ['—', 'sun'];
          return `<div class="wday"><span class="wname">${dayName(i)}</span>${icon(ic, 18)}<span class="wlab">${lab}</span><span class="wtemps"><b>${deg(d.max)}</b><i>${deg(d.min)}</i></span></div>`;
        }).join('')}</div>
        <div class="small muted center" style="margin-top:14px">${state.location.city} · بيانات Open-Meteo</div>`);
    };
    strip.addEventListener('click', openW);
    strip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openW(); } });
  });

  // ticking clock + countdown
  const tick = () => {
    const now = new Date();
    const p = nextPrayer(now);
    const cd = $('#npCount');
    if (cd) {
      const total = Math.max(0, Math.floor((p.at - now) / 1000));
      const hh = Math.floor(total / 3600);
      const mm = Math.floor((total % 3600) / 60);
      const ss = total % 60;
      cd.innerHTML = `<span class="hm">${toAr(pad2(hh))}:${toAr(pad2(mm))}</span><span class="sc">${toAr(pad2(ss))}</span>`;
      cd.setAttribute('dir', 'ltr');
    }
    const nm = $('#npName');
    if (nm) nm.textContent = `${t('prayer.' + p.key)} · ${fmtClock(p.hours)}`;
    const dt = $('#heroDate');
    if (dt) dt.textContent = `${gregorianLine(now)} · ${hijriShort(now)}`;
    const curKey = currentPrayerKey(now);
    $$('.t').forEach((el) => el.classList.toggle('now', el.dataset.k === curKey));
  };
  tick();
  tickTimer = setInterval(tick, 1000);
}

function updateCounters() {
  const doneSets = Adhkar.sets().length ? Adhkar.setsCompleted(state) : 0;
  const totalSets = 3;
  const a = $('#adhkarCount');
  const ar = $('#adhkarRing');
  if (a) a.textContent = `${toAr(doneSets)} / ${toAr(totalSets)}`;
  if (ar) ar.innerHTML = ring(doneSets / totalSets);

  const g = goalsScore();
  const gc = $('#goalsCount');
  const gr = $('#goalsRing');
  if (gc) gc.textContent = `${toAr(g.done)} / ${toAr(g.total)}`;
  if (gr) gr.innerHTML = ring(g.done / g.total);
}

function goalsScore() {
  let done = 0;
  const total = 10;
  for (const k of PRAYERS) if (state.goals.prayers[k]) done++;
  if (Adhkar.sets().length) done += Adhkar.setsCompleted(state);
  if (state.goals.quran) done++;
  if ((state.goals.tasbih || 0) >= 100) done++;
  return { done: Math.min(done, total), total };
}

/* ------------------------------------------------------------------ */
/* goals sheet                                                         */
/* ------------------------------------------------------------------ */
function openGoals() {
  const sets = Adhkar.sets();
  const rows = [
    ...PRAYERS.map((k) => ({
      key: k,
      title: `صلاة ${Prayer.PRAYER_NAMES[k]}`,
      on: !!state.goals.prayers[k],
      toggle: () => { state.goals.prayers[k] = !state.goals.prayers[k]; save(); },
    })),
    ...sets.map((s) => ({
      key: s.id,
      title: s.title,
      on: Adhkar.setProgress(state, s.id).completed === s.items.length,
      auto: true,
    })),
    { key: 'quran', title: 'ورد القرآن', on: !!state.goals.quran, auto: true },
    {
      key: 'tasbih', title: 'تسبيح ١٠٠', on: (state.goals.tasbih || 0) >= 100,
      sub: `${toAr(state.goals.tasbih || 0)} / ١٠٠`,
      tap: () => { state.goals.tasbih = Math.min(100, (state.goals.tasbih || 0) + 1); save(); },
    },
  ];

  const body = `
    <div class="small muted" style="margin:-4px 0 12px">أهداف يومية تُحسب تلقائيًا من عبادتك في التطبيق</div>
    <div id="goalRows">
      ${rows.map((r, i) => `
        <div class="opt ${r.on ? 'on' : ''}" data-i="${i}">
          <span class="check">${icon('check', 16)}</span>
          <span style="flex:1">${r.title}${r.sub ? ` <span class="small muted">${r.sub}</span>` : ''}</span>
          ${r.auto ? '<span class="small muted">تلقائي</span>' : ''}
        </div>`).join('')}
    </div>
    <div class="center small muted" style="margin-top:12px">${toAr(goalsScore().done)} من ${toAr(10)} اليوم</div>
  `;

  openSheet('إنجازات اليوم', body, (sheet) => {
    $$('.opt', sheet).forEach((el) => {
      el.addEventListener('click', () => {
        const r = rows[+el.dataset.i];
        if (r.auto) { toast('يُحسب تلقائيًا'); return; }
        if (r.toggle) r.toggle();
        if (r.tap) r.tap();
        el.classList.toggle('on', r.tap ? (state.goals.tasbih || 0) >= 100 : r.toggle ? !!state.goals.prayers[r.key] : r.on);
        if (r.sub) {
          const sp = $('span.small.muted', el);
          if (sp) sp.textContent = `${toAr(state.goals.tasbih || 0)} / ١٠٠`;
        }
        updateCounters();
      });
    });
  });
}

/* ------------------------------------------------------------------ */
/* more / settings                                                     */
/* ------------------------------------------------------------------ */
function checkBuildNote() {
  const note = $('#buildNote');
  if (!note) return;
  if (!('caches' in window)) { note.textContent = t('more.buildNote'); return; }
  caches.keys().then((keys) => {
    const mine = keys.filter((k) => k.startsWith('shampro-'));
    if (!mine.length) { note.textContent = t('more.buildNote'); return; }
    mine.sort();
    const newest = mine[mine.length - 1];
    note.textContent = newest === BUILD
      ? t('more.buildUpToDate')
      : t('more.buildStale', { build: newest });
  }).catch(() => { note.textContent = t('more.buildNote'); });
}

const ADHAN_VOICES = [
  { id: 'ramadan_sed', name: 'محمد رمضان سعد', latin: 'Muhammad Ramadan Saad', file: 'ramadan-sed' },
  { id: 'bukhari', name: 'عصام بخاري', latin: 'Issam Bukhari', file: 'bukhari' },
  { id: 'qazzaz', name: 'ناحي قزاز', latin: 'Nahi Qazzaz', file: 'qazzaz' },
  { id: 'qatami', name: 'ناصر القطامي', latin: 'Nasser Al-Qatami', file: 'qatami' },
  { id: 'ismail', name: 'إسماعيل الشيخ', latin: 'Ismail Al-Sheikh', file: 'ismail' },
  { id: 'abdulbasit', name: 'عبد الباسط عبد الصمد', latin: 'Abdulbasit Abdulsamad', file: 'abdulbasit' },
  { id: 'alafasy', name: 'مشاري راشد العفاسي', latin: 'Mishary Rashid Alafasy', file: 'alafasy' },
  { id: 'amadi', name: 'أحمد العمادي', latin: 'Ahmed Al-Imadi', file: 'amadi' },
];
/* اسم المؤذن بلغة الواجهة: العربي عربي، وغيره بالحروف اللاتينية المعتمدة */
const voiceName = (v) => (lang() === 'ar' ? v.name : (v.latin || v.name));
const SHORT_LABEL = 'أذان قصير';
const voiceOf = (id) => ADHAN_VOICES.find((x) => x.id === id) || ADHAN_VOICES[0];
const adhanSrc = (id, len) => `assets/audio/adhan-${voiceOf(id).file}-${len === 'short' ? 'short' : 'full'}.mp3`;

/* التسمية اللي بتظهر تحت «صوت الأذان»: اسم المؤذن للكامل، و«أذان قصير» للقصير */
/* القصّار مرقّمة: «أذان قصير ١» … «أذان قصير ٨» بترتيب الأصوات */
const shortLabelFor = (id) => {
  const n = ADHAN_VOICES.findIndex((v) => v.id === id) + 1;
  if (lang() === 'ar') return SHORT_LABEL + ' ' + toAr(n);
  const tpl = phrase(lang(), 'أذان قصير {n}') || phrase(lang(), SHORT_LABEL) || SHORT_LABEL;
  return tpl.split('{n}').join(String(n));
};
const shortLabelPlain = () => (lang() === 'ar' ? SHORT_LABEL : (phrase(lang(), SHORT_LABEL) || SHORT_LABEL));
/* الاسم المعروض = النغمة اللي فعلاً بتشتغل بوقت الصلاة، مش الصوت العام القديم */
const adhanLabel = () => {
  const at = ALERT_PRAYERS.map(([k]) => toneOf('at', k));
  const same = at.every((t) => t === at[0]);
  if (!same) return 'نغمات مختلفة لكل صلاة';
  const [v, l] = at[0].split(':');
  return l === 'short' ? shortLabelFor(v) : voiceName(voiceOf(v));
};
let adhanPreview = null;
/* الوضع الصامت وعدم الإزعاج: نقرأ الحالة من التطبيق، ولا نشغّل صوت من داخل الصفحة إذا كان الجوال صامتًا */
const quietState = () => {
  try {
    const n = window.ShamNative;
    if (n && typeof n.quietState === 'function') return String(n.quietState() || '');
  } catch (e) { /* bridge optional */ }
  return '';
};
const isQuiet = () => { const q = quietState(); return q === 'silent' || q === 'vibrate' || q === 'dnd'; };
let previewForceUntil = 0;
const stopPreview = () => {
  if (adhanPreview) { try { adhanPreview.pause(); } catch (e) { /* ignore */ } adhanPreview = null; }
};
/* وقف صوت المعاينة بالجسر الأصلي — يُنادى لما نطلع من اختيار الصوت أو من الشاشة */
const stopToneNative = () => {
  try { if (hasMethod('stopTone')) nativeCall('stopTone'); } catch (e) { /* bridge optional */ }
};
const stopAllTone = () => { stopPreview(); stopToneNative(); };

/* سكوت الأذان فوراً — نزول لوحة الإشعارات، أو ضغطة زر البور/إطفاء الشاشة، أثناء ما الأذان شغّال.
   إيقاف تام (stop) مش خفض صوت، فالصوت بيرجع طبيعي بالمرة الجاية.
   هاي الطبقة بتشتغل وقت التطبيق قدام وحي؛ أزرار الصوت والشاشة المطفية والتطبيق مسكّر
   ما بيمرقوا على الـWebView أبداً — هدول على الغلاف الأصلي (ContentObserver + SCREEN_ON/OFF). */
const bootAt = Date.now();
let lastAdhanStopAt = 0;
const stopAdhanNow = () => {
  const now = Date.now();
  if (now - lastAdhanStopAt < 500) return; /* blur وvisibilitychange بيجوا مع بعض — وقفة وحدة */
  lastAdhanStopAt = now;
  stopPreview();
  try { if (hasMethod('stopAdhan')) nativeCall('stopAdhan'); } catch (e) { /* bridge optional */ }
  stopToneNative();
};
const playPreview = (src, force) => {
  stopPreview();
  if (!force && isQuiet() && Date.now() > previewForceUntil) {
    previewForceUntil = Date.now() + 6000;
    toast(quietState() === 'dnd' ? 'الجهاز في وضع عدم الإزعاج — اضغط مرة ثانية للتشغيل' : 'الجهاز صامت — اضغط مرة ثانية للتشغيل', 3400);
    return;
  }
  /* داخل التطبيق: الأصوات بـres/raw وملفات assets/audio مش موجودة بالحزمة —
     فالمعاينة بتمرق على الجسر الأصلي بنفس مسار الأذان الحقيقي */
  const mm = /adhan-(.+)-(full|short)\.mp3$/.exec(src || '');
  const vv = mm ? ADHAN_VOICES.find((v) => v.file === mm[1]) : null;
  /* المعاينة بجسر مخصص: بيعزف الصوت اللي ضغط عليه بالضبط، وبلا أي إشعار.
     الجسر القديم ما فيه previewTone، فمنرجع لـtestAdhan متل قبل. */
  if (mm && hasMethod('previewTone')) {
    nativeCall('previewTone', vv ? vv.id : mm[1], mm[2]);
    return;
  }
  if (mm && hasMethod('testAdhan')) {
    nativeCall('testAdhan', vv ? vv.id : mm[1], mm[2]);
    return;
  }
  try {
    const a = new Audio(src);
    a.volume = 0.9;
    const limit = src.endsWith('notify.mp3') ? 99 : 10;
    a.addEventListener('timeupdate', () => { if (a.currentTime >= limit) { a.pause(); a.currentTime = 0; } });
    a.play().catch(() => {});
    adhanPreview = a;
  } catch (e) { /* no audio */ }
};


/* ---------- تنبيهات الصلاة: قبل الوقت وعنده، لكل صلاة مفتاحها ونغمتها ---------- */
const ALERT_PRAYERS = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
const PRE_PRESETS = [5, 10, 15, 20, 30];

const alertsState = () => {
  state.alerts = Object.assign({ preMinutes: 30, pre: {}, at: {}, preTone: {}, atTone: {} }, state.alerts || {});
  return state.alerts;
};
const alertOn = (grp, key) => {
  const a = alertsState();
  const v = a[grp][key];
  return v === undefined ? grp === 'at' : !!v;
};
/* نغمة صالحة دايماً: معرّف موجود بالقائمة + full|short — وإلا بيرجع للصوت العام */
const normTone = (t) => {
  const [v, l] = String(t || '').split(':');
  const voice = ADHAN_VOICES.some((x) => x.id === v)
    ? v
    : (ADHAN_VOICES.some((x) => x.id === state.adhan.voice) ? state.adhan.voice : ADHAN_VOICES[0].id);
  return `${voice}:${l === 'short' ? 'short' : 'full'}`;
};
const toneOf = (grp, key) => {
  const a = alertsState();
  return normTone(a[grp + 'Tone'][key] || `${state.adhan.voice}:${state.adhan.length === 'short' ? 'short' : 'full'}`);
};
const toneLabel = (t) => (String(t).endsWith(':short') ? shortLabelFor(String(t).split(':')[0]) : voiceName(voiceOf(String(t).split(':')[0])));
/* بنقرأ حالة التنبيهات من التطبيق أول ما تفتح الشاشة، عشان الشاشتين ما يختلفوا */
const pullAlerts = () => {
  try {
    if (window.ShamNative && typeof window.ShamNative.getPrayerAlerts === 'function') {
      const n = JSON.parse(window.ShamNative.getPrayerAlerts() || '{}');
      const a = alertsState();
      if (n.preMinutes) a.preMinutes = n.preMinutes;
      ['pre', 'at', 'preTone', 'atTone'].forEach((g) => { if (n[g]) a[g] = Object.assign(a[g] || {}, n[g]); });
      save();
    }
  } catch (e) { /* bridge optional */ }
};

/* اسم المدينة بلغة الواجهة: العربي بيعرض العربي، وغيره بيعرض الاسم اللاتيني من الداتا */
const cityDisplay = () => {
  const loc = state.location || {};
  const name = loc.city || '';
  if (!name) return '';
  if (lang() === 'ar') return name;
  if (loc.latin) return loc.latin;
  const hit = (CITIES || []).find((c) => c.city === name || (c.latin && c.latin === name));
  return (hit && hit.latin) || name;
};

/* اسم المدينة اللي بيشوفو الغلاف: بلغة الواجهة دايماً — وبينعاد بعتها بس تتبدّل اللغة */
const pushLocation = () => {
  try {
    const l = state.location || {};
    if (l.lat == null || l.lng == null) return;
    if (window.ShamNative && typeof window.ShamNative.setLocation === 'function') {
      window.ShamNative.setLocation(cityDisplay(), l.lat, l.lng);
    }
  } catch (e) { /* bridge optional */ }
};

const pushAlerts = () => {
  try {
    if (window.ShamNative && typeof window.ShamNative.setPrayerAlerts === 'function') {
      const a = alertsState();
      /* بنبعت نغمة محسومة لكل صلاة (وإلا التطبيق بيستعمل نغمته الافتراضية) */
      const out = { preMinutes: a.preMinutes, pre: {}, at: {}, preTone: {}, atTone: {} };
      ALERT_PRAYERS.forEach(([k]) => {
        out.pre[k] = alertOn('pre', k);
        out.at[k] = alertOn('at', k);
        out.preTone[k] = toneOf('pre', k);
        out.atTone[k] = toneOf('at', k);
      });
      /* قوالب نصوص الإشعارات بلغة الواجهة — النيتف ببني النص منها وقت الإنشاء،
         والأرقام بيحوّلها هو. إذا ما وصل قالب بيرجع عربي عندو. */
      out.lang = lang();
      out.strings = {
        'prayer.fajr': t('prayer.fajr'),
        'prayer.sunrise': t('prayer.sunrise'),
        'prayer.dhuhr': t('prayer.dhuhr'),
        'prayer.asr': t('prayer.asr'),
        'prayer.maghrib': t('prayer.maghrib'),
        'prayer.isha': t('prayer.isha'),
        at: t('notif.at'),        /* فيه {p} */
        card: t('notif.card'),    /* فيه {h} و{m} بس */
        left: t('time.left'),     /* فيه {h} {m} {s} */
        leftMin: t('notif.leftMin'),  /* أقل من ساعة: {m} بس */
        short: shortLabelPlain(),     /* وصف «أذان قصير» بلغة الواجهة بلا رقم */
        full: voiceName(voiceOf((alertsState().at && alertsState().at.fajr || state.adhan.voice))),
      };
      /* نصوص شاشات الغلاف (جافا) بلغة الواجهة */
      /* اسم الشروق كمان بمفاتيح بديلة — الغلاف بيقراه من أكتر من مكان */
      out.strings.sunrise = t('prayer.sunrise');
      out.ui = Object.assign({}, NATIVE_UI[lang()] || NATIVE_UI.en, {
        'prayer.fajr': t('prayer.fajr'), 'prayer.sunrise': t('prayer.sunrise'),
        'prayer.dhuhr': t('prayer.dhuhr'), 'prayer.asr': t('prayer.asr'),
        'prayer.maghrib': t('prayer.maghrib'), 'prayer.isha': t('prayer.isha'),
      });
      /* أسماء المؤذنين لكل صوت: لاتيني لغير العربي، عربي للعربي */
      out.voices = {};
      ADHAN_VOICES.forEach((v) => { out.voices['voice.' + v.id] = voiceName(v); });
      /* أسماء الأوقات الستة بلغة الواجهة بمفتاح الصلاة — الشروق معهم */
      out.names = {};
      ROW.forEach((k) => { out.names[k] = t('prayer.' + k); });
      /* مواقيت اليوم كاملة جاهزة للعرض (نفس تنسيق التطبيق) — بتشمل الشروق حتى يعبّي الغلاف خانتو */
      try {
        const tt = (nextPrayer() || {}).times || {};
        out.times = {};
        ROW.forEach((k) => { if (tt[k] != null) out.times[k] = fmtClock(tt[k]); });
      } catch (e) { out.times = {}; }
      /* اسم المدينة الحالي بلغة الواجهة — الغلاف بيعرضه متل ما هو */
      out.cityDisplay = cityDisplay();
      window.ShamNative.setPrayerAlerts(JSON.stringify(out));
    }
  } catch (e) { /* bridge optional */ }
};

function renderAlerts() {
  /* أي خروج من هالشاشة بيوقف الصوت */
  window.__screenCleanup = () => { stopAllTone(); };
  const a = alertsState();
  const row = (grp, key, name) => `
    <div class="row alert-row" data-g="${grp}" data-k="${key}">
      <span class="txt"><b>${name}</b>
        <small class="${grp === 'at' ? 'gold' : ''}" data-tone="${grp}:${key}">${grp === 'pre' ? 'قبل ' + toAr(a.preMinutes) + ' دقيقة · ' : ''}${toneLabel(toneOf(grp, key))}${grp === 'at' ? ' · تغيير النغمة' : ''}</small>
      </span>
      <span class="alert-sw ${alertOn(grp, key) ? 'on' : ''}" data-sw="${grp}:${key}"><i></i></span>
    </div>`;

  view().innerHTML = `
    <div class="page-head">
      <a class="back" href="#/more">${icon('chevron', 18)}</a>
      <div><h1>تنبيهات الصلاة</h1><div class="sub">تنبيه قبل كل وقت، وتنبيه عنده</div></div>
    </div>
    <div class="page stack">
      <div class="frame">
        <div class="alert-head">
          <b>تنبيهات ما قبل الأوقات</b>
          <button class="chip" id="preChip">قبل ${toAr(a.preMinutes)} دقيقة</button>
        </div>
        ${ALERT_PRAYERS.map(([k, n]) => row('pre', k, n)).join('')}
      </div>
      <div class="frame">
        <div class="alert-head"><b>تنبيهات حين الأوقات</b><span class="chip">الأذان</span></div>
        ${ALERT_PRAYERS.map(([k, n]) => row('at', k, n)).join('')}
      </div>
      <div class="small muted" style="text-align:center;padding:2px 0 6px">الشروق مش صلاة — ما إله تنبيه</div>
    </div>`;

  decorateFrames(view());


  $$('.alert-sw', view()).forEach((el) => el.addEventListener('click', () => {
    const [grp, key] = el.dataset.sw.split(':');
    const a2 = alertsState();
    const next = !alertOn(grp, key);
    a2[grp][key] = next;
    el.classList.toggle('on', next);
    save();
    pushAlerts();
  }));

  $$('[data-tone]', view()).forEach((el) => el.addEventListener('click', () => {
    const [grp, key] = el.dataset.tone.split(':');
    openTonePicker(grp, key);
  }));

  $('#preChip').addEventListener('click', () => {
    const a2 = alertsState();
    const i = PRE_PRESETS.indexOf(a2.preMinutes);
    a2.preMinutes = PRE_PRESETS[(i + 1) % PRE_PRESETS.length];
    save();
    pushAlerts();
    renderAlerts();
  });
}

function openTonePicker(grp, key) {
  const cur = toneOf(grp, key);
  const items = ADHAN_VOICES.map((v) => ({ v: v.id + ':full', label: voiceName(v) }))
    .concat(ADHAN_VOICES.map((v) => ({ v: v.id + ':short', label: shortLabelFor(v.id) })));
  openSheet(grp === 'at' ? 'نغمة وقت الصلاة' : 'نغمة ما قبل الصلاة', items.map((it) => `
    <div class="opt ${it.v === cur ? 'on' : ''}" data-v="${it.v}" style="width:100%">
      <span class="check">${icon('check', 16)}</span>
      <span style="flex:1;text-align:right"><b>${it.label}</b></span>
      <button class="play" data-p="${it.v}" aria-label="اسمع">${icon('play', 18)}</button>
    </div>`).join(''), (sheet, close) => {
    let playing = null;
    const mark = () => $$('.play[data-p]', sheet).forEach((b) => b.classList.toggle('playing', b.dataset.p === playing));
    $$('.play[data-p]', sheet).forEach((btn) => btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const v = btn.dataset.p;
      if (playing === v) { stopPreview(); playing = null; mark(); return; }
      const parts = v.split(':');
      playing = v;
      mark();
      playPreview(adhanSrc(parts[0], parts[1]), true);
    }));
    $$('.opt[data-v]', sheet).forEach((el) => el.addEventListener('click', () => {
      stopAllTone();
      playing = null;
      const a2 = alertsState();
      a2[grp + 'Tone'][key] = el.dataset.v;
      save();
      pushAlerts();
      close();
      renderAlerts();
      toast(`النغمة: ${toneLabel(el.dataset.v)}`);
    }));
    const closeWatcher = setInterval(() => {
      if (!sheet.classList.contains('on')) { stopAllTone(); playing = null; clearInterval(closeWatcher); }
    }, 400);
    /* تسكير فوري بالضغط على الخلفية أو زر الرجوع كمان بيمرق من نفس الفحص */
  });
}


/* ------------------------------------------------------------------ */
/* keep the adhan working — device permissions                          */
/* ------------------------------------------------------------------ */
function bridges() {
  try { return [window.ShamPro, window.ShamNative].filter((x) => x && typeof x === 'object'); } catch (e) { return []; }
}

function nativeCall(name, ...args) {
  for (const S of bridges()) {
    if (typeof S[name] !== 'function') continue;
    try { return S[name](...args); } catch (e) { return false; }
  }
  return undefined;
}

/* كل الحالات بنداء واحد: permissionState() بترجّع JSON */
function permissionState() {
  const raw = nativeCall('permissionState');
  if (typeof raw === 'string') {
    try { const o = JSON.parse(raw); if (o && typeof o === 'object') return o; } catch (e) { /* ignore */ }
  }
  if (raw && typeof raw === 'object') return raw;
  return null;
}

const KEEP_TOUCHED = {};   // التشغيل التلقائي ما بينفع نتحقق منه — بنعلّمه إنه انفتح

/* حالة كل بند من الجسر الأصلي: getSettingsStatus() بترجّع JSON */
function settingsStatus() {
  const raw = nativeCall('getSettingsStatus');
  if (typeof raw === 'string') {
    try { const o = JSON.parse(raw); if (o && typeof o === 'object') return o; } catch (e) { /* ignore */ }
  }
  if (raw && typeof raw === 'object') return raw;
  return null;
}

/* التشغيل التلقائي ما في API بيقرأ حالته — تأكيد المستخدم بينحفظ على الجهاز */
const AUTOSTART_KEY = 'keep.autostart.on';
function autostartConfirmed() {
  try { return !!localStorage.getItem(AUTOSTART_KEY); } catch (e) { return false; }
}
function confirmAutostart() {
  try { localStorage.setItem(AUTOSTART_KEY, new Date().toISOString()); } catch (e) { /* ignore */ }
}

function keepRows() {
  const ps = permissionState();
  const gs = settingsStatus();
  const flag = (key, getter) => (ps && typeof ps[key] === 'boolean' ? ps[key] : nativeCall(getter) === true);
  /* الحالة من getSettingsStatus إذا موجودة، وإلا من الفحص القديم */
  const known = (k, key, getter) => {
    if (gs && typeof gs[k] === 'boolean') return gs[k];
    if (gs) return false;               /* الجسر بيرجّع الحالة كاملة — إذا الحقل غايب يعني مش مفعّل */
    return flag(key, getter);
  };
  const autoState = gs && typeof gs.autostart === 'boolean' ? gs.autostart : null;
  return [
    { id: 'notif', title: 'الإشعارات', sub: 'بدونها ما يطلع أي تنبيه',
      done: known('notifications', 'notif', 'notifGranted'), actLabel: 'افتح الإعدادات' },
    { id: 'exact', title: 'التنبيه الدقيق', sub: 'يخلّي الأذان يضرب بالوقت بالضبط',
      done: known('exactAlarm', 'exact', 'exactAlarmGranted'), actLabel: 'افتح الإعدادات' },
    { id: 'battery', title: 'البطارية بلا قيود', sub: 'عشان النظام ما يوقف التطبيق بالخلفية',
      done: known('battery', 'battery', 'batteryUnrestricted'), actLabel: 'افتح الإعدادات' },
    { id: 'autostart', title: 'التشغيل التلقائي',
      sub: (autoState === true || autostartConfirmed())
        ? 'شاشة الشركة — تختلف من جوال لجوال'
        : 'شاشة الشركة — بعد ما تفعّله ارجع واضغط تأكيد',
      done: autoState === true || autostartConfirmed(), confirm: autoState === null && !autostartConfirmed(),
      actLabel: 'افتح الإعدادات' },
  ];
}

/* كل بند بيفتح شاشته بالضبط — وإذا الدالة الأصلية مش موجودة منرجع لشاشة إعدادات التطبيق */
const KEEP_SCREENS = {
  /* بند الإشعارات: شاشة إشعارات التطبيق بس — بلا طلب إذن صامت وبلا بديل غلط */
  notif: ['openNotificationSettings'],
  exact: ['openExactAlarmSettings', 'openSettings'],
  battery: ['openBatterySettings', 'requestIgnoreBatteryOptimizations', 'openSettings'],
  autostart: ['openAutostartSettings', 'openSettings'],
};

function openKeepScreen(id) {
  const chain = KEEP_SCREENS[id] || ['openSettings'];
  for (const m of chain) {
    if (!hasMethod(m)) continue;
    try { const r = nativeCall(m); if (r === false) continue; } catch (e) { continue; }
    return true;
  }
  return false;
}

function hasMethod(name) {
  return bridges().some((S) => { try { return typeof S[name] === 'function'; } catch (e) { return false; } });
}

let keepScrollY = 0;

/* أول تشغيل: شاشة الأذان اختيارية — بتنعرض مرة وحدة وبعدها ما بترجع */
/* شاشة أول تشغيل للتطبيق الأصلي بس — بالويب ما تطلع */
const inNativeApp = () => { try { return !!(window.ShamNative && typeof window.ShamNative === 'object'); } catch (e) { return false; } };
const FIRST_ADHAN_KEY = 'sham.firstRun.adhan';
const firstAdhanDone = () => { try { return localStorage.getItem(FIRST_ADHAN_KEY) === '1'; } catch (e) { return true; } };
const markFirstAdhan = () => { try { localStorage.setItem(FIRST_ADHAN_KEY, '1'); } catch (e) { /* ignore */ } };

function renderKeepAdhan() {
  /* منحفظ مكان السكرول بس إذا نحن أصلاً على هالشاشة (مش لما نجيها من «المزيد») */
  try { keepScrollY = location.hash.includes('keep-adhan') ? Math.max(0, Math.round(window.scrollY || document.documentElement.scrollTop || 0)) : 0; } catch (e) { keepScrollY = 0; }
  syncNotifEnabled();
  const app = inApp();
  const supported = nativeCall('autostartSupported');
  const autostartOk = supported !== false;

  const rowHtml = (it, i) => {
    let right;
    if (it.done) {
      right = `<span class="guide-state">${icon('check', 15)} مفعّل</span>`;
    } else if (it.confirm) {
      right = app
        ? `<span class="guide-col"><button class="guide-btn" data-act="${it.id}">${it.actLabel}</button><button class="guide-mini" data-confirm="${it.id}">أنا فعّلته</button></span>`
        : `<span class="guide-state muted-state">داخل التطبيق</span>`;
    } else if (it.noState) {
      right = app ? `<button class="guide-btn" data-act="${it.id}">${it.actLabel}</button>` : `<span class="guide-state muted-state">داخل التطبيق</span>`;
    } else if (it.id === 'autostart' && !autostartOk) {
      right = `<span class="guide-state muted-state">جهازك ما فيه هالشاشة</span>`;
    } else if (!app) {
      right = `<span class="guide-state muted-state">داخل التطبيق</span>`;
    } else if (KEEP_SCREENS[it.id].some((m) => hasMethod(m))) {
      right = `<button class="guide-btn" data-act="${it.id}">${it.actLabel}</button>`;
    } else {
      right = `<span class="guide-state muted-state">مو متاح</span>`;
    }
    /* الصف كله بيفتح نفس الشاشة — الزر أوضح بس */
    return `
      <div class="row guide-row ${it.done ? 'done' : ''}" data-open="${it.id}">
        <span class="guide-num">${toAr(i + 1)}</span>
        <span class="txt"><b>${it.title}</b><small>${it.sub}</small></span>
        ${right}
      </div>`;
  };

  view().innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>خلي الأذان يشتغل دايماً</h1><div class="sub">أربع خطوات على جهازك</div></div>
    </div>
    <div class="page">
      <div class="frame" style="padding:14px 15px;margin-bottom:14px">
        <div class="small" style="line-height:1.9">الأذان يطلع من جوالك نفسه، وبعض الجوالات توقف التطبيقات بالخلفية — فعّل الأربعة وخلّص.</div>
      </div>
      ${keepRows().map((it, i) => rowHtml(it, i)).join('')}

      ${app ? '' : `<div class="center small muted" style="margin-top:16px">هالإعدادات تنفتح من تطبيق أندرويد على جوالك.</div>`}
      <div class="center small muted" style="margin-top:14px">بعد ما ترجع من أي شاشة، الحالة بتتحدّث لحالها.</div>
    </div>`;

  decorateFrames(view());
  if (app && !firstAdhanDone()) {
    /* مساحة تحت المحتوى قد الشريط الثابت حتى ما ينغطي شي */
    const pg = view().querySelector('.page');
    if (pg) pg.style.paddingBottom = 'calc(var(--tabbar-h) + env(safe-area-inset-bottom) + 104px)';
    const bar = document.createElement('div');
    bar.className = 'first-bar';
    bar.innerHTML = `<button class="btn" id="firstSkip">بعدين</button><button class="btn solid" id="firstDone">تم</button>`;
    view().appendChild(bar);
  }
  if (keepScrollY) { window.scrollTo(0, keepScrollY); }

  const goKeep = (id) => {
    if (!id) return;
    const it = keepRows().find((x) => x.id === id);
    if (!it) return;
    const ok = openKeepScreen(id);
    if (!ok) {
      /* ما فتحت الشاشة: ما منتحرّك من مكاننا ولا منعيد الرسم */
      toast('ما قدرنا نفتح شاشة الإعدادات — افتحها من إعدادات النظام', 3200);
      return;
    }
    if (it.manual) KEEP_TOUCHED[it.id] = true;
    /* تحديث الحالة بعد الرجوع — بلا ما نضيّع مكان السكرول */
    setTimeout(() => refreshSettingsStatus(), 600);
  };
  $$('.guide-btn', view()).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); goKeep(b.dataset.act); }));
  refreshAdhanSchedule(false);
  const finishFirst = () => {
    markFirstAdhan();
    try { history.replaceState(null, '', '#/'); } catch (e) { /* ignore */ }
    route();
  };
  const fd = $('#firstDone');
  if (fd) fd.addEventListener('click', () => { toast('تمام — إذا احتجت شي راجع «المزيد»', 2600); finishFirst(); });
  const fs2 = $('#firstSkip');
  if (fs2) fs2.addEventListener('click', () => { finishFirst(); });
  $$('.guide-mini', view()).forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (b.dataset.confirm === 'autostart') { confirmAutostart(); toast('سجّلنا إنك فعّلت التشغيل التلقائي', 2400); }
    refreshSettingsStatus();
  }));
  $$('.guide-row', view()).forEach((r) => r.addEventListener('click', () => goKeep(r.dataset.open)));
}

/* إعادة قراءة حالة البنود — بينادى من الجسر عند رجوع التطبيق، ومن المتصفح كمان */
function refreshSettingsStatus() {
  if (location.hash.replace(/^#\/?/, '').split('/')[0] === 'keep-adhan') renderKeepAdhan();
}
/* الاسم القديم — منخلّيه حتى ما ينكسر شي */
const refreshKeepAdhan = refreshSettingsStatus;

/* الباني بينادي window.onNativeResume() من onResume */
window.onNativeResume = refreshSettingsStatus;
window.ShamProNative = window.ShamProNative || {};
window.ShamProNative.onResume = refreshSettingsStatus;
window.shamproRefreshPermissions = refreshSettingsStatus;
document.addEventListener('shampro:resume', refreshSettingsStatus);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refreshSettingsStatus(); refreshAdhanSchedule(false); } });
window.addEventListener('focus', refreshSettingsStatus);
window.addEventListener('pageshow', refreshSettingsStatus);
window.addEventListener('load', () => { if (location.hash.includes('keep-adhan')) refreshSettingsStatus(); });

function aiRowText() {
  const ai = state.ai || {};
  const fresh = ai.remainingDay === todayKey() && typeof ai.remaining === 'number';
  if (fresh && ai.remaining <= 0) return 'خلص حد اليوم — بيرجع يشتغل بكرة';
  if (fresh) return `باقي ${toAr(ai.remaining)} من ${toAr(ai.limit || 10)} سؤال اليوم`;
  return 'اسأل عن التطبيق وأذكارك وبرنامجك';
}

function renderMore() {
  const loc = state.location;
  const acct = (() => { try { return Account.rowInfo ? Account.rowInfo(state) : null; } catch (e) { return null; } })();
  const card = (o) => `<${o.tag || 'a'} class="more-card"${o.href ? ` href="${o.href}"` : ''}${o.id ? ` id="${o.id}"` : ''} data-g="${o.big ? 'big' : 'sm'}">
      <span class="g">${icon(o.ic, o.big ? 34 : 24)}</span><b dir="auto">${o.label}</b></${o.tag || 'a'}>`;
  view().innerHTML = `
    <div class="page-head">
      <div><h1>${t('more.title')}</h1><div class="sub">${t('more.sub')}</div></div>
    </div>
    <div class="page more-page">
      <div class="more-row2">
        ${card({ href: '#/mosques', ic: 'kaaba', label: t('more.mosques'), big: true })}
        ${card({ tag: 'button', id: 'acctRow', ic: 'user', label: t('more.account'), big: true })}
      </div>
      <div class="more-sec">${t('more.secWorship')}</div>
      <div class="more-row3">
        ${card({ href: '#/games', ic: 'gamepad', label: t('more.games') })}
        ${card({ href: '#/khatma', ic: 'users', label: t('more.khatma') })}
        ${card({ href: '#/halal', ic: 'utensils', label: t('more.halal') })}
        ${card({ href: '#/occasions', ic: 'isha', label: t('more.occasions'), id: 'occRow' })}
        ${card({ href: '#/fasting', ic: 'crescent', label: t('more.fasting') })}
        ${card({ href: '#/gratitude', ic: 'star', label: t('more.gratitude') })}
        ${card({ tag: 'button', id: 'goalsRow', ic: 'medal', label: t('more.goals') })}
        ${card({ href: '#/ramadan', ic: 'isha', label: t('more.ramadan') })}
        ${card({ href: '#/studio', ic: 'card', label: t('more.studio') })}
        ${card({ href: '#/academy', ic: 'medal', label: t('more.academy') })}
        ${card({ href: '#/ai', ic: 'spark', label: t('more.ai') })}
        ${card({ href: '#/insights', ic: 'chart', label: t('more.insights') })}
      </div>
      <div class="more-sec">${t('more.secSettings')}</div>
      <div class="more-row3 settings">
        ${card({ tag: 'button', id: 'locRow', ic: 'pin', label: t('more.loc') })}
        ${card({ tag: 'button', id: 'methodRow', ic: 'sun', label: t('more.method') })}
        ${card({ href: '#/alerts', id: 'alertsRow', ic: 'bellSound', label: t('more.alerts') })}
        ${card({ href: '#/notifications', id: 'notifRow', ic: 'bell2', label: t('more.notif') })}
        ${card({ href: '#/keep-adhan', id: 'keepRow', ic: 'battery', label: t('more.keepAdhan') })}
        ${card({ tag: 'button', id: 'themeRow', ic: 'palette', label: t('more.theme') })}
        ${card({ tag: 'button', id: 'seniorRow', ic: 'users', label: t('more.senior') })}
        ${card({ href: '#/reminders', ic: 'bell', label: t('more.reminders') })}
        ${card({ tag: 'button', id: 'langRow', ic: 'globe', label: t('more.language') })}
        ${card({ tag: 'button', id: 'sourcesRow', ic: 'info', label: t('more.sources') })}
        ${card({ href: '#/privacy', id: 'privRow', ic: 'lock', label: t('more.privacy') })}
      </div>
      <div class="center small muted" style="margin-top:18px">${t('app.name')} · <span dir="ltr" style="unicode-bidi:isolate">${BUILD}</span><br><span id="buildNote">${t('more.buildNote')}</span></div>
    </div>`;

  decorateFrames(view());
  $('#acctRow').addEventListener('click', () => Account.openAccount(state, save, renderMore));
  const seniorRow = $('#seniorRow');
  if (seniorRow) seniorRow.addEventListener('click', (e) => Senior.open(state, save, goSeniorRoute, seniorApi(), { x: e.clientX, y: e.clientY }));
  $('#goalsRow').addEventListener('click', openGoals);
  /* اللغة: قائمة الـ١٧ + «لغة الجهاز» — التغيير فوري وبينحفظ */
  const langRow = $('#langRow');
  if (langRow) langRow.addEventListener('click', () => {
    const cur = savedChoice();
    const row = (code, name, note) => `<button class="opt ${cur === code ? 'on' : ''}" data-lang="${code}" style="width:100%;text-align:start">
        <span class="check">${cur === code ? icon('check', 16) : ''}</span>
        <span style="flex:1;margin-inline-start:8px">${name}${note ? ` <span class="small muted">${note}</span>` : ''}</span></button>`;
    const list = LANGS.map((l) => row(l.c, l.name, l.c === detectLang() && l.c !== 'ar' ? '' : '')).join('');
    openSheet(t('lang.title'), `
      ${row('device', t('lang.device'), t('lang.deviceNote'))}
      <div style="height:8px"></div>
      ${list}`, (sheet, close) => {
      sheet.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
        const code = b.getAttribute('data-lang');
        const target = code === 'device' ? detectLang() : code;
        close();
        saveChoice(code);
        /* اللغة بتنقلب فوراً تحت الطبقة، والطبقة بتضل ٣ ثواني وبعدها بتنكشف الواجهة باللغة الجديدة */
        setLang(target);
        renderMore();
        try { showLangChange(t('lang.changing')); } catch (e) { /* الطبقة اختيارية */ }
        /* الإشعارات الجاية لازم تكون باللغة الجديدة */
        try { pushAlerts(); } catch (e) { /* bridge optional */ }
        try { pushLocation(); } catch (e) { /* bridge optional */ }
      }));
    });
  });
  checkBuildNote();

  const applyCity = (c, source) => {
    state.location = { lat: c.lat, lng: c.lng, city: c.city, latin: c.latin || '', country: c.country, cc: c.cc || '', tz: c.tz || '', source };
    syncDiyanet(true);
    save();
    pushLocation();
    renderMore();
    scheduleReminders();
    refreshAdhanSchedule(true);   /* المدينة تغيّرت — نعيد جدولة الأذان */
    toast(`تم ضبط الموقع على ${c.city}`);
  };

  $('#locRow').addEventListener('click', () => {
    let data = null;
    let query = '';
    let view = 'home';
    const CAP = 150;

    openSheet('تحديد موقعك', `
      <div class="loc-search">
        ${icon('search', 16)}
        <input id="locQuery" type="search" inputmode="search" placeholder="ابحث عن مدينة بالعربية أو بالإنجليزية" autocomplete="off">
      </div>
      <button class="opt" id="gpsOpt" style="width:100%;text-align:right">
        ${icon('target', 18)}<span style="flex:1;margin-inline-start:8px">حدد موقعي تلقائيًا</span>
      </button>
      <div class="small muted" id="gpsState" style="margin:8px 4px 2px;min-height:18px">يأخذ موقعك ويختار أقرب مدينة من القائمة</div>
      <div id="locList" class="loc-list"></div>
    `, (sheet, close) => {
      const listEl = $('#locList', sheet);
      const inputEl = $('#locQuery', sheet);
      const stateNote = $('#gpsState', sheet);

      /* كل صف بيحمل مفتاح مدينته، والاختيار بيرجّع نفس الكائن يلي رسم الصف —
         بلا مطابقة إحداثيات دقيقة (قائمة CITIES المدمجة وملف المدن إحداثياتهم مختلفة). */
      const rowKey = (c) => `${c.lat}|${c.lng}|${c.city}`;
      const lookup = new Map();

      /* اسم المدينة بلغة الواجهة: العربي عربي، وغيره الاسم اللاتيني المعتمد */
      const cityLabel = (c) => (lang() === 'ar' ? c.city : (c.latin || c.city));
      const rowHtml = (c, extra = '') => {
        lookup.set(rowKey(c), c);
        return `
        <button class="opt ${c.city === loc.city && Math.abs(c.lat - loc.lat) < 0.02 ? 'on' : ''}" data-k="${rowKey(c)}" data-lat="${c.lat}" data-lng="${c.lng}" style="width:100%;text-align:right">
          <span class="check">${icon('check', 16)}</span>
          <span style="flex:1">${cityLabel(c)}${extra}</span>
        </button>`;
      };

      const pick = (c) => { close(); applyCity(c, 'manual'); };

      const bindRows = (container) => {
        $$('.opt[data-k]', container).forEach((el) => {
          el.addEventListener('click', () => {
            const hit = lookup.get(el.dataset.k)
              || (data ? data.cities : CITIES).find((c) => `${c.lat}|${c.lng}|${c.city}` === el.dataset.k);
            if (hit) pick(hit);
            else toast('تعذّر اختيار المدينة — جرّب من البحث');
          });
        });
      };

      let regionNames = null;
      try { if (lang() !== 'ar' && typeof Intl !== 'undefined' && Intl.DisplayNames) regionNames = new Intl.DisplayNames([lang()], { type: 'region' }); } catch (e) { regionNames = null; }
      const countryLabel = (cc, fallback) => {
        if (regionNames && cc) { try { const n = regionNames.of(String(cc).toUpperCase()); if (n && n !== cc) return n; } catch (e) { /* ignore */ } }
        return (data && data.countries[cc]) || fallback || cc;
      };

      const paint = () => {
        if (view === 'home' && !query) {
          const home = CITIES.slice(0, 30);
          listEl.innerHTML = `
            <div class="small muted loc-group">مدن شائعة</div>
            ${home.map((c) => rowHtml(c, `<span class="small muted"> · ${countryLabel(c.cc, c.country)}</span>`)).join('')}
            <div class="small muted loc-group">كل الدول${data ? ` · ${toAr(Object.keys(data.countries).length)}` : ' · جارٍ التحميل…'}</div>
            <div id="countryGrid" class="country-grid"></div>`;
          const grid = $('#countryGrid', listEl);
          if (data) {
            const counts = new Map();
            for (const c of data.cities) counts.set(c.cc, (counts.get(c.cc) || 0) + 1);
            const countries = Object.entries(data.countries)
              .map(([cc, name]) => ({ cc, name: countryLabel(cc, name), count: counts.get(cc) || 0 }))
              .filter((c) => c.count > 0)
              .sort((a, b) => a.name.localeCompare(b.name, lang() === 'ar' ? 'ar' : 'en'));
            grid.innerHTML = countries
              .map((c) => `<button class="country-chip" data-cc="${c.cc}">${c.name} <span class="small muted">${toAr(c.count)}</span></button>`)
              .join('');
            $$('.country-chip', grid).forEach((el) => el.addEventListener('click', () => {
              view = el.dataset.cc;
              query = '';
              inputEl.value = '';
              paint();
            }));
          }
          bindRows(listEl);
          return;
        }

        let items = [];
        if (query) {
          const q = Util.normCity(query);
          const pool = data ? data.cities : CITIES;
          items = pool.filter((c) => Util.normCity(c.city).includes(q) || Util.normCity(c.latin || '').includes(q));
          items.sort((a, b) => (b.pop || 0) - (a.pop || 0));
        } else if (view !== 'home') {
          items = (data ? data.cities : CITIES).filter((c) => c.cc === view);
        }

        const shown = items.slice(0, CAP);
        const groups = new Map();
        for (const c of shown) {
          const key = c.cc || c.country;
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(c);
        }

        let html = '';
        if (query) html += `<div class="small muted loc-group">${toAr(items.length)} نتيجة</div>`;
        if (!query && view !== 'home') {
          html += `<button class="opt" id="locBack" style="width:100%;text-align:right">${icon('chevron', 16)}<span style="flex:1;margin-inline-start:8px">كل الدول</span></button>`;
        }
        for (const [cc, list] of groups) {
          html += `<div class="small muted loc-group">${countryLabel(cc, list[0].country)}</div>`;
          html += list.map((c) => rowHtml(c)).join('');
        }
        if (items.length > CAP) {
          html += `<div class="small muted" style="margin:12px 4px">أول ${toAr(CAP)} من ${toAr(items.length)} — اكتب اسم المدينة للوصول إليها</div>`;
        }
        if (!items.length) html += `<div class="small muted" style="margin:16px 4px">لا توجد مدينة بهذا الاسم — جرّب كتابة الاسم بالإنجليزية</div>`;
        listEl.innerHTML = html;
        const back = $('#locBack', listEl);
        if (back) back.addEventListener('click', () => { view = 'home'; query = ''; inputEl.value = ''; paint(); });
        bindRows(listEl);
      };

      let timer = null;
      inputEl.addEventListener('input', () => {
        query = inputEl.value.trim();
        clearTimeout(timer);
        timer = setTimeout(paint, 90);
      });

      paint();
      Util.loadCities().then((d) => {
        if (!d) return;
        data = d;
        if (!query) paint();
      });

      $('#gpsOpt', sheet).addEventListener('click', () => {
        const note = stateNote;
        if (!navigator.geolocation) {
          note.textContent = 'هذا الجهاز لا يوفّر خدمة الموقع — اختر مدينتك من القائمة';
          return;
        }
        note.textContent = 'جارٍ تحديد موقعك…';
        navigator.geolocation.getCurrentPosition((pos) => {
          const { latitude, longitude } = pos.coords;
          const pool = data ? data.cities : CITIES;
          const near = pool
            .map((c) => ({ c, d: Math.hypot(c.lat - latitude, c.lng - longitude) }))
            .sort((a, b) => a.d - b.d)[0];
          close();
          applyCity(near.c, 'gps');
        }, (err) => {
          note.textContent = err && err.code === 1
            ? 'لم يُسمح بالوصول إلى الموقع — اختر مدينتك من القائمة'
            : 'تعذّر تحديد موقعك الآن — اختر مدينتك من القائمة';
        }, { timeout: 12000, maximumAge: 60000 });
      });
    });
  });

  $('#methodRow').addEventListener('click', () => {
    const auto = state.methodMode !== 'manual';
    const autoLabel = Prayer.METHODS[Prayer.methodForCountry(state.location.country, state.location.cc)].label;
    openSheet('طريقة الحساب', `
      <button class="opt ${auto ? 'on' : ''}" data-k="auto" style="width:100%;text-align:right">
        <span class="check">${icon('check', 16)}</span>
        <span style="flex:1">تلقائي حسب البلد <span class="small muted">${autoLabel}</span></span>
      </button>
      ${Object.entries(Prayer.METHODS).map(([k, m]) => `
      <button class="opt ${!auto && k === state.method ? 'on' : ''}" data-k="${k}" style="width:100%;text-align:right">
        <span class="check">${icon('check', 16)}</span><span style="flex:1">${m.label}</span>
      </button>`).join('')}`, (sheet, close) => {
      $$('.opt', sheet).forEach((el) => el.addEventListener('click', () => {
        const k = el.dataset.k;
        if (k === 'auto') { state.methodMode = 'auto'; }
        else { state.methodMode = 'manual'; state.method = k; }
        save(); close(); renderMore();
        toast(k === 'auto' ? `المواقيت حسب البلد: ${autoLabel}` : `تم تثبيت ${Prayer.METHODS[k].label}`);
      }));
    });
  });


  $('#themeRow').addEventListener('click', () => {
    const current = state.theme === 'emerald' || !state.theme ? 'royal' : state.theme;
    openSheet('المظهر', THEMES.map((t) => `
      <button class="opt ${t.id === current ? 'on' : ''}" data-t="${t.id}" style="width:100%;text-align:right">
        <span class="check">${icon('check', 16)}</span>
        <span style="flex:1">${t.name} <span class="small muted">${t.sub}</span></span>
        <span class="theme-swatch">${t.sw.map((c) => `<i style="background:${c}"></i>`).join('')}</span>
      </button>`).join(''), (sheet, close) => {
      $$('.opt', sheet).forEach((el) => el.addEventListener('click', () => {
        state.theme = el.dataset.t;
        applyTheme();
        save();
        close();
        renderMore();
        toast(`المظهر: ${themeName()}`);
      }));
    });
  });

  $('#sourcesRow').addEventListener('click', () => {
    openSheet('المصادر', `
      <div class="small" style="line-height:2.1">
        <b class="gold">القرآن الكريم</b><br>
        النص العثماني من مشروع تنزيل (Tanzil.net) عبر واجهة alquran.cloud — ٦٢٣٦ آية، لم يُعدَّل حرف.<br><br>
        <b class="gold">الأذكار</b><br>
        من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني (hisnmuslim.com).<br><br>
        <b class="gold">مواقيت الصلاة</b><br>
        حساب فلكي على الجهاز بخوارزمية PrayTimes (حميد زرربي زاده)، بطريقة ديانات تركيا:
        زاوية الفجر ١٨°، العشاء ١٧°، تعديلات الشروق −٧ والظهر +٥ والعصر +٤ والمغرب +٧ دقائق.<br><br>
        <b class="gold">القبلة</b><br>
        زاوية الدائرة العظمى إلى الكعبة (٢١٫٤٢٢٥° شمالًا، ٣٩٫٨٢٦٢° شرقًا).<br><br>
        <b class="gold">الطقس</b><br>
        Open-Meteo — يُحدَّث كل ٣٠ دقيقة عند توفر الشبكة.<br><br>
        <b class="gold">الأذان</b><br>
        ثمانية أصوات، كل صوت بنسخة كاملة ونسخة قصيرة — الملفات كما وصلت من المستخدم.<br><br>
        <b class="gold">تقويم ديانت</b><br>
        للمدن التركية تُقرأ المواقيت من جدول ديانات تركيا المنشور (عبر ezanvakti.emushaf.net)،
        ويُخزَّن على الجهاز ويُحدَّث مرة يوميًا. المدن اللي ما إلها جدول تُحسب فلكيًا ويُذكر ذلك على الشاشة.<br><br>
        <b class="gold">المدن</b><br>
        GeoNames (cities15000) — الإحداثيات والمناطق الزمنية كما هي في المصدر، برخصة CC BY 4.0.<br><br>
      </div>`);
  });

}

function applyTheme() {
  const t = state.theme === 'emerald' || !state.theme ? 'royal' : state.theme;
  document.documentElement.dataset.theme = t === 'royal' ? '' : t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const colors = { royal: '#102D28', midnight: '#0B211D', goldnight: '#0A0A0B', ivory: '#F5F2E9', burgundy: '#3A0F1C' };
    meta.setAttribute('content', colors[t] || '#102D28');
  }
}

const THEMES = [
  { id: 'royal', name: 'الزمردي الملكي', sub: 'الأساسي', sw: ['#102D28', '#17483B', '#D9C18B'] },
  { id: 'midnight', name: 'الزمردي الليلي', sub: 'أغمق قليلًا', sw: ['#0B211D', '#123A31', '#D9C18B'] },
  { id: 'goldnight', name: 'ليلي ذهبي', sub: 'أسود وذهب', sw: ['#0A0A0B', '#17171A', '#D9C18B'] },
  { id: 'ivory', name: 'عاجي فاتح', sub: 'نهاري', sw: ['#F5F2E9', '#A9884C', '#16302A'] },
  { id: 'burgundy', name: 'عنابي ملكي', sub: 'خمري وذهب', sw: ['#3A0F1C', '#4E1626', '#D9C18B'] },
];

const themeName = () => (THEMES.find((t) => t.id === (state.theme === 'emerald' ? 'royal' : state.theme)) || THEMES[0]).name;

/* ------------------------------------------------------------------ */
/* notifications screen                                                */
/* ------------------------------------------------------------------ */
const inApp = () => typeof window !== 'undefined' && bridges().length > 0;

/* داخل التطبيق ما بقي مفتاح تاني للتنبيهات — إذن النظام هو المفتاح، فمنزامن العلم معه */
function syncNotifEnabled() {
  if (!inApp()) return;
  const ps = permissionState();
  const granted = ps && typeof ps.notif === 'boolean' ? ps.notif : nativeCall('notifGranted') === true;
  if (granted && state.notifications.enabled !== true) {
    state.notifications.enabled = true;
    save();
    document.dispatchEvent(new CustomEvent('shampro:settings', { detail: { name: 'enabled', on: true } }));
  }
}

/* ------------------------------------------------------------------ */
/* جدولة الأذان على الجهاز (الويب بيحسب، والتطبيق بيجدول)               */
/* ------------------------------------------------------------------ */
const ADHAN_SCHED_KEY = 'adhan.sched';

/* ساعة ودقيقة بصيغة HH:MM من رقم الساعة العشري */
function hmOf(h) {
  const total = Math.round(Number(h) * 60);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${pad2(hh)}:${pad2(mm)}`;
}

/* مواقيت يوم معيّن (٠ = اليوم، ١ = بكرا) بنفس طريقة حساب المواقيت */
function adhanDay(offset) {
  const tz = cityTz();
  const p0 = zoneParts(new Date(), tz);
  const day = new Date(Date.UTC(p0.y, p0.m - 1, p0.d + offset, 12));
  let t = null;
  try { t = timesFor(day); } catch (e) { return null; }
  if (!t) return null;
  const out = {};
  for (const k of PRAYERS) if (t[k] != null) out[k] = hmOf(t[k]);
  return Object.keys(out).length ? out : null;
}

let adhanPushedAt = 0;

/* بينظّف الجدولة القديمة (cancelAdhan) وبعدها بيبعت مواقيت اليوم وبكرا.
   الشكل: {"fajr":"05:12",...} مع {"today":{...},"tomorrow":{...}} — بيقبل الاتنين. */
function pushAdhanSchedule(force) {
  if (!inApp() || !hasMethod('scheduleAdhan')) return false;
  if (!force && Date.now() - adhanPushedAt < 10 * 60 * 1000) return false;
  const today = adhanDay(0);
  const tomorrow = adhanDay(1);
  if (!today) return false;
  const payload = Object.assign({}, today, { today, tomorrow: tomorrow || {} });
  try {
    if (hasMethod('cancelAdhan')) nativeCall('cancelAdhan');
    const n = nativeCall('scheduleAdhan', JSON.stringify(payload));
    if (n === false) return false;
    adhanPushedAt = Date.now();
    try { localStorage.setItem(ADHAN_SCHED_KEY, JSON.stringify({ day: todayKey(), n: Number(n) || 0, at: new Date().toISOString() })); } catch (e) { /* ignore */ }
    return true;
  } catch (e) { return false; }
}

/* بينادى عند الإقلاع، وعند تغيير المدينة، وعند فتح شاشة الأذان، ومرة باليوم */
function refreshAdhanSchedule(force) {
  let last = null;
  try { last = JSON.parse(localStorage.getItem(ADHAN_SCHED_KEY) || 'null'); } catch (e) { last = null; }
  const stale = !last || last.day !== todayKey();
  return pushAdhanSchedule(!!force || stale);
}

/* حالة قناة التذكيرات كما يبلّغها التطبيق: ps.channel === false يعني القناة مسكّرة/مسكّتة */
function channelOff() {
  const ps = permissionState();
  if (!ps) return false;
  if (typeof ps.channel === 'boolean') return ps.channel === false;
  if (typeof ps.channelSound === 'boolean') return ps.channelSound === false;
  return false;
}

function notifState() {
  if (inApp()) {
    const ps = permissionState();
    const granted = ps && typeof ps.notif === 'boolean' ? ps.notif : nativeCall('notifGranted') === true;
    return granted && state.notifications.enabled
      ? { key: 'device', title: 'مفعّلة على جهازك', sub: 'تنبيهات محلية — تصل حتى والتطبيق مغلق' }
      : { key: 'off', title: 'متوقفة', sub: 'فعّلها من «خلي الأذان يشتغل دايماً»' };
  }
  if (state.device && state.device.token) {
    return { key: 'device', title: 'مفعّلة عبر التطبيق', sub: 'تصل حتى والتطبيق مغلق' };
  }
  if ('Notification' in window && Notification.permission === 'granted' && state.notifications.enabled) {
    return { key: 'browser', title: 'مفعّلة في المتصفح', sub: 'تصل والتطبيق مفتوح فقط' };
  }
  if ('Notification' in window && Notification.permission === 'denied') {
    return { key: 'blocked', title: 'محظورة من المتصفح', sub: 'اسمح بالتنبيهات من إعدادات الموقع في المتصفح' };
  }
  return { key: 'off', title: 'متوقفة', sub: 'فعّلها لتصل تذكيرات الصلاة والأذكار' };
}

function renderNotifications() {
  syncNotifEnabled();
  const st = notifState();
  const t = timesFor(new Date());
  const flags = [
    ['prayers', 'تنبيهات الصلاة', 'عند دخول وقت كل صلاة'],
    ['adhkar', 'تذكير الأذكار', 'الصباح بعد الفجر بـ٤٥ د · المساء الساعة ٩'],
    ['wird', 'تذكير الورد', 'يوميًا الساعة ٩ مساءً'],
    ['organizer', 'تذكيرات المنظم', 'المواعيد والملاحظات التي تضع لها وقتًا'],
    ['events', 'تذكيرات المناسبات', 'قبل المناسبة بيوم، ويومها'],
  ];

  view().innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>التنبيهات</h1><div class="sub">الصلاة · الأذكار · الورد · المنظم · المناسبات</div></div>
    </div>
    <div class="page">
      <div class="frame notif-state ${st.key}">
        <span class="dot"></span>
        <div>
          <b>${st.title}</b>
          <small>${st.sub}</small>
        </div>
      </div>
      ${channelOff() ? `<div class="frame notif-state off" style="margin-top:8px"><span class="dot"></span><div><b>قناة التذكيرات مسكّرة</b><small>الإشعار بيوصل بلا صوت — افتحها من إعدادات النظام</small></div></div>` : ''}
      ${inApp() ? `<button class="btn" id="openSysNotif" style="width:100%;margin:12px 0 4px">${icon('bell', 18)} إعدادات إشعارات النظام</button>` : ''}

      ${st.key === 'off' && !inApp() ? `<button class="btn" id="enableBrowser" style="width:100%;margin:12px 0 4px">${icon('bell', 18)} تفعيل في المتصفح</button>` : ''}
      ${st.key === 'browser' ? `<button class="btn" id="disableBrowser" style="width:100%;margin:12px 0 4px">إيقاف تنبيهات المتصفح</button>` : ''}

      <div class="section-title">ماذا يصلك</div>
      ${flags.map(([k, title, sub]) => `
        <button class="row" data-flag="${k}">
          <span class="ico">${icon('bell', 20)}</span>
          <span class="txt"><b>${title}</b><small>${sub}</small></span>
          <span class="switch ${state.notifications[k] !== false ? 'on' : ''}"></span>
        </button>`).join('')}

      <div class="section-title">مواقيت اليوم</div>
      <div class="frame times" style="margin-bottom:8px">
        ${ROW.filter((k) => k !== 'sunrise').map((k) => `
          <div class="t">${icon(PRAYER_ICON[k], 17)}<span>${Prayer.PRAYER_NAMES[k]}</span><b>${fmtClock(t[k])}</b></div>`).join('')}
      </div>

    </div>`;

  decorateFrames(view());

  const sysBtn = $('#openSysNotif');
  if (sysBtn) sysBtn.addEventListener('click', () => { if (!nativeCall('openNotifSettings')) toast('افتحها من إعدادات النظام'); });

  const enableBtn = $('#enableBrowser');
  if (enableBtn) enableBtn.addEventListener('click', async () => {
    const ok = await enableNotifications();
    if (ok) renderNotifications();
  });
  const disableBtn = $('#disableBrowser');
  if (disableBtn) disableBtn.addEventListener('click', () => {
    state.notifications.enabled = false;
    save();
    clearTimeout(window.__notifTimer);
    renderNotifications();
  });

  $$('[data-flag]', view()).forEach((btn) => btn.addEventListener('click', () => {
    const k = btn.dataset.flag;
    state.notifications[k] = state.notifications[k] === false;
    save();
    $('.switch', btn).classList.toggle('on', state.notifications[k] !== false);
    scheduleReminders();
    document.dispatchEvent(new CustomEvent('shampro:settings', { detail: { name: k, on: state.notifications[k] } }));
  }));
}

/* ------------------------------------------------------------------ */
/* notifications                                                       */
/* ------------------------------------------------------------------ */
async function enableNotifications() {
  if (!('Notification' in window)) { toast('هذا المتصفح لا يدعم التنبيهات'); return false; }
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('لم يُسمح بالتنبيهات'); return false; }
  state.notifications.enabled = true;
  save();
  scheduleReminders();
  toast('تم تفعيل التنبيهات');
  return true;
}

/* ساعة تذكير أذكار المساء — ثابتة كل يوم (٩ مساءً) */
const EVENING_ADHKAR_HOUR = 21;

function buildReminderEvents() {
  const out = [];
  const now = new Date();
  for (let dOff = 0; dOff < 2; dOff++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dOff);
    const t = timesFor(day);
    const dk = todayKey(day);
    for (const k of PRAYERS) {
      if (t[k] == null) continue;
      out.push({
        key: `prayer-${k}-${dk}`,
        at: dateAtHours(day, t[k]),
        title: `حان وقت ${Prayer.PRAYER_NAMES[k]}`,
        body: `${state.location.city} · ${fmtClock(t[k])}`,
        kind: 'prayer',
      });
    }
    if (t.fajr != null) {
      out.push({ key: `adhkar-morning-${dk}`, at: dateAtHours(day, t.fajr + 0.75), title: 'أذكار الصباح', body: 'ابدأ يومك بذكر الله', kind: 'adhkar' });
    }
    /* أذكار المساء: ساعة ٩ مساءً بالتوقيت المحلي، كل يوم — مو مرتبطة بالعصر ولا بالمغرب */
    out.push({ key: `adhkar-evening-${dk}`, at: dateAtHours(day, EVENING_ADHKAR_HOUR), title: 'أذكار المساء', body: 'أذكار المساء بانتظارك', kind: 'adhkar' });
    out.push({ key: `wird-${dk}`, at: dateAtHours(day, 21), title: 'ورد القرآن', body: 'لم تقرأ وردك اليوم بعد', kind: 'wird' });
    /* السحور والإفطار: بترن على أيام الصيام — الاثنين والخميس، الأيام البيض، رمضان، وأي يوم معلّم بالسجل */
    const fs = state.fasting || {};
    const fh = Fasting.hijri(day);
    const fastDay = fh.m === 9 || day.getDay() === 1 || day.getDay() === 4 || (fh.d >= 13 && fh.d <= 15) || (fs.days && fs.days[dk]);
    if (fastDay && fs.suhoor !== false && t.fajr != null) {
      out.push({ key: `suhoor-${dk}`, at: dateAtHours(day, t.fajr - 45 / 60), title: 'السحور', body: `قبل الفجر ٤٥ دقيقة — الفجر ${fmtClock(t.fajr)}`, kind: 'fasting' });
    }
    if (fastDay && fs.iftar !== false && t.maghrib != null) {
      out.push({ key: `iftar-${dk}`, at: dateAtHours(day, t.maghrib - 10 / 60), title: 'الإفطار', body: `قبل المغرب ١٠ دقائق — المغرب ${fmtClock(t.maghrib)}`, kind: 'fasting' });
    }
  }

  /* تذكيرات المستخدم: وقت أو متكرر — بتمرق بنفس مسار التنبيه */
  try { out.push(...Reminders.events(state, now)); } catch (e) { /* بلا تذكيرات */ }

  for (const it of state.organizer.items) {
    const at = Organizer.reminderDate(it, timesFor, now);
    if (!at) continue;
    out.push({
      key: `org-${it.id}-${at.getTime()}`,
      at,
      title: it.title,
      body: it.time && it.time.kind === 'prayer' ? Organizer.describeTime(it) : 'تذكير من المنظم',
      kind: 'organizer',
    });
  }
  for (const ev of Occasions.events(state, now)) out.push(ev);
  return out.sort((a, b) => a.at - b.at);
}

async function fireNotification(ev) {
  const n = state.notifications;
  if (!n.enabled) return;
  if (ev.kind === 'prayer' && !n.prayers) return;
  if (ev.kind === 'adhkar' && !n.adhkar) return;
  if (ev.kind === 'wird' && !n.wird) return;
  if (ev.kind === 'organizer' && !n.organizer) return;
  if (ev.kind === 'event' && n.events === false) return;
  /* تذكيرات المستخدم بتمرق بلا فلترة — هي مطلوبة لصاحبها */
  if (state.fired[ev.key]) return;
  state.fired[ev.key] = Date.now();
  // prune
  const keys = Object.keys(state.fired);
  if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete state.fired[k]);
  save();
  /* كمان إشعار داخل التطبيق — يبيّن فورًا إذا كان التطبيق مفتوح */
  if (ev.kind === 'user') { try { if (Reminders.markFired(state, ev.id)) save(); } catch (e) { /* ignore */ } }
  try { if (document.visibilityState === 'visible') headsUp(ev.title, ev.body); } catch (e) { /* ignore */ }
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(ev.title, {
        body: ev.body,
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        tag: ev.key,
        dir: 'rtl',
        lang: 'ar',
      });
    } else if (Notification.permission === 'granted') {
      new Notification(ev.title, { body: ev.body, icon: 'icons/icon-192.png', dir: 'rtl' });
    }
  } catch (e) { /* notification failed silently */ }
}

/* التذكيرات اللي بتنظّمها أقسام تانية — بتظهر بالصفحة للعلم بس */
function systemReminders() {
  const out = [];
  try {
    const t = timesFor(new Date());
    if (t.fajr != null) out.push({ title: 'أذكار الصباح', sub: `بعد الفجر ٤٥ د · ${fmtClock(t.fajr)}`, ico: 'sunrise', href: '#/adhkar/morning' });
  } catch (e) { /* بلا مواقيت */ }
  out.push({ title: 'أذكار المساء', sub: `كل يوم · ${fmtClock(21)}`, ico: 'sunset', href: '#/adhkar/evening' });
  out.push({ title: 'ورد القرآن', sub: `كل يوم · ${fmtClock(21)}`, ico: 'book', href: '#/quran/wird' });
  const a = alertsState();
  if (a && a.preMinutes) out.push({ title: 'تنبيه قبل كل صلاة', sub: `قبل ${toAr(a.preMinutes)} دقيقة من كل وقت`, ico: 'bell', href: '#/alerts' });
  try {
    const nx = Occasions.nextLine(state);
    if (nx) out.push({ title: 'المناسبات الإسلامية', sub: nx, ico: 'isha', href: '#/occasions' });
  } catch (e) { /* بلا مناسبات */ }
  return out;
}

function scheduleReminders() {
  clearTimeout(window.__notifTimer);
  if (!state.notifications.enabled) return;
  const now = Date.now();
  const next = buildReminderEvents().find((e) => e.at.getTime() > now);
  if (!next) return;
  const delay = Math.min(next.at.getTime() - now, 2 ** 31 - 1);
  window.__notifTimer = setTimeout(async () => {
    await fireNotification(next);
    scheduleReminders();
  }, delay);
}

/* ------------------------------------------------------------------ */
/* وضع كبار السن: نفس دوال التطبيق حتى تتطابق المواقيت حرفياً */
function seniorApi() {
  return {
    nextPrayer: () => nextPrayer(),
    timesFor: (d) => timesFor(d),
    currentPrayerKey: () => currentPrayerKey(),
    fmtClock: (h) => fmtClock(h),
    PRAYER_NAMES: Prayer.PRAYER_NAMES,
  };
}
function goSeniorRoute(hash) {
  if (hash && location.hash !== hash) location.hash = hash;
  route();
}

/* مواقيت مسجد بمكان تاني: نفس مكتبة التطبيق ونفس طريقة الحساب، بتوقيت خط طول المسجد */
function timesForPoint(lat, lng) {
  const off = Math.round(lng / 15);
  const ms = Date.now() + off * 3600000;
  const d = new Date(ms);
  const day = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
  const t = Prayer.computeTimes({ date: day, lat, lng, method: activeMethod(), tzOffset: off });
  const nowH = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  return { t, nowH };
}
function mosqueApi() {
  return {
    PRAYER_NAMES: Prayer.PRAYER_NAMES,
    fmtClock: (h) => fmtClock(h),
    timesForPlace: (lat, lng) => timesForPoint(lat, lng).t,
    nextKeyForPlace: (lat, lng) => {
      const { t, nowH } = timesForPoint(lat, lng);
      for (const k of PRAYERS) if (t[k] != null && t[k] > nowH) return k;
      return 'fajr';
    },
  };
}

/* router                                                             */
/* ------------------------------------------------------------------ */
function setTab(name) {
  $$('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === name));
}

/* ------------------------------------------------------------------ */
/* مكان السكرول لكل شاشة — بيرجع لمكانه لما ترجع للصفحة                 */
/* ------------------------------------------------------------------ */
const SCROLL_KEY = 'sham.scroll';
let lastRoute = null;
function scrollMap() {
  try { const m = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}'); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; }
}
function saveScroll(hash) {
  if (!hash) return;
  try {
    const m = scrollMap();
    m[hash] = Math.max(0, Math.round(window.scrollY || document.documentElement.scrollTop || 0));
    const keys = Object.keys(m);
    if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete m[k]);
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(m));
  } catch (e) { /* ignore */ }
}
/* إرجاع مرة وحدة وبشكل متزامن — بلا مؤقتات ولا محاولات متكررة (كانت تعمل رجفة) */
function restoreScroll(hash) {
  if (!hash) return;
  const y = Number(scrollMap()[hash] || 0);
  if (!y) return;
  const max = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
  if (max < 20) return;
  window.scrollTo(0, Math.min(y, max));
}

async function route() {
  if (window.__screenCleanup) { window.__screenCleanup(); window.__screenCleanup = null; }
  clearInterval(tickTimer);
  /* مكان الصفحة اللي طالعين منها بينحفظ، والصفحة الجديدة بتبلّش من فوق */
  try { saveScroll(lastRoute || location.hash || '#/'); } catch (e) { /* ignore */ }
  window.scrollTo(0, 0);
  const hash = location.hash.replace(/^#\/?/, '');
  const [section, param] = hash.split('/');

  try {
    if (!section) {
      setTab('home');
      renderHome();
    } else if (section === 'quran') {
      setTab('quran');
      /* إذا فشل تحميل المصحف، الشاشة بتحط حالتها البديلة بدل ما توقع القسم كله */
      try { await Quran.ensure(); } catch (e) { /* handled by the screen */ }
      if (param === 'wird') Wird.render(view(), state, save, { nameOf: Quran.nameOf });
      else if (param) Quran.renderReader(view(), +param, state, save);
      else Quran.renderList(view(), state, save);
    } else if (section === 'notifications') {
      setTab('more');
      renderNotifications();
    } else if (section === 'alerts') {
      setTab('more');
      pullAlerts();
      renderAlerts();
    } else if (section === 'qibla') {
      setTab('qibla');
      Qibla.render(view(), state);
    } else if (section === 'adhkar') {
      setTab('adhkar');
      try { await Adhkar.ensure(); } catch (e) { /* handled by the screen */ }
      Adhkar.render(view(), state, save, param || 'morning');
    } else if (section === 'studio') {
      setTab('more');
      await Studio.render(view(), state, save);
    } else if (section === 'stickers') {
      setTab('more');
      await Stickers.render(view(), state, save);
    } else if (section === 'ramadan') {
      setTab('home');
      Ramadan.render(view(), state, save, { timesFor });
    } else if (section === 'games') {
      setTab('more');
      ShamPlay.render(view(), state, save, { view: param === 'play' ? 'start' : 'pick' });
    } else if (section === 'quiz') {
      setTab('more');
      await Quiz.render(view(), state, save);
    } else if (section === 'fasting') {
      setTab('more');
      Fasting.setPrayerSource(timesFor);
      Fasting.render(view(), state, save);
    } else if (section === 'keep-adhan') {
      setTab('more');
      renderKeepAdhan();
    } else if (section === 'occasions') {
      setTab('more');
      Occasions.render(view(), state, save, {
        openSheet,
        reschedule: scheduleReminders,
      });
    } else if (section === 'reminders') {
      setTab('more');
      Reminders.render(view(), state, save, {
        systemReminders,
        reschedule: () => { scheduleReminders(); },
      });
    } else if (section === 'academy') {
      setTab('more');
      await Academy.loadQuran();
      const m = /[?&]m=([a-z]+)/.exec(location.hash);
      if (param === 'levels') Academy.renderLevels(view(), state, save);
      else if (param === 'surahs') Academy.renderSurahs(view(), state, save);
      else if (param === 'surah') {
        const q = location.hash.split('/')[3] || '';
        const num = parseInt(q, 10);
        Academy.renderSurah(view(), state, save, {}, num, (m && m[1]) || 'read');
      } else if (param === 'cert') {
        const num = parseInt(location.hash.split('/')[3] || '1', 10);
        Academy.renderCert(view(), state, save, {}, num);
      } else Academy.render(view(), state, save, {});
    } else if (section === 'khatma') {
      setTab('more');
      Khatma.render(view(), state, save);
    } else if (section === 'halal') {
      setTab('more');
      Halal.render(view(), state, save);
    } else if (section === 'gratitude') {
      setTab('more');
      Gratitude.render(view(), state, save, { back: () => { location.hash = '#/more'; } });
    } else if (section === 'ai') {
      setTab('more');
      Ai.render(view(), state, save, { reschedule: () => { scheduleReminders(); } });
    } else if (section === 'insights') {
      setTab('more');
      await Insights.render(view(), state, save, { goals: goalsScore });
    } else if (section === 'mosques') {
      setTab('more');
      Mosque.boot(mosqueApi());
      const parts = location.hash.replace(/^#\/?/, '').split('/');
      const sub = parts[1] || '';
      if (sub === 'nearby') await Mosque.renderNearby(view(), state, save, null);
      else if (sub === 'famous') await Mosque.renderFamous(view(), state, save, null);
      else if (sub === 'favs') Mosque.renderFavs(view(), state, save, null);
      else if (sub === 'place') await Mosque.renderPlace(view(), state, save, null, parts[2] || '');
      else await Mosque.renderHome(view(), state, save, null);
    } else if (section === 'privacy') {
      setTab('more');
      Privacy.render(view(), state, save, { back: () => { location.hash = '#/more'; } });
    } else if (section === 'more') {
      setTab('more');
      renderMore();
    } else {
      setTab('home');
      renderHome();
    }
  } catch (err) {
    const msg = String((err && err.message) || err || '');
    view().innerHTML = `<div class="empty">تعذّر تحميل هذا القسم<br><span class="small">${msg}</span>
      <div style="margin-top:16px"><button class="btn solid" id="routeRetry">حاول مرة ثانية</button></div>
      <div class="small muted" style="margin-top:10px">${BUILD}</div></div>`;
    const rb = document.getElementById('routeRetry');
    if (rb) rb.addEventListener('click', () => route());
  }
  decorateFrames(view());
  const newRoute = location.hash || '#/';
  const moved = lastRoute !== newRoute;
  lastRoute = newRoute;
  /* رجّع مكان السكرول بس عند تنقّل حقيقي بين صفحتين — مو عند إعادة رسم نفس الصفحة */
  if (moved) restoreScroll(newRoute);
  /* تسجيل الشاشة الحالية بس — بلا أي حدث وبلا أي اعتراض للتنقّل */
  try { window.__shamRoute = lastRoute; } catch (e) { /* ignore */ }
}

/* ملاحظة: ما في أي وسيط مسار بالويب — التنقّل hash عادي متل ٣.٩٤،
   والجسر ما بيقدر يحرّك الشاشة من الويب. */


/* ------------------------------------------------------------------ */
/* boot                                                               */
/* ------------------------------------------------------------------ */
function boot() {
  initI18n();                       /* لغة الجهاز أول شي — قبل أي نص بالواجهة */
  startLocalize();                  /* ترجمة النصوص المرسومة من قاموس العبارات */
  loadAyahModule();
  applyTheme();
  document.getElementById('app').appendChild(Object.assign(document.createElement('main'), { id: 'view' }));
  /* أول ما يفتح التطبيق: سجّل يوم اليوم حتى لو ما تغيّر شي */
  try {
    const k = todayKey();
    const before = JSON.stringify((state.stats.days || {})[k] || null);
    Insights.snapshot(state, goalsScore);
    if (JSON.stringify((state.stats.days || {})[k] || null) !== before) saveState(state);
  } catch (e) { /* السجل ما بيكسر التطبيق */ }

  /* وضع كبار السن: إذا كان محفوظًا، تطلع شاشته قبل أي شي من الواجهة العادية */
  Senior.boot(state, save, goSeniorRoute, seniorApi());

  route();
  window.addEventListener('hashchange', route);
  /* الحساب: إذا في جلسة محفوظة، نسحب من السحابة وندمج قبل أي شي تاني */
  Account.boot(state, save, route);

  /* أول شاشة بتصير نقطة بداية بالتاريخ — حتى الرجوع يرجع عليها بدل ما يطلع من التطبيق */
  if (!location.hash) { try { history.replaceState(null, '', '#/'); } catch (e) { /* ignore */ } }

  const curSection = () => (location.hash || '').replace(/^#\/?/, '').split('/')[0];

  /* التبويبات الخمسة بالشريط السفلي */
  const TABS = ['more', 'qibla', 'adhkar', 'quran'];

  /* خريطة الأب: كل صفحة داخلية وشاشتها الأب */
  const PARENT = {
    /* كل صفحات «المزيد» */
    studio: 'more', khatma: 'more', halal: 'more', gratitude: 'more', fasting: 'more', occasions: 'more',
    ramadan: 'more', academy: 'more', insights: 'more', reminders: 'more', alerts: 'more',
    'keep-adhan': 'more', notifications: 'more', games: 'more', quiz: 'more', ai: 'more', privacy: 'more',
    /* صفحات القرآن */
    wird: 'quran',
  };

  /* هل في وين نرجع؟ (شاشة داخلية أو نافذة آية مفتوحة) */
  window.shamproCanGoBack = function () {
    /* وضع كبار السن: الرجوع جوّاها، وعلى الرئيسية المبسّطة لأ (التطبيق بيطلع) */
    try { if (Senior.isOn()) return Senior.canBack(); } catch (e) { /* ignore */ }
    try {
      if (window.ShamAyah && window.ShamAyah.isOpen && window.ShamAyah.isOpen()) return true;
    } catch (e) { /* ignore */ }
    return !!curSection();
  };

  /* الرجوع: من أي شاشة داخلية → الرئيسية فوراً. ومن الرئيسية → false (التطبيق بيطلع) */
  /* في نافذة/شيت مفتوح فوق الشاشة؟ (المصادر، أي تفاصيل، أي مودال) */
  const overlayOpen = () => {
    try {
      if (document.body.classList.contains('sheet-open')) return true;
      if (document.querySelector('.sheet.on, .sheet-bg.on')) return true;
    } catch (e) { /* ignore */ }
    return false;
  };

  window.shamproBack = function () {
    /* ٠) وضع كبار السن: رجوع خطوة خطوة جوّاته؛ وعلى الرئيسية المبسّطة بيطلع من التطبيق بلا حوار */
    try { if (Senior.isOn()) return Senior.back(); } catch (e) { /* ignore */ }
    /* ١) أي نافذة مفتوحة بتنسكّر أول وبتاكل الضغطة */
    try {
      if (window.ShamAyah && window.ShamAyah.isOpen && window.ShamAyah.isOpen()) {
        if (window.ShamAyah.close) window.ShamAyah.close();
        return true;
      }
    } catch (e) { /* ignore */ }
    if (overlayOpen()) {
      try { closeSheet(); } catch (e) { /* ignore */ }
      try { document.body.classList.remove('sheet-open'); } catch (e) { /* ignore */ }
      return true;
    }
    const parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length) return false;                 /* على الرئيسية — التطبيق بيطلع */
    const sec = parts[0];
    /* التبويبات الخمسة: رجوعها للرئيسية */
    if (parts.length === 1 && TABS.includes(sec)) {
      try { history.replaceState(null, '', '#/'); } catch (e) { /* ignore */ }
      route();
      return true;
    }
    /* صفحة فرعية معروفة: أبوها من الخريطة (المزيد/القرآن/الأذكار/القبلة) */
    if (parts.length === 1 && PARENT[sec]) {
      try { history.replaceState(null, '', '#/' + PARENT[sec]); } catch (e) { /* ignore */ }
      route();
      return true;
    }
    /* أعمق من مستوى واحد: خطوة لورا، وإذا ما في تاريخ نرجع لجذر القسم */
    if (history.length > 1) { history.back(); return true; }
    try { history.replaceState(null, '', '#/' + (PARENT[sec] || sec)); } catch (e) { /* ignore */ }
    route();
    return true;
  };

  /* الاسم القديم — نفس السلوك */
  window.ShamBack = window.shamproBack;
  initBridge(state, save, timesFor, cityDisplay);
  pushAlerts();   /* قوالب نصوص الإشعارات بلغة الواجهة — بتتبعت للجسر مع كل فتحة وبس تتبدّل اللغة */
  pushLocation(); /* اسم المدينة بلغة الواجهة — الغلاف بيخزّنو ويعرضو بالإشعار */
  syncDiyanet(false);
  refreshAdhanSchedule(true);   /* جدولة الأذان عند الإقلاع */
  /* أول تشغيل: شاشة الأذان مرة وحدة (اختيارية — فيها «بعدين») */
  if (inNativeApp() && !firstAdhanDone()) {
    setTimeout(() => {
      try {
        if (!location.hash || location.hash === '#/' || location.hash === '#') location.hash = '#/keep-adhan';
      } catch (e) { /* ignore */ }
    }, 1200);
  }

  if ('serviceWorker' in navigator) {
    /* التحديث بالخلفية بلا أي إعادة تحميل:
       العامل الجديد بينتظر دوره، وما بينشط إلا لمّا ينفتح التطبيق من جديد (فتحة باردة).
       يعني ما في رفّة ولا قفزة أثناء الاستخدام. */
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        const checkForUpdate = () => { try { reg.update(); } catch (e) { /* ignore */ } };

        /* الفحص بعد ما تهدأ الصفحة، مو أثناء الإقلاع */
        const afterSettle = () => setTimeout(checkForUpdate, 5000);
        if (document.readyState === 'complete') afterSettle();
        else window.addEventListener('load', afterSettle, { once: true });

        /* وفحصة كمان عند الرجوع للتطبيق، بس ما أكتر من مرة كل نص ساعة */
        let lastCheck = Date.now();
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) return;
          if (Date.now() - lastCheck < 30 * 60 * 1000) return;
          lastCheck = Date.now();
          setTimeout(checkForUpdate, 3000);
        });
      })
      .catch(() => {});
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__installPrompt = e;
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { scheduleReminders(); if (!location.hash || location.hash === '#/') route(); }
    else stopAllTone(); /* الشاشة طفت أو التطبيق راح للخلفية — الأذان بيكمل، مش منمسّه */
  });
  window.addEventListener('pagehide', () => stopAllTone());
  /* لوحة الإشعارات بس: الـWebView بيفقد التركيز فبيطلع blur والصفحة بتضل ظاهرة.
     إطفاء الشاشة أو التطبيق للخلفية بيخلّي الصفحة مخفية، فمنستنى شوي وبنتأكد قبل ما نسكّت —
     هيك الشاشة إللي بتطفي بالمهلة ما بتقطع الأذان. */
  window.addEventListener('blur', () => {
    if (document.hidden) return;
    if (Date.now() - bootAt < 2000) return;
    setTimeout(() => { if (!document.hidden) stopAdhanNow(); }, 300);
  });
  setTimeout(() => { scheduleReminders(); }, 1200);
  try { Reminders.push(state); } catch (e) { /* بلا جسر */ }
  Adhkar.ensure().then(() => updateCounters()).catch(() => {});
}

/* «الكلمة الناقصة» — موديول مستقل بجذر التطبيق، كل تنسيقاتو محصورة تحت #shamAyah.
   بنحمّلو من هون بدل ما نلمس index.html. */
function loadAyahModule() {
  if (document.getElementById('saAyahCss')) return;
  const link = document.createElement('link');
  link.id = 'saAyahCss'; link.rel = 'stylesheet'; link.href = 'sham-ayah.css';
  document.head.appendChild(link);
  const sc = document.createElement('script');
  sc.id = 'saAyahJs'; sc.src = 'sham-ayah.js'; sc.defer = true;
  document.head.appendChild(sc);
}

document.addEventListener('DOMContentLoaded', boot);
