'use strict';
const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),panel=$('section');
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch{}}
const en=read('void16.en')==='true',L=(a,b)=>en?b:a,key='void16.city2',art=['../assets/newVoid-1.webp'].map(s=>{let i=new Image;i.src=s;return i});
const songs=[0,1].map(n=>{let a=new Audio(n+'.mp3');a.loop=true;a.volume=read('lv-muted')==='1'?0:.006*(read('Xmusic9')??70);return a});
let ac;
function tone(f){if(!ac||read('lv-muted')==='1')return;let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.value=.001*(read('Xfx9')??82);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.21);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+.22)}
function music(){songs.forEach((a,i)=>i===+(zone===6)&&running?a.play().catch(()=>{}):a.pause())}
const names=L(['رصيف المطر','سوق الأشرعة','الشلال المقلوب','أفران البرق','حدائق الريح','عين العاصفة','رفراف • حامل المدينة'],['Rain Pier','Sail Market','Inverted Falls','Lightning Forge','Wind Gardens','Storm Eye','Rafraf • City Bearer']);
const hints=L(['اقفز أو اضرب اللغم بالسيف • اجذب الشظايا','استمر في الجذب لرفع الجسور الفيروزية','اقفز داخل الشلال واضغط جذب لتصعد','اخترق أعمدة البرق بالداش','الأشرعة تتحرّك • اقفز فوق الألغام','اجمع بين الجذب والداش في الهواء','اثبت بالجذب عند الختم الذهبي • اقفز فوق النبضات'],['Jump or slash mines • Pull shards','Hold pull to raise turquoise bridges','Jump into the falls and hold pull to rise','Dash through lightning columns','Ride sails • Jump over spikes','Combine pull and air dash','Hold pull at the gold seal • Jump over pulses']);
const routes=['..s..m.s','b.bmb.sb','u..ub.um','x.sx.bxm','msmbusmx','bxumbxus'];
// Each row ends on a safe dock. Coordinates are local to a district.
let zone=0,deaths=0,elapsed=0,got=new Set(),running=false,won=false,p,floors,stars,cam,t,charge,phase,waves,next,flash,buffer,dashQ,grace;
try{let s=JSON.parse(read(key));if(s&&Number.isInteger(s.zone)&&names[s.zone]){zone=s.zone;deaths=s.deaths;elapsed=s.elapsed;got=new Set(s.got)}}catch{}
function save(){write(key,JSON.stringify({zone,deaths,elapsed,got:[...got]}))}
function spawn(){blade=bladeCD=0;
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
function clear(){releaseStick();held.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));dashQ=buffer=0}
function menu(initial=false){
 running=false;music();clear();panel.hidden=false;
 $('h1').textContent=won?L('تحرّر رفراف','Rafraf is free'):initial?L('المدينة المعلّقة','The Hanging City'):names[zone];
 $('p').textContent=won?L('استعادت المدينة توازنها','The city is in balance')+'  ♦ '+got.size+'/48  •  '+Math.floor(elapsed)+'s  •  '+L('الوفيات ','Deaths ')+deaths:names[zone]+' • '+hints[zone]+' — '+L('الأسهم للحركة، مسافة للقفز، Shift للداش، J للضرب، E للجذب. التقدم بيتحفظ عند كل رصيف جديد.','Arrows move, Space jumps, Shift dashes, J attacks, E pulls. Saves at each district.');
 $('#go').textContent=won?L('العب مجددًا','Replay'):initial&&!elapsed?L('ابدأ','Start'):L('متابعة','Resume');
 $('#reset').hidden=won||!elapsed;$('#reset').textContent=L('من البداية','Restart stage');
}
function start(reset=false){if(reset||won){won=false;elapsed=zone=deaths=0;got.clear();spawn();save()}running=true;panel.hidden=true;music();if(window.AudioContext){ac??=new AudioContext;ac.resume()}}
$('#go').onclick=()=>start();$('#reset').onclick=()=>start(true);$('#pause').onclick=()=>menu();
if(en){document.documentElement.dir='ltr';$('a').textContent='Map';$('#rotate').textContent='Rotate to landscape';['Blade','Dash','Jump','Pull'].forEach((v,i)=>document.querySelectorAll('#pad small')[i].textContent=v)}
menu(true);
function press(id,k){if(!running)return;held.set(id,k);if(k==='a')bladeHit();if(k==='j')buffer=.16;if(k==='d')dashQ=.18}
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.k);b.classList.add('held')};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{held.delete(e.pointerId);b.classList.remove('held')};
}
onkeydown=e=>{if(e.repeat)return;if(e.code==='Escape')return running?menu():start();if(!running){if(['KeyE','Enter'].includes(e.code)&&e.target===document.body)start();return}
 e.preventDefault();press(e.code,({KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'j',KeyW:'j',ArrowUp:'j',KeyJ:'a',KeyX:'a',KeyF:'a',ShiftRight:'d',ShiftLeft:'d',ShiftRight:'d',KeyK:'d',KeyE:'g',KeyL:'d'})[e.code])};
onkeyup=e=>held.delete(e.code);onblur=()=>{if(running)menu()};onpagehide=()=>{if(!won)save()};
const sealX=[350,1300,800],sealY=[365,365,330];
function die(){deaths++;tone(92);spawn();flash=.35;save()}
function tick(dt){
 blade-=dt;bladeCD-=dt;t+=dt;elapsed+=dt;flash-=dt;buffer-=dt;dashQ-=dt;grace-=dt;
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
 if(f.k==='s'&&!f.cut&&blade>0&&Math.abs(x-54)<115&&Math.abs(p.y-f.y+29)<72){f.cut=true;tone(680)}
 if(!p.dash&&((f.k==='x'&&Math.abs(x-157)<24)||(f.k==='s'&&!f.cut&&x>24&&x<87&&p.y>f.y-50)))return die()
 }
 if(p.y>535)return die();
 for(let s of stars)if(!got.has(s.id)){
 let d=Math.hypot(p.x-s.x,p.y-s.y);
 if(pull&&d<195){s.x+=(p.x-s.x)*dt*14;s.y+=(p.y-s.y)*dt*14}if(d<36){got.add(s.id);tone(840)}
 }
 if(zone===6){
 if(phase>0&&!strike&&t>delay){strike={x:p.x,age:0};tone(190)}
 if(strike){strike.age+=dt;let d=Math.abs(p.x-strike.x);if(strike.age>1.05&&!p.dash&&(d<47||phase===2&&Math.abs(d-155)<40)&&hurt())return;if(strike.age>1.38){strike=null;delay=t+(phase===2?.45:1)}}
 if(t>=next){next=t+2.85-phase*.38;let x=phase===0?0:1600;waves.push({x,v:x?-330:330});tone(135)}
 for(let w of waves){if(blade>0&&Math.abs(p.x-w.x)<85&&p.y>260){w.x=-900;tone(745)}w.x+=w.v*dt;if(Math.abs(p.x-w.x)<29&&p.y>280&&!p.dash&&hurt())return}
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
function text(s,x,y,size=17,color='#fff4d5'){c.font='bold '+size+'px "Noto Sans Arabic","DejaVu Sans",system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
function gem(x,y,r,col){c.save();c.translate(x,y);c.rotate(.785);rect(-r,-r,r*2,r*2,col);rect(-r*.5,-r*.5,r,r,'white');c.restore()}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)}
function draw(){
 let zoom=cv.width/960;c.setTransform(zoom,0,0,zoom,0,0);

 let boss=zone===6;
 rect(0,0,960,540,'#103644');
 sprite('sky',-zone*92-cam*.106,-19,1740,580);
  rect(0,0,960,540,['#00233542','#10273366','#05665255','#66183555','#23467e55','#29054077','#04182033'][zone]);
 let fog=c.createLinearGradient(0,260,0,520);fog.addColorStop(0,'#04243400');fog.addColorStop(1,'#01202ba6');rect(0,260,960,280,fog);
 for(let i=0;i<65;i++){let x=(i*193+t*30)%960,y=540-(i*69+t*50)%540;line(x,y,x+3,y-8,'#c1ffe962',1)}
 skyline();if(boss)manta();
 c.save();c.translate(-cam,0);
 for(let f of floors){
 let {x,y,w,k}=f;if(x>cam+970||x+w<cam-10)continue;
 let col=k==='b'||k==='u'?mint:gold;
 if(k==='b'){water(x,375,w,180);line(x,375,x+w,375,mint);text(L('↑ جذب','↑ PULL'),x+w/2,351,19,mint)}
 if(k==='u'){water(x-100,75,265,465);for(let i=0;i<29;i++){let a=x-99+i*9,b=540-(i*71+t*380)%500;line(a,b,a,b-60,'#acfff993',3)}text(L('↑ جذب','↑ PULL'),x,188,21)}
 if(k==='m'){for(let a of [x+20,x+w-20]){line(a,0,a,y,'#382823',6);line(a,0,a,y,gold,1)}}
 let height=Math.min(168,w*.41);
 sprite('deck',x,y-height*.085,w,height);
 glow(x+w*.46,y,72,k==='b'?'#60ffff94':'#ffad342e');
 if(k==='s'&&!f.cut){glow(x+54,y-29,49,'#ff4a218a');sprite('mine',x+14,y-67+4*Math.sin(t*3),80,62)}
  if(k==='x'){let a=x+157;rect(a-18,0,36,y,'#ff442964');for(let i=0;i<y;i+=17)line(a+10*Math.sin(i+t*32),i,a+10*Math.sin(i+17+t*32),i+17,'#ffed99',4);text(L('داش','DASH'),a,y-105,18);sprite('mine',a-40,y-54,80,62)}
 }
 for(let s of stars)if(!got.has(s.id)){glow(s.x,s.y,29,'#ffbd34bc');gem(s.x,s.y+5*Math.sin(t*4),8,gold)}
 if(!boss){glow(3750,315,105,'#61fff9');ring(3750,317,54,mint,6);text('➜',3750,330,36)}
 else if(!won){
 if(strike)for(let off of phase===2?[-155,0,155]:[0]){let a=strike.x+off;line(cam+480+(p.x-cam-480)*.33,204,a,380,red,2);rect(a-44,79,88,330,strike.age>1.05?"#ff5722ba":"#ff442939");line(a,80,a,405,strike.age>1.05?"white":red,strike.age>1.05?12:2);text("!",a,290,30,gold)}
 let x=sealX[phase],y=sealY[phase];
 line(cam+480+(p.x-cam-480)*.33,210,x,y,'#ffcf8077',4);glow(x,y,94,'#ffb52fcc');ring(x,y,46,gold);ring(x,y,50,mint,6,charge/1.65*6.28);gem(x,y,12,gold);
 text(x>cam+930?'➜':x<cam+30?'⬅':L('جذب','PULL'),Math.max(cam+50,Math.min(cam+910,x)),y-62,22,gold);
 for(let w of waves){glow(w.x,344,85,'#ff3111');ring(w.x,344,37,red,6);gem(w.x,344,13,red)}
 if(next-t<1)text(phase===0?'!  →':'←  !',cam+480,260,32,red)
 }
 hero(p.x,p.y);c.restore();
  if(!boss)vines();
 let ui=c.createLinearGradient(0,0,0,94);ui.addColorStop(0,'#051525f7');ui.addColorStop(1,'#05152500');rect(0,0,960,94,ui);text(names[zone],480,27,21,gold);text(hints[zone],480,57,17);text('♦ '+got.size+'/48',857,30,18,gold);text(p.ready?'DASH':'◇',853,57,14,mint);
 if(boss)text("♥ ".repeat(lives)+"  "+phase+"/3",160,45,21,"#ff967f");
 rect(0,0,960*(boss?phase/3:(zone+p.x/3740)/6),2,gold);
 if(flash>0)rect(0,0,960,540,'rgba(255,64,40,'+flash+')')
}
var strike=null,delay=0,lives=3,immune=0;
function fitCity(){
 let quality=read('lv-detail-v6'),cap=quality==='fast'?1:quality==='high'?2:matchMedia('(pointer:coarse)').matches?1.2:1.55;
 let z=Math.min(cap,Math.max(1,innerWidth*devicePixelRatio/960));
 cv.width=Math.round(z*960);cv.height=Math.round(z*540);
 cv.style.width=Math.min(innerWidth,innerHeight*16/9)+'px';cv.style.height=Math.min(innerHeight,innerWidth*9/16)+'px';cv.style.inset='0';cv.style.margin='auto';draw()
}
onresize=fitCity;
let last=performance.now();
function frame(now){if(typeof navigator!=='undefined'&&typeof navigator.getGamepads==='function')controller();let d=Math.min(.06,(now-last)/1000);last=now;
 if(running){while(d>0&&running){let h=Math.min(d,1/120);tick(h);d-=h}draw()}
 requestAnimationFrame(frame)}
art.forEach(a=>a.onload=draw);fitCity();requestAnimationFrame(frame)

function hurt(){
 if(t<immune)return false;
 immune=t+1.3;flash=.25;tone(102);
 if(--lives<=0){die();return true}return false
}
