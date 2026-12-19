(()=>{
const $=id=>document.getElementById(id),c=$('bridge'),g=c.getContext('2d'),btn=$('pull'),msg=$('msg');
const body=['horizon-1','newVoid-1','eyeSprites-1','horizon-2'].map(key=>{let a=new Image();a.src='../assets/'+key+'.webp';return a});
let started=0,initial=0,held=false,lock=false,pos=0,x=95,last=0,active=null;
const near=()=>Math.abs(pos-1)<.16;
function say(t){if(msg.textContent!==t)msg.textContent=t}
function press(id){if(lock||held)return;active=id;started=performance.now();initial=pos;held=true;btn.textContent='أفلت عند التوازن'}
function release(id){if(!held||active!==id)return;pos=Math.min(1.68,initial+(performance.now()-started)*.00072);held=false;active=null;btn.textContent='شدّ البذرة';if(near()){lock=true;pos=1;btn.disabled=true;say('ثبت الجسر! فويد بيعدّي.')}else say(pos>1?'الثقل طلع زيادة. جرّب تفلت بدري شوية.':'أفلتّ بدري. شدّ لحد ما العلامتين ينوروا.')}
function reset(){pos=0;x=95;held=lock=btn.disabled=false;active=null;btn.textContent='شدّ البذرة';say('الطرف اليمين محتاج يرتفع.')}
btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);press(e.pointerId)};
btn.onpointerup=e=>release(e.pointerId);btn.onpointercancel=btn.onlostpointercapture=e=>{if(active===e.pointerId)reset()};btn.oncontextmenu=e=>e.preventDefault();$('reset').onclick=reset;
window.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target.tagName!=='AUDIO'&&c.getBoundingClientRect().bottom>0&&c.getBoundingClientRect().top<innerHeight){e.preventDefault();if(!e.repeat)press('key')}});
window.addEventListener('keyup',e=>{if(e.code==='Space')release('key')});window.addEventListener('blur',()=>{if(held)reset()});
document.querySelectorAll('audio').forEach(a=>a.onplay=()=>document.querySelectorAll('audio').forEach(b=>{if(b!==a)b.pause()}));
function line(x,y,a,b,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function orb(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function paint(t){
 let dt=Math.max(0,Math.min(.06,(t-last)/1000));last=t;
 if(held){pos=Math.min(1.68,initial+Math.max(0,t-started)*.00072);say(near()?'أفلت دلوقتي!':pos>1?'عدّيت العلامة. أفلت عشان تنزّل الثقل.':'راقب طرف الجسر اليمين.')}
 else if(!lock)pos=Math.max(0,pos-dt*.92);
 if(lock){x=Math.min(863,x+dt*310);if(x===863)say('عدّيت! جرّب تاني بتوقيت مختلف.')}
 const y=178,dy=(1-pos)*100,color=near()?'#88ffda':'#f5b965';
 let bg=g.createLinearGradient(0,0,0,342);bg.addColorStop(0,'#051826');bg.addColorStop(1,'#23757a');g.fillStyle=bg;g.fillRect(0,0,960,342);
 for(let i=0;i<52;i++){let z=(i*113-t*.042)%370;line(i*73%960,z+20,i*73%960,z+35,'#b4ffea44',2)}
 for(let u of [50,170,790,910]){line(u,0,u,y,'#846648',5);line(u+4,0,u+4,y,'#ffde9350',2)}
 for(let u of [0,778]){g.fillStyle='#0a212b';g.fillRect(u,y,182,164);line(u,y,u+182,y,color,7)}
 line(480,y,480,342,'#0a262a',42);line(480,y,480,342,'#d39a56',5);
 g.save();g.translate(480,y);g.rotate(Math.atan2(dy,298));g.fillStyle='#102d32';g.fillRect(-300,0,600,26);
 for(let i=-300;i<300;i+=30){line(i,2,i+15,24,'#9f7a47',3);line(i+15,24,i+30,2,'#9f7a47',3)}
 line(-300,0,300,0,color,7);line(-300,25,300,25,'#966033',3);g.restore();orb(480,y,22,'#d99e56');orb(480,y,15,'#133b44');orb(480,y,7,'#ffe4ac');
 const a=480+298/Math.hypot(298,dy)*300,b=y+dy/Math.hypot(298,dy)*300;
 for(let v of [-16,16])line(752,y+v,807,y+v,color,5);
 line(748,41,a,b-23,'#ca8859',3);orb(a,b-15,18,'#bf7837');orb(a-3,b-19,11,'#ffe09a');
 g.shadowBlur=held?28:7;g.shadowColor='#32fff2';orb(748,41,25,'#59f4ee');orb(748,41,21,'#010615');g.shadowBlur=0;
 if(held)for(let i=0;i<20;i++){let q=(i/20+t*.0009)%1;orb(a+(748-a)*q+Math.sin(q*8+i)*9,b-22+(63-b)*q,2,'#ffe999')}
 g.save();g.translate(x,y-31+Math.sin(t*.004)*2);g.scale(1.35,1.35);
 body.forEach((im,i)=>{if(!im.naturalWidth)return;let w=[132,48,30,132][i],h=w*im.naturalHeight/im.naturalWidth;g.save();if(w===132)g.rotate(-.17);g.drawImage(im,-w/2,-h/2,w,h);g.restore()});g.restore();
 requestAnimationFrame(paint)
}
requestAnimationFrame(paint)
})();
