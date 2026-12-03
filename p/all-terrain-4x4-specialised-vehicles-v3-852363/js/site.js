/* All Terrain 4x4 v3 — ohne Bibliothek. Natives Scrollen überall; Desktop: Gelände-Abschnitt per CSS sticky,
   Handy: nichts angeheftet, das Gelände läuft mit, während der Abschnitt durchs Bild scrollt. Nur transform/opacity. */
(() => {
  const D = document.documentElement, Q = new URLSearchParams(location.search);
  const desk = D.classList.contains('desk'), still = D.classList.contains('noanim');
  const mob = matchMedia('(max-width: 700px)').matches;
  const lite = navigator.connection && navigator.connection.saveData;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TZ = 'Australia/Sydney';

  /* ---------- Öffnungszeiten live (Zeitzone Willow Tree) ---------- */
  const H = window.AT_HOURS || {}, N = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = N.indexOf(p.weekday), now = p.hour + ':' + p.minute, t = H[d];
  const fmt = s => { const [h, m] = s.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };
  let txt, open = false;
  if (t && now >= t[0] && now < t[1]) { open = true; txt = 'Open now · until ' + fmt(t[1]); }
  else if (t && now < t[0]) txt = 'Closed · opens today ' + fmt(t[0]);
  else { let i = d, k = 0; do { i = (i + 1) % 7; k++; } while (!H[i] && k < 8); txt = 'Closed · opens ' + (k === 1 ? 'tomorrow' : N[i].slice(0, 3)) + ' ' + fmt(H[i][0]); }
  $$('#status,#status2,#status3,#status4').forEach(st => { st.classList.toggle('open', open); st.lastElementChild.textContent = txt; });
  const today = $('tr[data-d="' + d + '"]'); today && today.classList.add('today');

  /* ---------- Kopfleiste + Handy-Leiste ---------- */
  const top = $('#top'), mbar = $('#mbar');
  const onScroll = () => { const y = scrollY; top.classList.toggle('solid', y > 60); mbar && mbar.classList.toggle('show', y > innerHeight * .7); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new IntersectionObserver(es => mbar && mbar.classList.toggle('over', es[0].isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe($('#form'));

  /* ---------- Einblenden ---------- */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.clip,.bars,.lage').forEach(el => io.observe(el));

  /* ---------- Videos: laden wenn nah, nur im Bild spielen ---------- */
  const src = v => mob ? v.dataset.m : v.dataset.d;
  const vio = new IntersectionObserver(es => es.forEach(x => {
    const v = x.target;
    if (x.isIntersecting) { if (!v.getAttribute('src')) { v.src = src(v); v.addEventListener('playing', () => v.classList.add('on'), { once: true }); } v.play().catch(() => {}); }
    else if (v.getAttribute('src')) v.pause();
  }), { rootMargin: '250px 0px' });
  if (!lite && !still) $$('video.lv').forEach(v => vio.observe(v));
  const hv = $('#herov');
  if (!lite && !still) addEventListener('load', () => setTimeout(() => {
    hv.src = src(hv); hv.addEventListener('playing', () => hv.classList.add('on'), { once: true }); hv.play().catch(() => {});
    new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? hv.play().catch(() => {}) : hv.pause())).observe(hv);
  }, 250));

  /* ---------- Rays Zitat: Wort für Wort hell beim Scrollen ---------- */
  const words = $$('#words .w'), wb = $('#words');
  let wt = false;
  const lightWords = () => {
    wt = false;
    const r = wb.getBoundingClientRect(), vh = innerHeight;
    const pr = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.round(pr * words.length * 1.15);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  };
  if (!still) { addEventListener('scroll', () => { if (!wt) { wt = true; requestAnimationFrame(lightWords); } }, { passive: true }); lightWords(); }

  /* ---------- Formular ---------- */
  const f = $('#form'), fs = $('#fstat'), sel = $('#svc');
  $$('.svc-book[data-svc]').forEach(a => a.addEventListener('click', () => { sel.value = a.dataset.svc; }));
  const jd = new Date();
  $('#jobno').textContent = 'No. AT-' + String(jd.getFullYear()).slice(2) + String(jd.getMonth() + 1).padStart(2, '0') + String(jd.getDate()).padStart(2, '0') + '-' + (Math.floor(Math.random() * 900) + 100);
  { const dayIn = $('#day'), o = { timeZone: TZ }; let n = 0; const t0 = Date.now();
    for (let k = 1; n < 10 && k < 20; k++) {
      const dt = new Date(t0 + k * 864e5), wd = new Intl.DateTimeFormat('en-AU', { ...o, weekday: 'short' }).format(dt);
      if (wd === 'Sat' || wd === 'Sun') continue;
      const op = document.createElement('option'); op.textContent = new Intl.DateTimeFormat('en-AU', { ...o, weekday: 'short', day: 'numeric', month: 'short' }).format(dt) + (wd === 'Fri' ? ' (until 3 pm)' : ''); dayIn.appendChild(op); n++;
    } }
  $('#rego').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (!f.name.value.trim() || !f.phone.value.trim()) { fs.textContent = 'Please add your name and mobile.'; (f.name.value.trim() ? f.phone : f.name).focus(); return; }
    const data = new FormData(f);
    if (Q.has('test')) { f.classList.add('sent'); return; }
    fs.textContent = 'Sending…';
    try {
      const res = await fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      if (!res.ok) throw 0; f.classList.add('sent');
    } catch (e) {
      const body = [...data].filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + ': ' + v).join('\n');
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Job sheet · All Terrain 4x4') + '&body=' + encodeURIComponent(body);
      fs.textContent = 'Opening your email app…';
    }
  });
  if (location.hash === '#danke') f.classList.add('sent');

  /* ---------- Google-Karte erst bei Sicht ---------- */
  const map = $('#map');
  $('#mapbtn').addEventListener('click', () => { const fr = document.createElement('iframe'); fr.src = map.dataset.src; fr.title = 'Google map: All Terrain 4x4, 14–15 New England Hwy, Willow Tree'; fr.referrerPolicy = 'no-referrer-when-downgrade'; map.innerHTML = ''; map.appendChild(fr); map.classList.add('on'); });

  /* ================= Signatur: Gelände + Achsverschränkung ================= */
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, a, parent) => { const el = document.createElementNS(NS, tag); for (const k in a) el.setAttribute(k, a[k]); parent && parent.appendChild(el); return el; };
  const GY = 420, LEN = 6000, WB = 300, R = 44, XR = 670, MM = 9.5;
  const STAGES = [
    ['Bitumen', 'New England Highway. Where most of the kilometres go on.'],
    ['Gravel', 'Farm roads and stock routes. Stone chips and dust in everything.'],
    ['Corrugations', 'The washboard. Shocks and bushes feel every ripple.'],
    ['Creek crossing', 'Water over the hubs. Bearings and breathers earn their keep.'],
    ['Rock step', 'Slow, one wheel up at a time. Watch the axle travel.'],
    ['Highway home', 'Back on the New England — and the shed is right on it.'],
  ];
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hash = x => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
  function g(x) {
    let y = 0;
    const gr = ss(1000, 1120, x) * (1 - ss(1940, 2060, x));
    y += gr * (7 * Math.sin(x / 95) + 4 * Math.sin(x / 41 + 1.3));
    const co = ss(2000, 2080, x) * (1 - ss(2920, 3000, x));
    y += co * (5 * Math.sin(2 * Math.PI * x / 46) + 9 * Math.sin(x / 170));
    if (x > 3080 && x < 3920) { const u = (x - 3080) / 840; y -= 72 * Math.pow(Math.sin(Math.PI * u), 1.6); }
    const rk = ss(4180, 4230, x) * (1 - ss(4620, 4860, x));
    y += rk * 58 + (x > 4180 && x < 4700 ? 6 * (hash(Math.floor(x / 26)) - .5) : 0);
    const r2 = ss(4320, 4350, x) * (1 - ss(4470, 4500, x));
    y += r2 * 22;
    return y;
  }
  const WATER = -34;
  function wheelY(x) { let m = -1e9; for (let k = -5; k <= 5; k++) { const dx = k / 5 * R * .8; const h = g(x + dx) + Math.sqrt(R * R - dx * dx); if (h > m) m = h; } return GY - m; }
  function smoothW(x) { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { s += wheelY(x + k * 22); n++; } return s / n; }

  const svg = $('#tsvg');
  if (svg) {
    const world = $('#world'), hills = $('#hills'), ute = $('#ute');
    // Hügel (Parallaxe)
    let hd = 'M-100,560';
    for (let x = -100; x <= 3200; x += 20) hd += ` L${x},${(300 - 34 * Math.sin(x / 260) - 18 * Math.sin(x / 97 + 2) - 10 * Math.sin(x / 41)).toFixed(1)}`;
    mk('path', { d: hd + ' L3200,560 Z', class: 'sky-hills' }, hills);
    // Boden
    let gd = 'M0,700', ld = '';
    for (let x = 0; x <= LEN + 700; x += 6) { const y = (GY - g(x)).toFixed(1); gd += ` L${x},${y}`; ld += (x ? ' L' : 'M') + x + ',' + y; }
    // Wasser
    let wpoly = `M3080,${GY - WATER}`;
    for (let x = 3080; x <= 3920; x += 6) wpoly += ` L${x},${Math.max(GY - WATER, GY - g(x)).toFixed(1)}`;
    wpoly += ' Z';
    mk('path', { d: wpoly, class: 'water' }, world);
    mk('path', { d: gd + ` L${LEN + 700},700 Z`, class: 'ground' }, world);
    // Asphalt
    for (const [a, b] of [[-200, 1040], [4960, LEN + 700]]) { mk('rect', { x: a, y: GY, width: b - a, height: 7, fill: '#24201b' }, world); mk('line', { x1: a, y1: GY + .5, x2: b, y2: GY + .5, stroke: 'rgba(242,234,220,.55)', 'stroke-width': 1.5 }, world); }
    mk('path', { d: ld, class: 'ground-line' }, world);
    // Steine
    for (let x = 1060; x < 1960; x += 13) if (hash(x) > .45) mk('circle', { cx: x, cy: (GY - g(x) - 1.5).toFixed(1), r: (1.5 + hash(x + 3) * 2.6).toFixed(1), class: 'stone' }, world);
    for (let x = 4150; x < 4760; x += 17) if (hash(x * 1.7) > .3) mk('ellipse', { cx: x, cy: (GY - g(x) + 3).toFixed(1), rx: (6 + hash(x) * 12).toFixed(1), ry: (4 + hash(x + 9) * 7).toFixed(1), class: 'stone' }, world);
    // Abschnitts-Marken
    STAGES.forEach((s, i) => { const x = i * 1000 + 40; const gm = mk('g', { class: 'stage-mark' }, world); mk('line', { x1: x - 40, y1: 120, x2: x - 40, y2: GY - g(x - 40) - 4 }, gm); const tx = mk('text', { x: x - 28, y: 140 }, gm); tx.textContent = '0' + (i + 1) + ' — ' + s[0].toUpperCase(); });

    // Fahrzeug (LandCruiser-100-Pritsche aus ihrem Foto, Seitenansicht; Hinterachse = 0,0; Vorderachse = 300,0)
    const body = mk('g', {}, ute);
    mk('path', { class: 'body', d: 'M-142,-84 L50,-84 L50,-50 L-142,-50 Z' }, body);
    mk('path', { class: 'det', d: 'M-142,-66 L50,-66 M-96,-84 L-96,-50 M-46,-84 L-46,-50 M4,-84 L4,-50' }, body);
    mk('path', { class: 'det', d: 'M42,-84 L42,-132 L58,-132 M42,-108 L58,-108 M48,-132 L48,-84' }, body);
    mk('rect', { x: -146, y: -78, width: 6, height: 14, fill: '#e23b2e' }, body);
    mk('path', { class: 'det', d: 'M-130,-48 L60,-48' }, body);
    mk('path', { class: 'body', d: 'M60,-22 L60,-152 L205,-152 L262,-96 L374,-88 L388,-74 L390,-30 L377,-22 L349.3,-22 A54 54 0 0 0 250.7,-22 Z' }, body);
    mk('path', { class: 'glass', d: 'M72,-142 L136,-142 L136,-102 L72,-102 Z' }, body);
    mk('path', { class: 'glass', d: 'M146,-142 L203,-142 L244,-102 L146,-102 Z' }, body);
    mk('path', { class: 'det', d: 'M141,-146 L141,-26 M66,-100 L258,-96 M252,-96 C258,-70 256,-40 250,-26 M92,-88 L106,-88 M166,-88 L180,-88 M60,-60 L250,-60' }, body);
    mk('path', { class: 'det', d: 'M246,-106 L262,-106 L262,-94 L250,-94' }, body);
    mk('rect', { x: 368, y: -84, width: 14, height: 12, rx: 2, class: 'lamp' }, body);
    mk('path', { class: 'red', d: 'M378,-24 L402,-26 L404,-90 L386,-94 M404,-58 L388,-58 M392,-26 L394,-92' }, body);
    mk('path', { class: 'det', d: 'M404,-90 L404,-98' }, body); mk('rect', { x: 395, y: -114, width: 18, height: 16, rx: 7, class: 'lamp' }, body);
    mk('path', { class: 'det', d: 'M312,-88 C300,-92 274,-92 268,-104 L216,-160 M210,-158 L226,-170', 'stroke-width': 5 }, body);
    mk('path', { class: 'det', d: 'M330,-30 L330,-22' }, body);
    // Federn/Dämpfer + Räder (in Bildschirm-Koordinaten)
    const spring = mk('path', { class: 'spring' }, ute);
    const shR = mk('line', { class: 'shock2' }, ute), shRr = mk('line', { class: 'shock' }, ute);
    const shF = mk('line', { class: 'shock2' }, ute), shFr = mk('line', { class: 'shock' }, ute);
    const wheel = cx => { const w = mk('g', { class: 'wheel' }, ute); mk('circle', { r: R, class: 'tyre' }, w); mk('circle', { r: 27, class: 'rim' }, w); mk('circle', { r: 20, class: 'rim', 'stroke-width': 1 }, w);
      const sp = mk('g', {}, w); mk('circle', { r: 9, fill: 'none', stroke: '#d9a066', 'stroke-width': 2 }, sp); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; mk('circle', { cx: (14 * Math.cos(a)).toFixed(1), cy: (14 * Math.sin(a)).toFixed(1), r: 2.2, fill: '#d9a066' }, sp); mk('circle', { cx: (23.5 * Math.cos(a + .52)).toFixed(1), cy: (23.5 * Math.sin(a + .52)).toFixed(1), r: 2.6, fill: '#3a2a1d', stroke: '#d9a066', 'stroke-width': 1 }, sp); }
      return [w, sp]; };
    const [wR, spR] = wheel(), [wF, spF] = wheel();
    ute.insertBefore(body, null);

    const rSt = $('#r-st'), rF = $('#r-f'), rR = $('#r-r'), rP = $('#r-p'), rN = $('#r-n'), rC = $('#r-c'), prog = $('#tprog');
    let lastStage = -1;
    const fmtT = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * MM)) + ' mm';
    function draw(off) {
      world.setAttribute('transform', `translate(${(-off).toFixed(2)} 0)`);
      hills.setAttribute('transform', `translate(${(-off * .28).toFixed(2)} 0)`);
      const xr = XR + off, xf = XR + WB + off;
      const wyR = wheelY(xr), wyF = wheelY(xf);
      let aR = smoothW(xr), aF = smoothW(xf);
      const cR = Math.max(-20, Math.min(20, aR - wyR)), cF = Math.max(-13, Math.min(13, aF - wyF));
      aR = wyR + cR; aF = wyF + cF;
      const ang = Math.atan2(aF - aR, WB), deg = ang * 180 / Math.PI;
      body.setAttribute('transform', `translate(${XR} ${aR.toFixed(2)}) rotate(${deg.toFixed(3)})`);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const T = (lx, ly) => [XR + lx * ca - ly * sa, aR + lx * sa + ly * ca];
      const fx = XR + WB * ca;
      wR.setAttribute('transform', `translate(${XR} ${wyR.toFixed(2)})`);
      wF.setAttribute('transform', `translate(${fx.toFixed(2)} ${wyF.toFixed(2)})`);
      const rot = (off / R * 180 / Math.PI) % 360;
      spR.setAttribute('transform', `rotate(${rot.toFixed(1)})`); spF.setAttribute('transform', `rotate(${rot.toFixed(1)})`);
      const sh = (el, el2, m, wx, wy) => { const mx = m[0], my = m[1]; const midx = mx + (wx - mx) * .55, midy = my + (wy - my) * .55;
        el.setAttribute('x1', mx.toFixed(1)); el.setAttribute('y1', my.toFixed(1)); el.setAttribute('x2', midx.toFixed(1)); el.setAttribute('y2', midy.toFixed(1));
        el2.setAttribute('x1', mx.toFixed(1)); el2.setAttribute('y1', my.toFixed(1)); el2.setAttribute('x2', wx.toFixed(1)); el2.setAttribute('y2', wy.toFixed(1)); };
      sh(shR, shRr, T(18, -50), XR + 10, wyR - 4);
      sh(shF, shFr, T(290, -50), fx - 6, wyF - 6);
      const s0 = T(-16, -50), s1 = [XR - 16, wyR - 6]; let sd = `M${s0[0].toFixed(1)},${s0[1].toFixed(1)}`;
      for (let k = 1; k <= 12; k++) { const u = k / 12, x = s0[0] + (s1[0] - s0[0]) * u + (k % 2 ? 8 : -8) * (k < 12 ? 1 : 0), y = s0[1] + (s1[1] - s0[1]) * u; sd += ` L${x.toFixed(1)},${y.toFixed(1)}`; }
      spring.setAttribute('d', sd);
      const mid = XR + WB / 2 + off, st = Math.max(0, Math.min(5, Math.floor(mid / 1000)));
      rF.textContent = fmtT(cF); rR.textContent = fmtT(cR); rP.textContent = (-deg).toFixed(1) + '°';
      if (st !== lastStage) { lastStage = st; rSt.textContent = STAGES[st][0]; rC.textContent = STAGES[st][1]; rN.textContent = '0' + (st + 1) + ' / 06'; }
      prog.style.setProperty('--p', (off / (LEN - 1000)).toFixed(4));
    }
    const run = $('#trun'), MAXO = LEN - 1000;
    let cur = 0, target = 0, raf = 0;
    const measure = () => {
      const r = run.getBoundingClientRect(), vh = innerHeight;
      let pr;
      if (desk) pr = -r.top / Math.max(1, r.height - vh);
      else pr = (vh * .8 - r.top) / (r.height + vh * .3);
      target = Math.min(1, Math.max(0, pr)) * MAXO;
    };
    const loop = () => { cur += (target - cur) * .14; if (Math.abs(target - cur) < .3) cur = target; draw(cur); raf = cur !== target ? requestAnimationFrame(loop) : 0; };
    const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(loop); };
    const PRE = ['Highway kilometres — due for a service', 'Gravel and dust — check filters and stone damage', 'Corrugations — check shocks, bushes and anything rattling loose', 'Creek crossing — check bearings, breathers and diff oil', 'Rock step — check suspension, steering and underbody', 'Back from a trip — once-over before the next one'];
    $('#tcta').addEventListener('click', () => { const m = $('#msg'); if (m && !m.value) m.value = PRE[Math.max(0, lastStage)] + '. '; sel.value = 'Mechanical repairs'; });
    if (still) draw(3420);
    else { addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); measure(); cur = target; draw(cur); }
  }

  /* Start-Animation (Rückfall) */
  setTimeout(() => D.classList.add('go'), 1200);
})();
