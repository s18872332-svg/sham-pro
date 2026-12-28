/* SHAM PRO service worker — offline shell + local notifications */
const VERSION = 'shampro-v1.6.210';
const CORE = [
  './',
  'index.html',
  'css/app.css',
  'css/fonts.css',
  'css/screens.css',
  'css/themes.css',
  'js/app.js',
  'js/util.js',
  'js/prayer.js',
  'js/quran.js',
  'js/adhkar.js',
  'js/qibla.js',
  'js/geo.js',
  'js/i18n.js',
  'js/i18n-phrases.js',
  'js/i18n-phrases2.js',
  'js/i18n-fill.js',
    'js/i18n-phrases3.js',
    'js/i18n-fill3.js',
    'js/i18n-native.js',
    'js/langswitch.js',
  'js/i18n-dom.js',
  'js/places.js',
  'js/suncam.js',
  'js/wird.js',
  'js/organizer.js',
  'js/quiz.js',
  'js/shamplay.js',
  'sham-ayah.js',
  'sham-ayah.css',
  'sham-ayah-data.js',
  'js/fasting.js',
  'js/occasions.js',
  'js/studio.js',
  'js/ramadan.js',
  'js/insights.js',
  'js/reminders.js',
    'js/ai.js',
    'js/academy.js',
    'js/account.js',
    'js/privacy.js',
    'js/khatma.js',
    'js/halal.js',
    'js/gratitude.js',
    'js/gratitude-fall.js',
    'js/senior.js',
    'js/mosque.js',
    'css/mosque.css',
    'data/mosques-famous.json',
    'js/three.module.js',
  'js/bridge.js',
  'data/quran.json',
  'data/quran-pages.json',
  'data/adhkar.json',
  'data/quiz.json',
  'data/quiz-i18n.json',
  'assets/hero.jpg',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'assets/fonts/cairo-400-arabic.woff2',
  'assets/fonts/cairo-700-arabic.woff2',
  'assets/fonts/cairo-400-latin.woff2',
  'assets/fonts/cairo-700-latin.woff2',
  'assets/fonts/noto-naskh-arabic-400-arabic.woff2',
  'assets/sfx/sfx-correct.ogg',
  'assets/sfx/sfx-wrong.ogg',
  'assets/sfx/sfx-level.ogg',
  'assets/fonts/amiri-400-arabic.woff2',
  'assets/fonts/amiri-700-arabic.woff2',
  'assets/fonts/amiri-400-latin.woff2',
  'assets/fonts/amiri-700-latin.woff2',
  'assets/fonts/ibm-plex-sans-arabic-400-arabic.woff2',
  'assets/fonts/ibm-plex-sans-arabic-600-arabic.woff2',
];

self.addEventListener('install', (event) => {
  /* بلا skipWaiting: العامل الجديد بيجهّز كاشه وبيضل ناطر،
     وما بياخد السيطرة إلا لمّا تنفتح الصفحة من جديد — فما في إعادة تحميل وسط الاستخدام. */
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(CORE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const NETWORK_FIRST = [/\/js\//, /\/css\//, /\/data\//];

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // never cache third-party APIs (weather)
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).catch(() => caches.match('index.html'))
    );
    return;
  }

  // js/, css/ and data/ are network-first: a deploy is live on the next open,
  // and the cache only answers when the network is unavailable.
  if (NETWORK_FIRST.some((re) => re.test(url.pathname))) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('index.html')))
    );
    return;
  }

  // everything else (fonts, images, icons): cache-first, refreshed in the background
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) {
        fetch(req).then((res) => {
          if (res && res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
        }).catch(() => {});
        return hit;
      }
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return self.clients.openWindow('./');
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'notify') {
    self.registration.showNotification(event.data.title, {
      body: event.data.body,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      dir: 'rtl',
      lang: 'ar',
      tag: event.data.tag,
    });
  }
});
