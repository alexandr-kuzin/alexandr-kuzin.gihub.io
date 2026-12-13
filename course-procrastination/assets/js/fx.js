/* FX: synth sound, particles, screen shake, pixel wipe, parallax */
(function (w, d) {
  'use strict';
  var stage = d.getElementById('stage');
  var Cfg = { music: 0.7, sfx: 0.8, speed: 1, fx: true, muted: false };
  var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) Cfg.fx = false;

  /* ---------------- sound ---------------- */
  var Snd = { ctx: null, master: null };
  Snd.init = function () {
    if (Snd.ctx) { if (Snd.ctx.state === 'suspended') Snd.ctx.resume(); return; }
    var AC = w.AudioContext || w.webkitAudioContext; if (!AC) return;
    try { Snd.ctx = new AC(); Snd.master = Snd.ctx.createGain(); Snd.master.gain.value = 0.9; Snd.master.connect(Snd.ctx.destination); } catch (e) { Snd.ctx = null; }
  };
  function ok() { return Snd.ctx && !Cfg.muted && Cfg.sfx > 0; }
  function tone(f, dur, type, vol, slide, delay) {
    if (!ok()) return;
    var t = Snd.ctx.currentTime + (delay || 0), o = Snd.ctx.createOscillator(), g = Snd.ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * Cfg.sfx), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(Snd.master); o.start(t); o.stop(t + dur + 0.03);
  }
  var nbuf = null;
  function noise(dur, vol, f0, f1, delay) {
    if (!ok()) return;
    var c = Snd.ctx, t = c.currentTime + (delay || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var a = nbuf.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(); s.buffer = nbuf; s.loop = true;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    var g = c.createGain(); g.gain.setValueAtTime(Math.max(0.0002, vol * Cfg.sfx), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(Snd.master); s.start(t); s.stop(t + dur + 0.05);
  }
  var VOICES = { 'Гикки': [520, 'square', 0.05], 'Артур': [690, 'triangle', 0.09], 'Крастинос': [130, 'sawtooth', 0.07], 'Рассказчик': [340, 'sine', 0.12], '???': [250, 'square', 0.05] };
  var Sfx = {
    blip: function (who) { var v = VOICES[who] || VOICES['Гикки']; tone(v[0] * (0.9 + Math.random() * 0.22), 0.045, v[1], v[2]); },
    click: function () { tone(900, 0.05, 'square', 0.1, 1400); },
    hover: function () { tone(620, 0.03, 'triangle', 0.05); },
    back: function () { tone(500, 0.06, 'square', 0.08, 300); },
    ok: function () { tone(660, 0.09, 'square', 0.12); tone(990, 0.16, 'square', 0.12, null, 0.08); },
    bad: function () { tone(240, 0.3, 'sawtooth', 0.14, 80); },
    hit: function () { noise(0.2, 0.35, 2200, 200); tone(170, 0.22, 'square', 0.22, 40); },
    hurt: function () { noise(0.25, 0.3, 900, 120); tone(110, 0.3, 'sawtooth', 0.18, 40); },
    whoosh: function () { noise(0.35, 0.16, 300, 2800); },
    coin: function () { tone(988, 0.08, 'square', 0.12); tone(1319, 0.3, 'square', 0.12, null, 0.08); },
    pop: function () { tone(380, 0.1, 'triangle', 0.14, 900); },
    deny: function () { tone(150, 0.14, 'square', 0.12); },
    slice: function () { noise(0.14, 0.2, 5000, 900); },
    tick: function () { tone(1200, 0.02, 'square', 0.04); },
    boom: function () { noise(0.9, 0.5, 1800, 60); tone(90, 0.7, 'sawtooth', 0.3, 30); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.18, 'square', 0.13, null, i * 0.1); }); },
    loot: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, 0.14, 'triangle', 0.15, null, i * 0.07); }); }
  };
  Snd.play = function (n, a) { if (Sfx[n]) Sfx[n](a); };

  /* ---------------- particles ---------------- */
  var cv = d.getElementById('fx'), cx = cv.getContext('2d'), P = [], amb = null, raf = 0, last = 0, W = 1280, H = 720;
  var COL = { dust: ['255,120,200', '120,230,255', '255,255,255'], embers: ['255,190,60', '255,120,40', '255,230,120'], stars: ['255,255,255', '170,200,255'] };
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function spawnAmb() {
    if (!amb || !Cfg.fx) return;
    var n = P.reduce(function (c, p) { return c + (p.amb ? 1 : 0); }, 0);
    var cap = amb === 'embers' ? 46 : 38;
    if (n >= cap || Math.random() > 0.35) return;
    if (amb === 'embers') P.push({ amb: 1, sq: 1, x: Math.random() * W, y: H + 10, vx: (Math.random() - 0.5) * 30, vy: -(40 + Math.random() * 70), s: 3 + (Math.random() * 3 | 0), life: 0, max: 4 + Math.random() * 3, c: pick(COL.embers), sway: Math.random() * 6 });
    else P.push({ amb: 1, x: Math.random() * W, y: H * (0.3 + Math.random() * 0.8), vx: (Math.random() - 0.5) * 12, vy: -(6 + Math.random() * 16), s: 1 + Math.random() * 2.6, life: 0, max: 5 + Math.random() * 5, c: pick(COL[amb] || COL.dust), sway: Math.random() * 3 });
  }
  function loop(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    cx.clearRect(0, 0, W, H);
    if (!Cfg.fx) { P = []; raf = 0; return; }
    spawnAmb();
    cx.globalCompositeOperation = 'lighter';
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.life += dt;
      if (p.life >= p.max) { P.splice(i, 1); continue; }
      if (p.g) p.vy += p.g * dt;
      p.x += (p.vx + (p.sway ? Math.sin(p.life * 2 + p.sway) * 14 : 0)) * dt; p.y += p.vy * dt;
      var k = p.life / p.max, a = p.amb ? Math.sin(Math.PI * k) * 0.8 : (1 - k);
      if (p.conf) { a = 1 - Math.max(0, k - 0.7) / 0.3; cx.globalCompositeOperation = 'source-over'; p.rot += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = 'hsla(' + p.h + ',95%,60%,' + a + ')'; cx.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s); cx.restore(); cx.globalCompositeOperation = 'lighter'; continue; }
      cx.fillStyle = 'rgba(' + p.c + ',' + a + ')';
      if (p.sq) cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
      else { cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill(); }
    }
    cx.globalCompositeOperation = 'source-over';
    if (P.length || amb) raf = requestAnimationFrame(loop); else raf = 0;
  }
  function kick() { if (!raf && Cfg.fx) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  var FX = {
    cfg: Cfg, snd: Snd,
    ambient: function (name) { amb = name || null; P = P.filter(function (p) { return !p.amb; }); if (amb) kick(); },
    burst: function (x, y, o) {
      if (!Cfg.fx) return; o = o || {};
      var n = o.n || 28, cols = o.colors || ['255,230,120', '255,120,80', '255,255,255'];
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.283, sp = (o.speed || 320) * (0.3 + Math.random() * 0.9);
        P.push({ sq: 1, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90, g: o.g == null ? 700 : o.g, s: (o.size || 6) + (Math.random() * 6 | 0), life: 0, max: (o.life || 0.9) * (0.6 + Math.random() * 0.7), c: pick(cols) });
      }
      kick();
    },
    confetti: function () {
      if (!Cfg.fx) return;
      for (var i = 0; i < 140; i++) P.push({ conf: 1, x: Math.random() * W, y: -20 - Math.random() * 400, vx: (Math.random() - 0.5) * 120, vy: 120 + Math.random() * 220, g: 40, s: 5 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, h: (Math.random() * 360) | 0, life: 0, max: 5 + Math.random() * 3 });
      kick();
    },
    flash: function (color) { var f = d.getElementById('flash'); if (!f || !Cfg.fx) return; f.style.background = color || '#fff'; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); },
    shake: function (mag, dur) {
      if (!Cfg.fx) return; stage.style.setProperty('--sm', (mag || 8) + 'px'); stage.style.setProperty('--shd', (dur || 0.45) + 's');
      stage.classList.remove('shk'); void stage.offsetWidth; stage.classList.add('shk');
      clearTimeout(FX._st); FX._st = setTimeout(function () { stage.classList.remove('shk'); }, (dur || 0.45) * 1000 + 50);
    },
    wipe: function (mid, done) {
      var el = d.getElementById('wipe');
      if (!Cfg.fx) { mid(); if (done) done(); return; }
      if (!el.children.length) { var h = ''; for (var i = 0; i < 144; i++) h += '<i></i>'; el.innerHTML = h; }
      var cells = el.children, cols = 16;
      for (var j = 0; j < cells.length; j++) cells[j].style.transitionDelay = (((j % cols) * 7 + Math.random() * 90) | 0) + 'ms';
      el.classList.add('in');
      setTimeout(function () {
        mid();
        for (var k = 0; k < cells.length; k++) cells[k].style.transitionDelay = ((((cols - 1 - (k % cols)) * 7) + Math.random() * 90) | 0) + 'ms';
        el.classList.remove('in'); if (done) setTimeout(done, 380);
      }, 380);
    },
    /* split an <img> into a tile grid that can be exploded */
    tiles: function (img, rows, cols) {
      var w0 = img.offsetWidth, h0 = img.offsetHeight;
      var box = d.createElement('div'); box.className = 'tiles'; box.style.width = w0 + 'px'; box.style.height = h0 + 'px';
      var tw = w0 / cols, th = h0 / rows, src = img.currentSrc || img.src;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var t = d.createElement('i');
        t.style.cssText = 'left:' + (x * tw) + 'px;top:' + (y * th) + 'px;width:' + (tw + 0.6) + 'px;height:' + (th + 0.6) + 'px;background-image:url(' + src + ');background-size:' + (cols * 100) + '% ' + (rows * 100) + '%;background-position:' + (cols > 1 ? x * 100 / (cols - 1) : 0) + '% ' + (rows > 1 ? y * 100 / (rows - 1) : 0) + '%';
        box.appendChild(t);
      }
      img.parentNode.replaceChild(box, img); return box;
    },
    scatter: function (el, o) {
      o = o || {}; var cx0 = o.cx == null ? 0 : o.cx, cy0 = o.cy == null ? 0 : o.cy;
      el.style.transform = 'translate(' + ((Math.random() - 0.5) * (o.spread || 700) + cx0) + 'px,' + (Math.random() * (o.fall || 500) + (o.up ? -(o.up * Math.random()) : 120) + cy0) + 'px) rotate(' + ((Math.random() - 0.5) * 720) + 'deg) scale(' + (0.4 + Math.random() * 0.6) + ')';
      el.style.opacity = '0'; el.dataset.gone = '1';
    }
  };

  /* ---------------- parallax ---------------- */
  var tx = 0, ty = 0, cxp = 0, cyp = 0;
  d.addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    tx = Math.max(-1, Math.min(1, tx)); ty = Math.max(-1, Math.min(1, ty));
  }, { passive: true });
  (function par() {
    if (Cfg.fx) {
      if (Math.abs(tx - cxp) > 0.002 || Math.abs(ty - cyp) > 0.002) {
        cxp += (tx - cxp) * 0.06; cyp += (ty - cyp) * 0.06;
        stage.style.setProperty('--mx', cxp.toFixed(3)); stage.style.setProperty('--my', cyp.toFixed(3));
      }
    } else { stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); }
    w.requestAnimationFrame(par);
  })();

  w.FX = FX; w.Snd = Snd;
})(window, document);
