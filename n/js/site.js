/* Veranda Films: gemeinsames Verhalten (Einblenden, Kopfzeile, Handy-Leiste, Videos, Magnet-Knöpfe) */
(() => {
  const d = document, root = d.documentElement, desk = root.classList.contains('desk'), still = root.classList.contains('still');
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];

  // Einblenden
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('[data-in],[data-how],[data-globe]').forEach(e => still ? e.classList.add('in') : seen.observe(e));

  // Videos: erst laden, wenn im Bild; nur im Bild abspielen
  const vids = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; v._in = e.isIntersecting; window.VF.spiel(v);
  }), { threshold: .35 });
  window.VF = {
    desk, still, $$,
    spiel(v) {
      const an = v._in && v._frei !== false && !still && !d.hidden;
      if (an) {
        if (!v.src) { v.src = (innerWidth < 700 && v.dataset.srcM) || v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
        const p = v.play(); if (p) p.catch(() => {});
      } else if (v.src) v.pause();
    }
  };
  const start = () => $$('video[data-src]').forEach(v => vids.observe(v));
  if (d.readyState === 'complete') start(); else addEventListener('load', start);
  d.addEventListener('visibilitychange', () => $$('video[data-src]').forEach(v => window.VF.spiel(v)));

  // Weiches Scrollen nur am Desktop
  if (desk && !still && window.Lenis) {
    const l = window.VF.lenis = new Lenis({ lerp: .12, wheelMultiplier: 1, anchors: { offset: -80 } });
    const raf = t => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }

  // Kopfzeile + Handy-Leiste
  const top = d.querySelector('[data-top]'), dock = d.querySelector('[data-dock]');
  let last = scrollY, tick = false;
  const kopf = () => {
    tick = false; const y = scrollY;
    top.classList.toggle('is-solid', y > 30);
    if (Math.abs(y - last) > 6) { top.classList.toggle('is-hidden', y > last && y > 500); last = y; }
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(kopf); } }, { passive: true }); kopf();
  const weg = $$('form,.foot,.hero-copy .row,.hero .steps,.ways');
  if (dock && weg.length) {
    const drin = new Set();
    const o = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? drin.add(e.target) : drin.delete(e.target)); dock.classList.toggle('is-away', drin.size > 0); }, { threshold: .05 });
    if (d.querySelector('.hero-copy')) dock.classList.add('is-away');
    weg.forEach(w => o.observe(w));
  }

  // Handy-Menü
  const bu = d.querySelector('[data-burger]'), me = d.querySelector('[data-menu]');
  const zu = an => { root.classList.toggle('menu-auf', an); bu.setAttribute('aria-expanded', an); bu.setAttribute('aria-label', an ? 'Close menu' : 'Menu'); me.inert = !an; };
  bu.addEventListener('click', () => zu(!root.classList.contains('menu-auf')));
  me.addEventListener('click', e => { if (e.target.closest('a')) zu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-auf')) { zu(false); bu.focus(); } });

  // Magnet-Knöpfe
  if (desk && !still) $$('[data-mag]').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px,0)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();
