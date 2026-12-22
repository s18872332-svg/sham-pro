/* SHAM PRO — استوديو البطاقات: آية أو دعاء أو قوالب جاهزة بخطّك ولونك، وتنزيل صورة ١٠٨٠×١٣٥٠ */
import { $, $$, toAr, icon, toast } from './util.js';
import * as Quran from './quran.js';
import { STICKERS, drawStickerOn } from './stickers.js';

const BGS = [
  { id: 'emerald', css: 'radial-gradient(120% 90% at 50% 0%, #1E5A4A 0%, #16463A 45%, #0E2C26 100%)', kind: 'plain', top: '#1E5A4A', mid: '#16463A', bot: '#0E2C26' },
  { id: 'gold', css: 'linear-gradient(135deg, #B99A5C, #F0E0B8)', kind: 'plain', top: '#D9C18B', mid: '#C6A96C', bot: '#B99A5C' },
  { id: 'night', css: 'radial-gradient(120% 90% at 50% 0%, #1B2A4A, #0A1220)', kind: 'plain', top: '#1B2A4A', mid: '#111C33', bot: '#0A1220' },
  { id: 'dots', css: '#14392F', kind: 'dots', top: '#17443A', mid: '#14392F', bot: '#0F2C25' },
  { id: 'lines', css: '#0F2A25', kind: 'lines', top: '#123129', mid: '#0F2A25', bot: '#0B211D' },
  { id: 'wine', css: 'linear-gradient(160deg,#5A1B2D,#3A0F1C)', kind: 'plain', top: '#5A1B2D', mid: '#4A1424', bot: '#3A0F1C' },
  { id: 'cream', css: 'linear-gradient(160deg,#FFFDF8,#F1E8D4)', kind: 'plain', top: '#FFFDF8', mid: '#FAF3E4', bot: '#F1E8D4' },
];

/* قوالب جاهزة: النص بيتعدل، والخلفية والخط واللون بيتغيّروا متل قبل */
const TEMPLATES = [
  { id: 'ayah', label: 'آية', kind: 'ayah' },
  { id: 'dua', label: 'دعاء', kind: 'dua' },
  { id: 'congrats', label: 'تهنئة', kind: 'text', title: 'تهانينا', sub: 'بارك الله لك وبارك عليك', bg: 5, font: 'amiri', ink: '#F0E0B8' },
  { id: 'tasbih', label: 'تسبيح', kind: 'text', title: 'سبحان الله وبحمده', sub: 'سبحان الله العظيم', bg: 0, font: 'amiri', ink: '#F0E0B8' },
  { id: 'ramadan', label: 'رمضان', kind: 'text', title: 'رمضان كريم', sub: 'تقبّل الله صيامكم وقيامكم', bg: 2, font: 'amiri', ink: '#F0E0B8' },
  { id: 'eid', label: 'عيد', kind: 'text', title: 'عيد مبارك', sub: 'كل عام وأنتم بخير', bg: 5, font: 'amiri', ink: '#F0E0B8' },
  { id: 'cream', label: 'كريمي', kind: 'text', title: 'الحمد لله', sub: 'على كل حال', bg: 6, font: 'amiri', ink: '#102D28' },
];

const tplOf = (s) => TEMPLATES.find((t) => t.id === s.tpl) || TEMPLATES[0];

const FONTS = [
  { id: 'amiri', label: 'أميري', css: "Amiri, serif", cls: 'am' },
  { id: 'cairo', label: 'كايرو', css: "Cairo, sans-serif", cls: 'ca' },
  { id: 'naskh', label: 'نسخ حديث', css: "'IBM Plex Sans Arabic', sans-serif", cls: 'ns' },
];

const INKS = ['#F0E0B8', '#F5F2E9', '#102D28'];

/* إطارات الكرت */
const FRAMES = [
  { id: 'corners', label: 'زوايا' },
  { id: 'double', label: 'مزدوج' },
  { id: 'mihrab', label: 'محراب' },
  { id: 'arabesque', label: 'أرابيسك' },
];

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
  if (!TEMPLATES.some((t) => t.id === s.tpl)) s.tpl = s.mode === 'dua' ? 'dua' : 'ayah';
  if (typeof s.title !== 'string') s.title = '';
  if (typeof s.sub !== 'string') s.sub = '';
  if (!FRAMES.some((f) => f.id === s.frame)) s.frame = 'corners';
  if (!Array.isArray(s.stickers)) s.stickers = [];
  s.stickers = s.stickers.filter((it) => it && STICKERS.some((t) => t.id === it.id)).slice(0, 6);
  return s;
}

const fontOf = (id) => FONTS.find((f) => f.id === id) || FONTS[0];
const bgOf = (i) => BGS[((i % BGS.length) + BGS.length) % BGS.length];

export async function render(root, state, save) {
  await Quran.ensure().catch(() => null);
  try { await document.fonts.load('700 40px Cairo'); await document.fonts.load('400 40px Amiri'); } catch (e) { /* الخط مش محمّل */ }
  const s = studioState(state);

  const source = () => {
    const tpl = tplOf(s);
    if (tpl.kind === 'text') {
      return { text: s.title || tpl.title, ref: s.sub || tpl.sub };
    }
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
      <div class="m-sub">قوالب جاهزة — بخطّك ولونك</div></div>
    </div>
    <div class="m-body">
      <div class="preview" id="stPreview">
        <canvas id="stCanvas" width="1080" height="1350" aria-label="معاينة البطاقة"></canvas>
      </div>

      <div class="skctl" id="stSkCtl" style="display:none">
        <span class="lb" style="margin:0">الستكر</span>
        <button class="step-btn" id="stSkMinus" aria-label="تصغير">${icon('minus', 16)}</button>
        <span class="skpct" id="stSkSize">١٠٠٪</span>
        <button class="step-btn" id="stSkPlus" aria-label="تكبير">${icon('plus', 16)}</button>
        <button class="skdel" id="stSkDel">حذف</button>
      </div>

      <div class="frame ctl" style="margin-top:9px">
        <div class="tplrow" id="stTpl">
          ${TEMPLATES.map((t) => `<button class="tpl ${t.id === tplOf(s).id ? 'on' : ''}" data-tpl="${t.id}">${t.label}</button>`).join('')}
        </div>

        <div id="stAyahRow" style="margin-top:10px;display:${tplOf(s).kind === 'ayah' ? 'flex' : 'none'};align-items:center;justify-content:space-between">
          <span class="lb" style="margin:0">آية أخرى</span>
          <div style="display:flex;gap:6px">
            <button class="step-btn" id="stPrevAyah" aria-label="السابقة">${icon('chevron', 16)}</button>
            <button class="step-btn" id="stNextAyah" aria-label="التالية" style="transform:scaleX(-1)">${icon('chevron', 16)}</button>
          </div>
        </div>

        <div id="stDuaRow" style="margin-top:10px;display:${tplOf(s).kind === 'dua' ? 'block' : 'none'}">
          <span class="lb">الدعاء</span>
          <textarea class="inp" id="stDua" rows="3" placeholder="اكتب دعاءك هون…" style="width:100%;resize:none">${s.dua}</textarea>
        </div>

        <div id="stTextRow" style="margin-top:10px;display:${tplOf(s).kind === 'text' ? 'block' : 'none'}">
          <span class="lb">العنوان</span>
          <input class="inp" id="stTitle" value="${(s.title || tplOf(s).title || '').replace(/"/g, '&quot;')}" style="width:100%">
          <span class="lb" style="margin-top:8px;display:block">سطر تحت</span>
          <input class="inp" id="stSub" value="${(s.sub || tplOf(s).sub || '').replace(/"/g, '&quot;')}" style="width:100%">
        </div>

        <div style="margin-top:11px">
          <span class="lb">الستكرات — اضغط لتحطّه فوق النص</span>
          <div class="skrow" id="stSkRow">
            ${STICKERS.map((t) => `<button class="skadd" data-addsk="${t.id}" aria-label="${t.label}"><canvas width="512" height="512"></canvas><span>${t.label}</span></button>`).join('')}
          </div>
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

        <div style="margin-top:11px">
          <span class="lb">الإطار</span>
          <div class="tplrow" id="stFrames">
            ${FRAMES.map((f) => `<button class="tpl ${f.id === s.frame ? 'on' : ''}" data-frame="${f.id}">${f.label}</button>`).join('')}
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
        <a class="sklink" href="#/stickers">تحميل ستكر لحاله (PNG شفاف) <span>›</span></a>
        <div style="text-align:center;font-size:10.5px;color:var(--muted);margin-top:10px">تُحفظ بمقاس ١٠٨٠ × ١٣٥٠ — جاهزة للستوري</div>
      </div>
    </div>`;

  const pvC = $('#stCanvas', root);
  let paintToken = 0;
  let sel = -1;

  /* المعاينة: البطاقة بلا ستكرات تُرسم مرة وتُخزَّن، وكل حركة سحب بترسم
     نسخة مخزّنة + الستكر فوقها على نفس الفريم (rAF) — بلا إعادة بناء البطاقة
     بكل حركة إصبع، وهاد اللي كان يخلي السحب يتلخبط. */
  let base = null, baseKey = '', frameId = 0;

  const cardKey = () => {
    const src = source() || {};
    return [s.tpl, s.bg, s.frame, s.font, s.title, s.sub, s.showName ? 1 : 0, s.name || '', src.ref || '', src.kind || '', src.text || ''].join('|');
  };

  const drawFrame = () => {
    frameId = 0;
    if (!base) return;
    const ctx = pvC.getContext('2d');
    const W = pvC.width, H = pvC.height;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    s.stickers.forEach((it) => {
      if (!it || !it.id) return;
      const sz = Math.max(0.05, Math.min(1.2, it.sz || 0.3)) * W;
      drawStickerOn(ctx, it.id, it.x * W, it.y * H, sz);
    });
    const cur = s.stickers[sel];
    if (cur) {
      const sz = Math.max(0.05, Math.min(1.2, cur.sz || 0.3)) * W;
      const cx = cur.x * W, cy = cur.y * H;
      ctx.save();
      ctx.setLineDash([16, 11]);
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(217,193,139,.95)';
      ctx.strokeRect(cx - sz / 2, cy - sz / 2, sz, sz);
      ctx.restore();
    }
  };

  const schedule = () => { if (!frameId) frameId = requestAnimationFrame(drawFrame); };

  const paint = () => {
    const key = cardKey();
    if (base && key === baseKey) return schedule();
    const token = ++paintToken;
    baseKey = key;
    drawCard(source(), s, { skipStickers: true }).then((c) => {
      if (token !== paintToken) return;
      base = c;
      schedule();
    }).catch(() => { });
  };

  paint();

  $('#stBack', root).addEventListener('click', () => history.back());

  $$('#stTpl .tpl', root).forEach((b) => {
    b.addEventListener('click', () => {
      const tpl = TEMPLATES.find((t) => t.id === b.dataset.tpl) || TEMPLATES[0];
      s.tpl = tpl.id;
      if (tpl.kind === 'text') {
        s.title = tpl.title;
        s.sub = tpl.sub;
        s.bg = tpl.bg;
        s.font = tpl.font;
        s.color = tpl.ink;
        const ti = $('#stTitle', root); if (ti) ti.value = tpl.title;
        const si = $('#stSub', root); if (si) si.value = tpl.sub;
        $$('#stBgs .sw2', root).forEach((x) => x.classList.toggle('on', +x.dataset.bg === tpl.bg));
        $$('#stFonts .f', root).forEach((x) => x.classList.toggle('on', x.dataset.font === tpl.font));
        $$('#stInks .c', root).forEach((x) => x.classList.toggle('on', x.dataset.ink === tpl.ink));
      } else {
        s.mode = tpl.kind;
      }
      $$('#stTpl .tpl', root).forEach((x) => x.classList.toggle('on', x === b));
      const k = (TEMPLATES.find((t) => t.id === s.tpl) || TEMPLATES[0]).kind;
      $('#stAyahRow', root).style.display = k === 'ayah' ? 'flex' : 'none';
      $('#stDuaRow', root).style.display = k === 'dua' ? 'block' : 'none';
      $('#stTextRow', root).style.display = k === 'text' ? 'block' : 'none';
      save();
      paint();
    });
  });

  const titleInp = $('#stTitle', root);
  if (titleInp) {
    titleInp.addEventListener('input', (e) => { s.title = e.target.value; paint(); });
    titleInp.addEventListener('change', () => save());
  }
  const subInp = $('#stSub', root);
  if (subInp) {
    subInp.addEventListener('input', (e) => { s.sub = e.target.value; paint(); });
    subInp.addEventListener('change', () => save());
  }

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

  $$('#stFrames .tpl', root).forEach((b) => {
    b.addEventListener('click', () => {
      s.frame = b.dataset.frame;
      $$('#stFrames .tpl', root).forEach((x) => x.classList.toggle('on', x === b));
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

  /* ---------- الستكرات: تحطيط، سحب بإيد، تكبير/تصغير ---------- */
  const AR = 1080 / 1350;
  const szOf = (it) => Math.max(0.05, Math.min(1.2, it.sz || 0.3));
  const skCtl = $('#stSkCtl', root);
  const skLbl = $('#stSkSize', root);
  const syncSk = () => {
    const cur = s.stickers[sel];
    if (skCtl) skCtl.style.display = cur ? 'flex' : 'none';
    if (cur && skLbl) skLbl.textContent = `${toAr(Math.round((szOf(cur) / 0.3) * 100))}٪`;
  };
  const ptOf = (ev) => {
    const r = pvC.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height };
  };
  const hitAt = (pt) => {
    /* منطقة اللمس أوسع من شكل الستكر بـ٢٨ بكسل من كل جهة — الستكر الصغير
       صعب يمسك بإيد، وهالهامة بتخلي مسكه سهل بلا ما يتحرك غلط */
    const w = pvC.getBoundingClientRect().width || pvC.width;
    const pad = 28 / w;
    for (let i = s.stickers.length - 1; i >= 0; i--) {
      const it = s.stickers[i];
      const h = szOf(it) / 2 + pad;
      if (Math.abs(pt.x - it.x) <= h && Math.abs(pt.y - it.y) <= h * AR) return i;
    }
    return -1;
  };
  let drag = -1, grab = { x: 0, y: 0 }, dragId = null;
  const pointers = new Map();
  let pinch = 0;
  pvC.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    ev.preventDefault();
    pointers.set(ev.pointerId, ev);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
      return;
    }
    const pt = ptOf(ev);
    const i = hitAt(pt);
    sel = i;
    syncSk();
    if (i >= 0) {
      drag = i;
      dragId = ev.pointerId;
      /* إزاحة المسك: الستكر بيمشي مع الإصبع من نفس النقطة اللي مسكتها — بلا نطّة */
      grab = { x: s.stickers[i].x - pt.x, y: s.stickers[i].y - pt.y };
      try { pvC.setPointerCapture(ev.pointerId); } catch (e) { }
    }
    paint();
  }, { passive: false });
  pvC.addEventListener('pointermove', (ev) => {
    if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, ev);
    if (pointers.size === 2 && sel >= 0 && s.stickers[sel]) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
      if (pinch > 0) {
        const it = s.stickers[sel];
        it.sz = Math.max(0.12, Math.min(0.9, szOf(it) * (d / pinch)));
        pinch = d;
        syncSk();
        paint();
      }
      return;
    }
    /* بس الإصبع اللي مسك الستكر هو اللي بسحبه */
    if (drag < 0 || ev.pointerId !== dragId) return;
    if (ev.cancelable) ev.preventDefault();
    const pt = ptOf(ev);
    const it = s.stickers[drag];
    if (!it) return;
    it.x = Math.max(0.06, Math.min(0.94, pt.x + grab.x));
    it.y = Math.max(0.05, Math.min(0.95, pt.y + grab.y));
    paint();
  }, { passive: false });
  const endPointer = (ev) => {
    pointers.delete(ev.pointerId);
    if (pointers.size < 2) pinch = 0;
    if (drag >= 0 && (ev.pointerId === dragId || pointers.size === 0)) {
      drag = -1;
      dragId = null;
      save();
    }
  };
  pvC.addEventListener('pointerup', endPointer);
  pvC.addEventListener('pointercancel', endPointer);
  pvC.addEventListener('wheel', (ev) => {
    const cur = s.stickers[sel];
    if (!cur) return;
    ev.preventDefault();
    cur.sz = Math.max(0.12, Math.min(0.9, szOf(cur) * (ev.deltaY < 0 ? 1.08 : 0.93)));
    syncSk();
    paint();
  }, { passive: false });

  const zoom = (k) => {
    const cur = s.stickers[sel];
    if (!cur) return;
    cur.sz = Math.max(0.12, Math.min(0.9, szOf(cur) * k));
    syncSk();
    save();
    paint();
  };
  $('#stSkPlus', root).addEventListener('click', () => zoom(1.18));
  $('#stSkMinus', root).addEventListener('click', () => zoom(0.85));
  $('#stSkDel', root).addEventListener('click', () => {
    if (sel < 0) return;
    s.stickers.splice(sel, 1);
    sel = s.stickers.length - 1;
    syncSk();
    save();
    paint();
  });

  $$('#stSkRow .skadd', root).forEach((b) => {
    const id = b.dataset.addsk;
    const st = STICKERS.find((t) => t.id === id);
    const cv = $('canvas', b);
    if (st && cv) { try { st.draw(cv.getContext('2d')); } catch (e) { } }
    b.addEventListener('click', () => {
      if (s.stickers.length >= 6) { toast('٦ ستكرات كحد أقصى على البطاقة'); return; }
      s.stickers.push({ id, x: 0.5, y: 0.4, sz: 0.3 });
      sel = s.stickers.length - 1;
      syncSk();
      save();
      paint();
      toast('اسحب الستكر بإيدك وكبّره من تحت');
    });
  });
  syncSk();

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
async function drawCard(src, s, opt = {}) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const bg = bgOf(s.bg);
  const f = fontOf(s.font);
  const lightBg = bg.id === 'gold' || bg.id === 'cream';
  const tpl = TEMPLATES.find((t) => t.id === s.tpl) || TEMPLATES[0];
  const isText = tpl.kind === 'text';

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

  /* الإطار */
  const m = 34, L = 64;
  const fg = lightBg ? 'rgba(16,45,40,.42)' : 'rgba(217,193,139,.62)';
  const fgSoft = lightBg ? 'rgba(16,45,40,.22)' : 'rgba(217,193,139,.3)';
  const frame = FRAMES.some((f) => f.id === s.frame) ? s.frame : 'corners';
  if (frame === 'corners') {
    x.strokeStyle = fg;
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
  } else if (frame === 'double') {
    const box = (inset, lw, col) => {
      x.strokeStyle = col; x.lineWidth = lw;
      x.beginPath();
      const r = 26, a = inset, b = inset, w = W - inset * 2, h = H - inset * 2;
      x.moveTo(a + r, b);
      x.arcTo(a + w, b, a + w, b + h, r);
      x.arcTo(a + w, b + h, a, b + h, r);
      x.arcTo(a, b + h, a, b, r);
      x.arcTo(a, b, a + w, b, r);
      x.closePath(); x.stroke();
    };
    box(m, 5, fg);
    box(m + 22, 2, fgSoft);
  } else if (frame === 'mihrab') {
    const a = 46, base = H - 46, top = 92;
    x.strokeStyle = fg; x.lineWidth = 5;
    x.beginPath();
    x.moveTo(a, base);
    x.lineTo(a, 300);
    x.quadraticCurveTo(a, top, W / 2, top);
    x.quadraticCurveTo(W - a, top, W - a, 300);
    x.lineTo(W - a, base);
    x.stroke();
    x.strokeStyle = fgSoft; x.lineWidth = 2;
    x.beginPath();
    x.moveTo(a + 18, base);
    x.lineTo(a + 18, 306);
    x.quadraticCurveTo(a + 18, top + 18, W / 2, top + 18);
    x.quadraticCurveTo(W - a - 18, top + 18, W - a - 18, 306);
    x.lineTo(W - a - 18, base);
    x.stroke();
    x.beginPath(); x.moveTo(a, base); x.lineTo(W - a, base); x.strokeStyle = fg; x.lineWidth = 3; x.stroke();
  } else if (frame === 'arabesque') {
    const star8 = (cx, cy, r, col, lw) => {
      x.strokeStyle = col; x.lineWidth = lw;
      x.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 8;
        const rad = i % 2 ? r * 0.5 : r;
        const px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
        i ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.closePath(); x.stroke();
    };
    const step = 96;
    for (let px = m + 48; px <= W - m - 48; px += step) {
      star8(px, m + 10, 13, fg, 2.4);
      star8(px, H - m - 10, 13, fg, 2.4);
    }
    for (let py = m + 48 + 48; py <= H - m - 96; py += step) {
      star8(m + 10, py, 13, fg, 2.4);
      star8(W - m - 10, py, 13, fg, 2.4);
    }
    x.strokeStyle = fgSoft; x.lineWidth = 2;
    x.strokeRect(m - 6, m - 6, W - (m - 6) * 2, H - (m - 6) * 2);
  }

  const ink = s.color;
  const fontName = f.id === 'amiri' ? 'Amiri' : f.id === 'cairo' ? 'Cairo' : 'IBM Plex Sans Arabic';
  try {
    await document.fonts.load(`400 64px ${fontName}`);
    await document.fonts.load(`700 64px ${fontName}`);
    await document.fonts.load('700 40px Cairo');
    await document.fonts.load('400 40px Amiri');
  } catch (e) { /* الخط مش محمّل — منكمّل بخط النظام */ }

  /* نص الآية أو الدعاء، ملفوف على عرض الكرت */
  const maxW = W - 220;
  let size = isText ? 120 : 64;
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
  while (wrapped.length * size * 1.85 > H * (isText ? 0.5 : 0.62) && size > 26) {
    size -= 2;
    wrapped = wrap(size);
  }
  if (isText) {
    /* نكبّر عنوان الكرت قد ما بياخد سطر واحد بعرض الإطار */
    const measure = (sz) => { x.font = `400 ${sz}px ${fontName}, serif`; return x.measureText(String(src.text)).width; };
    let lo = 60, hi = 210;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (measure(mid) <= maxW * 0.9) lo = mid; else hi = mid - 1;
    }
    size = Math.max(60, Math.min(lo, 210));
    wrapped = wrap(size);
  }
  wrapped.forEach((l) => lines.push(l));

  x.direction = 'rtl';
  x.textAlign = 'center';
  x.fillStyle = ink;
  x.font = `400 ${size}px ${fontName}, serif`;
  const lh = size * (isText ? 1.3 : 1.85);
  const blockH = lines.length * lh;
  const centerY = isText ? H * 0.47 : H / 2;
  let y = centerY - blockH / 2 + lh * (isText ? 0.72 : 0.78);
  lines.forEach((l) => { x.fillText(l, W / 2, y); y += lh; });
  const lastY = y - lh;

  if (src.ref) {
    x.font = `400 ${isText ? 52 : 30}px ${fontName}, sans-serif`;
    x.fillStyle = ink === '#102D28' ? 'rgba(16,45,40,.62)' : 'rgba(245,242,233,.62)';
    x.fillText(src.ref, W / 2, isText ? lastY + Math.max(size * 1.32, 118) : lastY + lh + 24);
  }

  if (s.showName) {
    x.font = `700 34px ${fontName}, sans-serif`;
    x.fillStyle = ink === '#102D28' ? '#0B6B52' : '#D9C18B';
    x.fillText(s.name || 'اسمك', W / 2, H - 96);
  }

  /* الستكرات فوق النص — نفس مكانها وحجمها اللي شفتها بالمعاينة */
  if (!opt.skipStickers && Array.isArray(s.stickers)) {
    s.stickers.forEach((it) => {
      if (!it || !it.id) return;
      const sz = Math.max(0.05, Math.min(1.2, it.sz || 0.3)) * W;
      drawStickerOn(x, it.id, it.x * W, it.y * H, sz);
    });
  }
  return c;
}
