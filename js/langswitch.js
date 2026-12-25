/* SHAM PRO — شاشة تغيير اللغة (التصميم ٦)
   حلقة من ٤٨ شرطة رفيعة بتتملى من ٠٪ لـ١٠٠٪ على مدى ٣ ثواني بالضبط،
   ونقطة ضوء بتمشي مع راس التعبئة وبتلف دورة كاملة، والنص تحتها.
   كل شي SVG + CSS — بلا أي صورة أو ملف إضافي. */

const HOLD = 3000;   /* مدة التعبئة */
const FADE = 220;    /* مدة التلاشي بعدها */
const TICKS = 48;

let timer = null;
let fadeTimer = null;

/* حلقة الشرطات: خطوط شعاعية من r=72 لـr=84 داخل viewBox 200×200 */
function ringMarkup() {
  let out = '';
  for (let i = 0; i < TICKS; i += 1) {
    const a = (i * 360) / TICKS - 90;          /* نبلّش من فوق */
    const rad = (a * Math.PI) / 180;
    const x1 = 100 + 70 * Math.cos(rad);
    const y1 = 100 + 70 * Math.sin(rad);
    const x2 = 100 + 86 * Math.cos(rad);
    const y2 = 100 + 86 * Math.sin(rad);
    out += `<line class="langov-tick" style="--i:${i}" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`;
  }
  return out;
}

export function showLangChange(text) {
  const prev = document.getElementById('langOv');
  if (prev) prev.remove();
  clearTimeout(timer);
  clearTimeout(fadeTimer);

  const wrap = document.createElement('div');
  wrap.id = 'langOv';
  wrap.className = 'langov';
  wrap.setAttribute('role', 'status');
  wrap.setAttribute('aria-live', 'polite');
  wrap.setAttribute('aria-busy', 'true');
  wrap.innerHTML = `
    <div class="langov-in">
      <div class="langov-stage">
        <span class="langov-halo" aria-hidden="true"></span>
        <svg class="langov-ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false">${ringMarkup()}</svg>
        <div class="langov-head" aria-hidden="true">
          <svg viewBox="0 0 200 200" focusable="false">
            <circle class="langov-dot" cx="100" cy="22" r="2.4"></circle>
          </svg>
        </div>
      </div>
      <p class="langov-text"></p>
    </div>`;
  wrap.querySelector('.langov-text').textContent = text || '';
  document.body.appendChild(wrap);

  requestAnimationFrame(() => wrap.classList.add('on'));

  timer = setTimeout(() => {
    wrap.classList.remove('on');
    wrap.classList.add('out');
    wrap.removeAttribute('aria-busy');
    fadeTimer = setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, FADE);
  }, HOLD);

  return wrap;
}
