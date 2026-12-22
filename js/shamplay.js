/* SHAM PRO — SHAM PLAY: برج الفوانيس
   لعبة حقيقية بالكامل: فانوس بيتحرك فوق البرج، بتضغط فيسقط،
   الجزء اللي برّا بيتقص وبيصير الفانوس الجاي بعرض الجزء الباقي.
   بلا صور خارجية وبلا شبكة — كل شي مرسوم على الكانفس. */
import { $, toAr, icon, toast } from './util.js';

const TAU = Math.PI * 2;

/* ---------- أنواع الفوانيس (٨) — تنفتح بالإنجازات ---------- */
const KINDS = [
  { id: 'gold',  name: 'فانوس ذهبي',   rim: '#D9C18B', glass: ['#FFE6AE', '#E9B75E', '#9C6A1E'], need: 0,   needTxt: 'من البداية' },
  { id: 'amber', name: 'فانوس عنبري',  rim: '#E3B778', glass: ['#FFD79A', '#E09B3F', '#8E4E12'], need: 3,   needTxt: '٣ طوابق' },
  { id: 'jade',  name: 'فانوس زمردي',  rim: '#9FCBB4', glass: ['#D7F3E2', '#5FA987', '#1C5A46'], need: 8,   needTxt: '٨ طوابق' },
  { id: 'rose',  name: 'فانوس وردي',   rim: '#E4A8B4', glass: ['#FFDDE4', '#D27C90', '#7C2F45'], need: 15,  needTxt: '١٥ طابق' },
  { id: 'ivory', name: 'فانوس عاجي',   rim: '#F0E7D2', glass: ['#FFFDF4', '#E4D6B4', '#9C8A5E'], need: 25,  needTxt: '٢٥ طابق' },
  { id: 'night', name: 'فانوس ليلي',   rim: '#8FB2D9', glass: ['#DCEBFF', '#6E93C4', '#25395C'], need: 40,  needTxt: '٤٠ طابق' },
  { id: 'copper',name: 'فانوس نحاسي',  rim: '#D9A184', glass: ['#FFD9C2', '#C0734A', '#6B3018'], need: 60,  needTxt: '٦٠ طابق' },
  { id: 'royal', name: 'فانوس ملكي',   rim: '#CDB6E8', glass: ['#EEDCFF', '#9B7CC4', '#3E2A5C'], need: 85,  needTxt: '٨٥ طابق' },
];

const MODES = {
  classic: { name: 'لا نهائي', spd: 1.00, over: true },
  zen:     { name: 'هدوء',     spd: 0.62, over: false },
  daily:   { name: 'تحدي اليوم', spd: 1.12, over: true },
  pro:     { name: 'محترفين',  spd: 1.55, over: true, narrow: 0.82 },
};

const STORE = (state) => {
  if (!state.shamplay || typeof state.shamplay !== 'object') state.shamplay = {};
  const s = state.shamplay;
  if (!Number.isFinite(s.best)) s.best = 0;
  if (!Number.isFinite(s.bestLevel)) s.bestLevel = 1;
  if (!Array.isArray(s.unlocked)) s.unlocked = ['gold'];
  if (!s.daily || typeof s.daily !== 'object') s.daily = {};
  return s;
};

/* مولد أرقام ثابت (تحدي اليوم لازم يكون نفسه لكل الناس بنفس اليوم) */
const seeded = (seed) => () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const daySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

/* صعوبة المرحلة: ١–١٠ هادئة وعريضة، ١١–٢٥ أسرع، ٢٦–٥٠ أحجام مختلفة، ٥١–٧٥ أصعب، ٧٦–١٠٠ احترافي */
function levelCfg(level, mode) {
  const t = Math.min(1, (level - 1) / 99);
  let spd = 0.55 + t * 1.5;
  let accel = level >= 26 ? 1 + (level - 26) * 0.012 : 1;
  if (level >= 51) spd *= 1.12;
  if (level >= 76) spd *= 1.18;
  const baseW = mode.narrow ? 0.30 : 0.34;
  const width = Math.max(0.14, baseW - t * 0.10);
  return { spd: spd * (mode.spd || 1) * accel, width };
}


const LANTERN_SYMBOL = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="spGold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#F0DCAA"/><stop offset="50%" stop-color="#D9C18B"/><stop offset="100%" stop-color="#A9853F"/>
  </linearGradient>
  <radialGradient id="spGlass" cx="50%" cy="42%" r="60%">
    <stop offset="0%" stop-color="#FFE6AE"/><stop offset="55%" stop-color="#E9B75E"/><stop offset="100%" stop-color="#9C6A1E"/>
  </radialGradient>
  <symbol id="spLantern" viewBox="0 0 100 150">
    <circle cx="50" cy="8" r="5" fill="url(#spGold)"/>
    <path d="M38 18h24l6 10H32z" fill="url(#spGold)"/>
    <path d="M32 28h36l-3 6H35z" fill="#8A6B33"/>
    <path d="M30 34h40l6 12v58l-6 12H30l-6-12V46z" fill="url(#spGold)"/>
    <path d="M36 44h28v58H36z" fill="url(#spGlass)"/>
    <path d="M50 44c8 8 12 18 12 29s-4 21-12 29c-8-8-12-18-12-29s4-21 12-29z" fill="#FFF3D2" opacity=".7"/>
    <path d="M30 104h40l-4 10H34z" fill="#8A6B33"/>
    <path d="M44 114h12l-2 8h-8z" fill="url(#spGold)"/>
    <path d="M50 122v14" stroke="url(#spGold)" stroke-width="3"/>
    <circle cx="50" cy="140" r="5" fill="url(#spGold)"/>
  </symbol>
</defs></svg>`;

/* ---------- الشاشات ---------- */
export function render(root, state, save, opt = {}) {
  const view = opt.view || 'pick';
  if (view === 'start') return renderStart(root, state, save, () => { location.hash = '#/games'; });
  return renderSection(root, state, save);
}

/* قسم SHAM PLAY */
export function renderSection(root, state, save) {
  const s = STORE(state);
  const dailyDone = s.daily.date === String(daySeed());
  root.innerHTML = LANTERN_SYMBOL + `
    <div class="page-head">
      <div><h1>SHAM <span class="gold">PLAY</span></h1><div class="sub">ألعاب شام برو · بلا إنترنت</div></div>
    </div>
    <div class="page">
      <button class="sp-hero" id="spStart">
        <svg class="sp-art" viewBox="0 0 200 150" aria-hidden="true">
          <g class="sp-lant"><use href="#spLantern"/></g>
          <g opacity=".9">
            <rect x="52" y="112" width="96" height="16" rx="6" fill="rgba(255,196,107,.10)" stroke="#D9C18B" stroke-opacity=".6"/>
            <rect x="58" y="94" width="84" height="16" rx="6" fill="rgba(255,196,107,.10)" stroke="#D9C18B" stroke-opacity=".6"/>
            <rect x="64" y="76" width="72" height="16" rx="6" fill="rgba(255,196,107,.10)" stroke="#D9C18B" stroke-opacity=".6"/>
          </g>
        </svg>
        <span class="sp-txt">
          <span class="k">اللعبة الأولى</span>
          <b>برج الفوانيس</b>
          <small>١٠٠ مرحلة · توازن البرج · تطابق مثالي</small>
          <span class="sp-go">العب الآن</span>
        </span>
      </button>

      <div class="sp-row" id="spQuiz">
        <span class="sp-ico">${icon('star', 20)}</span>
        <span class="sp-rt"><b>المسابقات</b><small>تحدي اليوم · ٦ أبواب · ٩٠ سؤالًا</small></span>
        <span class="sp-badge">لعبة</span>
      </div>

      <div class="sp-row locked">
        <span class="sp-ico">${icon('crescent', 20)}</span>
        <span class="sp-rt"><b>لعبة جديدة قريبًا</b><small>نشتغل عليها</small></span>
        <span class="sp-badge">🔒</span>
      </div>

      <div class="sp-stats">
        <div><b>${toAr(s.best)}</b><small>أعلى نتيجة</small></div>
        <div><b>${toAr(s.bestLevel)}</b><small>أعلى مرحلة</small></div>
        <div><b>${toAr(s.unlocked.length)}/${toAr(KINDS.length)}</b><small>فوانيس</small></div>
      </div>

      <div class="sp-note">كل الألعاب تشتغل بلا إنترنت</div>
    </div>`;

  $('#spStart', root).addEventListener('click', () => { location.hash = '#/games/play'; });
  $('#spQuiz', root).addEventListener('click', () => { location.hash = '#/quiz'; });
}

/* ---------- شاشة البداية ---------- */
function renderStart(root, state, save, back) {
  const s = STORE(state);
  const dailyDone = s.daily.date === String(daySeed());
  root.innerHTML = LANTERN_SYMBOL + `
    <div class="sp-start">
      <div class="sp-sky"><span class="sp-crescent">${icon('crescent', 26)}</span></div>
      <div class="sp-head">
        <div class="k">SHAM PLAY</div>
        <h1>برج الفوانيس</h1>
        <p>سقّط الفانوس بالوسط… كل ما زاغ بيزيد الميل، وكل تطابق مثالي بيرجّع التوازن</p>
      </div>
      <div class="sp-modes">
        <button class="sp-mode on" data-mode="classic"><b>لا نهائي</b><small>الوضع الأساسي</small></button>
        <button class="sp-mode" data-mode="daily"><b>تحدي اليوم</b><small>${dailyDone ? 'لعبت اليوم · ' + toAr(s.daily.score || 0) : 'جولة وحدة باليوم'}</small></button>
        <button class="sp-mode" data-mode="zen"><b>هدوء</b><small>بلا نهاية</small></button>
        <button class="sp-mode" data-mode="pro"><b>محترفين</b><small>أسرع وأضيق</small></button>
      </div>
      <div class="sp-best">
        <div><b>${toAr(s.best)}</b><small>أعلى نتيجة</small></div>
        <div><b>${toAr(s.bestLevel)}</b><small>أعلى مرحلة</small></div>
      </div>
      <button class="btn solid sp-cta" id="spGo">ابدأ اللعب</button>
      <button class="btn sp-back" id="spBack">رجوع</button>
    </div>`;
  let mode = 'classic';
  root.querySelectorAll('.sp-mode').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.sp-mode').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    mode = b.dataset.mode;
  }));
  $('#spBack', root).addEventListener('click', back);
  $('#spGo', root).addEventListener('click', () => mountGame(root, state, save, { mode }));
}

/* ---------- اللعبة ---------- */
function mountGame(root, state, save, opt = {}) {
  const s = STORE(state);
  const modeKey = opt.mode || 'classic';
  const mode = MODES[modeKey] || MODES.classic;
  const rnd = modeKey === 'daily' ? seeded(daySeed()) : Math.random;

  root.innerHTML = LANTERN_SYMBOL + `
    <div class="sp-play">
      <div class="sp-hud">
        <div class="h"><small>النقاط</small><b id="spScore">٠</b></div>
        <div class="h mid"><small>المرحلة</small><b id="spLevel">١ / ١٠٠</b><i class="bar"><span id="spBar"></span></i></div>
        <div class="h left"><small>سلسلة</small><b id="spStreak">٠×</b></div>
      </div>
      <div class="sp-bal" id="spBal">
        <span class="sp-bal-track"><i></i><b id="spBalNeedle"></b></span>
        <small id="spBalTxt">متوازن</small>
      </div>
      <canvas id="spCanvas" aria-label="برج الفوانيس"></canvas>
      <div class="sp-chip" id="spChip"></div>
      <div class="sp-foot">
        <div class="sp-hint" id="spHint">اضغط لتسقيط الفانوس · خلّيه بالوسط</div>
        <button class="sp-drop" id="spDrop" aria-label="سقّط الفانوس">
          <svg viewBox="0 0 100 150" width="34" height="51"><use href="#spLantern"/></svg>
        </button>
        <button class="sp-exit" id="spExit">خروج</button>
      </div>
      <div class="sp-over" id="spOver" hidden>
        <div class="sp-card">
          <div class="k">انتهت الجولة</div>
          <div class="big" id="spFinal">٠</div>
          <div class="sp-line" id="spFinalLine"></div>
          <div class="sp-unlock" id="spUnlock"></div>
          <button class="btn solid" id="spAgain">أعد المحاولة</button>
          <button class="btn" id="spHome">القسم</button>
        </div>
      </div>
    </div>`;

  const cv = $('#spCanvas', root);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);

  const resize = () => {
    const r = cv.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(320, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };

  /* حالة اللعبة */
  const G = {
    level: 1, score: 0, streak: 0, best: s.best,
    blocks: [],            // {x, w, y, kind}
    moving: null,          // {x, w, dir, kind}
    falling: [],           // قطع مقصوصة
    camY: 0, camTarget: 0,
    over: false, paused: false,
    fall: null,
    bal: 0, tilt: 0, tiltVel: 0, tiltTarget: 0, pivotX: 0,
    collapsing: false, collapseT: 0, collapseReason: '',
    drops: 0, perfect: 0, t0: 0, last: 0, raf: 0,
  };

  const baseW = () => W * (mode.narrow ? 0.30 : 0.34);
  const hoverGap = () => Math.max(26, Math.min(64, W * 0.155));   /* فراغ النزول فوق البرج */
  const floorH = () => Math.max(46, Math.min(84, W * 0.205));

  function reset() {
    resize();
    G.level = 1; G.score = 0; G.streak = 0; G.blocks = []; G.falling = [];
    G.camY = 0; G.camTarget = 0; G.over = false; G.drops = 0; G.perfect = 0;
    G.bal = 0; G.tilt = 0; G.tiltVel = 0; G.tiltTarget = 0;
    G.collapsing = false; G.collapseT = 0; G.collapseReason = ''; G.fall = null;
    const w = baseW();
    G.blocks.push({ x: W / 2 - w / 2, w, y: 0, kind: KINDS[0], base: true });
    G.pivotX = W / 2;
    spawn();
    syncHud();
  }

  function kindFor(i) {
    const pool = KINDS.filter((k) => s.unlocked.includes(k.id));
    return pool[i % pool.length];
  }

  function spawn() {
    const cfg = levelCfg(G.level, mode);
    const top = G.blocks[G.blocks.length - 1];
    /* كل فانوس بينزل بعرضه الكامل — العرض بيتغيّر بالمرحلة بس ما بينقص بالقص */
    const w = Math.max(W * 0.15, Math.min(W * 0.46, W * cfg.width * (0.9 + rnd() * 0.22)));
    const cx = top.x + top.w / 2;
    G.moving = {
      x: cx - w / 2 + (rnd() - 0.5) * Math.max(W * 0.34, top.w * 1.1),
      w,
      dir: rnd() < 0.5 ? -1 : 1,
      spd: (W * 0.30) * cfg.spd,
      kind: kindFor(G.blocks.length),
    };
    G.moving.x = Math.max(6, Math.min(W - w - 6, G.moving.x));
  }

  function drop() {
    if (G.over || G.collapsing || !G.moving || G.fall) return;
    const m = G.moving;
    /* الفانوس يبدأ النزول من فوق بفراغ واضح، وبيرك على اللي تحته، وبعدها بيلزق */
    G.fall = { x: m.x, w: m.w, kind: m.kind, idx: G.blocks.length, yOff: -hoverGap(), vy: 0, landed: false, settle: 0 };
    G.moving = null;
    syncHud();
  }

  /* أول ما يبرك ويستقر — هون بيتحسب كل شي (توازن، نقاط، مرحلة) */
  function commitDrop(f) {
    G.fall = null;
    const top = G.blocks[G.blocks.length - 1];
    const m = { x: f.x, w: f.w, kind: f.kind };
    const overlap = Math.min(m.x + m.w, top.x + top.w) - Math.max(m.x, top.x);

    /* الفانوس بينزل كامل بعرضه — ما في قص */
    const y = -(G.blocks.length) * floorH();
    const off = (m.x + m.w / 2) - (top.x + top.w / 2);
    const u = Math.max(-1.6, Math.min(1.6, off / Math.max(18, top.w * 0.5)));
    const centerOff = Math.abs(off);
    const perfect = centerOff < Math.max(3, W * 0.012);

    const nx = perfect ? top.x + (top.w - m.w) / 2 : m.x;
    G.blocks.push({ x: nx, w: m.w, y, kind: m.kind, perfect });
    G.drops += 1;
    G.pivotX = G.blocks[0].x + G.blocks[0].w / 2;

    if (perfect) {
      G.streak += 1; G.perfect += 1;
      G.bal *= 0.22;                       /* التطابق المثالي يرجّع البرج مستقيم */
      G.score += 50 + G.streak * 15;
    } else {
      G.streak = 0;
      G.bal += u * 0.46;                   /* كل ما زاد الانزياح زاد الميل */
      G.score += Math.max(4, Math.round(11 - Math.abs(u) * 5));
    }
    if (mode.zen) G.bal = Math.max(-0.8, Math.min(0.8, G.bal));
    G.tiltTarget = G.bal * 0.118;

    /* توسيط البرج: يضل قدّام اللاعب على الشاشة، ويقدر يميل بنفس الاتجاه */
    const band = W * 0.055;
    const com = G.blocks.reduce((a, b) => a + (b.x + b.w / 2), 0) / G.blocks.length;
    const ex = com - W / 2;
    if (Math.abs(ex) > band) {
      const dx = Math.sign(ex) * (Math.abs(ex) - band);
      G.blocks.forEach((b) => { b.x -= dx; });
      G.pivotX = G.blocks[0].x + G.blocks[0].w / 2;
    }

    if (overlap <= 1) { collapse('miss'); return; }        /* نزل برّا البرج */
    if (!mode.zen && Math.abs(G.bal) >= 0.95) { collapse('lean'); return; }  /* مال زيادة وطاح */

    G.level = Math.min(100, 1 + Math.floor(G.drops / 4));
    G.camTarget = Math.max(0, (G.blocks.length - 4) * floorH());
    spawn();
    syncHud();

    /* إنجاز: فانوس جديد */
    const next = KINDS.find((k) => !s.unlocked.includes(k.id) && G.blocks.length >= k.need);
    if (next) {
      s.unlocked.push(next.id);
      save();
      chip(`انفتح ${next.name} ✦`);
    }
    if (G.score > s.best) { s.best = G.score; save(); }
    if (G.level > s.bestLevel) { s.bestLevel = G.level; save(); }
  }

  /* انهيار البرج: كل طابق بيطيح وبيتقلّب */
  function collapse(reason) {
    if (G.collapsing || G.over) return;
    G.collapsing = true; G.collapseT = 0; G.collapseReason = reason;
    G.finalBlocks = G.blocks.length;
    const dir = G.bal === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(G.bal);
    const fh = floorH();
    G.falling = G.blocks.map((b, i) => ({
      x: b.x, y: b.y - fh, w: b.w, kind: b.kind,
      vx: dir * (26 + i * 9) * (0.65 + Math.random() * 0.7),
      vy: -30 - Math.random() * 70,
      rot: 0, vr: dir * (0.9 + Math.random() * 1.7),
    }));
    G.blocks = [];
    G.moving = null;
  }

  let chipT = 0;
  function chip(txt) {
    const el = $('#spChip', root);
    if (!el) return;
    el.textContent = txt;
    el.classList.add('on');
    clearTimeout(chipT);
    chipT = setTimeout(() => el.classList.remove('on'), 1800);
  }

  function syncHud() {
    const el = (id) => $('#' + id, root);
    if (el('spScore')) el('spScore').textContent = toAr(G.score);
    if (el('spLevel')) el('spLevel').textContent = `${toAr(G.level)} / ${toAr(100)}`;
    if (el('spStreak')) el('spStreak').textContent = `${toAr(G.streak)}×`;
    if (el('spBar')) el('spBar').style.width = `${Math.min(100, (G.level / 100) * 100)}%`;
    const bal = Math.max(-1, Math.min(1, G.bal));
    const box = el('spBal'), nd = el('spBalNeedle'), tx = el('spBalTxt');
    if (nd) nd.style.left = `${50 + bal * 50}%`;
    if (box) {
      box.classList.toggle('warn', Math.abs(bal) >= 0.55 && Math.abs(bal) < 0.8);
      box.classList.toggle('danger', Math.abs(bal) >= 0.8);
    }
    if (tx) tx.textContent = Math.abs(bal) < 0.2 ? 'متوازن' : (Math.abs(bal) < 0.55 ? 'ميل خفيف' : (Math.abs(bal) < 0.8 ? 'بيميل' : 'بده يوقع!'));
  }

  function endRun() {
    if (G.over) return;
    G.over = true;
    cancelAnimationFrame(G.raf);
    const isBest = G.score > s.best;
    if (isBest) { s.best = G.score; }
    if (G.level > s.bestLevel) s.bestLevel = G.level;
    if (modeKey === 'daily') s.daily = { date: String(daySeed()), score: G.score };
    save();
    const over = $('#spOver', root);
    $('#spFinal', root).textContent = toAr(G.score);
    const why = G.collapseReason === 'lean' ? 'البرج مال ووقع · ' : (G.collapseReason === 'miss' ? 'الفانوس نزل برّا البرج · ' : '');
    $('#spFinalLine', root).innerHTML = `${why}${toAr(G.finalBlocks ?? G.blocks.length)} طابق · المرحلة ${toAr(G.level)} · ${toAr(G.perfect)} تطابق مثالي${isBest ? ' · <b class="gold">أفضل نتيجة</b>' : ''}`;
    const nextKind = KINDS.find((k) => !s.unlocked.includes(k.id));
    const built = G.finalBlocks ?? G.blocks.length;
    $('#spUnlock', root).innerHTML = nextKind
      ? `الفانوس الجاي: <b>${nextKind.name}</b> — بعد ${toAr(Math.max(0, nextKind.need - built))} طابق`
      : 'كل الفوانيس مفتوحة ✦';
    over.hidden = false;
  }

  /* ---------- الرسم ---------- */
  /* فانوس عربي حقيقي: طاقية معدنية + قبة + طوق + جسم بزجاج ملوّن ونوافذ مقوّسة + قاعدة.
     القطعة بتملأ خليتها من أول بكسل لآخر بكسل: الطاقية فوق بعرض القاعدة بالظبط،
     فقاعدة الفانوس العلوي بتنزل على طاقية اللي تحته بتماس كامل — صفر فراغ. */
  function drawLantern(c, x, y, w, h, kind, glow = 1) {
    const rim = kind.rim;
    const dark = (f) => {
      const n = parseInt(rim.slice(1), 16);
      return `rgb(${Math.round(((n >> 16) & 255) * f)},${Math.round(((n >> 8) & 255) * f)},${Math.round((n & 255) * f)})`;
    };
    c.save();
    c.translate(x, y);
    const metal = c.createLinearGradient(0, 0, 0, h);
    metal.addColorStop(0, kind.glass[0]); metal.addColorStop(0.45, rim); metal.addColorStop(1, dark(0.5));
    const glass = c.createLinearGradient(0, h * 0.28, 0, h * 0.86);
    glass.addColorStop(0, kind.glass[0]); glass.addColorStop(0.5, kind.glass[1]); glass.addColorStop(1, kind.glass[2]);
    const lw = Math.max(1.1, Math.min(2.4, w * 0.032));
    const X = (u) => u * w, Y = (v) => v * h;
    const capW = 0.80;          /* عرض الطاقية = عرض صحن القاعدة بالظبط */

    /* الطاقية — أول بكسل بالخلية */
    c.fillStyle = metal;
    c.fillRect(X(0.5 - capW / 2), 0, w * capW, h * 0.058);
    c.fillStyle = dark(0.62);
    c.fillRect(X(0.5 - capW / 2), h * 0.05, w * capW, Math.max(1, h * 0.008));

    /* القبة (كتفين مقوّسين) */
    c.beginPath();
    c.moveTo(X(0.5 - capW / 2), Y(0.058));
    c.bezierCurveTo(X(0.5 - capW / 2), Y(0.150), X(0.5 - 0.32), Y(0.185), X(0.5 - 0.32), Y(0.238));
    c.lineTo(X(0.5 + 0.32), Y(0.238));
    c.bezierCurveTo(X(0.5 + 0.32), Y(0.185), X(0.5 + capW / 2), Y(0.150), X(0.5 + capW / 2), Y(0.058));
    c.closePath();
    c.fillStyle = metal; c.fill();
    c.strokeStyle = dark(0.62); c.lineWidth = lw * 0.9; c.stroke();
    c.save(); c.clip();
    const hg = c.createLinearGradient(0, Y(0.058), 0, Y(0.238));
    hg.addColorStop(0, 'rgba(255,255,255,.40)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hg; c.fillRect(0, Y(0.058), w, h * 0.19);
    c.restore();

    /* الطوق */
    c.fillStyle = metal;
    c.fillRect(X(0.5 - 0.29), Y(0.234), w * 0.58, h * 0.042);

    /* الجسم */
    const yTop = 0.274, yBot = 0.845, bwT = 0.60, bwB = 0.72;
    const body = new Path2D();
    body.moveTo(X(0.5 - bwT / 2), Y(yTop));
    body.lineTo(X(0.5 - bwB / 2), Y(yBot));
    body.lineTo(X(0.5 + bwB / 2), Y(yBot));
    body.lineTo(X(0.5 + bwT / 2), Y(yTop));
    body.closePath();
    c.fillStyle = glass; c.fill(body);
    c.save(); c.clip(body);
    /* ضوء جوّا الزجاج (بدل الهالة اللي كانت حوالين الفانوس) */
    if (glow > 0) {
      const lg = c.createRadialGradient(X(0.5), Y(0.60), 2, X(0.5), Y(0.60), w * 0.55);
      lg.addColorStop(0, 'rgba(255,214,140,' + (0.55 * glow) + ')');
      lg.addColorStop(1, 'rgba(255,214,140,0)');
      c.fillStyle = lg; c.fillRect(0, Y(yTop), w, h * 0.58);
    }
    const hi = c.createLinearGradient(X(0.18), Y(0.3), X(0.34), Y(0.85));
    hi.addColorStop(0, 'rgba(255,255,255,.26)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hi; c.fillRect(0, Y(yTop), w, h * 0.58);
    c.strokeStyle = rim; c.lineWidth = lw;
    for (let i = 0; i < 3; i++) {
      const aw = w * 0.17, ax = X(0.5) + (i - 1) * w * 0.21 - aw / 2, ay = Y(0.355);
      c.beginPath();
      c.moveTo(ax, ay + h * 0.40);
      c.lineTo(ax, ay + h * 0.14);
      c.quadraticCurveTo(ax + aw / 2, ay, ax + aw, ay + h * 0.14);
      c.lineTo(ax + aw, ay + h * 0.40);
      c.stroke();
    }
    c.beginPath(); c.moveTo(X(0.5 - bwT / 2), Y(0.60)); c.lineTo(X(0.5 + bwT / 2), Y(0.60)); c.stroke();
    c.restore();
    c.strokeStyle = rim; c.lineWidth = lw * 1.2; c.stroke(body);

    /* القاعدة */
    c.beginPath();
    c.moveTo(X(0.5 - bwB / 2), Y(0.838));
    c.lineTo(X(0.5 - capW / 2), Y(0.918));
    c.lineTo(X(0.5 + capW / 2), Y(0.918));
    c.lineTo(X(0.5 + bwB / 2), Y(0.838));
    c.closePath();
    c.fillStyle = metal; c.fill();
    c.strokeStyle = dark(0.62); c.lineWidth = lw * 0.8; c.stroke();
    /* صحن القاعدة — لآخر بكسل بالخلية، بنفس عرض الطاقية */
    c.fillStyle = dark(0.70);
    c.fillRect(X(0.5 - capW / 2), Y(0.916), w * capW, h * 0.084);
    c.fillStyle = metal;
    c.fillRect(X(0.5 - capW / 2), Y(0.916), w * capW, h * 0.028);
    c.restore();
  }

  function draw() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - (G.last || now)) / 1000);
    G.last = now;

    ctx.clearRect(0, 0, W, H);
    /* سماء */
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#123A31'); sky.addColorStop(0.45, '#102D28'); sky.addColorStop(1, '#071512');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    /* نجوم */
    ctx.fillStyle = 'rgba(245,242,233,.55)';
    for (let i = 0; i < 46; i++) {
      const sx = ((i * 97.13) % W), sy = ((i * 53.7) % H);
      ctx.globalAlpha = 0.15 + ((i * 37) % 50) / 100;
      ctx.beginPath(); ctx.arc(sx, sy, (i % 3) * 0.5 + 0.7, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    /* هلال */
    ctx.save();
    ctx.translate(W - 46, 44);
    ctx.fillStyle = 'rgba(217,193,139,.9)';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(6, -3, 11.5, 0, TAU); ctx.fill();
    ctx.restore();

    const fh = floorH();
    const camY = G.camY;
    const groundY = H - 74;

    /* ميلان البرج — نابض ناعم حول نقطة ارتكاز القاعدة */
    G.tiltVel += ((G.tiltTarget - G.tilt) * 95 - G.tiltVel * 9.5) * dt;
    G.tilt += G.tiltVel * dt;

    const pivotX = G.pivotX || W / 2;
    ctx.save();
    ctx.translate(pivotX, groundY + camY);
    ctx.rotate(G.tilt);
    ctx.translate(-pivotX, -(groundY + camY));

    /* الانهيار: الطوابق تطيح وبتتقلّب */
    if (G.collapsing) {
      G.collapseT += dt;
      for (const f of G.falling) {
        f.vy += 1500 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.rot += f.vr * dt;
        ctx.save();
        ctx.translate(f.x + f.w / 2, groundY + f.y + camY);
        ctx.rotate(f.rot);
        ctx.globalAlpha = 0.95;
        drawLantern(ctx, -f.w / 2, 0, f.w, fh, f.kind, 0.7);
        ctx.restore();
      }
      if (G.collapseT > 1.05 && !G.over) { ctx.restore(); endRun(); return; }
    }

    /* البرج */
    G.blocks.forEach((b, i) => {
      const y = groundY - (i + 1) * fh + camY;
      if (y > H + 60 || y < -fh * 2) return;
      drawLantern(ctx, b.x, y, b.w, fh, b.kind, b.perfect ? 1.15 : 0.75);
    });

    /* الفانوس النازل: فراغ → بروك → لزق */
    if (G.fall) {
      const f = G.fall;
      const landY = groundY - (f.idx + 1) * fh + camY;
      if (!f.landed) {
        f.vy += 1500 * dt;
        f.yOff += f.vy * dt;
        if (f.yOff >= 0) { f.yOff = 0; f.vy = 0; f.landed = true; f.settle = 0; }
      } else {
        f.settle += dt;
      }
      const sq = f.landed ? 1 - 0.07 * Math.max(0, 1 - f.settle / 0.12) : 1;   /* بروك ناعم بلا ارتداد */
      ctx.save();
      ctx.translate(f.x + f.w / 2, landY + fh + f.yOff);
      ctx.scale(1, sq);
      drawLantern(ctx, -f.w / 2, -fh, f.w, fh, f.kind, 1.3);
      ctx.restore();
      if (f.landed && f.settle >= 0.12 && !G.over) commitDrop(f);
    }

    /* الفانوس المتحرك — معلّق فوق البرج بفراغ */
    if (G.moving && !G.over) {
      const m = G.moving;
      m.x += m.dir * m.spd * dt;
      if (m.x <= 4) { m.x = 4; m.dir = 1; }
      if (m.x + m.w >= W - 4) { m.x = W - 4 - m.w; m.dir = -1; }
      const topIdx = G.blocks.length;
      const landY = groundY - (topIdx + 1) * fh + camY;
      const y = landY - hoverGap();
      const sway = Math.sin(now / 420) * 0.035;
      ctx.save();
      ctx.translate(m.x + m.w / 2, y);
      ctx.rotate(sway);
      drawLantern(ctx, -m.w / 2, 0, m.w, fh, m.kind, 1.25);
      ctx.restore();
      /* خط النزول */
      ctx.strokeStyle = 'rgba(217,193,139,.20)';
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(m.x + m.w / 2, y + fh); ctx.lineTo(m.x + m.w / 2, landY); ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();

    /* كاميرا ناعمة */
    G.camY += (G.camTarget - G.camY) * Math.min(1, dt * 8);

    if (!G.over) G.raf = requestAnimationFrame(draw);
  }

  /* ---------- الأحداث ---------- */
  const onDrop = (e) => { if (e) e.preventDefault(); drop(); };
  cv.addEventListener('pointerdown', onDrop, { passive: false });
  $('#spDrop', root).addEventListener('click', onDrop);
  const onKey = (e) => { if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); drop(); } };
  window.addEventListener('keydown', onKey);

  const cleanup = () => {
    clearTimeout(chipT);
    cancelAnimationFrame(G.raf);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    window.__screenCleanup = null;
  };
  const onResize = () => { const oldW = W; resize(); if (oldW) { const k = W / oldW; G.blocks.forEach((b) => { b.x *= k; b.w *= k; }); if (G.moving) { G.moving.x *= k; G.moving.w *= k; } } };
  window.addEventListener('resize', onResize);
  window.__screenCleanup = cleanup;

  $('#spExit', root).addEventListener('click', () => { cleanup(); renderStart(root, state, save, () => { location.hash = '#/games'; }); });
  $('#spAgain', root).addEventListener('click', () => { cleanup(); mountGame(root, state, save, { mode: modeKey }); });
  $('#spHome', root).addEventListener('click', () => { cleanup(); location.hash = '#/games'; });

  window.__sp = G;   /* مقبض للاختبار الآلي فقط */
  requestAnimationFrame(() => { resize(); reset(); G.last = 0; draw(); });
}
