/* SHAM PRO — جرة الحمد (قسم ٢٦)
   جرة كريستال ثلاثية الأبعاد، كل نعمة ورقة جوّاها. حفظ محلي فوراً،
   وبيترافق مع حسابك عبر نفس مزامنة التطبيق (مفتاح gratitude). */
import { $, toAr, icon, toast, openSheet, closeSheet } from './util.js';
import { createFall } from './gratitude-fall.js';

const AR = '٠١٢٣٤٥٦٧٨٩';
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const CATS = ['صحة', 'أهل', 'رزق', 'أمان', 'إيمان', 'أصدقاء', 'عمل', 'بيت', 'طعام', 'سفر'];
const SUGGEST = [
  'الحمد لله على نعمة الصحة والعافية',
  'الحمد لله على أهلي وأصحابي',
  'الحمد لله على الرزق والعمل',
  'الحمد لله على الأمان والسلام',
  'الحمد لله على نعمة الإسلام',
  'الحمد لله على يوم جميل مرّ',
];

/* ---------------- الحالة ---------------- */
export function gstate(state) {
  if (!state.gratitude || typeof state.gratitude !== 'object') state.gratitude = { items: [] };
  const g = state.gratitude;
  if (!Array.isArray(g.items)) g.items = [];
  g.items = g.items.filter((x) => x && typeof x.text === 'string' && x.text.trim());
  for (const it of g.items) {
    if (!it.id) it.id = 'g' + Math.random().toString(36).slice(2, 10);
    if (!it.at) it.at = Date.now();
    if (typeof it.cat !== 'string') it.cat = '';
  }
  return g;
}
const uid = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dayKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const fmtDate = (ts) => { const d = new Date(ts); return `${toAr(d.getDate())} ${MONTHS[d.getMonth()]} ${toAr(d.getFullYear())}`; };

/* ---------------- ستايل ---------------- */
const CSS = `
.gt-wrap{padding:0 0 12px}
.gt-stage{position:relative;margin:0 14px;border-radius:26px;overflow:hidden;
  background:radial-gradient(78% 62% at 50% 40%,#123730 0%,#0b241f 62%,#081b17 100%);
  box-shadow:inset 0 0 60px rgba(0,0,0,.55),0 18px 40px rgba(0,0,0,.35);height:52vh;min-height:330px}
.gt-stage canvas{display:block;width:100%;height:100%}
.gt-stage .gt-vig{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(72% 56% at 50% 44%,rgba(16,45,40,0) 34%,rgba(5,16,13,.82) 100%)}
.gt-flash{position:absolute;left:50%;top:46%;width:12px;height:12px;border-radius:50%;pointer-events:none;opacity:0;
  background:radial-gradient(circle,rgba(240,220,174,.95),rgba(240,220,174,0) 70%);transform:translate(-50%,-50%)}
.gt-cap{position:absolute;left:0;right:0;bottom:12px;text-align:center;pointer-events:none}
.gt-cap b{font-size:24px;color:#D9C18B;font-weight:700}
.gt-cap span{font-size:12px;color:rgba(245,242,233,.72);margin-inline-start:6px}
.gt-acts{display:flex;gap:8px;padding:14px 14px 0}
.gt-acts .btn{flex:1}
.gt-sub{display:flex;gap:8px;padding:10px 14px 0}
.gt-sub .btn{flex:1;font-size:12.5px;padding:11px 8px}
.gt-hint{text-align:center;font-size:11.5px;color:rgba(245,242,233,.5);margin:10px 18px 0}
.gt-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:8px;padding:26px;text-align:center;pointer-events:none}
.gt-empty b{font-size:15px;color:#F5F2E9}
.gt-empty small{font-size:12px;color:rgba(245,242,233,.62);line-height:1.7}
.gt-field{width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(217,193,139,.28);border-radius:14px;
  color:#F5F2E9;font-family:inherit;font-size:14px;line-height:1.7;padding:12px;resize:none;min-height:92px;outline:none}
.gt-field::placeholder{color:rgba(245,242,233,.4)}
.gt-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.gt-chip{border:1px solid rgba(217,193,139,.3);background:rgba(217,193,139,.07);color:#EADFC2;border-radius:999px;
  padding:7px 12px;font-family:inherit;font-size:12px}
.gt-chip.on{background:linear-gradient(135deg,#E8D3A4,#C9AC6E);color:#241d10;border-color:transparent;font-weight:600}
.gt-lab{font-size:11.5px;color:rgba(245,242,233,.55);margin:14px 0 2px}
.gt-sheet{display:flex;flex-direction:column;gap:10px}
.gt-card-list{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;padding-inline:2px}
.gt-paper{display:block;width:100%;text-align:start;background:linear-gradient(160deg,#F7EFDB,#EADFC0);
  color:#241d10;border:0;border-radius:14px;padding:12px 13px;font-family:inherit;
  box-shadow:0 6px 16px rgba(0,0,0,.25)}
.gt-paper .t{font-size:13.5px;line-height:1.6}
.gt-paper .m{margin-top:6px;font-size:10.5px;color:#6b5b3a;display:flex;justify-content:space-between;gap:8px}
.gt-tag{background:rgba(107,91,58,.14);border-radius:999px;padding:1px 8px;font-size:10px}
.gt-big{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}
.gt-box{background:rgba(255,255,255,.045);border:1px solid rgba(217,193,139,.18);border-radius:16px;padding:12px 10px;text-align:center}
.gt-box b{display:block;font-size:20px;color:#D9C18B}
.gt-box span{font-size:10.5px;color:rgba(245,242,233,.6)}
.gt-bars{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.gt-bar{display:flex;align-items:center;gap:8px;font-size:12px}
.gt-bar .n{width:52px;color:rgba(245,242,233,.72);flex:none}
.gt-bar .track{display:block;flex:1;height:7px;border-radius:99px;background:rgba(255,255,255,.07);overflow:hidden}
.gt-bar .fill{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#C9AC6E,#E8D3A4)}
.gt-bar .v{width:26px;text-align:end;color:#D9C18B;font-size:11.5px;flex:none}
.gt-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:8px}
.gt-cal i{aspect-ratio:1;border-radius:7px;background:rgba(255,255,255,.05);display:block}
.gt-cal i.on{background:linear-gradient(135deg,#E8D3A4,#C9AC6E)}
.gt-cal i.today{outline:1px solid rgba(217,193,139,.6);outline-offset:-1px}
.gt-quote{background:rgba(255,255,255,.045);border:1px solid rgba(217,193,139,.16);border-radius:16px;padding:12px 14px;margin-top:8px}
.gt-quote p{margin:0;font-size:13px;line-height:1.75;color:#F0E6CE}
.gt-quote span{display:block;margin-top:6px;font-size:10.5px;color:rgba(245,242,233,.5)}
.gt-note{font-size:11.5px;color:rgba(245,242,233,.5);text-align:center;margin-top:12px;line-height:1.7}
`;
function injectCss() {
  if (document.getElementById('gtCss')) return;
  const s = document.createElement('style');
  s.id = 'gtCss'; s.textContent = CSS;
  document.head.appendChild(s);
}

/* ---------------- مشهد الجرة ---------------- */
let THREE = null;
let rig = null;

async function loadThree() {
  if (!THREE) THREE = await import('./three.module.js');
  return THREE;
}

async function buildRig(host, opts) {
  const T = await loadThree();
  const canvas = document.createElement('canvas');
  host.appendChild(canvas);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio || 1));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new T.Scene();
  scene.background = new T.Color('#123029');
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.set(0, 0.1, 8.6);
  camera.lookAt(0, 0.06, 0);

  /* بيئة canvas مكافئة للاستوديو (بلا ملف HDR) */
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 512; envCanvas.height = 256;
  const g = envCanvas.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#f7ecd6'); grd.addColorStop(0.26, '#6d8a80');
  grd.addColorStop(0.58, '#12352e'); grd.addColorStop(1, '#050d0b');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 256);
  const box = (x, y, w, h, a) => {
    const rg = g.createRadialGradient(x, y, 2, x, y, Math.max(w, h));
    rg.addColorStop(0, `rgba(255,250,236,${a})`); rg.addColorStop(1, 'rgba(255,250,236,0)');
    g.fillStyle = rg; g.fillRect(x - w, y - h, w * 2, h * 2);
  };
  box(120, 70, 130, 90, 0.95);
  box(360, 96, 90, 70, 0.75);
  box(250, 200, 150, 60, 0.25);
  const envTex = new T.CanvasTexture(envCanvas);
  envTex.mapping = T.EquirectangularReflectionMapping;
  envTex.colorSpace = T.SRGBColorSpace;
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envTex).texture;
  envTex.dispose();

  scene.add(new T.AmbientLight(0xfff3dd, 0.24));
  const key = new T.DirectionalLight(0xfff4de, 1.8); key.position.set(-2.8, 4.6, 3.2); scene.add(key);
  const fillL = new T.DirectionalLight(0x9ed8c8, 0.55); fillL.position.set(3.2, 1.2, 2.0); scene.add(fillL);
  const rim = new T.DirectionalLight(0xffe7bb, 1.4); rim.position.set(1.6, 2.6, -3.4); scene.add(rim);
  const glow = new T.PointLight(0xE8CE96, 1.1, 6, 2); glow.position.set(0, -0.9, 2.4); scene.add(glow);
  const sL = new T.PointLight(0xfff6e4, 20, 12, 2); sL.position.set(-3.6, 1.6, 1.2); scene.add(sL);
  const sR = new T.PointLight(0xfff1d2, 14, 12, 2); sR.position.set(3.9, 0.9, 0.6); scene.add(sR);

  const back = new T.Mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({ color: 0x153a31, roughness: 1 }));
  back.position.set(0, 0, -6); scene.add(back);
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 256;
  const gg = glowC.getContext('2d');
  const rg = gg.createRadialGradient(128, 118, 8, 128, 118, 126);
  rg.addColorStop(0, 'rgba(226,240,228,.85)'); rg.addColorStop(.45, 'rgba(150,190,175,.35)'); rg.addColorStop(1, 'rgba(18,48,41,0)');
  gg.fillStyle = rg; gg.fillRect(0, 0, 256, 256);
  const glowTex = new T.CanvasTexture(glowC); glowTex.colorSpace = T.SRGBColorSpace;
  const halo = new T.Mesh(new T.PlaneGeometry(6.4, 6.4), new T.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.16, depthWrite: false }));
  halo.position.set(0, 0.15, -2.6); scene.add(halo);
  /* عمود ضوء خلف الجرة — يبيّن الكريستال شفاف على الخلفية الغامقة */
  const colC = document.createElement('canvas'); colC.width = 128; colC.height = 256;
  const cg = colC.getContext('2d');
  const cgrd = cg.createLinearGradient(0, 0, 0, 256);
  cgrd.addColorStop(0, 'rgba(247,238,216,0)'); cgrd.addColorStop(0.34, 'rgba(247,238,216,.85)');
  cgrd.addColorStop(0.72, 'rgba(240,226,196,.42)'); cgrd.addColorStop(1, 'rgba(240,226,196,0)');
  cg.fillStyle = cgrd; cg.fillRect(0, 0, 128, 256);
  const cgx = cg.createLinearGradient(0, 0, 128, 0);
  cgx.addColorStop(0, 'rgba(18,48,41,1)'); cgx.addColorStop(0.42, 'rgba(18,48,41,0)');
  cgx.addColorStop(0.58, 'rgba(18,48,41,0)'); cgx.addColorStop(1, 'rgba(18,48,41,1)');
  cg.globalCompositeOperation = 'destination-out'; cg.fillStyle = cgx; cg.fillRect(0, 0, 128, 256);
  const colTex = new T.CanvasTexture(colC); colTex.colorSpace = T.SRGBColorSpace;
  const colMesh = new T.Mesh(new T.PlaneGeometry(2.9, 4.4), new T.MeshBasicMaterial({
    map: colTex, transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending,
  }));
  colMesh.position.set(0, 0.25, -1.7); scene.add(colMesh);

  const jar = new T.Group(); scene.add(jar);
  const prof = [[0.00, -1.24], [0.74, -1.24], [0.80, -1.22], [0.82, -1.16], [0.82, -1.10], [0.84, 0.56],
    [0.81, 0.66], [0.73, 0.74], [0.71, 0.78], [0.71, 1.20], [0.75, 1.24], [0.75, 1.27], [0.71, 1.28]];
  const mouthY = 1.28, innerBottom = -1.16;
  const jarGeo = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), 96);
  /* كريستال شفاف: شيدر واحد — حافة بيضاء/ذهبية + لمعة رأسية، والجسم شفاف تقريباً */
  const glassMat = new T.ShaderMaterial({
    uniforms: {
      uEdge: { value: new T.Color(0xF7EFDA) },
      uTint: { value: new T.Color(0xE8F3EC) },
      uInt: { value: 0.92 },
    },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.0);
        vL = position;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uEdge; uniform vec3 uTint; uniform float uInt;
      varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main(){
        float d = abs(dot(normalize(vN), normalize(vV)));
        float f = pow(1.0 - d, 2.6);
        /* لمعة رأسية رقيقة على اليسار + لمعة أرفع على اليمين */
        float b1 = smoothstep(0.16, 0.0, abs(vL.x + 0.47)) * smoothstep(-0.95, 0.25, vL.y);
        float b2 = smoothstep(0.08, 0.0, abs(vL.x - 0.53)) * smoothstep(-0.75, 0.35, vL.y);
        float spec = clamp(b1 + b2 * 0.65, 0.0, 1.0);
        float a = clamp(f * uInt + spec * 0.45 + 0.022, 0.0, 0.94);
        vec3 col = mix(uTint, uEdge, clamp(f * 1.15 + spec * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true, depthWrite: false, side: T.FrontSide,
  });
  jar.add(new T.Mesh(jarGeo, glassMat));

  const goldMat = () => new T.MeshStandardMaterial({ color: 0xD9C18B, metalness: 1, roughness: 0.18, envMapIntensity: 1.6 });
  for (const [r, y, tube] of [[0.745, 1.235, 0.019], [0.735, 0.835, 0.012]]) {
    const m = new T.Mesh(new T.TorusGeometry(r, tube, 14, 96), goldMat());
    m.rotation.x = Math.PI / 2; m.position.y = y; jar.add(m);
  }
  const plinth = new T.Mesh(new T.CylinderGeometry(0.79, 0.81, 0.06, 96, 1, true), goldMat());
  plinth.position.y = -1.24; jar.add(plinth);

  /* normal map إجرائي */
  const nc = document.createElement('canvas'); nc.width = nc.height = 160;
  const ng = nc.getContext('2d'); const nd = ng.createImageData(160, 160);
  let ns = 99173; const nr = () => { ns = (ns * 16807) % 2147483647; return ns / 2147483647; };
  const hm = new Float32Array(160 * 160);
  for (let i = 0; i < hm.length; i++) hm[i] = nr();
  for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) {
    const fx = x / 160 * Math.PI * 2, fy = y / 160 * Math.PI * 2;
    hm[y * 160 + x] += 0.5 * Math.sin(fx * 3 + 1.1) * Math.cos(fy * 2.6) + 0.3 * Math.sin(fx * 5.2) * Math.sin(fy * 6.3);
  }
  for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) {
    const l = hm[y * 160 + ((x + 159) % 160)], r = hm[y * 160 + ((x + 1) % 160)];
    const u = hm[((y + 159) % 160) * 160 + x], d2 = hm[((y + 1) % 160) * 160 + x];
    let nx = (l - r) * 2.2, ny = (u - d2) * 2.2, nz = 1;
    const len = Math.hypot(nx, ny, nz);
    const o = (y * 160 + x) * 4;
    nd.data[o] = (nx / len * 0.5 + 0.5) * 255;
    nd.data[o + 1] = (ny / len * 0.5 + 0.5) * 255;
    nd.data[o + 2] = (nz / len * 0.5 + 0.5) * 255;
    nd.data[o + 3] = 255;
  }
  ng.putImageData(nd, 0, 0);
  const normalMap = new T.CanvasTexture(nc);
  normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping; normalMap.repeat.set(1.4, 1.4);

  /* ورقة مطويّة بالنص: نصّها العلوي مرفوع بزاوية، والطيّة حادّة وبيّنة من بعيد */
  const pgeo = (() => {
    let g = new T.PlaneGeometry(0.255, 0.187, 8, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const t = Math.max(0, y + 0.016);
      const wave = 0.007 * (Math.sin(x * 13) * Math.cos(y * 15) + 0.6 * Math.sin(x * 21) * Math.sin(y * 19));
      p.setZ(i, 0.78 * t + wave);
      p.setX(i, x * (1 - 0.05 * Math.min(1, t / 0.078)));
    }
    g = g.toNonIndexed();          /* أوجه مسطّحة: خط الطيّة يطلع حاد */
    g.computeVertexNormals();
    return g;
  })();
  const mkMat = (hex, rough) => new T.MeshStandardMaterial({
    color: hex, roughness: rough, metalness: 0, side: T.DoubleSide,
    normalMap, normalScale: new T.Vector2(0.85, 0.85), envMapIntensity: 0.35,
  });
  const mats = [mkMat(0xF2E4BE, 0.9), mkMat(0xFBF4E2, 0.92), mkMat(0xE0C68C, 0.86)];

  const moundGeo = new T.SphereGeometry(0.62, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
  moundGeo.scale(1, 0.85, 1);
  const mound = new T.Mesh(moundGeo, new T.MeshStandardMaterial({ color: 0xE4D3A6, roughness: 0.97, normalMap, envMapIntensity: 0.25 }));
  mound.position.y = innerBottom - 0.02; jar.add(mound);

  const papers = new T.Group(); jar.add(papers);
  const flight = new T.Mesh(pgeo, new T.MeshStandardMaterial({
    color: 0xFDF6E6, roughness: 0.8, side: T.DoubleSide, normalMap,
    emissive: 0xD9C18B, emissiveIntensity: 0.3, envMapIntensity: 0.5,
  }));
  flight.visible = false; jar.add(flight);

  /* ظل ناعم متحرك على قعر الجرة */
  const shC = document.createElement('canvas'); shC.width = shC.height = 128;
  const shG = shC.getContext('2d');
  const shR = shG.createRadialGradient(64, 64, 2, 64, 64, 62);
  shR.addColorStop(0, 'rgba(0,0,0,.62)'); shR.addColorStop(0.55, 'rgba(0,0,0,.26)'); shR.addColorStop(1, 'rgba(0,0,0,0)');
  shG.fillStyle = shR; shG.fillRect(0, 0, 128, 128);
  const shTex = new T.CanvasTexture(shC);
  const shadow = new T.Mesh(new T.PlaneGeometry(0.62, 0.62), new T.MeshBasicMaterial({
    map: shTex, transparent: true, opacity: 0, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = innerBottom + 0.014; jar.add(shadow);

  const h = mouthY - innerBottom;
  const k = 2.52 / h;
  jar.scale.setScalar(k);
  jar.position.y = 0.10 - (innerBottom + h / 2) * k;

  const PILE_TOP = innerBottom + 1.42;
  function fillPile(items) {
    while (papers.children.length) papers.remove(papers.children[0]);
    mound.visible = false;
    const list = items.slice(-60);
    const n = list.length;
    if (!n) return;
    /* كومة مخروطية: طبقات من القعر لفوق، كل طبقة نصف قطرها أصغر، وسقف الارتفاع ~نص الجرة */
    const floorY = innerBottom + 0.035;
    const Hmax = (mouthY - innerBottom) * 0.5;
    const H = Math.min(Hmax, 0.07 + n * 0.021);
    const Rbase = 0.24 + 0.36 * Math.min(1, n / 45);
    const L = Math.max(2, Math.min(10, Math.round(H / 0.10) || 2));
    const us = [], ws = [];
    let W = 0;
    for (let l = 0; l < L; l++) {
      const u = (l + 0.5) / L;
      const r = Rbase * (1 - 0.55 * u);
      us.push(u); ws.push(r * r); W += r * r;
    }
    const counts = ws.map((w) => Math.max(1, Math.round(n * w / W)));
    let sum = counts.reduce((a, b) => a + b, 0);
    let gi = 0;
    while (sum !== n && gi++ < 600) {
      const i = gi % L;
      if (sum > n && counts[i] > 1) { counts[i]--; sum--; }
      else if (sum < n) { counts[i]++; sum++; }
    }
    let s = 20261224;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const GA = Math.PI * (3 - Math.sqrt(5));
    let placed = 0;
    for (let l = 0; l < L; l++) {
      const u = us[l];
      const R = Rbase * (1 - 0.55 * u);
      const y0 = floorY + u * H;
      const c = counts[l];
      const rot0 = rnd() * Math.PI * 2;
      for (let k = 0; k < c && placed < n; k++) {
        const idx = items.length - n + placed;
        placed++;
        const m = new T.Mesh(pgeo, mats[(idx + l) % mats.length]);
        const a = rot0 + k * GA + (rnd() - 0.5) * 0.32;
        const rr = R * Math.sqrt(0.05 + rnd() * 0.95);
        m.position.set(Math.cos(a) * rr, y0 + (rnd() - 0.5) * 0.032, Math.sin(a) * rr * 0.94);
        m.rotation.set((rnd() - 0.5) * 0.5, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.42);
        m.scale.setScalar(0.9 + rnd() * 0.18);
        m.userData.idx = idx;
        papers.add(m);
      }
    }
  }

  function size() {
    const w = host.clientWidth || 360, hh = host.clientHeight || 330;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh; camera.updateProjectionMatrix();
  }
  size();

  const draw = () => renderer.render(scene, camera);

  /* ---------- سقوط الورقة: مود ٣ — طيحة سريعة بتوقّف مفاجئ ---------- */
  const flights = [];
  const pool = [];
  let raf = 0, lastT = 0, acc = 0, seedN = 0;
  const SIM = 1 / 120;

  function newFlightMesh() {
    const m = new T.Mesh(pgeo, new T.MeshStandardMaterial({
      color: 0xFFFBEF, roughness: 0.72, metalness: 0, side: T.DoubleSide, normalMap,
      normalScale: new T.Vector2(0.8, 0.8), emissive: 0xF0DFB4, emissiveIntensity: 0.42, envMapIntensity: 0.85,
    }));
    m.visible = false; jar.add(m); return m;
  }

  /* أعلى سطح تحت نقطة معيّنة: قعر الجرة أو وجه ورقة سابقة */
  const PAPER_R2 = 0.022;   /* ~0.15 نصف قطر تغطية الورقة */
  function surfaceAt(x, z) {
    let top = innerBottom + 0.03;
    const kids = papers.children;
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      const dx = c.position.x - x, dz = c.position.z - z;
      if (dx * dx + dz * dz < PAPER_R2) {
        const t = c.position.y + 0.03;
        if (t > top) top = t;
      }
    }
    return top;
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(0.06, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    acc += dt;
    let guard = 0;
    while (acc >= SIM && guard++ < 14) {
      for (const f of flights) f.eng.step(f.s, SIM, surfaceAt);
      acc -= SIM;
    }
    let flash = 0;
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      const s = f.s;
      f.mesh.position.set(s.p[0], s.p[1], s.p[2]);
      f.mesh.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
      f.mesh.material.emissiveIntensity = 0.42 + 0.45 * s.flash;
      if (s.landed) flash = Math.max(flash, Math.max(0, 1 - s.settle / 0.45));
      if (s.done) {
        /* الورقة بتضل وين ما وقفت — بتنضم للكومة بلا أي إعادة توزيع */
        f.mesh.material.emissiveIntensity = 0.42;
        f.mesh.userData.idx = f.idx;
        papers.add(f.mesh);
        flights.splice(i, 1);
        if (f.onSettle) f.onSettle();
      }
    }
    const air = flights.find((f) => !f.s.landed);
    if (air) {
      const sh = air.eng.shadowOf(air.s);
      shadow.position.set(sh.x, innerBottom + 0.014, sh.z);
      shadow.material.opacity = sh.opacity;
      shadow.scale.setScalar(sh.scale);
    } else shadow.material.opacity = 0;
    glow.intensity = 1.1 + 8 * flash;
    draw();
    if (flights.length) raf = requestAnimationFrame(tick);
    else { glow.intensity = 1.1; draw(); }
  }

  /* idx = رقم النعمة بالليستة. seed مختلف كل مرة ⇒ كل ورقة مسار وموضع مختلف */
  function dropIn(idx, onSettle) {
    const eng = createFall({ innerBottom, mouthY, pileTop: surfaceAt(0, 0), mode: 'snap' });
    seedN++;
    const seed = (((Date.now() & 0x7fffffff) ^ Math.imul(seedN, 2654435761)) >>> 0);
    const s = eng.spawn(seed);
    const mesh = pool.pop() || newFlightMesh();
    mesh.visible = true;
    flights.push({ mesh, s, eng, idx, onSettle });
    if (!raf) { lastT = performance.now(); acc = 0; raf = requestAnimationFrame(tick); }
  }

  const stopAnim = () => { if (raf) cancelAnimationFrame(raf); raf = 0; flights.length = 0; };

  const rigObj = {
    T, renderer, scene, camera, jar, papers, flight, glow, draw, size, fill: fillPile, dropIn,
    mouthY, innerBottom, PILE_TOP, raycaster: new T.Raycaster(), dispose() {
      stopAnim();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
  draw();
  return rigObj;
}

/* ---------------- الشاشة ---------------- */
export function render(view, state, save, opts = {}) {
  injectCss();
  const g = gstate(state);
  const root = typeof view === 'function' ? view() : view;
  const rerender = () => render(root, state, save, opts);
  const items = g.items.slice().sort((a, b) => a.at - b.at);

  root.innerHTML = `
    <div class="page-head">
      <span class="icon-btn" onclick="history.back()">${icon('back', 20)}</span>
      <div><h1>جرة الحمد</h1><div class="sub">كل نعمة تكتبها… ورقة تنضم لجرة قلبك</div></div>
      <div class="spacer"></div>
    </div>
    <div class="page gt-wrap">
      <div class="gt-stage" id="gtStage">
        <div class="gt-vig"></div>
        <div class="gt-flash" id="gtFlash"></div>
        <div class="gt-cap"><b id="gtCount">${toAr(items.length)}</b><span>${items.length === 1 ? 'نعمة' : 'نعم'}</span></div>
        ${items.length ? '' : `<div class="gt-empty" id="gtEmpty">
          <b>جرتك لسا فاضية</b>
          <small>اكتب أول نعمة تشكر الله عليها…<br>وبتبلّش الجرة تمتلي ورقة ورقة.</small></div>`}
      </div>
      <div class="gt-acts">
        <button class="btn solid" id="gtAdd">${icon('plus', 15)} أضف نعمة جديدة</button>
      </div>
      <div class="gt-sub">
        <button class="btn" id="gtOpen">افتح جرتي</button>
        <button class="btn" id="gtJourney">رحلة الحمد</button>
      </div>
      <div class="gt-hint">اسحب الجرة بإصبعك تدور · اضغط على أي ورقة تفتح عبارتها</div>
    </div>`;

  const stage = $('#gtStage');
  let disposed = false;

  buildRig(stage, {}).then((r) => {
    if (disposed) { r.dispose(); return; }
    rig = r;
    r.fill(items);
    r.draw();
    const onResize = () => { r.size(); r.draw(); };
    window.addEventListener('resize', onResize);

    /* سحب + تقريب */
    let dragging = false, lastX = 0, moved = 0;
    const cv = r.renderer.domElement;
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; moved = 0; });
    cv.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      r.jar.rotation.y += dx * 0.006; r.draw();
    });
    cv.addEventListener('pointerup', (e) => {
      dragging = false;
      if (moved > 8) return;
      /* ضغطة على ورقة */
      const rect = cv.getBoundingClientRect();
      const pt = new r.T.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      r.raycaster.setFromCamera(pt, r.camera);
      const hit = r.raycaster.intersectObjects(r.papers.children, false)[0];
      if (hit && typeof hit.object.userData.idx === 'number') {
        const it = items[hit.object.userData.idx];
        if (it) openCard(state, save, it, rerender);
      }
    });

    window.__screenCleanup = () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      if (rig) { rig.dispose(); rig = null; }
    };
  }).catch((err) => {
    stage.innerHTML = `<div class="gt-empty"><b>ما قدرنا نعرض الجرة</b><small>${String((err && err.message) || err)}</small></div>`;
  });

  $('#gtAdd').addEventListener('click', () => openAdd(state, save, rerender, (item) => {
    /* الورقة بتنزل بالفيزياء لحالها وبتموت وين ما تصادف — بلا توجيه */
    const flash = $('#gtFlash');
    if (rig) {
      const list = gstate(state).items.slice().sort((a, b) => a.at - b.at);
      const idx = list.findIndex((x) => x.id === item.id);
      rig.dropIn(idx >= 0 ? idx : list.length - 1);
    }
    if (flash) {
      flash.style.transition = 'none'; flash.style.opacity = '0.9';
      flash.style.transform = 'translate(-50%,-50%) scale(1)';
      requestAnimationFrame(() => {
        flash.style.transition = 'opacity .8s ease, transform .8s ease';
        flash.style.opacity = '0'; flash.style.transform = 'translate(-50%,-50%) scale(3.4)';
      });
    }
    const c = $('#gtCount');
    if (c) c.textContent = toAr(gstate(state).items.length);
    const e = $('#gtEmpty'); if (e) e.remove();
  }));

  $('#gtOpen').addEventListener('click', () => openList(state, save, rerender));
  $('#gtJourney').addEventListener('click', () => journey(state, save, root, opts));
}

/* ---------------- إضافة نعمة ---------------- */
function openAdd(state, save, rerender, onAdded) {
  const g = gstate(state);
  let cat = '';
  openSheet('أضف نعمة إلى جرتك', `
    <div class="gt-sheet">
      <textarea class="gt-field" id="gtText" maxlength="140" placeholder="اكتب نعمة تشكر الله عليها…"></textarea>
      <div class="gt-lab">اقتراحات سريعة</div>
      <div class="gt-chips" id="gtSug">${SUGGEST.map((s, i) => `<button class="gt-chip" data-sug="${i}">${s}</button>`).join('')}</div>
      <div class="gt-lab">التصنيف</div>
      <div class="gt-chips" id="gtCats">${CATS.map((c) => `<button class="gt-chip" data-cat="${c}">${c}</button>`).join('')}</div>
      <button class="btn solid" id="gtSave">${icon('check', 15)} أضف إلى جرتي</button>
      <button class="btn" id="gtCancel">إلغاء</button>
    </div>`, (sheet, close) => {
    const ta = sheet.querySelector('#gtText');
    setTimeout(() => { try { ta.focus(); } catch (e) { /* ignore */ } }, 120);
    sheet.querySelector('#gtSug').addEventListener('click', (e) => {
      const b = e.target.closest('[data-sug]');
      if (!b) return;
      ta.value = SUGGEST[+b.dataset.sug];
      ta.focus();
    });
    sheet.querySelector('#gtCats').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      const on = b.classList.contains('on');
      sheet.querySelectorAll('#gtCats .gt-chip').forEach((x) => x.classList.remove('on'));
      if (!on) { b.classList.add('on'); cat = b.dataset.cat; } else cat = '';
    });
    sheet.querySelector('#gtCancel').addEventListener('click', close);
    sheet.querySelector('#gtSave').addEventListener('click', () => {
      const text = (ta.value || '').trim();
      if (text.length < 3) { toast('اكتب نعمتك أول'); return; }
      const item = { id: uid(), text: text.slice(0, 140), cat, at: Date.now() };
      g.items.push(item);
      save();
      close();
      toast('انحفظت — صارت ورقة بجرتك');
      onAdded && onAdded(item);
    });
  });
}

/* ---------------- ورقة مفتوحة ---------------- */
function openCard(state, save, item, rerender) {
  const g = gstate(state);
  openSheet('نعمة من جرتك', `
    <div class="gt-sheet">
      <div class="gt-paper" style="cursor:default">
        <div class="t">${escapeHtml(item.text)}</div>
        <div class="m"><span>${fmtDate(item.at)}</span>${item.cat ? `<span class="gt-tag">${escapeHtml(item.cat)}</span>` : ''}</div>
      </div>
      <button class="btn" id="gtShare">${icon('download', 15)} شارك كصورة</button>
      <button class="btn" id="gtEdit">تعديل العبارة</button>
      <button class="btn" id="gtDel">احذفها</button>
      <button class="btn" id="gtClose">إغلاق</button>
    </div>`, (sheet, close) => {
    sheet.querySelector('#gtClose').addEventListener('click', close);
    sheet.querySelector('#gtShare').addEventListener('click', () => shareCard(item));
    sheet.querySelector('#gtEdit').addEventListener('click', () => {
      close();
      openAddEdit(state, save, item, rerender);
    });
    sheet.querySelector('#gtDel').addEventListener('click', () => {
      const i = g.items.findIndex((x) => x.id === item.id);
      if (i >= 0) g.items.splice(i, 1);
      save(); close(); toast('انحذفت');
      if (rerender) rerender();
    });
  });
}

function openAddEdit(state, save, item, rerender) {
  const g = gstate(state);
  let cat = item.cat || '';
  openSheet('عدّل العبارة', `
    <div class="gt-sheet">
      <textarea class="gt-field" id="gtText" maxlength="140">${escapeHtml(item.text)}</textarea>
      <div class="gt-lab">التصنيف</div>
      <div class="gt-chips" id="gtCats">${CATS.map((c) => `<button class="gt-chip${c === cat ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
      <button class="btn solid" id="gtSave">حفظ التعديل</button>
      <button class="btn" id="gtCancel">إلغاء</button>
    </div>`, (sheet, close) => {
    const ta = sheet.querySelector('#gtText');
    sheet.querySelector('#gtCats').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      const on = b.classList.contains('on');
      sheet.querySelectorAll('#gtCats .gt-chip').forEach((x) => x.classList.remove('on'));
      if (!on) { b.classList.add('on'); cat = b.dataset.cat; } else cat = '';
    });
    sheet.querySelector('#gtCancel').addEventListener('click', close);
    sheet.querySelector('#gtSave').addEventListener('click', () => {
      const text = (ta.value || '').trim();
      if (text.length < 3) { toast('العبارة قصيرة'); return; }
      const i = g.items.findIndex((x) => x.id === item.id);
      if (i >= 0) { g.items[i].text = text.slice(0, 140); g.items[i].cat = cat; }
      save(); close(); toast('انحفظ التعديل');
      if (rerender) rerender();
    });
  });
}

/* ---------------- قائمة النعم ---------------- */
function openList(state, save, rerender) {
  const g = gstate(state);
  const list = g.items.slice().sort((a, b) => b.at - a.at);
  if (!list.length) {
    openSheet('جرتك', `<div class="gt-sheet"><div class="gt-note">ما في نعم مسجّلة هون بعد.<br>اضغط «أضف نعمة جديدة» وبلّش.</div>
      <button class="btn" id="gtClose2">تمام</button></div>`, (sheet, close) => {
      sheet.querySelector('#gtClose2').addEventListener('click', close);
    });
    return;
  }
  openSheet(`كل نعمي · ${toAr(list.length)}`, `
    <div class="gt-sheet">
      <div class="gt-card-list" id="gtList">
        ${list.map((it) => `<button class="gt-paper" data-id="${it.id}">
          <div class="t">${escapeHtml(it.text)}</div>
          <div class="m"><span>${fmtDate(it.at)}</span>${it.cat ? `<span class="gt-tag">${escapeHtml(it.cat)}</span>` : ''}</div>
        </button>`).join('')}
      </div>
      <button class="btn" id="gtClose3">إغلاق</button>
    </div>`, (sheet, close) => {
    sheet.querySelector('#gtClose3').addEventListener('click', close);
    sheet.querySelector('#gtList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-id]');
      if (!b) return;
      const it = g.items.find((x) => x.id === b.dataset.id);
      if (!it) return;
      close();
      setTimeout(() => openCard(state, save, it, rerender), 160);
    });
  });
}

/* ---------------- رحلة الحمد ---------------- */
function journey(state, save, root, opts) {
  const g = gstate(state);
  const items = g.items.slice().sort((a, b) => b.at - a.at);
  const now = Date.now(), wk = now - 7 * 864e5, mo = now - 30 * 864e5;
  const week = items.filter((x) => x.at >= wk).length;
  const month = items.filter((x) => x.at >= mo).length;
  const counts = {};
  for (const it of items) if (it.cat) counts[it.cat] = (counts[it.cat] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const max = top.length ? top[0][1] : 1;
  const days = {};
  for (const it of items) { const k = dayKey(it.at); days[k] = (days[k] || 0) + 1; }
  const today = dayKey(now);
  const cells = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 864e5);
    const k = dayKey(d.getTime());
    cells.push(`<i class="${days[k] ? 'on' : ''}${k === today ? ' today' : ''}" title="${fmtDate(d.getTime())}"></i>`);
  }
  const best = items.slice().sort((a, b) => b.text.length - a.text.length).slice(0, 3);

  root.innerHTML = `
    <div class="page-head">
      <span class="icon-btn" id="gtBack">${icon('back', 20)}</span>
      <div><h1>رحلة الحمد</h1><div class="sub">كم نعمة شكرت الله عليها</div></div>
      <div class="spacer"></div>
    </div>
    <div class="page">
      <div class="gt-big">
        <div class="gt-box"><b>${toAr(items.length)}</b><span>إجمالي</span></div>
        <div class="gt-box"><b>${toAr(week)}</b><span>هذا الأسبوع</span></div>
        <div class="gt-box"><b>${toAr(month)}</b><span>هذا الشهر</span></div>
      </div>

      <div class="section-title">آخر ٣٠ يوم</div>
      <div class="gt-cal">${cells.join('')}</div>

      <div class="section-title">أكثر التصنيفات</div>
      ${top.length ? `<div class="gt-bars">${top.map(([n, v]) => `
        <div class="gt-bar"><span class="n">${escapeHtml(n)}</span>
          <span class="track"><span class="fill" style="width:${Math.round(v / max * 100)}%"></span></span>
          <span class="v">${toAr(v)}</span></div>`).join('')}</div>`
    : `<div class="gt-note">ما في تصنيفات مسجّلة هون بعد.</div>`}

      <div class="section-title">أجمل العبارات</div>
      ${best.length ? best.map((it) => `<div class="gt-quote"><p>${escapeHtml(it.text)}</p><span>${fmtDate(it.at)}${it.cat ? ' · ' + escapeHtml(it.cat) : ''}</span></div>`).join('') : `<div class="gt-note">ما في عبارات مسجّلة هون بعد.</div>`}
      <div class="gt-note">كل نعمة بتكتبها بتضل على جهازك، وبتنتقل معك لحسابك لما تسجّل دخول.</div>
    </div>`;

  $('#gtBack').addEventListener('click', () => { if (opts && opts.back) opts.back(); else history.back(); });
}

/* ---------------- بطاقة المشاركة ---------------- */
async function shareCard(item) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, '#12332c'); grd.addColorStop(0.6, '#0e2a24'); grd.addColorStop(1, '#0a1f1a');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  /* زخرفة خفيفة */
  g.strokeStyle = 'rgba(217,193,139,.18)'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    g.beginPath(); g.arc(W / 2, H / 2, 220 + i * 90, 0, Math.PI * 2); g.stroke();
  }
  g.strokeStyle = 'rgba(217,193,139,.55)'; g.lineWidth = 3;
  g.strokeRect(48, 48, W - 96, H - 96);
  g.strokeStyle = 'rgba(217,193,139,.3)'; g.lineWidth = 1.5;
  g.strokeRect(64, 64, W - 128, H - 128);

  g.textAlign = 'center'; g.direction = 'rtl';
  g.fillStyle = '#D9C18B';
  g.font = '600 40px "IBM Plex Sans Arabic","Cairo",sans-serif';
  g.fillText('جرة الحمد', W / 2, 190);
  g.fillStyle = 'rgba(245,242,233,.55)';
  g.font = '400 22px "IBM Plex Sans Arabic","Cairo",sans-serif';
  g.fillText('SHAM PRO', W / 2, 236);

  /* العبارة — لفّها على أسطر */
  g.fillStyle = '#F5F2E9';
  g.font = '400 52px "Amiri","IBM Plex Sans Arabic",serif';
  const words = item.text.split(/\s+/);
  const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > W - 220 && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  const startY = H / 2 - (lines.length - 1) * 38;
  lines.forEach((l, i) => g.fillText(l, W / 2, startY + i * 76));

  g.fillStyle = 'rgba(217,193,139,.85)';
  g.font = '400 26px "IBM Plex Sans Arabic","Cairo",sans-serif';
  g.fillText(fmtDate(item.at), W / 2, H - 150);
  g.fillStyle = 'rgba(245,242,233,.4)';
  g.font = '400 20px "IBM Plex Sans Arabic","Cairo",sans-serif';
  g.fillText('شام برو · جرة الحمد', W / 2, H - 100);

  const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
  if (!blob) { toast('ما قدرنا نجهّز الصورة'); return; }
  const file = new File([blob], 'sham-gratitude.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'جرة الحمد' });
      return;
    }
  } catch (e) { /* المستخدم سكّر المشاركة */ }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'sham-gratitude.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('نزلت الصورة على جهازك');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export function rowSub(state) {
  const g = gstate(state);
  const n = g.items.length;
  return n ? `${toAr(n)} نعمة محفوظة` : 'اكتب نعمة… وبتصير ورقة بجرتك';
}
