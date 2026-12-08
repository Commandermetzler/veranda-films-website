(function(){
"use strict";
var TZ="Australia/Melbourne",RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
var HRS={0:null,1:[9,16],2:[9,21],3:[9,18],4:[9,21],5:[9,17],6:null};
function nowMel(){var p=new Intl.DateTimeFormat("en-AU",{timeZone:TZ,weekday:"short",hour:"numeric",hour12:false,year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date()),o={};p.forEach(function(x){o[x.type]=x.value});return o}
function io(el,fn,th){if(!("IntersectionObserver" in window)){fn();return}var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn();o.disconnect()}})},{threshold:th||.3});o.observe(el)}
var DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
/* x-zh-late: live late-night banner */
var late=document.querySelector('[data-fx~="x-zh-late"]');
if(late){var upd=function(){var n=nowMel(),d=DAYS.indexOf(n.weekday.slice(0,3)),h=+n.hour,t=late.querySelector(".late-t");
 if((d===2||d===4)&&h<21){late.classList.add("tonight");t.textContent="tonight — open until 9 pm. Book an after-work appointment."}
 else{late.classList.remove("tonight");t.textContent="Tuesday & Thursday until 9 pm"}};upd();setInterval(upd,60000)}
/* x-zh-ink: quote words ink in on scroll */
document.querySelectorAll('[data-fx~="x-zh-ink"]').forEach(function(q){var ws=q.textContent.split(/(\s+)/);q.textContent="";var spans=[];
 ws.forEach(function(w){if(/^\s+$/.test(w)){q.appendChild(document.createTextNode(w))}else{var s=document.createElement("span");s.className="w";s.textContent=w;q.appendChild(s);spans.push(s)}});
 if(RM){spans.forEach(function(s){s.classList.add("on")});return}
 var tick=function(){var r=q.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));var k=Math.round(p*spans.length);spans.forEach(function(s,i){s.classList.toggle("on",i<k)})};
 addEventListener("scroll",function(){requestAnimationFrame(tick)},{passive:true});tick()});
/* x-zh-names: stylist chips → their review */
document.querySelectorAll('[data-fx~="x-zh-names"]').forEach(function(box){var tp=box.querySelectorAll("template"),out=box.querySelector(".nq"),bs=box.querySelectorAll("button");
 function show(i){out.classList.add("out");setTimeout(function(){out.innerHTML="";out.appendChild(tp[i].content.cloneNode(true));out.classList.remove("out")},RM?0:280);bs.forEach(function(b,j){b.classList.toggle("on",i===j)})}
 bs.forEach(function(b,i){b.addEventListener("click",function(){show(i);auto=false})});var k=0,auto=true;show(0);
 setInterval(function(){if(!auto||RM)return;var r=box.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;k=(k+1)%bs.length;show(k)},5200)});
/* x-zh-comb: comb divider draws */
document.querySelectorAll('[data-fx~="x-zh-comb"]').forEach(function(c){var g=c.querySelector(".teeth"),ns="http://www.w3.org/2000/svg";
 for(var x=6;x<1200;x+=14){var l=document.createElementNS(ns,"line");l.setAttribute("x1",x);l.setAttribute("x2",x);l.setAttribute("y1",8);l.setAttribute("y2",x%42<14?34:26);l.style.transitionDelay=(x/1200*1.2).toFixed(2)+"s";g.appendChild(l)}
 io(c,function(){c.classList.add("on")},.5)});
/* x-zh-hue: colour play swatches */
document.querySelectorAll('[data-fx~="x-zh-hue"]').forEach(function(p){var img=p.querySelector(".play-img img"),bs=p.querySelectorAll(".sw button");
 bs.forEach(function(b){b.addEventListener("click",function(){bs.forEach(function(x){x.classList.toggle("on",x===b)});if(img)img.style.filter="hue-rotate("+b.dataset.h+"deg) saturate("+(b.dataset.h==="0"?1:1.1)+")";if(navigator.vibrate)navigator.vibrate(8)})})});
/* x-zh-bars: rating distribution grows */
document.querySelectorAll('[data-fx~="x-zh-bars"]').forEach(function(b){io(b,function(){b.classList.add("on")},.4)});
/* x-zh-mirror + x-zh-steam: CSS-driven, pause when off-screen */
document.querySelectorAll('[data-fx~="x-zh-mirror"],[data-fx~="x-zh-steam"]').forEach(function(el){if(!("IntersectionObserver" in window))return;new IntersectionObserver(function(es){es.forEach(function(e){el.style.animationPlayState=e.isIntersecting?"running":"paused"})}).observe(el)});
/* x-zh-dayline: next 10 open days in Sale */
document.querySelectorAll('[data-fx~="x-zh-dayline"]').forEach(function(box){var form=box.closest("form"),hid=form.querySelector('input[name=day]');
 var d=new Date(),n=0,fmt=new Intl.DateTimeFormat("en-AU",{timeZone:TZ,weekday:"short",day:"numeric",month:"short"}),wd=new Intl.DateTimeFormat("en-AU",{timeZone:TZ,weekday:"short"});
 for(var i=0;i<21&&n<10;i++){var t=new Date(d.getTime()+i*864e5),w=DAYS.indexOf(wd.format(t).slice(0,3));if(!HRS[w])continue;if(i===0&&+nowMel().hour>=HRS[w][1]-1)continue;
  var b=document.createElement("button");b.type="button";var parts=fmt.format(t);b.innerHTML=parts.split(" ")[0].replace(",","")+"<small>"+parts.split(" ").slice(1).join(" ")+(w===2||w===4?" · late":"")+"</small>";b.dataset.v=parts+(w===2||w===4?" (late night)":"");b.setAttribute("role","radio");
  b.addEventListener("click",function(){box.querySelectorAll("button").forEach(function(x){x.classList.remove("on");x.setAttribute("aria-checked","false")});this.classList.add("on");this.setAttribute("aria-checked","true");hid.value=this.dataset.v});box.appendChild(b);n++}});
/* mobile bar after hero */
var mb=document.querySelector(".mbar"),hero=document.querySelector(".hero");if(mb&&hero){var mt=function(){mb.classList.toggle("zh-on",hero.getBoundingClientRect().bottom<80)};addEventListener("scroll",mt,{passive:true});mt()}
/* form: FormSubmit ajax + mailto fallback; ?test only shows thanks */
var f=document.querySelector("form.bk");
if(f){f.addEventListener("submit",function(e){e.preventDefault();var ok=function(){f.classList.add("sent");if(window.FX&&FX.success)try{FX.success(f)}catch(_){}};
 if(/[?&]test/.test(location.search)){ok();return}var fd=new FormData(f);
 fetch("https://formsubmit.co/ajax/hello@verandafilms.com",{method:"POST",body:fd,headers:{Accept:"application/json"}}).then(function(r){if(!r.ok)throw 0;ok()}).catch(function(){var s=[];fd.forEach(function(v,k){if(k[0]!=="_")s.push(k+": "+v)});location.href="mailto:hello@verandafilms.com?subject="+encodeURIComponent("Booking request · Zienna Hair & Co")+"&body="+encodeURIComponent(s.join("\n"));ok()})})}
})();
