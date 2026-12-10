/* LuChic Beauty — Seiten-Skript (Story-Scroll, Lack-Wähler, Set-Baukasten, Schichten, Polaroids, Formular) */
(function () {
  'use strict';
  var D = document.documentElement, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var DESK = D.classList.contains('desk'), NOANIM = D.classList.contains('noanim');
  var state = { shape: 'Almond', colour: 'Periwinkle', service: 'BIAB / builder gel', extra: [] };

  /* ---------- Kopfzeile deckend nach dem ersten Scrollen ---------- */
  var top = $('#top');
  var hdr = function () { top.classList.toggle('solid', scrollY > 30); };
  addEventListener('scroll', hdr, { passive: true }); hdr();

  /* ---------- Sichtbarwerden: Tropfen-Trenner, Bewertungs-Balken ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -15% 0px' });
  $$('.drip, #bars').forEach(function (el) { if (NOANIM) el.classList.add('in'); else io.observe(el); });

  /* ---------- STORY-SCROLL (Desktop) ---------- */
  var story = $('#story');
  if (DESK && story) (function () {
    var canvas = $('canvas', story), ctx = canvas.getContext('2d'), holds = $$('.hold', story), scenes = $$('.scene', story), fin = $('.final', story),
      nails = $$('.hand5 i', story), sn = $('.hand5 .sn', story), loading = $('.loading', story);
    var N = 3, vids = [], ready = [], frames = 81, FPS = 16, cur = 0, target = 0, curScene = -1, busy = false, want = null;
    var size = function () { var r = canvas.parentNode.getBoundingClientRect(), dpr = Math.min(1.5, devicePixelRatio || 1); canvas.width = Math.min(1920, r.width * dpr); canvas.height = canvas.width * r.height / r.width; };
    size(); addEventListener('resize', size);
    function load(i) {
      if (vids[i]) return; var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; vids[i] = v;
      fetch('media/scrub-' + (i + 1) + '.mp4').then(function (r) { return r.blob(); }).then(function (b) {
        v.src = URL.createObjectURL(b); v.addEventListener('loadeddata', function () { ready[i] = true; if (i + 1 < N) load(i + 1); }, { once: true });
        v.addEventListener('seeked', function () { draw(v); busy = false; if (want) { var w = want; want = null; seek(w[0], w[1]); } });
      });
    }
    function draw(v) { var cw = canvas.width, ch = canvas.height, vw = v.videoWidth, vh = v.videoHeight, s = Math.max(cw / vw, ch / vh); ctx.drawImage(v, (cw - vw * s) / 2, (ch - vh * s) / 2, vw * s, vh * s); }
    function seek(i, f) { if (!ready[i]) { loading.classList.add('on'); return; } loading.classList.remove('on'); if (busy) { want = [i, f]; return; } busy = true; vids[i].currentTime = (f + 0.5) / FPS; }
    setTimeout(function () { load(0); }, 300);
    var holdSrc = function (k) { var h = holds[k - 1]; if (!h.src) h.src = 'media/k' + k + '-1920.webp'; };
    var A = 0.04, Z = 0.03, L = (1 - A - Z) / N;
    function frame() {
      var r = story.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (story.offsetHeight - innerHeight)));
      story.classList.toggle('run', p > A * 0.6);
      if (p > A * 0.6 && !ready[0]) load(0);
      var s = Math.min(N - 1, Math.max(0, Math.floor((p - A) / L))), t = p < A ? 0 : Math.min(1.2, (p - A - s * L) / L);
      target = p < A ? 0 : Math.min(1, t / 0.4) * (frames - 1);
      if (s !== curScene) { curScene = s; cur = target; holdSrc(s + 1); if (s + 1 < N) holdSrc(s + 2); }
      cur += (target - cur) * 0.16;
      if (p >= A) seek(s, Math.round(cur));
      holds.forEach(function (h, k) { h.classList.toggle('on', p >= A && k === s && t >= 0.4); });
      var txt = p >= A && t >= 0.3 ? s : (p >= A && s > 0 && t < 0.06 ? s - 1 : -1);
      if (s === N - 1 && t > 0.78) txt = -1;
      scenes.forEach(function (sc, k) { sc.classList.toggle('on', k === txt); });
      fin.classList.toggle('on', s === N - 1 && t > 0.78);
      var shown = txt < 0 ? (s === N - 1 && t > 0.78 ? 5 : (p >= A ? s + 1 : 0)) : txt + 1;
      nails.forEach(function (n, k) { n.classList.toggle('on', k < Math.min(5, shown === 5 ? 5 : Math.round(shown * 5 / 3))); });
      sn.textContent = Math.max(1, Math.min(3, txt < 0 ? s + 1 : txt + 1));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.__story = { go: function (p) { scrollTo(0, story.offsetTop + p * (story.offsetHeight - innerHeight)); } };
  })();

  /* ---------- Kapitel-Karten (Handy) ---------- */
  $$('.chap .vid').forEach(function (box) {
    var v = $('video', box), b = $('.replay', box), played = false;
    var play = function () { box.classList.add('playing'); v.currentTime = 0; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); };
    v.addEventListener('ended', function () { box.classList.remove('playing'); });
    b.addEventListener('click', play);
    if (NOANIM) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.55 && !played) { played = true; play(); } }); }, { threshold: [0, 0.55, 1] }).observe(box);
  });

  /* ---------- Lack-Wähler: färbt Hand + ganze Seite ---------- */
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function lum(rgb) { var a = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function darker(c) { var rgb = hex(c), k = 1; while (lum(rgb.map(function (v) { return v * k; })) > 0.12 && k > 0.2) k -= 0.04; return 'rgb(' + rgb.map(function (v) { return Math.round(v * k); }).join(',') + ')'; }
  function setColour(btn) {
    $$('.sw').forEach(function (b) { b.classList.toggle('on', b === btn); b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); });
    var c = btn.getAttribute('data-c'), light = lum(hex(c)) > 0.4;
    D.style.setProperty('--lack', c); D.style.setProperty('--lack-ink', light ? '#221a33' : '#fff'); D.style.setProperty('--lack-t', lum(hex(c)) > 0.12 ? darker(c) : c);
    $('#cn').textContent = btn.getAttribute('data-n'); $('#ct').textContent = btn.getAttribute('data-t');
    state.colour = btn.getAttribute('data-n'); receipt();
    if (navigator.vibrate && !DESK) try { navigator.vibrate(12); } catch (e) {}
  }
  $$('.sw').forEach(function (b) { b.addEventListener('click', function () { setColour(b); }); });

  /* ---------- Form-Wähler (Morph) ---------- */
  var SH = {
    round: ['M32 104V70C32 44 44 34 60 34C76 34 88 44 88 70V104Q60 116 32 104Z', 'Round: soft and natural, great for short nails.'],
    square: ['M32 104V70C32 40 32 30 60 30C88 30 88 40 88 70V104Q60 116 32 104Z', 'Square: clean, straight tip, strong and practical.'],
    almond: ['M32 104V70C32 46 46 22 60 14C74 22 88 46 88 70V104Q60 116 32 104Z', 'Almond: soft point, our clients\u2019 favourite, long or short.'],
    coffin: ['M32 104V70C33 50 44 18 60 18C76 18 87 50 88 70V104Q60 116 32 104Z', 'Coffin: tapered sides with a flat tip, made for length.'],
    stiletto: ['M32 104V70C32 50 54 14 60 2C66 14 88 50 88 70V104Q60 116 32 104Z', 'Stiletto: long and pointed, a statement shape.']
  };
  $$('.shape').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.shape').forEach(function (x) { x.classList.toggle('on', x === b); });
      var k = b.getAttribute('data-s'), s = SH[k]; $$('.shapepic .sp').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-s') === k); }); $('#shapetxt').textContent = s[1];
      state.shape = b.textContent.trim(); receipt();
    });
  });

  /* ---------- Set-Baukasten ---------- */
  $$('.chips2').forEach(function (g) {
    var multi = g.hasAttribute('data-multi');
    $$('.chip', g).forEach(function (c) {
      c.addEventListener('click', function () {
        if (multi) c.classList.toggle('on'); else $$('.chip', g).forEach(function (x) { x.classList.toggle('on', x === c); });
        var on = $$('.chip.on', g).map(function (x) { return x.textContent; });
        if (multi) state.extra = on; else state.service = on[0] || '';
        receipt();
      });
    });
  });
  function receipt() {
    var set = function (id, v) { var el = $(id); if (el.textContent !== v) { el.textContent = v; var dd = el.closest('dd'); if (dd) { dd.style.animation = 'none'; void dd.offsetWidth; dd.style.animation = ''; } } };
    set('#r-shape', state.shape); set('#r-colour', state.colour); set('#r-service', state.service); set('#r-extra', state.extra.length ? state.extra.join(', ') : 'None yet');
    var line = [state.shape, state.colour, state.service].concat(state.extra).join(' · ');
    $('#f-set').value = line; $('#f-setview').textContent = line;
  }

  /* ---------- Schicht für Schicht ---------- */
  var build = $('#layers');
  if (build) (function () {
    var steps = $$('.step', build), lays = $$('.plate .lay', build), dots = $$('.plate .dots i', build), word = $('#lword'), cur = -1, t = 0;
    var set = function (i) {
      if (i === cur) return; cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      lays.forEach(function (l, k) { if (k) l.classList.toggle('in', k <= i); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k < i); });
      build.style.setProperty('--sbg', steps[i].getAttribute('data-bg')); $('.plate', build).classList.toggle('glossy', steps[i].hasAttribute('data-gloss'));
      word.classList.add('out'); clearTimeout(t);
      t = setTimeout(function () { word.textContent = steps[i].getAttribute('data-w'); word.classList.remove('out'); }, 240);
    };
    var pick = function () {
      var best = 0, d = 1e9, m = innerHeight * 0.5;
      if (innerWidth < 900) steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * 0.72) best = k; });
      else steps.forEach(function (s, k) { var r = s.getBoundingClientRect(), c = Math.abs((r.top + r.bottom) / 2 - m); if (c < d) { d = c; best = k; } });
      set(best);
    };
    addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
  })();

  /* ---------- Polaroid-Stapel ---------- */
  var polas = $('#polas');
  if (polas) (function () {
    var cards = $$('.pola', polas);
    var topCard = function () { for (var i = cards.length - 1; i >= 0; i--) if (!cards[i].classList.contains('gone')) return cards[i]; return null; };
    var toss = function (c, dir) { c.style.transform = ''; c.classList.add('gone'); if (dir < 0) c.style.setProperty('--tx', '-120%'); if (!topCard()) setTimeout(reset, 700); };
    var reset = function () { cards.forEach(function (c, i) { setTimeout(function () { c.classList.remove('gone'); }, (cards.length - i) * 90); }); };
    $('#polareset').addEventListener('click', reset);
    var down = null;
    polas.addEventListener('pointerdown', function (e) { var c = topCard(); if (!c || !c.contains(e.target)) return; down = { c: c, x: e.clientX, y: e.clientY, dx: 0 }; c.style.transition = 'none'; c.setPointerCapture && c.setPointerCapture(e.pointerId); });
    polas.addEventListener('pointermove', function (e) { if (!down) return; down.dx = e.clientX - down.x; var dy = e.clientY - down.y; down.c.style.transform = 'translate(calc(-50% + ' + down.dx + 'px), calc(-50% + ' + dy * 0.3 + 'px)) rotate(' + down.dx / 18 + 'deg)'; });
    var up = function () { if (!down) return; var c = down.c, dx = down.dx; c.style.transition = ''; down = null; if (Math.abs(dx) > 70 || Math.abs(dx) < 4) toss(c, dx < 0 ? -1 : 1); else c.style.transform = ''; };
    polas.addEventListener('pointerup', up); polas.addEventListener('pointercancel', up);
  })();

  /* ---------- Karte: Rahmen erst sichtbar, wenn geladen ---------- */
  var mb = $('#mapbox');
  if (mb) new MutationObserver(function () { var f = $('iframe', mb); if (f && !f.__w) { f.__w = 1; f.addEventListener('load', function () { setTimeout(function () { f.classList.add('ok'); }, 600); }); } }).observe(mb, { childList: true });

  /* ---------- Formular: Wunschtag (nächste 10 Tage, Zeit Melbourne), Senden ---------- */
  var day = $('#f-day');
  if (day) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', day: 'numeric', month: 'short' });
    for (var i = 0; i < 10; i++) { var d = new Date(Date.now() + i * 864e5), o = document.createElement('option'); o.textContent = (i === 0 ? 'Today, ' : i === 1 ? 'Tomorrow, ' : '') + fmt.format(d).replace(',', ''); day.appendChild(o); }
  }
  var hr = +new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: 'numeric', hour12: false }).format(new Date()), tsel = $('select[name=time]');
  if (tsel) tsel.selectedIndex = hr < 11 ? 0 : hr < 13 ? 1 : 2;
  var form = $('#form'), thanks = $('#danke');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var done = function () { form.classList.add('sent'); form.style.display = 'none'; thanks.classList.add('on'); };
    if (/[?&]test/.test(location.search)) return done();
    var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw 0; done(); })
      .catch(function () { location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Booking request · LuChic Beauty') + '&body=' + encodeURIComponent(Object.keys(data).filter(function (k) { return k[0] !== '_'; }).map(function (k) { return k + ': ' + data[k]; }).join('\n')); });
  });
  receipt();
})();
