/* Capalaba Quality Butcher — Seiten-Skript (ohne Bibliothek) */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('noanim');
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function seen(el, fn, opt) {
    if (!('IntersectionObserver' in W)) { fn(true); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting, e); if (e.isIntersecting && (!opt || opt.once !== false)) io.unobserve(el); }); }, { rootMargin: (opt && opt.margin) || '0px 0px -12% 0px', threshold: (opt && opt.th) || 0 });
    io.observe(el);
  }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* Kopfzeile: deckend nach dem ersten Scrollen */
  var top = $('.top');
  addEventListener('scroll', function () { top.classList.toggle('solid', scrollY > 30); }, { passive: true });

  /* Hackbeil hackt beim Laden einmal */
  var mark = $('.mark');
  if (!RM) setTimeout(function () { mark.classList.add('chop'); setTimeout(function () { mark.classList.remove('chop'); }, 420); }, 900);

  /* ===================== STORY-SCROLL (nur Desktop) ===================== */
  var story = $('#story');
  if (H.classList.contains('desk') && story) {
    var cv = $('.cv', story), ctx = cv.getContext('2d'), vid = D.createElement('video');
    vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
    var FR = 162, FPS = 16, cur = 0, target = 0, ready = false, busy = false, want = -1;
    var still1 = $('.still-1', story), still2 = $('.still-2', story), still3 = $('.still-3', story), bars = $$('.scene-bar', story), rulerI = $('.ruler i', story);
    function loadStill(img) { if (!img.src) img.src = img.getAttribute('data-src'); }
    fetch('media/scrub.mp4').then(function (r) { return r.blob(); }).then(function (b) {
      vid.src = URL.createObjectURL(b); vid.addEventListener('loadeddata', function () { ready = true; draw(0); }, { once: true });
    }).catch(function () {});
    function size() { var dpr = Math.min(1.5, devicePixelRatio || 1), k = Math.min(dpr, 1920 / innerWidth); cv.width = Math.round(innerWidth * k); cv.height = Math.round(innerHeight * k); }
    size(); addEventListener('resize', size);
    function paint() {
      var vw = vid.videoWidth, vh = vid.videoHeight; if (!vw) return;
      var cw = cv.width, ch = cv.height, s = Math.max(cw / vw, ch / vh), dw = vw * s, dh = vh * s;
      ctx.drawImage(vid, (cw - dw) * 0.5, (ch - dh) * 0.62, dw, dh);
    }
    function draw(f) {
      if (!ready) return; want = f; if (busy) return; busy = true;
      vid.currentTime = (f + 0.5) / FPS;
    }
    vid.addEventListener('seeked', function () { paint(); busy = false; if (want >= 0 && Math.abs(want - Math.round(vid.currentTime * FPS - 0.5)) > 0) { var w = want; want = -1; draw(w); } });
    // Abschnitte: 0–.06 Hero · .06–.44 Schnitt (Bild 0–80) · .44–.82 von oben (Bild 81–161) · .82–1 Schluss
    function progress() { var r = story.getBoundingClientRect(), h = story.offsetHeight - innerHeight; return clamp(-r.top / h, 0, 1); }
    function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
    var lastP = -1;
    function tick() {
      var p = progress();
      if (p !== lastP) {
        lastP = p;
        story.classList.toggle('go', p > 0.025);
        cv.style.opacity = p > 0.025 ? 1 : 0;
        if (p > 0.02) { loadStill(still1); loadStill(still2); loadStill(still3); }
        var s1 = seg(p, 0.06, 0.44), s2 = seg(p, 0.44, 0.82);
        if (p < 0.44) target = Math.min(1, s1 / 0.55) * 80; else target = 81 + Math.min(1, s2 / 0.55) * 80;
        still1.style.opacity = (s1 > 0.58 && p < 0.46) ? 1 : 0;
        still2.style.opacity = (s2 > 0.58) ? 1 : 0;
        still3.style.opacity = p >= 0.84 ? 1 : 0;
        bars[0].classList.toggle('on', s1 > 0.3 && p < 0.465);
        bars[1].classList.toggle('on', s2 > 0.3 && p < 0.84);
        bars[2].classList.toggle('on', p >= 0.84);
        rulerI.style.height = (p * 100).toFixed(1) + '%';
      }
      if (Math.abs(target - cur) > 0.3) { cur += (target - cur) * 0.16; draw(Math.round(cur)); }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    $('.skip-tour', story).addEventListener('click', function (e) { e.preventDefault(); $('#cut').scrollIntoView({ behavior: 'smooth' }); });
    W.__story = { go: function (p) { var h = story.offsetHeight - innerHeight; scrollTo(0, story.offsetTop + h * p); } };
  }

  /* ===================== Handy-Kapitel ===================== */
  $$('.chap').forEach(function (c) {
    var v = $('video', c), b = $('.replay', c); if (!v) return;
    seen(c, function (on) { if (on && !RM) { v.play().catch(function () {}); } }, { th: 0.55, margin: '0px' });
    v.addEventListener('ended', function () { c.classList.add('played'); });
    b.addEventListener('click', function () { v.currentTime = 0; v.play(); c.classList.remove('played'); });
  });

  /* ===================== Dicke-Regler ===================== */
  var rng = $('#tk-range'), out = $('#tk-out'), say = $('#tk-say'), fill = $('.tk-fill'), num = $('.tk-num');
  var SAY = [[1.5, '<b>Thin.</b> Quick on a hot barbie.'], [2.5, '<b>About a finger and a half.</b> Weeknight steak.'], [3.5, '<b>About two fingers.</b> A proper rib steak.'], [5, '<b>Thick.</b> Reverse-sear territory.'], [9, '<b>Tomahawk-thick.</b> One bone, a whole dinner.']];
  function tk() {
    var v = +rng.value;
    out.textContent = v.toFixed(1) + ' cm';
    rng.style.setProperty('--p', ((v - 1) / 6 * 100) + '%');
    for (var i = 0; i < SAY.length; i++) if (v <= SAY[i][0]) { say.innerHTML = SAY[i][1]; break; }
    if (fill) { fill.style.transform = 'scaleY(' + (v / 7).toFixed(3) + ')'; num.textContent = v.toFixed(1) + ' cm'; num.style.bottom = (v / 7 * 100) + '%'; }
  }
  if (rng) { rng.addEventListener('input', tk); tk(); }
  var send = $('[data-tk-send]');
  if (send) send.addEventListener('click', function () { var f = $('#f-thick'); f.value = (+rng.value).toFixed(1) + ' cm'; f.dispatchEvent(new Event('input')); f.closest('.fx-field').classList.add('fx-filled'); var c = $('#f-cut'); if (!c.value) c.value = 'Rib steaks'; });

  /* ===================== Haken-Leiste ===================== */
  var hooks = $$('.hk');
  hooks.forEach(function (h) {
    h.addEventListener('click', function () {
      var open = h.getAttribute('aria-expanded') === 'true';
      hooks.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); });
      h.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (!RM) { h.classList.remove('swing'); void h.offsetWidth; h.classList.add('swing'); }
    });
    h.addEventListener('mouseenter', function () { if (!RM && !h.classList.contains('swing')) { h.classList.add('swing'); } });
    h.addEventListener('animationend', function () { h.classList.remove('swing'); });
  });
  D.addEventListener('click', function (e) { if (!e.target.closest('.hk')) hooks.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); }); });
  var rail = $('.rail');
  if (rail) seen(rail, function (on) { if (on && !RM) hooks.forEach(function (h, i) { setTimeout(function () { h.classList.add('swing'); }, i * 140); }); });

  /* ===================== kleine Auftritte ===================== */
  $$('.chalk, .bars, .foot-word, .map').forEach(function (el) { seen(el, function (on) { if (on) el.classList.add('on'); }); });

  /* Karte: Google-Rahmen erst im Bild */
  var mp = $('#map');
  var lm = $('.live-map'); if (mp && lm) lm.addEventListener('click', function () { var f = $('iframe', mp); f.src = f.getAttribute('data-src'); f.classList.add('ld'); lm.textContent = 'Live map loaded'; });

  /* ===================== Abholtage (Brisbane) ===================== */
  var days = $('#days');
  if (days) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', weekday: 'short', day: 'numeric', month: 'short' });
    var wd = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', weekday: 'short' });
    var d = new Date(), n = 0, html = '';
    for (var i = 0; n < 8 && i < 14; i++) {
      var x = new Date(d.getTime() + i * 864e5); if (wd.format(x) === 'Sun') continue;
      var lab = fmt.format(x).replace(',', ''); html += '<label><input type="radio" name="pickup" value="' + lab + '"' + (n === 0 ? ' checked' : '') + '><span>' + (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : lab) + '</span></label>'; n++;
    }
    days.innerHTML = html;
  }

  /* ===================== Formular ===================== */
  var form = $('#order-form');
  if (form) {
    $$('input,textarea', form).forEach(function (i) { if (!i.placeholder) i.placeholder = ' '; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true; $$('[required]', form).forEach(function (r) { if (!r.value.trim()) { ok = false; r.style.borderBottomColor = '#b3231d'; } });
      if (!ok) return;
      if (/[?&]test/.test(location.search)) { form.classList.add('done'); return; }
      var data = new FormData(form);
      fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data })
        .then(function (r) { if (!r.ok) throw 0; form.classList.add('done'); })
        .catch(function () {
          var t = []; data.forEach(function (v, k) { if (k[0] !== '_' && v) t.push(k + ': ' + v); });
          location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Pre-order · Capalaba Quality Butcher') + '&body=' + encodeURIComponent(t.join('\n'));
        });
    });
    if (location.hash === '#danke') form.classList.add('done');
  }
})();
