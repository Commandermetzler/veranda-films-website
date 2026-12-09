(function(){
 var R=document.documentElement,noanim=R.classList.contains('noanim');
 // Kopfzeile deckend nach dem ersten Scrollen
 var top=document.querySelector('.top');function hd(){top.classList.toggle('solid',scrollY>40)}addEventListener('scroll',hd,{passive:true});hd();
 // x-w-shade-picker / x-w-swatch-drops / x-w-lacquer-tint / x-w-shade-carry
 var sws=[].slice.call(document.querySelectorAll('.sw')),nm=document.querySelector('.swname'),my=document.getElementById('mycol'),fld=document.getElementById('colfld');
 function pick(b){var c=b.dataset.c;R.style.setProperty('--lack',c);sws.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  if(nm){nm.style.opacity=0;setTimeout(function(){nm.textContent=b.dataset.n;nm.style.opacity=1},180)}
  if(my)my.textContent=b.dataset.n;if(fld)fld.value=b.dataset.n;if(navigator.vibrate)try{navigator.vibrate(8)}catch(e){}}
 sws.forEach(function(b){b.addEventListener('click',function(){clearInterval(auto);pick(b)})});
 if(nm)nm.style.transition='opacity .18s';
 // automatischer Farbwechsel, solange der Abschnitt im Bild ist und niemand tippt
 var auto=null,k=0,sh=document.getElementById('colour');
 if(sh&&'IntersectionObserver' in window&&!noanim){new IntersectionObserver(function(es){es.forEach(function(e){
  if(e.isIntersecting&&!auto&&!sh.dataset.done){sh.dataset.done=1;auto=setInterval(function(){k=(k+1)%sws.length;pick(sws[k]);if(k===0)clearInterval(auto)},1600)}})},{threshold:.5}).observe(sh)}
 // x-w-review-bars
 var bars=document.querySelector('.bars');if(bars){if('IntersectionObserver' in window&&!noanim)new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){bars.classList.add('on');o.disconnect()}})},{threshold:.4}).observe(bars);else bars.classList.add('on')}
 // x-w-drop-cursor: kleiner Lacktropfen folgt der Maus (nur Desktop)
 var d=document.getElementById('drop');
 if(d&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!noanim){var x=0,y=0,cx=0,cy=0,run=false;
  addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;R.classList.add('mouse');if(!run){run=true;requestAnimationFrame(loop)}},{passive:true});
  function loop(){cx+=(x-cx)*.18;cy+=(y-cy)*.18;d.style.transform='translate('+(cx+14)+'px,'+(cy+16)+'px) translate(-50%,-50%) rotate('+Math.max(-25,Math.min(25,(x-cx)*.6))+'deg)';if(Math.abs(x-cx)+Math.abs(y-cy)>.3)requestAnimationFrame(loop);else run=false}}
 // x-w-drip-divider: Tropfen-Kante läuft beim Hineinscrollen nach unten
 [].forEach.call(document.querySelectorAll('.drip'),function(s){if(noanim)return;s.style.transformOrigin='top';s.style.transform='scaleY(.25)';s.style.transition='transform 1.6s cubic-bezier(.3,.9,.2,1)';
  new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){s.style.transform='scaleY(1)';o.disconnect()}})},{threshold:.2}).observe(s)});
 // x-w-polaroid-words: Wort aus den Bewertungen auf jeder Karte
 var words=['stylish','natural'];[].forEach.call(document.querySelectorAll('[data-fx~="x-w-polaroid-words"] picture'),function(p,i){var t=document.createElement('span');t.className='pw';t.textContent=words[i]||'';p.appendChild(t)});
 // Werktage (Melbourne-Zeit) für die Buchung
 var sel=document.getElementById('tage');if(sel){var f=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'short',day:'numeric',month:'short'});var t=new Date(),n=0;
  for(var i=1;n<10&&i<20;i++){var dd=new Date(t.getTime()+i*864e5);var wd=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',weekday:'short'}).format(dd);if(wd==='Sun')continue;var o=document.createElement('option');o.textContent=f.format(dd);sel.appendChild(o);n++}}
 // Formular: FormSubmit per fetch, mailto-Rückfall, ?test nur Danke
 var fm=document.getElementById('anfrage');if(fm)fm.addEventListener('submit',function(ev){ev.preventDefault();
  function ok(){fm.classList.add('sent');document.getElementById('danke').scrollIntoView({block:'nearest',behavior:'smooth'})}
  if(/[?&]test/.test(location.search))return ok();var data=new FormData(fm);
  fetch('https://formsubmit.co/ajax/hello@verandafilms.com',{method:'POST',headers:{Accept:'application/json'},body:data}).then(function(r){if(!r.ok)throw 0;ok()}).catch(function(){var t=[];data.forEach(function(v,k){if(k[0]!=='_')t.push(k+': '+v)});location.href='mailto:hello@verandafilms.com?subject='+encodeURIComponent('Booking request · W Nails & Beauty')+'&body='+encodeURIComponent(t.join('\n'));ok()})});
 // x-w-gloss-run läuft per CSS; x-w-map-pin: Puls auf der Karte
 var mp=document.querySelector('[data-fx~="x-w-map-pin"]');if(mp){var pin=document.createElement('i');pin.className='wpin';mp.appendChild(pin)}
})();
