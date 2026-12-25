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
  'prayer.sunrise.short': 'الشروق',
  'khatma.defaultName': 'ختمة لوجه الله',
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
  'lang.changing': 'يتم تغيير اللغة',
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
  'prayer.sunrise.short': 'Sunrise',
  'khatma.defaultName': 'Khatma for the sake of Allah',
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
  'lang.changing': 'Changing language',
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
  'prayer.sunrise.short': 'Güneş',
  'khatma.defaultName': 'Hatım',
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
  'lang.changing': 'Dil değiştiriliyor',
  'more.buildNote': 'Cihazınızın çalıştırdığı sürüm',
  'more.buildUpToDate': 'Geçerli sürüm · güncel',
  'more.buildStale': 'Kayıtlı sürüm {build} — sayfayı yenile',
};

const fr = {
  'app.name': 'SHAM PRO', 'nav.home': 'Accueil', 'nav.quran': 'Coran', 'nav.qibla': 'Qibla', 'nav.adhkar': 'Invocations', 'nav.more': 'Plus',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Lever du soleil', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isha',
  'prayer.sunrise.short': 'Aube',
  'khatma.defaultName': 'Khatma pour Allah',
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
  'lang.changing': 'Changement de langue',
  'more.buildNote': 'La version installée sur votre appareil', 'more.buildUpToDate': 'Version actuelle · à jour', 'more.buildStale': 'Version enregistrée {build} — rechargez la page',
};

const de = {
  'app.name': 'SHAM PRO', 'nav.home': 'Start', 'nav.quran': 'Koran', 'nav.qibla': 'Qibla', 'nav.adhkar': 'Dhikr', 'nav.more': 'Mehr',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Sonnenaufgang', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Ischa',
  'prayer.sunrise.short': 'Aufgang',
  'khatma.defaultName': 'Khatma für Allah',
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
  'lang.changing': 'Sprache wird geändert',
  'more.buildNote': 'Die Version auf Ihrem Gerät', 'more.buildUpToDate': 'Aktuelle Version · aktuell', 'more.buildStale': 'Gespeicherte Version {build} — Seite neu laden',
};

const es = {
  'app.name': 'SHAM PRO', 'nav.home': 'Inicio', 'nav.quran': 'Corán', 'nav.qibla': 'Alquibla', 'nav.adhkar': 'Dhikr', 'nav.more': 'Más',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Amanecer', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isha',
  'prayer.sunrise.short': 'Amanecer',
  'khatma.defaultName': 'Jatma por Allah',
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
  'lang.changing': 'Cambiando el idioma',
  'more.buildNote': 'La versión que usa tu dispositivo', 'more.buildUpToDate': 'Versión actual · al día', 'more.buildStale': 'Versión guardada {build} — recarga la página',
};

const ru = {
  'app.name': 'SHAM PRO', 'nav.home': 'Главная', 'nav.quran': 'Коран', 'nav.qibla': 'Кибла', 'nav.adhkar': 'Зикр', 'nav.more': 'Ещё',
  'prayer.fajr': 'Фаджр', 'prayer.sunrise': 'Восход', 'prayer.dhuhr': 'Зухр', 'prayer.asr': 'Аср', 'prayer.maghrib': 'Магриб', 'prayer.isha': 'Иша',
  'prayer.sunrise.short': 'Восход',
  'khatma.defaultName': 'Хатма ради Аллаха',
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
  'lang.changing': 'Меняем язык',
  'more.buildNote': 'Версия, установленная на устройстве', 'more.buildUpToDate': 'Текущая версия · обновлена', 'more.buildStale': 'Сохранённая версия {build} — обновите страницу',
};

const ur = {
  'app.name': 'SHAM PRO', 'nav.home': 'ہوم', 'nav.quran': 'قرآن', 'nav.qibla': 'قبلہ', 'nav.adhkar': 'اذکار', 'nav.more': 'مزید',
  'prayer.fajr': 'فجر', 'prayer.sunrise': 'طلوعِ آفتاب', 'prayer.dhuhr': 'ظہر', 'prayer.asr': 'عصر', 'prayer.maghrib': 'مغرب', 'prayer.isha': 'عشاء',
  'prayer.sunrise.short': 'طلوع',
  'khatma.defaultName': 'ختمہ للہ کے لیے',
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
  'lang.changing': 'زبان تبدیل کی جا رہی ہے',
  'more.buildNote': 'آپ کے ڈیوائس پر چلنے والا ورژن', 'more.buildUpToDate': 'موجودہ ورژن · تازہ', 'more.buildStale': 'محفوظ ورژن {build} — صفحہ دوبارہ لوڈ کریں',
};

const id = {
  'app.name': 'SHAM PRO', 'nav.home': 'Beranda', 'nav.quran': 'Al-Qur’an', 'nav.qibla': 'Kiblat', 'nav.adhkar': 'Zikir', 'nav.more': 'Lainnya',
  'prayer.fajr': 'Subuh', 'prayer.sunrise': 'Terbit', 'prayer.dhuhr': 'Zuhur', 'prayer.asr': 'Asar', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isya',
  'prayer.sunrise.short': 'Terbit',
  'khatma.defaultName': 'Khatmah karena Allah',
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
  'lang.changing': 'Mengganti bahasa',
  'more.buildNote': 'Versi yang berjalan di perangkat Anda', 'more.buildUpToDate': 'Versi saat ini · terbaru', 'more.buildStale': 'Versi tersimpan {build} — muat ulang halaman',
};

const ms = {
  'app.name': 'SHAM PRO', 'nav.home': 'Utama', 'nav.quran': 'Al-Quran', 'nav.qibla': 'Kiblat', 'nav.adhkar': 'Zikir', 'nav.more': 'Lagi',
  'prayer.fajr': 'Subuh', 'prayer.sunrise': 'Syuruk', 'prayer.dhuhr': 'Zohor', 'prayer.asr': 'Asar', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Isyak',
  'prayer.sunrise.short': 'Syuruk',
  'khatma.defaultName': 'Khatam kerana Allah',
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
  'lang.changing': 'Menukar bahasa',
  'more.buildNote': 'Versi yang berjalan pada peranti anda', 'more.buildUpToDate': 'Versi semasa · terkini', 'more.buildStale': 'Versi tersimpan {build} — muat semula halaman',
};

const fa = {
  'app.name': 'SHAM PRO', 'nav.home': 'خانه', 'nav.quran': 'قرآن', 'nav.qibla': 'قبله', 'nav.adhkar': 'اذکار', 'nav.more': 'بیشتر',
  'prayer.fajr': 'فجر', 'prayer.sunrise': 'طلوع', 'prayer.dhuhr': 'ظهر', 'prayer.asr': 'عصر', 'prayer.maghrib': 'مغرب', 'prayer.isha': 'عشا',
  'prayer.sunrise.short': 'طلوع',
  'khatma.defaultName': 'ختمه برای خدا',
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
  'lang.changing': 'زبان در حال تغییر است',
  'more.buildNote': 'نسخه‌ای که روی دستگاه شما اجرا می‌شود', 'more.buildUpToDate': 'نسخه فعلی · به‌روز', 'more.buildStale': 'نسخه ذخیره‌شده {build} — صفحه را بازخوانی کنید',
};

const bn = {
  'app.name': 'SHAM PRO', 'nav.home': 'হোম', 'nav.quran': 'কুরআন', 'nav.qibla': 'কিবলা', 'nav.adhkar': 'জিকির', 'nav.more': 'আরও',
  'prayer.fajr': 'ফজর', 'prayer.sunrise': 'সূর্যোদয়', 'prayer.dhuhr': 'যোহর', 'prayer.asr': 'আসর', 'prayer.maghrib': 'মাগরিব', 'prayer.isha': 'ইশা',
  'prayer.sunrise.short': 'সূর্যোদয়',
  'khatma.defaultName': 'খতমা আল্লাহর জন্য',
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
  'lang.changing': 'ভাষা পরিবর্তন হচ্ছে',
  'more.buildNote': 'আপনার ডিভাইসে চলা সংস্করণ', 'more.buildUpToDate': 'বর্তমান সংস্করণ · হালনাগাদ', 'more.buildStale': 'সংরক্ষিত সংস্করণ {build} — পৃষ্ঠা রিলোড করুন',
};

const uz = {
  'app.name': 'SHAM PRO', 'nav.home': 'Asosiy', 'nav.quran': 'Qur’on', 'nav.qibla': 'Qibla', 'nav.adhkar': 'Zikrlar', 'nav.more': 'Yana',
  'prayer.fajr': 'Bomdod', 'prayer.sunrise': 'Quyosh', 'prayer.dhuhr': 'Peshin', 'prayer.asr': 'Asr', 'prayer.maghrib': 'Shom', 'prayer.isha': 'Xufton',
  'prayer.sunrise.short': 'Quyosh',
  'khatma.defaultName': 'Xatma Alloh uchun',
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
  'lang.changing': 'Til o‘zgartirilmoqda',
  'more.buildNote': 'Qurilmangizdagi versiya', 'more.buildUpToDate': 'Joriy versiya · yangilangan', 'more.buildStale': 'Saqlangan versiya {build} — sahifani yangilang',
};

const kk = {
  'app.name': 'SHAM PRO', 'nav.home': 'Басты', 'nav.quran': 'Құран', 'nav.qibla': 'Қибла', 'nav.adhkar': 'Зікірлер', 'nav.more': 'Тағы',
  'prayer.fajr': 'Таң', 'prayer.sunrise': 'Күн шығу', 'prayer.dhuhr': 'Бесін', 'prayer.asr': 'Екінті', 'prayer.maghrib': 'Ақшам', 'prayer.isha': 'Құптан',
  'prayer.sunrise.short': 'Таң',
  'khatma.defaultName': 'Хатма Аллаһ үшін',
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
  'lang.changing': 'Тіл ауыстырылуда',
  'more.buildNote': 'Құрылғыңыздағы нұсқа', 'more.buildUpToDate': 'Ағымдағы нұсқа · жаңартылған', 'more.buildStale': 'Сақталған нұсқа {build} — бетті жаңартыңыз',
};

const ckb = {
  'app.name': 'SHAM PRO', 'nav.home': 'سەرەکی', 'nav.quran': 'قورئان', 'nav.qibla': 'قیبلە', 'nav.adhkar': 'زیکرەکان', 'nav.more': 'زیاتر',
  'prayer.fajr': 'بەیانی', 'prayer.sunrise': 'خۆرهەڵاتن', 'prayer.dhuhr': 'نیوەڕۆ', 'prayer.asr': 'عەسر', 'prayer.maghrib': 'مەغریب', 'prayer.isha': 'عیشا',
  'prayer.sunrise.short': 'خۆرهەڵاتن',
  'khatma.defaultName': 'خەتمە بۆ خاتری خودا',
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
  'lang.changing': 'زمان دەگۆڕدرێت',
  'more.buildNote': 'ئەو وەشانەی لەسەر ئامێرەکەت کار دەکات', 'more.buildUpToDate': 'وەشانی ئێستا · نوێ', 'more.buildStale': 'وەشانی پاشەکەوتکراو {build} — لاپەڕە نوێ بکەرەوە',
};

const so = {
  'app.name': 'SHAM PRO', 'nav.home': 'Bogga hore', 'nav.quran': 'Quraanka', 'nav.qibla': 'Qiblada', 'nav.adhkar': 'Xuska', 'nav.more': 'Wax dheeraad',
  'prayer.fajr': 'Fajr', 'prayer.sunrise': 'Qorrax soo bax', 'prayer.dhuhr': 'Dhuhr', 'prayer.asr': 'Casr', 'prayer.maghrib': 'Maghrib', 'prayer.isha': 'Cishaa',
  'prayer.sunrise.short': 'Qorrax',
  'khatma.defaultName': 'Khatma samafalka Alle',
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
  'lang.changing': 'Luqadda waa la beddelayaa',
  'more.buildNote': 'Nooca qalabkaaga ku socda', 'more.buildUpToDate': 'Nooca hadda · cusub', 'more.buildStale': 'Nooca la kaydiyay {build} — bogga cusboonaysii',
};

const zh = {
  'app.name': 'SHAM PRO', 'nav.home': '首页', 'nav.quran': '古兰经', 'nav.qibla': '朝向', 'nav.adhkar': '赞念', 'nav.more': '更多',
  'prayer.fajr': '晨礼', 'prayer.sunrise': '日出', 'prayer.dhuhr': '晌礼', 'prayer.asr': '晡礼', 'prayer.maghrib': '昏礼', 'prayer.isha': '宵礼',
  'prayer.sunrise.short': '日出',
  'khatma.defaultName': '为真主诵读全经',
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
  'lang.changing': '正在切换语言',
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

/* مفاتيح الصفحات الداخلية — الترتيب: ar,en,tr,fr,de,es,ru,ur,id,ms,bn,fa,uz,kk,ckb,so,zh */
const ORDER = ['ar', 'en', 'tr', 'fr', 'de', 'es', 'ru', 'ur', 'id', 'ms', 'bn', 'fa', 'uz', 'kk', 'ckb', 'so', 'zh'];
const PAGES = {
  'qibla.title': ['القبلة', 'Qibla', 'Kıble', 'Qibla', 'Qibla', 'Alquibla', 'Кибла', 'قبلہ', 'Kiblat', 'Kiblat', 'কিবলা', 'قبله', 'Qibla', 'Қибла', 'قیبلە', 'Qiblada', '朝向'],
  'qibla.north': ['شمال', 'North', 'Kuzey', 'Nord', 'Norden', 'Norte', 'Север', 'شمال', 'Utara', 'Utara', 'উত্তর', 'شمال', 'Shimol', 'Солтүстік', 'باکوور', 'Waqooyi', '北'],
  'qibla.south': ['جنوب', 'South', 'Güney', 'Sud', 'Süden', 'Sur', 'Юг', 'جنوب', 'Selatan', 'Selatan', 'দক্ষিণ', 'جنوب', 'Janub', 'Оңтүстік', 'باشوور', 'Koonfur', '南'],
  'qibla.east': ['شرق', 'East', 'Doğu', 'Est', 'Osten', 'Este', 'Восток', 'مشرق', 'Timur', 'Timur', 'পূর্ব', 'شرق', 'Sharq', 'Шығыс', 'ڕۆژهەڵات', 'Bari', '东'],
  'qibla.west': ['غرب', 'West', 'Batı', 'Ouest', 'Westen', 'Oeste', 'Запад', 'مغرب', 'Barat', 'Barat', 'পশ্চিম', 'غرب', 'G‘arb', 'Батыс', 'ڕۆژئاوا', 'Galbeed', '西'],
  'qibla.turnRight': ['لف يمين', 'Turn right', 'Sağa dön', 'Tournez à droite', 'Nach rechts drehen', 'Gira a la derecha', 'Поверните вправо', 'دائیں مڑیں', 'Putar ke kanan', 'Pusing ke kanan', 'ডানে ঘুরুন', 'به راست بچرخید', 'O‘ngga buriling', 'Оңға бұрылыңыз', 'بە ڕاست بسووڕێوە', 'U jeeso midig', '向右转'],
  'qibla.turnLeft': ['لف يسار', 'Turn left', 'Sola dön', 'Tournez à gauche', 'Nach links drehen', 'Gira a la izquierda', 'Поверните влево', 'بائیں مڑیں', 'Putar ke kiri', 'Pusing ke kiri', 'বামে ঘুরুন', 'به چپ بچرخید', 'Chapga buriling', 'Солға бұрылыңыз', 'بە چەپ بسووڕێوە', 'U jeeso bidix', '向左转'],
  'qibla.sunCam': ['الشمس بالكاميرا', 'Sun in camera', 'Güneş kamerada', 'Soleil en caméra', 'Sonne in der Kamera', 'Sol en cámara', 'Солнце в камере', 'سورج کیمرے میں', 'Matahari di kamera', 'Matahari dalam kamera', 'সূর্য ক্যামেরায়', 'خورشید در دوربین', 'Quyosh kamerada', 'Күн камерада', 'خۆر لە کامێرا', 'Qorraxda kaamirada', '相机中的太阳'],
  'qibla.angle': ['زاوية القبلة', 'Qibla angle', 'Kıble açısı', 'Angle de la qibla', 'Qibla-Winkel', 'Ángulo de la alquibla', 'Угол киблы', 'قبلہ کا زاویہ', 'Sudut kiblat', 'Sudut kiblat', 'কিবলার কোণ', 'زاویه قبله', 'Qibla burchagi', 'Қибла бұрышы', 'گۆشەی قیبلە', 'Xagasha Qiblada', '朝向角度'],
  'qibla.distance': ['مسافة القبلة', 'Distance to Qibla', 'Kıble mesafesi', 'Distance à la qibla', 'Entfernung zur Qibla', 'Distancia a la alquibla', 'Расстояние до киблы', 'قبلہ کا فاصلہ', 'Jarak ke kiblat', 'Jarak ke kiblat', 'কিবলার দূরত্ব', 'فاصله تا قبله', 'Qibla masofasi', 'Қиблаға дейінгі қашықтық', 'دووری قیبلە', 'Masaafada Qiblada', '到朝向的距离'],
  'qibla.sunHour': ['ساعة القبلة', 'Qibla hour', 'Kıble saati', 'Heure de la qibla', 'Qibla-Stunde', 'Hora de la alquibla', 'Час киблы', 'قبلہ کا وقت', 'Jam kiblat', 'Jam kiblat', 'কিবলার সময়', 'ساعت قبله', 'Qibla vaqti', 'Қибла уақыты', 'کاتی قیبلە', 'Saacadda Qiblada', '朝向时刻'],
  'qibla.declination': ['الانحراف المغناطيسي', 'Magnetic declination', 'Manyetik sapma', 'Déclinaison magnétique', 'Magnetische Deklination', 'Declinación magnética', 'Магнитное склонение', 'مقناطیسی انحراف', 'Deklinasi magnetik', 'Deklinasi magnet', 'চৌম্বক বিচ্যুতি', 'انحراف مغناطیسی', 'Magnit og‘ishi', 'Магниттік ауытқу', 'لادانی موگناتیسی', 'Weecashada magnetic', '磁偏角'],
  'qibla.accuracy': ['دقة الموقع', 'Location accuracy', 'Konum doğruluğu', 'Précision de la position', 'Genauigkeit', 'Precisión', 'Точность позиции', 'مقام کی درستگی', 'Akurasi lokasi', 'Ketepatan lokasi', 'অবস্থানের নির্ভুলতা', 'دقت موقعیت', 'Joylashuv aniqligi', 'Орналасу дәлдігі', 'وردیی شوێن', 'Saxnaanta goobta', '定位精度'],
  'qibla.sensors': ['حالة الحساسات', 'Sensor status', 'Sensör durumu', 'État des capteurs', 'Sensorstatus', 'Estado de sensores', 'Состояние датчиков', 'سینسر کی حالت', 'Status sensor', 'Status sensor', 'সেন্সর অবস্থা', 'وضعیت حسگرها', 'Sensor holati', 'Сенсор күйі', 'دۆخی هەستەوەرەکان', 'Xaaladda dareemayaasha', '传感器状态'],
  'qibla.country': ['الدولة', 'Country', 'Ülke', 'Pays', 'Land', 'País', 'Страна', 'ملک', 'Negara', 'Negara', 'দেশ', 'کشور', 'Davlat', 'Ел', 'وڵات', 'Dalanka', '国家'],
  'qibla.unknown': ['غير معروفة', 'Unknown', 'Bilinmiyor', 'Inconnue', 'Unbekannt', 'Desconocida', 'Неизвестно', 'نامعلوم', 'Tidak diketahui', 'Tidak diketahui', 'অজানা', 'نامشخص', 'Noma’lum', 'Белгісіз', 'نەزانراو', 'Lama garanayo', '未知'],
  'qibla.measuring': ['جارٍ القياس…', 'Measuring…', 'Ölçülüyor…', 'Mesure en cours…', 'Messung läuft…', 'Midiendo…', 'Измерение…', 'پیمائش جاری…', 'Mengukur…', 'Mengukur…', 'মাপা হচ্ছে…', 'در حال اندازه‌گیری…', 'O‘lchanmoqda…', 'Өлшенуде…', 'دەپێورێت…', 'Cabbiraysa…', '测量中…'],
  'qibla.updateLoc': ['تحديث الموقع', 'Update location', 'Konumu güncelle', 'Actualiser la position', 'Standort aktualisieren', 'Actualizar ubicación', 'Обновить позицию', 'مقام اپ ڈیٹ کریں', 'Perbarui lokasi', 'Kemas kini lokasi', 'অবস্থান হালনাগাদ', 'به‌روزرسانی موقعیت', 'Joylashuvni yangilash', 'Орналасуды жаңарту', 'نوێکردنەوەی شوێن', 'Cusboonaysii goobta', '更新位置'],
  'qibla.calibrate': ['معايرة البوصلة', 'Calibrate compass', 'Pusulayı kalibre et', 'Calibrer la boussole', 'Kompass kalibrieren', 'Calibrar brújula', 'Калибровка компаса', 'قطب‌نما کیلیبریٹ کریں', 'Kalibrasi kompas', 'Kalibrasi kompas', 'কম্পাস ক্যালিব্রেট', 'کالیبره قطب‌نما', 'Kompasni kalibrlash', 'Компасты калибрлеу', 'ڕێکخستنی قیبلەنما', 'Hagaaji kombaska', '校准指南针'],
  'qibla.calText': ['حرّك الهاتف على شكل ٨ ببطء لمدة ثانيتين.', 'Move the phone in a slow figure 8 for two seconds.', 'Telefonu iki saniye boyunca yavaşça 8 şeklinde hareket ettirin.', 'Déplacez le téléphone en 8 lentement pendant deux secondes.', 'Bewegen Sie das Telefon zwei Sekunden lang langsam in einer 8.', 'Mueve el teléfono en forma de 8 despacio durante dos segundos.', 'Плавно двигайте телефоном восьмёркой две секунды.', 'فون کو دو سیکنڈ تک آہستہ آٹھ کی شکل میں گھمائیں۔', 'Gerakkan ponsel membentuk angka 8 perlahan selama dua detik.', 'Gerakkan telefon membentuk angka 8 perlahan selama dua saat.', 'ফোনটি দুই সেকেন্ড ধীরে ৮ আকৃতিতে ঘোরান।', 'گوشی را دو ثانیه آرام به شکل ۸ حرکت دهید.', 'Telefonni ikki soniya sekin 8 shaklida harakatlantiring.', 'Телефонды екі секунд баяу 8 пішінінде қозғаңыз.', 'تەلەفۆنەکە بە هێواشی بۆ دوو چرکە بە شێوەی ٨ بجووڵێنە.', 'Telefoonka si tartiib ah u dhaqaaji qaab 8 laba ilbiriqsi.', '慢慢把手机画 8 字两秒钟。'],
  'qibla.calSub': ['وابعد الهاتف عن المعادن والمغناطيس والأجهزة الإلكترونية.', 'Keep the phone away from metal, magnets and electronics.', 'Telefonu metal, mıknatıs ve elektronikten uzak tutun.', 'Éloignez le téléphone du métal, des aimants et de l’électronique.', 'Halten Sie das Telefon von Metall, Magneten und Elektronik fern.', 'Mantén el teléfono lejos de metales, imanes y electrónica.', 'Держите телефон подальше от металла, магнитов и электроники.', 'فون کو دھات، مقناطیس اور الیکٹرانکس سے دور رکھیں۔', 'Jauhkan ponsel dari logam, magnet, dan elektronik.', 'Jauhkan telefon daripada logam, magnet dan elektronik.', 'ফোনটি ধাতু, চুম্বক ও ইলেকট্রনিকস থেকে দূরে রাখুন।', 'گوشی را از فلز، آهن‌ربا و وسایل الکترونیکی دور نگه دارید.', 'Telefonni metall, magnit va elektronikadan uzoq tuting.', 'Телефонды металл, магнит және электроникадан алыс ұстаңыз.', 'تەلەفۆنەکە لە کانزا و موگناتیس و ئامێرە ئەلیکترۆنییەکان دوور بگرە.', 'Telefoonka ka fogee birta, magnetka iyo elektaroonigga.', '让手机远离金属、磁铁和电子设备。'],
  'qibla.done': ['تم', 'Done', 'Tamam', 'Terminé', 'Fertig', 'Listo', 'Готово', 'ہو گیا', 'Selesai', 'Selesai', 'সম্পন্ন', 'انجام شد', 'Tayyor', 'Дайын', 'تەواو', 'Dhammaystiran', '完成'],
  'qibla.close': ['إغلاق', 'Close', 'Kapat', 'Fermer', 'Schließen', 'Cerrar', 'Закрыть', 'بند کریں', 'Tutup', 'Tutup', 'বন্ধ', 'بستن', 'Yopish', 'Жабу', 'داخستن', 'Xir', '关闭'],
  'qibla.compassOn': ['جارٍ تشغيل البوصلة…', 'Starting compass…', 'Pusula başlatılıyor…', 'Démarrage de la boussole…', 'Kompass wird gestartet…', 'Iniciando brújula…', 'Запуск компаса…', 'قطب‌نما شروع ہو رہا ہے…', 'Memulai kompas…', 'Memulakan kompas…', 'কম্পাস চালু হচ্ছে…', 'در حال شروع قطب‌نما…', 'Kompas ishga tushmoqda…', 'Компас іске қосылуда…', 'قیبلەنما دەستپێدەکات…', 'Kombaska bilaabmayaa…', '正在启动指南针…'],
  'qibla.eastOf': ['شرقًا', 'east', 'doğu', 'est', 'Ost', 'este', 'восток', 'مشرق', 'timur', 'timur', 'পূর্ব', 'شرق', 'sharq', 'шығыс', 'ڕۆژهەڵات', 'bari', '东'],
  'qibla.westOf': ['غربًا', 'west', 'batı', 'ouest', 'West', 'oeste', 'запад', 'مغرب', 'barat', 'barat', 'পশ্চিম', 'غرب', 'g‘arb', 'батыс', 'ڕۆژئاوا', 'galbeed', '西'],
  'qibla.calZero': ['٠ / ١٢ — لسا ما بلشنا', '0 / 12 — not started yet', '0 / 12 — henüz başlamadı', '0 / 12 — pas encore commencé', '0 / 12 — noch nicht gestartet', '0 / 12 — sin empezar', '0 / 12 — ещё не начато', '٠ / ١٢ — ابھی شروع نہیں ہوا', '0 / 12 — belum dimulai', '0 / 12 — belum bermula', '০ / ১২ — এখনো শুরু হয়নি', '۰ / ۱۲ — هنوز شروع نشده', '0 / 12 — hali boshlanmadi', '0 / 12 — әзірге басталмады', '٠ / ١٢ — هێشتا دەستپێنەکردووە', '0 / 12 — wali lama bilaabo', '0 / 12 — 尚未开始'],
  'qibla.fromSettings': ['الموقع من إعداداتك ({city})، لا من مستشعر الهاتف — لتحديد موقعك الحقيقي اسمح بالوصول إلى الموقع أو اختر مدينتك من «المزيد».', 'Location comes from your settings ({city}), not from the phone sensor — to use your real location allow location access or pick your city from “More”.', 'Konum telefon sensöründen değil, ayarlarınızdan ({city}) geliyor — gerçek konumunuz için konum iznini verin veya “Daha fazla”dan şehrinizi seçin.', 'La position vient de vos réglages ({city}), pas du capteur — autorisez la localisation ou choisissez votre ville dans « Plus ».', 'Der Standort kommt aus Ihren Einstellungen ({city}), nicht vom Sensor — erlauben Sie den Standortzugriff oder wählen Sie Ihre Stadt unter „Mehr“.', 'La ubicación viene de tus ajustes ({city}), no del sensor — permite el acceso a la ubicación o elige tu ciudad en «Más».', 'Местоположение берётся из настроек ({city}), а не с датчика — разрешите доступ к геоданным или выберите город в «Ещё».', 'مقام آپ کی ترتیبات ({city}) سے ہے، فون سینسر سے نہیں — اصل مقام کے لیے لوکیشن کی اجازت دیں یا «مزید» سے شہر منتخب کریں۔', 'Lokasi dari pengaturan Anda ({city}), bukan sensor — izinkan akses lokasi atau pilih kota Anda di “Lainnya”.', 'Lokasi dari tetapan anda ({city}), bukan sensor — benarkan akses lokasi atau pilih bandar anda di “Lagi”.', 'অবস্থান আপনার সেটিংস ({city}) থেকে, সেন্সর থেকে নয় — সত্যিকারের অবস্থানের জন্য লোকেশন অনুমতি দিন বা “আরও” থেকে শহর বাছুন।', 'موقعیت از تنظیمات شما ({city}) است، نه از حسگر — برای موقعیت واقعی اجازه دسترسی بدهید یا شهر خود را از «بیشتر» انتخاب کنید.', 'Joylashuv ({city}) sozlamalaringizdan, sensordan emas — haqiqiy joylashuv uchun ruxsat bering yoki “Yana”dan shahringizni tanlang.', 'Орналасу ({city}) параметрлеріңізден, сенсордан емес — нақты орын үшін рұқсат беріңіз немесе “Тағы”дан қалаңызды таңдаңыз.', 'شوێن لە ڕێکخستنەکانتەوەیە ({city})، نەک لە هەستەوەر — بۆ شوێنی ڕاستەقینە ڕێگە بدە یان شارەکەت لە «زیاتر» هەڵبژێرە.', 'Goobta waxay ka timaaddaa dhigistaada ({city}), ma aha dareemaha — fasax gelitaanka goobta ama dooro magaaladaada “Wax dheeraad”.', '位置来自你的设置（{city}），不是手机传感器 — 要使用真实位置，请允许定位或从「更多」选择城市。'],
  'qibla.howTo': ['امسك هاتفك بالوضع اللي بيريّحك — عمودي متل ما بتمسك كاميرا، أو مسطّح — وبعّده عن المعادن، ثم دوّره حتى يشير السهم إلى الأعلى. الشمال في القرص هو الشمال الحقيقي، ويُضاف الانحراف المغناطيسي ({decl}° {side} في {city}) تلقائيًا إلى قراءة المستشعر.', 'Hold the phone the way that suits you — upright like a camera or flat — keep it away from metal, then turn until the arrow points up. North on the dial is true north, and the magnetic declination ({decl}° {side} in {city}) is added automatically to the sensor reading.', 'Telefonu istediğiniz gibi tutun — kamera gibi dikey ya da düz — metalden uzak tutun, sonra ok yukarı bakana kadar döndürün. Kadrandaki kuzey gerçek kuzeydir ve manyetik sapma ({decl}° {side}, {city}) sensör okumasına otomatik eklenir.', 'Tenez le téléphone comme vous préférez — vertical comme un appareil photo ou à plat — loin du métal, puis tournez jusqu’à ce que la flèche pointe vers le haut. Le nord du cadran est le nord vrai, et la déclinaison magnétique ({decl}° {side} à {city}) est ajoutée automatiquement.', 'Halten Sie das Telefon wie es Ihnen passt — senkrecht wie eine Kamera oder flach — fern von Metall, und drehen Sie es, bis der Pfeil nach oben zeigt. Nord auf der Scheibe ist geografisch Nord, die magnetische Deklination ({decl}° {side} in {city}) wird automatisch addiert.', 'Sujeta el teléfono como te resulte cómodo — vertical como una cámara o plano — lejos del metal, y gira hasta que la flecha apunte arriba. El norte del dial es el norte real y la declinación magnética ({decl}° {side} en {city}) se suma automáticamente.', 'Держите телефон как удобно — вертикально или плашмя — подальше от металла, и поворачивайтесь, пока стрелка не укажет вверх. Север на циферблате — истинный, магнитное склонение ({decl}° {side} в {city}) добавляется автоматически.', 'فون کو اپنی سہولت سے پکڑیں — کیمرے کی طرح عمودی یا چپٹا — دھات سے دور رکھیں، پھر گھمائیں جب تک تیر اوپر کی طرف نہ ہو۔ ڈائل پر شمال حقیقی شمال ہے، اور مقناطیسی انحراف ({decl}° {side}، {city}) خودبخود شامل ہوتا ہے۔', 'Pegang ponsel sesuka Anda — tegak seperti kamera atau datar — jauhkan dari logam, lalu putar sampai panah mengarah ke atas. Utara pada dial adalah utara sebenarnya, dan deklinasi magnetik ({decl}° {side} di {city}) ditambahkan otomatis.', 'Pegang telefon sesuka anda — tegak seperti kamera atau rata — jauhkan dari logam, kemudian putar sehingga anak panah menghala ke atas. Utara pada dail ialah utara sebenar, dan deklinasi magnet ({decl}° {side} di {city}) ditambah secara automatik.', 'ফোনটি আপনার সুবিধামতো ধরুন — ক্যামেরার মতো খাড়া বা সমতল — ধাতু থেকে দূরে রাখুন, তারপর তীর উপরে নির্দেশ না করা পর্যন্ত ঘোরান। ডায়ালের উত্তর প্রকৃত উত্তর, এবং চৌম্বক বিচ্যুতি ({decl}° {side}, {city}) স্বয়ংক্রিয়ভাবে যোগ হয়।', 'گوشی را هر طور راحت‌اید بگیرید — عمودی مثل دوربین یا صاف — از فلز دور نگه دارید، سپس بچرخانید تا فلش رو به بالا شود. شمال روی صفحه، شمال حقیقی است و انحراف مغناطیسی ({decl}° {side} در {city}) خودکار اضافه می‌شود.', 'Telefonni o‘zingizga qulay tuting — kamera kabi tik yoki yassi — metalldan uzoq tuting, so‘ng strelka yuqoriga qaraguncha aylantiring. Siferblatdagi shimol haqiqiy shimol, magnit og‘ishi ({decl}° {side}, {city}) avtomatik qo‘shiladi.', 'Телефонды өзіңізге ыңғайлы ұстаңыз — камерадай тік немесе жалпақ — металдан алыс ұстап, көрсеткі жоғары қарағанша бұраңыз. Циферблаттағы солтүстік — шынайы солтүстік, магниттік ауытқу ({decl}° {side}, {city}) автоматты қосылады.', 'تەلەفۆنەکە بە دڵی خۆت بگرە — ڕاست وەک کامێرا یان تەخت — لە کانزا دووری بگرەوە، پاشان بسووڕێوە تا تیرەکە بەرەو سەرەوە بڕوات. باکوور لەسەر خشتە باکووری ڕاستەقینەیە، و لادانی موگناتیسی ({decl}° {side} لە {city}) خۆکار زیاد دەکرێت.', 'Telefoonka sida kuu habboon qabo — toosan sida kaamirada ama fidsan — birta ka fogee, kadib u weeci ilaa farta kor u jeeddo. Waqooyiga garaafka waa waqooyiga dhabta ah, weecashada magnetic ({decl}° {side} ee {city}) si otomaatig ah ayaa lagu daraa.', '像拿相机一样竖着或平放手机，远离金属，然后转动直到箭头朝上。刻度盘上的北方是正北，磁偏角（{decl}° {side}，{city}）会自动计入传感器读数。'],
  'qibla.coords': ['الزاوية محسوبة من إحداثيات موقعك إلى الكعبة ({lat}° شمالًا، {lng}° شرقًا).', 'The angle is computed from your coordinates to the Kaaba ({lat}° N, {lng}° E).', 'Açı, konumunuzdan Kâbe’ye göre hesaplanır ({lat}° K, {lng}° D).', 'L’angle est calculé de vos coordonnées vers la Kaaba ({lat}° N, {lng}° E).', 'Der Winkel wird von Ihren Koordinaten zur Kaaba berechnet ({lat}° N, {lng}° O).', 'El ángulo se calcula desde tus coordenadas hacia la Kaaba ({lat}° N, {lng}° E).', 'Угол вычисляется от ваших координат к Каабе ({lat}° с.ш., {lng}° в.д.).', 'زاویہ آپ کے مقام سے کعبہ تک شمار ہوتا ہے ({lat}° شمال، {lng}° مشرق)۔', 'Sudut dihitung dari koordinat Anda ke Ka’bah ({lat}° LU, {lng}° BT).', 'Sudut dikira dari koordinat anda ke Kaabah ({lat}° U, {lng}° T).', 'কোণ আপনার স্থানাঙ্ক থেকে কাবা পর্যন্ত হিসাব করা হয় ({lat}° উ, {lng}° পূ)।', 'زاویه از مختصات شما تا کعبه محاسبه می‌شود ({lat}° شمال، {lng}° شرق).', 'Burchak joylashuvingizdan Ka’baga qarab hisoblanadi ({lat}° sh.k., {lng}° sh.q.).', 'Бұрыш сіздің координаталарыңыздан Қагбаға қарай есептеледі ({lat}° с.е., {lng}° ш.б.).', 'گۆشەکە لە شوێنەکەتەوە بۆ کەعبە هەژمار دەکرێت ({lat}° باکوور، {lng}° ڕۆژهەڵات).', 'Xagasha waxaa laga xisaabiyaa goobtaada ilaa Kacbada ({lat}° W, {lng}° B).', '角度由你的坐标计算到克尔白（{lat}° 北，{lng}° 东）。'],
  'qibla.sunNote': ['ووقت ساعة القبلة اليوم {time} — تكون الشمس فيه في اتجاه القبلة، فتحقّق من ظلّك.', 'Today’s qibla hour is {time} — the sun is then in the qibla direction, so check your shadow.', 'Bugün kıble saati {time} — güneş o an kıble yönündedir, gölgenizi kontrol edin.', 'L’heure de la qibla aujourd’hui est {time} — le soleil est alors dans la direction de la qibla, vérifiez votre ombre.', 'Die Qibla-Stunde ist heute {time} — die Sonne steht dann in Qibla-Richtung, prüfen Sie Ihren Schatten.', 'La hora de la alquibla hoy es {time} — el sol está en la dirección de la alquibla, comprueba tu sombra.', 'Сегодня час киблы — {time}: солнце в это время в направлении киблы, проверьте тень.', 'آج قبلہ کا وقت {time} ہے — اس وقت سورج قبلہ کی سمت ہوتا ہے، اپنا سایہ دیکھیں۔', 'Jam kiblat hari ini {time} — matahari saat itu ke arah kiblat, periksa bayangan Anda.', 'Jam kiblat hari ini {time} — matahari ketika itu ke arah kiblat, periksa bayang-bayang anda.', 'আজ কিবলার সময় {time} — তখন সূর্য কিবলার দিকে থাকে, আপনার ছায়া দেখুন।', 'ساعت قبله امروز {time} است — خورشید در آن زمان در جهت قبله است، سایه‌تان را ببینید.', 'Bugungi qibla vaqti {time} — o‘shanda quyosh qibla tomonda bo‘ladi, soyangizni tekshiring.', 'Бүгінгі қибла уақыты {time} — сол кезде күн қибла бағытында, көлеңкеңізді тексеріңіз.', 'کاتی قیبلەی ئەمڕۆ {time} ـە — ئەو کاتە خۆر بەرەو قیبلەیە، سێبەرەکەت بپشکنە.', 'Saacadda Qiblada maanta waa {time} — markaas qorraxdu waxay u jeedaa Qiblada, hadhkaaga fiiri.', '今天的朝向时刻是 {time} — 此时太阳位于朝向方向，可查看你的影子。'],
  'qibla.noCompass': ['بوصلة غير متاحة', 'Compass unavailable', 'Pusula kullanılamıyor', 'Boussole indisponible', 'Kompass nicht verfügbar', 'Brújula no disponible', 'Компас недоступен', 'قطب‌نما دستیاب نہیں', 'Kompas tidak tersedia', 'Kompas tidak tersedia', 'কম্পাস পাওয়া যাচ্ছে না', 'قطب‌نما در دسترس نیست', 'Kompas mavjud emas', 'Компас қолжетімсіз', 'قیبلەنما بەردەست نییە', 'Kombasku lama heli karo', '指南针不可用'],
  'qibla.noCompassWhy': ['بوصلة الجهاز غير متاحة على هذا الجهاز', 'The device compass is not available on this phone', 'Bu telefonda pusula yok', 'La boussole n’est pas disponible sur cet appareil', 'Der Kompass ist auf diesem Gerät nicht verfügbar', 'La brújula no está disponible en este dispositivo', 'Компас недоступен на этом устройстве', 'اس فون میں قطب‌نما دستیاب نہیں', 'Kompas tidak tersedia di perangkat ini', 'Kompas tidak tersedia pada peranti ini', 'এই ডিভাইসে কম্পাস নেই', 'قطب‌نما در این دستگاه نیست', 'Bu qurilmada kompas yo‘q', 'Бұл құрылғыда компас жоқ', 'قیبلەنما لەم ئامێرەدا نییە', 'Kombasku kama jiro qalabkan', '此设备没有指南针'],
  'qibla.noCompassRel': ['بوصلة الجهاز غير متاحة — الاتجاه النسبي ما بيكفي', 'Device compass unavailable — relative heading is not enough', 'Pusula yok — göreli yön yeterli değil', 'Boussole indisponible — le cap relatif ne suffit pas', 'Kompass nicht verfügbar — relative Richtung reicht nicht', 'Brújula no disponible — el rumbo relativo no basta', 'Компас недоступен — относительного направления мало', 'قطب‌نما دستیاب نہیں — نسبی سمت کافی نہیں', 'Kompas tidak tersedia — arah relatif tidak cukup', 'Kompas tidak tersedia — hala relatif tidak mencukupi', 'কম্পাস নেই — আপেক্ষিক দিক যথেষ্ট নয়', 'قطب‌نما نیست — جهت نسبی کافی نیست', 'Kompas yo‘q — nisbiy yo‘nalish yetarli emas', 'Компас жоқ — салыстырмалы бағыт жеткіліксіз', 'قیبلەنما نییە — ئاراستەی ڕێژەیی بەس نییە', 'Kombasku ma jiro — jihada qiyaasta ku filan maaha', '没有指南针 — 相对方向不够'],
  'geo.deniedTitle': ['إذن الموقع مقفول', 'Location permission is off', 'Konum izni kapalı', 'Autorisation de localisation désactivée', 'Standortberechtigung aus', 'Permiso de ubicación desactivado', 'Доступ к геоданным закрыт', 'لوکیشن کی اجازت بند ہے', 'Izin lokasi mati', 'Kebenaran lokasi dimatikan', 'লোকেশন অনুমতি বন্ধ', 'اجازه موقعیت بسته است', 'Joylashuv ruxsati o‘chiq', 'Орналасу рұқсаты өшік', 'ڕێگەی شوێن داخراوە', 'Oggolaanshaha goobta xiran yahay', '定位权限已关闭'],
  'geo.gpsTitle': ['خدمة الموقع مقفولة', 'Location service is off', 'Konum servisi kapalı', 'Service de localisation désactivé', 'Ortungsdienst aus', 'Servicio de ubicación desactivado', 'Служба геолокации выключена', 'لوکیشن سروس بند ہے', 'Layanan lokasi mati', 'Perkhidmatan lokasi dimatikan', 'লোকেশন সেবা বন্ধ', 'سرویس موقعیت خاموش است', 'Joylashuv xizmati o‘chiq', 'Орналасу қызметі өшік', 'خزمەتگوزاری شوێن داخراوە', 'Adeegga goobta xiran yahay', '定位服务已关闭'],
  'geo.enableFromSettings': ['فعّل الموقع من الإعدادات', 'Turn on location from settings', 'Konumu ayarlardan açın', 'Activez la localisation dans les réglages', 'Standort in den Einstellungen aktivieren', 'Activa la ubicación en los ajustes', 'Включите геолокацию в настройках', 'ترتیبات سے لوکیشن آن کریں', 'Nyalakan lokasi dari pengaturan', 'Hidupkan lokasi dari tetapan', 'সেটিংস থেকে লোকেশন চালু করুন', 'موقعیت را از تنظیمات روشن کنید', 'Joylashuvni sozlamalardan yoqing', 'Орналасуды параметрлерден қосыңыз', 'شوێن لە ڕێکخستنەکان چالاک بکە', 'Ka shid goobta dhigista', '请在设置中开启定位'],
  'geo.explain': ['التطبيق ما بيقدر يفتح خدمة الموقع لحالو — فعّلها من إعدادات الجهاز، وبعدها ارجع للتطبيق.', 'The app can’t turn on location by itself — enable it in your device settings, then come back.', 'Uygulama konumu kendi açamaz — cihaz ayarlarından açıp geri dönün.', 'L’application ne peut pas activer la localisation seule — activez-la dans les réglages de l’appareil puis revenez.', 'Die App kann den Standort nicht selbst einschalten — aktivieren Sie ihn in den Geräteeinstellungen und kommen Sie zurück.', 'La app no puede activar la ubicación por sí sola — actívala en los ajustes del dispositivo y vuelve.', 'Приложение не может включить геолокацию само — включите её в настройках устройства и вернитесь.', 'ایپ خود لوکیشن آن نہیں کر سکتی — ڈیوائس کی ترتیبات سے آن کریں پھر واپس آئیں۔', 'Aplikasi tidak bisa menyalakan lokasi sendiri — nyalakan di pengaturan perangkat lalu kembali.', 'Apl tidak boleh menghidupkan lokasi sendiri — hidupkan dalam tetapan peranti kemudian kembali.', 'অ্যাপ নিজে লোকেশন চালু করতে পারে না — ডিভাইস সেটিংস থেকে চালু করে ফিরে আসুন।', 'برنامه نمی‌تواند موقعیت را خودش روشن کند — از تنظیمات دستگاه روشن کنید و برگردید.', 'Ilova joylashuvni o‘zi yoqa olmaydi — qurilma sozlamalaridan yoqib qayting.', 'Қолданба орналасуды өзі қоса алмайды — құрылғы параметрлерінен қосып қайтыңыз.', 'بەرنامە ناتوانێت شوێن خۆی چالاک بکات — لە ڕێکخستنی ئامێر چالاکی بکە و بگەڕێوە.', 'Appku iskeeda goobta furi karo — qalabka dhigistiisa ka shid kadib soo noqo.', '应用无法自行开启定位 — 请在设备设置中开启后返回。'],
  'geo.openSettings': ['افتح إعدادات التطبيق', 'Open app settings', 'Uygulama ayarlarını aç', 'Ouvrir les réglages de l’app', 'App-Einstellungen öffnen', 'Abrir ajustes de la app', 'Открыть настройки приложения', 'ایپ کی ترتیبات کھولیں', 'Buka pengaturan aplikasi', 'Buka tetapan apl', 'অ্যাপ সেটিংস খুলুন', 'تنظیمات برنامه را باز کن', 'Ilova sozlamalarini ochish', 'Қолданба параметрлерін ашу', 'ڕێکخستنی بەرنامە بکەرەوە', 'Fur dhigista abka', '打开应用设置'],
  'geo.pickCity': ['اختار مدينتك', 'Choose your city', 'Şehrinizi seçin', 'Choisissez votre ville', 'Stadt wählen', 'Elige tu ciudad', 'Выберите город', 'اپنا شہر منتخب کریں', 'Pilih kota Anda', 'Pilih bandar anda', 'শহর বাছুন', 'شهر خود را انتخاب کنید', 'Shahringizni tanlang', 'Қалаңызды таңдаңыз', 'شارەکەت هەڵبژێرە', 'Dooro magaaladaada', '选择你的城市'],
  'geo.later': ['بعدين', 'Later', 'Sonra', 'Plus tard', 'Später', 'Más tarde', 'Позже', 'بعد میں', 'Nanti', 'Kemudian', 'পরে', 'بعداً', 'Keyinroq', 'Кейінірек', 'دواتر', 'Mar dambe', '稍后'],
  'geo.noLocation': ['ما وصلنا موقع من الجهاز.', 'We could not get a location from the device.', 'Cihazdan konum alınamadı.', 'Aucune position reçue de l’appareil.', 'Kein Standort vom Gerät erhalten.', 'No recibimos ubicación del dispositivo.', 'Не удалось получить местоположение.', 'ڈیوائس سے مقام نہیں ملا۔', 'Lokasi tidak didapat dari perangkat.', 'Lokasi tidak diperoleh daripada peranti.', 'ডিভাইস থেকে অবস্থান পাওয়া যায়নি।', 'موقعیتی از دستگاه دریافت نشد.', 'Qurilmadan joylashuv olinmadi.', 'Құрылғыдан орын алынбады.', 'شوێن لە ئامێرەکەوە وەرنەگیرا.', 'Goob laga heli waayay qalabka.', '未能从设备获取位置。'],
  'geo.retry': ['فعّل الموقع', 'Turn on location', 'Konumu aç', 'Activer la localisation', 'Standort aktivieren', 'Activar ubicación', 'Включить геолокацию', 'لوکیشن آن کریں', 'Nyalakan lokasi', 'Hidupkan lokasi', 'লোকেশন চালু করুন', 'روشن کردن موقعیت', 'Joylashuvni yoqish', 'Орналасуды қосу', 'شوێن چالاک بکە', 'Daar goobta', '开启定位'],
  'geo.locating': ['عم نحدد موقعك…', 'Locating…', 'Konum bulunuyor…', 'Localisation…', 'Standort wird ermittelt…', 'Ubicando…', 'Определяем местоположение…', 'مقام معلوم کیا جا رہا ہے…', 'Menentukan lokasi…', 'Mengesan lokasi…', 'অবস্থান নির্ণয় হচ্ছে…', 'در حال یافتن موقعیت…', 'Joylashuv aniqlanmoqda…', 'Орналасу анықталуда…', 'شوێن دەدۆزرێتەوە…', 'Goobta la raadinayaa…', '正在定位…'],
  'quran.title': ['المصحف الشريف', 'The Holy Quran', 'Kur’an-ı Kerim', 'Le Saint Coran', 'Der Heilige Koran', 'El Sagrado Corán', 'Священный Коран', 'قرآن مجید', 'Al-Qur’an Al-Karim', 'Al-Quran Al-Karim', 'পবিত্র কুরআন', 'قرآن کریم', 'Muqaddas Qur’on', 'Қасиетті Құран', 'قورئانی پیرۆز', 'Quraanka Sharafka leh', '古兰经'],
  'quran.sub': ['{s} سورة · {a} آية', '{s} surahs · {a} verses', '{s} sure · {a} ayet', '{s} sourates · {a} versets', '{s} Suren · {a} Verse', '{s} suras · {a} aleyas', '{s} сур · {a} аятов', '{s} سورتیں · {a} آیات', '{s} surah · {a} ayat', '{s} surah · {a} ayat', '{s} সূরা · {a} আয়াত', '{s} سوره · {a} آیه', '{s} sura · {a} oyat', '{s} сүре · {a} аят', '{s} سوورەت · {a} ئایەت', '{s} suurad · {a} aayad', '{s} 章 · {a} 节'],
  'quran.tabBook': ['المصحف', 'Quran', 'Kur’an', 'Coran', 'Koran', 'Corán', 'Коран', 'مصحف', 'Mushaf', 'Mushaf', 'মুসহাফ', 'مصحف', 'Mushaf', 'Мұсхаф', 'موسحەف', 'Mushaf', '古兰经'],
  'quran.tabJourney': ['رحلتي مع القرآن', 'My Quran journey', 'Kur’an yolculuğum', 'Mon parcours avec le Coran', 'Meine Koran-Reise', 'Mi camino con el Corán', 'Мой путь с Кораном', 'قرآن کے ساتھ میرا سفر', 'Perjalanan Qur’an saya', 'Perjalanan Qur’an saya', 'কুরআনের সাথে আমার পথ', 'سفر من با قرآن', 'Qur’on bilan yo‘lim', 'Құранмен жолым', 'گەشتی من لەگەڵ قورئان', 'Safarkayga Quraanka', '我的古兰经之旅'],
  'quran.mark': ['علامة', 'Bookmark', 'İşaretle', 'Marquer', 'Merken', 'Marcar', 'Закладка', 'نشان لگائیں', 'Tandai', 'Tanda', 'চিহ্নিত', 'نشانه', 'Belgi', 'Белгі', 'نیشانە', 'Calaamad', '标记'],
  'quran.marks': ['علاماتي', 'My bookmarks', 'İşaretlerim', 'Mes marques', 'Meine Lesezeichen', 'Mis marcas', 'Мои закладки', 'میرے نشانات', 'Tanda saya', 'Tanda saya', 'আমার চিহ্ন', 'نشانه‌های من', 'Belgilarim', 'Белгілерім', 'نیشانەکانم', 'Calaamadahayga', '我的标记'],
  'quran.khatma': ['ختمة', 'Khatma', 'Hatim', 'Khatma', 'Khatma', 'Jatma', 'Хатма', 'ختمہ', 'Khatam', 'Khatam', 'খতম', 'ختمه', 'Xatma', 'Хатма', 'خەتمە', 'Khatma', '通读计划'],
  'quran.loadFailTitle': ['ما قدرنا نحمّل المصحف', 'We could not load the Quran', 'Kur’an yüklenemedi', 'Impossible de charger le Coran', 'Koran konnte nicht geladen werden', 'No pudimos cargar el Corán', 'Не удалось загрузить Коран', 'قرآن لوڈ نہیں ہو سکا', 'Gagal memuat Qur’an', 'Gagal memuatkan Qur’an', 'কুরআন লোড করা যায়নি', 'قرآن بارگذاری نشد', 'Qur’on yuklanmadi', 'Құран жүктелмеді', 'قورئان بارنەکرا', 'Quraanka lama soo dejin', '无法加载古兰经'],
  'quran.lastRead': ['آخر ما قرأت', 'Last read', 'Son okunan', 'Dernière lecture', 'Zuletzt gelesen', 'Última lectura', 'Последнее чтение', 'آخری تلاوت', 'Terakhir dibaca', 'Terakhir dibaca', 'সর্বশেষ পড়া', 'آخرین خوانده', 'Oxilgan joy', 'Соңғы оқылған', 'دوایین خوێندنەوە', 'Ugu dambeeyay', '上次读到'],
  'quran.startFrom': ['ابدأ من', 'Start from', 'Buradan başla', 'Commencer à', 'Starten bei', 'Empezar en', 'Начать с', 'یہاں سے شروع کریں', 'Mulai dari', 'Mula dari', 'এখান থেকে শুরু', 'شروع از', 'Boshlash', 'Бастау', 'لێرەوە دەست پێبکە', 'Ka bilow', '从这开始'],
  'quran.ayahWord': ['آية', 'verse', 'ayet', 'verset', 'Vers', 'aleyas', 'аят', 'آیت', 'ayat', 'ayat', 'আয়াত', 'آیه', 'oyat', 'аят', 'ئایەت', 'aayad', '节'],
  'quran.page': ['الصفحة {n}', 'Page {n}', 'Sayfa {n}', 'Page {n}', 'Seite {n}', 'Página {n}', 'Страница {n}', 'صفحہ {n}', 'Halaman {n}', 'Halaman {n}', 'পৃষ্ঠা {n}', 'صفحه {n}', 'Sahifa {n}', 'Бет {n}', 'لاپەڕە {n}', 'Bogga {n}', '第 {n} 页'],
  'quran.juz': ['الجزء {n}', 'Juz {n}', 'Cüz {n}', 'Juz {n}', 'Dschuz {n}', 'Yuz {n}', 'Джуз {n}', 'پارہ {n}', 'Juz {n}', 'Juz {n}', 'জুজ {n}', 'جزء {n}', 'Juz {n}', 'Жүз {n}', 'جوزئ {n}', 'Juz {n}', '第 {n} 卷'],
  'quran.continue': ['أكمل القراءة', 'Continue reading', 'Okumaya devam et', 'Continuer la lecture', 'Weiterlesen', 'Seguir leyendo', 'Продолжить чтение', 'پڑھنا جاری رکھیں', 'Lanjutkan membaca', 'Terus membaca', 'পড়া চালিয়ে যান', 'ادامه خواندن', 'O‘qishni davom ettirish', 'Оқуды жалғастыру', 'بەردەوام بە لە خوێندنەوە', 'Sii akhri', '继续阅读'],
  'quran.meccan': ['مكية', 'Meccan', 'Mekkî', 'Mecquoise', 'Mekkanisch', 'Mequí', 'Мекканская', 'مکی', 'Makkiyah', 'Makkiyyah', 'মাক্কি', 'مکی', 'Makkiy', 'Мәккі', 'مەککی', 'Makki', '麦加章'],
  'quran.medinan': ['مدنية', 'Medinan', 'Medenî', 'Médinoise', 'Medinensisch', 'Mediní', 'Мединская', 'مدنی', 'Madaniyah', 'Madaniyyah', 'মাদানি', 'مدنی', 'Madaniy', 'Мәдини', 'مەدەنی', 'Madani', '麦地那章'],
  'quran.noMarks': ['لا علامات بعد — افتح أي سورة واضغط أيقونة العلامة فوق', 'No bookmarks yet — open any surah and tap the bookmark icon above', 'Henüz işaret yok — bir sure açın ve yukarıdaki işaret simgesine dokunun', 'Aucune marque — ouvrez une sourate et touchez l’icône de marque-page', 'Noch keine Lesezeichen — öffnen Sie eine Sure und tippen Sie auf das Symbol', 'Aún no hay marcas — abre una sura y toca el icono de marcador', 'Закладок пока нет — откройте суру и нажмите значок закладки', 'ابھی کوئی نشان نہیں — کوئی سورت کھولیں اور اوپر نشان کا آئیکن دبائیں', 'Belum ada tanda — buka surah dan tekan ikon tanda di atas', 'Belum ada tanda — buka surah dan tekan ikon tanda di atas', 'এখনো চিহ্ন নেই — একটি সূরা খুলে উপরের চিহ্নে চাপ দিন', 'هنوز نشانه‌ای نیست — یک سوره باز کنید و نشانه را بزنید', 'Hali belgi yo‘q — surani ochib yuqoridagi belgi tugmasini bosing', 'Әзірге белгі жоқ — сүрені ашып, жоғарыдағы белгішені басыңыз', 'هێشتا نیشانە نییە — سوورەتێک بکەرەوە و نیشانەکە لە سەرەوە دابگرە', 'Weli calaamad ma jirto — suurad fur oo calaamadda kore riix', '还没有标记 — 打开任意一章并点上面的标记'],
  'quran.marksHint': ['اضغط علامة على أي آية من داخل السورة', 'Tap the bookmark icon on any verse inside the surah', 'Surenin içinde herhangi bir ayette işaret simgesine dokunun', 'Touchez l’icône de marque-page sur un verset', 'Tippen Sie in einer Sure auf das Lesezeichen-Symbol', 'Toca el marcador en cualquier aleya', 'Нажмите значок закладки на любом аяте', 'سورت کے اندر کسی آیت پر نشان دبائیں', 'Tekan tanda pada ayat mana pun di dalam surah', 'Tekan tanda pada mana-mana ayat dalam surah', 'সূরার ভিতরে যেকোনো আয়াতে চিহ্নে চাপ দিন', 'در هر آیه داخل سوره نشانه را بزنید', 'Sura ichidagi istalgan oyatda belgini bosing', 'Сүре ішіндегі кез келген аятта белгішені басыңыз', 'لە ناو سوورەتەکە نیشانە لە هەر ئایەتێک دابگرە', 'Calaamadda ku riix aayad kasta gudaha suurada', '在章内任意一节点击标记'],
  'quran.khatmaTitle': ['ختمتي', 'My khatma', 'Hatimim', 'Ma khatma', 'Meine Khatma', 'Mi jatma', 'Моя хатма', 'میرا ختمہ', 'Khatam saya', 'Khatam saya', 'আমার খতম', 'ختمه من', 'Xatmam', 'Менің хатмам', 'خەتمەکەم', 'Khatmadeyda', '我的通读'],
  'quran.khatmaHint': ['حدّد من وين لوين بدك تختم، والتقدّم بيمشي لحاله مع قراءتك.', 'Pick where your khatma starts and ends — progress follows your reading automatically.', 'Hatiminin başlangıç ve bitişini seçin — ilerleme okumanızla otomatik ilerler.', 'Choisissez le début et la fin de votre khatma — la progression suit votre lecture.', 'Wählen Sie Anfang und Ende Ihrer Khatma — der Fortschritt folgt Ihrem Lesen.', 'Elige dónde empieza y termina tu jatma — el progreso sigue tu lectura.', 'Выберите начало и конец хатмы — прогресс идёт за чтением.', 'ختمہ کہاں سے کہاں تک ہے منتخب کریں — پیش رفت خودبخود چلے گی۔', 'Pilih awal dan akhir khatam — kemajuan mengikuti bacaan Anda.', 'Pilih mula dan akhir khatam — kemajuan mengikut bacaan anda.', 'খতম কোথা থেকে কোথায় তা বাছুন — অগ্রগতি আপনার পড়ার সাথে চলবে।', 'شروع و پایان ختمه را انتخاب کنید — پیشرفت خودکار است.', 'Xatma boshi va oxirini tanlang — jarayon o‘qishingiz bilan boradi.', 'Хатма басы мен соңын таңдаңыз — ілгерілеу оқуыңызбен жүреді.', 'دەستپێک و کۆتایی خەتمەکەت هەڵبژێرە — پێشکەوتن خۆکارە.', 'Dooro bilowga iyo dhammaadka khatmada — horumarku akhriskaaga ayuu raacaa.', '选择通读的起止 — 进度会随阅读自动更新。'],
  'quran.fromSurah': ['من سورة', 'From surah', 'Başlangıç suresi', 'De la sourate', 'Von Sure', 'Desde la sura', 'С суры', 'کس سورت سے', 'Dari surah', 'Dari surah', 'কোন সূরা থেকে', 'از سوره', 'Qaysi suradan', 'Қай сүреден', 'لە کام سوورەتەوە', 'Suurada', '起始章'],
  'quran.toSurah': ['لـ سورة', 'To surah', 'Bitiş suresi', 'À la sourate', 'Bis Sure', 'Hasta la sura', 'До суры', 'کس سورت تک', 'Sampai surah', 'Hingga surah', 'কোন সূরা পর্যন্ত', 'تا سوره', 'Qaysi suragacha', 'Қай сүреге дейін', 'تا کام سوورەت', 'Ilaa suurada', '结束章'],
  'quran.saveKhatma': ['احفظ الختمة', 'Save khatma', 'Hatmi kaydet', 'Enregistrer la khatma', 'Khatma speichern', 'Guardar jatma', 'Сохранить хатму', 'ختمہ محفوظ کریں', 'Simpan khatam', 'Simpan khatam', 'খতম সংরক্ষণ', 'ذخیره ختمه', 'Xatmani saqlash', 'Хатманы сақтау', 'خەتمەکە پاشەکەوت بکە', 'Kaydi khatmada', '保存通读'],
  'quran.clearKhatma': ['شيل الختمة', 'Remove khatma', 'Hatmi kaldır', 'Supprimer la khatma', 'Khatma entfernen', 'Quitar jatma', 'Удалить хатму', 'ختمہ ہٹائیں', 'Hapus khatam', 'Buang khatam', 'খতম সরান', 'حذف ختمه', 'Xatmani olib tashlash', 'Хатманы жою', 'خەتمەکە لابەرە', 'Tirtir khatmada', '删除通读'],
  'quran.saved': ['انحفظت ختمتك', 'Your khatma was saved', 'Hatim kaydedildi', 'Votre khatma est enregistrée', 'Ihre Khatma wurde gespeichert', 'Tu jatma se guardó', 'Хатма сохранена', 'آپ کا ختمہ محفوظ ہو گیا', 'Khatam Anda tersimpan', 'Khatam anda disimpan', 'আপনার খতম সংরক্ষিত হয়েছে', 'ختمه شما ذخیره شد', 'Xatmangiz saqlandi', 'Хатмаңыз сақталды', 'خەتمەکەت پاشەکەوت کرا', 'Khatmadaada la kaydiyay', '已保存通读'],
  'quran.removed': ['انشالت الختمة', 'Khatma removed', 'Hatim kaldırıldı', 'Khatma supprimée', 'Khatma entfernt', 'Jatma eliminada', 'Хатма удалена', 'ختمہ ہٹا دیا گیا', 'Khatam dihapus', 'Khatam dibuang', 'খতম সরানো হয়েছে', 'ختمه حذف شد', 'Xatma olib tashlandi', 'Хатма жойылды', 'خەتمەکە لابرا', 'Khatmada la tirtiray', '已删除通读'],
  'quran.orderBad': ['البداية لازم تكون قبل النهاية', 'The start must come before the end', 'Başlangıç bitişten önce olmalı', 'Le début doit précéder la fin', 'Der Anfang muss vor dem Ende liegen', 'El inicio debe ir antes del final', 'Начало должно быть до конца', 'شروع اختتام سے پہلے ہونا چاہیے', 'Awal harus sebelum akhir', 'Mula mesti sebelum akhir', 'শুরু শেষের আগে হতে হবে', 'شروع باید قبل از پایان باشد', 'Boshlanish oxiridan oldin bo‘lishi kerak', 'Басы соңынан бұрын болуы керек', 'دەستپێک دەبێت پێش کۆتایی بێت', 'Bilowgu waa inuu ka horreeyaa dhammaadka', '开始必须在结束之前'],
  'quran.alreadyMarked': ['هالموضع محفوظ من قبل', 'This place is already saved', 'Bu yer zaten kayıtlı', 'Cet endroit est déjà enregistré', 'Diese Stelle ist bereits gespeichert', 'Este lugar ya está guardado', 'Это место уже сохранено', 'یہ مقام پہلے محفوظ ہے', 'Tempat ini sudah tersimpan', 'Tempat ini sudah disimpan', 'এই স্থান আগেই সংরক্ষিত', 'این مکان قبلاً ذخیره شده', 'Bu joy allaqachon saqlangan', 'Бұл орын әлдеқашан сақталған', 'ئەم شوێنە پێشتر پاشەکەوت کراوە', 'Goobtan hore ayaa loo kaydiyay', '此处已保存'],
  'quran.surahEnded': ['خلصت السورة', 'Surah finished', 'Sure bitti', 'Sourate terminée', 'Sure beendet', 'Sura terminada', 'Сура закончилась', 'سورت ختم ہو گئی', 'Surah selesai', 'Surah selesai', 'সূরা শেষ', 'سوره تمام شد', 'Sura tugadi', 'Сүре бітті', 'سوورەت تەواو بوو', 'Suuraddu dhammaatay', '本章结束'],
  'adh.title': ['الأذكار', 'Adhkar', 'Zikirler', 'Invocations', 'Dhikr', 'Dhikr', 'Азкары', 'اذکار', 'Zikir', 'Zikir', 'আযকার', 'اذکار', 'Zikrlar', 'Зікірлер', 'زیکرەکان', 'Xuska', '赞念'],
  'adh.loadFail': ['ما قدرنا نحمّل الأذكار', 'We could not load the adhkar', 'Zikirler yüklenemedi', 'Impossible de charger les invocations', 'Dhikr konnte nicht geladen werden', 'No pudimos cargar los dhikr', 'Не удалось загрузить азкары', 'اذکار لوڈ نہیں ہو سکے', 'Gagal memuat zikir', 'Gagal memuatkan zikir', 'আযকার লোড করা যায়নি', 'اذکار بارگذاری نشد', 'Zikrlar yuklanmadi', 'Зікірлер жүктелмеді', 'زیکرەکان بارنەکران', 'Xuska lama soo dejin', '无法加载赞念'],
  'adh.target': ['الهدف', 'Target', 'Hedef', 'Objectif', 'Ziel', 'Objetivo', 'Цель', 'ہدف', 'Target', 'Sasaran', 'লক্ষ্য', 'هدف', 'Maqsad', 'Мақсат', 'ئامانج', 'Bartilmaameed', '目标'],
  'adh.dhikrOf': ['الذكر {i} من {n}', 'Dhikr {i} of {n}', 'Zikir {i} / {n}', 'Invocation {i} sur {n}', 'Dhikr {i} von {n}', 'Dhikr {i} de {n}', 'Азкар {i} из {n}', 'ذکر {i} از {n}', 'Zikir {i} dari {n}', 'Zikir {i} daripada {n}', 'যিকির {i} / {n}', 'ذکر {i} از {n}', 'Zikr {i} / {n}', 'Зікір {i} / {n}', 'زیکر {i} لە {n}', 'Xus {i} ee {n}', '第 {i} 条，共 {n} 条'],
  'adh.tapToCount': ['اضغط للتسبيح', 'Tap to count', 'Saymak için dokun', 'Touchez pour compter', 'Zum Zählen tippen', 'Toca para contar', 'Нажмите для счёта', 'گننے کے لیے دبائیں', 'Ketuk untuk menghitung', 'Ketik untuk mengira', 'গণনার জন্য চাপ দিন', 'برای شمارش بزنید', 'Sanish uchun bosing', 'Санау үшін басыңыз', 'بۆ ژماردن دابگرە', 'Riix si aad u tirisid', '点击计数'],
  'adh.doneOf': ['{a} من {b} مكتمل', '{a} of {b} completed', '{a} / {b} tamamlandı', '{a} sur {b} terminés', '{a} von {b} erledigt', '{a} de {b} completados', '{a} из {b} выполнено', '{a} از {b} مکمل', '{a} dari {b} selesai', '{a} daripada {b} selesai', '{a} / {b} সম্পন্ন', '{a} از {b} کامل شد', '{a} / {b} bajarildi', '{a} / {b} орындалды', '{a} لە {b} تەواو', '{a} ka mid ah {b} la dhammeeyay', '已完成 {a} / {b}'],
  'adh.source': ['المصدر: {s}', 'Source: {s}', 'Kaynak: {s}', 'Source : {s}', 'Quelle: {s}', 'Fuente: {s}', 'Источник: {s}', 'ماخذ: {s}', 'Sumber: {s}', 'Sumber: {s}', 'উৎস: {s}', 'منبع: {s}', 'Manba: {s}', 'Дереккөз: {s}', 'سەرچاوە: {s}', 'Isha: {s}', '来源：{s}'],
  'adh.resetSet': ['أُعيدت أذكار هذه المجموعة', 'This set was reset', 'Bu grup sıfırlandı', 'Ce groupe a été réinitialisé', 'Diese Gruppe wurde zurückgesetzt', 'Este grupo se reinició', 'Эта группа сброшена', 'یہ گروپ ری سیٹ ہو گیا', 'Grup ini direset', 'Kumpulan ini ditetapkan semula', 'এই গ্রুপ রিসেট হয়েছে', 'این گروه بازنشانی شد', 'Bu guruh qayta tiklandi', 'Бұл топ қалпына келтірілді', 'ئەم گروپە ڕیسێت کرا', 'Kooxdan dib ayaa loo dejiyay', '该组已重置'],
  'adh.setDone': ['تمّت {s} — تقبّل الله', '{s} completed — may Allah accept', '{s} tamamlandı — Allah kabul etsin', '{s} terminés — qu’Allah accepte', '{s} erledigt — möge Allah annehmen', '{s} completados — que Allah acepte', '{s} завершены — да примет Аллах', '{s} مکمل — اللہ قبول فرمائے', '{s} selesai — semoga Allah menerima', '{s} selesai — semoga Allah menerima', '{s} সম্পন্ন — আল্লাহ কবুল করুন', '{s} کامل شد — خدا قبول کند', '{s} bajarildi — Alloh qabul qilsin', '{s} орындалды — Аллаһ қабыл етсін', '{s} تەواو بوو — خوا لێی وەربگرێت', '{s} la dhammeeyay — Alle ha aqbalo', '{s} 已完成 — 愿真主接受'],
  'adh.morning': ['الصباح', 'Morning', 'Sabah', 'Matin', 'Morgen', 'Mañana', 'Утро', 'صبح', 'Pagi', 'Pagi', 'সকাল', 'صبح', 'Tong', 'Таң', 'بەیانی', 'Subax', '早晨'],
  'adh.evening': ['المساء', 'Evening', 'Akşam', 'Soir', 'Abend', 'Tarde', 'Вечер', 'شام', 'Sore', 'Petang', 'সন্ধ্যা', 'عصر', 'Kechqurun', 'Кеш', 'ئێوارە', 'Fiidnimo', '傍晚'],
  'adh.afterPrayer': ['بعد الصلاة', 'After prayer', 'Namazdan sonra', 'Après la prière', 'Nach dem Gebet', 'Después de la oración', 'После намаза', 'نماز کے بعد', 'Setelah salat', 'Selepas solat', 'নামাজের পরে', 'پس از نماز', 'Namozdan keyin', 'Намаздан кейін', 'دوای نوێژ', 'Salaadda kadib', '礼拜后'],
  'adh.subMorning': ['من الفجر إلى الضحى', 'From dawn to mid-morning', 'Fecirden kuşluk vaktine', 'De l’aube à la matinée', 'Von der Morgendämmerung bis zum Vormittag', 'Del alba a media mañana', 'От рассвета до утра', 'فجر سے چاشت تک', 'Dari fajar hingga pagi', 'Dari fajar hingga pagi', 'ফজর থেকে চাশত পর্যন্ত', 'از سپیده‌دم تا چاشت', 'Tongdan choshgohgacha', 'Таңнан түске дейін', 'لە بەیانی تا چێشتەنگاو', 'Waaberiga ilaa subaxda dambe', '从黎明到上午'],
  'adh.subEvening': ['من العصر إلى المغرب', 'From Asr to Maghrib', 'İkindiden akşama', 'De l’Asr au Maghrib', 'Von Asr bis Maghrib', 'Del Asr al Maghrib', 'От Асра до Магриба', 'عصر سے مغرب تک', 'Dari Asar hingga Magrib', 'Dari Asar hingga Maghrib', 'আসর থেকে মাগরিব', 'از عصر تا مغرب', 'Asrdan magribgacha', 'Асырдан мағрибке дейін', 'لە عەسر تا مەغریب', 'Casarka ilaa Maqrib', '从晡礼到昏礼'],
  'adh.subAfter': ['بعد كل صلاة مفروضة', 'After every obligatory prayer', 'Her farz namazdan sonra', 'Après chaque prière obligatoire', 'Nach jedem Pflichtgebet', 'Después de cada oración obligatoria', 'После каждого обязательного намаза', 'ہر فرض نماز کے بعد', 'Setiap selesai salat wajib', 'Selepas setiap solat fardu', 'প্রতিটি ফরজ নামাজের পরে', 'بعد از هر نماز واجب', 'Har bir farz namozdan keyin', 'Әр парыз намаздан кейін', 'دوای هەر نوێژێکی فەرز', 'Salaad kasta oo waajib ah kadib', '每番主命拜之后'],
  'common.sectionFail': ['تعذّر تحميل هذا القسم', 'This section could not be loaded', 'Bu bölüm yüklenemedi', 'Impossible de charger cette section', 'Dieser Abschnitt konnte nicht geladen werden', 'No se pudo cargar esta sección', 'Не удалось загрузить раздел', 'یہ حصہ لوڈ نہیں ہو سکا', 'Bagian ini gagal dimuat', 'Bahagian ini gagal dimuatkan', 'এই অংশ লোড করা যায়নি', 'این بخش بارگذاری نشد', 'Bu bo‘lim yuklanmadi', 'Бұл бөлім жүктелмеді', 'ئەم بەشە بارنەکرا', 'Qaybtaan lama soo dejin', '无法加载此部分'],
  'common.retryHint': ['البيانات محفوظة داخل التطبيق — جرّب مرة ثانية.', 'The data is stored in the app — try again.', 'Veriler uygulamada saklı — tekrar deneyin.', 'Les données sont dans l’app — réessayez.', 'Die Daten sind in der App gespeichert — erneut versuchen.', 'Los datos están en la app — inténtalo de nuevo.', 'Данные хранятся в приложении — попробуйте снова.', 'ڈیٹا ایپ میں محفوظ ہے — دوبارہ کوشش کریں۔', 'Data tersimpan di aplikasi — coba lagi.', 'Data disimpan dalam apl — cuba lagi.', 'ডেটা অ্যাপে সংরক্ষিত — আবার চেষ্টা করুন।', 'داده‌ها در برنامه ذخیره شده‌اند — دوباره تلاش کنید.', 'Ma’lumotlar ilovada saqlanadi — qayta urinib ko‘ring.', 'Деректер қолданбада сақталған — қайталап көріңіз.', 'داتاکان لە بەرنامەکەدا پاشەکەوت کراون — دووبارە هەوڵ بدەرەوە.', 'Xogta waxay ku kaydsan tahay abka — isku day mar kale.', '数据保存在应用内 — 请重试。'],
  'common.retry': ['حاول مرة ثانية', 'Try again', 'Tekrar dene', 'Réessayer', 'Erneut versuchen', 'Intentar de nuevo', 'Попробовать снова', 'دوبارہ کوشش کریں', 'Coba lagi', 'Cuba lagi', 'আবার চেষ্টা করুন', 'دوباره تلاش کنید', 'Qayta urinib ko‘ring', 'Қайталап көріңіз', 'دووبارە هەوڵ بدەرەوە', 'Isku day mar kale', '重试'],
  'acct.title': ['سجّل حسابك', 'Create your account', 'Hesabınızı oluşturun', 'Créez votre compte', 'Konto erstellen', 'Crea tu cuenta', 'Создайте аккаунт', 'اپنا اکاؤنٹ بنائیں', 'Buat akun Anda', 'Cipta akaun anda', 'আপনার অ্যাকাউন্ট তৈরি করুন', 'حساب خود را بسازید', 'Hisobingizni yarating', 'Аккаунтыңызды жасаңыз', 'هەژمارەکەت دروست بکە', 'Samee akoonkaaga', '创建你的账户'],
  'acct.lead': ['بياناتك بتنتقل معك: الورد، الحفظ، الملاحظات، التذكيرات والإحصائيات.', 'Your data travels with you: wird, memorisation, notes, reminders and statistics.', 'Verileriniz sizinle gelir: evrad, ezber, notlar, hatırlatıcılar ve istatistikler.', 'Vos données vous suivent : wird, mémorisation, notes, rappels et statistiques.', 'Ihre Daten reisen mit: Wird, Auswendiglernen, Notizen, Erinnerungen und Statistiken.', 'Tus datos viajan contigo: wird, memorización, notas, recordatorios y estadísticas.', 'Ваши данные с вами: вирд, заучивание, заметки, напоминания и статистика.', 'آپ کا ڈیٹا ساتھ چلتا ہے: ورد، حفظ، نوٹس، یاد دہانیاں اور اعداد و شمار۔', 'Data Anda ikut: wird, hafalan, catatan, pengingat dan statistik.', 'Data anda ikut: wird, hafazan, nota, peringatan dan statistik.', 'আপনার ডেটা সঙ্গে যায়: ওয়ার্ড, হিফজ, নোট, রিমাইন্ডার ও পরিসংখ্যান।', 'داده‌های شما همراهتان است: ورد، حفظ، یادداشت‌ها، یادآورها و آمار.', 'Ma’lumotlaringiz siz bilan: vird, yodlash, eslatmalar, eslatgichlar va statistika.', 'Деректеріңіз сізбен бірге: уирд, жаттау, жазбалар, еске салғыштар және статистика.', 'داتاکانت لەگەڵتە: ورد، لەبەرکردن، تێبینی، بیرخستنەوە و ئامار.', 'Xogtaada way kula socotaa: wird, xifdi, qoraallo, xusuusin iyo tirakoob.', '你的数据随身携带：日常念诵、背诵、笔记、提醒和统计。'],
  'acct.login': ['تسجيل الدخول', 'Sign in', 'Giriş yap', 'Se connecter', 'Anmelden', 'Iniciar sesión', 'Войти', 'سائن اِن', 'Masuk', 'Masuk', 'সাইন ইন', 'ورود', 'Kirish', 'Кіру', 'بچۆ ژوورەوە', 'Gal', '登录'],
  'acct.loginTitle': ['تسجيل الدخول', 'Sign in', 'Giriş yap', 'Se connecter', 'Anmelden', 'Iniciar sesión', 'Вход', 'سائن اِن', 'Masuk', 'Masuk', 'সাইন ইন', 'ورود', 'Kirish', 'Кіру', 'چوونەژوورەوە', 'Gal', '登录'],
  'acct.noAccount': ['ما عندي حساب — إنشاء حساب', 'No account — create one', 'Hesabım yok — oluştur', 'Pas de compte — en créer un', 'Kein Konto — erstellen', 'Sin cuenta — crear una', 'Нет аккаунта — создать', 'اکاؤنٹ نہیں — بنائیں', 'Belum punya — buat', 'Tiada akaun — cipta', 'অ্যাকাউন্ট নেই — তৈরি করুন', 'حساب ندارم — بساز', 'Hisobim yo‘q — yaratish', 'Аккаунтым жоқ — жасау', 'هەژمارم نییە — دروست بکە', 'Akoon ma lihi — samee', '没有账户 — 创建一个'],
  'acct.email': ['البريد الإلكتروني', 'Email address', 'E-posta', 'Adresse e-mail', 'E-Mail-Adresse', 'Correo electrónico', 'Эл. почта', 'ای میل', 'Email', 'E-mel', 'ইমেইল', 'ایمیل', 'Elektron pochta', 'Эл. пошта', 'ئیمەیل', 'Iimayl', '电子邮件'],
  'acct.password': ['كلمة السر', 'Password', 'Şifre', 'Mot de passe', 'Passwort', 'Contraseña', 'Пароль', 'پاس ورڈ', 'Kata sandi', 'Kata laluan', 'পাসওয়ার্ড', 'گذرواژه', 'Parol', 'Құпиясөз', 'وشەی نهێنی', 'Furaha sirta', '密码'],
  'acct.working': ['عم نجهّز…', 'Working…', 'Hazırlanıyor…', 'En cours…', 'Wird vorbereitet…', 'Preparando…', 'Готовим…', 'تیار ہو رہا ہے…', 'Menyiapkan…', 'Menyediakan…', 'প্রস্তুত হচ্ছে…', 'در حال آماده‌سازی…', 'Tayyorlanmoqda…', 'Дайындалуда…', 'ئامادە دەکرێت…', 'Diyaarinayaa…', '准备中…'],
  'acct.loggedOut': ['خرجت من حسابك — بياناتك ضلّت على الجهاز', 'Signed out — your data stayed on the device', 'Çıkış yapıldı — verileriniz cihazda kaldı', 'Déconnecté — vos données restent sur l’appareil', 'Abgemeldet — Ihre Daten bleiben auf dem Gerät', 'Sesión cerrada — tus datos quedaron en el dispositivo', 'Вы вышли — данные остались на устройстве', 'سائن آؤٹ — ڈیٹا ڈیوائس پر رہا', 'Keluar — data tetap di perangkat', 'Log keluar — data kekal pada peranti', 'সাইন আউট — ডেটা ডিভাইসে থাকল', 'خارج شدید — داده‌ها روی دستگاه ماند', 'Chiqdingiz — ma’lumotlar qurilmada qoldi', 'Шықтыңыз — деректер құрылғыда қалды', 'دەرچوویت — داتاکان لە ئامێرەکەدا مان', 'Waad ka baxday — xogta qalabka ayay ku hadhay', '已退出 — 数据留在设备上'],
  'acct.create': ['إنشاء حساب', 'Create account', 'Hesap oluştur', 'Créer un compte', 'Konto erstellen', 'Crear cuenta', 'Создать аккаунт', 'اکاؤنٹ بنائیں', 'Buat akun', 'Cipta akaun', 'অ্যাকাউন্ট তৈরি করুন', 'ایجاد حساب', 'Hisob yaratish', 'Аккаунт жасау', 'دروستکردنی هەژمار', 'Samee akoon', '创建账户'],
  'acct.haveAccount': ['عندي حساب — تسجيل الدخول', 'I have an account — sign in', 'Hesabım var — giriş yap', 'J’ai un compte — se connecter', 'Ich habe ein Konto — anmelden', 'Tengo cuenta — iniciar sesión', 'У меня есть аккаунт — войти', 'میرا اکاؤنٹ ہے — سائن اِن', 'Saya punya akun — masuk', 'Saya ada akaun — masuk', 'আমার অ্যাকাউন্ট আছে — সাইন ইন', 'حساب دارم — ورود', 'Hisobim bor — kirish', 'Аккаунтым бар — кіру', 'هەژمارم هەیە — بچۆ ژوورەوە', 'Akoon ayaan leeyahay — gal', '我有账户 — 登录'],
  'acct.later': ['بعدين', 'Later', 'Sonra', 'Plus tard', 'Später', 'Más tarde', 'Позже', 'بعد میں', 'Nanti', 'Kemudian', 'পরে', 'بعداً', 'Keyinroq', 'Кейінірек', 'دواتر', 'Mar dambe', '稍后'],
  'acct.keepLocal': ['تقدّمك بينحفظ على حسابك، وبيوصل معك على أي جهاز تسجّل فيه.', 'Your progress is saved to your account and follows you on any device you sign in to.', 'İlerlemeniz hesabınıza kaydedilir ve giriş yaptığınız her cihazda sizinle gelir.', 'Votre progression est enregistrée sur votre compte et vous suit sur tout appareil.', 'Ihr Fortschritt wird im Konto gespeichert und folgt Ihnen auf jedes Gerät.', 'Tu progreso se guarda en tu cuenta y te sigue en cualquier dispositivo.', 'Прогресс сохраняется в аккаунте и доступен на любом устройстве.', 'آپ کی پیش رفت اکاؤنٹ میں محفوظ ہوتی ہے اور ہر ڈیوائس پر ساتھ آتی ہے۔', 'Kemajuan Anda tersimpan di akun dan ikut di perangkat mana pun.', 'Kemajuan anda disimpan pada akaun dan ikut di mana-mana peranti.', 'আপনার অগ্রগতি অ্যাকাউন্টে সংরক্ষিত থাকে এবং যেকোনো ডিভাইসে আসে।', 'پیشرفت شما در حساب ذخیره می‌شود و روی هر دستگاه همراهتان است.', 'Jarayoningiz hisobingizda saqlanadi va har qanday qurilmada siz bilan.', 'Ілгерілеуіңіз аккаунтыңызда сақталады және кез келген құрылғыда бірге.', 'پێشکەوتنت لە هەژمارەکەتدا پاشەکەوت دەکرێت و لەگەڵت دەبێت لە هەر ئامێرێک.', 'Horumaarkaaga akoonkaaga ayaa lagu kaydiyaa oo qalab kasta kula socda.', '你的进度保存在账户中，登录任何设备都会同步。'],
  'qibla.aligned': ['أنت على القبلة', 'You are facing the Qibla', 'Kıbleye dönüksün', 'Vous êtes face à la qibla', 'Du bist zur Qibla ausgerichtet', 'Estás orientado a la alquibla', 'Вы обращены к кибле', 'آپ قبلہ رخ ہیں', 'Anda menghadap kiblat', 'Anda menghadap kiblat', 'আপনি কিবলামুখী', 'رو به قبله هستید', 'Siz qiblaga qaradingiz', 'Сіз қиблаға қарап тұрсыз', 'ڕووت لە قیبلەدایە', 'Waxaad u jeeddaa Qiblada', '你正朝向麦加'],
  'qibla.enableCompass': ['تفعيل البوصلة', 'Enable compass', 'Pusulayı etkinleştir', 'Activer la boussole', 'Kompass aktivieren', 'Activar brújula', 'Включить компас', 'قطب‌نما فعال کریں', 'Aktifkan kompas', 'Dayakan kompas', 'কম্পাস চালু করুন', 'فعال‌سازی قطب‌نما', 'Kompasni yoqish', 'Компасты қосу', 'چالاککردنی قیبلەنما', 'Daar kombaska', '启用指南针'],
};
Object.keys(PAGES).forEach((key) => {
  const vals = PAGES[key];
  ORDER.forEach((code, i) => { if (DICT[code] && vals[i] != null) DICT[code][key] = vals[i]; });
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
  if (s == null && DICT.en) s = DICT.en[key];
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
  try { if (typeof window !== 'undefined' && window.__shamLocalize) window.__shamLocalize(); } catch (e) { /* ignore */ }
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
