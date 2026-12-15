/* Packet Quest app layer. When the course runs from its own web address, this registers the service worker
   (so the app opens and plays without a connection), catches the browser's install offer, and saves narration
   for offline use on request. Inside Claude's viewer the page is framed and can't be installed, so it only
   reports that. Every page loads this file; it exposes window.PQAPP. Generated copy: do not edit dist/pwa.js. */
(function () {
  'use strict';
  var W = window, D = document, N = navigator;
  var HOME = 'https://boogiewoogiehacks.github.io/Packet-Quest/';                 // the installable copy's address, once it has one ('' until then)
  var MEDIA = 'pq-media';
  var framed = true;
  try { framed = W.top !== W.self } catch (e) { framed = true }
  var ua = N.userAgent || '';
  var ios = /iPad|iPhone|iPod/.test(ua) || (N.platform === 'MacIntel' && N.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|Line\/|LinkedInApp|GSA\//.test(ua);
  var iosOther = ios && /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua);
  var claudeHost = /(^|\.)claude\.ai$|(^|\.)claudeusercontent\.com$|(^|\.)anthropic\.com$/.test(location.hostname);
  var swOK = 'serviceWorker' in N && 'caches' in W && W.isSecureContext === true;
  function standalone() {
    try { return ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return W.matchMedia('(display-mode: ' + m + ')').matches }) || N.standalone === true } catch (e) { return false }
  }
  function modeNow() { return framed ? 'framed' : (!swOK || claudeHost) ? 'web' : standalone() ? 'installed' : 'browser' }
  var mode = modeNow(), deferred = null, installedNow = false, reg = null, swError = '', subs = [], LIST = null;
  /* The app opens index.html, the same page Claude opens. Copies installed before 15 Dec 2026 open academy.html
     (or its install page), so when one of those launches, go to index.html instead. A link from inside the app
     (it has a referrer), a reload, going back, or the Academy shortcut (academy.html#/) is left alone. */
  if (mode === 'installed' && /\/academy\.html$/.test(location.pathname) && /^(#|#\/app)?$/.test(location.hash) && !D.referrer) {
    var nav = (W.performance && W.performance.getEntriesByType && W.performance.getEntriesByType('navigation')[0]) || {};
    if (nav.type !== 'reload' && nav.type !== 'back_forward') { location.replace('index.html'); return }
  }
  var root = D.documentElement;
  function mark() { root.setAttribute('data-app', mode); if (HOME) root.setAttribute('data-home', '1') }
  mark();

  function state() {
    return {mode: mode, ios: ios, android: android, inApp: inApp, iosOther: iosOther, home: HOME, canPrompt: !!deferred,
      installed: mode === 'installed' || installedNow, sw: {supported: swOK, registered: !!reg, controlled: !!(swOK && N.serviceWorker.controller), error: swError}};
  }
  function emit() {
    mode = modeNow(); mark();
    var s = state();
    subs.slice().forEach(function (f) { try { f(s) } catch (e) { console.error(e) } });
  }

  if (!framed) {
    W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; emit() });
    W.addEventListener('appinstalled', function () { deferred = null; installedNow = true; emit() });
    try { W.matchMedia('(display-mode: standalone)').addEventListener('change', emit) } catch (e) {}
  }
  if (mode === 'browser' || mode === 'installed') {
    var go = function () {
      N.serviceWorker.register('sw.js').then(function (r) { reg = r; emit(); return N.serviceWorker.ready }).then(emit)
        .catch(function (e) { swError = String((e && e.message) || e); emit() });
    };
    if (D.readyState === 'complete') go(); else W.addEventListener('load', go);
    N.serviceWorker.addEventListener('controllerchange', emit);
  }

  function abs(f) { return new URL(f, location.href).href }
  function list() {
    if (!LIST) LIST = fetch('offline.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
      .catch(function (e) { LIST = null; throw e });
    return LIST;
  }
  function savedSet() { return caches.open(MEDIA).then(function (c) { return c.keys() }).then(function (ks) { var s = {}; ks.forEach(function (r) { s[r.url] = 1 }); return s }) }
  function status() {
    return Promise.all([list(), savedSet()]).then(function (a) {
      var L = a[0], have = a[1];
      return L.groups.map(function (g) {
        var n = 0, b = 0, B = 0;
        g.files.forEach(function (f) { B += f[1]; if (have[abs(f[0])]) { n++; b += f[1] } });
        return {id: g.id, name: g.name, about: g.about || '', total: g.files.length, saved: n, bytes: b, totalBytes: B};
      });
    });
  }
  /* save one group's narration files; onProgress(savedCount, total, savedBytes, totalBytes); ctl.stop = true stops it */
  function save(id, onProgress, ctl) {
    ctl = ctl || {};
    return Promise.all([list(), savedSet(), caches.open(MEDIA)]).then(function (a) {
      var g = a[0].groups.filter(function (x) { return x.id === id })[0];
      if (!g) throw new Error('unknown group ' + id);
      var have = a[1], cache = a[2], todo = [], n = 0, b = 0, B = 0, failed = [];
      g.files.forEach(function (f) { B += f[1]; if (have[abs(f[0])]) { n++; b += f[1] } else todo.push(f) });
      var tell = function () { if (onProgress) onProgress(n, g.files.length, b, B) };
      tell();
      function one(f, tries) {
        return fetch(abs(f[0]), {cache: 'no-cache'}).then(function (r) {
          if (r.status !== 200) throw new Error('HTTP ' + r.status);
          return cache.put(abs(f[0]), r);
        }).then(function () { n++; b += f[1]; tell() }, function (e) {
          if (tries < 1 && !ctl.stop) return one(f, tries + 1);
          failed.push(f[0]);
        });
      }
      function worker() { if (ctl.stop || !todo.length) return Promise.resolve(); return one(todo.shift(), 0).then(worker) }
      return Promise.all([worker(), worker(), worker()]).then(function () {
        if (N.storage && N.storage.persist) N.storage.persist().catch(function () {});
        return {saved: n, total: g.files.length, failed: failed, stopped: !!ctl.stop};
      });
    });
  }
  function remove(id) {
    return Promise.all([list(), caches.open(MEDIA)]).then(function (a) {
      var g = a[0].groups.filter(function (x) { return x.id === id })[0];
      return Promise.all((g ? g.files : []).map(function (f) { return a[1].delete(abs(f[0])) }));
    });
  }
  function estimate() {
    if (!N.storage || !N.storage.estimate) return Promise.resolve(null);
    return N.storage.estimate().catch(function () { return null });
  }
  function prompt() {
    if (!deferred) return Promise.resolve('unavailable');
    var e = deferred; deferred = null;
    return Promise.resolve(e.prompt()).then(function () { return e.userChoice }).then(function (c) { emit(); return c && c.outcome || 'dismissed' })
      .catch(function () { emit(); return 'unavailable' });
  }

  W.PQAPP = {
    state: state, prompt: prompt, on: function (f) { subs.push(f); return function () { subs = subs.filter(function (g) { return g !== f }) } },
    offline: {list: list, status: status, save: save, remove: remove, estimate: estimate, ready: function () { return swOK && (mode === 'browser' || mode === 'installed') ? N.serviceWorker.ready : Promise.reject(new Error('no service worker')) }}
  };
})();
