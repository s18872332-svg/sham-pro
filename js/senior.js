/* SHAM PRO — وضع كبار السن (Senior Mode) — حاوية كاملة
   كل وجهة إلها نسخة كبار السن جوّاته: القرآن، الأذكار، القبلة، المسبحة، الأدعية، الإعدادات.
   ما بيلمس index.html ولا الشريط السفلي: كل شي طبقة فوق التطبيق.
   المواقيت والأسماء من نفس دوال التطبيق (api) — بلا حساب موازٍ.
   الانتقال: دائرة عاجية تتوسّع من مكان الزر (النسخة اللي اختارها صبحي). */
import { toAr, pad2 } from './util.js';
import * as Quran from './quran.js';
import * as Adhkar from './adhkar.js';
import { qiblaBearing } from './prayer.js';

const STYLE_ID = 'seniorModeStyle';
const CSS = `
#seniorMode{position:fixed;inset:0;z-index:900;background:#F5F2E9;color:#17483B;
  font-family:'Cairo',system-ui,sans-serif;display:none;flex-direction:column;overflow:hidden;
  clip-path:circle(0px at 50% 50%)}
#seniorMode.on{display:flex}
#seniorMode.anim{transition:clip-path .62s cubic-bezier(.22,.68,.16,1)}
#seniorMode .num{font-family:'IBM Plex Sans Arabic','Cairo',sans-serif}
#seniorMode .sn-top{display:flex;align-items:flex-start;justify-content:space-between;padding:20px 18px 0;flex:0 0 auto}
#seniorMode .sn-brand{font-size:25px;font-weight:700;letter-spacing:.4px}
#seniorMode .sn-brand small{display:block;font-size:15px;font-weight:600;color:rgba(23,72,59,.55);margin-top:2px}
#seniorMode .sn-exit{height:54px;padding:0 16px;border-radius:16px;background:#fff;border:1.6px solid rgba(23,72,59,.2);
  color:#17483B;font:inherit;font-size:18px;font-weight:700;display:flex;align-items:center;gap:8px}
#seniorMode .sn-scroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 18px 24px}
#seniorMode .sn-card{background:#fff;border-radius:24px;border:1.4px solid rgba(23,72,59,.1);
  box-shadow:0 14px 30px -22px rgba(23,72,59,.55)}
#seniorMode .sn-pray{display:flex;align-items:center;justify-content:space-between;padding:14px 20px}
#seniorMode .sn-pray .l{font-size:18px;font-weight:600;color:rgba(23,72,59,.55)}
#seniorMode .sn-pray .n{font-size:36px;font-weight:700;line-height:1.15}
#seniorMode .sn-pray .r{font-size:19px;font-weight:600;color:#B99A5C;margin-top:2px}
#seniorMode .sn-pray .t{font-size:44px;font-weight:600;letter-spacing:-1px}
#seniorMode .sn-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
#seniorMode .sn-big{height:112px;border-radius:22px;background:#fff;border:1.4px solid rgba(23,72,59,.1);
  box-shadow:0 12px 26px -24px rgba(23,72,59,.6);display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:8px;font:inherit;color:#17483B}
#seniorMode .sn-big .ic{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;
  background:rgba(217,193,139,.26);border:1.4px solid rgba(217,193,139,.7)}
#seniorMode .sn-big .lb{font-size:22px;font-weight:700}
#seniorMode .sn-open{margin-top:12px;width:100%;height:96px;border-radius:26px;border:1.6px solid rgba(217,193,139,.55);
  background:linear-gradient(150deg,#1C5344,#17483B 55%,#123B31);color:#F0E0B8;font:inherit;font-size:33px;
  font-weight:700;display:flex;align-items:center;justify-content:center;gap:14px;
  box-shadow:0 24px 40px -26px rgba(9,40,32,.95)}
#seniorMode .sn-times{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:14px}
#seniorMode .sn-tc{background:#fff;border-radius:18px;border:1.4px solid rgba(23,72,59,.1);padding:12px 4px;text-align:center}
#seniorMode .sn-tc .n{font-size:17px;font-weight:600;color:rgba(23,72,59,.6)}
#seniorMode .sn-tc .v{font-size:24px;font-weight:600;margin-top:2px}
#seniorMode .sn-tc.now{background:#17483B;border-color:#17483B}
#seniorMode .sn-tc.now .n{color:rgba(240,224,184,.85)}
#seniorMode .sn-tc.now .v{color:#F0E0B8}
#seniorMode .sn-sect{margin-top:14px;padding:18px 18px 16px}
#seniorMode .sn-hd{display:flex;align-items:center;justify-content:space-between}
#seniorMode .sn-hd .t{font-size:25px;font-weight:700}
#seniorMode .sn-hd .s{font-size:19px;font-weight:600;color:#B99A5C}
#seniorMode .sn-bar{margin-top:12px;height:14px;border-radius:9px;background:rgba(23,72,59,.12);overflow:hidden}
#seniorMode .sn-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#B99A5C,#F0E0B8)}
#seniorMode .sn-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
#seniorMode .sn-btn{height:78px;border-radius:18px;font:inherit;font-size:20px;font-weight:700;
  display:flex;align-items:center;justify-content:center;gap:8px;border:none;
  padding:0 12px;text-align:center;line-height:1.15;white-space:normal;overflow-wrap:break-word;word-break:break-word}
#seniorMode .sn-btn.solid{background:#17483B;color:#F0E0B8}
#seniorMode .sn-btn.out{background:#fff;color:#17483B;border:1.6px solid rgba(23,72,59,.35)}
#seniorMode .sn-btn[disabled]{opacity:.38}
#seniorMode .sn-gold{height:78px;border-radius:18px;border:none;width:100%;margin-top:14px;font:inherit;
  font-size:24px;font-weight:700;background:linear-gradient(150deg,#E8D3A4,#D9C18B 60%,#C4A874);color:#3A2C12;
  display:flex;align-items:center;justify-content:center;gap:10px}
#seniorMode .sn-tas{display:flex;flex-direction:column;align-items:center;padding:18px}
#seniorMode .sn-tas .circ{width:186px;height:186px;border-radius:50%;display:grid;place-items:center;margin-top:8px;
  background:radial-gradient(circle at 42% 32%,#1F5C4B,#17483B 60%,#10352C);border:3px solid rgba(217,193,139,.8);
  box-shadow:0 20px 36px -22px rgba(9,40,32,.9),inset 0 2px 0 rgba(240,224,184,.25);color:#F0E0B8;font:inherit}
#seniorMode .sn-tas .c{font-size:64px;font-weight:600;line-height:1}
#seniorMode .sn-tas .h{font-size:16px;font-weight:600;color:rgba(240,224,184,.75);margin-top:6px}
#seniorMode .sn-rem{padding:18px 20px;border-right:6px solid #D9C18B}
#seniorMode .sn-rem .t{font-size:18px;font-weight:700;color:#B99A5C}
#seniorMode .sn-rem .x{font-size:22px;font-weight:600;margin-top:4px;line-height:1.5}
#seniorMode .sn-foot{flex:0 0 auto;padding:10px 18px 16px;background:linear-gradient(180deg,rgba(245,242,233,0),#F5F2E9 40%)}
#seniorMode .sn-back{width:100%;height:74px;border-radius:20px;border:none;background:#17483B;color:#F0E0B8;
  font:inherit;font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px}
#seniorMode .sn-empty{font-size:19px;font-weight:600;color:rgba(23,72,59,.55);padding:8px 2px;line-height:1.6}
/* قوائم */
#seniorMode .sn-list{margin-top:12px;overflow:hidden}
#seniorMode .sn-lrow{width:100%;display:flex;align-items:center;gap:14px;padding:16px 18px;background:none;border:none;
  border-bottom:1.2px solid rgba(23,72,59,.08);font:inherit;color:#17483B;text-align:right}
#seniorMode .sn-lrow:last-child{border-bottom:none}
#seniorMode .sn-lrow .n{width:44px;height:44px;flex:0 0 auto;border-radius:14px;display:grid;place-items:center;
  background:rgba(217,193,139,.28);border:1.2px solid rgba(217,193,139,.7);font-size:18px;font-weight:700}
#seniorMode .sn-lrow .t{flex:1;font-size:23px;font-weight:700;line-height:1.35}
#seniorMode .sn-lrow .c{font-size:16px;font-weight:600;color:rgba(23,72,59,.5);flex:0 0 auto}
/* نص */
#seniorMode .sn-q{font-family:'Amiri','Noto Naskh Arabic',serif;line-height:2;margin-top:10px;text-align:center}
#seniorMode .sn-a{font-family:'Amiri','Noto Naskh Arabic',serif;line-height:1.95;margin-top:8px}
#seniorMode[data-fs="big"] .sn-q{font-size:30px}
#seniorMode[data-fs="bigger"] .sn-q{font-size:38px}
#seniorMode[data-fs="huge"] .sn-q{font-size:46px}
#seniorMode[data-fs="big"] .sn-a{font-size:24px}
#seniorMode[data-fs="bigger"] .sn-a{font-size:29px}
#seniorMode[data-fs="huge"] .sn-a{font-size:35px}
#seniorMode .sn-abox{max-height:26vh;overflow-y:auto;-webkit-overflow-scrolling:touch}
#seniorMode .sn-ref{margin-top:12px;font-size:17px;font-weight:600;color:#B99A5C}
#seniorMode .sn-prog{font-size:18px;font-weight:600;color:rgba(23,72,59,.55);text-align:center;margin-top:6px}
/* القبلة */
#seniorMode .sn-qib{display:flex;flex-direction:column;align-items:center;padding:10px 0 4px}
#seniorMode .sn-dial{position:relative;width:260px;height:260px;border-radius:50%;
  background:radial-gradient(circle at 50% 45%,#fff,#F1ECDC 72%,#E7DFC9);
  border:3px solid rgba(23,72,59,.18);box-shadow:0 22px 44px -26px rgba(23,72,59,.7),inset 0 2px 0 #fff}
#seniorMode .sn-dial .card{display:none}
#seniorMode .sn-qib .lbl{font-size:20px;font-weight:700;color:#B99A5C;margin-bottom:8px}
#seniorMode .sn-dial .s{position:absolute;font-size:16px;font-weight:700;color:rgba(23,72,59,.45)}
#seniorMode .sn-dial .n-s{top:26px;left:50%;transform:translateX(-50%)}
#seniorMode .sn-dial .s-s{bottom:26px;left:50%;transform:translateX(-50%)}
#seniorMode .sn-dial .e-s{right:10px;top:50%;transform:translateY(-50%)}
#seniorMode .sn-dial .w-s{left:10px;top:50%;transform:translateY(-50%)}
#seniorMode .sn-needle{position:absolute;inset:0;transition:transform .18s linear}
#seniorMode .sn-needle .bar{position:absolute;left:50%;top:34px;width:8px;height:86px;margin-left:-4px;border-radius:6px;
  background:linear-gradient(180deg,#B99A5C,#17483B)}
#seniorMode .sn-needle .kaaba{position:absolute;left:50%;top:10px;width:30px;height:30px;margin-left:-15px;border-radius:8px;
  background:#17483B;border:2.5px solid #D9C18B;box-shadow:0 6px 14px -6px rgba(9,40,32,.8)}
#seniorMode .sn-needle .hub{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;
  background:#17483B;border:3px solid #F0E0B8}
#seniorMode .sn-deg{font-size:46px;font-weight:600;margin-top:14px}
#seniorMode .sn-city{font-size:20px;font-weight:600;color:rgba(23,72,59,.6);margin-top:2px}
/* إعدادات */
#seniorMode .sn-set{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;
  border-bottom:1.2px solid rgba(23,72,59,.08)}
#seniorMode .sn-set:last-child{border-bottom:none}
#seniorMode .sn-set .t{font-size:22px;font-weight:700}
#seniorMode .sn-set .sub{font-size:15px;font-weight:600;color:rgba(23,72,59,.5);margin-top:2px}
#seniorMode .sn-seg{display:flex;gap:8px}
#seniorMode .sn-seg button{height:52px;min-width:64px;padding:0 14px;border-radius:14px;border:1.6px solid rgba(23,72,59,.22);
  background:#fff;color:#17483B;font:inherit;font-size:18px;font-weight:700}
#seniorMode .sn-seg button.on{background:#17483B;color:#F0E0B8;border-color:#17483B}
#seniorMode .sn-sw{width:72px;height:40px;border-radius:22px;background:rgba(23,72,59,.2);position:relative;border:none;flex:0 0 auto}
#seniorMode .sn-sw.on{background:#17483B}
#seniorMode .sn-sw i{position:absolute;top:4px;right:4px;width:32px;height:32px;border-radius:50%;background:#fff;
  transition:transform .18s ease}
#seniorMode .sn-sw.on i{transform:translateX(-32px);background:#F0E0B8}
/* تأكيد الخروج */
#seniorMode .sn-modal{position:absolute;inset:0;z-index:5;background:rgba(11,33,29,.55);display:none;
  align-items:center;justify-content:center;padding:26px}
#seniorMode .sn-modal.on{display:flex}
#seniorMode .sn-modal-in{width:100%;background:#F5F2E9;border-radius:26px;padding:24px 20px 18px;text-align:center;
  border:1.6px solid rgba(217,193,139,.6);box-shadow:0 30px 60px -30px rgba(0,0,0,.7)}
#seniorMode .sn-modal-in .t{font-size:27px;font-weight:700}
#seniorMode .sn-modal-in .s{font-size:19px;font-weight:600;color:rgba(23,72,59,.62);margin-top:8px;line-height:1.5}
/* دخول متتابع */
#seniorMode .fade{opacity:0}
#seniorMode.in .fade{animation:snFade .42s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes snFade{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
/* عالي التباين */
#seniorMode[data-ct="hi"]{background:#fff;color:#0C2A22}
#seniorMode[data-ct="hi"] .sn-card,#seniorMode[data-ct="hi"] .sn-big,#seniorMode[data-ct="hi"] .sn-tc,
#seniorMode[data-ct="hi"] .sn-list{background:#fff;border-color:rgba(12,42,34,.45);box-shadow:0 10px 24px -22px rgba(0,0,0,.8)}
#seniorMode[data-ct="hi"] .sn-tc.now{background:#0C2A22;border-color:#0C2A22}
#seniorMode[data-ct="hi"] .sn-exit{border-color:rgba(12,42,34,.45)}
.sn-shortcut{margin:14px 0 4px;width:100%;height:58px;border-radius:18px;display:flex;align-items:center;
  justify-content:center;gap:10px;font:inherit;font-size:19px;font-weight:700;color:#F0E0B8;
  background:linear-gradient(150deg,rgba(28,83,68,.95),rgba(16,45,40,.97));
  border:1.4px solid rgba(217,193,139,.55)}
`;

const ICONS = {
  book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H12v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H12v16h6.5c.8 0 1.5-.7 1.5-1.5z"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z"/>',
  compass: '<circle cx="12" cy="12" r="8.4"/><path d="M15.2 8.8l-1.9 4.5-4.5 1.9 1.9-4.5z"/>',
  beads: '<circle cx="12" cy="12" r="3"/><circle cx="6" cy="6.5" r="1.7"/><circle cx="18" cy="6.5" r="1.7"/><circle cx="6" cy="17.5" r="1.7"/><circle cx="18" cy="17.5" r="1.7"/>',
  hands: '<path d="M8 13V5.6a1.8 1.8 0 0 1 3.6 0V12"/><path d="M11.6 12V4.6a1.8 1.8 0 0 1 3.6 0V12"/><path d="M15.2 12V7.2a1.7 1.7 0 0 1 3.4 0V15a6 6 0 0 1-6 6h-1.2a5.6 5.6 0 0 1-4.4-2.2L4 14.6a1.9 1.9 0 0 1 3-2.3l1.2 1.4"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 2.6 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9.5 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9 2 2 0 1 1 0 4 1.7 1.7 0 0 0-1.2 1.5z"/>',
  play: '<path d="M8 5.2v13.6l11-6.8z"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.2"/>',
  sound: '<path d="M4 9.5v5h3l5 4.2V5.3L7 9.5z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.2 6a8.5 8.5 0 0 1 0 12"/>',
  arrow: '<path d="M15 6l6 6-6 6"/><path d="M21 12H8"/>',
  exit: '<path d="M9 6l-6 6 6 6"/><path d="M3 12h13"/><path d="M17 4h3v16h-3"/>',
};
const svg = (k, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ''}</svg>`;

let ctx = null;          /* { state, save, route } */
let api = null;          /* دوال التطبيق: nextPrayer, timesFor, currentPrayerKey, fmtClock, PRAYER_NAMES */
let el = null;
let tick = null;
let stack = ['home'];
let busy = null;         /* نص التحميل */
let qData = null;        /* آخر سورة مقروءة */
let aud = null;
let playing = false;
let heading = null;      /* اتجاه الجهاز بالدرجات */
let compassOn = false;
let confirmOpen = false;

const cur = () => stack[stack.length - 1];
const TITLES = {
  home: 'وضع كبار السن', daily: 'يومي', quran: 'القرآن', reader: 'المصحف',
  adhkar: 'الأذكار', adhkarRead: 'ذكر', qibla: 'القبلة', duas: 'الأدعية',
  tasbih: 'المسبحة', settings: 'الإعدادات',
};

/* ---------------- إعدادات كبار السن (محفوظة) ---------------- */
function S() {
  if (!ctx.state.senior || typeof ctx.state.senior !== 'object') {
    ctx.state.senior = { on: false, fs: 'bigger', contrast: 'hi', vibrate: true, sound: true, q: { s: 1, a: 1 }, ad: { set: 'morning', i: 0 } };
  }
  const s = ctx.state.senior;
  if (!s.q || typeof s.q !== 'object') s.q = { s: 1, a: 1 };
  if (!s.ad || typeof s.ad !== 'object') s.ad = { set: 'morning', i: 0 };
  if (!s.fs) s.fs = 'bigger';
  if (!s.contrast) s.contrast = 'hi';
  if (s.vibrate === undefined) s.vibrate = true;
  if (s.sound === undefined) s.sound = true;
  return s;
}
function saveS() { try { ctx.save(); } catch (e) { /* ignore */ } }
function buzz(ms) { try { if (S().vibrate && navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { /* ignore */ } }

/* ---------------- أدوات ---------------- */
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement('style');
  st.id = STYLE_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}
function countdown() {
  const p = api.nextPrayer();
  const secs = Math.max(0, Math.round((p.at.getTime() - Date.now()) / 1000));
  const hh = Math.floor(secs / 3600); const mm = Math.floor((secs % 3600) / 60); const ss = secs % 60;
  return { text: `${toAr(hh)}:${toAr(pad2(mm))}:${toAr(pad2(ss))}`, key: p.key, hours: p.hours };
}
function wirdInfo() {
  const w = ctx.state.wird || { goal: { type: 'ayat', value: 10 }, days: {} };
  const key = new Date().toISOString().slice(0, 10);
  const day = (w.days && w.days[key]) || {};
  const done = Number(day.ayat || day.value || 0);
  const goal = Number((w.goal && w.goal.value) || 10) || 10;
  return { done: Math.min(done, goal), goal };
}
function adhkarDoneMap() {
  const a = ctx.state.adhkar || { date: '', done: {} };
  const t = todayKey();
  if (a.date !== t) { a.date = t; a.done = {}; ctx.state.adhkar = a; saveS(); }
  if (!a.done || typeof a.done !== 'object') a.done = {};
  return a.done;
}
function adhkarInfo() {
  const done = adhkarDoneMap();
  const sets = Adhkar.sets() || [];
  let d = 0; let t = 0;
  sets.forEach((s) => {
    const items = s.items || [];
    const store = done[s.id] || {};
    t += items.length;
    items.forEach((it, i) => { if ((Number(store[i]) || 0) >= (Number(it.count) || 1)) d += 1; });
  });
  return { done: d, total: t || 0 };
}
function reminderText() {
  const items = (ctx.state.reminders && ctx.state.reminders.items) || [];
  const next = items.filter((r) => r && r.text && r.on !== false)[0];
  return next ? next.text : '';
}
function tasbihCount() { return Number((ctx.state.goals && ctx.state.goals.tasbih) || 0); }
function fsSizes() {
  const fs = S().fs;
  return { q: fs === 'huge' ? 46 : fs === 'big' ? 30 : 38, a: fs === 'huge' ? 35 : fs === 'big' ? 24 : 29 };
}

/* ---------------- أدعية من القرآن (نص حقيقي من ملف المصحف) ---------------- */
const DUA_REFS = [
  [1, 6], [2, 32], [2, 127], [2, 201], [2, 250], [2, 286], [3, 8], [3, 16], [3, 147], [3, 191],
  [3, 193], [7, 23], [7, 47], [7, 126], [10, 85], [12, 101], [14, 40], [14, 41], [18, 10], [20, 25],
  [20, 114], [21, 83], [21, 87], [23, 97], [23, 118], [25, 65], [25, 74], [26, 83], [27, 19], [28, 24],
  [40, 7], [46, 15], [59, 10], [60, 4], [66, 8], [71, 28],
];

/* ---------------- التنقل ---------------- */
function push(v, data) {
  if (data && v === 'reader') qData = data;
  stack.push(v);
  render();
  const s = el && el.querySelector('.sn-scroll');
  if (s) s.scrollTop = 0;
}
function pop() {
  if (confirmOpen) { confirmOpen = false; render(); return; }
  if (stack.length > 1) { stack.pop(); render(); }
  else render();
}
function go(v) { stack = v === 'home' ? ['home'] : ['home', v]; render(); }

/* ---------------- الرسم ---------------- */
function header() {
  return `<div class="sn-top">
    <div class="sn-brand">شام برو<small>${TITLES[cur()] || 'وضع كبار السن'}</small></div>
    <button class="sn-exit" data-act="askExit">${svg('exit', 18)} الوضع العادي</button>
  </div>`;
}
function foot() {
  if (cur() === 'home') return '';
  return `<div class="sn-foot"><button class="sn-back" data-act="back">${svg('arrow', 24)} رجوع</button></div>`;
}
function shell(inner, opts) {
  const o = opts || {};
  return `${header()}<div class="sn-scroll">${inner}</div>${o.noFoot ? '' : foot()}${confirmHtml()}`;
}
function confirmHtml() {
  return `<div class="sn-modal${confirmOpen ? ' on' : ''}">
    <div class="sn-modal-in">
      <div class="t">بترجع للوضع العادي؟</div>
      <div class="s">وضع كبار السن بينسكّر وبتشوف التطبيق العادي بكل تفاصيله.</div>
      <div class="sn-row">
        <button class="sn-btn out" data-act="cancelExit">لأ، خلّيني</button>
        <button class="sn-btn solid" data-act="doExit">إي، الوضع العادي</button>
      </div>
    </div>
  </div>`;
}

function viewHome() {
  const cd = countdown();
  const names = api.PRAYER_NAMES;
  let i = 0;
  const card = (act, ic, lb, extra) => {
    const d = 0.06 * (i++);
    return `<button class="sn-big fade" style="animation-delay:${d}s" data-act="${act}"${extra || ''}>
      <span class="ic">${svg(ic, 28)}</span><span class="lb">${lb}</span></button>`;
  };
  return shell(`
    <div class="sn-card sn-pray fade" style="animation-delay:0s">
      <div><div class="l">الصلاة القادمة</div><div class="n">${names[cd.key]}</div>
      <div class="r num" id="snCd">باقي ${cd.text}</div></div>
      <div class="t num">${api.fmtClock(cd.hours)}</div>
    </div>
    <div class="sn-grid">
      ${card('goQuran', 'book', 'القرآن')}
      ${card('goAdhkarMorning', 'sun', 'أذكار الصباح')}
      ${card('goAdhkarEvening', 'moon', 'أذكار المساء')}
      ${card('goQibla', 'compass', 'القبلة')}
      ${card('goTasbih', 'beads', 'المسبحة')}
      ${card('goDuas', 'hands', 'الأدعية')}
      ${card('goSettings', 'gear', 'الإعدادات', ' style="grid-column:1 / -1;height:80px;flex-direction:row;gap:12px;animation-delay:.36s"')}
    </div>
    <button class="sn-open fade" style="animation-delay:.42s" data-act="goDaily">${svg('sun', 32)} افتح يومي</button>
  `);
}

function viewDaily() {
  const cd = countdown();
  const times = api.timesFor(new Date());
  const c = api.currentPrayerKey();
  const names = api.PRAYER_NAMES;
  const rows = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const w = wirdInfo();
  const a = adhkarInfo();
  const rem = reminderText();
  const timesHtml = rows.map((k) => `
    <div class="sn-tc${k === c ? ' now' : ''}"><div class="n">${names[k]}</div>
    <div class="v num">${api.fmtClock(times[k])}</div></div>`).join('');
  return shell(`
    <div class="sn-card sn-pray">
      <div><div class="l">الصلاة القادمة</div><div class="n" id="snNextName">${names[cd.key]}</div>
      <div class="r num" id="snCd">باقي ${cd.text}</div></div>
      <div class="t num">${api.fmtClock(cd.hours)}</div>
    </div>
    <div class="sn-times">${timesHtml}</div>
    <div class="sn-card sn-sect">
      <div class="sn-hd"><div class="t">وردي اليوم</div><div class="s num">${toAr(w.done)} من ${toAr(w.goal)}</div></div>
      <div class="sn-bar"><i style="width:${Math.round((w.done / w.goal) * 100)}%"></i></div>
      <div class="sn-row">
        <button class="sn-btn solid" data-act="goQuran">متابعة القراءة</button>
        <button class="sn-btn out" data-act="goQuranPlay">${svg('play', 20)} تشغيل التلاوة</button>
      </div>
    </div>
    <div class="sn-card sn-sect">
      <div class="sn-hd"><div class="t">أذكار اليوم</div><div class="s num">${toAr(a.done)} من ${toAr(a.total)}</div></div>
      <button class="sn-gold" data-act="adhkarNext">تم — الذكر التالي</button>
    </div>
    <div class="sn-card sn-tas">
      <div class="sn-hd" style="width:100%"><div class="t">المسبحة</div><div class="s num" id="snTasN">${toAr(tasbihCount())}</div></div>
      <button class="circ" data-act="tasbihTap"><span style="text-align:center"><span class="c num" id="snTasBig">${toAr(tasbihCount())}</span><span class="h" style="display:block">اضغط للتسبيح</span></span></button>
    </div>
    ${rem ? `<div class="sn-card sn-rem"><div class="t">تذكير اليوم</div><div class="x">${rem}</div></div>` : ''}
    <button class="sn-gold" data-act="listen">${svg('sound', 26)} استمع لي</button>
  `);
}

/* ---- القرآن: قائمة السور ---- */
function viewQuran() {
  if (!Quran.isLoaded()) {
    Quran.ensure().then(() => { if (cur() === 'quran') render(); }).catch(() => { busy = 'ما قدرنا نحمّل المصحف — جرّب كمان مرة'; render(); });
    return shell(`<div class="sn-empty">عم نحمّل المصحف…</div>`);
  }
  const s = S();
  const last = s.q || { s: 1, a: 1 };
  let rows = '';
  for (let n = 1; n <= 114; n++) {
    rows += `<button class="sn-lrow" data-act="openSurah" data-n="${n}">
      <span class="n num">${toAr(n)}</span>
      <span class="t">${Quran.nameOf(n)}</span>
      <span class="c num">${toAr(Quran.ayahTotal(n))} آية</span></button>`;
  }
  return shell(`
    <button class="sn-gold" style="margin-top:0" data-act="resume">${svg('book', 24)} متابعة القراءة — ${Quran.nameOf(last.s)} · آية ${toAr(last.a)}</button>
    <div class="sn-card sn-list">${rows}</div>
  `);
}

/* ---- القرآن: القارئ ---- */
function viewReader() {
  if (!qData || !Quran.isLoaded()) { go('quran'); return shell(''); }
  const s = qData.s;
  const total = Quran.ayahTotal(s);
  const list = Quran.ayahsOf(s);
  const a = Math.max(1, Math.min(total, qData.a));
  const text = (list[a - 1] || {}).text || '';
  const sz = fsSizes();
  return shell(`
    <div class="sn-card sn-sect">
      <div class="sn-hd"><div class="t">${Quran.nameOf(s)}</div>
        <div class="s num">آية ${toAr(a)} من ${toAr(total)}</div></div>
      <div class="sn-q" style="font-size:${sz.q}px">${text}</div>
    </div>
    <button class="sn-gold" data-act="togglePlay">${svg(playing ? 'stop' : 'play', 24)} ${playing ? 'إيقاف التلاوة' : 'تشغيل التلاوة'}</button>
    <div class="sn-row">
      <button class="sn-btn out" data-act="prevAyah"${a <= 1 ? ' disabled' : ''}>السابق</button>
      <button class="sn-btn solid" data-act="nextAyah"${a >= total ? ' disabled' : ''}>التالي</button>
    </div>
    <div class="sn-prog">${Quran.reciterLabel()} · بيتحفظ آخر موضع تلقائيًا</div>
  `);
}

/* ---- الأذكار ---- */
function viewAdhkar() {
  if (!Adhkar.sets().length) {
    Adhkar.ensure().then(() => { if (cur() === 'adhkar') render(); }).catch(() => { busy = 'ما قدرنا نحمّل الأذكار'; render(); });
    return shell(`<div class="sn-empty">عم نحمّل الأذكار…</div>`);
  }
  const done = adhkarDoneMap();
  const rows = Adhkar.sets().map((set) => {
    const items = set.items || [];
    const store = done[set.id] || {};
    const c = items.reduce((n, it, i) => n + ((Number(store[i]) || 0) >= (Number(it.count) || 1) ? 1 : 0), 0);
    return `<button class="sn-lrow" data-act="openSet" data-set="${set.id}">
      <span class="n">${svg(set.id === 'morning' ? 'sun' : set.id === 'evening' ? 'moon' : 'beads', 22)}</span>
      <span class="t">${set.title || ''}</span>
      <span class="c num">${toAr(c)} من ${toAr(items.length)}</span></button>`;
  }).join('');
  return shell(`<div class="sn-card sn-list">${rows}</div>`);
}

function adhkarSet() {
  const sets = Adhkar.sets() || [];
  return sets.find((x) => x.id === S().ad.set) || sets[0] || null;
}
function viewAdhkarRead() {
  const set = adhkarSet();
  if (!set) { go('adhkar'); return shell(''); }
  const items = set.items || [];
  const idx = Math.max(0, Math.min(items.length - 1, Number(S().ad.i) || 0));
  const it = items[idx] || {};
  const done = adhkarDoneMap();
  const store = done[set.id] || (done[set.id] = {});
  const target = Number(it.count) || 1;
  const count = Math.min(Number(store[idx]) || 0, target);
  const sz = fsSizes();
  return shell(`
    <div class="sn-hd" style="padding:0 2px"><div class="t" style="font-size:24px">${set.title || ''}</div>
      <div class="s num">${toAr(idx + 1)} من ${toAr(items.length)}</div></div>
    <div class="sn-card sn-sect">
      <div class="sn-a sn-abox" style="font-size:${sz.a}px">${it.text || ''}</div>
      ${it.ref ? `<div class="sn-ref">${it.ref}</div>` : ''}
    </div>
    <div class="sn-card sn-tas" style="margin-top:12px;padding:14px">
      <div class="sn-hd" style="width:100%"><div class="t">التكرار</div>
        <div class="s num" id="snAdhN">${toAr(count)} من ${toAr(target)}</div></div>
      <button class="circ" style="width:148px;height:148px" data-act="adhTap"><span style="text-align:center">
        <span class="c num" style="font-size:52px" id="snAdhBig">${toAr(count)}</span>
        <span class="h" style="display:block">اضغط للعدّ</span></span></button>
    </div>
    <button class="sn-gold" data-act="adhNext">تم — الذكر التالي</button>
  `);
}

/* ---- القبلة ---- */
function viewQibla() {
  const loc = ctx.state.location || {};
  const bearing = qiblaBearing(Number(loc.lat) || 21.4, Number(loc.lng) || 39.8);
  const rot = heading === null ? bearing : (bearing - heading);
  return shell(`
    <div class="sn-qib">
      <div class="lbl">القبلة</div>
      <div class="sn-dial">
        <div class="s n-s">ش</div><div class="s s-s">ج</div><div class="s e-s">ق</div><div class="s w-s">غ</div>
        <div class="sn-needle" id="snNeedle" style="transform:rotate(${rot}deg)">
          <div class="bar"></div><div class="kaaba"></div><div class="hub"></div>
        </div>
      </div>
      <div class="sn-deg num">${toAr(Math.round(bearing))}°</div>
      <div class="sn-city">${loc.city || 'موقعك'}${loc.country ? ' — ' + loc.country : ''}</div>
      <button class="sn-gold" data-act="compass">${compassOn ? 'البوصلة شغّالة — وجّه الجهاز' : 'فعّل البوصلة'}</button>
      <div class="sn-empty" style="text-align:center;margin-top:10px">${heading === null ? 'لما تفتح البوصلة، وجّه الجهاز وبيتحرّك السهم عالقبلة.' : `اتجاه الجهاز ${toAr(Math.round(heading))}°`}</div>
    </div>
  `);
}

/* ---- الأدعية ---- */
function viewDuas() {
  if (!Quran.isLoaded()) {
    Quran.ensure().then(() => { if (cur() === 'duas') render(); }).catch(() => { busy = 'ما قدرنا نحمّل الأدعية'; render(); });
    return shell(`<div class="sn-empty">عم نحمّل الأدعية…</div>`);
  }
  const sz = fsSizes();
  const cards = DUA_REFS.map(([s, a]) => {
    const list = Quran.ayahsOf(s);
    const t = (list[a - 1] || {}).text;
    if (!t) return '';
    return `<div class="sn-card sn-sect">
      <div class="sn-a" style="font-size:${sz.a}px">${t}</div>
      <div class="sn-ref">${Quran.nameOf(s)} — آية ${toAr(a)}</div>
    </div>`;
  }).join('');
  return shell(`<div class="sn-empty" style="margin-bottom:4px">أدعية من القرآن الكريم</div>${cards}`);
}

/* ---- المسبحة ---- */
function viewTasbih() {
  return shell(`
    <div class="sn-card sn-tas">
      <div class="sn-hd" style="width:100%"><div class="t">المسبحة</div><div class="s num" id="snTasN">${toAr(tasbihCount())}</div></div>
      <button class="circ" data-act="tasbihTap"><span style="text-align:center">
        <span class="c num" id="snTasBig">${toAr(tasbihCount())}</span>
        <span class="h" style="display:block">اضغط للتسبيح</span></span></button>
    </div>
    <button class="sn-gold" data-act="tasbihReset">صفّر العدّاد</button>
  `);
}

/* ---- إعدادات كبار السن ---- */
function viewSettings() {
  const s = S();
  const seg = (key, vals) => `<div class="sn-seg">${vals.map(([v, lb]) =>
    `<button data-act="set" data-k="${key}" data-v="${v}" class="${s[key] === v ? 'on' : ''}">${lb}</button>`).join('')}</div>`;
  return shell(`
    <div class="sn-card">
      <div class="sn-set"><div><div class="t">حجم الخط</div><div class="sub">خط المصحف والأذكار</div></div>
        ${seg('fs', [['big', 'كبير'], ['bigger', 'أكبر'], ['huge', 'ضخم']])}</div>
      <div class="sn-set"><div><div class="t">التباين</div><div class="sub">أوضح للقراءة</div></div>
        ${seg('contrast', [['hi', 'عالي'], ['normal', 'عادي']])}</div>
      <div class="sn-set"><div><div class="t">الاهتزاز</div><div class="sub">عند كل ضغطة</div></div>
        <button class="sn-sw${s.vibrate ? ' on' : ''}" data-act="toggle" data-k="vibrate"><i></i></button></div>
      <div class="sn-set"><div><div class="t">الأصوات</div><div class="sub">«استمع لي» والتلاوة</div></div>
        <button class="sn-sw${s.sound ? ' on' : ''}" data-act="toggle" data-k="sound"><i></i></button></div>
    </div>
    <div class="sn-card" style="margin-top:14px">
      <div class="sn-set"><div><div class="t">الوضع العادي</div><div class="sub">رجوع للتطبيق بكل تفاصيله</div></div>
        <button class="sn-btn out" style="height:60px;padding:0 18px" data-act="askExit">${svg('exit', 20)} رجوع</button></div>
    </div>
    <div class="sn-empty" style="margin-top:14px">وضع كبار السن محفوظ — لما تفتح التطبيق بيفتح على هالشاشة.</div>
  `);
}

function render() {
  if (!el) return;
  el.dataset.fs = S().fs;
  el.dataset.ct = S().contrast === 'hi' ? 'hi' : 'normal';
  let html = '';
  const v = cur();
  if (v === 'home') html = viewHome();
  else if (v === 'daily') html = viewDaily();
  else if (v === 'quran') html = viewQuran();
  else if (v === 'reader') html = viewReader();
  else if (v === 'adhkar') html = viewAdhkar();
  else if (v === 'adhkarRead') html = viewAdhkarRead();
  else if (v === 'qibla') html = viewQibla();
  else if (v === 'duas') html = viewDuas();
  else if (v === 'tasbih') html = viewTasbih();
  else if (v === 'settings') html = viewSettings();
  else html = viewHome();
  el.innerHTML = html;
}

/* ---------------- الأحداث ---------------- */
function tapHandlers() {
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || !el.contains(t)) return;
    const act = t.dataset.act;
    buzz(10);
    switch (act) {
      case 'askExit': confirmOpen = true; render(); break;
      case 'cancelExit': confirmOpen = false; render(); break;
      case 'doExit': confirmOpen = false; setMode(false); break;
      case 'back': pop(); break;
      case 'goDaily': push('daily'); break;
      case 'goQuran': push('quran'); break;
      case 'goQuranPlay': { push('quran'); push('reader', { s: S().q.s, a: S().q.a }); togglePlay(true); break; }
      case 'goAdhkarMorning': { S().ad = { set: 'morning', i: 0 }; saveS(); push('adhkarRead'); break; }
      case 'goAdhkarEvening': { S().ad = { set: 'evening', i: 0 }; saveS(); push('adhkarRead'); break; }
      case 'goQibla': push('qibla'); break;
      case 'goTasbih': push('tasbih'); break;
      case 'goDuas': push('duas'); break;
      case 'goSettings': push('settings'); break;
      case 'openSurah': {
        const n = Number(t.dataset.n);
        const a = (S().q.s === n) ? S().q.a : 1;
        qData = { s: n, a };
        stack.push('reader');
        render();
        const sc = el.querySelector('.sn-scroll'); if (sc) sc.scrollTop = 0;
        break;
      }
      case 'resume': push('reader', { s: S().q.s, a: S().q.a }); break;
      case 'prevAyah': stepAyah(-1); break;
      case 'nextAyah': stepAyah(1); break;
      case 'togglePlay': togglePlay(); break;
      case 'openSet': { S().ad = { set: t.dataset.set, i: 0 }; saveS(); push('adhkarRead'); break; }
      case 'adhkarNext': nextDhikr(); break;
      case 'adhTap': adhkarTap(); break;
      case 'adhNext': nextDhikr(true); break;
      case 'tasbihTap': tasbihTap(); break;
      case 'tasbihReset': ctx.state.goals.tasbih = 0; saveS(); render(); break;
      case 'listen': speakVisible(); break;
      case 'compass': enableCompass(); break;
      case 'set': { S()[t.dataset.k] = t.dataset.v; saveS(); render(); break; }
      case 'toggle': { const k = t.dataset.k; S()[k] = !S()[k]; saveS(); render(); break; }
      default: break;
    }
  });
  el.addEventListener('click', (e) => {
    const m = el.querySelector('.sn-modal');
    if (m && m.classList.contains('on') && e.target === m) { confirmOpen = false; render(); }
  });
}

/* ---------------- المصحف ---------------- */
function stepAyah(dir) {
  if (!qData) return;
  const total = Quran.ayahTotal(qData.s);
  const a = Math.max(1, Math.min(total, qData.a + dir));
  if (a === qData.a) return;
  qData = { s: qData.s, a };
  S().q = { s: qData.s, a };
  saveS();
  render();
  if (playing) playCurrent();
}
function ensureAud() {
  if (aud) return aud;
  aud = document.createElement('audio');
  aud.preload = 'none';
  aud.setAttribute('playsinline', '');
  aud.addEventListener('ended', () => {
    if (!playing) return;
    const total = Quran.ayahTotal(qData.s);
    if (qData.a >= total) { playing = false; render(); return; }
    qData = { s: qData.s, a: qData.a + 1 };
    S().q = { s: qData.s, a: qData.a };
    saveS();
    render();
    playCurrent();
  });
  aud.addEventListener('error', () => { playing = false; render(); });
  document.body.appendChild(aud);
  return aud;
}
function playCurrent() {
  if (!qData) return;
  if (!S().sound) { playing = false; render(); return; }
  try {
    if (navigator.onLine === false) { playing = false; render(); return; }
    const a = ensureAud();
    a.src = Quran.audioUrl(qData.s, qData.a);
    a.play().catch(() => { playing = false; render(); });
    playing = true;
  } catch (e) { playing = false; }
}
function togglePlay(force) {
  if (!qData) return;
  const want = force === true ? true : !playing;
  if (!want) { try { if (aud) { aud.pause(); } } catch (e) { /* ignore */ } playing = false; render(); return; }
  playing = true;
  render();
  playCurrent();
}
function stopAudio() {
  playing = false;
  try { if (aud) { aud.pause(); aud.removeAttribute('src'); } } catch (e) { /* ignore */ }
}

/* ---------------- الأذكار ---------------- */
function adhkarTap() {
  const set = adhkarSet();
  if (!set) return;
  const items = set.items || [];
  const idx = Math.max(0, Math.min(items.length - 1, Number(S().ad.i) || 0));
  const target = Number(items[idx].count) || 1;
  const done = adhkarDoneMap();
  const store = done[set.id] || (done[set.id] = {});
  const n = Math.min(target, (Number(store[idx]) || 0) + 1);
  store[idx] = n;
  saveS();
  const big = el.querySelector('#snAdhBig'); if (big) big.textContent = toAr(n);
  const sm = el.querySelector('#snAdhN'); if (sm) sm.textContent = `${toAr(n)} من ${toAr(target)}`;
}
function nextDhikr(force) {
  const set = adhkarSet();
  if (!set) return;
  const items = set.items || [];
  const idx = Math.max(0, Math.min(items.length - 1, Number(S().ad.i) || 0));
  const target = Number(items[idx].count) || 1;
  const done = adhkarDoneMap();
  const store = done[set.id] || (done[set.id] = {});
  if (force || (Number(store[idx]) || 0) < target) store[idx] = target;
  saveS();
  if (idx + 1 >= items.length) { stack = ['home', 'adhkar']; render(); return; }
  S().ad.i = idx + 1;
  saveS();
  render();
  const sc = el.querySelector('.sn-scroll'); if (sc) sc.scrollTop = 0;
}

/* ---------------- المسبحة ---------------- */
function tasbihTap() {
  ctx.state.goals = ctx.state.goals || { date: '', prayers: {}, tasbih: 0, quran: false };
  ctx.state.goals.tasbih = (Number(ctx.state.goals.tasbih) || 0) + 1;
  saveS();
  const n = toAr(ctx.state.goals.tasbih);
  const big = el.querySelector('#snTasBig'); if (big) big.textContent = n;
  const sm = el.querySelector('#snTasN'); if (sm) sm.textContent = n;
  buzz(14);
}

/* ---------------- الاستماع ---------------- */
function speakVisible() {
  if (!S().sound) return;
  if (!('speechSynthesis' in window)) return;
  const cd = countdown();
  const times = api.timesFor(new Date());
  const rows = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const parts = [
    `الصلاة القادمة ${api.PRAYER_NAMES[cd.key]} الساعة ${api.fmtClock(cd.hours)}`,
    `باقي ${cd.text.split(':').map((x) => toAr(x)).join(' و ')}`,
    ...rows.map((k) => `${api.PRAYER_NAMES[k]} ${api.fmtClock(times[k])}`),
  ];
  const u = new SpeechSynthesisUtterance(parts.join('. '));
  u.lang = 'ar-SA';
  u.rate = 0.85;
  try { speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* ignore */ }
}

/* ---------------- القبلة: البوصلة ---------------- */
function onOrient(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
  else if (typeof e.alpha === 'number') h = 360 - e.alpha;
  if (h === null) return;
  heading = ((h % 360) + 360) % 360;
  const needle = el && el.querySelector('#snNeedle');
  if (needle && cur() === 'qibla') {
    const loc = ctx.state.location || {};
    const bearing = qiblaBearing(Number(loc.lat) || 21.4, Number(loc.lng) || 39.8);
    needle.style.transform = `rotate(${bearing - heading}deg)`;
    const city = el.querySelector('.sn-city');
    if (city) city.textContent = `${loc.city || 'موقعك'}${loc.country ? ' — ' + loc.country : ''}`;
  }
}
function enableCompass() {
  compassOn = true;
  const go2 = () => {
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    render();
  };
  try {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then((r) => { if (r === 'granted') go2(); else { compassOn = false; render(); } }).catch(() => { compassOn = false; render(); });
    } else go2();
  } catch (e) { compassOn = false; render(); }
}

/* ---------------- التبديل ---------------- */
function setMode(on, silent, origin) {
  injectStyle();
  if (!el) {
    el = document.createElement('div');
    el.id = 'seniorMode';
    document.body.appendChild(el);
    tapHandlers();
  }
  const s = S();
  s.on = !!on;
  ctx.state.seniorMode = !!on;
  if (!silent) saveS();

  if (on) {
    stack = ['home'];
    confirmOpen = false;
    render();
    const x = origin && Number.isFinite(origin.x) ? origin.x : window.innerWidth / 2;
    const y = origin && Number.isFinite(origin.y) ? origin.y : window.innerHeight / 2;
    const R = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 40;
    el.classList.remove('anim', 'in');
    el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    el.classList.add('on');
    void el.offsetWidth;
    if (silent) {
      el.style.clipPath = 'none';
      el.classList.add('in');
    } else {
      el.classList.add('anim');
      el.style.clipPath = `circle(${Math.round(R)}px at ${x}px ${y}px)`;
      const done = () => { el.classList.add('in'); el.removeEventListener('transitionend', done); };
      el.addEventListener('transitionend', done);
      setTimeout(done, 700);
    }
    startTick();
  } else {
    stopAudio();
    clearInterval(tick);
    tick = null;
    const btn = el.querySelector('.sn-exit') || el.querySelector('.sn-back');
    const r = btn ? btn.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : window.innerWidth - 80;
    const y = r ? r.top + r.height / 2 : 46;
    el.classList.remove('in');
    el.classList.add('anim');
    el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    const hide = () => {
      el.classList.remove('on', 'anim');
      el.style.clipPath = 'circle(0px at 50% 50%)';
      el.innerHTML = '';
      el.removeEventListener('transitionend', hide);
    };
    el.addEventListener('transitionend', hide);
    setTimeout(hide, 700);
    /* الواجهة العادية ترجع للرئيسية */
    try { if (ctx.route) ctx.route('#/'); } catch (e) { /* ignore */ }
  }
}

function startTick() {
  clearInterval(tick);
  tick = setInterval(() => {
    if (!el || !el.classList.contains('on')) return;
    const cd = countdown();
    const r = el.querySelector('#snCd');
    if (r) r.textContent = `باقي ${cd.text}`;
    const n = el.querySelector('#snNextName');
    if (n) n.textContent = api.PRAYER_NAMES[cd.key];
  }, 1000);
}

export function isOn() { return !!(el && el.classList.contains('on')); }

/* هل الرجوع بيمشي جوّا الحاوية؟ على الرئيسية المبسّطة لأ — التطبيق بيطلع متل أي تطبيق عادي */
export function canBack() { return isOn() && (confirmOpen || stack.length > 1); }

/* زر الرجوع تبع الأندرويد: خطوة خطوة جوّا الحاوية، وعلى الرئيسية المبسّطة بيطلع من التطبيق بلا حوار */
export function back() {
  if (!isOn()) return false;
  if (confirmOpen) { confirmOpen = false; render(); return true; }
  if (stack.length > 1) { pop(); return true; }
  return false;
}

export function boot(state, save, route, appApi) {
  ctx = { state, save, route };
  api = appApi;
  injectStyle();
  if (state.senior && state.senior.on) setMode(true, true);
  else if (state.seniorMode) setMode(true, true);
}

export function open(state, save, route, appApi, origin) {
  ctx = { state, save, route };
  api = appApi;
  setMode(true, false, origin);
}
