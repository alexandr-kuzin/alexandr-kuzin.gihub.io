/* SCORM 1.2 / 2004 wrapper with standalone (localStorage) fallback */
(function (w) {
  'use strict';
  var api = null, ver = null, started = null, finished = false, store = {};
  var LS_KEY = 'procrast_course_standalone_v1';

  function findAPI(win, name) {
    var tries = 0;
    while (win && tries++ < 500) {
      try { if (win[name]) return win[name]; } catch (e) {}
      if (win.parent && win.parent !== win) win = win.parent; else break;
    }
    return null;
  }
  function locate() {
    var a = findAPI(w, 'API_1484_11'), b;
    if (!a && w.opener) a = findAPI(w.opener, 'API_1484_11');
    if (a) { ver = '2004'; return a; }
    b = findAPI(w, 'API');
    if (!b && w.opener) b = findAPI(w.opener, 'API');
    if (b) { ver = '1.2'; return b; }
    return null;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function t12(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600); s -= h * 3600; var m = Math.floor(s / 60); s -= m * 60; return pad(h) + ':' + pad(m) + ':' + pad(s); }
  function t2004(ms) { var s = Math.round(ms / 1000), h = Math.floor(s / 3600); s -= h * 3600; var m = Math.floor(s / 60); s -= m * 60; return 'PT' + h + 'H' + m + 'M' + s + 'S'; }

  var S = {
    mode: 'standalone',
    init: function () {
      started = Date.now();
      api = locate();
      if (api) {
        var ok = ver === '2004' ? api.Initialize('') : api.LMSInitialize('');
        if (String(ok) === 'false') { api = null; }
      }
      if (api) {
        S.mode = 'scorm' + ver;
        var st = S.get(ver === '2004' ? 'cmi.completion_status' : 'cmi.core.lesson_status');
        if (st === 'not attempted' || st === 'unknown' || st === '' || st == null) {
          S.set(ver === '2004' ? 'cmi.completion_status' : 'cmi.core.lesson_status', 'incomplete');
        }
        if (ver === '1.2') { /* score range */ S.set('cmi.core.score.min', '0'); S.set('cmi.core.score.max', '100'); }
        else { S.set('cmi.score.min', '0'); S.set('cmi.score.max', '100'); }
        S.commit();
      } else {
        try { store = JSON.parse(w.localStorage.getItem(LS_KEY) || '{}'); } catch (e) { store = {}; }
      }
      return S.mode;
    },
    get: function (k) {
      if (api) { try { return ver === '2004' ? api.GetValue(k) : api.LMSGetValue(k); } catch (e) { return ''; } }
      return store[k] == null ? '' : store[k];
    },
    set: function (k, v) {
      if (api) { try { return ver === '2004' ? api.SetValue(k, String(v)) : api.LMSSetValue(k, String(v)); } catch (e) { return 'false'; } }
      store[k] = String(v); try { w.localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) {} return 'true';
    },
    commit: function () {
      if (api) { try { return ver === '2004' ? api.Commit('') : api.LMSCommit(''); } catch (e) {} }
    },
    getLocation: function () { return S.get(ver === '2004' ? 'cmi.location' : 'cmi.core.lesson_location'); },
    setLocation: function (v) { S.set(ver === '2004' ? 'cmi.location' : 'cmi.core.lesson_location', v); },
    getSuspend: function () { return S.get('cmi.suspend_data'); },
    setSuspend: function (v) { S.set('cmi.suspend_data', v); },
    status: function () { return S.get(ver === '2004' ? 'cmi.completion_status' : 'cmi.core.lesson_status'); },
    complete: function () {
      if (ver === '2004') { S.set('cmi.completion_status', 'completed'); S.set('cmi.success_status', S.get('cmi.success_status') || 'unknown'); }
      else S.set('cmi.core.lesson_status', 'completed');
      S.commit();
    },
    setScore: function (pct) {
      pct = Math.max(0, Math.min(100, Math.round(pct)));
      if (ver === '2004') { S.set('cmi.score.raw', pct); S.set('cmi.score.scaled', (pct / 100).toFixed(2)); }
      else S.set('cmi.core.score.raw', pct);
    },
    interaction: function (o) {
      /* o: {id, desc, learner, correctPattern, correct, latencyMs} */
      var n = parseInt(S.get('cmi.interactions._count'), 10);
      if (isNaN(n)) { if (!api) n = (store._ic || 0); else return; }
      var p = 'cmi.interactions.' + n + '.';
      S.set(p + 'id', o.id);
      S.set(p + 'type', 'choice');
      if (ver === '2004') {
        S.set(p + 'description', o.desc.slice(0, 250));
        S.set(p + 'learner_response', o.learner);
        S.set(p + 'correct_responses.0.pattern', o.correctPattern);
        S.set(p + 'result', o.correct ? 'correct' : 'incorrect');
        S.set(p + 'weighting', '1');
        S.set(p + 'latency', t2004(o.latencyMs));
        S.set(p + 'timestamp', new Date().toISOString().replace(/\.\d+Z$/, 'Z'));
      } else {
        S.set(p + 'student_response', o.learner);
        S.set(p + 'correct_responses.0.pattern', o.correctPattern);
        S.set(p + 'result', o.correct ? 'correct' : 'wrong');
        S.set(p + 'weighting', '1');
        S.set(p + 'latency', t12(o.latencyMs));
        var d = new Date(); S.set(p + 'time', pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()));
      }
      if (!api) store._ic = n + 1;
    },
    finish: function (exit) {
      if (finished) return; finished = true;
      var ms = Date.now() - (started || Date.now());
      if (api) {
        if (ver === '2004') { S.set('cmi.session_time', t2004(ms)); S.set('cmi.exit', exit || 'suspend'); S.commit(); api.Terminate(''); }
        else { S.set('cmi.core.session_time', t12(ms)); S.set('cmi.core.exit', exit || 'suspend'); S.commit(); api.LMSFinish(''); }
      }
    }
  };
  w.addEventListener('beforeunload', function () { S.finish('suspend'); });
  w.addEventListener('pagehide', function () { S.finish('suspend'); });
  w.Scorm = S;
})(window);
