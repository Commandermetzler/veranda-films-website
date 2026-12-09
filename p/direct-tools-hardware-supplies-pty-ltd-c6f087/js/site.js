/* Direct Tools & Hardware — eigene Effekte (x-…). Ohne Bibliothek, nur transform/opacity. */
(function () {
  'use strict';
  var TZ = 'Australia/Brisbane';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function sehen(els, fn, opt) {
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { fn(e, true); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { fn(e.target, e.isIntersecting, io); });
    }, opt || { threshold: 0.2 });
    els.forEach(function (e) { io.observe(e); });
  }
  function jetzt() {
    var p = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var tage = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { tag: tage[o.weekday], min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  var ZEITEN = { 0: [480, 960], 1: [480, 1020], 2: [480, 1020], 3: [480, 1020], 4: [480, 1020], 5: [480, 1020], 6: [480, 1020] };
  function offen() { var j = jetzt(), z = ZEITEN[j.tag]; return { auf: j.min >= z[0] && j.min < z[1], j: j, z: z }; }

  /* x-tape-measure: Maßband als Lesefortschritt */
  var tape = $('.tape-fill');
  var footFascia = $('.fascia span');
  var wheel = $('.spin-wheel');
  var bolts = [];
  function scrollen() {
    var h = document.documentElement, max = h.scrollHeight - innerHeight, y = scrollY;
    if (tape) tape.style.transform = 'scaleX(' + Math.min(1, y / Math.max(1, max)).toFixed(4) + ')';
    if (wheel) wheel.style.transform = 'rotate(' + (y * 0.4).toFixed(1) + 'deg)';
    bolts.forEach(function (b) { b.style.transform = 'rotate(' + (y * 0.9).toFixed(1) + 'deg)'; });
    if (footFascia) {
      var r = footFascia.getBoundingClientRect();
      var t = Math.max(0, Math.min(1, 1 - r.top / innerHeight));
      footFascia.style.setProperty('--fs', (t * 22).toFixed(2));
    }
  }
  var tick = false;
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; scrollen(); }); } }, { passive: true });

  /* x-open-sign: Schild dreht sich live auf OPEN / CLOSED */
  var schild = $('.open-sign');
  function schildSetzen() { if (schild) schild.classList.toggle('closed', !offen().auf); }
  schildSetzen(); setInterval(schildSetzen, 60000);

  /* x-closing-count: „Closes in 2 h 14 min“ */
  var cc = $('[data-fx~="x-closing-count"]');
  function countdown() {
    if (!cc) return;
    var o = offen(), j = o.j;
    if (o.auf) { var r = o.z[1] - j.min; cc.textContent = 'Open now · closes in ' + (r >= 60 ? Math.floor(r / 60) + ' h ' : '') + (r % 60) + ' min'; }
    else {
      var naechst = j.min < o.z[0] ? 'today at 8 am' : 'tomorrow at 8 am';
      cc.textContent = 'Back ' + naechst + ' · open every day of the week';
    }
  }
  countdown(); setInterval(countdown, 30000);

  /* x-week-strip: heutiger Tag gelb, Tage fallen nacheinander ein */
  var week = $('.week');
  if (week) {
    var heute = jetzt().tag;
    $$('span', week).forEach(function (s, i) { s.style.transitionDelay = (i * 70) + 'ms'; if (+s.dataset.d === heute) s.classList.add('today'); });
    sehen([week], function (el, an) { if (an) el.classList.add('in'); });
  }

  /* x-word-light: Zitat leuchtet Wort für Wort beim Scrollen auf */
  var bq = $('[data-fx~="x-word-light"]');
  if (bq && !reduce) {
    (function wrap(node) {
      $$('*', node).length; // noop
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w.trim()) { f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.appendChild(s);
          });
          node.replaceChild(f, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(bq);
    var ws = $$('.w', bq);
    var licht = function () {
      var r = bq.getBoundingClientRect();
      var t = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      var n = Math.round(t * ws.length);
      ws.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    };
    addEventListener('scroll', function () { requestAnimationFrame(licht); }, { passive: true }); licht();
  }

  /* x-aisle-sign: Gangschilder fallen beim Hineinscrollen herunter */
  sehen($$('.aisle'), function (el, an) { if (an) el.classList.add('in'); }, { threshold: 0.3 });

  /* x-screw-scale: Schrauben in die Waage schütten */
  var waage = $('[data-fx~="x-screw-scale"]');
  if (waage) {
    var autoWiegen = true;
    var nadel = $('.needle', waage), anzeige = $('.scale-read', waage), pile = $('.pile', waage), ticks = $('.ticks', waage);
    for (var k = 0; k <= 10; k++) {
      var a = (-80 + k * 16) * Math.PI / 180, l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', 100 + Math.sin(a) * 62); l.setAttribute('y1', 110 - Math.cos(a) * 62);
      l.setAttribute('x2', 100 + Math.sin(a) * 72); l.setAttribute('y2', 110 - Math.cos(a) * 72); ticks.appendChild(l);
    }
    var kg = 0, stk = 0;
    $$('button', waage).forEach(function (b) {
      b.addEventListener('click', function () {
        var add = +b.dataset.add;
        if (!add) { kg = 0; stk = 0; pile.innerHTML = ''; }
        else {
          kg = Math.min(5, kg + add * 0.085 + Math.random() * 0.03 * add);
          var n = add * 6;
          for (var i = 0; i < n && stk < 240; i++, stk++) {
            var s = document.createElement('i'); if (Math.random() < 0.4) s.className = 'g';
            s.style.left = (8 + Math.random() * 84) + '%';
            var lage = Math.floor(stk / 40);
            s.style.setProperty('--y', (-lage * 7 - Math.random() * 6).toFixed(0) + 'px');
            s.style.setProperty('--r', (Math.random() * 180 - 90).toFixed(0) + 'deg');
            s.style.animationDelay = (i * 18) + 'ms';
            pile.appendChild(s);
          }
        }
        nadel.style.transform = 'rotate(' + (-80 + kg / 5 * 160).toFixed(1) + 'deg)';
        anzeige.textContent = kg.toFixed(2) + ' kg';
      });
    });
  }

  if (waage) sehen([waage], function (el, an, io) { if (!an) return; io.unobserve(el); var b = el.querySelector('[data-add="5"]'); setTimeout(function () { b.click(); }, 400); }, { threshold: 0.5 });

  /* x-pegboard + x-hook-swing: Werkzeug antippen → schwingt, echtes Zitat erscheint */
  var board = $('[data-fx~="x-pegboard"]');
  if (board) {
    var tools = $$('.tool', board), qs = $$('.board-quote blockquote', board);
    var waehle = function (k, schwing) {
      tools.forEach(function (t) {
        var on = t.dataset.tool === k; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on);
        if (on && schwing) { t.classList.remove('swing'); void t.offsetWidth; t.classList.add('swing'); }
      });
      qs.forEach(function (q) { q.classList.toggle('on', q.dataset.q === k); });
    };
    tools.forEach(function (t) {
      t.addEventListener('click', function () { auto = false; waehle(t.dataset.tool, true); });
      t.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) { auto = false; waehle(t.dataset.tool, true); } });
    });
    waehle(tools[0].dataset.tool, false);
    var auto = true, idx = 0;
    sehen([board], function (el, an, io) {
      if (!an) return;
      tools.forEach(function (t) { t.classList.add('drop'); });
      io.unobserve(el);
      if (!reduce) setInterval(function () { if (!auto) return; idx = (idx + 1) % tools.length; waehle(tools[idx].dataset.tool, true); }, 4200);
    }, { threshold: 0.35 });
  }

  /* x-dolly-band: Gang-Video zoomt beim Durchscrollen leicht hinein */
  var band = $('[data-fx~="x-dolly-band"]');
  if (band && !reduce) {
    var bv = $('video', band);
    addEventListener('scroll', function () {
      var r = band.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var t = 1 - (r.top + r.height) / (innerHeight + r.height);
      bv.style.transform = 'scale(' + (1.02 + t * 0.12).toFixed(4) + ')';
    }, { passive: true });
  }

  /* x-case-flip: Fälle kippen wie Karteikarten auf; x-bolt-spin: Schraube dreht mit */
  $$('.case').forEach(function (c) { c.style.transition = 'transform .9s cubic-bezier(.2,.8,.2,1), opacity .9s'; if (!reduce) { c.style.opacity = 0; c.style.transform = 'perspective(1200px) rotateX(8deg) translateY(40px)'; } });
  sehen($$('.case'), function (el, an) { if (an) { el.style.opacity = 1; el.style.transform = 'none'; } }, { threshold: 0.15 });
  $$('.bolt').forEach(function (n) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('width', '14'); s.setAttribute('height', '14');
    s.style.cssText = 'display:block';
    s.innerHTML = '<polygon points="10,1 18,5.5 18,14.5 10,19 2,14.5 2,5.5" fill="#f4c20d"/><circle cx="10" cy="10" r="3.4" fill="#141518"/>';
    n.appendChild(s); bolts.push(s);
  });

  /* x-wheel-roll: Rad rollt mit dem Scrollen, Profil-Striche */
  if (wheel) {
    var tr = $('.tread', wheel);
    for (var w = 0; w < 24; w++) {
      var an = w * 15 * Math.PI / 180, ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('x1', 60 + Math.sin(an) * 42); ln.setAttribute('y1', 60 - Math.cos(an) * 42);
      ln.setAttribute('x2', 60 + Math.sin(an) * 52); ln.setAttribute('y2', 60 - Math.cos(an) * 52); tr.appendChild(ln);
    }
  }

  /* x-docket: Bewertungs-Zettel stempeln nacheinander ein */
  $$('.voice').forEach(function (v, i) { if (!reduce) { v.style.opacity = 0; v.style.translate = '0 30px'; v.style.transition = 'opacity .6s ' + (i % 4) * 0.09 + 's, translate .6s ' + (i % 4) * 0.09 + 's'; } });
  sehen($$('.voice'), function (el, an) { if (an) { el.style.opacity = 1; el.style.translate = '0 0'; } }, { threshold: 0.2 });

  /* x-stamp-seven: Stempel „OPEN 7 DAYS“ knallt beim Hineinscrollen auf */
  var st7 = document.querySelector('.stamp7');
  if (st7 && !reduce) { st7.classList.add('pre'); sehen([st7], function (el, an, io) { if (an) { el.classList.remove('pre'); io.unobserve(el); } }, { threshold: 0.15 }); }

  /* x-star-ledger: Sterne-Verteilung als Balken */
  sehen($$('.dist'), function (el, an) { if (an) el.classList.add('in'); }, { threshold: 0.4 });

  /* x-pickup-week: die nächsten 10 Tage (7 Tage offen) */
  var sel = $('[data-fx~="x-pickup-week"]');
  if (sel) {
    var f = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var opt0 = document.createElement('option'); opt0.textContent = 'As soon as possible'; sel.appendChild(opt0);
    for (var d = 0; d < 10; d++) {
      var dt = new Date(Date.now() + d * 864e5), o = document.createElement('option');
      o.textContent = (d === 0 ? 'Today · ' : d === 1 ? 'Tomorrow · ' : '') + f.format(dt).replace(/,/g, ''); sel.appendChild(o);
    }
  }

  /* x-stamp-slip: Formular senden → Stempel „RECEIVED“ */
  var form = $('form.slip');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.item.value.trim() || !form.name.value.trim() || !form.phone.value.trim()) { (form.item.value.trim() ? (form.name.value.trim() ? form.phone : form.name) : form.item).focus(); return; }
      var fertig = function () { form.classList.add('sent'); $('#danke').hidden = false; };
      if (/[?&]test/.test(location.search)) { fertig(); return; }
      fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw 0; fertig(); })
        .catch(function () {
          location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Stock check · Direct Tools & Hardware') +
            '&body=' + encodeURIComponent('Item: ' + form.item.value + '\nQty: ' + form.qty.value + '\nName: ' + form.name.value + '\nPhone: ' + form.phone.value + '\nPick-up: ' + form.pickup.value);
        });
    });
  }

  /* x-route-map: Google-Karte erst laden, wenn sichtbar */
  var gm = $('.gmap');
  if (gm) sehen([gm], function (el, an, io) {
    if (!an) return; io.unobserve(el);
    var f = document.createElement('iframe'); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.title = 'Map: Direct Tools & Hardware, Withcott';
    f.src = el.dataset.src; f.addEventListener('load', function () { setTimeout(function () { el.classList.add('loaded'); }, 1800); }); el.appendChild(f);
  }, { threshold: 0.1 });

  /* x-spirit-level: Libelle folgt Maus bzw. Handy-Neigung */
  var bub = $('.bubble');
  if (bub && !reduce) {
    var setz = function (x) { bub.style.transform = 'translateX(' + Math.max(-70, Math.min(70, x)).toFixed(1) + 'px)'; };
    addEventListener('mousemove', function (e) { setz((e.clientX / innerWidth - 0.5) * 140); }, { passive: true });
    addEventListener('deviceorientation', function (e) { if (e.gamma != null) setz(e.gamma * 3); });
  }

  /* x-fascia-run + Start */
  scrollen();
})();
