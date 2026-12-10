/* Black Rock Florist — eigene Effekte: x-bouquet-builder, x-card-note, x-petal-fall + Formular */
(function () {
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // x-bouquet-builder: Stil wählen → Bild überblendet, Text + Formular-Stil folgen
  var stage = document.querySelector('.stage'), txt = document.getElementById('stil-text'), tag = document.getElementById('stil-tag'), sel = document.getElementById('s');
  document.querySelectorAll('.sw').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.sw').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      stage.querySelectorAll('.sb').forEach(function (s) { s.classList.toggle('on', s.dataset.stil === b.dataset.stil); });
      txt.style.opacity = 0; tag.style.opacity = 0;
      setTimeout(function () { txt.textContent = b.dataset.text; tag.textContent = b.dataset.name; txt.style.opacity = 1; tag.style.opacity = 1; }, 260);
      if (sel) sel.value = b.dataset.name;
    });
  });
  // x-card-note: Kartentext live + ins Formular
  var ein = document.getElementById('karte-eingabe'), vor = document.getElementById('karte-vorschau'), msg = document.getElementById('m');
  if (ein) ein.addEventListener('input', function () { vor.textContent = ein.value || ein.placeholder; if (msg) msg.value = ein.value; });
  var sb = document.getElementById('stil-bestellen');
  if (sb) sb.addEventListener('click', function () { if (msg && !msg.value) msg.value = vor.textContent; });
  // x-petal-fall: ein paar Blütenblätter im Hero
  var pf = document.querySelector('.petals');
  if (pf && !RM && innerWidth >= 900) {
    var n = innerWidth < 900 ? 4 : 12;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'); p.className = 'petal';
      p.style.left = (innerWidth < 900 ? 55 + Math.random() * 45 : 45 + Math.random() * 55) + '%';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.animationDuration = (9 + Math.random() * 9) + 's';
      p.style.animationDelay = (-Math.random() * 14) + 's';
      p.style.transform = 'scale(' + (0.6 + Math.random() * 0.7) + ')';
      pf.appendChild(p);
    }
  }
  // Bewertungs-Balken
  var sc = document.getElementById('score');
  if (sc && 'IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { sc.classList.add('vis'); o.disconnect(); } }, { threshold: .4 }).observe(sc);
  // Formular: AJAX, Testmodus ?test, mailto-Rückfall
  var f = document.getElementById('bestellung');
  if (f) f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var fertig = function () { f.classList.add('sent'); document.getElementById('danke').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); };
    if (/[?&]test\b/.test(location.search)) return fertig();
    var d = new FormData(f);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', headers: { Accept: 'application/json' }, body: d })
      .then(function (r) { if (!r.ok) throw 0; fertig(); })
      .catch(function () {
        var t = []; d.forEach(function (v, k) { if (k[0] !== '_') t.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Flower order · Black Rock Florist') + '&body=' + encodeURIComponent(t.join('\n'));
      });
  });
})();
