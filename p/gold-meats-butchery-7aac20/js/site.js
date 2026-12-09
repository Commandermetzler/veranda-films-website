/* Gold Meats Butchery — Demo · Story-Bühne, Schnittlinie, Brett, BBQ-Planer, Garstufe, Formular */
(function () {
  'use strict';
  var D = document, H = D.documentElement, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var desk = H.classList.contains('desk'), FPS = 16;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var inView = function (els, cb, opt) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } }); }, opt || { threshold: .3 }); els.forEach(function (e) { io.observe(e); }); };

  /* ---------- Kopfzeile ---------- */
  var top = $('#top');
  var onTop = function () { top.classList.toggle('solid', scrollY > 30); };
  addEventListener('scroll', onTop, { passive: true }); onTop();

  /* ---------- STORY-BÜHNE (Desktop) ---------- */
  var story = $('#story'), vid = $('.shot .vid'), shot = $('.shot'), cut = $('.cut'), word = $('#bigword'),
    s2 = $('.still.s2'), s3 = $('.still.s3'), bars = $$('.bar[data-scene]'), therm = $('.therm'), loading = $('.loading');
  // Bild-Abschnitte im Spul-Video: A 0–80 · A rückwärts 81–107 · B 108–188
  var A0 = 0, A1 = 80, B0 = 81, B1 = 188, cur = 0, ziel = 0, seeking = false, ready = false, forced = null;
  var P = 0;
  function progress() {
    if (forced !== null) return forced;
    var r = story.getBoundingClientRect(), len = story.offsetHeight - innerHeight;
    return clamp(-r.top / len, 0, 1);
  }
  function lade(el) { if (el && !el.src && el.dataset.src) el.src = el.dataset.src; }
  function szene(p) {
    // liefert {s: Szene, l: lokaler Fortschritt}
    if (p < .06) return { s: 0, l: p / .06 };
    if (p < .30) return { s: 1, l: (p - .06) / .24 };
    if (p < .60) return { s: 2, l: (p - .30) / .30 };
    return { s: 3, l: clamp((p - .60) / .32, 0, 1) };
  }
  function render() {
    var p = P = progress(), z = szene(p);
    story.classList.toggle('past', p > .03);
    if (therm) therm.style.setProperty('--p', p.toFixed(3));
    shot.classList.toggle('on-1', z.s === 1 && z.l > .12);
    shot.classList.toggle('on-2', z.s === 2 && z.l > .5);
    // Riesenwort + Freisteller
    word.parentNode.style.opacity = z.s === 0 ? 1 : z.s === 1 ? (1 - z.l * 1.6 < .22 ? .22 : 1 - z.l * 1.6) : 0;
    cut.style.opacity = z.s <= 1 ? 1 : 0;
    // Video-Ziel
    if (z.s <= 1) ziel = 0;
    else if (z.s === 2) ziel = A0 + clamp(z.l / .45, 0, 1) * (A1 - A0);
    else ziel = B0 + clamp(z.l / .45, 0, 1) * (B1 - B0);
    vid.classList.toggle('on', z.s >= 2 && ready);
    if (z.s >= 2 && !ready) loading.classList.add('on'); else loading.classList.remove('on');
    // scharfe Standbilder im Halt
    var h2 = z.s === 2 && z.l > .47, h3 = z.s === 3 && z.l > .47;
    if (h2) lade(s2); if (h3 || (z.s === 3)) lade(s3);
    s2.classList.toggle('on', h2 && ready);
    s3.classList.toggle('on', h3 && ready);
    // Leiste
    bars.forEach(function (b) {
      var n = +b.dataset.scene;
      b.classList.toggle('on', (n === z.s && z.l > (n === 1 ? .12 : .3)));
    });
  }
  function tick() {
    if (desk) {
      render();
      if (ready) {
        cur += (ziel - cur) * .16;
        if (Math.abs(ziel - cur) < .3) cur = ziel;
        var f = Math.round(cur), t = (f + .5) / FPS;
        if (!seeking && Math.abs(vid.currentTime - t) > .02) { seeking = true; vid.currentTime = t; }
      }
    }
    requestAnimationFrame(tick);
  }
  if (desk && story) {
    vid.addEventListener('seeked', function () { seeking = false; });
    setTimeout(function () {
      fetch('media/scrub.mp4').then(function (r) { return r.blob(); }).then(function (b) {
        vid.src = URL.createObjectURL(b);
        vid.addEventListener('loadeddata', function () { ready = true; vid.currentTime = .5 / FPS; }, { once: true });
        vid.load();
      }).catch(function () { vid.src = 'media/scrub.mp4'; ready = true; });
    }, 300);
    requestAnimationFrame(tick);
  }
  window.__story = { go: function (p) { forced = p; var z = szene(p); cur = ziel = z.s < 2 ? 0 : (z.s === 2 ? A0 + clamp(z.l / .45, 0, 1) * (A1 - A0) : B0 + clamp(z.l / .45, 0, 1) * (B1 - B0)); seeking = false; }, free: function () { forced = null; } };

  /* ---------- Handy-Kapitel ---------- */
  $$('.chap video').forEach(function (v) {
    var card = v.closest('.chap'), rb = $('.replay', card);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !card.classList.contains('played')) {
          if (!v.src) v.src = v.dataset.src;
          card.classList.add('played'); v.play().catch(function () {});
        }
      });
    }, { threshold: .55 });
    io.observe(v);
    v.addEventListener('ended', function () { card.classList.add('done'); });
    rb.addEventListener('click', function () { card.classList.remove('done'); v.currentTime = 0; v.play().catch(function () {}); });
  });

  /* ---------- Schnittlinie + Steak-Fahrer ---------- */
  var rail = $('.rail'), rider = $('.rider'), main = $('main'), rimg = $('img', rider);
  var lastY = scrollY, vel = 0;
  function ride() {
    var r = main.getBoundingClientRect(), len = r.height - innerHeight, p = clamp(-r.top / len, 0, 1);
    var on = r.top < innerHeight * .6 && r.bottom > innerHeight * .4;
    rail.classList.toggle('on', on); rider.classList.toggle('on', on);
    if (rimg.loading === 'lazy' && on) rimg.loading = 'eager';
    var path = rail.querySelector('path'), L = path.__L || (path.__L = path.getTotalLength());
    path.style.strokeDashoffset = (-p * 400).toFixed(1);
    var y = innerHeight * (.14 + p * .66), wob = Math.sin(p * 18) * 6;
    vel += ((scrollY - lastY) - vel) * .2; lastY = scrollY;
    rider.style.transform = 'translate3d(' + wob.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + clamp(vel * .4, -14, 14).toFixed(1) + 'deg)';
  }
  addEventListener('scroll', ride, { passive: true }); addEventListener('resize', ride); ride();

  /* ---------- Brett: Schicht für Schicht ---------- */
  (function () {
    var build = $('#board'); if (!build) return;
    var steps = $$('.step', build), layers = $$('.layer', build), dots = $$('.dots i', build), bw = $('#bword'), cnt = $('#bcnt'), curS = -1, t = 0;
    var set = function (i) {
      if (i === curS) return; curS = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      layers.forEach(function (l, k) { l.classList.toggle('in', k < i); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k < i); });
      build.style.setProperty('--bg', steps[i].dataset.bg);
      cnt.textContent = i;
      bw.classList.add('out'); clearTimeout(t);
      t = setTimeout(function () { bw.textContent = steps[i].dataset.word; bw.classList.remove('out'); }, 260);
    };
    var pick = function () {
      var best = 0, d = 1e9, m = innerHeight * .5;
      if (innerWidth < 900) steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * .72) best = k; });
      else steps.forEach(function (s, k) { var r = s.getBoundingClientRect(), c = Math.abs((r.top + r.bottom) / 2 - m); if (c < d) { d = c; best = k; } });
      set(best);
    };
    addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
    window.__stapel = { set: set };
  })();

  /* ---------- BBQ-Planer ---------- */
  var gn = $('#gn'), gv = $('#gv'), gram = 300, pout = $('#pout');
  function plan() {
    var n = +gn.value, items = $$('.mix input:checked').map(function (c) { return c.value; });
    gv.textContent = n;
    if (!items.length) { pout.innerHTML = '<div><span>Pick at least one</span><b>—</b></div>'; return; }
    var tot = n * gram / 1000, each = tot / items.length;
    pout.innerHTML = items.map(function (i) { return '<div><span>' + i + '</span><b>' + each.toFixed(1) + ' kg</b></div>'; }).join('') +
      '<div style="border:0"><span><b style="color:var(--cream)">Total</b></span><b>about ' + tot.toFixed(1) + ' kg</b></div>';
  }
  if (gn) {
    gn.addEventListener('input', plan);
    $$('.mix input').forEach(function (c) { c.addEventListener('change', plan); });
    $$('.seg button').forEach(function (b) { b.addEventListener('click', function () { $$('.seg button').forEach(function (x) { x.classList.toggle('on', x === b); }); gram = +b.dataset.g; plan(); }); });
    plan();
    $('#psend').addEventListener('click', function () {
      var t = 'BBQ for ' + gn.value + ' people:\n' + $$('#pout div').slice(0, -1).map(function (d) { return '- ' + d.children[0].textContent + ': ' + d.children[1].textContent; }).join('\n');
      var ol = $('#olist'); ol.value = t; ol.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  /* ---------- Garstufe ---------- */
  var dn = $('#dn'), xs = $('#xsec');
  var STUFE = [['Rare', 'Core about 50–52 °C', '#b3121f', '#c4303a'], ['Medium rare', 'Core about 55–57 °C', '#c5303c', '#c95a5a'], ['Medium', 'Core about 60–63 °C', '#cf6a6a', '#b98377'], ['Medium well', 'Core about 65–68 °C', '#b98a80', '#9c7d70'], ['Well done', 'Core about 70 °C and up', '#8c6f60', '#7a5c4c']];
  function garen() { var s = STUFE[+dn.value]; $('#dlv').textContent = s[0]; $('#dtc').textContent = s[1]; xs.style.setProperty('--c1', s[2]); xs.style.setProperty('--c2', s[3]); }
  if (dn) { dn.addEventListener('input', garen); garen(); }

  /* ---------- Kreidetafel, Balken, Stempel, Fußschrift ---------- */
  inView($$('.slate'), function (e) { e.classList.add('in'); });
  inView($$('#bars'), function (e) { e.classList.add('in'); });
  inView($$('.paper'), function (e) { e.classList.add('in'); }, { threshold: .25 });
  inView($$('.foot .big'), function (e) { e.classList.add('in'); }, { threshold: .2 });

  /* ---------- Formular ---------- */
  var sel = $('#oday');
  if (sel) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'short', day: 'numeric', month: 'short' });
    var now = Date.now(), o = '<option value="">Pick-up day</option>';
    for (var i = 0; i < 10; i++) { var s = fmt.format(new Date(now + i * 864e5)); o += '<option>' + (i === 0 ? 'Today, ' : i === 1 ? 'Tomorrow, ' : '') + s + '</option>'; }
    sel.innerHTML = o;
  }
  var form = $('#oform'), paper = $('#paper');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (location.search.indexOf('test') >= 0) { paper.classList.add('sent'); return; }
    var fd = new FormData(form);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
      .then(function (r) { if (!r.ok) throw 0; paper.classList.add('sent'); })
      .catch(function () {
        var body = []; fd.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Pre-order · Gold Meats Butchery') + '&body=' + encodeURIComponent(body.join('\n'));
        paper.classList.add('sent');
      });
  });

  /* ---------- Handy-Leiste weg über dem Formular ---------- */
  var mbar = $('#mbar'), ord = $('#order');
  if (mbar && ord) new IntersectionObserver(function (es) { mbar.classList.toggle('hide', es[0].isIntersecting); }, { threshold: .15 }).observe(ord);
})();
