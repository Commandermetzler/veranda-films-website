/* Cloverdale Motors — Fassung 2 „Studio“ (09.12.2026): Schrift hinter dem Lkw, Spul-Video, Lkw fährt durch die Seite. Kein GSAP, kein Lenis. */
(function () {
  'use strict';
  var D = document.documentElement, $ = function (s, r) { return (r || document).querySelector(s); },
    $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var desk = D.classList.contains('desk'), still = D.classList.contains('noanim') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  var Q = new URLSearchParams(location.search), clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var DATA = window.CM || {};

  /* ---------- Kopfleiste ---------- */
  var top = $('#top');
  var onTop = function () { top.classList.toggle('scrolled', scrollY > 40); };
  addEventListener('scroll', onTop, { passive: true }); onTop();

  /* ---------- Sichtbar-Klassen ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('inview'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: .08 });
  $$('.rv').forEach(function (el) { io.observe(el); });

  /* ================= DIE STRASSE: Weg aus den Abschnitten bauen, Lkw von oben darauf führen (Desktop + Handy) ================= */
  var story = $('#story'), stage = $('.stage', story), shot = $('.shot', stage), cv = $('canvas', shot);
  var route = $('#route'), rig = $('#rig'), rsvg = $('.roadsvg', route), KA = DATA.k || {}, SP = KA.sprite || { w: 1676, h: 664 };
  var road = null, rw = 120, rig0 = 200, kR = 1, RIGH = SP.h / SP.w, laneOff = 0;
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var rigAt = function (x, y, ang, sc) {
    rig.style.transform = 'translate3d(' + (x - rig0 / 2).toFixed(1) + 'px,' + (y - rig0 * RIGH / 2).toFixed(1) + 'px,0) rotate(' + ang.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
  };
  var buildRoad = function () {
    if (!route || !rsvg) return;
    var W = route.clientWidth, H = route.offsetHeight, R = route.getBoundingClientRect(), pts = [], slot = $('.slot', route), head = $('.rhead', route);
    rw = desk ? clamp(W * .125, 124, 200) : 50; laneOff = desk ? rw * .235 : 0;   // links fahren: der Lkw hält die linke Spur (Australien)
    D.style.setProperty('--rw', rw + 'px');
    if (desk) {
      pts.push([W / 2, 0], [W / 2, 30]);
      $$('.stopx', route).forEach(function (s) { var x = s.classList.contains('l') ? W * .8 : W * .2, t = s.offsetTop, h = s.offsetHeight; pts.push([x, t + h * .3], [x, t + h * .72]); });   // kurze Gerade am Halt, lange weiche Bögen dazwischen (keine Knicke an der Innenkante)
    } else {
      var hx = head.getBoundingClientRect(), lx = hx.left - R.left - 33;
      pts.push([lx, hx.top - R.top + 58]);
    }
    var sr = slot.getBoundingClientRect(), ex = sr.left - R.left + sr.width / 2, ey = sr.top - R.top + sr.height * .5;
    pts.push([ex, ey - sr.height * .5], [ex, ey + sr.height * .02]);
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], m = (a[1] + b[1]) / 2;
      d += Math.abs(a[0] - b[0]) < 1 ? 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) : 'C' + a[0].toFixed(1) + ' ' + m.toFixed(1) + ',' + b[0].toFixed(1) + ' ' + m.toFixed(1) + ',' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    }
    rsvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    rsvg.setAttribute('width', W); rsvg.setAttribute('height', H);
    var p0 = $('.tar', rsvg); p0.setAttribute('d', d);
    var L = p0.getTotalLength(), n = Math.max(200, Math.round(L / 6)), xs = [], ys = [];
    for (var k = 0; k <= n; k++) { var q = p0.getPointAtLength(L * k / n); xs.push(q.x); ys.push(q.y); }
    road = { xs: xs, ys: ys, n: n, y0: ys[0], y1: ys[n], x0: xs[0], x1: xs[n], aus: sr.height * .45 };
    /* gezeichnet wird die Fahrbahn nur bis zur Oberkante der Parkbucht (die Bucht hat ihre eigenen Linien) */
    var dz = d.slice(0, d.lastIndexOf('L')) ; $$('path', rsvg).forEach(function (p) { p.setAttribute('d', dz); });
    if (!desk) { rig0 = 80; kR = 1; rig.style.width = rig0 + 'px'; D.style.setProperty('--rigw', rig0 + 'px'); rig.style.setProperty('--sh', .9); }
  };
  var drive = function () {
    if (!road || !rig) return;
    var H = innerHeight, R = route.getBoundingClientRect();
    if (desk && story.getBoundingClientRect().bottom > H + 1) return;            // solange die Bühne angeheftet ist, führt sie den Lkw
    var vis = R.bottom > -300 && R.top < H + 300;
    rig.classList.toggle('on', vis); if (!vis) return;
    var anchor = desk ? H * .5 : H * .44, yr = anchor - R.top, x, y, ang = 90, nx = 1, ny = 0;
    var off = laneOff * clamp((road.y1 - yr) / road.aus - .35, 0, 1);            // vor der Parkbucht zur Mitte einscheren
    if (yr <= road.y0) { x = road.x0; y = desk ? anchor : R.top + road.y0; }
    else if (yr >= road.y1) { x = road.x1; y = R.top + road.y1; }
    else {
      var lo = 0, hi = road.n; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (road.ys[mid] <= yr) lo = mid; else hi = mid; }
      var f = (yr - road.ys[lo]) / Math.max(.0001, road.ys[hi] - road.ys[lo]); x = road.xs[lo] + (road.xs[hi] - road.xs[lo]) * f; y = anchor;
      var i0 = Math.max(0, lo - 9), i1 = Math.min(road.n, hi + 9);
      var tx = road.xs[i1] - road.xs[i0], ty = road.ys[i1] - road.ys[i0], tl = Math.hypot(tx, ty) || 1;
      ang = Math.atan2(ty, tx) * 180 / Math.PI; nx = ty / tl; ny = -tx / tl;
    }
    rigAt(R.left + x + nx * off, y + ny * off, ang, kR);
  };
  if (route && rig) {
    buildRoad();
    addEventListener('scroll', drive, { passive: true });
    addEventListener('resize', function () { buildRoad(); if (window.__stage) window.__stage(); drive(); });
    addEventListener('load', function () { buildRoad(); if (window.__stage) window.__stage(); drive(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { buildRoad(); drive(); });
    setTimeout(function () { buildRoad(); drive(); }, 1200);
    drive();
  }

  /* ================= STUDIO-BÜHNE (Desktop): Standbilder + Spul-Video, alles vom Scrollen gesteuert ================= */
  if (desk && cv && DATA.seq) {
    /* Abschnitte in Bildschirmhöhen: Hero · Licht (zwei Standbilder) · Teile (Spul-Video 1) · von oben (Spul-Video 2) · Abbiegen auf die Straße */
    var SEQ = DATA.seq, FPS = 16, U = [.5, 1.3, 1.5, 1.5, 1.0], TT = U.reduce(function (a, b) { return a + b; }, 0), B = [], acc = 0;
    U.forEach(function (u) { acc += u; B.push(acc / TT); });
    var a0 = B[0], a1 = B[1], a2 = B[2], a3 = B[3], PLAY = [.45, .5];
    var ctx = cv.getContext('2d'), vids = [], ready = [0, 0], started = [];
    var scenes = $$('.scene', stage), holds = $$('.hold', shot), kmn = $('#kmn'), loadEl = $('#load');
    var g1 = $$('.lines.l1 g', shot), g2 = $$('.lines.l2 g', shot);
    var want = { s: 0, f: 0 }, cur = 0, tgt = 0, drawn = '', raf = 0, moved = 0;
    var FL = [0, .55, .15, .05, .7, .35, .85, .6, 1, .9, 1, 1];
    var flick = function (x) { var v = clamp(x, 0, 1) * (FL.length - 1), i = Math.floor(v), j = Math.min(FL.length - 1, i + 1); return FL[i] + (FL[j] - FL[i]) * (v - i); };
    var lazy = function (el) { if (el && !el.getAttribute('src') && el.dataset.src) el.src = (el.dataset.big && shot.clientWidth * (devicePixelRatio || 1) > 2100) ? el.dataset.big : el.dataset.src; };

    var blit = function (s) {
      var v = vids[s]; if (!v || !ready[s] || v.readyState < 2) return;
      ctx.drawImage(v, 0, 0, cv.width, cv.height); drawn = s + '_' + v.__f; cv.classList.add('on');
    };
    var seek = function () {
      var s = want.s, v = vids[s];
      loadEl.classList.toggle('show', !ready[s] && cv.classList.contains('show'));
      if (!v || !ready[s] || v.seeking) return;
      if (s + '_' + want.f === drawn) return;
      v.__f = want.f; v.currentTime = Math.min((want.f + .5) / FPS, v.duration - .01);
    };
    var loadScene = function (s) {
      if (s > 1 || s < 0 || started[s]) return; started[s] = 1;
      lazy($('img', holds[s]));
      var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; vids[s] = v;
      v.addEventListener('seeked', function () { if (want.s === s) { blit(s); seek(); } });
      v.addEventListener('loadeddata', function () { ready[s] = 1; if (want.s === s) { drawn = ''; seek(); } if (moved) loadScene(s + 1); });
      fetch('media/scrub-' + (s + 1) + '.mp4').then(function (r) { return r.blob(); }).then(function (b) { v.src = URL.createObjectURL(b); v.load(); })
        .catch(function () { v.src = 'media/scrub-' + (s + 1) + '.mp4'; });
    };
    var tick = function () {
      cur += (tgt - cur) * .18; if (Math.abs(tgt - cur) < .02) cur = tgt;
      var g = Math.round(cur), s = g >= SEQ[0] ? 1 : 0;
      want.s = s; want.f = clamp(g - (s ? SEQ[0] : 0), 0, SEQ[s] - 1); seek();
      raf = cur === tgt ? 0 : requestAnimationFrame(tick);
    };
    /* Wo der Lkw im Bild „von oben“ steht: daraus die Größe des freien Lkw-Bildes, damit es deckungsgleich übernimmt */
    var al = { x: 0, y: 0, w: 200 };
    var measure = function () {
      var r = shot.getBoundingClientRect(), k = KA.k3 || [.17, .29, .77, .71], bw = SP.bild_w || 2752, bh = SP.bild_h || 1536, rd = SP.rand || 10;
      al.w = SP.w / bw * r.width;
      al.x = r.left + (k[0] * bw - rd) / bw * r.width + al.w / 2;
      al.y = r.top + (k[1] * bh - rd) / bh * r.height + (SP.h / bh * r.height) / 2;
      rig0 = al.w; rig.style.width = rig0.toFixed(1) + 'px'; D.style.setProperty('--rigw', rig0.toFixed(0) + 'px');
      kR = rw * .84 / rig0;
    };
    var setN = function (gs, n) { gs.forEach(function (g, i) { g.classList.toggle('in', i < n); }); };
    var onScroll = function () {
      var r = story.getBoundingClientRect(), H = innerHeight, total = story.offsetHeight - H, p = clamp(-r.top / total, 0, 1), S = stage.style;
      var t1 = clamp((p - a0) / (a1 - a0), 0, 1), t2 = clamp((p - a1) / (a2 - a1), 0, 1), t3 = clamp((p - a2) / (a3 - a2), 0, 1), t4 = clamp((p - a3) / (1 - a3), 0, 1);
      var si = p < a0 ? -1 : p < a1 ? 0 : p < a2 ? 1 : p < a3 ? 2 : 3;
      S.setProperty('--ho', clamp(1 - p / (a0 * .32), 0, 1).toFixed(3)); S.setProperty('--hy', clamp(p / a0, 0, 1).toFixed(3));
      S.setProperty('--gh', clamp(1 - (p - a0 * .45) / (a0 * .5), 0, 1).toFixed(3));
      D.classList.toggle('instory', r.top < H * .5 && r.bottom > H * .9);
      /* Szene 1: Licht flackert an (zwei scharfe Standbilder), danach zeichnen sich die Prüf-Linien */
      S.setProperty('--lit', (p >= a1 ? 1 : flick(t1 / .26)).toFixed(3));
      S.setProperty('--l1', si === 0 && t1 > .16 ? 1 : 0);
      setN(g1, si === 0 ? Math.ceil(clamp((t1 - .2) / .3, 0, 1) * g1.length) : 0);
      /* Szenen 2 + 3: Spul-Video; im Halt blendet das scharfe Standbild darüber */
      cv.classList.toggle('show', p >= a1 - .004);
      tgt = si < 1 ? 0 : si === 1 ? clamp(t2 / PLAY[0], 0, 1) * (SEQ[0] - 1) : si === 2 ? SEQ[0] + clamp(t3 / PLAY[1], 0, 1) * (SEQ[1] - 1) : SEQ[0] + SEQ[1] - 1;
      if (!raf) raf = requestAnimationFrame(tick);
      if (p > 0 && !moved) { moved = 1; loadScene(0); if (ready[0]) loadScene(1); }
      holds[0].classList.toggle('on', (si === 1 && t2 >= PLAY[0] + .03) || (si === 2 && t3 < .03));
      holds[1].classList.toggle('on', (si === 2 && t3 >= PLAY[1] + .03) || si === 3);
      S.setProperty('--l2', si === 1 && t2 >= PLAY[0] + .04 ? 1 : 0);
      setN(g2, si === 1 ? Math.ceil(clamp((t2 - PLAY[0] - .04) / .2, 0, 1) * g2.length) : 0);
      /* Text + Zähler: ein Wert für beide */
      var shown = si < 0 ? -1 : si === 0 ? (t1 > .14 ? 0 : -2) : si === 1 ? (t2 > .2 ? 1 : t2 < .06 ? 0 : -2) : si === 2 ? (t3 > PLAY[1] - .03 ? 2 : t3 < .06 ? 1 : -2) : (t4 > .42 ? 3 : t4 < .08 ? 2 : -2);
      if (r.bottom < H * .82) shown = -3;                              // Bühne rollt weg: Text der letzten Szene geht mit aus
      scenes.forEach(function (el, i) { el.classList.toggle('on', i === shown); });
      S.setProperty('--hud', si >= 0 && p < .995 ? 1 : 0);
      if (shown >= 0) kmn.textContent = '0' + (shown + 1);          // der Zähler springt erst mit dem Text
      /* Szene 4: Boden wird flach, der freie Lkw dreht auf die Fahrspur und wird kleiner (Kamera steigt) */
      S.setProperty('--fl', clamp(t4 / .12, 0, 1).toFixed(3));
      S.setProperty('--ln', clamp((t4 - .5) / .32, 0, 1).toFixed(3));
      S.setProperty('--fo', t4 > .6 && r.bottom > H * .82 ? 1 : 0);
      if (r.bottom > H + 1) {
        var onRig = (si === 2 && t3 >= PLAY[1] + .08) || si === 3;
        rig.classList.toggle('on', onRig);
        if (onRig) {
          var e = ease(clamp((t4 - .1) / .52, 0, 1));
          rig.style.setProperty('--sh', e.toFixed(3));
          rigAt(al.x + (innerWidth / 2 + laneOff - al.x) * e, al.y + (H / 2 - al.y) * e, 90 * e, 1 + (kR - 1) * e);
        }
      }
    };
    window.__stage = function () { measure(); onScroll(); };
    addEventListener('scroll', onScroll, { passive: true });
    measure(); onScroll();
    setTimeout(function () { lazy($('.lit', shot)); loadScene(0); }, 300);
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
      (d.quote ? '<blockquote>' + d.quote + '<cite>' + d.cite + '</cite></blockquote>' : '') + (d.src ? '<p class="src mono">' + d.src + '</p>' : '');
    ans.classList.remove('swap'); void ans.offsetWidth; if (!quiet) ans.classList.add('swap');
    if (jobsel) jobsel.value = d.job;
  };
  tiles.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.k); if (navigator.vibrate && !desk) navigator.vibrate(8); }); });
  show('rwc', true);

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
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', day: 'numeric', month: 'short' }), wd = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short' });
    var d = new Date(), n = 0, out = ['<option>Any day, call me</option>'];
    while (n < 10) { d = new Date(d.getTime() + 864e5); var w = wd.format(d); if (w === 'Sat' || w === 'Sun') continue; out.push('<option>' + fmt.format(d).replace(',', '') + '</option>'); n++; }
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
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Job card · Cloverdale Motors') + '&body=' + encodeURIComponent(body);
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
      'DTSTART;VALUE=DATE:' + ymd(rem), 'DTEND;VALUE=DATE:' + ymd(nxt), 'SUMMARY:Service due in 2 weeks: call Cloverdale Motors (03) 5484 5205',
      'DESCRIPTION:Due on ' + regod.value + '. Cloverdale Motors\\, 786 Echuca-Nanneella Rd\\, Nanneella VIC. Phone (03) 5484 5205.', 'LOCATION:786 Echuca-Nanneella Rd\\, Nanneella VIC 3561', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'cloverdale-motors-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
    $('#remind').classList.add('done');
  });

  /* ================= Handy-Leiste blendet über dem Formular aus ================= */
  var bar = $('#bar');
  if (bar && form) new IntersectionObserver(function (es) { bar.classList.toggle('hide', es[0].isIntersecting); }, { threshold: .15 }).observe(card);

  /* ?only=<id> für Prüf-Aufnahmen */
  if (Q.get('only')) { var el = document.getElementById(Q.get('only')); if (el) setTimeout(function () { el.scrollIntoView(); }, 200); }
})();
