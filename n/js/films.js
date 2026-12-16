/* Filme: groß abspielen */
(() => {
  const k = document.querySelector('[data-kino]'), v = k.querySelector('video');
  VF.$$('[data-film]').forEach(b => b.addEventListener('click', () => { v.src = b.dataset.film; k.showModal(); VF.lenis && VF.lenis.stop(); v.play().catch(() => {}); }));
  k.querySelector('[data-zu]').addEventListener('click', () => k.close());
  k.addEventListener('click', e => { if (e.target === k) k.close(); });
  k.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); VF.lenis && VF.lenis.start(); });
})();
