'use strict';
const gfxSelect=document.getElementById('detailPick');
gfxSelect.value=gfxMode;
gfxSelect.addEventListener('change',()=>{
 const next=gfxSelect.value;if(!['auto','high','fast'].includes(next))return;
 gfxMode=next;try{localStorage.setItem('lv-detail-v6',gfxMode)}catch(_){}
 quality=next==='high'?0:next==='fast'?2:coarseRender?1:0;_fpsAcc=_fpsN=_fpsT=0;_qCool=3;viewW=0;resize();
});
const $v=id=>document.getElementById(id),hub=$v('hub'),gh=$v('ghost16'),hero16=new Image();
hero16.src='assets/hero16-1.webp';
const fetch16=(k,f)=>{try{return JSON.parse(localStorage.getItem('void16.'+k))??f}catch{return f}};
let en16=fetch16('en',false),record16=fetch16('record',{stars:0,tries:0,ach:[],badge:-1,best:0}),replays16=fetch16('ghost',true);
let storeOK=true;
function save16(){try{for(let [k,v] of Object.entries({record:record16,en:en16,ghost:replays16}))localStorage.setItem('void16.'+k,JSON.stringify(v))}catch{storeOK=false}}
const L=(ar,en)=>en16?en:ar;
const stages16=[
 ['أطراف الابتلاع','The Outer Rim','M4 17Q7 15 7 10Q7 5 12 5Q17 5 17 10Q17 15 20 17ZM10 19Q12 23 14 19M12 2V5M10 9L12 7L14 9L12 11Z'],
 ['المدينة المعلّقة','The Hanging City','M2 13H22L16 16L12 22L8 16ZM5 13V8L7 5L9 8V13M10 13V5L12 1L14 5V13M16 13V8L18 5L20 8V13'],
 ['مكتبة الزمن','Library of Time','M2 5Q7 4 12 8Q17 4 22 5V18Q17 17 12 21Q7 17 2 18ZM12 8V21M7 2H17M5 9L9 10M15 10L19 9M5 13L9 14M15 14L19 13'],
 ['المنجم البنفسجي','Violet Mines','M12 2L16 8L12 22L8 8ZM10 19L3 15L2 8L7 11M14 19L21 15L22 8L17 11M8 8H16'],
 ['حدائق التيارات','Gardens of the Currents','M12 22C1 19 3 12 2 10Q8 11 12 18Q16 11 22 10C21 17 19 19 12 22ZM12 16Q5 9 12 2Q19 9 12 16ZM3 6L7 8M21 6L17 8'],
 ['القلب','The Heart','M12 2L14 8L21 12L14 16L12 22L10 16L3 12L10 8ZM5 8Q12 -2 19 8M5 16Q12 26 19 16M11 12L12 11L13 12L12 13Z']
];
const sig16=i=>uiIcon('<path d="'+stages16[i][2]+'"/>');
const menuS16=[uiIcon('<path d="M6 3L21 12L6 21Z"/>'),uiIcon('<path d="M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21"/>'),uiIcon('<path d="M7 3H17V8Q17 16 12 16Q7 16 7 8ZM7 5H3Q3 11 8 11M17 5H21Q21 11 16 11M12 16V21M7 21H17"/>'),uiIcon('<circle cx="12" cy="12" r="4"/><path d="M10 2H14L15 5L19 5L22 10L19 12L22 15L19 20L15 19L14 22H10L9 19L5 20L2 15L5 12L2 9L5 4L9 5Z"/>'),uiIcon('<path d="M3 18L17 4L21 3L20 7L6 21ZM4 13L11 20M3 3L10 10M14 14L21 21"/>')];
const awards16=[
 ['أول صدى','First Echo','اقرع جرس القرية','Ring the village bell'],
 ['مهندس الجسور','Bridgewright','أنزل المنصة بقطع السلسلة','Cut the chain and lower the bridge'],
 ['جامع الضوء','Lightkeeper','اجمع ٨ شظايا في جولة واحدة','Collect 8 shards in one run'],
 ['اندفاع نجمي','Star Surge','استخدم الداش بكامل الطاقة','Dash at full power'],
 ['كاسر الأختام','Sealbreaker','اكسر كريستالة تحصين الحارس','Break a guardian shield crystal'],
 ['قاهر الخسوف','Eclipse Victor','اهزم حارس الشق','Defeat the Rift Guardian']
];
let page16='home',idx16=0,items16=[],focus16='',at16=performance.now(),mouse16=[.65,.5],look16=[0,0],old16=[],repeat16=0,trial16=0,notice16=[],until16=0,callUntil16=0,run16={},rating16=0;
const stars16=(n,big='')=>'<span class="stars16 '+big+'">'+[1,2,3].map(i=>uiIcon(starD,i<=n?'won':'')).join('')+'</span>';
const tags16=()=>['الجرس|Bell','الزاحف والطائر|Crawler & Flier','الشاحن|Charger','القافز|Hopper','برج المقذوفات|Turret','المنقض والمنقسم|Diver & Splitter','قاذف الأقواس|Arc Thrower','الدرع المداري|Orbital Shield','حارس الشق|Rift Guardian'].map(x=>x.split('|')[+en16]);
function label16(){
 $v('rotateHint').textContent=L('أدر الهاتف بالعرض للعب بملء الشاشة','Rotate your phone to play in landscape');
 for(const [id,ar,en] of [['fsBtn','ملء الشاشة','Fullscreen'],['pauseBtn','إيقاف مؤقت','Pause'],['chargeWrap','طاقة الاندفاع النجمي','Star Dash energy'],['btnDash','داش','Dash'],['btnJump','قفز','Jump'],['btnPull','جذب وطرد','Gravity pulse'],['btnAtk','سيف','Blade'],['routeTrack','تقدم المرحلة','Stage progress']]){
 const el=$v(id);el.title=L(ar,en);el.setAttribute('aria-label',el.title)}
 $v('comboLbl').textContent=L('ضربات متتالية','COMBO');document.documentElement.lang=en16?'en':'ar';$v('powerLabel16').textContent=L('داش','DASH');
 for(const e of [hub,gh,$v('call16'),$v('prize16'),$v('pauseMenu'),$v('tip8')])e.dir=en16?'ltr':'rtl';
 for(const [id,a,b] of [['resumeBtn','متابعة','Resume'],['restartBtn','إعادة المحاولة','Restart'],['quitBtn','القائمة الرئيسية','Main Menu']])$v(id).textContent=L(a,b);
 document.querySelector('#pauseMenu h2').textContent=L('إيقاف مؤقت','Paused');
 for(const [i,el] of [...document.querySelectorAll('#pauseMenu label')].entries())el.firstChild.nodeValue=L(['الموسيقى','المؤثرات','جودة الصورة'][i],['Music','Effects','Quality'][i]);
 [...gfxSelect.options].forEach((o,i)=>o.text=L(['تلقائية','عالية','أداء'][i],['Auto','High','Performance'][i]));
 if($v('lvSoundBtn'))$v('lvSoundBtn').textContent=muted?L('تشغيل الصوت','Unmute'):L('كتم الصوت','Mute');
 document.querySelectorAll('.btn small').forEach(el=>el.textContent=({btnPull:L('جذب','Pull'),btnAtk:L('سيف','Blade'),btnDash:L('داش','Dash'),btnJump:L('قفز','Jump')})[el.parentElement.id]||el.textContent)
}
function choose16(i,user=true){
 if(!items16.length)return;
 idx16=(i+items16.length)%items16.length;
 items16.forEach((e,k)=>e.classList.toggle('on',k===idx16));
 const el=items16[idx16];focus16=el.dataset.go;
 if(user){at16=performance.now();el.scrollIntoView({block:'nearest',inline:'nearest'})}
 if(page16==='map'&&focus16?.startsWith('node')){
 const j=Number(focus16.slice(4));
 const launch=$v('playSelected');launch.dataset.stage=focus16;
 launch.disabled=j>1;
 launch.textContent=j===1?(City.saved()?L('تابع المرحلة الثانية','Resume Stage 2'):L('ابدأ المرحلة الثانية','Play Stage 2')):j?L('مغلقة','Locked'):L('ابدأ المرحلة الأولى','Play Stage 1');
 hub.querySelector('.cap16').textContent='0'+(j+1)+'　/　06';$v('task16').textContent=j?'':L('اهزم حارس الشق  ·  ٣ دقائق أو أقل  ·  ٩ وفيات أو أقل  ·  ٨ شظايا على الأقل','Defeat the Rift Guardian  ·  3:00 or less  ·  Up to 9 deaths  ·  8+ shards');$v('mapText16').innerHTML=j===1?L('المدينة المعلّقة · العب المرحلة الثانية','The Hanging City · Play stage two'):j?stages16[j][+en16]+' · '+L('مغلقة — قيد التطوير','Locked · In development'):(record16.tries?L('سبق لعبها','Played')+(record16.best?'　'+L('أفضل وقت ','Best time ')+timer16(record16.best):''):L('ابدأ رحلتك من جرس القرية','Begin at the village bell'))
 }
}
function bind16(root,sel='[data-go]',i=0){
 items16=[...root.querySelectorAll(sel)];items16.forEach((el,k)=>{
 el.onpointerenter=e=>{if(e.pointerType==='mouse')choose16(k)};
 el.onclick=e=>{if(e.target.tagName==='INPUT')return;choose16(k);action16(el.dataset.go)}
 });choose16(i,false)
}
function timer16(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s%1)*10)}
function show16(key,i=0){
 document.body.dataset.screen=key;
 dojo=false;touchStar=null;spark='';sparkT=-10;lastDrag161=[0,0];Object.assign(menuHero162,{x:0,y:0,heat:0,phase:0,last:0,emotion:'calm',old:'calm',blend:1});document.body.classList.remove('training');hub.dataset.scene=key;
 page16=key;hub.hidden=false;gh.hidden=true;document.body.classList.remove('replay16');document.body.classList.add('hub16');label16();
 const bt=(go,txt,cl='key16')=>'<button class="'+cl+'" data-go="'+go+'">'+txt+'</button>';
 const row=v=>'<div class="row16">'+v+'</div>';
 const back=bt('back',L('رجوع','Back'));
 const sheet=(cap,head,inner,compact=false)=>'<section class="sheet16 '+(compact?'compact16':'')+'"><div class="cap16">'+cap+'</div><h2>'+head+'</h2>'+inner+'</section>';
 let out='';
 if(key==='home'){
 out='<section class="home16"><div class="word16" aria-label="Little Void"><small>LITTLE</small><span class="brand16"><span class="metal16">V</span><i class="eclipse16" aria-hidden="true"></i><span class="metal16">ID</span></span></div><div class="rune16">'+L('صدى الجرس','Echo of the Bell')+'</div>'+
 ['new','map','ach','settings','practice'].map((v,k)=>bt(v,jewel161(menuS16[k])+L(['لعبة جديدة','خريطة العوالم','الإنجازات','الإعدادات','تدريب'][k],['New Game','World Map','Achievements','Settings','Practice'][k]),'menu16')).join('')+'</section><div class="bottom16"><span>V18.0　'+(storeOK?'':'SESSION ONLY')+'</span><span>'+L('الأسهم للتنقّل　·　Enter / A للتأكيد','Arrows to navigate　·　Enter / A to select')+'</span></div>'
 }else if(key==='map'){
 out=sheet('01　/　06',L('خريطة العوالم','World Map'),'<div class="atlas16"><svg class="orbit" viewBox="0 0 1000 400" preserveAspectRatio="none"><path d="M90 220 C170 220 166 100 254 100 S340 220 417 220 S500 100 581 100 S660 220 745 220 S820 100 909 100" fill="none" stroke="#fdd593" stroke-width="1.8" stroke-dasharray="4 6"/></svg>'+stages16.map((a,k)=>bt('node'+k,'<span class="seal16"><canvas class="vista" width="180" height="180"></canvas>'+sig16(k)+(k?'<canvas class="padlock" width="128" height="128"></canvas>':'')+'</span><b>'+a[+en16]+'</b>'+(!k&&record16.tries?stars16(record16.stars):''),'node16 '+(k?'locked16':'open16'))).join('')+'</div><div id="mapText16" aria-live="polite"></div><div class="dim16" id="task16"></div>'+row(bt('playSelected',L('ابدأ المرحلة الأولى','Play Stage 1')).replace('<button','<button id="playSelected"')+back))
 }else if(key==='ach'){
 out=sheet(record16.ach.length+'　/　6',L('أوسمة فويد','Void’s Medals'),'<div class="dim16">'+L('اختر وسامًا حصلت عليه ليظهر بجوار شريط التقدّم.','Equip an earned medal to display it beside the progress bar.')+'</div><div class="awards16">'+awards16.map((a,j)=>bt('award'+j,jewel161(sig16(j))+'<b>'+a[+en16]+(record16.badge===j?' ✓':'')+'</b><span class="dim16">'+a[2+(+en16)]+'</span>','award16 '+(record16.ach.includes(j)?'earned16':''))).join('')+'</div>'+back)
 }else if(key==='settings'){
 let opt=(id,label,value)=>bt(id,'<b>'+label+'</b><span>‹ '+value+' ›</span>','setting16');
 let slider=(id,label)=>'<label class="setting16" data-go="'+id+'"><b>'+label+'</b><span><input dir="ltr" type="range" value="'+$v(id).value+'" aria-label="'+label+'"><output>'+$v(id).value+'</output></span></label>';
 out=sheet('LITTLE VOID',L('الإعدادات','Settings'),opt('lang',L('اللغة','Language'),L('العربية','English'))+opt('quality',L('جودة الصورة','Graphics'),gfxSelect.selectedOptions[0].text)+slider('music9',L('الموسيقى','Music'))+slider('fx9',L('المؤثرات','Effects'))+opt('mute',L('الصوت','Sound'),muted?L('مكتوم','Muted'):L('مفعّل','On'))+opt('ghost',L('إعادة الأشباح','Ghost replay'),replays16?L('مفعّلة','On'):L('متوقفة','Off'))+row(bt('full',L('ملء الشاشة','Fullscreen'))+bt('credits',L('عن اللعبة','Credits'))+back),true)
 }else if(key==='credits'){
 out=sheet('LITTLE VOID',L('الموسيقى','Music'),$v('credits14').innerHTML+'<br><bdi>II · Slipstream · Overclock</bdi>'+row(back),true)
 }else if(key==='practice'){
 out=sheet(passed161.length+' / 5',L('مرصد التدريب','Training Observatory'),school161(bt)+back)
 }else if(key==='encounters'){
 out=sheet('LITTLE VOID',L('تدريب على المواجهات','Encounter Practice'),'<div class="dim16">'+L('التدريب لا يغيّر النجوم أو الإنجازات.','Practice does not affect stars or achievements.')+'</div><div class="awards16">'+tags16().map((s,j)=>bt('trial'+j,s,'award16')).join('')+'</div>'+back)
 }else if(key==='cityWin'){
 const item=(a,x)=>'<div>'+a+'<strong>'+x+'</strong></div>';
 out=sheet('02　/　06',L('استعادت المدينة نبضها','The city awakens'),'<div class="stats16">'+item(L('الوقت','Time'),timer16(time))+item(L('الوفيات','Deaths'),deaths)+item(L('الشظايا','Shards'),shardCount+' / 48')+'</div>'+row(bt('cityAgain',L('العب مجددًا','Replay'))+bt('map',L('الخريطة','World Map'))+bt('home',L('الرئيسية','Main Menu'))))
 }else if(key==='win'){
 const stat=(a,x,b,o)=>'<div>'+a+'<strong>'+x+'</strong><small>'+(o?'✓ ':'')+b+'</small></div>';
 out=sheet(trial16?'PRACTICE':'01　/　06',trial16?L('اكتمل التدريب','Practice Complete'):L('اكتملت المرحلة','Stage Clear'),(trial16?'':stars16(rating16,'big16'))+'<div class="stats16">'+stat(L('الوقت','Time'),timer16(time),L('٣ دقائق أو أقل','3:00 or less'),time<=180)+stat(L('الوفيات','Deaths'),deaths,L('٩ أو أقل','9 or fewer'),deaths<=9)+stat(L('الشظايا','Shards'),shardCount+' / '+shards.length,L('٨ على الأقل','8 or more'),shardCount>=8)+'</div><div class="dim16">'+(record16.best?L('أفضل وقت ','Best time ')+'<bdi>'+timer16(record16.best)+'</bdi>　·　':'')+L('أطول سلسلة ضربات ','Best combo ')+bestCombo+'</div>'+row((trial16?'':bt('node1',L('المرحلة الثانية','Stage 2')))+bt('again',L('العب مجددًا','Play Again'))+bt('map',L('الخريطة','World Map'))+bt('home',L('الرئيسية','Main Menu'))))
 }
 hub.innerHTML=out+'<button class="wide161" aria-label="'+L('ملء الشاشة','Fullscreen')+'">'+uiIcon('<path d="M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14"/>')+'</button>';hub.querySelector('.wide161').onclick=toggleFullscreen;hub.scrollTop=0;bind16(hub,'[data-go]',i);
 if(key==='map'){
 const city=hub.querySelector('[data-go=node1]');city.classList.remove('locked16');city.classList.add('cityPreview','open16');city.setAttribute('aria-label',L('المدينة المعلّقة','The Hanging City'));city.querySelector('b').textContent=L('المدينة المعلّقة · 02','Hanging City · 02')+(fetch16('hourkeeper',0)?' ✓':'');
 hub.querySelectorAll('.node16').forEach((el,k)=>{
 el.style.cssText='--x:'+(9+16.37*k)+'%;--y:'+(k%2?31:63)+'%;--a:'+([23,77,77,23,23,77][k])+'%;--b:'+(17+33*Math.floor(k/2))+'%';
 const c=el.querySelector('.vista').getContext('2d'),im=[hero16,City.sky,hall,p10,hero16,hero16][k];
 const paintView=()=>{const [x,y,z]=[[.317,.19,.32],[.39,0,.33],[.28,.12,.43],[.54,.52,.31],[0,.05,.31],[.411,0,.155]][k],d=z*im.naturalWidth;
 c.filter='hue-rotate('+[0,0,10,92,205,323][k]+'deg)';c.drawImage(im,x*im.naturalWidth,y*im.naturalHeight,d,d,0,0,180,180)};
 if(im.naturalWidth)paintView();else im.addEventListener('load',paintView,{once:true})
 });
 const paint=()=>{if(icons14.naturalWidth)hub.querySelectorAll('.padlock').forEach(c=>c.getContext('2d').drawImage(icons14,604,0,650,622,0,0,128,128))};
 paint();if(!icons14.naturalWidth)icons14.addEventListener('load',paint,{once:true})
 }
 if(key==='settings')hub.querySelectorAll('input').forEach(input=>input.oninput=()=>{const el=$v(input.closest('label').dataset.go);el.value=input.value;el.dispatchEvent(new Event('input'));input.nextElementSibling.value=input.value})
}
function launch16(index=0){
 trial16=index;$v('trial10').selectedIndex=index;$v('playBtn').click();window.resume13?.()
}
function action16(v,d=1){
 if(v==='playSelected'&&$v('playSelected').disabled)return;
 if(v==='playSelected')return action16($v('playSelected').dataset.stage||'node0');
 if(v==='cityAgain')return City.enter(true);

 if(v==='encounters'){show16(v);return}
 if(page16==='encounters'&&v==='back'){show16('practice',5);return}
 if(v?.startsWith('drill')){lesson=+v.slice(5);dojo=true;document.body.classList.add('training');launch16();return}
 if(!v)return;
 if(v==='back'){if(page16==='credits')show16('settings',7);else show16('home',({map:1,ach:2,settings:3,practice:4})[page16]||0);return}
 if(v.startsWith('node')){if(v==='node0')launch16();else if(v==='node1')City.enter();return}
 if(v.startsWith('trial')){launch16(+v.slice(5));return}
 if(v.startsWith('award')){let n=+v.slice(5);if(record16.ach.includes(n)){record16.badge=record16.badge===n?-1:n;save16();show16('ach',n)}return}
 if(v==='again'){launch16(trial16);return}
 if(v==='home'){mode='menu';show16('home');return}
 if(v==='skip'){finishReplay();return}
 if(v==='speed'){replay.speed=replay.speed===45?90:replay.speed===90?180:45;$v('speed16').textContent=(replay.speed/30)+'×';return}
 if(v==='full'){toggleFullscreen();return}
 if(['map','new','ach','settings','practice','credits'].includes(v)){show16(v==='new'?'map':v);return}
 if(v==='lang')en16=!en16;
 else if(v==='quality'){gfxSelect.selectedIndex=(gfxSelect.selectedIndex+d+3)%3;gfxSelect.dispatchEvent(new Event('change'))}
 else if(v==='ghost')replays16=!replays16;
 else if(v==='mute'){if($v('lvSoundBtn'))$v('lvSoundBtn').click();else muted=!muted}
 else if(v==='music9'||v==='fx9'){let ip=items16[idx16].querySelector('input');ip.value=+ip.value+d*5;ip.oninput();return}
 else return;
 save16();show16('settings',idx16)
}
function nav16(code){
 if(mode==='play'){
 if(['start','back'].includes(code)&&paused){setPaused(false);return}
 if(code==='start'){setPaused(true);return}
 if(!paused)return;
 const keys=['resumeBtn','restartBtn','quitBtn','music9','fx9','detailPick','lvSoundBtn'].map($v).filter(x=>x&&x.getClientRects().length);
 let i=keys.findIndex(k=>k.classList.contains('pad14')),el=keys[Math.max(0,i)];
 if(code==='ok'&&el.tagName==='BUTTON'){el.click();return}
 const d=code==='left'||code==='up'?-1:1;
 if(['left','right'].includes(code)&&el.type==='range'){el.value=+el.value+d*5;el.dispatchEvent(new Event('input'));return}
 if(['left','right','ok'].includes(code)&&el===gfxSelect){gfxSelect.selectedIndex=(gfxSelect.selectedIndex+3+d)%3;gfxSelect.dispatchEvent(new Event('change'));return}
 if(code==='ok')return;keys.forEach(k=>k.classList.remove('pad14'));el=keys[(Math.max(i,0)+d+keys.length)%keys.length];el.classList.add('pad14');el.scrollIntoView({block:'nearest'});return
 }
 if(mode==='replay'){
 if(['start','back'].includes(code))finishReplay();
 else if(code==='ok')action16(focus16);else if(code==='fast')action16('speed');else choose16(idx16+1);return
 }
 if(code==='back'){if(page16==='win')action16('home');else if(page16!=='home')action16('back');return}
 if(code==='start'||code==='ok'){action16(focus16);return}
 const d=['left','up'].includes(code)?-1:1;
 if(page16==='settings'&&['left','right'].includes(code)&&idx16<6){action16(focus16,d);return}
 let step=1;
 if(['ach','practice','encounters'].includes(page16)&&['up','down'].includes(code))step=innerWidth<innerHeight?2:3;
 if(code==='left'||code==='right'){
 const cur=items16[idx16],rect=cur.getBoundingClientRect();
 const other=items16.map((el,i)=>({i,r:el.getBoundingClientRect()})).filter(o=>o.i!==idx16&&Math.abs(o.r.top-rect.top)<Math.max(10,rect.height*.6)&&(o.r.left-rect.left)*d>1).sort((a,b)=>Math.abs(a.r.left-rect.left)-Math.abs(b.r.left-rect.left));
 if(other.length){choose16(other[0].i);return}
 }
 if(page16==='map'&&code==='down'&&idx16<6){choose16(idx16<2?6:7);return}
 if(page16==='map'&&code==='up'&&idx16>=6){choose16(0);return}
 if(['ach','practice','encounters'].includes(page16)&&code==='down'&&idx16+step>=items16.length&&idx16!==items16.length-1){choose16(items16.length-1);return}
 choose16(idx16+step*d)
}
function start13(){
 let g=null;
 try{const pads=navigator.getGamepads?.();if(pads)for(const pad of pads){
 if(!pad?.connected)continue;
 if(!g)g=pad;if(pad.buttons.some(b=>b.pressed)){g=pad;break}
 }}catch{}
 start13.active163=g;
 if(!g){if(old16.length)old16=[];padBlock14=false;return}
 const b=[9,0,1,12,13,14,15,5].map(i=>g.buttons[i]?.pressed||g.buttons[i]?.value>.55);
 b[3]||=g.axes[1]<-.6;b[4]||=g.axes[1]>.6;b[5]||=g.axes[0]<-.6;b[6]||=g.axes[0]>.6;
 const now=performance.now(),i=b.findIndex((v,i)=>v&&(!old16[i]||i>=3&&i<=6&&now>=repeat16));
 if(!b[1]&&!b[2]&&!b[7]&&!g.buttons[2]?.pressed&&!g.buttons[3]?.pressed)padBlock14=false;
 if(i>=0&&(i===0||paused||mode!=='play')){
 repeat16=now+(old16[i]?145:370);padBlock14=true;nav16(['start','ok','back','up','down','left','right','fast'][i]);window.resume13?.()
 }
 old16=b
}
addEventListener('keydown',e=>{
 if(mode==='play'&&!paused)return;
 const code=({ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up',Escape:'back',KeyP:'start',KeyE:'ok',Enter:'ok',Space:mode==='replay'?'fast':'ok'})[e.code];
 if(code){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat||code==='up'||code==='down')nav16(code)}
 else if(e.code!=='Tab')e.stopImmediatePropagation()
},true);
addEventListener('pointermove',e=>{if(hub.hidden)return;at16=performance.now();mouse16=[e.clientX/innerWidth,e.clientY/innerHeight]},{passive:true});
let lastDrag161=[0,0],touchStar=null,starPos=[0,0,0],spark='',sparkT=-10;
const hall=new Image();hall.src='assets/hall-1.webp';
hub.addEventListener('pointerdown',e=>{
 if(page16!='home'||e.target.closest('button')||touchStar)return;
 const [x,y,r]=starPos;if(Math.hypot(e.clientX-x,e.clientY-y)>r)return;
 e.preventDefault();hub.setPointerCapture(e.pointerId);touchStar={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0,start:performance.now()/1000,moved:performance.now()/1000};lastDrag161=[0,0];spark='tap';sparkT=performance.now()/1000
});
hub.addEventListener('pointermove',e=>{
 let a=touchStar;if(!a||a.id!==e.pointerId)return;
 if(Math.hypot(e.clientX-a.x-a.u,e.clientY-a.y-a.v)>1.5)a.moved=performance.now()/1000;
 a.u=e.clientX-a.x;a.v=e.clientY-a.y;
 spark=Math.hypot(a.u,a.v)<11?'tap':Math.abs(a.u)>Math.abs(a.v)?a.u<0?'left':'right':a.v<0?'up':'down'
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])hub.addEventListener(ev,e=>{
 if(touchStar?.id!==e.pointerId)return;if(spark==='tap'&&performance.now()/1000-touchStar.start>.27)spark='charge';lastDrag161=[clamp(touchStar.u*32/starPos[2],-20,25),clamp(touchStar.v*32/starPos[2],-30,8)];touchStar=null;sparkT=performance.now()/1000;at16=performance.now();
 if(ev==='pointerup')beep(({tap:630,left:340,right:470,up:700,down:170,charge:260})[spark],.18,'sine',.06,spark==='down'?-90:210)
});
function sky161(w,h,t){
 const portrait=w<h,area=portrait?h*.46:h,ar=hero16.naturalWidth/hero16.naturalHeight||1.778;
 const ww=Math.max(Math.min(w,area*2.29),area*ar),hh=ww/ar,X=Math.min(0,(w-ww)*(portrait?.148:.24)),Y=0;
 if(hero16.naturalWidth){ctx.drawImage(hero16,X,Y,ww,hh);if(ww<w){let fade=ctx.createLinearGradient(ww*.77,0,ww+X,0);fade.addColorStop(0,'#090b1d00');fade.addColorStop(1,'#090b1d');ctx.fillStyle=fade;ctx.fillRect(ww*.77,0,w,area)}}
 const sunX=X+ww*.4905,sunY=Y+.103*hh,R=.0728*hh;
 // Area of overlap of two discs. The same transit drives the ambient exposure,
 // the chromosphere and the glint at second and third contact.
 const clock=((t+3)%21)/21*2-1;
 const dx=8*(.09*clock+.91*clock*clock*clock);
 const u=clamp(Math.abs(dx)*.5,0,1);
 const cover=2*(Math.acos(u)-u*Math.sqrt(1-u*u))/Math.PI;
 const dusk=cover*cover*(3-2*cover),corona=Math.pow(cover,6);
 const mx=sunX+R*dx,my=sunY-dx*R*.125;
 let x=X+ww*.245,ledge=area*.785,ss=Math.min(w/169,area/151);
 const im=City.podium,pw=Math.min(w*.454,area*1.03);
 if(im.naturalWidth){
  const pw2=pw/1246;
  ctx.drawImage(im,4,829,1246,351,x-pw*.5,ledge-48*pw2,pw,351*pw2)
 }
 ctx.save();ctx.fillStyle='#070d33';ctx.globalAlpha=.08+.69*dusk;ctx.fillRect(0,0,w,area);
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=.4*(1-dusk);
 let light=ctx.createRadialGradient(w*.245,area*.52,0,w*.245,area*.52,w*.62);
 light.addColorStop(0,'#ffbb56');light.addColorStop(1,'#ff724500');ctx.fillStyle=light;ctx.fillRect(0,0,w,area);
 ctx.globalAlpha=1;
 halo8(sunX,sunY,R*(5.2-2.5*dusk),dusk>.82?'#b493ff95':'#ffaf68bb');
 ctx.save();ctx.translate(sunX,sunY);
 for(let i=0;i<(quality===2?32:69);i++){
  const a=i*2.399963+t*.034,r=R*(1.23+(.5+.5*Math.cos(i*471+t*.5))**4*(1.8+.94*corona));
  ctx.save();ctx.rotate(a);ctx.globalAlpha=.06+(.14+.22*corona)*(.5+.5*Math.sin(i*9.1+t*.56));
  let ray=ctx.createLinearGradient(R,0,r,0);ray.addColorStop(0,'#ffdd9d');ray.addColorStop(1,'#fca86600');
  ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(R*.92,-R*.084);ctx.quadraticCurveTo(R*1.18,0,r,R*.05);ctx.lineTo(R*.95,R*.064);ctx.fill();ctx.restore()
 }
 ctx.restore();ctx.globalCompositeOperation='source-over';
 const disk=(x,y,r,g)=>{ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
 const fire=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,R);
 fire.addColorStop(0,'#fffef7');fire.addColorStop(.8,'#fff3c8');fire.addColorStop(1,'#ffb657');
 disk(sunX,sunY,R,fire);
 ctx.globalAlpha=clamp((7.9-Math.abs(dx))/3.2,0,1);
 const moon=ctx.createRadialGradient(mx+dx*R*.13,my,0,mx,my,R);
 moon.addColorStop(0,'#06081d');moon.addColorStop(.87,'#100e26');moon.addColorStop(1,'#322140');
 disk(mx,my,R*.99,moon);
 ctx.globalCompositeOperation='lighter';
 ctx.globalAlpha=corona;ctx.beginPath();ctx.arc(sunX,sunY,R,0,7);ctx.lineWidth=R*.036;ctx.strokeStyle='#fff7c6';ctx.stroke();
 const flare=Math.exp(-((Math.abs(dx)-.13)**2)*97);
 const fx=sunX+(dx<0?.92:-.92)*R,fy=sunY+(dx<0?-.38:.38)*R;
 ctx.globalAlpha=flare;halo8(fx,fy,1.19*R,'#ffbb61fa');
 ctx.translate(fx,fy);ctx.rotate(-.12);ctx.scale(1,.063);halo8(0,0,3.9*R,'#fffabaff');
 ctx.restore();
 if(!gustReduced){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<(quality===2?25:43);i++){let px=(i*.618+t*.002)%1*w,py=(1+(i*.471-t*.009)%1)%1*area*.89;ctx.globalAlpha=.24+.22*Math.sin(i+t*1.9);ctx.fillStyle='#ffe7b4';ctx.fillRect(px,py,1.6,1.6)}
 for(let j=0;j<2;j++){let z=(t+j*3.1)%6.8/1.38;if(z>1)continue;
 let x=w*(.59+j*.28-z*.31),y=area*(.015+z*.375),a=x+w*.123,b=y-area*.149;
 let g=ctx.createLinearGradient(x,y,a,b);g.addColorStop(0,'#fffadb');g.addColorStop(.16,'#ffa368ae');g.addColorStop(1,'#ffb96d00');if(Math.hypot(x-mx,y-my)<R*1.25||Math.hypot(a-mx,b-my)<R*1.25||Math.abs(dx)<1.9)continue;ctx.globalAlpha=Math.sin(z*Math.PI);ctx.strokeStyle=g;ctx.lineWidth=area*.003;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,area*.0033,0,7);ctx.fill()}
 ctx.restore()}
 return [x,ledge-ss*19.6,ss,ledge]
}
// V18.0 interaction: animation state uses elapsed time; it never deforms the body.
let menuHero162={x:0,y:0,heat:0,phase:0,face:1,follow:1,emotion:'calm',old:'calm',blend:1,last:0};
let smoke162;
function smokeCloud162(){
 if(smoke162)return smoke162;
 smoke162=spanLayer(192,192,g=>{
  g.translate(96,96);
  for(let i=0;i<42;i++){
   let a=i*2.39996,r=8+((i*17)%63),x=Math.cos(a)*r,y=Math.sin(a)*r*.86,s=11+(i*13)%28;
   let p=g.createRadialGradient(x,y,0,x,y,s);p.addColorStop(0,'#010208c9');p.addColorStop(.5,i%3?'#03040c9d':'#241831ad');p.addColorStop(1,'#1d123300');
   g.fillStyle=p;g.fillRect(x-s,y-s,s*2,s*2)
  }
  let p=g.createRadialGradient(0,0,6,0,0,75);p.addColorStop(0,'#00000b');p.addColorStop(.45,'#040411d0');p.addColorStop(1,'transparent');g.fillStyle=p;g.fillRect(-75,-75,150,150)
 });return smoke162;
}
const expressions163=asset163('assets/expressions163-1.webp');
const faceMap163={happy:[0,0,16.4,14.6,.078],wow:[1,0,10.7,12.1,.05],sad:[0,1,12.5,11.6,.01],angry:[1,1,11.6,12,.005]};
faceMap163.laugh=faceMap163.happy;
function drawMouth162(g,mood,x,y,t,amount=1){
 const crop=faceMap163[mood];if(!crop||!expressions163.naturalWidth||amount<.01)return;
 const [u,v,w,h,offset]=crop,H=h*(gustReduced?1:1+offset*Math.sin(t*14));
 g.save();g.globalAlpha*=amount;
 g.drawImage(expressions163,u*256,v*256,256,256,x-w/2,y-H*(.5+offset),w,H);
 g.restore()
}
function drawMenuEyes162(mood,ex,ey,blink,fade,t,heat){
 VoidArt.eyes(ctx,ex,ey+1,mood,blink,fade,heat)
}
let titleBg162=null,titleBgAt162=-99,titleBgKey162='';
function title16(t){
 const w=cv.width,h=cv.height,portrait=w<h;const s=menuHero162;
 const bgKey=w+':'+h+':'+hero16.naturalWidth+':'+quality;
 if(!titleBg162||bgKey!==titleBgKey162){titleBg162=document.createElement('canvas');titleBg162.width=w;titleBg162.height=h;titleBgKey162=bgKey;titleBgAt162=-99}
 // Only update atmospheric layers 12–20 times/sec; hero, eyes, ring and input stay fluid.
 let geom;
 if(t-titleBgAt162>=(quality===2?.10:.056)||!title16.geom){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#090b1d';ctx.fillRect(0,0,w,h);
  geom=sky161(w,h,t);ctx.restore();
  const bg=titleBg162.getContext('2d');bg.drawImage(cv,0,0);title16.geom=geom;titleBgAt162=t
 }else{
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(titleBg162,0,0);ctx.restore();
  geom=title16.geom
 }
 if(page16!=='home')return;
 const [x,y,ss,ledge]=geom,age=(performance.now()-at16)/1000;
 const dt=clamp(t-(s.last||t),0,.1);s.last=t;
 const held=!!touchStar,elapsed=held?Math.max(0,t-touchStar.start):Math.max(0,t-sparkT);
 const e=held?1:clamp(1-elapsed/1.05,0,1),ease=1-Math.exp(-dt*13);
 const dx=held?clamp(touchStar.u*32/(starPos[2]||1),-28,28):lastDrag161[0]*e*e*.7;
 const dy=held?clamp(touchStar.v*32/(starPos[2]||1),-37,4):spark==='up'?-38*Math.sin(Math.PI*e)*e:spark==='tap'?-6*Math.abs(Math.sin(3*Math.PI*e))*e:0;
 const turning=spark==='left'||spark==='right',phase=turning?(held?Math.max(.0,.96*(1-clamp((t-touchStar.moved-.18)/.40,0,1))):e*e*.95):0;
 if(turning)s.face=spark==='left'?-1:1;
 let charge=held&&!turning&&spark==='tap'?clamp((elapsed-.11)/.62,0,1):held&&spark==='down'?clamp(elapsed/.62,0,1):!held&&spark==='charge'?e*.95:0;
 s.x+=(dx-s.x)*ease;s.y+=(dy-s.y)*ease;s.heat+=(charge-s.heat)*(1-Math.exp(-dt*9));s.phase+=(phase-s.phase)*ease;
 let react=s.heat>.13?'angry':turning&&e>.04?'wow':spark==='tap'&&e>.04?'happy':spark==='up'&&e>.04?'wow':spark==='down'&&e>.04?'angry':focus16==='ach'?'happy':focus16==='practice'?'wow':age>14&&age%14<2.6?'sad':'calm';
 if(react!==s.emotion){s.old=s.emotion;s.emotion=react;s.blend=0}
 s.blend=Math.min(1,s.blend+dt*6);const blend=s.blend*s.blend*(3-2*s.blend);
 const bob=gustReduced?0:Math.sin(t*2.12)*.14;
 starPos=[(x+s.x*ss)*viewW/w,(y+(s.y+bob)*ss)*viewH/h,ss*37*viewH/h];
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.translate(x,y);ctx.scale(ss,ss);penumbra12(s.x,19.7,30,3.3,.90);penumbra12(s.x,19.7,14,1.8,.94);
 ctx.translate(s.x,s.y+bob);
 if(s.heat>.025){ctx.save();ctx.globalAlpha=s.heat*.7;ctx.drawImage(glint162(true),-48,-48,96,96);ctx.restore()}
 const visibility=gustReduced?1:Math.pow(Math.max(0,1-s.phase),1.65);
 if(s.phase>.018&&!gustReduced){let cloud=smokeCloud162();ctx.save();ctx.globalAlpha=s.phase;ctx.rotate((s.face<0?-1:1)*t*.7);ctx.drawImage(cloud,-39-s.phase*11,-38-s.phase*10,78+s.phase*22,76+s.phase*20);if(quality<2){ctx.rotate(-t*1.36);ctx.globalAlpha=s.phase*.52;ctx.drawImage(cloud,-28,-30,56,60)}ctx.restore()}
 drawV5Horizon(0,0,visibility,t,false,s.heat);
 ctx.save();ctx.globalAlpha=visibility;
 VoidArt.body(ctx,0,0,newVoid);
 ctx.restore();
 const ex=clamp((mouse16[0]-(starPos[0]/viewW))*12+(turning?s.face*1.8:0),-4,4),ey=clamp((mouse16[1]-(starPos[1]/viewH))*8,-3,3);
 look16[0]+=(ex-look16[0])*ease;look16[1]+=(ey-look16[1])*ease;
 const blink=gustReduced?1:1-.92*Math.pow(Math.max(0,Math.cos(t*1.52)),180);
 if(blend<.995)drawMenuEyes162(s.old,look16[0],look16[1],s.old==='calm'?blink:1,visibility*(1-blend),t,s.heat);
 drawMenuEyes162(react,look16[0],look16[1],react==='calm'?blink:1,visibility*blend,t,s.heat);
 ctx.save();ctx.globalAlpha=visibility;drawMouth162(ctx,react,look16[0]*.78,9.7+look16[1]*.54,t,blend);ctx.restore();
 drawV5Horizon(0,0,visibility,t,true,s.heat);
 ctx.restore()
}

let dojoSolids163=[],dojo=false,lesson=0,floors=[],block161,done161=0,hint161=0,used161=false,orbs161=[],dummy161;
const lessons=[
 ['القفز','Jump','اركض يمينًا واقفز عند الحافة. استمر بالضغط لتعلو.','Run right. Hold jump at the edge for extra height.','Space · A','M4 19H8V15H12V11H16V7H21M4 12V4H12M4 4L10 10'],
 ['النصل','Blade','اقترب من الدمية ووجّه لها ضربة سريعة.','Face the dummy and tap attack at close range.','J · X','M4 20L9 15M4 11L13 20M8 15L18 3L22 2L21 7L11 18Z'],
 ['الداش الهوائي','Air Dash','اقفز من الحافة واندفع يمينًا عند القمة.','Jump at the edge. Dash right at the peak.','Space + K · A + B','M2 6H10L16 12L10 18H2M14 6L20 12L14 18M3 12H10'],
 ['كسر الدرع','Shield Break','علامة السيفين تعني درعًا. اضغط مطوّلًا ثم أفلت النصل.','Crossed swords mark armor. Hold attack, then release.','J · X','M3 4L12 2L21 4V11Q21 17 12 22Q3 17 3 11ZM8 7L16 15M8 15L16 7'],
 ['الاندفاع النجمي','Star Surge','اجمع البلورات الثلاث، ثم اقفز واندفع عبر الحاجز الذهبي.','Collect three crystals. Jump and dash through the gold barrier.','Space + K · A + B','M14 2L4 14H11L9 22L21 9H14Z']
];
let passed161=fetch16('passed',[]);
function jewel161(svg){return '<i class="jewel">'+svg+'</i>'}
function command161(k){return navigator.maxTouchPoints?L(['قفز','سيف','قفز ثم داش','ضغط مطوّل على السيف','قفز ثم داش'][k],['Jump','Sword','Jump then Dash','Hold Sword','Jump then Dash'][k]):lessons[k][4]}
function school161(bt){
 return '<div class="awards16">'+lessons.map((a,k)=>bt('drill'+k,jewel161(uiIcon('<path d="'+a[5]+'"/>'))+'<b>'+a[+en16]+(passed161.includes(k)?' ✓':'')+'</b><span dir="ltr" class="dim16">'+command161(k)+'</span>','award16')).join('')+bt('encounters',jewel161(menuS16[4])+'<b>'+L('تدريب المواجهات','Encounter Practice')+'</b>'+L('مواقع المرحلة','Stage locations'),'award16')+'</div>'
}
function reset161(){
 respawn={x:95,y:358};resetPlayer();Object.assign(P,{face:1,dash:0,dashSpent:false,dashCd:0,ground:true,atk:0,atkCd:0,jbuf:0,wall:0,coyote:0,springT:0});
 atkCharging=atkQueued=false;atkCharge=atkBuf=0;atkSources.clear();voidCharge=0;used161=false;done161=hint161=0;shieldCrystals=0;
 let gap=[138,0,318,0,283][lesson],end=360+gap;
 floors=gap?[{x:-320,y:392,w:680,h:98},{x:end,y:392,w:890,h:98,noWallKick:true}]:[{x:-200,y:392,w:1800,h:98}];
 block161={x:lesson===4?502:455,y:lesson===4?172:264,w:48,h:lesson===4?245:128,alive:lesson>=3,gate:true,noWallKick:true};
 dojoSolids163=floors.concat(block161);dummy161=enemies[0];if(dummy161){Object.assign(dummy161,{x:448,y:392-dummy161.h,armor:false,alive:lesson===1,face:-1})}
 for(let e of enemies.slice(1))e.alive=false;
 orbs161=lesson===4?[170,239,308]:[];camX=0;updateHud()
}
function complete161(){
 if(done161)return;done161=lesson===4?3:1.6;P.atk=0;P.dash=0;beep(660,.3,'sine',.11,170);ring(P.x+17,P.y+17,'#ffce81',95);
 if(!passed161.includes(lesson)){passed161.push(lesson);try{localStorage.setItem('void16.passed',JSON.stringify(passed161))}catch{}}
}
function dojoUpdate(dt){
 time+=dt;
 $v('chargeWrap').classList.toggle('power16',voidCharge>=100);
 $v('btnDash').classList.toggle('wait16',P.dashSpent||P.dashCd>0);
 if(done161){done161-=dt;if(done161<=0){if(lesson<4){lesson++;reset161()}else{$v('quitBtn').click();show16('practice',4)}}return}
 motion161(dt);
 const b=block161;
 if(P.atk>0&&(lesson===1||lesson===3)){
 let reach=66+atkPow*112,hit={x:P.face>0?P.x+14:P.x+14-reach,y:P.y-18-atkPow*26,w:reach,h:70+atkPow*54},obj=lesson===1?dummy161:b;
 if(obj.alive&&overlap(hit,obj)){
 if(lesson===1||atkPow>=V7_CHARGE_CUT){obj.alive=false;impact(obj.x+20,363,true);complete161()}
 else if(hint161<time){hint161=time+1.4;burst(b.x,356,'#ffce77',15,175)}
 }}
 if(P.dash>0&&!P.ground&&P.y<354)used161=true;
 if(lesson===4){
 orbs161=orbs161.filter(x=>{if(Math.hypot(x-P.x-17,P.y+17-357)>43)return true;burst(x,357,'#7bfff0',15,150);beep(480+voidCharge*4,.19,'sine',.07,90);voidCharge=Math.min(100,voidCharge+34);updateHud();return false});
 if(b.alive&&P.super16&&P.dash>0&&P.dashDir>0&&overlap({...P,w:P.w+16},b)){b.alive=false;impact(524,P.y,true);ring(524,P.y,'#ffda8a',119)}
 if(!b.alive&&!P.ground)used161=true;
 if(b.alive&&orbs161.length===0&&voidCharge===0&&P.dash<=0&&P.x<430){orbs161=[170,239,308];hint161=time+1.8}
 }
 moveAxis(dt);P.x=clamp(P.x,5,870);camX=clamp(P.x-W*.39,0,Math.max(0,990-W));
 if(P.y>503){reset161();hint161=time+1.35;return}
 if(floors.length>1&&P.ground&&P.groundPlat===floors[1]){
 if(lesson===0||used161&&!b.alive)complete161();else{reset161();hint161=time+1.4}}
}
function drawDojo(t){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#071527';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(scale,0,0,scale,ox,oy);
 if(hall.naturalWidth){let w=Math.max(W,960),h=w*hall.naturalHeight/hall.naturalWidth;ctx.drawImage(hall,(W-w)*.5,(540-h)*.5,w,h)}
 let fog=ctx.createLinearGradient(0,260,0,540);fog.addColorStop(0,'#03152700');fog.addColorStop(1,'#071829da');ctx.fillStyle=fog;ctx.fillRect(0,260,W,280);
 ctx.save();ctx.translate(0,Math.sin(t*24)*shake*.26);
 for(let a of floors){let x=a.x-camX;let shade=ctx.createLinearGradient(0,420,0,540);shade.addColorStop(0,'#101a30');shade.addColorStop(1,'#0a1c27');ctx.fillStyle=shade;ctx.fillRect(x,420,a.w,130);drawSolid(a);line9(a.x-camX,392,a.x+a.w-camX,392,2,'#9bf6ed')}
 if(lesson===1&&dummy161.alive)drawEnemy(dummy161,t);
 if(lesson===3&&block161.alive)drawV7Seal(block161,t);
 if(lesson===4){
 for(let x of orbs161){ctx.save();ctx.translate(x-camX,357+Math.sin(t*3+x)*4);halo8(0,0,33,'#79fff76e');v7Asset('dashGem',-13,-21,26,42);ctx.restore()}
 if(block161.alive){let x=526-camX;ctx.save();ctx.translate(x,295);
 let g=ctx.createLinearGradient(-24,0,24,0);g.addColorStop(0,'#ffea8aee');g.addColorStop(.5,'#e994375e');g.addColorStop(1,'#ffea8aee');ctx.fillStyle=g;ctx.fillRect(-24,-123,48,245);
 for(let i of [-123,122])v7Asset('keystone',-36,i-23,72,46);
 for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(-10,i*41-11);ctx.lineTo(4,i*41);ctx.lineTo(-10,i*41+11);ctx.strokeStyle='#fffbbb';ctx.lineWidth=4;ctx.stroke()}ctx.restore()}}
 drawVoid(P.x-camX,P.y,P.face,1,t,1,true);drawV6Slash();
 for(let a of particles){ctx.fillStyle=a.color;ctx.globalAlpha=clamp(1-a.t/a.life,0,1);ctx.fillRect(a.x-camX,a.y,a.r,a.r)}
 for(let r of rings){ctx.globalAlpha=clamp(1-r.t/.42,0,1);ctx.beginPath();ctx.arc(r.x-camX,r.y,r.r,0,7);ctx.strokeStyle=r.color;ctx.stroke()}
 ctx.restore();
 let a=lessons[lesson],tip=done161?L(lesson===4?'أتممت التدريب':'أحسنت!','Lesson complete'):hint161>time?L(lesson===3?'الضربة السريعة لا تكفي. اشحن النصل.':'جرّب مرة أخرى من الحافة.',lesson===3?'Hold attack longer to break the shield.':'Try again from the edge.'):a[2+Number(en16)];
 if(lesson===2&&navigator.maxTouchPoints&&!done161&&hint161<=time)tip=L('اقفز يمينًا واسحب من القفز للداش عند القمة.','Jump right. Slide from Jump to Dash at the peak.');
 if(lesson===4&&(done161||voidCharge===100))tip=done161?L('أحسنت! الاندفاع النجمي يخترق دروع الأعداء العاديين.','Star Surge also pierces ordinary enemy armor.'):L('جاهز! اقفز واندفع في الهواء نحو الأسهم الذهبية.','Ready! Jump and air dash toward the golden arrows.');
 let width=Math.min(W-28,590);ctx.save();ctx.translate(W/2,110);ctx.fillStyle='#081222e3';rr(-width/2,-40,width,78,13);ctx.fill();ctx.strokeStyle='#ceab70';ctx.stroke();ctx.textAlign='center';ctx.direction=en16?'ltr':'rtl';ctx.fillStyle='#ffdb9c';ctx.font='bold 18px system-ui';ctx.fillText('0'+(lesson+1)+'  ·  '+a[+en16]+'     '+command161(lesson),0,-12,width-20);ctx.fillStyle='#e9fffd';ctx.font='17px system-ui';ctx.fillText(tip,0,18,width-20);
 if(lesson===4||lesson===3){ctx.fillStyle='#170e23';ctx.fillRect(-110,39,220,6);ctx.fillStyle='#ffdc83';ctx.fillRect(-110,39,220*(lesson===4?voidCharge/100:atkCharge/.7),6)}
 ctx.restore()
}
function earn16(n){
 if(inCity||trial16||record16.ach.includes(n))return;
 record16.ach.push(n);notice16.push(n);save16()
}
function announce16(title,txt,duration){
 const el=$v('call16');el.innerHTML='<b>'+title+'</b><br>'+txt;callUntil16=time+duration;
 el.animate?.([{opacity:0,top:'9%'},{opacity:1,top:'13%'}],{duration:360})
}
function tick16(){
 if(mode!=='play'||paused)return;
 const p=$v('prize16'),c=$v('call16');
 if(time>=callUntil16&&c.textContent)c.textContent='';
 if(time>=until16){
 if(notice16.length&&!c.textContent){
 const n=notice16.shift();p.innerHTML=sig16(n)+'<b>'+L('وسام جديد','Medal earned')+'</b>'+awards16[n][+en16];until16=time+3
 }else if(p.textContent)p.textContent=''
 }
 if(shardCount>=8)earn16(2);
 if(record16.badge>=0&&!$v('medal16').innerHTML)$v('medal16').innerHTML=sig16(record16.badge);
 const ready=voidCharge>=100;
 if(!ready)run16.ready=false;
 if(ready&&!run16.ready){run16.ready=true;if(!c.textContent)announce16(L('الاندفاع النجمي جاهز','Star Dash ready'),L('الداش التالي يخترق دروع الأعداء العاديين','Your next dash pierces enemy armor'),2.7)}
 $v('chargeWrap').classList.toggle('power16',ready);
 $v('btnDash').classList.toggle('wait16',P.dashSpent||P.dashCd>0);
}
function begin16(){
 titleBg162=null;title16.geom=null;_fpsN=_fpsAcc=_fpsT=0;
 trial16=dojo?99:$v('trial10').selectedIndex;run16={};if(!trial16&&!inCity){record16.tries++;save16()}
 hub.hidden=gh.hidden=true;document.body.classList.remove('hub16','replay16');
 items16=[];callUntil16=until16=0;notice16=[];P.super16=false;P.defer16=0;particles=[];rings=[];trail=[];rifts=[];floaters=[];prefix=null;
 for(let x of ['call16','prize16','medal16'])$v(x).innerHTML='';
 dashBuf=atkBuf=0;dashQueued=atkQueued=jumpHeld=atkCharging=false;atkSources.clear();atkCharge=0;
 for(const k in keys)keys[k]=false;
 label16()
}
function won16(){
 rating16=+(time<=180)+ +(deaths<=9)+ +(shardCount>=8);
 if(!trial16){record16.stars=Math.max(record16.stars,rating16);record16.best=record16.best?Math.min(record16.best,time):time;save16()}
 $v('prize16').textContent=$v('call16').textContent='';document.body.classList.add('replay16');
 if(!replays16||!ghosts.length||!replay.max){finishReplay();return}
 gh.hidden=false;
 gh.innerHTML='<b>'+L('إعادة الأشباح','Ghost Replay')+' · '+ghosts.length+'</b><button data-go="speed" id="speed16" dir="ltr">1.5×</button><button data-go="skip">'+L('تخطي','Skip')+'</button>';bind16(gh)
}
function finishReplay(){if(mode!=='replay')return;mode='win';document.body.classList.remove('playing','paused','replay16');show16('win')}
show16(location.hash==='#map'?'map':'home')

const dictionary16={"🌀 اطلع ورا البوس": "Slip behind the guardian", "🌀 ارجع للأرض ولف": "Return to the arena", "🌌 اشفط الغبار واشحن الطرد": "Collect stardust to power your dash", "▲▲ دوس على السوستة عشان توصل للرف": "Step on the spring pad", "⭐ شظية للتصنيف": "Collect shards for stars", "⚔️ اضرب أو انط فوقه": "Strike or stomp", "اتزحلق واقفز من الحيطة": "Slide and wall jump", "🔁 اعكس المقذوف بسيفك": "Reflect the shot with your blade", "⭐ اضرب البلورة يفتح الباب": "Hit the crystal to open the gate", "⏱️ عدّي بتوقيت المنشار": "Time your move past the saw", "⚠️ اقفز فوق اندفاعه": "Jump over the charge", "⚡ امسك الضرب واشحن": "Hold Attack to charge", "🛡️ اكسر درعه بالمشحونة": "Use a charged strike to break armor", "✨ منارة حفظ": "Checkpoint", "⭐ اقف يمين الحجر تشفطه": "Stand to the right to pull the stone", "انط من الحافة، وبعدها داش →": "Jump from the edge, then dash", "💨 بلورة تجدد الداش في الهوا": "Refill your air dash", "⚠️ بيضغط قبل ما ينط": "Dodge the leap", "⭐ اكسر الصخرة بالداش": "Dash through the rock", "انط واضرب الحلقة المنوّرة عشان الجسر ينزل": "Jump and strike the glowing link", "من حافة الجسر داش من تحت الصخرة": "Dash under the stone from the edge", "🌀 ادخل الدوامة تطلعك": "Ride the current up", "اضغط داش عند الحاجز": "Dash through the barrier", "⚠️ منصات تنهار — ما تقفش": "Keep moving • fragile platforms", "⚠️ ضربة تشقّه لاتنين": "It splits when hit", "🔔 اضرب الجرس يفتح الباب": "Ring the bell to open the gate", "🌌 تيار يدفعك يمين": "The current pushes you right", "انط وداش، والبلورة تجدد الداش لو احتجته": "Jump, dash and collect the refill", "⚠️ اختار توقيتك": "Time your crossing", "🔮 منارة البوس": "Guardian checkpoint", "🌀 الشق يطلعك ورا البوس": "Warp behind the guardian", "👑 لف بالشق أو اشحن": "Flank or charge", "💔 آخر كريستالة اتكسرت…": "Last crystal shattered", "🌀 البوابة شفطتك!": "Pulled into the portal", "⚡ الختم انكسر — حماية كاملة وشحنة طرد جاهزة!": "Full shields and Star Dash restored", "⚡ ختم مرحلة انكسر!": "Seal shattered", "💫 الدرع وقع — نواته مكشوفة! اضرب دلوقتي": "Core exposed! Strike now", "🔁 المقذوف المنعكس كسر الختم!": "Reflected shot broke the seal", "⚡ الضربة المشحونة كسرت الختم!": "Charged strike broke the seal", "🛡️ العادية لا تكفي — امسك الضرب واشحن!": "Hold Attack to break the seal", "👑 حارس الشق وقع!": "Guardian defeated", "🔓 بوابة النجوم فتحت!": "Star Gate open", "💚 انشق لاتنين!": "Split in two", "🔓 الباب بيفتح!": "Gate opening", "🌌 طرد نجمي!": "Star Dash", "🌌 الطرد وقّف هجمته!": "Charge interrupted", "🔓 اللوحة اشتغلت… الباب بيفتح!": "Plate triggered", "⚔️ ضربة مشحونة!": "Charged strike", "🛡️ محمي بالأختام — اكسر الختمين بالمشحونة!": "Break both shield crystals", "🛡️ اتصدت! لف بالشق أو اشحن الضربة": "Blocked! Flank or charge", " نواة مكشوفة!": " Core exposed", "⚡ المشحونة كسرت وقفة درعه!": "Guard broken", "🛡️ درعه يصد العادية — اشحن الضربة!": "Charge to break armor", "⚡ المشحونة كسرت درعه — اضربه عادي دلوقتي!": "Armor broken", "⭐ الشظية اتحررت!": "Shard released", "🔔 الجرس رن… الباب بيفتح!": "Bell activated", "السلسلة اتقطعت!": "Chain severed", "💨 بلورة داش: داش جاهز! (بتتشحن وترجع)": "Air dash restored", "🌀 خدعته! داش جاهز — اضرب من ورا": "Dash ready • Strike from behind", "🌀 داش جاهز — لف واضرب": "Dash ready • Turn and strike", "💎💎💎 الكريستالات رجعت تلاتة!": "Shields restored", "🔮 منارة البوس اشتغلت — هترجع هنا!": "Guardian checkpoint saved", "🔮 منارة حفظ اشتغلت!": "Checkpoint saved", "👑 حارس الشق — مرحلة ": "Rift Guardian · Phase ", "⚡ اتحصن! اكسر الختمين بالمشحونة": "Break both crystals", "👑 حارس الشق — ميني بوس!": "Rift Guardian", "🔁 مقذوفه يتعكس — أو اشحن واكسر الختم": "Reflect or charge", "🌀 هيظهر هنا — ابعد أو داش!": "Move or dash away", "💫 خبط في الحيطة — نواته مكشوفة!": "Core exposed", "😮‍💨 تعب — اضرب دلوقتي!": "Strike now", "🌊 موجة أرضية — انط فوقها!": "Jump over the shockwave", "☄️ نجمة ساقطة — ابعد عن العلامة!": "Leave the impact zone", "🛡️ النط ما يكسرش درعه — اشحن!": "Charge to break armor", "🛡️ اكسر الختمين الأول!": "Break both crystals first", "🛡️ الداش ما يعديش درع الأختام!": "Shield active", "💨 الداش وقّف اندفاعه وصعقه! -1": "Charge interrupted • −1", "💨 داشك زقّه — اشحن أو لف بالشق": "Flank or charge", "🛡️ الداش ما يكسرش الدرع — اشحن!": "Charge to pierce armor", "🌀 المقذوف عدى الشق!": "Shot warped", "🔁 المقذوف المنعكس كسر درعه!": "Reflected shot broke the armor", "🛡️ درع الأختام صدّها — صوّب على ختم!": "Aim at a crystal", "🔁 كورته رجعت عليه!": "Reflected", "🌌 شحنة الطرد جاهزة — داش يطرد كل اللي حواليك!": "Star Dash ready", "أطراف الابتلاع": "The Outer Rim", "ممرّات النحاس": "Brass Passages", "كهف الشقوق": "Rift Cavern", "مجرى الجاذبية": "Gravity Stream", "حافة القلب": "Heart’s Edge", "اعبر لما السِنَان تنزل والنور يبقى سماوي": "Cross when the spikes retract and turn cyan", "اضرب الجرس": "Ring the bell", "هيندفع!": "Incoming charge", "↩ بيلف…": "Turning", "حارس الشق · مرحلة ": "Bridge landing zone", "مكان نزول الجسر": "Exit", "بوابة الخروج": "Defeat the guardian to open the exit", "اهزم الحارس لفتح ممر الخروج": "Star Gate", "✨ بوابة النجوم ✨": "Defeat the Rift Guardian", "🔒 اهزم حارس الشق": "Flawless run", "👻 مفيش موتات المرة دي — لعب نضيف!": "Return to the bell on your left", "ارجع للجرس على الشمال": "Strike the bell with your sword", "اضرب الجرس بالسيف": "Release to retract the spikes", "سيب السيف عشان تسحب الأشواك": "Hold Attack to retract the spikes", "اشحن السيف عشان تسحب الأشواك": "Path clear • Step onto the spring pad", "الطريق آمن • اطلع على منصة القفز": "Dodge the charge, then strike"};
function tr16(s){if(!en16)return s.replace('اضغط داش عند الحاجز','استخدم الداش عند الحاجز').replace('اعبر لما السِنَان تنزل والنور يبقى سماوي','اعبر عندما تختفي الأشواك ويصبح الضوء سماويًا').replace('سيب السيف عشان تسحب الأشواك','أفلت زر السيف لسحب الأشواك').replace('اشحن السيف عشان تسحب الأشواك','اشحن السيف لسحب الأشواك').replace('اطلع على منصة القفز','اصعد على منصة القفز').replace('راقب اندفاعة الزاحف واضربه لما يتعب','تفادَ اندفاع الزاحف واضربه حين يتعب');
 if(s.includes('شظية')&&s.includes('/'))return 'Shard '+s.match(/[0-9]+\/[0-9]+/)[0]+' collected';
 if(s.includes('نواة مكشوفة'))return 'Core exposed • '+s.replace(/[^0-9−-]/g,'');
 if(dictionary16[s])return dictionary16[s];if(/[ء-ي]/.test(s))return s.includes('نواة')?'Core exposed!':s.replace(/[ء-يً-ْ]+/g,'').trim();return s}

makeEnemies();makeShards();if(location.hash==='#city')City.enter();requestAnimationFrame(frame);
