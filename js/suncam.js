/* SHAM PRO — الشمس بالكاميرا: اتجاه القبلة بلا أي حسّاس */
import { icon, toAr } from './util.js';
import { solarPosition } from './qibla.js';

const rad = Math.PI / 180;
const wrap180 = (d) => ((d + 540) % 360) - 180;
const wrap360 = (d) => ((d % 360) + 360) % 360;

/* مجال الرؤية الأفقي: من الكاميرا إذا أعلنته، وإلا ٦٥° */
let HFOV = 65;

export function openSunCamera({ lat, lng, bearing, city }) {
  if (document.querySelector('#sunCam')) return;

  const sun = solarPosition(new Date(), lat, lng);
  if (sun.alt < -0.833) {
    return { error: 'sun-down' };
  }

  const wrap = document.createElement('div');
  wrap.className = 'suncam';
  wrap.id = 'sunCam';
  wrap.innerHTML = `
    <video id="sunVideo" playsinline muted autoplay></video>
    <canvas id="sunOverlay"></canvas>
    <div class="suncam-top">
      <div class="suncam-title">الشمس بالكاميرا</div>
      <button class="suncam-close" id="sunClose" type="button" aria-label="إغلاق">${icon('close', 20)}</button>
    </div>
    <div class="suncam-foot">
      <div class="suncam-big" id="sunBig">وجّه الكميرة عالشمس</div>
      <div class="suncam-sub" id="sunSub"></div>
      <div class="suncam-safe">لا توجّه عينك للشمس مباشرة</div>
    </div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('sheet-open');

  const video = wrap.querySelector('#sunVideo');
  const cv = wrap.querySelector('#sunOverlay');
  const ctx = cv.getContext('2d');
  const bigEl = wrap.querySelector('#sunBig');
  const subEl = wrap.querySelector('#sunSub');

  const an = document.createElement('canvas');
  an.width = 128;
  an.height = 96;
  const actx = an.getContext('2d', { willReadFrequently: true });

  let stream = null;
  let raf = 0;
  let prevCols = null;
  let cameraAz = null;       /* اتجاه منتصف الكاميرا */
  let sunSeen = false;
  let lastSunAt = 0;
  let openedAt = Date.now();
  let wanted = true;

  const prevBack = window.shamproBack;
  const backWrap = function sunCamBack() {
    if (document.getElementById('sunCam')) { close(); return true; }
    return typeof prevBack === 'function' ? prevBack.apply(this, arguments) : false;
  };

  function close() {
    if (Date.now() - openedAt < 250) return;
    wanted = false;
    cancelAnimationFrame(raf);
    try { if (stream) stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
    wrap.remove();
    document.body.classList.remove('sheet-open');
    if (window.__closeSunCam === close) window.__closeSunCam = null;
    if (window.shamproBack === backWrap) {
      if (typeof prevBack === 'function') window.shamproBack = prevBack;
      else { try { delete window.shamproBack; } catch (e) { window.shamproBack = undefined; } }
    }
  }
  window.__closeSunCam = close;
  if (typeof prevBack === 'function') window.shamproBack = backWrap;
  wrap.querySelector('#sunClose').addEventListener('click', (ev) => { ev.stopPropagation(); close(); });

  const fitCanvas = () => {
    const r = wrap.getBoundingClientRect();
    cv.width = Math.round(r.width * (window.devicePixelRatio || 1));
    cv.height = Math.round(r.height * (window.devicePixelRatio || 1));
    cv.style.width = `${r.width}px`;
    cv.style.height = `${r.height}px`;
  };
  fitCanvas();

  /* الشمس: أسطع بقعة + أعلى بكثير من الوسط */
  const findSun = () => {
    const w = an.width;
    const h = an.height;
    const img = actx.getImageData(0, 0, w, h).data;
    let max = 0;
    const lum = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < img.length; i += 4, p++) {
      const l = (img[i] * 299 + img[i + 1] * 587 + img[i + 2] * 114) / 1000;
      lum[p] = l;
      if (l > max) max = l;
    }
    if (max < 240) return null;                    /* لازم بقعة قريبة من الأبيض */
    const mid = Array.from(lum).sort((a, b) => a - b)[Math.floor(lum.length / 2)];
    if (max - mid < 90) return null;               /* أسطع بكتير من وسيط الصورة — مش لمبة ولا سما */
    const thr = Math.max(235, max * 0.95);
    let sx = 0;
    let sy = 0;
    let n = 0;
    let x0 = w;
    let x1 = -1;
    let y0 = h;
    let y1 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (lum[y * w + x] >= thr) {
          sx += x; sy += y; n++;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (n < 4 || n > w * h * 0.2) return null;      /* صغير كتير أو صفحة بيضا */
    const cx = sx / n;
    const cy = sy / n;
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    const fill = n / (bw * bh);                     /* ١ = مستطيل ممتلئ، ٠٫٧٨ = قرص */
    const ratio = bw / bh;
    /* دائرية: البقعة معبّاية بنسبة معقولة وشكلها قريب من القرص */
    if (fill < 0.6 || ratio < 0.55 || ratio > 1.8) return null;
    /* قريبة من مركز الإطار — الشمس لازم تكون بالوسط مش عالحرف */
    const nx = cx / w;
    const ny = cy / h;
    if (Math.abs(nx - 0.5) > 0.3 || Math.abs(ny - 0.5) > 0.4) return null;
    return { x: nx, y: ny, n, fill, ratio, conf: fill >= 0.68 && Math.abs(ratio - 1) <= 0.35 };
  };

  /* تتبّع حركة الصورة أفقياً (بصمات الأعمدة) لتحديث زاوية الكاميرا بلا حسّاس */
  const trackShift = () => {
    const w = an.width;
    const h = an.height;
    const img = actx.getImageData(0, 0, w, h).data;
    const cols = new Float32Array(w);
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = 0; y < h; y += 2) {
        const i = (y * w + x) * 4;
        s += (img[i] * 299 + img[i + 1] * 587 + img[i + 2] * 114) / 1000;
      }
      cols[x] = s / (h / 2);
    }
    if (!prevCols) { prevCols = cols; return 0; }
    const maxShift = 22;
    let best = 0;
    let bestErr = Infinity;
    for (let sh = -maxShift; sh <= maxShift; sh++) {
      let err = 0;
      let cnt = 0;
      for (let x = maxShift; x < w - maxShift; x++) {
        const d = cols[x] - prevCols[x - sh];
        err += d * d;
        cnt++;
      }
      err /= cnt;
      if (err < bestErr) { bestErr = err; best = sh; }
    }
    prevCols = cols;
    return best;
  };

  const degPerPx = () => HFOV / an.width;

  const draw = (sunHit) => {
    const W = cv.width;
    const H = cv.height;
    ctx.clearRect(0, 0, W, H);

    /* الفيديو معروض بـobject-fit: cover — لازم نحسب الاقتصاص */
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const scale = Math.max(W / vw, H / vh);
    const offX = (W - vw * scale) / 2;
    const offY = (H - vh * scale) / 2;

    if (sunHit) {
      const sx = offX + sunHit.x * vw * scale;
      const sy = offY + sunHit.y * vh * scale;
      ctx.strokeStyle = '#FFE9A8';
      ctx.lineWidth = 3 * (window.devicePixelRatio || 1);
      ctx.beginPath();
      ctx.arc(sx, sy, 26 * (window.devicePixelRatio || 1), 0, Math.PI * 2);
      ctx.stroke();
    }

    if (cameraAz == null) return;
    const off = wrap180(bearing - cameraAz);
    const dpr = window.devicePixelRatio || 1;
    const half = HFOV / 2;
    const inside = Math.abs(off) <= half;

    if (inside) {
      /* جوّا الإطار: سهم بمكانه الصح */
      const x = W / 2 + (off / half) * (W / 2);
      const y = H * 0.62;
      ctx.strokeStyle = '#F0DCAE';
      ctx.fillStyle = '#F0DCAE';
      ctx.lineWidth = 6 * dpr;
      ctx.beginPath();
      ctx.moveTo(W / 2, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      const dir = x >= W / 2 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x + dir * 16 * dpr, y);
      ctx.lineTo(x, y - 12 * dpr);
      ctx.lineTo(x, y + 12 * dpr);
      ctx.closePath();
      ctx.fill();
      label(Math.max(70 * dpr, Math.min(W - 70 * dpr, x)), y - 30 * dpr, 'القبلة', dpr);
    } else {
      /* برّا الإطار: مؤشر كبير ثابت على الحرف + الزاوية */
      const dir = off < 0 ? -1 : 1;               /* -1 = يسار الشاشة */
      const x = dir < 0 ? 62 * dpr : W - 62 * dpr;
      const y = H * 0.55;
      ctx.fillStyle = '#F0DCAE';
      ctx.beginPath();
      ctx.moveTo(x + dir * 26 * dpr, y);
      ctx.lineTo(x - dir * 6 * dpr, y - 26 * dpr);
      ctx.lineTo(x - dir * 6 * dpr, y + 26 * dpr);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,220,174,.55)';
      ctx.lineWidth = 3 * dpr;
      ctx.beginPath();
      ctx.moveTo(x - dir * 34 * dpr, y);
      ctx.lineTo(x - dir * 74 * dpr, y);
      ctx.stroke();
      label(x, y - 52 * dpr, 'القبلة ' + toAr(Math.abs(off).toFixed(0)) + '°', dpr);
    }
  };

  function label(cx, cy, text, dpr) {
    ctx.font = `700 ${15 * dpr}px Cairo, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width + 22 * dpr;
    ctx.fillStyle = 'rgba(10,33,28,.78)';
    const r = 10 * dpr;
    const hh = 14 * dpr;
    ctx.beginPath();
    ctx.moveTo(cx - tw / 2 + r, cy - hh);
    ctx.arcTo(cx + tw / 2, cy - hh, cx + tw / 2, cy + hh, r);
    ctx.arcTo(cx + tw / 2, cy + hh, cx - tw / 2, cy + hh, r);
    ctx.arcTo(cx - tw / 2, cy + hh, cx - tw / 2, cy - hh, r);
    ctx.arcTo(cx - tw / 2, cy - hh, cx + tw / 2, cy - hh, r);
    ctx.fill();
    ctx.fillStyle = '#F0DCAE';
    ctx.fillText(text, cx, cy);
  }

  const tick = () => {
    if (!wanted) return;
    raf = requestAnimationFrame(tick);
    if (video.readyState < 2) return;
    actx.drawImage(video, 0, 0, an.width, an.height);

    const hit = findSun();
    const ok = !!(hit && hit.conf);
    const shift = trackShift();
    if (ok) {
      sunSeen = true;
      lastSunAt = Date.now();
      cameraAz = wrap360(sun.az - (hit.x - 0.5) * HFOV);
    } else if (shift && cameraAz != null && Date.now() - lastSunAt < 2500) {
      /* سماح قصير لتتبّع حركة الصورة — بعده منوقف الثقة بالاتجاه */
      cameraAz = wrap360(cameraAz - shift * degPerPx());
    } else if (Date.now() - lastSunAt > 2500) {
      cameraAz = null;
    }

    draw(ok ? hit : null);

    if (cameraAz == null) {
      bigEl.textContent = 'وجّه الكميرة عالشمس';
      subEl.textContent = '';
      return;
    }
    const off = wrap180(bearing - cameraAz);
    const a = Math.abs(off);
    if (a <= 4) {
      bigEl.textContent = 'أنت على القبلة ✓';
      bigEl.classList.add('ok');
      subEl.textContent = '';
    } else {
      bigEl.classList.remove('ok');
      bigEl.textContent = `لف ${off < 0 ? 'يسار' : 'يمين'} ${toAr(a.toFixed(0))}°`;
      subEl.textContent = sunSeen && Date.now() - lastSunAt > 4000
        ? 'الشمس مش بالصورة — عم نمشي على حركة الصورة'
        : 'القبلة على ' + (off < 0 ? 'يسار' : 'يمين') + ' الشمس ' + toAr(Math.abs(wrap180(bearing - sun.az)).toFixed(1)) + '°';
    }
  };

  navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })
    .then((s) => {
      if (!wanted) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;
      try {
        const tr = s.getVideoTracks()[0];
        const cap = tr && typeof tr.getCapabilities === 'function' ? tr.getCapabilities() : null;
        const st = tr && typeof tr.getSettings === 'function' ? tr.getSettings() : null;
        const fov = (cap && (cap.fieldOfView || cap.horizontalFieldOfView))
          || (st && (st.fieldOfView || st.horizontalFieldOfView));
        if (Number.isFinite(fov) && fov > 20 && fov < 130) HFOV = fov;
      } catch (e) { /* ignore */ }
      video.srcObject = s;
      video.play().catch(() => { /* ignore */ });
      tick();
    })
    .catch(() => {
      bigEl.textContent = 'الكاميرا ما فتحت';
      subEl.textContent = 'اسمح بالكاميرا من إعدادات التطبيق';
    });

  return { error: null };
}
