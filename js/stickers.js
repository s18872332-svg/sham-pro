/* SHAM PRO — ستكرات رمضان والمناسبات: PNG شفاف ٥١٢×٥١٢، مرسومة بالكود بنفس هوية التطبيق */
import { $, $$, icon, toast } from './util.js';

const S = 512;
const GOLD = '#D9C18B', GOLD_D = '#B08F52', CREAM = '#F5F2E9', WINE = '#5A1B2D', GREEN = '#1B5243', INK = '#102D28';

const TAU = Math.PI * 2;

function rr(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}

function star(x, cx, cy, r, n = 5) {
  x.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rad = i % 2 ? r * 0.42 : r;
    const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  }
  x.closePath();
}

function crescent(x, cx, cy, R, off, color) {
  /* هلال كمسار واحد (evenodd) — بيشتغل فوق أي خلفية بلا ما يمحوها */
  x.save();
  x.fillStyle = color;
  x.beginPath();
  x.arc(cx, cy, R, 0, TAU);
  x.arc(cx + off, cy - R * 0.06, R, 0, TAU, true);
  x.fill('evenodd');
  x.restore();
}

function glow(x, cx, cy, r, color = '217,193,139', a = 0.3) {
  const g = x.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  g.addColorStop(0, `rgba(${color},${a})`);
  g.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = g;
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
}

function band(x, text, cy, opts = {}) {
  const fs = opts.fs || 46;
  const pad = opts.pad || 34;
  x.save();
  x.font = `700 ${fs}px Cairo, sans-serif`;
  x.direction = 'rtl';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const w = x.measureText(text).width + pad * 2;
  const h = fs * 1.9;
  x.fillStyle = opts.fill || WINE;
  rr(x, 256 - w / 2, cy - h / 2, w, h, h / 2);
  x.fill();
  if (opts.stroke !== false) {
    x.lineWidth = 4; x.strokeStyle = GOLD; x.stroke();
  }
  x.fillStyle = opts.ink || GOLD;
  x.fillText(text, 256, cy + fs * 0.06);
  x.restore();
}

function frameCrescent(x) {
  glow(x, 256, 230, 210, '217,193,139', 0.15);
  crescent(x, 236, 240, 150, 54, GOLD);
  x.fillStyle = GOLD;
  star(x, 336, 300, 26); x.fill();
  x.fillStyle = CREAM;
  star(x, 402, 246, 15); x.fill();
  star(x, 316, 388, 11); x.fill();
}

export const STICKERS = [
  {
    id: 'hilal', group: 'ramadan', label: 'هلال',
    draw(x) {
      frameCrescent(x);
      x.fillStyle = 'rgba(217,193,139,.85)';
      [[150, 352, 7], [186, 300, 5], [168, 392, 4]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); });
    },
  },
  {
    id: 'fanous', group: 'ramadan', label: 'فانوس',
    draw(x) {
      glow(x, 256, 270, 200, '255,214,140', 0.16);
      x.strokeStyle = GOLD; x.lineWidth = 10; x.lineCap = 'round';
      x.beginPath(); x.arc(256, 96, 26, Math.PI * 0.15, Math.PI * 0.85, true); x.stroke();
      x.fillStyle = WINE;
      rr(x, 206, 120, 100, 40, 12); x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 6; x.stroke();
      /* body */
      x.beginPath();
      x.moveTo(196, 168); x.lineTo(316, 168); x.lineTo(338, 350); x.lineTo(174, 350); x.closePath();
      x.fillStyle = WINE; x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 7; x.stroke();
      /* glass */
      x.beginPath();
      x.moveTo(212, 186); x.lineTo(300, 186); x.lineTo(316, 330); x.lineTo(196, 330); x.closePath();
      const g = x.createLinearGradient(0, 186, 0, 330);
      g.addColorStop(0, '#FFE7AE'); g.addColorStop(1, '#E8B45C');
      x.fillStyle = g; x.fill();
      x.strokeStyle = 'rgba(90,27,45,.5)'; x.lineWidth = 3;
      for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(200 + i * 28, 186); x.lineTo(188 + i * 28, 330); x.stroke(); }
      /* base */
      x.fillStyle = WINE;
      rr(x, 200, 350, 112, 30, 10); x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 6; x.stroke();
      x.fillStyle = GOLD;
      rr(x, 236, 380, 40, 16, 6); x.fill();
    },
  },
  {
    id: 'sajjada', group: 'ramadan', label: 'سجادة',
    draw(x) {
      x.save();
      /* rug body */
      x.beginPath();
      x.moveTo(120, 430); x.lineTo(120, 190);
      x.quadraticCurveTo(120, 96, 256, 96);
      x.quadraticCurveTo(392, 96, 392, 190);
      x.lineTo(392, 430); x.closePath();
      const rg = x.createLinearGradient(120, 96, 392, 430);
      rg.addColorStop(0, '#7A2440'); rg.addColorStop(1, '#4A1226');
      x.fillStyle = rg; x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 9; x.stroke();
      /* inner border */
      x.beginPath();
      x.moveTo(150, 414); x.lineTo(150, 196);
      x.quadraticCurveTo(150, 126, 256, 126);
      x.quadraticCurveTo(362, 126, 362, 196);
      x.lineTo(362, 414); x.closePath();
      x.strokeStyle = 'rgba(217,193,139,.75)'; x.lineWidth = 4; x.stroke();
      /* mihrab arch inside */
      x.beginPath();
      x.moveTo(196, 380); x.lineTo(196, 240);
      x.quadraticCurveTo(196, 178, 256, 178);
      x.quadraticCurveTo(316, 178, 316, 240);
      x.lineTo(316, 380); x.closePath();
      x.strokeStyle = GOLD; x.lineWidth = 5; x.stroke();
      x.fillStyle = 'rgba(245,242,233,.14)'; x.fill();
      x.fillStyle = 'rgba(217,193,139,.75)';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        x.beginPath(); x.arc(226 + c * 30, 268 + r * 34, 4.2, 0, TAU); x.fill();
      }
      /* شريط سفلي بنقشة معينات */
      x.fillStyle = 'rgba(217,193,139,.9)';
      x.fillRect(150, 386, 212, 5);
      for (let i = 0; i < 6; i++) {
        const px = 168 + i * 35;
        x.beginPath(); x.moveTo(px, 402); x.lineTo(px + 8, 412); x.lineTo(px, 422); x.lineTo(px - 8, 412); x.closePath(); x.fill();
      }
      /* tassels */
      x.strokeStyle = GOLD; x.lineWidth = 6; x.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const px = 132 + i * 41;
        x.beginPath(); x.moveTo(px, 430); x.lineTo(px, 462); x.stroke();
      }
      x.restore();
    },
  },
  {
    id: 'tamr', group: 'ramadan', label: 'تمر',
    draw(x) {
      glow(x, 256, 300, 190, '217,193,139', 0.11);
      /* plate */
      x.beginPath(); x.ellipse(256, 366, 150, 34, 0, 0, TAU);
      x.fillStyle = 'rgba(217,193,139,.9)'; x.fill();
      x.beginPath(); x.ellipse(256, 358, 150, 34, 0, 0, TAU);
      x.fillStyle = GOLD_D; x.fill();
      /* dates */
      const dates = [[196, 330, -0.4], [250, 322, 0], [304, 330, 0.4], [222, 292, -0.2], [284, 292, 0.2]];
      dates.forEach(([cx, cy, rot]) => {
        x.save(); x.translate(cx, cy); x.rotate(rot);
        x.beginPath(); x.ellipse(0, 0, 34, 50, 0, 0, TAU);
        const g = x.createLinearGradient(-30, -44, 30, 44);
        g.addColorStop(0, '#7A3B1E'); g.addColorStop(0.55, '#4E2312'); g.addColorStop(1, '#2E1409');
        x.fillStyle = g; x.fill();
        x.strokeStyle = 'rgba(240,224,184,.35)'; x.lineWidth = 3; x.stroke();
        x.beginPath(); x.ellipse(-8, -18, 7, 13, -0.3, 0, TAU);
        x.fillStyle = 'rgba(255,255,255,.22)'; x.fill();
        x.restore();
      });
      /* leaf */
      x.save(); x.translate(330, 236); x.rotate(-0.5);
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(52, -28, 92, 6); x.quadraticCurveTo(48, 30, 0, 0);
      x.fillStyle = '#2E6B4F'; x.fill();
      x.restore();
    },
  },
  {
    id: 'siyam', group: 'ramadan', label: 'آية صيام',
    draw(x) {
      glow(x, 256, 250, 200, '217,193,139', 0.1);
      x.beginPath(); x.arc(256, 250, 176, 0, TAU);
      x.fillStyle = CREAM; x.fill();
      x.lineWidth = 9; x.strokeStyle = GOLD; x.stroke();
      x.beginPath(); x.arc(256, 250, 156, 0, TAU);
      x.lineWidth = 3; x.strokeStyle = 'rgba(176,143,82,.55)'; x.stroke();
      crescent(x, 256, 168, 46, 17, GOLD_D);
      x.fillStyle = INK;
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '400 56px Amiri, serif';
      x.fillText('وَكُلُوا وَاشْرَبُوا', 256, 266);
      x.font = '700 30px Cairo, sans-serif';
      x.fillStyle = '#8A6B33';
      x.fillText('البقرة · ١٨٧', 256, 330);
      x.font = '400 24px Cairo, sans-serif';
      x.fillStyle = 'rgba(16,45,40,.5)';
      x.fillText('حتى يتبيّن الخيط الأبيض', 256, 368);
    },
  },
  {
    id: 'eid', group: 'occasion', label: 'عيد',
    draw(x) {
      glow(x, 256, 210, 200, '217,193,139', 0.15);
      crescent(x, 228, 192, 104, 37, GOLD);
      x.fillStyle = CREAM;
      star(x, 336, 168, 20); x.fill();
      star(x, 388, 226, 13); x.fill();
      star(x, 300, 122, 11); x.fill();
      band(x, 'عيد مبارك', 388, { fs: 50 });
    },
  },
  {
    id: 'mawloud', group: 'occasion', label: 'مولود',
    draw(x) {
      glow(x, 256, 210, 200, '245,242,233', 0.11);
      /* هلال ونجمة معلّقة */
      x.strokeStyle = GOLD; x.lineWidth = 5;
      x.beginPath(); x.moveTo(256, 60); x.lineTo(256, 118); x.stroke();
      crescent(x, 232, 214, 100, 36, GOLD);
      x.fillStyle = CREAM;
      star(x, 340, 190, 26); x.fill();
      star(x, 372, 262, 14); x.fill();
      /* قلب صغير */
      x.save(); x.translate(196, 300); x.scale(1, 1);
      x.beginPath();
      x.moveTo(0, 18); x.bezierCurveTo(-34, -8, -18, -40, 0, -22); x.bezierCurveTo(18, -40, 34, -8, 0, 18);
      x.fillStyle = '#C4566E'; x.fill();
      x.restore();
      band(x, 'مبروك المولود', 388, { fs: 44 });
    },
  },
  {
    id: 'takharroj', group: 'occasion', label: 'تخرج',
    draw(x) {
      glow(x, 256, 200, 190, '217,193,139', 0.11);
      /* قبعة */
      x.save();
      x.translate(256, 196);
      x.beginPath();
      x.moveTo(0, -70); x.lineTo(150, -6); x.lineTo(0, 58); x.lineTo(-150, -6); x.closePath();
      x.fillStyle = '#1B3B33'; x.fill();
      x.strokeStyle = GOLD; x.lineWidth = 6; x.stroke();
      x.beginPath();
      x.moveTo(-58, 18); x.lineTo(-58, 76); x.quadraticCurveTo(0, 108, 58, 76); x.lineTo(58, 18);
      x.lineWidth = 26; x.strokeStyle = '#1B3B33'; x.stroke();
      x.lineWidth = 5; x.strokeStyle = GOLD; x.stroke();
      /* شرابة */
      x.beginPath(); x.moveTo(150, -6); x.lineTo(150, 62); x.strokeStyle = GOLD; x.lineWidth = 5; x.stroke();
      x.beginPath(); x.arc(150, 78, 14, 0, TAU); x.fillStyle = GOLD; x.fill();
      x.restore();
      band(x, 'مبروك التخرج', 388, { fs: 44 });
    },
  },
  {
    id: 'tahnia', group: 'occasion', label: 'تهنئة',
    draw(x) {
      glow(x, 256, 220, 200, '217,193,139', 0.11);
      /* وردة أرابيسك */
      x.save(); x.translate(256, 208);
      for (let i = 0; i < 8; i++) {
        x.save(); x.rotate((i * TAU) / 8);
        x.beginPath();
        x.moveTo(0, -26);
        x.quadraticCurveTo(52, -104, 0, -128);
        x.quadraticCurveTo(-52, -104, 0, -26);
        x.fillStyle = i % 2 ? 'rgba(217,193,139,.92)' : 'rgba(196,86,110,.9)';
        x.fill();
        x.restore();
      }
      x.beginPath(); x.arc(0, 0, 30, 0, TAU); x.fillStyle = CREAM; x.fill();
      x.lineWidth = 5; x.strokeStyle = GOLD_D; x.stroke();
      x.restore();
      band(x, 'مبروك', 388, { fs: 50 });
    },
  },
  {
    id: 'shukr', group: 'occasion', label: 'شكر',
    draw(x) {
      glow(x, 256, 210, 200, '196,86,110', 0.13);
      x.save(); x.translate(256, 206); x.scale(3.1, 3.1);
      x.beginPath();
      x.moveTo(0, 34); x.bezierCurveTo(-62, -12, -34, -74, 0, -40); x.bezierCurveTo(34, -74, 62, -12, 0, 34);
      const g = x.createLinearGradient(0, -60, 0, 40);
      g.addColorStop(0, '#C4566E'); g.addColorStop(1, '#7C2B41');
      x.fillStyle = g; x.fill();
      x.lineWidth = 2.4; x.strokeStyle = GOLD; x.stroke();
      x.restore();
      band(x, 'شكراً', 388, { fs: 50 });
    },
  },
];

export function stickerCanvas(st) {
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const x = c.getContext('2d');
  x.clearRect(0, 0, S, S);
  try { st.draw(x); } catch (e) { /* ستكر معطوب ما بيكسر الشاشة */ }
  return c;
}

const GROUP_TITLES = { ramadan: 'رمضان', occasion: 'مناسبات' };

/* نسخة مخزّنة من كل ستكر لرسمه فوق البطاقة بسرعة */
const spriteCache = new Map();
export function stickerSprite(id) {
  if (spriteCache.has(id)) return spriteCache.get(id);
  const st = STICKERS.find((t) => t.id === id);
  if (!st) return null;
  const c = stickerCanvas(st);
  spriteCache.set(id, c);
  return c;
}

/* يرسم الستكر وسط (cx,cy) وبعرض size بكسل على أي كانفس */
export function drawStickerOn(x, id, cx, cy, size) {
  const spr = stickerSprite(id);
  if (!spr) return;
  x.drawImage(spr, cx - size / 2, cy - size / 2, size, size);
}

export async function render(root, state, save) {
  try {
    await document.fonts.load('700 40px Cairo');
    await document.fonts.load('400 40px Amiri');
  } catch (e) { /* الخط مش محمّل */ }

  root.innerHTML = `
    <div class="m-head">
      <button class="back" id="skBack" aria-label="رجوع">›</button>
      <div><div class="m-title">الستكرات</div>
      <div class="m-sub">PNG شفاف ٥١٢×٥١٢ — جاهزة للوتس</div></div>
    </div>
    <div class="m-body">
      ${['ramadan', 'occasion'].map((g) => `
        <div class="frame ctl" style="margin-bottom:10px">
          <div class="lb">${GROUP_TITLES[g]}</div>
          <div class="skgrid">
            ${STICKERS.filter((t) => t.group === g).map((t) => `<button class="sktile" data-sk="${t.id}" aria-label="${t.label}"><canvas width="512" height="512"></canvas><span>${t.label}</span></button>`).join('')}
          </div>
        </div>`).join('')}
      <div style="text-align:center;font-size:10.5px;color:var(--muted);margin:2px 0 6px">كل ستكر بينحفظ لحاله — بتنزله وبتبعتة بالوتس</div>
    </div>`;

  $$('.sktile', root).forEach((b) => {
    const st = STICKERS.find((t) => t.id === b.dataset.sk);
    const c = $('canvas', b);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, S, S);
    try { st.draw(ctx); } catch (e) { }
    b.addEventListener('click', () => open(st));
  });

  $('#skBack', root).addEventListener('click', () => { location.hash = '#/studio'; });

  const open = (st) => {
    const sheet = document.createElement('div');
    sheet.className = 'skview';
    sheet.innerHTML = `
      <div class="skcard">
        <canvas width="512" height="512"></canvas>
        <div class="skname">${st.label}</div>
        <button class="save" id="skSave">حفظ الستكر</button>
        <button class="share" id="skShare">مشاركة</button>
        <button class="skclose" id="skClose">إغلاق</button>
      </div>`;
    root.appendChild(sheet);
    const c = $('canvas', sheet);
    const ctx = c.getContext('2d');
    try { st.draw(ctx); } catch (e) { }
    const close = () => sheet.remove();
    $('#skClose', sheet).addEventListener('click', close);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
    const blob = () => new Promise((res) => stickerCanvas(st).toBlob(res, 'image/png'));
    const name = `sham-sticker-${st.id}.png`;
    $('#skSave', sheet).addEventListener('click', async () => {
      const b = await blob();
      if (!b) { toast('تعذّر إنشاء الستكر'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('انحفظ الستكر في المعرض');
    });
    $('#skShare', sheet).addEventListener('click', async () => {
      const b = await blob();
      if (!b) { toast('تعذّر إنشاء الستكر'); return; }
      const file = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'شام برو' }); return; } catch (e) { }
      }
      toast('جهازك ما بيدعم المشاركة المباشرة — احفظ الستكر وابعته');
    });
  };
}
