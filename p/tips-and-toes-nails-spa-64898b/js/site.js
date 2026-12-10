(function(){
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function vib(){ if(navigator.vibrate){ try{navigator.vibrate(12);}catch(e){} } }

  /* Tips / Toes Umschalter */
  var sw=document.querySelector('.switch');
  if(sw){
    sw.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      var side=b.dataset.side; sw.dataset.side=side;
      sw.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      document.querySelectorAll('.pane').forEach(function(p){ p.hidden = p.dataset.pane!==side; });
      vib();
    });
  }

  /* Farbwahl: färbt Hand + ganze Seite */
  var shadeLbl=document.querySelector('.shade');
  function dunkler(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return 'rgb('+Math.round(r*f)+','+Math.round(g*f)+','+Math.round(b*f)+')';}
  function hell(hex){var n=parseInt(hex.slice(1),16);return ((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000>170;}
  document.querySelectorAll('.sw').forEach(function(b){
    b.addEventListener('click',function(){
      var c=getComputedStyle(b).getPropertyValue('--c').trim();
      document.querySelectorAll('.sw').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      /* Seitenfarbe nur mit lesbaren Tönen; zu helle Töne färben nur die Hand */
      var hand=document.querySelector('.handbox .tint'); if(hand) hand.style.background=c;
      if(!hell(c)){ root.style.setProperty('--lack',c); root.style.setProperty('--lack2',dunkler(c,.7)); }
      else { root.style.removeProperty('--lack'); root.style.removeProperty('--lack2'); }
      if(shadeLbl){ shadeLbl.textContent=b.dataset.name; shadeLbl.style.color=hell(c)?'':c; }
      var s=document.getElementById('s-shade'), f=document.getElementById('f-shade');
      if(s) s.textContent=b.dataset.name; if(f) f.value=b.dataset.name;
      vib();
    });
  });

  /* Nagelform-Morph: [a1,a2,lx,ly,c1x,c1y,c2x,c2y,rx,ry] */
  var SH={round:[112,80,30,72,30,40,90,40,90,72],square:[112,70,30,50,30,43,90,43,90,50],almond:[110,70,37,46,43,10,77,10,83,46],coffin:[110,60,41,22,46,19,74,19,79,22],stiletto:[112,66,45,22,57,-8,63,-8,75,22]};
  var cur=SH.almond.slice(), np=document.getElementById('nailpath'), gp=document.getElementById('nailgloss'), anim;
  function d(v){return 'M30 150C30 '+v[0]+' 30 '+v[1]+' '+v[2]+' '+v[3]+'C'+v[4]+' '+v[5]+' '+v[6]+' '+v[7]+' '+v[8]+' '+v[9]+'C90 '+v[1]+' 90 '+v[0]+' 90 150Q60 166 30 150Z';}
  function g(v){return 'M40 138C39 112 '+(v[2]+4)+' '+(v[3]+30)+' '+(v[2]+8)+' '+(v[3]+14);}
  function morph(to){
    if(!np) return; cancelAnimationFrame(anim);
    var from=cur.slice(), t0=performance.now(), dur=reduce?1:650;
    (function step(now){var k=Math.min(1,(now-t0)/dur), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      cur=from.map(function(v,i){return v+(to[i]-v)*e;}); np.setAttribute('d',d(cur)); if(gp) gp.setAttribute('d',g(cur));
      if(k<1) anim=requestAnimationFrame(step);})(t0);
  }
  if(np){ np.setAttribute('d',d(cur)); if(gp) gp.setAttribute('d',g(cur)); }
  document.querySelectorAll('.shape-btns button').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.shape-btns button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      morph(SH[b.dataset.shape]);
      var n=b.textContent, s=document.getElementById('s-shape'), f=document.getElementById('f-shape');
      if(s) s.textContent=n; if(f) f.value=n; vib();
    });
  });
  /* Formen laufen einmal von selbst durch, wenn sichtbar */
  var fing=document.querySelector('.finger');
  if(fing && 'IntersectionObserver' in window && !reduce){
    var done=false;
    new IntersectionObserver(function(es,o){es.forEach(function(e){ if(e.isIntersecting && !done){ done=true; o.disconnect();
      var seq=['stiletto','coffin','almond'], i=0;
      (function nxt(){ if(i>=seq.length) return; var k=seq[i++]; document.querySelectorAll('.shape-btns button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.shape===k?'true':'false');}); morph(SH[k]); setTimeout(nxt,900); })(); }});},{threshold:.5}).observe(fing);
  }

  /* Bewertungs-Balken */
  var bars=document.querySelector('.bars');
  if(bars){ if('IntersectionObserver' in window){ new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){bars.classList.add('on');o.disconnect();}});},{threshold:.4}).observe(bars);} else bars.classList.add('on'); }

  /* Wunschtage: nächste 10 offene Tage in Melbourne-Zeit */
  var sel=document.getElementById('f-day');
  if(sel){
    var fmt=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'short',day:'numeric',month:'short'});
    var now=Date.now();
    for(var i=0;i<10;i++){ var o=document.createElement('option'); var t=fmt.format(new Date(now+i*864e5)); o.textContent=(i===0?'Today, ':i===1?'Tomorrow, ':'')+t; o.value=t; sel.appendChild(o); }
  }

  /* Absenden: FormSubmit per fetch, ?test zeigt nur die Danke-Karte */
  var form=document.getElementById('bform'), card=document.getElementById('bookcard');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.elements['name'].value||!form.elements['phone'].value){ form.reportValidity&&form.reportValidity(); return; }
      function ok(){ card.classList.add('sent'); if(window.FX&&FX.success) try{FX.success(form);}catch(x){} }
      if(/[?&]test/.test(location.search)){ ok(); return; }
      var fd=new FormData(form);
      fetch('https://formsubmit.co/ajax/hello@verandafilms.com',{method:'POST',headers:{'Accept':'application/json'},body:fd})
        .then(function(r){ if(!r.ok) throw 0; ok(); })
        .catch(function(){ var body=[]; fd.forEach(function(v,k){ if(k[0]!=='_') body.push(k+': '+v); });
          location.href='mailto:hello@verandafilms.com?subject='+encodeURIComponent('Booking request · Tips and Toes')+'&body='+encodeURIComponent(body.join('\n')); ok(); });
    });
  }
})();
