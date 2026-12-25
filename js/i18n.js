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

const fr = {
  'app.name': 'SHAM PRO', 'nav.home': 'Accueil', 'nav.quran': 'Coran', 'nav.qibla': 'Qibla', 'nav.adhkar': 'Invocations', 'nav.more': 'Plus',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Lever du soleil', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isha',
  'home.remaining': 'Temps avant l’adhan', 'home.ayah': 'Verset du jour', 'home.senior': 'Mode senior', 'home.adhkar': 'Invocations du jour',
  'home.goals': 'Objectifs du jour', 'home.weather': 'Météo sur 3 jours',
  'home.srcDiyanet': 'Horaires du calendrier Diyanet — {label}', 'home.srcSy': 'Calculés selon la méthode de la Ligue islamique mondiale — calendrier syrien',
  'home.srcCalc': 'Horaires calculés pour cette ville — aucun tableau Diyanet correspondant',
  'more.title': 'Plus', 'more.sub': 'Réglages et sources', 'more.mosques': 'Guide des mosquées', 'more.account': 'Mon compte',
  'more.secWorship': 'Adoration', 'more.games': 'SHAM PLAY · Jeux', 'more.khatma': 'Khatma collective', 'more.halal': 'Guide halal',
  'more.occasions': 'Dates islamiques', 'more.fasting': 'Calendrier du jeûne', 'more.gratitude': 'Bocal de gratitude', 'more.goals': 'Objectifs du jour',
  'more.ramadan': 'Mode Ramadan', 'more.studio': 'Studio de cartes', 'more.academy': 'Académie du Coran', 'more.ai': 'Intelligence artificielle',
  'more.insights': 'Statistiques', 'more.secSettings': 'Réglages et sources', 'more.loc': 'Définir votre position',
  'more.method': 'Méthode de calcul', 'more.alerts': 'Alertes de prière', 'more.notif': 'Notifications', 'more.keepAdhan': 'Garder l’adhan toujours actif',
  'more.theme': 'Apparence', 'more.senior': 'Mode senior', 'more.reminders': 'Rappels', 'more.sources': 'Sources', 'more.language': 'Langue',
  'lang.title': 'Choisir la langue', 'lang.device': 'Langue de l’appareil', 'lang.deviceNote': 'Suit automatiquement la langue de votre appareil',
  'more.buildNote': 'La version installée sur votre appareil', 'more.buildUpToDate': 'Version actuelle · à jour', 'more.buildStale': 'Version enregistrée {build} — rechargez la page',
};

const de = {
  'app.name': 'SHAM PRO', 'nav.home': 'Start', 'nav.quran': 'Koran', 'nav.qibla': 'Qibla', 'nav.adhkar': 'Dhikr', 'nav.more': 'Mehr',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Sonnenaufgang', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Ischa',
  'home.remaining': 'Zeit bis zum Adhan', 'home.ayah': 'Vers des Tages', 'home.senior': 'Seniorenmodus', 'home.adhkar': 'Dhikr von heute',
  'home.goals': 'Ziele von heute', 'home.weather': 'Wetter für 3 Tage',
  'home.srcDiyanet': 'Zeiten aus dem Diyanet-Kalender — {label}', 'home.srcSy': 'Berechnet nach der Methode der Islamischen Weltliga — syrischer Kalender',
  'home.srcCalc': 'Zeiten für diese Stadt berechnet — keine passende Diyanet-Tabelle',
  'more.title': 'Mehr', 'more.sub': 'Einstellungen und Quellen', 'more.mosques': 'Moscheeführer', 'more.account': 'Mein Konto',
  'more.secWorship': 'Gottesdienst', 'more.games': 'SHAM PLAY · Spiele', 'more.khatma': 'Gemeinsame Khatma', 'more.halal': 'Halal-Essensführer',
  'more.occasions': 'Islamische Anlässe', 'more.fasting': 'Fastenkalender', 'more.gratitude': 'Dankbarkeitsglas', 'more.goals': 'Ziele von heute',
  'more.ramadan': 'Ramadan-Modus', 'more.studio': 'Kartenstudio', 'more.academy': 'Koran-Akademie', 'more.ai': 'Künstliche Intelligenz',
  'more.insights': 'Statistiken', 'more.secSettings': 'Einstellungen und Quellen', 'more.loc': 'Standort festlegen',
  'more.method': 'Berechnungsmethode', 'more.alerts': 'Gebetsalarme', 'more.notif': 'Benachrichtigungen', 'more.keepAdhan': 'Adhan immer eingeschaltet lassen',
  'more.theme': 'Aussehen', 'more.senior': 'Seniorenmodus', 'more.reminders': 'Erinnerungen', 'more.sources': 'Quellen', 'more.language': 'Sprache',
  'lang.title': 'Sprache wählen', 'lang.device': 'Gerätesprache', 'lang.deviceNote': 'Folgt automatisch der Sprache Ihres Geräts',
  'more.buildNote': 'Die Version auf Ihrem Gerät', 'more.buildUpToDate': 'Aktuelle Version · aktuell', 'more.buildStale': 'Gespeicherte Version {build} — Seite neu laden',
};

const es = {
  'app.name': 'SHAM PRO', 'nav.home': 'Inicio', 'nav.quran': 'Corán', 'nav.qibla': 'Alquibla', 'nav.adhkar': 'Dhikr', 'nav.more': 'Más',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Amanecer', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isha',
  'home.remaining': 'Tiempo hasta el adhan', 'home.ayah': 'Versículo del día', 'home.senior': 'Modo mayores', 'home.adhkar': 'Dhikr de hoy',
  'home.goals': 'Objetivos de hoy', 'home.weather': 'Clima de 3 días',
  'home.srcDiyanet': 'Horarios del calendario Diyanet — {label}', 'home.srcSy': 'Calculados con el método de la Liga Islámica Mundial — calendario sirio',
  'home.srcCalc': 'Horarios calculados para esta ciudad — no hay tabla Diyanet coincidente',
  'more.title': 'Más', 'more.sub': 'Ajustes y fuentes', 'more.mosques': 'Guía de mezquitas', 'more.account': 'Mi cuenta',
  'more.secWorship': 'Adoración', 'more.games': 'SHAM PLAY · Juegos', 'more.khatma': 'Jatma en grupo', 'more.halal': 'Guía de comida halal',
  'more.occasions': 'Fechas islámicas', 'more.fasting': 'Calendario de ayuno', 'more.gratitude': 'Frasco de gratitud', 'more.goals': 'Objetivos de hoy',
  'more.ramadan': 'Modo Ramadán', 'more.studio': 'Estudio de tarjetas', 'more.academy': 'Academia del Corán', 'more.ai': 'Inteligencia artificial',
  'more.insights': 'Estadísticas', 'more.secSettings': 'Ajustes y fuentes', 'more.loc': 'Definir tu ubicación',
  'more.method': 'Método de cálculo', 'more.alerts': 'Alertas de oración', 'more.notif': 'Notificaciones', 'more.keepAdhan': 'Mantener el adhan siempre activo',
  'more.theme': 'Apariencia', 'more.senior': 'Modo mayores', 'more.reminders': 'Recordatorios', 'more.sources': 'Fuentes', 'more.language': 'Idioma',
  'lang.title': 'Elegir idioma', 'lang.device': 'Idioma del dispositivo', 'lang.deviceNote': 'Sigue automáticamente el idioma de tu dispositivo',
  'more.buildNote': 'La versión que usa tu dispositivo', 'more.buildUpToDate': 'Versión actual · al día', 'more.buildStale': 'Versión guardada {build} — recarga la página',
};

const ru = {
  'app.name': 'SHAM PRO', 'nav.home': 'Главная', 'nav.quran': 'Коран', 'nav.qibla': 'Кибла', 'nav.adhkar': 'Зикр', 'nav.more': 'Ещё',
  'prayer.fajr': 'Фаджр', 'prayer.sunrise': 'Восход', 'prayer.dhuhr': 'Зухр', 'prayer.asr': 'Аср', 'prayer.maghrib': 'Магриб', 'prayer.isha': 'Иша',
  'home.remaining': 'До азана осталось', 'home.ayah': 'Аят дня', 'home.senior': 'Режим для пожилых', 'home.adhkar': 'Зикр на сегодня',
  'home.goals': 'Цели на сегодня', 'home.weather': 'Погода на 3 дня',
  'home.srcDiyanet': 'Время по календарю Diyanet — {label}', 'home.srcSy': 'Рассчитано по методу Всемирной исламской лиги — сирийский календарь',
  'home.srcCalc': 'Время рассчитано для этого города — подходящей таблицы Diyanet нет',
  'more.title': 'Ещё', 'more.sub': 'Настройки и источники', 'more.mosques': 'Справочник мечетей', 'more.account': 'Мой аккаунт',
  'more.secWorship': 'Поклонение', 'more.games': 'SHAM PLAY · Игры', 'more.khatma': 'Совместная хатма', 'more.halal': 'Гид по халяль-еде',
  'more.occasions': 'Исламские даты', 'more.fasting': 'Календарь поста', 'more.gratitude': 'Банка благодарности', 'more.goals': 'Цели на сегодня',
  'more.ramadan': 'Режим Рамадана', 'more.studio': 'Студия открыток', 'more.academy': 'Академия Корана', 'more.ai': 'Искусственный интеллект',
  'more.insights': 'Статистика', 'more.secSettings': 'Настройки и источники', 'more.loc': 'Указать местоположение',
  'more.method': 'Метод расчёта', 'more.alerts': 'Оповещения о намазе', 'more.notif': 'Уведомления', 'more.keepAdhan': 'Держать азан включённым',
  'more.theme': 'Оформление', 'more.senior': 'Режим для пожилых', 'more.reminders': 'Напоминания', 'more.sources': 'Источники', 'more.language': 'Язык',
  'lang.title': 'Выберите язык', 'lang.device': 'Язык устройства', 'lang.deviceNote': 'Автоматически следует языку устройства',
  'more.buildNote': 'Версия, установленная на устройстве', 'more.buildUpToDate': 'Текущая версия · обновлена', 'more.buildStale': 'Сохранённая версия {build} — обновите страницу',
};

const ur = {
  'app.name': 'SHAM PRO', 'nav.home': 'ہوم', 'nav.quran': 'قرآن', 'nav.qibla': 'قبلہ', 'nav.adhkar': 'اذکار', 'nav.more': 'مزید',
  'prayer.fajr': 'فجر', 'prayer.sunrise': 'طلوعِ آفتاب', 'prayer.dhuhr': 'ظہر', 'prayer.asr': 'عصر', 'prayer.maghrib': 'مغرب', 'prayer.isha': 'عشاء',
  'home.remaining': 'اذان میں باقی وقت', 'home.ayah': 'آج کی آیت', 'home.senior': 'بزرگوں کا موڈ', 'home.adhkar': 'آج کے اذکار',
  'home.goals': 'آج کے اہداف', 'home.weather': 'تین دن کا موسم',
  'home.srcDiyanet': 'اوقات دیانت کیلنڈر سے — {label}', 'home.srcSy': 'مسلم ورلڈ لیگ کے طریقے پر حساب — شامی کیلنڈر',
  'home.srcCalc': 'اوقات اس شہر کے لیے حساب کیے گئے — دیانت کا مطابق جدول نہیں',
  'more.title': 'مزید', 'more.sub': 'ترتیبات اور ذرائع', 'more.mosques': 'مساجد کی رہنمائی', 'more.account': 'میرا اکاؤنٹ',
  'more.secWorship': 'عبادت', 'more.games': 'SHAM PLAY · کھیل', 'more.khatma': 'اجتماعی ختم', 'more.halal': 'حلال کھانے کی رہنمائی',
  'more.occasions': 'اسلامی مواقع', 'more.fasting': 'روزوں کا کیلنڈر', 'more.gratitude': 'شکر کا مرتبان', 'more.goals': 'آج کے اہداف',
  'more.ramadan': 'رمضان موڈ', 'more.studio': 'کارڈ اسٹوڈیو', 'more.academy': 'قرآن اکیڈمی', 'more.ai': 'مصنوعی ذہانت',
  'more.insights': 'اعداد و شمار', 'more.secSettings': 'ترتیبات اور ذرائع', 'more.loc': 'اپنا مقام مقرر کریں',
  'more.method': 'اوقات کا طریقہ', 'more.alerts': 'نماز الرٹس', 'more.notif': 'اطلاعات', 'more.keepAdhan': 'اذان ہمیشہ چالو رکھیں',
  'more.theme': 'ظاہری شکل', 'more.senior': 'بزرگوں کا موڈ', 'more.reminders': 'یاد دہانیاں', 'more.sources': 'ذرائع', 'more.language': 'زبان',
  'lang.title': 'زبان منتخب کریں', 'lang.device': 'ڈیوائس کی زبان', 'lang.deviceNote': 'خود بخود آپ کے ڈیوائس کی زبان کے مطابق',
  'more.buildNote': 'آپ کے ڈیوائس پر چلنے والا ورژن', 'more.buildUpToDate': 'موجودہ ورژن · تازہ', 'more.buildStale': 'محفوظ ورژن {build} — صفحہ دوبارہ لوڈ کریں',
};

const id = {
  'app.name': 'SHAM PRO', 'nav.home': 'Beranda', 'nav.quran': 'Al-Qur’an', 'nav.qibla': 'Kiblat', 'nav.adhkar': 'Zikir', 'nav.more': 'Lainnya',
  'prayer.fajr': 'Subuh', 'prayer.sunrise': 'Terbit', 'prayer.dhuhr': 'Zuhur', 'prayer.asr': 'Asar', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isya',
  'home.remaining': 'Waktu menuju azan', 'home.ayah': 'Ayat hari ini', 'home.senior': 'Mode lansia', 'home.adhkar': 'Zikir hari ini',
  'home.goals': 'Target hari ini', 'home.weather': 'Cuaca 3 hari',
  'home.srcDiyanet': 'Waktu dari kalender Diyanet — {label}', 'home.srcSy': 'Dihitung dengan metode Liga Muslim Dunia — kalender Suriah',
  'home.srcCalc': 'Waktu dihitung untuk kota ini — tidak ada tabel Diyanet yang cocok',
  'more.title': 'Lainnya', 'more.sub': 'Pengaturan dan sumber', 'more.mosques': 'Panduan masjid', 'more.account': 'Akun saya',
  'more.secWorship': 'Ibadah', 'more.games': 'SHAM PLAY · Permainan', 'more.khatma': 'Khatam bersama', 'more.halal': 'Panduan makanan halal',
  'more.occasions': 'Hari besar Islam', 'more.fasting': 'Kalender puasa', 'more.gratitude': 'Toples syukur', 'more.goals': 'Target hari ini',
  'more.ramadan': 'Mode Ramadan', 'more.studio': 'Studio kartu', 'more.academy': 'Akademi Al-Qur’an', 'more.ai': 'Kecerdasan buatan',
  'more.insights': 'Statistik', 'more.secSettings': 'Pengaturan dan sumber', 'more.loc': 'Atur lokasi Anda',
  'more.method': 'Metode perhitungan', 'more.alerts': 'Pengingat salat', 'more.notif': 'Notifikasi', 'more.keepAdhan': 'Biarkan azan selalu aktif',
  'more.theme': 'Tampilan', 'more.senior': 'Mode lansia', 'more.reminders': 'Pengingat', 'more.sources': 'Sumber', 'more.language': 'Bahasa',
  'lang.title': 'Pilih bahasa', 'lang.device': 'Bahasa perangkat', 'lang.deviceNote': 'Mengikuti bahasa perangkat secara otomatis',
  'more.buildNote': 'Versi yang berjalan di perangkat Anda', 'more.buildUpToDate': 'Versi saat ini · terbaru', 'more.buildStale': 'Versi tersimpan {build} — muat ulang halaman',
};

const ms = {
  'app.name': 'SHAM PRO', 'nav.home': 'Utama', 'nav.quran': 'Al-Quran', 'nav.qibla': 'Kiblat', 'nav.adhkar': 'Zikir', 'nav.more': 'Lagi',
  'prayer.fajr': 'Subuh', 'prayer.sunrise': 'Syuruk', 'prayer.dhuhr': 'Zohor', 'prayer.asr': 'Asar', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isyak',
  'home.remaining': 'Masa ke azan', 'home.ayah': 'Ayat hari ini', 'home.senior': 'Mod warga emas', 'home.adhkar': 'Zikir hari ini',
  'home.goals': 'Sasaran hari ini', 'home.weather': 'Cuaca 3 hari',
  'home.srcDiyanet': 'Waktu daripada kalendar Diyanet — {label}', 'home.srcSy': 'Dikira dengan kaedah Liga Muslim Sedunia — kalendar Syria',
  'home.srcCalc': 'Waktu dikira untuk bandar ini — tiada jadual Diyanet yang sepadan',
  'more.title': 'Lagi', 'more.sub': 'Tetapan dan sumber', 'more.mosques': 'Panduan masjid', 'more.account': 'Akaun saya',
  'more.secWorship': 'Ibadah', 'more.games': 'SHAM PLAY · Permainan', 'more.khatma': 'Khatam bersama', 'more.halal': 'Panduan makanan halal',
  'more.occasions': 'Peristiwa Islam', 'more.fasting': 'Kalendar puasa', 'more.gratitude': 'Balang syukur', 'more.goals': 'Sasaran hari ini',
  'more.ramadan': 'Mod Ramadan', 'more.studio': 'Studio kad', 'more.academy': 'Akademi Al-Quran', 'more.ai': 'Kecerdasan buatan',
  'more.insights': 'Statistik', 'more.secSettings': 'Tetapan dan sumber', 'more.loc': 'Tetapkan lokasi anda',
  'more.method': 'Kaedah pengiraan', 'more.alerts': 'Makluman solat', 'more.notif': 'Pemberitahuan', 'more.keepAdhan': 'Kekalkan azan sentiasa aktif',
  'more.theme': 'Penampilan', 'more.senior': 'Mod warga emas', 'more.reminders': 'Peringatan', 'more.sources': 'Sumber', 'more.language': 'Bahasa',
  'lang.title': 'Pilih bahasa', 'lang.device': 'Bahasa peranti', 'lang.deviceNote': 'Mengikut bahasa peranti anda secara automatik',
  'more.buildNote': 'Versi yang berjalan pada peranti anda', 'more.buildUpToDate': 'Versi semasa · terkini', 'more.buildStale': 'Versi tersimpan {build} — muat semula halaman',
};

const fa = {
  'app.name': 'SHAM PRO', 'nav.home': 'خانه', 'nav.quran': 'قرآن', 'nav.qibla': 'قبله', 'nav.adhkar': 'اذکار', 'nav.more': 'بیشتر',
  'prayer.fajr': 'فجر', 'prayer.sunrise': 'طلوع', 'prayer.dhuhr': 'ظهر', 'prayer.asr': 'عصر', 'prayer.maghrib': 'مغرب', 'prayer.isha': 'عشا',
  'home.remaining': 'زمان تا اذان', 'home.ayah': 'آیه امروز', 'home.senior': 'حالت سالمندان', 'home.adhkar': 'اذکار امروز',
  'home.goals': 'هدف‌های امروز', 'home.weather': 'هوای سه روز',
  'home.srcDiyanet': 'اوقات از تقویم دیانت — {label}', 'home.srcSy': 'محاسبه با روش اتحادیه جهانی مسلمانان — تقویم سوری',
  'home.srcCalc': 'اوقات برای این شهر محاسبه شده — جدول دیانت مطابق نیست',
  'more.title': 'بیشتر', 'more.sub': 'تنظیمات و منابع', 'more.mosques': 'راهنمای مساجد', 'more.account': 'حساب من',
  'more.secWorship': 'عبادت', 'more.games': 'SHAM PLAY · بازی‌ها', 'more.khatma': 'ختمه گروهی', 'more.halal': 'راهنمای غذای حلال',
  'more.occasions': 'مناسبت‌های اسلامی', 'more.fasting': 'تقویم روزه', 'more.gratitude': 'شیشه شکرگزاری', 'more.goals': 'هدف‌های امروز',
  'more.ramadan': 'حالت رمضان', 'more.studio': 'استودیو کارت', 'more.academy': 'آکادمی قرآن', 'more.ai': 'هوش مصنوعی',
  'more.insights': 'آمار', 'more.secSettings': 'تنظیمات و منابع', 'more.loc': 'موقعیت خود را تعیین کنید',
  'more.method': 'روش محاسبه اوقات', 'more.alerts': 'هشدارهای نماز', 'more.notif': 'اعلان‌ها', 'more.keepAdhan': 'اذان همیشه فعال بماند',
  'more.theme': 'ظاهر', 'more.senior': 'حالت سالمندان', 'more.reminders': 'یادآورها', 'more.sources': 'منابع', 'more.language': 'زبان',
  'lang.title': 'انتخاب زبان', 'lang.device': 'زبان دستگاه', 'lang.deviceNote': 'به‌طور خودکار از زبان دستگاه شما پیروی می‌کند',
  'more.buildNote': 'نسخه‌ای که روی دستگاه شما اجرا می‌شود', 'more.buildUpToDate': 'نسخه فعلی · به‌روز', 'more.buildStale': 'نسخه ذخیره‌شده {build} — صفحه را بازخوانی کنید',
};

const bn = {
  'app.name': 'SHAM PRO', 'nav.home': 'হোম', 'nav.quran': 'কুরআন', 'nav.qibla': 'কিবলা', 'nav.adhkar': 'জিকির', 'nav.more': 'আরও',
  'prayer.fajr': 'ফজর', 'prayer.sunrise': 'সূর্যোদয়', 'prayer.dhuhr': 'যোহর', 'prayer.asr': 'আসর', 'prayer.maghrib': 'মাগরিব', 'prayer.isha': 'ইশা',
  'home.remaining': 'আজান পর্যন্ত সময়', 'home.ayah': 'আজকের আয়াত', 'home.senior': 'প্রবীণ মোড', 'home.adhkar': 'আজকের জিকির',
  'home.goals': 'আজকের লক্ষ্য', 'home.weather': '৩ দিনের আবহাওয়া',
  'home.srcDiyanet': 'সময়সূচি দিয়ানেত ক্যালেন্ডার থেকে — {label}', 'home.srcSy': 'মুসলিম ওয়ার্ল্ড লিগ পদ্ধতিতে গণনা — সিরীয় ক্যালেন্ডার',
  'home.srcCalc': 'এই শহরের জন্য সময় গণনা করা হয়েছে — মিলে যাওয়া দিয়ানেত সারণি নেই',
  'more.title': 'আরও', 'more.sub': 'সেটিংস ও সূত্র', 'more.mosques': 'মসজিদ নির্দেশিকা', 'more.account': 'আমার অ্যাকাউন্ট',
  'more.secWorship': 'ইবাদত', 'more.games': 'SHAM PLAY · গেম', 'more.khatma': 'সম্মিলিত খতম', 'more.halal': 'হালাল খাদ্য নির্দেশিকা',
  'more.occasions': 'ইসলামি উপলক্ষ', 'more.fasting': 'রোজার ক্যালেন্ডার', 'more.gratitude': 'কৃতজ্ঞতার বয়াম', 'more.goals': 'আজকের লক্ষ্য',
  'more.ramadan': 'রমজান মোড', 'more.studio': 'কার্ড স্টুডিও', 'more.academy': 'কুরআন একাডেমি', 'more.ai': 'কৃত্রিম বুদ্ধিমত্তা',
  'more.insights': 'পরিসংখ্যান', 'more.secSettings': 'সেটিংস ও সূত্র', 'more.loc': 'আপনার অবস্থান নির্ধারণ করুন',
  'more.method': 'হিসাবের পদ্ধতি', 'more.alerts': 'নামাজের সতর্কতা', 'more.notif': 'বিজ্ঞপ্তি', 'more.keepAdhan': 'আজান সবসময় চালু রাখুন',
  'more.theme': 'রূপ', 'more.senior': 'প্রবীণ মোড', 'more.reminders': 'মনে করানো', 'more.sources': 'সূত্র', 'more.language': 'ভাষা',
  'lang.title': 'ভাষা বাছুন', 'lang.device': 'ডিভাইসের ভাষা', 'lang.deviceNote': 'স্বয়ংক্রিয়ভাবে আপনার ডিভাইসের ভাষা অনুসরণ করে',
  'more.buildNote': 'আপনার ডিভাইসে চলা সংস্করণ', 'more.buildUpToDate': 'বর্তমান সংস্করণ · হালনাগাদ', 'more.buildStale': 'সংরক্ষিত সংস্করণ {build} — পৃষ্ঠা রিলোড করুন',
};

const uz = {
  'app.name': 'SHAM PRO', 'nav.home': 'Asosiy', 'nav.quran': 'Qur’on', 'nav.qibla': 'Qibla', 'nav.adhkar': 'Zikrlar', 'nav.more': 'Yana',
  'prayer.fajr': 'Bomdod', 'prayer.sunrise': 'Quyosh', 'prayer.dhuhr': 'Peshin', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Shom', 'prayer.isha': 'Xufton',
  'home.remaining': 'Azongacha qolgan vaqt', 'home.ayah': 'Kun oyati', 'home.senior': 'Keksalar rejimi', 'home.adhkar': 'Bugungi zikrlar',
  'home.goals': 'Bugungi maqsadlar', 'home.weather': '3 kunlik ob-havo',
  'home.srcDiyanet': 'Vaqtlar Diyanet taqvimidan — {label}', 'home.srcSy': 'Jahon musulmonlar ligasi usulida hisoblangan — Suriya taqvimi',
  'home.srcCalc': 'Vaqtlar shu shahar uchun hisoblangan — mos Diyanet jadvali yo‘q',
  'more.title': 'Yana', 'more.sub': 'Sozlamalar va manbalar', 'more.mosques': 'Masjidlar yo‘riqnomasi', 'more.account': 'Mening hisobim',
  'more.secWorship': 'Ibodat', 'more.games': 'SHAM PLAY · O‘yinlar', 'more.khatma': 'Jamoaviy xatma', 'more.halal': 'Halol taom yo‘riqnomasi',
  'more.occasions': 'Islomiy sanalar', 'more.fasting': 'Ro‘za taqvimi', 'more.gratitude': 'Shukr bankasi', 'more.goals': 'Bugungi maqsadlar',
  'more.ramadan': 'Ramazon rejimi', 'more.studio': 'Kartalar studiyasi', 'more.academy': 'Qur’on akademiyasi', 'more.ai': 'Sun’iy intellekt',
  'more.insights': 'Statistika', 'more.secSettings': 'Sozlamalar va manbalar', 'more.loc': 'Joylashuvingizni belgilang',
  'more.method': 'Hisoblash usuli', 'more.alerts': 'Namoz ogohlantirishlari', 'more.notif': 'Bildirishnomalar', 'more.keepAdhan': 'Azon doim yoniq tursin',
  'more.theme': 'Ko‘rinish', 'more.senior': 'Keksalar rejimi', 'more.reminders': 'Eslatmalar', 'more.sources': 'Manbalar', 'more.language': 'Til',
  'lang.title': 'Tilni tanlang', 'lang.device': 'Qurilma tili', 'lang.deviceNote': 'Qurilmangiz tiliga avtomatik ergashadi',
  'more.buildNote': 'Qurilmangizdagi versiya', 'more.buildUpToDate': 'Joriy versiya · yangilangan', 'more.buildStale': 'Saqlangan versiya {build} — sahifani yangilang',
};

const kk = {
  'app.name': 'SHAM PRO', 'nav.home': 'Басты', 'nav.quran': 'Құран', 'nav.qibla': 'Қибла', 'nav.adhkar': 'Зікірлер', 'nav.more': 'Тағы',
  'prayer.fajr': 'Таң', 'prayer.sunrise': 'Күн шығу', 'prayer.dhuhr': 'Бесін', 'prayer.asr': 'Екінті', 'prayer.maghrib': 'Ақшам', 'prayer.isha': 'Құптан',
  'home.remaining': 'Азанға дейінгі уақыт', 'home.ayah': 'Күн аяты', 'home.senior': 'Егделер режимі', 'home.adhkar': 'Бүгінгі зікірлер',
  'home.goals': 'Бүгінгі мақсаттар', 'home.weather': '3 күндік ауа райы',
  'home.srcDiyanet': 'Уақыттар Diyanet күнтізбесінен — {label}', 'home.srcSy': 'Дүниежүзілік мұсылмандар лигасы әдісімен есептелген — сириялық күнтізбе',
  'home.srcCalc': 'Уақыттар осы қала үшін есептелді — сәйкес Diyanet кестесі жоқ',
  'more.title': 'Тағы', 'more.sub': 'Параметрлер мен дереккөздер', 'more.mosques': 'Мешіттер нұсқаулығы', 'more.account': 'Менің аккаунтым',
  'more.secWorship': 'Ғибадат', 'more.games': 'SHAM PLAY · Ойындар', 'more.khatma': 'Бірлескен хатма', 'more.halal': 'Халал тағам нұсқаулығы',
  'more.occasions': 'Ислами күндер', 'more.fasting': 'Ораза күнтізбесі', 'more.gratitude': 'Шүкір құтысы', 'more.goals': 'Бүгінгі мақсаттар',
  'more.ramadan': 'Рамазан режимі', 'more.studio': 'Карточкалар студиясы', 'more.academy': 'Құран академиясы', 'more.ai': 'Жасанды интеллект',
  'more.insights': 'Статистика', 'more.secSettings': 'Параметрлер мен дереккөздер', 'more.loc': 'Орналасуыңызды белгілеңіз',
  'more.method': 'Есептеу әдісі', 'more.alerts': 'Намаз ескертулері', 'more.notif': 'Хабарламалар', 'more.keepAdhan': 'Азанды үнемі қосулы ұстау',
  'more.theme': 'Көрініс', 'more.senior': 'Егделер режимі', 'more.reminders': 'Еске салғыштар', 'more.sources': 'Дереккөздер', 'more.language': 'Тіл',
  'lang.title': 'Тілді таңдаңыз', 'lang.device': 'Құрылғы тілі', 'lang.deviceNote': 'Құрылғыңыздың тіліне автоматты түрде бейімделеді',
  'more.buildNote': 'Құрылғыңыздағы нұсқа', 'more.buildUpToDate': 'Ағымдағы нұсқа · жаңартылған', 'more.buildStale': 'Сақталған нұсқа {build} — бетті жаңартыңыз',
};

const ckb = {
  'app.name': 'SHAM PRO', 'nav.home': 'سەرەکی', 'nav.quran': 'قورئان', 'nav.qibla': 'قیبلە', 'nav.adhkar': 'زیکرەکان', 'nav.more': 'زیاتر',
  'prayer.fajr': 'بەیانی', 'prayer.sunrise': 'خۆرهەڵاتن', 'prayer.dhuhr': 'نیوەڕۆ', 'prayer.asr': 'عەسر', 'prayer.maghrib': 'مەغریب', 'prayer.isha': 'عیشا',
  'home.remaining': 'کاتی ماوە بۆ بانگ', 'home.ayah': 'ئایەتی ئەمڕۆ', 'home.senior': 'دۆخی بەساڵاچووان', 'home.adhkar': 'زیکرەکانی ئەمڕۆ',
  'home.goals': 'ئامانجەکانی ئەمڕۆ', 'home.weather': 'کەشوهەوای ٣ ڕۆژ',
  'home.srcDiyanet': 'کاتەکان لە ڕۆژژمێری دیانت — {label}', 'home.srcSy': 'بە شێوازی یەکێتی جیهانی موسڵمانان هەژمارکراوە — ڕۆژژمێری سووری',
  'home.srcCalc': 'کاتەکان بۆ ئەم شارە هەژمارکراون — خشتەی دیانتی گونجاو نییە',
  'more.title': 'زیاتر', 'more.sub': 'ڕێکخستن و سەرچاوەکان', 'more.mosques': 'ڕێبەری مزگەوتەکان', 'more.account': 'هەژماری من',
  'more.secWorship': 'پەرستش', 'more.games': 'SHAM PLAY · یارییەکان', 'more.khatma': 'خەتمەی بەکۆمەڵ', 'more.halal': 'ڕێبەری خواردنی حەڵاڵ',
  'more.occasions': 'بۆنە ئیسلامییەکان', 'more.fasting': 'ڕۆژژمێری ڕۆژوو', 'more.gratitude': 'قووچەکی سوپاس', 'more.goals': 'ئامانجەکانی ئەمڕۆ',
  'more.ramadan': 'دۆخی ڕەمەزان', 'more.studio': 'ستودیۆی کارت', 'more.academy': 'ئەکادیمیای قورئان', 'more.ai': 'ژیریی دەستکرد',
  'more.insights': 'ئامارەکان', 'more.secSettings': 'ڕێکخستن و سەرچاوەکان', 'more.loc': 'شوێنی خۆت دیاری بکە',
  'more.method': 'شێوازی هەژمارکردن', 'more.alerts': 'ئاگادارکردنەوەی نوێژ', 'more.notif': 'ئاگادارکردنەوەکان', 'more.keepAdhan': 'بانگ هەمیشە چالاک بێت',
  'more.theme': 'ڕوخسار', 'more.senior': 'دۆخی بەساڵاچووان', 'more.reminders': 'بیرخستنەوەکان', 'more.sources': 'سەرچاوەکان', 'more.language': 'زمان',
  'lang.title': 'زمان هەڵبژێرە', 'lang.device': 'زمانی ئامێر', 'lang.deviceNote': 'بە شێوەی خۆکار شوێن زمانی ئامێرەکەت دەکەوێت',
  'more.buildNote': 'ئەو وەشانەی لەسەر ئامێرەکەت کار دەکات', 'more.buildUpToDate': 'وەشانی ئێستا · نوێ', 'more.buildStale': 'وەشانی پاشەکەوتکراو {build} — لاپەڕە نوێ بکەرەوە',
};

const so = {
  'app.name': 'SHAM PRO', 'nav.home': 'Bogga hore', 'nav.quran': 'Quraanka', 'nav.qibla': 'Qiblada', 'nav.adhkar': 'Xuska', 'nav.more': 'Wax dheeraad',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Qorrax soo bax', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Casr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Cishaa',
  'home.remaining': 'Waqtiga aadhan', 'home.ayah': 'Aayada maanta', 'home.senior': 'Habka waayeelka', 'home.adhkar': 'Xuska maanta',
  'home.goals': 'Yoolalka maanta', 'home.weather': 'Cimilada 3 maalmood',
  'home.srcDiyanet': 'Waqtiyada ka yimid jadwalka Diyanet — {label}', 'home.srcSy': 'Lagu xisaabiyay habka Ururka Muslimiinta Adduunka — jadwalka Suuriya',
  'home.srcCalc': 'Waqtiyada waxaa loo xisaabiyay magaaladan — ma jiro jadwal Diyanet la mid ah',
  'more.title': 'Wax dheeraad', 'more.sub': 'Dejinta iyo ilaha', 'more.mosques': 'Hagaha masaajidda', 'more.account': 'Akoonkayga',
  'more.secWorship': 'Cibaado', 'more.games': 'SHAM PLAY · Ciyaaro', 'more.khatma': 'Khatma wadajir', 'more.halal': 'Hagaha cuntada xalaasha',
  'more.occasions': 'Munaasabado Islaami ah', 'more.fasting': 'Jadwalka soonka', 'more.gratitude': 'Weelka mahadnaqa', 'more.goals': 'Yoolalka maanta',
  'more.ramadan': 'Habka Ramadaan', 'more.studio': 'Istuuydiyaha kaararka', 'more.academy': 'Akaademiyada Quraanka', 'more.ai': 'Sirdoonka macmalka ah',
  'more.insights': 'Tirakoob', 'more.secSettings': 'Dejinta iyo ilaha', 'more.loc': 'Gooji goobtaada',
  'more.method': 'Habka xisaabinta', 'more.alerts': 'Digniinaha salaadda', 'more.notif': 'Ogeysiisyada', 'more.keepAdhan': 'Aadhan had iyo jeer ha shidnaado',
  'more.theme': 'Muuqaalka', 'more.senior': 'Habka waayeelka', 'more.reminders': 'Xusuusin', 'more.sources': 'Ilaha', 'more.language': 'Luqadda',
  'lang.title': 'Dooro luqadda', 'lang.device': 'Luqadda qalabka', 'lang.deviceNote': 'Si otomaatig ah ayay u raacdaa luqadda qalabkaaga',
  'more.buildNote': 'Nooca qalabkaaga ku socda', 'more.buildUpToDate': 'Nooca hadda · cusub', 'more.buildStale': 'Nooca la kaydiyay {build} — bogga cusboonaysii',
};

const zh = {
  'app.name': 'SHAM PRO', 'nav.home': '首页', 'nav.quran': '古兰经', 'nav.qibla': '朝向', 'nav.adhkar': '赞念', 'nav.more': '更多',
  'prayer.fajr': '晨礼', 'prayer.sunrise': '日出', 'prayer.dhuhr': '晌礼', 'prayer.asr': '晡礼', 'prayer.maghrib': '昏礼', 'prayer.isha': '宵礼',
  'home.remaining': '距宣礼还有', 'home.ayah': '今日经文', 'home.senior': '长者模式', 'home.adhkar': '今日赞念',
  'home.goals': '今日目标', 'home.weather': '三天天气',
  'home.srcDiyanet': '时间来自 Diyanet 日历 — {label}', 'home.srcSy': '按世界穆斯林联盟方法计算 — 叙利亚日历',
  'home.srcCalc': '时间为该城市计算 — 没有匹配的 Diyanet 表',
  'more.title': '更多', 'more.sub': '设置与来源', 'more.mosques': '清真寺指南', 'more.account': '我的账户',
  'more.secWorship': '功修', 'more.games': 'SHAM PLAY · 游戏', 'more.khatma': '集体封印古兰经', 'more.halal': '清真饮食指南',
  'more.occasions': '伊斯兰节日', 'more.fasting': '斋戒日历', 'more.gratitude': '感恩罐', 'more.goals': '今日目标',
  'more.ramadan': '斋月模式', 'more.studio': '卡片工作室', 'more.academy': '古兰经学院', 'more.ai': '人工智能',
  'more.insights': '统计', 'more.secSettings': '设置与来源', 'more.loc': '设置你的位置',
  'more.method': '时间计算方法', 'more.alerts': '礼拜提醒', 'more.notif': '通知', 'more.keepAdhan': '保持宣礼常开',
  'more.theme': '外观', 'more.senior': '长者模式', 'more.reminders': '提醒', 'more.sources': '来源', 'more.language': '语言',
  'lang.title': '选择语言', 'lang.device': '设备语言', 'lang.deviceNote': '自动跟随你的设备语言',
  'more.buildNote': '你设备上运行的版本', 'more.buildUpToDate': '当前版本 · 已更新', 'more.buildStale': '已保存版本 {build} — 请刷新页面',
};

const DICT = { ar, en, tr, fr, de, es, ru, ur, id, ms, fa, bn, uz, kk, ckb, so, zh };

/* عدّاد الإشعارات: ساعات/دقايق/ثواني — بينبني وقت إنشاء الإشعار وبينثبّت بعدها */
const TIME = {
  ar: 'باقي {h} ساعة و{m} دقيقة و{s} ثانية',
  en: '{h} hours, {m} minutes and {s} seconds left',
  tr: '{h} saat {m} dakika {s} saniye kaldı',
  fr: 'Il reste {h} heures, {m} minutes et {s} secondes',
  de: 'Noch {h} Stunden, {m} Minuten und {s} Sekunden',
  es: 'Quedan {h} horas, {m} minutos y {s} segundos',
  ru: 'Осталось {h} ч, {m} мин и {s} с',
  ur: 'باقی {h} گھنٹے {m} منٹ اور {s} سیکنڈ',
  id: 'Tersisa {h} jam {m} menit {s} detik',
  ms: 'Tinggal {h} jam {m} minit {s} saat',
  bn: 'বাকি {h} ঘণ্টা {m} মিনিট {s} সেকেন্ড',
  fa: '{h} ساعت و {m} دقیقه و {s} ثانیه باقی مانده',
  uz: '{h} soat {m} daqiqa {s} soniya qoldi',
  kk: '{h} сағат {m} минут {s} секунд қалды',
  ckb: '{h} کاتژمێر و {m} خولەک و {s} چرکە ماوە',
  so: 'Waxaa hadhay {h} saacadood {m} daqiiqo iyo {s} ilbiriqsi',
  zh: '还剩 {h} 小时 {m} 分 {s} 秒',
};
Object.keys(TIME).forEach((k) => { if (DICT[k]) DICT[k]['time.left'] = TIME[k]; });

/* مرجع الآية: اسم السورة بالحروف اللاتينية للنص غير العربي، والنص القرآني نفسه عربي دائمًا */
const AYAH_REF = {
  ar: 'سورة {surah} · الآية {n}',
  en: 'Surah {surah} · Verse {n}',
  tr: '{surah} Suresi · {n}. ayet',
  fr: 'Sourate {surah} · verset {n}',
  de: 'Sure {surah} · Vers {n}',
  es: 'Sura {surah} · versículo {n}',
  ru: 'Сура {surah} · аят {n}',
  ur: 'سورۃ {surah} · آیت {n}',
  id: 'Surah {surah} · ayat {n}',
  ms: 'Surah {surah} · ayat {n}',
  bn: 'সূরা {surah} · আয়াত {n}',
  fa: 'سوره {surah} · آیه {n}',
  uz: '{surah} surasi · {n}-oyat',
  kk: '{surah} сүресі · {n}-аят',
  ckb: 'سوورەتی {surah} · ئایەتی {n}',
  so: 'Suuratu {surah} · Aayadda {n}',
  zh: '《{surah}》章 · 第 {n} 节',
};
Object.keys(AYAH_REF).forEach((k) => { if (DICT[k]) DICT[k]['home.ayahRef'] = AYAH_REF[k]; });

/* نصوص الإشعارات: عنوان الأذان وبطاقة المواقيت (بلا ثواني — الثواني بس بعدّاد «قبل الأذان») */
const NOTIF = {
  ar: ['صلاة {p}', 'باقي {h} ساعة و{m} دقيقة', 'باقي {m} دقيقة'],
  en: ['{p} prayer', '{h} hours and {m} minutes left', '{m} minutes left'],
  tr: ['{p} namazı', '{h} saat {m} dakika kaldı', '{m} dakika kaldı'],
  fr: ['Prière {p}', 'Il reste {h} heures et {m} minutes', 'Il reste {m} minutes'],
  de: ['Gebet {p}', 'Noch {h} Stunden und {m} Minuten', 'Noch {m} Minuten'],
  es: ['Oración {p}', 'Quedan {h} horas y {m} minutos', 'Quedan {m} minutos'],
  ru: ['Намаз {p}', 'Осталось {h} ч {m} мин', 'Осталось {m} мин'],
  ur: ['{p} کی نماز', 'باقی {h} گھنٹے اور {m} منٹ', 'باقی {m} منٹ'],
  id: ['Salat {p}', 'Tersisa {h} jam {m} menit', 'Tersisa {m} menit'],
  ms: ['Solat {p}', 'Tinggal {h} jam {m} minit', 'Tinggal {m} minit'],
  bn: ['{p} নামাজ', 'বাকি {h} ঘণ্টা {m} মিনিট', 'বাকি {m} মিনিট'],
  fa: ['نماز {p}', '{h} ساعت و {m} دقیقه باقی مانده', '{m} دقیقه باقی مانده'],
  uz: ['{p} namozi', '{h} soat {m} daqiqa qoldi', '{m} daqiqa qoldi'],
  kk: ['{p} намазы', '{h} сағат {m} минут қалды', '{m} минут қалды'],
  ckb: ['نوێژی {p}', '{h} کاتژمێر و {m} خولەک ماوە', '{m} خولەک ماوە'],
  so: ['Salaadda {p}', 'Waxaa hadhay {h} saacadood {m} daqiiqo', 'Waxaa hadhay {m} daqiiqo'],
  zh: ['{p} 礼拜', '还剩 {h} 小时 {m} 分', '还剩 {m} 分'],
};
Object.keys(NOTIF).forEach((k) => {
  if (!DICT[k]) return;
  DICT[k]['notif.at'] = NOTIF[k][0];
  DICT[k]['notif.card'] = NOTIF[k][1];
  DICT[k]['notif.leftMin'] = NOTIF[k][2];
});

/* وحدات المسافة */
const UNITS = {
  ar: ['{v} م', '{v} كم'], en: ['{v} m', '{v} km'], tr: ['{v} m', '{v} km'], fr: ['{v} m', '{v} km'],
  de: ['{v} m', '{v} km'], es: ['{v} m', '{v} km'], ru: ['{v} м', '{v} км'], ur: ['{v} میٹر', '{v} کلومیٹر'],
  id: ['{v} m', '{v} km'], ms: ['{v} m', '{v} km'], bn: ['{v} মি', '{v} কিমি'], fa: ['{v} متر', '{v} کیلومتر'],
  uz: ['{v} m', '{v} km'], kk: ['{v} м', '{v} км'], ckb: ['{v} م', '{v} کم'], so: ['{v} m', '{v} km'], zh: ['{v} 米', '{v} 公里'],
};
Object.keys(UNITS).forEach((k) => {
  if (!DICT[k]) return;
  DICT[k]['unit.m'] = UNITS[k][0];
  DICT[k]['unit.km'] = UNITS[k][1];
});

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
export function localeTag() {
  const M = { ar: 'ar-EG', en: 'en-US', tr: 'tr-TR', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', ru: 'ru-RU', ur: 'ur-PK',
    id: 'id-ID', ms: 'ms-MY', bn: 'bn-BD', fa: 'fa-IR', uz: 'uz-UZ', kk: 'kk-KZ', ckb: 'ckb-IQ', so: 'so-SO', zh: 'zh-CN' };
  return M[cur] || 'en-US';
}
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
