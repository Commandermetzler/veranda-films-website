/* Beispiele: nach Branche filtern */
(() => {
  const k = VF.$$('[data-filter]'), a = VF.$$('[data-gruppe]'), gal = document.querySelector('[data-gal]');
  k.forEach(b => b.addEventListener('click', () => {
    k.forEach(x => { const an = x === b; x.classList.toggle('on', an); x.setAttribute('aria-pressed', an); });
    gal.classList.add('wechsel');
    setTimeout(() => {
      let n = 0;
      a.forEach(x => { const z = !b.dataset.filter || x.dataset.gruppe === b.dataset.filter; x.hidden = !z; if (z) x.classList.toggle('gx-r', n++ % 2 === 1); });
      gal.classList.remove('wechsel');
    }, 220);
  }));
})();
