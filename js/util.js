/* SHAM PRO — shared helpers */

export const BUILD = 'shampro-v1.6.210';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
import { lang, localeTag, t } from './i18n.js';

export const toAr = (v) => {
  const s = String(v);
  /* العربي بيضل ٠١٢٣ — وباقي اللغات أرقام لاتينية 0-9 */
  if (lang() !== 'ar') return s;
  return s.replace(/[0-9]/g, (d) => AR_DIGITS[+d]);
};
export const toEn = (v) => String(v).replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));

export const pad2 = (n) => String(n).padStart(2, '0');

/* ساعة مختصرة ٢٤ ساعة بلا ص/م — لصف المواقيت حتى يضل سطر واحد بكل اللغات */
export function fmtClock24(hours) {
  if (hours == null || !Number.isFinite(hours)) return '—:—';
  let h = Math.floor(hours);
  let m = Math.round((hours - h) * 60);
  if (m === 60) { m = 0; h = (h + 1) % 24; }
  const txt = `${pad2(h)}:${pad2(m)}`;
  return lang() === 'ar' ? toAr(txt) : txt;
}

export function fmtClock(hours) {
  if (hours == null || !Number.isFinite(hours)) return '—:—';
  let h = Math.floor(hours);
  let m = Math.round((hours - h) * 60);
  if (m === 60) { m = 0; h = (h + 1) % 24; }
  if (lang() !== 'ar') {
    /* صيغة ١٢/٢٤ حسب اللغة من Intl */
    try {
      const d = new Date();
      d.setHours(h, m, 0, 0);
      return new Intl.DateTimeFormat(localeTag(), { hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) { /* بيرجع للرقم العادي */ }
    return `${pad2(h)}:${pad2(m)}`;
  }
  return toAr(`${pad2(h)}:${pad2(m)}`);
}

export function fmtTimeDate(d) {
  return toAr(`${pad2(d.getHours())}:${pad2(d.getMinutes())}`);
}

export function fmtCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  /* ساعات/دقايق/ثواني بلا اختصار، وبأرقام اللغة */
  return t('time.left', { h: toAr(h), m: toAr(m), s: toAr(s) });
}

/* ---------- hijri ---------- */
const hijriFmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
  day: 'numeric', month: 'long', year: 'numeric',
});
const weekdayFmt = new Intl.DateTimeFormat('ar', { weekday: 'long' });

export function hijriParts(date = new Date()) {
  const parts = hijriFmt.formatToParts(date);
  const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
  const day = get('day');
  const month = get('month');
  const year = get('year').replace(/هـ?/g, '').trim();
  return { weekday: weekdayFmt.format(date), day, month, year };
}

export function hijriLine(date = new Date()) {
  if (lang() !== 'ar') {
    try {
      return new Intl.DateTimeFormat(`${localeTag()}-u-ca-islamic-umalqura`, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    } catch (e) { /* بيرجع للعربي */ }
  }
  const h = hijriParts(date);
  return `${h.weekday} ${h.day} ${h.month} ${h.year}هـ`;
}

const gregCache = {};
const gregFmtFor = () => {
  const k = lang();
  if (!gregCache[k]) gregCache[k] = new Intl.DateTimeFormat(k === 'ar' ? 'ar-EG' : localeTag(), { day: 'numeric', month: 'long', year: 'numeric' });
  return gregCache[k];
};

export function gregorianLine(date = new Date()) {
  return gregFmtFor().format(date).replace(/[\u0660-\u0669]/g, (d) => d);
}

export function hijriShort(date = new Date()) {
  if (lang() !== 'ar') {
    try {
      return new Intl.DateTimeFormat(`${localeTag()}-u-ca-islamic-umalqura`, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    } catch (e) { /* بيرجع للعربي */ }
  }
  const h = hijriParts(date);
  return `${h.day} ${h.month} ${h.year}هـ`;
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/* ---------- storage ---------- */
const KEY = 'shampro.v1';

/* معرّفات أصوات الأذان المسموحة — نفس أسماء ملفات res/raw بالتطبيق: adhan_<id>_<full|short>.mp3
   أي معرّف قديم (makkah/madinah/aqsa) ما إله ملف، فبينزل للافتراضي */
export const ADHAN_VOICE_IDS = ['ramadan_sed', 'bukhari', 'qazzaz', 'qatami', 'ismail', 'abdulbasit', 'alafasy', 'amadi'];
export const ADHAN_DEFAULT_VOICE = 'ramadan_sed';
const adhanLen = (l) => (l === 'short' ? 'short' : 'full');
const toneParts = (t) => {
  const [v, l] = String(t || '').split(':');
  return { voice: ADHAN_VOICE_IDS.includes(v) ? v : ADHAN_DEFAULT_VOICE, len: adhanLen(l) };
};

export const DEFAULTS = {
  location: { lat: 38.7312, lng: 35.4787, city: 'قيصري', country: 'تركيا', source: 'default' },
  method: 'Diyanet',
  methodMode: 'auto',
  adhan: { voice: 'makkah', length: 'full' },
  alerts: { preMinutes: 30, pre: {}, at: {}, preTone: {}, atTone: {} },
  theme: 'emerald',
  notifications: { enabled: false, prayers: true, adhkar: true, wird: true, organizer: true },
  quran: { last: null, bookmarks: [], font: 25 },
  wird: { goal: { type: 'ayat', value: 10 }, days: {} },
  organizer: { items: [] },
  device: { token: '', platform: '', registeredAt: 0 },
  adhkar: { date: '', done: {} },
  goals: { date: '', prayers: {}, tasbih: 0, quran: false },
  stats: { days: {} },
  reminders: { items: [] },
  ai: { device: '', messages: [], remaining: null, limit: 10, remainingDay: '' },
  academy: { surahs: {}, points: 0, streak: 0, lastDay: '', certs: {}, recites: [], plan: null },
  gratitude: { items: [] },
  fired: {},
};

function deepMerge(base, extra) {
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const [k, v] of Object.entries(extra || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      out[k] = deepMerge(base[k], v);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

export function loadState() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { raw = {}; }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
  const s = deepMerge(DEFAULTS, raw);
  /* تصليح شكل الحالة: أي مصفوفة أو كائن محفوظ خربان (null أو نوع غلط) بيرجع لشكله الافتراضي،
     حتى ما تصير .map على شي مش موجودة */
  const fixShapes = (base, cur) => {
    for (const [k, v] of Object.entries(base)) {
      if (Array.isArray(v)) { if (!Array.isArray(cur[k])) cur[k] = v.slice(); }
      else if (v && typeof v === 'object') {
        if (!cur[k] || typeof cur[k] !== 'object' || Array.isArray(cur[k])) cur[k] = JSON.parse(JSON.stringify(v));
        else fixShapes(v, cur[k]);
      }
    }
    return cur;
  };
  fixShapes(DEFAULTS, s);
  const t = todayKey();
  if (s.adhkar.date !== t) { s.adhkar = { date: t, done: {} }; }
  if (s.goals.date !== t) { s.goals = { date: t, prayers: {}, tasbih: 0, quran: false }; }

  /* تصليح صوت الأذان: أي معرّف مش من الثمانية (makkah/madinah/aqsa أو غلط) بيرجع لصوت إله ملف فعلي */
  let fixAdhan = false;
  if (!s.adhan || typeof s.adhan !== 'object') { s.adhan = { voice: ADHAN_DEFAULT_VOICE, length: 'full' }; fixAdhan = true; }
  if (!ADHAN_VOICE_IDS.includes(s.adhan.voice)) { s.adhan.voice = ADHAN_DEFAULT_VOICE; fixAdhan = true; }
  if (s.adhan.length !== 'short' && s.adhan.length !== 'full') { s.adhan.length = 'full'; fixAdhan = true; }
  /* نغمات الصلوات كمان: صيغة voice:full|short، وأي معرّف قديم بينبدل */
  const fixTones = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const k of Object.keys(obj)) {
      const p = toneParts(obj[k]);
      const clean = `${p.voice}:${p.len}`;
      if (clean !== obj[k]) { obj[k] = clean; fixAdhan = true; }
    }
  };
  if (s.alerts && typeof s.alerts === 'object') { fixTones(s.alerts.atTone); fixTones(s.alerts.preTone); }
  if (fixAdhan) saveState(s);
  return s;
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full */ }
}

/* ---------- icons ---------- */
const S = (body, vb = '0 0 24 24') =>
  `<svg viewBox="${vb}" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const ICONS = {
  home: S('<path d="M3.5 10.6 12 3.4l8.5 7.2V20a1 1 0 0 1-1 1h-4.6v-6H9.1v6H4.5a1 1 0 0 1-1-1z"/>'),
  book: S('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v18H6.5A1.5 1.5 0 0 1 5 19.5z"/><path d="M9 3v18"/><path d="M12.5 8h3.5M12.5 11.5h3.5"/>'),
  compass: S('<circle cx="12" cy="12" r="9"/><path d="M15.2 8.8 13.4 13.4 8.8 15.2 10.6 10.6z"/>'),
  beads: S('<circle cx="12" cy="6" r="1.6"/><circle cx="17.2" cy="8.4" r="1.6"/><circle cx="18.6" cy="13.6" r="1.6"/><circle cx="15.4" cy="17.8" r="1.6"/><circle cx="10" cy="18.4" r="1.6"/><circle cx="6.4" cy="14.6" r="1.6"/><circle cx="6" cy="9.2" r="1.6"/><path d="M12 7.6v3.2"/>'),
  more: S('<circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none"/>'),
  gear: S('<path d="M4 7h7M15 7h5M4 12h3M11 12h9M4 17h9M17 17h3"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="17" r="2"/>'),
  user: S('<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c.7-3.4 3.6-5.4 7.2-5.4s6.5 2 7.2 5.4"/>'),
  users: S('<circle cx="9.4" cy="8.6" r="3.2"/><path d="M3.4 19.4c.5-3.2 3-4.9 6-4.9s5.5 1.7 6 4.9"/><path d="M16.2 6.2a3.2 3.2 0 0 1 0 6"/><path d="M18 14.9c2 .6 3.3 2.2 3.6 4.5"/>'),
  pin: S('<path d="M12 21c4.2-4.4 6.3-7.7 6.3-10.4A6.3 6.3 0 0 0 5.7 10.6C5.7 13.3 7.8 16.6 12 21z"/><circle cx="12" cy="10.4" r="2.2"/>'),
  crescent: S('<path d="M16.6 3.6a8.6 8.6 0 1 0 4 13.4A7 7 0 0 1 16.6 3.6z"/>'),
  gamepad: S('<path d="M7.6 8.6h8.8a4.4 4.4 0 0 1 4.2 5.7l-.9 3a2.2 2.2 0 0 1-3.9.8l-1.4-1.7h-4.8l-1.4 1.7a2.2 2.2 0 0 1-3.9-.8l-.9-3a4.4 4.4 0 0 1 4.2-5.7z"/><path d="M8.7 11.5v2.6M7.4 12.8h2.6"/><circle cx="15.4" cy="12.1" r=".95" fill="currentColor" stroke="none"/><circle cx="17.2" cy="14" r=".95" fill="currentColor" stroke="none"/>'),
  sun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2M12 19.6v2M2.4 12h2M19.6 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>'),
  sunrise: S('<path d="M3 18h18"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/><path d="M12 4v4M12 4l-1.8 1.8M12 4l1.8 1.8"/>'),
  sunset: S('<path d="M3 18h18"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/><path d="M12 9V5M12 9l-1.8-1.8M12 9l1.8-1.8"/>'),
  asr: S('<circle cx="11.5" cy="9.5" r="3.4"/><path d="M11.5 3.4v1.7M5.9 4.8l1.2 1.2M17.1 4.8l-1.2 1.2M3.4 9.5h1.7M18 9.5h1.7"/><path d="M4 19.4l13.4-5.2" stroke-dasharray="1.6 2.2"/>'),
  isha: S('<path d="M15.4 4.4a7.6 7.6 0 1 0 3.6 11.9A6.2 6.2 0 0 1 15.4 4.4z"/><path d="M18.4 4.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" stroke-width=".9"/>'),
  thermo: S('<path d="M14 13.4V5.6a2 2 0 1 0-4 0v7.8a4 4 0 1 0 4 0z"/><path d="M12 10v5"/>'),
  cloud: S('<path d="M7.4 18.4h9.1a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.6-1.2 3.4 3.4 0 0 0 .2 7.8z"/>'),
  partly: S('<circle cx="8.6" cy="8.4" r="2.9"/><path d="M8.6 3v1.5M3.2 8.4h1.5M4.8 4.6l1 1"/><path d="M10.8 19.2h7.3a2.8 2.8 0 0 0 .2-5.6 4.2 4.2 0 0 0-8.1-1 2.9 2.9 0 0 0 .6 6.6z"/>'),
  rain: S('<path d="M7.4 15.4h9.1a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.6-1.2 3.4 3.4 0 0 0 .2 7.8z"/><path d="M8.9 17.7l-.9 2.6M12.2 17.7l-.9 2.6M15.5 17.7l-.9 2.6"/>'),
  snow: S('<path d="M7.4 15.4h9.1a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.6-1.2 3.4 3.4 0 0 0 .2 7.8z"/><circle cx="9" cy="19.3" r=".85" fill="currentColor" stroke="none"/><circle cx="12.4" cy="21.1" r=".85" fill="currentColor" stroke="none"/><circle cx="15.6" cy="19.3" r=".85" fill="currentColor" stroke="none"/>'),
  fog: S('<path d="M7.4 14.4h9.1a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.6-1.2 3.4 3.4 0 0 0 .2 7.8z"/><path d="M5.4 17.7h13.2M7.6 20.5h8.8"/>'),
  storm: S('<path d="M7.4 14.4h9.1a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.6-1.2 3.4 3.4 0 0 0 .2 7.8z"/><path d="M12.9 16.4l-1.7 2.9h2.1l-1.4 2.7"/>'),
  back: S('<path d="M9 5l7 7-7 7"/>'),
  chevron: S('<path d="M14 6l-6 6 6 6"/>'),
  search: S('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>'),
  play: S('<path d="M9 6.5l8.5 5.5L9 17.5z" fill="currentColor" stroke="none"/>'),
  check: S('<path d="M4.5 12.5l5 5L19.5 7"/>'),
  bell: S('<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.6 2 6.2H4.5c.6-.6 2-2.2 2-6.2z"/><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0"/>'),
  kaaba: S('<path d="M12 3l7.5 3.6v10.8L12 21l-7.5-3.6V6.6z"/><path d="M12 3v18M4.5 6.6 12 10.2l7.5-3.6M4.5 17.4 12 13.8l7.5 3.6"/>'),
  bookmarks: S('<path d="M7 4.5h10a1 1 0 0 1 1 1V21l-6-3.6L6 21V5.5a1 1 0 0 1 1-1z"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'),
  minus: S('<path d="M5 12h14"/>'),
  target: S('<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.4"/><path d="M12 1.6v2.4M12 20v2.4M1.6 12h2.4M20 12h2.4"/>'),
  ayah: S('<path d="M5 4.6A1.6 1.6 0 0 1 6.6 3H19v18H6.6A1.6 1.6 0 0 1 5 19.4z"/><path d="M8.4 8.4h7.2M8.4 15.6h7.2"/><path d="M8.4 12h2.4M14 12h1.6"/>'),
  close: S('<path d="M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4"/>'),
  lantern: S('<circle cx="12" cy="3.3" r="1.35"/><path d="M8.5 6.5h7l-1.1 2.1h-4.8z" fill="currentColor"/><path d="M9.4 8.6h5.2a1.1 1.1 0 0 1 1.1 1.1v5.4a1.1 1.1 0 0 1-1.1 1.1H9.4a1.1 1.1 0 0 1-1.1-1.1V9.7a1.1 1.1 0 0 1 1.1-1.1z"/><path d="M12 10.9c1 1 1.5 1.8 1.5 2.5a1.5 1.5 0 0 1-3 0c0-.7.5-1.5 1.5-2.5z"/><path d="M10.2 16.2h3.6l-.5 2.6h-2.6z" fill="currentColor"/><path d="M12 18.8v1.5"/>'),
  spark: S('<path d="M12 3.2l1.7 4.6 4.6 1.7-4.6 1.7L12 15.8l-1.7-4.6L5.7 9.5l4.6-1.7z"/><path d="M18.4 15.4l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z" stroke-width="1"/>'),
  send: S('<path d="M4 12l16-8-6.4 16-2.6-6.2z"/><path d="M11 13.8 20 4"/>'),
  help: S('<circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.7"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/>'),
  star: S('<path d="M12 3.6l2.2 4.9 5.3.5-4 3.6 1.1 5.3-4.6-2.7-4.6 2.7L8.5 12.6l-4-3.6 5.3-.5z"/>'),
  download: S('<path d="M12 4v10M8 11l4 4 4-4"/><path d="M5 19h14"/>'),
  battery: S('<rect x="2.6" y="7.4" width="15.2" height="9.2" rx="2.6"/><path d="M21.2 10.4v3.2"/><path d="M10.6 9.4l-2.2 4.1h2.9l-1.1 3.4 3.3-4.6h-2.7l1-2.9z"/>'),
  info: S('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>'),
  lock: S('<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.6"/><path d="M8.2 10.4V7.6a3.8 3.8 0 0 1 7.6 0v2.8"/>'),
  card: S('<rect x="3.6" y="5" width="16.8" height="14" rx="2.6"/><path d="M3.6 10.4h16.8"/><path d="M7.6 15h5"/>'),
  chart: S('<path d="M4 20V13.4M9.4 20V8.6M14.8 20v-7.4M20.2 20V5.6"/><path d="M2.6 21.6h18.8"/>'),
  medal: S('<circle cx="12" cy="9.4" r="5.4"/><path d="M8.6 14.2 7.2 21l4.8-2.4 4.8 2.4-1.4-6.8"/>'),
  bellSound: S('<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.6 2 6.2H4.5c.6-.6 2-2.2 2-6.2z"/><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0"/><path d="M18.6 5.4a8.4 8.4 0 0 1 1.9 3.2"/>'),
  bell2: S('<path d="M12 3.6a5.8 5.8 0 0 0-5.8 5.8v4.2L4.6 17.2h14.8l-1.6-3.6V9.4A5.8 5.8 0 0 0 12 3.6z"/><path d="M10 19.8a2.1 2.1 0 0 0 4 0"/>'),
  speaker: S('<path d="M4.6 9.4h3.1L12 6v12l-4.3-3.4H4.6z"/><path d="M15.2 9.2a4 4 0 0 1 0 5.6"/><path d="M17.6 6.8a7.6 7.6 0 0 1 0 10.4"/>'),
  palette: S('<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4a8.6 8.6 0 0 1 0 17.2z" fill="currentColor" stroke="none"/>'),
  mic: S('<rect x="9.2" y="3.4" width="5.6" height="10" rx="2.8"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/><path d="M12 17.8V21"/>'),
  stop: S('<rect x="7" y="7" width="10" height="10" rx="2.6" fill="currentColor" stroke="none"/>'),
  pause: S('<path d="M9 5.5v13M15 5.5v13" stroke-width="2.4"/>'),
  utensils: S('<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10"/><path d="M16.5 3c2 1.6 2.8 3.6 2.8 5.6 0 1.6-1 2.6-2.8 2.6s-2.8-1-2.8-2.6c0-2 .8-4 2.8-5.6zM16.5 11.2V21"/>'),
  phone: S('<path d="M6.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20C10.6 19.4 4.6 13.4 4 6.5A2.5 2.5 0 0 1 6.5 4z"/>'),
  nav: S('<path d="M12 3 21 21l-9-4-9 4z"/>'),
  wave: S('<path d="M3 12h2l2-5 3 10 3-13 3 16 2.5-8H21"/>'),
  globe: S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.7 2.6 15.3 0 18"/><path d="M12 3c-2.6 2.7-2.6 15.3 0 18"/><path d="M4.6 6.6h14.8M4.6 17.4h14.8"/>'),
};

/* ---------- إشعار داخل التطبيق (بيطلع من نفس محرّك التذكير لما يكون التطبيق مفتوح) ---------- */
export function headsUp(title, body) {
  const old = document.querySelector('.notif-pop');
  if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'notif-pop';
  el.innerHTML = '<span class="np-ico">' + icon('crescent', 16) + '</span><span class="np-txt"><b></b><small></small></span>';
  el.querySelector('b').textContent = title;
  el.querySelector('small').textContent = body || '';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  const kill = () => {
    el.classList.remove('on');
    setTimeout(() => el.remove(), 340);
  };
  el.addEventListener('click', kill);
  setTimeout(kill, 6000);
}

export const icon = (name, size = 22) => {
  const svg = ICONS[name] || '';
  return svg.replace('width="22" height="22"', `width="${size}" height="${size}"`);
};

/* mihrab arch illustration used in the next-prayer card */
export const ARCH_SVG = `
<svg viewBox="0 0 92 118" width="70" height="90" fill="none" stroke="url(#archg)" stroke-width="1.1" stroke-linecap="round">
  <defs>
    <linearGradient id="archg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#B99A5C"/><stop offset=".55" stop-color="#D9C18B"/><stop offset="1" stop-color="#F0E0B8"/>
    </linearGradient>
  </defs>
  <path d="M8 112V52c0-21 17-38 38-38s38 17 38 38v60"/>
  <path d="M16 112V53c0-17 13-31 30-31s30 14 30 31v59" opacity=".35"/>
  <path d="M34 112V89h24v23"/>
  <path d="M34 89c0-6.6 5.4-12 12-12s12 5.4 12 12"/>
  <path d="M46 77v-5" opacity=".8"/>
  <path d="M40 112v-8.5a6 6 0 0 1 12 0V112" opacity=".9"/>
  <path d="M2 112h88"/>
</svg>`;

/* ---------- UI bits ---------- */
export function decorateFrames(root = document) {
  const corner = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23D9C18B' stroke-width='.85' stroke-linecap='round'%3E%3Cpath d='M1.5 9.5C1.5 5.1 5.1 1.5 9.5 1.5'/%3E%3Cpath d='M1.5 15.5C1.5 7.8 7.8 1.5 15.5 1.5' opacity='.45'/%3E%3Ccircle cx='4.6' cy='4.6' r='1.05' fill='%23D9C18B' stroke='none'/%3E%3Cpath d='M1.5 5.6C1.5 3.3 3.3 1.5 5.6 1.5' opacity='.8'/%3E%3C/svg%3E\")";
  document.documentElement.style.setProperty('--corner', corner);
  $$('.frame', root).forEach((f) => {
    if (f.dataset.decorated) return;
    f.dataset.decorated = '1';
    ['tl', 'tr', 'bl', 'br'].forEach((c) => {
      const i = document.createElement('i');
      i.className = 'cnr ' + c;
      f.appendChild(i);
    });
  });
}

let toastTimer;
export function toast(msg, ms = 2200) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), ms);
}

export function vibrate(ms = 12) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

export function ring(pct, size = 34) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, pct)));
  return `<svg class="ring" viewBox="0 0 40 40" width="${size}" height="${size}">
    <circle class="ring-bg" cx="20" cy="20" r="${r}"/>
    <circle class="ring-fg" cx="20" cy="20" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
  </svg>`;
}

/* ---------- bottom sheet ---------- */
export function openSheet(title, bodyHtml, onMount) {
  let bg = $('.sheet-bg');
  if (!bg) {
    bg = document.createElement('div');
    bg.className = 'sheet-bg';
    document.body.appendChild(bg);
  }
  let sheet = $('.sheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.className = 'sheet';
    document.body.appendChild(sheet);
  }
  sheet.innerHTML = `<div class="handle"></div><h3>${title}</h3>${bodyHtml}`;
  /* قفل سكرول الصفحة وقت الشيت مع حفظ مكانه، ويفك بنفس المكان بلا قفزة */
  const lockY = Math.max(0, Math.round(window.scrollY || document.documentElement.scrollTop || 0));
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => { bg.classList.add('on'); sheet.classList.add('on'); });
  const close = () => {
    bg.classList.remove('on'); sheet.classList.remove('on');
    document.body.classList.remove('sheet-open');
    try { window.scrollTo(0, lockY); } catch (e) { /* ignore */ }
  };
  bg.onclick = close;
  sheet._close = close;
  if (onMount) onMount(sheet, close);
  return close;
}

export function closeSheet() {
  const bg = $('.sheet-bg');
  const sheet = $('.sheet');
  if (bg) bg.classList.remove('on');
  if (sheet) sheet.classList.remove('on');
  try { document.body.classList.remove('sheet-open'); } catch (e) { }
}

/* ---------- cities ---------- */
export const CITIES = [
  { city: 'قيصري', latin: 'Kayseri', country: 'تركيا', cc: 'TR', lat: 38.7312, lng: 35.4787, tz: 'Europe/Istanbul' },
  { city: 'إستنبول', latin: 'Istanbul', country: 'تركيا', cc: 'TR', lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul' },
  { city: 'أنقرة', latin: 'Ankara', country: 'تركيا', cc: 'TR', lat: 39.9334, lng: 32.8597, tz: 'Europe/Istanbul' },
  { city: 'غازي عنتاب', latin: 'Gaziantep', country: 'تركيا', cc: 'TR', lat: 37.0662, lng: 37.3833, tz: 'Europe/Istanbul' },
  { city: 'هاتاي', latin: 'Antakya', country: 'تركيا', cc: 'TR', lat: 36.2025, lng: 36.1606, tz: 'Europe/Istanbul' },
  { city: 'إزمير', latin: 'Izmir', country: 'تركيا', cc: 'TR', lat: 38.4237, lng: 27.1428, tz: 'Europe/Istanbul' },
  { city: 'بورصة', latin: 'Bursa', country: 'تركيا', cc: 'TR', lat: 40.1885, lng: 29.061, tz: 'Europe/Istanbul' },
  { city: 'قونية', latin: 'Konya', country: 'تركيا', cc: 'TR', lat: 37.8746, lng: 32.4932, tz: 'Europe/Istanbul' },
  { city: 'أضنة', latin: 'Adana', country: 'تركيا', cc: 'TR', lat: 37.0, lng: 35.3213, tz: 'Europe/Istanbul' },
  { city: 'ديار بكر', latin: 'Diyarbakir', country: 'تركيا', cc: 'TR', lat: 37.9144, lng: 40.2306, tz: 'Europe/Istanbul' },
  { city: 'طرابزون', latin: 'Trabzon', country: 'تركيا', cc: 'TR', lat: 41.0015, lng: 39.7178, tz: 'Europe/Istanbul' },
  { city: 'أورفة', latin: 'Sanliurfa', country: 'تركيا', cc: 'TR', lat: 37.1591, lng: 38.7969, tz: 'Europe/Istanbul' },
  { city: 'دمشق', latin: 'Damascus', country: 'سوريا', cc: 'SY', lat: 33.5138, lng: 36.2765, tz: 'Asia/Damascus' },
  { city: 'حلب', latin: 'Aleppo', country: 'سوريا', cc: 'SY', lat: 36.2021, lng: 37.1343, tz: 'Asia/Damascus' },
  { city: 'حمص', latin: 'Homs', country: 'سوريا', cc: 'SY', lat: 34.7324, lng: 36.7137, tz: 'Asia/Damascus' },
  { city: 'حماة', latin: 'Hama', country: 'سوريا', cc: 'SY', lat: 35.1318, lng: 36.7578, tz: 'Asia/Damascus' },
  { city: 'اللاذقية', latin: 'Latakia', country: 'سوريا', cc: 'SY', lat: 35.5138, lng: 35.7714, tz: 'Asia/Damascus' },
  { city: 'طرطوس', latin: 'Tartus', country: 'سوريا', cc: 'SY', lat: 34.889, lng: 35.8866, tz: 'Asia/Damascus' },
  { city: 'إدلب', latin: 'Idlib', country: 'سوريا', cc: 'SY', lat: 35.9306, lng: 36.6339, tz: 'Asia/Damascus' },
  { city: 'دير الزور', latin: 'Deir ez-Zor', country: 'سوريا', cc: 'SY', lat: 35.3359, lng: 40.1408, tz: 'Asia/Damascus' },
  { city: 'الرقة', latin: 'Raqqa', country: 'سوريا', cc: 'SY', lat: 35.9528, lng: 39.0079, tz: 'Asia/Damascus' },
  { city: 'الحسكة', latin: 'Hasakah', country: 'سوريا', cc: 'SY', lat: 36.5024, lng: 40.7477, tz: 'Asia/Damascus' },
  { city: 'درعا', latin: 'Daraa', country: 'سوريا', cc: 'SY', lat: 32.6189, lng: 36.1021, tz: 'Asia/Damascus' },
  { city: 'السويداء', latin: 'Suwayda', country: 'سوريا', cc: 'SY', lat: 32.7094, lng: 36.5694, tz: 'Asia/Damascus' },
  { city: 'القنيطرة', latin: 'Quneitra', country: 'سوريا', cc: 'SY', lat: 33.1256, lng: 35.8244, tz: 'Asia/Damascus' },
  { city: 'القامشلي', latin: 'Qamishli', country: 'سوريا', cc: 'SY', lat: 37.0522, lng: 41.2314, tz: 'Asia/Damascus' },
  { city: 'عمان', latin: 'Amman', country: 'الأردن', cc: 'JO', lat: 31.9454, lng: 35.9284, tz: 'Asia/Amman' },
  { city: 'إربد', latin: 'Irbid', country: 'الأردن', cc: 'JO', lat: 32.5556, lng: 35.85, tz: 'Asia/Amman' },
  { city: 'الزرقاء', latin: 'Zarqa', country: 'الأردن', cc: 'JO', lat: 32.0728, lng: 36.088, tz: 'Asia/Amman' },
  { city: 'بيروت', latin: 'Beirut', country: 'لبنان', cc: 'LB', lat: 33.8938, lng: 35.5018, tz: 'Asia/Beirut' },
  { city: 'طرابلس', latin: 'Tripoli', country: 'لبنان', cc: 'LB', lat: 34.4367, lng: 35.8497, tz: 'Asia/Beirut' },
  { city: 'صيدا', latin: 'Sidon', country: 'لبنان', cc: 'LB', lat: 33.5571, lng: 35.3729, tz: 'Asia/Beirut' },
  { city: 'القدس', latin: 'Jerusalem', country: 'فلسطين', cc: 'PS', lat: 31.7683, lng: 35.2137, tz: 'Asia/Hebron' },
  { city: 'غزة', latin: 'Gaza', country: 'فلسطين', cc: 'PS', lat: 31.5017, lng: 34.4668, tz: 'Asia/Hebron' },
  { city: 'رام الله', latin: 'Ramallah', country: 'فلسطين', cc: 'PS', lat: 31.9038, lng: 35.2034, tz: 'Asia/Hebron' },
  { city: 'نابلس', latin: 'Nablus', country: 'فلسطين', cc: 'PS', lat: 32.2211, lng: 35.2544, tz: 'Asia/Hebron' },
  { city: 'الخليل', latin: 'Hebron', country: 'فلسطين', cc: 'PS', lat: 31.5326, lng: 35.0998, tz: 'Asia/Hebron' },
  { city: 'بغداد', latin: 'Baghdad', country: 'العراق', cc: 'IQ', lat: 33.3152, lng: 44.3661, tz: 'Asia/Baghdad' },
  { city: 'الموصل', latin: 'Mosul', country: 'العراق', cc: 'IQ', lat: 36.335, lng: 43.1189, tz: 'Asia/Baghdad' },
  { city: 'البصرة', latin: 'Basra', country: 'العراق', cc: 'IQ', lat: 30.5085, lng: 47.7804, tz: 'Asia/Baghdad' },
  { city: 'أربيل', latin: 'Erbil', country: 'العراق', cc: 'IQ', lat: 36.1911, lng: 44.0092, tz: 'Asia/Baghdad' },
  { city: 'النجف', latin: 'Najaf', country: 'العراق', cc: 'IQ', lat: 32.0, lng: 44.3333, tz: 'Asia/Baghdad' },
  { city: 'كربلاء', latin: 'Karbala', country: 'العراق', cc: 'IQ', lat: 32.616, lng: 44.0249, tz: 'Asia/Baghdad' },
  { city: 'السليمانية', latin: 'Sulaymaniyah', country: 'العراق', cc: 'IQ', lat: 35.5613, lng: 45.4408, tz: 'Asia/Baghdad' },
  { city: 'كركوك', latin: 'Kirkuk', country: 'العراق', cc: 'IQ', lat: 35.4681, lng: 44.3922, tz: 'Asia/Baghdad' },
  { city: 'الرياض', latin: 'Riyadh', country: 'السعودية', cc: 'SA', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh' },
  { city: 'مكة المكرمة', latin: 'Makkah', country: 'السعودية', cc: 'SA', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' },
  { city: 'المدينة المنورة', latin: 'Madinah', country: 'السعودية', cc: 'SA', lat: 24.4672, lng: 39.6111, tz: 'Asia/Riyadh' },
  { city: 'جدة', latin: 'Jeddah', country: 'السعودية', cc: 'SA', lat: 21.4858, lng: 39.1925, tz: 'Asia/Riyadh' },
  { city: 'الدمام', latin: 'Dammam', country: 'السعودية', cc: 'SA', lat: 26.4344, lng: 50.1033, tz: 'Asia/Riyadh' },
  { city: 'الطائف', latin: 'Taif', country: 'السعودية', cc: 'SA', lat: 21.2703, lng: 40.4158, tz: 'Asia/Riyadh' },
  { city: 'دبي', latin: 'Dubai', country: 'الإمارات', cc: 'AE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' },
  { city: 'أبوظبي', latin: 'Abu Dhabi', country: 'الإمارات', cc: 'AE', lat: 24.4539, lng: 54.3773, tz: 'Asia/Dubai' },
  { city: 'الشارقة', latin: 'Sharjah', country: 'الإمارات', cc: 'AE', lat: 25.3463, lng: 55.4209, tz: 'Asia/Dubai' },
  { city: 'الدوحة', latin: 'Doha', country: 'قطر', cc: 'QA', lat: 25.2854, lng: 51.531, tz: 'Asia/Qatar' },
  { city: 'الكويت', latin: 'Kuwait City', country: 'الكويت', cc: 'KW', lat: 29.3759, lng: 47.9774, tz: 'Asia/Kuwait' },
  { city: 'المنامة', latin: 'Manama', country: 'البحرين', cc: 'BH', lat: 26.2285, lng: 50.586, tz: 'Asia/Bahrain' },
  { city: 'مسقط', latin: 'Muscat', country: 'عُمان', cc: 'OM', lat: 23.588, lng: 58.3829, tz: 'Asia/Muscat' },
  { city: 'صنعاء', latin: 'Sanaa', country: 'اليمن', cc: 'YE', lat: 15.3694, lng: 44.191, tz: 'Asia/Aden' },
  { city: 'عدن', latin: 'Aden', country: 'اليمن', cc: 'YE', lat: 12.7855, lng: 45.0187, tz: 'Asia/Aden' },
  { city: 'القاهرة', latin: 'Cairo', country: 'مصر', cc: 'EG', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' },
  { city: 'الإسكندرية', latin: 'Alexandria', country: 'مصر', cc: 'EG', lat: 31.2001, lng: 29.9187, tz: 'Africa/Cairo' },
  { city: 'الجيزة', latin: 'Giza', country: 'مصر', cc: 'EG', lat: 30.0131, lng: 31.2089, tz: 'Africa/Cairo' },
  { city: 'المنصورة', latin: 'Mansoura', country: 'مصر', cc: 'EG', lat: 31.0409, lng: 31.3785, tz: 'Africa/Cairo' },
  { city: 'أسيوط', latin: 'Asyut', country: 'مصر', cc: 'EG', lat: 27.1809, lng: 31.1837, tz: 'Africa/Cairo' },
  { city: 'أسوان', latin: 'Aswan', country: 'مصر', cc: 'EG', lat: 24.0889, lng: 32.8998, tz: 'Africa/Cairo' },
  { city: 'الخرطوم', latin: 'Khartoum', country: 'السودان', cc: 'SD', lat: 15.5007, lng: 32.5599, tz: 'Africa/Khartoum' },
  { city: 'أم درمان', latin: 'Omdurman', country: 'السودان', cc: 'SD', lat: 15.6445, lng: 32.4777, tz: 'Africa/Khartoum' },
  { city: 'بورتسودان', latin: 'Port Sudan', country: 'السودان', cc: 'SD', lat: 19.6158, lng: 37.2164, tz: 'Africa/Khartoum' },
  { city: 'طرابلس', latin: 'Tripoli', country: 'ليبيا', cc: 'LY', lat: 32.8872, lng: 13.1913, tz: 'Africa/Tripoli' },
  { city: 'بنغازي', latin: 'Benghazi', country: 'ليبيا', cc: 'LY', lat: 32.1167, lng: 20.0667, tz: 'Africa/Tripoli' },
  { city: 'مصراتة', latin: 'Misrata', country: 'ليبيا', cc: 'LY', lat: 32.3754, lng: 15.0925, tz: 'Africa/Tripoli' },
  { city: 'تونس', latin: 'Tunis', country: 'تونس', cc: 'TN', lat: 36.8065, lng: 10.1815, tz: 'Africa/Tunis' },
  { city: 'صفاقس', latin: 'Sfax', country: 'تونس', cc: 'TN', lat: 34.74, lng: 10.76, tz: 'Africa/Tunis' },
  { city: 'سوسة', latin: 'Sousse', country: 'تونس', cc: 'TN', lat: 35.8256, lng: 10.6084, tz: 'Africa/Tunis' },
  { city: 'الجزائر', latin: 'Algiers', country: 'الجزائر', cc: 'DZ', lat: 36.7538, lng: 3.0588, tz: 'Africa/Algiers' },
  { city: 'وهران', latin: 'Oran', country: 'الجزائر', cc: 'DZ', lat: 35.6971, lng: -0.6308, tz: 'Africa/Algiers' },
  { city: 'قسنطينة', latin: 'Constantine', country: 'الجزائر', cc: 'DZ', lat: 36.365, lng: 6.6147, tz: 'Africa/Algiers' },
  { city: 'الدار البيضاء', latin: 'Casablanca', country: 'المغرب', cc: 'MA', lat: 33.5731, lng: -7.5898, tz: 'Africa/Casablanca' },
  { city: 'الرباط', latin: 'Rabat', country: 'المغرب', cc: 'MA', lat: 34.0209, lng: -6.8416, tz: 'Africa/Casablanca' },
  { city: 'فاس', latin: 'Fes', country: 'المغرب', cc: 'MA', lat: 34.0331, lng: -5.0003, tz: 'Africa/Casablanca' },
  { city: 'مراكش', latin: 'Marrakesh', country: 'المغرب', cc: 'MA', lat: 31.6295, lng: -7.9811, tz: 'Africa/Casablanca' },
  { city: 'طنجة', latin: 'Tangier', country: 'المغرب', cc: 'MA', lat: 35.7595, lng: -5.834, tz: 'Africa/Casablanca' },
  { city: 'أكادير', latin: 'Agadir', country: 'المغرب', cc: 'MA', lat: 30.4278, lng: -9.5981, tz: 'Africa/Casablanca' },
  { city: 'نواكشوط', latin: 'Nouakchott', country: 'موريتانيا', cc: 'MR', lat: 18.0735, lng: -15.9582, tz: 'Africa/Nouakchott' },
  { city: 'مقديشو', latin: 'Mogadishu', country: 'الصومال', cc: 'SO', lat: 2.0469, lng: 45.3182, tz: 'Africa/Mogadishu' },
  { city: 'جيبوتي', latin: 'Djibouti', country: 'جيبوتي', cc: 'DJ', lat: 11.5721, lng: 43.1456, tz: 'Africa/Djibouti' },
  { city: 'لندن', latin: 'London', country: 'بريطانيا', cc: 'GB', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
  { city: 'برلين', latin: 'Berlin', country: 'ألمانيا', cc: 'DE', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' },
  { city: 'باريس', latin: 'Paris', country: 'فرنسا', cc: 'FR', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
  { city: 'أمستردام', latin: 'Amsterdam', country: 'هولندا', cc: 'NL', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam' },
  { city: 'بروكسل', latin: 'Brussels', country: 'بلجيكا', cc: 'BE', lat: 50.8503, lng: 4.3517, tz: 'Europe/Brussels' },
  { city: 'ستوكهولم', latin: 'Stockholm', country: 'السويد', cc: 'SE', lat: 59.3293, lng: 18.0686, tz: 'Europe/Stockholm' },
  { city: 'نيويورك', latin: 'New York', country: 'أمريكا', cc: 'US', lat: 40.7128, lng: -74.006, tz: 'America/New_York' },
  { city: 'شيكاغو', latin: 'Chicago', country: 'أمريكا', cc: 'US', lat: 41.8781, lng: -87.6298, tz: 'America/Chicago' },
  { city: 'تورونتو', latin: 'Toronto', country: 'كندا', cc: 'CA', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' },
  { city: 'كراتشي', latin: 'Karachi', country: 'باكستان', cc: 'PK', lat: 24.8607, lng: 67.0011, tz: 'Asia/Karachi' },
  { city: 'لاهور', latin: 'Lahore', country: 'باكستان', cc: 'PK', lat: 31.5204, lng: 74.3587, tz: 'Asia/Karachi' },
  { city: 'إسلام آباد', latin: 'Islamabad', country: 'باكستان', cc: 'PK', lat: 33.6844, lng: 73.0479, tz: 'Asia/Karachi' },
  { city: 'دلهي', latin: 'Delhi', country: 'الهند', cc: 'IN', lat: 28.6139, lng: 77.209, tz: 'Asia/Kolkata' },
  { city: 'مومباي', latin: 'Mumbai', country: 'الهند', cc: 'IN', lat: 19.076, lng: 72.8777, tz: 'Asia/Kolkata' },
  { city: 'دكا', latin: 'Dhaka', country: 'بنغلاديش', cc: 'BD', lat: 23.8103, lng: 90.4125, tz: 'Asia/Dhaka' },
  { city: 'كابول', latin: 'Kabul', country: 'أفغانستان', cc: 'AF', lat: 34.5553, lng: 69.2075, tz: 'Asia/Kabul' },
  { city: 'جاكرتا', latin: 'Jakarta', country: 'إندونيسيا', cc: 'ID', lat: -6.2088, lng: 106.8456, tz: 'Asia/Jakarta' },
  { city: 'كوالالمبور', latin: 'Kuala Lumpur', country: 'ماليزيا', cc: 'MY', lat: 3.139, lng: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { city: 'إستانة', latin: 'Astana', country: 'كازاخستان', cc: 'KZ', lat: 51.1694, lng: 71.4491, tz: 'Asia/Almaty' },
  { city: 'طشقند', latin: 'Tashkent', country: 'أوزبكستان', cc: 'UZ', lat: 41.2995, lng: 69.2401, tz: 'Asia/Tashkent' },
  { city: 'باكو', latin: 'Baku', country: 'أذربيجان', cc: 'AZ', lat: 40.4093, lng: 49.8671, tz: 'Asia/Baku' },
];


/* ---------- city search ---------- */
const AR_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

/** Fold a query or a city name to a comparable key: no marks, no hamza forms, Latin lower-case. */
export function normCity(v) {
  return String(v || '')
    .replace(AR_MARKS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ىي]/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[طت]/g, 'ت')
    .replace(/[صسث]/g, 'س')
    .replace(/[ضد]/g, 'د')
    .replace(/[ظزذ]/g, 'ز')
    .replace(/ق/g, 'ك')
    .replace(/[\u200c-\u200f]/g, '')
    .toLowerCase()
    .trim();
}

let cityData = null;
let cityLoading = null;

/** Load the full GeoNames city list once, on demand. */
export function loadCities() {
  if (cityData) return Promise.resolve(cityData);
  if (cityLoading) return cityLoading;
  cityLoading = fetch('data/cities.json', { cache: 'force-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || !Array.isArray(d.cities)) return null;
      cityData = {
        countries: d.countries || {},
        cities: d.cities.map(([name, latin, cc, lat, lng, pop, tz]) => ({ city: name, latin, cc, lat, lng, pop, tz })),
      };
      return cityData;
    })
    .catch(() => null);
  return cityLoading;
}


/* ---------- حراسة البيانات: أي قسم ما بيفشل بكسّ الشاشة ---------- */
export const asList = (v) => (Array.isArray(v) ? v : []);
export const asObj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

/* شاشة قسم بديلة: لما البيانات ما توصل، بتظهر حالة واضحة وزر إعادة محاولة */
export function sectionUnavailable(root, title, note, onRetry, retryLabel = null) {
  const retry = retryLabel || t('common.retry');
  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>${title}</h1><div class="sub">${t('common.sectionFail')}</div></div>
    </div>
    <div class="page">
      <div class="frame" style="padding:26px 18px;text-align:center">
        <div style="margin-bottom:10px;opacity:.85">${icon('info', 22)}</div>
        <b style="display:block;margin-bottom:8px">${note}</b>
        <div class="small muted" style="margin-bottom:16px">${t('common.retryHint')}</div>
        <button class="btn solid" id="secRetry" style="width:100%">${retry}</button>
      </div>
    </div>`;
  const b = root.querySelector('#secRetry');
  if (b && onRetry) b.addEventListener('click', onRetry);
  return root;
}
