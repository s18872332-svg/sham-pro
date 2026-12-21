/* SHAM PRO — native bridge for the Android app (FCM token + reminder settings) */
import * as Prayer from './prayer.js';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function initBridge(state, save, timesFor) {
  const readSettings = () => {
    const now = new Date();
    const t = timesFor(now);
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const t2 = timesFor(tomorrow);
    return {
      version: 1,
      location: { ...state.location },
      method: state.method,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul',
      tzOffset: -now.getTimezoneOffset() / 60,
      reminders: {
        enabled: !!state.notifications.enabled,
        prayers: state.notifications.prayers !== false,
        adhkar: state.notifications.adhkar !== false,
        wird: state.notifications.wird !== false,
        organizer: state.notifications.organizer !== false,
      },
      today: PRAYERS.map((k) => ({
        key: k,
        name: Prayer.PRAYER_NAMES[k],
        hours: t[k],
        /* الدقائق تُقصّ لا تُقرّب: الوقت المدفوع للتطبيق ما بيسبق الوقت الحقيقي أبدًا */
        time: t[k] == null ? null : `${String(Math.floor(t[k])).padStart(2, '0')}:${String(Math.floor((t[k] % 1) * 60)).padStart(2, '0')}`,
        exact: t[k] == null ? null : `${String(Math.floor(t[k])).padStart(2, '0')}:${String(Math.floor((t[k] % 1) * 60)).padStart(2, '0')}:${String(Math.floor((((t[k] % 1) * 60) % 1) * 60)).padStart(2, '0')}`,
        secondsOfDay: t[k] == null ? null : Math.floor(t[k] * 3600),
      })),
      tomorrow: { fajr: t2.fajr },
      adhkar: { morningAfterFajrMin: 45, eveningAfterAsrMin: 30 },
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

  window.ShamPro = api;
  window.dispatchEvent(new CustomEvent('shampro:ready', { detail: { version: 1 } }));
  document.dispatchEvent(new CustomEvent('shampro:ready', { detail: { version: 1 } }));
  return api;
}
