/* New Year greeting for mhanik.com: 10 seconds of fireworks, fanush (sky lanterns) and 2027 in lights, then the portfolio.
   Loaded only by the date check in index.html. The effects come from greetings-2027/greetings/index.html. */
(function(){
'use strict';
var DUR=10,FADE=.7,YEAR='2027',WISHES=['Growth','Family','Success','Friends','Health','Peace','Joy','Hope','Love','Learning'];
var root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(calm)DUR=4;
var TAU=Math.PI*2,R=Math.random,box,cv,cx,W,H,D,small,sky,start=0,now=0,last=0,over=false,held=[];
function rnd(a,b){return a+(b-a)*R()}
function layer(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}

/* ---------- Page ---------- */
var CSS='.ny-show{position:fixed;inset:0;z-index:2147483000;outline:0;overflow:hidden;background:#04050b;color:#fff;font-family:Sora,system-ui,sans-serif;transition:opacity '+FADE+'s ease}'+
'.ny-show.ny-out{opacity:0;pointer-events:none}'+
'.ny-show canvas{position:absolute;inset:0;width:100%;height:100%}'+
'.ny-top{position:absolute;inset:0 0 auto;display:flex;align-items:center;gap:10px;padding:clamp(14px,2.4vw,30px)}'+
'.ny-top img{width:48px;height:48px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #a99bff;margin-right:auto}'+
'.ny-top button{min-height:44px;padding:0 18px;border:1.5px solid #ffffff66;border-radius:999px;background:#0a0b16cc;color:#fff;font:600 14px Sora,system-ui,sans-serif;cursor:pointer}'+
'.ny-top button:hover{border-color:#fff}.ny-top button:focus-visible{outline:3px solid #fff;outline-offset:3px}'+
'.ny-words{position:absolute;left:0;right:0;top:54%;padding:0 18px;text-align:center}'+
'.ny-words p{margin:0;opacity:0;transform:translateY(22px);transition:opacity .7s,transform .8s cubic-bezier(.2,.8,.2,1);text-shadow:0 2px 26px #04050b,0 0 8px #04050b}'+
'.ny-words.on p{opacity:1;transform:none}.ny-words p+p{transition-delay:.3s}'+
'.ny-hello{font:800 clamp(30px,min(8.2vw,11vh),104px)/1.06 Unbounded,Sora,sans-serif;letter-spacing:-.035em;text-shadow:none!important}'+
'.ny-hello span{display:inline-block;padding:0 .05em .1em 0;background:linear-gradient(95deg,#7fe9ff,#a9b2ff 50%,#e0b0ff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 12px #04050b)}'+
'.ny-from{margin-top:10px!important;font-weight:600;font-size:clamp(17px,2vw,26px)}'+
'.ny-bar{position:absolute;left:0;bottom:0;height:4px;width:100%;transform:scaleX(0);transform-origin:0 50%;background:linear-gradient(90deg,#00e5ff,#7c8cff,#c77dff)}'+
'@media(prefers-reduced-motion:reduce){.ny-show,.ny-words p{transition:none}}';
function build(){
 var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 box=document.createElement('div');box.className='ny-show';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Happy New Year 2027 from Mehedi Hasan Anik');
 box.innerHTML='<canvas aria-hidden="true"></canvas><div class="ny-top"><img src="assets/photos/mhanik-professional-nav.png" alt=""><button type="button" class="ny-sound">Tap for sound</button><button type="button" class="ny-skip">Skip</button></div>'+
  '<div class="ny-words"><p class="ny-hello"><span>Happy New Year</span></p><p class="ny-from">from Mehedi Hasan Anik</p></div><i class="ny-bar"></i>';
 held=[].filter.call(document.body.children,function(e){return !e.inert&&!/^(SCRIPT|STYLE)$/.test(e.tagName)});held.forEach(function(e){e.inert=true});
 document.body.appendChild(box);cv=box.querySelector('canvas');cx=cv.getContext('2d');
 var skip=box.querySelector('.ny-skip'),snd=box.querySelector('.ny-sound');
 skip.onclick=finish;box.tabIndex=-1;box.focus({preventScroll:true});
 if(calm||!(window.AudioContext||window.webkitAudioContext))snd.hidden=true,snd.style.display='none';
 snd.onclick=function(e){e.stopPropagation();if(ac)muted=!muted;else sound();if(master)master.gain.value=muted?0:.8;snd.textContent=muted?'Sound on':'Mute'};
 // Browsers only allow sound after a tap, so any tap on the show turns it on
 cv.addEventListener('pointerdown',function(){if(!ac&&!calm)snd.click()});
 addEventListener('keydown',esc);addEventListener('resize',size)}
function esc(e){if(e.key==='Escape')finish()}
function finish(){
 if(over)return;over=true;
 try{sessionStorage.setItem('ny2027','1')}catch(e){}
 held.forEach(function(e){e.inert=false});root.classList.remove('ny');
 if(master)master.gain.setTargetAtTime(0,ac.currentTime,.2);
 removeEventListener('keydown',esc);box.classList.add('ny-out');
 setTimeout(function(){removeEventListener('resize',size);box.remove();cv=null;if(ac)ac.close()},calm?0:FADE*1000)}

/* ---------- Sound: every bang is generated here, no audio files ---------- */
var ac,master,noise,crack,muted=false;
function sound(){
 try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 var sr=ac.sampleRate,i,d,k;
 noise=ac.createBuffer(1,sr*2,sr);d=noise.getChannelData(0);for(i=0;i<d.length;i++)d[i]=R()*2-1;
 crack=ac.createBuffer(1,sr*1.6|0,sr);d=crack.getChannelData(0);
 for(k=0;k<150;k++){var at=Math.pow(R(),.8)*1.45*sr|0,am=rnd(.2,1)*(1-at/d.length);for(i=0;i<260&&at+i<d.length;i++)d[at+i]+=(R()*2-1)*am*Math.exp(-i/38)}
 var c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=6;master=ac.createGain();master.gain.value=.8;master.connect(c);c.connect(ac.destination)}
function hiss(at,len,type,f0,f1,vol,buf){
 var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf||noise;
 f.type=type;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 s.connect(f);f.connect(g);g.connect(master);s.start(at,buf?0:R());s.stop(at+len+.05)}
function boom(s,crackly){
 if(!ac||ac.state!=='running'||muted||over)return;
 var at=ac.currentTime+rnd(.05,.2),o=ac.createOscillator(),g=ac.createGain();
 o.frequency.setValueAtTime(rnd(105,140)/s,at);o.frequency.exponentialRampToValueAtTime(34,at+.42);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.8*s,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+.75);
 o.connect(g);g.connect(master);o.start(at);o.stop(at+.8);
 hiss(at,rnd(.8,1.3)*s,'lowpass',rnd(1500,2600),110,.55*s);if(crackly)hiss(at+.45,1.5,'highpass',2600,4200,.3,crack)}

/* ---------- Fireworks ---------- */
var COL=['#ffffff','#8fa2ff','#5570ff','#a97bff','#ff7ad9','#ffc45e','#ff6a4d','#5fe3b4'],parts=[],rockets=[],glows=[],nextRocket=.05,salvo=0,LV=4;
function sprite(c,s){var a=layer(s,s),g=a.getContext('2d'),r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,c);r.addColorStop(.25,c+'88');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,s,s);return a}
var GL=COL.map(function(c){return sprite(c,128)});
function part(x,y,vx,vy,life,c,k,g,w,o){if(parts.length<(small?1500:3600))parts.push({x:x,y:y,h:[x,y],ht:0,vx:vx,vy:vy,l:life,m:life,c:c,k:k,g:g,w:w||1,tw:o&&o.tw||0,pop:o&&o.pop||0})}
function launch(big,x,wait){x=x===undefined?W*rnd(.06,.94):x;rockets.push({x:x,sx:rnd(-.05,.05)*W,ty:H*rnd(.08,.42),t:-(wait||0),len:rnd(.6,.9),c:1+R()*7|0,big:big,h:[x,H]})}
function explode(r,x,y){
 var s=Math.min(1.15,Math.max(.6,Math.min(W,H*1.5)/1150))*r.big,ty=['peony','peony','chrys','willow','ring','crackle','double'][R()*7|0],c=r.c,c2=1+R()*7|0,n=small?64:120,i,a;
 function ball(n,v,f){for(i=0;i<n;i++){a=R()*TAU;var z=R()*2-1,q=Math.sqrt(1-z*z)*v*rnd(.9,1.04)*s;f(Math.cos(a)*q,Math.sin(a)*q,i)}}
 if(ty==='chrys')ball(n*.8|0,480,function(vx,vy){part(x,y,vx,vy,rnd(1.4,1.9),c,2.2,85,1.35)});
 else if(ty==='willow')ball(n*.75|0,330,function(vx,vy){part(x,y,vx,vy-40,rnd(1.9,2.6),5,1.7,125,1.2,{tw:.35})});
 else if(ty==='ring'){var tilt=rnd(.3,1),rot=R()*3;for(i=0;i<n*.55;i++){a=i/(n*.55)*TAU;var ex=Math.cos(a)*400*s,ey=Math.sin(a)*400*s*tilt;part(x,y,ex*Math.cos(rot)-ey*Math.sin(rot),ex*Math.sin(rot)+ey*Math.cos(rot),1.4,c,2.1,55,1.3)}ball(n*.4|0,170,function(vx,vy){part(x,y,vx,vy,1.1,c2,2,50)})}
 else if(ty==='crackle')ball(n*.7|0,390,function(vx,vy){part(x,y,vx,vy,rnd(1,1.5),5,2.2,80,1,{pop:1})});
 else{ball(n,430,function(vx,vy,i){part(x,y,vx,vy,rnd(1,1.6),i%9?c:0,2.3,70)});if(ty==='double')ball(n*.5|0,210,function(vx,vy){part(x,y,vx,vy,rnd(1,1.5),c2,2.1,60)})}
 glows.push({x:x,y:y,c:c,t:0,s:s});boom(Math.min(1.2,.95*r.big),ty==='crackle'||ty==='willow')}
function fireworks(dt){
 cx.lineCap='round';cx.lineJoin='round';
 glows=glows.filter(function(g){g.t+=dt;var a=Math.max(0,1-g.t/.9),z=Math.min(W,900)*g.s*1.15;if(!a)return false;cx.globalAlpha=.2*a*a;cx.drawImage(GL[g.c],g.x-z/2,g.y-z/2,z,z);
  if(g.t<.22){cx.globalAlpha=.7*(1-g.t/.22);z=190*g.s;cx.drawImage(GL[0],g.x-z/2,g.y-z/2,z,z)}return true});
 rockets=rockets.filter(function(r){r.t+=dt/r.len;if(r.t<0)return true;var u=Math.min(1,r.t),e=1-Math.pow(1-u,2.1),x=r.x+r.sx*e,y=H+(r.ty-H)*e;
  r.h.push(x,y);if(r.h.length>16)r.h.splice(0,2);cx.strokeStyle='#ffdca0';cx.globalAlpha=.8;cx.lineWidth=2;cx.beginPath();cx.moveTo(r.h[0],r.h[1]);for(var i=2;i<r.h.length;i+=2)cx.lineTo(r.h[i],r.h[i+1]);cx.stroke();
  if(u>=1){explode(r,x,y);return false}return true});
 var paths={},add=[];
 parts=parts.filter(function(p){
  p.l-=dt;if(p.l<=0){if(p.pop)for(var i=0;i<3;i++)add.push([p.x,p.y]);return false}
  var f=Math.exp(-p.k*dt);p.vx*=f;p.vy=p.vy*f+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  p.ht+=dt;if(p.ht>.036){p.ht=0;p.h.push(p.x,p.y);if(p.h.length>20)p.h.splice(0,2)}
  if(p.tw&&p.l<p.m*.55&&R()<p.tw)return true;
  var k=(p.m-p.l<.1?0:p.c)+'|'+Math.ceil(Math.min(1,p.l/p.m*1.5)*LV)+'|'+p.w;(paths[k]||(paths[k]=[])).push(p);return true});
 for(var k in paths){var q=k.split('|'),L=paths[k];cx.strokeStyle=COL[q[0]];
  cx.globalAlpha=q[1]/LV*.38;cx.lineWidth=1.5*q[2];cx.beginPath();L.forEach(function(p){var h=p.h,n=h.length;cx.moveTo(h[0],h[1]);for(var i=2;i<n-2;i+=2)cx.lineTo(h[i],h[i+1])});cx.stroke();
  cx.globalAlpha=q[1]/LV;cx.lineWidth=2.1*q[2]*(small?.85:1);cx.beginPath();L.forEach(function(p){var h=p.h,i=Math.max(0,h.length-4);cx.moveTo(h[i],h[i+1]);cx.lineTo(p.x+.1,p.y+.1)});cx.stroke()}
 add.forEach(function(a){part(a[0],a[1],rnd(-90,90),rnd(-90,90),rnd(.12,.4),0,2,30,.9,{tw:.4})})}
function schedule(){
 var end=DUR-FADE-.6;if(now>end)return;
 if(salvo<4&&now>[.05,3,5.2,7][salvo]){var n=(small?4:6)+(salvo===3?3:0);for(var i=0;i<n;i++)launch(salvo===3?1.15:1,W*(.07+.86*i/(n-1)),i*.12);salvo++}
 if(now>nextRocket){launch(rnd(.8,1.1));nextRocket=now+rnd(.16,.38)/(small?.7:1)}}

/* ---------- Fanush ---------- */
var FAN=[['#fff3c4','#ffb13d','#e8571f'],['#fff0c0','#ffc457','#f0862a'],['#ffe3c0','#ff8a4a','#c92f2a'],['#fff1d6','#ffa6b8','#d1478c'],['#f4f0ff','#b9a5ff','#6a4bf0']].map(function(c){
 var a=layer(240,300),g=a.getContext('2d'),r=g.createRadialGradient(120,170,10,120,160,120);
 r.addColorStop(0,c[1]+'77');r.addColorStop(.5,c[1]+'26');r.addColorStop(1,c[1]+'00');g.fillStyle=r;g.fillRect(0,0,240,300);
 function shape(){g.beginPath();g.moveTo(88,226);g.bezierCurveTo(78,180,60,140,62,104);g.bezierCurveTo(64,64,92,54,120,54);g.bezierCurveTo(148,54,176,64,178,104);g.bezierCurveTo(180,140,162,180,152,226);g.closePath()}
 shape();r=g.createLinearGradient(0,54,0,226);r.addColorStop(0,c[2]);r.addColorStop(.5,c[1]);r.addColorStop(1,c[0]);g.fillStyle=r;g.fill();
 g.save();shape();g.clip();r=g.createRadialGradient(120,216,6,120,200,92);r.addColorStop(0,'#fffef2');r.addColorStop(.45,c[0]+'bb');r.addColorStop(1,c[0]+'00');g.fillStyle=r;g.fillRect(50,50,140,180);
 r=g.createLinearGradient(60,0,180,0);r.addColorStop(0,'#3a0a1477');r.addColorStop(.22,'#3a0a1400');r.addColorStop(.78,'#3a0a1400');r.addColorStop(1,'#3a0a1477');g.fillStyle=r;g.fillRect(50,50,140,180);g.restore();
 g.fillStyle='#4a1a10';g.beginPath();g.ellipse(120,226,32,6.5,0,0,TAU);g.fill();g.fillStyle='#fff6c8';g.beginPath();g.ellipse(120,225,17,4.5,0,0,TAU);g.fill();return a});
var fan=[],nextFan=0,tags=[],sent=0;
function tag(word,i){
 var fs=small?13:16,lw=small?50:62,m=layer(1,1).getContext('2d'),S=D;m.font='700 '+fs+'px Sora,sans-serif';
 var bw=Math.ceil(m.measureText(word).width)+22,bh=fs+13,w=Math.max(bw,lw)+6,y=lw*1.2,h=y+bh+2,c=layer(w*S,h*S),g=c.getContext('2d');g.scale(S,S);
 g.drawImage(FAN[i%5],w/2-lw*.65,-lw*.2,lw*1.3,lw*1.625);
 var x=(w-bw)/2,r=9,gr=g.createLinearGradient(x,0,x+bw,0);gr.addColorStop(0,'#1f3bff');gr.addColorStop(1,'#8448ee');
 g.beginPath();g.moveTo(x+r,y);g.arcTo(x+bw,y,x+bw,y+bh,r);g.arcTo(x+bw,y+bh,x,y+bh,r);g.arcTo(x,y+bh,x,y,r);g.arcTo(x,y,x+bw,y,r);g.closePath();g.fillStyle=gr;g.fill();
 g.font='700 '+fs+'px Sora,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(word,w/2,y+bh/2+1);return {c:c,w:w,h:h}}
function lantern(){
 var z=Math.pow(R(),1.6),w=(small?28:36)+z*(small?62:104);
 fan.push({x:rnd(0,1)*W,y:H+w*.8,z:z,w:w,h:w*1.25,v:H*rnd(.13,.2)*(1+z*.6),img:FAN[R()*5|0],p:R()*TAU,f:rnd(.35,.8),a:0})}
function wish(){
 var n=small?4:Math.min(WISHES.length,8),s=tags[sent%tags.length],slot=(sent*(small?3:5)+1)%n;
 var x=W*(slot+.5)/n+rnd(-.02,.02)*W;sent++;
 fan.push({x:Math.max(s.w/2+4,Math.min(W-s.w/2-4,x)),y:H+s.h/2,z:.8,w:s.w,h:s.h,v:H*rnd(.17,.21),img:s.c,p:R()*TAU,f:rnd(.35,.6),a:0,word:1})}
var nextWish=.5;
function lanterns(dt){
 if(now>nextFan&&fan.length<(small?26:54)){lantern();nextFan=now+rnd(.08,.2)}
 if(tags.length&&now>nextWish&&now<DUR-3){wish();nextWish=now+(small?.85:.5)}
 fan=fan.filter(function(l){l.y-=l.v*dt;l.x+=Math.sin(now*l.f+l.p)*9*dt;l.a=Math.min(1,l.a+dt*1.8);return l.y>-l.h});
 fan.sort(function(a,b){return a.z-b.z})}
function drawLanterns(near){
 fan.forEach(function(l){if((l.z>.3)!==near)return;
  // Lanterns dim while they pass behind the year and the greeting
  var al=l.a*(.9+.08*Math.sin(now*7*l.f+l.p))*(l.word?1:.6+.4*l.z);
  if(now>1)zones.forEach(function(b){var dx=Math.max(0,Math.abs(l.x-b.x)-(b.w+l.w*.8)/2),dy=Math.max(0,Math.abs(l.y-b.y)-(b.h+l.h*.7)/2),d=Math.min(1,Math.hypot(dx,dy)/60);al*=.16+.84*d});
  cx.save();cx.globalAlpha=al;cx.translate(l.x,l.y);cx.rotate(Math.sin(now*l.f*1.3+l.p)*.06);cx.drawImage(l.img,-l.w/2,-l.h/2,l.w,l.h);cx.restore()})}

/* ---------- Points of light: stars that gather into the year ---------- */
var lights=[],zones=[],gathered=false,face=null,LS=['#ffffff','#7fe9ff','#9fb0ff','#c99bff'].map(function(c){var s=sprite(c,32),g=s.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(16,16,3,0,TAU);g.fill();return s});
function star(l){l.tx=l.d*W;l.ty=H*.8*l.e;l.ta=.1+.45*l.d*l.e+.1;l.s=.42;l.c=l.p>4?2:0;l.txt=false}
function gather(){
 gathered=true;var w=Math.min(W*(small?.9:.66),1060)|0,h=Math.min(H*.32,w*.42)|0,x0=(W-w)/2|0,y0=(H*.5-h-(small?6:0))|0,o=layer(w,h),g=o.getContext('2d',{willReadFrequently:true}),N=lights.length;
 var F='px Unbounded,Sora,sans-serif';g.font='800 100'+F;var fs=Math.min(w*.98/g.measureText(YEAR).width*100,h*1.28);
 g.font='800 '+fs+F;g.textAlign='center';g.textBaseline='middle';g.fillText(YEAR,w/2,h/2+fs*.03);
 var px=g.getImageData(0,0,w,h).data;
 // The same digits as a soft fill, so the year reads clearly between the lights
 var fg=g.createLinearGradient(w*.05,0,w*.95,0);fg.addColorStop(0,'#38c8f0');fg.addColorStop(.5,'#6d7dff');fg.addColorStop(1,'#b07cff');
 g.globalCompositeOperation='source-in';g.fillStyle=fg;g.fillRect(0,0,w,h);face={c:o,x:x0,y:y0};
 var n=0,q,P=[];for(q=3;q<px.length;q+=4)if(px[q]>128)n++;
 var st=Math.max(3,Math.sqrt(n/(N*.94)));for(var y=st/2;y<h;y+=st)for(var x=st/2;x<w;x+=st)if(px[((y|0)*w+(x|0))*4+3]>128)P.push([x+x0,y+y0,x/w]);
 for(var i=P.length-1;i>0;i--){var j=R()*(i+1)|0,t=P[i];P[i]=P[j];P[j]=t}
 lights.forEach(function(l,i){if(i<P.length){l.tx=P[i][0];l.ty=P[i][1];l.ta=1;l.txt=true;l.s=Math.min(1.7,Math.max(.62,st/6.6));l.c=P[i][2]<.34?1:P[i][2]<.68?2:3}else star(l)});
 var b=box.querySelector('.ny-words'),r=document.createRange();r.selectNodeContents(b.firstChild);var tw=Math.min(W,r.getBoundingClientRect().width||W*.7);
 zones=[{x:W/2,y:y0+h/2,w:Math.min(w,fs*2.9),h:h*.8},{x:W/2,y:b.offsetTop+b.offsetHeight/2,w:tw,h:b.offsetHeight}]}
function moveLights(dt){lights.forEach(function(l){var e=calm?1:1-Math.exp(-dt*(2.6+3.4*l.d));l.x+=(l.tx-l.x)*e;l.y+=(l.ty+(l.txt&&!calm?Math.sin(now*1.1+l.p)*.7:0)-l.y)*e;l.a+=(l.ta-l.a)*e})}

/* ---------- City and drawing ---------- */
var city=[];
function buildCity(){
 city=[0,1].map(function(n){var h=H*.22,c=layer(W*D,h*D),g=c.getContext('2d'),x=-10;g.scale(D,D);
  while(x<W+10){var w=rnd(small?20:34,small?46:84),t=h*(n?rnd(.16,.42):rnd(.36,.86)),y=h-t;
   g.fillStyle=n?'#02030a':'#0a0d22';g.fillRect(x,y,w+1,t+2);if(R()<.35)g.fillRect(x+w*.3,y-h*.05,w*.4,h*.06);
   for(var yy=y+8;yy<h-3;yy+=n?11:9)for(var xx=x+5;xx<x+w-5;xx+=n?9:8)if(R()<.19){g.fillStyle=R()<.7?'rgba(255,200,120,'+rnd(.25,n?.8:.5)+')':'rgba(143,162,255,'+rnd(.25,.6)+')';g.fillRect(xx,yy,n?3:2.4,n?4:3)}
   x+=w+(R()<.15?rnd(2,14):0)}return c})}
function size(){
 if(!cv)return;W=box.clientWidth;H=box.clientHeight;small=W<720;D=Math.min(devicePixelRatio||1,small?2:1.5);cv.width=W*D;cv.height=H*D;
 sky=cx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#04050b');sky.addColorStop(.55,'#070a1e');sky.addColorStop(.84,'#121a55');sky.addColorStop(1,'#2a1f6b');
 if(!lights.length)for(var i=0;i<(small?620:1200);i++)lights.push({p:R()*TAU,d:R(),e:R(),a:0});
 buildCity();tags=WISHES.map(tag);
 if(gathered)gather();else lights.forEach(function(l){star(l);l.x=l.tx;l.y=l.ty})
 if(calm)still()}
function draw(dt){
 cx.setTransform(D,0,0,D,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle=sky;cx.fillRect(0,0,W,H);
 cx.globalCompositeOperation='lighter';fireworks(dt);
 // A soft shade behind the year keeps it readable over the bursts
 if(gathered&&zones[0]){cx.globalCompositeOperation='source-over';var z=zones[0],k=Math.min(1,(now-1)/1.2)*.55,s=cx.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,'rgba(4,5,11,'+k+')');s.addColorStop(.6,'rgba(4,5,11,'+k*.7+')');s.addColorStop(1,'rgba(4,5,11,0)');
  cx.save();cx.globalAlpha=1;cx.translate(z.x,z.y+z.h*.4);cx.scale(z.w*.72,z.h*1.5);cx.fillStyle=s;cx.beginPath();cx.arc(0,0,1,0,TAU);cx.fill();cx.restore();cx.globalCompositeOperation='lighter'}
 if(face){cx.globalAlpha=.5*(calm?1:Math.max(0,Math.min(1,(now-1.7)/.7)));cx.drawImage(face.c,face.x,face.y)}
 lights.forEach(function(l){var z=14*l.s;cx.globalAlpha=l.a*(calm?1:.8+.2*Math.sin(now*2.4+l.p));cx.drawImage(LS[l.c],l.x-z/2,l.y-z/2,z,z)});
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;var h=H*.22;
 cx.drawImage(city[0],0,H-h,W,h);drawLanterns(false);cx.globalAlpha=1;cx.drawImage(city[1],0,H-h,W,h);drawLanterns(true)}
function still(){now=5;gather();moveLights(1);fan=[];for(var i=0;i<(small?12:24);i++){lantern();fan[i].y=H*rnd(.05,.95);fan[i].a=1}draw(0)}
function frame(ms){
 if(!cv)return;if(!start){start=last=ms}
 var dt=Math.min(.05,(ms-last)/1000);last=ms;now=(ms-start)/1000;
 if(!gathered&&now>.9)gather();
 if(now>1.5)box.querySelector('.ny-words').classList.add('on');
 schedule();lanterns(dt);moveLights(dt);draw(dt);
 box.querySelector('.ny-bar').style.transform='scaleX('+Math.min(1,now/(DUR-FADE))+')';
 requestAnimationFrame(frame)}
function play(){
 root.classList.add('ny');build();size();setTimeout(finish,(DUR-(calm?0:FADE))*1000);
 if(calm){box.querySelector('.ny-words').classList.add('on');box.querySelector('.ny-bar').style.display='none'}else requestAnimationFrame(frame)}
function ready(){
 // Wait for the tab to be on screen and, briefly, for the heading font
 if(document.hidden){document.addEventListener('visibilitychange',ready,{once:true});return}
 var go=function(){if(!box)try{play()}catch(e){root.classList.remove('ny');held.forEach(function(x){x.inert=false});if(box)box.remove();cv=null;throw e}};
 if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 40px Unbounded'),document.fonts.load('700 16px Sora')]).then(go,go);
 setTimeout(go,900)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
