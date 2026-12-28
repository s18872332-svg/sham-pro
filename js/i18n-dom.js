/* SHAM PRO — ترجمة النصوص المرسومة
   بتمشي على الـDOM بعد كل رسم وبتستبدل النص العربي بترجمته من قاموس العبارات.
   ما بتلمس العربي (اللغة الافتراضية) وما بتلمس أي نص مو موجود بالقاموس. */

import { lang } from './i18n.js';
import { phrase, PATTERNS, FRAGMENTS } from './i18n-phrases.js';

const AR = /[\u0600-\u06FF]/;
const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const written = new WeakMap();

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const PRAYERS = ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

function localDate(text, code) {
  const m = String(text).trim().match(/^(\S+)\s+(\S+)\s+(\S+)$/);
  if (!m) return null;
  const mon = phrase(code, m[2]);
  if (!mon) return null;
  return `${m[1]} ${mon} ${m[3]}`;
}

/* قوالب مركّبة بتحتاج أكتر من متغيّر أو ترجمة داخلية */
const HANDLERS = [
  /* «1 رمضان 1448هـ · 8 فبراير 2027» */
  (core, code) => {
    const m = core.match(/^(\S+)\s+(.+?)\s+(\S+)هـ\s*·\s*(.+)$/);
    if (!m || HIJRI_MONTHS.indexOf(m[2]) === -1) return null;
    const hij = phrase(code, m[2]);
    const greg = localDate(m[4], code);
    const sfx = (phrase(code, 'هـ') || 'AH').trim();
    if (!hij || !greg) return null;
    return `${m[1]} ${hij} ${m[3]} ${sfx} · ${greg}`;
  },
  /* «بعد الفجر ٤٥ د · 6:19 AM» */
  (core, code) => {
    const m = core.match(/^بعد (\S+) (\S+) د · (.+)$/);
    if (!m || PRAYERS.indexOf(m[1]) === -1) return null;
    const p = phrase(code, m[1]);
    if (!p) return null;
    const tpl = phrase(code, 'بعد {p} {n} د · {t}');
    if (!tpl) return `${p} ${m[2]} · ${m[3]}`;
    return tpl.split('{p}').join(p).split('{n}').join(m[2]).split('{t}').join(m[3]);
  },
  /* «رجب 1448هـ» */
  (core, code) => {
    const m = core.match(/^(\S+)\s+(\S+)هـ$/);
    if (!m || HIJRI_MONTHS.indexOf(m[1]) === -1) return null;
    const mo = phrase(code, m[1]);
    const sfx = (phrase(code, 'هـ') || 'AH').trim();
    return mo ? `${mo} ${m[2]} ${sfx}` : null;
  },
  /* «٩ ذو الحجة» */
  (core, code) => {
    const m = core.match(/^(\S+)\s+(.+)$/);
    if (!m || HIJRI_MONTHS.indexOf(m[2]) === -1) return null;
    const mo = phrase(code, m[2]);
    return mo ? `${m[1]} ${mo}` : null;
  },
  /* «8 فبراير» */
  (core, code) => {
    const m = core.match(/^(\S+)\s+(\S+)$/);
    if (!m) return null;
    const mo = phrase(code, m[2]);
    if (!mo) return null;
    return `${m[1]} ${mo}`;
  },
  /* «قبل المغرب ١٠ دقائق» */
  (core, code) => {
    const m = core.match(/^قبل (\S+) (\S+) (دقيقة|دقائق)$/);
    if (!m || PRAYERS.indexOf(m[1]) === -1) return null;
    const p = phrase(code, m[1]);
    if (!p) return null;
    const tpl = phrase(code, 'قبل {p} {n} دقيقة');
    if (!tpl) return `${m[2]} · ${p}`;
    return tpl.split('{p}').join(p).split('{n}').join(m[2]);
  },
];

function translateText(text, code) {
  const lead = (text.match(/^\s*/) || [''])[0];
  const trail = (text.match(/\s*$/) || [''])[0];
  let core = text.trim();
  if (!core) return null;

  let out = phrase(code, core);
  if (out == null && /\s{2,}|\n/.test(core)) out = phrase(code, core.replace(/\s+/g, ' '));
  if (out == null) {
    for (let i = 0; i < PATTERNS.length; i += 1) {
      const m = core.match(PATTERNS[i][0]);
      if (m) {
        const tmpl = phrase(code, PATTERNS[i][1]);
        if (tmpl == null) continue;
        {
          let gi = 1;
          out = tmpl.replace(/\{[a-z]+\}/g, () => { const v = m[gi] != null ? m[gi] : ''; gi += 1; return v; });
          for (let g = 1; g < m.length; g += 1) {
            const src = m[g];
            if (!src || !AR.test(src)) continue;
            const tr = phrase(code, src.trim());
            if (tr) out = out.split(src).join(tr);
          }
        }
        if (out !== core) break;
        out = null;
      }
    }
  }
  if (out == null) {
    for (let i = 0; i < HANDLERS.length; i += 1) {
      const h = HANDLERS[i](core, code);
      if (h != null) { out = h; break; }
    }
  }
  if (out == null) {
    let touched = false;
    for (let i = 0; i < FRAGMENTS.length; i += 1) {
      const f = FRAGMENTS[i];
      if (core.indexOf(f) !== -1) {
        const tr = phrase(code, f);
        if (tr != null) { core = core.split(f).join(tr); touched = true; }
      }
    }
    /* ما منخلط لغتين: إذا ضل بالجملة كلمة عربية وحدة، منرجّع النص الأصلي كامل
       بدل ما يطلع «نص عربي + كلمة مترجمة» متل ما صار بشيت الختمة */
    if (touched) {
      const left = (core.match(/[\u0600-\u06FF]+/g) || []).length;
      out = left > 0 ? null : core;
    }
  }
  if (out == null) {
    /* ما في ترجمة للنص، بس فيه أرقام عربية أو ٪ — منحوّلها للاتيني بغير العربي */
    if (code !== 'ar' && /[\u0660-\u0669\u066A]/.test(core)) {
      out = core.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\u066A/g, '%');
    }
  }
  if (out == null || out === text.trim()) return null;
  if (code !== 'ar') out = out.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\u066A/g, '%');
  return lead + out + trail;
}

function doText(node, code) {
  const v = node.nodeValue;
  if (!v || !AR.test(v)) return;
  if (written.get(node) === v) return;
  const out = translateText(v, code);
  if (out == null) return;
  written.set(node, out);
  node.nodeValue = out;
}

function doAttr(el, code) {
  for (let i = 0; i < ATTRS.length; i += 1) {
    const a = ATTRS[i];
    const v = el.getAttribute && el.getAttribute(a);
    if (!v || !AR.test(v)) continue;
    const out = translateText(v, code);
    if (out != null) el.setAttribute(a, out);
  }
}

export function localize(root) {
  const code = lang();
  if (!root) return;
  if (code === 'ar') return;
  if (root.nodeType === 3) { doText(root, code); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) {
    if (SKIP[root.nodeName] && root.nodeName !== 'TEXTAREA') return;
    /* نص لازم يضل متل ما هو (سياسة الخصوصية ونصوص قانونية): data-notranslate */
    if (root.hasAttribute && root.hasAttribute('data-notranslate')) return;
    doAttr(root, code);              /* placeholder بتاع الـtextarea بينترجم */
    if (root.nodeName === 'TEXTAREA') return;  /* بس النص اللي بيكتبو المستخدم ما بينلمس */
  }
  const kids = root.childNodes;
  if (!kids) return;
  for (let i = 0; i < kids.length; i += 1) localize(kids[i]);
}

export function startLocalize() {
  localize(document.body);
  window.__shamLocalize = () => { try { localize(document.body); } catch (e) { /* ignore */ } };
  const mo = new MutationObserver((recs) => {
    const code = lang();
    if (code === 'ar') return;
    for (let i = 0; i < recs.length; i += 1) {
      const r = recs[i];
      if (r.type === 'characterData') { doText(r.target, code); continue; }
      if (r.type === 'attributes') { doAttr(r.target, code); continue; }
      const added = r.addedNodes;
      for (let j = 0; j < added.length; j += 1) {
        const n = added[j];
        if (n.nodeType === 1 && SKIP[n.nodeName] && n.nodeName !== 'TEXTAREA') continue;
        localize(n);
      }
    }
  });
  mo.observe(document.body, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ATTRS,
  });
  return mo;
}
