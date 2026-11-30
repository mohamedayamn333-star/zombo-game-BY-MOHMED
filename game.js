(function(){
var T=32,R=11,L=140,W=640,H=352,c=document.getElementById('c'),g=c.getContext('2d');
var $=function(i){return document.getElementById(i)};
var map,lv=1,seed=1,sScore=0,bl=[],cd=0,coins,zs,p,cam,score,coinN,lives,ammo,run,keys={},last=0,t=0;
var SND={},muted=false;
['start','kill','win','lose','music'].forEach(function(n){var a=new Audio('sounds/'+n+'.mp3');a.preload='auto';SND[n]=a});
SND.music.loop=true;SND.music.volume=.35;
function safePlay(a){try{var r=a.play();if(r&&r.catch)r.catch(function(){})}catch(e){}}
function play(n){if(muted||!SND[n])return;var a=SND[n].cloneNode();safePlay(a)}
function music(){if(!muted)safePlay(SND.music)}
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function build(){
var i,x=8,cl=['','#6a8f4a','#4f7a8f','#9c4a5a','#6b3a8f','#c4455a'];
seed=lv*7919+13;for(i=0;i<6;i++)rnd();
L=64+lv*9;map=new Uint8Array(L*R);coins=[];zs=[];
function ground(a,b){for(var j=a;j<b;j++){map[j*R+9]=1;map[j*R+10]=1}}
function zom(col,row){var hp=1+(rnd()<(lv-3)*.05?1:0)+(lv>=12&&rnd()<.35?1:0)+(lv>=20&&rnd()<.4?1:0)+(lv>=26&&rnd()<.5?1:0);zs.push({x:col*T,y:row*T-30,w:24,h:30,dir:rnd()<.5?-1:1,dead:0,hp:hp,m:hp,c:cl[hp],sp:(34+lv*5)*(.8+rnd()*.5)})}
ground(0,8);
while(x<L-24){
var len=Math.max(4,10+Math.floor(rnd()*6)-Math.floor(lv*.55));
ground(x,x+len);
for(i=2;i<len-1;i+=2)if(rnd()<.5)coins.push({x:(x+i)*T+16,y:8*T+16});
if(rnd()<.65-lv*.015&&len>=6){var pl=2+Math.floor(rnd()*3),pc=x+1+Math.floor(rnd()*(len-pl-1));
for(i=0;i<pl;i++){map[(pc+i)*R+6]=1;coins.push({x:(pc+i)*T+16,y:5*T+16})}
if(rnd()<.35+lv*.03)zom(pc,6)}
// زيادة عدد الزومبي في كل أرضية
var n=1+(rnd()<.65+lv*.03?1:0)+(lv>=4&&rnd()<.55?1:0)+(lv>=10&&rnd()<.6?1:0)+(lv>=18&&rnd()<.7?1:0)+(lv>=25&&rnd()<.85?1:0);
for(i=0;i<n;i++)zom(x+1+Math.floor(rnd()*(len-2)),9);
x+=len;
var gw=2+Math.floor(rnd()*(1+Math.min(2,Math.floor(lv/7))));
for(i=0;i<gw;i++)coins.push({x:(x+i)*T+16,y:6*T+16-Math.sin((i+.5)/gw*3.14)*32});
x+=gw}
ground(x,L)}
function reset(){build();bl=[];cd=0;p={x:64,y:200,w:22,h:30,vx:0,vy:0,on:false,f:1,inv:0,sx:64,sy:200,jh:0};cam=0;score=sScore;coinN=0;lives=3;ammo=5;hud()}
function hud(){$('sc').textContent='النقاط: '+score;$('lv').textContent='المرحلة '+lv+'/30';$('am').textContent='🔫 '+ammo;$('co').textContent='🪙 '+coinN;$('li').textContent=Array(Math.max(lives,0)+1).join('♥')}
function solid(cx,cy){if(cx<0)return true;if(cx>=L||cy<0||cy>=R)return false;return map[cx*R+cy]===1}
function die(){lives--;hud();if(lives<=0){end(false);return}p.x=p.sx;p.y=p.sy;p.vx=p.vy=0;p.inv=1.5}
function hurt(dir){if(p.inv>0)return;lives--;hud();p.inv=1.5;p.vy=-300;p.vx=dir*200;if(lives<=0)end(false)}
function end(win){run=false;var all=win&&lv>=30;SND.music.pause();play(win?'win':'lose');
$('t').textContent=all?'خلصت اللعبة كلها! 🏆':win?'المرحلة '+lv+' خلصت! 🎉':'الزومبي أكلوك 🧟';
$('m').textContent=all?'مبروك، هزمت الـ30 مرحلة! النقاط: '+score:win?'النقاط: '+score+' — جاهز للمرحلة '+(lv+1)+'؟':'هتعيد المرحلة '+lv+' من الأول. النقاط: '+score;
if(all){lv=1;sScore=0}else if(win){lv++;sScore=score}
$('go').textContent=all?'العب من الأول':win?'المرحلة '+lv:'حاول تاني';$('ov').style.display='flex'}
function ov(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function update(d){
var l=keys.l||keys.ArrowLeft||keys.a,r=keys.r||keys.ArrowRight||keys.d,u=keys.u||keys.ArrowUp||keys.w||keys[' '],dn=keys.dn||keys.ArrowDown||keys.s;
var tv=((r?1:0)-(l?1:0))*190;if(tv)p.f=tv>0?1:-1;
cd-=d;if((keys.fr||keys.j||keys.x||keys.Enter)&&cd<=0&&ammo>0){cd=.28;ammo--;hud();bl.push({x:p.x+(p.f>0?p.w:-6),y:p.y+14,vx:p.f*520,l:.9})}
p.vx+=(tv-p.vx)*Math.min(1,d*(p.on?14:7));
if(u&&p.on){p.vy=-520;p.on=false;p.jh=1}
if(!u)p.jh=0;
p.vy+=(u&&p.vy<0?1100:1900)*d;
if(dn&&!p.on)p.vy+=2600*d;
if(p.vy>800)p.vy=800;
p.x+=p.vx*d;
var r0=Math.floor(p.y/T),r1=Math.floor((p.y+p.h-.01)/T),cc,i;
if(p.vx>0){cc=Math.floor((p.x+p.w)/T);for(i=r0;i<=r1;i++)if(solid(cc,i)){p.x=cc*T-p.w;p.vx=0;break}}
else if(p.vx<0){cc=Math.floor(p.x/T);for(i=r0;i<=r1;i++)if(solid(cc,i)){p.x=(cc+1)*T;p.vx=0;break}}
p.y+=p.vy*d;p.on=false;
var c0=Math.floor(p.x/T),c1=Math.floor((p.x+p.w-.01)/T),rr;
if(p.vy>0){rr=Math.floor((p.y+p.h)/T);for(i=c0;i<=c1;i++)if(solid(i,rr)){p.y=rr*T-p.h;p.vy=0;p.on=true;break}}
else if(p.vy<0){rr=Math.floor(p.y/T);for(i=c0;i<=c1;i++)if(solid(i,rr)){p.y=(rr+1)*T;p.vy=0;break}}
if(p.on){var cx=Math.floor((p.x+p.w/2)/T),ok=true;for(i=-1;i<=1;i++)if(!solid(cx+i,Math.floor((p.y+p.h)/T)))ok=false;if(ok){p.sx=p.x;p.sy=p.y}}
if(p.y>H+60){die()}
if(p.inv>0)p.inv-=d;
coins=coins.filter(function(k){if(Math.abs(k.x-(p.x+11))<18&&Math.abs(k.y-(p.y+15))<22){coinN++;score+=10;hud();return false}return true});
zs.forEach(function(z){
if(z.dead){z.dead-=d;return}
z.x+=z.dir*z.sp*d;if(z.hit>0)z.hit-=d;var fx=z.x+(z.dir>0?z.w:0);
if(solid(Math.floor((fx+z.dir*2)/T),Math.floor((z.y+z.h/2)/T))||!solid(Math.floor((fx+z.dir*4)/T),Math.floor((z.y+z.h+2)/T)))z.dir*=-1;
if(ov(p,z)&&!(z.hit>0)){if(p.vy>0&&p.y+p.h-z.y<18){z.hp--;z.hit=.35;p.vy=-380;if(z.hp<=0){z.dead=.6;score+=100*z.m;hud();play('kill')}}else hurt(p.x<z.x?-1:1)}});
bl.forEach(function(b){b.x+=b.vx*d;b.l-=d;if(solid(Math.floor(b.x/T),Math.floor(b.y/T)))b.l=0;
zs.forEach(function(z){if(!z.dead&&b.l>0&&b.x>z.x-4&&b.x<z.x+z.w+4&&b.y>z.y&&b.y<z.y+z.h){b.l=0;z.hp--;z.hit=.1;if(z.hp<=0){z.dead=.6;score+=50*z.m;hud();play('kill')}}})});
bl=bl.filter(function(b){return b.l>0});
zs=zs.filter(function(z){return!(z.dead&&z.dead<=0)});
if(p.x>(L-4)*T){score+=lives*200;hud();end(true)}
cam=Math.max(0,Math.min(L*T-W,p.x-W/2.5))}
function draw(){
var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#101b3a');gr.addColorStop(1,'#2b3f3a');g.fillStyle=gr;g.fillRect(0,0,W,H);
g.fillStyle='#f4efc9';g.beginPath();g.arc(520,60,26,0,6.28);g.fill();g.fillStyle='#101b3a';g.beginPath();g.arc(530,54,24,0,6.28);g.fill();
g.fillStyle='#17282a';for(var i=-1;i<8;i++){var hx=i*160-(cam*.3%160);g.beginPath();g.moveTo(hx,H);g.quadraticCurveTo(hx+80,170,hx+160,H);g.fill()}
g.save();g.translate(-Math.floor(cam),0);
var a=Math.floor(cam/T),b=a+21;
for(var x=a;x<=b&&x<L;x++)for(var y=0;y<R;y++)if(map[x*R+y]){var px=x*T,py=y*T;
var top=!solid(x,y-1);g.fillStyle=y>=9?'#4a3526':'#6b6f7a';g.fillRect(px,py,T,T);
if(y<9){g.fillStyle='#868b99';g.fillRect(px+2,py+2,T-4,6);g.fillStyle='#4f535e';g.fillRect(px,py+T-3,T,3)}
if(top&&y>=9){g.fillStyle='#5fae3a';g.fillRect(px,py,T,8);g.fillStyle='#7ed957';g.fillRect(px,py,T,3)}}
g.fillStyle='#ffd166';coins.forEach(function(k){var w=Math.abs(Math.sin(t*4+k.x))*5+2;g.beginPath();g.ellipse(k.x,k.y,w,8,0,0,6.28);g.fill()});
zs.forEach(function(z){g.save();g.translate(z.x,z.y);
if(z.dead){g.globalAlpha=Math.max(0,z.dead/.6);g.translate(0,z.h-8);g.scale(1,.25);g.translate(0,-z.h+8)}
g.fillStyle=z.c;g.fillRect(4,0,16,14);g.fillStyle='#3b4a6b';g.fillRect(3,14,18,10);
var s=Math.sin(t*8+z.x)*3;g.fillStyle='#2e3550';g.fillRect(4,24,7,6+s);g.fillRect(13,24,7,6-s);
g.fillStyle=z.c;g.fillRect(z.dir>0?20:-8,14,12,5);
g.fillStyle='#e5484d';g.fillRect(7,5,3,3);g.fillRect(14,5,3,3);g.restore()});
g.fillStyle='#ffe28a';bl.forEach(function(b){g.fillRect(b.x-5,b.y-2,10,4)});
var fx=(L-4)*T;g.fillStyle='#dfe6e9';g.fillRect(fx,9*T-160,5,160);g.fillStyle='#e5484d';g.beginPath();g.moveTo(fx+5,9*T-160);g.lineTo(fx+50,9*T-140);g.lineTo(fx+5,9*T-120);g.fill();
if(p.inv<=0||Math.floor(p.inv*14)%2){g.save();g.translate(p.x,p.y);
var s2=p.on?Math.sin(t*16)*Math.min(1,Math.abs(p.vx)/100)*4:0;
g.fillStyle='#2f6fed';g.fillRect(4,22,6,8+s2);g.fillRect(12,22,6,8-s2);
g.fillStyle='#f08a24';g.fillRect(2,10,18,13);g.fillStyle='#f2c9a0';g.fillRect(4,0,14,11);
g.fillStyle='#e5484d';g.fillRect(p.f>0?2:6,-3,16,5);g.fillRect(p.f>0?14:0,0,8,3);
g.fillStyle='#111';g.fillRect(p.f>0?13:7,4,3,3);
g.fillStyle='#333';g.fillRect(p.f>0?16:-6,13,12,5);g.restore()}
g.restore()}
function loop(ts){var d=Math.min(.033,(ts-last)/1000||0);last=ts;if(run){t+=d;update(d);draw()}requestAnimationFrame(loop)}
['left:l','right:r','up:u','down:dn','fire:fr'].forEach(function(s){var q=s.split(':'),el=$(q[0]);
function on(e){if(e.cancelable)e.preventDefault();keys[q[1]]=true;el.classList.add('on')}
function off(e){keys[q[1]]=false;el.classList.remove('on')}
['pointerdown','touchstart','mousedown'].forEach(function(n){el.addEventListener(n,on,{passive:false})});
['pointerup','pointercancel','pointerleave','touchend','touchcancel','mouseup','mouseleave'].forEach(function(n){el.addEventListener(n,off)})});
$('mute').addEventListener('click',function(){muted=!muted;this.textContent=muted?'\ud83d\udd07':'\ud83d\udd0a';if(muted)SND.music.pause();else if(run)music()});
document.addEventListener('visibilitychange',function(){if(document.hidden)SND.music.pause();else if(run)music()});
window.addEventListener('blur',function(){keys={};['left','right','up','down','fire'].forEach(function(i){$(i).classList.remove('on')})});
document.addEventListener('contextmenu',function(e){e.preventDefault()});
window.addEventListener('keydown',function(e){var k=e.key.length==1?e.key.toLowerCase():e.key;keys[k]=true;if(k==' '||k.indexOf('Arrow')==0)e.preventDefault()});
window.addEventListener('keyup',function(e){keys[e.key.length==1?e.key.toLowerCase():e.key]=false});
function startGame(e){if(e&&e.cancelable)e.preventDefault();if(run)return;reset();$('ov').style.display='none';run=true;play('start');music()}
['click','touchend','pointerup'].forEach(function(n){$('ov').addEventListener(n,startGame)});
window.addEventListener('keydown',function(e){if(!run&&(e.key=='Enter'||e.key==' '))startGame(e)});
reset();draw();requestAnimationFrame(loop);
})();