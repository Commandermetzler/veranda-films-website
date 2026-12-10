/* Jack And Jill Beauty and Spa — eigene Effekte (x-…), Buchung, Kopfleiste. Ohne Bibliothek, nur transform/opacity. */
(function () {
  'use strict';
  var TZ = 'Australia/Melbourne';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function melb() {
    var p = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var h = +p.find(function (x) { return x.type === 'hour'; }).value % 24, m = +p.find(function (x) { return x.type === 'minute'; }).value;
    return { h: h, m: m };
  }

  /* Kopfleiste wird fest, sobald der Hero vorbei ist */
  var top = $('header.top');
  function kopf() { if (top) top.classList.toggle('solid', scrollY > innerHeight * 0.6); }
  addEventListener('scroll', kopf, { passive: true }); kopf();

  /* x-solo-duo: Just me / The two of us — Kreis-Blende zwischen zwei Bildern */
  $$('[data-fx~="x-solo-duo"]').forEach(function (sec) {
    var sw = $('.switch', sec), cap = $('#duo-cap');
    function set(v) {
      sec.setAttribute('data-on', v); sw.setAttribute('data-on', v);
      $$('button', sw).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
      if (cap) cap.textContent = v === '2' ? 'The two of us' : 'Just me';
      if (navigator.vibrate) navigator.vibrate(8);
    }
    $$('button', sw).forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.v); }); });
    $('.frame', sec).addEventListener('click', function () { set(sec.getAttribute('data-on') === '2' ? '1' : '2'); });
  });

  /* x-breathe: Atem-Kugel 4 ein · 4 halten · 6 aus */
  $$('[data-fx~="x-breathe"]').forEach(function (orb) {
    var lab = $('span', orb), t = null, phases = [['Breathe in', 4000], ['Hold', 4000], ['Breathe out', 6000]], i = 0;
    function step() { lab.textContent = phases[i][0]; t = setTimeout(function () { i = (i + 1) % 3; step(); }, phases[i][1]); }
    orb.addEventListener('click', function () {
      if (orb.classList.toggle('on')) { i = 0; step(); } else { clearTimeout(t); lab.textContent = 'Tap to begin'; }
    });
  });

  /* x-open-dial: 24-Std.-Zifferblatt, Bogen = heutige Öffnungszeit, Zeiger = Ortszeit Broadmeadows */
  $$('[data-fx~="x-open-dial"]').forEach(function (svg) {
    var arc = $('.arc', svg), hand = $('.hand', svg), now = $('.now', svg);
    function pt(min) { var a = (min / 1440) * Math.PI * 2 - Math.PI / 2; return [150 + 120 * Math.cos(a), 150 + 120 * Math.sin(a)]; }
    var a = pt(630), b = pt(1260);
    arc.setAttribute('d', 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' A120 120 0 0 1 ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1));
    arc.style.strokeDasharray = '1'; arc.style.strokeDashoffset = RM ? '0' : '1';
    arc.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.2,.8,.2,1)';
    function tick() {
      var t = melb(), min = t.h * 60 + t.m;
      hand.style.transform = 'rotate(' + (min / 1440 * 360) + 'deg)';
      var hh = ((t.h + 11) % 12) + 1;
      now.textContent = hh + ':' + String(t.m).padStart(2, '0') + (t.h < 12 ? ' am' : ' pm');
    }
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { arc.style.strokeDashoffset = '0'; tick(); } }, { threshold: .4 }).observe(svg);
    tick(); setInterval(tick, 30000);
  });

  /* x-tension-meter: Spannungs-Balken sinkt beim Durchscrollen des Ablaufs */
  $$('[data-fx~="x-tension-meter"]').forEach(function (sec) {
    var bar = $('.bar i', sec), lab = $('#tn'), raf = 0;
    var words = ['high', 'easing', 'easing', 'released'];
    function upd() {
      raf = 0;
      var r = sec.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / (r.height * 0.8)));
      bar.style.setProperty('--t', (1 - p * 0.92).toFixed(3));
      lab.textContent = words[Math.min(3, Math.floor(p * 4))];
    }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  });

  /* x-name-glow: Namens-Chips leuchten nacheinander auf (Therapeutinnen aus den Bewertungen) */
  var chips = $$('[data-fx~="x-name-glow"]');
  if (chips.length && !RM) {
    var k = 0;
    setInterval(function () {
      chips.forEach(function (c, j) {
        c.style.transition = 'box-shadow .8s, transform .8s';
        c.style.boxShadow = j === k ? '0 0 0 1px #c08a4e, 0 0 26px rgba(192,138,78,.45)' : 'none';
        c.style.transform = j === k ? 'translateY(-2px)' : 'none';
      });
      k = (k + 1) % chips.length;
    }, 1800);
  }

  /* x-wordmark-rise: Riesen-Wortmarke im Fuß hebt sich Buchstabe für Buchstabe */
  $$('[data-fx~="x-wordmark-rise"]').forEach(function (el) {
    var txt = el.textContent; el.textContent = '';
    txt.split('').forEach(function (ch, i) {
      var s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch;
      s.style.cssText = 'display:inline-block;transition:transform 1.1s cubic-bezier(.2,.8,.2,1) ' + (i * 0.05) + 's,opacity 1.1s ' + (i * 0.05) + 's;' + (RM ? '' : 'transform:translateY(60%);opacity:0');
      el.appendChild(s);
    });
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) $$('span', el).forEach(function (s) { s.style.transform = 'none'; s.style.opacity = '1'; });
    }, { threshold: .2 }).observe(el);
  });

  /* Buchung: nächste 10 Tage in Melbourne-Zeit, Absenden per FormSubmit (Ajax), Rückfall mailto */
  var sel = $('#daysel');
  if (sel) {
    var f = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
    for (var d = 0; d < 10; d++) {
      var o = document.createElement('option'); o.textContent = (d === 0 ? 'Today, ' : d === 1 ? 'Tomorrow, ' : '') + f.format(new Date(Date.now() + d * 864e5));
      sel.appendChild(o);
    }
  }
  var form = $('#bform');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    function ok() { if (window.FX && FX.success) FX.success(form); form.classList.add('sent'); }
    if (/[?&]test/.test(location.search)) return ok();
    var data = new FormData(form);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com', { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; ok(); })
      .catch(function () {
        var body = []; data.forEach(function (v, k) { if (k.charAt(0) !== '_') body.push(k + ': ' + v); });
        location.href = 'mailto:hello@verandafilms.com?subject=' + encodeURIComponent('Massage request · Jack And Jill') + '&body=' + encodeURIComponent(body.join('\n'));
      });
  });
})();
