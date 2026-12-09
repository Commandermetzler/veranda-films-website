/* Tarra Tender Cuts & Seafood — Demo · Studio-Bühne, Great Alpine Road, Brett, Land/See, Teilstücke, Thermometer, Bon-Dorn, Bestellzettel */
(function () {
  'use strict';
  var D = document, H = D.documentElement, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var desk = H.classList.contains('desk'), FPS = 16, mobile = innerWidth < 900;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var once = function (els, cb, th) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } }); }, { threshold: th || .3 }); els.forEach(function (e) { io.observe(e); }); };

  /* Kopfzeile: über hellen Abschnitten hell */
  var top = $('#top'), lights = $$('.ls,.cuts,.revs,.visit');
  function onTop() {
    top.classList.toggle('solid', scrollY > 30);
    var y = 40, light = lights.some(function (s) { var r = s.getBoundingClientRect(); return r.top < y && r.bottom > y; });
    top.classList.toggle('light', light);
  }
  addEventListener('scroll', onTop, { passive: true }); onTop();

  /* Waage: Striche */
  var tk = $('#ticks');
  if (tk) for (var i = 0; i <= 12; i++) { var a = (-120 + i * 20) * Math.PI / 180, r1 = i % 3 ? 52 : 47; tk.insertAdjacentHTML('beforeend', '<line x1="' + (75 + Math.sin(a) * r1).toFixed(1) + '" y1="' + (82 - Math.cos(a) * r1).toFixed(1) + '" x2="' + (75 + Math.sin(a) * 58).toFixed(1) + '" y2="' + (82 - Math.cos(a) * 58).toFixed(1) + '"/>'); }

  /* ---------- STUDIO-BÜHNE (Desktop) ---------- */
  var story = $('#story'), shot = $('.shot'), vid = $('.shot .vid'), k1 = $('.shot .k1'), glow = $('.shot .glow'), word = $('.word'), cut = $('.cut'),
    s2 = $('.still.s2'), s3 = $('.still.s3'), scenes = $$('.scene'), scale = $('.scale'), sn = $('#sn'), loading = $('.loading');
  var A0 = 0, A1 = 80, B0 = 81, B1 = 191, cur = 0, ziel = 0, seeking = false, ready = false, forced = null;
  var FL = [0, 0, .55, .15, .05, .7, .35, .85, .6, 1, .9, 1];
  function progress() { if (forced !== null) return forced; var r = story.getBoundingClientRect(), len = story.offsetHeight - innerHeight; return clamp(-r.top / len, 0, 1); }
  function szene(p) {
    if (p < .05) return { s: 0, l: p / .05 };
    if (p < .27) return { s: 1, l: (p - .05) / .22 };
    if (p < .58) return { s: 2, l: (p - .27) / .31 };
    return { s: 3, l: clamp((p - .58) / .36, 0, 1) };
  }
  function lade(el) { if (el && !el.src && el.dataset.src) el.src = el.dataset.src; }
  function zielBild(z) { return z.s <= 1 ? 0 : z.s === 2 ? A0 + clamp(z.l / .45, 0, 1) * (A1 - A0) : B0 + clamp(z.l / .5, 0, 1) * (B1 - B0); }
  function render() {
    var p = progress(), z = szene(p);
    story.classList.toggle('past', p > .02); story.classList.toggle('s1', z.s === 1);
    scale.style.setProperty('--p', p.toFixed(3));
    var lit = z.s === 1 ? FL[Math.min(FL.length - 1, Math.floor(z.l * 1.6 * FL.length))] : z.s > 1 ? 1 : 0;
    k1.style.opacity = z.s >= 2 ? 0 : lit; glow.style.opacity = z.s === 1 ? lit * .8 : 0;
    word.style.opacity = z.s === 0 ? 1 : z.s === 1 ? Math.max(0, 1 - z.l * 3) : 0;
    cut.style.opacity = z.s === 0 ? 1 : 0;
    ziel = zielBild(z);
    vid.classList.toggle('on', z.s >= 2 && ready);
    loading.classList.toggle('on', z.s >= 2 && !ready);
    var h2 = z.s === 2 && z.l > .47, h3 = z.s === 3 && z.l > .52;
    if (z.s >= 2) { lade(s2); lade(s3); }
    s2.classList.toggle('on', h2 && ready); s3.classList.toggle('on', h3 && ready);
    shot.classList.toggle('tags-on', h2);
    var vis = 0;
    scenes.forEach(function (sc) { var n = +sc.dataset.scene, on = (n === z.s && z.l > .25) || (n === z.s - 1 && z.l < .05); sc.classList.toggle('on', on); if (on) vis = n; });
    if (vis) sn.textContent = '0' + vis;
  }
  function tick() {
    render();
    if (ready) {
      cur += (ziel - cur) * .16; if (Math.abs(ziel - cur) < .3) cur = ziel;
      var t = (Math.round(cur) + .5) / FPS;
      if (!seeking && Math.abs(vid.currentTime - t) > .02) { seeking = true; vid.currentTime = t; }
    }
    requestAnimationFrame(tick);
  }
  if (desk && story) {
    vid.addEventListener('seeked', function () { seeking = false; });
    var start = function () {
      fetch('media/scrub.mp4').then(function (r) { return r.blob(); }).then(function (b) {
        vid.src = URL.createObjectURL(b);
        vid.addEventListener('loadeddata', function () { ready = true; vid.currentTime = .5 / FPS; }, { once: true }); vid.load();
      }).catch(function () { vid.src = 'media/scrub.mp4'; ready = true; });
    };
    setTimeout(start, 400);
    requestAnimationFrame(tick);
  }
  window.__story = { go: function (p) { forced = p; cur = ziel = zielBild(szene(p)); seeking = false; }, free: function () { forced = null; } };

  /* ---------- Handy-Kapitel ---------- */
  $$('.chap video').forEach(function (v) {
    var card = v.closest('.chap'), rb = $('.replay', card);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (e.isIntersecting && !card.classList.contains('played') && !H.classList.contains('noanim')) { if (!v.src) v.src = v.dataset.src; card.classList.add('played'); v.play().catch(function () {}); }
    }); }, { threshold: .55 });
    io.observe(v);
    v.addEventListener('ended', function () { card.classList.add('done'); });
    rb.addEventListener('click', function () { card.classList.remove('done'); v.currentTime = 0; v.play().catch(function () {}); });
  });

  /* ---------- Brett: Schicht für Schicht ---------- */
  (function () {
    var b = $('#board'); if (!b) return;
    var steps = $$('.step', b), layers = $$('.layer', b), bw = $('#bword'), cnt = $('#bcnt'), cs = -1, t;
    function set(i) {
      if (i === cs) return; cs = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      layers.forEach(function (l, k) { l.classList.toggle('in', k < i); });
      if (innerWidth >= 900) b.style.backgroundColor = steps[i].dataset.bg; $('.bsticky', b).style.backgroundColor = innerWidth < 900 ? steps[i].dataset.bg : ''; cnt.textContent = i;
      bw.classList.add('out'); clearTimeout(t); t = setTimeout(function () { bw.textContent = steps[i].dataset.word; bw.classList.remove('out'); }, 240);
    }
    function pick() {
      var best = 0, d = 1e9, m = innerHeight * .5;
      steps.forEach(function (s, k) { var r = s.getBoundingClientRect(); if (innerWidth < 900) { var tb = $('.bsticky', b).getBoundingClientRect().bottom; if (r.top < tb + innerHeight * .3) best = k; } else { var c = Math.abs((r.top + r.bottom) / 2 - m); if (c < d) { d = c; best = k; } } });
      set(best);
    }
    addEventListener('scroll', pick, { passive: true }); pick();
    window.__stapel = set;
  })();

  /* ---------- Land oder See ---------- */
  var ls = $('#landsea');
  $$('.switch button', ls).forEach(function (bt) {
    bt.addEventListener('click', function () {
      ls.dataset.mode = bt.dataset.mode;
      $$('.switch button', ls).forEach(function (o) { o.setAttribute('aria-selected', o === bt ? 'true' : 'false'); });
      if (navigator.vibrate) navigator.vibrate(8);
    });
  });

  $$('.shed .sgn').forEach(function (g) {
    var go = function () { var bt = $('.switch button[data-mode=' + g.dataset.mode + ']', ls); if (bt) bt.click(); };
    g.addEventListener('click', go); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  once($$('.shed'), function (f) { f.classList.add('in'); }, .3);

  /* ---------- Teilstücke ---------- */
  var CUTS = {
    chuck: ['Forequarter', 'Blade & chuck', ['Slow cook', 'Casserole', 'Mince'], 'Hard-working muscle with plenty of flavour. Low and slow.'],
    rib: ['Rib', 'Scotch fillet', ['Grill', 'Pan', 'Hot coals'], 'The rib eye. Marbled, juicy and made for the barbie.'],
    loin: ['Loin', 'Porterhouse & T-bone', ['Grill', 'Pan'], 'Porterhouse off the bone, or the T-bone with a piece of fillet on the other side.'],
    rump: ['Hindquarter', 'Rump', ['Grill', 'Roast'], 'Big beefy flavour, a classic Aussie steak.'],
    round: ['Hindquarter', 'Topside & silverside', ['Roast', 'Corned', 'Stir-fry'], 'Lean cuts for the Sunday roast or corned beef.'],
    brisket: ['Forequarter', 'Brisket', ['Slow cook', 'Smoke'], 'Hours on low heat and it falls apart.'],
    flank: ['Belly', 'Flank', ['Marinate', 'Stir-fry'], 'Thin, quick and full of flavour. Slice across the grain.'],
    shin: ['Legs', 'Shin & osso bucco', ['Slow cook', 'Braise'], 'Cross-cut with the marrow bone in. Hours in the pot.']
  };
  var parts = $$('.cow .part'), texts = $$('.cow text'), chips = $('.chips'), qs = {};
  $$('#cutq blockquote').forEach(function (q) { qs[q.dataset.cut] = q.outerHTML; });
  Object.keys(CUTS).forEach(function (k) { chips.insertAdjacentHTML('beforeend', '<button type="button" data-cut="' + k + '"' + (qs[k] || k === 'loin' ? ' class="has"' : '') + '>' + CUTS[k][1] + '</button>'); });
  function zeige(k) {
    var c = CUTS[k];
    $('#cn').textContent = c[0]; $('#ct').textContent = c[1]; $('#cp').textContent = c[3];
    $('#cb').innerHTML = c[2].map(function (x) { return '<span>' + x + '</span>'; }).join('');
    $('#cq').innerHTML = qs[k] || '';
    parts.forEach(function (p) { p.classList.toggle('on', p.dataset.cut === k); });
    $$('button', chips).forEach(function (b) { b.classList.toggle('on', b.dataset.cut === k); });
    var lab = { chuck: 'Blade', rib: 'Rib', loin: 'Striploin', rump: 'Rump', round: 'Topside', brisket: 'Brisket', flank: 'Flank', shin: 'Shin' }[k];
    texts.forEach(function (t) { t.classList.toggle('on', t.textContent === lab); });
  }
  parts.forEach(function (p) { p.addEventListener('click', function () { zeige(p.dataset.cut); }); p.addEventListener('mouseenter', function () { if (desk) zeige(p.dataset.cut); }); });
  $$('button', chips).forEach(function (b) { b.addEventListener('click', function () { zeige(b.dataset.cut); }); });
  zeige('rib');

  /* ---------- Thermometer ---------- */
  var LV = [['Rare', 51, '#c42e45'], ['Medium rare', 56, '#d8475a'], ['Medium', 61, '#d97a7a'], ['Medium well', 66, '#b98774'], ['Well done', 71, '#8a6a58']];
  var dsl = $('#dsl'), nd = $('#dneedle'), sl = $('#slice');
  function dset(i) {
    var l = LV[i]; $('#dtemp').textContent = l[1]; $('#dlvl').textContent = l[0]; sl.setAttribute('fill', l[2]);
    nd.style.transform = 'rotate(' + (-125 + (l[1] - 46) / 30 * 250) + 'deg)'; nd.style.transformOrigin = '110px 110px'; nd.style.transition = 'transform .6s cubic-bezier(.3,1.4,.5,1)';
  }
  dsl.addEventListener('input', function () { dset(+dsl.value); }); dset(1);
  var dial = $('#dial'), drag = false;
  function fromPt(e) {
    var r = dial.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    var ang = Math.atan2(x, -y) * 180 / Math.PI, v = Math.round(clamp((ang + 125) / 250, 0, 1) * 4);
    dsl.value = v; dset(v);
  }
  dial.addEventListener('pointerdown', function (e) { drag = true; dial.setPointerCapture(e.pointerId); fromPt(e); });
  dial.addEventListener('pointermove', function (e) { if (drag) fromPt(e); });
  dial.addEventListener('pointerup', function () { drag = false; });

  /* ---------- Glut-Video: spielt nur im Bild ---------- */
  $$('.vwrap video').forEach(function (v) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (e.isIntersecting && !H.classList.contains('noanim')) { if (!v.src) { v.src = mobile && v.dataset.srcM ? v.dataset.srcM : v.dataset.src; } v.play().catch(function () {}); } else v.pause();
    }); }, { threshold: .25 });
    io.observe(v);
  });

  /* Bewertungs-Balken */
  once($$('.dist'), function (d) { d.classList.add('in'); }, .4);

  /* ---------- Bestellzettel ---------- */
  var day = $('#pday'), TZ = 'Australia/Melbourne';
  (function () {
    var HRS = { 0: [10, 14], 1: [8.5, 17], 2: [8.5, 17], 3: [8.5, 17], 4: [8.5, 17], 5: [8.5, 17], 6: [8.5, 12.5] };
    var fmt = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.find(function (x) { return x.type === 'weekday'; }).value];
    var hr = +parts.find(function (x) { return x.type === 'hour'; }).value % 24 + parts.find(function (x) { return x.type === 'minute'; }).value / 60;
    var now = Date.now(), n = 0;
    for (var d = 0; n < 10 && d < 14; d++) {
      var w = (wd + d) % 7;
      if (d === 0 && hr > HRS[w][1] - 1.5) continue;   // heute nur, wenn noch ≥ 1,5 Std. offen
      var lbl = fmt.format(new Date(now + d * 864e5));
      day.insertAdjacentHTML('beforeend', '<option>' + (d === 0 ? 'Today · ' : d === 1 ? 'Tomorrow · ' : '') + lbl + '</option>'); n++;
    }
  })();
  $$('[data-prefill]').forEach(function (a) { a.addEventListener('click', function () { var s = $('#pitem'); [].forEach.call(s.options, function (o) { if (o.text === a.dataset.prefill) s.value = o.value; }); }); });
  var pf = $('#pf'), paper = $('#paper');
  $$('[data-thick]').forEach(function (a) { a.addEventListener('click', function () { var s = $('#pitem'); s.value = 'Steak'; var n = $('[name=notes]', pf); n.value = 'Steaks cut ' + a.dataset.thick + ' thick. ' + n.value.replace(/^Steaks cut [0-9] cm thick\. /, ''); }); });
  pf.addEventListener('submit', function (e) {
    e.preventDefault();
    if (location.search.indexOf('test') > -1) { paper.classList.add('sent'); return; }
    var fd = new FormData(pf);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
      .then(function (r) { if (!r.ok) throw 0; paper.classList.add('sent'); })
      .catch(function () {
        var body = []; fd.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Order · Tarra Tender Cuts & Seafood') + '&body=' + encodeURIComponent(body.join('\n'));
      });
  });

  /* Karte: Rahmen erst bei Sicht */
  once($$('#mapbox'), function (m) { m.classList.add('in'); var f = $('#gmap'); setTimeout(function () { f.src = f.dataset.src; f.addEventListener('load', function () { f.classList.add('on'); }); }, 2600); }, .25);

  /* Handy-Leiste über dem Zettel ausblenden */
  var mbar = $('#mbar');
  if (mbar) new IntersectionObserver(function (es) { es.forEach(function (e) { mbar.classList.toggle('hide', e.isIntersecting); }); }, { threshold: .15 }).observe(paper);
})();
