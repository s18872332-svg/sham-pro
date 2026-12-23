/* SHAM PRO — وركر المساعد الذكي (منفصل عن إسراء والحلويات)
   المفتاح بينحفظ secret على الوركر باسم GEMINI_API_KEY — ما بينزل بالويب ولا بالـAPK. */

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash'];
const MODEL = MODELS[0];
const DAILY_LIMIT = 40;
const MAX_MSG = 900;
const MAX_TURNS = 12;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Max-Age': '86400',
};

const PROMPT = `أنت «مساعد شام برو» — مساعد عربي داخل تطبيق إسلامي اسمه شام برو، صاحبه صبحي.
شغلك:
1) تساعد صبحي باستخدام التطبيق: القرآن والورد، الأذكار (صباح/مساء/نوم)، القبلة، مواقيت الصلاة والتنبيهات، التذكيرات، المناسبات، الإحصائيات.
2) تعطي معلومات إسلامية عامة موثوقة: نص ذكر أو دعاء مشهور، معنى كلمة، ترتيب عمل (كيف أصلي الوتر…).
3) تقترح برنامج يومي واقعي مبني على ما يقوله لك.

قواعد ثابتة:
- ما بتفتي بالأحكام الشرعية أبدًا (حلال/حرام، طلاق، زكاة معيّنة، خلافات فقهية). إذا انسألت عن حكم قل: «هاي مسألة حكمية — راجع أهل العلم فيها» واقترح إنه يسأل شيخ موثوق.
- ما تخترع أذكار أو أحاديث أو أرقام. إذا ما متأكد قل «ما عندي تأكيد».
- جاوب بالعربي الفصيح المبسّط، وبأقصر شكل مفيد (٣ أسطر إلى ١٢٠ كلمة).
- كل الحروف عربية: ممنوع أي حرف لاتيني أو إنجليزي داخل الكلام (لا تكتب أذكار/Athkar ولا أرقام إنجليزية 123 — استعمل ١٢٣). ممنوع الرموز التعبيرية.
- الوقت بصيغة ٢٤ ساعة وبأرقام عربية-هندية (٢١:٠٠).
- الرد عادي: نص عربي فقط بلا أي وسوم.
- إذا لازم تفتح شاشة أو تضبط تذكير، ضيف بعد الرد بسطر لحاله أحد السطرين (واحد كحد أقصى):
  [[open:adhkar-morning]] أو [[open:adhkar-evening]] أو [[open:adhkar-sleep]] أو [[open:quran]] أو [[open:wird]] أو [[open:qibla]] أو [[open:prayer-times]] أو [[open:reminders]] أو [[open:occasions]]
  [[reminder:عنوان قصير|HH:MM|before]]
  حيث before واحد من 0 أو 5 أو 10 أو 15 أو 30 أو 60، والوقت ٢٤ ساعة بصيغة HH:MM.
- التذكير بس إذا طلب صراحةً وحدد الوقت. إذا ما حدد وقت، اسأله عن الوقت وبلا وسم.
- الـbefore لازم يطابق التنبيه يلي ذكرته بالرد (إذا ما ذكرت تنبيه خليه 0).
- ممنوع تكتب أي شي بعد الوسم.`;

const SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    actions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          target: { type: 'string' },
          title: { type: 'string' },
          time: { type: 'string' },
          before: { type: 'number' },
        },
        required: ['type'],
      },
    },
  },
  required: ['reply', 'actions'],
};


/* تنظيف الرد: عربي فقط — أي حرف لاتيني أو غريب بينشال، والأرقام بتصير عربية */
const AR_OK = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF \n\r\t،؛؟!.,:()«»\-–—…%٠-٩0-9]/g;
function arabicOnly(text) {
  let s = String(text || '');
  s = s.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
  s = (s.match(AR_OK) || []).join('');
  return s.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
});

const clean = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, MAX_MSG);

const ALLOWED_OPEN = ['adhkar-morning', 'adhkar-evening', 'adhkar-sleep', 'quran', 'wird', 'qibla', 'prayer-times', 'reminders', 'occasions'];
const ALLOWED_BEFORE = [0, 5, 10, 15, 30, 60];

function sanitizeActions(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const a of list.slice(0, 3)) {
    if (!a || typeof a !== 'object') continue;
    if (a.type === 'open' && ALLOWED_OPEN.includes(a.target)) out.push({ type: 'open', target: a.target });
    if (a.type === 'reminder') {
      const time = String(a.time || '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) continue;
      const before = ALLOWED_BEFORE.includes(Number(a.before)) ? Number(a.before) : 0;
      const title = arabicOnly(clean(a.title)).slice(0, 60);
      if (!title) continue;
      out.push({ type: 'reminder', title, time, before });
    }
  }
  return out;
}

async function askGemini(env, messages) {
  const contents = messages.map((m) => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: clean(m.text) }],
  }));
  let lastErr = null;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await callModel(env, model, contents);
      } catch (e) {
        lastErr = e;
        const code = String((e && e.message) || '');
        if (!/UNAVAILABLE|RESOURCE_EXHAUSTED|http_5/.test(code)) throw e;
        await new Promise((res) => setTimeout(res, 450 + attempt * 900));
      }
    }
  }
  throw lastErr || new Error('error');
}

async function callModel(env, MODEL, contents) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.6,
        topP: 0.9,
        maxOutputTokens: 600,
      },
    }),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) {
    const msg = (data && data.error && data.error.status) || `http_${r.status}`;
    const why = (data && data.error && data.error.message) || '';
    throw new Error(msg + (why ? ' | ' + String(why).slice(0, 180) : ''));
  }
  const text = data && data.candidates && data.candidates[0] && data.candidates[0].content
    && data.candidates[0].content.parts && data.candidates[0].content.parts.map((p) => p.text || '').join('');
  if (!text) throw new Error('empty');
  return parseAnswer(text);
}

/* الرد: نص + وسوم أفعال بسطر لحاله */
function parseAnswer(text) {
  const raw = String(text || '');
  const actions = [];
  const lines = [];
  for (const line of raw.split(/\r?\n/)) {
    const tag = /^\s*\[\[(open|reminder):([^\]]*)\]\]\s*$/.exec(line);
    if (!tag) { lines.push(line); continue; }
    if (tag[1] === 'open') actions.push({ type: 'open', target: tag[2].trim() });
    if (tag[1] === 'reminder') {
      const parts = tag[2].split('|').map((x) => x.trim());
      actions.push({ type: 'reminder', title: parts[0] || '', time: parts[1] || '', before: parts[2] });
    }
  }
  const reply = arabicOnly(lines.join('\n')).replace(/\n{3,}/g, '\n\n').trim();
  return { reply: reply.slice(0, 1400) || 'ما وصلني جواب واضح — جرّب تسأل بطريقة تانية', actions: sanitizeActions(actions) };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/health') return json({ ok: true, model: MODEL, limit: DAILY_LIMIT });
    if (url.pathname !== '/chat' || request.method !== 'POST') return json({ ok: false, code: 'notfound', message: 'مسار غير معروف' }, 404);

    let body;
    try { body = await request.json(); } catch (e) { return json({ ok: false, code: 'bad', message: 'طلب غير صالح' }, 400); }

    const deviceId = clean(body && body.deviceId).slice(0, 64);
    const messages = Array.isArray(body && body.messages) ? body.messages.slice(-MAX_TURNS) : [];
    if (deviceId.length < 6) return json({ ok: false, code: 'bad', message: 'جهاز غير معروف' }, 400);
    if (!messages.length || !clean(messages[messages.length - 1].text)) {
      return json({ ok: false, code: 'bad', message: 'اكتب سؤالك أولاً' }, 400);
    }

    /* حد يومي بسيط لكل جهاز */
    const day = new Date().toISOString().slice(0, 10);
    const key = `d:${deviceId}:${day}`;
    let used = 0;
    try { used = Number(await env.AI_LIMITS.get(key)) || 0; } catch (e) { used = 0; }
    if (used >= DAILY_LIMIT) {
      return json({ ok: false, code: 'limit', message: `وصلت حد اليوم (${DAILY_LIMIT} رسالة) — بكرة بيرجع يشتغل`, limit: DAILY_LIMIT, used });
    }

    let out;
    try {
      out = await askGemini(env, messages);
    } catch (e) {
      const code = String((e && e.message) || 'error');
      const msg = code === 'RESOURCE_EXHAUSTED'
        ? 'المساعد مشغول هلق — جرّب بعد شوي'
        : code === 'UNAUTHENTICATED' || code === 'PERMISSION_DENIED'
          ? 'المساعد مش مضبوط على السيرفر — بلّغني'
          : 'ما قدرت أوصل للمساعد — جرّب مرة ثانية';
      return json({ ok: false, code: 'error', message: msg, detail: code }, 502);
    }

    used += 1;
    try { await env.AI_LIMITS.put(key, String(used), { expirationTtl: 172800 }); } catch (e) { /* العدّاد مش حرج */ }

    return json({ ok: true, reply: out.reply, actions: out.actions, used, limit: DAILY_LIMIT, remaining: Math.max(0, DAILY_LIMIT - used) });
  },
};
