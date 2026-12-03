/* Merlin Motors v3 — Bewegung + Funktionen.
   Desktop (Maus, ≥ 1024 px): Lenis + GSAP ScrollTrigger (nur transform/opacity, Motor angeheftet).
   Handy/Touch: natives Scrollen, CSS-Scroll-Zeitleisten, kein Anheften, leichte IntersectionObserver. */
(() => {
  const D = document.documentElement, Q = new URLSearchParams(location.search);
  const desk = D.classList.contains('desk'), still = D.classList.contains('noanim');
  const mob = matchMedia('(max-width: 700px)').matches;
  const lite = navigator.connection && navigator.connection.saveData;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Öffnungszeiten live (Zeitzone der Werkstatt) ---------- */
  const H = window.MM_HOURS || {}, N = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = N.indexOf(p.weekday), now = p.hour + ':' + p.minute, t = H[d];
  const fmt = s => { const [h, m] = s.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };
  let txt, open = false;
  if (t && now >= t[0] && now < t[1]) { open = true; txt = 'Open now · until ' + fmt(t[1]); }
  else if (t && now < t[0]) txt = 'Opens today at ' + fmt(t[0]);
  else { let i = d, k = 0; do { i = (i + 1) % 7; k++; } while (!H[i] && k < 8); txt = 'Opens ' + (k === 1 ? 'tomorrow' : N[i]) + ' at ' + fmt(H[i][0]); }
  $$('#status,#status2').forEach(st => { st.classList.toggle('open', open); st.lastElementChild.textContent = txt; });
  const today = $('tr[data-d="' + d + '"]'); today && today.classList.add('today');

  /* ---------- Kopfleiste + Handy-Leiste ---------- */
  const top = $('#top'), mbar = $('#mbar');
  const onScroll = () => { const y = scrollY; top.classList.toggle('solid', y > 60); mbar && mbar.classList.toggle('show', y > innerHeight * .7); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new IntersectionObserver(es => mbar && mbar.classList.toggle('over', es[0].isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe($('#book'));

  /* ---------- Einblenden ---------- */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv,.clip,.bars').forEach(el => io.observe(el));

  /* ---------- Videos: laden wenn nah, nur im Bild spielen ---------- */
  const src = v => mob ? v.dataset.m : v.dataset.d;
  const vio = new IntersectionObserver(es => es.forEach(x => {
    const v = x.target;
    if (x.isIntersecting) { if (!v.getAttribute('src')) { v.src = src(v); v.addEventListener('playing', () => v.classList.add('on'), { once: true }); } v.play().catch(() => {}); }
    else if (v.getAttribute('src')) v.pause();
  }), { rootMargin: '250px 0px' });
  if (!lite && !still) $$('video.lv').forEach(v => vio.observe(v));

  /* Hero-Video erst nach dem Laden (Poster ist LCP) */
  const hv = $('#herov');
  if (!lite && !still) addEventListener('load', () => setTimeout(() => {
    hv.src = src(hv); hv.addEventListener('playing', () => hv.classList.add('on'), { once: true }); hv.play().catch(() => {});
    new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? hv.play().catch(() => {}) : hv.pause())).observe(hv);
  }, 300));

  /* Motorhaube: spielt einmal beim Hineinscrollen, bleibt offen stehen */
  const bv = $('#bonv'), rp = $('#replay');
  if (bv && !still) {
    bv.style.cssText = 'opacity:0;transition:opacity .5s';
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      bv.src = src(bv); bv.load();
      const go = () => { bv.style.opacity = 1; bv.play().catch(() => {}); };
      bv.readyState >= 3 ? go() : bv.addEventListener('canplaythrough', go, { once: true });
      bv.addEventListener('ended', () => { rp.hidden = false; }, { once: true });
    }, { threshold: .55 }).observe(bv);
    rp.addEventListener('click', () => { bv.currentTime = 0; bv.play(); });
  }

  /* ---------- Motor (Kolben-Kinematik aus ihrem Logo) ---------- */
  const A = 42 * Math.PI / 180, R = 40, L = 132, U = { L: [-Math.sin(A), -Math.cos(A)], R: [Math.sin(A), -Math.cos(A)] };
  const gear = $('#gear'), cp = $('#cp'), web = $('#web'), webb = $('#webb'), deg = $('#deg'), cur = $('#cur');
  const parts = ['L', 'R'].map(s => ({ s, p: $('#p' + s), r: $('#r' + s), u: U[s] }));
  const set = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  let lastI = -1;
  const svcs = $$('.svc'), imgs = $$('.svc-img'), descs = $$('.svc-d');
  function engine(th) {
    const P = [R * Math.sin(th), -R * Math.cos(th)];
    gear.setAttribute('transform', 'rotate(' + (th * 180 / Math.PI).toFixed(2) + ')');
    set(cp, { cx: P[0].toFixed(2), cy: P[1].toFixed(2) });
    const wb = { x1: (-.55 * P[0]).toFixed(2), y1: (-.55 * P[1]).toFixed(2), x2: P[0].toFixed(2), y2: P[1].toFixed(2) };
    set(web, wb); set(webb, wb);
    for (const q of parts) {
      const dd = P[0] * q.u[0] + P[1] * q.u[1], perp = P[0] * P[0] + P[1] * P[1] - dd * dd, S = dd + Math.sqrt(L * L - perp);
      const W = [S * q.u[0], S * q.u[1]];
      q.p.setAttribute('transform', 'translate(' + W[0].toFixed(2) + ' ' + W[1].toFixed(2) + ') rotate(' + (q.s === 'L' ? -42 : 42) + ')');
      set(q.r, { x1: P[0].toFixed(2), y1: P[1].toFixed(2), x2: W[0].toFixed(2), y2: W[1].toFixed(2) });
      q.p.classList.toggle('fire', S > L + R - 2.2);
    }
    const g = ((th * 180 / Math.PI) % 360 + 360) % 360;
    deg.textContent = String(Math.round(g)).padStart(3, '0') + '°';
  }
  function activ(i) {
    if (i === lastI) return;
    svcs.forEach((s, k) => s.classList.toggle('on', k === i));
    imgs.forEach((m, k) => { m.classList.toggle('on', k === i); m.classList.toggle('was', k < i); });
    descs.forEach((m, k) => m.classList.toggle('on', k === i));
    cur.textContent = String(i + 1).padStart(2, '0');
    lastI = i;
  }
  engine(0.35); activ(0);

  /* ---------- Formular: Leistung vorwählen, Jobnummer, FormSubmit ---------- */
  const f = $('#form'), fs = $('#fstat'), sel = $('#svc');
  $$('.svc-book').forEach(a => a.addEventListener('click', () => { sel.value = a.dataset.svc; }));
  const jd = new Date(), dayIn = $('#day');
  $('#jobno').textContent = 'No. MM-' + String(jd.getFullYear()).slice(2) + String(jd.getMonth() + 1).padStart(2, '0') + String(jd.getDate()).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 900) + 100);
  { const o = { timeZone: 'Australia/Melbourne' }; let n = 0, t0 = Date.now();
    for (let k = 1; n < 10 && k < 20; k++) {
      const dt = new Date(t0 + k * 864e5), wd = new Intl.DateTimeFormat('en-AU', { ...o, weekday: 'short' }).format(dt);
      if (wd === 'Sat' || wd === 'Sun') continue;
      const op = document.createElement('option'); op.textContent = new Intl.DateTimeFormat('en-AU', { ...o, weekday: 'short', day: 'numeric', month: 'short' }).format(dt); dayIn.appendChild(op); n++;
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
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Job card · Merlin Motors') + '&body=' + encodeURIComponent(body);
      fs.textContent = 'Opening your email app…';
    }
  });

  /* ---------- Karte erst bei Sicht ---------- */
  const map = $('#map');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); const fr = document.createElement('iframe'); fr.src = map.dataset.src; fr.loading = 'lazy'; fr.title = 'Map: Merlin Motors, 42 Stanley St, Orbost'; fr.referrerPolicy = 'no-referrer-when-downgrade'; map.prepend(fr); } }, { rootMargin: '400px' }).observe(map);

  /* ---------- Routen auf der Karte ---------- */
  const rio = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    const id = x.target.dataset.r;
    $$('.map .route').forEach(r => { const me = r.dataset.r === id; if (me) r.classList.add('on'); r.classList.toggle('dim', !me); });
  }), { rootMargin: '-35% 0px -35% 0px' });
  $$('.trip').forEach(t => rio.observe(t));
  if (!desk) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); $$('.map .route').forEach((r, k) => setTimeout(() => r.classList.add('on'), 300 + k * 900)); } }, { threshold: .45 }).observe($('.map'));
  if (still) $$('.map .route').forEach(r => r.classList.add('on'));

  /* ---------- Start-Animation ---------- */
  const start = () => D.classList.add('go');
  document.fonts && document.fonts.ready ? document.fonts.ready.then(() => requestAnimationFrame(start)) : start();
  setTimeout(start, 1200);

  if (still) { $$('.svc').forEach(s => s.classList.add('on')); return; }

  /* ---------- Handy / Touch: Motor dreht mit dem Scrollen, ohne Anheften ---------- */
  if (!desk || typeof gsap === 'undefined') {
    const eng = $('#engine');
    let tick = false;
    const run = () => {
      tick = false;
      const r = eng.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < -50 || r.top > vh + 50) return;
      const prog = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      engine(0.35 + prog * Math.PI * 2 * 2.5);
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    run();
    const sio = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) activ(svcs.indexOf(x.target)); }), { rootMargin: '-45% 0px -45% 0px' });
    svcs.forEach(s => sio.observe(s));
    return;
  }

  /* ================= Desktop: Lenis + GSAP ================= */
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
    const el = $(id); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: id === '#book' ? -40 : 0, duration: 1.6 }); }
  }));

  /* Hero: Bild sinkt + zoomt, Text hebt ab */
  gsap.to('#heroMedia', { yPercent: 16, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-copy', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true } });

  /* Kev-Zitat: Wort für Wort hell */
  gsap.to('#words .w', { color: '#ece7dd', stagger: .1, ease: 'none', scrollTrigger: { trigger: '#words', start: 'top 78%', end: 'bottom 42%', scrub: .6 } });

  /* Motor: angeheftet, eine Kurbelumdrehung je Leistung */
  ScrollTrigger.create({
    trigger: '#stage', start: 'top top', end: '+=' + (svcs.length * 70) + '%', pin: true, scrub: true, anticipatePin: 1,
    snap: { snapTo: v => (Math.min(svcs.length - 1, Math.floor(v * svcs.length)) + .5) / svcs.length, duration: { min: .25, max: .6 }, delay: .08, ease: 'power2.inOut' },
    onUpdate: s => { engine(0.35 + s.progress * Math.PI * 2 * (svcs.length + 1)); activ(Math.min(svcs.length - 1, Math.floor(s.progress * svcs.length * .999))); }
  });

  /* Motorhaube: Bild wächst ins Vollbild */
  gsap.fromTo('#bonFrame', { scale: .93, clipPath: 'inset(4% 4% 4% 4% round 6px)' }, { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '#bonnet', start: 'top bottom', end: 'top top', scrub: true } });

  /* Straße: leichte Tiefe */
  gsap.fromTo('.road video, .road picture', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.road', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Werkstatt-Video: Parallaxe im Rahmen */
  gsap.fromTo('.shop video, .shop picture', { scale: 1.12, yPercent: -5 }, { scale: 1.12, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.shop', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Magnet-Knöpfe */
  $$('.mag').forEach(b => {
    const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .22); yTo((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });

  /* Fuß-Wortmarke: Breite folgt der Maus */
  const mega = $('#mega');
  let fsT = 125, fsC = 125, raf = 0;
  const loop = () => { fsC += (fsT - fsC) * .12; mega.style.setProperty('--fs', fsC.toFixed(1) + '%'); raf = Math.abs(fsT - fsC) > .2 ? requestAnimationFrame(loop) : 0; };
  mega.parentElement.addEventListener('pointermove', e => { fsT = 70 + 55 * (e.clientX / innerWidth); if (!raf) raf = requestAnimationFrame(loop); });
  mega.parentElement.addEventListener('pointerleave', () => { fsT = 125; if (!raf) raf = requestAnimationFrame(loop); });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
