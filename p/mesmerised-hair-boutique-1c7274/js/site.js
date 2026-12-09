(function(){
"use strict";
var D=document,H=D.documentElement,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
var desk=H.classList.contains('desk'),noanim=H.classList.contains('noanim');
var TZ='Australia/Perth';

/* Kopfzeile wird deckend */
var top=$('.top');function head(){top.classList.toggle('solid',scrollY>40||!desk)}addEventListener('scroll',head,{passive:true});head();

/* Farbe: Ausgangston -> Zielton */
function hex(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){a=hex(a);b=hex(b);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}
var FROM='#7a7f7c',TO='#2f5d50',picked=false;
function setTon(c,hell){H.style.setProperty('--ton',c);if(hell)H.style.setProperty('--hell',hell)}
setTon(FROM);

/* ================= STORY-SCROLL (Desktop) ================= */
var story=$('#story'),canvas=$('.st-canvas'),hold=$('.st-hold'),marks=$$('.st-mark'),cnt=$('.st-count b'),prog=$('.st-prog'),load=$('.st-load');
var SEQ=window.__SEQ||[{n:60},{n:60},{n:60},{n:60}];
var vids=[],ready=[],cur=0,want=0,scene=-1,lastP=0;
var KEY=['media/k1-1920.webp','media/k2-1920.webp','media/k3-1920.webp','media/k4-1920.webp'];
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
  var going=p>0.02;story.classList.toggle('going',going);canvas.style.opacity=going?1:0;
  H.style.setProperty('--veil',going?0:1);
  if(!picked)setTon(mix(FROM,TO,Math.min(1,p*1.15)));
  if(prog)prog.style.setProperty('--sp',p.toFixed(3));
  var q=(p-0.04)/0.93;q=Math.min(0.9999,Math.max(0,q));var si=Math.floor(q*4),sp=q*4-si;
  if(p<0.04){si=0;sp=0}
  // Text
  var txt=-1;if(p>=0.04){txt=sp>=0.22?si:(sp<0.18&&si>0?si-1:-1)}
  marks.forEach(function(m){m.classList.toggle('on',+m.dataset.scene===txt)});
  if(cnt&&txt>=0)cnt.textContent=txt+1;
  // Film
  var n=SEQ[si].n,f=sp<0.4?Math.round(sp/0.4*(n-1)):n-1;
  if(p<0.04)f=0;
  var v=vids[si];
  if(!ready[si]){loadScene(si);load&&load.classList.add('on')}else{load&&load.classList.remove('on');
    smoothF+=(f-smoothF)*0.16;if(Math.abs(f-smoothF)<0.5)smoothF=f;var tgt=(Math.round(smoothF)+0.5)/16;
    if(force||Math.abs(v.currentTime-tgt)>0.03){try{v.currentTime=tgt}catch(e){}}}
  // scharfes Standbild im Halt
  var h=(p>=0.04&&sp>=0.4)?si:(sp<0.05&&si>0&&p>=0.04?si-1:-1);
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
  v.addEventListener('ended',function(){c.classList.add('done')});
  b.addEventListener('click',function(){c.classList.remove('done');v.currentTime=0;v.play()});
});

/* ================= Farbfächer ================= */
var SERV={'l-curls':'Curly hair cut & care','l-colour':'Colour','l-blowout':'Blow-dry','l-cut':'Cut'};
var curLook='l-curls';
$$('.sw').forEach(function(b,i){if(i===0)b.classList.add('on');b.addEventListener('click',function(){
  picked=true;curLook=b.dataset.look;setTon(b.dataset.ton,b.dataset.hell);
  $$('.sw').forEach(function(x){x.classList.toggle('on',x===b)});
  $$('.look,.lt').forEach(function(x){x.classList.toggle('on',x.dataset.look===curLook)});
  if(navigator.vibrate)navigator.vibrate(8);
})});
var lb=$('#lookbook');lb&&lb.addEventListener('click',function(){setSel('#f-service',SERV[curLook])});
function setSel(s,val){var el=$(s);if(!el)return;$$('option',el).forEach(function(o){if(o.textContent===val||o.value===val)el.value=o.value||o.textContent});el.dispatchEvent(new Event('change'))}

/* ================= Stil-Finder ================= */
var fd=$('.fd');if(fd){var qs=$$('.fd-q',fd),dots=$$('.fd-dots i',fd),res=$('.fd-res',fd);dots[0]&&dots[0].classList.add('on');
  var R={colour:['Colour (with a cut, if you like)','Fresh colour placed by hand. Mention the shade you have in mind when you book.','Colour & cut','Hair type: not sure'],
         curls:['Curly hair cut & care','Gentle detangling, a cut for the curl and a finish with shine.','Curly hair cut & care','Curly'],
         cut:['A fresh cut','Clean shape, easy to wear. Add a blow-dry to leave styled.','Cut & blow-dry','Hair type: not sure'],
         blow:['Blow-dry','Smooth roots and soft, bouncy ends for a day or a night out.','Blow-dry','Hair type: not sure']};
  var M={'5':'Mention you have five minutes in the morning.','15':'Mention your 15-minute mornings.','love':'Ask for tips to recreate it at home.'};
  fd.addEventListener('change',function(e){var f=e.target.closest('.fd-q');if(!f)return;var i=+f.dataset.q;f.classList.add('done');
    if(i<2){qs[i].classList.remove('on');qs[i+1].classList.add('on');if(desk)qs[i].classList.add('on');dots.forEach(function(d,k){d.classList.toggle('on',k===i+1)})}
    var want=(fd.querySelector('[name=want]:checked')||{}).value,len=(fd.querySelector('[name=len]:checked')||{}).value,morn=(fd.querySelector('[name=morn]:checked')||{}).value;
    if(want){var r=R[want];$('.fd-t',res).textContent=r[0];$('.fd-s',res).textContent=r[1]+(len==='curly'&&want!=='curls'?' Tell the team your hair is curly.':'')+(morn?' '+M[morn]:'');res.classList.toggle('ok',!!morn);res.dataset.s=(len==='kid'?"Kids' cut":r[2]);res.dataset.p=(len==='curly'?'Curly':r[3]);if(len==='kid'){$('.fd-t',res).textContent="A kids' cut";$('.fd-s',res).textContent='Parents write that the team always does an excellent job with their kids\' hair.'}}
  });
  qs.forEach(function(x){x.classList.add('done')});if(!desk){qs.forEach(function(x,k){x.classList.toggle('on',k===0)})}else qs.forEach(function(x){x.classList.add('on')});
  var ch=fd.querySelector('[name=morn]:checked');if(ch)ch.dispatchEvent(new Event('change',{bubbles:true}));
  $('.fd-go',fd).addEventListener('click',function(){setSel('#f-service',res.dataset.s);setSel('#f-hair',res.dataset.p)});
}

/* ================= Werkzeug-Leiste ================= */
$$('.tool').forEach(function(t){function on(){$$('.tool').forEach(function(x){x.classList.toggle('on',x===t)});$$('.tp').forEach(function(x){x.classList.toggle('on',x.dataset.i===t.dataset.i)})}
  t.addEventListener('click',on);if(desk)t.addEventListener('mouseenter',on)});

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
  var hh=+new Intl.DateTimeFormat('en-AU',{timeZone:TZ,hour:'2-digit',hour12:false}).format(new Date())%24,CL=[0,0,17,19,18,18,13],skip=hh>=CL[base.getUTCDay()]?1:0,seg=$('.seg');
  function thu(lbl){var isT=/^Wed/.test(lbl);seg.classList.toggle('thu',isT);if(!isT){var r=seg.querySelector('.thu input');if(r.checked)seg.querySelector('input').checked=true}}
  var made=0;for(var k=skip;made<10&&k<30;k++){var d=new Date(base.getTime()+k*864e5);if(d.getUTCDay()<2)continue;made++;var b=D.createElement('button');b.type='button';b.className='day';b.setAttribute('role','radio');b.setAttribute('aria-checked',made===1?'true':'false');
    var lab=(k===0?'Today':k===1?'Tmrw':WD[d.getUTCDay()]);b.innerHTML=lab+'<b>'+d.getUTCDate()+'</b>'+MO[d.getUTCMonth()];b.dataset.v=WD[d.getUTCDay()]+', '+d.getUTCDate()+' '+MO[d.getUTCMonth()];
    b.addEventListener('click',function(){$$('.day').forEach(function(x){x.setAttribute('aria-checked','false')});this.setAttribute('aria-checked','true');$('#f-day').value=this.dataset.v;thu(this.dataset.v)});days.appendChild(b);if(made===1){$('#f-day').value=b.dataset.v;thu(b.dataset.v)}}}

/* ================= Formular ================= */
var bk=$('#bk');if(bk){bk.addEventListener('submit',function(e){e.preventDefault();
  var name=bk.elements.name.value.trim(),mob=bk.elements.mobile.value.trim();if(!name||!mob){(name?bk.elements.mobile:bk.elements.name).focus();return}
  function ok(){$('#danke').hidden=false}
  if(location.search.indexOf('test')>-1){ok();return}
  fetch('https://formsubmit.co/ajax/hello@verandafilms.com',{method:'POST',headers:{'Accept':'application/json'},body:new FormData(bk)}).then(function(r){if(!r.ok)throw 0;ok()}).catch(function(){
    location.href='mailto:hello@verandafilms.com?subject='+encodeURIComponent('Booking request · Mesmerised Hair Boutique')+'&body='+encodeURIComponent(name+' · '+mob+' · '+bk.elements.service.value+' · '+$('#f-day').value)})})}
})();
