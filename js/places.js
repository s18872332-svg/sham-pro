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

export const SURAH_TR = ['Fâtiha', 'Bakara', 'Âl-i İmrân', 'Nisâ', 'Mâide', 'En’âm', 'A’râf', 'Enfâl', 'Tevbe', 'Yûnus', 'Hûd', 'Yûsuf', 'Ra’d', 'İbrâhîm', 'Hicr', 'Nahl', 'İsrâ', 'Kehf', 'Meryem', 'Tâhâ', 'Enbiyâ', 'Hac', 'Mü’minûn', 'Nûr', 'Furkân', 'Şuarâ', 'Neml', 'Kasas', 'Ankebût', 'Rûm', 'Lokmân', 'Secde', 'Ahzâb', 'Sebe', 'Fâtır', 'Yâsîn', 'Sâffât', 'Sâd', 'Zümer', 'Gâfir', 'Fussilet', 'Şûrâ', 'Zuhruf', 'Duhân', 'Câsiye', 'Ahkâf', 'Muhammed', 'Fetih', 'Hucurât', 'Kâf', 'Zâriyât', 'Tûr', 'Necm', 'Kamer', 'Rahmân', 'Vâkıa', 'Hadîd', 'Mücâdele', 'Haşr', 'Mümtehine', 'Saf', 'Cum’a', 'Münâfikûn', 'Teğâbün', 'Talâk', 'Tahrîm', 'Mülk', 'Kalem', 'Hâkka', 'Meâric', 'Nûh', 'Cin', 'Müzzemmil', 'Müddessir', 'Kıyâme', 'İnsân', 'Mürselât', 'Nebe', 'Nâziât', 'Abese', 'Tekvîr', 'İnfitâr', 'Mutaffifîn', 'İnşikâk', 'Bürûc', 'Târık', 'A’lâ', 'Gâşiye', 'Fecr', 'Beled', 'Şems', 'Leyl', 'Duhâ', 'İnşirâh', 'Tîn', 'Alak', 'Kadir', 'Beyyine', 'Zelzele', 'Âdiyât', 'Kâria', 'Tekâsür', 'Asr', 'Hümeze', 'Fîl', 'Kureyş', 'Mâûn', 'Kevser', 'Kâfirûn', 'Nasr', 'Tebbet', 'İhlâs', 'Felak', 'Nâs'];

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

/* أسماء معتمدة للمساجد المشهورة — بالاسم المتعارف عليه بكل لغة.
   أي مسجد مو موجود هون بينعرض باسمه الأصلي كما هو (بلا توليد ولا نقل حرفي). */
export const FAMOUS_NAMES = [
  { ar: ['الجامع الأموي الكبير', 'الجامع الأموي', 'جامع بني أمية الكبير'], en: 'Umayyad Mosque', tr: 'Emevi Camii', fr: 'Mosquée des Omeyyades', de: 'Umayyaden-Moschee', es: 'Mezquita de los Omeyas', ru: 'Мечеть Омейядов' },
  { ar: ['المسجد الأقصى', 'المسجد الاقصى المبارك'], en: 'Al-Aqsa Mosque', tr: 'Mescid-i Aksa', fr: 'Mosquée al-Aqsa', de: 'Al-Aqsa-Moschee', es: 'Mezquita de Al-Aqsa', ru: 'Мечеть аль-Акса' },
  { ar: ['قبة الصخرة', 'مسجد قبة الصخرة'], en: 'Dome of the Rock', tr: 'Kubbetü’s-Sahre', fr: 'Dôme du Rocher', de: 'Felsendom', es: 'Cúpula de la Roca', ru: 'Купол Скалы' },
  { ar: ['السلطان أحمد', 'الجامع الأزرق', 'جامع السلطان أحمد'], en: 'Sultan Ahmed Mosque (Blue Mosque)', tr: 'Sultan Ahmet Camii', fr: 'Mosquée Bleue', de: 'Blaue Moschee', es: 'Mezquita Azul', ru: 'Голубая мечеть' },
  { ar: ['آيا صوفيا', 'ايا صوفيا'], en: 'Hagia Sophia', tr: 'Ayasofya', fr: 'Sainte-Sophie', de: 'Hagia Sophia', es: 'Santa Sofía', ru: 'Святая София' },
  { ar: ['المسجد النبوي', 'المسجد النبوي الشريف'], en: 'Prophet’s Mosque', tr: 'Mescid-i Nebevî', fr: 'Mosquée du Prophète', de: 'Moschee des Propheten', es: 'Mezquita del Profeta', ru: 'Мечеть Пророка' },
  { ar: ['المسجد الحرام', 'المسجد الحرام بمكة'], en: 'Grand Mosque of Mecca', tr: 'Mescid-i Haram', fr: 'Grande Mosquée de La Mecque', de: 'Große Moschee von Mekka', es: 'Gran Mezquita de La Meca', ru: 'Заповедная мечеть' },
  { ar: ['جامع محمد علي', 'مسجد محمد علي'], en: 'Muhammad Ali Mosque', tr: 'Mehmet Ali Paşa Camii', fr: 'Mosquée Mohammed-Ali', de: 'Muhammad-Ali-Moschee', es: 'Mezquita de Muhammad Ali', ru: 'Мечеть Мухаммеда Али' },
  { ar: ['جامع قرطبة', 'مسجد قرطبة'], en: 'Mosque–Cathedral of Córdoba', tr: 'Kurtuba Camii', fr: 'Mosquée-cathédrale de Cordoue', de: 'Moschee-Kathedrale von Córdoba', es: 'Mezquita-catedral de Córdoba', ru: 'Кордовская мечеть' },
  { ar: ['الجامع الأزهر', 'الأزهر الشريف'], en: 'Al-Azhar Mosque', tr: 'Ezher Camii', fr: 'Mosquée al-Azhar', de: 'Al-Azhar-Moschee', es: 'Mezquita de Al-Azhar', ru: 'Мечеть аль-Азхар' },
  { ar: ['جامع الزيتونة', 'مسجد الزيتونة'], en: 'Al-Zaytuna Mosque', tr: 'Zeytune Camii', fr: 'Mosquée Zitouna', de: 'Ez-Zitouna-Moschee', es: 'Mezquita de Zitouna', ru: 'Мечеть Зитуна' },
  { ar: ['مسجد الحسين', 'الجامع الحسيني', 'جامع الحسين'], en: 'Al-Hussein Mosque', tr: 'Hüseyin Camii', fr: 'Mosquée al-Hussein', de: 'Al-Hussein-Moschee', es: 'Mezquita de Al-Hussein', ru: 'Мечеть аль-Хусейна' },
  { ar: ['مسجد السيدة زينب', 'جامع السيدة زينب'], en: 'Sayyida Zaynab Mosque', tr: 'Seyyide Zeynep Camii', fr: 'Mosquée Sayyida Zaynab', de: 'Sayyida-Zainab-Moschee', es: 'Mezquita de Sayyida Zaynab', ru: 'Мечеть Саййиды Зайнаб' },
  { ar: ['المسجد الإبراهيمي', 'الحرم الإبراهيمي'], en: 'Cave of the Patriarchs', tr: 'İbrahimi Camii', fr: 'Tombeau des Patriarches', de: 'Machpela', es: 'Tumba de los Patriarcas', ru: 'Пещера Патриархов' },
  { ar: ['مسجد قبا', 'مسجد قباء'], en: 'Quba Mosque', tr: 'Kuba Mescidi', fr: 'Mosquée de Quba', de: 'Quba-Moschee', es: 'Mezquita de Quba', ru: 'Мечеть Куба' },
  { ar: ['مسجد القبلتين'], en: 'Qiblatain Mosque', tr: 'Kıbleteyn Mescidi', fr: 'Mosquée des Deux Qiblas', de: 'Moschee der zwei Gebetsrichtungen', es: 'Mezquita de las Dos Qiblas', ru: 'Мечеть двух кибл' },
  { ar: ['جامع السليمانية', 'مسجد السليمانية'], en: 'Süleymaniye Mosque', tr: 'Süleymaniye Camii', fr: 'Mosquée Süleymaniye', de: 'Süleymaniye-Moschee', es: 'Mezquita de Solimán', ru: 'Мечеть Сулеймание' },
  { ar: ['جامع الفاتح', 'مسجد الفاتح'], en: 'Fatih Mosque', tr: 'Fatih Camii', fr: 'Mosquée Fatih', de: 'Fatih-Moschee', es: 'Mezquita de Fatih', ru: 'Мечеть Фатих' },
  { ar: ['مسجد الشيخ زايد', 'جامع الشيخ زايد الكبير'], en: 'Sheikh Zayed Grand Mosque', tr: 'Şeyh Zayid Camii', fr: 'Mosquée Cheikh Zayed', de: 'Scheich-Zayid-Moschee', es: 'Mezquita Sheikh Zayed', ru: 'Мечеть шейха Зайда' },
  { ar: ['جامع السلطان قابوس', 'جامع السلطان قابوس الأكبر'], en: 'Sultan Qaboos Grand Mosque', tr: 'Sultan Kabus Camii', fr: 'Grande Mosquée du Sultan Qaboos', de: 'Sultan-Qabus-Großmoschee', es: 'Gran Mezquita del Sultán Qaboos', ru: 'Большая мечеть Султана Кабуса' },
  { ar: ['مسجد الاستقلال'], en: 'Istiqlal Mosque', tr: 'İstiklal Camii', fr: 'Mosquée Istiqlal', de: 'Istiqlal-Moschee', es: 'Mezquita Istiqlal', ru: 'Мечеть Истикляль' },
  { ar: ['مسجد نصر الملك', 'المسجد الأزرق'], en: 'Blue Mosque', tr: 'Mavi Cami', fr: 'Mosquée bleue', de: 'Blaue Moschee', es: 'Mezquita Azul', ru: 'Голубая мечеть' },
];

/* تطبيع بسيط للمطابقة: بلا تشكيل، بلا «ال»، وبلا فروق في الهمزات */
const normName = (s) => String(s || '')
  .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/\s+/g, ' ').trim();
const stripAl = (s) => s.replace(/(^|\s)ال(?=\S)/g, '$1');

const NAME_INDEX = (() => {
  const idx = {};
  FAMOUS_NAMES.forEach((rec) => {
    (rec.ar || []).forEach((n) => {
      const k = stripAl(normName(n));
      idx[k] = rec;
    });
  });
  return idx;
})();

/* الاسم المعتمد بلغة الواجهة، وإذا مو موجود بيرجع الاسم الأصلي كما هو */
export function localMosqueName(original) {
  const code = lang();
  if (code === 'ar') return original;
  const rec = NAME_INDEX[stripAl(normName(original))];
  if (!rec) return original;
  return rec[code] || rec.en || original;
}

export function surahName(no, arabicName) {
  if (lang() === 'ar') {
    /* الاسم بلا تشكيل ولا همزة وصل — «سورة الفاتحة» مو «سورة ٱلْفَاتِحَةِ» */
    return String(arabicName || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/\u0671/g, '\u0627')
      .trim();
  }
  const i = Number(no) - 1;
  if (lang() === 'tr') return SURAH_TR[i] || SURAH_LATIN[i] || arabicName || '';
  return SURAH_LATIN[i] || arabicName || '';
}
