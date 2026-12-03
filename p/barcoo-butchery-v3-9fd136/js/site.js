/* Barcoo Butchery v3 — ohne Bibliothek: IntersectionObserver + CSS. Handy: natives Scrollen, nichts angeheftet. */
(() => {
  const D = document.documentElement, Q = new URLSearchParams(location.search);
  const still = D.classList.contains('noanim');
  const mob = matchMedia('(max-width: 700px)').matches;
  const lite = navigator.connection && navigator.connection.saveData;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TZ = window.BB_TZ || 'Australia/Brisbane';

  /* ---------- Öffnungszeiten live (Zeitzone Queensland) ---------- */
  const H = window.BB_HOURS || {}, N = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const parts = d => Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).map(x => [x.type, x.value]));
  const p = parts(new Date());
  const d = N.indexOf(p.weekday), now = p.hour + ':' + p.minute, t = H[d];
  const fmt = s => { const [h, m] = s.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };
  let txt, open = false;
  if (t && now >= t[0] && now < t[1]) { open = true; txt = 'Open now · until ' + fmt(t[1]); }
  else if (t && now < t[0]) txt = 'Opens ' + fmt(t[0]) + ' today · order ahead now';
  else { let i = d, k = 0; do { i = (i + 1) % 7; k++; } while (!H[i] && k < 8); txt = 'Opens ' + (k === 1 ? 'tomorrow' : N[i]) + ' ' + fmt(H[i][0]) + ' · order ahead now'; }
  $$('#status,#status2').forEach(st => { st.classList.toggle('open', open); st.lastElementChild.textContent = txt; });
  const today = $('tr[data-d="' + d + '"]'); today && today.classList.add('today');

  /* ---------- Kopfleiste + Handy-Leiste ---------- */
  const top = $('#top'), mbar = $('#mbar'), hero = $('.hero');
  const onScroll = () => { const y = scrollY; top.classList.toggle('solid', y > 60); mbar && mbar.classList.toggle('show', y > innerHeight * .6); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new IntersectionObserver(es => mbar && mbar.classList.toggle('over', es[0].isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe($('#order'));

  /* ---------- Einblenden ---------- */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.clip,.bars,.qld').forEach(el => io.observe(el));
  $$('.board li').forEach((li, i) => { li.style.transitionDelay = (i * 60) + 'ms'; });

  /* ---------- Videos: laden wenn nah, nur im Bild spielen ---------- */
  const src = v => mob ? v.dataset.m : v.dataset.d;
  const vio = new IntersectionObserver(es => es.forEach(x => {
    const v = x.target;
    if (x.isIntersecting) {
      if (!v.getAttribute('src')) { v.src = src(v); v.style.opacity = 0; v.style.transition = 'opacity 1s'; v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true }); }
      v.play().catch(() => {});
    } else if (v.getAttribute('src')) v.pause();
  }), { rootMargin: '200px 0px' });
  if (!lite && !still) $$('video.lv').forEach(v => vio.observe(v));

  const hv = $('#herov');
  if (hv && !lite && !still) addEventListener('load', () => setTimeout(() => {
    hv.src = src(hv); hv.addEventListener('playing', () => hv.classList.add('on'), { once: true }); hv.play().catch(() => {});
    new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? hv.play().catch(() => {}) : hv.pause())).observe(hv);
  }, 250));

  /* ---------- Zuschnitt-Karte (Signatur) ---------- */
  const panel = $('#panel'), cps = $$('.cp', panel);
  let cur = null;
  function pick(k, art) {
    const chart = $('.chart[data-art="' + art + '"]');
    $$('.cut,.lab', chart).forEach(el => el.classList.toggle('on', el.dataset.cut === k));
    $$('.cut', chart).forEach(el => el.setAttribute('aria-pressed', el.dataset.cut === k ? 'true' : 'false'));
    cps.forEach(c => { c.hidden = c.dataset.cut !== k; });
    cur = k;
  }
  $$('.chart').forEach(chart => {
    const art = chart.dataset.art;
    $$('.cut', chart).forEach(c => {
      c.addEventListener('click', () => pick(c.dataset.cut, art));
      c.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(c.dataset.cut, art); } });
      if (matchMedia('(hover: hover)').matches) c.addEventListener('mouseenter', () => pick(c.dataset.cut, art));
    });
  });
  const tabs = $$('.tabs button');
  function showArt(art) {
    tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.art === art ? 'true' : 'false'));
    $$('.chart').forEach(c => c.toggleAttribute('hidden', c.dataset.art !== art));
    pick(art === 'beef' ? 'rib' : 'loin', art);
  }
  tabs.forEach(b => b.addEventListener('click', () => showArt(b.dataset.art)));
  showArt('beef');

  /* ---------- Bestellung ---------- */
  const f = $('#form'), fs = $('#fstat');
  $$('.add').forEach(a => a.addEventListener('click', () => {
    const want = a.dataset.item;
    const box = $$('input[name="items"]', f).find(i => i.value === want);
    if (box) box.checked = true;
    else { const ta = $('#qty'); if (!ta.value.includes(want)) ta.value = (ta.value ? ta.value + ', ' : '') + want; $$('input[name="items"]', f).find(i => i.value === 'Something else').checked = true; }
  }));
  const jd = new Date();
  $('#ordno').textContent = 'No. BB-' + String(jd.getFullYear()).slice(2) + String(jd.getMonth() + 1).padStart(2, '0') + String(jd.getDate()).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 900) + 100);
  { const day = $('#day'), t0 = Date.now(); let n = 0;
    for (let k = 0; n < 10 && k < 16; k++) {
      const dt = new Date(t0 + k * 864e5), q = parts(dt), wd = N.indexOf(q.weekday), h = H[wd];
      if (!h) continue;
      if (k === 0 && (q.hour + ':' + q.minute) >= h[1]) continue;
      const lab = (k === 0 ? 'Today, ' : k === 1 ? 'Tomorrow, ' : '') + new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(dt) + (h[1] < '13:00' ? ' (till ' + fmt(h[1]) + ')' : '');
      const op = document.createElement('option'); op.textContent = lab; day.appendChild(op); n++;
    } }
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (!f.name.value.trim() || !f.phone.value.trim()) { fs.textContent = 'Please add your name and mobile.'; (f.name.value.trim() ? f.phone : f.name).focus(); return; }
    const data = new FormData(f);
    data.set('items', $$('input[name="items"]:checked', f).map(i => i.value).join(', ') || '—');
    if (Q.has('test')) { f.classList.add('sent'); return; }
    fs.textContent = 'Sending…';
    try {
      const res = await fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      if (!res.ok) throw 0; f.classList.add('sent');
    } catch (e) {
      const body = [...data].filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + ': ' + v).join('\n');
      location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Order · Barcoo Butchery') + '&body=' + encodeURIComponent(body);
      fs.textContent = 'Opening your email app…';
    }
  });

  /* ---------- Google-Karte nur auf Wunsch (eigene Straßenkarte ist immer sichtbar) ---------- */
  const map = $('#map'), gb = $('#gmap');
  gb && gb.addEventListener('click', () => {
    let fr = $('iframe', map);
    if (fr) { fr.remove(); gb.firstElementChild.textContent = 'Google map'; return; }
    fr = document.createElement('iframe'); fr.src = map.dataset.src; fr.title = 'Google map: Barcoo Butchery, 47 Shamrock St, Blackall';
    fr.referrerPolicy = 'no-referrer-when-downgrade'; fr.className = 'on'; map.prepend(fr); gb.firstElementChild.textContent = 'Street map';
  });
})();
