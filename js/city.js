'use strict';
// The Hanging City uses motion161, the main combat state, shared HUD and shared
// foreground renderer. All positions including the encounter are world positions.
const City=(()=>{
const art={},column18=[23,1,360,1251];
for(const n of ['sky','deck','lamp','pillars','meridian','horologist','platforms','hunters'])art[n]=asset163('city/'+n+'.webp');
const labels=[['رصيف المطر','Rain Pier'],['سوق الأشرعة','Sail Market'],['الشلال المقلوب','Inverted Falls'],['أفران البرق','Lightning Forge'],['حدائق الريح','Wind Gardens'],['عين العاصفة','Storm Eye'],['حارس الساعات','The Hourkeeper']];
// Gap, width, top, encounter. b = pull bridge, u = waterfall, m = swinging
// platform, x = dash lock, a = armored lock, s = mine, c = patrolling guard.
const layout=[
 [[86,330,369],[100,394,411,'s'],[110,270,356],[95,288,312,'m'],[128,414,401,'c'],[112,275,350],[120,440,406,'a'],[90,275,380]],
 [[96,308,365,'b'],[110,460,335,'p'],[90,252,372,'m'],[135,282,327,'b'],[110,420,401,'r'],[127,324,354,'b'],[112,260,310,'r'],[156,426,390,'p']],
 [[95,277,352,'g'],[112,312,208,'u'],[128,350,280,'c'],[135,253,329,'m'],[117,389,408,'fan'],[105,332,245,'u'],[155,290,302,'r'],[137,420,387,'a']],
 [[105,456,388,'x'],[110,284,331],[145,382,385,'storm'],[98,451,351,'p'],[125,315,310,'b'],[108,382,369,'storm'],[142,464,404,'x'],[127,315,361,'g']],
 [[113,292,349,'fan'],[301,388,285,'c'],[113,255,348,'r'],[123,310,392,'fan'],[306,340,281,'m'],[157,286,292,'r'],[144,414,352,'p'],[137,390,402,'storm']],
 [[90,288,371,'b'],[122,437,352,'x'],[135,277,401,'r'],[110,330,240,'u'],[156,455,307,'p'],[104,355,346,'storm'],[138,434,351,'a'],[114,465,403,'x']]
];
const platforms=[],beacons=[],locks=[],gems=[];
let end,arena,zone,cp,frontier,boss=false,phase,waves,held,saveAt,ending;

const saveKey='void17.hangingCity';
function saved(){
 const data=(()=>{try{return JSON.parse(localStorage.getItem(saveKey))}catch{return null}})();
 if(data&&Number.isInteger(data.cp)&&data.cp>=0&&data.cp<=6&&Array.isArray(data.ids))return data;
 return null
}
function save(){
 if(!inCity||ending)return;
 try{localStorage.setItem(saveKey,JSON.stringify({cp,time,deaths,ids:gems.filter(g=>g.got).map(g=>g.id),frontier}))}catch{}
}
function clear(){try{localStorage.removeItem(saveKey)}catch{}}
function leave(){save();cancel();document.body.classList.remove('hasPull');inCity=false;boss=false;tip8.textContent=''}
function enter(fresh=false){if(fresh)clear();inCity=true;dojo=false;launch16(0)}
function floor(x,w,y,k='',i=-1){
 const f={x,y,base:y,w,h:25,k,i,phase:x*.012,cut:false,raised:0};
 platforms.push(f);return f
}
function dock(x,i){
 const f=floor(x,i?410:480,412,'dock');
 beacons.push({x:x+(i?128:90)-22,y:f.y-84,w:44,h:84,on:false,touch:0,boss:i===6});
 return f.x+f.w
}
function initialize(){
 document.body.classList.add('hasPull');
 const data=saved();
 platforms.length=beacons.length=locks.length=gems.length=0;enemies=[];
 let cursor=dock(0,0);
 for(const [z,group] of layout.entries()){
  for(const [gap,w,y,k] of group){
   const x=cursor+gap,i=gems.length,f=floor(x,w,y,k,i);
   if(k==='b')f.y=470;
   if(k==='a'||k==='x'||k==='g'){
    f.lock={x:x+Math.round(w*.51),y:y-231,w:42,h:231,alive:true,k,gate:true,hitBy:-1};
    locks.push(f.lock)
   }
   const kind=({1:'mine',4:'wolf',7:'wing',12:'wing',18:'wolf',22:'wing',25:'gun',29:'mine',33:'wolf',37:'wing',39:'gun',45:'wing'})[i];
   if(kind)addHunter(f,kind);
   gems.push({f,id:i,x:x+w*(f.lock?.83:.53),y:y-57,got:!!data?.ids.includes(i)});
   cursor=x+w
  }
  cursor=dock(cursor+98,z+1)
 }
 arena=cursor-100;
 floor(cursor,460,412);floor(cursor+460,466,412);floor(cursor+926,550,412);
 end=cursor+1476;
 shards=gems;shardCount=gems.filter(g=>g.got).length;
 cp=data?.cp||0;zone=cp;
 for(let i=0;i<=cp;i++)beacons[i].on=true;
 deaths=Math.max(0,Number(data?.deaths)||0);time=Math.max(0,Number(data?.time)||0);
 frontier=clamp(Number(data?.frontier)||90,90,arena);
 saveAt=time+4;ending=0;
 for(const [i,el] of [...$v('routeTrack').querySelectorAll('i')].entries())el.style.left=92*([2,4,6][i]===6?1:beacons[2*i+2].x/arena)+'%';
 spawn();updateHud()
}
function spawn(){
 const b=beacons[cp];
 respawn={x:b.x+5,y:b.y+50};resetPlayer();P.ground=true;P.groundPlat=platforms.find(f=>f.x<=P.x&&f.x+f.w>=P.x);
 boss=false;resetOwl();cancel();shots=[];pulse=null;
 camX=clamp(P.x-W*.36,0,Math.max(0,end-W));atkQueued=false;atkBuf=0;P.lift163=0;
 for(const k in keys)keys[k]=false;
 touch.axis=0;stickId=null;stick.style.display='none';
}
function retry(){
 if(mode!=='play'||ending||paused)return;
 deaths++;beep(340,.28,'sawtooth',.14,-260);flash=.2;respawnT=.46;
 shieldInvuln=1.4;spawn();setMood('sad',.62,true);updateHud();save()
}
function near(){return locks.some(b=>b.alive&&b.k==='a'&&Math.abs(P.x-b.x)<150)}
function progress(){
 const pct=ending?100:Math.min(99,Math.floor(92*(frontier-90)/(arena-90)+8*((9-owl.hp)/3)/3));
 const z=L(...labels[zone]);
 if(routeZoneLast!==z){routeZoneLast=z;routeNotice=time+2.4;$v('routeName').textContent=z}
 $v('routeName').classList.toggle('visible',time<routeNotice);
 if(lastRoute===pct+z)return;lastRoute=pct+z;
 $v('routeZone').textContent=z;$v('routeRemain').textContent=pct+'%';$v('routeFill').style.width=pct+'%';$v('routeTrack').setAttribute('aria-valuenow',pct)
}
// Holding the trigger costs nothing. Only a full release emits a shockwave.
const control=document.getElementById('btnPull'),caption=control.querySelector('small');
let force=0,pulse=null,ammo=null,shots=[],meter=-1;
function refreshMeter(){
 const d=force===1?100:Math.max(held?1:0,Math.floor(force*100));
 if(d===meter)return;meter=d;
 control.style.setProperty('--gravity',(3.6*d)+'deg');
 control.classList.toggle('loading',held);control.classList.toggle('primed',force>=1);
 caption.textContent=force>=1?L('طرد','Push'):L('جذب','Pull');
 control.setAttribute('aria-pressed',String(held))
}
function cancel(){held=false;force=0;ammo=null;refreshMeter()}
function input(dt){
 const rt=start13.active163?.buttons?.[7];
 const active=!!(touch.pull||keys.KeyE||(!padBlock14&&(rt?.pressed||rt?.value>.25)));
 if(active){
  if(!held)beep(196,.34,'sine',.075,196);
  const prev=force;force=Math.min(1,force+dt/.62);
  if(prev<1&&force===1){beep(784,.19,'sine',.07,261);vib(13)}
 }else if(held){
  if(force>=1){
   const x=P.x+17,y=P.y+6;
   pulse={x,y,at:time,r:0};LivingWorld.event('wind',x,y);
   beep(440,.39,'triangle',.12,-378);sound9('wind');vib(24);
   if(ammo){
    const target=ammo.from;
    shots.push({x,y,vx:P.face*620,vy:0,target,reflected:true,age:0})
   }
  }
  ammo=null;force=0
 }
 held=active;refreshMeter();
 if(pulse){
  const a=(time-pulse.at)/.43;
  if(a>=1){pulse=null;return}
  pulse.r=237*(1-(1-a)**3);
  for(const l of locks)if(l.k==='g'&&l.alive&&Math.hypot(pulse.x-l.x-21,pulse.y-l.y-133)<pulse.r+16){
   l.alive=false;l.at=time;impact(l.x+21,l.y+133,true);
   LivingWorld.event('beacon',l.x,l.y+160);sound9('gong')
  }
  for(const e of enemies)if(e.alive&&e.lastPulse!==pulse&&Math.hypot(pulse.x-e.x-e.w/2,pulse.y-e.y-e.h/2)<pulse.r+18){
   e.lastPulse=pulse;e.stun=.96;e.wind=e.rush=0;e.kick=Math.sign(e.x+e.w/2-pulse.x||1)*460;
   if(e.kind==='mine')destroy(e,true)
  }
 }
}
function destroy(e,strong){
 if(!e.alive)return;
 e.alive=false;if(['s','c',''].includes(e.home.k))e.home.cut=true;impact(e.x+e.w*.5,e.y+e.h*.5,strong)
}
function addHunter(f,kind){
 const fly=kind==='wing',gun=kind==='gun',mine=kind==='mine';
 const w=gun?72:mine?46:59,h=gun?58:mine?46:45;
 const e={kind,fly,gun,mine,type:'sentinel',home:f,w,h,min:f.x+14,max:f.x+f.w-w-14,
  x:f.x+f.w*.62-w/2,y:f.y-h,vx:-75,dir:-1,t:0,alive:true,cool:0,stun:0,wind:0,rush:0,kick:0,hp:1};
 enemies.push(e);f.guard=e
}
function patrol(dt,hit){
 const px=P.x+17,py=P.y+8;
 for(const e of enemies){
  if(!e.alive||Math.abs(P.x-e.x)>1050)continue;
  const f=e.home,cx=e.x+e.w/2,dx=px-cx,d=Math.abs(dx),facing=Math.sign(dx||-1);
  e.t+=dt;e.cool=Math.max(0,e.cool-dt);e.stun=Math.max(0,e.stun-dt);
  const pull=held&&d<216&&!e.gun;
  if(e.stun>0){
   e.vx=e.kick;e.kick*=Math.exp(-dt*6)
  }else if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt);e.vx=0;
   if(!e.wind){
    if(e.gun){
     const y=e.y+23;
     shots.push({x:cx+e.dir*37,y,vx:e.dir*303,vy:clamp((e.aim-y)*303/Math.max(55,d-37),-167,167),from:e,age:0});
     sound9('fire');e.cool=1.65
    }else{e.rush=e.fly?.49:.38;e.cool=1.31;e.vx=e.dir*(e.fly?456:416)}
   }
  }else if(e.rush>0){
   e.rush=Math.max(0,e.rush-dt);
   if(!e.rush)e.vx=-e.dir*72
  }else{
   if(d<(e.gun?440:e.mine?260:237)){
    e.dir=facing;
    if(e.cool<=0&&!e.mine){e.wind=e.gun?.73:.47;e.aim=py;e.vx=0}
    else e.vx=e.dir*(e.gun?0:e.mine?128:e.cool>.5?-68:98)
   }else{
    if(e.x<=e.min+1)e.dir=1;if(e.x>=e.max-1)e.dir=-1;
    e.vx=e.dir*(e.gun?32:e.mine?98:86)
   }
  }
  if(pull&&!e.stun)e.vx=lerp(e.vx,facing*148,e.rush?.14:.62);
  e.x=clamp(e.x+dt*e.vx,e.min,e.max);
  const loft=e.fly?e.rush?9:70+Math.sin(e.t*3)*19:e.mine?6+Math.sin(e.t*5)*5:e.rush?Math.sin(e.rush/.38*Math.PI)*16:0;
  e.y=lerp(e.y,f.y-e.h-loft,1-Math.exp(-dt*(e.rush?17:12)));
  if(P.atk>0&&overlap(hit,e)||P.dash>0&&P.super16&&overlap(P,e)){
   destroy(e,atkPow>.35)
  }else if(!e.stun&&!P.dash&&overlap(P,e)&&hurtPlayer(cx,e.y))return true
 }
 for(const s of shots){
  s.age+=dt;
  if(s.reflected&&s.target?.alive){
   const dx=s.target.x+s.target.w/2-s.x,dy=s.target.y+25-s.y,d=Math.hypot(dx,dy)||1;
   s.vx=dx/d*641;s.vy=dy/d*641
  }
  s.x+=dt*s.vx;s.y+=dt*s.vy;
  const box={x:s.x-10,y:s.y-10,w:20,h:20},d=Math.hypot(px-s.x,py-s.y);
  if(s.reflected){
   const e=enemies.find(e=>e.alive&&overlap(box,e));if(e){destroy(e,true);s.out=true}
  }else if(held&&d<127){
   ammo=s;s.out=true;beep(521,.15,'sine',.08,420)
  }else if(P.atk>0&&overlap(box,hit)||pulse&&Math.hypot(pulse.x-s.x,pulse.y-s.y)<pulse.r){
   s.reflected=true;s.target=s.from;s.age=0;s.vx=-s.vx
  }else if(!P.dash&&overlap(box,P)){
   s.out=true;if(hurtPlayer(s.x,s.y)){shots=shots.filter(o=>!o.out);return true}
  }
 }
 shots=shots.filter(s=>!s.out&&s.age<2.6)
}

function tip(){
 if(ending)return '';
 if(boss)return bossTip();
 const key=start13.active163?'RT':navigator.maxTouchPoints?L('جذب','Pull'):'E';
 if(ammo)return force===1?L('أفلت لردّ القذيفة','Release to return the shot'):L('ثبّت الجذب لشحن القذيفة','Hold to arm the captured shot');
 const f=platforms.find(f=>f.x+f.w>P.x+18&&f.x<P.x+385&&(f.k||f.guard?.alive)&&f.k!=='dock'&&!f.cut&&(!f.lock||f.lock.alive));
 if(f){
  if(f.k==='g')return force===1?L('اقترب من القلب الفيروزي وأفلت للطرد','Release near the jade core'):L('اشحن الجذب ثم أفلت لفتح البوابة','Charge Pull then release to open the gate')+' · '+key;
  if(f.k==='p')return L('راقب البندول • اندفع تحت النصل','Time a dash under the pendulum');
  if(f.k==='r')return L('الخشب ينهار • اقفز بسرعة','Crumbling deck • Keep moving');
  if(f.guard?.alive&&f.guard.gun)return L('اجذب القذيفة وأفلتها نحو المدفع','Catch and return the shot')+' · '+key;
  if(f.k==='storm')return L('تفادَ البرق قبل اكتمال الدائرة','Leave the target before it fills');
  if(f.k==='fan')return L('التوربين يقذفك • اندفع عند القمة','Ride the gust, dash at the peak');
  if(f.k==='b')return f.y>f.base+18?L('ثبّت الجذب لرفع الجسر','Hold to raise the bridge')+' · '+key:L('الجسر ثابت • اقفز للرصيف التالي','Bridge ready • Jump to the next ledge');
  if(f.k==='u')return navigator.maxTouchPoints&&!start13.active163?L('ثبّت الجذب واسحب إصبعك للقفز','Hold Pull and slide to Jump'):L('ثبّت الجذب واقفز داخل التيار','Hold and jump into the current')+' · '+key;
  if(f.k==='x')return L('اندفع عبر البرق','Dash through the lightning');
  if(f.k==='a')return L('اشحن السيف ثم أفلت لكسر الختم','Charge the blade to break the seal');
  if(f.guard?.alive){
   
   if(f.guard.mine)return L('دمّر اللغم بالسيف أو بنبضة طرد','Slash the mine or release a pulse');
   return L('اضرب قبل الهجوم أو اطرد العدو لإرباكه','Strike early or stun with a pulse')
  }
 }
 return P.x<504?L('ثبّت للجذب • أفلت بعد اكتمال الدائرة للطرد','Hold to pull • Release a full ring to push')+(key==='E'||key==='RT'?' · '+key:''):''
}
function step(dt){
 time+=dt;
 if(ending){
  if(Math.random()<.32)burst(owl.x+(Math.random()-.5)*150,owl.y-60+Math.random()*120,'#ffdb83',11,205);
  if(time>=ending){
   clear();try{localStorage.setItem('void16.hourkeeper','1')}catch{}
   cancel();document.body.classList.remove('hasPull');inCity=boss=false;mode='win';document.body.classList.remove('playing','paused');$v('pauseBtn').style.display='none';show16('cityWin')
  }
  return
 }
 shieldInvuln=Math.max(0,shieldInvuln-dt);
 if(rescue){cancel();updateRescue(dt);return}
 motion161(dt);input(dt);
 const prev=P.y+P.h,was=P.ground?P.groundPlat:null;
 let lift=false;
 for(const f of platforms){
  const lastY=f.y;f.last=lastY;
  if(f.k==='r'){
   if(was===f&&!f.started){f.started=time;sound9('rock');LivingWorld.event('rock',P.x+17,f.base+18)}
   if(f.started){
    const a=time-f.started;
    if(a>.74&&a-dt<=.74){LivingWorld.event('rock',f.x+f.w*.5,f.base);shake=Math.max(2,shake)}
    if(a>2.8){f.started=0;f.y=f.base}
    else if(a>2.14){
     const q=clamp((a-2.14)/.66,0,1);f.y=f.base+321*(1-q*q*(3-2*q))
    }else f.y=f.base+(a<.74?2.1*Math.sin(42*a):Math.min(321,750*(a-.74)**2))
   }
  }
  if(f.k==='m'||f.k==='b'){
   if(held&&Math.abs(P.x-f.x-f.w/2)<590){
    if(f.raised<time&&f.k==='b'&&f.y>450)sound9('wind');
    f.raised=time+1.24
   }
   const bridge=f.k==='b',up=f.raised>time||was===f&&f.y<f.base+24;
   const destination=bridge?(up?f.base:470):f.base+32*Math.sin(time*1.85+f.phase);
   // Critically damped carriage, with a quicker rise and a soft return.
   const rate=bridge?(up?14:6):11;
   f.speed=((f.speed||0)+dt*rate*rate*(destination+(was===f?4:0)-f.y))/(1+2*rate*dt);
   f.y+=f.speed*dt;
   if(bridge&&up&&lastY>f.base+6&&f.y<=f.base+6)LivingWorld.event('wind',f.x+f.w/2,f.base)
  }
  if(f.k==='u'&&held&&P.x+17>f.x-145&&P.x+17<f.x+134&&P.y+34>f.y-39)lift=true;
  if(was===f&&(f.k!=='r'||time-f.started<.75))P.y+=f.y-lastY
 }
 if(lift){P.vy=Math.min(-475,P.vy);P.springT=.13}
 P.x=clamp(P.x+P.vx*dt,boss?arena-80:0,end-34);
 P.y+=P.vy*dt;
 if(P.y<66){P.y=66;P.vy=Math.max(0,P.vy)}
 P.ground=false;P.wall=0;P.wallSolid=P.groundPlat=null;
 for(const f of platforms){
  const rel=P.x+17-f.x;
  if(rel< -10||rel>f.w+10||f.y>510)continue;
  if(f.k==='r'&&f.started&&time-f.started>.74&&time-f.started<2.69)continue;
  if(P.vy>=0&&prev<=f.last+2&&P.y+34>=f.y-.1){
   P.y=f.y-34;P.vy=0;P.ground=true;P.groundPlat=f;
   if(P.dash<=0){P.dashSpent=false;P.dashCd=Math.min(.075,P.dashCd)}
   if(!was&&prev<f.y-2){P.land=.6;if(f.k==='b'||f.k==='m')f.speed=(f.speed||0)+117}
   if(!f.guard?.alive&&(!['b','m','s','c','r','p','storm','fan'].includes(f.k)||f.cut&&['s','c'].includes(f.k)||f.k==='fan'&&rel<f.w-142)&&rel>28&&rel<f.w-28&&(!f.lock||Math.abs(rel-f.w*.51)>72))safeSpot={x:P.x,y:P.y,face:P.face}
  }
 }
 if(P.y>H+5){fallRescue();return}
 for(const f of platforms){
  if(Math.abs(P.x-f.x)>720)continue;
  if(f.k==='p'){
   const [xx,yy]=pendulum(f);
   if(P.dash<=0&&Math.hypot(P.x+17-xx,P.y+10-yy)<51&&hurtPlayer(xx,yy,'saw'))return
  }
  if(f.k==='fan'&&P.groundPlat===f&&P.x+17>=f.x+f.w-91&&time>(f.ready||0)){
   LivingWorld.event('wind',P.x+17,P.y+34);P.vy=-905;P.springT=.51;P.ground=false;P.groundPlat=null;P.dashSpent=false;P.coyote=0;f.ready=time+.88;
   ring(P.x+17,P.y+30,'#8affea',82);sound9('flight');burst(P.x+17,P.y+31,'#7fffe8',28,202)
  }
  if(f.k==='storm'){
   if(!f.zap&&P.x>f.x-144&&P.x<f.x+f.w&&time>(f.ready||0)){
    f.zap={x:clamp(P.x+17+P.vx*.59,f.x+48,f.x+f.w-38),at:time};sound9('wind')
   }
   if(f.zap){
    const age=time-f.zap.at;
    if(age>.82&&age-dt<=.82){LivingWorld.event('thunder',f.zap.x,f.y);sound9('fire')}
    if(age>1.08){f.zap=null;f.ready=time+.66}
    else if(age>.82&&!P.dash&&Math.abs(P.x+17-f.zap.x)<40&&hurtPlayer(f.zap.x,P.y,'shock'))return
   }
  }
 }
 const reach=66+atkPow*112,hit={x:P.face>0?P.x+14:P.x+14-reach,y:P.y-18-atkPow*26,w:reach,h:70+atkPow*54};
 for(const l of locks){
  if(!l.alive||Math.abs(P.x-l.x)>230)continue;
  if(l.k==='a'&&P.atk>0&&l.hitBy!==P.atkId&&overlap(hit,l)){
   l.hitBy=P.atkId;
   if(atkPow>=V7_CHARGE_CUT){l.alive=false;impact(l.x+20,l.y+160,true);sound9('break');continue}
   beep(1900,.14,'square');burst(l.x+22,l.y+178,'#ffb356',12,140)
  }
  if(l.k==='x'&&P.dash>0&&overlap(P,l)){l.alive=false;impact(l.x+22,l.y+165,false);continue}
  if(overlap(P,l)){
   P.x=P.x+17<l.x+21?l.x-34:l.x+l.w;P.vx=0;P.dash=0;
   if(l.k==='x'&&shieldInvuln<=0){hurtPlayer(l.x+21,P.y);return}
  }
 }
 if(patrol(dt,hit))return;
 for(const g of gems)if(!g.got&&Math.abs(P.x-g.x)<610){
  const x=g.f.x+g.f.w*(g.f.lock?.83:.53),y=(g.f.k==='b'?g.f.base:g.f.y)-57;
  const d=Math.hypot(P.x+17-g.x,P.y+8-g.y);
  if(d<40){g.got=true;shardCount++;voidCharge=Math.min(100,voidCharge+34);beep(1318,.17,'sine',.1,180);burst(g.x,g.y,'#ffe58c',10,137);setMood('happy',.55);updateHud();continue}
  const pull=held&&d<230;
  g.x=lerp(g.x,pull?P.x+17:x,dt*10);g.y=lerp(g.y,pull?P.y+7:y,dt*10)
 }
 const px=P.x+17;
 frontier=Math.max(frontier,Math.min(arena,px));
 for(const [i,b] of beacons.entries()){
  b.touch=Math.max(0,b.touch-dt);
  if(px>=b.x+22&&i>cp&&P.y<435){
   cp=i;LivingWorld.event('beacon',b.x,b.y);b.on=true;b.touch=1;shieldCrystals=3;beep(1175,.29,'sine',.14,300);ring(b.x+22,b.y+45,'#89fff2',90);save()
  }
 }
 zone=beacons.reduce((i,b,k)=>px>=b.x-90?k:i,0);
 if(!boss&&px>arena+30){boss=true;resetOwl();sound9('gong');zone=6}
 if(boss)fight(dt,hit);
 camX=lerp(camX,clamp(boss?px*.72+owl.x*.28-W*.5:px-W*.38+P.vx*.08,0,Math.max(0,end-W)),1-Math.exp(-dt*6));
 if(time>=saveAt){saveAt=time+4;save()}
 if(Math.floor(time*12)!==Math.floor((time-dt)*12))updateHud()
}
// The Hourkeeper. Hit geometry follows the same joints as the painting.
// Each of the three plates needs three points of damage. The player must
// see at least one attack from each phase. A charged counter deals two.
let owl;
function resetOwl(){
 owl={x:arena+605,y:145,dir:-1,hp:9,turn:0,state:'arrive',age:0,hit:-1,hurt:0,angle:0,warning:[],sweep:0};
 phase=0;waves=[]
}
function change(state){
 const o=owl;o.state=state;o.age=0;o.ox=o.x;o.oy=o.y;o.warning=[];
 const px=P.x+17;
 if(state==='mark'){
  const moves=[['dive','sweep'],['bolts','sweep','dive'],['wheel','bolts','sweep']];
  o.move=moves[phase][o.turn++%moves[phase].length];
  o.dir=px>arena+610?-1:1;
  o.target=clamp(px,arena+85,end-95);
  o.warning=o.move==='bolts'?[o.target-185,o.target,o.target+185]:[o.target];
  
  beep(247,.36,'triangle',.17,86);sound9('wind')
 }
 if(state==='strike'){if(o.move==='bolts')LivingWorld.event('thunder',o.target,412);sound9('fire');o.struck=false}
 if(state==='open'){
  o.baseX=clamp(o.x,arena+48,end-80);
  o.hit=P.atk>0?P.atkId:-1;beep(990,.27,'sine',.13,260)
 }
 if(state==='recoil'){waves=[];sound9('break');o.turn=0}
}
function shoot(x,v){waves.push({x,v})}
function fight(dt,hit){
 const o=owl,px=P.x+17;
 const wingTarget=o.state==='mark'?-.48:o.state==='open'?.62+.07*Math.sin(time*5):o.state==='strike'?.49:.35*Math.sin(time*4.7)+.06*Math.sin(time*9.4);
 o.av=(o.av||0)+((wingTarget-o.angle)*161-(o.av||0)*17)*dt;o.angle+=o.av*dt;
 o.age+=dt;o.hurt=Math.max(0,o.hurt-dt);
 const a=o.age,m=o.move,lerpTo=(x,y,s=6)=>{o.x=lerp(o.x,x,1-Math.exp(-dt*s));o.y=lerp(o.y,y,1-Math.exp(-dt*s))};
 const hurt=x=>!P.dash&&hurtPlayer(x,367);
 if(o.state==='arrive'||o.state==='recoil'){
  lerpTo(clamp(px+210,arena+165,end-145),148+8*Math.sin(time*3),4.6);
  if(a>(o.state==='arrive'?1.45:1.15))change('mark')
 }else if(o.state==='mark'){
  lerpTo(m==='sweep'?clamp(o.target-o.dir*322,arena-30,end+25):o.target,m==='sweep'?240:137,8);
  if(a>1.1-phase*.085)change('strike')
 }else if(o.state==='strike'){
  if(m==='sweep'){
   const u=clamp(a/.94,0,1);
   o.x=lerp(o.ox,clamp(o.target+o.dir*247,arena+55,end-55),u);
   o.y=lerp(o.oy,346,clamp(u*4,0,1));
   if(Math.abs(px-o.x)<69&&P.y+34>o.y-34&&P.y<o.y+69&&hurt(o.x))return;
   if(u>=1)change('open')
  }else if(m==='bolts'){
   if(a<.33&&o.warning.some(x=>Math.abs(px-x)<42)&&hurt(o.target))return;
   if(a>.38){lerpTo(o.target,335,8);if(a>.79)change('open')}
  }else{
   const u=Math.min(1,a/.35);
   o.x=lerp(o.ox,o.target,u);o.y=lerp(o.oy,338,u*u);
   if(Math.abs(px-o.x)<56&&Math.abs(P.y+13-o.y)<75&&a<.52&&hurt(o.x))return;
   if(!o.struck&&a>=.35){
    LivingWorld.event('rock',o.x,406);o.struck=true;shake=7;sound9('rock');burst(o.x,397,'#ffc468',22,210);
    const v=phase===2?353:264;
    shoot(o.x,-v);shoot(o.x,v)
   }
   if(m==='wheel'&&!o.second&&a>.98){o.second=true;shoot(o.x,286);shoot(o.x,-286)}
   if(a>(m==='wheel'?1.22:.62)){o.second=false;change('open')}
  }
 }else if(o.state==='open'){
  lerpTo(o.baseX,337+5*Math.sin(time*5),9);
  const core={x:o.x-44,y:o.y-16,w:88,h:78};
  if(P.atk>0&&o.hit!==P.atkId&&overlap(hit,core)){
   o.hit=P.atkId;o.hurt=.23;
   const strong=atkPow>=V7_CHARGE_CUT;
   o.hp=Math.max(6-phase*3,o.hp-(strong?2:1));
   impact(o.x,o.y+14,strong);burst(o.x,o.y+15,'#ffbf52',20,227);
   if(o.hp===0){
    ending=time+1.86;waves=[];change('fall');P.atk=0;atkCharging=false;
    setMood('happy',2,true);sound9('gong');progress();return
   }
   if(o.hp===6-phase*3){
    phase++;change('recoil');shieldCrystals=Math.min(3,shieldCrystals+1);
    updateHud();return
   }
  }
  if(a>2.36-phase*.17)change('rise')
 }else if(o.state==='rise'){
  lerpTo(clamp(px+Math.sign(o.x-px||1)*183,arena+90,end-85),145,6);
  if(a>.87)change('mark')
 }
 for(const w of waves){
  w.x+=dt*w.v;
  if((pulse&&Math.hypot(pulse.x-w.x,pulse.y-381)<pulse.r)||P.atk>0&&overlap(hit,{x:w.x-24,y:359,w:48,h:53})){w.out=true;impact(w.x,380,false)}
  else if(Math.abs(px-w.x)<35&&P.y>313&&hurt(w.x))return
 }
 waves=waves.filter(w=>!w.out&&w.x>arena-114&&w.x<end+70)
}
function bossTip(){
 const s=owl.state,m=owl.move;
 if(s==='open')return L('النواة مكشوفة • اضرب بالسيف','Core exposed • Strike now');
 if(s==='mark'||s==='strike'){
  if(m==='bolts')return L('ابتعد عن خطوط البرق','Move between the bolts');
  if(m==='sweep')return L('اقفز فوق الجناح أو اندفع خلاله','Jump or dash through the sweep');
  return m==='wheel'?L('موجتان • اقفز أو أفلت الطرد','Twin waves • Jump or release a pulse'):L('ابتعد عن الضربة واقفز فوق الموجة','Move aside and jump the wave')
 }
 return L('حارس الساعات','The Hourkeeper')+'  ·  '+String(phase+1)+'/3'
}
function disk17(blade,x,y,r,a){
 if(!art.horologist.naturalWidth)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 const rect=blade?[28,634,570,585]:[648,624,579,594];
 ctx.drawImage(art.horologist,...rect,-r,-r,r*2,r*2);ctx.restore()
}
function pendulum(f){
 const len=f.base-141;
 const ang=.48*Math.sin(time*(f.i===10?1.84:2.24)+f.phase);
 return [f.x+f.w*.5+len*Math.sin(ang),85+len*Math.cos(ang)]
}
function arcWarning(x,y,w,h,live){
 const g=ctx.createLinearGradient(x,0,x+w,0);
 g.addColorStop(0,'#f5414122');g.addColorStop(.5,live?'#fff593cf':'#ff402944');g.addColorStop(1,'#f5414122');
 ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 line9(x,y,x,y+h,1.5,'#ff8567');line9(x+w,y,x+w,y+h,1.5,'#ff8567');
 if(live)for(let j=0;j<15;j++){
  const xx=i=>x+w*.5+Math.sin(i*4+time*30)*9;
  line9(xx(j),y+j*h/15,xx(j+1),y+(j+1)*h/15,4,'#fffbd1')
 }
}
function encounter(t){
 const o=owl,m=o.move,s=o.state,warn=s==='mark',open=s==='open',hot=s==='strike';
 const fall=ending?1-(ending-time)/1.86:0;
 const x=o.x-camX,y=o.y+(ending?450*fall*fall-114*Math.sin(fall*5):0);
 if(warn||hot){
  if(m==='sweep'){
   const left=clamp(o.target-o.dir*322,arena-30,end+25),right=clamp(o.target+o.dir*247,arena+55,end-55);
   const sx=Math.min(left,right)-camX;
   ctx.fillStyle='#ff512729';ctx.fillRect(sx,313,Math.abs(left-right),99);
   for(let i=0;i<7;i++){
    const ax=sx+((i*80+600+o.dir*165*time)%Math.abs(right-left)+Math.abs(right-left))%Math.abs(right-left);
    line9(ax,347,ax+10*o.dir,361,3,'#ffab73');line9(ax+10*o.dir,361,ax,375,3,'#ffab73')
   }
  }else if(!hot||m==='bolts'&&o.age<.33){
   for(const xx of o.warning){
    arcWarning(xx-camX-42,85,84,327,hot);
    circle(xx-camX,377,26,'#ffca77',4,Math.min(1,o.age/(1.1-phase*.085)))
   }
  }
 }
 const im=art.horologist;
 ctx.save();ctx.translate(x,y);
 if(ending){ctx.rotate(fall*1.28);ctx.globalAlpha=1-fall}
 ctx.rotate((m==='sweep'&&hot?.21*o.dir:0)+.026*Math.sin(time*4));
 halo8(0,0,184,open?'#43ffffa6':'#fc854446');
 const a=o.angle;
 if(im.naturalWidth){
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1);ctx.translate(52,-13);ctx.rotate(a);
   ctx.drawImage(im,633,56,621,467,-28,-66,205,154);ctx.restore()
  }
  ctx.drawImage(im,105,0,416,619,-65,-96,130,193)
 }
 if(open){
  halo8(0,10,56,'#ffffcf98');circle(0,10,32+3*Math.sin(time*9),'#a2fff6',2.5);
  circle(0,10,37,'#fffaab',3,Math.max(0,1-o.age/(2.36-phase*.17)))
 }else if(!ending){
  halo8(0,9,40,warn?'#ff3e18c9':'#ff792f91');
  for(let i=0;i<3;i++){ctx.save();ctx.translate(0,9);ctx.rotate(i*2.094+time*1.9);
   ctx.beginPath();ctx.arc(0,0,34,.1,1.8);ctx.strokeStyle='#ffcc84';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 }
 if(o.hurt)halo8(0,12,93,'#fffbbbce');
 if(!ending)for(let i=0;i<3;i++){
  const q=(i-1)*17;
  ctx.save();ctx.translate(q,-74+Math.abs(q)*.23);ctx.rotate(Math.PI/4);
  ctx.fillStyle=i<o.hp-(6-phase*3)?'#fff4ae':'#2d1c28';ctx.strokeStyle='#c78237';ctx.lineWidth=1.6;ctx.fillRect(-5,-5,10,10);ctx.strokeRect(-5,-5,10,10);ctx.restore()
 }
 ctx.restore();
 for(const w of waves){
  const q=w.x-camX;halo8(q,381,64,'#ff4f23cb');disk17(true,q,381,30,time*8*Math.sign(w.v))
 }
}
function sprite(n,x,y,w,h){
 const im=art[n];if(im.naturalWidth)ctx.drawImage(im,x,y,w,h)
}
function circle(x,y,r,col,l=2,f=1){
 ctx.strokeStyle=col;ctx.lineWidth=l;ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,Math.PI*(2*f-.5));ctx.stroke()
}
function background(t){
 const width=Math.max(1760,W+330),height=width/3,u=clamp(camX/Math.max(1,end-W),0,1);
 ctx.fillStyle='#115162';ctx.fillRect(-16,-16,W+32,580);
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 // A physical occluder masks the join. Each pixel belongs to one panorama.
 // The column scrolls in a faster plane than the scenery on either side.
 const w2=Math.max(2040,W+560),h2=w2/3;
 const seams=[.162,.475,.715].map(p=>(p*(end-W)-camX)*.68+W*.5);
 const sides=[-18,...seams,W+18];
 for(let i=0;i<4;i++){
  const left=Math.max(-18,sides[i]),right=Math.min(W+18,sides[i+1]);
  if(right<=left)continue;
  ctx.save();ctx.beginPath();ctx.rect(left,-16,right-left,575);ctx.clip();
  if(i===0||i===3){
   const pct=i===0?u*1.58:.52+(u-.715)*1.68;
   sprite('meridian',-13-(w2-W-26)*clamp(pct,0,1),(540-h2)*.42,w2,h2)
  }else if(i===1){
   sprite('sky',-14-(width-W-28)*clamp((u-.13)/.38,0,1),(540-height)*.52,width,height)
  }else if(hall.naturalWidth){
   const w=Math.max(W+510,1560),l=-12-(w-W-24)*clamp((u-.44)/.31,0,1),h=w*.56;
   ctx.drawImage(hall,l,(540-h)*.5,w,h);
   const ax=l+w*.5,ay=(540-h)*.5+h*.34;
   ctx.translate(ax,ay);ctx.rotate(-.27);
   for(let j=0;j<3;j++){
    const k=t*(.42+j*.27)+j*2.1,rx=w*(.096+.014*j);
    const x=rx*Math.cos(k),y=rx*.26*Math.sin(k);
    halo8(x,y,31,'#ffce6fd9');halo8(x,y,10,'#fff7c1')
   }
  }
  ctx.restore()
 }
 for(const x of seams)if(x>=-160&&x<=W+160){
  ctx.save();ctx.fillStyle='#15213a';ctx.fillRect(x-11,-16,22,576);
  if(art.pillars.naturalWidth)ctx.drawImage(art.pillars,...column18,x-114,-85,228,715);
  ctx.restore()
 }
 if(!gustReduced&&u>.71){
  const cycle=t%6.4,light=Math.max(0,1-cycle*5,.71-Math.abs(cycle-.29)*11);
  if(light>0){ctx.save();ctx.globalAlpha=light*.46;ctx.globalCompositeOperation='screen';halo8(W*.51,64,708,'#a4dbff');ctx.restore()}
 }
 let shade=ctx.createLinearGradient(0,0,0,540);
 shade.addColorStop(0,'#11162a85');shade.addColorStop(.38,'#4528430a');shade.addColorStop(.65,'#11304c71');shade.addColorStop(1,'#061630c9');
 ctx.fillStyle=shade;ctx.fillRect(-15,-15,W+30,570);
 ctx.save();ctx.fillStyle='#1d1748';ctx.globalAlpha=.14*u+.36*smooth((u-.82)/.18);ctx.fillRect(-15,-15,W+30,570);
 // Keep the navigation plane clear. Lanterns and passing ships give depth.
 ctx.globalAlpha=1;LivingWorld.distant(true);
 for(let i=0;i<49;i++){
  if(i%3===1)continue;const x=i*493+354-camX*.72;if(x< -65||x>W+65)continue;
  const y=96+42*Math.sin(i*11);
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(x,-8);ctx.rotate(LivingWorld.swing(i,x));
  chainLine(0,0,0,y);sprite('lamp',-28,y-7,56,102);halo8(0,y+54,48,'#ffad43ad');ctx.restore()
 }
 ctx.globalAlpha=.29;
 const n=(quality===2?17:38)+Math.floor(u*34);
 for(let i=0;i<n;i++){
  const x=((i*143.7+camX*.27+t*45)%(W+40)),y=560-(i*75+t*92)%580;
  line9(x,y,x+3,y-9,1,'#bcfcff')
 }
 ctx.restore()
}
function waterfall(f,x,t){
 const lift=f.k==='u',cx=lift?x-37:x+f.w*.5,top=lift?89:f.base-37;
 const active=held&&Math.abs(P.x-f.x)<568;
 const y=lift?top:f.y+4,w=lift?77:34;
 ctx.save();ctx.translate(cx,0);ctx.globalCompositeOperation='lighter';
 if(lift){
  const mist=ctx.createLinearGradient(0,top,0,530);
  mist.addColorStop(0,'#4dfff100');mist.addColorStop(.53,active?'#21fcb45b':'#1dbda537');mist.addColorStop(1,'#0099dd00');
  ctx.fillStyle=mist;ctx.beginPath();ctx.moveTo(-w,top);ctx.quadraticCurveTo(-20,295,-95,560);ctx.lineTo(95,560);ctx.quadraticCurveTo(24,295,w,top);ctx.fill()
 }
 for(let i=0;i<(lift?12:5);i++){
  const a=(t*(active?.94:.57)+i*.219)%1,yy=550-a*(550-top);
  const p=i*2.4+3*a,xx=Math.sin(p)*w*(.9+.13*Math.cos(a*6));
  ctx.globalAlpha=Math.sin(a*Math.PI)*(active?.82:.49);
  ctx.strokeStyle=i%2?'#72ffdc':'#c6fffa';ctx.lineWidth=i%3===0?2:1;
  ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+Math.cos(p)*18,yy-24,xx+Math.cos(p)*34,yy-61);ctx.stroke()
 }
 ctx.restore();
 if(!lift&&y<top+66)return;
 const cy=lift?f.y+17:top+48;
 halo8(cx,cy,47,'#15ffd5be');
 for(let i=0;i<2;i++){
  const a=(t*1.2+i*.5)%1,yy=cy-26*a;
  line9(cx-11,yy,cx,yy-8,3,'#c5fff6');line9(cx,yy-8,cx+11,yy,3,'#c5fff6')
 }
}
function carriage(f,x,y,w){
 const moving=f.k!=='r',im=art.platforms;
 if(!im.naturalWidth)return;
 const ht=moving?w*.2:w*.17;
 if(moving){
  for(const a of [x+w*.24,x+w*.76]){
   halo8(a,y+ht*.91,46,'#27ffbd99');
   const z=clamp(-(f.speed||0)*.07,-3,37);
   const thrust=ctx.createLinearGradient(0,y+ht*.8,0,y+ht+38+z);
   thrust.addColorStop(0,'#a4ffea99');thrust.addColorStop(1,'#19ffc900');
   ctx.fillStyle=thrust;ctx.beginPath();ctx.moveTo(a-21,y+ht*.84);ctx.lineTo(a+21,y+ht*.84);
   ctx.quadraticCurveTo(a+5,y+ht+39+z,a,y+ht+32+z);ctx.closePath();ctx.fill()
  }
  ctx.drawImage(im,4,105,1246,249,x-3,y-ht*.105,w+6,ht)
 }else{
  const age=f.started?time-f.started:0;
  for(let i=0;i<4;i++){
   const k=Math.max(0,age-.66-i*.03)*clamp((2.74-age)/.57,0,1);
   ctx.save();ctx.translate(x+w*(i+.5)/4,y+(i%2?17:-9)*k);ctx.rotate((i-1.5)*k*.92);
   ctx.drawImage(im,11+i*308,508,308,217,-w/8-.3,-ht*.095,w/4+.6,ht);ctx.restore()
  }
 }
}
function platform(f,t){
 const x=f.x-camX,y=f.y,w=f.w;
 if(x>W+165||x+w< -40)return;
 if(f.k==='u'||f.k==='b')waterfall(f,x,t);
 if(y>551)return;
 if(f.k==='dock'||f.x>=arena){
  LivingWorld.piece(3,x-3,y-13,w+6,Math.min(243,w*.56));
  if(f.k==='dock')LivingWorld.flag(f.x,x+w-71,y-91,113)
 }
 const height=Math.min(188,w*.415);
 if(['r','m','b'].includes(f.k))carriage(f,x,y,w);
 else if((f.k==='dock'||f.x>=arena)&&art.deck.naturalWidth){
   ctx.drawImage(art.deck,0,0,600,63,x-5,y-height*.09,w+10,height*63/249)
 }else sprite('deck',x-5,y-height*.09,w+10,height);
 if(!['r','m','b'].includes(f.k))line9(x+4,y+1,x+w-4,y+1,1.75,f.k==='b'?'#82ffff':'#ffdda0');
 if(f.k==='p'){
  const [xx,yy]=pendulum(f),px=x+w*.5;chainLine(px,0,px,85);part13(2,px,85,49,49,t*.13);
  chainLine(px,85,xx-camX,yy);halo8(xx-camX,yy,75,'#ff450079');disk17(true,xx-camX,yy,43,time*4);
 }
 if(f.k==='fan'){
  const a=x+w-58;LivingWorld.flag(f.x,x+24,y-82,92);
  halo8(a,y+3,78,'#38ffffab');
  for(let i=0;i<12;i++){
   const k=(i*.38+time*1.46)%1,xx=a+Math.sin(4*i+k*2)*36;
   line9(xx,y-k*108,xx+9,y-k*108-21,1.6,'#9bffff8a')
  }
  disk17(false,a,y+13,41,time*2.3+Math.PI*2*clamp(1-(f.ready-time)/.88||0,0,1))
 }
 if(f.k==='storm'){
  chainLine(x+w*.5,-22,x+w*.5,96);
  if(f.zap){const age=time-f.zap.at;arcWarning(f.zap.x-camX-40,76,80,y-76,age>.82);circle(f.zap.x-camX,y-37,27,'#ffe872',3,Math.min(1,age/.82))}
  part13(2,x+w*.5,96,62,62,t*.57);halo8(x+w*.5,96,43,'#fb5237ee')
 }
 if(f.k==='r'&&(!f.started||time-f.started<.74)){
  for(let i=0;i<4;i++){let q=x+w*(.18+.21*i);line9(q-9,y+1,q+3,y+14,3,'#331a2a');line9(q+3,y+14,q-4,y+31,2.5,'#371a2a');if(f.started)halo8(q,y,34,'#ff6733cf')}
 }
 if(f.k==='dock'){
  const d=x+(f.x?128:90);
  if(paint12.naturalWidth)art12(1,d-105,y-187,210,192);
  if(paint12.naturalWidth)art12(3,x+w-90,y-60,89,61)
 }
 const l=f.lock;
 if(l?.k==='g'){relay(l,t);return}
 if(!l?.alive)return;
 if(l.k==='a'){drawV7Seal(l,t);return}
 const a=l.x-camX+21;
 if(art.pillars.naturalWidth){
  ctx.drawImage(art.pillars,883,0,356,1253,a-39,l.y-3,78,l.h+6)
 }
 ctx.save();ctx.globalCompositeOperation='lighter';
 ctx.globalAlpha=.57+.21*Math.sin(t*38);
 for(let i=0;i<9;i++){
  const q=n=>a+Math.sin(n*3+t*24)*5+Math.cos(n*4.1+t*14)*4;
  line9(q(i),l.y+39+154*i/9,q(i+1),l.y+39+154*(i+1)/9,1.9,'#ffcf60')
 }
 ctx.restore();
 for(let i=-1;i<=1;i++){
  const xx=a+i*13+Math.sin(t*5)*3,yy=y-83;
  for(const sw of [6,3]){
   line9(xx-6,yy-12,xx+3,yy,sw,sw===6?'#692214':'#fff6cd');
   line9(xx+3,yy,xx-6,yy+12,sw,sw===6?'#692214':'#fff6cd')
  }
 }
}
function drawHunter(e,t){
 const img=art.hunters;
 if(!img.naturalWidth||!viewNear(e.x,e.w,110))return;
 const cx=e.x+e.w*.5-camX,y=e.y+e.h,wind=e.wind>0,rush=e.rush>0,beat=e.t*10,stunned=e.stun>0;
 ctx.save();
 penumbra12(cx,e.home.y+2,e.fly?27:42,6,.85);
 halo8(cx,y-e.h*.5,wind?85:61,stunned?'#26ffbdaa':wind?'#ff4723d9':'#ff422a70');
 ctx.translate(cx,y);ctx.scale(-e.dir,1);
 if(stunned)ctx.rotate(.18*Math.sin(23*time));
 if(e.mine){
  ctx.translate(0,-24);ctx.rotate(-e.t*3);
  ctx.drawImage(img,632,645,620,594,-34,-33,68,66);
  halo8(-7,0,18+4*Math.sin(9*time),'#ff3111dc')
 }else if(e.gun){
  const recoil=clamp((e.cool-1.43)/.22,0,1),angle=wind?clamp((-e.aim+e.y+23)/Math.max(58,Math.abs(P.x-e.x)),-.44,.44):0;
  ctx.drawImage(img,180,991,410,189,-18,-25,56,26);
  ctx.translate(12,-35);ctx.rotate(angle+.026*Math.sin(e.t*5));
  ctx.drawImage(img,2,715,616,288,-57+recoil*7,-26,87,41);
  if(wind){
   const r=1-e.wind/.73;
   const g=ctx.createLinearGradient(-58,0,-428,0);g.addColorStop(0,'#ff6936');g.addColorStop(1,'#ff402300');
   ctx.fillStyle=g;ctx.fillRect(-428,-2,372,3);
   halo8(-49,0,28+18*r,'#ff3929fb');circle(-49,0,12,'#fff7cc',2,r)
  }
 }else if(e.fly){
  ctx.translate(0,-24);ctx.rotate(rush?-.45:Math.sin(beat*.35)*.11);
  const open=wind?.34:-.12+.075*Math.sin(beat*2);
  // Wing root at the hinge of the mantis shell.
  ctx.save();ctx.translate(5,-14);ctx.rotate(open);
  ctx.drawImage(img,1058,77,196,254,-1,-21,30,39);ctx.restore();
  ctx.drawImage(img,638,67,423,487,-58,-35,64,74);
  halo8(-21,-8,wind?30:13,'#ff4927d9')
 }else{
  const stride=wind||rush||stunned?0:Math.sin(beat*Math.max(.7,Math.abs(e.vx/90)));
  const crouch=wind?Math.sin(Math.PI*(1-e.wind/.47))*8:0;
  ctx.translate(0,crouch-2*Math.abs(stride));ctx.rotate(rush?.085:stride*.021);
  ctx.drawImage(img,3,81,617,313,-47,-64,93,47);
  // Rotate each paw about its own ankle, preserving foot contact.
  for(const [x,w,k] of [[3,170,1],[173,166,-1],[339,123,1],[462,158,-1]]){
   const dx=-47+(x-3)*93/617,sw=w*93/617;
   ctx.save();ctx.translate(dx+sw*.5,-18);ctx.rotate(stride*k*.27+(rush?.32*k:0));
   ctx.drawImage(img,x,392,w,147,-sw*.5,-1,sw,20-Math.max(0,k*stride)*5-crouch);ctx.restore()
  }
  halo8(-34,-31,wind?24:12,'#ff4014ef')
 }
 ctx.restore();
 if(stunned){
  for(let i=0;i<3;i++){const a=t*6+i*2.094;halo8(cx+Math.sin(a)*22,y-e.h-19+Math.cos(a)*5,10,'#83ffecff')}
 }else if(wind&&!e.gun){
  const z=1-e.wind/.47;
  ctx.save();ctx.translate(cx,y-e.h-27);ctx.scale(1+z*.25,1+z*.25);
  halo8(0,0,25,'#ff2200eb');ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,0);ctx.lineTo(0,15);ctx.lineTo(-11,0);ctx.closePath();
  ctx.fillStyle='#ba1918';ctx.fill();ctx.strokeStyle='#ffdaa1';ctx.lineWidth=1.5;ctx.stroke();
  line9(0,-8,0,2,3,'#fffde0');line9(0,5,0,8,3,'#fffde0');ctx.restore()
 }
}
function drawField(){
 for(const s of shots){
  const x=s.x-camX,c=s.reflected?'#58ffdd':'#ff4924';
  line9(x,s.y,x-s.vx*.07,s.y-s.vy*.07,6,c+'9f');
  halo8(x,s.y,36,c);circle(x,s.y,8,c,5);circle(x,s.y,4,'#fffbd1',7)
 }
 if(ammo){
  const a=time*6,x=P.x+17-camX+Math.cos(a)*62,y=P.y+6+Math.sin(a)*32;
  halo8(x,y,30,'#61ffcb');circle(x,y,7,'#caffee',3);circle(x,y,4,'#fa7423',6)
 }
 if(pulse){
  const x=pulse.x-camX,y=pulse.y,r=pulse.r;
  ctx.save();ctx.globalAlpha=clamp(1-(time-pulse.at)/.43,0,1);
  const g=ctx.createRadialGradient(x,y,0,x,y,r+.1);
  g.addColorStop(.54,'#1aeeb800');g.addColorStop(.95,'#40ffb976');g.addColorStop(1,'#b8fff3e1');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();circle(x,y,r,'#bffff9',3);ctx.restore()
 }
}
function relay(l,t){
 const x=l.x+21-camX,y=l.y+133;
 const k=l.alive?0:clamp((time-l.at)/.61,0,1);
 if(k>=1)return;
 ctx.save();ctx.translate(x,y);
 const v=k*k*(3-2*k);
 if(art.pillars.naturalWidth){
  ctx.drawImage(art.pillars,455,0,346,714,-33,-133-350*v,66,133);
  ctx.drawImage(art.pillars,455,714,346,532,-33,187*v,66,99)
 }
 if(!k){
  const near=Math.hypot(l.x-P.x,l.y+133-P.y)<239;
  halo8(0,0,61,near?'#27ffd6b0':'#08fcbf89');
  circle(0,0,32,'#073638',4);circle(0,0,32,'#83ffe3',1.5);
  if(near)circle(0,0,32,'#fffcdc',3.5,force);
  for(const s of [-1,1]){
   const a=s*(43+Math.sin(t*4)*4);
   line9(a,0,a-s*8,-9,3,'#b4fff3');line9(a,0,a-s*8,9,3,'#b4fff3')
  }
 }ctx.restore()
}

function paint(t){
 ctx.save();background(t);
 const playerGlow=ctx.createLinearGradient(0,165,0,534);
 playerGlow.addColorStop(0,'#11253700');playerGlow.addColorStop(.76,'#07163553');playerGlow.addColorStop(1,'#090e2e91');
 ctx.fillStyle=playerGlow;ctx.fillRect(-16,165,W+32,402);
 for(const f of platforms)platform(f,t);
 v7Checkpoints(t,beacons.slice(1));
 for(const g of gems)if(!g.got&&viewNear(g.x,0,30)){
  const x=g.x-camX,y=g.y+Math.sin(time*3.7+g.id)*4;
  v7Glow(x,y,25,.95,'amber');v7Paint('shard',x-13,y-13,26,26)
 }
 for(const e of enemies)if(e.alive)drawHunter(e,t);
 drawField();
 if(boss)encounter(t);
 if(ending){ctx.save();ctx.globalAlpha=clamp((1.86-ending+time)*.32,0,.65);halo8(W*.5,150,520,'#ffeaaeae');ctx.restore()}
 if(!boss&&zone===5&&art.horologist.naturalWidth){
  const x=(arena-P.x)*.31,y=163+22*Math.sin(t*1.3);
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=1;
  for(const d of [-1,1]){ctx.save();ctx.scale(d,1);ctx.translate(25,0);ctx.rotate(.33*Math.sin(t*3.8));ctx.drawImage(art.horologist,633,56,621,467,-15,-30,108,76);ctx.restore()}
  ctx.drawImage(art.horologist,105,0,416,619,-31,-39,62,93);ctx.restore()
 }
 ctx.restore()
}
function front(t){
 ctx.save();
 for(let i=0;i<34;i++){
  const x=i*1152+42-camX*1.22;
  if(x< -114||x>W+120)continue;
  ctx.globalAlpha=1;
  if(paint12.naturalWidth)art12(3,x-92,461+17*Math.sin(i*17),199,141)
 }
 ctx.restore()
}
return {enter,cancel,get gravity(){return held?Math.max(force,.03):0},get podium(){return art.platforms},initialize,save,saved,clear,leave,step,paint,front,progress,tip,near,retry,platforms,sky:art.meridian,get boss(){return boss},get keeper(){return owl},get width(){return end},get arena(){return arena}}
})();
