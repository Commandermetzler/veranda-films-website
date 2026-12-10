/* Vantastic Nails & Beauty — eigene Effekte: x-polish-picker, x-shape-morph, x-set-builder, x-drip-divider + Formular */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nagelformen (gleicher Pfad-Aufbau, damit "d" weich morpht) ---------- */
  var SHAPES = {
    Round:    'M8 120 V44 C8 20 18 8 30 8 C42 8 52 20 52 44 V120 Z',
    Square:   'M8 120 V20 C8 14 10 12 16 12 C30 12 44 12 52 20 V120 Z',
    Almond:   'M8 120 V56 C8 30 22 8 30 2 C38 8 52 30 52 56 V120 Z',
    Coffin:   'M8 120 V48 C10 34 18 10 22 6 C30 6 38 6 38 6 C42 10 50 34 52 48 V120 Z',
    Stiletto: 'M8 120 V64 C8 42 26 16 30 -6 C34 16 52 42 52 64 V120 Z'
  };
  /* Coffin hat drei Segmente — für weiches Morphen alle auf drei Kurven bringen */
  function norm(p) {
    var m = p.match(/^M8 120 V(\-?\d+) (C[^C]+)(C[^C]+)(C[^V]+)?V120 Z$/);
    if (!m) return p;
    if (m[4]) return p;
    var c1 = m[2].trim(), c2 = m[3].trim();
    var top = c1.split(' ').slice(-2).join(' ');
    return 'M8 120 V' + m[1] + ' ' + c1 + ' C' + top + ' ' + top + ' ' + top + ' ' + c2 + ' V120 Z';
  }
  Object.keys(SHAPES).forEach(function (k) { SHAPES[k] = norm(SHAPES[k]).replace(/V120 Z$/, 'V108 C52 124 8 124 8 108 Z'); });
  function gloss(p) { /* schmaler Glanzstreifen links im Nagel */
    return p.replace(/^M8 120/, 'M14 112').replace(/V120 Z$/, 'V112 Z');
  }

  var tray = d.getElementById('tray');
  var g = d.getElementById('fingers');
  var state = { colour: 'Hot pink', shape: 'Almond', svc: 'Gel manicure', ext: [] };

  if (tray && g) {
    var NS = 'http://www.w3.org/2000/svg';
    var FING = [ /* x, y-Versatz, Skalierung, Neigung */
      [30, 6, 1, 0]
    ];
    var nails = [], glosses = [];
    FING.forEach(function (f, i) {
      var grp = d.createElementNS(NS, 'g');
      grp.setAttribute('transform', 'translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[3] + ' 30 140) scale(' + f[2] + ')');
      var fin = d.createElementNS(NS, 'rect');
      fin.setAttribute('x', '-8'); fin.setAttribute('y', '58'); fin.setAttribute('width', '76');
      fin.setAttribute('height', '300'); fin.setAttribute('rx', '38'); fin.setAttribute('fill', 'url(#skin)');
      var cut = d.createElementNS(NS, 'ellipse'); cut.setAttribute('cx', '30'); cut.setAttribute('cy', '163');
      cut.setAttribute('rx', '25'); cut.setAttribute('ry', '7'); cut.setAttribute('fill', '#d49c80'); cut.setAttribute('opacity', '.55');
      var shade = d.createElementNS(NS, 'path'); shade.setAttribute('class', 'shade');
      shade.setAttribute('transform', 'translate(0 40)'); shade.setAttribute('fill', 'url(#nshade)');
      var nail = d.createElementNS(NS, 'path'); nail.setAttribute('class', 'nail');
      nail.setAttribute('transform', 'translate(0 40)');
      var fr = d.createElementNS(NS, 'path'); fr.setAttribute('class', 'fr');
      fr.setAttribute('transform', 'translate(0 40)'); fr.setAttribute('fill', '#fff');
      var ch = d.createElementNS(NS, 'path'); ch.setAttribute('class', 'chr');
      ch.setAttribute('transform', 'translate(0 40)'); ch.setAttribute('fill', 'url(#chg)');
      var gl = d.createElementNS(NS, 'ellipse'); gl.setAttribute('class', 'gloss');
      gl.setAttribute('cx', '19'); gl.setAttribute('cy', '112'); gl.setAttribute('rx', '4.5'); gl.setAttribute('ry', '26');
      var foil = d.createElementNS(NS, 'path'); foil.setAttribute('class', 'foil');
      foil.setAttribute('d', 'M22 ' + (70 + i * 4) + ' l9 -6 l6 9 l10 -4 l-4 12 l-12 3 z');
      foil.setAttribute('fill', '#d6ad55');
      grp.appendChild(fin); grp.appendChild(cut); grp.appendChild(nail); grp.appendChild(shade); grp.appendChild(fr); grp.appendChild(ch); grp.appendChild(gl); grp.appendChild(foil);
      g.appendChild(grp); nails.push([nail, fr, ch, shade]); glosses.push(gl);
    });

    function setShape(name) {
      var p = SHAPES[name] || SHAPES.Almond;
      nails.forEach(function (n) {
        n[0].setAttribute('d', p);
        n[2].setAttribute('d', p); n[3].setAttribute('d', p); n[3].style.d = 'path("' + p + '")';
        /* French-Spitze: nur der obere Teil des Nagels */
        n[1].setAttribute('d', p); n[1].style.clipPath = 'inset(0 0 78% 0)';
        n[0].style.d = 'path("' + p + '")'; n[2].style.d = 'path("' + p + '")'; n[1].style.d = 'path("' + p + '")';
      });

    }

    function render() {
      setShape(state.shape);
      var label = state.shape + ' · ' + state.colour;
      d.getElementById('trayLabel').textContent = label; var sn = d.getElementById('shapeName'); if (sn) sn.textContent = state.shape;
      var t = [state.shape, state.colour, state.svc].concat(state.ext).join(' · ');
      d.getElementById('setText').textContent = t;
      tray.classList.toggle('foil', state.ext.indexOf('Gold foil') > -1);
      tray.classList.toggle('chrome', state.ext.indexOf('Chrome') > -1);
      tray.classList.toggle('french', state.ext.indexOf('French tip') > -1);
    }

    /* x-polish-picker: Farbe färbt Nägel + Seitenakzent */
    d.querySelectorAll('.sw').forEach(function (b) {
      b.addEventListener('click', function () {
        d.querySelectorAll('.sw').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
        root.style.setProperty('--lack', b.dataset.c);
        var key = b.dataset.n.toLowerCase().replace(/\s+/g, '');
        d.querySelectorAll('[data-hand]').forEach(function (im) { var on = im.dataset.hand === key; if (on) im.loading = 'eager'; im.classList.toggle('on', on); });
        state.colour = b.dataset.n;
        if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
        render();
      });
    });
    /* x-shape-morph + x-set-builder: Chips */
    d.querySelectorAll('[data-group]').forEach(function (grp) {
      var multi = grp.hasAttribute('data-multi');
      grp.querySelectorAll('.chip').forEach(function (c) {
        c.addEventListener('click', function () {
          if (multi) {
            var on = c.getAttribute('aria-pressed') !== 'true';
            c.setAttribute('aria-pressed', String(on));
          } else {
            grp.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            c.setAttribute('aria-pressed', 'true');
          }
          var key = grp.dataset.group;
          if (key === 'ext') {
            state.ext = [].map.call(grp.querySelectorAll('[aria-pressed=true]'), function (x) { return x.dataset.v; });
          } else { state[key] = c.dataset.v; }
          render();
        });
      });
    });
    /* Set → Formular übernehmen */
    var sb = d.getElementById('setBook');
    if (sb) sb.addEventListener('click', function () {
      var f = d.getElementById('setField');
      if (f) f.value = 'My set: ' + d.getElementById('setText').textContent;
      var want = state.svc.indexOf('SNS') > -1 ? 'SNS dip' : state.svc.indexOf('Acrylic') > -1 ? 'Acrylic set' : state.svc.indexOf('Gel') > -1 ? 'Gel' : 'Manicure';
      var r = d.querySelector('input[name=service][value="' + want + '"]'); if (r) r.checked = true;
    });
    render();

    /* sanfte Neigung der Hand mit der Maus (Desktop) */
    if (!reduce && matchMedia('(hover:hover)').matches) {
      tray.addEventListener('pointermove', function (e) {
        var r = tray.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        g.style.transform = 'rotate(' + (x * 4).toFixed(2) + 'deg) translateY(' + (y * 6).toFixed(1) + 'px)';
      });
      tray.addEventListener('pointerleave', function () { g.style.transform = ''; });
      g.style.transition = 'transform .4s ease'; g.style.transformOrigin = '50% 100%';
    }
  }

  /* ---------- x-drip-divider: Lack-Tropfen läuft mit dem Scrollen ---------- */
  d.querySelectorAll('[data-fx~="x-drip-divider"]').forEach(function (svg) {
    var NS = 'http://www.w3.org/2000/svg';
    var path = svg.querySelector('path'); if (!path) return;
    var drop = d.createElementNS(NS, 'ellipse');
    drop.setAttribute('rx', '7'); drop.setAttribute('ry', '10');
    drop.setAttribute('fill', path.getAttribute('stroke'));
    svg.appendChild(drop);
    var len = path.getTotalLength();
    function upd() {
      var r = svg.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      var pt = path.getPointAtLength(len * p);
      drop.setAttribute('cx', pt.x); drop.setAttribute('cy', pt.y + 9);
    }
    if (reduce) { drop.remove(); return; }
    addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true }); upd();
  });

  /* ---------- Formular: FormSubmit per fetch, Rückfall mailto, ?test ---------- */
  var form = d.getElementById('form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.querySelector('[name=name]'), tel = form.querySelector('[name=phone]');
    if (!name.value.trim() || !tel.value.trim()) { (name.value.trim() ? tel : name).focus(); return; }
    function ok() { form.classList.add('sent'); var t = d.getElementById('danke'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (/[?&]test\b/.test(location.search)) { ok(); return; }
    var data = new FormData(form);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (r) { if (!r.ok) throw 0; ok(); })
      .catch(function () {
        var body = []; data.forEach(function (v, k) { if (k[0] !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Booking request · Vantastic Nails & Beauty') + '&body=' + encodeURIComponent(body.join('\n'));
        ok();
      });
  });
})();
