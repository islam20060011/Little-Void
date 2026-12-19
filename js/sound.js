'use strict';
const media9={"score": "audio/score.mp3", "pulse": "audio/pulse.mp3", "gong": "audio/gong.mp3", "battle": "audio/battle.mp3", "jump": "audio/jump.mp3", "charge": "audio/charge.mp3", "flight": "audio/flight.mp3", "rock": "audio/rock.mp3", "break": "audio/break.mp3", "wind": "audio/wind.mp3", "fire": "audio/fire.mp3", "dash": "audio/dash.mp3", "hit": "audio/hit.mp3", "cut": "audio/cut.mp3"};
// Little Void original procedural sound design. No media downloads or frame-loop work.
(()=>{
 const legacy=beep, Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 const floor=.0002, profiles=[
  {root:130.813,harm:[0,7,14,19],cut:430,wind:620,next:5.3},
  {root:146.832,harm:[0,7,12,16],cut:550,wind:990,next:3.9},
  {root:116.541,harm:[0,5,12,19],cut:370,wind:470,next:4.8},
  {root:138.591,harm:[0,7,13,21],cut:480,wind:1240,next:3.5},
  {root:110,harm:[0,7,12,15],cut:330,wind:360,next:3.1}
 ];
 const state={fx:null,bed:null,master:null,noise:null,wind:null,pads:[],charge:null,play:false,zone:-1,next:0,phrase:0,nextHit:-1,timer:0,savedMuted:null};
 const fxUI=document.getElementById('pauseMenu').querySelector('.pauseBtns');
 let sound;
 try{
  muted=localStorage.getItem('lv-muted')==='1'||muted;
  if(fxUI&&fxUI.appendChild){
   sound=document.createElement('button');sound.type='button';sound.id='lvSoundBtn';sound.style.padding='7px 18px';sound.setAttribute('aria-label','تبديل الصوت');fxUI.appendChild(sound);
   sound.addEventListener('click',()=>{muted=!muted;syncMute();if(!muted)unlock()});
  }
 }catch(_){}
 function syncMute(fade=true){
  if(state.savedMuted===muted)return;
  state.savedMuted=muted;
  if(sound){sound.textContent=muted?(document.documentElement.lang==='en'?'Unmute':'تشغيل الصوت'):(document.documentElement.lang==='en'?'Mute':'كتم الصوت');sound.setAttribute('aria-pressed',String(!muted))}
  try{localStorage.setItem('lv-muted',muted?'1':'0')}catch(_){}
  if(state.master&&fade)to(state.master.gain,muted?0:.83,.035);
 }
 function to(param,val,decay=.12){const t=AC.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(val,t,decay)}
 function filtered(node,type,hz,q=0){const f=AC.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;node.connect(f);return f}
 function busFor(bus='fx'){return bus==='bed'?state.bed:bus==='wet'?state.wet:state.fx}
 function osc(freq,d,o={}){
  const t=AC.currentTime+(o.when||0), v=o.v||.08, a=o.a||.012, end=t+d;
  const src=AC.createOscillator(),g=AC.createGain();src.type=o.type||'sine';
  src.frequency.setValueAtTime(Math.max(32,freq),t);
  if(o.end)src.frequency.exponentialRampToValueAtTime(Math.max(32,o.end),end);
  g.gain.setValueAtTime(floor,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(d*.25,a));g.gain.exponentialRampToValueAtTime(floor,end);
  const sig=o.low?filtered(src,'lowpass',o.low,.25):src;
  sig.connect(g);g.connect(busFor(o.bus));
  if(o.space)g.connect(state.wet);
  src.start(t);src.stop(end+.012);
 }
 function texture(center,d,o={}){
  const t=AC.currentTime+(o.when||0), end=t+d, n=AC.createBufferSource(), g=AC.createGain();
  n.buffer=state.noise;
  const f=filtered(n,o.filter||'bandpass',center,o.q||.7);
  f.frequency.setValueAtTime(center,t);if(o.end)f.frequency.exponentialRampToValueAtTime(o.end,end);
  g.gain.setValueAtTime(floor,t);g.gain.exponentialRampToValueAtTime(o.v||.08,t+Math.min(d*.25,o.a||.014));g.gain.exponentialRampToValueAtTime(floor,end);
  f.connect(g);g.connect(busFor(o.bus));if(o.space)g.connect(state.wet);
  n.start(t,Math.random()*1.35);n.stop(end+.01);
 }
 function chime(freq,d=.45,v=.10,when=0,bed=false){
  const o={v,when,space:!bed,bus:bed?'bed':'fx',a:bed?.055:.006};
  osc(freq,d,o);
  osc(freq*2.003,d*.62,{...o,v:v*.26});
  osc(freq*2.74,d*.37,{...o,v:v*.17});
 }
 function continuousOsc(type,freq,target){
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=freq;g.gain.value=floor;target?g.connect(target):g.connect(state.bed);o.connect(g);o.start();return {o,g};
 }
 function setup(){
  if(state.master)return;
  AC=AC||new Audio({latencyHint:'interactive'});
  const master=AC.createGain(),sfx=AC.createGain(),bed=AC.createGain(),lim=AC.createDynamicsCompressor();
  master.gain.value=muted?0:.83;sfx.gain.value=.92;bed.gain.value=.0002;
  lim.threshold.value=-15;lim.knee.value=15;lim.ratio.value=4;lim.attack.value=.008;lim.release.value=.21;
  filtered(sfx,"lowpass",5400,.55).connect(master);bed.connect(master);master.connect(lim);lim.connect(AC.destination);
  state.fx=sfx;state.bed=bed;
  const wet=AC.createGain(),delay=AC.createDelay(.4),feedback=AC.createGain(),f=AC.createBiquadFilter();
  wet.gain.value=.11;delay.delayTime.value=.165;feedback.gain.value=.28;
  f.type='lowpass';f.frequency.value=2100;wet.connect(delay);delay.connect(f);f.connect(feedback);feedback.connect(delay);f.connect(sfx);
  state.wet=wet;
  const sr=AC.sampleRate,b=AC.createBuffer(1,sr*2,sr),ch=b.getChannelData(0);
  let seed=6932,sm=0;
  for(let i=0;i<ch.length;i++){seed=(Math.imul(1664525,seed)+1013904223)|0;const w=(seed>>>0)/2147483648-1;sm=.92*sm+.08*w;ch[i]=.6*w+.4*sm}
  state.noise=b;
  const wind=AC.createBufferSource();wind.buffer=b;wind.loop=true;
  const wf=filtered(wind,'bandpass',520,.5),wg=AC.createGain();wg.gain.value=.14;wf.connect(wg);wg.connect(bed);wind.start();state.wind={f:wf,g:wg};
  const cf=AC.createBiquadFilter();cf.type='lowpass';cf.frequency.value=1200;cf.connect(sfx);
  state.charge=continuousOsc('sine',88,cf);
  state.master=master;init9();
 }
 function unlock(){
  try{
   if(!state.master&&muted)return;
   setup();
   if(AC.state!=='running'){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}
   if(!state.timer)state.timer=setInterval(transport,120);
   transport();
  }catch(_){}
 }
 const music=document.getElementById('music9'),fx=document.getElementById('fx9');
 for(const el of [music,fx]){
 try{el.value=localStorage.getItem("X"+el.id)??el.value}catch{}
 el.oninput=()=>{try{localStorage.setItem("X"+el.id,el.value)}catch{};transport()}
 }
 function init9(){
 state.buffers={};
 const decode=k=>{return fetch(media9[k]).then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()}).then(bytes=>AC.decodeAudioData(bytes)).then(b=>state.buffers[k]=b)};
 for(const key of Object.keys(media9).slice(4))decode(key).catch(()=>{});decode('gong').catch(()=>{});
 Object.assign(media9,{city:'city/slipstream.mp3',hourkeeper:'city/overclock.mp3'});for(const k of ['score','pulse','battle','city','hourkeeper']){
 const song=new window.Audio(),gain=AC.createGain();
 song.preload=k==='score'?'auto':'none';song.src=media9[k];song.loop=true;gain.gain.value=0;AC.createMediaElementSource(song).connect(gain);gain.connect(state.bed);state[k]={song,gain}
 }
 window.voice9=(kind,pos=0)=>{
 if(muted||!state.master)return;
 const pan=AC.createStereoPanner();pan.pan.value=clamp(pos,-.75,.75);pan.connect(state.fx);
 function sample(rate,gain){
 if(!state.buffers.gong){chime(196*rate,3,.22);return}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=state.buffers.gong;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g);g.connect(pan);s.start()
 }
 if(state.buffers[kind]&&!['gong','reply'].includes(kind)){
 const src=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;src.buffer=state.buffers[kind];
 const strength={cut:.77,hit:.95,dash:.83,fire:.7,wind:.31,rock:.54,break:.81,flight:.44,charge:.28,jump:.36}[kind]||.48;
 g.gain.value=strength;src.playbackRate.value=(.94+Math.random()*.1)*(kind==='cut'?1.23-atkPow*.52:1);
 if(kind==='dash'){pan.pan.setValueAtTime(-pos,t);pan.pan.linearRampToValueAtTime(pos,t+.23)}
 src.connect(g);g.connect(pan);src.start();if(kind==='charge')state.hold13=g;
 if(kind==='cut'&&state.hold13)to(state.hold13.gain,0,.028);return}
 if(kind==='charge'||kind==='jump')return;
 if(kind==='gong'){sample(1,.94);osc(107,.86,{end:47,v:.36});texture(540,.48,{end:100,v:.32});return}
 if(kind==='reply'){sample(1.5,.38);return}
 const n=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;
 if(kind==='dash'){pan.pan.setValueAtTime(-pos,t);pan.pan.linearRampToValueAtTime(pos,t+.25);osc(260,.25,{end:44,v:.25});texture(830,.28,{end:2400,v:.29})}
 if(kind==='cut'){osc(335+P.atkCombo*63,.145,{end:92,v:.18});if(atkPow>.35){osc(121,.47,{end:45,v:.35});chime(586,.35,.086,.036)}}
 if(kind==='hit'){osc(177,.19,{end:51,v:.38});texture(2500,.12,{v:.31,end:480});chime(735,.19,.085)}
 if(kind==='break'){osc(78,1.75,{end:35,v:.44});texture(1600,.64,{end:145,v:.44,space:true})}
 const [hz,end,d,v]=({dash:[2700,250,.38,.93],break:[540,86,1.8,.59],flight:[880,280,.85,.27],rock:[380,94,.6,.43],fire:[1740,240,.36,.84],wind:[260,870,.52,.34],cut:[2800,310,.4,.91],hit:[690,160,.26,.58]})[kind];
 n.buffer=state.noise;const q=filtered(n,'bandpass',hz,.72);q.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(floor,t);g.gain.linearRampToValueAtTime(v,t+(kind==='wind'?.34:.016));g.gain.exponentialRampToValueAtTime(floor,t+d);
 q.connect(g);g.connect(pan);n.start(t,Math.random()*.14);n.stop(t+d);
 if(['hit','fire','break','rock'].includes(kind))osc(kind==='fire'?244:122,d,{end:48,v:.25,type:'triangle',low:650})
 }
 }
 function transport(){
 syncMute();if(!state.master||AC.state!=='running')return;
 const menu161=mode==='menu',play=!document.hidden&&!paused&&(mode==='play'||mode==='replay'||menu161),age=openingBell===null?99:time-openingBell;
 if(inCity&&!state.cityLive)state.city.song.currentTime=0;
 if(inCity&&City.boss&&!state.duel17)state.hourkeeper.song.currentTime=0;
 state.cityLive=inCity;state.duel17=inCity&&City.boss;
 const danger=enemies.some(e=>e.alive&&Math.abs(e.x-P.x)<(e.type==='boss'?680:320)&&Math.abs(e.y-P.y)<260);
 to(state.bed.gain,play?music.value/100:0,.14);to(state.fx.gain,play?fx.value/100:0,.05);
 const boss=enemies.find(e=>e.type==='boss'&&e.alive&&e.state!=='sleep'),duel=!menu161&&!!boss&&P.x>9050;
 const passage=!inCity&&!menu161&&!duel&&!bossDefeated&&P.x>(state.passage153?7580:7830);
 if(!menu161&&!inCity&&P.x>7100&&!state.warmPass){state.warmPass=true;state.pulse.song.preload='auto'}
 if(!menu161&&!inCity&&P.x>8650&&!state.warmBoss){state.warmBoss=true;state.battle.song.preload='auto'}
 if(duel&&!state.duel14){state.battle.song.currentTime=0;sound9('break')}
 if(passage&&!state.passage153)state.pulse.song.currentTime=0;
 if(mode==='play'&&!dojo&&time<(state.last153??0))state.score.song.currentTime=0;
 state.last153=time;state.duel14=duel;state.passage153=passage;
 for(const [track,level] of [[state.city,inCity&&!City.boss?.69:0],[state.hourkeeper,inCity&&City.boss?.77:0],[state.score,inCity?0:menu161?.39:duel||passage?0:age<3.75?.29:danger?1.03:.91],[state.pulse,passage?.96:0],[state.battle,duel?.95+boss.phase*.035:0]]){
 const {song,gain}=track,active=play&&!muted&&Number(music.value)>0&&level>0;
 to(gain.gain,active?level:0,play?(age<3.75?.12:.39):.1);
 if(active&&song.paused&&!song.error&&!track.pending){track.pending=true;song.play().catch(()=>{}).finally(()=>track.pending=false)}
 if(!active&&!song.paused&&gain.gain.value<.012)song.pause()
 }
 const tide=inCity&&City.gravity,hold=!menu161&&play&&!muted&&(atkCharging||tide),level=tide||clamp(atkCharge/.7,0,1);
 to(state.charge.g.gain,hold?.014+level*.021:floor,.04);to(state.charge.o.frequency,(tide?98:146.83)*Math.pow(2,level),.075);
 to(state.wind.g.gain,play&&!menu161?[.032,.023,.013,.043,.02][zoneAt(P.x)]:0,.8)
 }
 function design(f,d,type,v,slide,delay){
  if(!state.master||muted||AC.state!=='running')return;
  if(delay&&(
   (f===1500&&slide===-700)||(f===1700&&slide===-900)||(f===2090&&slide===-900)||(f===3200&&slide===-1900)||(f===880&&slide===-420)||(f===120&&slide===-60)||(f===788&&slide===0)))return;
  // Companion partials now part of the authored cue instead of separate raw beeps.
  if((f===496&&d===.4)||(f===660&&slide===-420&&d===.28))return;
  if((f===520&&d===.12)||(f===620&&d===.12)){ // ground / wall jump
   osc(f===520?228:291,.14,{type:'triangle',end:f===520?482:589,v:.126,low:1350});
   osc(128,.11,{end:82,v:.13});texture(510,.11,{end:990,v:.105});
  }else if(f===950&&slide===-560){ // dash, light vacuum bite + long air tail
   osc(123,.19,{type:'triangle',end:49,v:.17,low:1120});texture(1770,.26,{end:370,v:.21});texture(3700,.14,{end:920,v:.084,when:.018,space:true});
  }else if(f>=780&&f<=1150&&slide===-750){ // released sword
   const p=Math.max(0,Math.min(1,(1150-f)/350));
   to(state.charge.g.gain,floor,.013);state.lastCharge=floor;
   texture(3850-p*920,.135+p*.28,{end:420,v:.20+p*.13,a:.007,space:true});
   osc(183-p*62,.16+p*.19,{type:'triangle',end:55,v:.15+p*.11,low:1600});
   chime(682-p*160,.16+p*.22,.045+p*.045,.035);
   if(p>=.6){texture(695,.35,{end:212,v:.105,when:.064,space:true});osc(108,.36,{end:43,v:.10,when:.055})}
  }else if(f===720&&slide===540){ // spring, ascending coil plucks
   for(let i=0;i<4;i++)osc(195*Math.pow(1.275,i),.21,{type:'triangle',end:254*Math.pow(1.25,i),v:.080-i*.011,when:i*.027,low:1420});
   texture(750,.23,{end:1920,v:.15});osc(121,.14,{end:68,v:.11});
  }else if(f===248&&slide===0){ // first bronze bell
   sound9('gong',-.22);
  }else if(f===395&&slide===0){sound9('reply',.62)
  }else if(f===2400&&slide===-1500){ // crystal shield shatter
   texture(3610,.22,{end:1600,v:.25,a:.005,space:true});
   chime(1731,.46,.085);chime(1307,.38,.064,.041);chime(2089,.24,.051,.067);
   osc(149,.14,{end:76,v:.16});
  }else if(f===340&&slide===-260){ // death/recovery
   osc(137,.53,{end:39,type:'triangle',v:.238,low:1200});texture(1240,.55,{end:193,v:.21,space:true});chime(297,.54,.086,.18);
  }else if(f===140&&slide===-50){ // landing
   osc(110,.13,{end:43,v:.15});texture(320,.14,{end:140,v:.12,a:.006});
  }else if(f===1900&&type==='square'){ // armoured block
   if(AC.currentTime<state.nextHit)return;state.nextHit=AC.currentTime+.047;
   texture(2030,.20,{end:810,v:.20,q:1.15,space:true});
   osc(491,.18,{end:274,type:'triangle',v:.12,low:1950});chime(1144,.22,.061,.017);
  }else if(type==='square'||type==='sawtooth'){ // body impacts and powerful attacks
   osc(f*.49,d,{type:'triangle',end:Math.max(46,(f+slide)*.49),v:v*1.16,when:delay,low:Math.min(2250,f*6)});
   texture(Math.min(3200,f*3.8),d*.8,{v:v*.90,end:Math.max(165,Math.min(2900,(f+slide)*3.5)),when:delay,space:d>.25});
  }else if((f===1318||f===1975||f===1560||f===2090||f===1250||f===784||f===1175||f===1568||f===1040||f===880)&&d>=.14){ // route, collection and gate cues
   chime(f*.70,d*1.6,v*.80,delay);
  }else{
   osc(f*.8,d,{end:slide?Math.max(42,(f+slide)*.8):0,type:type==='triangle'?'triangle':'sine',low:3250,v:v*.75,when:delay,space:d>.28});
   if(d>.16)texture(Math.min(3100,f*1.3),d*.86,{v:v*.32,end:Math.max(105,Math.min(3500,f+slide)),when:delay});
  }
 }
 beep=function(f,d,type='sine',v=.12,slide=0,delay=0){
  if(!state.master||muted)return;
  try{
 if(f===788||f===880&&slide===500||f===1320&&slide===-500)return;
 if(f===210&&slide===-120)return sound9('hit');
 if([980,920,1050,300].includes(f)&&slide>0)return sound9('wind',enemyPan);
 if([720,640,1400,520].includes(f)&&slide<0)return sound9('fire',enemyPan);
 if((f===520||f===620)&&d===.12)return sound9('jump');if(f===950&&slide===-560)return sound9('dash',P.dashDir*.72);if(slide===-750)return sound9('cut',P.face*.3);
 design(f,d,type,v*.75,slide,delay)}catch(_){legacy(f,d,type,v*.53,slide,delay)}
 };
 window.resume13=unlock;syncMute();
 addEventListener('pointerup',unlock,{capture:true,passive:true});
 addEventListener('pointerdown',unlock,{capture:true,passive:true});
 addEventListener('keydown',e=>{if(!e.repeat)unlock()},{passive:true});
 ['playBtn','restartBtn','resumeBtn'].forEach(id=>document.getElementById(id).addEventListener('click',unlock));
 ['pauseBtn','quitBtn'].forEach(id=>document.getElementById(id).addEventListener('click',transport));
 document.addEventListener('visibilitychange',()=>{
  transport();
  if(!state.master)return;
  if(document.hidden){
   // Allow the bed to fade, then stop the audio render thread in a hidden tab.
   setTimeout(()=>{if(document.hidden&&AC.state==='running'){const p=AC.suspend();if(p&&p.catch)p.catch(()=>{})}},320);
  }else unlock();
 });
})();

