/* SHAM PRO — المساعد الذكي: محادثة عربية مع أفعال حقيقية داخل التطبيق */
import { $, $$, toAr, icon, toast, decorateFrames, todayKey } from './util.js';
import * as Reminders from './reminders.js';

const ENDPOINT = 'https://sham-ai.sweets-subhi.workers.dev';
const MAX_KEEP = 40;

const CHIPS = [
  { text: 'شو أذكار الصباح؟' },
  { text: 'برنامجي اليوم' },
  { text: 'ساعدني بالتطبيق' },
];

const esc = (s) => String(s == null ? '' : s)
  .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  .replace(/\n/g, '<br>');

export function ensure(state) {
  if (!state.ai || typeof state.ai !== 'object') state.ai = { device: '', messages: [] };
  if (typeof state.ai.device !== 'string' || state.ai.device.length < 6) state.ai.device = newDevice();
  if (!Array.isArray(state.ai.messages)) state.ai.messages = [];
  if (typeof state.ai.remaining !== 'number') state.ai.remaining = null;
  if (typeof state.ai.limit !== 'number') state.ai.limit = 10;
  if (typeof state.ai.remainingDay !== 'string') state.ai.remainingDay = '';
  return state.ai;
}

function newDevice() {
  try {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return 'd-' + window.crypto.randomUUID().replace(/-/g, '').slice(0, 24);
  } catch (e) { /* fallback */ }
  return 'd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

const OPEN = {
  'adhkar-morning': { href: '#/adhkar/morning', label: 'افتح الأذكار' },
  'adhkar-evening': { href: '#/adhkar/evening', label: 'افتح أذكار المساء' },
  'adhkar-sleep': { href: '#/adhkar/sleep', label: 'افتح أذكار النوم' },
  quran: { href: '#/quran', label: 'افتح القرآن' },
  wird: { href: '#/quran/wird', label: 'افتح الورد' },
  qibla: { href: '#/qibla', label: 'افتح القبلة' },
  'prayer-times': { href: '#/', label: 'المواقيت' },
  reminders: { href: '#/reminders', label: 'افتح التذكيرات' },
  occasions: { href: '#/occasions', label: 'افتح المناسبات' },
};

/* ------------------------------------------------------------------ */
/* الشاشة                                                             */
/* ------------------------------------------------------------------ */
export function render(root, state, save, deps = {}) {
  const ai = ensure(state);
  const busy = !!ai.busy;

  root.innerHTML = `
    <div class="page-head">
      <a class="icon-btn" href="#/more" aria-label="رجوع">${icon('back', 20)}</a>
      <div><h1>المساعد الذكي</h1><div class="sub">اسأل عن التطبيق وأذكارك وبرنامجك</div></div>
      <div class="spacer"></div>
      <span class="icon-btn">${icon('spark', 18)}</span>
    </div>
    <div class="page ai-page">
      <div class="ai-chips" id="aiChips">
        ${CHIPS.map((c) => `<button class="ai-chip" data-q="${esc(c.text)}">${esc(c.text)}</button>`).join('')}
      </div>
      <div class="ai-chat" id="aiChat">${ai.messages.length ? ai.messages.map((m) => bubble(m, state, save, root, deps)).join('') : intro()}</div>
      ${busy ? '<div class="ai-typing" id="aiTyping"><i></i><i></i><i></i> المساعد عم يكتب…</div>' : ''}
      <div class="ai-disclaim">${icon('help', 13)}<span>المساعد للتطبيق والمعلومات العامة — للعلم الشرعي راجع أهل العلم</span></div>
      <div class="ai-privacy">أسئلتك بتنبعث لخدمة ذكاء اصطناعي (Gemini) لترجع الجواب، وما بتنحفظ عندنا.</div>
    </div>
    <div class="ai-composer">
      <input id="aiInput" type="text" placeholder="اكتب سؤالك…" autocomplete="off" enterkeyhint="send" ${busy ? 'disabled' : ''} />
      <button class="ai-send" id="aiSend" aria-label="إرسال" ${busy ? 'disabled' : ''}>${icon('send', 17)}</button>
    </div>`;

  decorateFrames(root);
  const chat = $('#aiChat', root);
  if (chat) chat.scrollTop = chat.scrollHeight;

  const input = $('#aiInput', root);
  const send = () => {
    const text = (input && input.value || '').trim();
    if (!text || ai.busy) return;
    input.value = '';
    ask(root, state, save, deps, text);
  };
  $('#aiSend', root).addEventListener('click', send);
  if (input) {
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    if (!busy) setTimeout(() => { try { input.focus(); } catch (e) { /* ignore */ } }, 60);
  }
  $$('#aiChips .ai-chip', root).forEach((b) => b.addEventListener('click', () => {
    if (ai.busy) return;
    ask(root, state, save, deps, b.dataset.q);
  }));
  bindActions(root, state, save, deps);
}

const intro = () => `
  <div class="ai-bub bot"><div class="bubble">أهلًا صبحي<br>أنا مساعد شام برو — اسألني عن أذكارك، وردك، أو أي شي بالتطبيق.</div></div>`;

function bubble(m, state, save, root, deps) {
  if (m.role === 'user') return `<div class="ai-bub me"><div class="bubble">${esc(m.text)}</div></div>`;
  const acts = Array.isArray(m.actions) ? m.actions : [];
  return `<div class="ai-bub bot"><div class="bubble">${esc(m.text)}${acts.length ? actionsHtml(acts) : ''}</div></div>`;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const BEFORE_OK = [0, 5, 10, 15, 30, 60];

/* فحص ثاني بالواجهة: ما بينرسم زر إلا لفعل معروف وسليم */
function safeAction(a) {
  if (!a || typeof a !== 'object') return null;
  if (a.type === 'open') return OPEN[a.target] ? { type: 'open', target: a.target } : null;
  if (a.type === 'reminder') {
    const time = String(a.time || '').trim();
    const title = String(a.title || '').trim().slice(0, 60);
    if (!TIME_RE.test(time) || title.length < 2) return null;
    return { type: 'reminder', title, time, before: BEFORE_OK.includes(+a.before) ? +a.before : 0 };
  }
  return null;
}

function actionsHtml(acts) {
  return `<div class="ai-actions">${acts.map((raw, i) => {
    const a = safeAction(raw);
    if (!a) return '';
    if (a.type === 'open') return `<button class="ai-act solid" data-act="open" data-href="${OPEN[a.target].href}">${OPEN[a.target].label}</button>`;
    return `<button class="ai-act" data-act="rem" data-i="${i}">ذكّرني ${toAr(a.time)}</button>`;
  }).join('')}</div>`;
}

function bindActions(root, state, save, deps) {
  const ai = ensure(state);
  $$('[data-act]', root).forEach((el) => el.addEventListener('click', () => {
    if (el.dataset.act === 'open') { window.location.hash = el.dataset.href; return; }
    if (el.dataset.act === 'rem') {
      const i = +el.dataset.i;
      const last = ai.messages.slice().reverse().find((m) => Array.isArray(m.actions));
      const act = last && safeAction(last.actions[i]);
      if (!act || act.type !== 'reminder') return;
      Reminders.addItem(state, save, { title: act.title, time: act.time, before: act.before });
      /* نفس مسار صفحة التذكيرات: الحفظ + الدفع للجافا حتى ينضبط المنبّه */
      if (typeof save === 'function') save();
      Reminders.push(state);
      if (deps && deps.reschedule) deps.reschedule();
      toast(`انضاف تذكير ${toAr(act.time)}`);
      el.disabled = true;
      el.textContent = 'انضاف ✓';
    }
  }));
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                            */
/* ------------------------------------------------------------------ */
async function ask(root, state, save, deps, text) {
  const ai = ensure(state);
  ai.messages.push({ role: 'user', text });
  ai.messages = ai.messages.slice(-MAX_KEEP);
  ai.busy = true;
  save();
  render(root, state, save, deps);

  let reply = null;
  try {
    const r = await fetch(`${ENDPOINT}/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        deviceId: ai.device,
        messages: ai.messages.filter((m) => m.text).map((m) => ({ role: m.role === 'model' ? 'model' : 'user', text: m.text })),
      }),
    });
    const data = await r.json().catch(() => null);
    if (data && data.ok && data.reply) {
      if (typeof data.remaining === 'number') { ai.remaining = data.remaining; ai.limit = data.limit || ai.limit; ai.remainingDay = todayKey(); }
      reply = { role: 'model', text: data.reply, actions: Array.isArray(data.actions) ? data.actions : [] };
    } else {
      const msg = (data && data.message) || 'ما قدرت أوصل للمساعد — جرّب مرة ثانية';
      reply = { role: 'model', text: msg, error: true, actions: [] };
    }
  } catch (e) {
    reply = { role: 'model', text: 'ما في اتصال بالإنترنت — جرّب لما يرجع الشبك', error: true, actions: [] };
  }

  ai.busy = false;
  ai.messages.push(reply);
  ai.messages = ai.messages.slice(-MAX_KEEP);
  save();
  render(root, state, save, deps);
}
