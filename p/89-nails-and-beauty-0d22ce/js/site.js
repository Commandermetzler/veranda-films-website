/* 89 Nails and Beauty — eigenes Skript: Nagel-Spielzeug, Bewertungsbalken, Formular */
(function(){
  'use strict';
  var stage=document.querySelector('.stage');
  if(stage){
    var imgs=[].slice.call(stage.querySelectorAll('img')),btns=[].slice.call(document.querySelectorAll('.looks [data-look]')),cap=document.getElementById('stagecap');
    function zeige(k){imgs.forEach(function(i){i.classList.toggle('on',i.dataset.k===k)});
      btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.look===k);if(b.dataset.look===k&&cap)cap.textContent=b.textContent.trim();});}
    btns.forEach(function(b){b.addEventListener('click',function(){clearInterval(window._nt);zeige(b.dataset.look);});});
    zeige('green');
    if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      var k=0,lauf=false;new IntersectionObserver(function(es){es.forEach(function(e){
        if(e.isIntersecting&&!lauf){lauf=true;window._nt=setInterval(function(){k=(k+1)%btns.length;zeige(btns[k].dataset.look);},2600);}
        else if(!e.isIntersecting&&lauf){lauf=false;clearInterval(window._nt);}});},{threshold:.35}).observe(stage);}
  }
  // Bewertungsbalken wachsen beim Hineinscrollen
  var bars=document.getElementById('bars');
  if(bars){if('IntersectionObserver' in window){new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){bars.classList.add('on');o.disconnect();}})},{threshold:.4}).observe(bars);}else bars.classList.add('on');}
  // Formular: FormSubmit per fetch, ?test = nur Danke-Karte
  var f=document.getElementById('form');
  if(f){f.addEventListener('submit',function(ev){ev.preventDefault();
    function ok(){f.classList.add('sent');if(window.FX&&FX.success)try{FX.success(f)}catch(e){};document.getElementById('danke').scrollIntoView({block:'nearest',behavior:'smooth'});}
    if(/[?&]test/.test(location.search)){ok();return;}
    var data=new FormData(f);
    fetch('https://formsubmit.co/ajax/hello@verandafilms.com',{method:'POST',headers:{Accept:'application/json'},body:data}).then(function(r){if(!r.ok)throw 0;ok();}).catch(function(){
      var t=[];data.forEach(function(v,k){if(k[0]!=='_')t.push(k+': '+v)});
      location.href='mailto:hello@verandafilms.com?subject='+encodeURIComponent('Appointment request · 89 Nails and Beauty')+'&body='+encodeURIComponent(t.join('\n'));});
  });}
})();

/* ===== Schicht für Schicht (Runde 2) ===== */
(function () {
  var sec = document.getElementById('layers'); if (!sec) return;
  var steps = [].slice.call(sec.querySelectorAll('.lstep')), imgs = [].slice.call(sec.querySelectorAll('.lpic img')),
    nails = [].slice.call(sec.querySelectorAll('.lnails b')), word = document.getElementById('lword'), cnt = document.getElementById('lcnt'), cur = -1, t = 0;
  imgs.forEach(function (im) { im.loading = 'eager'; });
  var set = function (i) {
    if (i === cur) return; cur = i;
    sec.dataset.step = i;
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    imgs.forEach(function (im, k) { im.classList.toggle('in', k <= i && k > 0); });
    var lit = i ? 5 : 0;
    nails.forEach(function (n, k) { n.classList.toggle('on', k < lit); });
    sec.style.setProperty('--lb', steps[i].dataset.bg);
    if (steps[i].hasAttribute('data-dark')) sec.setAttribute('data-dark', ''); else sec.removeAttribute('data-dark');
    sec.style.setProperty('--lpol', i >= 3 ? '#d8a93a' : '#8e1424');
    cnt.textContent = 'Step ' + (i + 1) + ' of 4';
    word.classList.add('out'); clearTimeout(t);
    t = setTimeout(function () { word.textContent = steps[i].dataset.word; word.classList.remove('out'); }, 260);
    if (i && navigator.vibrate && matchMedia('(pointer:coarse)').matches) try { navigator.vibrate(8); } catch (e) {}
  };
  var pick = function () {
    var best = 0, d = 1e9, m = innerHeight * .5;
    if (innerWidth < 900) steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * .72) best = k; });
    else steps.forEach(function (s, k) { var r = s.getBoundingClientRect(), c = Math.abs((r.top + r.bottom) / 2 - m); if (c < d) { d = c; best = k; } });
    set(best);
  };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
  window.__layers = { go: function (i) { steps[i].scrollIntoView({ block: innerWidth < 900 ? 'start' : 'center' }); } };
})();

/* Vorher/Nachher: Ruhestellung zwischen zwei Nägeln (Runde 2d) */
(function () {
  var el = document.querySelector('.ba-box'); if (!el || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (e) {
    if (!e[0].isIntersecting) return; io.disconnect();
    setTimeout(function () { var r = el.querySelector('input[type=range]'); if (r && r.__t) return; el.style.setProperty('--x', '58%'); if (r) r.value = 58; }, 2300);
  }, { threshold: .4 });
  io.observe(el);
  if (/[?&]noanim/.test(location.search)) el.style.setProperty('--x', '58%');
})();
