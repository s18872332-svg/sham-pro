/* SHAM PRO — native bridge for the Android app (FCM token + reminder settings) */
import * as Prayer from './prayer.js';
import { ADHAN_VOICE_IDS, ADHAN_DEFAULT_VOICE } from './util.js';
import { lang, t } from './i18n.js';

/* بالترتيب الزمني، والشروق معها: البطاقة الموسّعة تعرض الستة، فلا يحسبها التطبيق من عنده */
const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

/* اسم المدينة بلغة الواجهة — الغلاف بيعرضو بالإشعار، فما بينبعت عربي إلا بالعربي.
   cityName هي نفس الدالة اللي بتستعملها الشاشات (بترجع الاسم اللاتيني من داتا المدن). */
let cityName = null;
function displayCity(state) {
  const loc = (state && state.location) || {};
  const name = loc.city || '';
  if (!name) return '';
  if (lang() === 'ar') return name;
  if (cityName) { try { const v = cityName(); if (v) return v; } catch (e) { /* ignore */ } }
  return loc.latin || name;
}

/* سطر صلاة واحد كما يحتاجه التطبيق: الوقت بالدقيقة (مقصوصة لا مقرّبة) وبالثانية وثواني اليوم */
function prayerRow(tt, k) {
  const h = tt[k];
  const pad = (n) => String(n).padStart(2, '0');
  if (h == null) return { key: k, name: Prayer.PRAYER_NAMES[k], label: t('prayer.' + k), hours: null, time: null, exact: null, secondsOfDay: null };
  /* الدقائق من التقريب إلى أقرب ثانية ثم إلى أقرب دقيقة — نفس اللي تشوفه على الشاشة،
     ومن غير خطأ الفاصلة العائمة اللي كان ينقص دقيقة من أرقام جدول ديانت */
  const totalSec = Math.round(h * 3600);
  const hh = Math.floor(totalSec / 3600) % 24;
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  return {
    key: k,
    name: Prayer.PRAYER_NAMES[k],
    label: t('prayer.' + k),
    hours: h,
    time: `${pad(hh)}:${pad(mm)}`,
    exact: `${pad(hh)}:${pad(mm)}:${pad(ss)}`,
    secondsOfDay: totalSec,
  };
}

/* النغمة الاحتياطية العامة: من atTone.fajr (أو preTone.fajr)، وإلا الصوت المحفوظ، وإلا الافتراضي */
function fallbackAdhan(state) {
  const a = (state && state.alerts) || {};
  const pick = (a.atTone && a.atTone.fajr) || (a.preTone && a.preTone.fajr) || '';
  const [v, l] = String(pick).split(':');
  const voice = ADHAN_VOICE_IDS.includes(v)
    ? v
    : (ADHAN_VOICE_IDS.includes(state && state.adhan && state.adhan.voice) ? state.adhan.voice : ADHAN_DEFAULT_VOICE);
  const length = (l === 'short' || l === 'full') ? l : (state && state.adhan && state.adhan.length === 'short' ? 'short' : 'full');
  return { voice, length };
}

export function initBridge(state, save, timesFor, resolveCity) {
  cityName = typeof resolveCity === 'function' ? resolveCity : null;
  const readSettings = () => {
    const now = new Date();
    const tNow = timesFor(now);
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const t2 = timesFor(tomorrow);
    return {
      version: 1,
      /* city = الاسم بلغة الواجهة (الغلاف بيعرضو)، cityAr = العربي الأصلي */
      location: { ...state.location, city: displayCity(state), cityAr: (state.location && state.location.city) || '', cityLatin: (state.location && state.location.latin) || '' },
      method: state.method,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul',
      tzOffset: -now.getTimezoneOffset() / 60,
      /* لغة الواجهة + قوالب نصوص الإشعارات — النيتف بيبني النص منها وقت الإنشاء */
      lang: lang(),
      strings: Object.assign(
        { left: t('time.left') },
        ...PRAYERS.map((k) => ({ ['prayer.' + k]: t('prayer.' + k), [k]: t('prayer.' + k) })),
      ),
      /* أسماء الأوقات الستة بلغة الواجهة بمفتاح الصلاة — الشروق معهم */
      names: PRAYERS.reduce((o, k) => { o[k] = t('prayer.' + k); return o; }, {}),
      reminders: {
        enabled: !!state.notifications.enabled,
        prayers: state.notifications.prayers !== false,
        adhkar: state.notifications.adhkar !== false,
        wird: state.notifications.wird !== false,
        organizer: state.notifications.organizer !== false,
      },
      /* نغمة وقت الصلاة الفعلية هي atTone[fajr]؛ adhan احتياط عام بس */
      adhan: fallbackAdhan(state),
      today: PRAYERS.map((k) => prayerRow(tNow, k)),
      /* غدًا كاملًا وبنفس الشكل، حتى تُبنى تنبيهات الغد من نفس المصدر (جدول ديانت للمدن التركية) */
      tomorrow: PRAYERS.map((k) => prayerRow(t2, k)),
      /* أذكار المساء: ساعة ثابتة (٢١:٠٠) — eveningAfterAsrMin بقي للتوافق فقط،
         واللي بيقرأ الإعدادات لازم يستعمل eveningHour/eveningMinute. */
      adhkar: { morningAfterFajrMin: 45, eveningHour: 21, eveningMinute: 0, eveningMode: 'fixed', eveningAfterAsrMin: 30 },
      wird: { hour: 21, minute: 0 },
    };
  };

  const api = {
    version: 1,
    platform: 'web',
    /** APK calls this once FCM gives it a token */
    registerDeviceToken(token, platform) {
      if (!token || typeof token !== 'string') return false;
      state.device = {
        token,
        platform: platform || 'android',
        registeredAt: Date.now(),
      };
      save();
      document.dispatchEvent(new CustomEvent('shampro:device', { detail: { registered: true } }));
      return true;
    },
    clearDeviceToken() {
      state.device = { token: '', platform: '', registeredAt: 0 };
      save();
      return true;
    },
    hasDeviceToken() {
      return !!(state.device && state.device.token);
    },
    /** what the native scheduler needs: location, method, today's times, which reminders are on */
    getReminderSettings: readSettings,
    /** short form for logging */
    getSummary() {
      return {
        device: !!state.device.token,
        notifications: { ...state.notifications },
        location: state.location.city,
        method: state.method,
      };
    },
    setReminderFlag(name, on) {
      if (!['enabled', 'prayers', 'adhkar', 'wird', 'organizer'].includes(name)) return false;
      state.notifications[name] = !!on;
      save();
      document.dispatchEvent(new CustomEvent('shampro:settings', { detail: { name, on: !!on } }));
      return true;
    },
    openScreen(route) {
      location.hash = route && route.startsWith('#') ? route : '#/' + String(route || '');
      return true;
    },
  };

  /* الجسر الأصلي قد يكون مسجّلًا على window.ShamPro — نضيف واجهتنا فوقه بدل ما نمسحه */
  if (window.ShamPro && typeof window.ShamPro === 'object') {
    Object.keys(api).forEach((k) => { try { window.ShamPro[k] = api[k]; } catch (e) { /* native object */ } });
  } else {
    window.ShamPro = api;
  }
  window.dispatchEvent(new CustomEvent('shampro:ready', { detail: { version: 1 } }));
  document.dispatchEvent(new CustomEvent('shampro:ready', { detail: { version: 1 } }));
  return api;
}
