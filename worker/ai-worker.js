/* SHAM PRO — وركر المساعد الذكي (منفصل عن إسراء والحلويات)
   المفتاح بينحفظ secret على الوركر باسم GEMINI_API_KEY — ما بينزل بالويب ولا بالـAPK. */

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash'];
const MODEL = MODELS[0];
const DAILY_LIMIT = 10;
const GLOBAL_LIMIT = 500;
const RECITE_LIMIT = 50;
const MAX_AUDIO_B64 = 9000000;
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
- الـbefore لازم يطابق التنبيه يلي ذكرته بالرد بالضبط (إذا ما ذكرت تنبيه خليه 0، وإذا قلت «قبلها عشر دقائق» لازم يكون 10).
- ممنوع تكتب أي شي بعد الوسم.`;

const RECITE_PROMPT = `أنت مصحّح تلاوة قرآنية. بيوصلك مقطع صوتي لشخص عم يتلو آيات محددة، وبيوصلك النص الصحيح للآيات.
شغلك: تسمع المقطع وتقارن بالرسم العثماني، وترجّع ملاحظات عملية قصيرة.
قواعد:
- ما تفتي بأحكام التجويد الخلافية ولا تعطي حكم شرعي.
- إذا الصوت غير واضح أو ما سمعت تلاوة، قل ذلك بصراحة ولا تخترع.
- الملاحظات عربية فقط، قصيرة (٣ ملاحظات كحد أقصى)، وكل وحدة أقل من ١٥ كلمة.
- رجّع JSON فقط: {"score": رقم من ٠ إلى ١٠٠, "note": "جملة تقييم", "fixes": ["ملاحظة", "ملاحظة"]}`;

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

/* رسالة عربية مفهومة لكل حالة خطأ — بلا مصطلحات تقنية */
function userError(detail) {
  const d = String(detail || '');
  if (/RESOURCE_EXHAUSTED|http_429|quota|rate limit/i.test(d)) {
    return { code: 'quota', message: 'خلص سقف المساعد اليوم عند مزوّد الخدمة — بيرجع يشتغل بكرة بإذن الله' };
  }
  if (/UNAUTHENTICATED|PERMISSION_DENIED|API key|http_401|http_403/i.test(d)) {
    return { code: 'setup', message: 'المساعد مش مضبوط على السيرفر — بلّغني وأنا بصلّحها' };
  }
  if (/UNAVAILABLE|http_50[0234]|overloaded/i.test(d)) {
    return { code: 'busy', message: 'المساعد مشغول هلق — جرّب بعد شوي' };
  }
  if (/TimeoutError|timeout|network|fetch failed/i.test(d)) {
    return { code: 'net', message: 'الاتصال بطيء — جرّب مرة ثانية' };
  }
  return { code: 'error', message: 'ما قدرت أوصل للمساعد — جرّب مرة ثانية' };
}

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
});

const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

const clean = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, MAX_MSG);

const ALLOWED_OPEN = ['adhkar-morning', 'adhkar-evening', 'adhkar-sleep', 'quran', 'wird', 'qibla', 'prayer-times', 'reminders', 'occasions'];
const ALLOWED_BEFORE = [0, 5, 10, 15, 30, 60];
const ALLOWED_REPEAT = ['once', 'daily', 'days'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/* ما بينفّذ إلا أفعال بقائمة بيضاء، وأي وسم غريب أو ناقص بينشال */
function sanitizeActions(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const a of list.slice(0, 3)) {
    if (!a || typeof a !== 'object') continue;
    if (a.type === 'open') {
      const target = String(a.target || '').trim();
      if (ALLOWED_OPEN.includes(target)) out.push({ type: 'open', target });
      continue;
    }
    if (a.type === 'reminder') {
      const time = String(a.time || '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();
      if (!TIME_RE.test(time)) continue;
      const title = arabicOnly(clean(a.title)).slice(0, 60);
      if (title.length < 2) continue;
      const before = ALLOWED_BEFORE.includes(Number(a.before)) ? Number(a.before) : 0;
      const repeat = ALLOWED_REPEAT.includes(String(a.repeat || '')) ? String(a.repeat) : 'daily';
      const days = Array.isArray(a.days) ? a.days.map(Number).filter((d) => d >= 0 && d <= 6) : [];
      const rec = { type: 'reminder', title, time, before };
      if (repeat !== 'daily') rec.repeat = repeat;
      if (repeat === 'days' && days.length) rec.days = days;
      out.push(rec);
      continue;
    }
    /* أي نوع تاني: بينشال */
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
        if (/RESOURCE_EXHAUSTED|http_429/.test(code)) throw e;
        if (!/UNAVAILABLE|http_5/.test(code)) throw e;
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
const BEFORE_WORDS = [
  [/قبلها\s*(بعشر|عشر)\s*دقا(ئ|ي)ق/, 10],
  [/قبلها\s*(بخمس(ة)?\s*عشر|خمس(ة)?\s*عشر)\s*دقا(ئ|ي)ق/, 15],
  [/قبلها\s*(بخمس|خمس)\s*دقا(ئ|ي)ق/, 5],
  [/قبلها\s*(بثلاثين|ثلاثين)\s*دقا(ئ|ي)ق/, 30],
  [/قبلها\s*(بستين|ستين)\s*دقا(ئ|ي)ق/, 60],
];

function syncBefore(reply, actions) {
  for (const a of actions) {
    if (a.type !== 'reminder' || a.before) continue;
    for (const [re, val] of BEFORE_WORDS) {
      if (re.test(reply)) { a.before = val; break; }
    }
  }
  return actions;
}

function parseAnswer(text) {
  const raw = String(text || '');
  const actions = [];
  const lines = [];
  for (const line of raw.split(/\r?\n/)) {
    const tag = /^\s*\[\[(open|reminder):([^\]]*)\]\]\s*$/.exec(line);
    if (!tag) {
      /* أي وسم ناقص أو غريب بينشال من النص بلا تنفيذ */
      lines.push(line.includes('[[') ? line.slice(0, line.indexOf('[[')) : line);
      continue;
    }
    if (tag[1] === 'open') actions.push({ type: 'open', target: tag[2].trim() });
    if (tag[1] === 'reminder') {
      const parts = tag[2].split('|').map((x) => x.trim());
      actions.push({ type: 'reminder', title: parts[0] || '', time: parts[1] || '', before: parts[2] });
    }
  }
  const reply = arabicOnly(lines.join('\n')).replace(/\n{3,}/g, '\n\n').trim();
  const clean_reply = reply.slice(0, 1400) || 'ما وصلني جواب واضح — جرّب تسأل بطريقة تانية';
  return { reply: clean_reply, actions: syncBefore(clean_reply, sanitizeActions(actions)) };
}

/* تصحيح التلاوة: عدّاد منفصل للجهاز (٥ باليوم) + العدّاد العام */
async function handleRecite(request, env) {
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, code: 'bad', message: 'طلب غير صالح' }, 400); }
  const deviceId = clean(body && body.deviceId).slice(0, 64);
  const audio = String((body && body.audio) || '');
  const text = clean(body && body.text).slice(0, 2000);
  const mime = String((body && body.mime) || 'audio/wav').slice(0, 40);
  if (deviceId.length < 6) return json({ ok: false, code: 'bad', message: 'جهاز غير معروف' }, 400);
  if (!text) return json({ ok: false, code: 'bad', message: 'ما وصل النص' }, 400);
  if (audio.length < 1000 || audio.length > MAX_AUDIO_B64) return json({ ok: false, code: 'audio', message: 'التسجيل قصير كتير أو أطول من اللازم — سجّل تلاوتك كاملة' }, 400);
  if (!/^audio\/(wav|mp4|mpeg|aac|ogg|flac)$/.test(mime)) return json({ ok: false, code: 'audio', message: 'صيغة التسجيل مش مدعومة' }, 400);

  const day = new Date().toISOString().slice(0, 10);
  const rkey = `r:${deviceId}:${day}`;
  const gkey = `g:${day}`;
  let rused = 0, gused = 0;
  try { rused = Number(await env.AI_LIMITS.get(rkey)) || 0; } catch (e) { rused = 0; }
  try { gused = Number(await env.AI_LIMITS.get(gkey)) || 0; } catch (e) { gused = 0; }
  if (rused >= RECITE_LIMIT) return json({ ok: false, code: 'limit', message: `وصلت حد التصحيح اليوم (${ar(RECITE_LIMIT)} مرات) — بكرة بيرجع يشتغل`, limit: RECITE_LIMIT, used: rused });
  if (gused >= GLOBAL_LIMIT) return json({ ok: false, code: 'busy', message: `المساعد وصل حده اليومي (${ar(GLOBAL_LIMIT)} رسالة) — بيرجع يشتغل بكرة بإذن الله` });

  let out;
  try {
    out = await callRecite(env, text, audio, mime);
  } catch (e) {
    const detail = String((e && e.message) || 'error');
    const { code, message } = userError(detail);
    return json({ ok: false, code, message, detail }, 502);
  }

  try {
    await env.AI_LIMITS.put(rkey, String(rused + 1), { expirationTtl: 172800 });
    await env.AI_LIMITS.put(gkey, String(gused + 1), { expirationTtl: 172800 });
  } catch (e) { /* العدّاد مش حرج */ }

  return json({ ok: true, score: out.score, note: out.note, fixes: out.fixes, remaining: Math.max(0, RECITE_LIMIT - rused - 1), limit: RECITE_LIMIT });
}

async function callRecite(env, text, audio, mime) {
  let lastErr = null;
  for (const model of MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: RECITE_PROMPT }] },
          contents: [{ role: 'user', parts: [
            { text: `النص الصحيح:\n${text}` },
            { inline_data: { mime_type: mime, data: audio } },
          ] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
        }),
      });
      const data = await r.json().catch(() => null);
      if (!r.ok) throw new Error(((data && data.error && data.error.status) || `http_${r.status}`) + ' | ' + String((data && data.error && data.error.message) || '').slice(0, 120));
      const t = (data && data.candidates && data.candidates[0] && data.candidates[0].content
        && data.candidates[0].content.parts || []).map((x) => x.text || '').join('');
      if (!t) throw new Error('empty');
      let j = null;
      const a0 = t.indexOf('{'), b0 = t.lastIndexOf('}');
      try { j = JSON.parse(a0 >= 0 && b0 > a0 ? t.slice(a0, b0 + 1) : t); } catch (e) { j = null; }
      const score = Math.max(0, Math.min(100, Math.round(Number(j && j.score)) || 0));
      const note = arabicOnly((j && j.note) || '').slice(0, 200) || 'ما قدرت أقيّم التسجيل — جرّب تسجّل بصوت أوضح';
      const fixes = Array.isArray(j && j.fixes) ? j.fixes.map((x) => arabicOnly(x).slice(0, 120)).filter(Boolean).slice(0, 3) : [];
      return { score, note, fixes };
    } catch (e) {
      lastErr = e;
      if (/RESOURCE_EXHAUSTED|http_429/.test(String(e && e.message))) throw e;
    }
  }
  throw lastErr || new Error('error');
}


/* ------------------------------------------------------------------ */
/* دليل الطعام الحلال: تقدير من اسم المطعم ونوعه — مش شهادة ولا تأكيد  */
/* ------------------------------------------------------------------ */
const HALAL_PROMPT = `أنت تساعد بتقدير احتمال أن مطعم حلال، من اسمه ونوع مطبخه بس (بيانات OpenStreetMap).
قواعد صارمة:
- ممنوع تقول إنه حلال مؤكد، وممنوع تذكر شهادة أو اعتماد أو تصديق. التقدير إما likely أو unknown.
- إذا الاسم أو النوع بيوحي بخنزير (pork, ham, bacon, prosciutto, charcuterie) أو خمور أو بار (bar, pub, wine, beer, liquor) → unknown.
- كباب / مشاوي / دونر / تركي / عربي / شامي / حلبي / لحم بعجين / بيتزا / برغر عادي → عادة likely إلا إذا في مؤشر خلاف ذلك.
- مأكولات بحرية أو آسيوية أو أسماء غامضة أو سوبرماركت/كافيه عام → غالباً unknown.
- السبب بالعربي، قصير (٨ كلمات كحد أقصى)، بيذكر الأساس (مثلاً: كباب تركي — مطاعم الكباب عادة حلال).
- بلا رموز، بلا وسوم، بلا أرقام إنجليزية.
رجّع JSON فقط بالشكل: {"results":[{"i":0,"v":"likely","r":"..."}]}`;

const HALAL_MINUTE_LIMIT = 20;    // لكل جهاز بالدقيقة
const HALAL_GLOBAL_MINUTE = 60;   // للتطبيق كله بالدقيقة
const HALAL_MAX_ITEMS = 40;
const HALAL_TTL = 60 * 24 * 60 * 60;   // ٦٠ يوم

function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

const cleanName = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 90);

/* السبب لازم عربي وقصير، وبلا أي دعوى شهادة */
function cleanReason(r, v) {
  let t = arabicOnly(String(r || '')).slice(0, 90).trim();
  if (/شهاد|معتمد|مصدق|مضمون|مؤكد/.test(t)) t = '';
  if (!t) t = v === 'likely' ? 'الاسم والنوع بيوحي إنه حلال — بس مش تأكيد' : '';
  return t;
}

const halalKey = (env) => env.HALAL_GEMINI_KEY || env.GEMINI_API_KEY;

async function callHalal(env, items) {
  const key = halalKey(env);
  if (!key) throw new Error('UNAUTHENTICATED | no key');
  const list = items.map((it, i) => `${i}) ${it.name} — ${it.cuisine || 'غير مذكور'}`).join('\n');
  let lastErr = null;
  for (const model of MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: HALAL_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: `المطاعم:\n${list}` }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 1400, responseMimeType: 'application/json' },
        }),
      });
      const data = await r.json().catch(() => null);
      if (!r.ok) throw new Error(((data && data.error && data.error.status) || `http_${r.status}`) + ' | ' + String((data && data.error && data.error.message) || '').slice(0, 120));
      const t = (data && data.candidates && data.candidates[0] && data.candidates[0].content
        && data.candidates[0].content.parts || []).map((x) => x.text || '').join('');
      if (!t) throw new Error('empty');
      const a0 = t.indexOf('{'), b0 = t.lastIndexOf('}');
      const j = JSON.parse(a0 >= 0 && b0 > a0 ? t.slice(a0, b0 + 1) : t);
      const rows = Array.isArray(j && j.results) ? j.results : [];
      const out = [];
      for (const row of rows) {
        const i = Number(row && row.i);
        if (!Number.isInteger(i) || i < 0 || i >= items.length) continue;
        const v = String((row && row.v) || '').toLowerCase() === 'likely' ? 'likely' : 'unknown';
        out.push({ i, v, r: cleanReason(row && row.r, v) });
      }
      return out;
    } catch (e) {
      lastErr = e;
      if (/RESOURCE_EXHAUSTED|http_429/.test(String(e && e.message))) throw e;
    }
  }
  throw lastErr || new Error('error');
}

async function handleHalal(request, env) {
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, code: 'bad', message: 'طلب غير صالح' }, 400); }
  const deviceId = clean(body && body.deviceId).slice(0, 64);
  const raw = Array.isArray(body && body.items) ? body.items.slice(0, HALAL_MAX_ITEMS) : [];
  if (deviceId.length < 6) return json({ ok: false, code: 'bad', message: 'جهاز غير معروف' }, 400);
  if (!raw.length) return json({ ok: false, code: 'bad', message: 'ما في مطاعم بالطلب' }, 400);

  const items = raw.map((it) => ({
    name: cleanName(it && it.name),
    cuisine: cleanName(it && it.cuisine),
  })).filter((it) => it.name.length > 1);
  if (!items.length) return json({ ok: false, code: 'bad', message: 'أسماء المطاعم ناقصة' }, 400);

  const KV = env.AI_LIMITS || env.LIMITS;
  const minute = Math.floor(Date.now() / 60000);
  const dkey = `hm:${deviceId}:${minute}`;
  const gkey = `hg:${minute}`;
  let dused = 0, gused = 0;
  if (KV) {
    try { dused = Number(await KV.get(dkey)) || 0; } catch (e) { dused = 0; }
    try { gused = Number(await KV.get(gkey)) || 0; } catch (e) { gused = 0; }
    if (dused >= HALAL_MINUTE_LIMIT) return json({ ok: false, code: 'limit', message: 'كتير طلبات بهالدقيقة — استنى شوي وجرّب' }, 429);
    if (gused >= HALAL_GLOBAL_MINUTE) return json({ ok: false, code: 'busy', message: 'الخدمة مشغولة هلق — جرّب بعد دقيقة' }, 429);
  }

  /* كاش: نفس الاسم + النوع ما بيرجع يضرب الذكاء الاصطناعي */
  const keys = items.map((it) => `h:${fnv(it.name.toLowerCase() + '|' + it.cuisine.toLowerCase())}`);
  const cached = [];
  if (KV) {
    for (let i = 0; i < keys.length; i++) {
      let v = null;
      try { v = await KV.get(keys[i]); } catch (e) { v = null; }
      if (!v) continue;
      try { const o = JSON.parse(v); if (o && (o.v === 'likely' || o.v === 'unknown')) cached.push({ i, v: o.v, r: String(o.r || '') }); } catch (e) { /* ignore */ }
    }
  }
  const have = new Set(cached.map((c) => c.i));
  const missIdx = [];
  items.forEach((it, i) => { if (!have.has(i)) missIdx.push(i); });
  const miss = missIdx.map((i) => items[i]);

  let fresh = [];
  if (miss.length) {
    try {
      const rows = await callHalal(env, miss);
      fresh = rows.map((row) => ({ i: missIdx[row.i], v: row.v, r: row.r })).filter((x) => x.i != null);
    } catch (e) {
      const detail = String((e && e.message) || 'error');
      const { code, message } = userError(detail);
      if (!cached.length) return json({ ok: false, code, message, detail }, 502);
      fresh = [];
    }
  }

  const results = cached.concat(fresh).sort((a, b) => a.i - b.i);
  if (KV) {
    try {
      await KV.put(dkey, String(dused + 1), { expirationTtl: 120 });
      await KV.put(gkey, String(gused + 1), { expirationTtl: 120 });
    } catch (e) { /* العدّاد مش حرج */ }
    for (const row of fresh) {
      try { await KV.put(keys[row.i], JSON.stringify({ v: row.v, r: row.r }), { expirationTtl: HALAL_TTL }); } catch (e) { /* ignore */ }
    }
  }

  return json({ ok: true, results, cached: cached.length, fresh: fresh.length });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/health') return json({ ok: true, model: MODEL, limit: DAILY_LIMIT, globalLimit: GLOBAL_LIMIT, reciteLimit: RECITE_LIMIT, halal: true });
    if (url.pathname === '/recite' && request.method === 'POST') return handleRecite(request, env);
    if (url.pathname === '/halal' && request.method === 'POST') return handleHalal(request, env);
    if (url.pathname !== '/chat' || request.method !== 'POST') return json({ ok: false, code: 'notfound', message: 'مسار غير معروف' }, 404);

    let body;
    try { body = await request.json(); } catch (e) { return json({ ok: false, code: 'bad', message: 'طلب غير صالح' }, 400); }

    const deviceId = clean(body && body.deviceId).slice(0, 64);
    const messages = Array.isArray(body && body.messages) ? body.messages.slice(-MAX_TURNS) : [];
    if (deviceId.length < 6) return json({ ok: false, code: 'bad', message: 'جهاز غير معروف' }, 400);
    if (!messages.length || !clean(messages[messages.length - 1].text)) {
      return json({ ok: false, code: 'bad', message: 'اكتب سؤالك أولاً' }, 400);
    }

    /* حد يومي لكل جهاز + حد عام للتطبيق كله */
    const day = new Date().toISOString().slice(0, 10);
    const key = `d:${deviceId}:${day}`;
    const gkey = `g:${day}`;
    let gused = 0;
    try { gused = Number(await env.AI_LIMITS.get(gkey)) || 0; } catch (e) { gused = 0; }
    if (gused >= GLOBAL_LIMIT) {
      return json({ ok: false, code: 'busy', message: `المساعد وصل حده اليومي (${ar(GLOBAL_LIMIT)} رسالة) — بيرجع يشتغل بكرة بإذن الله`, limit: GLOBAL_LIMIT, used: gused });
    }
    let used = 0;
    try { used = Number(await env.AI_LIMITS.get(key)) || 0; } catch (e) { used = 0; }
    if (used >= DAILY_LIMIT) {
      return json({ ok: false, code: 'limit', message: `وصلت حد اليوم (${ar(DAILY_LIMIT)} رسائل) — بكرة بيرجع يشتغل`, limit: DAILY_LIMIT, used });
    }

    let out;
    try {
      out = await askGemini(env, messages);
    } catch (e) {
      const detail = String((e && e.message) || 'error');
      const { code, message } = userError(detail);
      return json({ ok: false, code, message, detail }, 502);
    }

    used += 1;
    gused += 1;
    try {
      await env.AI_LIMITS.put(key, String(used), { expirationTtl: 172800 });
      await env.AI_LIMITS.put(gkey, String(gused), { expirationTtl: 172800 });
    } catch (e) { /* العدّاد مش حرج */ }

    return json({ ok: true, reply: out.reply, actions: out.actions, used, limit: DAILY_LIMIT, remaining: Math.max(0, DAILY_LIMIT - used) });
  },
};
