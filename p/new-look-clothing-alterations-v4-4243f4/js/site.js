/* New Look · Demo v4 · Effekte (Veranda Films 06.12.2026). Nur transform/opacity/clip-path; Handy ohne Pin/Lenis. */
(() => {
const D = document, H = D.documentElement, Q = new URLSearchParams(location.search);
const NOANIM = H.classList.contains('noanim'), DESK = H.classList.contains('desk');
const MOB = matchMedia('(max-width: 900px)').matches;
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const TZ = 'Australia/Melbourne', DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const OH = (window.NL || {}).oh || {};
const hasG = !!window.gsap && !!window.ScrollTrigger;
if (hasG) gsap.registerPlugin(ScrollTrigger);

/* ── Zeit in Melbourne ─────────────────────────── */
function mel(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', {timeZone: TZ, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(d).map(x => [x.type, x.value]));
  return {day: DAYS.indexOf(p.weekday), hm: p.hour + ':' + p.minute, h: +p.hour, m: +p.minute};
}
const nice = s => { let [h, m] = s.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };
function statusText() {
  const t = mel(), o = OH[t.day];
  if (o && t.hm >= o[0] && t.hm < o[1]) return {open: true, txt: 'Open now · until ' + nice(o[1])};
  if (o && t.hm < o[0]) return {open: false, txt: 'Closed now · opens ' + nice(o[0]) + ' today'};
  const n = (t.day + 1) % 7; return {open: false, txt: 'Closed now · opens ' + DAYS[n].slice(0, 3) + ' ' + nice(OH[n][0])};
}
const st = $('#status');
function tick() {
  const s = statusText(), t = mel();
  st.classList.toggle('is-open', s.open); $('.st', st).textContent = s.txt; $('.call').classList.toggle('closed', !s.open);
  $('.clock', st).textContent = '· Melbourne ' + nice(String(t.h).padStart(2, '0') + ':' + String(t.m).padStart(2, '0'));
}
tick(); setInterval(tick, 30000);
const today = mel().day;
const tr = $(`.hours tr[data-d="${(today + 1) % 7}"]`); tr && tr.classList.add('today');

/* ── Einblenden (IntersectionObserver) ────────── */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); onIn(e.target); } }), {rootMargin: '0px 0px 8% 0px'});
$$('.ring,.split-lines,.rv,.blurin,.hl,.bars,.dial,.radar,.qmark,.score .stars,.cite .stars,.row .pic,.card .stars,.stats b,[data-fx~="text-scramble"]').forEach(el => io.observe(el));
if (MOB) $$('.zoomh').forEach(el => io.observe(el));
function onIn(el) {
  if (el.dataset.count) countUp(el);
  if (el.matches('[data-fx~="text-scramble"]')) scramble(el);
}
function countUp(el) {
  const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
  if (NOANIM) return; const t0 = performance.now(), dur = 1000;
  const f = now => { const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function scramble(el) {
  const fin = el.dataset.text, ch = 'ABCDEFGHJKLMNOPRSTUVWXYZ0123456789#';
  if (NOANIM) return; let i = 0;
  const id = setInterval(() => { el.textContent = fin.split('').map((c, k) => k < i ? c : (c === ' ' ? ' ' : ch[Math.random() * ch.length | 0])).join(''); i += .6; if (i > fin.length) { clearInterval(id); el.textContent = fin; } }, 38);
}

/* ── Lenis (nur Desktop) ──────────────────────── */
let lenis = null;
if (DESK && !NOANIM && window.Lenis) {
  lenis = new Lenis({lerp: .1, smoothWheel: true});
  if (hasG) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  else { const r = t => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }
}
const jump = y => lenis ? lenis.scrollTo(y, {immediate: true}) : window.scrollTo(0, y);

/* ── Scroll: Fortschritt, Kopfleiste, Nach-oben, Handy-Leiste ─ */
const top = $('#top'), prog = $('.progress'), totop = $('#totop'), mbar = $('#mbar'), hero = $('.hero');
let lastY = scrollY, vel = 0, bookVis = false;
function onScroll() {
  const y = scrollY, max = D.documentElement.scrollHeight - innerHeight, p = clamp(y / max, 0, 1);
  prog.style.setProperty('--p', p); totop.style.setProperty('--p', p);
  top.classList.toggle('solid', y > 40);
  top.classList.toggle('hide', y > innerHeight * .9 && y > lastY + 2);
  if (y < lastY - 2) top.classList.remove('hide');
  totop.classList.toggle('show', y > innerHeight * 1.2); totop.classList.toggle('end', p > .9);
  mbar.classList.toggle('show', y > hero.offsetHeight * .55 && !bookVis);
  vel = lerp(vel, y - lastY, .2); lastY = y;
}
addEventListener('scroll', onScroll, {passive: true}); onScroll();
new IntersectionObserver(es => { bookVis = es[0].isIntersecting; onScroll(); }, {threshold: .15}).observe($('#ticket'));
totop.addEventListener('click', () => lenis ? lenis.scrollTo(0, {duration: 1.6}) : window.scrollTo({top: 0, behavior: 'smooth'}));

/* Laufband: Neigung nach Scrolltempo */
const skew = $('.marq .skew');
(function sk() { const s = clamp(vel * .35, -10, 10); skew.style.setProperty('--sk', s.toFixed(2)); vel *= .92; requestAnimationFrame(sk); })();

/* ── Navigation: aktive Marke + Übergang ─────── */
const navA = $$('.nav a'), ind = $('.nav .ind');
function setInd(a) { navA.forEach(x => x.classList.toggle('on', x === a)); if (!a) { ind.style.width = '0'; return; } ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
const secs = navA.map(a => $(a.getAttribute('href')));
const nio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setInd(navA[secs.indexOf(e.target)]); }), {rootMargin: '-45% 0px -50% 0px'});
secs.forEach(s => s && nio.observe(s));
['.hero', '#book', '#proof', '#last-minute'].forEach(q => new IntersectionObserver(es => { if (es[0].isIntersecting) setInd(null); }, {rootMargin: '-45% 0px -50% 0px'}).observe($(q)));
const veil = $('.veil');
$$('a[href^="#"]').forEach(a => a.addEventListener('click', ev => {
  const id = a.getAttribute('href'); if (id.length < 2) return; const t = $(id); if (!t) return;
  ev.preventDefault();
  if (NOANIM) { t.scrollIntoView(); return; }
  veil.classList.remove('go'); void veil.offsetWidth; veil.classList.add('go');
  setTimeout(() => { const y = t.getBoundingClientRect().top + scrollY - (id === '#book' ? 70 : 60); jump(y); if (hasG) ScrollTrigger.update(); }, 420);
}));

/* ── Knöpfe: Magnet + Welle ───────────────────── */
if (DESK) $$('.mag').forEach(b => {
  b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
  b.addEventListener('mouseleave', () => b.style.transform = '');
});
$$('.btn').forEach(b => b.addEventListener('pointerdown', e => {
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), i = D.createElement('i');
  i.className = 'ripple'; i.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(i); setTimeout(() => i.remove(), 700);
}));

/* ── Cursor ───────────────────────────────────── */
if (DESK) {
  const c = $('.cursor'), lab = $('i', c); let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; c.classList.add('live'); }, {passive: true});
  (function loop() { cx = lerp(cx, x, .2); cy = lerp(cy, y, .2); c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  D.addEventListener('mouseover', e => {
    const t = e.target.closest('#slider,.cards,.svc .frame,a,button,label');
    c.classList.remove('dot', 'lbl');
    if (!t) return;
    if (t.id === 'slider') { lab.textContent = 'Drag'; c.classList.add('lbl'); }
    else if (t.classList.contains('cards')) { lab.textContent = 'Drag'; c.classList.add('lbl'); }
    else if (t.classList.contains('frame')) { lab.textContent = 'View'; c.classList.add('lbl'); }
    else c.classList.add('dot');
  });
}

/* ── Hero: Video, Staub, Parallax ─────────────── */
const hv = $('#herov'), src = v => MOB ? v.dataset.m : v.dataset.d;
if (!NOANIM && !MOB && !(navigator.connection && navigator.connection.saveData)) addEventListener('load', () => setTimeout(() => {
  hv.src = src(hv); hv.addEventListener('playing', () => hv.classList.add('on'), {once: true}); hv.play().catch(() => {});
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? hv.play().catch(() => {}) : hv.pause())).observe(hv);
}, 300));
const cv = $('canvas.dust');
if (!NOANIM && cv) {
  const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5); let W, Hh, run = true;
  const N = MOB ? 26 : 60, P = [];
  function size() { W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  const lx = () => MOB ? W * .62 : W * .66, ly = () => MOB ? Hh * .28 : Hh * .3;
  for (let i = 0; i < N; i++) P.push({x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + .4, s: Math.random() * .25 + .05, a: Math.random() * 6.28});
  new IntersectionObserver(es => run = es[0].isIntersecting).observe(cv);
  (function draw() {
    if (run) {
      ctx.clearRect(0, 0, W, Hh);
      for (const p of P) {
        p.y -= p.s / Hh * 1.2; p.a += .01; p.x += Math.sin(p.a) * .0004;
        if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        const px = p.x * W, py = p.y * Hh, d = Math.hypot(px - lx(), py - ly()), k = clamp(1 - d / (MOB ? 320 : 620), 0, 1);
        if (k <= 0) continue;
        ctx.globalAlpha = k * .85; ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(px, py, p.r, 0, 6.28); ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  })();
}
if (hasG && !NOANIM && !MOB) {
  gsap.to('.hero .copy', {y: -120, opacity: .2, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}});
  gsap.to('.hero .kb', {yPercent: 12, scale: 1.05, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}});
  gsap.to('.hero .seal', {y: -200, rotate: 90, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}});
}
setTimeout(() => { const p = $('.pre'); p && p.remove(); }, 2600);

/* ── Farbwechsel je Abschnitt ─────────────────── */
const cs = $$('main>section[data-bg]');
if (hasG && !NOANIM) cs.forEach((s, i) => { if (!i) return; const prev = cs[i - 1].dataset.bg; if (prev === s.dataset.bg) return;
  ScrollTrigger.create({trigger: s, start: 'top 72%', once: true, onEnter: () => gsap.fromTo(s, {backgroundColor: prev}, {backgroundColor: s.dataset.bg, duration: .45, ease: 'power2.out', clearProps: 'backgroundColor'})}); });

/* ── Beweis: Wort für Wort, Umriss, Naht ──────── */
const wds = $$('.ink-quote .wd'), hr = $('.big-hr .n'), seam = $('.seam .mask');
if (hasG && !NOANIM) {
  ScrollTrigger.create({trigger: '.ink-quote', start: 'top 85%', end: 'bottom 45%', scrub: true, onUpdate: s => { const n = Math.round(s.progress * wds.length); wds.forEach((w, i) => w.classList.toggle('lit', i < n)); }});
  ScrollTrigger.create({trigger: '.big-hr', start: 'top 85%', end: 'bottom 40%', scrub: true, onUpdate: s => hr.style.setProperty('--f', s.progress.toFixed(3))});
  gsap.to(seam, {strokeDashoffset: -1, ease: 'none', scrollTrigger: {trigger: '.seam', start: 'top 95%', end: 'top 45%', scrub: true}});
} else { wds.forEach(w => w.classList.add('lit')); hr.style.setProperty('--f', 1); seam.style.strokeDashoffset = -1; }

/* ── Vorher / Nachher ─────────────────────────── */
const sl = $('#slider'), rng = $('input', sl), knob = $('.knob', sl), tb = $$('.tabs button'), pill = $('.tabs .pill'), info = $('#bainfo');
const rot = $$('.rot>span');
const TXT = [
  ['Too long by a hand-width.', 'Trousers that pile up on your shoes look a size too big. Taken up to the right break, the same pair looks made for you.', 'hems, skirts, zips, pants'],
  ['Loose where it should hold.', 'A gown that gapes at the waist and drags on the floor, taken in and shortened — the same dress, now fitting for the night.', 'evening dresses'],
  ['A zip that gave up.', 'A split zip on a favourite suede jacket, replaced — it closes straight again and hangs the way it should.', 'suede, leather · zips']
];
const setX = v => { sl.style.setProperty('--x', v + '%'); knob.style.setProperty('--r', (v * 3.6).toFixed(1)); $('.tag.b', sl).style.opacity = v < 12 ? 0 : 1; $('.tag.a', sl).style.opacity = v > 88 ? 0 : 1; };
sl.dataset.i = 0; setX(50);
rng.addEventListener('input', () => { sl.dataset.touched = 1; setX(+rng.value); });
function movePill(b) { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft - 5}px)`; }
requestAnimationFrame(() => movePill(tb[0])); addEventListener('resize', () => movePill($('.tabs [aria-selected=true]')));
let cur = 0;
function choose(i, auto) {
  if (i === cur) return; const old = cur; cur = i;
  tb.forEach((b, k) => b.setAttribute('aria-selected', k === i)); movePill(tb[i]);
  rot[old].classList.remove('on'); rot[old].classList.add('out'); setTimeout(() => rot[old].classList.remove('out'), 800); rot[i].classList.add('on');
  $$('.set', sl).forEach(x => x.classList.remove('prev', 'cur')); $$('.s' + old, sl).forEach(x => x.classList.add('prev')); $$('.s' + i, sl).forEach(x => x.classList.add('cur'));
  const st0 = [50, 50, 50][i]; sl.dataset.i = i; rng.value = st0; setX(st0);
  sl.classList.remove('swap'); void sl.offsetWidth; sl.classList.add('swap'); info.classList.add('swap');
  clearTimeout(sl._t); sl._t = setTimeout(() => { sl.classList.remove('swap'); $$('.set', sl).forEach(x => x.classList.remove('prev')); }, 760);
  setTimeout(() => { const [h, p, f] = TXT[i]; $('h3', info).textContent = h; $('p:not(.eyebrow):not(.from):not(.note)', info).textContent = p; $('.from b', info).textContent = f; info.classList.remove('swap'); }, 300);
}
tb.forEach((b, i) => b.addEventListener('click', () => { sl.dataset.touched = 1; choose(i); }));
new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting || NOANIM) return; o.disconnect(); let t0 = null;
  const k = ts => { t0 ??= ts; const f = (ts - t0) / 2200; if (f >= 1 || sl.dataset.touched) { if (!sl.dataset.touched) setX(50); return; } setX(50 + Math.sin(f * Math.PI * 2) * 30); requestAnimationFrame(k); };
  requestAnimationFrame(k);
}, {threshold: .55}).observe(sl);
const f3 = $('.frame3d');
if (DESK) {
  f3.addEventListener('mousemove', e => { const r = f3.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; sl.style.transform = `rotateY(${dx * 7}deg) rotateX(${-dy * 6}deg)`; });
  f3.addEventListener('mouseleave', () => sl.style.transform = '');
  const ba = $('.ba'), gl = $('.glowbg', ba);
  ba.addEventListener('mousemove', e => { const r = ba.getBoundingClientRect(); gl.style.setProperty('--gx', (e.clientX - r.left) + 'px'); gl.style.setProperty('--gy', (e.clientY - r.top) + 'px'); });
} else if (hasG && !NOANIM) {
  gsap.fromTo(sl, {rotateX: 8, scale: .94}, {rotateX: 0, scale: 1, ease: 'none', scrollTrigger: {trigger: sl, start: 'top 95%', end: 'top 40%', scrub: true}});
  ScrollTrigger.create({trigger: '.ba', start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: s => { const g = $('.ba .glowbg'); g.style.setProperty('--gx', (30 + s.progress * 40) + '%'); g.style.setProperty('--gy', (s.progress * 100) + '%'); }});
}

/* ── Leistungen: aktive Zeile, Rahmen, Naht-Linie ─ */
const rows = $$('.row'), items = $$('.svc .frame .it'), cap = $('#fcap'), fvid = $('.svc .frame video');
const CAPS = ['hems, skirts, zips, pants', 'evening dresses', 'suede, leather', 'knit wear repair', 're-modelling of garments'];
let act = 0;
function activate(k) {
  if (k === act) return; act = k;
  rows.forEach(r => r.classList.toggle('on', +r.dataset.k === k));
  items.forEach(it => it.classList.toggle('on', +it.dataset.k === k));
  cap.textContent = CAPS[k];
  if (!MOB && fvid) { if (k === 1) { if (!fvid.src) fvid.src = fvid.dataset.d; fvid.play().catch(() => {}); } else fvid.pause(); }
}
rows.forEach(r => {
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(+r.dataset.k); }), {rootMargin: '-48% 0px -48% 0px'}).observe(r);
  if (DESK) r.addEventListener('mouseenter', () => activate(+r.dataset.k));
});
const list = $('.svc .list'), sv = $('.svc .stitch'), sl1 = $('.sl', sv), cov = $('.cover', sv), sc = $('.sc', sv);
function stitchPath() {
  const h = list.offsetHeight; let d = 'M12 0'; for (let y = 0; y < h; y += 90) d += ` Q${y / 90 % 2 ? 22 : 2} ${y + 45} 12 ${Math.min(y + 90, h)}`;
  sl1.setAttribute('d', d); cov.setAttribute('d', d); sv.setAttribute('viewBox', `0 0 24 ${h}`); sv.style.height = h + 'px';
  const L = cov.getTotalLength(); cov.style.strokeDasharray = `${L} ${L}`; cov.dataset.l = L; return L;
}
let SL = stitchPath(); addEventListener('resize', () => { SL = stitchPath(); });
function stitchAt(p) { const L = +cov.dataset.l; cov.style.strokeDashoffset = (-p * L).toFixed(1); const pt = cov.getPointAtLength(p * L); sc.setAttribute('transform', `translate(${pt.x},${pt.y})`); }
if (hasG && !NOANIM) ScrollTrigger.create({trigger: list, start: 'top 70%', end: 'bottom 60%', scrub: true, onUpdate: s => stitchAt(s.progress)});
else stitchAt(1);
// Handy: Clips in den Zeilen spielen im Bild
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = src(v); v.play().catch(() => {}); } else if (v.src) v.pause(); }), {rootMargin: '150px 0px'});
if (!NOANIM) { $$('video.lv').forEach(v => vio.observe(v)); if (MOB) $$('.row .pic video').forEach(v => vio.observe(v)); }

/* ── Last minute: Rahmen wächst, Parallax ─────── */
if (hasG && !NOANIM) {
  if (!MOB) gsap.fromTo('.last .vbox', {scale: .86, borderRadius: 28}, {scale: 1, borderRadius: 8, ease: 'none', scrollTrigger: {trigger: '.last .vbox', start: 'top 95%', end: 'top 15%', scrub: true}});
  gsap.fromTo('#nahtv', {yPercent: -5}, {yPercent: 5, ease: 'none', scrollTrigger: {trigger: '.last .vbox', start: 'top bottom', end: 'bottom top', scrub: true}});
  if (MOB) gsap.fromTo('.last .vm', {clipPath: 'inset(12% 8% 12% 8% round 16px)'}, {clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'none', scrollTrigger: {trigger: '.last .vm', start: 'top 95%', end: 'top 45%', scrub: true}});
}

/* ── Woche: heute markieren ─────────────────── */
{ const w = $(`.week .wd[data-day="${mel().day}"]`); w && w.classList.add('today'); io.observe($('#week')); }

/* ── Ablauf: Karten stapeln (Desktop) ─────────── */
if (hasG && !NOANIM) $$('.step').forEach((s, i) => { s.classList.remove('rv'); gsap.from(s, {x: MOB ? 0 : 80, y: MOB ? 40 : 0, opacity: 0, duration: .9, ease: 'power3.out', delay: i * .08, scrollTrigger: {trigger: s, start: 'top 88%'}}); });
// Massband rollt mit dem Scrollen aus
const tape = $('.tape');
if (hasG && !NOANIM) ScrollTrigger.create({trigger: tape, start: 'top 95%', end: 'top 25%', scrub: true, onUpdate: s => { tape.style.setProperty('--t', (.08 + s.progress * .92).toFixed(3)); tape.style.setProperty('--play', s.isActive && Math.abs(s.getVelocity()) > 5 ? 'running' : 'paused'); }});
else tape.style.setProperty('--t', 1);

/* ── Bewertungen: Karten auftauchen, Ziehen, Neigen ─ */
const cards = $('#cards'), cl = $$('.card', cards);
if (hasG && !NOANIM) gsap.from(cl, {y: 50, opacity: 0, duration: .8, ease: 'power3.out', stagger: .09, scrollTrigger: {trigger: cards, start: 'top 85%'}});
if (DESK) {
  let down = false, sx = 0, sl0 = 0, v = 0, lx = 0, raf;
  cards.addEventListener('pointerdown', e => { down = true; sx = lx = e.clientX; sl0 = cards.scrollLeft; v = 0; cards.classList.add('drag'); cancelAnimationFrame(raf); });
  addEventListener('pointermove', e => { if (!down) return; cards.scrollLeft = sl0 - (e.clientX - sx); v = e.clientX - lx; lx = e.clientX; });
  addEventListener('pointerup', () => { if (!down) return; down = false; const glide = () => { cards.scrollLeft -= v; v *= .93; if (Math.abs(v) > .4) raf = requestAnimationFrame(glide); else cards.classList.remove('drag'); }; glide(); });
  cl.forEach(c => { c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); c.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 5}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 4}deg) translateY(-4px)`; }); c.addEventListener('mouseleave', () => c.style.transform = ''); });
} else {
  cl.forEach(c => { c.addEventListener('touchstart', e => { const r = c.getBoundingClientRect(), t = e.touches[0]; c.style.transform = `perspective(900px) rotateY(${((t.clientX - r.left) / r.width - .5) * 6}deg) rotateX(${-((t.clientY - r.top) / r.height - .5) * 5}deg) scale(.98)`; }, {passive: true});
    ['touchend', 'touchcancel'].forEach(ev => c.addEventListener(ev, () => c.style.transform = '')); });
}

/* ── Buchung: Schritte, Tage, Senden ──────────── */
const f = $('#form'), fs = $$('.fs', f), stp = $$('.stepper i', f), nb = $('#next'), bb = $('#back'), sb = $('#send'), msg = $('#fstat');
const days = $('#days');
(function mkDays() {
  const base = new Date(); let html = `<label><input type="radio" name="needed" value="No rush" checked><span><b>—</b><small>No rush</small></span></label>`;
  for (let i = 0; i < 12; i++) {
    const d = new Date(base.getTime() + i * 864e5), fmt = o => new Intl.DateTimeFormat('en-AU', {timeZone: TZ, ...o}).format(d);
    const lab = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmt({weekday: 'short'});
    html += `<label><input type="radio" name="needed" value="${fmt({weekday: 'short', day: 'numeric', month: 'short'})}"><span><small>${lab}</small><b>${fmt({day: 'numeric'})}</b><small>${fmt({month: 'short'})}</small></span></label>`;
  }
  days.innerHTML = html;
})();
let step = 0;
const MAP = {'Evening dress': 'Evening / formal dress', 'Suede / leather': 'Suede / leather', 'Knitwear': 'Knitwear', 'Zip': 'Jacket / coat'};
$$('[name=job]', f).forEach(x => x.addEventListener('change', () => { if (x.checked && MAP[x.value]) f.garment.value = MAP[x.value]; }));
const buzz = () => navigator.vibrate && navigator.vibrate(12);
function show(n) {
  step = n; fs.forEach((x, i) => x.classList.toggle('on', i === n)); stp.forEach((x, i) => x.classList.toggle('done', i <= n));
  bb.hidden = n === 0; nb.hidden = n === 2; sb.hidden = n !== 2; msg.textContent = '';
}
nb.addEventListener('click', () => {
  if (step === 0 && !$$('[name=job]:checked', f).length) { msg.textContent = 'Pick at least one — or choose “Repair” if unsure.'; return; }
  buzz(); show(step + 1);
});
bb.addEventListener('click', () => show(step - 1));
f.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (!f.name.value.trim() || !f.phone.value.trim()) { msg.textContent = 'Please add your name and mobile.'; (f.name.value.trim() ? f.phone : f.name).focus(); return; }
  buzz();
  const data = new FormData(f); data.set('job', $$('[name=job]:checked', f).map(x => x.value).join(', ') || 'not chosen');
  const done = () => { const t = $('#ticket'); t.classList.add('sent'); jump(t.getBoundingClientRect().top + scrollY - 110); };
  if (Q.has('test')) { done(); return; }
  msg.textContent = 'Sending…';
  try { const r = await fetch('https://formsubmit.co/ajax/hello@verandafilms.com', {method: 'POST', headers: {Accept: 'application/json'}, body: data}); if (!r.ok) throw 0; done(); }
  catch (e) { const body = [...data].filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + ': ' + v).join('\n'); location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Drop-off request · New Look Clothing Alterations') + '&body=' + encodeURIComponent(body); msg.textContent = 'Opening your email app…'; }
});
if (location.hash === '#danke') $('#ticket').classList.add('sent');

/* ── Karte ─────────────────────────────────────── */
const mf = $('#mapf'), tog = $('#tog2');
tog.addEventListener('click', () => {
  if (!mf.firstChild) { const fr = D.createElement('iframe'); fr.src = mf.dataset.src; fr.loading = 'lazy'; fr.title = 'Map: New Look Clothing Alterations, Westfield Airport West'; fr.referrerPolicy = 'no-referrer-when-downgrade'; mf.appendChild(fr); }
  const on = mf.classList.toggle('on'); tog.textContent = on ? 'Show distances' : 'Show Google Map';
});

/* ── Fuß: Wortmarke wächst ────────────────────── */
const giant = $('.foot .giant');
if (hasG && !NOANIM) gsap.fromTo(giant, {scale: .78, yPercent: 20, opacity: .3}, {scale: 1, yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: MOB ? {trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true} : {trigger: 'main', start: 'bottom bottom', end: () => '+=' + $('.foot').offsetHeight, scrub: true}});

addEventListener('load', () => hasG && ScrollTrigger.refresh());
})();
