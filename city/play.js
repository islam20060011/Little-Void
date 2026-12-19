'use strict';
const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),panel=$('section');
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch{}}
const en=read('void16.en')==='true',L=(a,b)=>en?b:a,key='void16.city2',art=['0.webp','1.webp','2.webp','../assets/newVoid-1.webp'].map(s=>{let i=new Image;i.src=s;return i});
const songs=[0,1].map(n=>{let a=new Audio(n+'.mp3');a.loop=true;a.volume=read('lv-muted')==='1'?0:.006*(read('Xmusic9')??70);return a});
let ac;
function tone(f){if(!ac||read('lv-muted')==='1')return;let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.value=.001*(read('Xfx9')??82);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.21);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+.22)}
function music(){songs.forEach((a,i)=>i===+(zone===6)&&running?a.play().catch(()=>{}):a.pause())}
const names=L(['رصيف المطر','سوق الأشرعة','الشلال المقلوب','أفران البرق','حدائق الريح','عين العاصفة','رفراف • حامل المدينة'],['Rain Pier','Sail Market','Inverted Falls','Lightning Forge','Wind Gardens','Storm Eye','Rafraf • City Bearer']);
const hints=L(['اقفز بين الأرصفة • اضغط جذب لضمّ الشظايا','استمر في الجذب لرفع الجسور الفيروزية','اقفز داخل الشلال واضغط جذب لتصعد','اخترق أعمدة البرق بالداش','الأشرعة تتحرّك • اقفز فوق الأشواك','اجمع بين الجذب والداش في الهواء','اثبت بالجذب عند الختم الذهبي • اقفز فوق النبضات'],['Jump across • Hold pull to collect shards','Hold pull to raise turquoise bridges','Jump into the falls and hold pull to rise','Dash through lightning columns','Ride sails • Jump over spikes','Combine pull and air dash','Hold pull at the gold seal • Jump over pulses']);
const routes=['..s..m.s','b.bmb.sb','u..ub.um','x.sx.bxm','msmbusmx','bxumbxus'];
// Each row ends on a safe dock. Coordinates are local to a district.
let zone=0,deaths=0,elapsed=0,got=new Set(),running=false,won=false,p,floors,stars,cam,t,charge,phase,waves,next,flash,buffer,dashQ,grace;
try{let s=JSON.parse(read(key));if(s&&Number.isInteger(s.zone)&&names[s.zone]){zone=s.zone;deaths=s.deaths;elapsed=s.elapsed;got=new Set(s.got)}}catch{}
function save(){write(key,JSON.stringify({zone,deaths,elapsed,got:[...got]}))}
function spawn(){
 strike=null;delay=1;lives=3;immune=0;
 t=cam=charge=phase=flash=buffer=dashQ=grace=0;waves=[];next=.72;
 p={x:100,y:368,v:0,face:1,dash:0,ready:true,on:null};
 floors=[];stars=[];
 function floor(x,y,w,k=''){floors.push({x,y:k==='b'?565:y,w,k,base:y})}
 if(zone===6){floor(0,390,520);floor(600,355,400);floor(1080,390,520)}
 else{
 floor(0,390,320);
 let h=390;
 [...routes[zone]].forEach((k,i)=>{
 let x=400+i*400;
 h=k==='u'?240:Math.min(390,h+75);
 if(k==='m')h=345;
 if(k==='b')h=375;
 floor(x,h,k==='x'?310:270,k);
 stars.push({x:x+105,y:h-74,id:zone*8+i});
 });
 floor(3600,390,300)
 }
}
spawn();
const held=new Map(),down=k=>[...held.values()].includes(k);
function clear(){held.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));dashQ=buffer=0}
function menu(initial=false){
 running=false;music();clear();panel.hidden=false;
 $('h1').textContent=won?L('تحرّر رفراف','Rafraf is free'):initial?L('المدينة المعلّقة','The Hanging City'):names[zone];
 $('p').textContent=won?L('استعادت المدينة توازنها','The city is in balance')+'  ✦ '+got.size+'/48  •  '+Math.floor(elapsed)+'s  •  '+L('الوفيات ','Deaths ')+deaths:names[zone]+' • '+hints[zone]+' — '+L('الأسهم للحركة، مسافة للقفز، Shift للداش، E للجذب. التقدم بيتحفظ عند كل رصيف جديد.','Arrows move, Space jumps, Shift dashes, E pulls. Saves at each district.');
 $('#go').textContent=won?L('العب مجددًا','Replay'):initial&&!elapsed?L('ابدأ','Start'):L('متابعة','Resume');
 $('#reset').hidden=won||!elapsed;$('#reset').textContent=L('من البداية','Restart stage');
}
function start(reset=false){if(reset||won){won=false;elapsed=zone=deaths=0;got.clear();spawn();save()}running=true;panel.hidden=true;music();if(window.AudioContext){ac??=new AudioContext;ac.resume()}}
$('#go').onclick=()=>start();$('#reset').onclick=()=>start(true);$('#pause').onclick=()=>menu();
if(en){document.documentElement.dir='ltr';$('a').textContent='Map';$('#rotate').textContent='Rotate to landscape';['Pull','Dash','Jump'].forEach((v,i)=>document.querySelectorAll('#pad button')[i+2].textContent=v)}
menu(true);
function press(id,k){if(!running)return;held.set(id,k);if(k==='j')buffer=.16;if(k==='d')dashQ=.18}
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.k);b.classList.add('held')};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{held.delete(e.pointerId);b.classList.remove('held')};
}
onkeydown=e=>{if(e.repeat)return;if(e.code==='Escape')return running?menu():start();if(!running){if(e.code==='Enter'&&e.target===document.body)start();return}
 e.preventDefault();press(e.code,({KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'j',KeyW:'j',ArrowUp:'j',KeyJ:'j',ShiftLeft:'d',ShiftRight:'d',KeyK:'d',KeyE:'g',KeyL:'g'})[e.code])};
onkeyup=e=>held.delete(e.code);onblur=()=>{if(running)menu()};onpagehide=()=>{if(!won)save()};
const sealX=[350,1300,800],sealY=[365,365,330];
function die(){deaths++;tone(92);spawn();flash=.35;save()}
function tick(dt){
 t+=dt;elapsed+=dt;flash-=dt;buffer-=dt;dashQ-=dt;grace-=dt;
 let dir=+down('r')-down('l'),pull=down('g'),lift=false;
 for(let f of floors){
 let y=f.y;
 if(f.k==='m')f.y=f.base+45*Math.sin(t*2+f.x);
 if(f.k==='b')f.y=Math.max(f.base,Math.min(565,y+(pull?-435:180)*dt));
 if(f===p.on)p.y+=f.y-y;
 if(f.k==='u'&&p.x>f.x-100&&p.x<f.x+165&&pull)lift=true;
 }
 if(dir&&!p.dash)p.face=dir;
 if(buffer>0&&grace>0){p.v=-565;p.on=null;grace=buffer=0;tone(420)}
 if(dashQ>0&&p.ready){p.ready=false;p.dash=.185;dashQ=0;tone(245)}
 let old=p.y;
 p.x=Math.max(20,Math.min(zone===6?1580:3880,p.x+(p.dash?p.face*850:dir*335)*dt));
 if(lift)p.v=p.y>200?-420:0;else p.v=Math.min(850,p.v+1430*dt);
 p.y+=p.v*dt;
 p.y=Math.max(95,p.y);p.on=null;
 for(let f of floors){
 let x=p.x-f.x;
 if(x< -9||x>f.w+9)continue;
 if(p.v>=0&&old+22<=f.y+5&&p.y+22>=f.y){p.y=f.y-22;p.v=0;p.on=f;grace=.11;if(!p.dash)p.ready=true}
 if(!p.dash&&((f.k==='x'&&Math.abs(x-157)<24)||(f.k==='s'&&x>24&&x<87&&p.y>f.y-50)))return die()
 }
 if(p.y>535)return die();
 for(let s of stars)if(!got.has(s.id)){
 let d=Math.hypot(p.x-s.x,p.y-s.y);
 if(d<36||pull&&d<180){got.add(s.id);tone(840)}
 }
 if(zone===6){
 if(phase>0&&!strike&&t>delay){strike={x:p.x,age:0};tone(190)}
 if(strike){strike.age+=dt;let d=Math.abs(p.x-strike.x);if(strike.age>1.05&&!p.dash&&(d<47||phase===2&&Math.abs(d-155)<40)&&hurt())return;if(strike.age>1.38){strike=null;delay=t+(phase===2?.45:1)}}
 if(t>=next){next=t+2.85-phase*.38;let x=phase===0?0:1600;waves.push({x,v:x?-330:330});tone(135)}
 for(let w of waves){w.x+=w.v*dt;if(Math.abs(p.x-w.x)<29&&p.y>280&&!p.dash&&hurt())return}
 waves=waves.filter(w=>w.x>-50&&w.x<1650);
 if(pull&&Math.hypot(p.x-sealX[phase],p.y-sealY[phase])<85)charge+=dt;
 if(charge>=1.65){charge=0;phase++;tone(655);waves=[];next=t+1.25;strike=null;delay=t+.45;if(phase===3){won=true;write('void16.rafraf','1');write(key,'null');menu();return}}
 }else if(p.x>3740){zone++;spawn();save();music();tone(610);return}
 p.dash=Math.max(0,p.dash-dt);cam=Math.max(0,Math.min(zone===6?640:2940,p.x-355))
}
const mint='#70ffe8',gold='#ffdb88',red='#ff654c';
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ring(x,y,r,col,width=2,end=2*Math.PI){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(x,y,r,-Math.PI/2,end-Math.PI/2);c.stroke()}
function line(x,y,X,Y,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function text(s,x,y,size=17,color='#fff4d5'){c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
function gem(x,y,r,col){c.save();c.translate(x,y);c.rotate(.785);rect(-r,-r,r*2,r*2,col);rect(-r*.5,-r*.5,r,r,'white');c.restore()}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)}
function draw(){
 let boss=zone===6,bg=art[boss?0:zone%2];
 rect(0,0,960,540,'#103644');
 if(bg.naturalWidth)c.drawImage(bg,boss?-220-cam*.23:-275-cam*.095,boss?-80:-55,boss?1400:1540,boss?800:800);
 rect(0,0,960,540,['#00233542','#10273366','#05665255','#66183555','#23467e55','#29054077','#04182033'][zone]);
 let fog=c.createLinearGradient(0,260,0,520);fog.addColorStop(0,'#04243400');fog.addColorStop(1,'#01202b');rect(0,260,960,280,fog);
 for(let i=0;i<65;i++){let x=(i*193+t*30)%960,y=540-(i*69+t*50)%540;line(x,y,x+3,y-8,'#c1ffe962',1)}
 if(boss)manta();else skyline();
 c.save();c.translate(-cam,0);
 for(let f of floors){
 let {x,y,w,k}=f;if(x>cam+970||x+w<cam-10)continue;
 let col=k==='b'||k==='u'?mint:gold;
 if(k==='b'){rect(x,375,w,180,'#24ffe225');line(x,375,x+w,375,mint);text(L('↑ جذب','↑ PULL'),x+w/2,351,19,mint)}
 if(k==='u'){rect(x-100,75,265,465,'#43eddc45');for(let i=0;i<29;i++){let a=x-99+i*9,b=540-(i*71+t*380)%500;line(a,b,a,b-60,'#acfff993',3)}text(L('↑ جذب','↑ PULL'),x,188,21)}
 if(k==='m'){for(let a of [x+20,x+w-20]){line(a,0,a,y,'#382823',6);line(a,0,a,y,gold,1)}}
 rect(x,y,w,28,'#09222a');rect(x,y+6,w,6,'#795437');rect(x,y,w,4,col);
 for(let a=x+14;a<x+w;a+=32){ring(a,y+17,6,'#ac8452');rect(a-2,y+25,4,10,'#403523')}
 for(let a of [x+19,x+w-19]){glow(a,y,36,'#ffc25a99');gem(a,y,6,col);line(a,y+28,a+Math.sign(x+w/2-a)*52,y+84,'#a68154',4)}
 if(k==='s')for(let a=x+25;a<x+86;a+=16){line(a,y,a+7,y-30,red,6);line(a+7,y-30,a+14,y,gold)}
 if(k==='x'){let a=x+157;rect(a-18,0,36,y,'#ff442964');for(let i=0;i<y;i+=17)line(a+10*Math.sin(i+t*32),i,a+10*Math.sin(i+17+t*32),i+17,'#ffed99',4);text(L('داش','DASH'),a,y-105,18);gem(a,y,11,red)}
 }
 for(let s of stars)if(!got.has(s.id)){glow(s.x,s.y,29,'#ffbd34bc');gem(s.x,s.y+5*Math.sin(t*4),8,gold)}
 if(!boss){glow(3750,315,105,'#61fff9');ring(3750,317,54,mint,6);text('➜',3750,330,36)}
 else if(!won){
 if(strike)for(let off of phase===2?[-155,0,155]:[0]){let a=strike.x+off;line(cam+480+(p.x-cam-480)*.33,204,a,380,red,2);rect(a-44,79,88,330,strike.age>1.05?"#ff5722ba":"#ff442939");line(a,80,a,405,strike.age>1.05?"white":red,strike.age>1.05?12:2);text("!",a,290,30,gold)}
 let x=sealX[phase],y=sealY[phase];
 line(cam+480+(p.x-cam-480)*.33,210,x,y,'#ffcf8077',4);glow(x,y,94,'#ffb52fcc');ring(x,y,46,gold);ring(x,y,50,mint,6,charge/1.65*6.28);gem(x,y,12,gold);
 text(x>cam+930?'➜':x<cam+30?'⬅':L('جذب','PULL'),Math.max(cam+50,Math.min(cam+910,x)),y-62,22,gold);
 for(let w of waves){glow(w.x,344,85,'#ff3111');ring(w.x,344,37,red,6);gem(w.x,344,13,red)}
 if(next-t<1)text(phase===0?'⚠  ➜':'⬅  ⚠',cam+480,260,32,red)
 }
 let {x,y}=p,col=down('g')?gold:mint;
 if(p.dash)line(x,y,x-p.face*115,y,'#94fff6a8',20);
 glow(x,y,55,col);if(down('g'))for(let i=0;i<3;i++)ring(x,y,180-((t*170+i*50)%150),'#ffde897a');
 if(art[3].naturalWidth)c.drawImage(art[3],x-26,y-26,52,52);
 c.fillStyle='#020218';c.beginPath();c.arc(x,y,20,0,7);c.fill();
 for(let i of [-1,1]){c.fillStyle=col;c.beginPath();c.ellipse(x+2*p.face+i*8,y,5,7,i*.42,0,7);c.fill();rect(x+i*8,y-4,4,4,'white')}
 c.beginPath();c.ellipse(x,y+4,32,9,-.22,0,Math.PI);c.lineWidth=3;c.strokeStyle=col;c.stroke();c.restore();
 if(!boss)vines();
 rect(0,0,960,75,'#011523d9');text(names[zone],480,27,21,gold);text(hints[zone],480,57,17);text('✦ '+got.size+'/48',857,30,18,gold);text(p.ready?'◆ DASH':'◇',853,57,14,mint);
 if(boss)text("♥ ".repeat(lives)+"  "+phase+"/3",160,45,21,"#ff967f");
 rect(0,73,960*(boss?phase/3:(zone+p.x/3740)/6),3,gold);
 if(flash>0)rect(0,0,960,540,'rgba(255,64,40,'+flash+')')
}
var strike=null,delay=0,lives=3,immune=0;
let last=performance.now();
function frame(now){let d=Math.min(.06,(now-last)/1000);last=now;
 if(running){while(d>0&&running){let h=Math.min(d,1/120);tick(h);d-=h}draw()}
 requestAnimationFrame(frame)}
art.forEach(a=>a.onload=draw);draw();requestAnimationFrame(frame)

function skyline(){
 for(let i=0;i<6;i++){
 let x=i*305-150-cam*.21,y=180+60*Math.sin(i*7+t*.6);
 c.save();c.translate(x,y);c.globalAlpha=.47;
 for(let j=-1;j<=1;j++){
 let h=j?54:99;
 rect(j*34-16,-h,32,h,'#143742');
 c.fillStyle='#bf7742';c.beginPath();c.moveTo(j*34-24,-h);c.lineTo(j*34,-h-39);c.lineTo(j*34+24,-h);c.fill();
 for(let k=-1;k<=1;k++)rect(j*34+k*8,-h+7,3,11,gold)
 }
 for(let j=0;j<14;j++)rect(-55+j*4,j*4,112-j*8,5,'#092630');
 c.restore()
 }
}
function vines(){
 for(let i=0;i<9;i++){
 let x=(i*538-cam*1.37+5400)%4800-65;if(x>1020)continue;
 let h=110+i%4*27;line(x,0,x,h,'#07191c',5);
 for(let j=0;j<10;j++){let a=j%2?1:-1;c.fillStyle=j%3?'#093636':'#245348';c.beginPath();c.ellipse(x+a*11,75+j*(h-75)/10,17,5,a*.79+Math.sin(t+i)*.13,0,7);c.fill()}
 glow(x,h,35,'#ffb23899');gem(x,h,6,gold)
 }
}
function manta(){
 const x=480+(p.x-cam-480)*.33,y=174+13*Math.sin(t*2)+Math.max(0,.45-Math.abs(next-t)) *65;
 c.save();c.translate(x,y);c.rotate((p.x-cam-x)*.00026);
 let hot=next-t<.8||strike?.age>.55,edge=hot?'#ff6538':phase===2?'#d596ff':gold;
 function plate(points,col){c.beginPath();for(let [a,b] of points)c.lineTo(a,b);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#dc9e56';c.lineWidth=1.4;c.stroke()}
 for(let side of [-1,1]){
 c.save();c.scale(side,1);
 function joint(i){
 let u=i/14,angle=Math.sin(t*(2.7+phase*.7)-u*2)*.56;
 let depth=1+.14*u*Math.cos(angle+t);
 return [38+u*330*depth,Math.sin(angle)*u*139-50*Math.sin(u*3)]
 }
 for(let i=13;i>=0;i--){
 let [a,b]=joint(i),[d,e]=joint(i+1),h=92-i*5;
 let g=c.createLinearGradient(a,b-18,a,b+h);
 g.addColorStop(0,'#f1bf78');g.addColorStop(.24,'#315964');g.addColorStop(.6,'#0b2537');g.addColorStop(1,hot?'#ee5934':'#4b2529');
 plate([[a,b],[d,e],[d+21,e+h],[a,b+h*.63]],g);
 line(a,b,d,e,edge,3)
 }
 plate([[0,-45],[37,-32],[87,-88],[66,-9],[110,8],[43,46],[0,82]],'#092737');
 plate([[0,-27],[52,-12],[24,21],[0,50]],'#41616a');
 glow(34,6,44,edge);line(19,12,55,-1,edge,8);line(22,11,50,1,'white',2);
 c.restore()
 }
 gem(0,38,13,edge);ring(0,38,26,edge,3);c.restore()
}
function hurt(){
 if(t<immune)return false;
 immune=t+1.3;flash=.25;tone(102);
 if(--lives<=0){die();return true}return false
}
