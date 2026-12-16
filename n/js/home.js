/* Startseite: Hero-Maschine, Beispiel-Schiene, Explosionsansicht. Gelesen wird nur die Scrollposition, geschrieben nur transform/Attribute. */
(() => {
  const { desk, still, $$ } = window.VF, d = document, $ = s => d.querySelector(s);
  const hero = $('[data-hero]'), m = $('[data-machine]'), li = $$('[data-steps] li');
  const vPhone = m.querySelector('.m-phone video'), vLap = m.querySelector('.m-laptop video');
  vPhone._frei = vLap._frei = false;
  let step = -1;
  const setze = n => {
    if (n === step) return; step = n; m.dataset.step = n;
    li.forEach((e, i) => e.classList.toggle('on', i <= n));
    if (n < 2 && vPhone.src) vPhone.currentTime = 0;
    vPhone._frei = n >= 2; vLap._frei = desk && n >= 3; VF.spiel(vPhone); VF.spiel(vLap);
  };
  const bilder = () => $$('.machine img[data-src]').forEach(i => { if (desk) i.src = i.dataset.src; });
  if (d.readyState === 'complete') bilder(); else addEventListener('load', bilder);
  setze(still ? 2 : 0);

  // Tastatur: Karte in der Schiene per Seiten-Scroll zeigen, nie die Bühne selbst verschieben
  const buehne = $('.rail-stage');
  if (desk && !still) $$('[data-rail-track] a').forEach(a => a.addEventListener('focus', () => {
    buehne.scrollLeft = 0; if (!a.matches(':focus-visible')) return;
    const k = a.closest('.card-demo,.rail-end'), z = railTop + klemm((k.offsetLeft - innerWidth * .35) / railX) * railLen;
    VF.lenis ? VF.lenis.scrollTo(z) : scrollTo(0, z);
  }));

  // Maße einmal messen, beim Scrollen nur noch rechnen
  let H = innerHeight, heroTop = 0, heroLen = 1, railTop = 0, railLen = 1, railX = 0, pTop = 0, pLen = 1;
  const rail = $('[data-rail]'), track = $('[data-rail-track]'), bar = $('[data-rail-bar]'), now = $('[data-rail-now]');
  const parts = $('[data-parts]'), stack = $('[data-stack]'), pl = $$('[data-parts-list] li');
  const oben = e => e.getBoundingClientRect().top + scrollY;
  const messen = () => {
    H = innerHeight;
    if (desk) { railX = Math.max(0, track.scrollWidth - innerWidth); rail.style.setProperty('--rail-h', `${H + railX}px`); }
    heroTop = oben(hero); heroLen = hero.offsetHeight - H;
    railTop = oben(rail); railLen = rail.offsetHeight - H;
    pTop = oben(parts); pLen = parts.offsetHeight - H;
  };
  const klemm = x => Math.max(0, Math.min(1, x));
  let nr = -1, pk = -1, fokus = '';
  const male = () => {
    const y = scrollY;
    const h = klemm((y - heroTop) / heroLen); setze(h < .1 ? 0 : h < .38 ? 1 : h < .68 ? 2 : 3);
    const r = klemm((y - railTop) / railLen);
    track.style.transform = `translate3d(${-r * railX}px,0,0)`; bar.style.transform = `scaleX(${r})`;
    const n = Math.min(10, 1 + Math.round(r * 9.6)); if (n !== nr) { nr = n; now.textContent = String(n).padStart(2, '0'); }
    const p = (y - pTop) / pLen; stack.dataset.open = p > .06 && p < .9 ? 1 : 0;
    const k = p > .05 ? Math.floor(klemm((p - .08) / .8) * 5.01) : -1; if (k !== pk) { pk = k; pl.forEach((e, i) => e.classList.toggle('on', p > .05 && i <= k)); }
    const f = p > .14 && p < .9 ? String(Math.min(5, k + 1)) : ''; if (f !== fokus) { fokus = f; if (f) stack.dataset.fokus = f; else delete stack.dataset.fokus; }
  };
  if (desk && !still) {
    messen(); male(); addEventListener('resize', () => { messen(); male(); }); addEventListener('load', () => { messen(); male(); });
    if (d.fonts) d.fonts.ready.then(() => { messen(); male(); });
    let t = false; addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; male(); }); } }, { passive: true });
    li.forEach((e, i) => e.addEventListener('click', () => { const z = heroTop + heroLen * [0, .22, .52, .88][i]; VF.lenis ? VF.lenis.scrollTo(z) : scrollTo(0, z); }));
  } else {
    // Handy: Geschichte läuft von selbst, solange sie im Bild ist
    let im = false, uhr = 0, erst = 1;
    const lauf = () => { clearTimeout(uhr); if (!im || still) return; uhr = setTimeout(() => { setze((step + 1) % 4); lauf(); }, [erst ? 1000 : 2000, 1900, 4200, 4600][step]); erst = 0; };
    new IntersectionObserver(e => { im = e[0].isIntersecting; lauf(); }, { threshold: .3 }).observe(m);
    li.forEach((e, i) => e.addEventListener('click', () => { setze(i); lauf(); }));
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { stack.dataset.open = 1; o.disconnect(); } }, { threshold: .45 }).observe(stack);
    const lo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); }), { threshold: .8 });
    pl.forEach(e => still ? e.classList.add('on') : lo.observe(e)); if (still) stack.dataset.open = 1;
  }
})();
