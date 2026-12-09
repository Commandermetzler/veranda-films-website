/* Azzopardi Butchers — Demo (Veranda Films). Eigenes Skript: Story-Bühne, Handy-Kapitel, Rechner, Garstufe, Bestellzettel. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var desk = H.classList.contains('desk');
  var TZ = 'Australia/Adelaide';
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function inView(el, cb, th) {
    if (!('IntersectionObserver' in W)) { cb(el, true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.target, e.isIntersecting); }); }, { threshold: th || 0.2 }).observe(el);
  }

  /* Kopfzeile: nach dem ersten Scrollen deckend */
  var head = $('.head');
  var rot = $('.rot');
  function onScrollHead() { head.classList.toggle('solid', W.scrollY > 40); if (rot) { var h = W.scrollY < innerHeight * 0.8; rot.style.opacity = h ? 0 : 1; rot.style.pointerEvents = h ? 'none' : ''; } }
  W.addEventListener('scroll', onScrollHead, { passive: true }); onScrollHead();

  /* ---------- STORY-BÜHNE (nur Desktop) ---------- */
  var story = $('#story');
  if (desk && story) {
    var cv = $('#cv'), ctx = cv.getContext('2d');
    cv.width = 1600; cv.height = 900;
    var poster = new Image(); poster.src = 'media/k0-hero-1920.webp';
    poster.onload = function () { if (!drawn) ctx.drawImage(poster, 0, 0, 1600, 900); };
    var drawn = false;
    var N = 4, vids = [], ready = [true, true, true, true], frames = [81, 81, 113, 0], FPS = 16, cur = [0, 0, 0, 0], loadStarted = false;
    var holds = [$('#h1'), $('#h2'), $('#h3'), $('#h4')], bars = [$('#sb0'), $('#sb1'), $('#sb2'), $('#sb3')], labels = $('#labels'), th = $('#th'), tht = $('#tht'), lh = $('#lh');
    var STEPS = ['The counter', 'On the block', 'The coil', 'Wrapped'];ready = [];
    function loadVid(i) {
      return fetch('media/scrub-' + (i + 1) + '.mp4').then(function (r) { return r.blob(); }).then(function (b) {
        var v = D.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(b);
        v.addEventListener('seeked', function () { if (active === i) { ctx.drawImage(v, 0, 0, 1600, 900); drawn = true; } });
        vids[i] = v; ready[i] = true; v.load();
      });
    }
    function loadRest() { if (loadStarted) return; loadStarted = true; loadVid(1).then(function () { return loadVid(2); }); }
    setTimeout(function () { loadVid(0); }, 300);
    W.addEventListener('scroll', loadRest, { once: true, passive: true });
    holds.forEach(function (h) { h.src = h.getAttribute('data-src'); });
    var active = 0, target = 0, last = -1;
    function prog() {
      var r = story.getBoundingClientRect(), tot = story.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / tot));
    }
    function tick() {
      var p = prog(), q = (p - 0.03) / 0.94, seg = 1 / N;
      var s = Math.min(N - 1, Math.max(0, Math.floor(Math.max(0, q) / seg))), local = Math.max(0, Math.min(1, (q - s * seg) / seg));
      if (q < 0) local = 0;
      active = s;
      var film = Math.min(1, local / 0.45); var holdAt = frames[s] ? 0.45 : 0.04;
      var fr = Math.round(film * (frames[s] - 1));
      cur[s] += (fr - cur[s]) * 0.18;
      var want = Math.round(cur[s]);
      if (frames[s] && ready[s] && vids[s] && want !== last) { last = want; try { vids[s].currentTime = (want + 0.5) / FPS; } catch (e) {} }
      if (frames[s] && !ready[s] && q > 0) lh.style.display = 'block'; else lh.style.display = 'none';
      holds.forEach(function (h, i) { h.classList.toggle('on', i === s && local > holdAt && q > 0); });
      bars.forEach(function (b, i) { var on = (i === s && local > 0.3) || (i === s - 1 && local < 0.06); b.classList.toggle('on', on && q > 0); });
      labels.classList.toggle('on', s === 1 && local > 0.47);
      th.style.height = Math.max(4, p * 96) + '%';
      tht.textContent = STEPS[s] + ' · ' + String(s + 1).padStart(2, '0') + ' / 04';
      requestAnimationFrame(tick);
    }
    var lastS = -1;
    requestAnimationFrame(tick);
    W.__story = { go: function (p) { W.scrollTo(0, story.offsetTop + p * (story.offsetHeight - innerHeight)); } };
  }

  /* ---------- Handy-Kapitel ---------- */
  if (!desk) {
    $$('.chap video').forEach(function (v) {
      var played = false, art = v.parentNode;
      var btn = D.createElement('button'); btn.className = 'replay'; btn.type = 'button'; btn.textContent = 'Replay ↺';
      btn.onclick = function () { v.currentTime = 0; v.play(); };
      v.insertAdjacentElement('afterend', btn);
      v.addEventListener('ended', function () { v.pause(); });
      inView(v, function (el, vis) {
        if (vis && !played && !H.classList.contains('noanim')) { played = true; if (!v.src) v.src = v.getAttribute('data-clip'); v.play().catch(function () {}); }
      }, 0.55);
    });
  }

  /* ---------- Sterne-Balken + Bons ---------- */
  var bars2 = $('#bars'); if (bars2) inView(bars2, function (el, v) { if (v) el.classList.add('on'); }, 0.4);
  $$('.bon').forEach(function (b, i) {
    b.style.opacity = 0;
    inView(b, function (el, v) {
      if (v && !el._d) { el._d = 1; el.animate([{ opacity: 0, transform: 'translateY(-30px) rotate(' + (i % 2 ? 6 : -6) + 'deg)' }, { opacity: 1, transform: 'rotate(' + (i % 2 ? -2 : 2) + 'deg)' }, { opacity: 1, transform: 'rotate(' + (i % 2 ? 1 : -1) + 'deg)' }], { duration: 900 + i * 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }); }
    }, 0.25);
  });

  /* ---------- BBQ-Rechner ---------- */
  var g = $('#g'), gv = $('#gv'), ap = $('#ap'), gp = 275;
  function calc() {
    var n = +g.value, tot = n * gp / 1000; gv.textContent = n;
    $('#r1').textContent = (tot * 0.4).toFixed(1); $('#r2').textContent = (tot * 0.35).toFixed(1); $('#r3').textContent = (tot * 0.25).toFixed(1);
  }
  if (g) {
    g.addEventListener('input', calc);
    $$('button', ap).forEach(function (b) { b.addEventListener('click', function () { $$('button', ap).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); gp = +b.getAttribute('data-g'); calc(); }); });
    calc();
    $('#sendlist').addEventListener('click', function () {
      $('#ordertxt').value = 'BBQ for ' + g.value + ': ' + $('#r1').textContent + ' kg snags, ' + $('#r2').textContent + ' kg steak, ' + $('#r3').textContent + ' kg chops';
      $('#ordertxt').dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  /* ---------- Garstufe ---------- */
  var DN = [['Rare', '50–52 °C inside', '#b3242f', '#c2343b'], ['Medium rare', '55–57 °C inside', '#c2343b', '#d0646a'], ['Medium', '60–63 °C inside', '#d06f6a', '#b58474'], ['Medium well', '65–69 °C inside', '#b58a78', '#9d7d6c'], ['Well done', '70+ °C inside', '#8f7363', '#7d6456']];
  var dn = $('#dn');
  function done() { var d = DN[+dn.value]; $('#dnn').textContent = d[0]; $('#dnt').textContent = d[1]; $('#sk').setAttribute('fill', d[2]); }
  if (dn) { dn.addEventListener('input', done); done(); }

  /* ---------- Abholtage (nächste 10 Öffnungstage, Zeitzone Adelaide) ---------- */
  var sel = $('#pickup');
  if (sel) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var wd = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short' });
    var t = Date.now(), n = 0, o = D.createElement('option'); o.textContent = 'Choose a day'; o.value = ''; sel.appendChild(o);
    for (var i = 0; i < 16 && n < 10; i++) {
      var d = new Date(t + i * 864e5);
      if (wd.format(d) === 'Sun') continue;
      o = D.createElement('option'); o.textContent = fmt.format(d).replace(/,?\s/, ', ') + (wd.format(d) === 'Sat' ? ' (until 11:30)' : ''); sel.appendChild(o); n++;
    }
  }

  /* ---------- Bestellzettel ---------- */
  var form = $('#of'), sheet = $('#sheet');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (/[?&]test/.test(location.search)) { sheet.classList.add('sent'); return; }
    var fd = new FormData(form);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
      .then(function (r) { if (!r.ok) throw 0; sheet.classList.add('sent'); })
      .catch(function () {
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Pre-order · Azzopardi Butchers') + '&body=' + encodeURIComponent((fd.get('order') || '') + '\nPick-up: ' + (fd.get('pickup') || '') + '\n' + (fd.get('name') || '') + ' ' + (fd.get('phone') || ''));
      });
  });

  /* ---------- Karte: Google-Rahmen erst im Bild, eigene Lagekarte bleibt darunter ---------- */
  var mb = $('#mapbox');
  if (mb) inView(mb, function (el, v) {
    if (v && !el._m) {
      el._m = 1; var f = D.createElement('iframe'); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.title = 'Map: Azzopardi Butchers, Whyalla';
      f.src = 'https://www.google.com/maps?q=Azzopardi+Butchers+87-89+Essington+Lewis+Ave+Whyalla+SA&output=embed';
      el.insertBefore(f, el.querySelector('.mapcard'));
    }
  }, 0.1);

  var sg = $('.sign'); if (sg) inView(sg, function (el, v) { if (v) el.classList.add('lit'); }, 0.5);
  /* Karten-Puls (eigene SVG-Lagekarte) */
  var pulse = $('.pulse');
  if (pulse && pulse.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) pulse.animate([{ transform: 'scale(.6)', opacity: .5 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 1800, iterations: Infinity, easing: 'ease-out' }).effect.target.style.transformOrigin = '322px 158px';
})();
