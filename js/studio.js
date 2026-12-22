/* SHAM PRO — استوديو البطاقات: آية أو دعاء بخطّك ولونك، وتنزيل صورة ١٠٨٠×١٣٥٠ */
import { $, $$, toAr, icon, toast } from './util.js';
import * as Quran from './quran.js';

const BGS = [
  { id: 'emerald', css: 'radial-gradient(120% 90% at 50% 0%, #1E5A4A 0%, #16463A 45%, #0E2C26 100%)', kind: 'plain', top: '#1E5A4A', mid: '#16463A', bot: '#0E2C26' },
  { id: 'gold', css: 'linear-gradient(135deg, #B99A5C, #F0E0B8)', kind: 'plain', top: '#D9C18B', mid: '#C6A96C', bot: '#B99A5C' },
  { id: 'night', css: 'radial-gradient(120% 90% at 50% 0%, #1B2A4A, #0A1220)', kind: 'plain', top: '#1B2A4A', mid: '#111C33', bot: '#0A1220' },
  { id: 'dots', css: '#14392F', kind: 'dots', top: '#17443A', mid: '#14392F', bot: '#0F2C25' },
  { id: 'lines', css: '#0F2A25', kind: 'lines', top: '#123129', mid: '#0F2A25', bot: '#0B211D' },
];

const FONTS = [
  { id: 'amiri', label: 'أميري', css: "Amiri, serif", cls: 'am' },
  { id: 'cairo', label: 'كايرو', css: "Cairo, sans-serif", cls: 'ca' },
  { id: 'naskh', label: 'نسخ حديث', css: "'IBM Plex Sans Arabic', sans-serif", cls: 'ns' },
];

const INKS = ['#F0E0B8', '#F5F2E9', '#102D28'];

function studioState(state) {
  if (!state.studio) state.studio = {};
  const s = state.studio;
  if (typeof s.bg !== 'number') s.bg = 0;
  if (!FONTS.some((f) => f.id === s.font)) s.font = 'amiri';
  if (!INKS.includes(s.color)) s.color = INKS[0];
  if (typeof s.showName !== 'boolean') s.showName = true;
  if (typeof s.name !== 'string') s.name = '';
  if (typeof s.mode !== 'string') s.mode = 'ayah';
  if (typeof s.pool !== 'number') s.pool = 0;
  if (typeof s.dua !== 'string') s.dua = '';
  return s;
}

const fontOf = (id) => FONTS.find((f) => f.id === id) || FONTS[0];
const bgOf = (i) => BGS[((i % BGS.length) + BGS.length) % BGS.length];

export async function render(root, state, save) {
  await Quran.ensure().catch(() => null);
  const s = studioState(state);

  const source = () => {
    if (s.mode === 'dua') {
      return { text: s.dua || 'اكتب دعاءك…', ref: 'دعاء', name: '' };
    }
    const a = Quran.poolAyah(s.pool);
    return a ? { text: `﴿ ${a.text} ﴾`, ref: `سورة ${a.name} · الآية ${toAr(a.ayah)}`, name: '' } : { text: 'تعذّر تحميل الآيات', ref: '', name: '' };
  };

  root.innerHTML = `
    <div class="m-head">
      <button class="back" id="stBack" aria-label="رجوع">›</button>
      <div><div class="m-title">استوديو البطاقات</div>
      <div class="m-sub">آية أو دعاء — بخطّك ولونك</div></div>
    </div>
    <div class="m-body">
      <div class="preview" id="stPreview">
        <div class="pat" id="stPat"></div>
        <i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i>
        <div class="ay" id="stAy"></div>
        <div class="ref" id="stRef"></div>
        <div class="name" id="stName"></div>
      </div>

      <div class="frame ctl" style="margin-top:9px">
        <div class="seg" id="stSeg">
          <button data-mode="ayah" class="${s.mode === 'ayah' ? 'on' : ''}">آية</button>
          <button data-mode="dua" class="${s.mode === 'dua' ? 'on' : ''}">دعاء</button>
        </div>

        <div id="stAyahRow" style="margin-top:10px;display:${s.mode === 'ayah' ? 'flex' : 'none'};align-items:center;justify-content:space-between">
          <span class="lb" style="margin:0">آية أخرى</span>
          <div style="display:flex;gap:6px">
            <button class="step-btn" id="stPrevAyah" aria-label="السابقة">${icon('chevron', 16)}</button>
            <button class="step-btn" id="stNextAyah" aria-label="التالية" style="transform:scaleX(-1)">${icon('chevron', 16)}</button>
          </div>
        </div>

        <div id="stDuaRow" style="margin-top:10px;display:${s.mode === 'dua' ? 'block' : 'none'}">
          <span class="lb">الدعاء</span>
          <textarea class="inp" id="stDua" rows="3" placeholder="اكتب دعاءك هون…" style="width:100%;resize:none">${s.dua}</textarea>
        </div>

        <div style="margin-top:11px">
          <span class="lb">الخلفية والنقشة</span>
          <div class="swatches" id="stBgs">
            ${BGS.map((b, i) => `<button class="sw2 ${i === s.bg ? 'on' : ''}" data-bg="${i}" aria-label="خلفية ${toAr(i + 1)}" style="background:${b.css}${b.kind === 'dots' ? ';background-image:radial-gradient(circle at 6px 6px, rgba(217,193,139,.55) 1px, transparent 1.2px);background-size:12px 12px' : b.kind === 'lines' ? ';background-image:repeating-linear-gradient(45deg, rgba(217,193,139,.22) 0 2px, transparent 2px 8px)' : ''}"></button>`).join('')}
          </div>
        </div>

        <div style="margin-top:11px">
          <span class="lb">الخط</span>
          <div class="fonts" id="stFonts">
            ${FONTS.map((f) => `<button class="f ${f.cls} ${f.id === s.font ? 'on' : ''}" data-font="${f.id}">${f.label}</button>`).join('')}
          </div>
        </div>

        <div style="margin-top:11px; display:flex; gap:18px">
          <div>
            <span class="lb">اللون</span>
            <div class="colours" id="stInks">
              ${INKS.map((c) => `<button class="c ${c === s.color ? 'on' : ''}" data-ink="${c}" style="background:${c}"></button>`).join('')}
            </div>
          </div>
          <div style="flex:1">
            <span class="lb">الاسم (اختياري)</span>
            <div class="nameRow">
              <input class="inp" id="stNameInp" value="${s.name.replace(/"/g, '&quot;')}" placeholder="اسمك">
              <button class="sw ${s.showName ? 'on' : ''}" id="stNameSw" role="switch" aria-checked="${s.showName}"><i></i></button>
            </div>
          </div>
        </div>

        <button class="save" id="stSave">حفظ الصورة</button>
        <button class="share" id="stShare">مشاركة مباشرة</button>
        <div style="text-align:center;font-size:10.5px;color:var(--muted);margin-top:10px">تُحفظ بمقاس ١٠٨٠ × ١٣٥٠ — جاهزة للستوري</div>
      </div>
    </div>`;

  const pv = $('#stPreview', root);
  const ayEl = $('#stAy', root);
  const refEl = $('#stRef', root);
  const nameEl = $('#stName', root);
  const patEl = $('#stPat', root);

  const paint = () => {
    const src = source();
    const f = fontOf(s.font);
    const bg = bgOf(s.bg);
    pv.style.background = bg.css;
    pv.style.setProperty('--corner-ink', bg.id === 'gold' ? 'rgba(16,45,40,.38)' : 'rgba(217,193,139,.55)');
    patEl.style.display = bg.kind === 'dots' || bg.kind === 'lines' ? 'block' : 'none';
    if (bg.kind === 'dots') {
      patEl.style.backgroundImage = 'radial-gradient(circle at 12px 12px, rgba(217,193,139,.9) 1.4px, transparent 1.5px)';
      patEl.style.backgroundSize = '24px 24px';
      patEl.style.opacity = '.16';
    } else if (bg.kind === 'lines') {
      patEl.style.backgroundImage = 'repeating-linear-gradient(45deg, rgba(217,193,139,.5) 0 1.5px, transparent 1.5px 9px)';
      patEl.style.backgroundSize = 'auto';
      patEl.style.opacity = '.28';
    }
    ayEl.style.fontFamily = f.css;
    ayEl.style.color = s.color;
    ayEl.textContent = src.text;
    refEl.textContent = src.ref;
    refEl.style.color = s.color === '#102D28' ? 'rgba(16,45,40,.62)' : 'rgba(245,242,233,.62)';
    nameEl.textContent = s.showName ? (s.name || 'اسمك') : '';
    nameEl.style.color = s.color === '#102D28' ? '#0B6B52' : 'var(--gold)';
  };

  paint();

  $('#stBack', root).addEventListener('click', () => history.back());

  $$('#stSeg button', root).forEach((b) => {
    b.addEventListener('click', () => {
      s.mode = b.dataset.mode;
      $$('#stSeg button', root).forEach((x) => x.classList.toggle('on', x === b));
      $('#stAyahRow', root).style.display = s.mode === 'ayah' ? 'flex' : 'none';
      $('#stDuaRow', root).style.display = s.mode === 'dua' ? 'block' : 'none';
      save();
      paint();
    });
  });

  const step = (d) => {
    s.pool += d;
    save();
    paint();
  };
  $('#stNextAyah', root).addEventListener('click', () => step(1));
  $('#stPrevAyah', root).addEventListener('click', () => step(-1));

  $('#stDua', root).addEventListener('input', (e) => {
    s.dua = e.target.value;
    paint();
  });
  $('#stDua', root).addEventListener('change', () => save());

  $$('#stBgs .sw2', root).forEach((b) => {
    b.addEventListener('click', () => {
      s.bg = +b.dataset.bg;
      $$('#stBgs .sw2', root).forEach((x) => x.classList.toggle('on', x === b));
      save();
      paint();
    });
  });

  $$('#stFonts .f', root).forEach((b) => {
    b.addEventListener('click', () => {
      s.font = b.dataset.font;
      $$('#stFonts .f', root).forEach((x) => x.classList.toggle('on', x === b));
      save();
      paint();
    });
  });

  $$('#stInks .c', root).forEach((b) => {
    b.addEventListener('click', () => {
      s.color = b.dataset.ink;
      $$('#stInks .c', root).forEach((x) => x.classList.toggle('on', x === b));
      save();
      paint();
    });
  });

  $('#stNameInp', root).addEventListener('input', (e) => {
    s.name = e.target.value;
    paint();
  });
  $('#stNameInp', root).addEventListener('change', () => save());

  $('#stNameSw', root).addEventListener('click', () => {
    s.showName = !s.showName;
    $('#stNameSw', root).classList.toggle('on', s.showName);
    $('#stNameSw', root).setAttribute('aria-checked', String(s.showName));
    save();
    paint();
  });

  /* الجسر الأصلي: حفظ بالمعرض + شيت مشاركة حقيقي. إذا ما في جسر (متصفح) منرجع للطريقة القديمة */
  const blobToB64 = (blob) => new Promise((res, rej) => {
    try {
      const fr = new FileReader();
      fr.onload = () => { const s = String(fr.result || ''); const i = s.indexOf(','); res(i < 0 ? '' : s.slice(i + 1)); };
      fr.onerror = () => rej(new Error('read'));
      fr.readAsDataURL(blob);
    } catch (e) { rej(e); }
  });
  const nativeSave = (b64, name) => {
    try { if (window.ShamNative && window.ShamNative.saveCard) { window.ShamNative.saveCard(b64, name); return true; } } catch (e) { }
    return false;
  };
  const nativeShare = (b64, name) => {
    try { if (window.ShamNative && window.ShamNative.shareCard) { window.ShamNative.shareCard(b64, name); return true; } } catch (e) { }
    return false;
  };

  const makeBlob = async () => {
    const src = source();
    const canvas = await drawCard(src, s);
    return new Promise((res) => canvas.toBlob(res, 'image/png'));
  };

  $('#stSave', root).addEventListener('click', async () => {
    try {
      const blob = await makeBlob();
      if (!blob) throw new Error('blob');
      const name = `sham-card-${Date.now()}.png`;
      const b64 = await blobToB64(blob);
      if (b64 && nativeSave(b64, name)) { toast('انحفظت الصورة في المعرض'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('انحفظت الصورة في المعرض');
    } catch (e) {
      toast('ما قدرت أحفظ الصورة');
    }
  });

  $('#stShare', root).addEventListener('click', async () => {
    try {
      const blob = await makeBlob();
      if (!blob) throw new Error('blob');
      const file = new File([blob], 'sham-card.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'شام برو' });
        return;
      }
      const name = `sham-card-${Date.now()}.png`;
      const b64 = await blobToB64(blob);
      if (b64 && nativeShare(b64, name)) return;            /* الجسر بيفتح شيت المشاركة */
      if (b64 && nativeSave(b64, name)) { toast('انحفظت الصورة في المعرض'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('انحفظت الصورة في المعرض');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      toast('ما قدرت أشارك الصورة');
    }
  });
}

/* ---------- الرسم على كانفس: ١٠٨٠×١٣٥٠ ---------- */
async function drawCard(src, s) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const bg = bgOf(s.bg);
  const f = fontOf(s.font);

  const grad = x.createLinearGradient(0, 0, W * 0.35, H);
  grad.addColorStop(0, bg.top);
  grad.addColorStop(0.55, bg.mid);
  grad.addColorStop(1, bg.bot);
  x.fillStyle = grad;
  x.fillRect(0, 0, W, H);

  if (bg.kind === 'dots') {
    x.fillStyle = 'rgba(217,193,139,.55)';
    for (let yy = 12; yy < H; yy += 36) for (let xx = 12; xx < W; xx += 36) {
      x.beginPath(); x.arc(xx, yy, 2.4, 0, Math.PI * 2); x.fill();
    }
  } else if (bg.kind === 'lines') {
    x.strokeStyle = 'rgba(217,193,139,.22)';
    x.lineWidth = 3;
    for (let i = -H; i < W + H; i += 26) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke();
    }
  }

  /* الأركان */
  const m = 34, L = 64;
  x.strokeStyle = bg.id === 'gold' ? 'rgba(16,45,40,.38)' : 'rgba(217,193,139,.55)';
  x.lineWidth = 4;
  const corner = (cx, cy, sx, sy) => {
    x.beginPath();
    x.moveTo(cx + sx * L, cy);
    x.lineTo(cx, cy);
    x.lineTo(cx, cy + sy * L);
    x.stroke();
  };
  corner(m + L, m, -1, 1);
  corner(W - m - L, m, 1, 1);
  corner(m + L, H - m, -1, -1);
  corner(W - m - L, H - m, 1, -1);

  const ink = s.color;
  const fontName = f.id === 'amiri' ? 'Amiri' : f.id === 'cairo' ? 'Cairo' : 'IBM Plex Sans Arabic';
  try {
    await document.fonts.load(`400 64px ${fontName}`);
    await document.fonts.load(`700 64px ${fontName}`);
  } catch (e) { /* الخط مش محمّل — منكمّل بخط النظام */ }

  /* نص الآية أو الدعاء، ملفوف على عرض الكرت */
  const maxW = W - 220;
  let size = 64;
  const lines = [];
  const wrap = (sz) => {
    x.font = `400 ${sz}px ${fontName}, serif`;
    const words = String(src.text).split(/\s+/);
    const out = [];
    let line = '';
    words.forEach((w) => {
      const test = line ? line + ' ' + w : w;
      if (x.measureText(test).width > maxW && line) { out.push(line); line = w; }
      else line = test;
    });
    if (line) out.push(line);
    return out;
  };
  let wrapped = wrap(size);
  while (wrapped.length * size * 1.85 > H * 0.62 && size > 26) {
    size -= 2;
    wrapped = wrap(size);
  }
  wrapped.forEach((l) => lines.push(l));

  x.direction = 'rtl';
  x.textAlign = 'center';
  x.fillStyle = ink;
  x.font = `400 ${size}px ${fontName}, serif`;
  const lh = size * 1.85;
  const blockH = lines.length * lh;
  let y = H / 2 - blockH / 2 + lh * 0.78;
  lines.forEach((l) => { x.fillText(l, W / 2, y); y += lh; });

  if (src.ref) {
    x.font = `400 30px ${fontName}, sans-serif`;
    x.fillStyle = ink === '#102D28' ? 'rgba(16,45,40,.62)' : 'rgba(245,242,233,.62)';
    x.fillText(src.ref, W / 2, y + 24);
  }

  if (s.showName) {
    x.font = `700 34px ${fontName}, sans-serif`;
    x.fillStyle = ink === '#102D28' ? '#0B6B52' : '#D9C18B';
    x.fillText(s.name || 'اسمك', W / 2, H - 96);
  }
  return c;
}
