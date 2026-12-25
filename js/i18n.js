/* SHAM PRO — طبقة اللغات
   العربي هو الافتراضي. اللغة بتتحدد من لغة الجهاز، وإذا ما كانت مدعومة منرجع عربي.
   كل نص بالواجهة بيجي من هون بمفتاح، وما في نص عربي مكتوب مباشرة بالكود. */

export const LANGS = [
  { c: 'ar', dir: 'rtl', name: 'العربية' },
  { c: 'en', dir: 'ltr', name: 'English' },
  { c: 'tr', dir: 'ltr', name: 'Türkçe' },
  { c: 'fr', dir: 'ltr', name: 'Français' },
  { c: 'de', dir: 'ltr', name: 'Deutsch' },
  { c: 'es', dir: 'ltr', name: 'Español' },
  { c: 'ru', dir: 'ltr', name: 'Русский' },
  { c: 'ur', dir: 'rtl', name: 'اردو' },
  { c: 'id', dir: 'ltr', name: 'Bahasa Indonesia' },
  { c: 'ms', dir: 'ltr', name: 'Bahasa Melayu' },
  { c: 'bn', dir: 'ltr', name: 'বাংলা' },
  { c: 'fa', dir: 'rtl', name: 'فارسی' },
  { c: 'uz', dir: 'ltr', name: 'Oʻzbekcha' },
  { c: 'kk', dir: 'ltr', name: 'Қазақша' },
  { c: 'ckb', dir: 'rtl', name: 'کوردیی سۆرانی' },
  { c: 'so', dir: 'ltr', name: 'Soomaali' },
  { c: 'zh', dir: 'ltr', name: '中文' },
];
export const DEFAULT_LANG = 'ar';
const DIR = LANGS.reduce((m, l) => { m[l.c] = l.dir; return m; }, {});

const ar = {
  'app.name': 'شام برو',
  'nav.home': 'الرئيسية',
  'nav.quran': 'القرآن',
  'nav.qibla': 'القبلة',
  'nav.adhkar': 'الأذكار',
  'nav.more': 'المزيد',
  'prayer.fajr': 'الفجر',
  'prayer.sunrise': 'الشروق',
  'prayer.dhuhr': 'الظهر',
  'prayer.asr': 'العصر',
  'prayer.maghrib': 'المغرب',
  'prayer.isha': 'العشاء',
  'home.remaining': 'الوقت المتبقي للأذان',
  'home.ayah': 'آية اليوم',
  'home.senior': 'وضع كبار السن',
  'home.adhkar': 'أذكار اليوم',
  'home.goals': 'إنجازات اليوم',
  'home.weather': 'الطقس ٣ أيام',
  'home.srcDiyanet': 'المواقيت من تقويم ديانت — {label}',
  'home.srcSy': 'محسوبة على طريقة رابطة العالم الإسلامي — التقويم السوري',
  'home.srcCalc': 'المواقيت محسوبة لهذه المدينة — ما في جدول ديانت مطابق',
  'more.title': 'المزيد',
  'more.sub': 'الإعدادات والمصادر',
  'more.mosques': 'دليل المساجد',
  'more.account': 'حسابي',
  'more.secWorship': 'العبادة',
  'more.games': 'SHAM PLAY · الألعاب',
  'more.khatma': 'الختمة الجماعية',
  'more.halal': 'دليل الطعام الحلال',
  'more.occasions': 'المناسبات الإسلامية',
  'more.fasting': 'تقويم الصيام',
  'more.gratitude': 'جرة الحمد',
  'more.goals': 'إنجازات اليوم',
  'more.ramadan': 'وضع رمضان',
  'more.studio': 'استوديو البطاقات',
  'more.academy': 'أكاديمية القرآن',
  'more.ai': 'الذكاء الاصطناعي',
  'more.insights': 'الإحصائيات',
  'more.secSettings': 'الإعدادات والمصادر',
  'more.loc': 'تحديد موقعك',
  'more.method': 'طريقة حساب المواقيت',
  'more.alerts': 'تنبيهات الصلاة',
  'more.notif': 'التنبيهات',
  'more.keepAdhan': 'خلي الأذان يشتغل دايماً',
  'more.theme': 'المظهر',
  'more.senior': 'وضع كبار السن',
  'more.reminders': 'التذكيرات',
  'more.sources': 'المصادر',
  'more.language': 'اللغة',
  'lang.title': 'اختر اللغة',
  'lang.device': 'لغة الجهاز',
  'lang.deviceNote': 'بتتبع لغة جهازك تلقائيًا',
  'more.buildNote': 'النسخة التي يعملها جهازك',
  'more.buildUpToDate': 'النسخة الحالية · محدّثة',
  'more.buildStale': 'النسخة المخزنة {build} — حدّث الصفحة',
};

const en = {
  'app.name': 'SHAM PRO',
  'nav.home': 'Home',
  'nav.quran': 'Quran',
  'nav.qibla': 'Qibla',
  'nav.adhkar': 'Adhkar',
  'nav.more': 'More',
  'prayer.fajr': 'Fajr',
  'prayer.sunrise': 'Sunrise',
  'prayer.dhuhr': 'Dhuhr',
  'prayer.asr': 'Asr',
  'prayer.maghrib': 'Maghrib',
  'prayer.isha': 'Isha',
  'home.remaining': 'Time until adhan',
  'home.ayah': 'Verse of the day',
  'home.senior': 'Senior mode',
  'home.adhkar': "Today's adhkar",
  'home.goals': "Today's goals",
  'home.weather': '3-day weather',
  'home.srcDiyanet': 'Times from the Diyanet calendar — {label}',
  'home.srcSy': 'Calculated by the Muslim World League method — Syrian calendar',
  'home.srcCalc': 'Times calculated for this city — no matching Diyanet table',
  'more.title': 'More',
  'more.sub': 'Settings and sources',
  'more.mosques': 'Mosque guide',
  'more.account': 'My account',
  'more.secWorship': 'Worship',
  'more.games': 'SHAM PLAY · Games',
  'more.khatma': 'Group khatma',
  'more.halal': 'Halal food guide',
  'more.occasions': 'Islamic occasions',
  'more.fasting': 'Fasting calendar',
  'more.gratitude': 'Gratitude jar',
  'more.goals': "Today's goals",
  'more.ramadan': 'Ramadan mode',
  'more.studio': 'Card studio',
  'more.academy': 'Quran academy',
  'more.ai': 'Artificial intelligence',
  'more.insights': 'Statistics',
  'more.secSettings': 'Settings and sources',
  'more.loc': 'Set your location',
  'more.method': 'Prayer time method',
  'more.alerts': 'Prayer alerts',
  'more.notif': 'Notifications',
  'more.keepAdhan': 'Keep adhan always on',
  'more.theme': 'Appearance',
  'more.senior': 'Senior mode',
  'more.reminders': 'Reminders',
  'more.sources': 'Sources',
  'more.language': 'Language',
  'lang.title': 'Choose language',
  'lang.device': 'Device language',
  'lang.deviceNote': 'Follows your device language automatically',
  'more.buildNote': 'The build your device runs',
  'more.buildUpToDate': 'Current version · up to date',
  'more.buildStale': 'Stored version {build} — reload the page',
};

const tr = {
  'app.name': 'ŞAM PRO',
  'nav.home': 'Ana sayfa',
  'nav.quran': 'Kur\'an',
  'nav.qibla': 'Kıble',
  'nav.adhkar': 'Zikirler',
  'nav.more': 'Daha fazla',
  'prayer.fajr': 'İmsak',
  'prayer.sunrise': 'Güneş',
  'prayer.dhuhr': 'Öğle',
  'prayer.asr': 'İkindi',
  'prayer.maghrib': 'Akşam',
  'prayer.isha': 'Yatsı',
  'home.remaining': 'Ezana kalan süre',
  'home.ayah': 'Günün ayeti',
  'home.senior': 'Yaşlı modu',
  'home.adhkar': 'Bugünün zikirleri',
  'home.goals': 'Bugünün hedefleri',
  'home.weather': '3 günlük hava durumu',
  'home.srcDiyanet': 'Vakitler Diyanet takviminden — {label}',
  'home.srcSy': 'Müslüman Dünya Birliği yöntemiyle hesaplandı — Suriye takvimi',
  'home.srcCalc': 'Vakitler bu şehir için hesaplandı — uygun Diyanet tablosu yok',
  'more.title': 'Daha fazla',
  'more.sub': 'Ayarlar ve kaynaklar',
  'more.mosques': 'Cami rehberi',
  'more.account': 'Hesabım',
  'more.secWorship': 'İbadet',
  'more.games': 'SHAM PLAY · Oyunlar',
  'more.khatma': 'Toplu hatim',
  'more.halal': 'Helal yemek rehberi',
  'more.occasions': 'İslami günler',
  'more.fasting': 'Oruç takvimi',
  'more.gratitude': 'Şükür kavanozu',
  'more.goals': 'Bugünün hedefleri',
  'more.ramadan': 'Ramazan modu',
  'more.studio': 'Kart stüdyosu',
  'more.academy': 'Kur\'an akademisi',
  'more.ai': 'Yapay zekâ',
  'more.insights': 'İstatistikler',
  'more.secSettings': 'Ayarlar ve kaynaklar',
  'more.loc': 'Konumunu belirle',
  'more.method': 'Namaz vakti yöntemi',
  'more.alerts': 'Namaz uyarıları',
  'more.notif': 'Bildirimler',
  'more.keepAdhan': 'Ezanı her zaman açık tut',
  'more.theme': 'Görünüm',
  'more.senior': 'Yaşlı modu',
  'more.reminders': 'Hatırlatıcılar',
  'more.sources': 'Kaynaklar',
  'more.language': 'Dil',
  'lang.title': 'Dil seçin',
  'lang.device': 'Cihaz dili',
  'lang.deviceNote': 'Cihaz dilinizi otomatik izler',
  'more.buildNote': 'Cihazınızın çalıştırdığı sürüm',
  'more.buildUpToDate': 'Geçerli sürüm · güncel',
  'more.buildStale': 'Kayıtlı sürüm {build} — sayfayı yenile',
};

const DICT = { ar, en, tr };

let cur = DEFAULT_LANG;
const STORE = 'shampro.lang';        /* 'device' أو رمز لغة محفوظ */

export function savedChoice() {
  try { return localStorage.getItem(STORE) || 'device'; } catch (e) { return 'device'; }
}
export function saveChoice(choice) {
  try {
    if (!choice || choice === 'device') localStorage.removeItem(STORE);
    else localStorage.setItem(STORE, choice);
  } catch (e) { /* ignore */ }
}

/* اللغة المدعومة من رمز الجهاز، وإلا العربي */
export function detectLang() {
  try {
    const raw = (navigator.languages && navigator.languages[0]) || navigator.language || DEFAULT_LANG;
    const code = String(raw).toLowerCase().split(/[-_]/)[0];
    return DICT[code] ? code : DEFAULT_LANG;
  } catch (e) { return DEFAULT_LANG; }
}

export function lang() { return cur; }
export function dirOf(code) { return DIR[code] || 'rtl'; }
export function dir() { return dirOf(cur); }
export function isRTL() { return dir() === 'rtl'; }

/* t('key') — وإذا المفتاح مو موجود باللغة منرجع للعربي، وبعدها للمفتاح نفسه */
export function t(key, vars) {
  const d = DICT[cur] || ar;
  let s = d[key];
  if (s == null) s = ar[key];
  if (s == null) return key;
  if (vars) {
    Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
  }
  return s;
}

/* تفعيل اللغة: بتحدّد lang وdir على <html> وبتترجم أي عنصر عندو data-i18n */
export function setLang(code) {
  cur = DICT[code] ? code : DEFAULT_LANG;
  try {
    const el = document.documentElement;
    el.lang = cur;
    el.dir = dir();
  } catch (e) { /* ignore */ }
  translateDom();
  return cur;
}

export function translateDom(root) {
  const host = root || document;
  const nodes = host.querySelectorAll('[data-i18n]');
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i];
    const key = n.getAttribute('data-i18n');
    if (key) n.textContent = t(key);
  }
}

/* الإقلاع: لغة الجهاز (أو ?lang= للتجربة) وبعدها الترجمة */
export function initI18n() {
  const saved = savedChoice();
  let code = (saved !== 'device' && DICT[saved]) ? saved : detectLang();
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && DICT[q.toLowerCase().split(/[-_]/)[0]]) code = q.toLowerCase().split(/[-_]/)[0];
  } catch (e) { /* ignore */ }
  setLang(code);
  return cur;
}
