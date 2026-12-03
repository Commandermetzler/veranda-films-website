/* My Car Wash Bomaderry v3 — ohne Bibliothek. Desktop: Drehschalter folgt dem Scrollen (sticky).
   Handy: natives Scrollen, Drehschalter per Tippen/Ziehen, spielt einmal von selbst durch. */
(() => {
  const D = document.documentElement, Q = new URLSearchParams(location.search);
  const desk = D.classList.contains('desk'), still = D.classList.contains('noanim');
  const mob = matchMedia('(max-width: 700px)').matches;
  const lite = navigator.connection && navigator.connection.saveData;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TZ = 'Australia/Sydney';

  $$('.only-desk').forEach(x => x.hidden = !desk);
  $$('.only-mob').forEach(x => x.hidden = desk);

  /* ---------- Öffnungszeiten live (Zeitzone Bomaderry) ---------- */
  const H = window.MCW_HOURS || {}, N = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = N.indexOf(p.weekday), now = p.hour + ':' + p.minute, t = H[d];
  const fmt = s => { const [h, m] = s.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };
  let txt, open = false;
  if (t && now >= t[0] && now < t[1]) { open = true; txt = 'Open now · closes ' + fmt(t[1]); }
  else if (t && now < t[0]) txt = 'Closed · opens today ' + fmt(t[0]);
  else { let i = d, k = 0; do { i = (i + 1) % 7; k++; } while (!H[i] && k < 8); txt = 'Closed · opens ' + (k === 1 ? 'tomorrow' : N[i].slice(0, 3)) + ' ' + fmt(H[i][0]); }
  $$('#status,#status2').forEach(st => { st.classList.toggle('open', open); st.lastElementChild.textContent = txt; });
  const today = $('tr[data-d="' + d + '"]'); today && today.classList.add('today');

  /* ---------- Kopfleiste + Handy-Leiste ---------- */
  const top = $('#top'), mbar = $('#mbar');
  const onScroll = () => { const y = scrollY; top.classList.toggle('solid', y > 60); mbar.classList.toggle('show', y > innerHeight * .6); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new IntersectionObserver(es => mbar.classList.toggle('over', es[0].isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe($('#form'));

  /* ---------- Einblenden ---------- */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.bars').forEach(el => io.observe(el));
  /* Zitat Wort für Wort */
  const words = $$('#words .w');
  words.forEach((w, i) => w.style.transitionDelay = (i * 45) + 'ms');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $('#words').classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' }).observe($('#words'));

  /* ---------- Videos: laden wenn nah, spielen nur im Bild ---------- */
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

  /* ---------- Drehschalter (Signatur) ---------- */
  const S = window.MCW_STEPS || [], knob = $('#knob'), ptr = $('#ptr'), board = $$('#board li'), pics = $$('#car picture');
  const tag = $('#stepTag'), roH = $('#roH'), roP = $('#roP'), meter = $$('#meter span'), wash = $('#wash'), labels = $$('#knob text');
  let cur = -1, angle = 0;
  function setAngle(a) { angle = a; ptr.style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; }
  function step(k, fromScroll) {
    k = Math.max(0, Math.min(S.length - 1, k));
    if (!fromScroll) setAngle(k * 45);
    if (k === cur) return;
    const s = S[k];
    pics.forEach(pc => pc.classList.toggle('on', pc.dataset.img === s.img));
    board.forEach((li, i) => li.classList.toggle('on', i === k));
    labels.forEach((l, i) => l.classList.toggle('on', i === k));
    meter.forEach((m, i) => m.classList.toggle('on', i <= Math.min(k, 6)));
    tag.style.setProperty('--c', s.c); tag.lastElementChild.textContent = (s.no === '0' ? 'Off' : s.no + ' · ' + s.name);
    roH.textContent = s.name; roP.textContent = s.d;
    knob.setAttribute('aria-valuenow', k + 1); knob.setAttribute('aria-valuetext', s.name);
    if (cur !== -1 && !still) { wash.classList.remove('run'); void wash.offsetWidth; wash.classList.add('run'); }
    cur = k;
  }
  step(0);
  let user = false;
  const run = $('#dialRun');
  const goStep = k => {
    if (desk && !still) { const r = run.getBoundingClientRect(), span = run.offsetHeight - innerHeight; scrollTo({ top: scrollY + r.top + span * ((k + .5) / S.length), behavior: 'smooth' }); }
    else step(k);
  };
  board.forEach((li, i) => { li.addEventListener('click', () => { user = true; goStep(i); });
    li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); user = true; goStep(i); } }); });
  knob.addEventListener('keydown', ev => {
    const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
    if (k) { ev.preventDefault(); user = true; goStep(Math.max(0, Math.min(S.length - 1, cur + k))); }
  });
  /* Ziehen am Knopf */
  let drag = false;
  const ang = ev => { const r = knob.getBoundingClientRect(); return (Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90 + 360) % 360; };
  knob.addEventListener('pointerdown', ev => { drag = true; user = true; knob.setPointerCapture(ev.pointerId); });
  knob.addEventListener('pointermove', ev => { if (!drag) return; const a = ang(ev); const k = Math.round(a / 45) % 8; step(k); });
  const end = () => { if (!drag) return; drag = false; if (desk && !still) goStep(cur); };
  knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);

  /* ---------- Formular ---------- */
  const f = $('#form'), fs = $('#fstat'), dayIn = $('#day');
  { const o = { timeZone: TZ }; const t0 = Date.now();
    for (let k = 1; k <= 10; k++) { const dt = new Date(t0 + k * 864e5); const op = document.createElement('option');
      op.textContent = new Intl.DateTimeFormat('en-AU', { ...o, weekday: 'short', day: 'numeric', month: 'short' }).format(dt); dayIn.appendChild(op); } }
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
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Valet request · My Car Wash Bomaderry') + '&body=' + encodeURIComponent(body);
      fs.textContent = 'Opening your email app…';
    }
  });
  if (location.hash === '#danke') f.classList.add('sent');

  if (still) { step(6); return; }

  /* ---------- Desktop: Schalter folgt dem Scrollen ---------- */
  if (desk) {
    let tick = false;
    const upd = () => {
      tick = false;
      const r = run.getBoundingClientRect(), span = run.offsetHeight - innerHeight;
      if (r.bottom < 0 || r.top > innerHeight) return;
      const pr = Math.min(1, Math.max(0, -r.top / span));
      const k = Math.min(S.length - 1, Math.floor(pr * S.length));
      setAngle(Math.max(0, Math.min(315, (pr * S.length - .5) * 45)));
      step(k, true);
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    return;
  }
  /* ---------- Handy: einmal von selbst durchspielen, bis jemand tippt ---------- */
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect();
    let k = 0; const iv = setInterval(() => { if (user || k >= S.length - 1) return clearInterval(iv); step(++k); }, 1700);
  }, { threshold: .5 }).observe($('#car'));
})();
