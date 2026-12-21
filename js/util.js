/* SHAM PRO — shared helpers */

export const BUILD = 'shampro-v1.3.1';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export const toAr = (v) => String(v).replace(/[0-9]/g, (d) => AR_DIGITS[+d]);
export const toEn = (v) => String(v).replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));

export const pad2 = (n) => String(n).padStart(2, '0');

export function fmtClock(hours) {
  if (hours == null || !Number.isFinite(hours)) return '—:—';
  let h = Math.floor(hours);
  let m = Math.round((hours - h) * 60);
  if (m === 60) { m = 0; h = (h + 1) % 24; }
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
  if (h > 0) return `${toAr(h)} س ${toAr(pad2(m))} د`;
  if (m > 0) return `${toAr(m)} دقيقة`;
  return `${toAr(s)} ثانية`;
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
  const h = hijriParts(date);
  return `${h.weekday} ${h.day} ${h.month} ${h.year}هـ`;
}

const gregFmt = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });

export function gregorianLine(date = new Date()) {
  return gregFmt.format(date).replace(/[\u0660-\u0669]/g, (d) => d);
}

export function hijriShort(date = new Date()) {
  const h = hijriParts(date);
  return `${h.day} ${h.month} ${h.year}هـ`;
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/* ---------- storage ---------- */
const KEY = 'shampro.v1';

export const DEFAULTS = {
  location: { lat: 38.7312, lng: 35.4787, city: 'قيصري', country: 'تركيا', source: 'default' },
  method: 'Diyanet',
  methodMode: 'auto',
  theme: 'emerald',
  notifications: { enabled: false, prayers: true, adhkar: true, wird: true, organizer: true },
  quran: { last: null, bookmarks: [], font: 25 },
  wird: { goal: { type: 'ayat', value: 10 }, days: {} },
  organizer: { items: [] },
  device: { token: '', platform: '', registeredAt: 0 },
  adhkar: { date: '', done: {} },
  goals: { date: '', prayers: {}, tasbih: 0, quran: false },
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
  const s = deepMerge(DEFAULTS, raw);
  const t = todayKey();
  if (s.adhkar.date !== t) { s.adhkar = { date: t, done: {} }; }
  if (s.goals.date !== t) { s.goals = { date: t, prayers: {}, tasbih: 0, quran: false }; }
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
  pin: S('<path d="M12 21c4.2-4.4 6.3-7.7 6.3-10.4A6.3 6.3 0 0 0 5.7 10.6C5.7 13.3 7.8 16.6 12 21z"/><circle cx="12" cy="10.4" r="2.2"/>'),
  crescent: S('<path d="M16.6 3.6a8.6 8.6 0 1 0 4 13.4A7 7 0 0 1 16.6 3.6z"/>'),
  sun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2M12 19.6v2M2.4 12h2M19.6 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>'),
  sunrise: S('<path d="M3 18h18"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/><path d="M12 4v4M12 4l-1.8 1.8M12 4l1.8 1.8"/>'),
  sunset: S('<path d="M3 18h18"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/><path d="M12 9V5M12 9l-1.8-1.8M12 9l1.8-1.8"/>'),
  asr: S('<circle cx="11.5" cy="9.5" r="3.4"/><path d="M11.5 3.4v1.7M5.9 4.8l1.2 1.2M17.1 4.8l-1.2 1.2M3.4 9.5h1.7M18 9.5h1.7"/><path d="M4 19.4l13.4-5.2" stroke-dasharray="1.6 2.2"/>'),
  isha: S('<path d="M15.4 4.4a7.6 7.6 0 1 0 3.6 11.9A6.2 6.2 0 0 1 15.4 4.4z"/><path d="M18.4 4.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" stroke-width=".9"/>'),
  thermo: S('<path d="M14 13.4V5.6a2 2 0 1 0-4 0v7.8a4 4 0 1 0 4 0z"/><path d="M12 10v5"/>'),
  back: S('<path d="M9 5l7 7-7 7"/>'),
  chevron: S('<path d="M14 6l-6 6 6 6"/>'),
  check: S('<path d="M4.5 12.5l5 5L19.5 7"/>'),
  bell: S('<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.6 2 6.2H4.5c.6-.6 2-2.2 2-6.2z"/><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0"/>'),
  kaaba: S('<path d="M12 3l7.5 3.6v10.8L12 21l-7.5-3.6V6.6z"/><path d="M12 3v18M4.5 6.6 12 10.2l7.5-3.6M4.5 17.4 12 13.8l7.5 3.6"/>'),
  bookmarks: S('<path d="M7 4.5h10a1 1 0 0 1 1 1V21l-6-3.6L6 21V5.5a1 1 0 0 1 1-1z"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'),
  minus: S('<path d="M5 12h14"/>'),
  target: S('<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.4"/><path d="M12 1.6v2.4M12 20v2.4M1.6 12h2.4M20 12h2.4"/>'),
  star: S('<path d="M12 3.6l2.2 4.9 5.3.5-4 3.6 1.1 5.3-4.6-2.7-4.6 2.7L8.5 12.6l-4-3.6 5.3-.5z"/>'),
  download: S('<path d="M12 4v10M8 11l4 4 4-4"/><path d="M5 19h14"/>'),
  info: S('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>'),
};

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
  requestAnimationFrame(() => { bg.classList.add('on'); sheet.classList.add('on'); });
  const close = () => { bg.classList.remove('on'); sheet.classList.remove('on'); };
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
}

/* ---------- cities ---------- */
export const CITIES = [
  { city: 'قيصري', country: 'تركيا', lat: 38.7312, lng: 35.4787 },
  { city: 'إستنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784 },
  { city: 'أنقرة', country: 'تركيا', lat: 39.9334, lng: 32.8597 },
  { city: 'غازي عنتاب', country: 'تركيا', lat: 37.0662, lng: 37.3833 },
  { city: 'هاتاي', country: 'تركيا', lat: 36.2025, lng: 36.1606 },
  { city: 'دمشق', country: 'سوريا', lat: 33.5138, lng: 36.2765 },
  { city: 'حلب', country: 'سوريا', lat: 36.2021, lng: 37.1343 },
  { city: 'حمص', country: 'سوريا', lat: 34.7324, lng: 36.7137 },
  { city: 'اللاذقية', country: 'سوريا', lat: 35.5138, lng: 35.7714 },
  { city: 'عمان', country: 'الأردن', lat: 31.9454, lng: 35.9284 },
  { city: 'بيروت', country: 'لبنان', lat: 33.8938, lng: 35.5018 },
  { city: 'القدس', country: 'فلسطين', lat: 31.7683, lng: 35.2137 },
  { city: 'غزة', country: 'فلسطين', lat: 31.5017, lng: 34.4668 },
  { city: 'بغداد', country: 'العراق', lat: 33.3152, lng: 44.3661 },
  { city: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753 },
  { city: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262 },
  { city: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6111 },
  { city: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708 },
  { city: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.5310 },
  { city: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774 },
  { city: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357 },
  { city: 'الخرطوم', country: 'السودان', lat: 15.5007, lng: 32.5599 },
  { city: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588 },
  { city: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416 },
  { city: 'تونس', country: 'تونس', lat: 36.8065, lng: 10.1815 },
  { city: 'لندن', country: 'بريطانيا', lat: 51.5074, lng: -0.1278 },
  { city: 'برلين', country: 'ألمانيا', lat: 52.52, lng: 13.405 },
  { city: 'باريس', country: 'فرنسا', lat: 48.8566, lng: 2.3522 },
];
