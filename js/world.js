'use strict';
const farArt=new Image();farArt.src="assets/farArt-1.webp";
const bellArt=new Image();bellArt.src="assets/bellArt-1.webp";
const zoneSet=[
 {n:'أطراف الابتلاع',at:0,top:'#3c3a59',low:'#ca8b7a',haze:'#e5ad92',far:'#615366',mid:'#45394b',near:'#232032',lit:'#b48574'},
 {n:'ممرّات النحاس',at:2400,top:'#433751',low:'#b98161',haze:'#bd8569',far:'#6a4e50',mid:'#493641',near:'#2a2029',lit:'#bb856b'},
 {n:'كهف الشقوق',at:5100,top:'#292b48',low:'#745b91',haze:'#9b81b0',far:'#505174',mid:'#343550',near:'#151b2d',lit:'#9295c0'},
 {n:'مجرى الجاذبية',at:6640,top:'#203b51',low:'#709a9c',haze:'#98bfc1',far:'#405e71',mid:'#30404f',near:'#172830',lit:'#77a299'},
 {n:'حافة القلب',at:8850,top:'#382a48',low:'#9b676c',haze:'#cc8b8c',far:'#674f6e',mid:'#46354d',near:'#211b32',lit:'#a480ab'}
];
function zoneAt(x){let i=0;while(i+1<zoneSet.length&&x>=zoneSet[i+1].at)i++;return i}
function colorMix(a,b,t){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return '#'+[16,8,0].map(k=>Math.round(lerp((x>>k)&255,(y>>k)&255,t)).toString(16).padStart(2,'0')).join('')}
let paletteKey='',paletteValue;
function palette(){const x=camX+W*.43,i=zoneAt(x),a=zoneSet[i],b=zoneSet[Math.min(i+1,4)],f=a===b?0:Math.round(clamp((x-b.at+400)/400,0,1)*8)/8;if(!f)return a;const key=i+':'+f;if(key===paletteKey)return paletteValue;const q={};for(const k of ['top','low','haze','far','mid','near','lit'])q[k]=colorMix(a[k],b[k],f);paletteKey=key;return paletteValue=q}
const lrnd=(i,s=0)=>{const r=Math.sin(i*127.1+s*79.37)*43758.5453123;return r-Math.floor(r)};
function facet(poly,color){ctx.fillStyle=color;ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function tiles(par,tile,pad,fn){const drift=camX*par;for(let i=Math.floor((drift-pad)/tile);i<=Math.floor((drift+W+pad)/tile);i++)fn(i,i*tile-drift)}
const pillarCache=new Map();
function deepPillars(z,par,step,base,typ){
 tiles(par,step,230,(i,x)=>{
  const key=[i,typ,z.far,z.mid,z.near].join('/');
  let c=pillarCache.get(key);
  if(!c){
   const X=62,Y=130;
   c=spanLayer(step+270,H+84-Y,g=>{
    g.translate(X,-Y);const x=0;
    const localFacet=(pts,color)=>{g.fillStyle=color;g.beginPath();for(let a=0;a<pts.length;a++){const q=pts[a];a?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.closePath();g.fill()};
  const a=lrnd(i,typ+1),b=lrnd(i,typ+8),w=step*(.39+a*.47),y=base-(75+b*(typ===1?174:147)),j=(a-.5)*77;
  const col=typ===1?z.far:z.mid;
  const silhouette=[[x-46,H+80],[x-29,y+93],[x+3,y+43],[x+8,y+16],[x+31,y+4],[x+50,y],[x+w*.66,y+20],[x+w*.83,y+13],[x+w,y+9],[x+w+17,y+72],[x+w-8,y+108],[x+w+j,H+80]];
  localFacet(silhouette,col);
  localFacet([[x+50,y],[x+w*.66,y+20],[x+w+17,y+72],[x+w-8,y+108],[x+w+j,H+80],[x+w*.49,H+80],[x+w*.37,y+123]],colorMix(col,z.near,.41));
  localFacet([[x+3,y+43],[x+8,y+16],[x+50,y],[x+w*.37,y+123],[x+w*.14,y+170]],colorMix(col,z.haze,.17));
  g.save();g.strokeStyle=colorMix(col,z.lit,typ===1?.17:.38);g.lineWidth=typ===1?1:1.8;
  for(let k=0;k<3;k++){const yy=y+34+k*28,lean=(k%2?1:-1)*(14+a*18);g.beginPath();g.moveTo(x+5,yy);g.lineTo(x+w*.30,yy+lean*.3);g.lineTo(x+w*.67,yy+lean);g.stroke()}
  if(typ===2&&a>.41){
   const h=24+b*58,ax=x+w*.4;
   localFacet([[ax-12,y+2],[ax-9,y-h],[ax+11,y-h-14],[ax+16,y-1]],colorMix(col,z.near,.42));
   localFacet([[ax-8,y-h+9],[ax+6,y-h],[ax+6,y-h+14],[ax-8,y-h+17]],colorMix(col,z.haze,.38));
   if(b>.35){g.beginPath();g.moveTo(ax+16,y-h+14);g.quadraticCurveTo(ax+65,y+56,ax+121,y+14);g.lineWidth=1.8;g.stroke()}
  }
  g.restore();
   });
   if(pillarCache.size>=28)pillarCache.delete(pillarCache.keys().next().value);
   pillarCache.set(key,c);
  }
  ctx.drawImage(c,x-62,130);
 });
}
const villageOutline=[[894,507],[897,470],[907,439],[918,403],[899,400],[906,381],[934,351],[944,316],[934,306],[950,297],[961,299],[975,270],[993,253],[1026,246],[1050,227],[1100,204],[1155,185],[1192,193],[1218,211],[1191,229],[1154,229],[1133,249],[1152,265],[1188,305],[1180,315],[1210,315],[1236,306],[1243,307],[1245,297],[1263,302],[1270,315],[1311,342],[1345,360],[1328,372],[1328,402],[1377,382],[1384,342],[1398,309],[1428,289],[1470,291],[1494,310],[1513,344],[1534,360],[1541,324],[1566,286],[1591,270],[1629,264],[1660,280],[1650,294],[1616,310],[1604,342],[1611,373],[1615,399],[1597,421],[1518,454],[1465,498],[1376,515],[1334,541],[1197,579],[1090,615],[974,623],[959,598],[921,581],[923,550],[901,534]];
let openingBell=null,openingEcho=false,bellDrift=0;
function openBellFx(dt){if(openingBell===null)return;const age=time-openingBell;if(age>=.8&&!openingEcho){openingEcho=true;beep(395,.58,'sine',.055);beep(788,.32,'sine',.016,.0,.03)}
 if(age>1.58)trigger13('strain',true,620,'rock');
 if(age>3.12&&scenes13.snap===undefined){
 trigger13('snap',true,620,'break');if(P.x<900&&!gustReduced)shake=Math.max(shake,2.9)}
 bellDrift=clamp((age-3.12)/9.65,0,1)}
let enemyPan=0;const sound9=(k,p=0)=>window.voice9?.(k,p);
function line9(x,y,u,v,w,color){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
const crops12=[[128,4,519,559],[847,0,610,556],[22,736,722,161],[840,566,630,430]],unit12=[[10, 91, 406, 248], [430, 20, 342, 327], [809, 34, 440, 305], [20, 433, 371, 300], [413, 381, 398, 347], [821, 403, 420, 329], [15, 848, 374, 317], [413, 765, 359, 430], [794, 752, 450, 448]];
function art12(i,x,y,w,h){
 const a=crops12[i];if(!a)return;
 ctx.drawImage(paint12,...a,x,y,w,h)
}
function depth12(t){
 ctx.save();
 const x=P.x+17-camX,y=P.y+5;
 const sky=zoneAt(camX+W*.42);
 let g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#0b042f4a');g.addColorStop(.37,'#6d537010');g.addColorStop(.72,'#301b4b44');g.addColorStop(1,'#140f2dc2');
 ctx.fillStyle=g;ctx.fillRect(-80,-80,W+160,H+160);
 if(true){
 ctx.globalCompositeOperation='lighter';
 for(let j=0;j<5;j++){
 let u=W*.93-j*110+Math.sin(t*.14+j)*13-camX*.04;
 ctx.save();ctx.translate(u-140,143);ctx.rotate(.63);ctx.scale(42+j*5,372);
 let l=ctx.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,'#ffcf8b1c');l.addColorStop(.45,'#ffdeac0f');l.addColorStop(1,'#ffedc300');
 ctx.fillStyle=l;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }}
 ctx.restore()
}
function penumbra12(x,y,w,h,strength){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#08041b');g.addColorStop(.53,'#100722a3');g.addColorStop(1,'#09041600');ctx.globalAlpha=strength;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function lighting12(t){
 if(mode!=='play')return;
 const x=P.x-camX+17,y=P.y+6,q=atkCharging?clamp(atkCharge/.7,0,1):0,sm=P.atk>0?P.atk/P.atkDur:0;
 const gy=groundBelow();
 if(gy!==null&&gy-y<175)penumbra12(x+(y-gy)*.22,gy+1,36+(gy-y)*.19,7,.76*(1-clamp((gy-y)/178,0,1)));
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const e of enemies){
 if(!e.alive||!viewNear(e.x,e.w,100))continue;
 let a=e.x+e.w*.5-camX,b=e.y+e.h*.45;
 if(e.wind>0||e.state==='wind'||e.state==='crouch')halo8(a,b,69,'#ff470c70')
 }
 for(const s of solids){
 if(s.x>camX+W+20||s.x+s.w<camX-20)continue;
 const xx=s.x-camX;
 ctx.save();ctx.beginPath();ctx.rect(xx,s.y-2,s.w,s.h+3);ctx.clip();
 if(x>xx-170&&x<xx+s.w+170){
 halo8(x,y,129+q*72,q>.28?'#ffac47bf':'#33cafa97');
 if(sm>0)halo8(x+P.face*(62+atkPow*62),y,131,atkPow>.35?'#ff9a57c9':'#9372ffb9');
 if(P.dash>0)halo8(x-54*P.face,y,120,'#553fffbc')
 }
 if(camX<480)halo8(260-camX,445,119,'#ff952f9e');
 for(const o of orbs)if(Math.abs(o.y-s.y)<78&&o.x>=s.x-28&&o.x<=s.x+s.w+28)halo8(o.x-camX,o.y,64,o.reflected?'#3bdfff94':'#ff633582');
 ctx.restore()}
 const a=openingBell===null?99:time-openingBell;
 if(a<4){let k=Math.exp(-a*.91);ctx.globalAlpha=k;halo8(260-camX,404,350,'#ffae46');
 for(let i=0;i<56;i++){
 let u=i*2.4,r=(1-Math.exp(-a*1.3))*(98+i%11*24),px=260-camX+Math.cos(u)*r,py=406+Math.sin(u)*r-44*a;
 line9(px,py,px+Math.cos(u)*9*k,py+Math.sin(u)*9*k,1.7,'#ffdda1')}}
 ctx.restore()
}
function fireflies12(t){
 if(mode!=='play')return;
 let px=P.x+17-camX,py=P.y+5,charge=atkCharging?clamp(atkCharge/.7,0,1):0;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let j=0;j<(quality===2?23:64);j++){
 const f=j%3,cycle=t*(.31+f*.19)+j*1.82;
 let x=((j*127.35+Math.cos(cycle)*18-camX*(.48+f*.34))%(W+70)+W+70)%(W+70)-35;
 let y=H+10-((j*83+t*(8+f*3))%440)+Math.sin(cycle)*12;
 let dx=x-px,dy=y-py,d=Math.hypot(dx,dy),pull=Math.pow(clamp(1-d/(134+charge*230),0,1),2);
 x-=dx*pull*(1+charge*.28)+dy*pull*.73;y-=dy*pull-dx*pull*.73;
 if(d<(charge?142:68))continue;ctx.globalAlpha=(.44+.33*Math.sin(cycle*2.2))*(.55+f*.2);
 ctx.fillStyle=d<140?'#a0fdff':'#ffd79c';ctx.beginPath();ctx.arc(x,y,.72+f*.53,0,7);ctx.fill();if(f===2)halo8(x,y,9,d<140?'#42ecff9a':'#ff974795')
 }
 ctx.restore()
}
function foliage12(t){
 ctx.save();
 tiles(gustReduced?1.02:1.25,479,130,(j,x)=>{
 let d=clamp(Math.abs(P.x+17-camX-x)/180,.1,1);
 ctx.save();ctx.translate(x+6,spikes.some(sp=>sp.x-camX<x+128&&sp.x+sp.w-camX>x-128)?728:622);ctx.globalAlpha=.89*(P.y>340?d:1);ctx.scale(j%2?-1:1,1);
 ctx.rotate(-.18+(gustReduced?0:Math.sin(t*.9+j)*.033));art12(3,-109,-153,218,153);ctx.restore()});
 let g=ctx.createRadialGradient(W*.5,H*.49,H*.37,W*.5,H*.48,W*.63);
 g.addColorStop(0,'#09041900');g.addColorStop(1,'#0c052686');ctx.fillStyle=g;ctx.fillRect(-40,-55,W+80,H+110);ctx.restore()
}
const sky13=new Image();sky13.src='assets/sky13-1.webp';
const paint12=new Image();paint12.src='assets/paint12-1.webp';
const enemy12=new Image();enemy12.src='assets/enemy12-1.webp';
function bell9(t){
 let x=260-camX;if(x<-120)return true;
 const a=openingBell===null?-1:time-openingBell;
 ctx.save();ctx.translate(x,470);
 if(paint12.naturalWidth){
 penumbra12(-24,0,127,9,.96);
 art12(1,-104,-185,208,188);
 halo8(0,-70,116,a>=0&&a<2?'#ffb248f0':'#ff91476a');
 }
 ctx.save();ctx.translate(0,-130);ctx.rotate(a<0?.022*Math.sin(t*1.6):Math.sin(a*7)*.55*Math.exp(-a*.65));
 if(paint12.naturalWidth)art12(0,-49,-5,98,107);else v7Paint('bell',-47,12,94,96);
 ctx.restore();if(a>=0&&a<3){ctx.globalCompositeOperation='lighter';for(let j=0;j<3;j++){let q=(a-.24*j)/1.75;if(q<=0||q>=1)continue;const R=22+q*410;
 let wave=ctx.createRadialGradient(0,-55,R*.77,0,-55,R+4);
 wave.addColorStop(0,'#ffbd4800');wave.addColorStop(.84,'#ff8f3628');wave.addColorStop(.93,'#fff0af96');wave.addColorStop(1,'#ff960000');
 ctx.globalAlpha=.73*(1-q)**1.7;ctx.fillStyle=wave;ctx.fillRect(-R-5,-60-R,R*2+10,R*2+10)}}
 ctx.restore();return true
}
let events9=[],jump9=null,dash9=null;
const sites9=[580,1540,2440,4060,5260,6360,7120,8560,9170];
function tick9(){
 if(P.dash>0&&!dash9)dash9={x:P.x+17,y:P.y+4,t:time};
 if(dash9&&time-dash9.t>.37)dash9=null;
 if(P.vy<-390&&(!jump9||time-jump9.t>.54))jump9={x:P.x+17,y:P.y+32,t:time};

}
function motion9(){
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(jump9){let k=(time-jump9.t)/.43;if(k>=0&&k<1){ctx.globalAlpha=1-k;ctx.strokeStyle='#a5fcff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(jump9.x-camX,jump9.y,16+45*k,4+7*k,0,0,7);ctx.stroke();
 for(let i of [-1,1]){ctx.beginPath();ctx.moveTo(jump9.x-camX+45*i*k,jump9.y);ctx.quadraticCurveTo(jump9.x-camX+18*i,jump9.y-35,P.x+17-camX+i*9,P.y+10);ctx.stroke()}}}
 if(dash9)wake10();ctx.restore()}
function edge9(cx,cy,t,front,q){
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-.23+.055*Math.sin(t*2)-P.vy*.00019);ctx.globalCompositeOperation='lighter';
 const hot=q>.36,base=hot?'#ff8b2c':'#40bcff',core=hot?'#fff5b2':'#d7ffff';
 if(!front){
 for(let j=0;j<3;j++){ctx.strokeStyle=[base,core,'#fff'][j];ctx.globalAlpha=[.16,.58,.9][j];ctx.lineWidth=[7,2,.76][j];ctx.beginPath();ctx.arc(0,0,20.6+j*.64,0,7);ctx.stroke()}
 ctx.globalAlpha=.9;ctx.strokeStyle=base;ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,2,26,27,0,3.24,6.09);ctx.stroke()}
 let start=front?0:Math.PI;
 for(let j=0;j<22;j++){let angle=(j*2.399+t*(1.7+j%5*.26)+q*5)%6.283;
 if(angle<start||angle>start+Math.PI)continue;
 let rx=27+j%7*1.9+q*4,ry=10.3+j%5*1.38;
 ctx.globalAlpha=.36+.24*Math.sin(j*14+t*3);ctx.strokeStyle=j%3?base:core;ctx.lineWidth=.64+j%3*.37;ctx.beginPath();ctx.ellipse(0,3,rx,ry,0,angle,Math.min(angle+.78,start+Math.PI));ctx.stroke()}
 ctx.globalAlpha=.9;let x=front?34:-34;halo8(x,2,13,base);line9(x-8,2,x+8,2,.8,core);ctx.restore()
}
function cut9(life,r,h,hot){
 const f=Math.min(1,life*1.86),arc=P.atkCombo===0?1.48:1.23,theta=arc*(2*Math.sin(f*1.57)-1);
 ctx.save();ctx.globalCompositeOperation='lighter';let hue=hot?'#ff983b':P.atkCombo===2?'#af77ff':'#32cbff';
 for(let j=0;j<14;j++){let a=theta-j*.131;if(a<-arc)break;
 ctx.strokeStyle=j<2?'#fffef4':hue;ctx.globalAlpha=(1-life)*(1-j/14);ctx.lineWidth=1+j*.74;
 ctx.beginPath();ctx.ellipse(0,0,r-3,h,0,a-.137,a);ctx.stroke()}
 let x=r*Math.cos(theta),y=h*Math.sin(theta);ctx.globalAlpha=1-life;halo8(x,y,26,hue);
 facet([[8,0],[x*.56,y*.53-6],[x,y],[x*.58,y*.64+5]],hue);line9(7,0,x,y,2.6,'#fffce1');
 for(let j=0;j<9;j++){let a=theta-j*.16;let u=(r-6-j%4*3)*Math.cos(a),v=h*Math.sin(a);line9(u,v,u-6,v-3,1.2,'#fffbe2')}
 ctx.restore()
}
function wake10(){
 const k=(time-dash9.t)/.37,x=dash9.x-camX,y=dash9.y,span=P.x+17-camX-x;
 ctx.save();ctx.translate(x,y);ctx.scale(Math.sign(span)||1,1);
 const len=Math.abs(span),a=clamp(1-k,0,1);ctx.globalAlpha=a;
 let c=ctx.createLinearGradient(0,0,len+1,0);c.addColorStop(0,'#8160ff00');c.addColorStop(.5,'#4023c5');c.addColorStop(1,'#74feff');
 for(let m of [-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(len*.4,22*m,len*.76,-11*m,len,17*m);ctx.lineTo(len,0);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#58deff';ctx.lineWidth=1.4;ctx.stroke()}
 line9(0,0,len,0,2,'#e9ffff');
 for(let j=0;j<3;j++){ctx.globalAlpha=a*(1-j*.24);ctx.strokeStyle=j?'#918aff':'#dfffff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(j*9,0,7,19+21*k+j*3,-.13,0,7);ctx.stroke()}
 ctx.restore()
}
function aim9(e){
 if(!(e.wind>0||e.state==='wind')||e.type==='boss')return;
 let x=e.x+e.w/2-camX,y=e.y+e.h/2,dx=P.x+17-camX-x,dy=P.y+17-y;
 ctx.save();ctx.strokeStyle='#ffc295';ctx.lineWidth=1.6;ctx.setLineDash([6,6]);ctx.lineDashOffset=-time*42;ctx.beginPath();ctx.moveTo(x,y);
 if(e.type==='turret'){for(let u of [-.135,.135]){let b=Math.atan2(dy,dx)+u;ctx.moveTo(x,y);ctx.lineTo(x+320*Math.cos(b),y+320*Math.sin(b))}}
 else if(e.type==='splitter'||e.type==='aegis'){for(let m of [-1,1]){ctx.moveTo(x,y-10);if(e.type==='splitter')ctx.quadraticCurveTo(x+m*78,y-98,x+m*156,y+6);else ctx.lineTo(x+m*192,y-18)}}
 else if(e.type==='crawl'){ctx.lineTo(clamp(e.x+e.dir*121,e.min,e.max)+17-camX,y)}else if(e.type==='charger'){ctx.lineTo(clamp(e.x+e.dir*391,1780,2300)+21-camX,y)}
 else if(e.type==='spitter'){for(let i=0;i<29;i++){let u=i*.04;ctx.lineTo(x+clamp(dx*.85,-330,330)*u,y-12-330*u+280*u*u)}}
 else ctx.lineTo(x+dx,y+dy);
 ctx.stroke();ctx.restore();halo8(x,y,40,'#ff5f2d')
}
const city13=new Image();city13.src='assets/city13-1.webp';
const p10=new Image();p10.src='assets/p10-1.webp';
function scenic(n,x,y,w,h,ang=0){
 if(!p10.naturalWidth)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(p10,n%2*768+3,n>1?514:0,762,508,-w/2,-h/2,w,h);ctx.restore()
}
let scenes13={},chain13=[],lastStart13=false;
const ease13=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
let nav14={screen:'',i:0,old:[],next:0,owner:-1},padBlock14=false;
function trigger13(key,on,loc,fx){
 if(on&&scenes13[key]===undefined){scenes13[key]=time;if(Math.abs(P.x-loc)<850)sound9(fx,clamp((loc-P.x)/580,-.6,.6))}
}
function age13(key){return scenes13[key]===undefined?-1:time-scenes13[key]}
function update13(dt){
 trigger13('unlocked',plate15()>.93,390,'rock');
 if(scenes13.unlocked===time&&camX<500)burst(389,468,'#89faff',11,65);

 trigger13('gear',crate.latched,2720,'rock');
 trigger13('fall',rope.cut,4200,'break');
 if(bell.on&&scenes13.tide===undefined)floater(6415,335,'اعبر لما السِنَان تنزل والنور يبقى سماوي','#bcfffa');
 trigger13('tide',bell.on,6310,'flight');
 trigger13('impact',dropPlat.landed,4230,'rock');
 if(openingBell===null)return;
 const a=time-openingBell;
 stepBridge16(a)
}
function stepBridge16(a){
 // Fixed time step keeps the inertia of every board independent of frame rate.
 if(!chain13.length){
  for(let i=0;i<=22;i++){
   const x=i*11,y=22*Math.sin(Math.PI*i/22);
   chain13.push({x,y,u:x,v:y});
  }
  chain13.clock=0
 }
 const h=1/90;
 while(chain13.clock+h<=Math.min(a,15)){
  const now=chain13.clock+=h,torn=now>=3.12,taut=ease13((now-1.26)/1.86);
  for(let i=1;i<=22;i++){
   const n=chain13[i],x=n.x,y=n.y;
   const drag=torn?.9954:.972;
   n.x+=(x-n.u)*drag+h*h*(torn?9:0);n.y+=(y-n.v)*drag+h*h*306;
   n.u=x;n.v=y
  }
  const last=chain13[22];
  if(!torn){last.x=242+5*taut;last.y=-8*taut}
  for(let i of [12,16,18,19,20,21]){
    const p=chain13[i];if(!p.drop17&&now>=3.12+(21-i)*.103){
     const r=chain13[i+1];p.drop17={x:p.x,y:p.y,a:Math.atan2(r.y-p.y,r.x-p.x),dx:clamp((p.x-p.u)*90,-160,110),dy:clamp((p.y-p.v)*90,-55,195)}
    }}
  for(let it=0;it<12;it++)for(let i=1;i<=22;i++){
   let l=chain13[i-1],r=chain13[i],dx=r.x-l.x,dy=r.y-l.y;
   const correction=1-11.24/(Math.hypot(dx,dy)||1);
   const a=i===1?0:i===22&&!torn?1:.5;
   l.x+=dx*correction*a;l.y+=dy*correction*a;
   r.x-=dx*correction*(1-a);r.y-=dy*correction*(1-a)
  }
 }
}
const cells13=[[4,16,348,161],[438,1,80,242],[54,186,221,214],[310,228,132,89],[454,242,117,75],[310,316,66,82],[385,316,99,82],[492,318,94,80]];
function part13(i,x,y,w,h,r=0){
 if(!city13.naturalWidth||x<-w||x>W+w)return;
 let [a,b,c,d]=cells13[i];ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.drawImage(city13,a*2.56,b*2.56,c*2.56,d*2.56,-w/2,-h/2,w,h);ctx.restore()
}
function debris13(x,y,a,count,up=false){
 if(a<0||a>4.6)return;
 ctx.save();for(let i=0;i<count;i++){
 let k=a-i%7*.09;if(k<0)continue;
 let v=lrnd(i,22),u=lrnd(i,13),size=4+28*v*v;
 let xx=x+(u-.5)*(68+166*k),yy=y+(up?-1:1)*(168*k*k-(65+95*v)*k);
 if(yy>H+60||yy<-60)continue;
 if(i%3===1)halo8(xx,yy,size,'#ff96337a');
 part13(i%5+3,xx,yy,size,.78*size,k*(v-.5)*8)
 }ctx.restore()
}
function bridge15(x,y,a){
 if(!p10.naturalWidth)return;
 const s=Math.max(0,a-3.12);
 ctx.save();ctx.translate(x-387,y+12);ctx.rotate(-.076);ctx.scale(1.11,1);
 const chain=chain13.length?chain13:Array.from({length:23},(_,i)=>({x:i*11,y:22*Math.sin(i*Math.PI/22)}));
 const nodes=chain.map((p,i)=>{
  const l=chain[Math.max(0,i-1)],r=chain[Math.min(22,i+1)],ang=Math.atan2(r.y-l.y,r.x-l.x);
  const tilt=ang*(.63+.37*Math.sin(Math.PI*i/22));
  const sag=31+13*Math.abs(1-i/11)+Math.sin(i*.6-s*6)*Math.min(1,s)*Math.exp(-s*.65)*5;
  return {...p,ang,rx:p.x+Math.sin(tilt)*sag,ry:p.y-Math.cos(tilt)*sag}
 });
 function cable(rail,offset){
  ctx.beginPath();nodes.forEach((p,i)=>{
   let u=rail?p.rx:p.x,v=rail?p.ry:p.y;
   if(rail&&i>=17){const loose=ease13(s/1.55)*(i-17)/5;v+=loose*(47+9*Math.sin(5*s)*Math.exp(-s));u-=loose*14}
   if(i===0)ctx.moveTo(u,v+offset);else ctx.lineTo(u,v+offset)
  });
  ctx.lineJoin='round';ctx.lineWidth=rail?2.5:4;ctx.strokeStyle='#382335';ctx.stroke();ctx.lineWidth=.88;ctx.strokeStyle='#d7a569';ctx.stroke()
 }
 cable(true,6);cable(false,6);
 for(let i=0;i<22;i++){
  const p=nodes[i],r=nodes[i+1],mid=(i+.5)/22;
  const floor=151+14*Math.sin(mid*Math.PI),angle=Math.atan2(r.y-p.y,r.x-p.x);
  if(!(i%2)&&i<18){
   line9(p.rx,p.ry,p.x,p.y+4,2.2,'#53313b');line9(p.rx+1,p.ry,p.x+1,p.y+4,.7,'#d59b61')
  }
  const hit=[12,16,18,19,20,21].includes(i),dt=hit?s-(21-i)*.103:0;
  if(dt>2.4)continue;
  let px=p.x,py=p.y,turn=angle;
  if(dt>0){
   if(!p.drop17)continue;
   const z=p.drop17;
   px=z.x+(z.dx+Math.sin(i*18)*49)*dt;py=z.y+z.dy*dt+174*dt*dt;turn=z.a+dt*(i%2?3:-4)
  }
  ctx.save();ctx.translate(px,py);ctx.rotate(turn);
  ctx.drawImage(p10,855+(i*29)%529,floor*2-20,31,67,-.5,-6,12.2,20);
  line9(1,-4,10,-4,.9,'#f2c28b');line9(1,-3,1,5,1,'#392538');
  ctx.restore()
 }
 cable(false,0);cable(true,0);
 for(let i of [0,22]){
  const p=nodes[i],k=i?ease13(s/.87):0;
  ctx.save();ctx.translate(p.x,p.y);
  const tilt=i?p.ang*.72+k*1.89:0;
  ctx.rotate(tilt);if(i)ctx.scale(-1,1);
  ctx.drawImage(p10,797,92,64,230,-10,-73,21,80);
  line9(0,-60,21,-60,3,'#43283a');line9(0,-61,21,-61,1,'#efbf77');
  ctx.translate(20,-60);ctx.rotate((i?tilt:0)+Math.sin(5.2*s)*Math.exp(-s*.67)*(i?.87:.34));
  line9(0,0,0,10,1.5,'#492638');ctx.drawImage(p10,856,151,40,46,-6,7,13,15);
  light15(0,15,19,i?.8*(1-k):.75);
  ctx.restore()
 }
 ctx.restore()
}
function cataract17(x,y,age,wide,dir){
 if(age<=0)return;
 const open=.91+.09*ease13(age/1.5),h=Math.min(415,225*age*age);
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
 ctx.beginPath();ctx.rect(-wide*.72,0,wide*1.65,h);ctx.clip();
 let wash=ctx.createLinearGradient(0,0,0,385);
 wash.addColorStop(0,'#b0eeffb3');wash.addColorStop(.34,'#73badfb0');wash.addColorStop(.9,'#accef01c');wash.addColorStop(1,'#a2b1c800');
 ctx.fillStyle=wash;ctx.globalAlpha*=.74;
 for(let i=0;i<34;i++){
  const seed=Math.sin(43*i)*.5+.5,dx=wide*(i/34-.5),sw=wide*(.023+seed*.025),bend=Math.sin(i*6.14)*21;
  let w=dx*open,fall=Math.min(385,225*Math.max(0,age-.38*seed)**2);
  ctx.beginPath();ctx.moveTo(w,0);ctx.bezierCurveTo(w+4,14,w+bend*.38,fall*.57,w+bend,fall);
  ctx.lineTo(w+bend+sw*1.9,fall);ctx.bezierCurveTo(w+bend*.38+sw,fall*.57,w+sw+4,16,w+sw,0);ctx.fill()
 }
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<(quality===2?27:63);i++){
  const u=(i*.618034+age*(.67+.13*Math.sin(i*8)))%1,b=Math.sin(i*34.31);
  const X=(i%17/17-.5)*wide*open,Y=u*u*371;
  ctx.globalAlpha=.23*Math.sin(Math.PI*u)*open*ease13(age/.35);line9(X+u*b*8,Y,X+u*b*8+b*1.7,Y+5+52*u,1+(i%4)*.32,'#cbf4ff')
 }
 ctx.restore();
 if(age>.87){
  ctx.save();ctx.globalAlpha*=.55*ease13((age-.87)/.85);
  for(let i=0;i<4;i++)plume16(x-20+i*13,y+303,(age+i*.83)%3.6,158,.9);
  ctx.restore()
 }
}
function reservoir17(center,age){
 if(center<-680||center>W+680||!city13.naturalWidth)return;
 const p=clamp((dropPlat.y-rope.y)/86,0,1),a=age13('fall');
 ctx.save();ctx.globalAlpha=.73;
 for(let d of [-1,1]){
  const ax=center+d*254,release=age-(d>0?.36:.07),q=ease13(release/1.61);
  const wheel=ax-d*66;
  ctx.save();ctx.translate(ax,0);
  for(let j=0;j<3;j++)part13(0,0,294+j*158,366,169);
  part13(1,0,118,73,200);
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(ax-80,148,160,124);ctx.clip();
  ctx.fillStyle='#211e33';ctx.fillRect(ax-79,148,158,285);
  const sea=ctx.createLinearGradient(0,186,0,380);
  sea.addColorStop(0,'#1e455e');sea.addColorStop(.31,'#76bed9');sea.addColorStop(1,'#173352');
  ctx.fillStyle=sea;ctx.fillRect(ax-78,150,156,287);
  for(let j=0;j<6;j++){
   const yy=148+j*21-124*q;
   mechanism(0,ax-84,yy,168,25)
  }
  ctx.restore();
  cataract17(ax,162,release,144,d);
  mechanism(0,ax-85,265,170,17);
  part13(0,ax,217,310,157);
  for(let side of [-1,1]){
   const sx=ax+side*130;
   for(let j=0;j<3;j++)ctx.drawImage(city13,61,185,84,205,sx-19,286+90*j,38,92);
   if(release>0){rubble16(sx,204,release,6,side);plume16(sx,241,release,109,.47)}
  }
  chainLine(wheel,137,wheel,266-123*q);
  if(release>.18){
   ctx.save();ctx.globalAlpha*=ease13((release-.18)/1.32);
   for(let j=0;j<26;j++){
    const sub=(time*(.61+.19*Math.sin(j))+j*.618)%1,px=ax+Math.sin(j*8.2)*68;
    ctx.globalAlpha=.24*Math.sin(sub*Math.PI)*q;
    line9(px,273+sub*sub*189,px+Math.sin(j)*4,275+sub*sub*189+sub*22,1.15,'#d5fbff')
   }
   for(let j=0;j<6;j++)plume16(ax-80+j*21,273,(time+j*.54)%2.79,86,.43);
   ctx.restore()
  }
  part13(2,wheel,138,50,50,d*(p*1.6+q*5.1));mechanism(2,wheel-10,128,20,20);
  if(a>0)light15(wheel,138,42,.52*Math.exp(-Math.pow((a-.47)/.27,2)));
  if(release>0)plume16(ax-16,223,release,195,.6)
 }
 ctx.restore()
}
function hanging17(x,y,len,side,a){
 const theta=side*.57*Math.sin(5.17*a)*Math.exp(-a*1.7),n=9;
 let px=x,py=y;
 for(let i=0;i<n;i++){
  const b=theta+side*.31*Math.sin(8*a-i*.54)*Math.exp(-a*2.1)*Math.min(1,9*a);
  let xx=px+Math.sin(b)*len/n,yy=py+Math.cos(b)*len/n;
  chainLine(px,py,xx,yy);px=xx;py=yy
 }
 mechanism(2,px-7,py-7,14,14)
}
function asset163(src){const im=new Image();im.src=src;return im}
const corona17=asset163('assets/corona17-1.webp');
function eclipse17(mx,my,r,end,t,guard){
 ctx.save();ctx.translate(mx,my);
 const total=ease13((end-.63)/.37),phase=guard?.phase||1;
 if(end>0){
  ctx.fillStyle='rgba(33,11,44,'+end*.52+')';ctx.fillRect(-mx-100,-my-100,W+200,H+200)
 }
 halo8(0,0,2.18*r,'rgba(255,155,85,'+(.19+total*.35)+')');
 ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.clip();icon14(0,0,0,r*2.11);
 if(end>0){
  const x=2.12*r*(1-end),y=-.41*r*(1-end);
  const dark=ctx.createRadialGradient(x,y,0,x,y,r*1.08);
  dark.addColorStop(0,'#07071a');dark.addColorStop(.77,'#100c22');dark.addColorStop(.883,'#23122d');dark.addColorStop(.913,'#4e2036');dark.addColorStop(.93,'#df6333b0');dark.addColorStop(.943,'#ffb36400');
  ctx.fillStyle=dark;ctx.fillRect(-r,-r,2*r,2*r)
 }
 ctx.restore();
 if(total>0){
  ctx.globalCompositeOperation='lighter';
  const img=corona17,k=r*2.63;
  for(let j=0;j<2;j++){
   ctx.save();ctx.rotate(j*1.53+(gustReduced?0:t*(j?-.018:.011)));
   ctx.globalAlpha=total*(j?.4:.88);
   if(img.naturalWidth)ctx.drawImage(img,-k,-k,k*2,k*2);ctx.restore()
  }
  const peak=Math.exp(-Math.pow((end-.934)*22,2));
  const a=2.95+.29*(1-end);
  light15(r*Math.cos(a),r*Math.sin(a),r*1.29,peak*.92,'255,201,133');
  for(let j=0;j<6;j++){
   let b=j*2.39+.26+.032*Math.sin(t*.43+j),p=.22+.09*Math.sin(t*1.32+j*4)+phase*.044;
   light15(r*Math.cos(b),r*Math.sin(b),r*.41,p*total,'255,102,45')
  }
 }
 ctx.restore()
}
function light15(x,y,r,p,c='255,162,67'){
 if(p<=0)return;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(1,p);
 halo8(x,y,r,'rgba('+c+',.67)');halo8(x,y,r*.31,'rgba('+c+',.91)');
 ctx.translate(x,y);ctx.scale(1,.041);halo8(0,0,r*1.26,'rgba('+c+',.77)');ctx.restore()
}
const cloud16=document.createElement('canvas');
cloud16.width=256;cloud16.height=140;
{
 const c=cloud16.getContext('2d');
 for(let i=0;i<83;i++){
  const px=128+Math.sin(i*45.8)*69,py=70+Math.sin(i*7.9)*28,r=16+22*(.5+.5*Math.sin(i*74.3));
  let g=c.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,'#ffdab944');g.addColorStop(.58,'#d394a414');g.addColorStop(1,'#a3839f00');
  c.fillStyle=g;c.fillRect(px-r,py-r,r*2,r*2)
 }
}
function plume16(x,y,a,size,p=1){
 if(a<=0||a>=4.1)return;
 const b=1-Math.exp(-a*1.4),w=size*(.24+b);
 ctx.save();ctx.globalAlpha*=p*ease13(a/.3)*(1-ease13(a/4.1));
 ctx.drawImage(cloud16,x-w*.5+13*a,y-w*.27-24*b-6*a,w,w*.53);ctx.restore()
}
function rubble16(x,y,a,count,dir=0){
 if(a<0||a>4.6)return;
 for(let i=0;i<count;i++){
  const k=a-(i%6)*.092;if(k<=0||k>2.6)continue;
  const seed=Math.sin(91.324*i+count),s=4+13*(.5+.5*Math.sin(16*i+1));
  const xx=x+seed*(13+41*k)+dir*k*24,yy=y+121*k*k-(36+19*seed)*k;
  if(yy>540)continue;
  ctx.save();ctx.globalAlpha*=ease13(k/.11)*(1-ease13((yy-y-65)/205));
  part13(3+i%5,xx,yy,s,s*.8,seed*k*3.4);ctx.restore()
 }
}
function masonry16(x,top,age){
 if(!city13.naturalWidth)return;
 // Arch voussoirs detach at the crown, with lower courses failing later.
 for(let j=2;j>=0;j--){
  const base=top+j*113,delta=age-.43*j;
  if(delta<0){part13(0,x,base+66,278,132);continue}
  for(let i=0;i<11;i++){
   const side=(i-5)/5,dt=Math.max(0,delta-Math.abs(side)*.46-.11*(1+Math.cos(i*7+j))-.18*(side+1)),fall=(112+16*Math.sin(i*9))*dt*dt;
   if(fall>364)continue;
   ctx.save();ctx.globalAlpha*=1-ease13((fall-103)/250);
   ctx.translate(x+side*(126.36+26*dt),base+66+fall);
   ctx.rotate((side*.47+Math.sin(i*5+j)*.43)*dt);
   ctx.drawImage(city13,(4+348*i/11)*2.56,16*2.56,348*2.56/11,161*2.56,-12.95,-66,26,132);ctx.restore()
  }
  plume16(x,base+36,delta,252,.74)
 }
}
function sanctuary15(a,f,t){
 const fade=1-ease13((camX-1390)/630);
 if(!fade||!p10.naturalWidth)return;
 const x=Math.min(W*.739,881)-camX*.365,y=170,left=x-495;
 const strain=ease13((a-1.26)/1.86),release=Math.max(0,a-3.12);
 const d=clamp(release/9.65,0,1),k=d*d*d*(10+d*(6*d-15));
 const b=1-.735*k,tilt=.012*strain-.035*Math.sin(Math.PI*d)+.012*Math.sin(3.2*release)*Math.exp(-release*.75);
 const u=x+5*strain+(Math.min(W*.129,135)+camX*.235)*k;
 const v=y-8*strain-49*Math.sin(d*Math.PI)**2-21*k-7*Math.sin(release*2.3)*Math.exp(-release*.73)*strain;
 const tx=u+96*b,ty=v-45*b;
 ctx.save();ctx.globalAlpha=.86*fade;
 for(let j=0;j<3;j++)part13(0,left,y+86+j*113,266,132);
 ctx.drawImage(p10,790,514,730,338,left-158,y-98,316,146);
 masonry16(x,y-10,a-2.94);
 if(a>1.38){
  for(let i=0;i<5;i++){
   const dt=a-1.54-i*.33,px=x-104+i*49;
   rubble16(px,y+14,dt,4+i,1);
   plume16(px,y+14,dt,86+i*8,.49)
  }
 }
 ctx.save();ctx.translate(u,v);ctx.rotate(tilt);ctx.scale(b,b);
 ctx.globalAlpha*=1-.48*k;
 ctx.drawImage(p10,0,0,764,498,-178,-116,356,232);
 for(let i=0;i<7;i++){
  const [xx,yy]=[[96,-45],[45,-24],[8,-35],[-27,-24],[-63,-19],[-84,-3],[-110,-14]][i];
  const elapsed=a-.81-i*.104;
  let light=elapsed<0?0:ease13(elapsed/.24)*(1-ease13((a-2.64-i*.08)/.56));
  if(i===0)light+=.32*(1-k)+.28*ease13(release/1.7);
  light15(xx,yy,i?25:40,light*.85)
 }
 ctx.restore();
 if(a>.77&&a<2.2)light15(tx,ty,110,Math.sin((a-.77)/1.43*Math.PI)**2*.74);
 if(a>=0&&a<1.8){
  for(let i=0;i<21;i++){
   let q=(a-i*.009)/.81;if(q<0||q>2)continue;
   q=ease13(1-Math.abs(1-q));
   const px=(260-camX)*(1-q)+tx*q,py=405*(1-q)+ty*q-83*Math.sin(Math.PI*q);
   halo8(px,py,(22-i)*.52,'#ffdf9c87');if(!i)light15(px,py,34,.77)
  }
 }
 if(a>1.3){
  for(let i=0;i<(quality===2?15:35);i++){
   const dt=a-1.36-i*.073;if(dt<=0||dt>7.3)continue;
   const p=ease13(dt/7.3),seed=Math.sin(i*16.7);
   const xx=x+(u-x)*p+seed*(105-76*p)+Math.sin(dt*1.3+i)*17;
   const yy=y+54-102*p+Math.sin(dt*.98+i)*24+p*seed*29;
   const size=(4+8*Math.abs(seed))*(1-p);
   ctx.save();ctx.globalAlpha*=ease13(dt/.46)*(1-p);part13(3+i%5,xx,yy,size,size*.8,i+dt*seed);ctx.restore()
  }
  plume16(x,y+64,a-2.82,351,.76);plume16(x-76,y+18,a-3.17,204,.8);
  plume16(x+30,y+96,a-3.79,257,.49);
  ctx.save();ctx.globalAlpha*=k*.29;ctx.drawImage(cloud16,u-172,98,350,126);ctx.restore()
 }
 bridge15(x,y,a);
 rubble16(x-119,y,a-3.12,9);
 ctx.restore()
}
function ground15(){
 if(camX>1780)return;
 const age=age13('discharge'),p=age<0?0:ease13(age/.48),sx=scenes13.echoX??260;
 ctx.save();
 for(const s of solids.slice(0,5)){
 if(s.w<70||!viewNear(s.x,s.w,65))continue;
 const x=s.x-camX,y=s.y;
 ctx.save();ctx.beginPath();ctx.rect(x,y-1,s.w,s.h+3);ctx.clip();
 const shade=ctx.createLinearGradient(x,0,x+s.w,0);
 shade.addColorStop(0,'#100e2866');shade.addColorStop(.38,'#ffc97919');shade.addColorStop(1,'#080a2299');
 ctx.fillStyle=shade;ctx.fillRect(x,y,s.w,s.h+4);
 for(let j=0;j<s.w;j+=48){
 const bx=x+j;
 line9(bx,y+2,bx+44,y+2,1.3,'#ffe5b485');
 line9(bx,y+5,bx+46,y+5,1,'#150d1cbd')
 }
 ctx.restore()
 }
 if(camX<720){
 for(let i=0;i<13;i++){
 let xx=273+i*17-camX;
 const dt=age-.003*Math.abs(xx+camX-sx),intensity=dt<0?0:Math.exp(-dt*3);
 light15(xx,477,18,.13*p+intensity,'68,237,255');
 }
 if(age>0&&age<.58)light15(sx+(390-sx)*p-camX,459,73,1-age/.58,'91,245,255');
 const a=openingBell===null?-1:time-openingBell;
 if(a>0&&a<3)light15(260-camX,462,127,.79*Math.exp(-a*1.32));
 if(plate15()>0)light15(389-camX,469,45,.31,'67,235,253')
 }
 const foe=enemies[0];
 if(foe?.type==='crawl'&&foe.alive&&viewNear(foe.x,40,90)){
 const q=foe.x+17-camX;
 penumbra12(q,393,35,6,.87);
 if(foe.state==='wind'||foe.state==='dash'){
 const end=clamp(foe.x+121*foe.dir,foe.min,foe.max)+17-camX;
 const k=foe.state==='wind'?ease13(foe.t/.58):1;
 let g=ctx.createLinearGradient(q,0,end+.001,0);g.addColorStop(0,'#ff471619');g.addColorStop(1,'#ff5325c9');
 ctx.fillStyle=g;ctx.fillRect(q,390,(end-q)*k,3);
 light15(q+(end-q)*k,390,27,k,'255,77,27')
 }}
 ctx.restore()
}
function plate15(){return ease13((age13('discharge')-.16)/.29)}
function mechanism13(x,y,a,t){
 let u=Math.max(0,a),p=ease13(u/2.6),angle=t*.035+p*4.8;
 ctx.save();ctx.globalAlpha=.72;
 part13(2,x-91,y+54,109,109,-angle*1.9);part13(2,x,y,194,194,angle);
 part13(2,x,y,119,119,-angle*1.4);
 for(let j=0;j<5;j++){
 let b=angle+j*1.257;
 line9(x+Math.cos(b)*16,y+Math.sin(b)*16,x+Math.cos(b)*47,y+Math.sin(b)*47,4,'#906244')
 }
 halo8(x,y,25+76*p,p>.2?'#55e7ffbc':'#ffa545b0');
 if(a>0&&a<4){ctx.globalAlpha=1-a/4;ctx.strokeStyle='#83fffb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,35+a*79,0,7);ctx.stroke()}
 ctx.restore()
}
const icons14=new Image();icons14.src='assets/icons14-1.webp';
function icon14(n,x,y,size){
 if(!icons14.naturalWidth)return;
 const a=[[0,0,604,604],[604,0,650,622],[0,622,607,632],[607,622,647,632]][n];
 ctx.drawImage(icons14,...a,x-size*.5,y-size*.5,size,size)
}
function text14(str,x,y){
 str=tr16(String(str));const clean=str.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').trim();
 if(clean)ctx.fillText(clean,x,y,Math.min(W*.77,329));
 const i=/🔒|🔐/.test(str)?1:/⚠|☠|🔥/.test(str)?3:/⚔|🗡/.test(str)||!clean?2:0;
 if(i)icon14(i,x+(clean?ctx.measureText(clean).width*.5+14:0),y-6,22)
}
function drawGate14(g,t){
 if(!viewNear(g.x,g.w,160))return;
 const x=g.x-camX,y=g.y,w=g.w,h=g.h,lift=h*g.open,ax=x+w+18;
 ctx.save();
 const source=g.src==='switch'?switches[0]:g.src==='plate'?plate:bell;
 if(g.open>0&&g.open<1){
 const k=Math.min(1,g.open*3),sx=source.x-camX;
 for(let i=0;i<17&&g.open<.45;i++){let q=k-i*.019;if(q<0)break;
 halo8(sx+(ax-sx)*q,source.y*(1-q)+y*q-32*Math.sin(q*Math.PI),13-i*.5,'#79fbffae')}
 }
 for(const u of [x-3,x+w+1]){
 line9(u,y,u,y+h,5,'#211a27');line9(u+1,y,u+1,y+h,1,'#bd9561');
 }
 ctx.save();ctx.beginPath();ctx.rect(x-1,y,w+6,h);ctx.clip();
 propTo(ctx,3,x,y-lift,w,h);
 for(let j=0;j<h;j+=11){ctx.fillStyle='#c59354';ctx.fillRect(x+w-2,y+j-lift,6,4)}
 ctx.restore();
 mechanism(0,x-15,y-16,w+62,26);
 ctx.save();ctx.beginPath();ctx.rect(ax+10,y,13,h);ctx.clip();
 chainLine(ax+15,y-36+lift%36,ax+15,y+h+lift%36);ctx.restore();
 part13(2,ax,y,36,36,lift/15);
 mechanism(2,ax-7,y-7,14,14);
 mechanism(2,ax+6,y+h-12,19,19);if(g.open===0)icon14(1,x+w/2,y+h*.48,39);
 else if(g.open<1){halo8(ax,y,38,'#f7ab4766');
 for(let j=0;j<9;j++){const q=(t*2.4+j*.17)%1;halo8(ax-14+q*(j-5)*6,y+44*q*q,3*(1-q),'#ffcc73')}}
 ctx.restore()
}
function drawWorldBack(t){
 const w=Math.max(2040,W+665),h=w/3,z=0,progress=clamp(camX/10200,0,1);
 const end=ease13((camX+W*.42-7900)/1370)*(bossDefeated?(scenes13.dawn===undefined?0:1-ease13(age13('dawn')/4.3)):1),a=openingBell===null?-1:time-openingBell,f=ease13(bellDrift);
 ctx.save();ctx.fillStyle='#402858';ctx.fillRect(-100,-90,W+200,H+180);
 if(sky13.naturalWidth)ctx.drawImage(sky13,-41-progress*(w-W-91),-(h-540)*.49+renderCamY*.65,w,h);
 const mx=W*(.439+.131*ease13(camX/3000))-camX*.013,my=109+end*22,r=44+10*ease13(camX/2300)+end*26;
 const guard=enemies.find(e=>e.type==='boss'&&e.alive&&e.state!=='sleep');
 eclipse17(mx,my,r,end,time,guard);
 if(end>0){ctx.save();
 if(guard&&['slamWind','roar','slamLand'].includes(guard.state)){
 const k=guard.state==='slamWind'?1-guard.wind/.62:Math.max(0,1-guard.stateT);
 ctx.globalCompositeOperation='lighter';halo8(mx,my,145+k*132,'rgba(255,77,22,'+k*.68+')');
 if(guard.state==='slamLand')for(let d of [-1,1]){
 let u=guard.stateT;ctx.save();ctx.globalCompositeOperation='source-over';
 plume16(guard.x+36-camX+d*u*212,409,u,190,.73*(1-ease13((u-.6)/.45)));ctx.restore();
 halo8(guard.x+36-camX+d*u*390,403,130,'rgba(255,137,52,'+Math.max(0,.85-u)+')')
 }}
 ctx.restore()}
 ctx.save();ctx.globalAlpha=.35;
 tiles(.17,539,185,(i,x)=>{let y=293+lrnd(i,55)*44;part13(1,x,y-73,68,221);part13(0,x+269,y+109,546,254)});
 ctx.restore();depth12(t);
 sanctuary15(a,f,t);
 if(camX<2000){
 const depth=1-ease13((camX-1300)/700);
 ctx.save();ctx.globalAlpha=depth;
 const atmosphere=ctx.createLinearGradient(0,50,0,515);
 atmosphere.addColorStop(0,'#53245409');atmosphere.addColorStop(.36,'#fda38024');atmosphere.addColorStop(.68,'#53396d65');atmosphere.addColorStop(1,'#19183c64');
 ctx.fillStyle=atmosphere;ctx.fillRect(-70,-70,W+140,H+140);
 ctx.globalCompositeOperation='lighter';
 const sun=417-camX*.09;
 halo8(sun,193,206,'#ffab5c41');
 for(let i=0;i<5;i++){
 const left=sun-81+i*33;
 const g=ctx.createLinearGradient(left,160,left-140,474);
 g.addColorStop(0,'#ffbb6900');g.addColorStop(.39,'#ffcb8511');g.addColorStop(1,'#ffbd6500');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(left,141);ctx.lineTo(left+14+i*2,141);ctx.lineTo(left-150+i*12,490);ctx.lineTo(left-204+i*12,490);ctx.fill()
 }
 ctx.restore()}
 const local=pos=>W*.47+(pos-camX-W*.47)*.65;
 reservoir17(local(4230),age13('impact'));
 let fog=ctx.createLinearGradient(0,188,0,530);fog.addColorStop(0,'#34204400');fog.addColorStop(.63,'#6b466649');fog.addColorStop(1,'#261939bc');ctx.fillStyle=fog;ctx.fillRect(-90,188,W+180,455);
 ctx.restore()
}
function drawNearWorld(t){
 const z=palette(),delta=matchMedia('(prefers-reduced-motion: reduce)').matches?.12:1;
 // Large occluders are in front of the play plane, framed away from Void.
 tiles(1+.31*delta,535,185,(i,x)=>{
  const a=lrnd(i,71),b=lrnd(i,74);const h=18+47*a;
  facet([[x-73,H+110],[x-34,H-h+18],[x+15,H-h-9],[x+65,H-h+6],[x+104,H+22],[x+172,H+110]],z.near);
  facet([[x-34,H-h+18],[x+15,H-h-9],[x+65,H-h+6],[x+103,H+22],[x+66,H+11],[x+12,H-h+4]],colorMix(z.near,z.lit,.26));
  if(b>.45){const s=51+b*38;facet([[x-8,-88],[x+76,-87],[x+54,6],[x+31,s],[x+14,29],[x+3,41]],z.near);facet([[x+76,-87],[x+54,6],[x+31,s],[x+36,12]],colorMix(z.near,z.lit,.31))}
 });
}
function drawLivingReeds(t){
 const z=palette();
 ctx.save();ctx.lineCap='round';
 for(const s of solids){if(s.w<92)continue;let wx=Math.max(s.x+22,Math.ceil((camX-40)/85)*85);for(;wx<s.x+s.w-22&&wx<camX+W+40;wx+=85){
 const x=wx-camX,i=Math.floor(wx/17),reach=Math.max(0,1-Math.hypot(wx-(P.x+17),s.y-(P.y+34))/127);
 const bend=Math.sin(t*2+i)*3+(P.x+17-wx)*reach*.25+(P.dash>0?P.face*reach*18:0);
 for(let j=0;j<3;j++){const h=5+lrnd(i,j+40)*19;ctx.strokeStyle=(j%2?z.lit:'#b99c77')+'b8';ctx.lineWidth=j===1?1.55:.8;ctx.beginPath();ctx.moveTo(x+j*3,s.y+1);ctx.quadraticCurveTo(x+5+bend*.46,s.y-h*.55,x+(j-1)*8+bend,s.y-h);ctx.stroke()}
 }}ctx.restore();
}
function drawOpeningBell(t){if(v7OpeningBell(t))return;
 const x=260-camX,y=429;if(x<-70||x>W+70)return;
 ctx.save();ctx.translate(x,y);ctx.strokeStyle='#735043';ctx.lineCap='round';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-22,39);ctx.lineTo(-20,-28);ctx.lineTo(20,-28);ctx.lineTo(23,39);ctx.stroke();
 const age=openingBell===null?-1:time-openingBell;
 ctx.translate(0,-27);ctx.rotate(age<0?Math.sin(t*2)*.026:Math.sin(age*16)*Math.exp(-age*1.65)*.46);
 const g=ctx.createLinearGradient(-10,0,10,14);g.addColorStop(0,'#55332c');g.addColorStop(.49,'#f2b777');g.addColorStop(1,'#734035');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-4,4);ctx.quadraticCurveTo(-10,11,-10,21);ctx.lineTo(-14,27);ctx.quadraticCurveTo(0,31,14,27);ctx.lineTo(10,21);ctx.quadraticCurveTo(9,9,4,4);ctx.closePath();ctx.fill();ctx.fillStyle='#f0a767';ctx.beginPath();ctx.arc(0,28,3,0,Math.PI*2);ctx.fill();ctx.restore();
 if(openingBell===null&&Math.abs(P.x+17-260)<129&&mode==='play'){ctx.fillStyle='#fff0d6';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(tr16('اضرب الجرس'),x,y-51)}
}

/* Little Void – visual pass. All routines below render only. */
const biomePaint=new Image();biomePaint.src="assets/biomePaint-1.webp";
const stoneCreatures=new Image();stoneCreatures.src="assets/stoneCreatures-1.webp";
const newVoid=new Image();newVoid.src="assets/newVoid-1.webp";
const menuURL='assets/bellArt-1.webp';
document.documentElement.style.setProperty('--cover','url('+menuURL+')');
const bossTrackTone='#fa9a91';
const palettesV4=[
 {top:'#3b3e50',low:'#cf9b87',haze:'#e8bba2',far:'#676075',mid:'#4a4657',near:'#242734',lit:'#a88984'},
 {top:'#514050',low:'#c5967c',haze:'#d6aa8c',far:'#816e73',mid:'#554b55',near:'#322831',lit:'#ba977d'},
 {top:'#302f52',low:'#7b7496',haze:'#b2a7c2',far:'#6d6487',mid:'#48405e',near:'#272538',lit:'#a898bd'},
 {top:'#294b58',low:'#8baab0',haze:'#abd0ca',far:'#6c8991',mid:'#435b68',near:'#263b42',lit:'#a0bcb0'},
 {top:'#3d2f45',low:'#9a6c78',haze:'#c29296',far:'#6f5769',mid:'#54404f',near:'#2d2733',lit:'#b9909b'}
];
zoneSet.forEach((x,i)=>Object.assign(x,palettesV4[i]));
const sourceEnemyCells=[[19,100,361,236],[485,7,278,375],[815,100,439,238],[33,462,349,302],[470,427,305,338],[819,445,426,295],[19,865,380,315],[402,811,406,396],[823,774,428,455]];
const nearMask=new WeakMap();
const sectionTint=[
 ['#393d4a','#191f2b','#c2876a','#a4e4e6'],
 ['#45404a','#251e2b','#cb9372','#acd9df'],
 ['#3b3650','#221f30','#a185c0','#b3cbea'],
 ['#304957','#1b2e37','#93877a','#a3e4d8'],
 ['#433644','#261f2b','#bc7d74','#e5b3b6']
];
function paintBackdropZone(imageIdx,t,alpha){
 if(alpha<.001)return;
 const image=imageIdx===0?farArt:biomePaint;
 if(!image.complete||!image.naturalWidth)return;
 const isAtlas=imageIdx!==0, nw=image.naturalWidth,nh=image.naturalHeight;
 const cellW=isAtlas?nw/2:nw, cellH=isAtlas?nh/2:nh;
 const sx=isAtlas?((imageIdx-1)%2)*cellW+9:0,sy=isAtlas?Math.floor((imageIdx-1)/2)*cellH+9:0;
 const cropW=cellW-(isAtlas?18:0),cropH=cellH-(isAtlas?18:0);
 const width=1260,height=650;
 ctx.save();ctx.globalAlpha=alpha;
 tiles(.117,width,155,(i,x)=>{ctx.save();ctx.translate(x,-51+renderCamY*.76);if(i%2){ctx.translate(width+2,0);ctx.scale(-1,1)}
 ctx.drawImage(image,sx,sy,cropW,cropH,0,0,width+2,height);ctx.restore()});
 ctx.restore();
}
function softDepth(t){const z=palette();
 for(let i=0;i<(quality===2?6:15);i++){const f=(i*173-camX*.63+t*(7+i%4*2))%(W+160),x=(f+W+160)%(W+160)-80,y=112+lrnd(i,932)*378+Math.sin(t*.5+i)*14;
 ctx.fillStyle=i%4===0?'rgba(250,212,169,.42)':'rgba(212,222,224,.34)';ctx.beginPath();ctx.arc(x,y,.8+lrnd(i,939)*1.6,0,Math.PI*2);ctx.fill()}
}
function drawPolishedSolid(s){if(drawV5Terrain(s))return;
 const x=s.x-camX;if(x+s.w<-44||x>W+44)return;
 const hit=nearMask.get(s);
 if(hit&&(!farArt.naturalWidth||hit.photo)){ctx.drawImage(hit.c,x-14,s.y-12);return}
 const c=document.createElement('canvas'),w=s.w,h=s.h,X=14,Y=12;
 c.width=Math.ceil(w+28);c.height=Math.ceil(h+25);const g=c.getContext('2d');const tone=sectionTint[zoneAt(s.x)];
 const seed=Math.floor(s.x/9+s.y*7),f=(i,k)=>lrnd(i+seed,k);
 const edge=[[X,Y],[X+w,Y],[X+w,Y+h*.52],[X+w-2,Y+h-2],[X,Y+h],[X,Y]];
 g.beginPath();edge.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();
 const lg=g.createLinearGradient(0,Y,0,Y+h);lg.addColorStop(0,tone[0]);lg.addColorStop(.34,tone[0]);lg.addColorStop(1,tone[1]);g.fillStyle=lg;g.fill();g.save();g.clip();
 if(farArt.complete&&farArt.naturalWidth){g.save();g.globalAlpha=.36;g.globalCompositeOperation='luminosity';
 for(let xx=0,i=0;xx<w;xx+=191,i++)g.drawImage(farArt,45+f(i,8)*206,60+f(i,2)*132,239,153,X+xx,Y,192,h);
 g.restore()}
 const layers=h<32?1:3;
 for(let j=0;j<layers;j++){const yy=Y+3+j*(h/layers);let end=0;for(let i=0;end<w;i++){const begin=end,len=23+f(i+j*24,11)*83;end+=len;
  const x0=X+begin,y0=yy+2*f(i,18);
  g.fillStyle=i%3===0?'#17141f3a':i%3===1?'#c9bcc018':'#524b6125';g.beginPath();
  g.moveTo(x0+1,y0);g.lineTo(x0+len*.79,y0+f(i,28)*5);g.lineTo(x0+len,y0+9);g.lineTo(x0+len*.8,y0+h/layers-2);g.lineTo(x0+10,y0+h/layers);g.lineTo(x0-1,y0+h/layers*.48);g.closePath();g.fill();
  g.strokeStyle='#080c1778';g.lineWidth=.8;g.stroke();
  if(h>=28&&i%2===0){g.strokeStyle=tone[2]+'64';g.beginPath();g.moveTo(x0,y0+4);g.lineTo(x0+len*.38,y0+3);g.lineTo(x0+len*.57,y0+5);g.stroke()}
 }}
 if(h>35&&w>95){for(let x0=26,i=0;x0<w-20;x0+=103,i++){if(f(i,27)<.31)continue;
  const q=X+x0,yy=Y+8;
  g.fillStyle='#1b1526aa';g.beginPath();g.moveTo(q-3,yy);g.lineTo(q+11,yy);g.lineTo(q+5,yy+h*.62);g.lineTo(q-3,yy+h*.72);g.fill();
  const gg=g.createLinearGradient(q-2,yy,q+11,yy);gg.addColorStop(0,'#201820');gg.addColorStop(.5,tone[2]);gg.addColorStop(1,'#584044');g.fillStyle=gg;g.beginPath();g.moveTo(q-2,yy);g.lineTo(q+9,yy);g.lineTo(q+4,yy+h*.61);g.lineTo(q-2,yy+h*.69);g.fill();
  g.fillStyle='#f5c7a782';g.fillRect(q+1,yy+5,2.4,2.4);g.fillRect(q-1,yy+h*.51,2.4,2.4);
 }}
 g.restore();
 const top=g.createLinearGradient(0,Y-2,0,Y+9);top.addColorStop(0,tone[3]);top.addColorStop(.17,'#b7dedee8');top.addColorStop(.42,'#5d8793');top.addColorStop(1,'#25303f');
 g.fillStyle=top;g.beginPath();g.moveTo(X,Y-1);g.lineTo(X+w,Y-1);g.lineTo(X+w,Y+Math.min(5,h));g.lineTo(X+2,Y+6);g.closePath();g.fill();
 g.strokeStyle='#f0ffff8c';g.lineWidth=.8;g.beginPath();g.moveTo(X,Y-.45);g.lineTo(X+w,Y-.45);g.stroke();
 nearMask.set(s,{c,photo:!!farArt.naturalWidth});ctx.drawImage(c,x-X,s.y-Y);
}
const spikeTiles=new WeakMap();
function devicesReady(){return typeof interactivePaint!=='undefined'&&interactivePaint.complete&&interactivePaint.naturalWidth>0}
function drawPolishedSpikes(s){if(v7Spikes(s))return;
 if(!viewNear(s.x,s.w,40))return;let tile=spikeTiles.get(s);
 if(!tile||tile.w!==s.w||tile.h!==s.h||tile.p!==Boolean(devicesReady())){
  const c=spanLayer(Math.ceil(s.w+3),Math.ceil(s.h+5),g=>{
   const x=1,y=2;
   const localFacet=(pts,col)=>{g.fillStyle=col;g.beginPath();for(let a=0;a<pts.length;a++){const q=pts[a];a?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.closePath();g.fill()};
 const spriteCount=Math.max(1,Math.round(s.w/49));
 if(propTo(g,5,x,y,s.w/spriteCount,s.h+1)){for(let j=1;j<spriteCount;j++)propTo(g,5,x+s.w*j/spriteCount,y,s.w/spriteCount,s.h+1);return}
 const n=Math.max(1,Math.round(s.w/16));
 const gr=g.createLinearGradient(0,y,0,y+s.h);gr.addColorStop(0,'#ffe8db');gr.addColorStop(.31,'#e89c87');gr.addColorStop(.68,'#a45052');gr.addColorStop(1,'#512638');
 g.fillStyle='#461e2c';g.fillRect(x,y+s.h-4,s.w,5);
 for(let i=0;i<n;i++){const a=x+i*s.w/n,b=x+(i+1)*s.w/n,c=lerp(a,b,.44),tip=y+lrnd(i+Math.floor(s.x/16),441)*2.4;
  localFacet([[a,y+s.h],[c,tip],[b,y+s.h]],gr);localFacet([[c,tip],[c+3,y+s.h],[b,y+s.h]],'#682a433d');
  g.strokeStyle='#ffcab5a6';g.lineWidth=.68;g.beginPath();g.moveTo(a+.4,y+s.h-2);g.lineTo(c,tip+1);g.stroke()}

  });tile={c,w:s.w,h:s.h,p:Boolean(devicesReady())};spikeTiles.set(s,tile);
 }
 ctx.drawImage(tile.c,s.x-camX-1,s.y-2);
}
const poseIndex={crawl:0,float:1,charger:2,hopper:3,turret:4,diver:5,splitter:6,mini:6,spitter:4,aegis:7,boss:8};
const gustReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const foregroundArt=new Image();foregroundArt.src="assets/foregroundArt-1.webp";
const propCells=[[4,5,373,383],[395,5,355,345],[767,4,381,384],[113,436,155,290],[386,435,354,295],[778,474,357,249]]
;
const viewNear=(x,w,p=145)=>x+w>camX-p&&x<camX+W+p;
let moonDisc=null;
function spanLayer(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');paint(g);return c;
}
// Phase art only. Two cached optical plates for the disc, and one cyan / one
// gold cut texture. Motion, strike origin, and reach are sampled from combat state.
let v6Discs, v6BladePlates, v6AmbientPlate;
const v6F=Math.PI*2;
function drawV6Ambient(x,y){
 if(!v6AmbientPlate)v6AmbientPlate=spanLayer(140,140,g=>{
  const glow=g.createRadialGradient(70,70,7,70,70,70);
  glow.addColorStop(0,'rgba(115,135,214,.17)');
  glow.addColorStop(.53,'rgba(38,158,190,.057)');
  glow.addColorStop(1,'rgba(38,158,190,0)');
  g.fillStyle=glow;g.fillRect(0,0,140,140);
 });
 ctx.drawImage(v6AmbientPlate,x-70,y-70);
}
// V16.4: precomputed corona and foreground gas, shared across menu, player and ghosts.
v6Discs=[[asset163('assets/horizon-1.webp'),asset163('assets/horizon-2.webp')],[asset163('assets/horizon-3.webp'),asset163('assets/horizon-4.webp')]];
const playDiscs163=v6Discs.map(pair=>pair.map(img=>{
 const mini=document.createElement('canvas');mini.width=198;mini.height=138;
 const bake=()=>{if(img.naturalWidth){const g=mini.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,198,138);mini.ready163=true}};
 if(img.naturalWidth)bake();else img.addEventListener('load',bake,{once:true});return mini
}));
function drawV5Horizon(cx,cy,a,t,front,charge){
 const tex=hub.hidden&&scale<1.65&&playDiscs163[0][0].ready163&&playDiscs163[0][1].ready163&&playDiscs163[1][0].ready163&&playDiscs163[1][1].ready163?playDiscs163:v6Discs;

 const v=clamp(charge,0,1),j=front?1:0,s=gustReduced?0:Math.sin(t*1.35);
 ctx.save();ctx.translate(cx,cy+1);const spin=drawV5Horizon;
 if(!front){spin.a=(spin.a||0)+Math.min(.05,Math.max(0,t-(spin.last??t)))*(.48+v*5);spin.last=t}
 let theta=gustReduced?0:spin.a||0;
 ctx.rotate(-.165+Math.sin(theta)*(.13+.18*v));
 ctx.scale(1+.10*v,1+.07*v+s*.018);
 if(v<.995&&v6Discs[0][j].naturalWidth){ctx.globalAlpha=a*(1-v);ctx.drawImage(tex[0][j],-66,-46,132,92)}
 if(v>.005&&v6Discs[1][j].naturalWidth){ctx.globalAlpha=a*v;ctx.drawImage(tex[1][j],-66,-46,132,92)}
 // An orbiting caustic travels through the gas; the physical disc never flips with the face.
 if(!gustReduced){for(let n=0;n<13;n++){let b=theta+n*2.399,d=Math.sin(b);
 if((d>0)!==front)continue;
 ctx.globalAlpha=a*(.46+.4*v);ctx.strokeStyle=v>.4?'#ffda83':'#92faff';ctx.lineWidth=1.2+n%3*.48;ctx.beginPath();ctx.ellipse(0,4,34+n%5*2,12+n%4,0,b,b+.13+n%3*.08);ctx.stroke()}
 let a0=theta*2,depth=Math.sin(a0);
  if((depth>=0)===front){
   let light=glint162(v>.35);ctx.globalAlpha=a*(.33+.27*Math.abs(depth));
   ctx.drawImage(light,Math.cos(a0)*36-8,4.8+depth*15-8,16,16);
  }
 }
 ctx.restore();
}
const glints162=[];
function glint162(hot){
 const k=+hot;if(!glints162[k])glints162[k]=spanLayer(48,48,g=>{
  const a=g.createRadialGradient(24,24,0,24,24,24);a.addColorStop(0,'#ffffff');a.addColorStop(.12,hot?'#fff4b5':'#deffff');a.addColorStop(.38,hot?'#ffbc5870':'#85ecff72');a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(0,0,48,48);
 });return glints162[k];
}

function v6BuildBlade(hot){
 // Illustrate in normalized horizontal reach; this plate never determines hits.
 // The final cutting tip ends at the exact leading edge of the normal hitbox.
 return spanLayer(320,180,g=>{
  g.scale(2,2);g.translate(0,45);
  const color=hot?['#121f40','#2e98a8','#ffc666','#fff6cd']:['#0a1b36','#287cba','#75e7f4','#f3ffff'];
  const ink=g.createLinearGradient(12,0,159,0);
  ink.addColorStop(0,color[0]+'07');ink.addColorStop(.16,color[1]+'9a');
  ink.addColorStop(.61,color[2]);ink.addColorStop(.89,color[3]);ink.addColorStop(1,color[3]+'41');
  const shade=g.createLinearGradient(18,-18,143,14);
  shade.addColorStop(0,color[0]+'00');shade.addColorStop(.46,color[1]+'6a');shade.addColorStop(.88,color[0]+'da');shade.addColorStop(1,color[2]+'52');
  g.lineJoin='round';g.lineCap='round';
  const silhouette=(growth)=>{
   g.beginPath();g.moveTo(12,-16*growth);
   g.bezierCurveTo(60,(-28*growth)-7,116,-27*growth,159,-6);
   g.bezierCurveTo(123,12.5*growth,67,24*growth,17,14*growth);
   g.quadraticCurveTo(69,4*growth,114,1);
   g.quadraticCurveTo(64,-13*growth,12,-16*growth);g.closePath();
  };
  const growth=hot?.89:.76;
  // Thin outer ion wake, then dark seam inside the cyan/gold shear planes.
  g.strokeStyle=color[1]+'22';g.lineWidth=hot?10:7;silhouette(growth);g.stroke();
  g.fillStyle=shade;silhouette(growth);g.fill();
  g.strokeStyle=ink;g.lineWidth=1.65;silhouette(growth);g.stroke();
  const ribbon=(spread)=>{
   g.beginPath();g.moveTo(13,-15.5);
   g.bezierCurveTo(63,-33-spread,124,-27-spread*.65,159,-6);
   g.bezierCurveTo(118,-15+spread*.72,75,-21+spread*.7,13,-15.5);
   g.closePath();
  };
  g.globalAlpha=.31;g.fillStyle=ink;ribbon(hot?8.2:4.6);g.fill();
  g.globalAlpha=.98;ribbon(hot?3.3:1.6);g.fill();
  g.globalAlpha=.93;g.strokeStyle=ink;g.lineWidth=hot?1.8:1.4;
  g.beginPath();g.moveTo(24,16*growth);g.quadraticCurveTo(94,18*growth,159,-6);g.stroke();
  g.globalAlpha=.75;g.strokeStyle=hot?'#68eef0':'#3daac2';g.lineWidth=1;
  g.beginPath();g.moveTo(14,21);g.quadraticCurveTo(93,20,147,-1);g.stroke();
  if(hot){
   // A charged strike exposes a fractured dark seam, with fine ion splinters.
   g.globalAlpha=.90;g.strokeStyle='#ffe3a4';g.lineWidth=1.10;
   g.beginPath();g.moveTo(45,-12);g.lineTo(69,-14);g.lineTo(80,-7);g.lineTo(96,-13);
   g.lineTo(106,-9);g.lineTo(120,-12);g.lineTo(150,-7);g.stroke();
   g.globalAlpha=.64;g.strokeStyle='#8bffff';g.lineWidth=.82;
   g.beginPath();g.moveTo(81,-8);g.lineTo(79,1);g.lineTo(91,8);
   g.moveTo(109,-9);g.lineTo(119,1);g.lineTo(126,0);g.stroke();
  }
  for(let i=0,n=hot?13:7;i<n;i++){
   const x=24+(i*63%121),y=(i%2?-1:1)*(8+(i*13%27)),
         r=(i%3?.68:1.15);
   g.globalAlpha=.46+(i%3)*.19;g.fillStyle=(i%3===0?color[3]:color[2]);
   g.beginPath();g.moveTo(x+2.7*r,y-.28*r);g.lineTo(x,y-1.25*r);
   g.lineTo(x-4.9*r,y+1.35*r);g.lineTo(x-1.15*r,y+1.08*r);g.closePath();g.fill();
  }
 });
}

function drawV6Slash(){
 if(P.atk<=0||mode!=='play')return;
 const power=atkPow,hot=power>=.35,life=clamp(1-P.atk/P.atkDur,0,1);
 const reach=66+power*112,half=(70+power*54)*.5;
 const rise=1-Math.pow(1-life,3),sweep=(P.atkCombo===1?-1:1);
 if(!v6BladePlates)v6BladePlates=[null,null];
 const index=hot?1:0;
 if(!v6BladePlates[index])v6BladePlates[index]=v6BuildBlade(hot);
 ctx.save();
 // Native collision baseline P.x+14, same facing and width as hit rectangle.
 ctx.translate(P.x+14-camX,P.y+17);ctx.scale(P.face,sweep);
 const tail=hot?.31:.23;
 // Keep tip aligned on the game's reach even at the opening frame. Height
 // stays within the collision band; taper and vertical sweep imply speed.
 ctx.globalAlpha=clamp(1-life/(hot?1.0:.94),0,1)*clamp((life+.035)*13,0,1);
 const h=half*(.90+rise*.13),dy=half*(-.25+rise*tail);
 ctx.globalAlpha*=.59;ctx.drawImage(v6BladePlates[index],0,dy-h,reach,h*2);cut9(life,reach,half,hot);
 ctx.restore();
}

function drawV5Enemy(e,t){
 if(!stoneCreatures.naturalWidth)return false;
 const k=e.type,s=e.state,idx=poseIndex[k],boss=k==='boss',a=e.t,dir=boss?e.face:(['charger','crawl'].includes(k)&&['wind','dash'].includes(s)?e.dir:Math.sign(e.vx||P.x-e.x)||1),
 wind=s==='wind'||s==='crouch'||e.wind>0, rush=['dash','dive','charge'].includes(s),beat=Math.sin(5*t),fire=e.kick||0;
 let lit=wind?'#ffdda0':({float:'#ff81dc',diver:'#ff7650',hopper:'#abff8f',splitter:'#64ffd1',mini:'#62ffe3',aegis:'#ffce54',turret:'#c796ff',spitter:'#ffac50'})[k]||'#ff7848';
 const disk=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
 const pivot=(x,y,r)=>{disk(x,y,r+1,'#180f23');disk(x,y,r,'#ab7153');disk(x,y,r*.56,lit)};
 function plate(x,y,u,v,w){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x));const l=Math.hypot(u-x,v-y);
 facet([[-2,0],[1,-w],[l*.64,-w*.76],[l+1,0],[l*.55,w],[0,w*.7]],'#211b30');
 facet([[0,0],[2,-w*.84],[l*.6,-w*.62],[l,0]],'#966653');
 facet([[0,0],[l,0],[l*.55,w*.7]],'#533c51');line9(2,-w*.77,l*.64,-w*.55,1.2,'#f4c591');ctx.restore()}
 function body(x,y,r,ang=0){ctx.save();ctx.translate(x,y);ctx.rotate(ang);if(typeof enemy12!=='undefined'&&enemy12.naturalWidth&&unit12[idx]){
 const c=unit12[idx],scale=(boss?2.02:1.88)*r/Math.max(c[2],c[3]);
 ctx.drawImage(enemy12,...c,-c[2]*scale/2,-c[3]*scale/2,c[2]*scale,c[3]*scale)
 }else ctx.drawImage(stoneCreatures,0,idx*288,96,96,-r,-r,2*r,2*r);ctx.restore()}
 function eye(x,y,r){halo8(x,y,r*4,lit+'99');facet([[x-r,y],[x,y-r*.75],[x+r,y],[x,y+r*.75]],lit);disk(x,y,r*.34,'#fffdeb')}
 ctx.save();ctx.scale(dir,1);ctx.lineJoin='round';
 if(k==='crawl'||k==='charger'){
 const big=k==='charger',w=big?1.22:1,lift=s==='tired'?6:wind?3:0;ctx.scale(w,w);
 for(let j=0;j<4;j++){const m=j%2?1:-1,b=j<2?1:-1,p=(e.x*.133)+j*Math.PI*.5,run=e.vx?1:0;
 let x=b*(15+m*5)+Math.sin(p)*run*7,y=17-Math.max(0,Math.cos(p))*run*9;
 plate(b*5,2,b*16+m*4,lift-3,4);plate(b*16+m*4,lift-3,x,y,3);pivot(b*16+m*4,lift-3,2)}
 body(0,lift-3,24,wind?.16:rush?-.14:.04*beat);
 if(big){for(let j=0;j<3;j++)plate(-13+j*8,-7,-24+j*8,-19-(wind?7:1)-j,4);
 plate(8,0,rush?35:26,wind?7:-7,6)}
 else for(let m of [-1,1]){let y=m*(wind?12:rush?2:6+beat);plate(10,m*3,20,y,4);plate(20,y,26,m*(rush?0:3),2)}
 eye(11,lift-6,4);
 }else if(k==='float'||k==='diver'){
 const dive=k==='diver',fold=s==='dive'?1:s==='recover'?.6:0;
 if(s==='dive')ctx.rotate(Math.atan2(e.vy,Math.abs(e.vx))-.35);
 for(let m of [-1,1]){ctx.save();ctx.scale(m,1);
 if(dive){ctx.rotate(wind?-1:fold*1.06+.36*Math.sin(10*t));plate(4,0,22,-14,5);
 for(let j=0;j<4;j++)plate(17,-10+j*2,40-j*4,-18+j*8,3)}
 else for(let j=0;j<3;j++){let b=t*3+j*2.094+(wind?2:0),x=17+9*Math.cos(b)+(wind?6:0),y=17*Math.sin(b);plate(x-3,y-6,x+4,y+6,4);eye(x,y,2)}
 ctx.restore()}
 body(-fire*14,beat*2,26,dive?.08*beat:0);eye(3,1,wind?6:3);if(dive)plate(2,5,wind?18:10,22,4)
 }else if(k==='hopper'){
 let dy=s==='air'?clamp(e.vy/70,-9,9):0;
 for(let m of [-1,1]){const jx=m*(s==='crouch'?24:17),jy=s==='air'?-7:wind?6:0,fy=s==='air'?17-dy:17;
 plate(0,2,jx,jy,6);plate(jx,jy,m*9,fy,3);pivot(jx,jy,3);plate(m*9,fy,m*19,fy-1,2)}
 body(0,wind?4:-3,22,dy*.035);eye(5,wind?3:-6,3);
 }else if(k==='turret'||k==='spitter'){
 const arc=k==='spitter';body(0,2,28);let ang=arc?-1.12:Math.atan2(P.y-e.y,Math.abs(P.x-e.x));ctx.rotate(ang);
 if(arc){for(let m of [-1,1]){let y=m*(wind?15:6+beat);plate(0,0,18,y,7);plate(18,y,29,y*.64,3)}eye(17,0,wind?8:4)}
 else{let x=25-fire*38;plate(-4,0,x,0,7);for(let j of [-1,1])plate(4,j*7,x+6,j*(wind?10:5),3);pivot(0,0,6);eye(x,0,5)}
 }else if(k==='splitter'||k==='mini'){
 if(k==='mini'){body(0,0,12,e.x*.12);eye(0,0,3)}
 else{for(let m of [-1,1]){let x=m*(8+(wind?6:2*Math.sin(t*6)));body(x,0,17,m*.24);eye(x,-1,3);plate(x,7,x*1.4,18,3)}line9(0,-11,0,12,2,lit)}
 }else if(k==='aegis'){
 body(0,0,28);eye(0,0,5);
 if(e.armor)for(let j=0;j<3;j++){ctx.save();ctx.rotate(t*2.6+j*2.094+(wind?1-e.wind:0));let r=wind?30:23;plate(r,-14,r,14,6);pivot(r,0,3);ctx.restore()}
 }else if(boss){
 const dt=e.stateT,up=s==='slamWind'?clamp(dt/.55,0,1):s==='slamAir'?clamp((440-e.vy)/480,0,1):s==='roar'?1:0,rest=v7BossExposed(e)||s==='sleep';
 for(let m of [-1,1]){let p=m*Math.sin(e.x*.066),x=m*17+p*8,y=35-(s==='stalk'?Math.max(0,p)*12:0);plate(m*9,6,x,y,10);plate(x,y,x+13,y,5)}
 body(0,rest?6:-4,54,rush?.22:rest?.16:0);
 for(let m of [-1,1]){let punch=m===1&&(s==='charge'||s==='shootWind'),x=punch?53:m*(43+7*up),y=punch?-4:rest?27:15+beat*5-78*up;
 plate(m*19,-13,m*37,-4-26*up,13);plate(m*37,-4-26*up,x,y,11);pivot(m*37,-4-26*up,6);propTo(ctx,1,x-15,y-15,30,30);eye(x,y,wind?7:4)}
 }
 ctx.restore();return true
}
function placeProp(i,x,y,h,flip=1,angle=0){
 if(!foregroundArt.complete||!foregroundArt.naturalWidth)return;
 const c=propCells[i],w=h*c[2]/c[3];
 if(x+w*.5< -12||x-w*.5>W+12||y-h>H+110||y< -110)return;
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);if(angle)ctx.rotate(angle);
 ctx.drawImage(foregroundArt,c[0],c[1],c[2],c[3],-w/2,-h,w,h);
 ctx.restore();
}
const setDressing=[];
function gatherProps(){
 for(const s of solids){
  if(s.w<142||s.y<220)continue;
  for(let k=1;k<Math.min(12,Math.floor(s.w/130)+1);k++){
   const n=Math.round(s.x/17+k*11),x=s.x+k*s.w/(Math.min(12,Math.floor(s.w/130)+1));
   if(x<500||Math.abs(x-260)<73||spikes.some(h=>x>h.x-38&&x<h.x+h.w+38&&Math.abs(s.y-h.y)<42)||pads.some(p=>Math.abs(p.x-x)<90)||checkpoints.some(b=>Math.abs(b.x-x)<55))continue;
   setDressing.push([x,s.y+3,3+Math.floor(lrnd(n,22)*3),24+30*lrnd(n,8),n]);
  }
 }
}
function drawV5Dress(t){
 if(!setDressing.length)gatherProps();
 for(const [wx,y,i,h,n] of setDressing){if(!viewNear(wx,0,100))continue;
  const x=wx-camX,near=clamp(1-Math.hypot(P.x+17-wx,P.y+28-y)/114,0,1);
  ctx.globalAlpha=i===4?.83:.91;
  placeProp(i,x,y,h,n%2?1:-1,i===4&&!gustReduced?(Math.sin(t*2.4+n)*.10+(P.x+17-wx)*near*.003):0);
  if(i===3){ctx.fillStyle='#ffd39e';ctx.globalAlpha=.45+near*.45;ctx.fillRect(x-1,y-h*.55,2,3)}
 }ctx.globalAlpha=1;
}
function drawV5Foreground(t){
 if(!foregroundArt.complete||!foregroundArt.naturalWidth)return;
 const p=P.x-camX+17,py=P.y+17;
 const focus=[];
 for(const e of enemies)if(e.alive&&(e.armor||e.type==='boss')&&viewNear(e.x,e.w,240))focus.push(e.x+e.w/2-camX);
 for(const z of chargeSeals)if(z.alive&&viewNear(z.x,z.w,220))focus.push(z.x+z.w/2-camX);
 if(viewNear(phase.x,phase.w,220))focus.push(phase.x+phase.w/2-camX);
 for(const s of spikes)if(p>s.x-camX-165&&p<s.x+s.w-camX+165)focus.push(clamp(p,s.x-camX,s.x+s.w-camX));
 const readable=(x,range)=>{
  let f=1;for(const c of focus)f=Math.min(f,.12+.88*clamp((Math.abs(x-c)-range*.36)/range,0,1));return f
 };
 // Farther foreground: long rock/copper silhouettes clearly drift in front of the play plane.
 tiles(gustReduced?1.06:1.32,721,310,(i,x)=>{
  const k=lrnd(i,101),d=Math.abs(x-p), y=H+65;
  ctx.globalAlpha=(d<150&&py>H-215?.21+.47*d/150:.73)*readable(x-29,165);
  placeProp(k>.53?0:2,x-29,y,190+k*118,i%2?1:-1);
 });
 // Lens-near hanging chain roots and massive cropped crystals, strongest at the edges.
 tiles(gustReduced?1.09:1.68,754,300,(i,x)=>{
  const k=lrnd(i,104),a=x+40,d=Math.abs(a-p);
  let op=.87;if(d<173)op=(py<176?.17:.59)+.25*d/173;
  ctx.globalAlpha=op*readable(a,125);placeProp(1,a,122+k*93,230+k*115,i%2?1:-1,gustReduced?0:Math.sin(i+t*1.24)*.038);
  if(k>.43){const b=x+354,dd=Math.abs(b-p);
   ctx.globalAlpha=(dd<170&&py>H-176?.18+.56*dd/170:.91)*readable(b,143);
   placeProp(2,b,H+76,152+k*79,i%2?-1:1,0)}
 });
 ctx.globalAlpha=1;
}

const groundPaint=new Image();groundPaint.src="assets/groundPaint-1.webp";
const interactivePaint=new Image();interactivePaint.src="assets/interactivePaint-1.webp";
const devicesCells=[[24,150,338,147],[448,59,256,258],[801,28,315,309],[127,392,110,352],[326,541,490,104],[820,507,304,159]]
;
const groundTiles=new WeakMap();
const assetLoaded=im=>im.complete&&im.naturalWidth>0&&im.naturalHeight>0;
function propTo(g,id,x,y,w,h){
 if(!assetLoaded(interactivePaint)||!devicesCells[id]||w<.3||h<.3)return false;
 const c=devicesCells[id];g.drawImage(interactivePaint,c[0],c[1],c[2],c[3],x,y,w,h);
 return true;
}
function drawV5Terrain(s,crumb=false,shift=0){
 const x=s.x-camX+shift;
 if(!viewNear(s.x,s.w,42))return true;
 const w=s.w,h=s.h;
 if(s.w<=70&&s.h>=180&&solids.includes(s)&&city13.naturalWidth){
 const y=s.y;
 if(s.x===4360){
  for(let off of [12,58]){chainLine(x+off,-90,x+off,y+4);mechanism(2,x+off-8,y-6,16,16)}
  mechanism(0,x-6,y+h-7,w+12,15)
 }
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.fillStyle='#241d34';ctx.fillRect(x,y,w,h);
 for(let j=0;j<4;j++)ctx.drawImage(city13,64,186,82,215,x,y+76*j,w,78);
 for(let j=0;j<4;j++){
 const top=y+j*76;
 ctx.drawImage(paint12,195,736,89,42,x,top,w,12);
 line9(x+1,top+3,x+w-1,top+3,1,'#ffc589ae')
 }
 const band=ctx.createLinearGradient(x,0,x+w,0);
 band.addColorStop(0,'#8dffff89');band.addColorStop(.1,'#5179b52c');band.addColorStop(.7,'#170b1e33');band.addColorStop(1,'#0f071e93');
 ctx.fillStyle=band;ctx.fillRect(x,y,w,h);ctx.restore();return true}
 if(s===dropPlat&&propTo(ctx,4,x,s.y,w,h+3))return true;
 if(!crumb&&paint12.naturalWidth&&w>70&&h>15&&h<135&&s!==dropPlat){
 const row=h>46?Math.max(96,h+5):h+4;
 const n=Math.max(1,Math.round(w/(h>46?370:182)));
 for(let j=0;j<n;j++){
 let l=x+w*j/n,u=w/n+.45;
 if(l>W+10||l+u<-10)continue;
 ctx.drawImage(paint12,22,736,722,h>46?161:78,l,s.y-2,u,row)
 }
 let g=ctx.createLinearGradient(0,s.y,0,s.y+row);g.addColorStop(0,'#12112a00');g.addColorStop(1,'#090727b5');ctx.fillStyle=g;ctx.fillRect(x,s.y,w,row);
 line9(x,s.y+1,x+w,s.y+1,1.35,'#a1faf5ad');return true}
 if(!assetLoaded(groundPaint))return false;
 let tile=groundTiles.get(s);
 const type=crumb?5:zoneAt(s.x+w*.4);
 if(!tile||tile.w!==w||tile.h!==h||tile.type!==type){
  const cw=groundPaint.naturalWidth/2,ch=groundPaint.naturalHeight/3;
  const tx=(type%2)*cw,ty=Math.floor(type/2)*ch;
  const canvas=spanLayer(Math.ceil(w+4),Math.ceil(h+5),g=>{
   const X=2,Y=2;
   g.save();g.beginPath();g.moveTo(X,Y);g.lineTo(X+w,Y);g.lineTo(X+w,Y+h*.7);
   g.lineTo(X+w-Math.min(w*.13,h*.18),Y+h);g.lineTo(X+Math.min(w*.08,h*.1),Y+h);g.lineTo(X,Y+h*.83);g.closePath();g.clip();
   const faceW=h<=26?132:h>180?Math.max(40,w):229;
   for(let j=0,xx=0;xx<w;xx+=faceW,j++){
    if(j%2){g.save();g.translate(X+xx+faceW,Y);g.scale(-1,1);
     g.drawImage(groundPaint,tx+2,ty+2,cw-4,ch-4,0,0,faceW+.5,h);g.restore()}
    else g.drawImage(groundPaint,tx+2,ty+2,cw-4,ch-4,X+xx,Y,faceW+.5,h);
   }
   g.fillStyle='#14152240';g.fillRect(X,Y+Math.max(4,h*.37),w,h*.66);
   g.restore();
   g.fillStyle=crumb?'#e5be78':type===4?'#e2a0a0':type===3?'#a2ddcf':'#b0dce2';
   g.fillRect(X,Y,w,crumb?1.2:1.55);
   g.fillStyle='#10162499';g.fillRect(X,Y+2,w,1.1);
  });tile={c:canvas,w,h,type};groundTiles.set(s,tile);
 }
 ctx.drawImage(tile.c,x-2,s.y-2);
 return true;
}

function drawAtlasSkin(e,t){return drawV5Enemy(e,t)}
// Little Void: one material language for targets the normal blade cannot cut.
// A separate closed padlock is reserved for the boss while BOTH seals protect it.
const V7_CHARGE_CUT=.35;
const V7_CORE_LEFT=[[-3,-11],[-9,-10],[-13,-5],[-14,4],[-8,10],[-3,11],[-7,2]];
const V7_CORE_RIGHT=[[3,-11],[9,-10],[13,-5],[14,4],[8,10],[3,11],[7,2]];
const V7_CORE_SLIT=[[0,-9],[4,-2],[2,2],[0,9],[-4,2],[-2,-2]];
const v7BossExposed=e=>e.state==='tired'||e.state==='stunned'||e.state==='slamLand'||e.state==='recover';
function v7EnemyChargeState(e){
 if(!e.alive)return 0;
 if(e.type!=='boss')return e.armor?1:0;
 if(e.state==='sealed')return 3;
 return v7BossExposed(e)?0:2;
}
function v7Poly(g,pts,fill,stroke='',width=1){
 g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
 for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
 g.closePath();if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.lineJoin='round';g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
function v7Asset(id,x,y,w,h){
 return typeof v7Paint==='function'&&!!v7Paint(id,x,y,w,h,ctx);
}
function drawV7ChargeCore(x,y,r,t,pulse=0){
 halo8(x,y,r*1.9,'#39faff63');icon14(2,x,y,r*(2.4+.12*Math.sin(t*4)))}
function drawV7Seal(seal,t,boss){
 const x=seal.x-camX,w=seal.w,h=seal.h,y=seal.y,cx=x+w/2,cy=y+h/2;
 const onScreen=x+w>-55&&x<W+55;
 if(seal.boss&&boss){
  const bx=boss.x+boss.w/2-camX,by=boss.y+boss.h/2;
  if(Math.max(cx,bx)>-15&&Math.min(cx,bx)<W+15){
   ctx.save();ctx.strokeStyle='#e3c17aba';ctx.lineWidth=1.4;ctx.setLineDash([6,9]);
   ctx.lineDashOffset=(cx<bx?-1:1)*t*32;ctx.beginPath();ctx.moveTo(bx,by);
   ctx.lineTo((cx+bx)*.5,Math.min(cy,by)-9);ctx.lineTo(cx,cy);ctx.stroke();ctx.restore();
  }
 }
 if(!onScreen)return;
 const near=Math.abs(P.x+17-(seal.x+w/2))<260?1:0;
 ctx.save();
 // Metal frame for tall WALL variants. The active latch never stretches with height.
 const tallPainted=seal.gate&&v7Asset('seal',x-1,y-1,w+2,h+2);
 if(seal.gate&&!tallPainted){
  ctx.fillStyle='#131f2a';rr(x,y,w,h,6);ctx.fill();
  ctx.lineWidth=2;ctx.strokeStyle='#a5764d';rr(x,y,w,h,6);ctx.stroke();
  ctx.fillStyle='#46535c';ctx.fillRect(x+4,y+10,3,h-20);ctx.fillRect(x+w-7,y+10,3,h-20);
  ctx.fillStyle='#285761';ctx.fillRect(cx-2,y+10,4,h-20);
  ctx.strokeStyle='#76604c';ctx.lineWidth=1;ctx.beginPath();
  for(let yy=y+22;yy<y+h-12;yy+=21){ctx.moveTo(x+5,yy);ctx.lineTo(cx,yy+5);ctx.lineTo(x+w-5,yy)}
  ctx.stroke();
  for(const cap of[y+2,y+h-12]){
   ctx.fillStyle='#543a2c';rr(x-2,cap,w+4,10,3);ctx.fill();
   ctx.strokeStyle='#d2a172';ctx.lineWidth=1.2;rr(x-2,cap,w+4,10,3);ctx.stroke();
  }
 }
 const plateW=w+8,plateH=seal.gate?54:h+4;
 const platePainted=tallPainted||(!seal.gate&&v7Asset('keystone',cx-plateW/2,cy-plateH/2,plateW,plateH))||v7Asset('seal',cx-plateW/2,cy-plateH/2,plateW,plateH);
 if(!platePainted){
  ctx.fillStyle='#1c2935';rr(cx-plateW*.45,cy-plateH*.43,plateW*.90,plateH*.86,7);ctx.fill();
  ctx.strokeStyle='#b99063';ctx.lineWidth=2;rr(cx-plateW*.45,cy-plateH*.43,plateW*.90,plateH*.86,7);ctx.stroke();
  ctx.fillStyle='#d9b283';ctx.fillRect(cx-plateW*.43,cy-2,6,4);ctx.fillRect(cx+plateW*.43-6,cy-2,6,4);
 }
 drawV7ChargeCore(cx,cy,Math.min(18,w*.37),t,near);
 ctx.restore();
}
function drawV7EnemyChargeCue(e,t){
 const n=v7EnemyChargeState(e);if(!n)return;
 const d=e.face||-1,near=Math.abs(P.x-e.x)<220?1:0;
 ctx.save();
 if(n===3){
  // This is NOT the split core. It says hit the linked objects, as no
  // sword (or reflect) does damage through this sealed boss state.
  if(!v7Asset('bossArmor',-49,-34,98,81)){
   ctx.strokeStyle='rgba(190,163,117,.78)';ctx.lineWidth=2.6;
   ctx.beginPath();ctx.ellipse(0,4,48,46,0,0,6.283);ctx.stroke();
   ctx.strokeStyle='rgba(81,121,122,.68)';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.ellipse(0,4,43,41,0,0,6.283);ctx.stroke();
  }
  ctx.translate(0,9);
  icon14(1,0,-5,45);
  const remaining=chargeSeals.reduce((n,s)=>n+(s.boss&&s.alive?1:0),0);
  for(let i=0;i<2;i++){ctx.fillStyle=i<remaining?'#f2d3a0':'#352b25';ctx.fillRect(-11+i*13,18,9,3)}
 }else{
  // For the boss only, this mark rides the actual protecting side of the body.
  const x=n===2?d*41:0,y=n===2?9:12,w=n===2?32:43,h=n===2?49:32;
  if(!v7Asset('shield',x-w/2,y-h/2,w,h)){
   ctx.save();ctx.translate(x,y);
   ctx.scale(w/32,h/33);
   v7Poly(ctx,[[-14,-11],[-8,-16],[8,-16],[14,-11],[12,6],[0,15],[-12,6]],'#26303b','#c79565',1.3);
   ctx.restore();
  }
  drawV7ChargeCore(x,y,n===2?12.5:14.7,t,near);
 }
 ctx.restore();
}
function v7ChargeNearby(){if(dojo)return lesson===3&&block161.alive;
 const px=P.x+17,py=P.y+17;
 for(const s of chargeSeals)if(s.alive&&Math.abs(px-s.x-s.w*.5)<144&&py>s.y-48&&py<s.y+s.h+42)return true;
 for(const e of enemies){
  if(!e.alive||Math.abs(P.x-e.x)>145||Math.abs(py-e.y-e.h*.5)>92)continue;
  const n=v7EnemyChargeState(e);
  if(n===1||(n===2&&Math.sign(P.x-e.x)===e.face))return true;
 }
 return false;
}
function updateV7ChargeBadge(a,on){
 const state=on?(atkCharge>=V7_CHARGE_CUT?'ready':'holding'):
  mode==='play'&&!paused&&v7ChargeNearby()?'hint':'off';
 if(updateV7ChargeBadge.last===state)return;
 updateV7ChargeBadge.last=state;a.dataset.chargeCue=state;
 if(!updateV7ChargeBadge.badge&&state!=='off'&&typeof a.appendChild==='function'){
  const el=document.createElement('span');el.setAttribute('aria-hidden','true');
  el.style.cssText='position:absolute;top:-7px;right:-7px;width:25px;height:25px;padding:1px;border-radius:8px;background:#0e1725;border:1px solid #be905e;pointer-events:none;display:none;z-index:2;box-sizing:border-box';
  const poly=(pts,id)=>'<polygon class="'+id+'" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>';
  el.innerHTML='<svg width="100%" height="100%" viewBox="-16 -16 32 32" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible;filter:none;color:inherit">'+
   '<g fill="#ad7138" stroke="#fff0ba" stroke-width="1.25" stroke-linejoin="round">'+poly(V7_CORE_LEFT,'lv7-jaw')+poly(V7_CORE_RIGHT,'lv7-jaw')+
   '</g><g fill="currentColor" stroke="currentColor" stroke-width="1">'+poly(V7_CORE_SLIT,'lv7-core')+'</g></svg>';
  a.appendChild(el);updateV7ChargeBadge.badge=el;
 }
 const badge=updateV7ChargeBadge.badge;
 if(!badge)return;
 badge.style.display=state==='off'?'none':'block';
 badge.style.color=state==='ready'?'#e2ffff':state==='holding'?'#5e8497':'#65e0e5';
 badge.style.borderColor=state==='ready'?'#caffff':state==='holding'?'#8d674b':'#be905e';
 badge.style.boxShadow=state==='ready'?'0 0 0 2px #88e4df65, 0 0 8px #71e1dba0':'none';
}

function drawPhasePanels(t){
 const x=phase.x-camX,y=phase.y;if(x<-100||x>W+100)return;
 const w=phase.w,h=phase.h;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(113,171,189,.0)');g.addColorStop(.48,'rgba(149,222,221,.2)');g.addColorStop(1,'rgba(113,171,189,.0)');
 ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.lineWidth=1.1;ctx.strokeStyle='#a9d5e1b5';
 for(let j=0;j<5;j++){const y2=y+((t*26+j*h/5)%h);ctx.beginPath();ctx.moveTo(x,y2-5);ctx.lineTo(x+w*.5,y2+6);ctx.lineTo(x+w,y2-5);ctx.stroke()}
 ctx.restore();
}
function polishedHudIcons(){
 const stroke='fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"';
 const jump='<path fill="currentColor" fill-opacity=".32" d="M2 13Q8 8 12 2Q16 8 22 13L15 11L12 18L9 11Z M5 17Q12 25 19 17"/>';
 const dash='<path fill="currentColor" fill-opacity=".32" d="M10 3L22 12L10 21L14 12Z M2 6L10 12L2 18L5 12Z"/>';
 const blade='<path fill="currentColor" fill-opacity=".32" d="M6 14Q15 10 22 2Q20 13 10 18Z M3 12Q5 18 12 21 M2 22L7 17 M11 14L18 9"/>';
 const pause='<path d="M9 6v12m6-12v12" stroke-width="2.4"/>';
 const play='<path d="m9 5 10 7-10 7z"/>';
 const get=(a)=>'<svg viewBox="0 0 24 24" '+stroke+' aria-hidden="true">'+a+'</svg>';
 for(const [id,icon] of [['btnJump',jump],['btnDash',dash],['btnAtk',blade]]){const el=document.getElementById(id),v=el.querySelector('svg');if(v)v.outerHTML=get(icon)}
 const el=document.getElementById('pauseBtn');el.innerHTML=get(pause);
 return (active)=>el.innerHTML=get(active?play:pause);
}
const setPolishPauseIcon=polishedHudIcons();

const _solidCache=new WeakMap();
function drawSolid(s){drawPolishedSolid(s)}
function teeth13(s,box=null){
 const x=s.x-camX,base=s.y+s.h;
 if(!box&&(x>W+48||x+s.w<-48))return false;
 const clock=age13('tide'),wave=s.tide&&clock>=0?(clock+s.tide)%4.5:0;
 const shut=s===spikes[0]?plate15():ease13((wave-1.45)/.36)-ease13((wave-4)/.5);
 const warning=wave>3.43&&wave<4.15;
 const n=s.rockTop?2:Math.max(3,Math.round(s.w/22.5)),step=s.w/n,deep=base>=530;
 const tone=warning?'#ffae52':shut>.96?'#76ffe5':'#ff6342';
 if(!box){
  ctx.save();
  if(deep){
   let fog=ctx.createLinearGradient(0,base-59,0,base);
   fog.addColorStop(0,'#dd493000');fog.addColorStop(.64,'#cf342423');fog.addColorStop(1,'#401221cd');
   ctx.fillStyle=fog;ctx.fillRect(x,base-59,s.w,60);
  }
  ctx.fillStyle='#120e21';ctx.fillRect(x,base-4,s.w,7);
  for(let j=0;j<n;j++){
   const l=x+j*step,u=l+step*.5;
   penumbra12(u,base,step*.85,6,.86);
   if(paint12.naturalWidth)ctx.drawImage(paint12,102+(j%4)*89,771,85,58,l,base-2,step+.1,deep?8:10);
   if(deep&&v7Loaded(0))ctx.drawImage(v7Atlases[0],51,545,104,145,l,base-13-(j%3)*2,step+1,19);
  }
  ctx.save();ctx.beginPath();ctx.rect(x,base-s.h-6,s.w,s.h+4);ctx.clip()
 }
 for(let j=0;j<n;j++){
  const l=x+j*step,u=l+step*.5;
  const w=step*.49,dir=(j%2?1:-1),tip=u+w*dir*(deep?.56:.36);
  const H=s.h*(n===2?(j?.88:1):j%4===1?1:j%4===2?.73:j%4===3?.92:.81);
  const v=base-H+shut*(s.h+2),h=base-2-v;
  if(h<=0)continue;
  // Width and curvature of the exposed cutting edge at each cross section.
  const bands=[[0,0,0],[.29,-.02,.235],[.56,-.24,.47],[.81,-.09,.72],[1,0,1]];
  let xl=tip,xr=tip,yt=v;
  if(!box){ctx.save();ctx.beginPath();ctx.moveTo(tip,v)}
  const back=[];
  for(let k=1;k<bands.length;k++){
   const [z,offset,span]=bands[k],mid=u+(tip-u)*(1-z)**2+dir*w*offset,lo=mid-w*span,hi=mid+w*span,bot=v+H*z;
   if(box){
    const start=Math.max(yt,box.y),end=Math.min(bot,base-2,box.y+box.h);
    if(end>start){
     const t0=(start-yt)/(bot-yt),t1=(end-yt)/(bot-yt);
     const left=xl+(lo-xl)*(lo<xl?t1:t0),right=xr+(hi-xr)*(hi>xr?t1:t0);
     if(box.x-camX<right&&box.x+box.w-camX>left)return true
    }
   }else{ctx.lineTo(lo,bot);back.push([hi,bot])}
   xl=lo;xr=hi;yt=bot
  }
  if(box)continue;
  for(let k=back.length-1;k>=0;k--)ctx.lineTo(...back[k]);
  ctx.closePath();ctx.clip();ctx.fillStyle='#38182a';ctx.fillRect(l,v,step,H);
  if(v7Loaded(0)){
   ctx.save();ctx.translate(u,v);ctx.scale(dir,1);
   ctx.drawImage(v7Atlases[0],402,421,143,249,-w,0,2*w,H);ctx.restore()
  }
  const metal=ctx.createLinearGradient(u-w,v,u+w,v);
  metal.addColorStop(0,'#1c0c27be');metal.addColorStop(.35,'#63384820');metal.addColorStop(.72,'#db4f1949');metal.addColorStop(1,'#1d0f2b');
  ctx.fillStyle=metal;ctx.fillRect(l,v,step,H);
  ctx.strokeStyle='#ffb772';ctx.lineWidth=1.68;ctx.stroke();
  ctx.beginPath();ctx.moveTo(tip,v);ctx.quadraticCurveTo(u-dir*w*.64,v+H*.42,u,v+H*.71);ctx.lineTo(u-dir*w*.28,v+H*.93);
  ctx.strokeStyle='#ff7229';ctx.lineWidth=1.1;ctx.stroke();ctx.restore();
  halo8(tip,v+3,9,'#ff432561');line9(tip,v,tip-dir*1.65,v+3,.95,'#fff6c4')

 }
 if(!box){
  ctx.restore();
  for(let j=0;j<n;j++){
   const l=x+j*step,u=l+step/2;
   if(v7Loaded(0))ctx.drawImage(v7Atlases[0],33+j%3*79,662,79,36,l,base-5,step+.25,7);
   line9(l,base+1,l+step,base+1,1.6,'#211124');
   if(!deep){
    line9(l+.6,base+2,l+step-1,base+2,.8,'#b8936c');
    if(shut<.92){
     const tipY=base-9+shut*6;
     facet([[l+2,base],[u-5,tipY+5],[u,tipY],[u+5,tipY+5],[l+step-2,base]],'#311f32');
     line9(u-5,tipY+5,u,tipY,1.3,'#e9b16d');line9(u,tipY,u+5,tipY+5,1.1,'#aa744c');
     halo8(u,tipY+4,5,'#ff3724dc')
    }
    line9(u-4,base+2,u+4,base+2,1.4,tone);
    line9(l+1,base-3,l+1,base+5,1.7,'#8a664c');
    ctx.fillStyle='#edcc91';ctx.fillRect(l+.1,base-2,1.6,1.5);
    if(shut>.96||warning)light15(u,base,14,warning?.48+.32*Math.sin(time*21):.41,warning?'255,144,42':'91,248,236')
   }else if(j%2===0){
    const a=(time*.43+j*.382)%1;
    ctx.save();ctx.globalAlpha=.7*Math.sin(Math.PI*a);halo8(u+4*Math.sin(j+a*4),base-6-a*35,3.8,'#ff9554');ctx.restore()
   }
  }
  ctx.restore()
 }
 return false
}
function drawSpikes(s){teeth13(s)}

function groundBelow(){let gy=null; // أقرب سطح تحت فويد فعلًا
 for(const s of colliders()){if(P.x+17>s.x-4&&P.x+17<s.x+s.w+4&&s.y>=P.y+P.h-3)
  if(gy===null||s.y<gy)gy=s.y}
 return gy}
function drawGems(cx,cy,alpha,t,front,live){
 // جواهر مدارية حية: كل واحدة بزاويتها وسرعتها وعمقها؛ الخلفية ورا الجسم والأمامية قدامنا،
 // وتتمايل بتأخر عكس الحركة مع الجري والقفز وتتمدد مع الداش فلا تبان شكلًا ثابتًا ماشيًا مع الجسم
 const lagX=live?clamp(-P.vx*.013,-10,10):0,lagY=live?clamp(-P.vy*.009,-8,8):0;
 const stretch=live&&P.dash>0?1.22:1;
 for(let i=0;i<GEMS.length;i++){const [a0,sp,rx,ry,sz]=GEMS[i];
  const a=a0+t*sp,depth=Math.sin(a); // ‎-1 ورا الجسم تمامًا .. ‎+1 ناحيتنا تمامًا
  if(front?(depth<0):(depth>=0))continue;
  const im=gemSprites[i%gemSprites.length];if(!im.complete||!im.naturalWidth)continue;
  const k=(depth+1)/2,sc=.64+.74*k; // القريبة أكبر وأوضح، البعيدة أصغر وأبهت
  const x=cx+Math.cos(a)*rx*stretch+lagX*(.45+.55*k);
  const y=cy+3+depth*ry+lagY*(.4+.6*k)+Math.sin(t*2.2+i*1.7)*1.6;
  ctx.save();ctx.globalAlpha=alpha*(.72+.28*k);ctx.translate(x,y);ctx.rotate(Math.sin(t*sp+i)*.35+a*.15);
  if(front){ctx.globalAlpha=alpha*.14*k;ctx.fillStyle='#d946ef';ctx.beginPath();ctx.arc(0,0,sz*.95,0,6.29);ctx.fill();ctx.globalAlpha=alpha*(.72+.28*k)}
  ctx.beginPath();ctx.arc(0,0,sz*sc*.46,0,6.29);ctx.clip();ctx.drawImage(im,-sz*sc/2,-sz*sc/2,sz*sc,sz*sc);
  ctx.globalAlpha=alpha*(.16+.3*k);ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(-sz*sc*.16,-sz*sc*.2,Math.max(.8,sz*sc*.05),0,6.29);ctx.fill();ctx.restore()}
 // شظايا بلورية صغيرة جدًا تدور مع الجواهر بعمق أمامي/خلفي
 for(let i=0;i<14;i++){const a=i*2.399+t*(.9+(i%5)*.23),depth=Math.sin(a);
  if(front?(depth<0):(depth>=0))continue;const k=(depth+1)/2,sz=1.4+(i%4)*.7;
  const x=cx+Math.cos(a)*(29+(i%4)*4)*stretch+lagX*k,y=cy+3+depth*(12+(i%3)*3)+lagY*k;
  ctx.save();ctx.globalAlpha=alpha*(.35+.6*k);ctx.translate(x,y);ctx.rotate(a*1.7);
  ctx.fillStyle=i%3?'#c084fc':'#f0abfc';ctx.beginPath();
  ctx.moveTo(0,-sz);ctx.lineTo(sz*.55,0);ctx.lineTo(0,sz);ctx.lineTo(-sz*.55,0);ctx.fill();ctx.restore()}}
// Islam's five gold overlays. Identical crop and scale keep pupils registered;
// the source PNG artwork (including its own transparency) is not redrawn.
const v7GoldEyes=Object.fromEntries(Object.entries({"calm":"assets/gold-1.webp","happy":"assets/gold-2.webp","angry":"assets/gold-3.webp","sad":"assets/gold-4.webp","wow":"assets/gold-5.webp"}).map(([m,src])=>{
 const eye=new Image();eye.src=src;return [m,eye];
}));
function v7EyeEase(t,start,end){
 const u=clamp((t-start)/(end-start),0,1);return u*u*(3-2*u);
}
function v7HeldEyeArt(amount,now,previous){
 const key={laugh:'happy',happy:'happy',sad:'sad',wow:'wow',calm:'calm'};
 // Keep a recent non-focus reaction as we enter the wind-up. In the middle
 // of a held attack the eyes focus; at full charge the star iris reads as ready.
 const reaction=now==='sad'||now==='happy'?key[now]:(key[previous]||'calm');
 if(amount<.25)return [reaction,'angry',v7EyeEase(amount,.095,.25)];
 return ['angry','wow',v7EyeEase(amount,.555,.695)];
}
function v7DrawHeldEyes(cx,cy,ex,ey,alpha,amount){
 const [from,to,p]=v7HeldEyeArt(amount,mood,prevMood);
 const a=v7GoldEyes[from],b=v7GoldEyes[to];
 if(!a?.complete||!b?.complete||!a.naturalWidth||!b.naturalWidth)return 0;
 const holdAlpha=v7EyeEase(amount,.022,.105);
 if(holdAlpha<=0)return 0;
 const w=39.6,h=w*130/244;
 ctx.save();ctx.translate(cx+ex,cy+1+ey);
 // Both images align on the iris centres. Transparent original halos layer
 // naturally, without changing the black body or the shield pieces.
 if(p<.998){ctx.globalAlpha=alpha*holdAlpha*(1-p);ctx.drawImage(a,-w/2,-h/2,w,h);}
 if(p>.002){ctx.globalAlpha=alpha*holdAlpha*p;ctx.drawImage(b,-w/2,-h/2,w,h);}
 ctx.restore();
 return holdAlpha;
}

function drawEyes(cx,cy,ex,ey,bl,alpha,t,live){
 if(live&&atkCharging&&mode==='play'){
  const gold=v7DrawHeldEyes(cx,cy,ex,ey,alpha,atkCharge);if(gold>.1)drawMouth162(ctx,'angry',cx+ex*.72,cy+9.8+ey*.4,t,alpha*gold);
  if(gold>=.998)return;
  alpha*=1-gold;
 }
 // تنقّل سلس جدًا بين التعبيرات: تلاشي ناعم + تغيّر حجم تدريجي + انضغاطة خفيفة في المنتصف
 // فتبان العين نفسها بتتغير، بلا frame باين بين عين وعين
 const key=m=>m==='laugh'?'happy':m;
 const dims=m=>{const im=eyeSprites[key(m)];const ew=m==='wow'?32:30;
  return[ew,im&&im.naturalWidth?ew*im.naturalHeight/im.naturalWidth:14]};
 const f=live?moodFade:1,sm=f*f*(3-2*f); // smoothstep
 const drawOne=(m,a,ew,eh,sq)=>{const im=eyeSprites[key(m)];
  if(!im||!im.complete||!im.naturalWidth||a<=0.003)return;
  ctx.save();ctx.translate(cx+ex,cy+1+ey);
  ctx.scale(1,Math.max(.1,sq)*(m==='calm'||m==='wow'?Math.max(.08,bl):1));
  ctx.globalAlpha=alpha*a;ctx.drawImage(im,-ew/2,-eh/2,ew,eh);ctx.restore()};
 if(live&&f<1){const[aw,ah]=dims(prevMood),[bw,bh]=dims(mood);
  const ew=lerp(aw,bw,sm),eh=lerp(ah,bh,sm),sq=1-.22*Math.sin(Math.PI*f);
  drawOne(prevMood,1-sm,ew,eh,sq);drawOne(mood,sm,ew,eh,sq)}
 else{const[ew,eh]=dims(live?mood:'calm');drawOne(live?mood:'calm',1,ew,eh,1)}
 if(live&&mood==='sad'&&f>.5){ctx.save();ctx.globalAlpha=(f-.5)*2;ctx.fillStyle='rgba(165,243,252,.95)';
  ctx.beginPath();ctx.ellipse(cx-8+ex,cy+9+((t*24)%8),1.7,2.7,0,0,6.29);ctx.fill();ctx.restore()}
 if(live&&!atkCharging&&(mood==='happy'||mood==='laugh'||mood==='wow'||mood==='sad')&&f>.5){
  ctx.save();ctx.globalAlpha=alpha;drawMouth162(ctx,mood,cx+ex*.76,cy+9.6+ey*.47,t,(f-.5)*2);ctx.restore()}}

function drawShieldCrystals(cx,cy,alpha,t,front){
 // 3 كريستالات حماية صغيرين خالص بيتوهجوا ويلفوا حوالين جسم Void: كل واحدة محاولة
 // اللي وراه تختفي الناحية التانية أبهت، واللي ناحيتنا ظاهرة قدام الجسم بلمعة
 for(let i=0;i<shieldCrystals;i++){const a=t*2.55+i*2.094,depth=Math.sin(a);
  if(front?(depth<0):(depth>=0))continue;
  const k=(depth+1)/2,x=cx+Math.cos(a)*42,y=cy+2+depth*22+Math.sin(t*3.1+i*2.1)*1.1; // مدار حوالين الجسم لا ينزل تحت رجليه
  const sz=6.3+2.7*k+Math.sin(t*4.4+i*2.4)*.48; // صغيرين خالص، نبضة توهج هادية
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(a)*.5+Math.cos(t*2+i)*.22);
  if(v7Loaded(3)){ctx.globalAlpha=alpha*(.57+.43*k);v7Glow(0,0,sz*3.1,.62*k,'teal');if(v7Paint('orbitalGem',-sz*.91,-sz*1.6,sz*1.82,sz*3.2)){ctx.restore();continue}}
  ctx.globalCompositeOperation='lighter';
  const gl=ctx.createRadialGradient(0,0,0,0,0,sz*3.1);
  gl.addColorStop(0,`rgba(165,243,252,${.5*alpha*(.45+.55*k)})`);
  gl.addColorStop(.45,`rgba(103,232,249,${.2*alpha*k})`);gl.addColorStop(1,'rgba(103,232,249,0)');
  ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,sz*3.1,0,6.29);ctx.fill();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=alpha*(.55+.45*k);
  const cg=ctx.createLinearGradient(0,-sz*1.5,0,sz*1.5);
  cg.addColorStop(0,'#ffffff');cg.addColorStop(.38,'#a5f3fc');cg.addColorStop(.72,'#22d3ee');cg.addColorStop(1,'#155e75');
  ctx.fillStyle=cg;ctx.beginPath(); // كريستالة مدببة بوجوه
  ctx.moveTo(0,-sz*1.55);ctx.lineTo(sz*.72,-sz*.25);ctx.lineTo(sz*.42,sz*1.25);ctx.lineTo(0,sz*1.55);
  ctx.lineTo(-sz*.42,sz*1.25);ctx.lineTo(-sz*.72,-sz*.25);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(224,242,254,.95)';ctx.lineWidth=.9;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=.7;ctx.beginPath();
  ctx.moveTo(0,-sz*1.55);ctx.lineTo(0,sz*1.55);ctx.moveTo(-sz*.72,-sz*.25);ctx.lineTo(sz*.72,-sz*.25);ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-sz*.2,-sz*.62,sz*.2,0,6.29);ctx.fill();
  if(front&&k>.72){ctx.strokeStyle=`rgba(224,242,254,${.65*alpha*Math.abs(Math.sin(t*3.7+i*2))})`; // لمعة نجمة
   ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sz*.5,-sz*1.9);ctx.lineTo(sz*.5,-sz*1.15);
   ctx.moveTo(sz*.12,-sz*1.52);ctx.lineTo(sz*.88,-sz*1.52);ctx.stroke()}
  ctx.restore()}
 if(front&&shieldInvuln>0){ctx.save(); // فقاعة حماية لحظية بعد الخبطة باينة بهدوء
  ctx.globalAlpha=alpha*Math.min(.5,shieldInvuln)*(.55+.45*Math.sin(t*13));
  ctx.strokeStyle='#a5f3fc';ctx.lineWidth=1.6;ctx.setLineDash([7,7]);ctx.lineDashOffset=-t*38;
  ctx.beginPath();ctx.ellipse(cx,cy-2,40,31,-.1,0,6.29);ctx.stroke();ctx.setLineDash([]);ctx.restore()}}
function drawRescuePortal(x,y,t,open,seed=0){ // بوابة صغيرة دوّارة: شق بيضاوي جواه نجوم وخطوط تنشفط
 if(open<=0.01)return;const e=open*open*(3-2*open);
 ctx.save();ctx.translate(x,y);ctx.rotate(-.32+Math.sin(t*2.2+seed)*.05);ctx.scale(e,e);
 ctx.globalCompositeOperation='lighter';
 const gl=ctx.createRadialGradient(0,0,2,0,0,58);
 gl.addColorStop(0,'rgba(165,243,252,.5)');gl.addColorStop(.5,'rgba(124,58,237,.28)');gl.addColorStop(1,'rgba(76,29,149,0)');
 ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,58,0,6.29);ctx.fill();
 ctx.globalCompositeOperation='source-over';
 const bg=ctx.createRadialGradient(0,0,2,0,0,34);
 bg.addColorStop(0,'#010108');bg.addColorStop(.62,'#170b3d');bg.addColorStop(.88,'#3b1478');bg.addColorStop(1,'rgba(59,20,120,0)');
 ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(0,0,35,24,0,0,6.29);ctx.fill();
 ctx.save();ctx.beginPath();ctx.ellipse(0,0,35,24,0,0,6.29);ctx.clip();
 for(let i=0;i<18;i++){const a=t*(2.6+(i%4)*.7)+i*2.399,r=31-((t*26+i*7)%27);
  ctx.fillStyle=i%4?'#e0f2fe':'#fde68a';ctx.globalAlpha=.35+.65*(r/31);
  ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.68,i%5?1.1:1.7,0,6.29);ctx.fill()}
 ctx.globalAlpha=1;ctx.restore();
 for(let ringI=0;ringI<3;ringI++){ctx.strokeStyle=['rgba(224,242,254,.95)','rgba(103,232,249,.8)','rgba(196,181,253,.65)'][ringI];
  ctx.lineWidth=2.4-ringI*.55;ctx.setLineDash([16-ringI*3,7+ringI*3]);ctx.lineDashOffset=t*(ringI%2?-95:120)+seed;
  ctx.beginPath();ctx.ellipse(0,0,35+ringI*5,24+ringI*3.6,0,0,6.29);ctx.stroke()}
 ctx.setLineDash([]);
 ctx.globalAlpha=.76;v7Paint('rescueRim',-45,-34,90,68);ctx.restore()}
function drawVoid(x,y,face,alpha,t,scaleMul=1,live=false){
 if(live){const gy=groundBelow();
  if(gy!==null){const dist=Math.max(0,gy-(P.y+P.h)),k=clamp(1-dist/330,.22,1);
   ctx.save();ctx.translate(x+17,gy+5);ctx.scale(1,.24); // ظل مموّه blur بتدرج شعاعي لا دايرة حادة
   const sg2=ctx.createRadialGradient(0,0,2,0,0,30*k+9);
   sg2.addColorStop(0,`rgba(2,0,10,${.5*k})`);sg2.addColorStop(.55,`rgba(2,0,10,${.28*k})`);sg2.addColorStop(1,'rgba(2,0,10,0)');
   ctx.fillStyle=sg2;ctx.beginPath();ctx.arc(0,0,30*k+9,0,6.29);ctx.fill();ctx.restore();
   ctx.save();ctx.globalAlpha=.13*k;ctx.strokeStyle='#c084fc';ctx.lineWidth=1.4; // أفق حدثه باين خفيف خالص في الظل
   ctx.beginPath();ctx.ellipse(x+17,gy+5,(24*k+7),4.6*k+1.4,-.1,0,6.29);ctx.stroke();ctx.restore()}}
 if(live){motion9();field8(t)}if(live)drawV6Ambient(x+17,y+14);
 const floatY=live?(P.ground?-3.2+Math.sin(t*2.7)*1.1:-1.2):0; // طفو خفيف فوق الأرض
 ctx.save();ctx.globalAlpha=alpha;
 const trem=live&&atkCharging?(Math.random()-.5)*(1+atkCharge*5):0; // ارتجاف غضب أثناء الشحن
 ctx.translate(x+17+trem,y+34+floatY+(live&&atkCharging?(Math.random()-.5)*atkCharge*3:0)); // مرساة عند الرجلين
 let sx=scaleMul,sy=scaleMul,rot=0;
 if(live&&shieldInvuln>0&&!rescue&&Math.floor(t*13)%2===0)alpha*=.62; // وميض حماية لحظية
 if(live&&rescue){const rt=rescue.t;const rs=rt<.58?1-(rt/.58)*.86:rt<.78?.02:.14+((rt-.78)/.42)*.86;sx*=rs;sy*=rs;rot+=(rt<.58?rt*7:-(1.2-rt)*6)} // ينكمش دوّارًا جوّه البوابة ويطلع منها
 if(live){const stretch=clamp(Math.abs(P.vy)/1500,0,.24)*(P.ground?0:1);
  sy*=1+stretch-P.squash*.17;sx*=1-stretch*.55+P.squash*.15;
  rot=clamp(P.vx*.00034,-.17,.17)+(P.atk>0?P.face*(1-P.atk/P.atkDur)*.26:0)+(P.dash>0?P.face*.14:0)}
 ctx.scale(face*sx,sy);ctx.rotate(rot);
 const cx=0,cy=-31; // مركز الجسم
 if(!live)drawGems(cx,cy,alpha,t,false,live);          // جواهر ورا الجسم تختفي الناحية التانية
 if(live)drawShieldCrystals(cx,cy,alpha,t,false); // كريستالات الحماية ورا الجسم
 drawHorizon(cx,cy,alpha,t,false,live&&atkCharging?atkCharge/.7:0); // النصف الخلفي + توهج شحنة دهبي على الحلقة
 if(newVoid.complete&&newVoid.naturalWidth)ctx.drawImage(newVoid,cx-24,cy-24,48,48);
 else if(bodySprite.complete&&bodySprite.naturalWidth)ctx.drawImage(bodySprite,cx-23,cy-25,46,51);
 else{ctx.fillStyle='#12071f';ctx.beginPath();ctx.arc(cx,cy,23,0,6.29);ctx.fill()}
 const ex=live?P.eyeX*face:0,ey=live?P.eyeY:0,bl=live?P.blink:1;
 drawEyes(cx,cy,ex,ey,bl,alpha,t,live);
 drawHorizon(cx,cy,alpha,t,true,live&&atkCharging?atkCharge/.7:0);  // النصف الأمامي + توهج شحنة دهبي على الحلقة
 if(!live)drawGems(cx,cy,alpha,t,true,live);           // جواهر ناحيتنا ظاهرة قدام الجسم
 if(live)drawShieldCrystals(cx,cy,alpha,t,true); // كريستالات الحماية ناحيتنا
 ctx.restore()}
function drawHorizon(cx,cy,alpha,t,front,chargeGlow=0){drawV5Horizon(cx,cy,alpha,t,front,chargeGlow)}

// شق زمكان متعرج: تمزّق غير منتظم جواه سديم ونجوم، لا علامة X صريحة
function drawRiftMark(x,y,t,seed=1,scale=1,alpha=1){
 const rnd=i=>{const v=Math.sin(seed+i*37.7)*43758.5;return v-Math.floor(v)};
 ctx.save();ctx.translate(x,y);ctx.scale(scale*(1+Math.sin(t*2.6+seed)*.05),scale*(1+Math.cos(t*2.2+seed)*.04));
 ctx.globalAlpha=alpha;ctx.lineCap='round';ctx.lineJoin='round';
 if(v7Loaded(3)){v7Glow(0,0,37,.67,'lilac');if(v7Paint('lostRift',-15,-33,30,66)){ctx.restore();return}}
 const glow=ctx.createRadialGradient(0,0,2,0,0,34);
 glow.addColorStop(0,'rgba(124,58,237,.34)');glow.addColorStop(.55,'rgba(30,27,75,.18)');glow.addColorStop(1,'rgba(30,27,75,0)');
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,34,0,6.29);ctx.fill();
 // مضلّع شق واحد: محور متعرج وعرض يفتح في النص ويقفل عند الطرفين بلا انتظام
 const tearPts=(ang,len,wid,ox,oy,k)=>{
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux,pts=[],N=7;
  for(let side=0;side<2;side++)for(let i=0;i<=N;i++){
   const u=side?N-i:i,f=u/N-0.5,along=f*len+(rnd(k+u)-.5)*3.2;
   const bend=Math.sin(f*5.1+seed+k)*2.6+(rnd(k+20+u)-.5)*2.4;
   const w=Math.max(.25,Math.sin((f+.5)*Math.PI))*wid*(0.72+rnd(k+40+u)*.55);
   const off=bend+(side?-w:w);
   pts.push([ox+ux*along+px*off,oy+uy*along+py*off])}
  return pts};
 const pathOf=pts=>{ctx.beginPath();pts.forEach((pt,i)=>ctx[i?'lineTo':'moveTo'](pt[0],pt[1]));ctx.closePath()};
 const drawTear=(ang,len,wid,ox,oy,k)=>{
  const pts=tearPts(ang,len,wid,ox,oy,k);
  // جسم الشق: فراغ كوني غامق
  const g=ctx.createLinearGradient(-len/2,-len/2,len/2,len/2);
  g.addColorStop(0,'#02010a');g.addColorStop(.38,'#150b38');g.addColorStop(.62,'#2b1065');g.addColorStop(1,'#030109');
  pathOf(pts);ctx.fillStyle=g;ctx.fill();
  // جواه: سديم ونجوم ومجرة صغيرة باينة من داخل الشق
  ctx.save();pathOf(pts);ctx.clip();
  for(let i=0;i<4;i++){const nx=(rnd(k+60+i)-.5)*len*.8,ny=(rnd(k+70+i)-.5)*len*.8,nr=6+rnd(k+80+i)*11;
   const ng=ctx.createRadialGradient(nx,ny,0,nx,ny,nr);
   ng.addColorStop(0,i%2?'rgba(103,232,249,.5)':'rgba(167,139,250,.55)');ng.addColorStop(1,'rgba(76,29,149,0)');
   ctx.fillStyle=ng;ctx.beginPath();ctx.arc(nx,ny,nr,0,6.29);ctx.fill()}
  for(let i=0;i<16;i++){const sx=(rnd(k+90+i)-.5)*len*.92,sy=(rnd(k+110+i)-.5)*len*.92;
   ctx.globalAlpha=alpha*(.45+.55*Math.abs(Math.sin(t*3.4+i*1.7+seed)));
   ctx.fillStyle=i%4?'#e0f2fe':'#fde68a';
   ctx.beginPath();ctx.arc(sx,sy,i%5?.8:1.35,0,6.29);ctx.fill();
   if(i%5===0){ctx.strokeStyle='rgba(224,242,254,.75)';ctx.lineWidth=.7;ctx.beginPath();
    ctx.moveTo(sx-3,sy);ctx.lineTo(sx+3,sy);ctx.moveTo(sx,sy-3);ctx.lineTo(sx,sy+3);ctx.stroke()}}
  ctx.globalAlpha=alpha;ctx.restore();
  // حافة الشق المضيئة: سماوي/بنفسجي/ذهبي مندمجين
  const rg=ctx.createLinearGradient(-len/2,0,len/2,0);
  rg.addColorStop(0,'rgba(103,232,249,.95)');rg.addColorStop(.5,'rgba(196,181,253,.95)');rg.addColorStop(1,'rgba(245,197,66,.9)');
  pathOf(pts);ctx.strokeStyle='rgba(124,58,237,.5)';ctx.lineWidth=3.6;ctx.stroke();
  pathOf(pts);ctx.strokeStyle=rg;ctx.lineWidth=1.5;ctx.stroke()};
 // شق رئيسي طويل وفرع أقصر مزاح عن المركز: تقاطع ممزق لا X متناظرة
 drawTear(-.62+rnd(1)*.22,50,5.6,0,0,0);
 drawTear(.88+rnd(2)*.26,32,3.6,3.5,2.5,200);
 drawTear(2.55+rnd(3)*.3,20,2.2,-7,-4,400);
 // شروخ شعرية متعرجة طالعة من الشق
 for(let i=0;i<5;i++){const a=i*1.27+rnd(i+500)*.7;let cx=Math.cos(a)*7,cy=Math.sin(a)*7;
  ctx.strokeStyle=`rgba(${i%2?'103,232,249':'196,181,253'},.55)`;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(cx,cy);
  for(let j=0;j<3;j++){cx+=Math.cos(a+(rnd(i*3+j+510)-.5)*1.1)*(6+rnd(i+j+520)*6);
   cy+=Math.sin(a+(rnd(i*3+j+530)-.5)*1.1)*(6+rnd(i+j+540)*6);ctx.lineTo(cx,cy)}
  ctx.stroke()}
 // قلب أسود صغير في مركز التمزق
 ctx.fillStyle='#010108';ctx.beginPath();ctx.ellipse(1,1,4.6,3.1,-.6,0,6.29);ctx.fill();
 ctx.strokeStyle='rgba(224,242,254,.85)';ctx.lineWidth=1;ctx.stroke();
 ctx.restore()}

function drawEnemy(e,t){const x=e.x-camX;if(x<-80||x>W+80)return;aim9(e);
 ctx.save();ctx.globalAlpha=.34;ctx.fillStyle='#000';ctx.beginPath();
 ctx.ellipse(x+e.w/2,e.y+e.h+5,e.w*.42,5,0,0,6.29);ctx.fill();ctx.restore();
 ctx.save();ctx.translate(x+e.w/2,e.y+e.h/2);if(e.grace>0)ctx.globalAlpha=.45;
 const wind=e.wind>0||(e.type==='diver'&&e.state==='wind'),crouch=(e.type==='hopper'&&e.state==='crouch')||(e.type==='boss'&&['chargeWind','slamWind'].includes(e.state));
 const shakeX=((e.type==='charger'&&e.state==='wind')||(e.type==='boss'&&['chargeWind','slamWind','intro','roar'].includes(e.state)))?(Math.random()-.5)*5:0;
 ctx.translate(shakeX*.3,crouch?3:0);
 if(e.flash>0){ctx.globalAlpha=.55;ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(0,0,e.w*.62,0,6.29);ctx.fill();ctx.globalAlpha=1}
 const cols={crawl:['#f9a8d4','#be185d','#500724'],float:['#fbcfe8','#db2777','#500724'],
  charger:['#fdba74','#ea580c','#431407'],hopper:['#bef264','#65a30d','#1a2e05'],
  turret:['#c4b5fd','#6d28d9','#2e1065'],diver:['#fda4af','#be123c','#4c0519'],splitter:['#6ee7b7','#047857','#022c22'],mini:['#5eead4','#0f766e','#042f2e'],spitter:['#fcd34d','#b45309','#451a03'],aegis:['#fde68a','#d97706','#451a03'],boss:['#fecaca','#b91c1c','#450a0a']}[e.type];
  ctx.save();ctx.globalAlpha=.16;ctx.fillStyle=cols[1];
  ctx.beginPath();ctx.arc(0,0,e.w*.92,0,6.29);ctx.fill();ctx.restore();
 const g=ctx.createRadialGradient(-7,-9,3,0,0,e.w*.74);
 g.addColorStop(0,'#ffffff');g.addColorStop(.22,cols[0]);g.addColorStop(.58,cols[1]);g.addColorStop(1,cols[2]);
 const painted=drawAtlasSkin(e,t);
 if(!painted){
 if(e.type==='splitter'){ // قلبان ملزوقين بشق باين: شكله نفسه بيقول هيعمل إيه
  const wob=Math.sin(e.t*6)*1.6;
  for(const d of[-1,1]){ctx.fillStyle=g;ctx.beginPath();
   ctx.ellipse(d*9+wob*d*.4,Math.sin(e.t*7)*2,13.5,17,d*.18,0,6.29);ctx.fill();
   ctx.strokeStyle='rgba(167,243,208,.85)';ctx.lineWidth=1.8;ctx.stroke()}
  ctx.strokeStyle='rgba(2,44,34,.95)';ctx.lineWidth=3;ctx.setLineDash([4,4]);ctx.lineDashOffset=-t*26;
  ctx.beginPath();ctx.moveTo(0,-17);ctx.quadraticCurveTo(wob,0,0,17);ctx.stroke();ctx.setLineDash([])}
 else if(e.type==='mini'){const sc=e.pop>0?.55+.45*(1-e.pop/.62):1;ctx.scale(sc,sc);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,Math.sin(e.t*9)*1.6,e.w/2,0,6.29);ctx.fill();
  ctx.strokeStyle='rgba(167,243,208,.8)';ctx.lineWidth=1.6;ctx.stroke()}
 else{const bob=Math.sin(e.t*7)*2;
  // أشواك حول الجسم: سيلويت خطر مقروء من بعيد
  ctx.fillStyle=cols[2];ctx.beginPath();
  for(let i=0;i<14;i++){const a=i/14*6.283+Math.sin(e.t*3)*.06,r1=e.w/2-1,r2=e.w/2+(i%2?7:3.5);
   ctx[i?'lineTo':'moveTo'](Math.cos(a)*r1,bob+Math.sin(a)*r1);
   ctx.lineTo(Math.cos(a+.22)*r2,bob+Math.sin(a+.22)*r2)}
  ctx.closePath();ctx.fill();
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,bob,e.w/2,0,6.29);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2.2;ctx.beginPath();
  ctx.arc(0,bob,e.w/2-1.6,Math.PI*1.12,Math.PI*1.72);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();
  ctx.ellipse(-e.w*.2,bob-e.w*.26,e.w*.13,e.w*.07,-.6,0,6.29);ctx.fill()}
 }
  if(e.type==='turret'&&!painted){ctx.fillStyle='#4c1d95';rr(-16,8,32,20,5);ctx.fill();
  ctx.strokeStyle='#fbbf24';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,26);ctx.lineTo(0,10);ctx.stroke()}
 if(e.type==='charger'){ctx.fillStyle='#fff7ed';
  const d=e.dir||-1;if(!painted){ctx.beginPath();ctx.moveTo(d*14,-12);ctx.lineTo(d*34,-4);ctx.lineTo(d*14,2);ctx.fill()}
  if(!painted&&e.state==='wind'){ctx.strokeStyle='rgba(251,146,60,.9)';ctx.lineWidth=3;ctx.setLineDash([7,6]);
   ctx.beginPath();ctx.moveTo(d*22,12);ctx.lineTo(d*150,12);ctx.stroke();ctx.setLineDash([])}}
 if(e.type==='boss'){const d=e.face||-1,exposed=v7BossExposed(e);
  if(e.state==='chargeWind'){ctx.strokeStyle='rgba(248,113,113,.9)';ctx.lineWidth=4;ctx.setLineDash([10,7]);ctx.lineDashOffset=-t*70;
   ctx.beginPath();ctx.moveTo(d*42,24);ctx.lineTo(d*330,24);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#fca5a5';ctx.font='900 15px system-ui';ctx.textAlign='center';icon14(3,d*150,-78,31);ctx.fillText(tr16('هيندفع!'),d*150,-48)}
   if(e.state==='teleportWind'){const mx=e.teleX+36-camX-(x+e.w/2);ctx.strokeStyle='rgba(233,213,255,.95)';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.lineDashOffset=-t*60;
    ctx.beginPath();ctx.ellipse(mx,36,48,12,0,0,6.29);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#e9d5ff';ctx.font='900 15px system-ui';ctx.textAlign='center';icon14(3,mx,-16,28)}
   if(e.state==='slamWind'){ctx.strokeStyle='rgba(103,232,249,.85)';ctx.lineWidth=3;ctx.setLineDash([7,6]);
   ctx.beginPath();ctx.ellipse(0,38,92,13,0,0,6.29);ctx.stroke();ctx.setLineDash([])}
  // درع أمامي واضح ونواة مكشوفة وقت التعب/الصعق
  if(!painted){
  ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.moveTo(-24,-34);ctx.lineTo(-14,-54);ctx.lineTo(-5,-34);ctx.fill();
  ctx.beginPath();ctx.moveTo(24,-34);ctx.lineTo(14,-54);ctx.lineTo(5,-34);ctx.fill();
  }
  const coreR=exposed?12+Math.sin(t*10)*2.4:painted?5:9;
  ctx.fillStyle=exposed?'rgba(253,230,138,.45)':'rgba(248,113,113,.28)';ctx.beginPath();ctx.arc(-d*8,8,coreR+9,0,6.29);ctx.fill();
  ctx.fillStyle=exposed?'#fde68a':'#ef4444';ctx.beginPath();ctx.moveTo(-d*8,8-coreR);ctx.lineTo(-d*8+coreR*.72,8);ctx.lineTo(-d*8,8+coreR);ctx.lineTo(-d*8-coreR*.72,8);ctx.fill();
  if(e.turnT>0){ctx.fillStyle='#fde68a';ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.fillText(tr16('↩ بيلف…'),0,-66)}
  if(e.state==='stunned'){ctx.fillStyle='#fde68a';ctx.font='900 20px system-ui';ctx.textAlign='center';icon14(2,0,-76,29)}
  // شريط صحة الميني بوس بعلامات المراحل
  ctx.fillStyle='rgba(11,6,32,.78)';rr(-58,-82,116,13,7);ctx.fill();
  ctx.fillStyle=e.phase===3?'#ef4444':e.phase===2?'#f97316':'#fbbf24';rr(-55,-79,110*Math.max(0,e.hp)/e.maxHp,7,4);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.4;rr(-58,-82,116,13,7);ctx.stroke();
  for(const fx of[-55+110/3,-55+220/3]){ctx.beginPath();ctx.moveTo(fx,-82);ctx.lineTo(fx,-69);ctx.stroke()}
  ctx.fillStyle='#fff';ctx.font='900 12px system-ui';ctx.textAlign='center';ctx.fillText(L('حارس الشق · مرحلة ','Rift Guardian · Phase ')+e.phase,0,-88)}
 // عيون تنظر لفويد + توهج استعداد قبل الإطلاق
 if(!painted){
 const look=Math.sign(P.x-e.x)*1.8;
 const es=e.type==='mini'?.55:1; // ملامح الصغير على مقاسه لا نسخة مصغرة ساطعة
 ctx.fillStyle=wind?'#fde68a':'#fff';
 ctx.beginPath();ctx.arc(-6*es,-4*es,(wind?6:4.6)*es,0,6.29);ctx.arc(7*es,-4*es,(wind?6:4.6)*es,0,6.29);ctx.fill();
 ctx.fillStyle='#111';ctx.beginPath();ctx.arc((-6+look)*es,-4*es,2.3*es,0,6.29);ctx.arc((7+look)*es,-4*es,2.3*es,0,6.29);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2*es;ctx.beginPath();
 for(let i=-2;i<=2;i++){ctx.moveTo((i*6-3)*es,7*es);ctx.lineTo(i*6*es,13*es);ctx.lineTo((i*6+3)*es,7*es)}ctx.stroke();
 if(e.type==='float'){ctx.fillStyle='rgba(244,114,182,.85)';
  ctx.beginPath();ctx.ellipse(-20,-8,13,6,-.6+Math.sin(e.t*16)*.35,0,6.29);ctx.fill();
  ctx.beginPath();ctx.ellipse(20,-8,13,6,.6-Math.sin(e.t*16)*.35,0,6.29);ctx.fill()}
 }
 if(wind){ctx.strokeStyle='rgba(253,204,144,.95)';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(0,0,e.w*.72+Math.sin(t*26)*3,0,6.29);ctx.stroke();
  ctx.fillStyle='#fde68a';ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.fillText('!',0,-e.h/2-12)}
 drawV7EnemyChargeCue(e,t);
 ctx.restore()}
function drawCuteCrystal(sz,pal,t,seed=0){
 // كريستالة لذيذة من عيلة رسم Void: مجرة ونجوم جواها، وجوه مدوّرة، وحافة دهبية زي زخرفته
 const [hi,mid,deep,glow]=pal;
 ctx.save();
 const gl=ctx.createRadialGradient(0,0,0,0,0,sz*2.1);
 gl.addColorStop(0,glow);gl.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,sz*2.1,0,6.29);ctx.fill();
 const path=()=>{ctx.beginPath();ctx.moveTo(0,-sz*1.28);
  ctx.quadraticCurveTo(sz*.62,-sz*.72,sz*.78,-sz*.12);
  ctx.quadraticCurveTo(sz*.62,sz*.72,0,sz*1.28);
  ctx.quadraticCurveTo(-sz*.62,sz*.72,-sz*.78,-sz*.12);
  ctx.quadraticCurveTo(-sz*.62,-sz*.72,0,-sz*1.28);ctx.closePath()};
 const body=ctx.createLinearGradient(-sz,-sz*1.2,sz,sz*1.2);
 body.addColorStop(0,hi);body.addColorStop(.42,mid);body.addColorStop(1,deep);
 path();ctx.fillStyle=body;ctx.fill();
 ctx.save();path();ctx.clip();
 // سديم ومجرة صغيرة بتلف جواها
 ctx.save();ctx.rotate(t*.55+seed);ctx.globalAlpha=.5;
 for(let i=0;i<3;i++){ctx.strokeStyle=i?'rgba(255,255,255,.4)':'rgba(253,224,71,.55)';ctx.lineWidth=sz*.13;
  ctx.beginPath();ctx.arc(0,0,sz*(.3+i*.2),i*2.1,i*2.1+3.6);ctx.stroke()}
 ctx.restore();ctx.globalAlpha=1;
 for(let i=0;i<9;i++){const a=seed+i*2.399+t*.35,r=sz*(.18+(i%4)*.17);
  ctx.fillStyle=`rgba(255,255,255,${.45+.5*Math.abs(Math.sin(t*3+i*1.7+seed))})`;
  ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*1.25,Math.max(.7,sz*.055),0,6.29);ctx.fill()}
 // وجوه: نور شمال وظل يمين وانعكاس مائل
 ctx.fillStyle='rgba(255,255,255,.34)';ctx.beginPath();
 ctx.moveTo(0,-sz*1.28);ctx.quadraticCurveTo(-sz*.62,-sz*.72,-sz*.78,-sz*.12);ctx.lineTo(-sz*.1,0);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(10,4,36,.30)';ctx.beginPath();
 ctx.moveTo(0,sz*1.28);ctx.quadraticCurveTo(sz*.62,sz*.72,sz*.78,-sz*.12);ctx.lineTo(-sz*.1,0);ctx.closePath();ctx.fill();
 ctx.translate(-sz*.34,0);ctx.rotate(.42);ctx.fillStyle='rgba(255,255,255,.30)';ctx.fillRect(-sz*.09,-sz*1.5,sz*.18,sz*3);
 ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(sz*.16,-sz*1.5,sz*.08,sz*3);
 ctx.restore();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=Math.max(.8,sz*.05);ctx.beginPath();
 ctx.moveTo(0,-sz*1.28);ctx.lineTo(-sz*.1,0);ctx.lineTo(0,sz*1.28);
 ctx.moveTo(-sz*.78,-sz*.12);ctx.lineTo(-sz*.1,0);ctx.lineTo(sz*.78,-sz*.12);ctx.stroke();
 path();ctx.strokeStyle='rgba(253,224,71,.95)';ctx.lineWidth=Math.max(1.2,sz*.09);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.96)';
 ctx.beginPath();ctx.ellipse(-sz*.3,-sz*.62,sz*.16,sz*.3,-.5,0,6.29);ctx.fill();
 const sp=sz*.42*(0.7+0.3*Math.sin(t*4+seed));
 ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1.3;ctx.beginPath();
 ctx.moveTo(sz*.55,-sz*.95-sp);ctx.lineTo(sz*.55,-sz*.95+sp);
 ctx.moveTo(sz*.55-sp,-sz*.95);ctx.lineTo(sz*.55+sp,-sz*.95);ctx.stroke();
 ctx.restore()}

const mechanisms=new Image();mechanisms.src="assets/mechanisms-1.webp";
const mechanicalCells=[[18,160,354,85],[534,28,82,347],[817,52,278,289],[18,518,356,115],[456,411,239,326],[773,543,363,70]]
;
function mechanism(idx,x,y,w,h,g=ctx){
 const a=mechanicalCells[idx];if(!a||!assetLoaded(mechanisms))return false;
 g.drawImage(mechanisms,a[0],a[1],a[2],a[3],x,y,w,h);return true;
}
function chainLine(x0,y0,x1,y1){
 const len=Math.hypot(x1-x0,y1-y0);if(len<1)return;
 ctx.save();ctx.translate(x0,y0);ctx.rotate(-Math.atan2(x1-x0,y1-y0));
 const rep=Math.max(1,Math.ceil(len/36)),l=len/rep;
 if(assetLoaded(mechanisms)&&mechanicalCells[1]){
  for(let i=0;i<rep;i++)mechanism(1,-5.5,i*l-1,11,l+1.7);
 }else{
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,len);ctx.strokeStyle='#2e2626';ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle='#b5936e';ctx.lineWidth=1.55;ctx.beginPath();
  for(let y=4;y<len;y+=8){ctx.moveTo(3,y);ctx.ellipse(0,y,3.4,5.2,Math.PI*.17,0,6.283);}
  ctx.stroke();
 }
 ctx.restore();
}
function bridgeMechanism(t){
 if(!viewNear(dropPlat.x-74,dropPlat.w+91))return;
 const left=dropPlat.x-camX,x=(rope.weakX??4122)-camX,y=rope.weakY??365,top=190;
 const beamX=left-38,beamW=dropPlat.w+64,r=left+dropPlat.w-24;
 if(!rope.cut){
  ctx.strokeStyle='#badde79c';ctx.lineWidth=1.75;ctx.setLineDash([8,7]);
  rr(left,412,dropPlat.w,18,4);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#d1f4ee';ctx.textAlign='center';ctx.font='800 12px system-ui';
  ctx.fillText(tr16('مكان نزول الجسر'),left+dropPlat.w/2,406);
 }
 ctx.save();ctx.globalAlpha=.82;
 for(const xx of [beamX+9,beamX+beamW-9]){
  for(let j=0;j<5;j++)if(city13.naturalWidth)ctx.drawImage(city13,61,185,84,205,xx-10,top+9+78*j,20,79);
  mechanism(2,xx-12,top-4,24,24);
 }
 ctx.restore();
 if(!mechanism(0,beamX,top-6,beamW,27)){
  ctx.fillStyle='#24242b';rr(beamX,top,beamW,16,4);ctx.fill();
  ctx.strokeStyle='#ae8b71';ctx.lineWidth=1.3;ctx.stroke();
 }
 if(!rope.cut){
  chainLine(x,top+16,x,y-13);chainLine(r,top+14,r,dropPlat.y+2);
  chainLine(x+7,y-1,left+32,dropPlat.y+3);
  const reach=Math.hypot(x-(P.x-camX+17),y-(P.y+17));
  const s=.5+.5*Math.sin(t*5.7);ctx.save();
  ctx.globalAlpha=.55+.36*s;ctx.strokeStyle=reach<109?'#f5ffff':'#8edbe0';ctx.lineWidth=1.55;
  ctx.beginPath();ctx.arc(x,y,13.5+s*2,0,6.283);ctx.stroke();
  ctx.restore();
  if(!mechanism(2,x-12,y-12,24,24)){
   ctx.fillStyle='#2d3d48';ctx.beginPath();ctx.arc(x,y,10,0,6.283);ctx.fill();
   ctx.strokeStyle='#d6f4ee';ctx.lineWidth=2;ctx.stroke();
   ctx.beginPath();ctx.moveTo(x-4,y+4);ctx.lineTo(x+4,y-4);ctx.stroke();
  }
 }else{
  const t0=Math.max(0,time-rope.cutAt);
  hanging17(x,top+16,146-65*ease13(t0/.62),-1,t0);
  hanging17(r,top+16,120-62*ease13(t0/.53),1,t0);
  if(t0<1.6)plume16(x-20,y,t0,79,.63)
 }
 for(let xx of [x,r]){
  part13(2,xx,top+9,32,32,(xx===x?1:-1)*(dropPlat.y-rope.y)/14);
  mechanism(2,xx-6,top+3,12,12);
  if(dropPlat.landed)plume16(xx,417,age13('impact'),101,.76)
 }
 drawSolid(dropPlat);
}
function liftMechanism(x,y,w,h,t){
 const cx=x+w*.5,rx=w*.46;
 const near=clamp(1-Math.abs(P.x+17-(gravWell.x+w*.5))/155,0,1),q=.4+.6*near;
 const l=ctx.createLinearGradient(x,0,x+w,0);
 l.addColorStop(0,'#73d9e600');l.addColorStop(.18,'#63d2e022');
 l.addColorStop(.45,'#a9e6ef2a');l.addColorStop(.77,'#6fa9cb28');l.addColorStop(1,'#94ccd500');
 ctx.fillStyle=l;ctx.fillRect(x,y+14,w,h-20);
 for(let i=0;i<(quality===2?7:12);i++){
  const f=((i*.173+t*(.28+(i%3)*.09))%1),p=i*2.399+f*5.2,xx=cx+Math.cos(p)*rx*(.59+.41*f),yy=y+h-18-f*(h-29);
  ctx.strokeStyle=i%3?'#9deaf2':'#edd6a4';ctx.lineWidth=i%3?1.05:1.45;
  ctx.globalAlpha=Math.sin(f*Math.PI)*q*.72;
  ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+(xx-cx)*.06,yy-9,xx-(xx-cx)*.07,yy-15-i%6);ctx.stroke();
 }
 ctx.globalAlpha=q*.7;ctx.strokeStyle='#baf4ef';ctx.lineWidth=1.45;
 for(let i=0;i<3;i++){
  const f=(t*.62+i/3)%1,y0=y+h-15-f*(h-22);
  ctx.beginPath();ctx.ellipse(cx,y0,rx*(.85+.13*f),4+f*2,0, .03+f*1.2,2.7+f*.47);ctx.stroke();
 }
 ctx.globalAlpha=1;
 if(!mechanism(3,cx-rx-7,y-9,rx*2+14,29)){
  ctx.strokeStyle='#b2e9e5';ctx.fillStyle='#1a2434';ctx.lineWidth=2.4;
  ctx.beginPath();ctx.ellipse(cx,y+7,rx,10,0,0,6.283);ctx.fill();ctx.stroke();
 }
 ctx.save();ctx.globalAlpha=.35+.2*Math.sin(t*2.5);ctx.strokeStyle='#8bd6d6';ctx.lineWidth=1.4;
 ctx.beginPath();ctx.ellipse(cx,y+7,rx*.88,7,0,0,6.283);ctx.stroke();ctx.restore();
}
// The field is a continuous soft-light membrane. Its powered centre travels
// up and down while a horizontal glyph communicates the only traversal input.
const v7PhaseSkins=[];
function v7PhaseSkin(w,height,going){
 return spanLayer(w+24,height,g=>{
  const x=12,c=x+w*.5,field=g.createLinearGradient(x-12,0,x+w+12,0);
  const colors=going?['#38dfe800','#6bdcd22d','#08758e3c','#b9ffff26','#38dfe800']:
    ['#38bcdd00','#63e4f458','#0b486baf','#93fafac9','#38bcdd00'];
  for(let i=0;i<5;i++)field.addColorStop([0,.27,.47,.70,1][i],colors[i]);
  g.fillStyle=field;g.fillRect(0,0,w+24,height);
  g.fillStyle=going?'#8bffeec2':'#c7ffffe9';g.fillRect(x+2,0,1.45,height);g.fillRect(x+w-3.5,0,1.45,height);
  g.fillStyle=going?'#6fdef748':'#65ddf18e';g.fillRect(c-.5,0,1,height);
 });
}
function phaseMechanism(x,y,w,h,t){
 // The collision extends beyond this playable camera slice, at both ends.
 // Never allocate a multi-screen canvas for it; only paint the visible span.
 const going=P.dash>0,top=36,bottom=phase.floorY,height=Math.ceil(bottom-top),c=x+w*.5;
 if(height<1)return;
 const key=going?1:0;
 let p=v7PhaseSkins[key];
 if(!p||p.width!==w+24||p.height!==height)p=v7PhaseSkins[key]=v7PhaseSkin(w,height,going);
 ctx.save();ctx.drawImage(p,x-12,top);
 for(let a of [top,bottom]){
 mechanism(0,c-51,a-10,102,20);
 for(let side of [-1,1]){
 let dx=c+side*26;
 if(a===top)chainLine(dx,-8,dx,a);
 mechanism(2,dx-12,a-12,24,24);
 }
 v7Glow(c,a,42,.85,'teal')
 }
 ctx.fillStyle='#042035ec';rr(c-38,118,76,33,9);ctx.fill();ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillStyle='#b9ffff';ctx.fillText('K  ❯❯',c,140);
 const glyphY=(phase.floorY??252)-45,flow=(t*(going?2.7:.77))%1;
 for(let j=0,n=quality===2?8:13;j<n;j++){
  const u=(j/n+flow)%1,sy=top+height*u,lean=going?7:3;
  ctx.globalAlpha=(going?.36:.81)*(.52+.48*Math.sin(u*Math.PI));
  ctx.strokeStyle=j%3===0?'#d3fcff':'#83ecf4';ctx.lineWidth=j%3===0?1.7:1.2;
  ctx.beginPath();ctx.moveTo(x+3,sy-3);ctx.lineTo(c,sy+lean);ctx.lineTo(x+w-3,sy-3);ctx.stroke();
 }
 ctx.globalAlpha=going?.60:.98;
 ctx.strokeStyle='#eaffff';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';
 // Low-profile ground couplers make the field read as a mechanism, not a stone wall.
 if(!v7Paint('phaseRail',c-21,(phase.floorY??252)-6,42,13)){ctx.fillStyle='#102731';rr(c-16,(phase.floorY??252)-5,32,10,3);ctx.fill();}
 ctx.strokeStyle='#70d9e6';ctx.lineWidth=1.3;ctx.beginPath();
 ctx.moveTo(c-13,(phase.floorY??252)-3);ctx.lineTo(c+13,(phase.floorY??252)-3);ctx.stroke();
 ctx.strokeStyle='#efffff';ctx.lineWidth=2.35;ctx.beginPath();
 for(const k of [-5,4]){ctx.moveTo(c+k-3,glyphY-5);ctx.lineTo(c+k+3,glyphY);ctx.lineTo(c+k-3,glyphY+5);}
 ctx.stroke();ctx.restore();
}

const v7Atlases=["assets/v7Atlases-1.webp", "assets/v7Atlases-2.webp", "assets/v7Atlases-3.webp", "assets/v7Atlases-4.webp"].map(s=>{const i=new Image();i.src=s;return i});
const v7CellMap={
 "bell": [
  1,
  27,
  15,
  333,
  354
 ],
 "pedestal": [
  1,
  417,
  86,
  317,
  282
 ],
 "arch": [
  1,
  796,
  3,
  316,
  366
 ],
 "dashGem": [
  1,
  112,
  396,
  181,
  350
 ],
 "shard": [
  1,
  428,
  402,
  297,
  344
 ],
 "bloom": [
  1,
  769,
  423,
  369,
  320
 ],
 "switch": [
  2,
  42,
  38,
  286,
  310
 ],
 "portal": [
  2,
  395,
  60,
  358,
  265
 ],
 "meteor": [
  2,
  815,
  29,
  298,
  322
 ],
 "orb": [
  2,
  64,
  440,
  267,
  263
 ],
 "impact": [
  2,
  464,
  483,
  231,
  162
 ],
 "heart": [
  2,
  801,
  423,
  318,
  310
 ],
 "seal": [
  0,
  70,
  7,
  244,
  372
 ],
 "shield": [
  0,
  419,
  39,
  315,
  311
 ],
 "bossArmor": [
  0,
  773,
  33,
  374,
  329
 ],
 "spikesRaze": [
  0,
  15,
  456,
  352,
  251
 ],
 "spikesHook": [
  0,
  398,
  419,
  358,
  286
 ],
 "keystone": [
  0,
  855,
  404,
  210,
  326
 ],
 "endLock": [
  3,
  154,
  11,
  117,
  367
 ],
 "orbitalGem": [
  3,
  506,
  19,
  138,
  344
 ],
 "phaseRail": [
  3,
  762,
  148,
  361,
  99
 ],
 "rescueRim": [
  3,
  37,
  396,
  343,
  341
 ],
 "lostRift": [
  3,
  517,
  388,
  115,
  350
 ],
 "mote": [
  3,
  849,
  471,
  184,
  191
 ]
};
function v7Loaded(n){const im=v7Atlases[n];return !!(im&&im.complete&&im.naturalWidth>0&&im.naturalHeight>0)}
function v7Paint(n,x,y,w,h,g=ctx){
 const s=v7CellMap[n];if(!s||!v7Loaded(s[0])||w<=0||h<=0)return false;
 g.drawImage(v7Atlases[s[0]],s[1],s[2],s[3],s[4],x,y,w,h);return true;
}
const v7Soft=new Map();
function v7Glow(x,y,r,opacity,style='teal'){
 let c=v7Soft.get(style);if(!c){
  const colors={teal:'#64dedb',amber:'#ffd18d',lilac:'#9d84d4',red:'#e88a71'};
  c=spanLayer(72,72,g=>{const rg=g.createRadialGradient(36,36,0,36,36,36),col=colors[style]||colors.teal;
   rg.addColorStop(0,col+'91');rg.addColorStop(.52,col+'47');rg.addColorStop(1,col+'00');g.fillStyle=rg;g.fillRect(0,0,72,72)});
  v7Soft.set(style,c)}
 const a=ctx.globalAlpha;ctx.globalAlpha=a*opacity;ctx.drawImage(c,x-r,y-r,2*r,2*r);ctx.globalAlpha=a;
}
const v7SpikesCache=new WeakMap();
function v7Spikes(s){
 if(!v7Loaded(0))return false;
 if(!viewNear(s.x,s.w,20))return true;
 let k=v7SpikesCache.get(s);
 if(!k||k.w!==s.w||k.h!==s.h){
  const w=s.w,h=s.h;
  const c=spanLayer(Math.ceil(w+2),Math.ceil(h+4),g=>{
   const n=Math.ceil(w/82);
   const hz=g.createLinearGradient(0,0,0,h+2);hz.addColorStop(0,'#fb714821');hz.addColorStop(.62,'#861f214d');hz.addColorStop(1,'#42192b');
   g.fillStyle=hz;g.fillRect(0,h*.64,w,h*.4);
   for(let i=0;i<n;i++){
    const xx=i*w/n,section=(w/n)+.65;
    v7Paint(i%3===2?'spikesHook':'spikesRaze',xx,0,section,h+2,g)
   }
   g.fillStyle='#781d30ab';g.fillRect(0,h+1,w,1);
  });k={w,h,c};v7SpikesCache.set(s,k);
 }
 ctx.drawImage(k.c,s.x-camX,s.y);
 return true;
}
function v7OpeningBell(t){return bell9(t)}
function v7HangingBell(t){
 if(!v7Loaded(1))return false;
 const x=bell.x-camX;if(x<-90||x>W+90)return true;
 ctx.save();
 mechanism(0,x-16,160,184,22);mechanism(2,x-11,160,22,22);
 chainLine(x,177,x,236);
 ctx.translate(x,236);
 
 ctx.rotate(Math.sin(Math.max(0,age13("tide"))*7)*.45*bell.swing+Math.sin(t*1.6)*.06);
 chainLine(0,-3,0,40);ctx.strokeStyle="#efbd75";ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,35,5,0,7);ctx.stroke();ctx.translate(0,60);
 v7Glow(0,2,36,.35+bell.swing*.24,bell.on?'teal':'amber');
 v7Paint('bell',-30,-31,60,62);
 if(bell.on){ctx.fillStyle='#b7fcf1';ctx.beginPath();ctx.arc(0,-11,2.2,0,6.283);ctx.fill()}
 ctx.restore();return true;
}
function v7Checkpoints(t){
 if(!v7Loaded(1)||!v7Loaded(2))return false;
 for(const c of checkpoints){if(!viewNear(c.x,c.w,110))continue;
  const x=c.x+22-camX,y=c.y+84,on=c.on,near=clamp(1-Math.hypot(P.x+17-c.x-22,P.y+17-c.y-42)/190,0,1);
  const pulse=c.touch||0;ctx.save();ctx.translate(x,y);
  if(on){const beam=ctx.createLinearGradient(0,-160,0,-11);beam.addColorStop(0,'#8ae9d900');beam.addColorStop(1,'#83ddd55d');
   ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(-6,-24);ctx.lineTo(-15,-159);ctx.lineTo(19,-159);ctx.lineTo(6,-24);ctx.fill()}
  ctx.strokeStyle=on?'#affff4ba':'#b6c3cf69';ctx.lineWidth=1.4;ctx.setLineDash([7,6]);ctx.lineDashOffset=-t*(on?31:13);
  ctx.beginPath();ctx.ellipse(0,2,35+pulse*15,9+near*4,0,0,6.283);ctx.stroke();ctx.setLineDash([]);
  v7Paint('pedestal',-27,-25,54,29);
  const bob=Math.sin(t*2.5)*3,sz=38+(c.boss?8:0)+near*5+pulse*7;
  v7Glow(0,-42+bob,36, on?.95:.29,c.boss?'amber':'teal');
  ctx.save();ctx.translate(0,-40+bob);ctx.rotate(Math.sin(t*1.9)*.075);
  ctx.globalAlpha=on?1:.78;v7Paint('heart',-sz*.47,-sz*.53,sz*.94,sz);ctx.restore();
  if(on||near>.2){ctx.fillStyle=on?'#d9fffa':'#9ba9bc';for(let i=0;i<(quality===2?3:6);i++){const f=(t*.52+i/6)%1,a=i*2.28+t*2;ctx.globalAlpha=(1-f)*.77;ctx.fillRect(Math.cos(a)*(18+f*15),-19-f*69,1.45,2)}}
  ctx.restore();
 }
 return true;
}
function v7Exit(t){
 if(!v7Loaded(1))return false;
 if(!viewNear(goal.x,goal.w,145))return true;
 const x=goal.x-camX+goal.w*.5,base=goal.y+goal.h;ctx.save();ctx.translate(x,base);
 v7Glow(0,-60,69,bossDefeated?1.12:.34,bossDefeated?'teal':'lilac');
 ctx.strokeStyle=bossDefeated?'#d6fff9c9':'#a494b185';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(0,-60,31,45,-.03,t*.8,t*.8+5.25);ctx.stroke();
 ctx.strokeStyle=bossDefeated?'#89dddba1':'#6d56758f';ctx.lineWidth=1.1;
 ctx.beginPath();ctx.ellipse(0,-60,25,39,.08,-t*.84,-t*.84+4.95);ctx.stroke();
 v7Paint('arch',-61,-136,122,140);
 if(bossDefeated){ctx.fillStyle='#e0fcf6';ctx.font='800 14px system-ui';ctx.textAlign='center';ctx.fillText(tr16('بوابة الخروج'),0,-145)}
 ctx.restore();return true;
}
function v7Portals(t){
 if(!v7Loaded(2))return false;
 for(const po of portals){const x=po.x-camX;if(x<-85||x>W+85)continue;
  ctx.save();ctx.translate(x,po.y);ctx.rotate(-Math.PI/2+.02*Math.sin(t*1.2));
  v7Glow(0,0,36,.72,'lilac');
  ctx.strokeStyle='#b5f8ecd3';ctx.lineWidth=1.7;ctx.beginPath();ctx.ellipse(0,0,22,11,0,t*1.7,t*1.7+4.75);ctx.stroke();
  ctx.strokeStyle='#d0a8eaa0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,19,8,.09,-t*1.6,-t*1.6+4.7);ctx.stroke();
  v7Paint('portal',-34,-19,68,37);ctx.restore();
  if(Math.abs(P.x+17-po.x)<125){ctx.save();ctx.font='800 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#e3ceef';ctx.fillText(tr16(po.label).replace('🌀 ',''),x,po.y-42);ctx.restore()}
 }
 return true;
}
function v7PaintPiece(n,f0,f1,x,y,w,h,g=ctx){
 const s=v7CellMap[n];if(!s||!v7Loaded(s[0])||w<=0||h<=0)return false;
 g.drawImage(v7Atlases[s[0]],s[1],s[2]+s[4]*f0,s[3],s[4]*(f1-f0),x,y,w,h);return true;
}
function v7EndLock(t){
 if(!v7Loaded(3))return false;
 if(bossDefeated||!viewNear(bossGate.x,bossGate.w,100))return true;
 const x=bossGate.x-camX,y=bossGate.y,h=bossGate.h,w=bossGate.w;
 ctx.save();ctx.translate(x-4,y);const ww=w+8,mid=h*.53;
 v7PaintPiece('endLock',0,.37,1,0,ww-2,mid-43);
 v7PaintPiece('endLock',.60,1,1,mid+43,ww-2,h-mid-43);
 v7Paint('endLock',-4,mid-49,ww+8,98);
 v7Glow(ww*.5,mid,27,.49+.13*Math.sin(t*4.3),'red');
 const cx=ww*.5;icon14(1,cx,mid,43);
 if(Math.abs(P.x+17-bossGate.x)<215){
  ctx.fillStyle='#ffe4d1';ctx.textAlign='center';ctx.font='800 13px system-ui';ctx.fillText(tr16('اهزم الحارس لفتح ممر الخروج'),cx,mid-60)
 }
 ctx.restore();return true;
}

