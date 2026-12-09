/* Luxe Haus of Hair — eigene Effekte (x-lhh-*) + Formular. Ohne Bibliothek, nur transform/opacity. */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function seen(el, cb, opt) {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(); io.disconnect(); } }); }, opt || { rootMargin: '0px 0px -15% 0px' });
    io.observe(el);
  }

  /* x-lhh-slats: Wortmarke fällt Buchstabe für Buchstabe wie Holzlatten herein */
  $$('[data-fx~="x-lhh-slats"]').forEach(function (el) {
    if (RM) return;
    var t = el.textContent; el.textContent = '';
    t.split('').forEach(function (c, i) {
      var s = document.createElement('span'); s.textContent = c; s.style.display = 'inline-block';
      el.appendChild(s);
      s.animate([{ transform: 'translateY(-60%)', clipPath: 'inset(0 0 100% 0)', opacity: 0 }, { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 }],
        { duration: 900, delay: 150 + i * 110, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  });

  /* x-lhh-arch-sheen: Lichtkante gleitet über den Spiegelbogen, sobald er im Bild ist */
  $$('[data-fx~="x-lhh-arch-sheen"]').forEach(function (el) {
    el.classList.add('sheen');
    seen(el, function () { el.classList.add('sheen-on'); });
  });

  /* x-lhh-duo: das & dreht sich ein */
  $$('[data-fx~="x-lhh-duo"]').forEach(function (el) { seen(el, function () { el.classList.add('amp-on'); }); });

  /* x-lhh-tally / x-lhh-dist: Balken wachsen beim Sichtbarwerden */
  $$('[data-fx~="x-lhh-tally"],[data-fx~="x-lhh-dist"]').forEach(function (el) { seen(el, function () { el.classList.add('go'); }); });

  /* x-lhh-strand: zwei Haarsträhnen zeichnen sich mit dem Scrollen */
  $$('[data-fx~="x-lhh-strand"]').forEach(function (svg) {
    var ps = $$('path', svg);
    ps.forEach(function (p) { p.style.strokeDasharray = '1'; p.style.strokeDashoffset = RM ? '0' : '1'; });
    if (RM) return;
    var on = false, raf = 0;
    function tick() {
      raf = 0; var r = svg.getBoundingClientRect(), vh = innerHeight;
      var k = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      ps.forEach(function (p, i) { p.style.strokeDashoffset = String(1 - Math.min(1, k * (1 - i * 0.12))); });
    }
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) tick(); }).observe(svg);
    addEventListener('scroll', function () { if (on && !raf) raf = requestAnimationFrame(tick); }, { passive: true });
  });

  /* x-lhh-shade: Farbfelder wechseln das große Bild im Bogen */
  var NOTES = ['Sleek, glossy copper all the way to the ends.', 'Deep chocolate brunette, set in soft glossy waves.', 'Honey-bronde, twisted into a soft textured bun.'];
  $$('[data-fx~="x-lhh-shade"]').forEach(function (grp) {
    var sec = grp.closest('section'), pics = $$('.stage picture', sec), note = sec.querySelector('.shade-note');
    var btns = $$('button[data-shade]', grp), cur = 0, timer;
    function show(n, user) {
      cur = n;
      btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
      pics.forEach(function (p, i) { p.classList.toggle('on', i === n); });
      if (note) { note.style.opacity = 0; setTimeout(function () { note.textContent = NOTES[n]; note.style.opacity = 1; }, 250); }
      if (user) clearInterval(timer);
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i, true); }); });
    if (!RM) seen(sec, function () { timer = setInterval(function () { show((cur + 1) % btns.length); }, 4200); });
  });

  /* x-lhh-bloom: Zitat leuchtet Wort für Wort auf, während man scrollt */
  $$('[data-fx~="x-lhh-bloom"]').forEach(function (el) {
    var words = el.textContent.split(/\s+/); el.textContent = '';
    var spans = words.map(function (w, i) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s); if (i < words.length - 1) el.appendChild(document.createTextNode(' ')); return s; });
    if (RM) { spans.forEach(function (s) { s.classList.add('lit'); }); return; }
    var on = false, raf = 0;
    function tick() {
      raf = 0; var r = el.getBoundingClientRect(), vh = innerHeight;
      var k = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.55)));
      var n = Math.round(k * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('lit', i < n); });
    }
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) tick(); }).observe(el);
    addEventListener('scroll', function () { if (on && !raf) raf = requestAnimationFrame(tick); }, { passive: true });
  });

  /* Zeitzonen-Helfer (Brisbane) */
  function nowIn(tz) {
    var p = new Intl.DateTimeFormat('en-AU', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { wd: wd, min: (+o.hour % 24) * 60 + (+o.minute), y: +o.year, m: +o.month, d: +o.day };
  }
  function mins(s) { var a = s.split(':'); return +a[0] * 60 + +a[1]; }
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ap; }

  /* x-lhh-week: Wochenleiste — Öffnungszeit als Balken zwischen 8 und 18 Uhr, heute markiert, Strich bei „jetzt“ */
  $$('[data-fx~="x-lhh-week"]').forEach(function (el) {
    var tz = el.getAttribute('data-tz'), H = JSON.parse(el.getAttribute('data-hours')), n = nowIn(tz);
    var names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], order = [1, 2, 3, 4, 5, 6, 0], A = 480, Z = 1080;
    order.forEach(function (d, i) {
      var h = H[String(d)], row = document.createElement('div'); row.className = 'd' + (d === n.wd ? ' today' : '');
      var bar = '<span class="bar">';
      if (h) { var a = mins(h[0]), z = mins(h[1]); bar += '<i style="left:' + ((a - A) / (Z - A) * 100) + '%;width:' + ((z - a) / (Z - A) * 100) + '%;transition-delay:' + (i * 90) + 'ms"></i>'; }
      if (d === n.wd && n.min > A && n.min < Z) bar += '<b class="now" style="left:' + ((n.min - A) / (Z - A) * 100) + '%"></b>';
      bar += '</span>';
      row.innerHTML = '<span>' + names[d] + '</span>' + bar + '<span>' + (h ? fmt(mins(h[0])) + ' – ' + fmt(mins(h[1])) : 'Closed') + '</span>';
      el.appendChild(row);
    });
    seen(el, function () { el.classList.add('go'); });
  });

  /* x-lhh-days: die nächsten 8 Öffnungstage als Auswahl-Chips (Zeitzone Brisbane) */
  $$('[data-fx~="x-lhh-days"]').forEach(function (el) {
    var n = nowIn('Australia/Brisbane'), open = [2, 3, 4, 5, 6], base = Date.UTC(n.y, n.m - 1, n.d), out = 0;
    for (var i = 1; out < 8 && i < 20; i++) {
      var dt = new Date(base + i * 864e5), wd = dt.getUTCDay();
      if (open.indexOf(wd) < 0) continue;
      var txt = dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
      var l = document.createElement('label'); l.className = 'chip'; l.style.transitionDelay = (out * 60) + 'ms';
      l.innerHTML = '<input type="radio" name="day"><span></span>'; l.querySelector('input').value = txt; l.querySelector('span').textContent = txt;
      el.appendChild(l); out++;
    }
    seen(el, function () { el.classList.add('go'); }, { rootMargin: '0px' });
    var mo = new MutationObserver(function () { if (!el.closest('[hidden]')) el.classList.add('go'); });
    mo.observe(el.closest('form'), { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  });

  /* Formular: FormSubmit per fetch, ?test zeigt nur den Dank, Rückfall mailto */
  var f = document.getElementById('bform');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    var done = function () { f.classList.add('sent'); };
    if (/[?&]test\b/.test(location.search)) { done(); return; }
    var data = new FormData(f);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (r) { if (!r.ok) throw 0; done(); })
      .catch(function () {
        var body = []; data.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Appointment request · Luxe Haus of Hair') + '&body=' + encodeURIComponent(body.join('\n'));
        done();
      });
  });
})();
