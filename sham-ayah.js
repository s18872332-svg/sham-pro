/* «الكلمة الناقصة» — SHAM PLAY · standalone module
   Public API: window.ShamAyah.open() / .close() / .openMode(mode)
   Storage: localStorage keys prefixed "shampro.ayah.v1."
   No dependencies. Does not touch anything outside #shamAyah. */
(function () {
  'use strict';
  var NS = 'shampro.ayah.v1.';
  /* زر الرجوع: اللعبة بتاخد خطوة بالتاريخ، والسؤال بياخد خطوة فوقها.
     سلسلة الرجوع: السؤال → خريطة العوالم (واللعبة مفتوحة) → شاشة شام بلاي → المزيد → الرئيسية → خروج. */
  var histPushed = false, qPushed = false;
  var BASE = (function () {
    var s = (document.currentScript && document.currentScript.src) || '';
    return s ? s.replace(/[^\/]*$/, '') : '';
  })();
  var VERSION = '1.0.0';
  var qById = null, finished = false, restoring = false;
  var D = null, root = null, mode = 'levels', levelNo = 1, qIdx = 0, qs = [],
      sess = null, timerId = null, speedLeft = 0, speedScore = 0, speedTotal = 0,
      challengeCode = '', speedWrong = 0, levelWrong = 0, helpsThisQ = false;

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function LS(k, d) { try { var v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} }
  var P = {
    progress: LS('progress', { levels: {}, last: 1 }),
    stats: LS('stats', { points: 0, correct: 0, wrong: 0, streak: 0, best: 0, badges: {} }),
    settings: LS('settings', { mute: false }),
    challenge: LS('challenge', {})
  };
  function save() { S('progress', P.progress); S('stats', P.stats); S('settings', P.settings); S('challenge', P.challenge); }
  try { localStorage.removeItem(NS + 'helps'); } catch (e) {}

  /* ---------- sounds ---------- */
  var SFX = {
    correct: 'assets/sfx/sfx-correct.ogg',
    wrong: 'assets/sfx/sfx-wrong.ogg',
    level: 'assets/sfx/sfx-level.ogg'
  };
  var sfxEls = {};
  function sfxEl(name) {
    if (!sfxEls[name]) {
      var a = new Audio(SFX[name]);
      a.preload = 'auto';
      a.volume = 0.8;
      sfxEls[name] = a;
    }
    return sfxEls[name];
  }
  function playSfx(name) {
    if (P.settings.mute) return;
    var a = sfxEl(name);
    try { a.currentTime = 0; } catch (e) {}
    try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
  }
  function stopSfx() {
    for (var k in sfxEls) { try { sfxEls[k].pause(); sfxEls[k].currentTime = 0; } catch (e) {} }
  }

  /* ---------- session (نفس المكان بعد الخروج) ---------- */
  function questionById(id) {
    if (!qById) { qById = {}; D.levels.forEach(function (l) { l.qs.forEach(function (q) { qById[q.id] = q; }); }); }
    return qById[id];
  }
  function snapshot() {
    if (finished || restoring || !qs.length || !qs[qIdx]) return null;
    var s = {
      v: 1, mode: mode, qIdx: qIdx, level: levelNo, qid: qs[qIdx].id, ts: Date.now(),
      assigned: sess ? sess.assigned : {}, used: sess ? sess.used : {},
      hidden: sess ? sess.hidden : {}, hints: sess ? sess.hints : {}, helps: sess ? (sess.helps || {}) : {},
      checked: sess ? !!sess.checked : false, helpUsed: sess ? !!sess.helpUsed : false,
      levelWrong: levelWrong
    };
    if (mode === 'speed') {
      s.qids = qs.map(function (q) { return q.id; });
      s.speedScore = speedScore; s.speedTotal = speedTotal; s.speedWrong = speedWrong; s.speedLeft = speedLeft;
    } else if (mode === 'challenge') {
      s.qids = qs.map(function (q) { return q.id; });
      s.challengeCode = challengeCode;
    }
    return s;
  }
  function saveSession() { var s = snapshot(); if (s) S('session', s); }
  function clearSession() { try { localStorage.removeItem(NS + 'session'); } catch (e) {} }
  function restoreSession() {
    var s = LS('session', null);
    if (!s || s.v !== 1 || !D) return false;
    restoring = true;
    if (['levels', 'focus', 'speed', 'challenge'].indexOf(s.mode) < 0) { clearSession(); restoring = false; return false; }
    var list;
    if (s.mode === 'speed' || s.mode === 'challenge') {
      if (!s.qids || !s.qids.length) { clearSession(); restoring = false; return false; }
      list = s.qids.map(questionById);
      if (list.some(function (q) { return !q; })) { clearSession(); restoring = false; return false; }
    } else {
      if (!(s.level >= 1 && s.level <= D.levels.length)) { clearSession(); restoring = false; return false; }
      list = levelData(s.level).qs.slice();
    }
    var idx = (s.qIdx >= 0 && s.qIdx < list.length) ? s.qIdx : -1;
    if (s.qid && (!list[idx] || list[idx].id !== s.qid)) {
      idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === s.qid) { idx = i; break; }
    }
    if (idx < 0) { clearSession(); restoring = false; return false; }
    finished = false;
    mode = s.mode;
    qs = list; qIdx = idx; levelWrong = s.levelWrong || 0;
    if (s.mode === 'speed') {
      speedScore = s.speedScore || 0; speedTotal = s.speedTotal || 0; speedWrong = s.speedWrong || 0;
      speedLeft = Math.max(1, Math.min(60, s.speedLeft || 60));
    } else if (s.mode === 'challenge') {
      challengeCode = s.challengeCode;
    } else {
      levelNo = s.level;
    }
    renderQuestion();
    if (!sess) { restoring = false; return false; }
    sess.assigned = s.assigned || {}; sess.used = s.used || {};
    sess.hidden = s.hidden || {}; sess.hints = s.hints || {};
    sess.helps = s.helps || {};
    sess.helpUsed = !!s.helpUsed; sess.checked = !!s.checked;
    paint();
    refreshHelps();
    if (sess.checked) {
      var q = current();
      applyChecked(q);
      resultSheet(evalOk(q), 0, true);
    }
    if (mode === 'speed') {
      var t = document.querySelector('#shamAyah .sa-timer');
      if (t) t.textContent = '٠:' + (speedLeft < 10 ? '0' + ar(speedLeft) : ar(speedLeft));
      startSpeedTimer();
    }
    restoring = false;
    saveSession();
    return true;
  }

  /* ---------- points ---------- */
  function refreshPoints() {
    var el = document.querySelector('#shamAyah .sa-pts');
    if (el) el.innerHTML = '<i>◆</i>' + ar(P.stats.points);
    if (mode === 'speed') {
      var lab = document.querySelector('#shamAyah .sa-plabel span:last-child');
      if (lab) lab.textContent = 'النقاط ' + ar(speedScore);
    }
  }
  function spendPoints() {
    P.stats.points = Math.max(0, (P.stats.points || 0) - 50);
    if (mode === 'speed') speedScore = Math.max(0, speedScore - 50);
    save();
    refreshPoints();
  }

  /* ---------- data ---------- */
  function ensureData(cb) {
    if (D || window.SHAM_AYAH_DATA) { D = window.SHAM_AYAH_DATA; return cb(); }
    var s = document.createElement('script');
    s.src = BASE + 'sham-ayah-data.js';
    s.onload = function () { D = window.SHAM_AYAH_DATA; cb(); };
    s.onerror = function () { renderError(); };
    document.head.appendChild(s);
  }
  function levelData(n) { return D.levels[n - 1]; }
  function worldOf(n) { for (var i = 0; i < D.worlds.length; i++) if (n >= D.worlds[i].from && n <= D.worlds[i].to) return D.worlds[i]; }
  function unlocked(n) { return n === 1 || (P.progress.levels[n - 1] && P.progress.levels[n - 1].done); }

  /* ---------- shell ---------- */
  function mount() {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'shamAyah';
    root.className = 'sa-hidden';
    root.setAttribute('dir', 'rtl');
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    return root;
  }
  function show(html) {
    mount();
    root.innerHTML = html;
    root.classList.remove('sa-hidden');
    document.documentElement.style.overflow = 'hidden';
  }
  function close(opts) {
    opts = opts || {};
    saveSession();
    if (root) { root.classList.add('sa-hidden'); root.innerHTML = ''; }
    document.documentElement.style.overflow = '';
    clearInterval(timerId);
    var n = (qPushed ? 1 : 0) + (histPushed ? 1 : 0);
    qPushed = false; histPushed = false;
    if (opts.fromPop) return;
    if (n) { try { history.go(-n); } catch (e) {} return; }
    if (location.hash === '#/ayah' || location.hash === '#/games/ayah') history.replaceState(null, '', location.pathname + location.search);
  }
  /* خطوة تاريخ للسؤال فوق خطوة اللعبة — بنفس الرابط حتى ما ينطلق hashchange */
  function pushQ() {
    if (qPushed) return;
    try { history.pushState({ saAyahQ: 1 }, '', location.href); qPushed = true; } catch (e) { qPushed = false; }
  }
  function dropQEntry() {
    if (!qPushed) return;
    qPushed = false;
    try { history.back(); } catch (e) {}
  }
  function head(title, sub, right) {
    return '<div class="sa-top"><div><div class="sa-title">' + title + '</div><div class="sa-sub">' + sub + '</div></div>' +
      (right || '<div class="sa-pts"><i>◆</i>' + ar(P.stats.points) + '</div>') + '</div>';
  }
  function prog(pct, right, left) {
    return '<div class="sa-prog"><div class="sa-track"><div class="sa-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="sa-plabel"><span>' + left + '</span><span>' + right + '</span></div></div>';
  }
  function credit() {
    return '<div class="sa-credit">' + D.meta.quran.credit + ' · التفسير: التفسير الميسر (مجمع الملك فهد) عبر quran.com</div>';
  }

  /* ---------- map ---------- */
  function renderMap() {
    dropQEntry();
    var w = worldOf(P.progress.last), pct = Math.round((P.progress.last - 1) / 100 * 100);
    var h = '<div class="sa-scr"><div class="sa-glow"></div>' + head('خريطة العوالم', '٥ عوالم · ١٠٠ مرحلة') +
      '<div class="sa-modes">' + ['levels', 'speed', 'focus', 'challenge'].map(function (m) {
        var t = { levels: 'المراحل', speed: 'السرعة', focus: 'التركيز', challenge: 'التحدي' }[m];
        return '<div class="sa-mode' + (m === mode ? ' sa-on' : '') + '" data-act="mode" data-mode="' + m + '">' + t + '</div>';
      }).join('') + '</div>' + prog(pct, 'المرحلة ' + ar(P.progress.last) + ' من ' + ar(100), w.name) +
      '<div class="sa-worlds">';
    D.worlds.forEach(function (wd) {
      var done = 0, cur = 0;
      for (var n = wd.from; n <= wd.to; n++) { if (P.progress.levels[n] && P.progress.levels[n].done) done++; }
      if (P.progress.last >= wd.from && P.progress.last <= wd.to) cur = P.progress.last;
      var locked = !unlocked(wd.from);
      var wsub = locked ? 'مقفول · يفتح بعد إكمال السابق'
        : (done ? ar(done) + ' من ' + ar(20) + ' مرحلة' : 'لم تبدأ بعد');
      h += '<div class="sa-world' + (locked ? ' sa-lock' : '') + '"><div class="sa-wrow"><div style="display:flex;align-items:center;gap:10px">' +
        '<div class="sa-med">' + ar(wd.id) + '</div><div><div class="sa-wname">' + wd.name + '</div>' +
        '<div class="sa-wsub">' + wsub + '</div></div></div>' +
        '<div class="sa-wsub">' + (cur ? 'المرحلة ' + ar(cur) : '') + '</div></div><div class="sa-dots">';
      for (var n2 = wd.from; n2 <= wd.to; n2++) {
        var st = P.progress.levels[n2];
        h += '<i class="sa-dot' + (st && st.done ? ' sa-done' : '') + (n2 === cur ? ' sa-cur' : '') + '"></i>';
      }
      h += '</div></div>';
    });
    h += '</div>';
    if (mode === 'levels') {
      h += '<div class="sa-btn" data-act="play" data-level="' + P.progress.last + '">تابع من المرحلة ' + ar(P.progress.last) + '</div>';
    } else if (mode === 'speed') {
      h += '<div class="sa-btn" data-act="speed">ابدأ تحدي الـ٦٠ ثانية</div>';
    } else if (mode === 'focus') {
      h += '<div class="sa-btn" data-act="focus">ابدأ اللعب الهادئ</div>';
    } else {
      h += '<div class="sa-btn" data-act="challenge">تحدي صديق</div>';
    }
    h += badgesRow() + credit() + '</div>';
    show(h);
  }
  function badgesRow() {
    var b = P.stats.badges, out = '';
    if (b.hafiz) out += '<span class="sa-badge">★ حافظ الكلمات</span>';
    if (b.daqqa) out += '<span class="sa-badge">✦ دقة القرآن</span>';
    if (b.gold) out += '<span class="sa-badge">◆ التحدي الذهبي</span>';
    return out ? '<div style="margin-top:10px;text-align:center">' + out + '</div>' : '';
  }

  /* ---------- play ---------- */
  function startLevel(n) {
    if (!unlocked(n)) { n = P.progress.last; }
    /* إذا في جلسة محفوظة لنفس المرحلة ونفس الوضع، نكمّل من نفس السؤال بلا ما نبلّش من الأول */
    var sv = LS('session', null);
    if (sv && sv.v === 1 && sv.level === n && sv.mode === 'levels' && mode === 'levels') { if (restoreSession()) return; }
    finished = false;
    levelNo = n; qIdx = 0; levelWrong = 0; mode = 'levels';
    qs = levelData(n).qs.slice();
    renderQuestion();
  }
  function startFocus() {
    var sv = LS('session', null);
    if (sv && sv.v === 1 && sv.mode === 'focus' && mode === 'focus') { if (restoreSession()) return; }
    finished = false; mode = 'focus'; levelNo = P.progress.last; qs = levelData(levelNo).qs.slice(); qIdx = 0; levelWrong = 0; renderQuestion();
  }
  function startSpeedTimer() {
    clearInterval(timerId);
    timerId = setInterval(function () {
      speedLeft--; var t = document.querySelector('#shamAyah .sa-timer');
      if (t) t.textContent = '٠:' + (speedLeft < 10 ? '0' + ar(speedLeft) : ar(speedLeft));
      if (speedLeft <= 0) { clearInterval(timerId); speedEnd(); }
    }, 1000);
  }
  function startSpeed() {
    finished = false;
    mode = 'speed'; speedLeft = 60; speedScore = 0; speedTotal = 0; speedWrong = 0;
    qs = []; D.levels.forEach(function (l) { qs = qs.concat(l.qs.filter(function (q) { return q.ty === 'm'; })); });
    qs.sort(function () { return Math.random() - 0.5; });
    qIdx = 0; renderQuestion();
    startSpeedTimer();
  }
  function startChallenge(code) {
    finished = false;
    mode = 'challenge'; challengeCode = code || randomCode();
    qs = []; D.levels.forEach(function (l) { qs = qs.concat(l.qs); });
    var seed = 0; for (var i = 0; i < challengeCode.length; i++) seed = (seed * 31 + challengeCode.charCodeAt(i)) >>> 0;
    var picked = [], pool = qs.slice();
    for (var k = 0; k < 10 && pool.length; k++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      picked.push(pool.splice(seed % pool.length, 1)[0]);
    }
    qs = picked; qIdx = 0; levelWrong = 0; levelNo = 0;
    renderQuestion();
  }
  function randomCode() { var c = ''; for (var i = 0; i < 5; i++) c += 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]; return c; }

  function current() { return qs[qIdx]; }

  function renderQuestion() {
    var q = current();
    if (!q) { return mode === 'speed' ? speedEnd() : levelDone(); }
    sess = { assigned: {}, used: {}, hints: {}, hidden: {}, helps: {}, helpUsed: false, checked: false };
    var isP = q.ty === 'p';
    var sub = mode === 'speed' ? 'وضع السرعة · ٦٠ ثانية'
      : mode === 'focus' ? 'وضع التركيز · بدون مؤقت'
      : mode === 'challenge' ? 'تحدي ' + challengeCode
      : worldOf(levelNo).name + ' · المرحلة ' + ar(levelNo);
    var right = mode === 'speed'
      ? '<div class="sa-pts"><span class="sa-timer">١:٠٠</span></div>'
      : '<div class="sa-pts"><i>◆</i>' + ar(P.stats.points) + '</div>';
    var h = '<div class="sa-scr'+(isP?' sa-p':' sa-f')+'"><div class="sa-glow"></div>' + head('الكلمة الناقصة', sub, right);
    var pct = mode === 'levels' ? Math.round(qIdx / qs.length * 100) : Math.round((10 - Math.min(qIdx, 10)) * 10);
    h += prog(pct, (mode === 'levels' ? 'السؤال ' + ar(qIdx + 1) + ' من ' + ar(qs.length) : 'النقاط ' + ar(speedScore)),
      (mode === 'levels' ? worldOf(levelNo).name : 'الآية ' + ar(q.a)));
    h += '<div class="sa-card'+(isP?' sa-card-p':'')+'"><div class="sa-ref">سورة ' + q.sn + ' · ' + (isP ? ('الآية ' + ar(q.a) + ' وما بعدها') : ('الآية ' + ar(q.a))) + '</div>';
    h += isP ? passageHTML(q) : ayahHTML(q);
    h += '</div>';
    if (isP) {
      h += '<div class="sa-bank">' + q.bn.map(function (w, i) {
        return '<div class="sa-chip" data-act="pick" data-i="' + i + '">' + w + '</div>';
      }).join('') + '</div>';
      h += '<div class="sa-btn sa-ghost" data-act="check" id="saCheck" style="opacity:.45">تحقّق من الإجابة</div>';
    } else {
      h += '<div class="sa-opts">' + q.op.map(function (w, i) {
        return '<div class="sa-opt' + (q.op.length % 2 && i === q.op.length - 1 ? ' sa-wide' : '') + '" data-act="pick" data-i="' + i + '">' + w + '</div>';
      }).join('') + '</div>';
      if (q.bl.length > 1) h += '<div class="sa-btn sa-ghost" data-act="check" id="saCheck" style="opacity:.45">تحقّق من الإجابة</div>';
      h += helpsHTML();
      h += '<div class="sa-foot"><div class="sa-ico" data-act="pause">' + ICON.pause + '</div>' +
        '<div class="sa-ico" data-act="mute">' + (P.settings.mute ? ICON.mute : ICON.sound) + '</div></div>';
    }
    h += '</div>';
    show(h);
    saveSession();
    pushQ();
  }
  function ayahHTML(q) {
    var out = [];
    q.tk.forEach(function (w, i) {
      var b = q.bl.indexOf(i);
      if (b >= 0) out.push('<span class="sa-slot sa-fillable" data-act="slot" data-b="' + b + '"></span>');
      else out.push(w);
    });
    return '<p class="sa-ayah">' + out.join(' ') + '<span class="sa-ros">' + ar(q.a) + '</span></p>';
  }
  function passageHTML(q) {
    var gi = 0, out = '';
    q.sg.forEach(function (seg) {
      var a = seg[0], toks = seg[1], line = [];
      toks.forEach(function (w) {
        var b = q.bl.indexOf(gi);
        if (b >= 0) line.push('<span class="sa-slot sa-fillable" data-act="slot" data-b="' + b + '"></span>');
        else line.push(w);
        gi++;
      });
      out += '<div class="sa-seg"><span class="sa-ayah">' + line.join(' ') + '</span><span class="sa-segnum">﴿' + ar(a) + '﴾</span></div>';
    });
    return '<div class="sa-passage">' + out + '</div>';
  }
  function helpsHTML() {
    var poor = (P.stats.points || 0) < 50, hs = (sess && sess.helps) || {};
    function one(k, label) {
      var off = poor || !!hs[k];
      return '<div class="sa-help' + (off ? ' sa-off' : '') + '" data-act="help" data-h="' + k + '">' + label + '<b>٥٠</b></div>';
    }
    return '<div class="sa-helps">' + one('remove', 'حذف خيارين') + one('letter', 'أول حرف') + one('skip', 'تخطي') +
      (poor ? '<div class="sa-need">بدك ٥٠ نقطة</div>' : '') + '</div>';
  }
  function refreshHelps() {
    var box = document.querySelector('#shamAyah .sa-helps');
    if (box) box.outerHTML = helpsHTML();
  }
  var ICON = {
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z"/><path d="M16 9.5l4 5M20 9.5l-4 5"/></svg>'
  };

  /* ---------- answering ---------- */
  function poolOf(q) { return q.ty === 'p' ? q.bn : q.op; }
  function pick(i) {
    var q = current(); if (!q || sess.checked) return;
    if (i in sess.used) return;
    var b = nextEmpty(q);
    if (b < 0) return;
    sess.assigned[b] = i; sess.used[i] = b;
    paint();
    saveSession();
    if (q.bl.length === 1) check();
    else if (Object.keys(sess.assigned).length === q.bl.length) enableCheck();
  }
  function nextEmpty(q) { for (var k = 0; k < q.bl.length; k++) if (!(k in sess.assigned)) return k; return -1; }
  function clearSlot(b) {
    var q = current(); if (sess.checked) return;
    if (b in sess.assigned) { delete sess.used[sess.assigned[b]]; delete sess.assigned[b]; paint(); saveSession(); }
  }
  function paint() {
    var q = current();
    document.querySelectorAll('#shamAyah .sa-slot').forEach(function (el) {
      var b = +el.getAttribute('data-b');
      if (b in sess.assigned) {
        el.textContent = poolOf(q)[sess.assigned[b]];
        el.classList.add('sa-on');
      } else { el.textContent = ''; el.classList.remove('sa-on'); }
      if (sess.hints['letter' + b]) { el.textContent = sess.hints['letter' + b]; el.classList.add('sa-on'); }
    });
    document.querySelectorAll('#shamAyah .sa-opt, #shamAyah .sa-chip').forEach(function (el) {
      var i = +el.getAttribute('data-i');
      el.classList.toggle('sa-used', (i in sess.used) || !!sess.hidden[i]);
    });
  }
  function enableCheck() {
    var b = document.getElementById('saCheck');
    if (b) { b.style.opacity = '1'; b.setAttribute('data-ready', '1'); }
  }
  function evalOk(q) {
    var ok = true;
    q.bl.forEach(function (blankIdx, k) { if (poolOf(q)[sess.assigned[k]] !== q.co[k]) ok = false; });
    return ok;
  }
  function applyChecked(q) {
    var slots = document.querySelectorAll('#shamAyah .sa-slot');
    slots.forEach(function (el) {
      var b = +el.getAttribute('data-b');
      el.classList.remove('sa-fillable', 'sa-on');
      if (b >= q.bl.length) return;
      // The ayah always shows the correct word in place; a wrong pick never appears in the verse.
      var picked = (b in sess.assigned) ? poolOf(q)[sess.assigned[b]] : null;
      el.textContent = q.co[b];
      el.classList.add('sa-slot-done');
      el.classList.add(picked === q.co[b] ? 'sa-ok' : 'sa-cor');
    });
    document.querySelectorAll('#shamAyah .sa-opt, #shamAyah .sa-chip').forEach(function (el) {
      var i = +el.getAttribute('data-i'); var w = poolOf(q)[i];
      if (q.co.indexOf(w) >= 0) el.classList.add('sa-ok');
      else if (sess.used[i] !== undefined) el.classList.add('sa-bad');
    });
    var help = document.getElementById('saCheck'); if (help) help.style.display = 'none';
    var helps = document.querySelector('#shamAyah .sa-helps'); if (helps) helps.style.visibility = 'hidden';
  }
  function check() {
    var q = current(); if (sess.checked) return;
    if (Object.keys(sess.assigned).length < q.bl.length) return;
    sess.checked = true;
    var ok = evalOk(q);
    applyChecked(q);
    if (ok) {
      P.stats.correct++; P.stats.streak++; if (P.stats.streak > P.stats.best) P.stats.best = P.stats.streak;
      var pts = 10 + (sess.helpUsed ? 0 : 5) + (P.stats.streak % 3 === 0 ? 5 : 0);
      P.stats.points += pts;
      if (P.stats.correct >= 50) P.stats.badges.hafiz = 1;
      var tot = P.stats.correct + P.stats.wrong;
      if (tot >= 30 && P.stats.correct / tot >= 0.9) P.stats.badges.daqqa = 1;
      if (mode === 'speed') { speedScore += pts; speedTotal++; }
      save(); saveSession(); resultSheet(true, pts);
    } else {
      P.stats.wrong++; P.stats.streak = 0; levelWrong++; if (mode === 'speed') speedWrong++;
      save(); saveSession(); resultSheet(false, 0);
    }
  }
  function resultSheet(ok, pts, silent) {
    if (!silent) playSfx(ok ? 'correct' : 'wrong');
    var q = current();
    if (q && q.ty === 'p') {
      var scr = root.querySelector('.sa-scr');
      if (scr) {
        scr.classList.add('sa-sheeted');
        scr.scrollTop = scr.scrollHeight;
      }
    }
    var words = '<span class="sa-qw">' + q.co.join(' · ') + '</span>';
    var h = '<div class="sa-sheet ' + (ok ? 'sa-ok' : 'sa-bad') + '"><div class="sa-banner"><div class="sa-bic">' + (ok ? '✦' : '!') + '</div><div>' +
      '<div class="sa-bt">' + (ok ? 'أحسنت! إجابة صحيحة' : 'حاول مرة أخرى') + '</div>' +
      '<div class="sa-bs">' + (ok ? (silent ? 'إجابة صحيحة' : 'حصلت على ' + ar(pts) + ' نقاط · سلسلة ' + ar(P.stats.streak)) : 'الصحيح: ' + words) + '</div></div></div>';
    if (q.tf) h += '<div class="sa-taf"><b>التفسير الميسر</b>' + q.tf + '</div>';
    h += '<div class="sa-btn" data-act="next">' + (qIdx + 1 < qs.length || mode === 'speed' ? 'السؤال التالي' : 'إتمام المرحلة') + '</div></div>';
    root.insertAdjacentHTML('beforeend', h);
  }
  function next() {
    var sh = document.querySelector('#shamAyah .sa-sheet'); if (sh) sh.remove();
    if (mode === 'speed') { if (speedLeft <= 0) return speedEnd(); }
    qIdx++;
    if (qIdx >= qs.length) return mode === 'speed' ? speedEnd() : levelDone();
    renderQuestion();
  }
  function levelDone() {
    clearInterval(timerId);
    finished = true;
    clearSession();
    playSfx('level');
    var stars = levelWrong === 0 ? 3 : levelWrong <= 1 ? 2 : 1;
    var rec = P.progress.levels[levelNo] || { best: 0 };
    P.progress.levels[levelNo] = { done: true, stars: Math.max(stars, rec.stars || 0), best: Math.max(rec.best || 0, P.stats.points) };
    if (levelNo >= P.progress.last && levelNo < 100) P.progress.last = levelNo + 1;
    if (levelNo === 100) P.stats.badges.gold = 1;
    save();
    var last = levelNo === 100;
    show('<div class="sa-scr"><div class="sa-glow"></div>' + head('المرحلة ' + ar(levelNo), 'اكتملت') +
      '<div class="sa-result"><div class="sa-rcard"><div class="sa-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' +
      '<div class="sa-big">أتممت المرحلة ' + ar(levelNo) + '</div>' +
      '<div class="sa-mut">' + (levelWrong === 0 ? 'بلا خطأ واحد — أحسنت.' : 'أخطأت ' + ar(levelWrong) + ' مرة. المراجعة تصنع الحفظ.') + '</div>' +
      '<div class="sa-mut">مجموع نقاطك ' + ar(P.stats.points) + '</div>' + badgesRow() +
      '<div class="sa-btn" data-act="' + (last ? 'map' : 'play') + '" data-level="' + (last ? 100 : levelNo + 1) + '">' + (last ? 'خريطة العوالم' : 'المرحلة التالية') + '</div>' +
      '<div class="sa-btn sa-ghost" data-act="map">خريطة العوالم</div></div></div></div>');
  }
  function speedEnd() {
    clearInterval(timerId);
    finished = true;
    clearSession();
    var best = P.challenge['speed'] || 0;
    if (speedScore > best) { P.challenge['speed'] = speedScore; }
    save();
    show('<div class="sa-scr"><div class="sa-glow"></div>' + head('وضع السرعة', 'انتهى الوقت') +
      '<div class="sa-result"><div class="sa-rcard"><div class="sa-big">' + ar(speedScore) + ' نقطة</div>' +
      '<div class="sa-mut">أجبت ' + ar(speedTotal) + ' إجابة صحيحة · أخطأت ' + ar(speedWrong) + '</div>' +
      '<div class="sa-mut">أفضل نتيجة: ' + ar(Math.max(best, speedScore)) + '</div>' +
      '<div class="sa-btn" data-act="speed">حاول مرة أخرى</div>' +
      '<div class="sa-btn sa-ghost" data-act="map">خريطة العوالم</div></div></div></div>');
  }

  /* ---------- helps ---------- */
  function useHelp(kind) {
    var q = current(); if (!q || sess.checked) return;
    sess.helps = sess.helps || {};
    if (sess.helps[kind]) return;                 /* كل مساعدة مرة وحدة بالسؤال الواحد */
    if ((P.stats.points || 0) < 50) return;
    spendPoints();
    sess.helps[kind] = 1;
    if (kind === 'skip') {
      sess.helpUsed = true; save();
      sess.checked = true;
      q.bl.forEach(function (blankIdx, k) {
        var el = document.querySelector('#shamAyah .sa-slot[data-b="' + k + '"]');
        if (el) { el.textContent = q.co[k]; el.classList.add('sa-on'); }
      });
      P.stats.wrong++; P.stats.streak = 0; levelWrong++; save();
      refreshHelps();
      saveSession();
      resultSheet(false, 0);
      return;
    }
    sess.helpUsed = true; save();
    if (kind === 'remove') {
      var pool = poolOf(q), wrong = [];
      pool.forEach(function (w, i) { if (q.co.indexOf(w) < 0) wrong.push(i); });
      sess.hidden = sess.hidden || {};
      wrong.slice(0, 2).forEach(function (i) { sess.hidden[i] = 1; });
      paint();
      document.querySelectorAll('#shamAyah .sa-opt, #shamAyah .sa-chip').forEach(function (el) {
        var i = +el.getAttribute('data-i');
        if (sess.hidden[i]) el.classList.add('sa-used');
      });
    } else if (kind === 'letter') {
      var b = nextEmpty(q) >= 0 ? nextEmpty(q) : 0;
      sess.hints['letter' + b] = q.co[b].replace(/[\u064B-\u0652]/g, '').charAt(0) + '…';
      paint();
    }
    var box = document.querySelector('#shamAyah .sa-helps');
    if (box) box.outerHTML = helpsHTML();
    saveSession();
  }
  /* ---------- events ---------- */
  function onClick(e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'mode') { mode = t.getAttribute('data-mode'); renderMap(); }
    else if (act === 'play') { startLevel(+t.getAttribute('data-level')); }
    else if (act === 'map') { renderMap(); }
    else if (act === 'speed') { startSpeed(); }
    else if (act === 'focus') { startFocus(); }
    else if (act === 'challenge') { startChallenge(); }
    else if (act === 'pick') { pick(+t.getAttribute('data-i')); }
    else if (act === 'slot') { clearSlot(+t.getAttribute('data-b')); }
    else if (act === 'check') { if (t.getAttribute('data-ready')) check(); }
    else if (act === 'next') { next(); }
    else if (act === 'help') { useHelp(t.getAttribute('data-h')); }
    else if (act === 'mute') { P.settings.mute = !P.settings.mute; save(); if (P.settings.mute) stopSfx(); t.innerHTML = P.settings.mute ? ICON.mute : ICON.sound; }
    else if (act === 'pause') { pauseSheet(); }
    else if (act === 'resume') { var o = document.querySelector('#shamAyah .sa-overlay'); if (o) o.remove(); }
    else if (act === 'exit') { close(); }
  }
  function pauseSheet() {
    root.insertAdjacentHTML('beforeend', '<div class="sa-overlay"><div class="sa-rcard"><div class="sa-big">إيقاف مؤقت</div>' +
      '<div class="sa-mut">تقدمك محفوظ تلقائياً</div><div class="sa-btn" data-act="resume">متابعة</div>' +
      '<div class="sa-btn sa-ghost" data-act="exit">خروج إلى شام بلاي</div></div></div>');
  }
  function renderError() {
    show('<div class="sa-scr">' + head('الكلمة الناقصة', 'تعذّر تحميل المحتوى') +
      '<div class="sa-result"><div class="sa-rcard"><div class="sa-big">المحتوى غير موجود</div>' +
      '<div class="sa-mut">لم يتم العثور على ملف sham-ayah-data.js بجانب الملف الرئيسي.</div>' +
      '<div class="sa-btn" data-act="exit">رجوع</div></div></div></div>');
  }

  /* ---------- public ---------- */
  function open(opts) {
    opts = opts || {};
    if (opts.mode) mode = opts.mode;
    if (!histPushed && location.hash !== '#/ayah' && location.hash !== '#/games/ayah') {
      try { history.pushState({ saAyah: 1 }, '', location.pathname + location.search + '#/ayah'); histPushed = true; } catch (e) {}
    }
    ensureData(function () {
      if (opts.level) { startLevel(opts.level); }
      else if (opts.challenge) { startChallenge(opts.challenge); }
      else if (!restoreSession()) { renderMap(); }
    });
  }
  window.ShamAyah = {
    version: VERSION,
    open: open,
    close: close,
    isOpen: function () { return !!root && !root.classList.contains('sa-hidden'); },
    back: function () {
      if (!root || root.classList.contains('sa-hidden')) return false;
      if (qPushed || histPushed) { try { history.back(); return true; } catch (e) {} }
      close(); return true;
    },
    openMode: function (m) { open({ mode: m }); },
    playLevel: function (n) { open({ level: n }); },
    joinChallenge: function (c) { open({ challenge: c }); },
    state: function () { return { mode: mode, level: levelNo, q: qIdx, question: current(), assigned: sess ? sess.assigned : null }; },
    stats: function () { return { points: P.stats.points, correct: P.stats.correct, wrong: P.stats.wrong, last: P.progress.last, badges: P.stats.badges }; },
    resetProgress: function () { P.progress = { levels: {}, last: 1 }; P.stats = { points: 0, correct: 0, wrong: 0, streak: 0, best: 0, badges: {} }; save(); }
  };
  function route() {
    if (location.hash === '#/ayah' || location.hash === '#/games/ayah') open();
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', function (e) {
    var st = e.state || {};
    if (st.saAyahQ) return;                       /* رجعنا لخطوة السؤال (تقدّم) — ما في شي نعمله */
    if (st.saAyah) {                              /* من السؤال لخطوة اللعبة → خريطة العوالم واللعبة مفتوحة */
      if (qPushed) { qPushed = false; saveSession(); renderMap(); }
      return;
    }
    if (histPushed) { qPushed = false; histPushed = false; close({ fromPop: true }); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else route();
})();
