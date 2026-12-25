/* SHAM PRO — أسماء الأماكن بلغة الواجهة
   المصدر: Nominatim (نفس مزوّد الخرائط) مع accept-language بلغة الواجهة.
   كل اسم بينكاش لكل (مدينة + لغة) حتى ما يتكرر الطلب، وإذا ما رجع اسم بلغة مدعومة منضل على الاسم الأصلي. */
import { lang, localeTag } from './i18n.js';

const KEY = 'shampro.placeNames.v1';
const MAX = 300;
const mem = new Map();
let loading = null;

function readAll() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
}
function writeAll(all) {
  try {
    const keys = Object.keys(all);
    if (keys.length > MAX) keys.slice(0, keys.length - MAX).forEach((k) => { delete all[k]; });
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch (e) { /* ignore */ }
}
const cacheKey = (lat, lng, code) => `${Number(lat).toFixed(2)},${Number(lng).toFixed(2)}|${code}`;

export function cachedPlace(lat, lng) {
  const code = lang();
  const k = cacheKey(lat, lng, code);
  if (mem.has(k)) return mem.get(k);
  const all = readAll();
  if (all[k]) { mem.set(k, all[k]); return all[k]; }
  return null;
}

/* بيرجع { city, country } بلغة الواجهة أو null */
export async function fetchPlace(lat, lng) {
  const code = lang();
  if (code === 'ar') return null;                 /* العربي هو الاسم الأصلي */
  const hit = cachedPlace(lat, lng);
  if (hit) return hit;
  if (loading) return loading;
  loading = (async () => {
    try {
      const u = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&lat=${Number(lat)}&lon=${Number(lng)}&accept-language=${encodeURIComponent(localeTag())}`;
      const r = await fetch(u, { headers: { Accept: 'application/json' } });
      if (!r.ok) return null;
      const j = await r.json();
      const a = (j && j.address) || {};
      const city = a.city || a.town || a.village || a.municipality || a.county || '';
      const country = a.country || '';
      const name = j && j.name ? String(j.name) : '';
      if (!city && !country && !name) return null;
      const val = { city, country, name };
      const k = cacheKey(lat, lng, code);
      mem.set(k, val);
      const all = readAll();
      all[k] = val;
      writeAll(all);
      return val;
    } catch (e) { return null; } finally { loading = null; }
  })();
  return loading;
}

/* أسماء السور بالحروف اللاتينية (المتعارف عليها) — العربي بياخد الاسم الأصلي من الملف */
export const SURAH_LATIN = ['Al-Fatihah', 'Al-Baqarah', 'Ali \u2019Imran', 'An-Nisa', 'Al-Ma\u2019idah', 'Al-An\u2019am', 'Al-A\u2019raf', 'Al-Anfal', 'At-Tawbah', 'Yunus',
  'Hud', 'Yusuf', 'Ar-Ra\u2019d', 'Ibrahim', 'Al-Hijr', 'An-Nahl', 'Al-Isra', 'Al-Kahf', 'Maryam', 'Ta-Ha',
  'Al-Anbiya', 'Al-Hajj', 'Al-Mu\u2019minun', 'An-Nur', 'Al-Furqan', 'Ash-Shu\u2019ara', 'An-Naml', 'Al-Qasas', 'Al-\u2019Ankabut', 'Ar-Rum',
  'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba', 'Fatir', 'Ya-Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir',
  'Fussilat', 'Ash-Shura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jathiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf',
  'Adh-Dhariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', 'Al-Waqi\u2019ah', 'Al-Hadid', 'Al-Mujadila', 'Al-Hashr', 'Al-Mumtahanah',
  'As-Saff', 'Al-Jumu\u2019ah', 'Al-Munafiqun', 'At-Taghabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Ma\u2019arij',
  'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddaththir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', 'An-Naba', 'An-Nazi\u2019at', '\u2019Abasa',
  'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Inshiqaq', 'Al-Buruj', 'At-Tariq', 'Al-A\u2019la', 'Al-Ghashiyah', 'Al-Fajr', 'Al-Balad',
  'Ash-Shams', 'Al-Layl', 'Ad-Duha', 'Ash-Sharh', 'At-Tin', 'Al-\u2019Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-\u2019Adiyat',
  'Al-Qari\u2019ah', 'At-Takathur', 'Al-\u2019Asr', 'Al-Humazah', 'Al-Fil', 'Quraysh', 'Al-Ma\u2019un', 'Al-Kawthar', 'Al-Kafirun', 'An-Nasr',
  'Al-Masad', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas'];

/* نقل الاسم العربي لحروف لاتينية — للغات اللي ما عندها اسم مترجم جاهز */
const TR = {
  'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh',
  'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z',
  'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w',
  'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': '', 'ئ': 'i', 'ؤ': 'u', 'پ': 'p', 'چ': 'ch', 'ژ': 'zh', 'گ': 'g', 'ڤ': 'v',
};
export function translitAr(text) {
  const s = String(text || '')
    .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  let out = '';
  for (const ch of s) {
    if (TR[ch] != null) out += TR[ch];
    else if (/[A-Za-z0-9]/.test(ch)) out += ch;
    else if (/\s|·|-|—|\(|\)|\//.test(ch)) out += ch;
    else out += ch;                       /* أي حرف غير عربي بينضل متل ما هو */
  }
  return out.replace(/\s+/g, ' ').trim().replace(/^\w/, (c) => c.toUpperCase());
}

export function surahName(no, arabicName) {
  if (lang() === 'ar') return arabicName || '';
  const i = Number(no) - 1;
  return SURAH_LATIN[i] || arabicName || '';
}
