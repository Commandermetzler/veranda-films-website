(function(){
"use strict";
var D=document,H=D.documentElement,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
var desk=H.classList.contains('desk'),noanim=H.classList.contains('noanim');
var TZ='Australia/Sydney';

/* Kopfzeile wird deckend */
var top=$('.top');function head(){top.classList.toggle('solid',scrollY>40||!desk)}addEventListener('scroll',head,{passive:true});head();

/* Farbe: Ausgangston -> Zielton */
function hex(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){a=hex(a);b=hex(b);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}
var FROM='#8a7f72',TO='#8a4a26',picked=false;
function setTon(c,hell){H.style.setProperty('--ton',c);if(hell)H.style.setProperty('--hell',hell)}
setTon(FROM);

/* ================= STORY-SCROLL (Desktop) ================= */
var story=$('#story'),canvas=$('.st-canvas'),hold=$('.st-hold'),marks=$$('.st-mark'),cnt=$('.st-count b'),cnt2=$('.halo-prog b'),prog=$('.halo-prog'),load=$('.st-load');
var SEQ=window.__SEQ||[{n:60},{n:60},{n:60},{n:60}];
var vids=[],ready=[],cur=0,want=0,scene=-1,lastP=0;
var KEY=['media/s1-1920.webp','media/s2-1920.webp','media/s3-1920.webp','media/s4-1920.webp'];var hv=$('.hero-vid');
function pOf(){var r=story.getBoundingClientRect(),h=story.offsetHeight-innerHeight;return Math.min(1,Math.max(0,-r.top/h))}
function loadScene(i){if(vids[i])return;var v=D.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';vids[i]=v;
  fetch('media/scrub-'+(i+1)+'.mp4').then(function(r){return r.blob()}).then(function(b){v.src=URL.createObjectURL(b);v.addEventListener('loadeddata',function(){ready[i]=true;v.addEventListener('seeked',function(){draw(v)});tick(true)},{once:true})}).catch(function(){})}
var ctx=canvas&&canvas.getContext('2d');
function size(){if(!canvas)return;var dpr=Math.min(1.5,devicePixelRatio||1),w=Math.min(1920,innerWidth*dpr);canvas.width=w;canvas.height=Math.round(w*innerHeight/innerWidth)}
function draw(v){if(!ctx||!v.videoWidth)return;var cw=canvas.width,ch=canvas.height,s=Math.max(cw/v.videoWidth,ch/v.videoHeight),w=v.videoWidth*s,h=v.videoHeight*s;ctx.drawImage(v,(cw-w)/2,(ch-h)/2,w,h)}
var smoothF=0,holdScene=-1;
function tick(force){
  if(!desk||!story)return;
  var p=pOf();lastP=p;
  var going=p>0.02;story.classList.toggle('going',going);canvas.style.opacity=going?1:0;if(hv){if(going&&!hv.paused)hv.pause();else if(!going&&hv.paused&&hv.getAttribute('src'))hv.play().catch(function(){})}
  H.style.setProperty('--veil',going?0:1);
  if(!picked)setTon(mix(FROM,TO,Math.min(1,p*1.15)));
  if(prog)prog.style.setProperty('--sp',p.toFixed(3));
  var q=(p-0.04)/0.93;q=Math.min(0.9999,Math.max(0,q));var si=Math.floor(q*4),sp=q*4-si;
  if(p<0.04){si=0;sp=0}
  // Text
  var txt=-1;if(p>=0.04){txt=(sp>=0.04&&sp<0.62)?si:-1}
  marks.forEach(function(m){m.classList.toggle('on',+m.dataset.scene===txt)});
  if(txt>=0){cnt&&(cnt.textContent=txt+1);cnt2&&(cnt2.textContent=txt+1)}
  // Film
  var n=SEQ[si].n,f=sp>0.6?Math.round((sp-0.6)/0.4*(n-1)):0;
  if(p<0.04)f=0;
  var v=vids[si];
  if(!ready[si]){loadScene(si);load&&load.classList.add('on')}else{load&&load.classList.remove('on');
    smoothF+=(f-smoothF)*0.16;if(Math.abs(f-smoothF)<0.5)smoothF=f;var tgt=(Math.round(smoothF)+0.5)/16;
    if(force||Math.abs(v.currentTime-tgt)>0.03){try{v.currentTime=tgt}catch(e){}}}
  // scharfes Standbild im Halt
  var h=(p>=0.04&&sp<=0.6)?si:-1;
  if(h!==holdScene){holdScene=h;if(h>=0){hold.src=KEY[h];hold.style.opacity=1}else hold.style.opacity=0}
}
if(desk&&story){size();addEventListener('resize',function(){size();tick(true)});
  setTimeout(function(){loadScene(0)},300);
  var first=true;addEventListener('scroll',function(){if(first){first=false;[1,2,3].reduce(function(pr,i){return pr.then(function(){loadScene(i);return new Promise(function(r){setTimeout(r,400)})})},Promise.resolve())}},{passive:true});
  (function loop(){tick();requestAnimationFrame(loop)})();
  window.__story={go:function(x){var h=story.offsetHeight-innerHeight;scrollTo(0,story.offsetTop+h*x)}};
  // Spiegel-Licht folgt der Maus
  story.addEventListener('mousemove',function(e){H.style.setProperty('--mx',e.clientX+'px');H.style.setProperty('--my',e.clientY+'px')});
}
if(!desk){ // Handy: Ton wandert mit dem Scrollen
  addEventListener('scroll',function(){if(picked)return;var m=D.body.scrollHeight-innerHeight;setTon(mix(FROM,TO,Math.min(1,scrollY/(m*0.45))))},{passive:true});
}

/* ================= Kapitel-Karten (Handy) ================= */
$$('.chap').forEach(function(c){var v=$('video',c),b=$('.chap-replay',c),played=false;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.intersectionRatio>=0.55&&!played){played=true;if(!v.src)v.src=v.dataset.src;v.play().catch(function(){})}})},{threshold:[0,0.55]});io.observe(c);
  v.addEventListener('play',function(){c.classList.add('playing')});v.addEventListener('ended',function(){c.classList.add('done');c.classList.remove('playing')});
  b.addEventListener('click',function(){c.classList.remove('done');if(!v.src)v.src=v.dataset.src;v.currentTime=0;v.play()});
});

/* ================= Farbfächer ================= */
var curLook='l1';
$$('.sw').forEach(function(b,i){b.addEventListener('click',function(){
  picked=true;curLook=b.dataset.look;setTon(b.dataset.ton,b.dataset.hell);
  $$('.sw').forEach(function(x){x.classList.toggle('on',x===b)});
  $$('.look,.lt').forEach(function(x){x.classList.toggle('on',x.dataset.look===curLook)});
  if(navigator.vibrate)navigator.vibrate(8);
})});
var lb=$('#lookbook');lb&&lb.addEventListener('click',function(){var b=$('.sw.on');setSel('#f-service',b?b.dataset.serv:'Colour')});
function setSel(s,val){var el=$(s);if(!el)return;$$('option',el).forEach(function(o){if(o.textContent===val||o.value===val)el.value=o.value||o.textContent});el.dispatchEvent(new Event('change'))}

/* ================= Stil-Finder ================= */
var fd=$('.fd');if(fd){var qs=$$('.fd-q',fd),dots=$$('.fd-dots i',fd),res=$('.fd-res',fd);dots[0]&&dots[0].classList.add('on');
  var R={cut:['A fresh cut','A cut done properly: from a tidy trim to a new shape, talked through first.','Cut'],
         colour:['New colour','Rich, warm colour mixed for you and painted on by hand. One client calls Antoine an amazing colourist.','Colour'],
         care:['A keratin or hydration treatment','Smoother, softer hair: keratin smoothing for frizz, hydration for dry or curly hair.','Keratin treatment'],
         style:['Styling or a blow-dry','Blow-dried and styled so it lasts the day, with or without a trim.','Styling / blow-dry']};
  var M={week:'Tuesday 8 am to 5 pm, Wednesday to Friday 9 am to 5 pm.',sat:'Saturday is the long day: 8 am to 6 pm.',sun:'Sunday mornings, 8 am to 12:45 pm. Book ahead, it is a short day.'};
  fd.addEventListener('change',function(e){var f=e.target.closest('.fd-q');if(!f)return;var i=+f.dataset.q;f.classList.add('done');
    if(i===2&&e.isTrusted)fd.classList.add('fertig');if(i<2){qs[i].classList.remove('on');qs[i+1].classList.add('on');if(desk)qs[i].classList.add('on');dots.forEach(function(d,k){d.classList.toggle('on',k===i+1)})}
    var want=(fd.querySelector('[name=want]:checked')||{}).value,len=(fd.querySelector('[name=len]:checked')||{}).value,morn=(fd.querySelector('[name=time]:checked')||{}).value;
    if(want){var r=R[want].slice();if(len==='him'&&(want==='cut'||want==='style')){r=["A men's cut",'A clean, tidy men\'s cut, shaped the way you wear it.',"Men's cut"]}
      if(len==='curly'&&(want==='care'||want==='cut')){r=['Curly hair care','Curly and afro-textured hair hydrated, shaped and defined, never fought with.','Curly hair']}
      $('.fd-t',res).textContent=r[0];$('.fd-s',res).textContent=r[1]+(morn?' '+M[morn]:'');res.dataset.s=r[2]}
  });
  qs.forEach(function(x){x.classList.add('done')});if(!desk){qs.forEach(function(x,k){x.classList.toggle('on',k===0)})}else qs.forEach(function(x){x.classList.add('on')});
  var ch=fd.querySelector('[name=time]:checked');if(ch)ch.dispatchEvent(new Event('change',{bubbles:true}));
  $('.fd-go',fd).addEventListener('click',function(){setSel('#f-service',res.dataset.s)});
}

/* ================= Sieben Tage ================= */
var wk=$('.week');if(wk){
  var WDN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],nm=new Intl.DateTimeFormat('en-AU',{timeZone:TZ,weekday:'short'}).format(new Date()).slice(0,3),di=WDN.indexOf(nm);
  $$('[data-d="'+di+'"]',wk).forEach(function(x){x.classList.add('today')});var full=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];$('.wk-day',wk).textContent=full[di]||'Today';
  if(noanim)wk.classList.add('in');else new IntersectionObserver(function(es,o){if(es[0].isIntersecting){wk.classList.add('in');o.disconnect()}},{threshold:.3}).observe(wk)}

/* ================= Haken-Leiste ================= */
var rs=$('.rail-stage'),tools=$$('.tool'),rtxt=$('#rtxt'),rsv='Cut',fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
function tool(el,still){tools.forEach(function(t){var on=t===el;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)});
  rs.style.setProperty('--sx',el.dataset.x+'%');rsv=el.dataset.s;
  rtxt.innerHTML='<span class="n">'+el.dataset.n+'</span><h3>'+el.dataset.t+'</h3><p>'+el.dataset.p+'</p>'+(el.dataset.q?'<p class="rq">'+el.dataset.q+'</p>':'');
  rtxt.classList.remove('swap');void rtxt.offsetWidth;if(!still)rtxt.classList.add('swap')}
if(rs){tools.forEach(function(t){t.addEventListener('click',function(){tool(t);if(navigator.vibrate&&!fine)navigator.vibrate(8)});if(fine)t.addEventListener('pointerenter',function(){tool(t)});t.addEventListener('focus',function(){tool(t)})});
  tool($('.tool.on')||tools[0],true);var rb2=$('#railbook');rb2&&rb2.addEventListener('click',function(){setSel('#f-service',rsv)});
  if(!fine){var auto=0,ai=setInterval(function(){if(D.hidden)return;var r=rs.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;if(++auto>10){clearInterval(ai);return}},4000)}}

/* ================= Stylisten: Zitate wechseln ================= */
$$('.sc-run').forEach(function(r){var q=$$('.sc-q',r),i=0;if(!q.length)return;q[0].classList.add('on');if(q.length<2||noanim)return;
  setInterval(function(){if(D.hidden)return;q[i].classList.remove('on');i=(i+1)%q.length;q[i].classList.add('on')},4800)});
$$('[data-stylist]').forEach(function(a){a.addEventListener('click',function(){setSel('#f-stylist',a.dataset.stylist)})});

/* ================= Bewertungs-Balken ================= */
var rb=$('.rbars');if(rb){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){rb.classList.add('in');o.disconnect()}},{threshold:.4}).observe(rb);if(noanim)rb.classList.add('in')}
$$('.wq').forEach(function(w){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){w.classList.add('in');o.disconnect()}},{threshold:.3}).observe(w)});

/* ================= Tage (Zeitzone Sydney) ================= */
var days=$('.days');if(days){var fmt=new Intl.DateTimeFormat('en-AU',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}),parts=fmt.formatToParts(new Date()),o={};parts.forEach(function(p){o[p.type]=p.value});
  var base=new Date(Date.UTC(+o.year,+o.month-1,+o.day,12));var WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var hh=+new Intl.DateTimeFormat('en-AU',{timeZone:TZ,hour:'2-digit',hour12:false}).format(new Date())%24,CL=[12,0,17,17,17,17,18],skip=hh>=CL[base.getUTCDay()]?1:0,seg=$('.seg');
  function thu(lbl){}
  var made=0;for(var k=skip;made<10&&k<30;k++){var d=new Date(base.getTime()+k*864e5);if(d.getUTCDay()===1)continue;made++;var b=D.createElement('button');b.type='button';b.className='day';b.setAttribute('role','radio');b.setAttribute('aria-checked',made===1?'true':'false');
    var lab=(k===0?'Today':k===1?'Tmrw':WD[d.getUTCDay()]);b.innerHTML=lab+'<b>'+d.getUTCDate()+'</b>'+MO[d.getUTCMonth()];b.dataset.v=WD[d.getUTCDay()]+', '+d.getUTCDate()+' '+MO[d.getUTCMonth()];
    b.addEventListener('click',function(){$$('.day').forEach(function(x){x.setAttribute('aria-checked','false')});this.setAttribute('aria-checked','true');$('#f-day').value=this.dataset.v;thu(this.dataset.v)});days.appendChild(b);if(made===1){$('#f-day').value=b.dataset.v;thu(b.dataset.v)}}}

/* ================= Formular ================= */
var bk=$('#bk');if(bk){bk.addEventListener('submit',function(e){e.preventDefault();
  var name=bk.elements.name.value.trim(),mob=bk.elements.mobile.value.trim();if(!name||!mob){(name?bk.elements.mobile:bk.elements.name).focus();return}
  function ok(){$('#danke').hidden=false}
  if(location.search.indexOf('test')>-1){ok();return}
  fetch('https://formsubmit.co/ajax/hello@verandafilms.com',{method:'POST',headers:{'Accept':'application/json'},body:new FormData(bk)}).then(function(r){if(!r.ok)throw 0;ok()}).catch(function(){
    location.href='mailto:hello@verandafilms.com?subject='+encodeURIComponent('Booking request · Antoine\'s Hairdressing Salon')+'&body='+encodeURIComponent(name+' · '+mob+' · '+bk.elements.service.value+' · '+$('#f-day').value)})})}
})();

/* ===== Antoine's: Spiegel-Licht über der Überschrift, Schere, Clips ===== */
(function(){var D=document,h1=D.querySelector('[data-fx~="x-mirror-light"]');if(h1){var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(fine){D.addEventListener('mousemove',function(e){var r=h1.getBoundingClientRect();h1.style.setProperty('--lx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%')},{passive:true})}
  else{var t0=performance.now();(function a(t){h1.style.setProperty('--lx',(50+45*Math.sin((t-t0)/2600)).toFixed(1)+'%');requestAnimationFrame(a)})(t0)}}
  var sc=D.querySelector('[data-fx~="x-comb-mark"]');if(sc){var snip=function(){sc.classList.remove('snip');void sc.offsetWidth;sc.classList.add('snip')};setTimeout(snip,900);addEventListener('scroll',function(){if(!sc.dataset.t){sc.dataset.t=1;snip();setTimeout(function(){sc.dataset.t=''},1600)}},{passive:true})}
})();

/* ===== Schicht für Schicht: das Tablett ===== */
(function(){var D=document,build=D.getElementById('tray');if(!build)return;
  var steps=[].slice.call(build.querySelectorAll('.step')),layers=[].slice.call(build.querySelectorAll('.layer')),dots=[].slice.call(build.querySelectorAll('.dots i')),
    word=D.getElementById('word'),cnt=D.getElementById('cnt'),cur=-1,t=0,noanim=D.documentElement.classList.contains('noanim');
  layers.forEach(function(l){l.loading='eager'});
  function set(i){if(i===cur)return;cur=i;
    steps.forEach(function(s,k){s.classList.toggle('on',k===i)});
    layers.forEach(function(l,k){l.classList.toggle('in',k<i)});
    dots.forEach(function(d,k){d.classList.toggle('on',k<i)});
    if(!build.style.getPropertyValue('--fx-bgc'))build.style.setProperty('--fx-bgc',steps[i].dataset.bg);
    cnt.textContent=i;word.classList.add('out');clearTimeout(t);
    t=setTimeout(function(){word.textContent=steps[i].dataset.word;word.classList.remove('out')},260)}
  function pick(){var best=0,d=1e9,m=innerHeight*.5;
    if(innerWidth<900)steps.forEach(function(s,k){if(s.getBoundingClientRect().top<innerHeight*.74)best=k});
    else steps.forEach(function(s,k){var r=s.getBoundingClientRect(),c=Math.abs((r.top+r.bottom)/2-m);if(c<d){d=c;best=k}});
    set(best)}
  if(noanim){steps.forEach(function(s){s.classList.add('on')});layers.forEach(function(l){l.classList.add('in')});cnt.textContent=layers.length;return}
  addEventListener('scroll',pick,{passive:true});addEventListener('resize',pick);pick();
  window.__stapel={go:function(i){if(innerWidth<900)scrollTo(0,steps[i].getBoundingClientRect().top+scrollY-innerHeight*.5);else steps[i].scrollIntoView({block:'center'})}};
})();
