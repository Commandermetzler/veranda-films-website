/* Notnats Butchery — Demo (Veranda Films). Eigenes Skript: Story-Bühne, Handy-Kapitel, Smoke-Timer, Brett, Bestellzettel. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var desk = H.classList.contains('desk');
  var TZ = 'Australia/Sydney';
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function inView(el, cb, th) {
    if (!('IntersectionObserver' in W)) { cb(el, true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.target, e.isIntersecting); }); }, { threshold: th || 0.2 }).observe(el);
  }

  /* Kopfzeile: nach dem ersten Scrollen deckend */
  var head = $('.head');
  function onScrollHead() { head.classList.toggle('solid', W.scrollY > 40); }
  W.addEventListener('scroll', onScrollHead, { passive: true }); onScrollHead();

  /* ---------- STORY-BÜHNE (nur Desktop) ---------- */
  var story = $('#story');
  if (desk && story) {
    var cv = $('#cv'), ctx = cv.getContext('2d');
    cv.width = 1600; cv.height = 900;
    var N = 4, FPS = 16, frames = [0, 81, 112, 81], vids = [], ready = [true, false, false, false], cur = [0, 0, 0, 0], loadStarted = false;
    var holds = [$('#h0'), $('#h1'), $('#h2'), $('#h3'), $('#h4')], bars = [$('#sb0'), $('#sb1'), $('#sb2'), $('#sb3')];
    var labels = $('#labels'), th = $('#th'), tht = $('#tht'), lh = $('#lh');
    var STEPS = ['Rubbed', 'The range', 'On the smoke', 'Pulled'];
    var active = 0, last = -1;
    function loadVid(i) {
      return fetch('media/scrub-' + i + '.mp4').then(function (r) { return r.blob(); }).then(function (b) {
        var v = D.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(b);
        v.addEventListener('seeked', function () { if (active === i) ctx.drawImage(v, 0, 0, 1600, 900); });
        vids[i] = v; ready[i] = true; v.load();
      });
    }
    function loadRest() { if (loadStarted) return; loadStarted = true; loadVid(2).then(function () { return loadVid(3); }); }
    setTimeout(function () { loadVid(1); }, 300);
    W.addEventListener('scroll', loadRest, { once: true, passive: true });
    holds.forEach(function (h) { h.src = h.getAttribute('data-src'); });
    /* Flacker-Kurve für den Übergang roh → gewürzt (zwei Standbilder, keine Video-Unschärfe) */
    function flick(x) { if (x <= 0) return 0; if (x >= 1) return 1; var b = x * x * (3 - 2 * x); return Math.max(0, Math.min(1, b + (x < .6 ? Math.sin(x * 40) * .12 * (1 - x) : 0))); }
    function prog() { var r = story.getBoundingClientRect(), tot = story.offsetHeight - innerHeight; return Math.min(1, Math.max(0, -r.top / tot)); }
    function tick() {
      var p = prog(), q = (p - 0.04) / 0.93, seg = 1 / N;
      var s = Math.min(N - 1, Math.max(0, Math.floor(Math.max(0, q) / seg))), local = q < 0 ? 0 : Math.max(0, Math.min(1, (q - s * seg) / seg));
      active = s;
      if (s === 0) {
        holds[0].style.opacity = 1; holds[1].style.opacity = flick(local / 0.45);
        holds.slice(2).forEach(function (h) { h.style.opacity = ''; h.classList.remove('on'); });
        cv.style.opacity = 0;
      } else {
        holds[0].style.opacity = 0; holds[1].style.opacity = 0; cv.style.opacity = 1;
        var film = Math.min(1, local / 0.42), fr = Math.round(film * (frames[s] - 1));
        cur[s] += (fr - cur[s]) * 0.18;
        var want = Math.round(cur[s]);
        if (ready[s] && vids[s] && (want !== last || W.__lastS !== s)) { last = want; W.__lastS = s; try { vids[s].currentTime = (want + 0.5) / FPS; } catch (e) {} }
        lh.style.display = ready[s] ? 'none' : 'block';
        holds.forEach(function (h, i) { if (i >= 2) h.classList.toggle('on', i === s + 1 && local > 0.44); });
        /* Rückweg: bis das Video bereit ist, das Standbild der Szene zeigen */
        if (!ready[s]) holds[s + 1].classList.add('on');
      }
      bars.forEach(function (b, i) { var on = (i === s && local > 0.3) || (i === s - 1 && local < 0.06); b.classList.toggle('on', on && q > 0); });
      labels.classList.toggle('on', s === 1 && local > 0.46);
      th.style.height = Math.max(4, p * 96) + '%';
      var shown = s; if (local <= 0.12 && s > 0) shown = s - 1;
      if (s === 0 && local < 0.25) tht.textContent = 'Raw · 00 / 04'; else tht.textContent = STEPS[shown] + ' · ' + String(shown + 1).padStart(2, '0') + ' / 04';
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    W.__story = { go: function (p) { W.scrollTo(0, story.offsetTop + p * (story.offsetHeight - innerHeight)); } };
  }

  /* ---------- Handy-Kapitel ---------- */
  if (!desk) {
    $$('.chap video').forEach(function (v) {
      var played = false;
      var btn = D.createElement('button'); btn.className = 'replay'; btn.type = 'button'; btn.textContent = 'Replay ↺';
      btn.onclick = function () { if (!v.src) v.src = v.getAttribute('data-clip'); v.currentTime = 0; v.play(); };
      v.insertAdjacentElement('afterend', btn);
      v.addEventListener('ended', function () { v.pause(); });
      inView(v, function (el, vis) {
        if (vis && !played && !H.classList.contains('noanim')) { played = true; if (!v.src) v.src = v.getAttribute('data-clip'); v.play().catch(function () {}); }
      }, 0.55);
    });
  }

  /* ---------- Sterne-Balken + Bewertungskarten ---------- */
  var bars2 = $('#bars'); if (bars2) inView(bars2, function (el, v) { if (v) el.classList.add('on'); }, 0.4);
  $$('.rev').forEach(function (r) {
    if (!matchMedia('(hover:hover)').matches) return;
    r.addEventListener('pointermove', function (e) { var b = r.getBoundingClientRect(); r.style.transform = 'translateY(-6px) rotate(' + (((e.clientX - b.left) / b.width - .5) * 1.6).toFixed(2) + 'deg)'; });
    r.addEventListener('pointerleave', function () { r.style.transform = ''; });
    r.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)';
  });

  /* ---------- Smoke-Timer (Faustregel, keine Preise) ---------- */
  var kg = $('#kg'), plan = $('#plan'), mode = 'slice';
  function smoke() {
    var w = +kg.value; $('#kgv').textContent = w.toFixed(1);
    var r = mode === 'pull' ? [1.5, 2] : [1.25, 1.5];
    var a = Math.round(w * r[0]), b = Math.round(w * r[1]); if (b === a) b = a + 1;
    $('#hrs').textContent = a + '–' + b;
    $('#tmp').textContent = mode === 'pull' ? '~ 95 °C' : '~ 85 °C';
    $('#dial').style.left = (mode === 'pull' ? 82 : 62) + '%';
  }
  if (kg) {
    kg.addEventListener('input', smoke);
    $$('button', plan).forEach(function (b) { b.addEventListener('click', function () { $$('button', plan).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); mode = b.getAttribute('data-p'); smoke(); }); });
    smoke();
    $('#sendshoulder').addEventListener('click', function () { setOrder('Pork shoulder, about ' + kg.value + ' kg (for ' + (mode === 'pull' ? 'pulling' : 'slicing') + ')'); });
  }
  function setOrder(t) { var o = $('#ordertxt'); if (!o) return; o.value = t; o.dispatchEvent(new Event('input', { bubbles: true })); }

  /* ---------- Brett: Schicht für Schicht ---------- */
  var build = $('#board');
  if (build) {
    var steps = $$('.bstep', build), lays = $$('.lay', build), dots = $$('.bdots i', build), word = $('#bword'), curB = -1, tw = 0;
    var setB = function (i) {
      if (i === curB) return; curB = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      lays.forEach(function (l, k) { l.classList.toggle('in', k < i); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k < i); });
      word.classList.add('out'); clearTimeout(tw);
      tw = setTimeout(function () { word.textContent = steps[i].getAttribute('data-word'); word.classList.remove('out'); }, 260);
    };
    var pick = function () {
      var best = 0, d = 1e9, m = innerHeight * .5;
      if (innerWidth < 900) steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * .78) best = k; });
      else steps.forEach(function (s, k) { var r = s.getBoundingClientRect(), c = Math.abs((r.top + r.bottom) / 2 - m); if (c < d) { d = c; best = k; } });
      setB(best);
    };
    W.addEventListener('scroll', pick, { passive: true }); W.addEventListener('resize', pick); pick();
    $('#orderboard').addEventListener('click', function () { setOrder('BBQ board: 2 T-bones, 6 thin snags, 3 eye fillet steaks, 3 lamb chops'); });
    W.__board = { go: function (i) { steps[i].scrollIntoView({ block: 'center' }); } };
  }

  /* ---------- Bestell-Art ---------- */
  var kind = $('#kind');
  if (kind) $$('button', kind).forEach(function (b) { b.addEventListener('click', function () { $$('button', kind).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); $('#kindv').value = b.textContent; }); });

  /* ---------- Abholtage (nächste 10 Öffnungstage, Zeitzone Sydney) ---------- */
  var sel = $('#pickup');
  if (sel) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var wd = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short' });
    var t = Date.now(), n = 0, o = D.createElement('option'); o.textContent = 'Choose a day'; o.value = ''; sel.appendChild(o);
    for (var i = 0; i < 16 && n < 10; i++) {
      var d = new Date(t + i * 864e5);
      if (wd.format(d) === 'Sun') continue;
      o = D.createElement('option'); o.textContent = fmt.format(d).replace(/,?\s/, ', ') + (wd.format(d) === 'Sat' ? ' (until 2:30)' : ''); sel.appendChild(o); n++;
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
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Pre-order · Notnats Butchery') + '&body=' + encodeURIComponent((fd.get('type') || '') + ': ' + (fd.get('order') || '') + '\nPick-up: ' + (fd.get('pickup') || '') + '\n' + (fd.get('name') || '') + ' ' + (fd.get('phone') || ''));
      });
  });

  /* ---------- Karte: Google-Rahmen erst im Bild, eigene Lagekarte bleibt darunter ---------- */
  var mb = $('#mapbox');
  if (mb) inView(mb, function (el, v) {
    if (v && !el._m) {
      el._m = 1; var f = D.createElement('iframe'); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.title = 'Map: Notnats Butchery, West Bathurst';
      f.src = 'https://www.google.com/maps?q=Notnats+Butchery+280+Lambert+St+West+Bathurst+NSW&output=embed';
      el.insertBefore(f, el.querySelector('.mapcard'));
    }
  }, 0.1);
  var pulse = $('.pulse');
  if (pulse && pulse.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) { pulse.style.transformOrigin = '250px 182px'; pulse.style.transformBox = 'view-box'; pulse.animate([{ transform: 'scale(.6)', opacity: .5 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 1800, iterations: Infinity, easing: 'ease-out' }); }
})();
