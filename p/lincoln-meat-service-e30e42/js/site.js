/* Lincoln Meat Service — Story-Scroll-Demo (Blueprint „metzger“, 09.12.2026). Kein GSAP, kein Lenis. */
(function () {
  'use strict';
  var D = document.documentElement, $ = function (s, r) { return (r || document).querySelector(s); },
    $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var desk = D.classList.contains('desk'), still = D.classList.contains('noanim') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  var Q = new URLSearchParams(location.search), clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var DATA = window.CM || {};

  /* ---------- Kopfleiste ---------- */
  var top = $('#top');
  var onTop = function () { top.classList.toggle('scrolled', scrollY > innerHeight * .6); };
  addEventListener('scroll', onTop, { passive: true }); onTop();

  /* ---------- Sichtbar-Klassen ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('inview'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: .08 });
  $$('.rv').forEach(function (el) { io.observe(el); });

  /* ================= STORY-SCROLL (Desktop): Bildfolge auf Canvas, vom Scrollen abgespielt ================= */
  var story = $('#story'), stage = $('.stage', story), cv = $('canvas', stage);
  if (desk && cv && DATA.seq) {
    /* Je Szene ein Video, in dem jedes Bild ein Schlüsselbild ist (16 Bilder/s). Scrollen setzt currentTime, das Bild wird auf den Canvas gemalt.
       Hält eine Szene an, blendet das scharfe Schlüsselbild (2560 px) über das Video: im Stand ist das Bild immer gestochen scharf. */
    var SEQ = DATA.seq, FPS = 16, N = SEQ.length, HEAD = .04, TAIL = .03, PLAY = .6, TEXT = .2;
    var ctx = cv.getContext('2d'), vids = [], ready = SEQ.map(function () { return 0; }), started = [];
    var scenes = $$('.scene', stage), stops = $$('.road .stop', stage), holds = $$('.hold', stage), kmn = $('#kmn'), loadEl = $('#load'), cubes = $$('.skewer .cube', stage);
    var want = { s: 0, f: 0 }, cur = 0, tgt = 0, drawn = '', raf = 0, moved = 0;   // moved: erst nach dem ersten Scrollen alle Szenen nachladen
    var offs = []; SEQ.reduce(function (a, n, i) { offs[i] = a; return a + n; }, 0);

    var blit = function (s) {
      var v = vids[s]; if (!v || !ready[s] || v.readyState < 2) return;
      var sc = Math.max(cv.width / v.videoWidth, cv.height / v.videoHeight), w = v.videoWidth * sc, h = v.videoHeight * sc;
      ctx.drawImage(v, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      drawn = s + '_' + v.__f; cv.classList.add('on');
    };
    var size = function () {
      var dpr = Math.min(devicePixelRatio || 1, 1.5), w = Math.min(stage.clientWidth * dpr, 1920), h = w * stage.clientHeight / stage.clientWidth;
      cv.width = Math.round(w); cv.height = Math.round(h); drawn = ''; blit(want.s);
    };
    var seek = function () {
      var s = want.s, v = vids[s];
      loadEl.classList.toggle('show', !ready[s]);
      if (!v || !ready[s] || v.seeking) return;
      if (s + '_' + want.f === drawn) return;
      v.__f = want.f; v.currentTime = Math.min((want.f + .5) / FPS, v.duration - .01);
    };
    var loadScene = function (s) {
      if (s >= N || s < 0 || started[s]) return; started[s] = 1;
      var h = holds[s], hi = h && $('img', h); if (hi && !hi.getAttribute('src')) hi.src = hi.dataset.src;
      var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; vids[s] = v;
      v.addEventListener('seeked', function () { if (want.s === s) { blit(s); seek(); } });
      v.addEventListener('loadeddata', function () { ready[s] = 1; if (want.s === s) { drawn = ''; seek(); } if (moved) loadScene(s + 1); });
      fetch('media/scrub-' + (s + 1) + '.mp4').then(function (r) { return r.blob(); }).then(function (b) { v.src = URL.createObjectURL(b); v.load(); })
        .catch(function () { v.src = 'media/scrub-' + (s + 1) + '.mp4'; });
    };
    var tick = function () {
      cur += (tgt - cur) * .16; if (Math.abs(tgt - cur) < .02) cur = tgt;
      var g = Math.round(cur), s = 0; while (s < N - 1 && g >= offs[s] + SEQ[s]) s++;
      want.s = s; want.f = clamp(g - offs[s], 0, SEQ[s] - 1); seek();
      raf = cur === tgt ? 0 : requestAnimationFrame(tick);
    };
    var onScroll = function () {
      var r = story.getBoundingClientRect(), total = story.offsetHeight - innerHeight, p = clamp(-r.top / total, 0, 1);
      stage.style.setProperty('--ho', clamp(1 - p / (HEAD * .85), 0, 1).toFixed(3));
      stage.style.setProperty('--hy', clamp(p / HEAD, 0, 1).toFixed(3));
      D.classList.toggle('instory', r.top < innerHeight * .5 && r.bottom > innerHeight * .9);
      var q = clamp((p - HEAD) / (1 - HEAD - TAIL), 0, .99999), si = Math.floor(q * N), t = q * N - si;   // Szene + Fortschritt in der Szene
      tgt = p <= HEAD ? 0 : offs[si] + clamp(t / PLAY, 0, 1) * (SEQ[si] - 1);
      if (!raf) raf = requestAnimationFrame(tick);
      if (p > 0 && !moved) { moved = 1; for (var k = 0; k < N; k++) if (ready[k] && !started[k + 1]) { loadScene(k + 1); break; } }
      loadScene(si); loadScene(si + 1);
      /* Ein Wert steuert Text UND Zähler: der Text einer Szene steht ab 20 % ihres Wegs bis 20 % in die nächste hinein. */
      var shown = p <= HEAD ? -1 : (t > TEXT ? si : (t < .06 ? si - 1 : -2));   // -2: kurzer Weg ohne Text zwischen zwei Szenen
      if (p >= 1 - TAIL) shown = N - 1;
      scenes.forEach(function (el, i) { el.classList.toggle('on', i === shown); });
      stage.style.setProperty('--hud', shown !== -1 && p < .995 ? 1 : 0);
      stage.style.setProperty('--v2', shown >= 0 && shown < N - 1 ? 1 : 0);
      stage.style.setProperty('--v3', shown === N - 1 ? 1 : 0);
      stage.style.setProperty('--rp', clamp((p - HEAD) / (1 - HEAD - TAIL), 0, 1).toFixed(4));
      stops.forEach(function (el, i) { el.classList.toggle('done', si > i || (si === i && t >= PLAY)); });
      cubes.forEach(function (el, i) { el.classList.toggle('on', p > HEAD && (si > i || (si === i && t >= .15))); });
      kmn.textContent = '0' + ((shown >= 0 ? shown : si) + 1);
      /* Scharfes Standbild über dem Video, solange die Szene hält (und noch 2 % in die nächste hinein: dort startet der Film im selben Bild). */
      holds.forEach(function (el, i) { el.classList.toggle('on', p > HEAD && ((i === si && t >= PLAY + .03) || (i === si - 1 && t < .02))); });
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', function () { size(); onScroll(); });
    size(); onScroll();
    setTimeout(function () { loadScene(0); }, 300);
    window.__story = { seq: SEQ, ready: ready, go: function (p) { scrollTo(0, story.offsetTop + (story.offsetHeight - innerHeight) * p); } };
  }

  /* ================= Handy: Kapitel-Videos spielen einmal im Bild ================= */
  if (!desk) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target, ch = v.closest('.chap');
        if (e.isIntersecting) {
          if (still) return;
          if (!v.src) { v.src = v.dataset.src; v.addEventListener('ended', function () { ch.classList.add('ended'); }); }
          if (!ch.classList.contains('ended')) { var pr = v.play(); if (pr) pr.catch(function () { }); }
        } else if (!v.paused) v.pause();
      });
    }, { threshold: .55 });
    $$('.chap video').forEach(function (v) { vio.observe(v); });
    $$('.chap .replay').forEach(function (b) { b.addEventListener('click', function () { var ch = b.closest('.chap'), v = $('video', ch); ch.classList.remove('ended'); v.currentTime = 0; v.play(); }); });
  }

  /* ================= Manifest: Wörter leuchten beim Scrollen auf ================= */
  var say = $('.say');
  if (say) {
    var keys = (say.dataset.key || '').split(','), words = say.textContent.trim().split(/\s+/);
    say.innerHTML = words.map(function (w) { var k = keys.some(function (x) { return x && w.replace(/[^A-Za-z]/g, '') === x; }); return '<span class="w' + (k ? ' key' : '') + '">' + w + '</span>'; }).join(' ');
    var ws = $$('.w', say);
    var lit = function () { var r = say.getBoundingClientRect(), p = clamp((innerHeight * .86 - r.top) / (innerHeight * .5 + r.height), 0, 1), n = Math.round(p * ws.length * 1.08); ws.forEach(function (w, i) { w.classList.toggle('lit', i < n); }); };
    if (still) ws.forEach(function (w) { w.classList.add('lit'); }); else { addEventListener('scroll', lit, { passive: true }); lit(); }
  }
  var st = $('.stamps');
  if (st) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); $$('.stamp', st).forEach(function (s, i) { setTimeout(function () { s.classList.add('in'); if (navigator.vibrate && !desk) navigator.vibrate(12); }, 250 + i * 380); }); } }, { threshold: .4 }).observe(st);

  /* ================= Symptom-Finder ================= */
  var ans = $('#ans'), tiles = $$('.tile'), jobsel = $('#jobsel'), F = DATA.finder || {};
  var show = function (k, quiet) {
    var d = F[k]; if (!d) return;
    tiles.forEach(function (t) { var on = t.dataset.k === k; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    ans.innerHTML = '<div class="eyebrow">' + d.eyebrow + '</div><h3>' + d.title + '</h3><p class="t">' + d.text + '</p>' +
      (d.quote ? '<blockquote>' + d.quote + '<cite>' + d.cite + '</cite></blockquote>' : '') + '<p class="src mono">' + d.src + '</p>';
    ans.classList.remove('swap'); void ans.offsetWidth; if (!quiet) ans.classList.add('swap');
    if (jobsel) jobsel.value = d.job;
  };
  tiles.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.k); if (navigator.vibrate && !desk) navigator.vibrate(8); }); });
  show('rwc', true);

  /* ================= Halle: Leiste mit der Maus ziehen ================= */
  var rail = $('.rail');
  if (rail) {
    var down = 0, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = 1; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = 1; rail.classList.add('drag'); } rail.scrollLeft = sl - dx; });
    addEventListener('pointerup', function () { if (!down) return; down = 0; rail.classList.remove('drag'); });
    rail.addEventListener('click', function (e) { if (moved) e.preventDefault(); }, true);
    rail.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) < Math.abs(e.deltaY) && e.shiftKey) { rail.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }

  /* ================= Kilometerzähler ================= */
  var odo = $('.odo');
  if (odo) new IntersectionObserver(function (es, o) {
    if (!es[0].isIntersecting) return; o.disconnect();
    $$('span[data-n]', odo).forEach(function (s, i) {
      var n = +s.dataset.n, k = 0;                       // zählt nur hoch, nie über den Endwert
      if (still) { s.textContent = n; return; }
      var t = setInterval(function () { k++; s.textContent = Math.min(k, n); if (k >= n) clearInterval(t); }, 40 + i * 12);
    });
  }, { threshold: .6 }).observe(odo);

  /* ================= Bild-Parallaxe + Fuß-Wortmarke ================= */
  var pic = $('.visit .pic img'), wm = $('.wordmark'), foot = $('.foot');
  var par = function () {
    if (pic && desk) { var r = pic.parentElement.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) pic.style.transform = 'translate3d(0,' + (-(1 - (r.bottom) / (innerHeight + r.height)) * 14).toFixed(2) + '%,0)'; }
    if (wm) { var f = foot.getBoundingClientRect(); foot.style.setProperty('--fw', clamp((innerHeight - f.top) / (innerHeight * .9), 0, 1).toFixed(3)); }
  };
  if (!still) { addEventListener('scroll', par, { passive: true }); par(); } else if (foot) foot.style.setProperty('--fw', 1);

  /* ================= Laufzettel ================= */
  var daysel = $('#daysel');
  if (daysel) {
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Adelaide', weekday: 'short', day: 'numeric', month: 'short' }), wd = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Adelaide', weekday: 'short' });
    var d = new Date(), n = 0, out = ['<option>Not sure yet, call me</option>'];
    while (n < 10) { d = new Date(d.getTime() + 864e5); var w = wd.format(d); out.push('<option>' + fmt.format(d).replace(',', '') + '</option>'); n++; }
    daysel.innerHTML = out.join('');
  }
  var form = $('#jobform'), card = $('#card'), fs = $('#fs');
  if (form) form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!form.name.value.trim() || !form.phone.value.trim()) { fs.textContent = 'Name and phone, please. That is all we need.'; (form.name.value.trim() ? form.phone : form.name).focus(); return; }
    var data = new FormData(form); if (data.get('_honey')) return;
    if (Q.has('test')) { card.classList.add('sent'); return; }
    fs.textContent = 'Sending…';
    try {
      var res = await fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      if (!res.ok) throw 0; card.classList.add('sent');
    } catch (err) {
      var body = Array.from(data).filter(function (x) { return x[0][0] !== '_'; }).map(function (x) { return x[0] + ': ' + x[1]; }).join('\n');
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Order · Lincoln Meat Service') + '&body=' + encodeURIComponent(body);
      fs.textContent = 'Opening your email app…';
    }
  });
  var tojob = $('#tojob'); if (tojob) tojob.addEventListener('click', function () { setTimeout(function () { var f = form && form.name; if (f && desk) f.focus({ preventScroll: true }); }, 900); });

  /* ================= Rego-Erinnerung als Kalenderdatei ================= */
  var icsb = $('#icsb'), regod = $('#regod');
  if (icsb) icsb.addEventListener('click', function () {
    if (!regod.value) { regod.focus(); return; }
    var due = new Date(regod.value + 'T00:00:00'), rem = new Date(due.getTime() - 14 * 864e5), p2 = function (x) { return String(x).padStart(2, '0'); },
      ymd = function (x) { return x.getFullYear() + p2(x.getMonth() + 1) + p2(x.getDate()); }, nxt = new Date(rem.getTime() + 864e5);
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cloverdale Motors//Reminder//EN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@cloverdale-motors', 'DTSTAMP:' + ymd(new Date()) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(rem), 'DTEND;VALUE=DATE:' + ymd(nxt), 'SUMMARY:Rego / roadworthy due in 2 weeks: call Cloverdale Motors (03) 5484 5205',
      'DESCRIPTION:Due on ' + regod.value + '. Cloverdale Motors\\, 786 Echuca-Nanneella Rd\\, Nanneella VIC. Phone (03) 5484 5205.', 'LOCATION:786 Echuca-Nanneella Rd\\, Nanneella VIC 3561', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'cloverdale-motors-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
    $('#remind').classList.add('done');
  });

  /* ================= Handy-Leiste blendet über dem Formular aus ================= */
  var bar = $('#bar');
  if (bar && form) new IntersectionObserver(function (es) { bar.classList.toggle('hide', es[0].isIntersecting); }, { threshold: .15 }).observe(card);

  
  /* ================= Trip-Planer: Esky füllen ================= */
  var ni = $('#nights'), pe = $('#people'), nn = $('#nn'), pn = $('#pn'), rows = $('#rows'), fill = $('#fill'), fpct = $('#fillpct'), esky = $('.eskybox');
  var calc = function () {
    if (!ni) return;
    var n = +ni.value, p = +pe.value, mix = $$('#mix .chip[aria-pressed=true]').map(function (c) { return c.dataset.m; });
    nn.textContent = n; pn.textContent = p;
    var din = mix.filter(function (m) { return m !== 'Bacon'; }), out = [], list = [], kgAll = 0, dinners = n * p;
    din.forEach(function (m) {
      var share = dinners / din.length, ev = function (x) { return Math.max(2, Math.ceil(x / 2) * 2); };
      var pcs = m === 'Steaks' ? ev(share) : m === 'Sausages' ? ev(share * 2.5) : m === 'Lamb chops' ? ev(share * 3) : ev(share);
      var kg = Math.round((m === 'Steaks' ? pcs * .3 : m === 'Sausages' ? pcs * .1 : m === 'Lamb chops' ? pcs * .09 : pcs * .25) * 10) / 10; kgAll += kg;
      var hint = pcs + (m === 'Steaks' ? ' steaks, about 300 g each' : m === 'Sausages' ? ' snags' : m === 'Lamb chops' ? ' chops' : ' serves, packed in pairs');
      out.push('<div class="row"><span>' + m + '<small>' + hint + '</small></span><b>' + String(kg).replace('.5', '½').replace('0½', '½') + ' kg</b></div>'); list.push(kg + ' kg ' + m.toLowerCase());
    });
    if (mix.indexOf('Bacon') >= 0) { var bk = Math.round(n * p * .1 * 10) / 10; kgAll += bk; out.push('<div class="row"><span>Bacon<small>for the mornings</small></span><b>' + String(bk).replace('.5', '½').replace('0½', '½') + ' kg</b></div>'); list.push(bk + ' kg bacon'); }
    if (!out.length) out.push('<div class="row"><span>Pick something for the trip</span><b>–</b></div>');
    rows.innerHTML = out.join('');
    var f = clamp(kgAll / 14, .06, 1); fill.style.setProperty('--f', f.toFixed(3));
    fpct.textContent = kgAll.toFixed(1) + ' kg'; esky.classList.toggle('full', f > .55);
    calc.list = 'Camping pack: ' + list.join(', ') + ' (' + p + (p > 1 ? ' people, ' : ' person, ') + n + (n > 1 ? ' nights)' : ' night)');
  };
  if (ni) {
    ni.addEventListener('input', calc); pe.addEventListener('input', calc);
    $$('#mix .chip').forEach(function (c) { c.addEventListener('click', function () { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); calc(); if (navigator.vibrate && !desk) navigator.vibrate(8); }); });
    calc();
    var tl = $('#tolist'), ot = $('#ordertxt'); if (tl && ot) tl.addEventListener('click', function () { ot.value = calc.list; });
  }

  /* ================= Garstufen-Regler ================= */
  var don = $('#don'), box = $('.donebox');
  if (don) {
    var ST = [['Rare', '50–52 °C core', 29.0], ['Medium rare', '55–57 °C core', 47.4], ['Medium', '60–63 °C core', 64.5], ['Medium well', '65–68 °C core', 80.5], ['Well done', '70 °C + core', 95.3]], sl = $('.slices'), cx = 47.4, tx = 47.4, ra = 0;
    var glide = function () { cx += (tx - cx) * .18; if (Math.abs(tx - cx) < .05) cx = tx; sl.style.setProperty('--x', cx.toFixed(2) + '%'); ra = cx === tx ? 0 : requestAnimationFrame(glide); };
    var setD = function () { var d = ST[+don.value]; $('#dname').textContent = d[0]; $('#dtemp').textContent = d[1]; tx = d[2]; if (still) { cx = tx; sl.style.setProperty('--x', cx + '%'); } else if (!ra) ra = requestAnimationFrame(glide); };
    don.addEventListener('input', function () { setD(); if (navigator.vibrate && !desk) navigator.vibrate(6); }); setD();
  }

  /* ================= Besuche zählen (aus einer Bewertung: 4 Besuche) ================= */
  var tv = $('#tv');
  if (tv) new IntersectionObserver(function (es, o) { if (!es[0].isIntersecting) return; o.disconnect(); if (still) { tv.textContent = 4; return; } var k = 0, t = setInterval(function () { k++; tv.textContent = k; if (k >= 4) clearInterval(t); }, 260); }, { threshold: .5 }).observe(tv);

  /* ================= Karte erst im Bild laden ================= */
  var gm = $('#gmap');
  if (gm) new IntersectionObserver(function (es, o) { if (!es[0].isIntersecting) return; o.disconnect(); var f = document.createElement('iframe'); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.title = 'Map: Lincoln Meat Service'; f.src = gm.dataset.src.replace(/&amp;/g, '&'); gm.insertBefore(f, gm.firstChild.nextSibling); }, { rootMargin: '200px' }).observe(gm);

  /* Öffnungs-Pille: außerhalb der Zeiten freundlich statt „Closed“ */
  var soft = function () { $$('.pill').forEach(function (p) { var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (/Closed · opens /.test(n.textContent)) { n.textContent = n.textContent.replace(/Closed · opens (.*)$/, function (m, r) { return 'Opens ' + r + ' · order ahead'; }); p.classList.add('soon'); $$('table.hours').forEach(function (h) { h.classList.add('shut'); }); } } }); };
  setTimeout(soft, 50); setTimeout(soft, 600); setInterval(soft, 60000);

  /* ?only=<id> für Prüf-Aufnahmen */
  if (Q.get('only')) { var el = document.getElementById(Q.get('only')); if (el) setTimeout(function () { el.scrollIntoView(); }, 200); }
})();
