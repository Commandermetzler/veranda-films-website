/* fx.js — Effekt-Bibliothek für Demo-Websites (06.12.2026). Ohne Bibliotheken, nur transform/opacity/clip-path.
   Jedes Element mit data-fx="<id> [<id> …]" bekommt sein Verhalten. Handy: Hover-Effekte haben Ersatz (Sichtbarwerden/Antippen). */
(function () {
  var D = document, H = D.documentElement, W = window;
  var RED = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  H.classList.add('fx-js'); if (FINE) H.classList.add('fx-fine'); else H.classList.add('fx-touch');
  function $$(id) { return Array.prototype.slice.call(D.querySelectorAll('[data-fx~="' + id + '"]')); }
  function once(els, cb, opt) {
    if (!els.length) return;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); o.unobserve(e.target); } }); }, opt || { rootMargin: '0px 0px -2% 0px' });
    els.forEach(function (el) { o.observe(el); });
  }
  function on(el) { el.classList.add('fx-on'); if (!FINE) el.classList.add('fx-touch'); }
  if (RED) { D.querySelectorAll('[data-fx]').forEach(on); }

  /* Text in Wörter teilen (behält <em> usw.) */
  function split(el) {
    if (el.dataset.fxSplit) return el.querySelectorAll('.fxw');
    el.dataset.fxSplit = 1;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/), f = D.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(D.createTextNode(p)); return; }
            var w = D.createElement('span'); w.className = 'fxw'; var i = D.createElement('span'); i.textContent = p; w.appendChild(i); f.appendChild(w);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1 && !c.classList.contains('fxw')) walk(c);
      });
    })(el);
    var ws = el.querySelectorAll('.fxw>span'); ws.forEach(function (s, i) { s.style.transitionDelay = (i * 0.04) + 's'; });
    return ws;
  }
  $$('hero-split-reveal').forEach(function (el) { split(el); requestAnimationFrame(function () { requestAnimationFrame(function () { on(el); }); }); });
  var lines = $$('text-split-lines'); lines.forEach(split); once(lines, on);
  once($$('text-blur-in'), on);
  once($$('text-highlight-draw'), on, { rootMargin: '0px 0px -20% 0px' });

  /* Zeichen-Zufall */
  once($$('text-scramble'), function (el) {
    var fin = el.textContent, chars = '!<>-_/[]{}=+*^?#ABCDEFGHJKLMNOPQRSTUVWXYZ', t = 0;
    (function step() {
      t++; var out = '';
      for (var i = 0; i < fin.length; i++) out += (i < t / 1.6 || fin[i] === ' ') ? fin[i] : chars[(Math.random() * chars.length) | 0];
      el.textContent = out; if (t / 1.6 < fin.length) requestAnimationFrame(step); else el.textContent = fin;
    })();
  });
  /* Schreibmaschine */
  once($$('text-typewriter'), function (el) {
    var fin = el.textContent; el.textContent = ''; var c = D.createElement('span'); c.className = 'fx-caret'; var t = D.createTextNode(''); el.appendChild(t); el.appendChild(c); var i = 0;
    (function step() { t.textContent = fin.slice(0, ++i); if (i < fin.length) setTimeout(step, 38 + Math.random() * 40); })();
  });
  /* Wort-Wechsler */
  $$('text-rotator').forEach(function (el) {
    var words = (el.dataset.words || '').split('|'); if (words.length < 2) return; el.innerHTML = '';
    var spans = words.map(function (w, i) { var s = D.createElement('span'); s.textContent = w; if (!i) s.className = 'on'; el.appendChild(s); return s; });
    var k = 0; if (!RED) setInterval(function () { spans[k].className = 'out'; k = (k + 1) % spans.length; spans[k].className = 'on'; setTimeout(function () { spans.forEach(function (s, j) { if (j !== k) s.className = ''; }); }, 750); }, 2400);
  });
  /* Zähler */
  once($$('text-counter'), function (el) {
    var to = parseFloat(el.dataset.to || el.textContent), dec = +(el.dataset.dec || 0), dur = 1600, t0 = null, suf = el.dataset.suf || '';
    if (RED) { el.textContent = to.toFixed(dec) + suf; return; }
    (function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); })(performance.now());
    requestAnimationFrame(function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); });
  });
  /* Laufbänder: Inhalt verdoppeln */
  $$('text-marquee').concat($$('reviews-marquee')).forEach(function (el) {
    var tr = el.querySelector('.fx-track'); if (!tr) return; tr.innerHTML += tr.innerHTML;
    tr.querySelectorAll('[data-fx]').forEach(function (x, i) { if (i >= tr.querySelectorAll('[data-fx]').length / 2) x.removeAttribute('data-fx'); });
  });
  /* Bilder & Karten beim Sichtbarwerden */
  ['img-reveal-mask', 'scroll-stagger-cards', 'process-steps', 'shadow-depth', 'footer-reveal', 'rating-stars-fill', 'img-hover-zoom', 'btn-fill-sweep',
    'team-hover', 'svg-icons-animated', 'img-spotlight', 'glow-borders', 'video-inline-clips', 'card-tilt', 'img-tilt-3d'].forEach(function (id) { once($$(id), on); });
  $$('scroll-stagger-cards').concat($$('process-steps')).forEach(function (el) { Array.prototype.forEach.call(el.children, function (c, i) { c.style.transitionDelay = (i * 0.09) + 's'; }); });

  /* Logo Buchstabe für Buchstabe */
  $$('logo-animated').forEach(function (el) {
    var t = el.querySelector('b') || el; var s = t.textContent; t.textContent = '';
    s.split('').forEach(function (ch, i) { var x = D.createElement('span'); x.className = 'fxl'; x.textContent = ch === ' ' ? ' ' : ch; x.style.animationDelay = (0.25 + i * 0.035) + 's'; t.appendChild(x); });
  });

  /* Scroll-gekoppelt: Parallax, Zoom, Fortschritt, Pfade, Skalierung */
  var par = $$('img-parallax'), zoom = $$('img-zoom-on-scroll'), prog = $$('scroll-progress-bar').concat($$('back-to-top')), paths = $$('scroll-svg-path'),
    scal = $$('text-scroll-scale').concat($$('text-outline-fill')).concat($$('section-divider-anim')), hpl = $$('hero-parallax-layers'), skew = $$('scroll-velocity-skew'),
    tilts = [];
  paths.forEach(function (el) { (el.tagName === 'path' ? [el] : el.querySelectorAll('path')).forEach(function (p) { p.setAttribute('pathLength', '1'); }); });
  var vis = new Set(), lastY = W.scrollY, vel = 0;
  var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); }, { rootMargin: '20% 0px' });
  par.concat(zoom, paths, scal, hpl, skew, tilts).forEach(function (el) { vo.observe(el); });
  function prg(el) { var r = el.getBoundingClientRect(), h = W.innerHeight; return Math.max(0, Math.min(1, (h - r.top) / (h + r.height))); }
  var tick = false;
  function frame() {
    tick = false; var y = W.scrollY, h = W.innerHeight; vel = vel * 0.8 + (y - lastY) * 0.2; lastY = y;
    var docP = y / Math.max(1, D.documentElement.scrollHeight - h);
    prog.forEach(function (el) { el.style.setProperty('--fx-p', docP.toFixed(4)); el.classList.toggle('fx-on', docP > 0.3); });
    if (RED) return;
    vis.forEach(function (el) {
      var p = prg(el), f = el.dataset.fx;
      if (/img-parallax/.test(f)) { var sp = +(el.dataset.speed || (FINE ? 0.12 : 0.07)); el.style.transform = 'translate3d(0,' + ((p - 0.5) * -200 * sp).toFixed(1) + 'px,0) scale(' + (1 + sp) + ')'; }
      if (/img-zoom-on-scroll/.test(f)) el.style.transform = 'scale(' + (1.18 - Math.min(1, p * 1.6) * 0.18).toFixed(4) + ')';
      if (/scroll-svg-path|text-scroll-scale|text-outline-fill|section-divider-anim/.test(f)) el.style.setProperty('--fx-p', Math.min(1, p * 1.7).toFixed(4));
      if (/hero-parallax-layers/.test(f)) el.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)';
      if (/scroll-velocity-skew/.test(f)) el.style.transform = 'skewY(' + Math.max(-4, Math.min(4, vel * 0.12)).toFixed(2) + 'deg)';
    });
    if (Math.abs(vel) > 0.3) req();
  }
  function req() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  W.addEventListener('scroll', req, { passive: true }); W.addEventListener('resize', req); req();

  /* Kopf verschwindet beim Runterscrollen */
  $$('nav-hide-on-scroll').forEach(function (el) { var ly = 0; W.addEventListener('scroll', function () { var y = W.scrollY; el.classList.toggle('fx-hide', y > ly && y > 400); ly = y; }, { passive: true }); });
  /* Aktive Navigation */
  var navs = $$('nav-active-indicator');
  if (navs.length) { var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) navs.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
    navs.forEach(function (a) { var t = D.querySelector(a.getAttribute('href')); if (t) so.observe(t); }); }
  /* Nach oben */
  $$('back-to-top').forEach(function (b) { b.addEventListener('click', function () { W.scrollTo({ top: 0, behavior: RED ? 'auto' : 'smooth' }); }); });

  /* Zeiger-Effekte (nur Maus) */
  if (FINE && !RED) {
    $$('cursor-magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    $$('card-tilt').concat($$('img-tilt-3d')).forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateZ(0)'; });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    $$('img-spotlight').concat($$('cursor-glow-bg')).forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--fx-x', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); c.style.setProperty('--fx-y', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
    });
    $$('cursor-custom').forEach(function (cur) {
      var x = 0, y = 0, cx = 0, cy = 0;
      W.addEventListener('pointermove', function (e) { x = e.clientX; y = e.clientY; }, { passive: true });
      (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; requestAnimationFrame(loop); })();
      D.addEventListener('pointerover', function (e) { cur.classList.toggle('big', !!e.target.closest('a,button,[data-fx~="card-flip"],input,select,textarea,.ba')); });
    });
  }
  /* Klick-Welle + Vibration */
  $$('btn-ripple').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, k = D.createElement('span'); k.className = 'fx-rip'; k.style.width = k.style.height = s + 'px'; k.style.left = (e.clientX - r.left - s / 2) + 'px'; k.style.top = (e.clientY - r.top - s / 2) + 'px'; b.appendChild(k); setTimeout(function () { k.remove(); }, 750); });
  });
  $$('haptic-mobile').forEach(function (b) { b.addEventListener('click', function () { if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} }); });
  /* Karten umdrehen */
  $$('card-flip').forEach(function (c) {
    c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button');
    function t() { c.classList.toggle('flip'); }
    c.addEventListener('click', function (e) { if (!e.target.closest('a')) t(); }); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
  });
  /* Akkordeon weich */
  $$('accordion-smooth').forEach(function (d) {
    var s = d.querySelector('summary'), b = d.querySelector('.fx-acc-body'); if (!s || !b) return;
    s.addEventListener('click', function (e) {
      e.preventDefault(); if (RED) { d.open = !d.open; return; }
      if (d.open) { b.style.height = b.scrollHeight + 'px'; requestAnimationFrame(function () { b.style.height = '0px'; }); setTimeout(function () { d.open = false; b.style.height = ''; }, 500); }
      else { d.open = true; var h = b.scrollHeight; b.style.height = '0px'; requestAnimationFrame(function () { b.style.height = h + 'px'; }); setTimeout(function () { b.style.height = ''; }, 520); }
    });
  });
  /* Reiter mit gleitender Markierung */
  $$('tabs-animated').forEach(function (t) {
    var ind = D.createElement('span'); ind.className = 'fx-ind'; t.insertBefore(ind, t.firstChild);
    function place() { var a = t.querySelector('[aria-selected="true"]'); if (!a) return; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = 'translateX(' + a.offsetLeft + 'px)'; }
    t.addEventListener('click', function () { setTimeout(place, 0); }); W.addEventListener('resize', place); place();
  });
  /* Ziehbares Karussell (Maus) */
  if (FINE) $$('drag-carousel').forEach(function (c) {
    var down = false, sx = 0, sl = 0, v = 0, lx = 0;
    c.style.cursor = 'grab';
    c.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = c.scrollLeft; lx = e.clientX; c.style.cursor = 'grabbing'; c.style.scrollSnapType = 'none'; });
    W.addEventListener('pointermove', function (e) { if (!down) return; c.scrollLeft = sl - (e.clientX - sx); v = e.clientX - lx; lx = e.clientX; });
    W.addEventListener('pointerup', function () { if (!down) return; down = false; c.style.cursor = 'grab'; (function glide() { if (Math.abs(v) < 0.5) { c.style.scrollSnapType = ''; return; } c.scrollLeft -= v; v *= 0.92; requestAnimationFrame(glide); })(); });
  });
  /* Bildansicht */
  var lbs = $$('img-lightbox');
  if (lbs.length) {
    var box = D.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.92);display:none;align-items:center;justify-content:center;padding:4vw;cursor:zoom-out;opacity:0;transition:opacity .35s';
    var im = D.createElement('img'); im.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;transform:scale(.94);transition:transform .45s cubic-bezier(.2,.8,.2,1)'; im.alt = '';
    box.appendChild(im); D.body.appendChild(box);
    function close() { box.style.opacity = 0; im.style.transform = 'scale(.94)'; setTimeout(function () { box.style.display = 'none'; }, 350); }
    box.addEventListener('click', close); D.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    lbs.forEach(function (el) {
      el.style.cursor = 'zoom-in';
      el.addEventListener('click', function () { var i = el.querySelector('img'); if (!i) return; im.src = i.currentSrc || i.src; im.alt = i.alt; box.style.display = 'flex'; requestAnimationFrame(function () { box.style.opacity = 1; im.style.transform = 'none'; }); });
    });
  }
  /* Seitenübergang bei Anker-Sprüngen */
  if ($$('page-transition').length && !RED) {
    var wipe = D.createElement('div'); wipe.className = 'fx-wipe'; D.body.appendChild(wipe);
    $$('page-transition').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (!id || id[0] !== '#' || id.length < 2) return; var t = D.querySelector(id); if (!t) return;
        e.preventDefault(); wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
        setTimeout(function () { t.scrollIntoView({ behavior: 'auto' }); history.replaceState(null, '', id); }, 320);
      });
    });
  }
  /* Partikel: weicher Nebel/Staub; mit data-origin="x,y" (0–1) strömen sie von einem Punkt (z. B. Spritzpistole) aus */
  $$('bg-particles').forEach(function (cv) {
    if (RED) return; var ctx = cv.getContext('2d'), ps = [], run = false, col = cv.dataset.color || '255,255,255', dpr = Math.min(2, W.devicePixelRatio || 1);
    var org = cv.dataset.origin ? cv.dataset.origin.split(',').map(Number) : null, dir = +(cv.dataset.dir || 0), oi = cv.dataset.originImg ? cv.dataset.originImg.split(',').map(Number) : null;
    function orgCalc() { if (!oi) return; var cw = cv.offsetWidth, ch = cv.offsetHeight, r = +(cv.dataset.ratio || 1), iw = 1, ih = 1 / r, sc = Math.max(cw / iw, ch / ih); org = [((cw - iw * sc) / 2 + oi[0] * iw * sc) / cw, ((ch - ih * sc) / 2 + oi[1] * ih * sc) / ch]; }
    function size() { cv.width = cv.offsetWidth * dpr; cv.height = cv.offsetHeight * dpr; orgCalc(); }
    size(); W.addEventListener('resize', size);
    function spawn(p) {
      if (org) { var a = dir + (Math.random() - 0.5) * 0.6, sp = 0.0016 + Math.random() * 0.003; p.x = org[0] + (Math.random() - 0.5) * 0.01; p.y = org[1] + (Math.random() - 0.5) * 0.01; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.life = 0; p.max = 60 + Math.random() * 90; p.r = 2 + Math.random() * 7; p.a = 0.22 + Math.random() * 0.3; }
      else { p.x = Math.random(); p.y = 1.05; p.vx = (Math.random() - 0.3) * 0.0008; p.vy = -Math.random() * 0.0009 - 0.0002; p.life = 0; p.max = 600; p.r = 1 + Math.random() * 2.4; p.a = 0.25 + Math.random() * 0.35; }
      return p;
    }
    for (var i = 0; i < (org ? 120 : 60); i++) { var p = spawn({}); p.life = Math.random() * p.max; if (!org) p.y = Math.random(); ps.push(p); }
    function draw() {
      if (!run) return; ctx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.life++; if (org) { p.vx *= 0.992; p.vy *= 0.992; p.r *= 1.006; }
        if (p.life > p.max || p.y < -0.1 || p.x > 1.1 || p.x < -0.1) spawn(p);
        var f = org ? Math.sin(Math.PI * p.life / p.max) : 1, R = p.r * dpr, x = p.x * cv.width, y = p.y * cv.height;
        var g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(' + col + ',' + (p.a * f).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    new IntersectionObserver(function (es) { run = es[0].isIntersecting; if (run) draw(); }).observe(cv);
  });
})();
