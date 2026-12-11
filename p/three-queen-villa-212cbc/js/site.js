/* Three Queen Villa — Demo (Veranda Films). Eigenes Skript: Story-Bühne mit Bauchbinden, Handy-Kapitel,
   Tageszeit-Regler mit Sternenhimmel, Entfernungs-Ringe, Anreisetage, Buchungsanfrage, Karte. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var desk = H.classList.contains('desk');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('noanim');
  var TZ = 'Asia/Makassar';
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function inView(el, cb, opt) {
    if (!('IntersectionObserver' in W)) { cb(el, true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.target, e.isIntersecting, e); }); }, opt || { threshold: 0.2 }).observe(el);
  }
  function play(v) { if (!v) return; if (!v.getAttribute('src') && v.getAttribute('data-src')) v.src = v.getAttribute('data-src'); var p = v.play(); if (p) p.catch(function () {}); }

  /* Kopfzeile wird über dem Hero durchsichtig, danach hell */
  var head = $('.head');
  function onScroll() { head.classList.toggle('solid', W.scrollY > innerHeight * 0.72); }
  W.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- x-story-stage + x-lower-third + x-chapter-rail (Desktop) ---------- */
  var chaps = $$('.chap');
  var stage = $('.stage');
  if (stage && chaps.length) {
    var vids = $$('video', stage), lt = $('.lt-stage', stage), bign = $('.bign', stage), rail = $$('.rail a', stage), cur = -1;
    var data = chaps.map(function (c) { var m = $('.mclip .lt', c); return { n: $('b', m).textContent, t: $('span', m).firstChild.textContent, s: $('small', m).textContent }; });
    var setActive = function (i) {
      if (i === cur) return; cur = i;
      vids.forEach(function (v, k) {
        if (k >= i - 1 && k <= i + 2) { if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); v.load(); } }
        v.classList.toggle('on', k === i);
        if (k === i && !RM) play(v); else v.pause();
      });
      lt.innerHTML = '<b>' + data[i].n + '</b><span>' + data[i].t + '<small>' + data[i].s + '</small></span>';
      lt.classList.remove('swap'); void lt.offsetWidth; lt.classList.add('swap');
      bign.textContent = data[i].n;
      rail.forEach(function (a, k) { a.classList.toggle('on', k === i); });
    };
    if (desk || matchMedia('(min-width:901px)').matches) {
      setActive(0);
      var pick = function () { var k = 0; chaps.forEach(function (c, i) { if (c.getBoundingClientRect().top < innerHeight * 0.62) k = i; }); setActive(k); };
      W.addEventListener('scroll', pick, { passive: true }); pick();
      // erstes Video erst laden, wenn die Geschichte in Sicht kommt
      inView(stage, function (el, vis) { if (vis && vids[cur]) play(vids[cur]); else vids.forEach(function (v) { v.pause(); }); }, { threshold: 0.05 });
    }
  }

  /* ---------- Handy: Kapitel-Clips spielen nur im Bild ---------- */
  if (!matchMedia('(min-width:901px)').matches) {
    $$('.mclip video').forEach(function (v) {
      inView(v, function (el, vis) { if (vis && !RM) play(v); else v.pause(); }, { threshold: 0.45 });
    });
  }

  /* ---------- x-daylight: Morgen → Goldene Stunde → Blaue Stunde ---------- */
  var box = $('.dlbox'), rng = $('#dlr');
  if (box && rng) {
    var gold = $('.dl-gold', box), nacht = $('.dl-nacht', box), tag = $('#dltag'), stars = $('.stars', box), btns = $$('.dlticks button');
    var touched = false;
    var set = function (v) {
      v = Math.max(0, Math.min(200, v));
      var g = Math.min(1, v / 100), n = Math.max(0, (v - 100) / 100);
      gold.style.opacity = g; nacht.style.opacity = n; stars.style.opacity = n * 0.9;
      tag.textContent = v < 50 ? 'Morning · photo' : v < 150 ? 'Golden hour · AI visualisation' : 'Blue hour · AI visualisation';
      var on = v < 50 ? 0 : v < 150 ? 1 : 2;
      btns.forEach(function (b, k) { b.classList.toggle('on', k === on); });
      if (+rng.value !== Math.round(v)) rng.value = Math.round(v);
      starOn = n > 0.05;
    };
    rng.addEventListener('input', function () { touched = true; set(+rng.value); });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        touched = true; var from = +rng.value, to = +b.getAttribute('data-v'), t0 = performance.now();
        (function step(t) { var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); set(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
      });
    });
    // Scrollen treibt den Regler, bis man selbst zieht
    var sec = $('#light');
    var onS = function () {
      if (touched || RM) return;
      var r = sec.getBoundingClientRect(), tot = r.height + innerHeight * 0.2;
      var p = (innerHeight * 0.85 - r.top) / tot;
      if (p > -0.1 && p < 1.2) set(Math.max(0, Math.min(1, (p - 0.12) / 0.6)) * 200);
    };
    W.addEventListener('scroll', onS, { passive: true });

    /* x-starfield: funkelnde Sterne im Himmel, nur bei Nacht und im Bild */
    var starOn = false, cx = stars.getContext('2d'), S = [], vis = false;
    var size = function () { var w = stars.clientWidth, h = stars.clientHeight, d = Math.min(devicePixelRatio || 1, 2); stars.width = w * d; stars.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); S = []; for (var i = 0; i < 70; i++) S.push({ x: Math.random() * w, y: Math.random() * h * Math.random(), r: Math.random() * 1.2 + 0.3, p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.6 }); };
    size(); W.addEventListener('resize', size);
    inView(box, function (el, v) { vis = v; }, { threshold: 0 });
    (function loop(t) {
      if (vis && starOn) {
        cx.clearRect(0, 0, stars.width, stars.height);
        for (var i = 0; i < S.length; i++) { var a = S[i], al = 0.35 + 0.65 * Math.abs(Math.sin(a.p + t / 1000 * a.s)); cx.globalAlpha = al; cx.fillStyle = '#fff8e6'; cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.283); cx.fill(); }
      }
      requestAnimationFrame(loop);
    })(0);
    set(0);
  }

  /* ---------- x-distance-rings ---------- */
  var ringBox = $('.rings');
  if (ringBox) {
    var P = [['Pasola field', 90, -62], ['Pantai Pahiwi', 260, 152], ['Rua Beach', 8000, -18], ['Lapopu Waterfall', 18000, 100], ['Tambolaka Airport', 54000, -120]];
    var R = [70, 130, 200, 250, 285], g = $('.pts', ringBox), ns = 'http://www.w3.org/2000/svg', out = '';
    P.forEach(function (p, i) {
      var a = p[2] * Math.PI / 180, r = R[i], x = 300 + Math.cos(a) * r, y = 300 + Math.sin(a) * r;
      var lab = p[1] >= 1000 ? (p[1] / 1000) + ' km' : p[1] + ' m', anchor = Math.cos(a) < -0.2 ? 'end' : Math.cos(a) > 0.2 ? 'start' : 'middle', dx = anchor === 'end' ? -12 : anchor === 'start' ? 12 : 0;
      out += '<g class="pt" style="opacity:0;transition:opacity .6s ' + (0.3 + i * 0.25) + 's"><line x1="300" y1="300" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#e8b46a" stroke-opacity=".25"/><circle class="dot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6"/>' +
        '<text x="' + (x + dx).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" fill="#fff" font-size="15" font-weight="700" text-anchor="' + anchor + '">' + p[0] + '</text>' +
        '<text x="' + (x + dx).toFixed(1) + '" y="' + (y + 14).toFixed(1) + '" fill="#e8b46a" font-size="13" text-anchor="' + anchor + '">' + lab + '</text></g>';
    });
    g.innerHTML = out;
    inView(ringBox, function (el, v) { if (v) $$('.pt', el).forEach(function (p) { p.style.opacity = 1; }); }, { threshold: 0.3 });
  }

  /* ---------- Sterne-Balken ---------- */
  var bars = $('#bars'); if (bars) inView(bars, function (el, v) { if (v) el.classList.add('on'); }, { threshold: 0.4 });

  /* ---------- x-arrival-days: nächste 120 Tage in Sumba-Zeit ---------- */
  var arr = $('#arr');
  if (arr) {
    var f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    var o = D.createElement('option'); o.value = ''; o.textContent = 'Choose your arrival day'; arr.appendChild(o);
    for (var i = 0; i < 120; i++) { var d = new Date(Date.now() + i * 864e5); o = D.createElement('option'); o.textContent = f.format(d).replace(/^(\w+) /, '$1, '); arr.appendChild(o); }
  }

  /* Zimmer-Knopf wählt das Zimmer im Formular vor */
  $$('[data-room]').forEach(function (b) {
    b.addEventListener('click', function () { var r = $('input[name=room][value="' + b.getAttribute('data-room') + '"]'); if (r) r.checked = true; });
  });

  /* ---------- Anfrage senden (FormSubmit, ?test = nur Danke-Karte, Rückfall mailto) ---------- */
  var form = $('#bf'), sheet = $('#sheet');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (/[?&]test/.test(location.search)) { sheet.classList.add('sent'); return; }
    var fd = new FormData(form);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
      .then(function (r) { if (!r.ok) throw 0; sheet.classList.add('sent'); })
      .catch(function () {
        location.href = 'mailto:threequeenvilla@gmail.com?subject=' + encodeURIComponent('Stay request · Three Queen Villa') + '&body=' + encodeURIComponent(
          'Arrival: ' + (fd.get('arrival') || '') + '\nNights: ' + (fd.get('nights') || '') + '\nGuests: ' + (fd.get('guests') || '') + '\nRoom: ' + (fd.get('room') || '') + '\n' + (fd.get('name') || '') + ' · ' + (fd.get('whatsapp') || '') + '\n' + (fd.get('message') || ''));
      });
  });

  /* ---------- Karte: Google-Rahmen erst im Bild ---------- */
  var mb = $('#mapbox');
  if (mb) inView(mb, function (el, v) {
    if (v && !el._m) {
      el._m = 1; var fr = D.createElement('iframe'); fr.loading = 'lazy'; fr.referrerPolicy = 'no-referrer-when-downgrade'; fr.title = 'Map: Three Queen Villa, Wanokaka';
      fr.src = 'https://www.google.com/maps?q=-9.7430813,119.4506213&z=14&output=embed';
      el.insertBefore(fr, el.firstChild);
    }
  }, { threshold: 0.1 });
})();
