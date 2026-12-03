/* The Pharaohs Tomb v3 — Bewegung + Funktionen, ohne Bibliothek.
   Signatur: Laterne. Desktop folgt der Maus, Handy/ohne Maus wandert der Lichtkegel beim Scrollen von Fundstück zu Fundstück.
   Nur transform/opacity, rAF nur solange sichtbar. */
(() => {
  const D = document.documentElement, Q = new URLSearchParams(location.search);
  const desk = D.classList.contains('desk'), still = D.classList.contains('noanim');
  const mob = matchMedia('(max-width: 700px)').matches;
  const lite = navigator.connection && navigator.connection.saveData;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TZ = 'Australia/Adelaide';

  /* ---------- Öffnungszeiten live (Zeitzone Burra) ---------- */
  const H = window.PT_HOURS || {}, N = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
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
  const onScroll = () => { const y = scrollY; top.classList.toggle('solid', y > 60); mbar.classList.toggle('show', y > innerHeight * .7); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const hideAt = new Set();
  const mio = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? hideAt.add(x.target) : hideAt.delete(x.target)); mbar.classList.toggle('over', hideAt.size > 0); }, { rootMargin: '0px 0px -25% 0px' });
  [$('#form'), $('#stage')].forEach(el => el && mio.observe(el));

  /* ---------- Einblenden ---------- */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv,.clip,.bars,#loc').forEach(el => io.observe(el));

  /* ---------- Videos ---------- */
  const src = v => mob ? v.dataset.m : v.dataset.d;
  const vio = new IntersectionObserver(es => es.forEach(x => {
    const v = x.target;
    if (x.isIntersecting) { if (!v.getAttribute('src')) { v.src = src(v); v.addEventListener('playing', () => v.classList.add('on'), { once: true }); } v.play().catch(() => {}); }
    else if (v.getAttribute('src')) v.pause();
  }), { rootMargin: '200px 0px' });
  if (!lite && !still) $$('video.lv').forEach(v => vio.observe(v));

  const hv = $('#herov');
  if (!lite && !still) addEventListener('load', () => setTimeout(() => {
    hv.src = src(hv); hv.addEventListener('playing', () => hv.classList.add('on'), { once: true }); hv.play().catch(() => {});
    new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? hv.play().catch(() => {}) : hv.pause())).observe(hv);
  }, 400));

  /* Tür: einmal hineingehen, am Ende stehen bleiben, „Walk in again“ */
  const dv = $('#doorv'), rp = $('#replay');
  if (dv && !still && !lite) {
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      dv.src = src(dv); dv.load();
      const go = () => { dv.classList.add('on'); dv.play().catch(() => {}); };
      dv.readyState >= 3 ? go() : dv.addEventListener('canplaythrough', go, { once: true });
      dv.addEventListener('ended', () => { rp.hidden = false; });
    }, { threshold: .6 }).observe(dv);
    rp.addEventListener('click', () => { rp.hidden = true; dv.currentTime = 0; dv.play(); });
  }

  /* ---------- Zitat: Wort für Wort ---------- */
  const words = $$('#words .w'), wq = $('#words');
  const wordsRun = () => {
    const r = wq.getBoundingClientRect(), vh = innerHeight;
    const pr = Math.min(1, Math.max(0, (vh * .86 - r.top) / (r.height + vh * .38)));
    const n = Math.round(pr * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  /* ---------- Hero: sanfte Tiefe (nur Desktop) ---------- */
  const hm = $('#heroMedia');
  const heroRun = () => { const y = scrollY; if (y < innerHeight * 1.2) hm.style.transform = 'translate3d(0,' + (y * .22).toFixed(1) + 'px,0) scale(' + (1 + y / innerHeight * .06).toFixed(4) + ')'; };

  let tick = false;
  const frame = () => { tick = false; if (!still) { wordsRun(); if (desk) heroRun(); } };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  /* ---------- Laterne ---------- */
  const stage = $('#stage'), shade = $('#shade'), mcap = $('#mcap'), sw = $('#lights');
  const HS = (window.PT_HS || []).map(h => ({ ...h, el: $('.hs[data-k="' + h.k + '"]', stage), px: 0, py: 0, vis: true }));
  const R = 16 / 9;
  let W = 0, Hh = 0, rad = 220, lx = 0, ly = 0, tx = 0, ty = 0, manual = 0, inView = false, raf = 0, cur = -1;
  const layout = () => {
    W = stage.clientWidth; Hh = stage.clientHeight;
    let iw, ih, ox, oy;
    if (W / Hh > R) { iw = W; ih = W / R; ox = 0; oy = (Hh - ih) / 2; } else { ih = Hh; iw = Hh * R; ox = (W - iw) / 2; oy = 0; }
    rad = desk ? Math.max(150, Math.min(330, W * .19)) : Math.max(120, W * .42);
    shade.style.setProperty('--rad', rad + 'px');
    HS.forEach(h => {
      h.px = ox + h.x * iw; h.py = oy + h.y * ih; h.vis = h.px > 14 && h.px < W - 14;
      h.el.style.transform = 'translate3d(' + h.px.toFixed(1) + 'px,' + h.py.toFixed(1) + 'px,0)';
      h.el.style.visibility = h.vis ? '' : 'hidden';
      h.el.classList.toggle('left', h.px > W * .58);
    });
  };
  const route = () => HS.filter(h => h.vis);
  const auto = () => {
    const r = stage.getBoundingClientRect(), vh = innerHeight, pts = route();
    if (!pts.length) return [W / 2, Hh / 2];
    let pr = (vh * .82 - r.top) / (r.height + vh * .45);
    pr = Math.min(1, Math.max(0, pr)) * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(pr)), f = pr - i;
    if (pts.length === 1) return [pts[0].px, pts[0].py];
    const e = f < .35 ? 0 : f > .85 ? 1 : (f - .35) / .5, s = e * e * (3 - 2 * e);
    const a = pts[i], b = pts[i + 1];
    return [a.px + (b.px - a.px) * s, a.py + (b.py - a.py) * s - Math.sin(s * Math.PI) * 24];
  };
  const setCap = h => {
    if (!h || !mcap) return;
    mcap.querySelector('small').textContent = h.no;
    mcap.querySelector('b').textContent = h.t;
  };
  const loop = () => {
    raf = 0;
    if (!manual || performance.now() > manual) { manual = 0; [tx, ty] = auto(); }
    lx += (tx - lx) * .12; ly += (ty - ly) * .12;
    shade.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
    let best = -1, bd = 1e9;
    HS.forEach((h, i) => { const dd = Math.hypot(h.px - lx, h.py - ly); const lit = h.vis && dd < rad * (desk ? .72 : .42); h.el.classList.toggle('lit', lit); if (h.vis && dd < bd) { bd = dd; best = i; } });
    if (best !== cur && bd < rad * 1.2) { cur = best; setCap(HS[best]); }
    if (inView) raf = requestAnimationFrame(loop);
  };
  if (stage && HS.length) {
    layout(); [lx, ly] = [W * .3, Hh * .2]; [tx, ty] = [lx, ly];
    addEventListener('resize', layout);
    if (!desk) { const ht = $('#howt'); ht && (ht.textContent = 'Scroll slowly — the lantern walks the shelves. Tap to point it anywhere.'); }
    if (still) { stage.classList.add('lights'); sw.setAttribute('aria-pressed', 'true'); sw.querySelector('.t').textContent = 'Turn the lights off'; }
    new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView && !raf && !still) raf = requestAnimationFrame(loop); }, { rootMargin: '100px 0px' }).observe(stage);
    const pos = ev => { const r = stage.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    stage.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') { [tx, ty] = pos(ev); manual = performance.now() + 1e9; } });
    stage.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') manual = performance.now() + 600; });
    stage.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') { [tx, ty] = pos(ev); manual = performance.now() + 2600; } });
    sw.addEventListener('click', () => {
      const on = stage.classList.toggle('lights');
      sw.setAttribute('aria-pressed', String(on)); sw.querySelector('.t').textContent = on ? 'Turn the lights off' : 'Turn the lights on';
    });
  }

  /* ---------- Formular ---------- */
  const f = $('#form'), fs = $('#fstat'), sel = $('#cat'), dayIn = $('#day');
  $$('.ask-l[data-cat]').forEach(a => a.addEventListener('click', () => { sel.value = a.dataset.cat; }));
  const jd = new Date();
  $('#cardno').textContent = 'No. PT-' + String(jd.getFullYear()).slice(2) + String(jd.getMonth() + 1).padStart(2, '0') + String(jd.getDate()).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 900) + 100);
  { const o = { timeZone: TZ }, t0 = Date.now();
    for (let k = 0; k < 14; k++) {
      const dt = new Date(t0 + k * 864e5), wd = new Intl.DateTimeFormat('en-US', { ...o, weekday: 'long' }).format(dt);
      if (!H[N.indexOf(wd)]) continue;
      const op = document.createElement('option');
      op.textContent = (k === 0 ? 'Today · ' : k === 1 ? 'Tomorrow · ' : '') + new Intl.DateTimeFormat('en-AU', { ...o, weekday: 'short', day: 'numeric', month: 'short' }).format(dt);
      dayIn.appendChild(op);
    } }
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
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Enquiry · The Pharaohs Tomb') + '&body=' + encodeURIComponent(body);
      fs.textContent = 'Opening your email app…';
    }
  });
  if (location.hash === '#danke') f.classList.add('sent');

  /* ---------- Google-Karte auf Wunsch (eigene Lagekarte bleibt immer sichtbar) ---------- */
  const map = $('#map'), gm = $('#gmap');
  gm && gm.addEventListener('click', () => {
    if (map.querySelector('iframe')) { map.querySelector('iframe').remove(); gm.firstChild.textContent = 'Interactive map'; return; }
    const fr = document.createElement('iframe'); fr.src = map.dataset.src; fr.title = 'Map: The Pharaohs Tomb, 8 Bests Pl, Burra SA';
    fr.referrerPolicy = 'no-referrer-when-downgrade'; map.prepend(fr); gm.firstChild.textContent = 'Back to overview';
  });

  /* ---------- Magnet-Knöpfe (Desktop) ---------- */
  if (desk && !still) $$('.btn').forEach(b => {
    b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); b.style.transform = 'translate3d(' + ((ev.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((ev.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px,0)'; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();
