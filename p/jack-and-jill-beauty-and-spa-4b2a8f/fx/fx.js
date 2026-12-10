/* fx.js — Veranda Effekt-Bibliothek v1 (06.12.2026). Gehört zu fx.css. Anleitung + Beispiele: schaufenster.html
   Einbinden:  fx/fx.css als Stylesheet + fx/fx.js als Skript mit defer (Kopf-Schnipsel: schaufenster.html oben)
   Benutzen:   <h2 data-fx="text-split-lines">…</h2>   (mehrere Effekte: data-fx="img-parallax img-reveal-mask")
   Optionen:   data-fx-<name>="…" am selben Element (siehe schaufenster.html je Effekt).
   Ohne Abhängigkeiten. Lenis (weiches Scrollen) wird nur geladen, wenn data-fx="scroll-smooth" vorkommt (vendor/lenis.min.js).
   Startet nur die Effekte, die auf der Seite vorkommen. Handy: Hover → Sichtbarwerden/Antippen/Lagesensor.
   prefers-reduced-motion oder ?noanim → alles sofort sichtbar, nichts bewegt sich.
   Blöcke /*@fx id*\/ … /*@end*\/ nutzt zuschnitt.py (kopiert nur benutzte Effekte in die Demo). */
(function () {
  'use strict';
  if (window.FX) return;
  var D = document.documentElement, W = window;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]noanim/.test(location.search);
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MOB = matchMedia('(max-width: 700px)').matches;
  var LITE = !!(navigator.connection && navigator.connection.saveData);
  var SCRIPT = document.currentScript && document.currentScript.src || '';
  var BASE = SCRIPT ? SCRIPT.replace(/[^\/]*$/, '') : 'fx/';
  D.classList.add('fx-js', FINE ? 'fx-fine' : 'fx-touch');
  if (RM) D.classList.add('fx-rm');

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var mk = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  function opt(el, k, d) {
    var v = el.getAttribute('data-fx-' + k);
    if (v == null) return d;
    if (typeof d === 'number') { var n = parseFloat(v); return isNaN(n) ? d : n; }
    if (typeof d === 'boolean') return v !== 'false' && v !== '0';
    return v;
  }
  function media(el) { return /^(IMG|VIDEO|PICTURE|CANVAS)$/.test(el.tagName) ? el : el.querySelector('img,video,picture,canvas'); }

  /* --- Sichtbarkeit: ein IntersectionObserver je Rand-Einstellung --- */
  var IOS = {};
  function seen(el, cb, o) {
    o = o || {};
    var once = o.once !== false, margin = o.margin || '0px 0px -12% 0px', th = o.threshold || 0, key = margin + '|' + th;
    var io = IOS[key];
    if (!io) {
      var m = new Map();
      io = IOS[key] = { m: m, o: new IntersectionObserver(function (es) {
        es.forEach(function (e) { var l = m.get(e.target); if (l) l.slice().forEach(function (h) { h(e); }); });
      }, { rootMargin: margin, threshold: th }) };
    }
    var l = io.m.get(el);
    if (!l) { l = []; io.m.set(el, l); io.o.observe(el); }
    var h = function (e) {
      cb(e.isIntersecting, e);
      if (once && e.isIntersecting) { var i = l.indexOf(h); if (i > -1) l.splice(i, 1); if (!l.length) { io.o.unobserve(el); io.m.delete(el); } }
    };
    l.push(h);
  }
  function on(el, o) { if (RM) { el.classList.add('fx-on'); return; } seen(el, function (v) { if (v) el.classList.add('fx-on'); }, o); }
  function vis(el, margin) { seen(el, function (v) { el.classList.toggle('fx-vis', v); }, { once: false, margin: margin || '10% 0px 10% 0px' }); }
  function mid(el, cb) { seen(el, function (v) { el.classList.toggle('fx-mid', v); if (cb) cb(v); }, { once: false, margin: '-38% 0px -38% 0px' }); }

  /* --- Scroll-Fortschritt: eine rAF-Schleife für alle --- */
  var TRACK = [], VEL = [], ticking = false, lastY = W.scrollY, vel = 0, VH = innerHeight;
  function prog(el, fn, mode) {
    var t = { el: el, fn: fn, mode: mode || 'through', on: false };
    TRACK.push(t);
    seen(el, function (v) { t.on = v; if (v) req(); }, { once: false, margin: '30% 0px 30% 0px' });
    return t;
  }
  function frame() {
    ticking = false;
    var y = W.scrollY; vel = y - lastY; lastY = y;
    var act = [], i, t, r, p;
    for (i = 0; i < TRACK.length; i++) if (TRACK[i].on) act.push([TRACK[i], TRACK[i].el.getBoundingClientRect()]);
    for (i = 0; i < act.length; i++) {
      t = act[i][0]; r = act[i][1];
      if (t.mode === 'pin') p = clamp(-r.top / Math.max(1, r.height - VH));
      else if (t.mode === 'enter') p = clamp((VH - r.top) / (VH * 0.9));
      else if (t.mode === 'leave') p = clamp(-r.top / Math.max(1, r.height));
      else if (t.mode === 'center') p = clamp((VH * 0.85 - r.top) / (r.height + VH * 0.35));
      else p = clamp((VH - r.top) / (VH + r.height));
      t.fn(p, r, VH);
    }
    for (i = 0; i < VEL.length; i++) VEL[i](vel, y);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { VH = innerHeight; req(); });

  /* --- Maus --- */
  var PTR = { x: innerWidth / 2, y: innerHeight / 2 };
  if (FINE) addEventListener('pointermove', function (e) { PTR.x = e.clientX; PTR.y = e.clientY; }, { passive: true });

  /* --- Wörter / Buchstaben teilen (Kinder-Elemente wie <em>, <br> bleiben) --- */
  function split(el, by) {
    if (el.__fxSplit) return el.__fxSplit;
    var units = [], label = el.textContent.replace(/\s+/g, ' ').trim();
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var word = mk('span', 'fx-w');
            if (by === 'chars') {
              Array.from(w).forEach(function (c) { var m = mk('span', 'fx-m fxw'), u = mk('span', 'fx-u'); u.textContent = c; m.appendChild(u); word.appendChild(m); units.push(u); });
            } else { var m = mk('span', 'fx-m fxw'), u = mk('span', 'fx-u'); u.textContent = w; m.appendChild(u); word.appendChild(m); units.push(u); }
            frag.appendChild(word);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !/^(BR|SVG|IMG)$/i.test(n.tagName)) walk(n);
      });
    })(el);
    if (by === 'chars') { el.setAttribute('aria-label', label); $$('.fx-w', el).forEach(function (w) { w.setAttribute('aria-hidden', 'true'); }); }
    units.forEach(function (u, i) { u.style.setProperty('--fx-i', i); });
    el.__fxSplit = units; el.classList.add('fx-split'); el.setAttribute('data-fx-split', '1');   // fxw / data-fx-split = fx/lib-Namen (ältere Seiten-CSS)
    return units;
  }

  /* --- Öffnungszeiten in der Zeitzone des Betriebs (0 = Sonntag … 6 = Samstag) --- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nowIn(tz) {
    var p = {};
    new Intl.DateTimeFormat('en-AU', { timeZone: tz, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { d: DAYS.indexOf(p.weekday), hm: p.hour + ':' + p.minute };
  }
  function fmt12(s) { var a = s.split(':').map(Number); return (a[0] % 12 || 12) + (a[1] ? ':' + String(a[1]).padStart(2, '0') : '') + (a[0] < 12 ? ' am' : ' pm'); }
  function hoursOf(el) { try { return JSON.parse(el.getAttribute('data-fx-hours') || '{}'); } catch (e) { return {}; } }
  function status(tz, H) {
    var n = nowIn(tz), t = H[n.d], txt, open = false;
    if (t && n.hm >= t[0] && n.hm < t[1]) { open = true; txt = 'Open now · until ' + fmt12(t[1]); }
    else if (t && n.hm < t[0]) txt = 'Closed · opens ' + fmt12(t[0]) + ' today';
    else { var i = n.d, k = 0; do { i = (i + 1) % 7; k++; } while (!H[i] && k < 8); txt = H[i] ? 'Closed · opens ' + (k === 1 ? 'tomorrow' : DAYS[i].slice(0, 3)) + ' ' + fmt12(H[i][0]) : 'Closed'; }
    return { open: open, txt: txt, day: n.d };
  }

  /* --- Zahl hochzählen --- */
  function count(el, dur) {
    if (!el.getAttribute('data-fx-to') && el.getAttribute('data-to')) { el.setAttribute('data-fx-to', el.getAttribute('data-to')); if (el.getAttribute('data-suf')) el.setAttribute('data-fx-suffix', el.getAttribute('data-suf')); if (el.getAttribute('data-dec')) el.setAttribute('data-fx-to', (+el.getAttribute('data-to')).toFixed(+el.getAttribute('data-dec'))); }
    var src = el.getAttribute('data-fx-to') || el.textContent, m = src.match(/-?[\d,]*\.?\d+/);
    if (!m) return;
    var raw = m[0], to = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length, comma = raw.indexOf(',') > -1;
    var pre = el.textContent.slice(0, el.textContent.indexOf(raw)), post = el.textContent.slice(el.textContent.indexOf(raw) + raw.length);
    if (el.getAttribute('data-fx-to')) { pre = el.getAttribute('data-fx-prefix') || ''; post = el.getAttribute('data-fx-suffix') || ''; }
    var show = function (v) { var s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-AU', { minimumFractionDigits: dec, maximumFractionDigits: dec }); el.textContent = pre + s + post; };
    if (RM) { show(to); return; }
    show(to); if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block'; el.style.minWidth = el.getBoundingClientRect().width + 'px';
    var t0 = 0; dur = dur || 1800;   // bis zum Sichtbarwerden steht die echte Zahl da (nie „0.0“ als Bewertung)
    seen(el, function (v) {
      if (!v) return;
      show(0);
      requestAnimationFrame(function step(ts) { if (!t0) t0 = ts; var f = clamp((ts - t0) / dur); show(to * (1 - Math.pow(2, -10 * f))); if (f < 1) requestAnimationFrame(step); else show(to); });
    }, { margin: '0px 0px -4% 0px' });
  }

  /* --- Video: erst laden, wenn nah; nur im Bild spielen --- */
  function lazyVideo(v, src, opts) {
    opts = opts || {};
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    if (opts.loop !== false) v.loop = true;
    if (LITE || RM) { v.classList.add('fx-play'); return; }
    v.addEventListener('playing', function () { v.classList.add('fx-play'); }, { once: true });
    seen(v, function (inv) {
      if (inv) { if (!v.getAttribute('src') && src) { v.src = src; } if (!opts.noAuto) { var pr = v.play(); if (pr) pr.catch(function () {}); } }
      else if (v.getAttribute('src')) v.pause();
    }, { once: false, margin: opts.margin || '250px 0px' });
  }
  function vsrc(el) { return (MOB && el.getAttribute('data-fx-src-mobile')) || el.getAttribute('data-fx-src') || el.getAttribute('data-src'); }

  /* --- Gerätelage (Android ohne Frage, iOS erst nach Fingertipp auf einen Knopf) --- */
  var GYRO = { x: 0, y: 0, ok: false, subs: [] };
  function gyroStart() {
    if (GYRO.started) return; GYRO.started = true;
    addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      GYRO.ok = true; GYRO.x = clamp(e.gamma / 30, -1, 1); GYRO.y = clamp((e.beta - 45) / 30, -1, 1);
      GYRO.subs.forEach(function (f) { f(GYRO.x, GYRO.y); });
    }, { passive: true });
  }
  function gyro(fn, host) {
    GYRO.subs.push(fn);
    var DOE = W.DeviceOrientationEvent;
    if (!DOE) return;
    if (typeof DOE.requestPermission === 'function') {
      if (!host || host.__fxGyroBtn) return;
      var b = mk('button', 'fx-gyro-btn', '✦ Tilt to explore'); b.type = 'button'; host.__fxGyroBtn = b; host.appendChild(b);
      b.addEventListener('click', function () { DOE.requestPermission().then(function (s) { if (s === 'granted') gyroStart(); b.remove(); }).catch(function () { b.remove(); }); });
    } else gyroStart();
  }

  function stage(el) {
    var st = $(':scope>.fx-stage', el);
    if (!st) { st = mk('div', 'fx-stage'); while (el.firstChild) st.appendChild(el.firstChild); el.appendChild(st); }
    el.style.height = (RM ? 100 : opt(el, 'length', 260)) + 'vh';
    return st;
  }
  function stagger(el) { Array.prototype.slice.call(el.children).forEach(function (c, i) { c.style.setProperty('--fx-i', i); }); on(el); }
  function pathLen(svg) { $$('path,line,polyline,circle,rect,ellipse,polygon', svg).forEach(function (p, i) { p.setAttribute('pathLength', '1'); p.style.setProperty('--fx-i', i); }); }
  var REG = {}, ORDER = [];
  function def(ids, fn) { ids.split(' ').forEach(function (id) { REG[id] = fn; ORDER.push(id); }); }

  /* ============================ HERO & EINSTIEG ============================ */
  def('preloader-brand', function (el) {
    if (RM) { el.remove(); return; }
    if (!el.__fxSplit) split(el, 'chars');
    var t0 = performance.now(), done = function () {
      var wait = Math.max(0, 700 - (performance.now() - t0));
      setTimeout(function () { el.classList.add('fx-done'); D.classList.add('fx-loaded'); setTimeout(function () { el.remove(); }, 1000); }, wait);
    };
    if (document.readyState === 'complete') done(); else { addEventListener('load', done, { once: true }); setTimeout(done, 1100); }
  });

  def('hero-curtain', function (el) {
    if (RM) { el.classList.add('fx-go'); return; }
    var c = mk('i', 'fx-curtain', '<i></i><i></i>'); el.appendChild(c);
    var go = function () { requestAnimationFrame(function () { el.classList.add('fx-go'); }); setTimeout(function () { c.remove(); }, 1800); };
    setTimeout(go, $('[data-fx~="preloader-brand"]') ? 900 : 150);
  });

  def('hero-split-reveal', function (el) {
    split(el, opt(el, 'by', 'words'));
    if (RM) { el.classList.add('fx-on'); return; }
    var pre = $('[data-fx~="preloader-brand"]');
    setTimeout(function () { on(el, { margin: '0px' }); }, pre ? 850 : 120);
  });
  def('text-split-lines', function (el) {
    var u = split(el, 'words');
    var setLines = function () {
      var top = null, line = -1;
      u.forEach(function (s) { var t = s.parentNode.offsetTop; if (t !== top) { top = t; line++; } s.style.setProperty('--fx-i', line); });
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(setLines);
    setLines(); on(el);
  });





  def('hero-scroll-cue', function (el) {
    if (!el.querySelector('.fx-cue') && !el.children.length) el.appendChild(mk('span', 'fx-cue'));
    var hide = opt(el, 'hide', 80);
    if (hide > 0) VEL.push(function (v, y) { el.classList.toggle('fx-gone', y > hide); });
  });

  function liveHours(el, fn) { fn(); setInterval(fn, 30000); }
  def('hero-weather-time', function (el) {
    if (el.children.length && !el.hasAttribute('data-fx-tz')) return;
    var tz = opt(el, 'tz', 'Australia/Sydney'), place = opt(el, 'place', ''), H = hoursOf(el);
    el.innerHTML = '<span class="fx-dot"></span><span></span>';
    liveHours(el, function () {
      var time = new Intl.DateTimeFormat('en-AU', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()).replace(/\s?([ap])\.?m\.?/i, ' $1m');
      var s = Object.keys(H).length ? status(tz, H) : null;
      el.classList.toggle('fx-open', !!(s && s.open));
      el.lastChild.textContent = (place ? place + ' · ' : '') + time + (s ? ' · ' + (s.open ? 'Open now' : 'Closed') : '');
    });
  });
  def('open-now-badge', function (el) {
    if (!el.hasAttribute('data-fx-hours')) return;   // ohne Zeiten: Seite füllt den Text selbst
    var tz = opt(el, 'tz', 'Australia/Sydney'), H = hoursOf(el);
    el.innerHTML = '<span class="fx-dot"></span><span></span>';
    liveHours(el, function () { var s = status(tz, H); el.classList.toggle('fx-open', s.open); el.lastChild.textContent = s.txt; });
  });
  def('hours-live', function (el) {
    var tz = opt(el, 'tz', 'Australia/Sydney');
    liveHours(el, function () {
      var d = nowIn(tz).d;
      $$('[data-fx-day]', el).forEach(function (r) { r.classList.toggle('fx-today', +r.getAttribute('data-fx-day') === d); });
    });
  });

  /* ============================ TEXT ============================ */

  def('text-gradient-sweep', function (el) { vis(el); });

  def('text-outline-fill', function (el) { if (!RM) prog(el, function (p) { el.style.setProperty('--fx-p', clamp(p * 1.6 - 0.25).toFixed(3)); }, 'through'); });

  def('text-highlight-draw', function (el) { on(el, { margin: '0px 0px -25% 0px' }); });

  function marquee(el, speedDef) {
    var t = $(':scope>.fx-track', el);   // vorhandene Spur (fx/lib-Schreibweise) wird übernommen
    if (!t) { t = mk('div', 'fx-track'); while (el.firstChild) t.appendChild(el.firstChild); el.appendChild(t); }

    var orig = Array.prototype.slice.call(t.children), w = t.scrollWidth || 1, need = Math.max(2, Math.ceil((el.offsetWidth * 2) / w) + 1);
    var reps = need % 2 ? need + 1 : need;
    for (var r = 1; r < reps; r++) orig.forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
    init(t);   // Effekte in Original + Kopien starten (z. B. Sterne in Bewertungen)
    var dur = (t.scrollWidth / 2) / opt(el, 'speed', speedDef);
    t.style.setProperty('--fx-mq', dur.toFixed(1) + 's');
    vis(el);
  }
  def('text-marquee', function (el) { marquee(el, 70); });
  def('reviews-marquee', function (el) { marquee(el, 40); });

  def('text-rotator', function (el) {
    var k = Array.prototype.slice.call(el.children);
    if (el.getAttribute('data-words')) { el.textContent = el.getAttribute('data-words'); k = []; }
    if (!k.length) { k = el.textContent.split('|').map(function (s) { var x = mk('span'); x.textContent = s.trim(); return x; }); el.textContent = ''; k.forEach(function (x) { el.appendChild(x); }); }
    var i = 0; k[0].classList.add('fx-a');
    if (RM || k.length < 2) return;
    var every = opt(el, 'every', 2.4) * 1000, timer = 0;
    var next = function () { var a = k[i]; i = (i + 1) % k.length; a.classList.remove('fx-a'); a.classList.add('fx-out'); setTimeout(function () { a.classList.remove('fx-out'); }, 800); k[i].classList.add('fx-a'); };
    seen(el, function (v) { clearInterval(timer); if (v) timer = setInterval(next, every); }, { once: false, margin: '0px' });
  });



  def('text-scroll-scale', function (el) {
    if (RM) return;
    var from = opt(el, 'from', 0.55), x = opt(el, 'x', -8);
    prog(el, function (p) { var e = 1 - Math.pow(1 - p, 2); el.style.transform = 'translate3d(' + ((1 - e) * x).toFixed(2) + '%,0,0) scale(' + lerp(from, 1, e).toFixed(4) + ')'; }, 'center');
  });

  def('text-blur-in', function (el) { on(el); });


  /* ============================ BILDER & MEDIEN ============================ */
  def('img-reveal-mask', function (el) { on(el, { margin: '0px 0px -15% 0px' }); });

  def('img-parallax', function (el) {
    var m = media(el); if (!m || RM) return;
    var sp = opt(el, 'speed', 0.18), self = m === el;
    if (!self) m.style.transform = 'scale(' + (1 + sp * 1.4).toFixed(3) + ')';
    prog(el, function (p) { var y = (p - 0.5) * sp * 100; m.style.transform = (self ? '' : 'scale(' + (1 + sp * 1.4).toFixed(3) + ') ') + 'translate3d(0,' + y.toFixed(2) + '%,0)'; });
  });
  def('img-zoom-on-scroll', function (el) {
    var m = media(el); if (!m || RM) return;
    var a = opt(el, 'from', 1), b = opt(el, 'to', 1.22);
    prog(el, function (p) { m.style.transform = 'scale(' + lerp(a, b, p).toFixed(4) + ')'; });
  });

  def('img-hover-zoom', function (el) { if (!FINE) mid(el); });



  def('img-clip-shape', function (el) { on(el, { margin: '0px 0px -18% 0px' }); });


  def('img-lightbox', function (el) {
    var imgs = $$('img', el); if (!imgs.length) return;
    var src = function (im) { var a = im.closest('a'); return im.getAttribute('data-fx-full') || (a && a.getAttribute('href')) || im.currentSrc || im.src; };
    var box, big, cnt, i = 0, x0 = null, prevFocus;
    var show = function (j) { i = (j + imgs.length) % imgs.length; big.style.opacity = 0; var u = src(imgs[i]); setTimeout(function () { big.src = u; big.alt = imgs[i].alt || ''; big.onload = function () { big.style.opacity = 1; }; }, 120); cnt.textContent = (i + 1) + ' / ' + imgs.length; };
    var close = function () { box.classList.remove('fx-open'); D.classList.remove('fx-lock'); setTimeout(function () { box.remove(); box = null; }, 450); removeEventListener('keydown', key); if (prevFocus) prevFocus.focus(); };
    var key = function (e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1); };
    var open = function (j, from) {
      prevFocus = document.activeElement;
      box = mk('div', 'fx-lb', '<img alt=""><button class="fx-x" aria-label="Close">×</button><button class="fx-p" aria-label="Previous">‹</button><button class="fx-n" aria-label="Next">›</button><div class="fx-cnt"></div>');
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      big = box.firstChild; cnt = $('.fx-cnt', box);
      document.body.appendChild(box); D.classList.add('fx-lock');
      big.src = src(imgs[j]); i = j; cnt.textContent = (i + 1) + ' / ' + imgs.length;
      if (from && !RM) { var r = from.getBoundingClientRect(); big.style.transform = 'translate(' + (r.left + r.width / 2 - innerWidth / 2) + 'px,' + (r.top + r.height / 2 - innerHeight / 2) + 'px) scale(' + Math.max(0.2, r.width / Math.min(innerWidth * 0.92, 1400)).toFixed(3) + ')'; }
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('fx-open'); big.style.transform = ''; }); });
      $('.fx-x', box).onclick = close; $('.fx-p', box).onclick = function () { show(i - 1); }; $('.fx-n', box).onclick = function () { show(i + 1); };
      box.addEventListener('click', function (e) { if (e.target === box) close(); });
      box.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
      box.addEventListener('pointerup', function (e) { if (x0 != null && Math.abs(e.clientX - x0) > 50) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
      addEventListener('keydown', key); $('.fx-x', box).focus();
    };
    imgs.forEach(function (im, j) {
      var a = im.closest('a'), t = a || im;
      if (!a) { im.tabIndex = 0; im.setAttribute('role', 'button'); }
      t.addEventListener('click', function (e) { e.preventDefault(); open(j, im); });
      im.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(j, im); });
    });
  });




  function tilt(el, max) {
    if (RM) return;
    var g = mk('span', 'fx-glare'); el.appendChild(g);
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    var paint = function () {
      cx = lerp(cx, tx, 0.1); cy = lerp(cy, ty, 0.1);
      el.style.transform = 'perspective(900px) rotateX(' + (-cy * max).toFixed(2) + 'deg) rotateY(' + (cx * max).toFixed(2) + 'deg)';
      g.style.setProperty('--fx-gx', (50 + cx * 60).toFixed(1) + '%'); g.style.setProperty('--fx-gy', (50 + cy * 60).toFixed(1) + '%');
      run = Math.abs(cx - tx) > 0.002 || Math.abs(cy - ty) > 0.002; if (run) requestAnimationFrame(paint);
    };
    var kick = function () { if (!run) { run = true; requestAnimationFrame(paint); } };
    if (FINE) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; g.style.setProperty('--fx-go', 1); kick(); });
      el.addEventListener('pointerleave', function () { tx = ty = 0; g.style.setProperty('--fx-go', 0); kick(); });
    } else {
      var usingGyro = false;
      gyro(function (x, y) { usingGyro = true; tx = x * 0.5; ty = y * 0.5; g.style.setProperty('--fx-go', 0.8); kick(); });
      prog(el, function (p) { if (usingGyro) return; ty = (p - 0.5) * 0.8; tx = 0; g.style.setProperty('--fx-go', 0.6); kick(); });
    }
  }
  def('img-tilt-3d', function (el) { tilt(el, opt(el, 'max', 10)); });
  def('card-tilt', function (el) { tilt(el, opt(el, 'max', 7)); });


  def('hero-video-loop', function (el) {
    var v = el.tagName === 'VIDEO' ? el : $('video', el);
    if (!v) { v = mk('video'); v.setAttribute('aria-hidden', 'true'); el.appendChild(v); }
    var src = vsrc(el) || vsrc(v);
    if (LITE || RM || !src) return;
    var start = function () { setTimeout(function () { lazyVideo(v, src, { margin: '0px' }); }, 300); };
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  });
  def('video-inline-clips', function (el) { var v = el.tagName === 'VIDEO' ? el : $('video', el); if (v) lazyVideo(v, vsrc(el) || vsrc(v)); });
  def('video-hover-play', function (el) {
    var v = $('video', el); if (!v) { v = mk('video'); v.setAttribute('aria-hidden', 'true'); el.appendChild(v); }
    var src = vsrc(el) || vsrc(v); if (!src || LITE || RM) return;
    v.muted = true; v.playsInline = true; v.loop = true; v.preload = 'none'; v.setAttribute('playsinline', '');
    var play = function () { if (!v.getAttribute('src')) v.src = src; var p = v.play(); if (p) p.catch(function () {}); el.classList.add('fx-playing'); v.classList.add('fx-play'); };
    var stop = function () { v.pause(); el.classList.remove('fx-playing'); v.classList.remove('fx-play'); };
    if (FINE) { el.addEventListener('pointerenter', play); el.addEventListener('pointerleave', stop); el.addEventListener('focusin', play); el.addEventListener('focusout', stop); }
    else seen(el, function (iv) { iv ? play() : stop(); }, { once: false, margin: '-25% 0px -25% 0px' });
  });


  def('img-spotlight', function (el) {
    var im = $('img', el); if (!im) return;
    var l = mk('div', 'fx-light'); l.appendChild(im.cloneNode(true)); l.firstChild.alt = ''; l.setAttribute('aria-hidden', 'true'); el.appendChild(l);
    if (!FINE || RM) return;
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); l.style.setProperty('--fx-x', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); l.style.setProperty('--fx-y', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
    el.addEventListener('pointerleave', function () { el.classList.add('fx-auto'); });
    el.addEventListener('pointerenter', function () { el.classList.remove('fx-auto'); });
    el.classList.add('fx-auto');
  });
  def('cursor-glow-bg', function (el) {
    var g = mk('span', 'fx-glow'); el.insertBefore(g, el.firstChild);
    if (!FINE || RM) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    var paint = function () { cx = lerp(cx, tx, 0.12); cy = lerp(cy, ty, 0.12); g.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; run = Math.abs(cx - tx) + Math.abs(cy - ty) > 0.5; if (run) requestAnimationFrame(paint); };
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!run) { run = true; requestAnimationFrame(paint); } });
    var r0 = el.getBoundingClientRect(); tx = cx = r0.width / 2; ty = cy = r0.height / 2; g.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
  });


  /* ============================ SCROLL & ÜBERGÄNGE ============================ */
  function goTo(t, o) {
    o = o || {};
    if (W.FX && W.FX.lenis) W.FX.lenis.scrollTo(t, { offset: o.offset || 0, immediate: !!o.immediate, duration: 1.4 });
    else if (typeof t === 'number') scrollTo({ top: t, behavior: o.immediate || RM ? 'auto' : 'smooth' });
    else t.scrollIntoView({ behavior: o.immediate || RM ? 'auto' : 'smooth' });
  }


  def('scroll-progress-bar', function (el) {
    VEL.push(function (v, y) { var h = D.scrollHeight - innerHeight; el.style.transform = 'scaleX(' + (h > 0 ? clamp(y / h) : 0).toFixed(4) + ')'; });
    req();
  });



  def('scroll-stagger-cards', stagger);
  def('instagram-grid', function (el) {
    stagger(el);
    if (FINE || RM) return;
    var k = Array.prototype.slice.call(el.children), t = 0;
    seen(el, function (v) { clearInterval(t); if (v) t = setInterval(function () { var c = k[(Math.random() * k.length) | 0]; c.classList.remove('fx-shine'); void c.offsetWidth; c.classList.add('fx-shine'); }, 1800); }, { once: false, margin: '0px' });
  });


  def('scroll-timeline-draw', function (el) {
    var items = $$(':scope>li,:scope>[data-fx-item]', el), line = mk('span', 'fx-line', '<i></i>'); el.insertBefore(line, el.firstChild);
    if (RM) { line.style.setProperty('--fx-p', 1); items.forEach(function (i) { i.classList.add('fx-on'); }); return; }
    prog(el, function (p, r, vh) {
      var reach = clamp((vh * 0.6 - r.top) / r.height); line.style.setProperty('--fx-p', reach.toFixed(4));
      items.forEach(function (it) { it.classList.toggle('fx-on', (it.offsetTop + 10) / el.offsetHeight <= reach + 0.001); });
    }, 'through');
  });



  def('scroll-sticky-stack', function (el) {
    var k = Array.prototype.slice.call(el.children); k.forEach(function (c, i) { c.style.setProperty('--fx-i', i); c.style.zIndex = i + 1; });
    if (RM) return;
    k.forEach(function (c, i) {
      var n = k[i + 1]; if (!n) return;
      prog(n, function (p, r, vh) { var d = clamp(1 - (r.top - vh * 0.12) / (vh * 0.8)); c.style.transform = 'scale(' + (1 - d * 0.07).toFixed(4) + ')'; c.style.setProperty('--fx-d', d.toFixed(3)); }, 'through');
    });
  });



  def('section-divider-anim', function (el) {
    var shape = opt(el, 'shape', 'wave'), d;
    if (shape === 'zigzag') d = 'M0 60 L50 20 L100 60 L150 20 L200 60 L250 20 L300 60 L350 20 L400 60 L450 20 L500 60 L550 20 L600 60 L650 20 L700 60 L750 20 L800 60 V100 H0Z';
    else if (shape === 'slant') d = 'M0 100 L400 20 L800 100Z';
    else d = 'M0 50 C100 10 100 90 200 50 C300 10 300 90 400 50 C500 10 500 90 600 50 C700 10 700 90 800 50 V100 H0Z';
    el.setAttribute('aria-hidden', 'true');
    if (el.children.length || (el.className && !el.hasAttribute('data-fx-shape'))) { el.classList.add('fx-own'); vis(el); on(el, { margin: '0px' }); return; }   // eigener Trenner der Seite: nur Sichtbar-Klassen
    el.innerHTML = '<svg viewBox="0 0 800 100" preserveAspectRatio="none"><path fill="currentColor" d="' + d + '"/></svg>';
    if (shape === 'slant') el.firstChild.style.animation = 'none';
    vis(el); on(el, { margin: '0px' });
  });

  /* ============================ INTERAKTION & CURSOR ============================ */
  def('cursor-custom', function (el) {
    if (RM) return;
    if (!FINE) {   // Handy: kleiner Ring beim Antippen
      addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') return; var t = mk('span', 'fx-tap'); t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 650); }, { passive: true });
      return;
    }
    if (document.querySelector('.fx-cur')) return;
    var mine = el !== document.body && el !== D && !el.children.length;   // fx/lib-Schreibweise: leeres div = Cursor
    var c = mine ? el : mk('div'), d = mk('div', 'fx-cur-dot fx-hide'); c.classList.add('fx-cur', 'fx-hide'); if (!mine) document.body.appendChild(c); document.body.appendChild(d);
    D.classList.add('fx-cur-on');
    var x = PTR.x, y = PTR.y, run = false;
    var paint = function () { x = lerp(x, PTR.x, 0.2); y = lerp(y, PTR.y, 0.2); c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; d.style.transform = 'translate3d(' + PTR.x + 'px,' + PTR.y + 'px,0)'; run = Math.abs(x - PTR.x) + Math.abs(y - PTR.y) > 0.3; if (run) requestAnimationFrame(paint); };
    addEventListener('pointermove', function (e) {
      c.classList.remove('fx-hide'); d.classList.remove('fx-hide');
      var t = e.target.closest ? e.target.closest('[data-fx-cursor],a,button,[role=button],input[type=range],label') : null;
      var lab = t && t.getAttribute('data-fx-cursor');
      c.classList.toggle('fx-lab', !!lab); c.classList.toggle('fx-hov', !!t && !lab); c.classList.toggle('big', !!t); c.textContent = lab || '';
      if (!run) { run = true; requestAnimationFrame(paint); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { c.classList.add('fx-hide'); d.classList.add('fx-hide'); });
    addEventListener('pointerdown', function () { c.classList.add('fx-down'); });
    addEventListener('pointerup', function () { c.classList.remove('fx-down'); });
  });

  def('cursor-magnetic', function (el) {
    if (!FINE || RM) return;
    var s = opt(el, 'strength', 0.3), tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    var paint = function () { cx = lerp(cx, tx, 0.15); cy = lerp(cy, ty, 0.15); el.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)'; run = Math.abs(cx - tx) + Math.abs(cy - ty) > 0.1; if (run) requestAnimationFrame(paint); };
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * s; ty = (e.clientY - r.top - r.height / 2) * s * 1.2; if (!run) { run = true; requestAnimationFrame(paint); } });
    el.addEventListener('pointerleave', function () { tx = ty = 0; if (!run) { run = true; requestAnimationFrame(paint); } });
  });

  def('btn-fill-sweep', function (el) {
    if (FINE) el.addEventListener('pointerenter', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--fx-ox', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--fx-oy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
    else on(el, { margin: '0px 0px -20% 0px' });
  });

  def('btn-ripple', function (el) {
    el.addEventListener('pointerdown', function (e) {
      if (RM) return; var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, w = mk('span', 'fx-ripple');
      w.style.width = w.style.height = s + 'px'; w.style.left = (e.clientX - r.left - s / 2) + 'px'; w.style.top = (e.clientY - r.top - s / 2) + 'px';
      el.appendChild(w); setTimeout(function () { w.remove(); }, 750);
    });
  });

  def('haptic-mobile', function (el) { el.addEventListener('click', function () { if (navigator.vibrate) try { navigator.vibrate(opt(el, 'ms', 12)); } catch (e) {} }); });



  function accordion(el, single) {
    (el.tagName === 'DETAILS' ? [el] : $$('details', el)).forEach(function (d) {
      var s = $('summary', d); if (!s || d.__fxAcc) return; d.__fxAcc = 1;
      s.addEventListener('click', function (e) {
        if (RM || !d.animate) return; e.preventDefault();
        if (d.__a) d.__a.cancel();
        var h0 = d.offsetHeight;
        if (!d.open) {
          if (single) $$('details[open]', el).forEach(function (o) { if (o !== d) $('summary', o).click(); });
          d.open = true; var h1 = d.offsetHeight;
          d.__a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } else {
          var h2 = s.offsetHeight;
          d.__a = d.animate({ height: [h0 + 'px', h2 + 'px'] }, { duration: 420, easing: 'cubic-bezier(.65,0,.35,1)' });
          d.__a.onfinish = function () { d.open = false; };
        }
        d.__a.oncancel = function () { d.__a = null; };
      });
    });
  }
  def('accordion-smooth', function (el) { accordion(el, opt(el, 'single', false)); });
  def('faq-search', function (el) {
    accordion(el, false);
    var inp = $('input[type=search],input[data-fx-search]', el); if (!inp) return;
    var items = $$('details', el), none = mk('p', 'fx-none', opt(el, 'empty', 'No match — just call us, we are happy to help.')); none.hidden = true;
    items.length && items[items.length - 1].parentNode.appendChild(none);
    items.forEach(function (d) { d.__html = d.innerHTML; });
    var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    inp.addEventListener('input', function () {
      var q = inp.value.trim(), re = q.length > 1 ? new RegExp('(' + esc(q) + ')', 'ig') : null, hits = 0;
      items.forEach(function (d) {
        var hit = !re || re.test(d.textContent); re && (re.lastIndex = 0);
        d.classList.toggle('fx-hid', !hit); if (hit) hits++;
        d.innerHTML = d.__html;
        if (re && hit) { var tw = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), ns = []; while (tw.nextNode()) ns.push(tw.currentNode);
          ns.forEach(function (n) { if (!re.test(n.nodeValue)) { re.lastIndex = 0; return; } re.lastIndex = 0; var sp = mk('span'); sp.innerHTML = n.nodeValue.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }).replace(re, '<mark>$1</mark>'); n.parentNode.replaceChild(sp, n); });
          if (q.length > 2) d.open = true; }
      });
      accordion(el, false);
      none.hidden = hits > 0;
    });
  });




  def('menu-fullscreen', function (el) {
    var menu = $(opt(el, 'target', '#menu')); if (!menu) return;
    menu.classList.add('fx-menu'); menu.setAttribute('aria-hidden', 'true');
    $$('a', menu).forEach(function (a, i) { a.style.setProperty('--fx-i', i); a.tabIndex = -1; });
    var x = mk('button', 'fx-menu-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close menu'); menu.appendChild(x);
    if (!el.querySelector('.fx-burger')) el.appendChild(mk('span', 'fx-burger', '<i></i><i></i><i></i>'));
    el.setAttribute('aria-expanded', 'false'); el.setAttribute('aria-controls', menu.id || (menu.id = 'fxmenu'));
    var set = function (o) {
      if (o) { var r = el.getBoundingClientRect(); menu.style.setProperty('--fx-mx', ((r.left + r.width / 2) / innerWidth * 100).toFixed(1) + '%'); menu.style.setProperty('--fx-my', ((r.top + r.height / 2) / innerHeight * 100).toFixed(1) + '%'); }
      menu.classList.toggle('fx-open', o); D.classList.toggle('fx-lock', o); menu.setAttribute('aria-hidden', o ? 'false' : 'true'); el.setAttribute('aria-expanded', o ? 'true' : 'false');
      $$('a', menu).forEach(function (a) { a.tabIndex = o ? 0 : -1; });
      if (W.FX.lenis) o ? W.FX.lenis.stop() : W.FX.lenis.start();
      if (o) setTimeout(function () { var a = $('a', menu); a && a.focus({ preventScroll: true }); }, 300); else el.focus({ preventScroll: true });
    };
    el.addEventListener('click', function () { set(!menu.classList.contains('fx-open')); });
    x.addEventListener('click', function () { set(false); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('fx-open')) set(false); });
  });

  def('nav-hide-on-scroll', function (el) {
    var acc = 0;
    VEL.push(function (v, y) {
      el.classList.toggle('fx-solid', y > 40);
      if (y < 120 || D.classList.contains('fx-lock')) { el.classList.remove('fx-hide'); acc = 0; return; }
      acc = (v > 0) === (acc > 0) ? acc + v : v;
      if (acc > 30) el.classList.add('fx-hide'); else if (acc < -20) el.classList.remove('fx-hide');
    });
    req();
  });

  def('nav-active-indicator', function (el) {
    if (el.tagName === 'A') {   // fx/lib-Schreibweise: Effekt am einzelnen Link
      var tg = el.getAttribute('href') && el.getAttribute('href').length > 1 && document.getElementById(el.getAttribute('href').slice(1));
      if (tg) seen(tg, function (v) { el.classList.toggle('fx-a', v); el.classList.toggle('on', v); }, { once: false, margin: '-45% 0px -50% 0px' });
      return;
    }
    var links = $$('a[href^="#"]', el).filter(function (a) { return a.getAttribute('href').length > 1 && document.getElementById(a.getAttribute('href').slice(1)); });
    if (!links.length) return;
    var bar = mk('span', 'fx-nai'); el.appendChild(bar);
    var setA = function (a) { links.forEach(function (l) { l.classList.toggle('fx-a', l === a); if (l === a) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
      var r = a.getBoundingClientRect(), p = el.getBoundingClientRect(); bar.style.width = r.width + 'px'; bar.style.transform = 'translateX(' + (r.left - p.left) + 'px)'; };
    links.forEach(function (a) { seen(document.getElementById(a.getAttribute('href').slice(1)), function (v) { if (v) setA(a); }, { once: false, margin: '-45% 0px -50% 0px' }); });
  });



  /* ============================ VERTRAUEN & INHALT ============================ */
  def('reviews-carousel', function (el) {
    var tr = $(':scope>.fx-rc', el); if (!tr) { tr = mk('div', 'fx-rc'); while (el.firstChild) tr.appendChild(el.firstChild); el.appendChild(tr); }
    var k = Array.prototype.slice.call(tr.children), n = k.length, i = 0, timer = 0, every = opt(el, 'every', 6);
    if (n < 2) return;
    var dots = mk('div', 'fx-rc-dots'); dots.style.setProperty('--fx-every', every + 's');
    k.forEach(function (_, j) { var b = mk('button'); b.type = 'button'; b.setAttribute('aria-label', 'Review ' + (j + 1)); b.onclick = function () { go(j); restart(); }; dots.appendChild(b); });
    el.parentNode.insertBefore(dots, el.nextSibling);
    var db = Array.prototype.slice.call(dots.children);
    var go = function (j) { i = (j + n) % n; tr.style.transform = 'translate3d(' + (-i * 100) + '%,0,0)'; k.forEach(function (c, q) { c.classList.toggle('fx-a', q === i); c.setAttribute('aria-hidden', q === i ? 'false' : 'true'); }); db.forEach(function (b, q) { b.classList.remove('fx-a'); if (q === i) { void b.offsetWidth; b.classList.add('fx-a'); } });
      $$('[data-fx~="rating-stars-fill"]', k[i]).forEach(function (s) { if (s.__fxRun) s.__fxRun(); }); };
    var restart = function () { clearInterval(timer); if (!RM && !el.__paused) timer = setInterval(function () { go(i + 1); }, every * 1000); };
    go(0);
    seen(el, function (v) { el.__paused = !v; dots.classList.toggle('fx-paused', !v); restart(); }, { once: false, margin: '0px' });
    if (FINE) { el.addEventListener('pointerenter', function () { el.__paused = true; dots.classList.add('fx-paused'); clearInterval(timer); }); el.addEventListener('pointerleave', function () { el.__paused = false; dots.classList.remove('fx-paused'); restart(); }); }
    var x0 = null; el.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); el.addEventListener('pointerup', function (e) { if (x0 != null && Math.abs(e.clientX - x0) > 40) { go(i + (e.clientX < x0 ? 1 : -1)); restart(); } x0 = null; });
  });

  def('rating-stars-fill', function (el) {
    var r = opt(el, 'rating', parseFloat(el.getAttribute('data-rating')) || parseFloat(el.textContent) || 5), label = el.textContent.trim();
    if (r < 4) { el.hidden = true; el.setAttribute('aria-hidden', 'true'); if (W.console) console.warn('[fx] rating-stars-fill: Bewertung ' + r + ' < 4,0 wird nicht gezeigt (Bau-Regel)'); return; }
    if (el.children.length && !el.querySelector('.fx-stars')) { el.style.setProperty('--fx-sf', (r / 5 * 100).toFixed(1) + '%'); el.style.setProperty('--fx-p', (r / 5).toFixed(3)); return; }   // eigene Sterne der Seite
    el.innerHTML = '<span class="fx-stars" role="img" aria-label="' + r + ' out of 5 stars"><span></span><span></span></span>' + (label ? '<span>' + label + '</span>' : '');
    var s = $('.fx-stars', el), fill = function () { s.style.setProperty('--fx-sf', (r / 5 * 100).toFixed(1) + '%'); };
    el.__fxRun = function () { if (RM) return fill(); s.style.setProperty('--fx-sf', '0%'); void s.offsetWidth; requestAnimationFrame(fill); };
    if (RM) fill(); else seen(el, function (v) { if (v) fill(); });
  });

  def('map-animated', function (el) {
    el.appendChild(mk('span', 'fx-pulse'));
    var src = opt(el, 'src', '');
    if (src) seen(el, function (v) { if (!v) return; var f = mk('iframe'); f.src = src; f.loading = 'lazy'; f.title = opt(el, 'title', 'Map'); f.referrerPolicy = 'no-referrer-when-downgrade'; el.insertBefore(f, el.firstChild); }, { margin: '400px 0px' });
    on(el, { margin: '0px 0px -25% 0px' });
  });



  def('booking-widget', function (el) {
    var steps = $$('[data-fx-step]', el), n = steps.length, i = 0; if (!n) return;
    var bar = mk('div', 'fx-bw-bar', '<i></i>'), lab = mk('div', 'fx-bw-n'); el.insertBefore(lab, el.firstChild); el.insertBefore(bar, el.firstChild);
    var show = function (j) { i = clamp(j, 0, n - 1); steps.forEach(function (s, k) { s.hidden = k !== i; }); bar.style.setProperty('--fx-p', ((i + 1) / n).toFixed(3)); lab.textContent = 'Step ' + (i + 1) + ' of ' + n + (steps[i].getAttribute('data-fx-step') ? ' · ' + steps[i].getAttribute('data-fx-step') : '');
      var f = $('input,select,textarea,button', steps[i]); if (f && j !== 0) setTimeout(function () { f.focus({ preventScroll: true }); }, 60); };
    var ok = function () { var bad = $$('input,select,textarea', steps[i]).filter(function (f) { return !f.checkValidity(); }); if (bad.length) { bad[0].reportValidity(); steps[i].classList.remove('fx-shake'); void steps[i].offsetWidth; steps[i].classList.add('fx-shake'); return false; }
      var grp = $$('[data-fx-require-one]', steps[i]); if (grp.length && !grp.some(function (g) { return $$('input:checked', g).length; })) { steps[i].classList.remove('fx-shake'); void steps[i].offsetWidth; steps[i].classList.add('fx-shake'); return false; } return true; };
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-fx-next],[data-fx-back]'); if (!b) return; e.preventDefault(); if (b.hasAttribute('data-fx-back')) show(i - 1); else if (ok()) show(i + 1); });
    show(0);
  });

  function success(form, msg) {
    if (form.querySelector('.fx-ok')) return;
    var o = mk('div', 'fx-ok', '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23" pathLength="1"/><path d="M15 27l7 7 15-16" pathLength="1"/></svg><strong></strong>');
    o.lastChild.textContent = msg || form.getAttribute('data-fx-ok') || 'Thank you — we will be in touch shortly.';
    o.setAttribute('role', 'status'); form.appendChild(o);
  }
  def('form-floating-labels', function (el) {
    $$('.fx-field>input,.fx-field>textarea', el).forEach(function (i) { if (!i.placeholder) i.placeholder = ' '; });
    var form = el.tagName === 'FORM' ? el : $('form', el); if (!form) return;
    if (form.hasAttribute('data-fx-demo')) form.addEventListener('submit', function (e) { e.preventDefault(); success(form); });
    new MutationObserver(function () { if (form.classList.contains('sent')) success(form); }).observe(form, { attributes: true, attributeFilter: ['class'] });
  });


  def('stats-band', function (el) { stagger(el); $$('[data-fx-num]', el).forEach(function (n, i) { count(n, 1800 + i * 200); }); });


  def('badge-rotating', function (el) {
    var txt = opt(el, 'text', 'Book now • Book now • '), id = 'fxb' + Math.random().toString(36).slice(2, 7);
    var svg = mk('span'); svg.innerHTML = '<svg class="fx-ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="' + id + '" d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0"/></defs><text><textPath href="#' + id + '" textLength="249">' + txt.replace(/</g, '&lt;') + '</textPath></text></svg>';
    var ring = $(':scope>svg', el);
    if (!ring && !el.hasAttribute('data-fx-text') && el.children.length) return;   // eigenes Zeichen der Seite ohne SVG: nicht drehen (sonst geht deren Positionierung verloren)
    if (!ring) { ring = svg.firstChild; el.insertBefore(ring, el.firstChild); }
    if (RM) return;
    var a = 0, inv = false, boost = 0, last = 0;
    seen(el, function (v) { inv = v; if (v) requestAnimationFrame(loop); }, { once: false, margin: '0px' });
    VEL.push(function (v) { boost = Math.min(12, boost + Math.abs(v) * 0.04); });
    function loop(ts) { if (!inv) { last = 0; return; } var dt = last ? Math.min(50, ts - last) : 16; last = ts; a += (0.018 + boost * 0.01) * dt; boost *= 0.92; ring.style.transform = 'rotate(' + (a % 360).toFixed(2) + 'deg)'; requestAnimationFrame(loop); }
  });

  def('sticky-cta-mobile', function (el) {
    D.classList.add('fx-has-cta');
    var near = false, hide = opt(el, 'hide-near', '');
    if (hide) $$(hide).forEach(function (h) { seen(h, function (v) { near = v; el.classList.toggle('fx-show', !near && W.scrollY > innerHeight * 0.6); }, { once: false, margin: '0px' }); });
    VEL.push(function (v, y) { el.classList.toggle('fx-show', !near && y > innerHeight * 0.6); });
    req();
  });

  def('click-to-call-pulse', function (el) { vis(el); });


  def('footer-reveal', function (el) {
    var inner = el.firstElementChild; if (!inner) return;
    on(el, { margin: '0px 0px -10% 0px' });
    var cs = getComputedStyle(el);
    if (RM || el.children.length !== 1 || parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) > 0) return;   // Aufdeck-Technik nur mit genau einem Hülle-Kind ohne Fuß-Innenabstand, sonst nur Einblenden
    el.classList.add('fx-fr');
    var size = function () { el.style.height = inner.offsetHeight + 'px'; if (inner.offsetHeight > innerHeight * 0.95) { el.classList.remove('fx-fr'); el.style.height = ''; } };
    size(); if (W.ResizeObserver) new ResizeObserver(size).observe(inner); addEventListener('resize', size);
  });

  def('back-to-top', function (el) {
    var own = /^(BUTTON|A)$/.test(el.tagName), b = own ? el : mk('button');
    b.classList.add('fx-btt'); if (b.tagName === 'BUTTON') b.type = 'button'; if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Back to top');
    if (!own || !b.textContent.trim()) b.innerHTML = '<span aria-hidden="true">↑</span>';
    b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" pathLength="1"/></svg>');
    if (b !== el) document.body.appendChild(b);
    b.addEventListener('click', function (e) { e.preventDefault(); goTo(0); });
    VEL.push(function (v, y) { var h = D.scrollHeight - innerHeight; b.classList.toggle('fx-show', y > innerHeight); b.style.setProperty('--fx-p', (h > 0 ? clamp(y / h) : 0).toFixed(3)); });
    req();
  });

  /* ============================ ATMOSPHÄRE ============================ */
  def('bg-grain', function (el) { if (el !== document.body && el !== D && !el.children.length && !el.textContent.trim()) { el.classList.add('fx-grain'); el.setAttribute('aria-hidden', 'true'); return; } var g = mk('div', 'fx-grain'); g.setAttribute('aria-hidden', 'true'); (el === document.body || el === D ? document.body : el).appendChild(g); });


  def('bg-particles', function (el) {
    if (RM) return;
    var cv = el.tagName === 'CANVAS' ? el : mk('canvas', 'fx-pc');
    var org = (el.getAttribute('data-fx-origin') || el.getAttribute('data-origin') || '').split(',').map(Number);
    var kind = org.length === 2 && !isNaN(org[0]) ? 'spray' : opt(el, 'kind', 'dust');
    var col = opt(el, 'color', el.getAttribute('data-color') || (kind === 'sparks' ? '#ffb15c' : kind === 'spray' ? '255,255,255' : 'rgba(255,255,255,.8)'));
    var rgb = /^\d+\s*,\s*\d+\s*,\s*\d+$/.test(col) ? col : null;   // fx/lib-Schreibweise "r,g,b"
    var dir = parseFloat(el.getAttribute('data-fx-dir') || el.getAttribute('data-dir') || 0);
    if (cv !== el) { cv.setAttribute('aria-hidden', 'true'); el.insertBefore(cv, el.firstChild); }
    var x = cv.getContext('2d'), P = [], w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 1.5), inv = false;
    var make = function (fresh) {
      if (kind === 'spray') { var a = dir + (Math.random() - 0.5) * 0.6, sp = (0.0016 + Math.random() * 0.003); return { x: (org[0] + (Math.random() - 0.5) * 0.01) * w, y: (org[1] + (Math.random() - 0.5) * 0.01) * h, vx: Math.cos(a) * sp * w, vy: Math.sin(a) * sp * h, r: 2 + Math.random() * 7, a: 0.22 + Math.random() * 0.3, life: fresh ? 0 : Math.random() * 120, max: 60 + Math.random() * 90, ph: 0 }; }
      return { x: Math.random() * w, y: fresh ? (kind === 'sparks' || kind === 'bubbles' ? h + 10 : -10) : Math.random() * h, r: kind === 'sparks' ? 0.6 + Math.random() * 1.6 : 0.5 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.25, vy: kind === 'sparks' ? -(0.4 + Math.random() * 1.2) : kind === 'bubbles' ? -(0.2 + Math.random() * 0.5) : kind === 'snow' ? 0.3 + Math.random() * 0.6 : (Math.random() - 0.5) * 0.15, a: Math.random(), ph: Math.random() * 6.28 };
    };
    var size = function () { w = (cv === el ? cv.offsetWidth : el.clientWidth) || 1; h = (cv === el ? cv.offsetHeight : el.clientHeight) || 1; cv.width = w * dpr; cv.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = kind === 'spray' ? (MOB ? 70 : 120) : Math.round(Math.min(90, (w * h) / (MOB ? 22000 : 14000)) * opt(el, 'density', 1)); P = []; for (var i = 0; i < n; i++) P.push(make(false)); };
    size(); addEventListener('resize', size);
    var loop = function () {
      if (!inv) return; x.clearRect(0, 0, w, h);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (kind === 'spray') {
          p.x += p.vx; p.y += p.vy; p.vx *= 0.992; p.vy *= 0.992; p.r *= 1.006; p.life++;
          if (p.life > p.max) { P[i] = make(true); continue; }
          var f = Math.sin(Math.PI * p.life / p.max), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r), c = rgb || '255,255,255';
          g.addColorStop(0, 'rgba(' + c + ',' + (p.a * f).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
          x.globalAlpha = 1; x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); continue;
        }
        p.ph += 0.02; p.x += p.vx + Math.sin(p.ph) * (kind === 'dust' ? 0.15 : 0.3); p.y += p.vy;
        if (p.y < -12 || p.y > h + 12 || p.x < -12 || p.x > w + 12) { P[i] = make(true); continue; }
        x.fillStyle = rgb ? 'rgb(' + rgb + ')' : col;
        x.globalAlpha = kind === 'sparks' ? clamp(p.y / h) * (0.5 + 0.5 * Math.sin(p.ph * 3)) : 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(p.ph + p.a * 6));
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill();
      }
      requestAnimationFrame(loop);
    };
    seen(cv === el ? el : el, function (v) { inv = v; if (v) requestAnimationFrame(loop); }, { once: false, margin: '0px' });
  });

  def('bg-light-leak', function (el) { var l = mk('div', 'fx-leak', '<i></i><i></i>'); l.setAttribute('aria-hidden', 'true'); el.appendChild(l); vis(el); });


  def('glass-panels', function (el) { on(el); });


  def('shadow-depth', function (el) {
    if (RM) return;
    var lx = null, ly = null;
    var set = function (dx, dy) { dx = Math.round(dx); dy = Math.round(dy); if (dx === lx && dy === ly) return; lx = dx; ly = dy; el.style.setProperty('--fx-sx', dx + 'px'); el.style.setProperty('--fx-sy', dy + 'px'); };
    if (FINE) { var run = false; var paint = function () { run = false; var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; set((r.left + r.width / 2 - PTR.x) / innerWidth * 40, 18 + (r.top + r.height / 2 - PTR.y) / innerHeight * 30); };
      addEventListener('pointermove', function () { if (!run) { run = true; requestAnimationFrame(paint); } }, { passive: true }); }
    else prog(el, function (p) { set(0, 12 + (0.5 - p) * 36); });
  });

  def('svg-icons-animated', function (el) {
    pathLen(el); on(el);
    if (FINE && !RM) el.addEventListener('pointerenter', function () { el.classList.remove('fx-again'); void el.offsetWidth; el.classList.add('fx-again'); });
  });

  def('logo-animated', function (el) {
    if (el.tagName.toLowerCase() === 'svg' || el.querySelector('svg')) pathLen(el.tagName.toLowerCase() === 'svg' ? el : $('svg', el));
    else split(el, 'chars');
    on(el, { margin: '0px' });
  });


  /* ============================ NEUE ARTEN (06.12.2026) ============================ */
  def('text-wave', function (el) {
    split(el, 'chars'); on(el);
    if (FINE && !RM) el.addEventListener('pointerenter', function () { if (!el.classList.contains('fx-on')) return; el.classList.remove('fx-again'); void el.offsetWidth; el.classList.add('fx-again'); });
  });

  def('text-odometer', function (el) {
    var txt = el.textContent.trim(), cols = [], i = 0;
    el.setAttribute('aria-label', txt); el.textContent = '';
    Array.from(txt).forEach(function (ch) {
      if (/\d/.test(ch)) {
        var w = mk('span', 'fx-od'), c = mk('span', 'fx-odc'); w.setAttribute('aria-hidden', 'true');
        for (var k = 0; k < 20; k++) c.appendChild(mk('span', '', String(k % 10)));
        c.style.setProperty('--fx-i', i++); w.appendChild(c); el.appendChild(w); cols.push([c, +ch]);
      } else { var t = mk('span', 'fx-odt'); t.textContent = ch; t.setAttribute('aria-hidden', 'true'); el.appendChild(t); }
    });
    var go = function () { cols.forEach(function (x) { x[0].style.transform = 'translateY(' + (-(x[1] + (RM ? 0 : 10)) * 1.15) + 'em)'; }); };
    if (RM) go(); else seen(el, function (v) { if (v) requestAnimationFrame(go); }, { margin: '0px 0px -15% 0px' });
  });

  def('img-magnifier', function (el) {
    var im = $('img', el); if (!im) return;
    var z = opt(el, 'zoom', 2.4), lens = mk('span', 'fx-lens'); lens.setAttribute('aria-hidden', 'true'); el.appendChild(lens);
    var timer = 0;
    var at = function (cx, cy) {
      var r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, iw = im.naturalWidth || r.width, ih = im.naturalHeight || r.height;
      var s = Math.max(r.width / iw, r.height / ih), ox = (r.width - iw * s) / 2, oy = (r.height - ih * s) / 2, ls = lens.offsetWidth || 170;
      lens.style.backgroundImage = 'url("' + (im.currentSrc || im.src) + '")';
      lens.style.backgroundSize = (iw * s * z) + 'px ' + (ih * s * z) + 'px';
      lens.style.backgroundPosition = (-((x - ox) * z - ls / 2)) + 'px ' + (-((y - oy) * z - ls / 2)) + 'px';
      lens.style.transform = 'translate3d(' + (x - ls / 2) + 'px,' + (y - ls / 2) + 'px,0)';
      lens.classList.add('fx-show');
    };
    if (FINE) { el.addEventListener('pointermove', function (e) { at(e.clientX, e.clientY); }); el.addEventListener('pointerleave', function () { lens.classList.remove('fx-show'); }); }
    else el.addEventListener('click', function (e) { at(e.clientX, e.clientY); clearTimeout(timer); timer = setTimeout(function () { lens.classList.remove('fx-show'); }, 2600); });
  });

  def('img-slices-reveal', function (el) {
    var n = opt(el, 'n', MOB ? 4 : 6), sl = mk('span', 'fx-slices'); sl.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) { var x = mk('i'); x.style.setProperty('--fx-i', i); sl.appendChild(x); }
    el.appendChild(sl); on(el, { margin: '0px 0px -18% 0px' });
  });


  /* --- Start: jedes [data-fx] einmal; jede Art nur, wenn sie vorkommt --- */
  var DONE = new WeakSet();
  function init(root) {
    $$('[data-fx]', root || document).forEach(function (el) {
      if (DONE.has(el)) return; DONE.add(el);
      el.getAttribute('data-fx').split(/\s+/).forEach(function (id) {
        var f = REG[id];
        if (!f) { if (id && id.indexOf('x-') !== 0 && W.console) console.warn('[fx] unbekannte Art: ' + id); return; }
        try { f(el); } catch (e) { if (W.console) console.warn('[fx] ' + id + ' fehlgeschlagen', e); }
      });
      if (RM) el.classList.add('fx-on', 'fx-go');
      else if (!/(^|\s)(hero-split-reveal|whatsapp-float|process-steps|img-stack-cards|footer-reveal)(\s|$)/.test(el.getAttribute('data-fx'))) {
        seen(el, function (v) { if (v) { el.classList.add('fx-on'); if (!FINE) el.classList.add('fx-touch'); } }, { margin: '0px 0px -2% 0px' });   // allgemeines „ist sichtbar“ (auch für fx/lib-CSS)
      }
    });
    req();
  }
  W.FX = { init: init, arten: function () { return ORDER.slice(); }, lenis: null, success: typeof success === 'function' ? success : function () {}, goTo: goTo, version: '1.0' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); }); else init();
  addEventListener('load', function () { VH = innerHeight; req(); });
})();
