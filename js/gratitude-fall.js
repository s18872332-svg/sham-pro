/* SHAM PRO — فيزياء سقوط الورقة داخل جرة الحمد
   أربع حركات: رفرفة خفيفة / لفّة وانزلاق / طيحة سريعة بتوقّف / متل الثلج.
   كل شي محسوب بخطوات ثابتة (dt) حتى تكون الحركة نفسها على الجهاز وبالفيديو. */

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MODES = ['feather', 'spin', 'snap', 'snow'];

/* نصف قطر الجرة عند ارتفاع معيّن (تقريب لشكل التصميم ٢) */
function jarRadiusAt(y, innerBottom, mouthY) {
  const t = Math.max(0, Math.min(1, (y - innerBottom) / (mouthY - innerBottom)));
  if (t < 0.42) return 0.82;
  if (t < 0.62) return 0.82 - (t - 0.42) * 0.55;
  return 0.71;
}

const P = {
  feather: { g: 1.95, drag: 1.35, sway: 1.45, swayZ: 0.85, freq: 1.35, amp: 1.25, spin: 0.35, tumble: 0.55, bounce: 0.0, glide: 1.2, slowmo: 0 },
  spin:    { g: 2.35, drag: 1.05, sway: 0.55, swayZ: 0.45, freq: 2.2, amp: 0.5, spin: 5.2, tumble: 1.25, bounce: 0.0, glide: 0.35, slowmo: 0 },
  snap:    { g: 3.35, drag: 0.85, sway: 0.45, swayZ: 0.35, freq: 2.6, amp: 0.42, spin: 1.1, tumble: 0.9, bounce: 0.10, glide: 0.8, slowmo: 1 },
  snow:    { g: 2.15, drag: 1.25, sway: 1.9, swayZ: 1.2, freq: 1.05, amp: 1.35, spin: 0.55, tumble: 0.45, bounce: 0.0, glide: 1.0, slowmo: 0 },
};

export function createFall(opts) {
  const innerBottom = opts.innerBottom;
  const mouthY = opts.mouthY;
  const pileTop = opts.pileTop;
  const spread = opts.spread || 0.6;
  const mode = MODES.includes(opts.mode) ? opts.mode : 'feather';
  const p = P[mode];

  function spawn(seed) {
    const rnd = mulberry32(seed >>> 0);
    const a = rnd() * Math.PI * 2;
    const rr = 0.10 + Math.pow(rnd(), 0.6) * (spread - 0.10);
    const startY = mouthY + 1.45;
    return {
      p: [(rnd() - 0.5) * 0.10, startY, 0.04 + (rnd() - 0.5) * 0.05],
      v: [(rnd() - 0.5) * 0.12, -0.10, (rnd() - 0.5) * 0.08],
      rot: [0.28 + rnd() * 0.2, rnd() * 6.28, 0.10 + rnd() * 0.15],
      av: [0.55 + rnd() * 0.4, (rnd() - 0.5) * 0.6, 0.35 + rnd() * 0.35],
      phase: rnd() * 6.28,
      freq: p.freq * (0.9 + rnd() * 0.25),
      amp: p.amp * (0.85 + rnd() * 0.35),
      drift: (rnd() - 0.5) * 0.08,
      spot: [Math.cos(a) * rr, Math.sin(a) * rr * 0.9],
      startY,
      landY: pileTop,
      landed: false,
      slideT: 0,
      settle: 0,
      scale: 1,
      squash: 1,
      flash: 0,
      t: 0,
      done: false,
    };
  }

  function step(s, dt) {
    s.t += dt;
    const R = jarRadiusAt(s.p[1], innerBottom, mouthY);

    if (!s.landed) {
      s.phase += s.freq * dt;

      const swayX = Math.sin(s.phase) * s.amp;
      const swayZ = Math.cos(s.phase * 0.73) * s.amp * 0.6;
      const speed = Math.hypot(s.v[0], s.v[1], s.v[2]) + 1e-4;

      /* تباطؤ قوي قبل القعر (إحساس slow-mo) للمود الثالث */
      let g = p.g;
      if (p.slowmo) {
        const above = s.p[1] - s.landY;
        const near = Math.max(0, Math.min(1, (0.85 - above) / 0.85));
        g = p.g * (1 - 0.92 * near * near);
      }

      s.v[0] += (-p.drag * speed * s.v[0] + swayX * p.sway + s.drift) * dt;
      s.v[2] += (-p.drag * speed * s.v[2] + swayZ * p.swayZ) * dt;
      s.v[1] += (-g - p.drag * speed * s.v[1] * 0.55) * dt;

      /* متل الثلج: منحنى S — إزاحة أفقية ناعمة */
      if (mode === 'snow') {
        const k = Math.max(0, Math.min(1, (s.startY - s.p[1]) / (s.startY - s.landY)));
        s.p[0] += Math.sin(k * Math.PI * 1.6) * 0.34 * dt;
        s.p[2] += Math.cos(k * Math.PI * 1.1) * 0.16 * dt;
      }

      s.p[0] += s.v[0] * dt;
      s.p[1] += s.v[1] * dt;
      s.p[2] += s.v[2] * dt;

      const lim = Math.max(0.10, Math.min(R - 0.22, 0.34));
      const rxz = Math.hypot(s.p[0], s.p[2]);
      if (rxz > lim) {
        const kk = lim / rxz;
        s.p[0] *= kk; s.p[2] *= kk;
        s.v[0] *= -0.35; s.v[2] *= -0.35;
        s.phase += 1.1;
      }

      /* ميلان: المود الثاني بيلف حول حاله */
      if (mode === 'spin') {
        s.rot[1] += p.spin * dt;
        s.rot[0] += Math.sin(s.phase * 1.4) * 0.35 * dt;
        s.rot[2] += Math.cos(s.phase * 1.1) * 0.25 * dt;
      } else {
        s.rot[0] += (s.av[0] * Math.sin(s.phase * 0.85) + p.tumble * 0.25) * dt;
        s.rot[1] += s.av[1] * dt * p.tumble;
        s.rot[2] += s.av[2] * Math.cos(s.phase * 0.65) * dt;
      }

      s.flash = Math.min(1, Math.max(0, (s.startY - s.p[1]) / 2.6));

      if (s.p[1] <= s.landY) {
        s.p[1] = s.landY;
        s.landed = true;
        s.slideT = 0;
        s.settle = 0;
        s.v = [s.v[0] * 0.2, p.bounce, s.v[2] * 0.2];
      }
    } else {
      s.settle += dt;
      s.slideT += dt;

      if (s.v[1] > 0) {
        s.p[1] += s.v[1] * dt;
        s.v[1] -= 5.0 * dt;
        if (s.p[1] <= s.landY) { s.p[1] = s.landY; s.v[1] = 0; }
      }

      /* انزلاق لطيف على القعر لمكانها */
      const gk = Math.min(1, dt * (mode === 'spin' ? 1.6 : 3.2) / Math.max(0.2, p.glide));
      s.p[0] += (s.spot[0] - s.p[0]) * gk;
      s.p[2] += (s.spot[1] - s.p[2]) * gk;

      /* تفتح: تنبسط بالعرض وتنضغط قليلاً بالطول ثم تعتدل */
      const u = Math.min(1, s.settle / (mode === 'snap' ? 0.55 : 0.42));
      s.squash = 1 + 0.18 * Math.sin(u * Math.PI) * (1 - u * 0.35);
      s.scale = 0.95 + 0.05 * u;

      const targetX = 1.05, targetZ = 0.15;
      const spinDown = mode === 'spin' ? Math.min(1, dt * 2.2) : Math.min(1, dt * 4.5);
      s.rot[0] += (targetX - s.rot[0]) * Math.min(1, dt * 4.5);
      s.rot[2] += (targetZ - s.rot[2]) * Math.min(1, dt * 4.5);
      if (mode === 'spin') {
        /* تكمّل لفّتها شوي وهي تستقر */
        const left = ((s.rot[1] % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const toFull = (Math.PI * 2 - left) % (Math.PI * 2);
        s.rot[1] += Math.min(toFull, 3.0 * dt * spinDown * 6) * dt * 6;
      }

      if (s.settle > 0.55) s.done = true;
    }
    return s;
  }

  function shadowOf(s) {
    const hgt = Math.max(0, s.p[1] - innerBottom);
    const k = Math.max(0.16, 1 - hgt / 2.4);
    return { x: s.p[0] * 1.02, z: s.p[2] * 1.02, opacity: 0.45 * k * k, scale: 0.5 + (1 - k) * 0.6 };
  }

  return { spawn, step, shadowOf, innerBottom, mouthY, pileTop, mode };
}
