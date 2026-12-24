/* SHAM PRO — وضع كبار السن (Senior Mode)
   شاشة كاملة مستقلة: خطوط ضخمة، أزرار كبيرة، تباين قوي.
   ما بيلمس index.html ولا الشريط السفلي: كل شي طبقة فوق التطبيق.
   المواقيت والأسماء من نفس دوال التطبيق (api) — بلا حساب موازٍ. */
import { toAr, pad2 } from './util.js';

const STYLE_ID = 'seniorModeStyle';
const CSS = `
#seniorMode{position:fixed;inset:0;z-index:900;background:#F5F2E9;color:#17483B;
  font-family:'Cairo',system-ui,sans-serif;display:none;flex-direction:column;overflow:hidden}
#seniorMode.on{display:flex}
#seniorMode .num{font-family:'IBM Plex Sans Arabic','Cairo',sans-serif}
#seniorMode .sn-top{display:flex;align-items:flex-start;justify-content:space-between;padding:22px 20px 0}
#seniorMode .sn-brand{font-size:26px;font-weight:700;letter-spacing:.4px}
#seniorMode .sn-brand small{display:block;font-size:15px;font-weight:600;color:rgba(23,72,59,.55);margin-top:2px}
#seniorMode .sn-exit{height:54px;padding:0 16px;border-radius:16px;background:#fff;border:1.6px solid rgba(23,72,59,.2);
  color:#17483B;font:inherit;font-size:18px;font-weight:700;display:flex;align-items:center;gap:8px}
#seniorMode .sn-scroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 18px 24px}
#seniorMode .sn-card{background:#fff;border-radius:24px;border:1.4px solid rgba(23,72,59,.1);
  box-shadow:0 14px 30px -22px rgba(23,72,59,.55)}
#seniorMode .sn-pray{display:flex;align-items:center;justify-content:space-between;padding:14px 20px}
#seniorMode .sn-pray .l{font-size:18px;font-weight:600;color:rgba(23,72,59,.55)}
#seniorMode .sn-pray .n{font-size:36px;font-weight:700;line-height:1.15}
#seniorMode .sn-pray .r{font-size:19px;font-weight:600;color:#B99A5C;margin-top:2px}
#seniorMode .sn-pray .t{font-size:46px;font-weight:600;letter-spacing:-1px}
#seniorMode .sn-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
#seniorMode .sn-big{height:112px;border-radius:22px;background:#fff;border:1.4px solid rgba(23,72,59,.1);
  box-shadow:0 12px 26px -24px rgba(23,72,59,.6);display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:8px;font:inherit;color:#17483B}
#seniorMode .sn-big .ic{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;
  background:rgba(217,193,139,.26);border:1.4px solid rgba(217,193,139,.7)}
#seniorMode .sn-big .lb{font-size:23px;font-weight:700}
#seniorMode .sn-open{margin-top:12px;width:100%;height:96px;border-radius:26px;border:1.6px solid rgba(217,193,139,.55);
  background:linear-gradient(150deg,#1C5344,#17483B 55%,#123B31);color:#F0E0B8;font:inherit;font-size:34px;
  font-weight:700;display:flex;align-items:center;justify-content:center;gap:14px;
  box-shadow:0 24px 40px -26px rgba(9,40,32,.95)}
#seniorMode .sn-times{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:14px}
#seniorMode .sn-tc{background:#fff;border-radius:18px;border:1.4px solid rgba(23,72,59,.1);padding:12px 4px;text-align:center}
#seniorMode .sn-tc .n{font-size:17px;font-weight:600;color:rgba(23,72,59,.6)}
#seniorMode .sn-tc .v{font-size:24px;font-weight:600;margin-top:2px}
#seniorMode .sn-tc.now{background:#17483B;border-color:#17483B}
#seniorMode .sn-tc.now .n{color:rgba(240,224,184,.85)}
#seniorMode .sn-tc.now .v{color:#F0E0B8}
#seniorMode .sn-sect{margin-top:16px;padding:20px 20px 18px}
#seniorMode .sn-hd{display:flex;align-items:center;justify-content:space-between}
#seniorMode .sn-hd .t{font-size:26px;font-weight:700}
#seniorMode .sn-hd .s{font-size:20px;font-weight:600;color:#B99A5C}
#seniorMode .sn-bar{margin-top:12px;height:14px;border-radius:9px;background:rgba(23,72,59,.12);overflow:hidden}
#seniorMode .sn-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#B99A5C,#F0E0B8)}
#seniorMode .sn-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
#seniorMode .sn-btn{height:78px;border-radius:18px;font:inherit;font-size:20px;white-space:nowrap;font-weight:700;
  display:flex;align-items:center;justify-content:center;gap:8px}
#seniorMode .sn-btn.solid{background:#17483B;color:#F0E0B8;border:none}
#seniorMode .sn-btn.out{background:#fff;color:#17483B;border:1.6px solid rgba(23,72,59,.35)}
#seniorMode .sn-gold{height:78px;border-radius:18px;border:none;width:100%;margin-top:14px;font:inherit;
  font-size:25px;font-weight:700;background:linear-gradient(150deg,#E8D3A4,#D9C18B 60%,#C4A874);color:#3A2C12;
  display:flex;align-items:center;justify-content:center;gap:10px}
#seniorMode .sn-tas{display:flex;flex-direction:column;align-items:center;padding:20px}
#seniorMode .sn-tas .circ{width:190px;height:190px;border-radius:50%;display:grid;place-items:center;margin-top:8px;
  background:radial-gradient(circle at 42% 32%,#1F5C4B,#17483B 60%,#10352C);border:3px solid rgba(217,193,139,.8);
  box-shadow:0 20px 36px -22px rgba(9,40,32,.9),inset 0 2px 0 rgba(240,224,184,.25);color:#F0E0B8;font:inherit}
#seniorMode .sn-tas .c{font-size:66px;font-weight:600;line-height:1}
#seniorMode .sn-tas .h{font-size:17px;font-weight:600;color:rgba(240,224,184,.75);margin-top:6px}
#seniorMode .sn-rem{padding:18px 20px;border-right:6px solid #D9C18B}
#seniorMode .sn-rem .t{font-size:18px;font-weight:700;color:#B99A5C}
#seniorMode .sn-rem .x{font-size:23px;font-weight:600;margin-top:4px;line-height:1.5}
#seniorMode .sn-foot{padding:12px 20px 18px;background:linear-gradient(180deg,rgba(245,242,233,0),#F5F2E9 40%)}
#seniorMode .sn-back{width:100%;height:78px;border-radius:20px;border:none;background:#17483B;color:#F0E0B8;
  font:inherit;font-size:27px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px}
#seniorMode .sn-empty{font-size:20px;font-weight:600;color:rgba(23,72,59,.55);padding:6px 2px}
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
  sound: '<path d="M4 9.5v5h3l5 4.2V5.3L7 9.5z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.2 6a8.5 8.5 0 0 1 0 12"/>',
  arrow: '<path d="M15 6l6 6-6 6"/><path d="M21 12H8"/>',
  exit: '<path d="M9 6l-6 6 6 6"/><path d="M3 12h13"/><path d="M17 4h3v16h-3"/>',
};
const svg = (k, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ''}</svg>`;

let ctx = null;          /* { state, save, route } */
let api = null;          /* دوال التطبيق: nextPrayer, timesFor, currentPrayerKey, fmtClock, PRAYER_NAMES */
let el = null;
let tick = null;
let sub = 'home';

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement('style');
  st.id = STYLE_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

/* ---- المواقيت: من نفس دوال التطبيق ---- */
function countdown() {
  const p = api.nextPrayer();
  const secs = Math.max(0, Math.round((p.at.getTime() - Date.now()) / 1000));
  const hh = Math.floor(secs / 3600), mm = Math.floor((secs % 3600) / 60), ss = secs % 60;
  return { text: `${toAr(hh)}:${toAr(pad2(mm))}:${toAr(pad2(ss))}`, key: p.key, hours: p.hours };
}

/* ---- بيانات حقيقية من حالة التطبيق ---- */
function wirdInfo() {
  const w = ctx.state.wird || { goal: { type: 'ayat', value: 10 }, days: {} };
  const key = new Date().toISOString().slice(0, 10);
  const day = (w.days && w.days[key]) || {};
  const done = Number(day.ayat || day.value || 0);
  const goal = Number((w.goal && w.goal.value) || 10) || 10;
  return { done: Math.min(done, goal), goal };
}
function adhkarInfo() {
  const a = ctx.state.adhkar || { date: '', done: {} };
  const today = new Date().toISOString().slice(0, 10);
  const done = a.date === today ? Object.keys(a.done || {}).length : 0;
  return { done, total: 7 };
}
function reminderText() {
  const items = (ctx.state.reminders && ctx.state.reminders.items) || [];
  const next = items.filter((r) => r && r.text && r.on !== false)[0];
  return next ? next.text : '';
}
function tasbihCount() { return Number((ctx.state.goals && ctx.state.goals.tasbih) || 0); }

function render() {
  if (!el) return;
  const cd = countdown();
  const times = api.timesFor(new Date());
  const cur = api.currentPrayerKey();
  const names = api.PRAYER_NAMES;
  const rows = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const w = wirdInfo();
  const a = adhkarInfo();
  const rem = reminderText();

  const timesHtml = rows.map((k) => `
    <div class="sn-tc${k === cur ? ' now' : ''}"><div class="n">${names[k]}</div>
    <div class="v num">${api.fmtClock(times[k])}</div></div>`).join('');

  const head = `
    <div class="sn-top">
      <div class="sn-brand">شام برو<small>وضع كبار السن</small></div>
      <button class="sn-exit" id="snExit">${svg('exit', 18)} الوضع العادي</button>
    </div>`;

  if (sub === 'home') {
    el.innerHTML = `${head}
      <div class="sn-scroll">
        <div class="sn-card sn-pray">
          <div><div class="l">الصلاة القادمة</div><div class="n">${names[cd.key]}</div>
          <div class="r num">باقي ${cd.text}</div></div>
          <div class="t num">${api.fmtClock(cd.hours)}</div>
        </div>
        <div class="sn-grid">
          <button class="sn-big" data-go="#/quran"><span class="ic">${svg('book', 28)}</span><span class="lb">القرآن</span></button>
          <button class="sn-big" data-go="#/adhkar"><span class="ic">${svg('sun', 28)}</span><span class="lb">أذكار الصباح</span></button>
          <button class="sn-big" data-go="#/adhkar"><span class="ic">${svg('moon', 28)}</span><span class="lb">أذكار المساء</span></button>
          <button class="sn-big" data-go="#/qibla"><span class="ic">${svg('compass', 28)}</span><span class="lb">القبلة</span></button>
          <button class="sn-big" data-sn="tasbih"><span class="ic">${svg('beads', 28)}</span><span class="lb">المسبحة</span></button>
          <button class="sn-big" data-go="#/adhkar"><span class="ic">${svg('hands', 28)}</span><span class="lb">الأدعية</span></button>
          <button class="sn-big" data-go="#/more" style="grid-column:1 / -1;height:80px;flex-direction:row;gap:12px"><span class="ic">${svg('gear', 24)}</span><span class="lb">الإعدادات</span></button>
        </div>
        <button class="sn-open" id="snOpen">${svg('sun', 32)} افتح يومي</button>
      </div>`;
  } else {
    el.innerHTML = `${head}
      <div class="sn-scroll">
        <div class="sn-card sn-pray">
          <div><div class="l">الصلاة القادمة</div><div class="n">${names[cd.key]}</div>
          <div class="r num">باقي ${cd.text}</div></div>
          <div class="t num">${api.fmtClock(cd.hours)}</div>
        </div>
        <div class="sn-times">${timesHtml}</div>
        <div class="sn-card sn-sect">
          <div class="sn-hd"><div class="t">وردي اليوم</div><div class="s num">${toAr(w.done)} من ${toAr(w.goal)}</div></div>
          <div class="sn-bar"><i style="width:${Math.round((w.done / w.goal) * 100)}%"></i></div>
          <div class="sn-row">
            <button class="sn-btn solid" data-go="#/quran/wird">متابعة القراءة</button>
            <button class="sn-btn out" data-go="#/quran">${svg('play', 20)} تشغيل التلاوة</button>
          </div>
        </div>
        <div class="sn-card sn-sect">
          <div class="sn-hd"><div class="t">أذكار اليوم</div><div class="s num">${toAr(a.done)} من ${toAr(a.total)}</div></div>
          <button class="sn-gold" data-go="#/adhkar">تم — الذكر التالي</button>
        </div>
        <div class="sn-card sn-tas">
          <div class="sn-hd" style="width:100%"><div class="t">المسبحة</div><div class="s num" id="snTasN">${toAr(tasbihCount())}</div></div>
          <button class="circ" id="snTasBtn"><span style="text-align:center"><span class="c num" id="snTasBig">${toAr(tasbihCount())}</span><span class="h" style="display:block">اضغط للتسبيح</span></span></button>
        </div>
        ${rem ? `<div class="sn-card sn-rem"><div class="t">تذكير اليوم</div><div class="x">${rem}</div></div>` : ''}
        <button class="sn-gold" id="snListen">${svg('sound', 26)} استمع لي</button>
      </div>
      <div class="sn-foot"><button class="sn-back" id="snBack">${svg('arrow', 24)} رجوع</button></div>`;
  }
  bind();
}

function bind() {
  el.querySelector('#snExit').addEventListener('click', () => setMode(false));
  const open = el.querySelector('#snOpen');
  if (open) open.addEventListener('click', () => { sub = 'daily'; render(); const s = el.querySelector('.sn-scroll'); if (s) s.scrollTop = 0; });
  const back = el.querySelector('#snBack');
  if (back) back.addEventListener('click', () => { sub = 'home'; render(); });
  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const go = b.dataset.go;
    setMode(false, true);
    if (ctx.route) ctx.route(go); else location.hash = go;
  }));
  const tas = el.querySelector('#snTasBtn');
  if (tas) tas.addEventListener('click', () => {
    ctx.state.goals = ctx.state.goals || { date: '', prayers: {}, tasbih: 0, quran: false };
    ctx.state.goals.tasbih = (Number(ctx.state.goals.tasbih) || 0) + 1;
    ctx.save();
    const n = toAr(ctx.state.goals.tasbih);
    const big = el.querySelector('#snTasBig'); if (big) big.textContent = n;
    const sm = el.querySelector('#snTasN'); if (sm) sm.textContent = n;
    if (navigator.vibrate) navigator.vibrate(10);
  });
  const lis = el.querySelector('#snListen');
  if (lis) lis.addEventListener('click', speakVisible);
}

function speakVisible() {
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

export function setMode(on, silent) {
  injectStyle();
  if (!el) {
    el = document.createElement('div');
    el.id = 'seniorMode';
    document.body.appendChild(el);
  }
  ctx.state.seniorMode = !!on;
  if (!silent) ctx.save();
  el.classList.toggle('on', !!on);
  clearInterval(tick);
  tick = null;
  if (on) {
    sub = 'home';
    render();
    tick = setInterval(() => {
      if (!el || !el.classList.contains('on')) return;
      const cd = countdown();
      const r = el.querySelector('.sn-pray .r');
      if (r) r.textContent = `باقي ${cd.text}`;
      const n = el.querySelector('.sn-pray .n');
      if (n) n.textContent = api.PRAYER_NAMES[cd.key];
    }, 1000);
  }
}

export function isOn() { return !!(ctx && ctx.state.seniorMode); }

export function boot(state, save, route, appApi) {
  ctx = { state, save, route };
  api = appApi;
  injectStyle();
  if (state.seniorMode) setMode(true, true);
}

export function open(state, save, route, appApi) {
  ctx = { state, save, route };
  api = appApi;
  setMode(true);
}
