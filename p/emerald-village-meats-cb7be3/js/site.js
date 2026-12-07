/* Emerald Village Meats — eigene Effekte (x-…) + Bestellschein. Ohne Bibliothek, nur transform/opacity/clip-path. */
(function () {
  'use strict';
  var TZ = 'Australia/Melbourne';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]noanim/.test(location.search);
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var HOURS = { 0: null, 1: [6, 18], 2: [6, 18], 3: [6, 18], 4: [6, 18], 5: [6, 18], 6: [6, 14] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function seen(el, cb, margin, once) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { cb(e.isIntersecting); if (e.isIntersecting && once !== false) io.disconnect(); });
    }, { rootMargin: margin || '0px 0px -12% 0px' });
    io.observe(el);
  }
  function now() {   // Ortszeit Emerald
    var p = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { d: wd, h: +o.hour, m: +o.minute };
  }
  function fmt12(h, m) { var ap = h < 12 ? 'am' : 'pm', hh = h % 12 || 12; return hh + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap; }

  /* x-emerald-clock: Stimmungszeile nach Ortszeit (Uhrzeit selbst kommt von hero-weather-time) */
  function clock() {
    var t = now(), b = $('#eclock'); if (!b) return;
    var hr = HOURS[t.d], h = t.h + t.m / 60, msg;
    if (hr && h >= hr[0] && h < hr[1]) msg = 'The counter is open';
    else if (hr && h < hr[0]) msg = 'Doors open at 6 am';
    else msg = 'Back at 6 am ' + (t.d === 6 || t.d === 0 ? 'Monday' : 'tomorrow');
    b.textContent = msg;
  }
  clock(); setInterval(clock, 30000);

  /* x-sign-swing: Schild schwingt mit dem Scrolltempo (Feder) */
  var sign = $('[data-fx~="x-sign-swing"]');
  if (sign && !RM) {
    var ang = 0, vel = 0, lastY = scrollY, run = false, vis = true;
    seen(sign, function (v) { vis = v; }, '200px', false);
    var tick = function () {
      var dy = scrollY - lastY; lastY = scrollY;
      vel += (-dy * 0.035) - ang * 0.06; vel *= 0.92; ang += vel;
      ang = Math.max(-14, Math.min(14, ang));
      sign.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      run = Math.abs(vel) > 0.01 || Math.abs(ang) > 0.05 || Math.abs(dy) > 0;
      if (run && vis) requestAnimationFrame(tick); else run = false;
    };
    addEventListener('scroll', function () { if (!run && vis) { run = true; requestAnimationFrame(tick); } }, { passive: true });
    setTimeout(function () { vel = 3; if (!run) { run = true; requestAnimationFrame(tick); } }, 1400);
  }

  /* x-ink-write, x-paper-tear, x-stamp-in, x-sausage-chain, x-review-bars, x-route-draw: beim Sichtbarwerden */
  [['x-ink-write', '.ink'], ['x-paper-tear', ''], ['x-stamp-in', ''], ['x-sausage-chain', ''], ['x-review-bars', ''], ['x-route-draw', '']].forEach(function (a) {
    $$('[data-fx~="' + a[0] + '"]').forEach(function (el) { seen(el, function (v) { if (v) el.classList.add('go'); }); });
  });
  $$('.bars').forEach(function (el) { seen(el, function (v) { if (v) el.classList.add('go'); }); });

  /* x-window-sheen: Glanz auf dem Schaufenster folgt Maus bzw. Scroll */
  var win = $('[data-fx~="x-window-sheen"]');
  if (win && !RM) {
    var panes = $$('.pane', win);
    var set = function (p) { panes.forEach(function (x, i) { x.style.setProperty('--sheen', ((p * 220) - 110 + i * 30) + '%'); }); };
    if (FINE) win.addEventListener('pointermove', function (e) { var r = win.getBoundingClientRect(); set((e.clientX - r.left) / r.width); });
    var rq = false;
    addEventListener('scroll', function () {
      if (rq) return; rq = true;
      requestAnimationFrame(function () { rq = false; var r = win.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; set(1 - (r.top + r.height / 2) / (innerHeight + r.height / 2)); });
    }, { passive: true });
  }

  /* x-tile-glow: weiße Fliesen leuchten unter dem Cursor / nacheinander auf dem Handy */
  var tg = $('[data-fx~="x-tile-glow"]');
  if (tg && !RM) {
    var box = $('.tiles', tg), tiles = [];
    var build = function () {
      box.innerHTML = ''; var n = Math.ceil(tg.offsetWidth / 66) * Math.ceil(tg.offsetHeight / 34);
      n = Math.min(n, 900); var f = document.createDocumentFragment();
      for (var i = 0; i < n; i++) f.appendChild(document.createElement('i'));
      box.appendChild(f); tiles = $$('i', box);
    };
    build();
    var hot = function (t) { if (!t) return; t.classList.add('hot'); setTimeout(function () { t.classList.remove('hot'); }, 140); };
    if (FINE) tg.addEventListener('pointermove', function (e) {
      var r = box.getBoundingClientRect(), cols = getComputedStyle(box).gridTemplateColumns.split(' ').length;
      var cw = r.width / cols, c = Math.floor((e.clientX - r.left) / cw), w = Math.floor((e.clientY - r.top) / 34);
      hot(tiles[w * cols + c]);
    });
    else seen(tg, function (v) {
      if (!v) return; var k = 0;
      var iv = setInterval(function () { hot(tiles[(Math.random() * tiles.length) | 0]); if (++k > 60) clearInterval(iv); }, 120);
    });
  }

  /* x-dawn-dial: 24-Stunden-Zifferblatt mit heutigen Öffnungszeiten + Zeiger (Ortszeit) */
  var dial = $('[data-fx~="x-dawn-dial"]');
  if (dial) {
    var NS = 'http://www.w3.org/2000/svg', C = 200, R = 150;
    var mk = function (t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); dial.appendChild(e); return e; };
    var pt = function (h, r) { var a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
    var arc = function (h0, h1, r) { var p0 = pt(h0, r), p1 = pt(h1, r), big = (h1 - h0) > 12 ? 1 : 0; return 'M' + p0 + ' A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + p1; };
    mk('circle', { cx: C, cy: C, r: 186, fill: 'rgba(9,17,42,.55)', stroke: 'rgba(255,255,255,.15)' });
    mk('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: 'rgba(255,255,255,.14)', 'stroke-width': 18 });
    for (var h = 0; h < 24; h++) {
      var a = pt(h, 172), b = pt(h, h % 6 ? 166 : 160);
      mk('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(255,255,255,.5)', 'stroke-width': h % 6 ? 1 : 2.5 });
    }
    var LBL = [];
    [[0, 'midnight'], [6, '6 am'], [12, 'noon'], [18, '6 pm']].forEach(function (l) {
      var p = pt(l[0], 104); var t = mk('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', fill: '#c3cbe3', 'font-size': 14, 'font-family': 'Bricolage,sans-serif', 'font-weight': 600 }); t.textContent = l[1]; t.setAttribute('stroke', 'rgba(9,17,42,.92)'); t.setAttribute('stroke-width', 7); t.setAttribute('paint-order', 'stroke'); LBL.push(t);
    });
    var t0 = now(), hr = HOURS[t0.d];
    var open = mk('path', { d: hr ? arc(hr[0], hr[1], R) : arc(0, 0.01, R), fill: 'none', stroke: '#8cc63f', 'stroke-width': 18, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': RM ? 0 : 1, style: 'transition:stroke-dashoffset 2s cubic-bezier(.2,.8,.2,1)' });
    var hand = mk('g', { style: 'transition:transform 2.2s cubic-bezier(.2,.8,.2,1);transform-origin:200px 200px' });
    var ln = document.createElementNS(NS, 'line'); ln.setAttribute('x1', C); ln.setAttribute('y1', C); ln.setAttribute('x2', C); ln.setAttribute('y2', C - 140); ln.setAttribute('stroke', '#fff'); ln.setAttribute('stroke-width', 3); ln.setAttribute('stroke-linecap', 'round'); hand.appendChild(ln);
    var dot = document.createElementNS(NS, 'circle'); dot.setAttribute('cx', C); dot.setAttribute('cy', C - 140); dot.setAttribute('r', 7); dot.setAttribute('fill', '#fff'); hand.appendChild(dot);
    mk('circle', { cx: C, cy: C, r: 8, fill: '#fff' });
    LBL.forEach(function (t) { dial.appendChild(t); });
    var big = mk('text', { x: C, y: C + 46, 'text-anchor': 'middle', fill: '#fff', 'font-size': 30, 'font-family': 'Instrument,serif', 'font-style': 'italic' });
    var sub = mk('text', { x: C, y: C + 70, 'text-anchor': 'middle', fill: '#8cc63f', 'font-size': 13, 'font-family': 'Bricolage,sans-serif', 'font-weight': 700, 'letter-spacing': '1.5' });
    var lbl = mk('text', { x: C, y: C - 52, 'text-anchor': 'middle', fill: '#c3cbe3', 'font-size': 13, 'font-family': 'Bricolage,sans-serif', 'letter-spacing': '1.5' });
    var upd = function () {
      var t = now(), hh = t.h + t.m / 60, r = HOURS[t.d];
      big.textContent = fmt12(t.h, t.m);
      LBL.forEach(function (lb, i) { var d = Math.abs(((hh - i * 6) % 24 + 36) % 24 - 12); lb.style.opacity = 1; });
      lbl.textContent = DAYS[t.d].toUpperCase() + ' IN EMERALD';
      sub.textContent = r ? (hh >= r[0] && hh < r[1] ? 'OPEN · CLOSES ' + fmt12(r[1], 0).toUpperCase() : (hh < r[0] ? 'OPENS 6 AM' : 'CLOSED · OPENS 6 AM')) : 'CLOSED TODAY · OPENS MON 6 AM';
      hand.style.transform = 'rotate(' + (hh / 24 * 360) + 'deg)';
    };
    hand.style.transform = 'rotate(0deg)';
    seen(dial, function (v) { if (v) { open.setAttribute('stroke-dashoffset', 0); setTimeout(upd, 80); } });
    setInterval(upd, 30000);
  }

  /* x-fit-word: Fuß-Wortmarke passt genau in die Breite */
  var fw = $('[data-fx~="x-fit-word"]');
  if (fw) {
    var fit = function () { fw.style.fontSize = ''; var w = fw.parentNode.clientWidth - parseFloat(getComputedStyle(fw.parentNode).paddingLeft) * 2, s = fw.scrollWidth; if (s > 0) fw.style.fontSize = (parseFloat(getComputedStyle(fw).fontSize) * w / s * .995) + 'px'; };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit); addEventListener('resize', fit);
  }

  /* x-twine-tie: Bindfaden zeichnet sich auf dem Handy beim Sichtbarwerden */
  $$('[data-fx~="x-twine-tie"]').forEach(function (el) { seen(el, function (v) { if (v) el.classList.add('fx-on'); }); });

  /* Google-Karte nur auf Wunsch / bei Sicht laden; Skizze bleibt darunter */
  var mb = $('.mapbox'), gm = mb && $('.gm', mb), gb = $('#gmbtn');
  if (gb && gm) gb.addEventListener('click', function () { if (!gm.src) gm.src = gm.getAttribute('data-src'); mb.classList.toggle('live'); gb.textContent = mb.classList.contains('live') ? 'Show sketch map' : 'Show Google map'; });

  /* Bestellschein: Abholtage (nächste 10 Handelstage, Ortszeit) + Live-Docket + Absenden */
  var sel = $('#f-day');
  if (sel) {
    var base = new Date(), out = [], i = 0;
    var o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Choose a day'; sel.appendChild(o0);
    while (out.length < 10 && i < 20) {
      var d = new Date(base.getTime() + i * 864e5);
      var wd = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short' }).format(d);
      if (wd !== 'Sun') {
        var lab = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(d);
        if (i === 0) lab = 'Today · ' + lab; else if (i === 1) lab = 'Tomorrow · ' + lab;
        out.push(lab);
      }
      i++;
    }
    out.forEach(function (l) { var o = document.createElement('option'); o.value = l; o.textContent = l; sel.appendChild(o); });
  }
  var form = $('#of'), dk = $('#dk');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var lastTxt = '';
  function docket() {
    if (!form || !dk) return;
    var fd = new FormData(form);
    var eg = !fd.get('order') && !fd.get('details') && !fd.get('name') && !fd.get('phone');
    var hint = document.getElementById('dkhint'); if (hint) hint.style.display = eg ? '' : 'none';
    var E = function (v) { return '\u0001' + v; };
    var rows = eg ? [['ORDER', E('Lamb, rosemary & honey sausages')], ['DETAILS', E('2 kg + pork belly, boned')], ['PICK-UP', E((fd.get('day') || 'Saturday') + ' · Early (6–9 am)')], ['NAME', E('Your name')], ['MOBILE', E('04xx xxx xxx')]]
      : [['ORDER', fd.get('order') || '…'], ['DETAILS', fd.get('details') || '…'], ['PICK-UP', (fd.get('day') || '…') + (fd.get('day') ? ' · ' + (fd.get('time') || '') : '')], ['NAME', fd.get('name') || '…'], ['MOBILE', fd.get('phone') || '…']];
    var txt = rows.map(function (r) { return r[0] + ' '.repeat(9 - r[0].length) + r[1]; }).join('\n');
    if (txt === lastTxt) return; lastTxt = txt;
    dk.innerHTML = rows.map(function (r) { return '<span class="lbl">' + r[0] + ' '.repeat(9 - r[0].length) + '</span>' + (String(r[1]).charAt(0) === '\u0001' ? '<span class="eg">' + esc(String(r[1]).slice(1)) + '</span>' : esc(r[1])); }).join('\n') + ' <span class="dk-cursor"></span>';
  }
  /* x-docket-live: beim ersten Sichtbarwerden druckt der Schein Zeile für Zeile */
  var dkEl = $('[data-fx~="x-docket-live"]');
  if (dkEl && dk) {
    docket();
    if (!RM) {
      var full = dk.innerHTML; dk.innerHTML = '';
      seen(dkEl, function (v) {
        if (!v) return; var lines = full.split('\n'), k = 0;
        var iv = setInterval(function () { k++; dk.innerHTML = lines.slice(0, k).join('\n'); if (k >= lines.length) { clearInterval(iv); lastTxt = ''; docket(); } }, 180);
      });
    }
  }
  if (form) {
    form.addEventListener('input', docket); form.addEventListener('change', docket);
    var test = /[?&]test/.test(location.search);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var done = function () { form.classList.add('sent'); var t = $('#danke'); t.classList.add('show'); t.setAttribute('tabindex', '-1'); t.focus(); if (window.FX && FX.success) try { FX.success(form); } catch (x) {} };
      if (test) { done(); return; }
      var fd = new FormData(form);
      fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
        .then(function (r) { if (!r.ok) throw 0; done(); })
        .catch(function () {
          var body = []; fd.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
          location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Pre-order · Emerald Village Meats') + '&body=' + encodeURIComponent(body.join('\n'));
          done();
        });
    });
  }
})();
/* Sterne im ersten Bildschirm sicher füllen (Bibliothek füllt sonst erst beim ersten Scrollen) */
addEventListener('load', function () {
  setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-fx~="rating-stars-fill"]'), function (e) {
      var s = e.querySelector('.fx-stars'), r = parseFloat(e.getAttribute('data-fx-rating'));
      if (s && !s.style.getPropertyValue('--fx-sf') && e.getBoundingClientRect().top < innerHeight) s.style.setProperty('--fx-sf', (r / 5 * 100).toFixed(1) + '%');
    });
  }, 900);
});

/* x-chalk-board: Kreide-Tafel schreibt Zeile für Zeile */
(function(){var b=document.querySelector('[data-fx~="x-chalk-board"]');if(!b)return;var li=b.querySelectorAll('li');li.forEach(function(l,i){l.style.transitionDelay=(i*0.14)+'s'});
if(!('IntersectionObserver' in window)||/[?&]noanim/.test(location.search)){b.classList.add('on');return}
var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){b.classList.add('on');io.disconnect()}},{rootMargin:'0px 0px -15% 0px'});io.observe(b)})();

/* Specials-Tafel: Woche in Emerald-Zeit */
(function(){var e=document.getElementById('bweek');if(!e)return;try{var f=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'short',day:'numeric',month:'short'});var d=new Date();var wd=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'short'}).format(d);var idx=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(wd);if(idx<0)idx=0;var m=new Date(d.getTime()-idx*864e5);e.textContent='Week of '+new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',day:'numeric',month:'short'}).format(m)}catch(x){}})();

/* Schluss-Zeile live: offen/geschlossen in Emerald */
(function(){var e=document.getElementById('finstat');if(!e)return;try{var p=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());var g=function(k){var x=p.filter(function(q){return q.type===k})[0];return x?x.value:''};var d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'));var h=+g('hour')%24+(+g('minute'))/60;var close=d===6?14:18;var open=d>0&&h>=6&&h<close;
e.innerHTML=open?'<span class="dot on"></span>Open now until '+(close===14?'2 pm':'6 pm')+' — pre-order and skip the queue.':'<span class="dot"></span>Closed now — pre-order tonight, pick up from 6 am.'}catch(x){}})();

/* Nach-oben-Knopf erst nach dem Hero */
(function(){var r=document.documentElement;var f=function(){r.classList.toggle('past-hero',scrollY>innerHeight*0.9)};addEventListener('scroll',f,{passive:true});f()})();
