/* SHAM PRO — قاموس العبارات
   المفتاح هو النص العربي نفسه كما بيطلع بالواجهة، والقيمة مصفوفة بترتيب ORDER.
   إذا اللغة ما عندها ترجمة منرجع للإنجليزي — أبداً للعربي. */

import { SRC2 } from './i18n-phrases2.js';
import { SRC3 } from './i18n-phrases3.js';
import { FILL3 } from './i18n-fill3.js';
import { FILL, FILL_ORDER } from './i18n-fill.js';

export const ORDER = ['ar', 'en', 'tr', 'fr', 'de', 'es', 'ru', 'ur', 'id', 'ms', 'bn', 'fa', 'uz', 'kk', 'ckb', 'so', 'zh'];

export const SRC = {
  /* ── دليل المساجد ───────────────────────────────────────────── */
  'مسجد': ['مسجد', 'Mosque', 'Cami', 'Mosquée', 'Moschee', 'Mezquita', 'Мечеть', 'مسجد', 'Masjid', 'Masjid', 'মসজিদ', 'مسجد', 'Masjid', 'Мешіт', 'مزگەوت', 'Masaajid', '清真寺'],
  'مصلى': ['مصلى', 'Prayer room', 'Mescit', 'Salle de prière', 'Gebetsraum', 'Sala de oración', 'Молельня', 'مصلیٰ', 'Musala', 'Musala', 'মুসল্লা', 'نمازخانه', 'Musalla', 'Намазхана', 'نوێژگە', 'Qolka salaadda', '祈祷室'],
  'مركز إسلامي': ['مركز إسلامي', 'Islamic centre', 'İslam merkezi', 'Centre islamique', 'Islamisches Zentrum', 'Centro islámico', 'Исламский центр', 'اسلامی مرکز', 'Pusat Islam', 'Pusat Islam', 'ইসলামিক সেন্টার', 'مرکز اسلامی', 'Islom markazi', 'Ислам орталығы', 'ناوەندی ئیسلامی', 'Xarunta Islaamka', '伊斯兰中心'],
  'موقعي': ['موقعي', 'My location', 'Konumum', 'Ma position', 'Mein Standort', 'Mi ubicación', 'Моё местоположение', 'میرا مقام', 'Lokasi saya', 'Lokasi saya', 'আমার অবস্থান', 'موقعیت من', 'Joylashuvim', 'Менің орным', 'شوێنی من', 'Goobtayda', '我的位置'],
  'تم تحديد موقعك': ['تم تحديد موقعك', 'Location set', 'Konum ayarlandı', 'Position définie', 'Standort gesetzt', 'Ubicación establecida', 'Местоположение задано', 'مقام مقرر ہو گیا', 'Lokasi ditetapkan', 'Lokasi ditetapkan', 'অবস্থান নির্ধারিত', 'موقعیت تعیین شد', 'Joylashuv belgilandi', 'Орныңыз белгіленді', 'شوێن دیاریکرا', 'Goobta la calaamadeeyay', '位置已设定'],
  'دوّر على مسجد…': ['دوّر على مسجد…', 'Search for a mosque…', 'Cami ara…', 'Rechercher une mosquée…', 'Moschee suchen…', 'Buscar una mezquita…', 'Искать мечеть…', 'مسجد تلاش کریں…', 'Cari masjid…', 'Cari masjid…', 'মসজিদ খুঁজুন…', 'جستجوی مسجد…', 'Masjid qidirish…', 'Мешіт іздеу…', 'گەڕان بۆ مزگەوت…', 'Raadi masaajid…', '搜索清真寺…'],
  'مساجد مشهورة': ['مساجد مشهورة', 'Famous mosques', 'Ünlü camiler', 'Mosquées célèbres', 'Berühmte Moscheen', 'Mezquitas famosas', 'Известные мечети', 'مشہور مساجد', 'Masjid terkenal', 'Masjid terkenal', 'বিখ্যাত মসজিদ', 'مساجد مشهور', 'Mashhur masjidlar', 'Танымал мешіттер', 'مزگەوتی بەناوبانگ', 'Masaajid caan ah', '著名清真寺'],
  'المسافات من مركز المدينة': ['المسافات من مركز المدينة', 'Distances from the city centre', 'Şehir merkezinden mesafeler', 'Distances depuis le centre-ville', 'Entfernungen vom Stadtzentrum', 'Distancias desde el centro', 'Расстояния от центра города', 'شہر کے مرکز سے فاصلے', 'Jarak dari pusat bandar', 'Jarak dari pusat bandar', 'শহরের কেন্দ্র থেকে দূরত্ব', 'فاصله از مرکز شهر', 'Shahar markazidan masofa', 'Қала орталығынан қашықтық', 'مەودا لە ناوەندی شارەوە', 'Masaafada bartamaha magaalada', '距市中心的距离'],
  'تغيير': ['تغيير', 'Change', 'Değiştir', 'Changer', 'Ändern', 'Cambiar', 'Изменить', 'تبدیل کریں', 'Ubah', 'Tukar', 'পরিবর্তন', 'تغییر', 'Oʻzgartirish', 'Өзгерту', 'گۆڕین', 'Beddel', '更改'],
  'عرض الكل': ['عرض الكل', 'See all', 'Tümünü gör', 'Tout voir', 'Alle ansehen', 'Ver todo', 'Смотреть все', 'سب دیکھیں', 'Lihat semua', 'Lihat semua', 'সব দেখুন', 'دیدن همه', 'Hammasini koʻrish', 'Барлығын көру', 'هەموو ببینە', 'Dhammaan arag', '查看全部'],
  'عم نحدد موقعك…': ['عم نحدد موقعك…', 'Locating you…', 'Konumunuz alınıyor…', 'Localisation…', 'Standort wird ermittelt…', 'Localizando…', 'Определяем местоположение…', 'مقام معلوم کیا جا رہا ہے…', 'Menentukan lokasi…', 'Mengesan lokasi…', 'অবস্থান নির্ণয় হচ্ছে…', 'در حال تعیین موقعیت…', 'Joylashuv aniqlanmoqda…', 'Орныңыз анықталуда…', 'شوێنت دیاری دەکرێت…', 'Goobtaada la ogaanayaa…', '正在定位…'],
  'ما قدرنا نحمّل قائمة المساجد المشهورة.': ['ما قدرنا نحمّل قائمة المساجد المشهورة.', 'Could not load the famous mosques list.', 'Ünlü camiler listesi yüklenemedi.'],
  'مسجد بدون اسم مسجّل': ['مسجد بدون اسم مسجّل', 'Mosque with no recorded name', 'Kayıtlı adı olmayan cami'],
  'ما في نتائج لـ«{q}».': ['ما في نتائج لـ«{q}».', 'No results for “{q}”.', '“{q}” için sonuç yok.'],
  'المساجد القريبة منّي': ['المساجد القريبة منّي', 'Mosques near me', 'Yakınımdaki camiler', 'Mosquées près de moi', 'Moscheen in meiner Nähe', 'Mezquitas cerca de mí', 'Мечети рядом', 'میرے قریب مساجد', 'Masjid di sekitar saya', 'Masjid berhampiran saya', 'আমার কাছের মসজিদ', 'مساجد نزدیک من', 'Yaqinimdagi masjidlar', 'Маған жақын мешіттер', 'مزگەوتی نزیکم', 'Masaajidka aan u dhowahay', '附近的清真寺'],
  '{n} كم': ['{n} كم', '{n} km', '{n} km', '{n} km', '{n} km', '{n} km', '{n} км', '{n} کلومیٹر', '{n} km', '{n} km', '{n} কিমি', '{n} کیلومتر', '{n} km', '{n} км', '{n} کم', '{n} km', '{n} 公里'],
  'افتح إعدادات الموقع': ['افتح إعدادات الموقع', 'Open location settings', 'Konum ayarlarını aç'],
  'افتح إعدادات الجهاز ← الموقع': ['افتح إعدادات الجهاز ← الموقع', 'Open device settings → Location', 'Cihaz ayarları → Konum'],
  'ما في مساجد مسجّلة بـOpenStreetMap بهالنطاق. جرّب نطاق أوسع.': ['ما في مساجد مسجّلة بـOpenStreetMap بهالنطاق. جرّب نطاق أوسع.', 'No mosques are mapped on OpenStreetMap in this range. Try a wider range.', 'Bu aralıkta OpenStreetMap’te kayıtlı cami yok. Daha geniş bir aralık deneyin.'],
  'ما في مساجد مسجّلة بهالنطاق. جرّب نطاق أوسع.': ['ما في مساجد مسجّلة بهالنطاق. جرّب نطاق أوسع.', 'No mosques recorded in this range. Try a wider range.', 'Bu aralıkta kayıtlı cami yok. Daha geniş bir aralık deneyin.'],
  'ما في نت — هاي آخر قائمة محفوظة.': ['ما في نت — هاي آخر قائمة محفوظة.', 'No internet — this is the last saved list.', 'İnternet yok — bu son kayıtlı liste.'],
  'ما قدرنا نحدّث القائمة — هاي آخر قائمة محفوظة': ['ما قدرنا نحدّث القائمة — هاي آخر قائمة محفوظة', 'Could not refresh the list — this is the last saved one', 'Liste yenilenemedi — bu son kayıtlı olan'],
  'الإنترنت شغال عندك، بس سيرفر الخريطة ما رد. جرّب مرة تانية.': ['الإنترنت شغال عندك، بس سيرفر الخريطة ما رد. جرّب مرة تانية.', 'Your internet is working, but the map server did not respond. Try again.', 'İnternetiniz çalışıyor ama harita sunucusu yanıt vermedi. Tekrar deneyin.'],
  'الجهاز مش موصول بالإنترنت. وصّل النت وجرّب مرة تانية.': ['الجهاز مش موصول بالإنترنت. وصّل النت وجرّب مرة تانية.', 'The device is offline. Connect to the internet and try again.', 'Cihaz çevrimdışı. Bağlanıp tekrar deneyin.'],
  'عم نجيب المساجد…': ['عم نجيب المساجد…', 'Loading mosques…', 'Camiler yükleniyor…'],
  'خدمة الموقع مقفولة بالجهاز — فعّلها من إعدادات الجهاز، أو اختار مدينتك. عم نعرض مساجد {city}.': ['خدمة الموقع مقفولة بالجهاز — فعّلها من إعدادات الجهاز، أو اختار مدينتك. عم نعرض مساجد {city}.', 'Location is off on this device — turn it on in device settings, or pick your city. Showing mosques in {city}.', 'Cihazda konum kapalı — cihaz ayarlarından açın veya şehrinizi seçin. {city} camileri gösteriliyor.'],
  'خدمة الموقع مقفولة بالجهاز — فعّلها من إعدادات الجهاز، أو اختار مدينتك لنعرضلك المساجد حواليها.': ['خدمة الموقع مقفولة بالجهاز — فعّلها من إعدادات الجهاز، أو اختار مدينتك لنعرضلك المساجد حواليها.', 'Location is off on this device — turn it on in device settings, or pick your city to show the mosques around it.', 'Cihazda konum kapalı — ayarlardan açın veya çevredeki camiler için şehrinizi seçin.'],
  'ما قدرنا نحدد موقعك. عم نعرض مساجد {city} — المسافات من مركز المدينة.': ['ما قدرنا نحدد موقعك. عم نعرض مساجد {city} — المسافات من مركز المدينة.', 'Could not get your location. Showing mosques in {city} — distances from the city centre.', 'Konumunuz alınamadı. {city} camileri gösteriliyor — şehir merkezinden mesafeler.'],
  'ما قدرنا نحدد موقعك. اسمح للتطبيق بالوصول للموقع، أو اختار مدينتك لنعرضلك المساجد حواليها.': ['ما قدرنا نحدد موقعك. اسمح للتطبيق بالوصول للموقع، أو اختار مدينتك لنعرضلك المساجد حواليها.', 'Could not get your location. Allow location access, or pick your city to show the mosques around it.', 'Konumunuz alınamadı. Konum izni verin veya çevredeki camiler için şehrinizi seçin.'],
  '{city} — المسافات من مركز المدينة': ['{city} — المسافات من مركز المدينة', '{city} — distances from the city centre', '{city} — şehir merkezinden mesafeler'],
  'ما في موقع محدد — اضغط «فعّل الموقع» أو «اختار مدينتك» من فوق.': ['ما في موقع محدد — اضغط «فعّل الموقع» أو «اختار مدينتك» من فوق.', 'No location set — tap “Enable location” or “Choose your city” above.', 'Konum yok — yukarıdan “Konumu aç” veya “Şehrini seç”e dokunun.'],
  'موقعك الحالي': ['موقعك الحالي', 'Your current location', 'Mevcut konumunuz'],
  'ما لقينا هالمسجد. ارجع للقائمة وجرّب من جديد.': ['ما لقينا هالمسجد. ارجع للقائمة وجرّب من جديد.', 'We could not find this mosque. Go back to the list and try again.', 'Bu cami bulunamadı. Listeye dönüp tekrar deneyin.'],
  'ماء': ['ماء', 'Water', 'Su', 'Eau', 'Wasser', 'Agua', 'Вода', 'پانی', 'Air', 'Air', 'পানি', 'آب', 'Suv', 'Су', 'ئاو', 'Biyo', '水'],
  'دورات مياه': ['دورات مياه', 'Restrooms', 'Tuvaletler', 'Toilettes', 'Toiletten', 'Baños', 'Туалеты', 'بیت‌الخلاء', 'Toilet', 'Tandas', 'টয়লেট', 'سرویس بهداشتی', 'Hojatxona', 'Дәретхана', 'تەوالێت', 'Musqul', '洗手间'],
  'مصلى نساء': ['مصلى نساء', 'Women’s prayer area', 'Kadın mescit', 'Espace prière femmes', 'Frauengebetsraum', 'Sala de oración de mujeres', 'Женский молельный зал', 'خواتین کی جگہ', 'Area salat wanita', 'Ruang solat wanita', 'মহিলাদের নামাজের জায়গা', 'نمازخانه بانوان', 'Ayollar masallosi', 'Әйелдер намазханасы', 'شوێنی نوێژی ژنان', 'Qaybta haweenka', '女礼拜区'],
  'موقف سيارات': ['موقف سيارات', 'Parking', 'Otopark', 'Parking', 'Parkplatz', 'Aparcamiento', 'Парковка', 'پارکنگ', 'Parkir', 'Parkir', 'পার্কিং', 'پارکینگ', 'Avtoturargoh', 'Тұрақ', 'پارکینگ', 'Baarkin', '停车场'],
  'مدخل لذوي الاحتياجات': ['مدخل لذوي الاحتياجات', 'Accessible entrance', 'Engelli girişi', 'Entrée accessible', 'Barrierefreier Eingang', 'Entrada accesible', 'Доступный вход', 'معذورین کا داخلہ', 'Pintu akses', 'Pintu mudah akses', 'প্রতিবন্ধী প্রবেশ', 'ورودی مناسب‌سازی‌شده', 'Nogironlar kirishi', 'Кедергісіз кіреберіс', 'دەروازەی بەردەست', 'Irrid fudud', '无障碍入口'],
  'مكتبة': ['مكتبة', 'Library', 'Kütüphane', 'Bibliothèque', 'Bibliothek', 'Biblioteca', 'Библиотека', 'کتب خانہ', 'Perpustakaan', 'Perpustakaan', 'গ্রন্থাগার', 'کتابخانه', 'Kutubxona', 'Кітапхана', 'کتێبخانە', 'Maktabad', '图书馆'],
  'متوقع': ['متوقع', 'Likely', 'Muhtemelen', 'Probable', 'Wahrscheinlich', 'Probable', 'Вероятно', 'غالباً', 'Kemungkinan', 'Berkemungkinan', 'সম্ভবত', 'احتمالاً', 'Ehtimol', 'Мүмкін', 'لەوانەیە', 'Suurtagal', '可能'],
  'غير متوقع': ['غير متوقع', 'Unlikely', 'Muhtemel değil', 'Peu probable', 'Unwahrscheinlich', 'Poco probable', 'Маловероятно', 'غیر متوقع', 'Kemungkinan kecil', 'Tidak berkemungkinan', 'সম্ভাব্য নয়', 'بعید', 'Ehtimol emas', 'Мүмкін емес', 'بە ئەگەرێکی کەم', 'Aan suurtagal ahayn', '不太可能'],
  'متوفر': ['متوفر', 'Available', 'Mevcut', 'Disponible', 'Vorhanden', 'Disponible', 'Есть', 'دستیاب', 'Tersedia', 'Tersedia', 'আছে', 'موجود', 'Mavjud', 'Бар', 'بەردەستە', 'La heli karaa', '有'],
  'غير متوفر': ['غير متوفر', 'Not available', 'Mevcut değil', 'Indisponible', 'Nicht vorhanden', 'No disponible', 'Нет', 'دستیاب نہیں', 'Tidak tersedia', 'Tidak tersedia', 'নেই', 'موجود نیست', 'Mavjud emas', 'Жоқ', 'بەردەست نییە', 'Lama heli karo', '无'],
  'الخدمات': ['الخدمات', 'Services', 'Hizmetler', 'Services', 'Angebote', 'Servicios', 'Услуги', 'سہولیات', 'Layanan', 'Kemudahan', 'সেবা', 'خدمات', 'Xizmatlar', 'Қызметтер', 'خزمەتگوزاریەکان', 'Adeegyada', '服务'],
  'تقدير': ['تقدير', 'Estimate', 'Tahmin', 'Estimation', 'Schätzung', 'Estimación', 'Оценка', 'تخمینہ', 'Perkiraan', 'Anggaran', 'অনুমান', 'تخمین', 'Taxmin', 'Болжам', 'خەمڵاندن', 'Qiyaas', '估计'],
  'تقدير من الذكاء الاصطناعي — غير موثّق': ['تقدير من الذكاء الاصطناعي — غير موثّق', 'AI estimate — not verified', 'Yapay zekâ tahmini — doğrulanmamış'],
  'رجوع': ['رجوع', 'Back', 'Geri', 'Retour', 'Zurück', 'Atrás', 'Назад', 'واپس', 'Kembali', 'Kembali', 'ফিরে যান', 'بازگشت', 'Orqaga', 'Артқа', 'گەڕانەوە', 'Dib u noqo', '返回'],
  'المفضلة': ['المفضلة', 'Favourites', 'Favoriler', 'Favoris', 'Favoriten', 'Favoritos', 'Избранное', 'پسندیدہ', 'Favorit', 'Kegemaran', 'প্রিয়', 'مورد علاقه', 'Sevimlilar', 'Таңдаулылар', 'دڵخوازەکان', 'La doorbiday', '收藏'],
  'موقع غير معروف': ['موقع غير معروف', 'Unknown location', 'Konum bilinmiyor', 'Lieu inconnu', 'Unbekannter Ort', 'Ubicación desconocida', 'Местоположение неизвестно', 'نامعلوم مقام', 'Lokasi tidak diketahui', 'Lokasi tidak diketahui', 'অজানা অবস্থান', 'مکان نامعلوم', 'Joy noma’lum', 'Орны белгісіз', 'شوێنی نەزانراو', 'Goob aan la garanayn', '位置未知'],
  'نبذة': ['نبذة', 'About', 'Hakkında', 'À propos', 'Über', 'Acerca de', 'О месте', 'تعارف', 'Tentang', 'Perihal', 'সম্পর্কে', 'درباره', 'Haqida', 'Сипаттама', 'دەربارە', 'Ku saabsan', '简介'],
  'بيانات المسجد من OpenStreetMap — © مساهمو OpenStreetMap (ODbL)': ['بيانات المسجد من OpenStreetMap — © مساهمو OpenStreetMap (ODbL)', 'Mosque data from OpenStreetMap — © OpenStreetMap contributors (ODbL)', 'Cami verileri OpenStreetMap — © OpenStreetMap katkıcıları (ODbL)'],
  'صورة من ويكيميديا كومنز (رخصة حرة) — الإحداثيات من ويكيبيديا': ['صورة من ويكيميديا كومنز (رخصة حرة) — الإحداثيات من ويكيبيديا', 'Photo from Wikimedia Commons (free licence) — coordinates from Wikipedia', 'Fotoğraf Wikimedia Commons (özgür lisans) — koordinatlar Wikipedia'],
  'المسافات محسوبة من مركز المدينة': ['المسافات محسوبة من مركز المدينة', 'distances measured from the city centre', 'mesafeler şehir merkezinden ölçülmüştür'],
  'انضاف للمفضلة': ['انضاف للمفضلة', 'Added to favourites', 'Favorilere eklendi'],
  'انشال من المفضلة': ['انشال من المفضلة', 'Removed from favourites', 'Favorilerden çıkarıldı'],
  'ما قدرنا نحمّل القائمة.': ['ما قدرنا نحمّل القائمة.', 'Could not load the list.', 'Liste yüklenemedi.'],
  'من العالم الإسلامي': ['من العالم الإسلامي', 'From the Islamic world', 'İslam dünyasından'],
  'مساجدي': ['مساجدي', 'My mosques', 'Camilerim', 'Mes mosquées', 'Meine Moscheen', 'Mis mezquitas', 'Мои мечети', 'میری مساجد', 'Masjid saya', 'Masjid saya', 'আমার মসজিদ', 'مساجد من', 'Masjidlarim', 'Менің мешіттерім', 'مزگەوتەکانم', 'Masaajidkayga', '我的清真寺'],
  'ما في مساجد محفوظة': ['ما في مساجد محفوظة', 'No saved mosques', 'Kayıtlı cami yok'],
  'ما في مساجد محفوظة هون. افتح أي مسجد واضغط العلامة ليضل عندك.': ['ما في مساجد محفوظة هون. افتح أي مسجد واضغط العلامة ليضل عندك.', 'No saved mosques here. Open any mosque and tap the marker to keep it.', 'Burada kayıtlı cami yok. Bir cami açıp işarete dokunun.'],
  'مساجد محفوظة · {n} · قريب منّي · مشهورة': ['مساجد محفوظة · {n} · قريب منّي · مشهورة', 'Saved mosques · {n} · Near me · Famous', 'Kayıtlı camiler · {n} · Yakınımda · Ünlü'],
  'خريطة · قريب منّي · مساجد مشهورة': ['خريطة · قريب منّي · مساجد مشهورة', 'Map · Near me · Famous mosques', 'Harita · Yakınımda · Ünlü camiler'],
  'خريطة': ['خريطة', 'Map', 'Harita', 'Carte', 'Karte', 'Mapa', 'Карта', 'نقشہ', 'Peta', 'Peta', 'মানচিত্র', 'نقشه', 'Xarita', 'Карта', 'نەخشە', 'Khariidad', '地图'],
  'قريب منّي': ['قريب منّي', 'Near me', 'Yakınımda', 'Près de moi', 'In meiner Nähe', 'Cerca de mí', 'Рядом', 'میرے قریب', 'Dekat saya', 'Berhampiran saya', 'আমার কাছে', 'نزدیک من', 'Yaqinimda', 'Маған жақын', 'نزیکم', 'An u dhow', '附近'],
  'فعّل الموقع': ['فعّل الموقع', 'Enable location', 'Konumu aç', 'Activer la position', 'Standort aktivieren', 'Activar ubicación', 'Включить геопозицию', 'مقام فعال کریں', 'Aktifkan lokasi', 'Dayakan lokasi', 'অবস্থান চালু করুন', 'فعال‌سازی موقعیت', 'Joylashuvni yoqish', 'Орнын қосу', 'شوێن چالاک بکە', 'Daar goobta', '启用定位'],
  'اختار مدينتك': ['اختار مدينتك', 'Choose your city', 'Şehrini seç', 'Choisir votre ville', 'Stadt wählen', 'Elige tu ciudad', 'Выберите город', 'اپنا شہر چنیں', 'Pilih bandar anda', 'Pilih bandar anda', 'আপনার শহর বাছুন', 'شهر خود را انتخاب کنید', 'Shahringizni tanlang', 'Қалаңызды таңдаңыз', 'شارەکەت هەڵبژێرە', 'Dooro magaaladaada', '选择城市'],
  'استكشف العالم': ['استكشف العالم', 'Explore the world', 'Dünyayı keşfet', 'Explorer le monde', 'Die Welt erkunden', 'Explorar el mundo', 'Исследовать мир', 'دنیا دیکھیں', 'Jelajahi dunia', 'Jelajah dunia', 'বিশ্ব ঘুরে দেখুন', 'کشف جهان', 'Dunyoni kashf etish', 'Әлемді шарлау', 'جیهان بگەڕێ', 'Sahmin adduunka', '探索世界'],
};

Object.assign(SRC, SRC2);

/* دفعة ٢: أسطح كانت عربية */
Object.assign(SRC, SRC3);
Object.assign(FILL, FILL3);

const MAP = {};
ORDER.forEach((c) => { MAP[c] = {}; });
Object.keys(SRC).forEach((k) => {
  const v = SRC[k];
  ORDER.forEach((c, i) => { if (v[i] != null) MAP[c][k] = v[i]; });
});

/* تكملة الـ14 لغة */
Object.keys(FILL).forEach((k) => {
  if (k.slice(-3) === '|TR') { MAP.tr[k.slice(0, -3)] = String(FILL[k]).trim(); return; }
  const parts = String(FILL[k]).split('|');
  FILL_ORDER.forEach((c, i) => { if (parts[i] && MAP[c]) MAP[c][k] = parts[i].trim(); });
});

/* الترجمة لنص عربي: اللغة الحالية ← الإنجليزي ← لا شي */
export function phrase(code, text) {
  const m = MAP[code];
  if (m && m[text] != null) return m[text];
  const e = MAP.en;
  if (e && e[text] != null) return e[text];
  return undefined;
}

/* قوالب فيها متغيّر — النص العربي فيه {x} */
export const PATTERNS = [
  /* تركيبات عدّاد ورقم — لازم قبل الأنماط العامة */
  [/^من (\S+)$/, 'من {n}'],
  [/^(\S+) أجزاء مكتملة$/, '{n} أجزاء مكتملة'],
  [/^لعبت اليوم · (\S+)$/, 'لعبت اليوم · {n}'],
  [/^البرج مال ووقع · (.+)$/, 'البرج مال ووقع · {x}'],
  [/^الفانوس نزل برّا البرج · (.+)$/, 'الفانوس نزل برّا البرج · {x}'],
  [/^القبلة محسوبة من مركز (.+)$/, 'القبلة محسوبة من مركز {city}'],
  [/^(\S+) م$/, '{n} م'],
  [/^محفوظ (\S+) · قيد الحفظ (\S+)$/, 'محفوظ {a} · قيد الحفظ {b}'],
  [/^جزء تبارك · (\S+) سورة$/, 'جزء تبارك · {n} سورة'],
  [/^(\S+) سورة$/, '{n} سورة'],
  [/^(\S+) آية$/, '{n} آية'],
  [/^من الآية (\S+) إلى (\S+)$/, 'من الآية {a} إلى {b}'],
  [/^كل نعمي · (\S+)$/, 'كل نعمي · {n}'],
  [/^الذكر (\S+) من (\S+)$/, 'الذكر {n} من {m}'],
  [/^الطقس (\S+) أيام$/, 'الطقس ٣ أيام'],
  [/^(.*) · بيانات Open-Meteo$/, '{city} · بيانات Open-Meteo'],
  [/^كل الدول · (\S+)$/, 'كل الدول · {n}'],
  [/^صلاة (.+)$/, 'صلاة {p}'],
  [/^تسبيح (\S+)$/, 'تسبيح {n}'],
  [/^(\S+) من (\S+) اليوم$/, '{a} من {b} اليوم'],
  [/^يشعر وكأنه (.+)$/, 'يشعر وكأنه {t}'],
  [/^آخر مزامنة (\S+)$/, 'آخر مزامنة {t}'],
  [/^أذان قصير (\S+)$/, 'أذان قصير {n}'],
  [/^وصلت حد اليوم \((\S+) رسائل\) — بكرة بيرجع يشتغل$/, 'وصلت حد اليوم ({n} رسائل) — بكرة بيرجع يشتغل'],
  [/^المساعد وصل حده اليومي \((\S+) رسالة\) — بيرجع يشتغل بكرة بإذن الله$/, 'المساعد وصل حده اليومي ({n} رسالة) — بيرجع يشتغل بكرة بإذن الله'],
  [/^سورة (.+?) · (\S+)$/, 'سورة {name} · {v}'],
  [/^(\S+) كم$/, '{n} كم'],
  [/^باقي (\S+) يوم لرمضان$/, 'باقي {n} يوم لرمضان'],
  [/^تم — (\S+) من (\S+) جزء$/, 'تم — {a} من {b} جزء'],
  [/^ما في نتائج لـ«(.*)»\.$/, 'ما في نتائج لـ«{q}».'],
  [/^(.*) — المسافات من مركز المدينة$/, '{city} — المسافات من مركز المدينة'],
  [/^مساجد محفوظة · (\S+) · قريب منّي · مشهورة$/, 'مساجد محفوظة · {n} · قريب منّي · مشهورة'],
  [/^(\S+)٪ أعلى من الأسبوع الماضي$/, '{p}٪ أعلى من الأسبوع الماضي'],
  [/^(\S+)٪ أقل من الأسبوع الماضي$/, '{p}٪ أقل من الأسبوع الماضي'],
  [/^من (\S+) فريضة$/, 'من {n} فريضة'],
  [/^من (\S+) ذكر$/, 'من {n} ذكر'],
  [/^من (\S+) أيام$/, 'من {n} أيام'],
  [/^من (\S+) أهداف$/, 'من {n} أهداف'],
  [/^(\S+) يوم متتالي$/, '{n} يوم متتالي'],
  [/^(\S+) جولات?$/, '{n} جولات'],
  [/^(\S+) جولة · (\S+)٪ دقة$/, '{n} جولة · {p}٪ دقة'],
  [/^خلفية (\S+)$/, 'خلفية {n}'],
  [/^(\S+) جولات · (\S+)٪ دقة$/, '{n} جولات · {p}٪ دقة'],
  [/^دقيقة · الهدف (\S+)$/, 'دقيقة · الهدف {n}'],
  [/^آية · الهدف (\S+)$/, 'آية · الهدف {n}'],
  [/^الجزء (\S+)$/, 'الجزء {n}'],
  [/^باقي (\S+) يوم$/, 'باقي {n} يوم'],
  [/^(\S+) أبواب · (\S+) سؤالًا$/, '{n} أبواب · {m} سؤالًا'],
  [/^(\S+) أسئلة من كل باب$/, '{n} أسئلة من كل باب'],
  [/^(\S+) نقطة للسؤال · بلا وقت$/, '{n} نقطة للسؤال · بلا وقت'],
  [/^(\S+) مرحلة · توازن البرج · تطابق مثالي$/, '{n} مرحلة · توازن البرج · تطابق مثالي'],
  [/^(\S+) سؤال · (\S+) مرحلة · آيات وتفسير$/, '{n} سؤال · {m} مرحلة · آيات وتفسير'],
  [/^تحدي اليوم · (\S+) أبواب · (\S+) سؤالًا$/, 'تحدي اليوم · {n} أبواب · {m} سؤالًا'],
  [/^PNG شفاف (\S+) — جاهزة للوتس$/, 'PNG شفاف {d} — جاهزة للوتس'],
  [/^(\S+) من (\S+) جزء$/, '{a} من {b} جزء'],
  [/^وردك اليوم: (\S+) من (\S+) آية$/, 'وردك اليوم: {a} من {b} آية'],
  [/^(\S+) هـ · باقي (\S+) يوم لرمضان$/, '{y} هـ · باقي {n} يوم لرمضان'],
  [/^(\S+) يوم على رمضان$/, '{n} يوم على رمضان'],
  [/^الفجر اليوم (.+)$/, 'الفجر اليوم {t}'],
  [/^(\S+) من (\S+)$/, '{a} من {b}'],
  [/^الأيام البيض (\S+)$/, 'الأيام البيض {d}'],
  [/^(\S+) أيام هذا الشهر$/, '{n} أيام هذا الشهر'],
  [/^قبل (\S+) دقيقة$/, 'قبل {n} دقيقة'],
  [/^قبل (\S+) دقيقة من كل وقت$/, 'قبل {n} دقيقة من كل وقت'],
  [/^قبل (\S+) دقيقة · (.+)$/, 'قبل {n} دقيقة · {name}'],
  [/^كل يوم · (.+)$/, 'كل يوم · {t}'],
  [/^باقي (\S+) يوم · (.+)$/, 'باقي {n} يوم · {name}'],
  [/^(\S+) تذكيرات · (\S+) مفعّلة$/, '{n} تذكيرات · {m} مفعّلة'],
  [/^(.+) · تغيير النغمة$/, '{name} · تغيير النغمة'],
  [/^خطة اليوم · المستوى (\S+)$/, 'خطة اليوم · المستوى {n}'],
  [/^سورة (.+?) · (\S+)$/, 'سورة {name} · {v}'],
  [/^المستوى الحالي (\S+) · (.+)$/, 'المستوى الحالي {n} · {t}'],
  [/^(\S+) آيات$/, '{n} آيات'],
  [/^(.+) — (.+)$/, '{a} — {b}'],
  [/^(.+) - (.+)$/, '{a} - {b}'],
  [/^سورة (.+)$/, 'سورة {name}'],
  [/^أهلًا (.+)$/, 'أهلًا {name}'],
  [/^(\S+) إلى (\S+) (.+)$/, '{a} إلى {b} {m}'],
  [/^الصلاة القادمة (\S+) الساعة (.+)$/, 'الصلاة القادمة {p} الساعة {t}'],
  [/^باقي (.+)$/, 'باقي {t}'],
  [/^اتجاه الجهاز (\S+)°$/, 'اتجاه الجهاز {d}°'],
  [/^مسجد · (.+)$/, 'مسجد · {x}'],
  [/^ما قدرنا نحدد موقعك\. عم نعرض مساجد (.+?) — المسافات من مركز المدينة\.$/, 'ما قدرنا نحدد موقعك. عم نعرض مساجد {city} — المسافات من مركز المدينة.'],
  [/^اليوم (.+)$/, 'اليوم {name}'],
  [/^غدًا (.+)$/, 'غدًا {name}'],
  [/^حفظ جديد · الآيات (.+)$/, 'حفظ جديد · الآيات {a}'],
  [/^جزء تبارك · (\S+) سورة$/, 'جزء تبارك · {n} سورة'],
  [/^التذكير مفعّل على (\S+) (مناسبة|مناسبات)$/, 'التذكير مفعّل على {n} {w}'],
];

/* مقاطع بتتكرر جوّا جملة أطول */
export const FRAGMENTS = [
  'المسافات من مركز المدينة',
  'المسافات محسوبة من مركز المدينة',
  'ما قدرنا نحدد موقعك.',
  'عم نعرض مساجد',
  'قيصري',
];
