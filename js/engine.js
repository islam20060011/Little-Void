'use strict';

'use strict';
const cv=document.getElementById('game'),ctx=cv.getContext('2d',{alpha:false});
let inCity=false;
let W=960;const H=540;let scale=1,ox=0,oy=0,viewW=0,viewH=0;
const coarseRender=matchMedia('(pointer:coarse)').matches;
let gfxMode='auto';try{const kept=localStorage.getItem('lv-detail-v6');if(['auto','high','fast'].includes(kept))gfxMode=kept}catch(_){}
let quality=gfxMode==='high'?0:gfxMode==='fast'?2:coarseRender?1:0;
const QSCALE=[1.7,1.16,.83],QPCAP=[150,84,52],QPIX=[1960000,1080000,600000]; // الموبايل يبدأ أخف ويرتقي لو الأداء سمح // جودة تلقائية: دقة رسم وحد جسيمات
// ملء جذري: أبعاد الكانفس = أبعاد نافذة العرض المرئية نفسها، والعرض المنطقي W مشتق منها بلا clamp ولا تقريب، فلا أشرطة سوداء قبل Full Screen أو بعده.
function resize(){const vv=window.visualViewport;
 const vw=Math.max(1,Math.round(vv?vv.width:innerWidth)),vh=Math.max(1,Math.round(vv?vv.height:innerHeight));
 if(vw===viewW&&vh===viewH&&cv.width>0)return;viewW=vw;viewH=vh;
 const wrap=document.getElementById('wrap');wrap.style.width=vw+'px';wrap.style.height=vh+'px';
 let d=Math.max(.69,Math.min(devicePixelRatio||1,coarseRender?QSCALE[quality]:QSCALE[quality]*1.10));
 const _px=vw*vh*d*d;if(_px>QPIX[quality])d*=Math.sqrt(QPIX[quality]/_px); // سقف بكسلات رسم يحمي fill-rate الموبايل والكمبيوتر
 cv.width=Math.max(1,Math.round(vw*d));cv.height=Math.max(1,Math.round(vh*d));
 cv.style.width=vw+'px';cv.style.height=vh+'px';
 scale=cv.height/H;W=cv.width/scale;ox=0;oy=0}
let resizeTimers=[];function scheduleResize(){resize();requestAnimationFrame(resize);
 for(const id of resizeTimers)clearTimeout(id);
 resizeTimers=[50,150,350,700].map(ms=>setTimeout(resize,ms))}
addEventListener('resize',scheduleResize);addEventListener('orientationchange',scheduleResize);
addEventListener('fullscreenchange',scheduleResize);
if(window.visualViewport){visualViewport.addEventListener('resize',scheduleResize);visualViewport.addEventListener('scroll',scheduleResize)}
resize();
const bodySprite=new Image();bodySprite.src='assets/bodySprite-1.webp';
const gemSprites=['assets/gemSprites-1.webp','assets/gemSprites-2.webp','assets/gemSprites-3.webp','assets/gemSprites-4.webp','assets/gemSprites-5.webp','assets/gemSprites-6.webp','assets/gemSprites-7.webp','assets/gemSprites-8.webp','assets/gemSprites-9.webp'].map(u=>{const im=new Image();im.src=u;return im});
// كل جوهرة مدار حي لوحدها: زاوية وسرعة ونصف قطر وحجم مختلف، عمق أمامي/خلفي
const GEMS=[[.2,1.15,36,12,11],[1.5,.8,33,14,8],[2.6,1.45,38,10,7],[3.4,.65,31,15,9],[4.3,1.3,37,11,6],[5.1,.95,34,13,9],[5.9,1.6,39,10,6],[.9,.55,30,16,8],[2.0,1.05,35,12,10]];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
/* ================= LEVEL — كل عنصر له سبب باين =================
 1 جري/نط شوك + سوستة إجبارية لرف عالٍ (النط العادي ما يوصله)
 2 ساحة زاحف + نط حائطي | 3 ساحة reflect + بلورة مفتاح تفتح باب
 4 منشار على سير + شاحن في ساحة واسعة + سوستة إجبارية فوق حيطة
 5 شيك بوينت + حجر نجمي يتشفط على لوحة بنفس العلامة يفتح باب
 6 فجوة داش إجبارية ببلورة + قافز | 7 حاجز ينكسر بالداش + سلسلة تُقطع تنزّل جسر
 8 دوامة شفط + حاجز طوري | 9-13 مقاطع متنوعة | 14 ساحة ميني بوس معاد بناؤها: منارة حفظ عند الدخلة، رفوف ثابتة، بوابتا شق للالتفاف والـreflect، وبوابة هدف مقفولة لحد ما البوس يموت */
const LEVEL_W=11040;
const solids=[
 {x:-60,y:470,w:700,h:90},               // 1 أرض تعليم
 {x:540,y:288,w:320,h:20,noWallKick:true},               // رف السوستة الإجباري
 {x:880,y:392,w:340,h:22},               // 2 ساحة الزاحف
 {x:1260,y:190,w:30,h:280},              // عمود نط حائطي
 {x:1290,y:252,w:430,h:22},              // 3 ساحة reflect
 {x:1760,y:470,w:560,h:90},              // 4 منشار + شاحن
 {x:2320,y:300,w:34,h:260,noWallKick:true},              // حيطة السوستة الإجبارية
 {x:2354,y:300,w:500,h:22},              // 5 شيك بوينت + حجر نجمي
 {x:3220,y:400,w:200,h:22,noWallKick:true},              // 6 هبوط فجوة الداش + قافز
 {x:3500,y:322,w:170,h:22},              // صعود لبرج المقذوفات
 {x:3680,y:470,w:420,h:90},              // 7 برج + حاجز داش + سلسلة
 {x:4360,y:110,w:70,h:230},              // بلورات معلقة فوق حفرة السلسلة: تمنع تجاوزها بالنط+الداش عاليًا
 {x:4580,y:470,w:170,h:90},              // 8 أرض دوامة الشفط
 {x:4720,y:180,w:34,h:290,noWallKick:true},              // حيطة الدوامة الإجبارية
 {x:4754,y:252,w:334,h:22},              // طريق علوي + حاجز طوري
 {x:5100,y:300,w:280,h:22},              // 10 شيك بوينت تاني: راحة قبل مقاطع جديدة
 {x:6100,y:400,w:340,h:22},              // 11 هبوط بعد منصات الانهيار + منقسم + جرس
 {x:6488,y:430,w:760,h:90},              // 12 أرض التيار الكوني: شوك ومنشار
 {x:7248,y:240,w:34,h:320,noWallKick:true},              // حيطة السوستة الإجبارية التانية
 {x:7282,y:240,w:320,h:22},              // 13 رف عالٍ: قاذف أقواس + فجوة داش أخيرة
 {x:8000,y:360,w:220,h:20,noWallKick:true},               // 14 هبوط فجوة الداش: بداية مقطع الشقوق
 {x:8300,y:300,w:180,h:20},               // صعود مراقبة المنقض
 {x:8560,y:380,w:320,h:22},               // رف منشار وحده: جيب أمان عند الطرفين للانتظار والعبور بتوقيت
 {x:8860,y:318,w:300,h:20},              // دخلة البوس: جيب أمان شمالًا لقتال الدرع وحده، ومنارة الحفظ بعد تجاوزه يمينًا
 {x:9580,y:248,w:260,h:18},              // رف وسط عالٍ وحيد: شظية + بلورة داش + مراقبة، بالسوستتين
 {x:10260,y:300,w:220,h:18},             // رف البوابة اليمين: خروج آمن فوقه وضرب من ورا
 {x:8980,y:430,w:2060,h:110}];            // ساحة بوس أكبر 2060 بلا منصات فوق منصات
const spikes=[{x:354,y:441,w:70,h:29},{x:2854,y:512,w:366,h:28},{x:4100,y:512,w:480,h:28},{x:3980,y:377,w:36,h:27,rockTop:true},
 {x:5388,y:512,w:704,h:28},{x:6626,y:399,w:112,h:31,tide:.1},{x:7010,y:399,w:114,h:31,tide:2.35}];
const movers=[];
const goal={x:10790,y:338,w:64,h:92};
const checkpoints=[{x:2400,y:216,w:44,h:84,on:false,ry:266,anim:0,touch:0},{x:5160,y:216,w:44,h:84,on:false,ry:266,anim:0,touch:0},{x:9100,y:234,w:44,h:84,on:false,ry:284,boss:true,anim:0,touch:0}]; // التالتة دخلة البوس: الموت عنده يرجعك قدامه
const checkpoint=checkpoints[0];
let respawn={x:80,y:420};
let enemies=[];
function makeEnemies(){enemies=[
 {type:'crawl',x:960,y:358,w:34,h:34,vx:98,min:905,max:1165,alive:true,t:0,hp:1},
 {type:'float',x:1400,y:158,w:36,h:36,baseY:158,alive:true,t:0,shoot:1.5,wind:0,hp:1},
 {type:'charger',x:2140,y:428,w:42,h:42,alive:true,t:0,state:'idle',vx:0,dir:-1,hp:1},
 {type:'hopper',x:3290,y:366,w:34,h:34,vx:0,vy:0,alive:true,t:1.0,state:'wait',hp:1},
 {type:'turret',x:3800,y:420,w:44,h:50,alive:true,t:0,shoot:1.9,wind:0,hp:1},
 {type:'diver',x:5750,y:170,w:36,h:32,baseY:170,homeX:5750,alive:true,t:0,state:'hover',vx:0,vy:0,hp:1},
 {type:'splitter',x:6200,y:362,w:38,h:38,vx:62,min:6120,max:6380,alive:true,t:0,hp:1},
 {type:'spitter',x:7420,y:192,w:38,h:48,alive:true,t:0,shoot:1.6,wind:0,hp:1},
 {type:'diver',x:8420,y:190,w:36,h:32,baseY:190,homeX:8420,alive:true,t:0,state:'hover',vx:0,vy:0,hp:1},
 {type:'aegis',x:8990,y:272,w:46,h:46,vx:76,min:8940,max:9040,alive:true,t:0,hp:2,armor:true,flash:0},
 {type:'boss',x:9700,y:358,w:72,h:72,vx:0,vy:0,min:9200,max:10560,alive:true,t:0,hp:12,maxHp:12,flash:0,face:-1,turnT:0,inv:0,state:'sleep',stateT:0,atkT:1.4,atkCount:0,phase:1,wind:0,dir:-1}];
 if(bossDefeated)enemies[enemies.length-1].alive=false}
let orbs=[];
// سوستتان إجباريتان: رف عالٍ / فوق حيطة الشاحن
const pads=[{x:462,y:452,w:44,h:18,anim:0},{x:2248,y:452,w:44,h:18,anim:0},{x:7160,y:412,w:44,h:18,anim:0},{x:9400,y:412,w:44,h:18,anim:0},{x:10080,y:412,w:44,h:18,anim:0}]; // آخر سوستتين في ساحة البوس: طلوع للرف الوسط/اليمين وهروب من الموجات
// بلورات داش: فجوة الداش / قمة الدوامة قبل الحاجز الطوري
const dashCrystals=[{x:3050,y:300,r:15,taken:false,t:0},{x:4625,y:150,r:15,taken:false,t:0},{x:7820,y:200,r:15,taken:false,t:0},{x:9800,y:206,r:15,taken:false,t:0},{x:8710,y:300,r:15,taken:false,t:0}];
// منشار واحد على سير واضح في ساحته
const saws=[{x:1980,y:438,r:24,min:1860,max:2060,t:0,a:0,ph:0},{x:6900,y:396,r:24,min:6781,max:6967,t:1.4,a:0,ph:2},{x:8720,y:346,r:24,min:8650,max:8790,t:.7,a:0,ph:4}];
let shards=[];
function makeShards(){shards=[{x:700,y:248},{x:1335,y:208},{x:1980,y:388},{x:2620,y:252},
 {x:3050,y:238},{x:3882,y:430},{x:3998,y:438,locked:true},{x:4625,y:205},{x:5770,y:322},{x:6280,y:332},{x:6900,y:322},{x:7820,y:148},{x:9122,y:272},{x:9660,y:212}].map(o=>({...o,ox:o.x,oy:o.y,vx:0,vy:0,got:false,suck:0}))}
let deathMarks=[],shardCount=0;
const switches=[{x:1620,y:180,r:19,on:false,pulse:0}];
const gates=[{x:1692,y:60,w:28,h:192,open:0,src:'switch'},
             {x:2820,y:110,w:28,h:190,open:0,src:'plate'},
             {x:6452,y:170,w:28,h:230,open:0,src:'bell'}];
// جرس نجمي معلق: اضربه بسيفك (انط) أو اعكس مقذوف عليه يفتح باب التيار
const bell={x:6300,y:296,r:24,on:false,swing:0};
// منصات انهيار فوق حفرة الشوك: تقف عليها تهتز ثم تسقط وترجع
const crumbles=[{x:5440,y:386,w:120,h:16,oy:386,state:'idle',t:0,vy:0},
 {x:5660,y:386,w:120,h:16,oy:386,state:'idle',t:0,vy:0},
 {x:5880,y:386,w:120,h:16,oy:386,state:'idle',t:0,vy:0}];
// تيار كوني يدفع فويد يمينًا: نطات أطول لكن توقيت الشوك والمنشار أصعب
const current={x:6488,y:190,w:760,h:240};
// حجر نجمي يتشفط بجاذبية فويد على لوحة بنفس علامة النجمة -> يفتح باب المقطع 5
const crate={x:2520,y:258,w:42,h:42,vx:0,latched:false};
const plate={x:2720,y:292,w:64,h:8};
// منصة معلقة بسلسلة: قطعها ينزّلها جسرًا (المخطط المتقطع يبين مكان نزولها)
const rope={x:4230,y:326,weakX:4122,weakY:365,weakW:26,weakH:28,cut:false,cutAt:null};
const dropPlat={x:4120,y:rope.y,w:220,h:18,vy:0,landed:false,noWallKick:true}; // عالية فوق مدى النط وحفرة 480: قطع السلسلة لازم عشان تنزل جسر
// حاجز طوري على الطريق العلوي: صلب إلا أثناء الداش
// Continuous phase field: its endpoints are outside the accessible height
// range. No wall kick, and normal collision still disappears only during dash.
const phase={x:4910,y:-800,w:46,h:1560,floorY:252,noWallKick:true};
// دوامة شفط: قمع نجمي يشفط فويد لفوق فوق الحيطة للطريق العلوي
const gravWell={x:4580,y:170,w:90,h:300};
// بوابتا شق زمكان في ساحة البوس: التفاف فوري ورا البوس/هروب من الاندفاع، داش جاهز عند الخروج، والمقذوفات تعدي منهما فتحافظ على سرعتها
const portals=[{x:9220,y:386,tx:10370,ty:262,exitDx:0,exitVy:-70,face:-1,cd:0,label:'🌀 اطلع ورا البوس'},
 {x:10370,y:262,tx:9220,ty:386,exitDx:64,exitVy:-70,face:1,cd:0,label:'🌀 ارجع للأرض ولف'}];
const bossGate={x:10730,y:118,w:24,h:312}; // بوابة الهدف مقفولة بشق لحد ما الميني بوس يموت
let bossDefeated=false,shockwaves=[],meteors=[],meteorT=3;
// حاجز متشقق يسد الطريق: ينكسر بالداش بس
const breakables=[{x:3980,y:404,w:36,h:66,alive:true}];
// أختام/أهداف لا تنكسر إلا بضربة سيف مشحونة فعلًا (أو مقذوف منعكس كبديل عادل): العادية تصدّها وتعلّمك
const chargeSeals=[
 {x:2210,y:280,w:42,h:190,alive:true,gate:true,kind:'gate'},       // بوابة تعليم الشحنة قبل سوستة/شيك بوينت
 {x:7688,y:132,w:44,h:44,alive:true,gate:false,kind:'reward'},    // ختم مكافأة فوق فجوة الداش: حماية+طرد
 {x:8148,y:130,w:42,h:230,alive:true,gate:true,kind:'gate'}];     // ختم وحده على رف الهبوط: جيب شحن آمن قبله، منفصل تمامًا عن المنشار والدرع
// لافتات إرشاد خفيفة: نص قصير جدًا، كل مفهوم مرة واحدة بس (k)، وتختفي للأبد بعد ما تتعلمها
const signs=[
 {x:430,y:300,k:'dust',t:'🌌 اشفط الغبار واشحن الطرد'},
 {x:505,y:389,k:'spring',t:'▲▲ دوس على السوستة عشان توصل للرف'},
 {x:700,y:205,k:'shard',t:'⭐ شظية للتصنيف'},
 {x:1010,y:350,k:'crawl',t:'⚔️ اضرب أو انط فوقه'},
 {x:1190,y:300,k:'wall',t:'اتزحلق واقفز من الحيطة'},
 {x:1430,y:118,k:'reflect',t:'🔁 اعكس المقذوف بسيفك'},
 {x:1620,y:132,k:'key',t:'⭐ اضرب البلورة يفتح الباب'},
 {x:1960,y:392,k:'saw',t:'⏱️ عدّي بتوقيت المنشار'},
 {x:2140,y:386,k:'charger',t:'⚠️ اقفز فوق اندفاعه'},
 {x:2080,y:300,k:'chargeseal',t:'⚡ امسك الضرب واشحن'},
 {x:8990,y:238,k:'aegis',t:'🛡️ اكسر درعه بالمشحونة'},
 {x:2422,y:190,k:'beacon',t:'✨ منارة حفظ'},
 {x:2620,y:214,k:'crate',t:'⭐ اقف يمين الحجر تشفطه'},
 {x:2820,y:217,k:'dashgap',t:'انط من الحافة، وبعدها داش →'},
 {x:3050,y:258,k:'dashcrystal',t:'💨 بلورة تجدد الداش في الهوا'},
 {x:3310,y:322,k:'jumper',t:'⚠️ بيضغط قبل ما ينط'},
 {x:3998,y:340,k:'rock',t:'⭐ اكسر الصخرة بالداش'},
 {x:4070,y:391,k:'chain-v6',t:'انط واضرب الحلقة المنوّرة عشان الجسر ينزل'},
 {x:4330,y:345,k:'bridgedash',t:'من حافة الجسر داش من تحت الصخرة'},
 {x:4625,y:140,k:'well',t:'🌀 ادخل الدوامة تطلعك'},
 {x:4865,y:176,k:'phase',t:'اضغط داش عند الحاجز'},
 {x:5560,y:338,k:'crumble',t:'⚠️ منصات تنهار — ما تقفش'},
 {x:6240,y:330,k:'splitter',t:'⚠️ ضربة تشقّه لاتنين'},
 {x:6300,y:252,k:'bell',t:'🔔 اضرب الجرس يفتح الباب'},
 {x:6760,y:352,k:'current',t:'🌌 تيار يدفعك يمين'},
 {x:7540,y:161,k:'longdash',t:'انط وداش، والبلورة تجدد الداش لو احتجته'},
 {x:8420,y:252,k:'rifts',t:'⚠️ اختار توقيتك'},
 {x:9122,y:208,k:'bossbeacon',t:'🔮 منارة البوس'},
 {x:9220,y:336,k:'portals',t:'🌀 الشق يطلعك ورا البوس'},
 {x:9550,y:326,k:'boss',t:'👑 لف بالشق أو اشحن'}];
// المفاهيم اللي اتعلمها اللاعب بتتحفظ فاللافتة ما تظهرش تاني أبدًا، لا في نفس المحاولة ولا بعدها
const learnedSigns=new Set();try{for(const k of JSON.parse(localStorage.getItem('lv-guide166')||'[]'))learnedSigns.add(k)}catch(e){}
function learnSign(k){if(learnedSigns.has(k))return;learnedSigns.add(k);
 try{localStorage.setItem('lv-guide166',JSON.stringify([...learnedSigns]))}catch(e){}}
let _collCache=null,_collKey='';
function colliders(){if(inCity)return City.platforms;if(dojo)return block161.alive?(dojoSolids163):floors;let mask=0;
 for(let i=0;i<gates.length;i++)if(gates[i].open>.98)mask|=1<<i;
 for(let i=0;i<chargeSeals.length;i++)if(chargeSeals[i].alive&&chargeSeals[i].gate)mask|=1<<(i+3);
 const key=Math.floor(time*20)*65536+mask*16+(P.dash>0?1:0)+(rope.cut?2:0)+(dropPlat.landed?4:0)+(bossDefeated?8:0);if(_collCache&&_collKey===key)return _collCache;let c=solids.concat(movers,crumbles.filter(c=>c.state!=='gone'),breakables.filter(b=>b.alive),chargeSeals.filter(x=>x.alive&&x.gate),
 gates.filter(g=>g.open<1).map(g=>({x:g.x,y:g.y,w:g.w,h:g.h*(1-g.open)})));
 if(!rope.cut||dropPlat.landed)c.push(dropPlat);
 if(!bossDefeated)c.push(bossGate); // مفيش تخطي للبوس للبوابة
 if(P.dash<=0)c.push(phase);
 _collCache=c;_collKey=key;return c}
// ---------- state ----------
const P={x:80,y:420,w:34,h:34,vx:0,vy:0,face:1,ground:false,wall:0,wallSolid:null,dashSpent:false,coyote:0,jbuf:0,atk:0,atkCd:0,atkId:0,atkCombo:0,atkDur:.2,dash:0,dashCd:0,squash:0,land:0,eyeX:0,eyeY:0,blink:1,blinkT:2.4,blinkPh:0};
let prefix=null;
let mode='menu',camX=0,camY=0,time=0,deaths=0,shake=0,flash=0,hitstop=0,attempt=[],ghosts=[],recT=0,replay=null,particles=[],trail=[],rings=[],rifts=[],floaters=[];
let comboHits=0,comboT=0,bestCombo=0,paused=false,deathFx=null,crystalBreakFx=null,respawnT=0,shieldCrystals=3,shieldInvuln=0,hitsTaken=0,crystalShards=[],rescue=null,safeSpot={x:80,y:420,face:1},happyT=0,attemptFromStart=true,mood='calm',moodT=0,prevMood='calm',moodFade=1,expelT=2.2,voidCharge=0,slowT=0,atkCharge=0,atkCharging=false,atkPow=0,atkChargeFull=false;
const atkSources=new Set();
function atkDown(src){if(atkSources.has(src))return;atkSources.add(src);atkQueued=true}
function atkUp(src){atkSources.delete(src)}
const MOOD_RANK={calm:0,angry:1,happy:2,laugh:2,sad:3,wow:3};
function setMood(m,d,force){if(!force&&m!==mood&&moodT>.12&&(MOOD_RANK[m]||0)<(MOOD_RANK[mood]||0))return; // تعبير أهم ما يتقطعش بتعبير أضعف
 if(m!==mood){prevMood=mood;mood=m;moodFade=0}moodT=Math.max(moodT,d)}
function buildGhost(){return attemptFromStart||!prefix?attempt.slice():prefix.concat(attempt.slice(1))}
const keys={},touch={pull:false,axis:0,jump:false,atk:false,dash:false};
let jumpHeld=false,atkQueued=false,dashQueued=false,atkBuf=0,dashBuf=0;
const hurtBox=()=>({x:P.x+6,y:P.y+5,w:22,h:27});
const stars=Array.from({length:190},()=>({x:Math.random()*LEVEL_W,y:Math.random()*430,r:Math.random()*1.8+.4,p:Math.random()*6.28}));
const fireflies=Array.from({length:34},()=>({x:Math.random()*LEVEL_W,y:120+Math.random()*360,p:Math.random()*6.28}));
// غبار نجمي منتشر في المرحلة كلها: فويد يلمّه بهدوء وهو ماشي ويدخل جسمه
const motes=Array.from({length:82},()=>({x:Math.random()*LEVEL_W,y:70+Math.random()*390,vx:0,vy:0,r:1.2+Math.random()*1.6,p:Math.random()*6.28}));
// بلورات كونية تتفتح وتتوهج لما فويد يقرب منها
const blooms=[[300,470],[760,288],[1120,392],[1560,252],[2050,470],[2500,300],[3150,400],[3620,322],[3950,470],[4500,470],[4820,252],[5250,430],[6200,400],[6800,430],[7400,240],[9150,430],[9960,430]].map((a,i)=>({x:a[0],y:a[1],p:i*1.37}));
// ---------- audio ----------
let AC=null,muted=false;
function beep(f,d,type='sine',v=.12,slide=0,delay=0){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+delay;o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+d)}catch(e){}}
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
// ---------- input ----------
// مفاتيح فيزيائية e.code: تشتغل مهما كانت لغة الكيبورد (J على العربي بتطلع حرف ت فكانت الضربة ميتة)
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.repeat)return;keys[e.code]=true;
 if(['Space','ArrowUp','KeyW'].includes(e.code)){P.jbuf=.16;jumpHeld=true}
 if(['KeyJ','KeyX','KeyF'].includes(e.code))atkDown(e.code);
 if(['ShiftLeft','ShiftRight','KeyK','KeyL'].includes(e.code))dashQueued=true;
 if(e.code==='KeyR'&&mode==='play')die(true);
 if(e.code==='KeyM')muted=!muted;
 });
addEventListener('keyup',e=>{keys[e.code]=false;atkUp(e.code);if(['Space','ArrowUp','KeyW'].includes(e.code))jumpHeld=false});
addEventListener('selectstart',e=>e.preventDefault());addEventListener('dragstart',e=>e.preventDefault());
// ماوس: كليك شمال ضرب وكليك يمين داش (على الويب الأزرار مخفية فده مسار أساسي)
addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault()});
addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||mode!=='play'||paused)return;
 if(e.target.closest&&e.target.closest('.btn,#fsBtn,#overlay,button'))return;
 if(e.button===0)atkDown('mouse');else if(e.button===2)dashQueued=true});
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===0)atkUp('mouse')});
// Captured jump fingers can slide onto dash. Latch once per gesture.
const releaseButtons163=[];
function clearButtons163(){
 for(const release of releaseButtons163)release();touch.pull=touch.gravityJump=false;if(inCity)City.cancel();
 dashQueued=false;dashBuf=0;P.jbuf=0;P.groundDash163=0;touch.dash=touch.jump=touch.atk=false;jumpHeld=false
}
addEventListener('blur',clearButtons163);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearButtons163()});
function bindBtn(id,down,up){const el=document.getElementById(id);let pid=null,target=null,slid=false;
 releaseButtons163.push(()=>{pid=null;target=null;slid=false;el.classList.remove('on')});
 function slide(e){
  if(!target||slid||pid!==e.pointerId||mode!=='play'||paused)return;
  const dx=e.clientX-target.x,dy=e.clientY-target.y;
  if(dx*dx+dy*dy<=target.r*target.r){slid=true;dashQueued=true}
 }
 if(id==='btnJump')el.addEventListener('pointermove',slide);
 if(id==='btnPull')el.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'||!inCity||e.pointerId!==pid||paused||slid)return;
  const r=document.getElementById('btnJump').getBoundingClientRect();
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.60){
   slid=true;touch.gravityJump=true;P.jbuf=.16
  }
 });
 el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(pid!==null||mode!=='play'||paused)return;pid=e.pointerId;slid=false;
  if(id==='btnJump'&&e.pointerType!=='mouse'){
   const r=document.getElementById('btnDash').getBoundingClientRect();
   if(r.width)target={x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.5+9}
  }
  try{el.setPointerCapture(pid)}catch(err){}el.classList.add('on');down()});
 const end=e=>{if(e.pointerId!==pid)return;if(e.type==='pointerup')slide(e);pid=null;target=null;el.classList.remove('on');up&&up()};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',e=>{if(e.pointerId===pid&&id==='btnAtk'){atkQueued=false;atkBuf=0;atkCharging=false;atkCharge=0}end(e)});el.addEventListener('lostpointercapture',end);}
bindBtn('btnJump',()=>{P.jbuf=.16;jumpHeld=true;touch.jump=true},()=>{jumpHeld=false;touch.jump=false});
bindBtn('btnAtk',()=>{atkDown('touch');touch.atk=true},()=>{atkUp('touch');touch.atk=false});
bindBtn('btnPull',()=>{touch.pull=inCity},()=>{touch.pull=touch.gravityJump=false});
document.getElementById('btnPull').addEventListener('pointercancel',()=>{if(inCity)City.cancel()});
bindBtn('btnDash',()=>{dashQueued=true;touch.dash=true},()=>touch.dash=false);
const stick=document.getElementById('stick'),nub=document.getElementById('nub');let stickId=null,stickCX=0,stickCY=0;
const touchMedia=matchMedia("(any-pointer:coarse)");document.body.classList.toggle("touch-ui",touchMedia.matches||navigator.maxTouchPoints>0);
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||mode!=='play'||paused)return;document.body.classList.add('touch-ui');
 if(e.target.closest&&e.target.closest('.btn,#fsBtn,#overlay,button'))return;
 if(e.clientX<viewW/2&&stickId===null){e.preventDefault();stickId=e.pointerId;stickCX=e.clientX;stickCY=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  stick.style.display='block';stick.style.left=(stickCX-52)+'px';stick.style.top=(stickCY-52)+'px';nub.style.transform='translate(-50%,-50%)'}});
addEventListener('pointermove',e=>{if(e.pointerId!==stickId)return;
 const dx=clamp(e.clientX-stickCX,-46,46),dy=clamp(e.clientY-stickCY,-46,46);
 touch.axis=Math.abs(dx)<5?0:Math.sign(dx)*clamp((Math.abs(dx)-5)/33,0,1);nub.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
const endStick=e=>{if(e.pointerId===stickId){stickId=null;touch.axis=0;stick.style.display='none'}};
addEventListener('pointerup',endStick);addEventListener('pointercancel',endStick);cv.addEventListener('lostpointercapture',endStick);
addEventListener('blur',()=>{stickId=null;touch.axis=0;stick.style.display='none';jumpHeld=false;touch.jump=false;for(const k in keys)keys[k]=false;atkSources.clear();atkCharging=false;atkCharge=0;});
let padJumpHeld=false;
function padInput(){let axis=0;padJumpHeld=false;if(padBlock14)return 0;const gp=start13.active163;
 if(!gp){if(padInput._a)atkUp('pad');padInput._a=padInput._j=padInput._d=false;return axis}axis=Math.abs(gp.axes[0])>.22?gp.axes[0]:0;
 if(gp.buttons[14]&&gp.buttons[14].pressed)axis=-1;if(gp.buttons[15]&&gp.buttons[15].pressed)axis=1;
 const j=gp.buttons[0]&&gp.buttons[0].pressed;
 if(j&&!padInput._j)P.jbuf=.16;padInput._j=j;padJumpHeld=!!j;
 const a=(gp.buttons[2]&&gp.buttons[2].pressed)||(gp.buttons[3]&&gp.buttons[3].pressed);if(a&&!padInput._a)atkDown('pad');if(!a&&padInput._a)atkUp('pad');padInput._a=a;
 const d=(gp.buttons[1]&&gp.buttons[1].pressed)||(gp.buttons[5]&&gp.buttons[5].pressed);if(d&&!padInput._d)dashQueued=true;padInput._d=d;
 return axis}
// ---------- fx ----------
function burst(x,y,color,n,sp){n=Math.max(2,Math.round(n*.5));const _cap=QPCAP[quality];if(particles.length>_cap-20)particles.splice(0,particles.length-(_cap-20));
 for(let i=0;i<n;i++){const a=Math.random()*6.28,s=sp*.82*(.3+Math.random()*.7);
  particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-45,life:.35+Math.random()*.35,t:0,color,r:.9+Math.random()*1.7})}
 if(particles.length>QPCAP[quality])particles.splice(0,particles.length-QPCAP[quality])}
function ring(x,y,color,max=54){rings.push({x,y,r:6,max,t:0,color})}
function floater(x,y,txt,color='#fff'){floaters.push({x,y,txt,t:0,color})}
function addCombo(n=1){comboHits+=n;comboT=2.4;bestCombo=Math.max(bestCombo,comboHits);
 const c=document.getElementById('combo');if(c&&comboHits>=2){c.classList.add('on');
  document.getElementById('comboNum').textContent='×'+comboHits;
  c.style.transform='translateX(-50%) scale('+(1+Math.min(.35,comboHits*.03))+')';
  setTimeout(()=>c.style.transform='',90)}}
function impact(x,y,strong){LivingWorld.event(strong?'break':'flash',x,y);addCombo(1);hitstop=Math.max(hitstop,strong?.09:.045);shake=Math.max(shake,strong?7:4);
 flash=Math.max(flash,strong?.20:.10);ring(x,y,'#a5f3fc',strong?82:54);ring(x,y,'#c084fc',strong?54:36);
 if(strong)ring(x,y,'#fde68a',104);
 burst(x,y,'#f0abfc',strong?26:15,strong?330:250);burst(x,y,'#67e8f9',10,210);burst(x,y,'#ffffff',strong?10:6,300);
 // شرر اتجاهي قصير من نقطة التصادم: إحساس قطع لا انفجار عشوائي
 for(let i=0;i<(strong?14:8);i++){const a=(P.face>0?0:Math.PI)+(Math.random()-.5)*1.5,sp=180+Math.random()*(strong?360:240);
  particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,life:.22+Math.random()*.22,t:0,color:i%3?'#a5f3fc':'#fde68a',r:1.1+Math.random()*1.2})}
 beep(210,.18,'square',.12,-120);beep(880,.12,'triangle',.09,500,.02);if(strong)beep(1320,.22,'sine',.08,-500,.03);vib(strong?[18,20,34]:26)}
// ---------- game flow ----------
function resetPlayer(){clearButtons163();P.defer16=0;P.super16=false;dashBuf=0;dashQueued=false;P.lastCut=-4;shieldCrystals=3;shieldInvuln=.9;rescue=null;safeSpot={x:respawn.x,y:respawn.y,face:1};P.x=respawn.x;P.y=respawn.y;P.vx=0;P.vy=0;P.face=1;P.atk=0;P.atkCd=0;P.dash=0;P.dashCd=0;P.dashSpent=false;P.jbuf=0;P.coyote=0;P.springT=0;P.ground=false;P.wall=0;P.wallSolid=null;dashBuf=0;dashQueued=false;atkCharge=0;atkCharging=false;atkPow=0;atkSources.clear();slowT=0;
 attempt=[[P.x,P.y,1]];recT=0;attemptFromStart=respawn.x<300;camX=clamp(P.x-W*.42,0,LEVEL_W-W)}
function startGame(){LivingWorld.reset();
 $v('combo').classList.remove('on');tip8.textContent='';
 deathFx=crystalBreakFx=null;respawnT=hitstop=flash=shake=0;
 $v('routeTrack').querySelectorAll('i').forEach((e,i)=>e.style.left=[25,58,84][i]+'%');
 guide166.until=0;guide166.sg=null;coach166.hidden=true;document.body.dataset.screen='play';begin16();mood=prevMood="calm";moodFade=1;moodT=0;scenes13={};chain13=[];events9=[];jump9=dash9=null;echoGift=echoHeld=false;voidCharge=0;paused=false;setPolishPauseIcon(false);document.body.classList.add('playing');document.body.classList.remove('paused');furthestX=0;routeDone=false;routeZoneLast='';lastRoute='';openingBell=null;openingEcho=false;bellDrift=0;renderCamY=0;camLead=0;document.getElementById('pauseMenu').classList.add('hidden');comboHits=0;comboT=0;bestCombo=0;deaths=0;hitsTaken=0;time=0;crystalShards=[];ghosts=[];orbs=[];deathMarks=[];shardCount=0;respawn={x:80,y:420};bossDefeated=false;shockwaves=[];meteors=[];meteorT=3;for(const cp of checkpoints){cp.on=false;cp.touch=0}bell.on=false;bell.swing=0;
 for(const c of crumbles){c.state='idle';c.t=0;c.y=c.oy;c.vy=0}
 for(const c of dashCrystals){c.taken=false;c.t=0}
 for(const sw of switches){sw.on=false;sw.pulse=0}
 for(const g of gates)g.open=0;
 for(const b of breakables)b.alive=true;for(let i=chargeSeals.length-1;i>=0;i--){if(chargeSeals[i].boss)chargeSeals.splice(i,1);else chargeSeals[i].alive=true}
 crate.x=2520;crate.vx=0;crate.latched=false;prefix=null;rope.cut=false;rope.cutAt=null;dropPlat.y=rope.y;dropPlat.vy=0;dropPlat.landed=false;
 makeShards();makeEnemies();
 const index=document.getElementById('trial10').selectedIndex;
 if(index){let [x,y]=[[80,420],[772,254],[1790,436],[3222,366],[3530,288],[5290,266],[7290,206],[8864,284],[9240,396]][index];respawn={x,y};for(let i=0;i<sites9.length;i++)if(sites9[i]<x)events9[i]=-12;
 if(index===3)enemies.find(e=>e.type==='hopper').x=3348}
 resetPlayer();mode='play';if(dojo)reset161();if(inCity)City.initialize();
 document.getElementById('overlay').classList.add('hidden');document.getElementById('pauseBtn').style.display='block';updateHud()}

// ---------- كريستالات الحماية: 3 محاولات بتلف حوالين فويد ----------
function shieldCrystalPos(i,t){const a=t*2.55+i*2.094; // مدار مائل حي، عمق أمامي/خلفي
 return{x:P.x+17+Math.cos(a)*42,y:P.y+5+Math.sin(a)*22,depth:Math.sin(a),a}}
function breakShieldCrystal(){const t=performance.now()/1000,pos=shieldCrystalPos(shieldCrystals-1,t);
 shieldCrystals--;hitsTaken++;
 for(let i=0;i<16;i++){const a=Math.random()*6.28,sp=90+Math.random()*230; // شظايا الكريستالة المتكسرة
  crystalShards.push({x:pos.x,y:pos.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-150,rot:Math.random()*6.28,
   vr:(Math.random()-.5)*11,t:0,life:.8+Math.random()*.45,size:1.9+Math.random()*2.4,
   color:['#a5f3fc','#67e8f9','#e0f2fe','#fde68a'][i%4]})}
 burst(pos.x,pos.y,'#a5f3fc',20,300);burst(pos.x,pos.y,'#fde68a',10,220);
 ring(pos.x,pos.y,'#67e8f9',74);ring(P.x+17,P.y+17,'#fde68a',52);
 crystalBreakFx={x:pos.x,y:pos.y,t:0};shake=Math.max(shake,7);flash=Math.max(flash,.2);hitstop=Math.max(hitstop,.07);slowT=Math.max(slowT,.16);
 const _sh=document.getElementById('shield');if(_sh){_sh.style.transform='scale(1.45)';_sh.style.boxShadow='0 0 34px rgba(103,232,249,.95)';setTimeout(()=>{_sh.style.transform='';_sh.style.boxShadow=''},420)}
 beep(2400,.22,'triangle',.13,-1500);beep(3200,.18,'sine',.09,-1900,.03);beep(880,.24,'sine',.08,-420,.02);
 vib([35,35,55]);setMood('sad',1.5,true); // فويد يزعل أول ما الكريستالة تتكسر
 floater(P.x+17,P.y-36,shieldCrystals>0?`💔 اتكسرت كريستالة حماية! باقي ${shieldCrystals}`:'💔 آخر كريستالة اتكسرت…','#a5f3fc');
 updateHud()}
function hurtPlayer(srcX,srcY,kind='hit'){comboHits=0;comboT=0;{const c=document.getElementById('combo');if(c)c.classList.remove('on')} // خبطة: تكسر كريستالة، والتالتة موت. حماية لحظية بلا موت متسلسل ظالم
 if(mode!=='play'||rescue)return true;
 if(shieldInvuln>0)return false; // لسه في فترة الحماية: الخبطة تعدي بلا كسر تاني وباقي الأنظمة تكمل
 breakShieldCrystal();shake=Math.max(shake,8);flash=Math.max(flash,.24);hitstop=Math.max(hitstop,.055);
 if(shieldCrystals<=0){die();return true}
 shieldInvuln=1.45; // حماية لحظية عادلة بعد الخبطة
 const dir=P.x+17<srcX?-1:1;P.dash=0;P.atk=0;atkCharging=false;atkCharge=0;
 P.vx=dir*(kind==='spike'||kind==='saw'?250:330);P.vy=kind==='shock'?-560:-430;P.ground=false;P.squash=.8;
 return true}
function fallRescue(){ // وقعة في فراغ: كريستالة تتكسر وبوابة صغيرة تشفطه وترجعه فوق آخر منصة نط منها
 if(mode!=='play'||rescue)return;
 breakShieldCrystal();shake=Math.max(shake,7);flash=Math.max(flash,.2);
 if(shieldCrystals<=0){P.y=Math.min(P.y,H-40);die();return} // آخر كريستالة: مفيش حماية، موت وشق عند حافة الفراغ
 shieldInvuln=2.2;
 rescue={t:0,fromX:P.x,fromY:Math.min(P.y,H-26),toX:safeSpot.x,toY:safeSpot.y,face:safeSpot.face||P.face};
 P.vx=0;P.vy=0;P.dash=0;atkCharging=false;atkCharge=0;
 floater(P.x+17,H-70,'🌀 البوابة شفطتك!','#a5f3fc');
 beep(420,.4,'sine',.12,900);beep(840,.45,'triangle',.09,700,.12);vib([30,40,30])}
function updateRescue(dt){rescue.t+=dt;const t=rescue.t;
 recT+=dt;if(recT>=1/30){recT=0;attempt.push([Math.round(P.x),Math.round(P.y),P.face])} // الشبح يشوف الإنقاذ كمان
 if(t<.58){const pr=t/.58,e=pr*pr*(3-2*pr),a=e*9.4; // دوّامة تنكمش جوّه البوابة الصغيرة
  P.x=rescue.fromX+Math.cos(a)*(1-e)*30;P.y=rescue.fromY+Math.sin(a)*(1-e)*16-e*8;P.face=e<.5?P.face:rescue.face}
 else if(t<.78){P.x=rescue.toX;P.y=rescue.toY-58} // جوّه الشق بين البوابتين
 else{const pr=Math.min(1,(t-.78)/.42),e=1-Math.pow(1-pr,3),a=(1-e)*7.2; // يطلع دوّارًا فوق آخر منصة
  P.x=rescue.toX+Math.cos(a)*(1-e)*24;P.y=(rescue.toY-58)+e*52+Math.sin(a)*(1-e)*10;P.face=rescue.face}
 camX=lerp(camX,clamp(P.x-W*.42,0,Math.max(0,(inCity?City.width:LEVEL_W)-W)),1-Math.pow(.0005,dt));
 if(t>=1.2){P.x=rescue.toX;P.y=rescue.toY-6;P.vx=0;P.vy=-90;P.face=rescue.face;rescue=null;
  shieldInvuln=Math.max(shieldInvuln,1.1);respawnT=.3;
  ring(P.x+17,P.y+17,'#67e8f9',66);burst(P.x+17,P.y+17,'#a5f3fc',18,230);
  beep(1040,.24,'triangle',.11,520);setMood('wow',.8)}}
function die(manual){if(inCity)return City.retry();if(dojo){reset161();return}if(mode!=='play')return;deaths++;shake=11;flash=.28;hitstop=.06;vib(65);
 beep(340,.28,'sawtooth',.14,-260);beep(120,.3,'square',.1,-60,.03);
 const dx=Math.round(P.x),dy=Math.round(P.y);
 deathMarks.push({x:dx+17,y:dy+17,t:0,seed:dx*7+dy*13+deaths*101,gi:ghosts.length});
 burst(dx+17,dy+17,'#c084fc',24,280);ring(dx+17,dy+17,'#c084fc',64);
 attempt.push([dx,dy,P.face]);if(attempt.length>=1)ghosts.push(buildGhost());setMood('sad',1.6,true);
 deathFx={x:P.x+17,y:P.y+17,t:0,face:P.face};
  if(!crate.latched){crate.x=2520;crate.vx=0}
 makeEnemies();orbs=[];shockwaves=[];meteors=[];for(let i=chargeSeals.length-1;i>=0;i--)if(chargeSeals[i].boss)chargeSeals.splice(i,1);for(const c of dashCrystals){c.taken=false;c.t=0}
 resetPlayer();respawnT=.48;updateHud()}
function win(){mode='replay';paused=false;routeDone=true;updateRouteHud();document.getElementById('pauseMenu').classList.add('hidden');document.getElementById('pauseBtn').style.display='none';beep(660,.4,'sine',.14,440);beep(990,.5,'triangle',.12,330,.12);vib([40,60,40]);
 const mx=ghosts.reduce((m,g,i)=>Math.max(m,g.length+(i%5)*12),0);replay={fi:0,age:0,max:mx,speed:45};camX=0; // التسجيل 30 فريم/ثانية والإعادة 45 = 1.5× بالكتير عشان كل حاجة تبان
 setMood('happy',2); // سعادة: مكسب/نهاية
 won16()}
async function goFullscreenLandscape(){try{const el=document.getElementById('wrap');
  if(!document.fullscreenElement){if(el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'}).catch(()=>el.requestFullscreen());
   else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();}}catch(err){}
 try{if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(err){}
 scheduleResize();}
async function toggleFullscreen(){if(document.fullscreenElement){try{await document.exitFullscreen()}catch(err){}
  try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(err){}}
 else await goFullscreenLandscape();scheduleResize();}
document.getElementById('fsBtn').addEventListener('click',toggleFullscreen);
document.getElementById('fsPlayBtn').addEventListener('click',async()=>{await goFullscreenLandscape();startGame()});
document.getElementById('playBtn').addEventListener('click',startGame);
function setPaused(v){if(mode!=='play')return;clearButtons163();paused=v;document.body.classList.toggle('paused',v);stickId=null;stick.style.display='none';jumpHeld=false;touch.jump=false;touch.dash=false;touch.atk=false;updateBladeMeter();
 document.getElementById('pauseMenu').classList.toggle('hidden',!v);
 document.querySelectorAll('.pad14').forEach(el=>el.classList.remove('pad14'));if(v){label16();$v('resumeBtn').classList.add('pad14')}
 setPolishPauseIcon(v);
 atkSources.clear();atkCharging=false;atkCharge=0;touch.axis=0;atkQueued=false;atkBuf=0;dashQueued=false;dashBuf=0;P.jbuf=0;for(const k in keys)keys[k]=false}
function togglePause(){setPaused(!paused)}
document.getElementById('pauseBtn').addEventListener('click',e=>{e.stopPropagation();togglePause()});
document.getElementById('resumeBtn').addEventListener('click',()=>setPaused(false));
document.getElementById('restartBtn').addEventListener('click',()=>{setPaused(false);if(inCity)City.clear();startGame()});
document.getElementById('quitBtn').addEventListener('click',()=>{setPaused(false);if(inCity)City.leave();mode='menu';document.body.classList.remove('playing','paused');document.getElementById('pauseBtn').style.display='none';
 const ov=document.getElementById('overlay');ov.classList.remove('hidden');
 ov.querySelector('h1').textContent='صدى الجرس';
 document.getElementById('playBtn').textContent='ابدأ الرحلة';show16('home')});
addEventListener('keydown',e=>{if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP')){e.preventDefault();togglePause()}});
let furthestX=0,routeDone=false,lastRoute='';
const uiIcon=(d,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const gemD='<path d="m12 2 6 6-2 9-4 5-4-5-2-9zM6 8l6 4 6-4m-6 4v10"/>';
const starD='<path d="m12 2 2.4 7 7.6.5-6 4.6 2 7.5-6-4.5-6 4.5 2-7.5-6-4.6 7.6-.5z"/>';
const skullD='<path d="M7 18v-3a7.5 7.5 0 1 1 10 0v3H7zm2-6h1m4 0h1m-4 5v2m3-2v2"/>';
const clockD='<circle cx="12" cy="12" r="8"/><path d="M12 7v6h4"/>';
let routeZoneLast='',routeNotice=0;
function updateRouteHud(){if(inCity)return City.progress();
 const along=clamp(P.x+17,0,goal.x);furthestX=Math.max(furthestX,along);
 const percent=routeDone?100:Math.min(99,Math.max(0,Math.floor((Math.max(97,along)-97)/(goal.x-97)*100)));
 const z=tr16(zoneSet[zoneAt(P.x+17)].n),key=percent+z;
 if(z!==routeZoneLast){routeZoneLast=z;routeNotice=time+2.5;document.getElementById('routeName').textContent=z}
 document.getElementById('routeName').classList.toggle('visible',mode==='play'&&time<routeNotice);
 if(key===lastRoute)return;lastRoute=key;
 document.getElementById('routeZone').textContent=z;document.getElementById('routeRemain').textContent=percent+'%';
 document.getElementById('routeFill').style.width=percent+'%';document.getElementById('routeTrack').setAttribute('aria-valuenow',String(percent));
}
function updateBladeMeter(){
 const a=document.getElementById('btnAtk'),on=atkCharging&&mode==='play'&&!paused;
 const f=on?clamp(atkCharge/.7,0,1):0;
 updateV7ChargeBadge(a,on);
 if(on!==updateBladeMeter.on){a.classList.toggle('charging',on);updateBladeMeter.on=on} const full=f>=.99;if(full!==updateBladeMeter.full){a.classList.toggle('full',full);updateBladeMeter.full=full}
 const angle=String(Math.round(f*360))+'deg';if(angle!==updateBladeMeter.prev){a.style.setProperty('--charge',angle);updateBladeMeter.prev=angle}
}
function putHUD(k,html){const el=document.getElementById(k);if(el._view!==html){el._view=html;el.innerHTML=html}}
function updateHud(){updateRouteHud();
 const shields=clamp(shieldCrystals,0,3);putHUD('shield',Array.from({length:3},(_,i)=>uiIcon(gemD,i<shields?'gemOn':'gemOff')).join(''));
 document.getElementById('shield').setAttribute('aria-label',L('الحماية '+shields+' من 3','Shields '+shields+' of 3'));
 if(mode==='play')putHUD('state',uiIcon(starD)+'<b>'+shardCount+'/'+shards.length+'</b>');
 putHUD('deaths',uiIcon(skullD)+'<b>'+deaths+'</b>');putHUD('timer',uiIcon(clockD)+'<b>'+time.toFixed(1)+'</b>');
 const cf=document.getElementById('chargeFill'),cp=document.getElementById('chargePct');
 if(cf&&cf._charge!==voidCharge){cf._charge=voidCharge;cf.style.width=voidCharge+'%'}if(cp){const label=voidCharge>=100?L('جاهز','MAX'):Math.floor(voidCharge)+'%';if(cp.textContent!==label)cp.textContent=label}
}
// ---------- physics ----------
function moveAxis(dt){P.x+=P.vx*dt;P.wall=0;P.wallSolid=null;
 for(const s of colliders())if(overlap(P,s)){if(P.vx>0){P.x=s.x-P.w;P.wall=1}else if(P.vx<0){P.x=s.x+s.w;P.wall=-1}if(P.wall)P.wallSolid=s;P.vx=0}
 P.y+=P.vy*dt;const wasGround=P.ground,fallV=P.vy;P.ground=false;
 for(const s of colliders())if(overlap(P,s)){
  if(P.vy>0){P.y=s.y-P.h;P.vy=0;P.ground=true;P.groundPlat=s;if(P.dash<=0){P.dashSpent=false;P.dashCd=Math.min(.075,P.dashCd)}if(movers.includes(s)){P.x+=s.dx;P.y+=s.dy}}
  else if(P.vy<0){P.y=s.y+s.h;P.vy=0}}
 if(P.ground&&!wasGround){P.squash=clamp(fallV/700,.35,1.15);P.land=1;
  burst(P.x+17,P.y+34,'#a78bfa',Math.round(5+fallV/90),110);ring(P.x+17,P.y+34,'#a78bfa',34+fallV/22);if(fallV>620){shake=Math.max(shake,3);beep(140,.1,'sine',.07,-50)}}}
function breakChargeSeal(seal,viaReflect){if(!seal.alive)return;seal.alive=false;if(seal.boss){
 earn16(4);const left=chargeSeals.filter(s=>s.boss&&s.alive);
 if(left.length)announce16(L('تبقّت كريستالة واحدة','One crystal left'),left[0].x>P.x?L('اتجه إلى اليمين →','Move right →'):L('اتجه إلى اليسار ←','← Move left'),3);
 else announce16(L('سقط الدرع','Shield down'),L('اضرب النواة الآن','Strike the core now'),1.6)
 }const cx=seal.x+seal.w/2,cy=seal.y+seal.h/2;
 impact(cx,cy,true);ring(cx,cy,'#fde68a',120);ring(cx,cy,'#67e8f9',76);burst(cx,cy,'#fde68a',34,380);burst(cx,cy,'#c084fc',22,300);
 shake=Math.max(shake,8);flash=Math.max(flash,.22);hitstop=Math.max(hitstop,.06);addCombo(1);setMood('wow',.9,true);
 beep(880,.3,'triangle',.13,660);beep(1760,.35,'sine',.1,-500,.05);vib([25,30,45]);
 if(seal.kind==='reward'){shieldCrystals=3;voidCharge=100;floater(cx,cy-44,'⚡ الختم انكسر — حماية كاملة وشحنة طرد جاهزة!','#fde68a');updateHud()}
 else if(seal.boss){floater(cx,cy-44,'⚡ ختم مرحلة انكسر!','#fde68a');
  const boss=enemies.find(e=>e.type==='boss'&&e.alive);
  if(boss&&boss.state==='sealed'&&!chargeSeals.some(x=>x.alive&&x.boss)){boss.state='stunned';boss.stateT=0;boss.inv=0;
   floater(boss.x+36,boss.y-34,'💫 الدرع وقع — نواته مكشوفة! اضرب دلوقتي','#fde68a');
   ring(boss.x+36,boss.y+36,'#fde68a',170);burst(boss.x+36,boss.y+36,'#fde68a',40,420);shake=Math.max(shake,11);
   for(const c of dashCrystals)c.taken=false}}
 else floater(cx,cy-44,viaReflect?'🔁 المقذوف المنعكس كسر الختم!':'⚡ الضربة المشحونة كسرت الختم!','#fde68a')}
function chargeSealBlocked(seal){const cx=seal.x+seal.w/2,cy=seal.y+seal.h/2;
 burst(cx,cy,'#fbbf24',12,220);beep(1900,.12,'square',.09,-700);shake=Math.max(shake,3);vib(22);
 floater(cx,seal.y-18,'🛡️ العادية لا تكفي — امسك الضرب واشحن!','#fbbf24')}
function killEnemy(e,strong){e.alive=false;if(e.type==='boss'){bossDefeated=true;earn16(5);scenes13.dawn=time;shockwaves=[];meteors=[];orbs=[];for(const seal of chargeSeals)if(seal.boss)seal.alive=false;slowT=Math.max(slowT,.55);hitstop=Math.max(hitstop,.12);for(let i=0;i<5;i++){ring(e.x+36,e.y+36,['#fde68a','#67e8f9','#c084fc'][i%3],90+i*55);burst(e.x+36+(Math.random()-.5)*90,e.y+36+(Math.random()-.5)*70,['#fde68a','#67e8f9','#f0abfc'][i%3],26,430)}floater(e.x+36,e.y-58,'👑 حارس الشق وقع!','#fde68a');shake=Math.max(shake,14);flash=Math.max(flash,.4);ring(e.x+36,e.y+36,'#fde68a',190);burst(e.x+36,e.y+36,'#fde68a',42,430);burst(e.x+36,e.y+36,'#67e8f9',30,360);floater(10770,250,'🔓 بوابة النجوم فتحت!','#fde68a');beep(392,.5,'triangle',.14,392);beep(784,.6,'sine',.12,392,.14)}voidCharge=Math.min(100,voidCharge+18);impact(e.x+e.w/2,e.y+e.h/2,strong);setMood(strong?'wow':'happy',strong?1.0:.95,true) // غضبان وهو بيضرب، وأول ما العدو يموت يبتسم;if(strong){ring(e.x+e.w/2,e.y+e.h/2,'#fbbf24',130);burst(e.x+e.w/2,e.y+e.h/2,'#fde68a',46,420);shake=Math.max(shake,12)}
 if(e.type==='splitter'){ // انشقاق واضح: القلبان ينفصلان بقفزة صغيرة ثم دورية هادية عادلة
  for(const d of[-1,1])enemies.push({type:'mini',x:e.x+11+d*13,y:e.y+20,w:16,h:16,
   vx:d*132,vy:-285,min:6120,max:6400,alive:true,t:0,hp:1,grace:.6,pop:.62});
  burst(e.x+19,e.y+19,'#6ee7b7',26,260);ring(e.x+19,e.y+19,'#6ee7b7',58);
  floater(e.x+19,e.y-14,'💚 انشق لاتنين!','#a7f3d0');beep(520,.18,'triangle',.11,420)}
 else floater(e.x+e.w/2,e.y-8,strong?'💥':'✦','#f0abfc')}
function reflectOrb(o){o.reflected=true;addCombo(1);
 let target=null,bd=1e9;for(const e of enemies)if(e.alive){const d=Math.hypot(e.x-o.x,e.y-o.y);if(d<bd){bd=d;target=e}}
 if(target){o.target=target;const dx=target.x+target.w/2-(o.x+6),dy=target.y+target.h/2-(o.y+6),m=Math.hypot(dx,dy)||1;o.vx=dx/m*630;o.vy=dy/m*630}
 else{o.vx*=-2.2;o.vy*=-2.2}
 hitstop=Math.max(hitstop,.09);slowT=Math.max(slowT,.30);shake=Math.max(shake,8);flash=Math.max(flash,.26);
 burst(o.x+6,o.y+6,'#67e8f9',34,360);burst(o.x+6,o.y+6,'#fbbf24',20,260);ring(o.x+6,o.y+6,'#67e8f9',86);ring(o.x+6,o.y+6,'#fbbf24',58);
 floater(o.x+6,o.y-18,'🔁 REFLECT!','#a5f3fc');setMood('wow',1.05); // انبهار + slow بسيط يخلي ردة الفعل تتحس
 beep(1500,.16,'triangle',.15,800);beep(2100,.22,'sine',.11,600,.04);beep(760,.2,'sine',.1,-300,.02);vib([28,30,42])}
function hitSwitch(sw){if(sw.on)return;sw.on=true;impact(sw.x,sw.y,true);
 floater(sw.x,sw.y-30,'🔓 الباب بيفتح!','#a5f3fc');beep(880,.3,'triangle',.13,520)}
function expelNova(){ // طرد نجمي: فويد يطلع اللي شفطه دفعة واحدة تدفع الأعداء والمقذوفات
 ring(P.x+17,P.y+17,'#e9d5ff',150);ring(P.x+17,P.y+17,'#67e8f9',105);
 burst(P.x+17,P.y+17,'#e9d5ff',34,430);burst(P.x+17,P.y+17,'#67e8f9',20,320);
 shake=Math.max(shake,7);flash=Math.max(flash,.22);vib(45);setMood('wow',1);
 floater(P.x+17,P.y-34,'🌌 طرد نجمي!','#e9d5ff');beep(420,.3,'triangle',.14,900);
 for(const e of enemies){if(!e.alive)continue;const dx=e.x+e.w/2-(P.x+17),dy=e.y+e.h/2-(P.y+17),d=Math.hypot(dx,dy)||1;
  if(d<230){if(e.type==='crawl'||e.type==='splitter'||e.type==='mini')e.vx=Math.sign(dx||1)*Math.max(Math.abs(e.vx),190);
   if(e.type==='charger'&&e.state==='dash'){e.state='tired';e.t=0;e.vx=0}
   if(e.type==='diver'&&e.state==='dive'){e.state='recover';e.t=0}
   if(e.type==='boss'&&['shootWind','chargeWind','slamWind'].includes(e.state)){e.state='tired';e.stateT=0;e.wind=0;floater(e.x+36,e.y-18,'🌌 الطرد وقّف هجمته!','#e9d5ff')}
   e.flash=.18;burst(e.x+e.w/2,e.y+e.h/2,'#e9d5ff',8,220)}}
 for(const o of orbs){if(o.reflected)continue;const dx=o.x+6-(P.x+17),dy=o.y+6-(P.y+17),d=Math.hypot(dx,dy)||1;
  if(d<240){o.vx=dx/d*430;o.vy=dy/d*430-60;burst(o.x+6,o.y+6,'#a5f3fc',7,180)}}}
function motion161(dt){ let axis=(keys['ArrowLeft']||keys['KeyA']?-1:0)+(keys['ArrowRight']||keys['KeyD']?1:0)+touch.axis+padInput();
 axis=clamp(axis,-1,1);
 const max=P.ground?350:376,acc=P.ground?3400:3660;
 // Short press / hold share a clean launch; releasing only cuts upward momentum.
 // Dash suspends vertical travel, spring launch ignores the button.
 const jumpSpeed=682,wallJumpSpeed=694,dashSpeed=820;
 const inGrav=!inCity&&overlap(P,gravWell);
 // A just-started ground dash may lift off if jump arrives one input frame later.
 if(P.groundDash163>0&&P.dash>0&&P.jbuf>0){
  P.jbuf=0;P.groundDash163=0;P.lift163=.075;P.ground=false;P.coyote=0;
  beep(520,.12,'sine',.08,280);ring(P.x+17,P.y+34,'#67e8f9',30)
 }
 P.groundDash163=Math.max(0,(P.groundDash163||0)-dt);
 if(P.dash>0){P.dash-=dt;P.vx=(P.dashDir||P.face)*dashSpeed;
  P.vy=P.lift163>0?-jumpSpeed+(.075-P.lift163)*2100:0;
  P.lift163=Math.max(0,(P.lift163||0)-dt);if(P.dash<=0)P.vx=(P.dashDir||P.face)*max;
  if((trail._n=(trail._n||0)+1)%2===0)trail.push({x:P.x,y:P.y,face:P.face,t:0});if(Math.random()<.8)particles.push({x:P.x+17-P.face*(20+Math.random()*26),y:P.y+6+Math.random()*24,vx:-P.face*420,vy:0,life:.22,t:0,color:'#a5f3fc',r:1.6});
  if(Math.random()<.9)particles.push({x:P.x+17-P.face*18,y:P.y+10+Math.random()*18,vx:-P.face*260,vy:0,life:.3,t:0,color:'#67e8f9',r:2.2})}
 else{if(axis!==0){const target=axis*max,turn=!P.ground&&P.vx!==0&&Math.sign(P.vx)!==Math.sign(axis);
   const rate=acc*(turn?1.55:1)*dt; // عكس الاتجاه في الهوا يستجيب فورًا بدل الإحساس البطيء
   P.vx=Math.abs(target-P.vx)<=rate?target:P.vx+Math.sign(target-P.vx)*rate;P.face=axis>0?1:-1}
  else{const f=(P.ground?3200:240)*(!inCity&&overlap(P,current)?.06:1)*dt;P.vx=Math.abs(P.vx)<=f?0:P.vx-Math.sign(P.vx)*f}
  P.vy+=(P.vy>95?2460:Math.abs(P.vy)<95?1700:2100)*dt;
  if(inGrav){P.vy-=3400*dt;P.vy=Math.max(P.vy,-430);
   if(Math.random()<.85)particles.push({x:gravWell.x+Math.random()*gravWell.w,y:P.y+70+Math.random()*90,
    vx:0,vy:-320,life:.5,t:0,color:'#c084fc',r:2})}
  if(P.wall!==0&&!P.ground&&P.vy>130&&axis===P.wall){P.vy=130;
   if(Math.random()<.6)particles.push({x:P.x+(P.wall>0?34:0),y:P.y+28,vx:-P.wall*50,vy:70,life:.3,t:0,color:'#c4b5fd',r:2})}
  P.springT=Math.max(0,(P.springT||0)-dt);
   if(!(jumpHeld||padJumpHeld||touch.gravityJump)&&P.vy<-228&&!inGrav&&P.springT<=0)P.vy=-228;
  P.vy=Math.min(P.vy,880)}
 P.coyote=P.ground?.084:Math.max(0,P.coyote-dt);P.jbuf=Math.max(0,P.jbuf-dt);
 P.atkCd=Math.max(0,P.atkCd-dt);P.dashCd=Math.max(0,P.dashCd-dt);P.atk=Math.max(0,P.atk-dt);
 if(P.jbuf>0&&P.dash<=0){if(P.ground||P.coyote>0){P.vy=-jumpSpeed;P.defer16=.071;P.dashSpent=false;P.dashCd=0;P.jbuf=0;P.coyote=0;P.springT=0;P.squash=-1;beep(520,.12,'sine',.08,280);
    burst(P.x+17,P.y+34,'#67e8f9',8,120);ring(P.x+17,P.y+34,'#67e8f9',30)}
  else if(P.wall!==0&&!P.wallSolid?.noWallKick){P.vy=-wallJumpSpeed;P.dashCd=0;P.dashSpent=false;P.defer16=.071;P.springT=0;P.vx=-P.wall*340;P.face=-P.wall;P.jbuf=0;P.squash=-.8;
    beep(620,.12,'sine',.08,320);vib(15);burst(P.x+(P.wall>0?34:0),P.y+20,'#c4b5fd',8,130)}}
 if(dashQueued){dashQueued=false;dashBuf=P.dashSpent?.105:.25}
 else dashBuf=Math.max(0,dashBuf-dt);
 // When both inputs were buffered just before landing, keep dash through jump startup.
 if(P.defer16>0&&dashBuf>0)dashBuf=Math.max(dashBuf,P.defer16+.036);
 P.defer16=Math.max(0,(P.defer16||0)-dt);if(dashBuf>0&&!P.defer16&&P.dashCd<=0&&!P.dashSpent&&P.dash<=0){dashBuf=0;P.lift163=0;P.groundDash163=P.ground?.059:0;P.super16=voidCharge>=100;P.dash=P.super16?.219:.20;LivingWorld.event("wake",P.x+17,P.y+18);P.dashCd=.32;P.dashSpent=true;P.coyote=0;P.dashDir=axis!==0?Math.sign(axis):P.face;P.face=P.dashDir;P.vx=P.dashDir*dashSpeed;P.vy=0;
  if(P.super16){voidCharge=0;expelNova();earn16(3);updateHud()}else burst(P.x+17-P.face*22,P.y+17,'#c084fc',8,170); // طرد صغير مع كل داش
  beep(950,.15,'triangle',.12,-560);beep(1500,.1,'sine',.08,-700,.02);vib(28);ring(P.x+17,P.y+17,'#67e8f9',54);burst(P.x+17-P.face*16,P.y+17,'#67e8f9',16,240);P.squash=.7}
 if(atkQueued){atkQueued=false;atkBuf=.15}atkBuf=Math.max(0,atkBuf-dt);
 // hold على الأتاك: لا سيف ظاهر يطول؛ Void يغضب أكثر ويتشحن منكمشًا مرتجفًا متوهجًا،
 // والسيب يطلع السيف ويشوح تشويحة أكبر. لمسة سريعة = ضربة عادية
 if((atkBuf>0||atkSources.size>0)&&P.atkCd<=0&&!atkCharging){atkBuf=0;atkCharging=true;atkCharge=0;atkChargeFull=false;setMood('angry',.5,true)}
 if(atkCharging){const prevCharge=atkCharge;atkCharge=Math.min(.7,atkCharge+dt);setMood('angry',.3,true);
  if(prevCharge<.16&&atkCharge>=.16)sound9('charge');if(prevCharge<.7&&atkCharge>=.7&&!atkChargeFull){atkChargeFull=true;beep(590,.32,"sine",.075,0);vib(16)} // سنة اهتزاز بسيطة لما الشحنة توصل لآخرها
  P.squash=lerp(P.squash,.3+atkCharge*.75,1-Math.pow(.00001,dt)); // انضغاط استعداد يزيد مع الشحن
  // أثناء الشحن السيف جاهز للصد: المقذوف القريب يتعكس فلا يضيع توقيت الـreflect
  for(const o of orbs)if(!o.reflected){const dx=o.x+6-(P.x+17),dy=o.y+6-(P.y+17);
   if(Math.hypot(dx,dy)<104&&(Math.sign(dx)===P.face||Math.hypot(dx,dy)<54))reflectOrb(o)}
  if(atkSources.size===0){atkCharging=false;const pow=atkCharge<.18?0:atkCharge;atkPow=pow; // لمسة سريعة ضربة عادية تمامًا
   P.atkDur=.2+pow*.16;P.atk=P.atkDur;P.atkCd=.33+pow*.18;P.atkId++;P.atkCombo=time-(P.lastCut??-4)>.93?1:(P.atkCombo+1)%3;P.lastCut=time;
   if(!dojo&&!echoGift&&openingBell!==null&&time-openingBell>=.8&&P.x<760&&pow>=.67){
    echoGift=true;voidCharge=100;scenes13.discharge=time;scenes13.echoX=P.x+17;
    updateHud();burst(P.x+17,P.y+17,'#99fff9',20,163);sound9('flight',.22)
   }
   if(P.dash<=0){if(P.ground&&P.vy>=0)P.vx+=P.face*(150+pow*190);else P.vx=clamp(P.vx+P.face*(95+pow*190),-max,max);}P.squash=.55+pow*.4;vib(pow>.35?[24,26,40]:16);
   if(pow>=.35){LivingWorld.event("flash",P.x+17+P.face*40,P.y+18);shake=Math.max(shake,6);flash=Math.max(flash,.16);/* لا دايرة ذهبية حول فويد عند سيب الشحنة: الوميض على النصل والشق نفسه */
    floater(P.x+17+P.face*44,P.y-30,'⚔️ ضربة مشحونة!','#fde68a')}
   burst(P.x+17+P.face*(30+pow*46),P.y+17,'#a5f3fc',10+pow*22,230+pow*220);
   if(pow>=.35){const sd=P.atkCombo===1?-1:1;rifts.push({x:P.x+17+P.face*(54+pow*42),y:P.y+17+sd*8,face:P.face,t:0,combo:P.atkCombo,slashDir:sd,pow,life:.68,seed:Math.random()*9})} // الشق للمشحونة بس، ثابت في مكان تصادم الضربة لا يتحرك، يقعد ثانيتين ويقفل بنعومة
   setMood(P.atkCombo===0?'wow':'angry',P.atkCombo===0?.7:.42);
   beep(1150-pow*350,.12+pow*.08,'triangle',.12,-750);beep(1700,.08,'sine',.07,-900,.02);
   if(pow>=.35){beep(660,.28,'sawtooth',.05,-420,.02);beep(2090,.2,'sine',.06,-900,.04)} // صفير شحنة محسوب
   // خطوط سرعة/شرر على مسار التشويحة
   for(let i=0;i<10+pow*16;i++){const a=(P.atkCombo===1?-1:1)*(.7-Math.random()*1.4),rr=42+Math.random()*(34+pow*52);
    particles.push({x:P.x+17+P.face*Math.cos(a)*rr,y:P.y+17+Math.sin(a)*rr*.8,vx:P.face*(120+pow*220),vy:(P.atkCombo===1?-1:1)*90,life:.2+Math.random()*.18,t:0,color:i%3?'#a5f3fc':'#fde68a',r:1+Math.random()*1.3})}
   atkCharge=0;atkChargeFull=false}}
return axis}
function update(dt){if(inCity)return City.step(dt);if(dojo)return dojoUpdate(dt);time+=dt;openBellFx(dt);shieldInvuln=Math.max(0,shieldInvuln-dt);
 // لافتة الإرشاد تتعلم مرة واحدة: لو بانت قريبة كفاية أو عدّيت مكانها، تختفي للأبد
guide166();
 if(rescue){updateRescue(dt);return}const tt='⏱ '+time.toFixed(1);
 if(update._tt!==tt){update._tt=tt;updateHud()}
 for(const sw of saws){sw.t+=dt;const mid=(sw.min+sw.max)/2,amp=(sw.max-sw.min)/2;
  sw.x=mid+Math.sin(sw.t*1.12+sw.ph)*amp;sw.a+=dt*10}
 gates[0].open=switches[0].on?Math.min(1,gates[0].open+dt*.8):gates[0].open;
 gates[1].open=crate.latched?Math.min(1,gates[1].open+dt*.8):gates[1].open;
 gates[2].open=bell.on?Math.min(1,gates[2].open+dt*.8):gates[2].open;bell.swing=Math.max(0,bell.swing-dt*1.4);
 for(const sw of switches)sw.pulse+=dt;
 for(const c of dashCrystals){c.t+=dt;if(c.taken&&c.t>2.5)c.taken=false}
 for(const m of deathMarks)m.t+=dt;
 for(const pad of pads)pad.anim=Math.max(0,pad.anim-dt*2.6);
 for(const m of movers){m.t+=dt;const o=Math.sin(m.t*m.sp)*m.amp;
  if(m.ax==='x'){m.dx=(m.cx+o)-m.x;m.dy=0;m.x=m.cx+o}else{m.dy=(m.cy+o)-m.y;m.dx=0;m.y=m.cy+o}}
 // منصة الحبل تسقط بعد القطع وتستقر جسرًا
 if(rope.cut&&!dropPlat.landed){dropPlat.vy+=1500*dt;dropPlat.y+=dropPlat.vy*dt;
  if(dropPlat.y>=412){dropPlat.y=412;dropPlat.landed=true;earn16(1);shake=Math.max(shake,6);
   burst(dropPlat.x+100,430,'#a78bfa',20,220);beep(110,.25,'square',.12,-40);vib(35)}}
 // حجر نجمي: يتشفط ناحية فويد ويقف قبل ما يلزق فيه، وينزق لو لمسته
 if(!crate.latched){const dx=(P.x+17)-(crate.x+21),d=Math.abs(dx);
  if(overlap(P,crate)){crate.vx=(P.x+17<crate.x+21?1:-1)*190}
  else if(d<230&&d>66&&Math.abs(P.y-crate.y)<100){crate.vx=lerp(crate.vx,clamp(dx*2.2,-215,215),1-Math.pow(.002,dt));
   if(Math.random()<.7)particles.push({x:crate.x+21+(Math.random()-.5)*50,y:crate.y+Math.random()*42,
    vx:-crate.vx*.5,vy:-30,life:.35,t:0,color:'#67e8f9',r:1.8,suck:true})}
  else crate.vx=lerp(crate.vx,0,1-Math.pow(.001,dt));
  crate.x=clamp(crate.x+crate.vx*dt,2380,2790);
  if(crate.x+crate.w>plate.x&&crate.x<plate.x+plate.w&&Math.abs(crate.vx)<200){
   crate.latched=true;crate.x=plate.x+11;impact(plate.x+32,plate.y,false);
   floater(plate.x+32,plate.y-36,'🔓 اللوحة اشتغلت… الباب بيفتح!','#a5f3fc');beep(760,.3,'triangle',.13,420)}}
 const axis=motion161(dt);
 if(P.atk>0){const reach=66+atkPow*112,hit={x:P.face>0?P.x+14:P.x+14-reach,y:P.y-18-atkPow*26,w:reach,h:70+atkPow*54};
  if(openingBell===null&&overlap(hit,{x:224,y:368,w:72,h:96})){openingBell=time;LivingWorld.event("bell",260,337);earn16(0);beep(248,.65,'sine',.14);beep(496,.40,'triangle',.057);burst(260,419,'#ffd298',17,146);ring(260,419,'#f0bc85',68);shake=Math.max(shake,3)}
  for(const e of enemies)if(e.alive&&e.hitBy!==P.atkId&&overlap(hit,{x:e.x+3,y:e.y+3,w:e.w-6,h:e.h-6})){
   e.hitBy=P.atkId;
   if(e.type==='boss'){
    const frontal=Math.sign(P.x-e.x)===e.face,exposed=v7BossExposed(e);
    if(e.state==='sealed'){burst(e.x+36,e.y+36,'#fbbf24',16,260);beep(1900,.12,'square',.1,-600);
     floater(e.x+36,e.y-14,'🛡️ محمي بالأختام — اكسر الختمين بالمشحونة!','#fbbf24');shake=Math.max(shake,4);vib(25)}
    else if(frontal&&!exposed&&atkPow<V7_CHARGE_CUT){ // درع أمامي: لف بالشق واضرب من ورا أو اشحن الضربة
     burst(e.x+(P.x<e.x?4:e.w-4),e.y+36,'#fbbf24',16,240);beep(1900,.12,'square',.1,-600);
     floater(e.x+36,e.y-14,'🛡️ اتصدت! لف بالشق أو اشحن الضربة','#fbbf24');shake=Math.max(shake,4);vib(25)}
    else{const dmg=Math.min(3,(atkPow>=.45?2:1)+(exposed?1:0));e.hp-=dmg;e.flash=.18;e.inv=Math.max(e.inv,.25);
     floater(e.x+36,e.y-14,'💢 -'+dmg+(exposed?' نواة مكشوفة!':''),'#fde68a');
     if(e.hp<=0)killEnemy(e,true);
     else{impact(e.x+36,e.y+36,exposed||atkPow>=.45);
      if(atkPow>=.45&&frontal&&!exposed){e.state='stunned';e.stateT=0;e.wind=0;floater(e.x+36,e.y-38,'⚡ المشحونة كسرت وقفة درعه!','#fde68a')}
      else if(exposed||atkPow>=.45){e.state='tired';e.stateT=0;e.wind=0}}}}
   else if(e.armor&&atkPow<V7_CHARGE_CUT){burst(e.x+e.w/2,e.y+e.h/2,'#fbbf24',14,240);beep(1900,.12,'square',.09,-700);
    floater(e.x+e.w/2,e.y-14,'🛡️ درعه يصد العادية — اشحن الضربة!','#fbbf24');shake=Math.max(shake,3);vib(22)}
   else{if(e.armor){e.armor=false;e.hp--;e.flash=.22;impact(e.x+e.w/2,e.y+e.h/2,true);
     floater(e.x+e.w/2,e.y-14,'⚡ المشحونة كسرت درعه — اضربه عادي دلوقتي!','#fde68a');ring(e.x+e.w/2,e.y+e.h/2,'#fde68a',82)}
    else{e.hp--;e.flash=.15;if(e.hp<=0)killEnemy(e,false);
     else{impact(e.x+e.w/2,e.y+e.h/2,false);floater(e.x+e.w/2,e.y-10,'💢','#f0abfc')}}}}
  for(const b of breakables)if(b.alive&&overlap(hit,b)){b.alive=false;impact(b.x+18,b.y+30,true);
   floater(b.x+18,b.y-12,'⭐ الشظية اتحررت!','#fde68a');burst(b.x+18,b.y+30,'#fde68a',22,240)}
  for(const seal of chargeSeals)if(seal.alive&&seal.hitBy!==P.atkId&&overlap(hit,seal)){seal.hitBy=P.atkId;
   if(atkPow>=V7_CHARGE_CUT)breakChargeSeal(seal,false);else chargeSealBlocked(seal)}
  for(const sw of switches)if(!sw.on&&Math.hypot(sw.x-(P.x+17+P.face*36),sw.y-(P.y+17))<60)hitSwitch(sw);
  if(!bell.on&&Math.hypot(bell.x-(P.x+17+P.face*36),bell.y-(P.y+17))<66){bell.on=true;bell.swing=1;
   impact(bell.x,bell.y,true);floater(bell.x,bell.y-38,'🔔 الجرس رن… الباب بيفتح!','#fde68a');
   beep(1318,.5,'sine',.14,-200);beep(1975,.6,'sine',.09,-300,.05)}
  if(!rope.cut&&overlap(hit,{x:rope.weakX-rope.weakW*.5,y:rope.weakY-rope.weakH*.5,w:rope.weakW,h:rope.weakH})){
   rope.cut=true;rope.cutAt=time;
   impact(rope.weakX,rope.weakY,false);ring(rope.weakX,rope.weakY,'#fcd9a1',46);
   burst(rope.weakX,rope.weakY,'#fcd9a1',12,185);
   floater(rope.weakX,rope.weakY-28,'السلسلة اتقطعت!','#a5f3fc')}
  for(const o of orbs)if(!o.reflected){const dx=o.x+6-(P.x+17),dy=o.y+6-(P.y+17);
   if(Math.hypot(dx,dy)<100+atkPow*60&&(Math.sign(dx)===P.face||Math.hypot(dx,dy)<52))reflectOrb(o)}}
 // منصات الانهيار: اهتزاز تحذيري ثم سقوط ورجوع
 for(const c of crumbles){
  if(c.state==='idle'){if(P.ground&&Math.abs(P.y+P.h-c.y)<3&&P.x+P.w>c.x&&P.x<c.x+c.w){c.state='shake';c.t=0}}
  else if(c.state==='shake'){c.t+=dt;if(c.t>.55){c.state='fall';c.vy=0;beep(300,.18,'square',.07,-160)}}
  else if(c.state==='fall'){c.vy+=1600*dt;c.y+=c.vy*dt;if(c.y>560){c.state='gone';c.t=0}}
  else{c.t+=dt;if(c.t>2.2){c.state='idle';c.y=c.oy;c.t=0}}}
 // التيار الكوني يدفع يمينًا بجسيمات خطية واضحة الاتجاه
 if(overlap(P,current)&&P.dash<=0){P.vx=axis===0?lerp(P.vx,250,1-Math.pow(.01,dt)):clamp(P.vx+900*dt,-420,540);
  if(Math.random()<.8)particles.push({x:current.x+Math.random()*current.w,y:current.y+Math.random()*current.h,
   vx:340,vy:0,life:.4,t:0,color:'#67e8f9',r:1.9})}
 moveAxis(dt);
 if(P.ground&&P.groundPlat&&P.groundPlat.w>=44&&!crumbles.includes(P.groundPlat)&&!breakables.includes(P.groundPlat)) // آخر منصة آمنة: بوابة الوقعة ترجعك فوقها
  safeSpot={x:clamp(P.x,P.groundPlat.x+8,P.groundPlat.x+P.groundPlat.w-42),y:P.groundPlat.y-34,face:P.face};
 if(P.dash>0)for(const b of breakables)if(b.alive&&overlap(hurtBox(),{x:b.x-16,y:b.y-4,w:b.w+32,h:b.h+8})){
  b.alive=false;impact(b.x+18,b.y+30,true);floater(b.x+18,b.y-12,'⭐ الشظية اتحررت!','#fde68a');
  burst(b.x+18,b.y+30,'#fde68a',22,240)}
 for(const pad of pads)if(overlap(P,pad)&&P.vy>=-60&&pad.anim<.55){pad.anim=1;P.vy=-1100;P.springT=.55;P.dashSpent=false;P.dashCd=0;P.coyote=0;P.ground=false;P.squash=-1.1;
  beep(720,.16,'sine',.11,540);vib(20);burst(pad.x+22,pad.y,'#67e8f9',14,190);ring(pad.x+22,pad.y,'#67e8f9',44)}
 for(const c of dashCrystals)if(!c.taken&&Math.hypot(P.x+17-c.x,P.y+17-c.y)<44){c.taken=true;c.t=0;P.dashCd=0;P.dashSpent=false;
  beep(1250,.18,'triangle',.12,650);burst(c.x,c.y,'#fbbf24',18,220);ring(c.x,c.y,'#fbbf24',46);
  floater(c.x,c.y-26,'💨 بلورة داش: داش جاهز! (بتتشحن وترجع)','#a5f3fc');setMood('happy',.7)}
 for(const sh of shards){if(sh.got||(sh.locked&&breakables[0].alive))continue;const dx=P.x+17-sh.x,dy=P.y+17-sh.y,d=Math.hypot(dx,dy)||1;
  if(d<185){sh.suck=Math.min(1,sh.suck+dt*2.4);
   const sp=95+380*sh.suck*(1-d/230),tx=dx/d*sp+(-dy/d)*sp*.4,ty=dy/d*sp+(dx/d)*sp*.4;
   const k=1-Math.pow(.0015,dt);sh.vx=lerp(sh.vx,tx,k);sh.vy=lerp(sh.vy,ty,k);
   sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;
   if(Math.random()<.65)particles.push({x:sh.x,y:sh.y,vx:-sh.vx*.25,vy:-sh.vy*.25,life:.32,t:0,color:'#fde68a',r:1.7})}
  else{sh.suck=Math.max(0,sh.suck-dt*1.6);const k=1-Math.pow(.01,dt);
   sh.x=lerp(sh.x,sh.ox,k);sh.y=lerp(sh.y,sh.oy,k);sh.vx=sh.vy=0}
  if(Math.hypot(P.x+17-sh.x,P.y+17-sh.y)<31){sh.got=true;shardCount++;
   beep(1560,.14,'sine',.11,560);beep(2090,.16,'sine',.08,400,.05);
   burst(P.x+17,P.y+17,'#fde68a',26,240);ring(P.x+17,P.y+17,'#fde68a',58);happyT=.6;setMood('happy',1.15); // سعادة: أخذ نجمة
    floater(P.x+17,P.y-24,`⭐ شظية ${shardCount}/${shards.length} — اتجمعت ومش هتظهر تاني`,'#fde68a');updateHud()}}
 for(const po of portals){po.cd=Math.max(0,po.cd-dt);
  if(po.cd<=0&&Math.hypot(P.x+17-po.x,P.y+17-po.y)<30){
   const boss=enemies.find(e=>e.type==='boss'&&e.alive),dodged=boss&&boss.state==='charge';
   P.x=po.tx+(po.exitDx||0)-17;P.y=po.ty-17;P.face=po.face||1;
   P.vx=P.face*190;P.vy=po.exitVy??-70;P.dashCd=0;P.dashSpent=false; // خروج آمن مقصود فوق رف/أرض بهبوط هادئ وداش جاهز، لا سقوط في الفراغ
   for(const q of portals)q.cd=1.25;burst(po.x,po.y,'#67e8f9',20,230);burst(po.tx,po.ty,'#c084fc',26,260);
   ring(po.x,po.y,'#67e8f9',48);ring(po.tx,po.ty,'#fbbf24',58);
   beep(520,.22,'sine',.12,700);beep(1040,.24,'sine',.09,500,.05);vib(25);
   floater(po.tx+(po.exitDx||0),po.ty-44,dodged?'🌀 خدعته! داش جاهز — اضرب من ورا':'🌀 داش جاهز — لف واضرب','#e9d5ff');break}}
 // منارات الحفظ: البلورة تتفاعل عند اللمس وتنفجر نورًا، ودخلة البوس شيك بوينت حتى لو عدّيت الرف بسرعة
 for(const cp of checkpoints){cp.anim=(cp.anim||0)+dt;cp.touch=Math.max(0,(cp.touch||0)-dt*.8);
  const near=Math.hypot(P.x+17-(cp.x+22),P.y+17-(cp.y+42))<150;
  if(near&&Math.random()<(cp.on?.5:.22))particles.push({x:cp.x+22+(Math.random()-.5)*54,y:cp.y+78,vx:(cp.x+22-(P.x+17))*.35,vy:-70-Math.random()*70,life:.55,t:0,color:cp.boss?'#fde68a':'#67e8f9',r:1.8,suck:true});
  if(!cp.on&&(overlap(P,cp)||(cp.boss&&P.x>9140))){cp.on=true;cp.touch=1;respawn={x:cp.x+5,y:cp.ry};
   if(shieldCrystals<3){shieldCrystals=3;floater(cp.x+22,cp.y-44,'💎💎💎 الكريستالات رجعت تلاتة!','#a5f3fc')}
   prefix=buildGhost();attempt=[[P.x,P.y,P.face]];attemptFromStart=false;recT=0;
   impact(cp.x+22,cp.y+38,true);ring(cp.x+22,cp.y+38,'#fde68a',130);ring(cp.x+22,cp.y+38,'#67e8f9',86);
   burst(cp.x+22,cp.y+38,'#a5f3fc',34,360);burst(cp.x+22,cp.y+38,'#fde68a',22,300);setMood('happy',1.4);
   floater(cp.x+22,cp.y-18,cp.boss?'🔮 منارة البوس اشتغلت — هترجع هنا!':'🔮 منارة حفظ اشتغلت!','#a5f3fc');
   beep(784,.25,'triangle',.13,392);beep(1175,.35,'sine',.11,300,.1);beep(1568,.4,'sine',.08,200,.18);updateHud()}}
 for(const sw of saws)if(Math.hypot(P.x+17-sw.x,P.y+18-sw.y)<sw.r+2){if(hurtPlayer(sw.x,sw.y,'saw'))return}
 recT+=dt;if(recT>=1/30){recT=0;attempt.push([Math.round(P.x),Math.round(P.y),P.face])}
 // ---------- enemies ----------
 for(const e of enemies){if(!e.alive)continue;enemyPan=clamp((e.x-P.x)/410,-.74,.74);e.kick=Math.max(0,(e.kick||0)-dt);
 if(e.type!=='hopper'||e.state!=='wait')e.t+=dt;
 if(e.type==='aegis'||e.type==='splitter'){
 let shield=e.type==='aegis';
 if(e.wind>0){e.wind-=dt;
 if(e.wind<=0){
 for(let m of [-1,1])orbs.push({x:e.x+e.w/2-6,y:e.y+4,w:12,h:12,vx:m*(shield?278:185),vy:shield?-12:-210,grav:shield?0:540,t:0,reflected:false});
 sound9('fire',enemyPan);e.cool=shield?3:3.6;e.kick=.2}}
 else{e.cool=(e.cool??.62)-dt;if(e.cool<=0&&Math.abs(P.x-e.x)<260&&(!shield||e.armor)){e.wind=.7;sound9('wind',enemyPan)}}}
 e.flash=Math.max(0,(e.flash||0)-dt);e.inv=Math.max(0,(e.inv||0)-dt);e.grace=Math.max(0,(e.grace||0)-dt);
  if(e.type==='crawl'||e.type==='aegis'){
 if(e.type==='crawl'){
 if(!e.state)e.state='walk';
 if(e.state==='walk'&&Math.abs(P.x-e.x)<150&&Math.abs(P.y-e.y)<60){e.state='wind';e.t=0;e.dir=Math.sign(P.x-e.x)||1;e.vx=0;sound9('wind',enemyPan)}
 else if(e.state==='wind'&&e.t>.58){e.state='dash';e.t=0;e.vx=e.dir*336;sound9('fire',enemyPan)}
 else if(e.state==='dash'&&e.t>.36){e.state='tired';e.t=0;e.vx=0}
 else if(e.state==='tired'&&e.t>.98){e.state='walk';e.vx=-e.dir*92}
 }
 e.x+=e.vx*dt;if(e.x<e.min||e.x>e.max){e.x=clamp(e.x,e.min,e.max);if(e.state==='dash'){e.state='tired';e.t=0;e.vx=0}else e.vx*=-1}}
  else if(e.type==='mini'){if(e.pop>0){e.pop-=dt;e.vy+=1500*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;
     if(e.y>=(e.groundY||384)){e.y=e.groundY||384;e.vy=0;e.vx=Math.sign(e.vx||1)*72;burst(e.x+8,400,'#6ee7b7',7,110)}}
    else{e.x+=e.vx*dt;if(e.x<e.min||e.x>e.max){e.x=clamp(e.x,e.min,e.max);e.vx*=-1}
 if(e.y>=384&&e.t>1.16&&Math.abs(P.x-e.x)<154){e.vx=Math.sign(P.x-e.x||1)*125;e.vy=-281;e.t=0}
 e.vy+=1460*dt;e.y=Math.min(384,e.y+e.vy*dt);if(e.y===384)e.vy=0}}
  else if(e.type==='boss'){e.stateT+=dt;
   const pcx=P.x+17,ecx=e.x+36,dist=Math.abs(pcx-ecx),want=pcx<ecx?-1:1;
   const newPhase=e.hp>8?1:e.hp>4?2:3;
   if(newPhase!==e.phase&&e.state!=='sleep'){e.phase=newPhase;e.state='roar';e.stateT=0;e.wind=0;e.inv=Math.max(e.inv,.7);
    shake=Math.max(shake,10);flash=Math.max(flash,.3);ring(ecx,e.y+36,'#f87171',150);
    burst(ecx,e.y+36,'#f87171',34,380);
    beep(196,.45,'sawtooth',.14,196);beep(98,.55,'square',.1,98,.08);vib([45,40,65]);
    // إيفنت المرحلة: البوس يتحصن وختمين دهبيين يظهروا على طرفي الساحة؛ كسرهم بالمشحونة/المنعكس يوقّع الدرع
    e.state='sealed';e.stateT=0;
    announce16(L('تحصّن الحارس','Guardian shielded'),L('اكسر الكريستالتين على جانبي الساحة بضربة مشحونة أو مقذوف منعكس','Break both side crystals with charged strikes or reflected shots'),5.1);e.atkT=1.25;e.wind=0;
    for(const sx of[9348,10418])chargeSeals.push({x:sx,y:356,w:48,h:74,alive:true,gate:false,boss:true,kind:'boss'});
    if(enemies.filter(m=>m.alive&&m.type==='mini').length<2)for(const d of[-1,1])
     enemies.push({type:'mini',x:ecx+d*190,y:392,w:16,h:16,vx:d*80,vy:-260,min:9100,max:10640,alive:true,t:0,hp:1,grace:.8,pop:.62,groundY:414});
    for(const c of dashCrystals)c.taken=false;
    }
   if(e.state==='sleep'){e.y=358;e.vx=0;
    if(P.x>9160&&P.y>292){e.state='intro';e.stateT=0;e.face=want;
     announce16(L('تحذير • حارس الشق','WARNING • RIFT GUARDIAN'),L('تفادَ الاندفاع واضرب النواة المكشوفة','Dodge the charge and strike the exposed core'),3.3);
     beep(262,.4,'sawtooth',.12,262);shake=Math.max(shake,7)}}
   else if(e.state==='intro'||e.state==='roar'){e.vx=0;e.y=358;
    if(Math.random()<.7)particles.push({x:ecx+(Math.random()-.5)*90,y:e.y+70,vx:0,vy:-120,life:.5,t:0,color:'#f87171',r:2});
    if(e.stateT>(e.state==='intro'?1:.85)){e.state='stalk';e.stateT=0;e.atkT=e.state==='intro'?1.15:1.5}}
   else if(e.state==='sealed'){e.y=358;e.vx=0;e.face=want;e.atkT-=dt;e.wind=Math.max(0,(e.wind||0)-dt);
    if(Math.random()<.8)particles.push({x:ecx+(Math.random()-.5)*110,y:e.y+66,vx:0,vy:-95,life:.45,t:0,color:'#fbbf24',r:2});
    if(e.atkT<=0){e.atkT=e.phase===3?1.65:2.05;e.wind=.5;beep(980,.22,'sine',.06,420);
     const dx=pcx-ecx,dy=(P.y+17)-(e.y+30),base=Math.atan2(dy,dx),sp=255;
     orbs.push({x:ecx-6,y:e.y+24,w:12,h:12,vx:Math.cos(base)*sp,vy:Math.sin(base)*sp,t:0,reflected:false});
     floater(ecx,e.y-30,'🔁 مقذوفه يتعكس — أو اشحن واكسر الختم','#a5f3fc')}}
   else if(e.state==='stalk'){e.y=358;
    if(want!==e.face){e.turnT+=dt;e.vx=lerp(e.vx,0,dt*7); // لف بطيء مقروء يفتح فرصة الشق والضرب من ورا
     if(e.turnT>(e.phase===3?.34:.48)){e.face=want;e.turnT=0;beep(240,.14,'square',.06,80)}}
    else{e.turnT=Math.max(0,e.turnT-dt*2);
     const speed=[0,54,70,86][e.phase];
     e.vx=dist>118?e.face*speed:0;e.x=clamp(e.x+e.vx*dt,e.min,e.max)}
    e.atkT-=dt;
    if(e.atkT<=0&&dist<560){e.atkCount++;e.stateT=0;
     if(e.phase===3&&e.atkCount%4===0){e.state='teleportWind';e.wind=.72;e.teleX=clamp(pcx+(pcx<ecx?210:-210)-36,e.min,e.max);beep(520,.35,'sine',.09,760);
      floater(e.teleX+36,300,'🌀 هيظهر هنا — ابعد أو داش!','#e9d5ff')}
     else if(P.y<322||dist>330){e.state='shootWind';e.wind=.58;beep(980,.24,'sine',.06,420)}
     else if(e.phase>=2&&e.atkCount%3===0){e.state='slamWind';e.wind=.62;beep(330,.3,'sawtooth',.08,220)}
     else{e.state='chargeWind';e.dir=e.face;e.wind=.66;e.windDur=.66;beep(300,.34,'sawtooth',.09,300)}}}
   else if(e.state==='teleportWind'){e.vx=0;e.wind=Math.max(0,.72-e.stateT);
    if(Math.random()<.9)particles.push({x:e.teleX+36+(Math.random()-.5)*70,y:392+(Math.random()-.5)*50,vx:0,vy:-70,life:.35,t:0,color:'#c084fc',r:2.2});
    if(e.stateT>=.72){burst(ecx,e.y+36,'#c084fc',28,340);ring(ecx,e.y+36,'#c084fc',82);
     e.x=e.teleX;e.face=want;e.dir=e.face;e.state='chargeWind';e.stateT=0;e.wind=.5;e.windDur=.5;
     burst(e.x+36,e.y+36,'#e9d5ff',32,380);ring(e.x+36,e.y+36,'#e9d5ff',96);beep(1040,.22,'sine',.1,-520);vib(24)}}
   else if(e.state==='shootWind'){e.vx=0;e.face=want;e.wind=Math.max(0,.58-e.stateT);
    if(e.stateT>=.58){e.wind=0;const dx=pcx-ecx,dy=(P.y+17)-(e.y+30),base=Math.atan2(dy,dx);
     const shots=e.phase===1?[0]:[-.22,0,.22],sp=e.phase===3?305:272;
     for(const off of shots)orbs.push({x:ecx-6,y:e.y+24,w:12,h:12,vx:Math.cos(base+off)*sp,vy:Math.sin(base+off)*sp,t:0,reflected:false});
     beep(720,.18,'sine',.07,-320);e.state='recover';e.stateT=0;e.atkT=[0,2.25,1.9,1.6][e.phase]}}
   else if(e.state==='chargeWind'){e.vx=0;const wd=e.windDur||.66;e.wind=Math.max(0,wd-e.stateT);
    if(e.stateT>=wd){e.wind=0;e.state='charge';e.stateT=0;e.vx=e.dir*[0,525,605,685][e.phase];
     beep(520,.22,'sawtooth',.1,-300);vib(18)}}
   else if(e.state==='charge'){e.x+=e.vx*dt;
    if(Math.random()<.9)particles.push({x:ecx-e.dir*38,y:e.y+58,vx:-e.vx*.28,vy:-50,life:.32,t:0,color:'#fca5a5',r:2.4});
    if(e.x<=e.min||e.x>=e.max){e.x=clamp(e.x,e.min,e.max);e.state='stunned';e.stateT=0;e.vx=0;
     shake=Math.max(shake,11);impact(ecx,e.y+40,true);floater(ecx,e.y-24,'💫 خبط في الحيطة — نواته مكشوفة!','#fde68a');beep(110,.32,'square',.13,-50)}
    else if(e.stateT>.78){e.state='tired';e.stateT=0;e.vx=0;floater(ecx,e.y-24,'😮‍💨 تعب — اضرب دلوقتي!','#fde68a')}}
   else if(e.state==='slamWind'){e.vx=0;e.wind=Math.max(0,.62-e.stateT);
    if(e.stateT>=.62){e.wind=0;e.state='slamAir';e.stateT=0;e.vy=-765;e.vx=clamp((pcx-ecx)*1.25,-330,330);
     beep(460,.18,'sine',.09,340)}}
   else if(e.state==='slamAir'){e.vy+=1800*dt;e.x=clamp(e.x+e.vx*dt,e.min,e.max);e.y+=e.vy*dt;
    if(e.y>=358){e.y=358;e.vy=0;e.vx=0;e.state='slamLand';e.stateT=0;shake=Math.max(shake,12);
     impact(ecx,430,true);floater(ecx,e.y-24,'🌊 موجة أرضية — انط فوقها!','#a5f3fc');beep(98,.35,'square',.14,-40);vib(45);
     for(const d of[-1,1])shockwaves.push({x:ecx+d*42,y:412,w:38,h:18,vx:d*(e.phase===3?330:275),t:0,dir:d})}}
   else if(['tired','stunned','slamLand','recover'].includes(e.state)){e.vx=0;e.y=358;
    const dur=e.state==='stunned'?1.65:e.state==='recover'?.48:1.15;
    if(e.stateT>=dur){e.state='stalk';e.stateT=0;e.atkT=e.atkT>0?Math.min(e.atkT,[0,1.7,1.45,1.2][e.phase]):[0,1.7,1.45,1.2][e.phase]}}
   e.x=clamp(e.x,e.min,e.max);
   if(e.phase===3&&!['sleep','intro','roar'].includes(e.state)){meteorT-=dt;
    if(meteorT<=0){meteorT=2.6;const mx=clamp(P.x+17+(Math.random()-.5)*260,9080,10680);
     meteors.push({x:mx,y:-30,vy:60,t:0,warn:.85});floater(mx,120,'☄️ نجمة ساقطة — ابعد عن العلامة!','#fde68a')}}}
  else if(e.type==='float'||e.type==='turret'){
   if(e.type==='float'){e.y=e.baseY+Math.sin(e.t*2.2)*22;e.x=1400+Math.sin(e.t*1.55)*39}
   const near=Math.abs(P.x-e.x)<460;
   if(e.wind>0){e.wind-=dt;
    if(e.wind<=0){const dx=(P.x+17)-(e.x+e.w/2),dy=(P.y+17)-(e.y+e.h/2),m=Math.hypot(dx,dy)||1;
     e.kick=.21;
 for(const turn of e.type==='turret'?[-.135,.135]:[0]){
 let angle=Math.atan2(dy,dx)+turn,sp=e.type==='turret'?282:258;
 orbs.push({x:e.x+e.w/2-6,y:e.y+e.h/2-6,w:12,h:12,vx:Math.cos(angle)*sp,vy:Math.sin(angle)*sp,t:0,reflected:false})}
     beep(720,.15,'sine',.05,-320);e.shoot=e.type==='turret'?2.3:2.15}}
   else{e.shoot-=dt;if(e.shoot<=0&&near){e.wind=.48;beep(980,.2,'sine',.045,420)}}}
  else if(e.type==='charger'){
   if(e.state==='idle'){e.dir=P.x<e.x?-1:1;
    if(Math.abs(P.x-e.x)<330&&Math.abs(P.y-e.y)<70){e.state='wind';e.t=0;beep(300,.3,'sawtooth',.06,260)}}
   else if(e.state==='wind'){if(e.t>.55){e.state='dash';e.t=0;e.vx=e.dir*630;beep(520,.2,'sawtooth',.09,-300);vib(12)}}
   else if(e.state==='dash'){e.x+=e.vx*dt;
    if(Math.random()<.8)particles.push({x:e.x+21,y:e.y+36,vx:-e.vx*.3,vy:-40,life:.3,t:0,color:'#f9a8d4',r:2.4});
    if(e.t>.62){e.state='tired';e.t=0;e.vx=0}}
   else if(e.state==='tired'&&e.t>1.1)e.state='idle';
   e.x=clamp(e.x,1780,2300)}
  else if(e.type==='splitter'){e.x+=e.vx*dt;if(e.x<e.min||e.x>e.max)e.vx*=-1}
  else if(e.type==='diver'){
   if(e.state==='hover'){e.y=e.baseY+Math.sin(e.t*2.6)*16;e.x+=Math.sin(e.t*1.3)*36*dt;
    if(Math.abs(P.x-e.x)<330&&P.y>e.y+60&&P.x<8540){e.state='wind';e.t=0;beep(1050,.22,'sine',.05,500)}}
   else if(e.state==='wind'){e.x+=(Math.random()-.5)*1.1; // اهتزاز تيليجراف
    if(e.t>.5){e.state='dive';e.t=0;const dx=(P.x+17)-(e.x+18),dy=(P.y+17)-(e.y+16),m=Math.hypot(dx,dy)||1;
     e.vx=dx/m*520;e.vy=dy/m*520;beep(1400,.18,'sawtooth',.07,-900)}}
   else if(e.state==='dive'){e.x+=e.vx*dt;e.y+=e.vy*dt;
    if(Math.random()<.8)particles.push({x:e.x+18,y:e.y+16,vx:-e.vx*.25,vy:-e.vy*.25,life:.3,t:0,color:'#f9a8d4',r:2.2});
    if(e.y>430||e.t>1.1){e.state='recover';e.t=0}}
   else{e.x=lerp(e.x,e.homeX||5750,dt*1.6);e.y=lerp(e.y,e.baseY,dt*1.6);if(e.t>1.2){e.state='hover';e.t=0}}}
  else if(e.type==='spitter'){
   const near=Math.abs(P.x-e.x)<520;
   if(e.wind>0){e.wind-=dt;
    if(e.wind<=0){const dx=(P.x+17)-(e.x+19); // قوس مقذوف بجاذبية، قابل للعكس
     e.kick=.25;orbs.push({x:e.x+13,y:e.y+6,w:12,h:12,vx:clamp(dx*.85,-330,330),vy:-330,t:0,reflected:false,grav:560});
     beep(640,.16,'sine',.05,-260);e.shoot=2.4}}
   else{e.shoot-=dt;if(e.shoot<=0&&near){e.wind=.5;beep(920,.2,'sine',.045,380)}}}
  else if(e.type==='hopper'){
   if(e.state==='wait'){e.t-=dt;
    if(e.t<=0&&Math.abs(P.x-e.x)<420){e.state='crouch';sound9('wind',(e.x-P.x)/460);e.t=0}}
   else if(e.state==='crouch'){if(e.t>.48){e.state='air';e.vy=-640;e.vx=clamp((P.x-e.x)*1.3,-305,305);
     beep(460,.14,'sine',.07,300)}}
   else{e.vy+=1800*dt;e.x=clamp(e.x+e.vx*dt,3240,3368);e.y+=e.vy*dt;
    if(e.y>=366){ring(e.x+17,400,'#baff9e',55);sound9('rock');e.y=366;e.state='wait';e.t=1.15;burst(e.x+17,e.y+34,'#f9a8d4',7,110)}}}
  if(overlap(hurtBox(),{x:e.x+4,y:e.y+4,w:e.w-8,h:e.h-8})){
   if(P.vy>110&&P.y+P.h-e.y<28){const exposed=e.type==='boss'&&v7BossExposed(e);
    P.vy=(jumpHeld||padJumpHeld)?-680:-520;P.squash=-.7;
    if(e.armor||(e.type==='boss'&&e.state==='sealed')){burst(e.x+e.w/2,e.y+8,'#fbbf24',14,240);
     floater(e.x+e.w/2,e.y-14,e.armor?'🛡️ النط ما يكسرش درعه — اشحن!':'🛡️ اكسر الختمين الأول!','#fbbf24');beep(1900,.12,'square',.09,-700)}
    else{e.hp-=exposed?2:1;e.flash=.15;
     if(e.hp<=0)killEnemy(e,e.type==='boss');else impact(e.x+e.w/2,e.y+8,exposed)}}
   else if(P.dash>0&&P.super16&&e.type!=='boss'&&!(e.grace>0)){
    e.armor=false;e.hp=0;impact(e.x+e.w/2,e.y+e.h/2,true);killEnemy(e,true)}
   else if(P.dash>0&&!(e.inv>0)){e.inv=.45;
    if(e.type==='boss'){e.flash=.2;
     if(e.state==='sealed'){floater(e.x+36,e.y-16,'🛡️ الداش ما يعديش درع الأختام!','#fbbf24');P.vx=-P.face*260;burst(e.x+36,e.y+36,'#fbbf24',16,260)}
     else if(e.state==='charge'||e.state==='chargeWind'){e.hp-=1;floater(e.x+36,e.y-16,'💨 الداش وقّف اندفاعه وصعقه! -1','#a5f3fc');
      if(e.hp<=0)killEnemy(e,true);else{e.state='stunned';e.stateT=0;e.wind=0;impact(e.x+36,e.y+36,true)}}
     else{floater(e.x+36,e.y-16,'💨 داشك زقّه — اشحن أو لف بالشق','#a5f3fc');P.vx=-P.face*240;impact(e.x+36,e.y+36,false)}}
    else if(e.armor){floater(e.x+e.w/2,e.y-14,L('اشحن السيف أو استخدم الاندفاع النجمي','Charge your sword or use Star Dash'),'#fbbf24');P.vx=-P.face*250;burst(e.x+e.w/2,e.y+e.h/2,'#fbbf24',14,240)}
    else{e.hp--;if(e.hp<=0)killEnemy(e,false);else impact(e.x+e.w/2,e.y+e.h/2,false)}}
   else if(P.atk<=0&&!(e.grace>0)){if(hurtPlayer(e.x+e.w/2,e.y+e.h/2,'enemy'))return}}}
 // جاذبية فويد: الأعداء الخفيفة تنشد ناحيته سنة وهو قريب، فيحس العالم بوجوده
 for(const e of enemies){if(!e.alive||!(e.type==='crawl'||e.type==='mini'||e.type==='splitter'))continue;
  const dx=P.x+17-(e.x+e.w/2),d=Math.abs(dx);
  if(d>46&&d<170)e.x+=Math.sign(dx)*26*(1-d/170)*dt}
 for(const o of orbs){o.t+=dt;
  if(!o.reflected){const dx=P.x+17-(o.x+6),dy=P.y+17-(o.y+6),d=Math.hypot(dx,dy)||1;
   if(d<225&&d>40){o.vx+=dx/d*150*dt;o.vy+=dy/d*150*dt}} // المقذوف ينحني بجاذبيته فيقرب لمدى الـreflect
  if(o.reflected&&o.target&&o.target.alive){const dx=o.target.x+o.target.w/2-(o.x+6),dy=o.target.y+o.target.h/2-(o.y+6),m=Math.hypot(dx,dy)||1;
   o.vx=lerp(o.vx,dx/m*630,1-Math.pow(.0001,dt));o.vy=lerp(o.vy,dy/m*630,1-Math.pow(.0001,dt))}
  if(o.grav&&!o.reflected)o.vy+=o.grav*dt;
  o.x+=o.vx*dt;o.y+=o.vy*dt;o.portalCd=Math.max(0,(o.portalCd||0)-dt);
  if(o.portalCd<=0)for(const po of portals)if(Math.hypot(o.x+6-po.x,o.y+6-po.y)<26){
   o.x=po.tx-6;o.y=po.ty-6;o.portalCd=1.1;burst(po.tx,po.ty,o.reflected?'#67e8f9':'#f9a8d4',16,210);
   ring(po.tx,po.ty,'#c084fc',44);floater(po.tx,po.ty-32,'🌀 المقذوف عدى الشق!','#e9d5ff');break}
  if(o.reflected){if(Math.random()<.45)particles.push({x:o.x+6,y:o.y+6,vx:0,vy:0,life:.24,t:0,color:'#67e8f9',r:1.8});
   for(const sw of switches)if(!sw.on&&Math.hypot(o.x+6-sw.x,o.y+6-sw.y)<sw.r+9){hitSwitch(sw);o.t=99}
   if(!bell.on&&Math.hypot(o.x+6-bell.x,o.y+6-bell.y)<bell.r+10){bell.on=true;bell.swing=1;o.t=99;
    impact(bell.x,bell.y,true);floater(bell.x,bell.y-38,'🔔 الجرس رن… الباب بيفتح!','#fde68a');beep(1318,.5,'sine',.14,-200)}
   for(const seal of chargeSeals)if(seal.alive&&overlap(o,seal)){o.t=99;breakChargeSeal(seal,true);break}
   if(o.t<90)for(const e of enemies)if(e.alive&&overlap(o,{x:e.x+2,y:e.y+2,w:e.w-4,h:e.h-4})){
    o.t=99;e.flash=.15;
    if(e.armor){e.armor=false;e.hp--;floater(e.x+e.w/2,e.y-14,'🔁 المقذوف المنعكس كسر درعه!','#a5f3fc');impact(e.x+e.w/2,e.y+e.h/2,true)}
    else if(e.type==='boss'&&e.state==='sealed'){floater(e.x+36,e.y-18,'🛡️ درع الأختام صدّها — صوّب على ختم!','#fbbf24');burst(e.x+36,e.y+36,'#fbbf24',18,280)}
    else{e.hp-=2;
     if(e.hp<=0)killEnemy(e,true);else{if(e.type==='boss'){e.state='tired';e.stateT=0;e.wind=0;floater(e.x+36,e.y-18,'🔁 كورته رجعت عليه!','#a5f3fc')}impact(e.x+e.w/2,e.y+e.h/2,true)}}break}}
  else if(Math.hypot(o.x+6-(P.x+17),o.y+6-(P.y+17))<17){
   if(P.atk>0)reflectOrb(o);
   else if(P.dash>0){o.t=99;burst(o.x,o.y,'#67e8f9',14,200);beep(1300,.12,'triangle',.09,500)}
   else{o.t=99;if(hurtPlayer(o.x+6,o.y+6,'orb'))return}}
  if(!o.reflected&&o.t<90&&colliders().some(sol=>overlap(o,sol))){o.t=99;burst(o.x+6,o.y+6,'#f9a8d4',9,130)}}
 orbs=orbs.filter(o=>o.t<4);
 for(const wv of shockwaves){wv.t+=dt;wv.x+=wv.vx*dt;
  if(Math.random()<.8)particles.push({x:wv.x+19,y:wv.y+14,vx:-wv.vx*.18,vy:-90,life:.32,t:0,color:'#67e8f9',r:2});
  if(P.dash<=0&&overlap(hurtBox(),wv)){if(hurtPlayer(wv.x+19,wv.y,'shock'))return}}
 shockwaves=shockwaves.filter(wv=>wv.t<1.25&&wv.x>8960&&wv.x<11040);
 for(const mt of meteors){mt.t+=dt;if(mt.warn>0)mt.warn-=dt;else{mt.vy+=1500*dt;mt.y+=mt.vy*dt;
   if(Math.random()<.9)particles.push({x:mt.x+(Math.random()-.5)*16,y:mt.y-14,vx:0,vy:-160,life:.3,t:0,color:'#fde68a',r:2.2});
   if(Math.hypot(P.x+17-mt.x,P.y+17-mt.y)<30&&P.dash<=0){mt.y=9999;if(hurtPlayer(mt.x,mt.y,'meteor'))return}
   if(mt.y>=424){mt.y=9999;burst(mt.x,428,'#fde68a',24,300);ring(mt.x,428,'#fbbf24',70);shake=Math.max(shake,6);beep(140,.25,'square',.1,-60)}}}
 meteors=meteors.filter(mt=>mt.y<9000);
 for(const s of spikes){if(s.rockTop&&!breakables[0].alive)continue;if(teeth13(s,hurtBox())){if(hurtPlayer(clamp(P.x+17,s.x,s.x+s.w),s.y,'spike'))return}}
 if(P.y>H+34){fallRescue();return}
 if(bossDefeated&&overlap(P,goal)){win();return}
 // الغبار النجمي: انجراف بطيء، وانشفاط هادئ دوّار لما يقرب من فويد
 for(const m of motes){const dx=P.x+17-m.x,dy=P.y+17-m.y,d=Math.hypot(dx,dy)||1;
  if(d<165){const pull=26+70*(1-d/165); // سرعة هادئة لا خطف
   m.vx=lerp(m.vx,dx/d*pull+(-dy/d)*pull*.55,1-Math.pow(.01,dt));
   m.vy=lerp(m.vy,dy/d*pull+(dx/d)*pull*.55,1-Math.pow(.01,dt));
   if(d<17){if(voidCharge<100){voidCharge=Math.min(100,voidCharge+3);
     }
    m.x=clamp(P.x+(Math.random()<.5?-1:1)*(520+Math.random()*900),40,LEVEL_W-40);
    m.y=70+Math.random()*390;m.vx=m.vy=0;continue}}
  else{m.vx=lerp(m.vx,Math.sin(time*.6+m.p)*9,dt);m.vy=lerp(m.vy,Math.cos(time*.5+m.p)*7,dt)}
  m.x+=m.vx*dt;m.y+=m.vy*dt}
 const motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reveal=openingBell===null?0:clamp((time-openingBell-.65)/.6,0,1)*(1-clamp((time-openingBell-3.7)/2,0,1));
 camLead=lerp(camLead,motion?0:clamp(P.vx*.135,-73,89)+reveal*91,1-Math.pow(.016,dt));
 renderCamY=lerp(renderCamY,motion?0:clamp((360-P.y)*.085,-16,24)+reveal*16,1-Math.pow(.055,dt));
 const guard10=P.x>9110&&enemies.find(e=>e.type==='boss'&&e.alive);
 const offset10=guard10?clamp((guard10.x-P.x)*.43,-W*.15,W*.18):0;
 camX=lerp(camX,clamp(P.x-W*.42+offset10+camLead*(guard10?.22:1),0,Math.max(0,LEVEL_W-W)),1-Math.pow(.003,dt));
}
function updateEyes(dt,t){let tx=P.face*3.5,ty=clamp(P.vy*.003,-1.6,1.6),best=1e9;
 if(mode==='play'){const cx=P.x+17,cy=P.y+17;
  // أولوية النظرة: مكان النزول وهو نازل، والحيطة القريبة من تحت لفوق
  let gazeLock=false;
  if(!P.ground&&P.vy>90){let gy=null,gx=cx+P.vx*.45;
   for(const s of colliders())if(s.y>=P.y+P.h-4&&gx>s.x-10&&gx<s.x+s.w+10&&(gy===null||s.y<gy))gy=s.y;
   if(gy!==null){tx=clamp((gx-cx)*.035,-3.4,3.4);ty=3.1;gazeLock=true}}
  if(!gazeLock){const wd=P.wall||(P.face>0?1:-1);let wallTop=null;
   for(const s of colliders()){const edge=wd>0?s.x:s.x+s.w;
    if(Math.abs(edge-cx)<78&&s.y<P.y-30&&s.y+s.h>P.y+10)wallTop=wallTop===null?s.y:Math.min(wallTop,s.y)}
   if(wallTop!==null&&(P.wall!==0||Math.abs(P.vx)<70)){tx=wd*3.3;ty=clamp((wallTop-cy)*.03,-3.4,-1.2);gazeLock=true}}
  if(!gazeLock){
  const look=(x,y,range)=>{const d=Math.hypot(x-cx,y-cy);
   if(d<range&&d<best){best=d;tx=clamp((x-cx)*.03,-3.6,3.6);ty=clamp((y-cy)*.03,-3.2,3.2)}};
  for(const o of orbs)if(!o.reflected)look(o.x,o.y,265);
  if(best===1e9)for(const e of enemies)if(e.alive)look(e.x+e.w/2,e.y+e.h/2,235);
  if(!inCity&&best===1e9)for(const sw of saws)look(sw.x,sw.y,215);
   if(!inCity&&best===1e9)for(const sp of spikes)look(clamp(cx,sp.x,sp.x+sp.w),sp.y,165)}
   if(best!==1e9){tx=lerp(P.face*3.5,tx,.62);ty*=.75}}
 else{tx=Math.sin(t*.7)*3.4;ty=Math.sin(t*1.1)*1.4}
 const k=1-Math.pow(.0005,dt);P.eyeX=lerp(P.eyeX,tx,k);P.eyeY=lerp(P.eyeY,ty,k);
 if(P.blinkPh>0){P.blinkPh-=dt;const pr=1-Math.max(0,P.blinkPh)/.24;
  P.blink=pr<.5?1-pr*1.8:.1+(pr-.5)*1.8}
 else{P.blink=1;P.blinkT-=dt;if(P.blinkT<=0){P.blinkPh=.24;P.blinkT=2.2+Math.random()*2.4}}}
function updateFx(dt){LivingWorld.step(dt);updateEyes(dt,performance.now()/1000);
 if(deathFx){deathFx.t+=dt;if(deathFx.t>.95)deathFx=null} if(crystalBreakFx){crystalBreakFx.t+=dt;if(crystalBreakFx.t>.85)crystalBreakFx=null} respawnT=Math.max(0,respawnT-dt);happyT=Math.max(0,happyT-dt);moodT=Math.max(0,moodT-dt);moodFade=Math.min(1,moodFade+dt*2.6);if(moodT<=0&&mood!=='calm')setMood('calm',0);
 if(mode==='play'&&!atkCharging&&!(inCity&&City.gravity)){expelT-=dt;if(expelT<=0){expelT=2.4+Math.random()*1.4;
  for(let i=0;i<5;i++){const a=Math.random()*6.28;particles.push({x:P.x+17+Math.cos(a)*20,y:P.y+20+Math.sin(a)*7,vx:Math.cos(a)*95,vy:Math.sin(a)*55-24,life:.7,t:0,color:i%2?'#c084fc':'#a5f3fc',r:1.8})}}}
 if(comboT>0){comboT-=dt;const cf=document.getElementById('comboFill');if(cf)cf.style.width=Math.max(0,comboT/2.4*100)+'%';
  if(comboT<=0){comboHits=0;const c=document.getElementById('combo');if(c)c.classList.remove('on')}}
 shake=Math.max(0,shake-42*dt);flash=Math.max(0,flash-dt*1.4);
 P.squash=lerp(P.squash,0,1-Math.pow(.0001,dt));P.land=Math.max(0,P.land-dt*3.2);
 for(const p of particles){p.t+=dt;
  if(p.suck){const dx=P.x+17-p.x,dy=P.y+17-p.y,m=Math.hypot(dx,dy)||1;
   p.vx+=dx/m*950*dt;p.vy+=dy/m*950*dt;p.vx*=.92;p.vy*=.92}
  else p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 compact(particles,p=>p.t<p.life);
 if(particles.length>QPCAP[quality])particles.splice(0,particles.length-QPCAP[quality]);
 for(const t of trail)t.t+=dt;compact(trail,t=>t.t<.3);
 for(const r of rings){r.t+=dt;r.r=lerp(r.r,r.max,1-Math.pow(.0001,dt))}
 compact(rings,r=>r.t<.42);
 for(const r of rifts)r.t+=dt;compact(rifts,r=>r.t<(r.life||.38));
 for(const f of floaters){f.t+=dt;f.y-=34*dt}compact(floaters,f=>f.t<1.15);
 for(const c of crystalShards){c.t+=dt;c.vy+=980*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt}
 compact(crystalShards,c=>c.t<c.life)}
function compact(a,keep){let w=0;for(let i=0;i<a.length;i++)if(keep(a[i]))a[w++]=a[i];a.length=w} // بلا تخصيص مصفوفة جديدة كل فريم
// ---------- drawing ----------
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
let renderCamY=0,camLead=0;
/* New presentation layers; collision geometry is unchanged. */

const coach166=document.createElement('aside');document.body.append(coach166);
coach166.id='coach166';
function guide166(){
 let x=P.x+17,sg=guide166.sg;
 if(time<guide166.until)return;
 if(!sg||learnedSigns.has(sg.k)||Math.abs(sg.x-x)>490){
 sg=guide166.sg=signs.find(a=>!learnedSigns.has(a.k)&&a.x-x<225&&x-a.x<95)}
 coach166.hidden=!sg;if(!sg)return;
 let ok=({bell:bell.on,key:switches[0].on,phase:x>phase.x+phase.w,'chain-v6':rope.cut,chargeseal:atkCharge>.48,crawl:P.atk>0||P.vy<0,spring:P.springT>0,wall:P.wall!==0&&!P.ground,boss:bossDefeated})[sg.k]??(x>sg.x+110);
 coach166.textContent=(ok?'✓  ':'◆  ')+tr16(sg.t);coach166.style.color=ok?'#8affca':'#fff1ce';
 if(ok){learnSign(sg.k);guide166.until=time+.88}
}

function suspend17(){if(mode==='play'&&!paused){if(inCity)City.save();setPaused(true)}}
addEventListener('blur',suspend17);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend17()});
addEventListener('pagehide',()=>{if(inCity)City.save()});
