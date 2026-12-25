/* SHAM PRO — شاشة تغيير اللغة
   طبقة كاملة بتطلع لحظة تغيير اللغة وبتضل ٣ ثواني بالضبط، وبعدها تنكشف الواجهة باللغة الجديدة.
   التصميم ٢: كرة أرضية خطية ذهبية بلا تعبئة + مدار بيضاوي بيلف دورة كاملة كل ٣ ثواني ونقطة ضوء على راسه. */

const HOLD = 3000;   /* مدة الظهور */
const FADE = 260;    /* مدة التلاشي */

let timer = null;
let fadeTimer = null;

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
        <svg class="langov-globe" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <circle cx="60" cy="60" r="34"></circle>
          <ellipse cx="60" cy="60" rx="12.5" ry="34"></ellipse>
          <path d="M26 60h68"></path>
          <path d="M34 43h52"></path>
          <path d="M34 77h52"></path>
        </svg>
        <div class="langov-orbit" aria-hidden="true">
          <svg viewBox="0 0 240 240" focusable="false">
            <ellipse cx="120" cy="120" rx="104" ry="40"></ellipse>
            <circle class="langov-dot" cx="224" cy="120" r="3.4"></circle>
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
