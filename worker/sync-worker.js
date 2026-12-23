/* SHAM PRO — حساب ومزامنة (Cloudflare Worker + KV)
   التشفير بالعميل: PBKDF2-SHA256 على الجهاز (١٥٠ ألف دورة)، والوركر بيخزّن الناتج وبيقارنه.
   السبب: خطة Workers المجانية بتحدّ المعالج بـ١٠ مللي ثانية، فالتشفير الثقيل لازم يكون على الجهاز.
   ما في إرسال إيميل ولا خدمة خارجية. الجلسة توكن عشوائي ٩٠ يوم. */

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type,authorization',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-max-age': '86400',
};

const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
});

const enc = new TextEncoder();
const bufToHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const rnd = (n) => bufToHex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => bufToHex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

const normEmail = (e) => String(e || '').trim().toLowerCase();
const badEmail = (e) => !/^[^\s@]{1,64}@[^\s@]{1,64}\.[^\s@]{2,24}$/.test(e);
const emailKey = async (e) => 'u:' + (await sha256('mail:' + e));
const uidOf = async (e) => (await sha256('uid:' + e)).slice(0, 32);

const SESSION_TTL = 90 * 24 * 3600;

async function readUser(env, email) {
  const raw = await env.SYNC.get(await emailKey(email));
  return raw ? JSON.parse(raw) : null;
}

async function auth(env, req) {
  const h = req.headers.get('authorization') || '';
  const tok = h.replace(/^Bearer\s+/i, '').trim();
  if (!tok || tok.length < 40) return null;
  const raw = await env.SYNC.get('s:' + tok);
  if (!raw) return null;
  const s = JSON.parse(raw);
  return { token: tok, uid: s.uid, email: s.email };
}

/* حد محاولات: ٨ فشل بالربع ساعة بيقفل الحساب ربع ساعة */
async function fails(env, email) {
  const raw = await env.SYNC.get('f:' + (await emailKey(email)));
  return raw ? JSON.parse(raw) : { n: 0, at: 0 };
}
async function addFail(env, email) {
  const f = await fails(env, email);
  const now = Date.now();
  const n = now - f.at > 15 * 60 * 1000 ? 1 : f.n + 1;
  await env.SYNC.put('f:' + (await emailKey(email)), JSON.stringify({ n, at: now }), { expirationTtl: 1800 });
  return n;
}
const clearFail = async (env, email) => { await env.SYNC.delete('f:' + (await emailKey(email))); };

async function loadState(env, uid) {
  const raw = await env.SYNC.get('d:' + uid);
  return raw ? JSON.parse(raw) : { rev: 0, keys: {} };
}

async function newSession(env, email) {
  const uid = await uidOf(email);
  const token = rnd(32);
  await env.SYNC.put('s:' + token, JSON.stringify({ uid, email, at: Date.now() }), { expirationTtl: SESSION_TTL });
  const st = await loadState(env, uid);
  return { ok: true, token, email, uid, rev: st.rev, keys: st.keys };
}

/* ---------- التحقق من توكن Google (JWT) بمفاتيح Google العامة ---------- */
const b64u = (s) => {
  const t = s.replace(/-/g, '+').replace(/_/g, '/');
  const pad = t.length % 4 ? '='.repeat(4 - (t.length % 4)) : '';
  return Uint8Array.from(atob(t + pad), (c) => c.charCodeAt(0));
};

let JWKS = null;
let JWKS_AT = 0;
async function googleKeys() {
  if (JWKS && Date.now() - JWKS_AT < 3600 * 1000) return JWKS;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600 } });
  const j = await r.json();
  JWKS = j.keys || [];
  JWKS_AT = Date.now();
  return JWKS;
}

async function verifyGoogle(idToken, clientId) {
  try {
    return await verifyGoogleInner(idToken, clientId);
  } catch (e) {
    return null;
  }
}

async function verifyGoogleInner(idToken, clientId) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) return null;
  const head = JSON.parse(new TextDecoder().decode(b64u(parts[0])));
  const body = JSON.parse(new TextDecoder().decode(b64u(parts[1])));
  if (head.alg !== 'RS256') return null;
  const jwk = (await googleKeys()).find((k) => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  if (body.iss !== 'accounts.google.com' && body.iss !== 'https://accounts.google.com') return null;
  if (clientId && body.aud !== clientId) return null;
  if (!body.exp || body.exp * 1000 < Date.now()) return null;
  if (!body.email) return null;
  return { email: normEmail(body.email), sub: body.sub };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    if (url.pathname === '/health') return json({ ok: true, service: 'sham-sync', v: 2 });

    /* ---------- ملح الحساب (للتشفير على الجهاز) ---------- */
    if (url.pathname === '/salt' && req.method === 'POST') {
      let b;
      try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad_json' }, 400); }
      const email = normEmail(b.email);
      if (badEmail(email)) return json({ ok: false, code: 'email' }, 400);
      const u = await readUser(env, email);
      return json({ ok: true, salt: u ? u.salt : rnd(16) });
    }

    /* ---------- إنشاء حساب ---------- */
    if (url.pathname === '/signup' && req.method === 'POST') {
      let b;
      try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad_json' }, 400); }
      const email = normEmail(b.email);
      const salt = String(b.salt || '');
      const ph = String(b.ph || '');
      if (badEmail(email)) return json({ ok: false, code: 'email' }, 400);
      if (!/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{64}$/.test(ph)) return json({ ok: false, code: 'bad_hash' }, 400);
      if (await readUser(env, email)) return json({ ok: false, code: 'exists' }, 409);
      await env.SYNC.put(await emailKey(email), JSON.stringify({ email, salt, ph, at: Date.now() }));
      return json(await newSession(env, email));
    }

    /* ---------- دخول ---------- */
    if (url.pathname === '/login' && req.method === 'POST') {
      let b;
      try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad_json' }, 400); }
      const email = normEmail(b.email);
      const ph = String(b.ph || '');
      const f = await fails(env, email);
      if (f.n >= 8 && Date.now() - f.at < 15 * 60 * 1000) return json({ ok: false, code: 'locked' }, 429);
      const u = await readUser(env, email);
      if (!u || !u.ph || u.ph !== ph) { await addFail(env, email); return json({ ok: false, code: 'creds' }, 401); }
      await clearFail(env, email);
      return json(await newSession(env, email));
    }

    /* ---------- دخول بحساب Google ---------- */
    if (url.pathname === '/google' && req.method === 'POST') {
      if (!env.GOOGLE_CLIENT_ID) return json({ ok: false, code: 'google_off' }, 503);
      let b;
      try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad_json' }, 400); }
      const g = await verifyGoogle(b.idToken, env.GOOGLE_CLIENT_ID);
      if (!g) return json({ ok: false, code: 'google_token' }, 401);
      const u = await readUser(env, g.email);
      if (!u) await env.SYNC.put(await emailKey(g.email), JSON.stringify({ email: g.email, google: g.sub, at: Date.now() }));
      return json(await newSession(env, g.email));
    }

    /* ---------- خروج ---------- */
    if (url.pathname === '/logout' && req.method === 'POST') {
      const a = await auth(env, req);
      if (a) await env.SYNC.delete('s:' + a.token);
      return json({ ok: true });
    }

    /* ---------- قراءة الحالة ---------- */
    if (url.pathname === '/state' && req.method === 'GET') {
      const a = await auth(env, req);
      if (!a) return json({ ok: false, code: 'auth' }, 401);
      const st = await loadState(env, a.uid);
      return json({ ok: true, email: a.email, rev: st.rev, keys: st.keys });
    }

    /* ---------- دفع تعديلات (دمج لكل مفتاح بوقت تعديله) ---------- */
    if (url.pathname === '/state' && req.method === 'POST') {
      const a = await auth(env, req);
      if (!a) return json({ ok: false, code: 'auth' }, 401);
      let b;
      try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad_json' }, 400); }
      const patch = b && b.patch && typeof b.patch === 'object' ? b.patch : {};
      const st = await loadState(env, a.uid);
      let changed = 0;
      for (const k of Object.keys(patch)) {
        const inc = patch[k];
        if (!inc || typeof inc !== 'object' || typeof inc.t !== 'number') continue;
        const cur = st.keys[k];
        if (!cur || inc.t >= (cur.t || 0)) { st.keys[k] = { v: inc.v, t: inc.t }; changed++; }
      }
      if (changed) {
        st.rev = (st.rev || 0) + 1;
        st.at = Date.now();
        await env.SYNC.put('d:' + a.uid, JSON.stringify(st));
      }
      return json({ ok: true, rev: st.rev, changed, keys: st.keys });
    }

    return json({ ok: false, code: 'not_found' }, 404);
  },
};
