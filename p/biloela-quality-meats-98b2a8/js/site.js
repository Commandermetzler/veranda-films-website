/* Biloela Quality Meats — eigene Effekte (x-*) + Formular. Keine Bibliothek. */
(function () {
  'use strict';
  var d = document, w = window;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOB = w.matchMedia('(max-width: 900px)').matches;
  var NOANIM = /[?&]noanim/.test(location.search);
  var TZ = 'Australia/Brisbane';
  function io(el, fn, opt) {
    if (!el) return;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e, o); }); }, opt || { threshold: 0.25 });
    o.observe(el); return o;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* Kopfleiste deckend nach dem ersten Scrollen */
  var top = d.getElementById('top');
  var onS = function () { top.classList.toggle('solid', w.scrollY > 40); };
  w.addEventListener('scroll', onS, { passive: true }); onS();

  /* Hero-Video nach dem Laden, nur im Bild */
  var hv = d.getElementById('heroVid');
  if (hv && !RM && !NOANIM) {
    var startHero = function () {
      hv.src = MOB ? hv.dataset.srcM : hv.dataset.src;
      hv.addEventListener('playing', function () { hv.classList.add('on'); }, { once: true });
      io(hv, function (e) { e.isIntersecting ? hv.play().catch(function () {}) : hv.pause(); }, { threshold: 0.05 });
    };
    if (d.readyState === 'complete') startHero(); else w.addEventListener('load', startHero);
  }

  /* x-heat-haze: Hitzeflimmern über dem Parkplatz (Canvas, sehr dezent) */
  var hz = d.getElementById('haze');
  if (hz && hz.getContext && !RM && !MOB && !NOANIM) {
    var hc = hz.getContext('2d'), run = false, HW, HH, t0 = performance.now();
    var hs = function () { HW = hz.width = hz.offsetWidth * 0.4; HH = hz.height = hz.offsetHeight * 0.4; };
    hs(); w.addEventListener('resize', hs);
    var hl = function (t) {
      if (!run) return;
      hc.clearRect(0, 0, HW, HH);
      var k = (t - t0) / 1000;
      for (var i = 0; i < 18; i++) {
        var y = HH * (0.55 + i * 0.025), a = 0.025 + 0.02 * Math.sin(k * 1.3 + i);
        hc.fillStyle = 'rgba(255,214,150,' + a.toFixed(3) + ')';
        hc.beginPath(); hc.moveTo(0, y);
        for (var x = 0; x <= HW; x += 12) hc.lineTo(x, y + Math.sin(x / 26 + k * 2 + i) * 1.6);
        hc.lineTo(HW, y + 2); hc.lineTo(0, y + 2); hc.fill();
      }
      requestAnimationFrame(hl);
    };
    io(hz, function (e) { var was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(hl); }, { threshold: 0 });
  }

  /* x-sign-flicker: Wortmarke „Quality“ leuchtet beim Laden wie ein Leuchtschild auf */
  d.querySelectorAll('[data-fx~="x-sign-flicker"]').forEach(function (el) {
    if (RM || NOANIM) return;
    var seq = [0.2, 1, 0.3, 1, 0.6, 1], i = 0;
    var st = function () { el.style.opacity = seq[i]; i++; if (i < seq.length) setTimeout(st, 90 + Math.random() * 120); };
    setTimeout(st, 500);
  });

  /* x-thermo: Thermometer am Rand der Geschichte steigt von kalt nach heiß */
  var story = d.getElementById('rib'), th = d.querySelector('[data-fx~="x-thermo"]');
  if (story && th) {
    var fill = th.querySelector('.fill'), lab = th.querySelector('.lab');
    var labs = ['Cold room', 'On the block', 'In the counter', 'Wrapped', 'On the coals'];
    var tu = function () {
      var r = story.getBoundingClientRect(), p = clamp((innerHeight * 0.5 - r.top) / (r.height - innerHeight * 0.4), 0, 1);
      fill.style.transform = 'scaleY(' + (0.06 + p * 0.94).toFixed(3) + ')';
      th.style.setProperty('--heat', p.toFixed(3));
      lab.textContent = labs[Math.min(labs.length - 1, Math.floor(p * labs.length))];
      th.classList.toggle('on', r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4);
    };
    w.addEventListener('scroll', tu, { passive: true }); tu();
  }

  /* x-chapter-count: Kapitel-Zahl zählt beim Erreichen hoch */
  d.querySelectorAll('[data-fx~="x-chapter-count"]').forEach(function (c) {
    var n = c.querySelector('.n'); if (!n || RM || NOANIM) return;
    var ziel = parseInt(n.textContent, 10); n.textContent = '00';
    io(c, function (e, o) {
      if (!e.isIntersecting) return; o.disconnect();
      var s = 0, t = setInterval(function () { s++; n.textContent = ('0' + s).slice(-2); if (s >= ziel) clearInterval(t); }, 110);
    }, { threshold: 0.4 });
  });

  /* x-chalk-write: Kreidetafel schreibt sich Zeile für Zeile */
  var slate = d.querySelector('[data-fx~="x-chalk-write"]');
  io(slate, function (e, o) {
    if (!e.isIntersecting) return;
    slate.querySelectorAll('.cl').forEach(function (l, i) { setTimeout(function () { l.classList.add('drawn'); }, (RM || NOANIM) ? 0 : i * 90); });
    o.disconnect();
  });
  if (NOANIM && slate) slate.querySelectorAll('.cl').forEach(function (l) { l.classList.add('drawn'); });

  /* x-dist-bars */
  var dist = d.querySelector('[data-fx~="x-dist-bars"]');
  io(dist, function (e, o) { if (e.isIntersecting) { dist.classList.add('in'); o.disconnect(); } });
  if (NOANIM && dist) dist.classList.add('in');

  /* x-esky-planner: Esky füllt sich je nach Leuten, Tagen und Appetit */
  var eN = d.getElementById('eN'), eD = d.getElementById('eD'), ap = d.getElementById('ap');
  var per = 300, liste = '';
  var mixWeights = { steak: 0.35, snags: 0.3, patty: 0.15, chicken: 0.2 };
  function rechne() {
    var n = +eN.value, days = +eD.value, tot = n * days * per / 1000;
    d.getElementById('eNv').textContent = n; d.getElementById('eDv').textContent = days + (days === 1 ? ' night' : ' nights');
    d.getElementById('kg').textContent = tot.toFixed(1);
    var steaks = Math.max(1, Math.round(tot * mixWeights.steak / 0.35)), sn = (tot * mixWeights.snags).toFixed(1), pt = Math.max(2, Math.round(tot * mixWeights.patty / 0.15)), ch = (tot * mixWeights.chicken).toFixed(1);
    var txt = steaks + ' inch-cut steaks · ' + sn + ' kg sausages · ' + pt + ' mince patties · ' + ch + ' kg chicken';
    d.getElementById('mix').textContent = 'e.g. ' + txt;
    liste = 'Esky for ' + n + ' people, ' + days + ' night(s), about ' + tot.toFixed(1) + ' kg: ' + txt;
    var fillH = clamp(tot / 14, 0.2, 1);
    var lay = d.querySelectorAll('#eskyFill rect');
    lay.forEach(function (r, i) { var on = (i + 1) / lay.length <= fillH + 0.001; r.style.opacity = on ? 1 : 0; r.style.transform = on ? 'translateY(0)' : 'translateY(-30px)'; });
    d.getElementById('eskyLid').style.transform = fillH > 0.92 ? 'rotate(-14deg)' : 'rotate(0deg)';
  }
  if (eN) {
    eN.addEventListener('input', rechne); eD.addEventListener('input', rechne);
    ap.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { ap.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); per = +b.dataset.g; rechne(); if (navigator.vibrate) navigator.vibrate(8); });
    });
    rechne();
    d.getElementById('toOrder').addEventListener('click', function () { var t = d.getElementById('details'); t.value = liste; t.dispatchEvent(new Event('input', { bubbles: true })); });
  }

  /* x-doneness: Garstufen-Regler färbt den Anschnitt */
  var dn = d.getElementById('dn');
  if (dn) {
    var st = [
      { n: 'Rare', c: '50–52 °C', in: '#b3202c', mid: '#c8403f' },
      { n: 'Medium rare', c: '55–57 °C', in: '#c9404a', mid: '#d86a5e' },
      { n: 'Medium', c: '60–63 °C', in: '#d4727a', mid: '#c9876c' },
      { n: 'Medium well', c: '65–68 °C', in: '#c9a08f', mid: '#b38a6e' },
      { n: 'Well done', c: '70 °C +', in: '#a7876f', mid: '#94735a' }];
    var du = function () {
      var s = st[+dn.value];
      d.getElementById('dnN').textContent = s.n; d.getElementById('dnC').textContent = s.c;
      d.getElementById('dwrap').style.setProperty('--dx', (2.5 + 19.1 * (+dn.value)) + '%');
    };
    dn.addEventListener('input', du); du();
  }

  /* x-highway-line: Mittellinie des Dawson Highway zeichnet sich beim Scrollen */
  var hwy = d.querySelector('[data-fx~="x-highway-line"]');
  if (hwy) {
    var dash = hwy.querySelector('.dash');
    var hu = function () { var r = hwy.getBoundingClientRect(); var p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); dash.style.strokeDashoffset = (-p * 400).toFixed(1); };
    w.addEventListener('scroll', hu, { passive: true }); hu();
  }

  /* x-pickup-days: nächste offene Tage (Mo–Sa) in Brisbane-Zeit */
  var sel = d.getElementById('pickup');
  if (sel) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var wd = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short' });
    var now = Date.now(), c = 0;
    for (var t = 0; c < 10 && t < 30; t++) {
      var dt = new Date(now + t * 864e5), wn = wd.format(dt);
      if (wn === 'Sun') continue;
      var o = d.createElement('option'); o.textContent = o.value = (t === 0 ? 'Today, ' : t === 1 ? 'Tomorrow, ' : '') + fmt.format(dt); sel.appendChild(o); c++;
    }
  }

  /* Karte erst bei Sicht */
  var mb = d.getElementById('mapbox');
  io(mb, function (e, o) {
    if (!e.isIntersecting) return; o.disconnect();
    var f = mb.querySelector('iframe'); f.src = f.dataset.src; f.addEventListener('load', function () { f.classList.add('on'); });
  }, { threshold: 0.1 });

  /* x-paper-order + x-stamp + x-twine-bow: Formular per fetch, Schnur bindet sich */
  var form = d.getElementById('of'), slip = d.getElementById('slip');
  var stamp = d.querySelector('[data-fx~="x-stamp"]');
  if (stamp && !RM && !NOANIM) { stamp.style.transition = 'transform .5s cubic-bezier(.3,1.6,.5,1),opacity .3s'; stamp.style.opacity = '0'; stamp.style.transform = 'rotate(-8deg) scale(2.2)'; io(slip, function (e, o) { if (e.isIntersecting) { stamp.style.opacity = '1'; stamp.style.transform = 'rotate(-8deg) scale(1)'; o.disconnect(); } }, { threshold: 0.4 }); }
  function fertig() { slip.classList.add('sent'); var b = d.getElementById('bow'); setTimeout(function () { b.style.strokeDashoffset = 0; }, 60); }
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (/[?&]test/.test(location.search)) { fertig(); return; }
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then(function (r) { if (!r.ok) throw 0; fertig(); })
      .catch(function () {
        var fd = new FormData(form), body = [];
        fd.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Order · Biloela Quality Meats') + '&body=' + encodeURIComponent(body.join('\n'));
      });
  });
  if (location.hash === '#danke') fertig();
})();
