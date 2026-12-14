/* ==========================================================================
   VERANDA FILMS — work.js  (work.html: map of demo websites + in-page viewer)
   · Map mode (≥ 900px wide + fine pointer): hub in the middle, branch nodes around it, tiles fanned out from
     their branch, SVG links. Drag to pan, pinch / ⌘(Ctrl) + wheel to zoom, +/−/All buttons, arrow keys.
     Only .wk-world is transformed; will-change is switched on while moving and off afterwards (sharp text).
   · Click a tile → camera flies to it → the tile grows into a window (FLIP) → the site loads in an iframe.
     Back to map → window shrinks into the tile → camera returns.
   · List mode (phones, touch tablets, no JS): branch chips filter the tiles; tap opens the same viewer full-screen.
   Vanilla JS, no dependencies. Respects html.noanim / prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';
  var html = document.documentElement;
  var REDUCE = html.classList.contains('noanim') || html.classList.contains('reduce') ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var stage = document.querySelector('[data-wk-stage]');
  if (!stage) return;
  var world = stage.querySelector('[data-wk-world]');
  var linksSvg = stage.querySelector('[data-wk-links]');
  var hub = stage.querySelector('[data-wk-hub]');
  var groups = Array.prototype.slice.call(stage.querySelectorAll('.wk-group'));
  var tiles = Array.prototype.slice.call(stage.querySelectorAll('.wk-tile'));
  var filter = document.querySelector('[data-wk-filter]');
  var toastEl = stage.querySelector('[data-wk-toast]');
  var total = document.querySelectorAll('[data-wk-total]');
  for (var t = 0; t < total.length; t++) total[t].textContent = tiles.length;
  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var mq = window.matchMedia('(min-width: 900px) and (pointer: fine)');
  if (!MAC) Array.prototype.forEach.call(document.querySelectorAll('.wk-bar-hint'), function (h) { h.textContent = h.textContent.replace('⌘', 'Ctrl'); });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ---------------- branch chips (filter in list mode, fly-to in map mode) ---------------- */
  var chips = [];
  function chip(label, key, n) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', key === 'all' ? 'true' : 'false');
    b.dataset.key = key;
    b.innerHTML = label + (n != null ? ' <span class="n">' + n + '</span>' : '');
    b.addEventListener('click', function () { pick(key); });
    filter.appendChild(b); chips.push(b);
  }
  if (filter) {
    chip('All', 'all', tiles.length);
    groups.forEach(function (g) {
      var h = g.querySelector('.wk-group-h');
      var name = h ? h.childNodes[1] ? h.childNodes[1].textContent.trim() : h.textContent.trim() : g.dataset.group;
      chip(name, g.dataset.group, g.querySelectorAll('.wk-tile').length);
    });
  }
  function pick(key) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.key === key ? 'true' : 'false'); });
    if (mapOn) {
      groups.forEach(function (g) { g.classList.remove('is-hidden'); });
      if (key === 'all') fit(true); else flyToGroup(key);
    } else {
      groups.forEach(function (g) { g.classList.toggle('is-hidden', key !== 'all' && g.dataset.group !== key); });
    }
  }

  /* ---------------- layout of the world ---------------- */
  var TILE_W = 340, layout = null;
  function measureTileH() {
    var h = 0;
    tiles.forEach(function (t) { h = Math.max(h, t.offsetHeight); });
    return h || 330;
  }
  // slots around the hub: [side, vertical] — top-left, top-right, bottom-right, bottom-left, middle-left, middle-right
  var SLOTS = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, 0], [1, 0]];
  function place(cols, tileH) {
    var NX = 330, NY = 200, gapX = 40, gapY = 44, nodes = [], items = [];
    groups.forEach(function (g, i) {
      var sl = SLOTS[i % SLOTS.length], dir = sl[0], v = sl[1];
      if (groups.length <= 2) v = 0;
      var gx = dir * NX, gy = v * NY;
      nodes.push({ g: g, x: gx, y: gy, dir: dir });
      var ts = Array.prototype.slice.call(g.querySelectorAll('.wk-tile'));
      var c = Math.min(cols, ts.length), rows = Math.ceil(ts.length / c);
      var bw = c * TILE_W + (c - 1) * gapX, bh = rows * tileH + (rows - 1) * gapY;
      var x0 = dir > 0 ? gx + 170 : gx - 170 - bw;
      var y0 = v < 0 ? gy + 130 - bh : v > 0 ? gy - 130 : gy - bh / 2;
      ts.forEach(function (t, j) {
        var col = j % c, row = Math.floor(j / c);
        if (dir < 0) col = c - 1 - col;              // first tile always next to its branch node
        if (v < 0) row = rows - 1 - row;             // upper branches grow upwards, best site nearest the node
        items.push({ t: t, x: x0 + col * (TILE_W + gapX), y: y0 + row * (tileH + gapY), gx: gx, gy: gy, dir: dir, g: g.dataset.group });
      });
    });
    var minX = -150, minY = -150, maxX = 150, maxY = 150;
    items.forEach(function (it) { minX = Math.min(minX, it.x); minY = Math.min(minY, it.y); maxX = Math.max(maxX, it.x + TILE_W); maxY = Math.max(maxY, it.y + tileH); });
    nodes.forEach(function (nd) { minX = Math.min(minX, nd.x - 170); maxX = Math.max(maxX, nd.x + 170); minY = Math.min(minY, nd.y - 50); maxY = Math.max(maxY, nd.y + 50); });
    return { nodes: nodes, items: items, minX: minX, minY: minY, maxX: maxX, maxY: maxY };
  }
  function doLayout() {
    var n = groups.length; if (!n) return;
    var tileH = measureTileH(), cx = 0, cy = 0;
    // choose 1, 2 or 3 columns per branch — whichever lets the whole map appear largest in this stage
    var r0 = stage.getBoundingClientRect(), best = null;
    [1, 2, 3].forEach(function (cols) {
      var p = place(cols, tileH), W = p.maxX - p.minX + 240, H = p.maxY - p.minY + 240;
      var sc = Math.min(r0.width / W, r0.height / H);
      if (!best || sc > best.sc + .005) best = { sc: sc, p: p };
    });
    var nodes = best.p.nodes, items = best.p.items, minX = best.p.minX, minY = best.p.minY, maxX = best.p.maxX, maxY = best.p.maxY;
    // bounds → shift everything into positive world coordinates
    var minX = -150, minY = -150, maxX = 150, maxY = 150;
    items.forEach(function (it) { minX = Math.min(minX, it.x); minY = Math.min(minY, it.y); maxX = Math.max(maxX, it.x + TILE_W); maxY = Math.max(maxY, it.y + tileH); });
    nodes.forEach(function (nd) { minX = Math.min(minX, nd.x - 200); maxX = Math.max(maxX, nd.x + 200); minY = Math.min(minY, nd.y - 60); maxY = Math.max(maxY, nd.y + 60); });
    var PAD = 120, ox = -minX + PAD, oy = -minY + PAD;
    var W = maxX - minX + PAD * 2, H = maxY - minY + PAD * 2;
    world.style.width = W + 'px'; world.style.height = H + 'px';
    hub.style.left = (cx + ox) + 'px'; hub.style.top = (cy + oy) + 'px';
    var d = 0;
    nodes.forEach(function (nd) {
      var h = nd.g.querySelector('.wk-group-h');
      h.style.left = (nd.x + ox) + 'px'; h.style.top = (nd.y + oy) + 'px';
      h.style.setProperty('--d', (0.25 + d) + 's'); d += .08;
      nd.x += ox; nd.y += oy;
    });
    items.forEach(function (it, i) {
      it.x += ox; it.y += oy; it.gx += ox; it.gy += oy;
      it.t.style.left = it.x + 'px'; it.t.style.top = it.y + 'px';
      it.t.style.setProperty('--d', (0.5 + i * 0.06) + 's');
    });
    // links
    var ns = 'http://www.w3.org/2000/svg';
    linksSvg.setAttribute('width', W); linksSvg.setAttribute('height', H);
    linksSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    linksSvg.innerHTML = '<defs><linearGradient id="wk-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5BF0E1"/><stop offset=".6" stop-color="#2D7CFF"/><stop offset="1" stop-color="#FFD08A"/></linearGradient></defs>';
    var hx = cx + ox, hy = cy + oy;
    nodes.forEach(function (nd, i) {
      var p = document.createElementNS(ns, 'path');
      var mx = (hx + nd.x) / 2, my = (hy + nd.y) / 2 - 40;
      p.setAttribute('d', 'M' + hx + ' ' + hy + ' Q' + mx + ' ' + my + ' ' + nd.x + ' ' + nd.y);
      p.setAttribute('class', 'l1 draw'); p.style.setProperty('--d', (0.15 + i * .08) + 's');
      linksSvg.appendChild(p);
    });
    items.forEach(function (it, i) {
      var p = document.createElementNS(ns, 'path');
      var ex = it.dir > 0 ? it.x : it.x + TILE_W, ey = it.y + tileH * 0.32;
      var sx = it.gx + it.dir * 150, c1x = sx + it.dir * 90, c2x = ex - it.dir * 90;
      p.setAttribute('d', 'M' + sx + ' ' + it.gy + ' C' + c1x + ' ' + it.gy + ' ' + c2x + ' ' + ey + ' ' + ex + ' ' + ey);
      p.setAttribute('class', 'l2'); p.style.setProperty('--d', (0.6 + i * .05) + 's');
      linksSvg.appendChild(p);
    });
    Array.prototype.forEach.call(linksSvg.querySelectorAll('path'), function (p) {
      var len = Math.ceil(p.getTotalLength()); p.style.setProperty('--len', len);
    });
    layout = { W: W, H: H, nodes: nodes, items: items, tileH: tileH };
  }

  /* ---------------- camera ---------------- */
  var cam = { x: 0, y: 0, s: 1 }, minS = .2, maxS = 2.6, anim = 0, idleT = 0;
  function apply() {
    world.style.transform = 'translate3d(' + cam.x.toFixed(2) + 'px,' + cam.y.toFixed(2) + 'px,0) scale(' + cam.s.toFixed(4) + ')';
  }
  function moving() {
    world.classList.add('is-moving');
    clearTimeout(idleT);
    idleT = setTimeout(function () { world.classList.remove('is-moving'); }, 220);
  }
  function fitCam() {
    var r = stage.getBoundingClientRect();
    var s = Math.min(r.width / layout.W, r.height / layout.H) * 1.02;
    minS = Math.max(.12, s * .8);
    return { s: s, x: (r.width - layout.W * s) / 2, y: (r.height - layout.H * s) / 2 };
  }
  function flyTo(tc, ms, done) {
    cancelAnimationFrame(anim);
    if (REDUCE || !ms) { cam.x = tc.x; cam.y = tc.y; cam.s = tc.s; apply(); moving(); if (done) done(); return; }
    var from = { x: cam.x, y: cam.y, s: cam.s }, t0 = performance.now();
    (function step(now) {
      var k = clamp((now - t0) / ms, 0, 1), e = ease(k);
      // interpolate in screen space of the world centre so the path feels straight
      cam.s = from.s * Math.pow(tc.s / from.s, e);
      cam.x = from.x + (tc.x - from.x) * e; cam.y = from.y + (tc.y - from.y) * e;
      apply(); moving();
      if (k < 1) anim = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }
  function fit(animate) { if (layout) flyTo(fitCam(), animate ? 700 : 0); }
  function camForBox(x, y, w, h, pad) {
    var r = stage.getBoundingClientRect();
    var s = clamp(Math.min((r.width - pad * 2) / w, (r.height - pad * 2) / h), minS, maxS);
    return { s: s, x: r.width / 2 - (x + w / 2) * s, y: r.height / 2 - (y + h / 2) * s };
  }
  function flyToGroup(key) {
    var its = layout.items.filter(function (it) { return it.g === key; });
    var nd = layout.nodes.filter(function (n) { return n.g.dataset.group === key; })[0];
    if (!nd) return;
    var x0 = nd.x - 200, y0 = nd.y - 60, x1 = nd.x + 200, y1 = nd.y + 60;
    its.forEach(function (it) { x0 = Math.min(x0, it.x); y0 = Math.min(y0, it.y); x1 = Math.max(x1, it.x + TILE_W); y1 = Math.max(y1, it.y + layout.tileH); });
    flyTo(camForBox(x0, y0, x1 - x0, y1 - y0, 40), 750);
  }
  function itemOf(tile) { for (var i = 0; i < layout.items.length; i++) if (layout.items[i].t === tile) return layout.items[i]; return null; }
  function zoomAt(px, py, f) {
    var s = clamp(cam.s * f, minS, maxS); f = s / cam.s;
    cam.x = px - (px - cam.x) * f; cam.y = py - (py - cam.y) * f; cam.s = s; apply(); moving();
  }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }

  /* ---------------- input (map mode) ---------------- */
  var pts = {}, drag = null, moved = false, pinch = null;
  function local(e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function onDown(e) {
    if (!mapOn || e.button > 0) return;
    if (e.target.closest('.wk-zoom')) return;
    cancelAnimationFrame(anim);
    pts[e.pointerId] = local(e);
    var ids = Object.keys(pts);
    if (ids.length === 1) { drag = { x: pts[ids[0]].x, y: pts[ids[0]].y, cx: cam.x, cy: cam.y }; moved = false; }
    if (ids.length === 2) {
      var a = pts[ids[0]], b = pts[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, cx: cam.x, cy: cam.y };
      drag = null; moved = true;
    }
  }
  function onMove(e) {
    if (!(e.pointerId in pts)) return;
    pts[e.pointerId] = local(e);
    var ids = Object.keys(pts);
    if (pinch && ids.length >= 2) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      var s = clamp(pinch.s * d / pinch.d, minS, maxS), f = s / pinch.s;
      cam.s = s; cam.x = pinch.mx - (pinch.mx - pinch.cx) * f; cam.y = pinch.my - (pinch.my - pinch.cy) * f;
      apply(); moving(); return;
    }
    if (!drag) return;
    var p = pts[e.pointerId], dx = p.x - drag.x, dy = p.y - drag.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) > 6) {
      moved = true; stage.classList.add('is-drag');
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    if (moved) { cam.x = drag.cx + dx; cam.y = drag.cy + dy; apply(); moving(); }
  }
  function onUp(e) {
    delete pts[e.pointerId];
    if (Object.keys(pts).length < 2) pinch = null;
    if (!Object.keys(pts).length) { drag = null; stage.classList.remove('is-drag'); if (moved) setTimeout(function () { moved = false; }, 0); }
  }
  function onWheel(e) {
    if (!mapOn) return;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      var p = local(e), dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(p.x, p.y, Math.exp(-dy * (e.ctrlKey && !e.metaKey && Math.abs(dy) < 30 ? 0.012 : 0.0022)));
    } else if (Math.abs(e.deltaY) > 4) {
      toast((MAC ? '⌘' : 'Ctrl') + ' + scroll or pinch to zoom · drag to move');
    }
  }
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('dblclick', function (e) {
    if (!mapOn || e.target.closest('.wk-card,.wk-zoom,.wk-group-h')) return;
    var p = local(e); cancelAnimationFrame(anim);
    var s = clamp(cam.s * 1.8, minS, maxS), f = s / cam.s;
    flyTo({ s: s, x: p.x - (p.x - cam.x) * f, y: p.y - (p.y - cam.y) * f }, 450);
  });
  stage.addEventListener('click', function (e) {
    var h = e.target.closest('.wk-group-h');
    if (h && mapOn && !moved) { var g = h.closest('.wk-group'); pick(g.dataset.group); }
  });
  stage.querySelector('[data-wk-in]').addEventListener('click', function () { var r = stage.getBoundingClientRect(); cancelAnimationFrame(anim); var s = clamp(cam.s * 1.5, minS, maxS), f = s / cam.s; flyTo({ s: s, x: r.width / 2 - (r.width / 2 - cam.x) * f, y: r.height / 2 - (r.height / 2 - cam.y) * f }, 350); });
  stage.querySelector('[data-wk-out]').addEventListener('click', function () { var r = stage.getBoundingClientRect(); cancelAnimationFrame(anim); var s = clamp(cam.s / 1.5, minS, maxS), f = s / cam.s; flyTo({ s: s, x: r.width / 2 - (r.width / 2 - cam.x) * f, y: r.height / 2 - (r.height / 2 - cam.y) * f }, 350); });
  stage.querySelector('[data-wk-fit]').addEventListener('click', function () { pick('all'); });
  stage.addEventListener('keydown', function (e) {
    if (!mapOn || e.target !== stage) return;
    var k = e.key, step = 80;
    if (k === 'ArrowLeft') cam.x += step; else if (k === 'ArrowRight') cam.x -= step;
    else if (k === 'ArrowUp') cam.y += step; else if (k === 'ArrowDown') cam.y -= step;
    else if (k === '+' || k === '=') { var r = stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25); return e.preventDefault(); }
    else if (k === '-') { var r2 = stage.getBoundingClientRect(); zoomAt(r2.width / 2, r2.height / 2, .8); return e.preventDefault(); }
    else if (k === '0') { fit(true); return e.preventDefault(); }
    else return;
    e.preventDefault(); apply(); moving();
  });
  // keyboard focus on a tile: bring it into view at a readable size
  stage.addEventListener('focusin', function (e) {
    if (!mapOn) return;
    var t = e.target.closest('.wk-tile'); if (!t) return;
    stage.scrollTop = 0; stage.scrollLeft = 0;      // the browser may have scrolled the clipped stage
    var it = itemOf(t); if (!it) return;
    var r = stage.getBoundingClientRect();
    var sx = cam.x + it.x * cam.s, sy = cam.y + it.y * cam.s;
    if (cam.s < .7 || sx < 0 || sy < 0 || sx + TILE_W * cam.s > r.width || sy + layout.tileH * cam.s > r.height)
      flyTo(camForBox(it.x - 60, it.y - 60, TILE_W + 120, layout.tileH + 120, 30), 450);
  });

  /* ---------------- viewer ---------------- */
  var V = document.querySelector('[data-wk-viewer]');
  var win = V.querySelector('[data-wk-win]'), screen = V.querySelector('[data-wk-screen]');
  var ph = V.querySelector('[data-wk-vph]'), vname = V.querySelector('[data-wk-vname]'), vbr = V.querySelector('[data-wk-vbr]');
  var vopen = V.querySelector('[data-wk-vopen]'), devBtns = V.querySelectorAll('[data-wk-dev]');
  var current = null, camBefore = null, lastFocus = null, frame = null;
  function setDev(dev) {
    V.classList.toggle('is-phone', dev === 'phone');
    for (var i = 0; i < devBtns.length; i++) devBtns[i].setAttribute('aria-pressed', devBtns[i].dataset.wkDev === dev ? 'true' : 'false');
    if (current) ph.src = dev === 'phone' ? current.ph_m : current.ph_d;
  }
  for (var i = 0; i < devBtns.length; i++) devBtns[i].addEventListener('click', function () { setDev(this.dataset.wkDev); });
  function flipFrom(rect) {
    if (REDUCE || !rect) return;
    var w = win.getBoundingClientRect();
    var sx = rect.width / w.width, sy = rect.height / w.height;
    win.classList.remove('is-flip');
    win.style.transform = 'translate(' + (rect.left - w.left) + 'px,' + (rect.top - w.top) + 'px) scale(' + sx + ',' + sy + ')';
    win.getBoundingClientRect();
    requestAnimationFrame(function () { win.classList.add('is-flip'); win.style.transform = ''; });
  }
  function openViewer(card) {
    var img = card.querySelector('.wk-shot img'), imgM = card.querySelector('.wk-phone img');
    current = { card: card, url: card.dataset.url, name: card.dataset.name, br: card.dataset.branche,
                ph_d: img ? img.currentSrc || img.src : '', ph_m: imgM ? imgM.currentSrc || imgM.src : '' };
    lastFocus = card;
    vname.textContent = current.name; vbr.textContent = current.br; vopen.href = current.url;
    screen.classList.remove('is-ready');
    setDev(mapOn ? 'desktop' : 'phone');
    V.hidden = false; html.classList.add('wk-lock');
    var shot = card.querySelector('.wk-shot');
    flipFrom(shot ? shot.getBoundingClientRect() : null);
    requestAnimationFrame(function () { V.classList.add('is-open'); });
    frame = document.createElement('iframe');
    frame.title = 'Demo site: ' + current.name;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.addEventListener('load', function () { frame.classList.add('is-ready'); screen.classList.add('is-ready'); });
    setTimeout(function () { if (frame && current) frame.src = current.url; screen.appendChild(frame); }, REDUCE ? 0 : 380);
    setTimeout(function () { V.querySelector('.wk-v-back').focus({ preventScroll: true }); }, 60);
  }
  function closeViewer() {
    if (V.hidden) return;
    var card = current && current.card;
    var done = function () {
      V.hidden = true; V.classList.remove('is-open', 'is-phone'); html.classList.remove('wk-lock');
      win.classList.remove('is-flip'); win.style.transform = '';
      if (frame) { frame.src = 'about:blank'; frame.remove(); frame = null; }
      current = null;
      if (mapOn && camBefore) { flyTo(camBefore, 650); camBefore = null; }
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    V.classList.remove('is-open');
    var shot = card && card.querySelector('.wk-shot');
    if (REDUCE || !shot) return done();
    var rect = shot.getBoundingClientRect(), w = win.getBoundingClientRect();
    win.classList.add('is-flip');
    win.style.transform = 'translate(' + (rect.left - w.left) + 'px,' + (rect.top - w.top) + 'px) scale(' + rect.width / w.width + ',' + rect.height / w.height + ')';
    setTimeout(done, 560);
  }
  Array.prototype.forEach.call(V.querySelectorAll('[data-wk-close]'), function (b) { b.addEventListener('click', closeViewer); });
  document.addEventListener('keydown', function (e) {
    if (V.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
    if (e.key === 'Tab') {   // keep focus inside the viewer bar (the iframe is reachable with Tab too)
      var f = Array.prototype.filter.call(V.querySelectorAll('button, a[href], iframe'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  stage.addEventListener('click', function (e) {
    var card = e.target.closest('[data-wk-open]');
    if (!card) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;   // new tab as usual
    e.preventDefault();
    if (moved) { moved = false; return; }
    openTile(card);
  });
  function openTile(card) {
    if (mapOn && layout) {
      var it = itemOf(card.closest('.wk-tile'));
      camBefore = { x: cam.x, y: cam.y, s: cam.s };
      if (it) {
        flyTo(camForBox(it.x - 20, it.y - 20, TILE_W + 40, layout.tileH + 40, 60), 600, function () { openViewer(card); });
        return;
      }
    }
    openViewer(card);
  }

  /* ---------------- mode switch ---------------- */
  var mapOn = false, introDone = false;
  function setMode() {
    var want = mq.matches && tiles.length > 0;
    if (want === mapOn) { if (mapOn) fit(false); return; }
    mapOn = want;
    html.classList.toggle('wk-on', mapOn);
    stage.tabIndex = mapOn ? 0 : -1;
    groups.forEach(function (g) { g.classList.remove('is-hidden'); });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.key === 'all' ? 'true' : 'false'); });
    if (mapOn) {
      doLayout(); fit(false);
      if (!introDone && !REDUCE) {
        stage.classList.add('is-intro');
        var start = function () {
          introDone = true;
          var c0 = fitCam(); cam.s = c0.s * .82; var r = stage.getBoundingClientRect();
          cam.x = r.width / 2 - (layout.W * cam.s) / 2; cam.y = r.height / 2 - (layout.H * cam.s) / 2; apply();
          requestAnimationFrame(function () { stage.classList.remove('is-intro'); flyTo(c0, 1400); });
        };
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); start(); } }, { threshold: .25 });
          io.observe(stage);
        } else start();
      }
    } else {
      world.style.transform = ''; world.style.width = ''; world.style.height = '';
      tiles.forEach(function (t) { t.style.left = ''; t.style.top = ''; });
      Array.prototype.forEach.call(stage.querySelectorAll('.wk-group-h'), function (h) { h.style.left = ''; h.style.top = ''; });
    }
  }
  if (mq.addEventListener) mq.addEventListener('change', setMode); else mq.addListener(setMode);
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (mapOn) { doLayout(); fit(false); } }, 200); });
  // ?open=<kurz> (links from the home page): show the map, then open that site
  var wanted = (location.search.match(/[?&]open=([a-z0-9-]+)/) || [])[1];
  var wantTile = wanted ? stage.querySelector('.wk-tile[data-kurz="' + wanted + '"] [data-wk-open]') : null;
  if (wantTile) introDone = true;
  setMode();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    if (mapOn && V.hidden && !current && !stage.classList.contains('is-intro')) { doLayout(); fit(false); }
  });
  if (wantTile) {
    setTimeout(function () {
      stage.scrollIntoView({ block: 'center', behavior: REDUCE ? 'auto' : 'smooth' });
      setTimeout(function () { openTile(wantTile); }, REDUCE ? 0 : 650);
    }, 350);
  }
})();
