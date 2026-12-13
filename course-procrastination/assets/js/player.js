(function (w, d) {
  'use strict';
  var C = w.Course, S = C.scenes, I = C.I, Sc = w.Scorm, FX = w.FX, Snd = w.Snd, Cfg = FX.cfg;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var stage = $('#stage'), host = $('#scene'), hud = $('#hud'), prog = $('#progress b');
  var st = { u: ['prologue'], q: [], d: 0, l: null, a: [0, 0, 0, 0, 0, 0], s: { m: 0.7, f: 0.8, v: 1, x: 1 }, t: 0 };
  var cur = null, hist = [], ret = null, timers = [], typing = null, shownAt = 0, locked = false, busy = false, comboN = 0, lockNext = false, sessionT0 = Date.now(), lastTick = Date.now();
  var SVG_L = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M14 3 5 11l9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg>';
  var SVG_R = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M8 3l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg>';
  var QUIZ_TOTAL = C.quizLen;
  var MOOD = { 2: ['#ff3d71', '#8b5cf6', 'rgba(53,224,255,.38)'], 4: ['#35e0ff', '#5b6cff', 'rgba(255,61,113,.34)'], 6: ['#ff8a3d', '#ff3d71', 'rgba(255,216,74,.34)'] };
  var ACC = { 'Гикки': '#ff3d71', 'Крастинос': '#8cf04a', 'Артур': '#35e0ff', 'Рассказчик': '#ffffff', '???': '#a69cd6' };

  /* ---------- scale ---------- */
  function scale() { return stage.getBoundingClientRect().width / 1280 || 1; }
  function fit() { var s = Math.min(w.innerWidth / 1280, w.innerHeight / 720); stage.style.setProperty('--base', 'scale(' + s + ')'); stage.style.transform = 'scale(' + s + ')'; }
  w.addEventListener('resize', fit); fit();
  function rectOf(el) { var r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), s = scale(); return { x: (r.left - sr.left) / s, y: (r.top - sr.top) / s, w: r.width / s, h: r.height / s }; }

  /* ---------- music ---------- */
  var A = { cur: null, els: {}, unlocked: false, fadeT: null };
  var MV = 0.42;
  function bgmEl(n) { if (!A.els[n]) { var a = new Audio('assets/audio/bgm_' + n + '.mp3'); a.loop = true; a.preload = 'auto'; a.volume = 0; A.els[n] = a; } return A.els[n]; }
  function bgm(n) {
    if (n === undefined || n === A.cur) return;
    var old = A.cur ? A.els[A.cur] : null; A.cur = n;
    var nw = n ? bgmEl(n) : null;
    if (nw && !Cfg.muted && A.unlocked) { try { nw.currentTime = 0; var p = nw.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    clearInterval(A.fadeT); var t = 0;
    A.fadeT = setInterval(function () {
      t += 1; var k = Math.min(1, t / 14);
      if (old && old !== nw) old.volume = Math.max(0, MV * Cfg.music * (1 - k));
      if (nw) nw.volume = Cfg.muted ? 0 : MV * Cfg.music * k;
      if (k >= 1) { clearInterval(A.fadeT); if (old && old !== nw) old.pause(); }
    }, 60);
  }
  function applyMusicVol() { var el = A.cur ? A.els[A.cur] : null; if (el) el.volume = Cfg.muted ? 0 : MV * Cfg.music; }
  var FILE_SFX = { steps: 1, freeze: 1, fight: 1, win: 1 };
  function sfx(n, vol) {
    if (FILE_SFX[n]) {
      if (Cfg.muted || !A.unlocked) return;
      try { var a = new Audio('assets/audio/sfx_' + n + '.mp3'); a.volume = Math.min(1, (vol || 0.7) * Cfg.sfx); var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    } else Snd.play(n === 'menu' ? 'pop' : n);
  }
  function unlockAudio() {
    A.unlocked = true; Snd.init();
    var el = A.cur ? A.els[A.cur] : null; if (el && !Cfg.muted && el.paused) { var p = el.play(); if (p && p.catch) p.catch(function () {}); }
  }
  d.addEventListener('pointerdown', function () { if (!A.unlocked) unlockAudio(); else Snd.init(); }, { passive: true });
  function setMute(m) {
    Cfg.muted = m; var el = A.cur ? A.els[A.cur] : null;
    if (el) { if (m) el.pause(); else { applyMusicVol(); var p = el.play(); if (p && p.catch) p.catch(function () {}); } }
    renderHud();
  }
  function bgmFor(id) {
    if (id === 'p0' || id === 'p10' || id === 'bye') return null;
    if (/^p/.test(id)) return 'intro';
    if (id === 'menu' || id === 'chapters') return 'menu';
    if (/^(c[123]_|c4_[ab]$)/.test(id)) return 'room';
    if (/^l\d/.test(id)) return 'lesson';
    if (/^(vs|fight|q\d|win)$/.test(id)) return 'fight';
    if (/^(c4_[cde]|fin)$/.test(id)) return 'final';
    return undefined;
  }

  /* ---------- state / SCORM ---------- */
  function tickTime() { var n = Date.now(); st.t += (n - lastTick) / 1000; lastTick = n; }
  function save(commit) {
    try {
      tickTime();
      Sc.setSuspend(JSON.stringify({ u: st.u, q: st.q, d: st.d, l: st.l, a: st.a, s: st.s, t: Math.round(st.t) }));
      if (st.l) Sc.setLocation(st.l);
      if (commit !== false) Sc.commit();
    } catch (e) {}
  }
  function applySettings() {
    Cfg.music = st.s.m; Cfg.sfx = st.s.f; Cfg.fx = st.s.x === 1 && !(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    stage.classList.toggle('noanim', !Cfg.fx); stage.classList.toggle('fxoff', !Cfg.fx);
    applyMusicVol();
  }
  function load() {
    try {
      var s = Sc.getSuspend();
      if (s) {
        var o = JSON.parse(s);
        if (o && o.u) { st.u = o.u; st.q = o.q || []; st.d = o.d || 0; st.l = o.l || null; if (o.a && o.a.length === 6) st.a = o.a; if (o.s) for (var k in o.s) st.s[k] = o.s[k]; st.t = o.t || 0; }
      }
      var loc = Sc.getLocation(); if (!st.l && loc && S[loc]) st.l = loc;
      if (st.l && !S[st.l]) st.l = null;
    } catch (e) {}
    applySettings();
  }
  function unlock(id) { if (st.u.indexOf(id) < 0) st.u.push(id); }
  function counts(n) { var c = 0, wr = 0; for (var i = 0; i < n && i < st.q.length; i++) { if (st.q[i] === 1) c++; else if (st.q[i] === 0) wr++; } return { c: c, w: wr }; }

  /* ---------- helpers ---------- */
  function clearTimers() { timers.forEach(clearTimeout); timers = []; stopTyping(); }
  function after(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function bgUrl(n) { n = /^(bg_|arena|thumb_)/.test(n) ? n : 'bg_' + n; return I(n); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function mk(html) { var t = d.createElement('div'); t.innerHTML = html; return t.firstElementChild; }
  var BTN_NEXT = function (label, cls) { return '<button class="btn ' + (cls || '') + '" data-act="next">' + label + ' ' + SVG_R + '</button>'; };
  function canBack(sc) { return hist.length > 0 && !sc.noBack; }
  function fmtTime(s) { s = Math.round(s); var m = Math.floor(s / 60); return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function notice(text) {
    var old = $('.notice', stage); if (old) old.remove();
    var el = mk('<div class="notice" role="status">' + esc(text) + '</div>'); stage.appendChild(el); sfx('deny');
    el.addEventListener('click', function () { el.remove(); }); setTimeout(function () { if (el.parentNode) el.remove(); }, 2100);
  }
  function toast(small, text) {
    var box = $('#toast'); var t = mk('<div class="toast"><small>' + small + '</small>' + text + '</div>'); box.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3300);
  }
  function kinetic(root) {
    var i;
    function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(d.createTextNode(p));
            else { var s = d.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p; frag.appendChild(s); }
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !c.classList.contains('w') && c.tagName !== 'IMG' && c.tagName !== 'BUTTON') walk(c);
      });
    }
    $$('.L .big,.L .p,.L h1,.L h2,.L .bubble,.scene > .p,.scene > h2', root).forEach(function (el) { if (el.dataset.k) return; el.dataset.k = 1; i = 0; walk(el); });
  }

  /* ---------- navigation ---------- */
  function chapterAt(id) { for (var i = 0; i < C.chapters.length; i++) if (C.chapters[i].start === id) return i; return -1; }
  function catOf(sc) { return sc.t === 'dlg' || sc.t === 'choice' ? 'vn' : sc.t; }
  function go(id, o) {
    o = o || {};
    var sc = S[id]; if (!sc || busy) return;
    if (cur && !o.noPush && !o.back && cur !== id) {
      var cs = S[cur];
      if (cs && !cs.tr && cur !== 'menu' && cur !== 'chapters') hist.push(cur);
    }
    if (o.reset) hist = [];
    clearTimers(); locked = false;
    var ci = chapterAt(id);
    var title = ci >= 0 && !o.back && !o.noPush && Cfg.fx;
    var prev = cur && S[cur];
    var wipe = !title && !o.back && Cfg.fx && prev && prev.t !== 'cover' && (catOf(prev) !== catOf(sc) || prev.ch !== sc.ch);
    var go2 = function () { enter(id, o); };
    if (title) { busy = true; showTitle(ci, function () { busy = false; FX.wipe(function () { enter(id, o); }); }); }
    else if (wipe) { busy = true; FX.wipe(function () { enter(id, o); }, function () { busy = false; }); }
    else go2();
  }
  function showTitle(ci, cb) {
    var ch = C.chapters[ci];
    var el = mk('<div id="titlecard" role="status"><small>' + (ci + 1 < 10 ? '0' : '') + (ci + 1) + ' / 0' + C.chapters.length + '</small><h1>' + esc(ch.title) + '</h1><div class="bar"></div></div>');
    stage.appendChild(el); sfx('whoosh'); FX.flash('#ff3d71');
    var done = false; function fin() { if (done) return; done = true; if (el.parentNode) el.parentNode.removeChild(el); cb(); }
    el.addEventListener('animationend', function (e) { if (e.animationName === 'tc') fin(); });
    el.addEventListener('click', fin); setTimeout(fin, 2800);
  }
  function enter(id, o) {
    var sc = S[id]; clearTimers(); locked = false; lockNext = false; comboN = id === 'q1' ? 0 : comboN;
    cur = id; shownAt = Date.now();
    if (!sc.tr) st.l = id;
    C.chapters.forEach(function (c) { if (c.start === id) unlock(c.id); });
    if (sc.unlock) sc.unlock.forEach(unlock);
    var b = bgmFor(id); if (b !== undefined) bgm(b);
    var ambient = null;
    if (sc.t === 'dlg' || sc.t === 'choice' || sc.t === 'menu' || sc.t === 'chapters' || sc.t === 'cover') ambient = 'dust';
    else if (sc.t === 'html') ambient = sc.bg ? 'dust' : 'stars';
    else if (/^(quiz|vs|fightintro|win)$/.test(sc.t)) ambient = 'embers';
    FX.ambient(ambient);
    render(sc, o);
    renderHud();
    prog.style.width = Math.round(((sc.ch == null ? 0 : sc.ch) / 8) * 100) + '%';
    if (!sc.tr) save();
    if (sc.snd && sc.t !== 'win') sfx(sc.snd, 0.7);
    if (sc.auto) after(sc.auto, function () { if (cur === id) next(); });
  }
  function next() {
    var sc = S[cur]; if (!sc || !sc.next) return;
    if (lockNext) { sfx('deny'); return; }
    if (sc.loot) collect(sc.loot);
    go(sc.next);
  }
  function collect(n) {
    if (st.a[n - 1]) return; st.a[n - 1] = 1;
    sfx('loot'); toast('РАУНД ' + n, C.loot[n - 1]); FX.burst(640, 60, { n: 36, colors: ['255,216,74', '255,255,255', '255,120,160'], speed: 260, g: 500 });
    renderHud(); var sl = $('#arsenal i:nth-child(' + n + ')'); if (sl) { sl.classList.add('pulse'); }
    save();
  }
  function back() {
    var sc = S[cur]; if (!sc || busy) return;
    if (cur === 'chapters') { go('menu'); return; }
    if (cur === 'menu') { if (ret) go(ret, { noPush: true }); return; }
    if (!hist.length || sc.noBack) return;
    var id = hist.pop(); go(id, { back: true });
  }
  function openMenu() {
    if (cur !== 'menu' && cur !== 'chapters' && cur !== 'p0') ret = cur;
    sfx('menu'); go('menu');
  }

  /* ---------- HUD ---------- */
  function renderHud() {
    var sc = S[cur] || {};
    var hideMenu = /^(cover|splash|video|menu|chapters|bye)$/.test(sc.t);
    var showArs = sc.ch >= 6 && sc.ch <= 7 && !/^(cover|splash|video|menu|chapters|bye|final)$/.test(sc.t);
    var ars = '';
    if (showArs) { ars = '<div id="arsenal" aria-label="Арсенал приёмов">'; for (var i = 0; i < 6; i++) ars += '<i class="' + (st.a[i] ? 'on' : '') + '">' + (i + 1) + '</i>'; ars += '</div>'; }
    hud.innerHTML = (hideMenu ? '' : '<button id="hMenu" class="sq dark" data-act="menu" aria-label="Меню"><span class="ico4"><i></i><i></i><i></i><i></i></span></button>') + ars +
      '<div id="hRight"><button class="hlabel" data-act="settings">НАСТРОЙКИ</button><button class="hlabel" data-act="mute" aria-pressed="' + Cfg.muted + '" aria-label="Звук">' + (Cfg.muted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ') + '</button></div>';
  }

  /* ---------- typing ---------- */
  function stopTyping() { if (typing) { clearInterval(typing.t); typing = null; } }
  function typeInto(node, text, who, cw, instant, done) {
    node.textContent = '';
    function fin() {
      stopTyping(); node.textContent = text; node.classList.add('done'); if (cw) cw.classList.remove('talk'); if (done) done();
    }
    if (instant || !Cfg.fx) { fin(); return; }
    var i = 0; if (cw) cw.classList.add('talk');
    var ms = st.s.v === 0 ? 38 : st.s.v === 2 ? 11 : 22;
    typing = { t: setInterval(function () {
      i += 1; node.textContent = text.slice(0, i);
      var ch = text.charAt(i - 1);
      if (i % 2 === 0 && /\S/.test(ch)) Snd.play('blip', who);
      if (/[.!?…]/.test(ch) && cw) { cw.classList.remove('talk'); setTimeout(function () { if (typing && cw) cw.classList.add('talk'); }, 160); }
      if (i >= text.length) fin();
    }, ms), fin: fin };
  }

  /* ---------- renderers ---------- */
  function render(sc, o) {
    host.innerHTML = '';
    var el = (R[sc.t] || R.html)(sc, o || {});
    host.appendChild(el);
  }
  var R = {};

  R.cover = function () {
    var has = !!st.l && st.l !== 'p0';
    return mk('<div class="scene cover"><div class="bg kb" style="background-image:url(' + I('bg_tv') + ')"></div><div class="cv">' +
      (has ? '<button class="btn big" data-act="resume">Продолжить ' + SVG_R + '</button><button class="btn ghost" data-act="tomenu">Главное меню</button>'
        : '<button class="btn big pulse" data-act="start">Играть ' + SVG_R + '</button>') +
      '<div class="hintx">ВКЛЮЧИ ЗВУК ДЛЯ ЛУЧШЕГО ОПЫТА</div></div><div class="boot"></div></div>');
  };
  R.splash = function (sc) {
    return mk('<div class="scene splash">' + (sc.logo ? '<img src="' + I(sc.logo) + '" alt="">' : '<div class="big">' + sc.word + '</div>') + '</div>');
  };
  R.dlg = function (sc, o) {
    var bg = sc.bgc ? '<div class="bg" style="background:' + sc.bgc + '"></div>' : '<div class="bg kb" style="background-image:url(' + bgUrl(sc.bg) + ')"></div>';
    var h = bg + '<div class="shade"></div>';
    if (sc.ghost) h += '<img class="phantom" src="' + I(sc.ghost) + '" alt="">';
    if (sc.char) h += '<div class="cw ' + (sc.char.side || 'r') + (o.back ? '' : ' in') + '"><img class="char' + (sc.char.pix ? ' pix' : '') + '" src="' + I(sc.char.img) + '" alt="' + esc(sc.who || '') + '"></div>';
    if (sc.tut) h += '<div class="tut pop"><h4>' + sc.tut[0] + '</h4><p>' + sc.tut[1] + '</p></div>';
    if (!sc.nodlg) {
      h += '<div class="dlg ' + (sc.card ? 'dcard' : '') + (sc.char ? '' : ' full') + '"><div class="who ' + (sc.whoc || '') + '">' + esc(sc.who) + '</div>' +
        '<div class="tx" aria-live="polite"></div><div class="caret" hidden>▶</div><div class="ctl">' +
        (canBack(sc) ? '<button class="sq" data-act="back" aria-label="Назад">' + SVG_L + '</button>' : '') +
        (sc.next ? '<button class="sq" data-act="next" aria-label="Далее">' + SVG_R + '</button>' : '') + '</div></div>';
    }
    var el = mk('<div class="scene' + (sc.freeze ? ' freeze' : '') + (sc.shake ? ' shake' : '') + '" style="--a1:' + (ACC[sc.who] || '#ff3d71') + '">' + h + '</div>');
    var tx = $('.tx', el), cw = $('.cw', el);
    if (tx) {
      var cr = $('.caret', el);
      after(o.back ? 0 : 320, function () { typeInto(tx, sc.text, sc.who, cw, sc.instant || o.back, function () { if (cr) cr.hidden = false; }); });
    }
    if (sc.shake) FX.shake(7, 1.6);
    return el;
  };
  R.choice = function (sc) {
    var h = '<div class="bg kb" style="background-image:url(' + bgUrl(sc.bg) + ')"></div><div class="shade"></div><div class="choices" role="group">';
    sc.opts.forEach(function (op, i) { h += '<button class="choice" data-go="' + op[1] + '"><i>' + (i + 1) + '</i><span>' + esc(op[0]) + '</span></button>'; });
    h += '</div>' + (canBack(sc) ? '<button class="sq backbtn" style="bottom:auto;top:78px" data-act="back" aria-label="Назад">' + SVG_L + '</button>' : '');
    return mk('<div class="scene">' + h + '</div>');
  };
  R.html = function (sc) {
    var h = '', mood = MOOD[sc.ch] || MOOD[2];
    if (sc.bg) h += '<div class="bg kb" style="background-image:url(' + bgUrl(sc.bg) + ')"></div><div class="shade"></div>';
    else if (!sc.dark) h += '<div class="lbg"><div class="glint"></div><div class="sun"></div><div class="floor"></div></div>';
    else h += '<div class="lbg" style="background:#05030f"></div>';
    h += sc.html || '';
    var hasGo = sc.html && sc.html.indexOf('data-go') >= 0;
    if (sc.btn) h += '<div class="nextbar ' + (sc.mid ? 'mid' : '') + '">' + BTN_NEXT(sc.btn, sc.mid ? 'big pulse' : '') + '</div>';
    else if (sc.auto) h += '<div class="nextbar">' + BTN_NEXT('Далее', 'ghost') + '</div>';
    else if (sc.next && !hasGo) h += '<div class="nextbar">' + BTN_NEXT('Далее') + '</div>';
    if (canBack(sc) && !sc.mid) h += '<button class="sq backbtn" data-act="back" aria-label="Назад">' + SVG_L + '</button>';
    var el = mk('<div class="scene" style="--a1:' + mood[0] + ';--a2:' + mood[1] + ';--grid:' + mood[2] + '">' + h + '</div>');
    kinetic(el);
    if (sc.mech && MECH[sc.mech]) after(60, function () { MECH[sc.mech](el, sc); });
    return el;
  };
  R.popup = function (sc) {
    var h = '<div class="bg kb" style="background-image:url(' + bgUrl(sc.bg) + ')"></div><div class="shade"></div>';
    h += '<div class="tut pop" style="top:auto;bottom:40px;right:auto;left:48px"><h4>' + sc.tut[0] + '</h4><p>' + sc.tut[1] + '</p></div>';
    h += '<button class="hot" style="left:47.4%;top:49%;width:5.6%;height:4.4%" data-act="popyes" aria-label="Да"></button>';
    h += '<button class="hot" style="left:52.5%;top:49%;width:5.6%;height:4.4%" data-act="popyes" aria-label="Нет"></button>';
    h += '<img class="hand" src="' + I('hand') + '" alt="" style="left:49%;top:51%">';
    return mk('<div class="scene">' + h + '</div>');
  };
  R.video = function (sc) {
    var el = mk('<div class="scene vid"><video playsinline preload="auto" poster="' + sc.poster + '"><source src="' + sc.src + '" type="video/mp4"></video><button class="btn ghost skip" data-act="next">Пропустить ' + SVG_R + '</button></div>');
    var v = $('video', el);
    v.addEventListener('ended', function () { if (cur === sc.id) next(); });
    v.addEventListener('error', function () { after(300, function () { if (cur === sc.id) next(); }); });
    v.muted = Cfg.muted;
    after(50, function () { var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () { next(); }); }); });
    return el;
  };
  R.menu = function () {
    var has = !!ret || (!!st.l && !!S[st.l] && st.l !== 'p0');
    var h = '<div class="bg" style="background:#0a0818"></div><img class="tv" src="' + I('bg_tv') + '" alt="">' +
      '<div class="menuL"><h1>КАК ПОБЕДИТЬ<em>ПРОКРАСТИНАЦИЮ</em></h1>' +
      (has ? '<button class="mbtn main" data-act="resume">Продолжить</button>' : '<button class="mbtn" disabled aria-disabled="true">Продолжить</button>') +
      '<button class="mbtn' + (has ? '' : ' main') + '" data-act="newgame">Новая игра</button>' +
      (has ? '<button class="mbtn" data-act="chapters">Выбор главы</button>' : '<button class="mbtn" disabled aria-disabled="true">Выбор главы</button>') +
      '<button class="mbtn" data-act="exit">Выход</button></div>';
    var el = mk('<div class="scene menu">' + h + '</div>');
    return el;
  };
  R.chapters = function () {
    var n = C.chapters.length, pts = [];
    for (var i = 0; i < n; i++) pts.push([120 + (i % 2 ? 148 : 0) + Math.floor(i / 2) * 296, i % 2 ? 300 : 485]);
    var lastOpen = 0; C.chapters.forEach(function (c, i) { if (st.u.indexOf(c.id) >= 0) lastOpen = i; });
    function pathTo(k) { var s = 'M' + pts[0][0] + ' ' + pts[0][1]; for (var j = 1; j <= k; j++) { var a = pts[j - 1], b = pts[j], mx = (a[0] + b[0]) / 2; s += ' C' + mx + ' ' + a[1] + ' ' + mx + ' ' + b[1] + ' ' + b[0] + ' ' + b[1]; } return s; }
    var h = '<div class="lbg"><div class="glint"></div><div class="sun"></div><div class="floor"></div></div><h2>Выбор главы</h2><div class="sub">' + Math.min(n, st.u.length) + ' / ' + n + '</div>' +
      '<svg class="path" viewBox="0 0 1280 720"><path class="p0" d="' + pathTo(n - 1) + '"/><path class="p1" pathLength="100" style="--len:100;stroke-dasharray:100" d="' + pathTo(lastOpen) + '"/></svg>';
    C.chapters.forEach(function (c, i) {
      var open = st.u.indexOf(c.id) >= 0, done = open && i < n - 1 && st.u.indexOf(C.chapters[i + 1].id) >= 0;
      h += '<button class="node ' + (open ? '' : 'lock') + (done ? ' done' : '') + (i === lastOpen ? ' now' : '') + '" style="left:' + pts[i][0] + 'px;top:' + pts[i][1] + 'px" ' + (open ? 'data-start="' + c.start + '"' : 'disabled aria-disabled="true"') + '><div class="th" style="background-image:url(' + bgUrl(c.th) + ')">' + (c.badge ? '<b>' + c.badge + '</b>' : '') + '</div><span>' + esc(c.title) + '</span></button>';
    });
    h += '<img class="token" src="' + I('hikki_face') + '" alt="" style="left:' + pts[lastOpen][0] + 'px;top:' + (pts[lastOpen][1] - 54) + 'px"><button class="sq backbtn" data-act="back" aria-label="Назад">' + SVG_L + '</button>';
    return mk('<div class="scene map" style="--a1:#ffd84a;--a2:#8b5cf6">' + h + '</div>');
  };
  R.bye = function () { return mk('<div class="scene bye"><h1>Спасибо за игру!</h1><p>Прогресс сохранён. Это окно можно закрыть.</p></div>'); };

  /* ---- fight ---- */
  function fightBase(opt) {
    opt = opt || {};
    var k = opt.n ? counts(opt.n - 1) : { c: 0, w: 0 };
    var m = 100 - 20 * k.c, a = Math.max(10, 100 - 20 * k.w);
    return '<div class="bg px kb" style="background-image:url(' + I('arena') + ')"></div><div class="shade"></div>' +
      '<div class="fHud"><div class="hp a"><div class="nm">АРТУР</div><div class="bar"><u id="uA" style="width:' + a + '%"></u><b id="hpA" style="width:' + a + '%"></b></div><div class="v">HP <span id="vA">' + a + '</span>/100</div></div>' +
      '<div class="hp m"><div class="nm">КРАСТИНОС</div><div class="bar"><u id="uM" style="width:' + m + '%"></u><b id="hpM" style="width:' + m + '%"></b></div><div class="v">HP <span id="vM">' + m + '</span>/100</div></div></div>' +
      '<div class="combo" id="combo"></div>' +
      '<div class="spw a" id="wA"><img class="spr a" id="sprA" src="' + I('artur_sprite') + '" alt="Артур"></div>' +
      '<div class="spw m" id="wM"><img class="spr m" id="sprM" src="' + I('monster_fight') + '" alt="Крастинос"></div>';
  }
  R.vs = function () {
    return mk('<div class="scene" style="--a1:#ff3d3d"><div class="bg px kb" style="background-image:url(' + I('arena') + ')"></div><div class="shade"></div><div class="vs"><img class="pl" src="' + I('artur_scared') + '" alt="Артур"><img class="mn" src="' + I('monster') + '" alt="Крастинос"><img class="vsl" src="' + I('vs') + '" alt="VS"><div class="names"><span>АРТУР</span><span>КРАСТИНОС</span></div></div><div class="nextbar">' + BTN_NEXT('Далее', 'ghost') + '</div></div>');
  };
  R.fightintro = function () {
    var el = mk('<div class="scene fight">' + fightBase() + '<img class="fightlogo" src="' + I('fight') + '" alt="Fight!"></div>');
    after(750, function () { FX.shake(12, 0.5); FX.flash('#ff8a3d'); });
    return el;
  };
  R.quiz = function (sc) {
    st.q = st.q.slice(0, sc.n - 1);
    var h = fightBase({ n: sc.n }) + '<div class="qbox"><div class="qn">ВОПРОС ' + sc.n + '/' + QUIZ_TOTAL + '</div><h3>' + esc(sc.q) + '</h3><div class="ans" role="group">';
    sc.opts.forEach(function (op, i) { h += '<button class="choice" data-ans="' + i + '"><i>' + (i + 1) + '</i><span>' + esc(op) + '</span></button>'; });
    h += '</div></div>';
    return mk('<div class="scene fight q">' + h + '</div>');
  };
  function setHP(who, v) {
    var b = $(who === 'a' ? '#hpA' : '#hpM'), u = $(who === 'a' ? '#uA' : '#uM'), t = $(who === 'a' ? '#vA' : '#vM');
    if (b) b.style.width = v + '%'; if (u) u.style.width = v + '%'; if (t) t.textContent = v;
  }
  function answer(sc, idx) {
    if (locked || busy) return; locked = true;
    var ok = idx === sc.correct, root = host;
    $$('.ans .choice', root).forEach(function (b, i) { b.disabled = true; if (i === sc.correct) b.classList.add('ok'); else if (i === idx) b.classList.add('no'); else b.classList.add('dim'); });
    sfx(ok ? 'ok' : 'bad');
    st.q[sc.n - 1] = ok ? 1 : 0; comboN = ok ? comboN + 1 : 0;
    try { Sc.interaction({ id: 'q' + sc.n, desc: sc.q, learner: String(idx + 1), correctPattern: String(sc.correct + 1), correct: ok, latencyMs: Date.now() - shownAt }); } catch (e) {}
    var k = counts(sc.n), m = 100 - 20 * k.c, a = Math.max(10, 100 - 20 * k.w);
    var wA = $('#wA'), wM = $('#wM'), sprM = $('#sprM'), ar = rectOf(wA), mr = rectOf(wM), gap = mr.x - (ar.x + ar.w);
    after(900, function () {
      sfx('whoosh');
      if (ok) { wA.classList.add('dash'); wA.style.transform = 'translateX(' + (gap - 6) + 'px)'; }
      else { wM.classList.add('dash'); wM.style.transform = 'translateX(' + (-(gap - 6)) + 'px)'; }
    });
    after(900 + 340, function () {
      FX.shake(ok ? 11 : 9, 0.4);
      if (ok) {
        wM.classList.add('flash', 'knock'); wM.style.transform = 'translateX(44px)'; sprM.src = I('monster_hit');
        sfx('hit'); FX.flash('#fff'); FX.burst(mr.x + 40, mr.y + mr.h * 0.5, { n: 30 });
        setHP('m', m);
        root.querySelector('.fight').appendChild(mk('<div class="dmg" style="right:70px;top:200px">-20HP</div>'));
        if (comboN >= 2) { var c = $('#combo'); c.textContent = 'COMBO x' + comboN; c.classList.add('on'); }
        var sl = $('#arsenal i:nth-child(' + Math.min(6, sc.n) + ')'); if (sl) { sl.classList.remove('pulse'); void sl.offsetWidth; sl.classList.add('pulse'); }
        setTimeout(function () { wM.classList.remove('flash'); sprM.src = I('monster_fight'); }, 260);
      } else {
        wA.classList.add('red', 'knock'); wA.style.transform = 'translateX(-40px)';
        sfx('hurt'); FX.flash('#ff2d2d'); FX.burst(ar.x + 30, ar.y + ar.h * 0.5, { n: 22, colors: ['255,80,80', '255,200,200'] });
        setHP('a', a);
        root.querySelector('.fight').appendChild(mk('<div class="dmg bad" style="left:90px;top:250px">-20HP</div>'));
        setTimeout(function () { wA.classList.remove('red'); }, 300);
      }
    });
    after(900 + 340 + 420, function () {
      if (ok) { wA.classList.remove('dash'); wA.classList.add('back'); wA.style.transform = ''; wM.style.transform = ''; }
      else { wM.classList.remove('dash'); wM.classList.add('back'); wM.style.transform = ''; wA.style.transform = ''; }
    });
    after(2900, function () { if (cur === sc.id) go(sc.next); });
    save();
  }
  R.win = function () {
    var k = counts(QUIZ_TOTAL), pct = Math.round((k.c / QUIZ_TOTAL) * 100);
    st.score = pct; try { Sc.setScore(pct); } catch (e) {}
    var el = mk('<div class="scene fight">' + fightBase({ n: QUIZ_TOTAL + 1 }) + '</div>');
    var wA, wM, sprM;
    after(500, function () {
      wA = $('#wA'); wM = $('#wM'); sprM = $('#sprM');
      var ar = rectOf(wA), mr = rectOf(wM); sfx('whoosh');
      wA.classList.add('dash'); wA.style.transform = 'translateX(' + (mr.x - (ar.x + ar.w) - 6) + 'px)';
      after(360, function () {
        FX.shake(20, 1.1); FX.flash('#fff'); sfx('boom'); setHP('m', 0);
        var box = FX.tiles(sprM, 14, 11); box.style.imageRendering = 'pixelated';
        var tl = $$('i', box); tl.forEach(function (t, i) { setTimeout(function () { FX.scatter(t, { spread: 900, fall: 520, up: 360 }); }, 30 + Math.random() * 120); });
        FX.burst(mr.x + 80, mr.y + mr.h * 0.5, { n: 80, speed: 520, size: 8, colors: ['140,240,74', '255,230,120', '255,255,255', '80,200,50'], life: 1.3 });
        el.appendChild(mk('<div class="ko">K.O.</div>'));
        wA.classList.remove('dash'); wA.classList.add('back'); wA.style.transform = '';
      });
      after(1900, function () {
        var ko = $('.ko', el); if (ko) ko.remove();
        el.appendChild(mk('<div class="win">ARTUR WINS</div>')); sfx('win', 0.8); FX.confetti(); FX.flash('#ffd84a');
      });
    });
    return el;
  };
  R.final = function () {
    var k = counts(QUIZ_TOTAL), arsN = st.a.reduce(function (s, v) { return s + (v ? 1 : 0); }, 0);
    st.d = 1; try { Sc.setScore(Math.round((k.c / QUIZ_TOTAL) * 100)); Sc.complete(); } catch (e) {}
    tickTime(); save();
    var rank = k.c >= QUIZ_TOTAL ? 'АНОМАЛИЯ' : k.c >= 3 ? 'СТАЖЁР' : 'ЧИЛОВЫЙ ПАРЕНЬ';
    var el = mk('<div class="scene final" style="--a1:#ffd84a"><div class="bg kb" style="background-image:url(' + I('bg_sky') + ')"></div><div class="fwrap"><div class="box">' +
      '<h1>СПАСИБО ЗА ПРОХОЖДЕНИЕ ИГРЫ!</h1>' +
      '<div class="stats"><div class="stat"><small>РАНГ</small><b class="rank">' + rank + '</b></div><div class="stat"><small>ПРАВИЛЬНЫХ ОТВЕТОВ</small><b>' + k.c + ' / ' + QUIZ_TOTAL + '</b></div><div class="stat"><small>АРСЕНАЛ</small><b>' + arsN + ' / 6</b></div><div class="stat"><small>ВРЕМЯ</small><b>' + fmtTime(st.t) + '</b></div></div>' +
      '<div class="row"><button class="btn big pulse" data-act="tomenu">В главное меню</button></div></div></div></div>');
    after(500, function () { FX.confetti(); sfx('win', 0.5); });
    return el;
  };

  /* ---------- mini-games ---------- */
  var MECH = {};
  MECH.idle = function (el) {
    var btn = $('.nextbar .btn', el); if (!btn) return;
    lockNext = true; btn.classList.add('locked');
    var ring = mk('<span class="ring"></span>'); btn.parentNode.insertBefore(ring, btn); ring.appendChild(btn);
    ring.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" rx="22" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>');
    var rect = $('rect', ring);
    var hint = mk('<div class="mechhint"><div class="hint" id="idleH">НЕ ТРОГАЙ МЫШЬ 5 СЕК — ПРОСТО НИЧЕГО НЕ ДЕЛАЙ</div></div>'); el.appendChild(hint);
    var skip = mk('<button class="btn ghost" style="display:none" data-act="skipidle">Пропустить</button>'); $('.nextbar', el).insertBefore(skip, ring);
    var last = Date.now(), t0 = Date.now(), fin = false, id = cur;
    function reset(e) { if (e && e.target && e.target.closest && e.target.closest('[data-act="skipidle"]')) return; if (!fin) last = Date.now(); }
    d.addEventListener('pointermove', reset); d.addEventListener('keydown', reset); d.addEventListener('pointerdown', reset);
    function loop() {
      if (cur !== id) { d.removeEventListener('pointermove', reset); d.removeEventListener('keydown', reset); d.removeEventListener('pointerdown', reset); return; }
      var p = fin ? 1 : Math.min(1, (Date.now() - last) / 5000);
      rect.setAttribute('stroke-dashoffset', String(100 - p * 100));
      if (!fin && p >= 1) { fin = true; lockNext = false; btn.classList.remove('locked'); btn.classList.add('pulse'); sfx('coin'); var r = rectOf(btn); FX.burst(r.x + r.w / 2, r.y + r.h / 2, { n: 30, colors: ['53,224,255', '255,255,255'] }); var h = $('#idleH'); if (h) h.textContent = 'ОТЛИЧНО! ТЫ УМЕЕШЬ НИЧЕГО НЕ ДЕЛАТЬ'; }
      if (!fin && Date.now() - t0 > 7000) skip.style.display = '';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };
  MECH.slice = function (el) {
    var img = $('.img.fr', el); if (!img) return;
    function setup() {
      var box = FX.tiles(img, 10, 10); box.classList.add('sliceable'); box.style.imageRendering = 'auto';
      var tl = $$('i', box), gone = 0, down = false, lastS = 0, id = cur, finished = false;
      var hint = mk('<div class="mechhint"><div class="hint" id="sliceH">РЕЖЬ ЗАДАЧУ: ПРОВЕДИ МЫШЬЮ ПО КАРТИНКЕ · 0 / 100</div></div>'); el.appendChild(hint);
      var cut = mk('<button class="btn ghost" data-act="sliceall" style="margin-right:6px">Разрезать</button>'); var nb = $('.nextbar', el); nb.insertBefore(cut, nb.firstChild);
      function upd() {
        var h = $('#sliceH'); if (h && !finished) h.textContent = 'РЕЖЬ ЗАДАЧУ: ПРОВЕДИ МЫШЬЮ ПО КАРТИНКЕ · ' + gone + ' / 100';
        if (gone >= 100 && !finished) { finished = true; sfx('coin'); var r = rectOf(box); FX.burst(r.x + r.w / 2, r.y + r.h / 2, { n: 50 }); if (h) h.textContent = 'ГОТОВО! 100 МАЛЕНЬКИХ ЗАДАЧ'; cut.style.display = 'none'; var nbtn = $('.nextbar .btn:last-child', el); if (nbtn) nbtn.classList.add('pulse'); }
      }
      function cutAt(px, py, rad) {
        var br = box.getBoundingClientRect(), s = scale(), lx = (px - br.left) / s, ly = (py - br.top) / s, any = false;
        tl.forEach(function (t) {
          if (t.dataset.gone) return;
          var cx0 = parseFloat(t.style.left) + parseFloat(t.style.width) / 2, cy0 = parseFloat(t.style.top) + parseFloat(t.style.height) / 2;
          if ((cx0 - lx) * (cx0 - lx) + (cy0 - ly) * (cy0 - ly) < rad * rad) { FX.scatter(t, { spread: 600, fall: 420, up: 120 }); gone++; any = true; }
        });
        if (any) { var n = Date.now(); if (n - lastS > 70) { lastS = n; sfx('slice'); } var sr = stage.getBoundingClientRect(); FX.burst((px - sr.left) / s, (py - sr.top) / s, { n: 4, speed: 160, size: 3, colors: ['255,255,255', '53,224,255'], life: 0.4 }); upd(); }
      }
      box.addEventListener('pointerdown', function (e) { down = true; cutAt(e.clientX, e.clientY, 52); });
      d.addEventListener('pointerup', function () { down = false; });
      box.addEventListener('pointermove', function (e) { if (down || e.pointerType === 'mouse' && e.buttons) cutAt(e.clientX, e.clientY, 52); else if (e.pointerType === 'mouse') cutAt(e.clientX, e.clientY, 28); });
      el._sliceAll = function () { var q = tl.filter(function (t) { return !t.dataset.gone; }); sfx('slice'); q.forEach(function (t, i) { setTimeout(function () { FX.scatter(t, { spread: 700, fall: 460, up: 160 }); gone++; if (i === q.length - 1) upd(); }, i * 10); }); };
    }
    if (img.complete && img.naturalWidth) setup(); else img.addEventListener('load', setup);
  };
  MECH.minute = function (el) {
    var img = $('.img', el); if (!img) return;
    var wrap = mk('<div class="mtimer" role="button" tabindex="0" aria-label="Запустить минуту"><svg viewBox="0 0 260 260"><circle class="tr" cx="130" cy="130" r="120"/><circle class="pg" cx="130" cy="130" r="120"/></svg><div class="clock">1:00</div></div>');
    img.parentNode.replaceChild(wrap, img); wrap.insertBefore(img, wrap.firstChild);
    var pg = $('.pg', wrap), clock = $('.clock', wrap), running = false, id = cur;
    var hint = mk('<div class="mechhint"><div class="hint" id="minH">НАЖМИ НА МОЗГ — ПОПРОБУЙ ОДНУ МИНУТУ</div></div>'); el.appendChild(hint);
    function start() {
      if (running) return; running = true; wrap.classList.add('run'); sfx('pop'); var t0 = Date.now(); var h = $('#minH'); if (h) h.textContent = 'ГЛУБОКО ВДОХНИ И НАЧНИ';
      (function loop() {
        if (cur !== id) return;
        var e = (Date.now() - t0) / 1000, left = Math.max(0, 60 - e);
        pg.style.strokeDashoffset = String(754 * (e / 60)); clock.textContent = Math.floor(left / 60) + ':' + (Math.floor(left % 60) < 10 ? '0' : '') + Math.floor(left % 60);
        if (left <= 0) { running = false; wrap.classList.remove('run'); sfx('coin'); var r = rectOf(wrap); FX.burst(r.x + r.w / 2, r.y + r.h / 2, { n: 50, colors: ['255,216,74', '255,255,255'] }); if (h) h.textContent = 'МИНУТА ПРОШЛА — ТЫ УЖЕ НЕ СМОЖЕШЬ ОСТАНОВИТЬСЯ'; return; }
        requestAnimationFrame(loop);
      })();
    }
    wrap.addEventListener('click', start); wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); start(); } });
  };

  /* ---------- sheets ---------- */
  function openSettings() {
    if ($('.sheet', stage)) return;
    var s = st.s;
    var el = mk('<div class="sheet" role="dialog" aria-label="Настройки"><div class="panel"><h2>Настройки</h2>' +
      '<div class="row2"><label for="sM">Музыка</label><input id="sM" type="range" min="0" max="100" value="' + Math.round(s.m * 100) + '"></div>' +
      '<div class="row2"><label for="sF">Эффекты</label><input id="sF" type="range" min="0" max="100" value="' + Math.round(s.f * 100) + '"></div>' +
      '<div class="row2"><span>Скорость текста</span><div class="seg" data-seg="v">' + ['Медленно', 'Обычно', 'Быстро'].map(function (t, i) { return '<button data-v="' + i + '" aria-pressed="' + (s.v === i) + '">' + t + '</button>'; }).join('') + '</div></div>' +
      '<div class="row2"><span>Анимации и частицы</span><div class="seg" data-seg="x">' + ['Выкл', 'Вкл'].map(function (t, i) { return '<button data-v="' + i + '" aria-pressed="' + (s.x === i) + '">' + t + '</button>'; }).join('') + '</div></div>' +
      '<div style="text-align:right;margin-top:10px"><button class="btn" data-act="closeset">Готово</button></div></div></div>');
    stage.appendChild(el);
    $('#sM', el).addEventListener('input', function (e) { st.s.m = e.target.value / 100; Cfg.music = st.s.m; applyMusicVol(); });
    $('#sF', el).addEventListener('input', function (e) { st.s.f = e.target.value / 100; Cfg.sfx = st.s.f; });
    $('#sF', el).addEventListener('change', function () { sfx('ok'); });
    $$('.seg', el).forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var key = g.getAttribute('data-seg'); st.s[key] = +b.getAttribute('data-v');
        $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); applySettings(); sfx('click');
      });
    });
    var f = $('.btn', el); if (f) f.focus();
  }
  function closeSettings() { var el = $('.sheet', stage); if (el) el.remove(); save(); }

  /* ---------- actions ---------- */
  function newGame() {
    st.q = []; st.l = null; hist = []; ret = null; comboN = 0;
    go('p1', { reset: true });
  }
  function exitCourse() {
    try { save(false); Sc.finish(st.d ? 'normal' : 'suspend'); } catch (e) {}
    busy = false; go('bye'); bgm(null);
    setTimeout(function () { try { w.close(); } catch (e) {} }, 400);
  }
  function confirmExit() {
    var el = mk('<div class="confirm" role="alertdialog" aria-label="Подтверждение выхода"><h2>Вы уверены, что хотите выйти?</h2><div class="row"><button class="btn big" data-act="exityes">Да</button><button class="btn alt big" data-act="exitno">Нет</button></div></div>');
    host.appendChild(el); var b = $('.btn', el); if (b) b.focus();
  }
  function act(name) {
    switch (name) {
      case 'next': if (typing) { typing.fin(); return; } sfx('click'); next(); break;
      case 'back': sfx('back'); back(); break;
      case 'menu': openMenu(); break;
      case 'mute': setMute(!Cfg.muted); break;
      case 'settings': openSettings(); break;
      case 'closeset': closeSettings(); break;
      case 'start': unlockAudio(); sfx('menu'); go('p1'); break;
      case 'resume': unlockAudio(); sfx('menu'); { var t = ret || st.l; if (t && S[t]) go(t, { noPush: true }); else newGame(); } break;
      case 'tomenu': unlockAudio(); go('menu'); break;
      case 'newgame': sfx('menu'); newGame(); break;
      case 'chapters': sfx('menu'); go('chapters'); break;
      case 'exit': sfx('menu'); confirmExit(); break;
      case 'exityes': exitCourse(); break;
      case 'exitno': { var c = $('.confirm', host); if (c) c.remove(); } break;
      case 'popyes': sfx('click'); next(); break;
      case 'na': notice('Пока недоступно'); break;
      case 'skipidle': lockNext = false; next(); break;
      case 'sliceall': { var sceneEl = $('.scene', host); if (sceneEl && sceneEl._sliceAll) sceneEl._sliceAll(); } break;
    }
  }

  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-go],[data-ans],[data-start]');
    if (t) {
      if (t.hasAttribute('data-act')) { act(t.getAttribute('data-act')); return; }
      if (t.hasAttribute('data-go')) { sfx('click'); go(t.getAttribute('data-go')); return; }
      if (t.hasAttribute('data-ans')) { answer(S[cur], +t.getAttribute('data-ans')); return; }
      if (t.hasAttribute('data-start')) { sfx('menu'); hist = []; ret = null; go(t.getAttribute('data-start'), { reset: true }); return; }
    }
    var sc = S[cur]; if (!sc) return;
    if (typing && e.target.closest('.dlg')) { typing.fin(); return; }
    if (sc.auto && !sc.btn && !sc.mech && !e.target.closest('button,a')) { sfx('click'); next(); }
  });
  d.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('.choice,.mbtn,.node:not(.lock),.btn,.sq'); if (t && t !== d._lastHov) { d._lastHov = t; if (!t.disabled) Snd.play('hover'); } });
  d.addEventListener('keydown', function (e) {
    var sc = S[cur]; if (!sc) return;
    if ($('.sheet', stage)) { if (e.key === 'Escape') closeSettings(); return; }
    var tg = e.target, onCtl = tg && (tg.tagName === 'BUTTON' || tg.tagName === 'A' || tg.tagName === 'INPUT');
    if (/^[1-4]$/.test(e.key)) {
      var n = +e.key - 1;
      if (sc.t === 'quiz' && n < sc.opts.length) { answer(sc, n); e.preventDefault(); }
      else if (sc.t === 'choice' && sc.opts[n]) { go(sc.opts[n][1]); e.preventDefault(); }
      return;
    }
    if (e.key === 'Escape') { if (cur === 'menu' || cur === 'chapters') { if (ret) go(ret, { noPush: true }); } else if (!/^(cover|splash|video)$/.test(sc.t)) openMenu(); return; }
    if (onCtl) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
      if (typing) { typing.fin(); e.preventDefault(); return; }
      if (sc.next && /^(dlg|html|vs|win)$/.test(sc.t) && !(sc.html && sc.html.indexOf('data-go') >= 0)) { e.preventDefault(); next(); }
    } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') { if (/^(dlg|html|choice)$/.test(sc.t)) { e.preventDefault(); back(); } }
  });

  /* ---------- boot ---------- */
  function boot() {
    Sc.init(); load(); renderHud();
    if (st.u.indexOf('prologue') < 0) st.u.unshift('prologue');
    go('menu', { noPush: true });
    w.Player = { go: go, state: st, scenes: S, Scorm: Sc, setMute: setMute, collect: collect };
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);
