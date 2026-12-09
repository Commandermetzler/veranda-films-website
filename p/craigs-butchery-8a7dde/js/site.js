/* Craig's Butchery — eigene Effekte (x-*) + Formular. Keine Bibliothek. */
(function () {
  'use strict';
  var d = document, w = window;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOB = w.matchMedia('(max-width: 900px)').matches;
  var TZ = 'Australia/Sydney';
  function io(el, fn, opt) {
    if (!el) return;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e, o); }); }, opt || { threshold: 0.25 });
    o.observe(el); return o;
  }

  /* Kopfleiste wird beim Scrollen fest */
  var top = d.getElementById('top');
  w.addEventListener('scroll', function () { top.classList.toggle('solid', w.scrollY > 60); }, { passive: true });

  /* x-wdth-load: Überschrift dreht beim Laden von schmal auf breit (Archivo wdth) */
  var h1 = d.querySelector('[data-fx~="x-wdth-load"]');
  if (h1 && !RM) { h1.style.setProperty('--w', '62%'); requestAnimationFrame(function () { requestAnimationFrame(function () { h1.style.setProperty('--w', '118%'); }); }); }

  /* Hero-Video nach dem Laden, nur im Bild */
  var hv = d.getElementById('heroVid');
  if (hv && !RM) {
    w.addEventListener('load', function () {
      hv.src = MOB ? hv.dataset.srcM : hv.dataset.src;
      hv.addEventListener('playing', function () { hv.classList.add('on'); }, { once: true });
      io(hv, function (e) { e.isIntersecting ? hv.play().catch(function () {}) : hv.pause(); }, { threshold: 0.05 });
    });
  }

  /* x-smoke-canvas: weiche Rauchschwaden im Hero */
  var cv = d.getElementById('smoke');
  if (cv && cv.getContext && !RM) {
    var cx = cv.getContext('2d'), P = [], run = false, W2, H2;
    var size = function () { W2 = cv.width = cv.offsetWidth * 0.5; H2 = cv.height = cv.offsetHeight * 0.5; };
    size(); w.addEventListener('resize', size);
    for (var i = 0; i < (MOB ? 14 : 26); i++) P.push({ x: Math.random(), y: Math.random(), r: 0.06 + Math.random() * 0.12, v: 0.0004 + Math.random() * 0.0008, a: Math.random() * 6.28 });
    var tick = function () {
      if (!run) return;
      cx.clearRect(0, 0, W2, H2);
      P.forEach(function (p) {
        p.y -= p.v; p.a += 0.004; p.x += Math.sin(p.a) * 0.0006;
        if (p.y < -0.2) { p.y = 1.15; p.x = Math.random() * 0.6; }
        var R = p.r * W2, g = cx.createRadialGradient(p.x * W2, p.y * H2, 0, p.x * W2, p.y * H2, R);
        var al = 0.09 * Math.min(1, (1.15 - p.y) * 2);
        g.addColorStop(0, 'rgba(225,215,200,' + al + ')'); g.addColorStop(1, 'rgba(225,215,200,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(p.x * W2, p.y * H2, R, 0, 6.29); cx.fill();
      });
      requestAnimationFrame(tick);
    };
    io(cv, function (e) { var was = run; run = e.isIntersecting; if (run && !was) tick(); }, { threshold: 0 });
  }

  /* x-tag-swing: Weihnachts-Anhänger pendelt mit dem Scrollen */
  var tag = d.querySelector('[data-fx~="x-tag-swing"]');
  if (tag && !RM && !MOB) {
    var ang = 0, vel = 0, last = w.scrollY, t0 = performance.now();
    var sw = function (t) {
      var dy = w.scrollY - last; last = w.scrollY;
      vel += dy * 0.03 - ang * 0.02; vel *= 0.94; ang += vel;
      var idle = Math.sin((t - t0) / 900) * 2.2;
      tag.style.transform = 'rotate(' + (ang + idle).toFixed(2) + 'deg)';
      if (w.scrollY < innerHeight * 1.2) requestAnimationFrame(sw); else setTimeout(function () { requestAnimationFrame(sw); }, 400);
    };
    requestAnimationFrame(sw);
  }

  /* x-word-ink: Wörter färben sich beim Scrollen nacheinander ein */
  d.querySelectorAll('[data-fx~="x-word-ink"]').forEach(function (p) {
    if (RM) return;
    var nodes = [];
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t.trim()) { f.appendChild(d.createTextNode(t)); return; }
            var s = d.createElement('span'); s.textContent = t; s.style.transition = 'opacity .35s'; s.style.opacity = '.22'; nodes.push(s); f.appendChild(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(p);
    var upd = function () {
      var r = p.getBoundingClientRect(), k = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35);
      var n = Math.round(Math.max(0, Math.min(1, k)) * nodes.length);
      nodes.forEach(function (s, i) { s.style.opacity = i < n ? '1' : '.22'; });
    };
    w.addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* x-score-lines: Schwarte wird beim Scrollen in 1-cm-Streifen eingeritzt */
  var sg = d.getElementById('scoreG');
  if (sg) {
    var lines = [];
    for (var k = 0; k < 13; k++) {
      var x = 26 + k * 3.1, ln = d.createElementNS('http://www.w3.org/2000/svg', 'path');
      ln.setAttribute('d', 'M' + x + ' 26 Q ' + (x + 0.8) + ' 31 ' + (x - 0.4) + ' 37');
      ln.setAttribute('pathLength', '1'); ln.style.strokeDasharray = '1'; ln.style.strokeDashoffset = '1'; ln.style.opacity = '.85';
      sg.appendChild(ln); lines.push(ln);
    }
    var sk = sg.closest('.skin');
    var su = function () {
      var r = sk.getBoundingClientRect(), p = (innerHeight * 0.9 - r.top) / (r.height * 0.9);
      lines.forEach(function (l, i) { var q = Math.max(0, Math.min(1, p * 1.4 - i * 0.06)); l.style.strokeDashoffset = RM ? 0 : (1 - q).toFixed(3); l.style.opacity = q > 0.98 ? '.35' : '.85'; });
    };
    w.addEventListener('scroll', su, { passive: true }); su();
  }

  /* x-chalk-draw: Tafel schreibt sich Zeile für Zeile */
  var slate = d.querySelector('[data-fx~="x-chalk-draw"]');
  io(slate, function (e, o) {
    if (!e.isIntersecting) return;
    slate.querySelectorAll('.chalk-line').forEach(function (l, i) { setTimeout(function () { l.classList.add('drawn'); }, RM ? 0 : i * 140); });
    o.disconnect();
  });

  /* x-chapter-pin: Kapitel-Zahl zählt beim Erreichen hoch */
  d.querySelectorAll('[data-fx~="x-chapter-pin"]').forEach(function (c) {
    var n = c.querySelector('.n'); if (!n || RM) return;
    var ziel = n.textContent; n.textContent = '00';
    io(c, function (e, o) {
      if (!e.isIntersecting) return; o.disconnect();
      var z = parseInt(ziel, 10), s = 0; var t = setInterval(function () { s++; n.textContent = ('0' + s).slice(-2); if (s >= z) clearInterval(t); }, 120);
    }, { threshold: 0.4 });
  });

  /* x-dist-bars: Sterne-Verteilung füllt sich */
  var dist = d.querySelector('[data-fx~="x-dist-bars"]');
  io(dist, function (e, o) { if (e.isIntersecting) { dist.classList.add('in'); o.disconnect(); } });

  /* x-bbq-planner */
  var gN = d.getElementById('gN'), gV = d.getElementById('gV'), kg = d.getElementById('kg'), mix = d.getElementById('mix'), ap = d.getElementById('ap');
  var per = 280, liste = '';
  function rechne() {
    var n = +gN.value, tot = n * per / 1000; gV.textContent = n; kg.textContent = tot.toFixed(1);
    var steak = Math.max(1, Math.round(n * 0.6)), sn = (tot * 0.35).toFixed(1), lamb = (tot * 0.25).toFixed(1);
    liste = 'BBQ for ' + n + ' (' + tot.toFixed(1) + ' kg): about ' + steak + ' steaks, ' + sn + ' kg sausages, ' + lamb + ' kg lamb';
    mix.textContent = 'e.g. ' + steak + ' steaks · ' + sn + ' kg sausages · ' + lamb + ' kg lamb';
  }
  if (gN) {
    gN.addEventListener('input', rechne);
    ap.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { ap.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); per = +b.dataset.g; rechne(); if (navigator.vibrate) navigator.vibrate(8); });
    });
    rechne();
    d.getElementById('toOrder').addEventListener('click', function () { var t = d.getElementById('details'); t.value = liste; t.dispatchEvent(new Event('input', { bubbles: true })); });
  }

  /* x-pickup-days: nächste offene Tage (Di–Sa) in Sydney-Zeit */
  var sel = d.getElementById('pickup');
  if (sel) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var wd = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short' });
    var now = Date.now(), c = 0;
    for (var t = 0; c < 10 && t < 30; t++) {
      var dt = new Date(now + t * 864e5), wn = wd.format(dt);
      if (wn === 'Sun' || wn === 'Mon') continue;
      var o = d.createElement('option'); o.textContent = o.value = (t === 0 ? 'Today, ' : t === 1 ? 'Tomorrow, ' : '') + fmt.format(dt); sel.appendChild(o); c++;
    }
  }

  /* Karte erst bei Sicht */
  var mb = d.getElementById('mapbox');
  io(mb, function (e, o) {
    if (!e.isIntersecting) return; o.disconnect();
    var f = mb.querySelector('iframe'); f.src = f.dataset.src; f.addEventListener('load', function () { f.classList.add('on'); });
  }, { threshold: 0.1 });

  /* x-paper-slip + x-stamp: Formular per fetch, Schleife bindet sich */
  var form = d.getElementById('of'), slip = d.getElementById('slip');
  var stamp = d.querySelector('[data-fx~="x-stamp"]');
  if (stamp && !RM) { stamp.style.transition = 'transform .5s cubic-bezier(.3,1.6,.5,1),opacity .3s'; stamp.style.opacity = '0'; stamp.style.transform = 'rotate(-9deg) scale(2.2)'; io(slip, function (e, o) { if (e.isIntersecting) { stamp.style.opacity = '1'; stamp.style.transform = 'rotate(-9deg) scale(1)'; o.disconnect(); } }, { threshold: 0.4 }); }
  function fertig() { slip.classList.add('sent'); var b = d.getElementById('bow'); setTimeout(function () { b.style.strokeDashoffset = 0; }, 60); }
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (/[?&]test/.test(location.search)) { fertig(); return; }
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then(function (r) { if (!r.ok) throw 0; fertig(); })
      .catch(function () {
        var fd = new FormData(form), body = [];
        fd.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent("Order slip · Craig's Butchery") + '&body=' + encodeURIComponent(body.join('\n'));
      });
  });
  if (location.hash === '#danke') fertig();
})();
