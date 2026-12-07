/* Fresco Seafood — eigene Effekte (x-…) · Demo Fassung 3, Veranda Films 07.12.2026 */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]noanim/.test(location.search);
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MOB = matchMedia('(max-width: 700px)').matches;
  var TZ = 'Australia/Sydney';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  function watch(el, cb, margin, once) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); if (once && e.isIntersecting) io.disconnect(); }); }, { rootMargin: margin || '0px' });
    io.observe(el); return io;
  }
  var SCR = [];
  function onScroll(fn) { SCR.push(fn); }
  var tick = false;
  function frame() { tick = false; var vh = innerHeight; SCR.forEach(function (f) { f(vh); }); }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', function () { requestAnimationFrame(frame); });


  /* x-star-bars: Sterne-Verteilung wächst beim Sichtbarwerden (echte Google-Zahlen) */
  $$('[data-fx~="x-star-bars"]').forEach(function (d) {
    if (RM) { d.classList.add('fx-on'); return; }
    watch(d, function (v) { if (v) d.classList.add('fx-on'); }, '0px 0px -15% 0px', true);
  });

  /* Karte: eigene Lagekarte bleibt sichtbar, bis die Google-Karte wirklich geladen ist */
  $$('.mapbox').forEach(function (m) {
    var t = setInterval(function () { var f = m.querySelector('iframe'); if (!f) return; clearInterval(t);
      f.addEventListener('load', function () { setTimeout(function () { m.classList.add('map-ready'); }, 2500); }); }, 400);
  });

  /* Tafel auf dem Handy: erst 6 Einträge, Rest auf Knopfdruck */
  $$('.board-more').forEach(function (b) {
    var it = b.previousElementSibling;
    b.addEventListener('click', function () { var on = it.classList.toggle('all'); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Show less' : 'Show the whole board'; });
  });

  /* Aromen-Bilder sofort laden, damit beim Wechsel nie ein leerer Rahmen steht */
  $$('.flav-stage img').forEach(function (i) { i.loading = 'eager'; });

  /* Clips erst zeigen, wenn wirklich ein Bild läuft (sonst schwarzer Kasten über dem Standbild) */
  $$('video').forEach(function (v) { if (!v.paused && v.readyState > 2) v.classList.add('rdy'); v.addEventListener('playing', function () { v.classList.add('rdy'); }); });
  /* x-ice-mist: Nebel folgt sanft der Maus (Desktop) */
  $$('[data-fx~="x-ice-mist"]').forEach(function (m) {
    if (RM || !FINE) return;
    var tx = 0, cx = 0, run = false;
    var paint = function () { cx += (tx - cx) * 0.05; m.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,0,0)'; run = Math.abs(tx - cx) > 0.3; if (run) requestAnimationFrame(paint); };
    addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - 0.5) * -60; if (!run) { run = true; requestAnimationFrame(paint); } }, { passive: true });
  });

  /* x-scale-tiles: Glanz wandert beim Scrollen über das Schuppen-Fliesenmuster (wie die Wand im Laden) */
  $$('[data-fx~="x-scale-tiles"]').forEach(function (s) {
    if (RM) { s.style.setProperty('--sheen', 0.5); return; }
    onScroll(function (vh) { var r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; s.style.setProperty('--sheen', clamp((vh - r.top) / (vh + r.height), 0, 1).toFixed(3) * 1.6 - 0.3); });
  });

  /* x-price-tag: die blauen Preisschilder schwingen beim Sichtbarwerden ein */
  $$('[data-fx~="x-price-tag"]').forEach(function (t, i) {
    t.style.transitionDelay = ((i % 6) * 0.06) + 's';
    if (RM) { t.classList.add('fx-on'); return; }
    watch(t, function (v) { if (v) t.classList.add('fx-on'); }, '0px 0px -10% 0px', true);
  });

  /* x-catch-board: Tafel-Eintrag ↔ Foto. Überfahren/Antippen hebt das passende Bild hervor, Kreidestrich zeichnet sich */
  $$('[data-fx~="x-catch-board"]').forEach(function (b) {
    var items = $$('.item', b), pics = $('.pics', b), figs = pics ? $$('figure', pics) : [];
    items.forEach(function (it) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'chalk'); svg.setAttribute('viewBox', '0 0 100 6'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = '<path pathLength="1" d="M1 4 C 20 1, 35 6, 52 3 S 85 1, 99 4"/>';
      it.appendChild(svg);
    });
    var set = function (it) {
      items.forEach(function (x) { x.classList.toggle('is-on', x === it); });
      var k = it && it.getAttribute('data-pic');
      if (pics) { pics.classList.toggle('dim', !!k); figs.forEach(function (f) { f.classList.toggle('hot', !!k && f.getAttribute('data-pic') === k); }); }
    };
    items.forEach(function (it) {
      if (FINE) { it.addEventListener('pointerenter', function () { set(it); }); }
      it.addEventListener('focus', function () { set(it); });
      it.addEventListener('click', function () {
        set(it);
        var k = it.getAttribute('data-pic'), f = k && figs.filter(function (x) { return x.getAttribute('data-pic') === k; })[0];
        if (f && !FINE) f.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
      });
    });
    if (FINE) b.querySelector('.board').addEventListener('pointerleave', function () { set(null); });
    figs.forEach(function (f) { if (FINE) { f.addEventListener('pointerenter', function () { var it = items.filter(function (x) { return x.getAttribute('data-pic') === f.getAttribute('data-pic'); })[0]; set(it || null); }); f.addEventListener('pointerleave', function () { set(null); }); } });
  });

  /* x-bubbles: Luftblasen steigen im Tank-Abschnitt (pausieren außerhalb des Bildes) */
  $$('[data-fx~="x-bubbles"]').forEach(function (box) {
    if (RM) return;
    var n = MOB ? 12 : 26;
    for (var i = 0; i < n; i++) {
      var b = document.createElement('i'), s = 4 + Math.random() * 14;
      b.style.cssText = '--x:' + (Math.random() * 100).toFixed(1) + '%;--s:' + s.toFixed(1) + 'px;--d:' + (9 + Math.random() * 12).toFixed(1) + 's;--dl:' + (-Math.random() * 20).toFixed(1) + 's;--sw:' + ((Math.random() - 0.5) * 80).toFixed(0) + 'px';
      box.appendChild(b);
    }
    watch(box.parentNode, function (v) { $$('i', box).forEach(function (b) { b.style.animationPlayState = v ? 'running' : 'paused'; }); }, '100px');
  });

  /* x-flavour-picker: vier Aromen — Streifen-Schnitt zwischen den Bildern, läuft von selbst bis zum ersten Antippen */
  $$('[data-fx~="x-flavour-picker"]').forEach(function (root) {
    var btns = $$('.flav-btns button', root), fls = $$('.fl', root), cut = $('.cut', root), cap = $('.cap-a', root), steam = $('.steam', root);
    var i = 0, timer = 0, auto = !RM, inView = false, busy = false;
    var T = 4.6;
    root.style.setProperty('--t', T + 's');
    var go = function (j, user) {
      if (j === i && !user) return;
      if (user) { auto = false; clearTimeout(timer); root.classList.add('paused'); }
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === j ? 'true' : 'false'); });
      if (cap) cap.textContent = btns[j].firstChild.textContent.trim();
      var swap = function () { fls.forEach(function (f, k) { f.classList.toggle('on', k === j); var v = f.querySelector('video'); if (v) { if (k === j) { var p = v.play && v.getAttribute('src') && v.play(); if (p && p.catch) p.catch(function () {}); } else if (v.pause) v.pause(); } }); };
      i = j;
      if (RM || !cut) { swap(); }
      else { busy = true; cut.classList.remove('go'); void cut.offsetWidth; cut.classList.add('go'); setTimeout(function () { swap(); busy = false; }, 520); }
      if (steam) steam.style.opacity = (j === 3) ? .35 : 1;
      if (auto) { btns.forEach(function (b) { var bar = b.querySelector('.bar'); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; } }); }
      schedule();
    };
    var schedule = function () { clearTimeout(timer); if (auto && inView) timer = setTimeout(function () { go((i + 1) % fls.length); }, T * 1000); };
    btns.forEach(function (b, k) { b.addEventListener('click', function () { go(k, true); }); });
    watch(root, function (v) { inView = v; root.classList.toggle('paused', !v || !auto); if (v) schedule(); else clearTimeout(timer); }, '-20% 0px -20% 0px');
  });

  /* x-route-draw: Strecke Sydney Fish Market → Franklin zeichnet sich beim Scrollen, Lieferwagen fährt mit */
  $$('[data-fx~="x-route-draw"]').forEach(function (box) {
    var path = $('.rt-path', box), van = $('.rt-van', box), towns = $$('.rt-town', box);
    if (!path) return;
    var len = path.getTotalLength(), marks = [0, 0.56, 0.985];
    var draw = function (p) {
      path.style.setProperty('--p', p.toFixed(4));
      var pt = path.getPointAtLength(len * p);
      van.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')');
      towns.forEach(function (t, k) { t.classList.toggle('on', p >= (marks[k] || 0) - 0.001); });
    };
    if (RM) { draw(1); return; }
    draw(0);
    onScroll(function (vh) { var r = box.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return; draw(clamp((vh * 0.85 - r.top) / (r.height + vh * 0.25), 0, 1)); });
  });

  /* x-pickup-days: die nächsten 10 Öffnungstage (Zeitzone Canberra), Montag zu; Uhrzeiten passend zum Tag */
  var HOURS = { 0: [10, 17], 1: null, 2: [11, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [10, 19] };
  $$('[data-fx~="x-pickup-days"]').forEach(function (box) {
    var form = box.closest('form'), hid = form.querySelector('input[name=day]'), sel = form.querySelector('select[name=time]');
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var wd = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'long' });
    var hr = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, hour: 'numeric', hourCycle: 'h23' });
    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var now = new Date(), out = [], d = 0;
    while (out.length < 10 && d < 20) {
      var t = new Date(now.getTime() + d * 864e5), dow = DAYS.indexOf(wd.format(t)), h = HOURS[dow];
      if (h && !(d === 0 && +hr.format(now) >= h[1] - 1)) out.push({ t: t, dow: dow, label: fmt.format(t), today: d === 0, tom: d === 1 });
      d++;
    }
    out.forEach(function (o, k) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      var p = o.label.split(' ');
      b.innerHTML = (o.today ? 'Today' : o.tom ? 'Tomorrow' : p[0].replace(',', '')) + '<small>' + p.slice(1).join(' ') + '</small>';
      b.addEventListener('click', function (ev) {
        $$('button', box).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        hid.value = o.label;
        var h = HOURS[o.dow], opts = '<option value="">Choose a time</option>', start = h[0] + 0.5;
        if (o.today) start = Math.max(start, +hr.format(new Date()) + 1);
        for (var x = start; x <= h[1] - 0.5; x += 0.5) { var H = Math.floor(x), M = x % 1 ? '30' : '00', s = (H % 12 || 12) + ':' + M + (H < 12 ? ' am' : ' pm'); opts += '<option>' + s + '</option>'; }
        sel.innerHTML = opts;
        if (ev && ev.isTrusted && navigator.vibrate && !FINE) try { navigator.vibrate(8); } catch (e) {}
      });
      box.appendChild(b);
      if (k === 0) b.click();
    });
  });

  /* Formular: FormSubmit (Ajax) → Danke-Karte; ?test sendet nichts; Rückfall mailto */
  var form = $('#order-form');
  if (form) {
    var card = form.closest('.order-card');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[data-fx-step]:not([hidden]) input[required],[data-fx-step]:not([hidden]) select[required]', form).filter(function (f) { return !f.checkValidity(); });
      if (bad.length) { bad[0].reportValidity(); return; }
      var data = new FormData(form), items = data.getAll('items').join(', ');
      data.delete('items'); data.append('items', items || '—');
      var done = function () { card.classList.add('sent'); card.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); };
      if (/[?&]test/.test(location.search)) { done(); return; }
      fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data })
        .then(function (r) { if (!r.ok) throw 0; done(); })
        .catch(function () {
          var body = 'Pre-order for Fresco Seafood%0D%0AItems: ' + encodeURIComponent(items) + '%0D%0ANotes: ' + encodeURIComponent(data.get('notes') || '') + '%0D%0APick-up: ' + encodeURIComponent((data.get('day') || '') + ' ' + (data.get('time') || '')) + '%0D%0AName: ' + encodeURIComponent(data.get('name') || '') + '%0D%0AMobile: ' + encodeURIComponent(data.get('phone') || '');
          location.href = 'mailto:hello@verandafilms.com?subject=Fresco%20Seafood%20pre-order&body=' + body; done();
        });
    });
  }
})();
