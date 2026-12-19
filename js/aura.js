// Little Void • layered character renderer. Original registration is identical
// for all eight 1024px frames. Cache cropped sprites at menu and gameplay scales.
const VoidArt=(()=>{
const tau=Math.PI*2, frames={},disks=[];
let spin=0,last=-1,speed=.67;
const sat=x=>Math.max(0,Math.min(1,x));
function tile(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.imageSmoothingQuality='high';paint(g);return c
}
for(const [m,b,y] of [['calm',60786,60791],['angry',60788,60793],['sad',60787,60794],['happy',60789,60792]]){
 frames[m]=[b,y].map(id=>{
  const im=new Image(),pair=[];
  im.onload=()=>{
   pair[0]=tile(512,288,g=>g.drawImage(im,271,351,512,288,0,0,512,288));
   pair[1]=tile(128,72,g=>g.drawImage(pair[0],0,0,128,72))
  };
  im.src='assets/void/'+id+'.webp';return pair
 })
}
function eyes(g,x,y,mood,blink,a,q=0){
 if(a<.001)return;
 const set=frames[mood==='laugh'?'happy':mood]||frames.calm;
 const k=Math.abs(g.getTransform().a)>2.9?0:1,w=mood==='wow'?42:39;
 const mix=sat(q*7.5),blue=set[0][k],gold=set[1][k];
 g.save();g.translate(x,y-.9);g.scale(1,Math.max(.07,blink));
 if(!blue&&!gold){
  g.fillStyle=mix>.5?'#ffdd66':'#80efff';g.globalAlpha=a;
  for(const s of [-1,1]){g.beginPath();g.ellipse(9*s,0,3,5,0,0,tau);g.fill()}
 }else{
  const image=(im,f)=>{if(im&&f>.001){g.globalAlpha=a*f;g.drawImage(im,-w/2,-w*.28125,w,w*.5625)}};
  image(blue,gold?1-mix:1);image(gold,blue?mix:1)
 }
 g.restore()
}
let core;
function body(g,x,y,tex){
 g.save();g.translate(x,y);
 g.fillStyle='#020212';g.beginPath();g.arc(0,0,20.3,0,tau);g.fill();
 if(tex?.naturalWidth){
  core??=tile(144,144,c=>c.drawImage(tex,0,0,144,144));
  g.drawImage(Math.abs(g.getTransform().a)>2.4?tex:core,-34,-34,68,68)
 }
 g.restore()
}
// Precomputed gas lanes. Differential rotation is added with tapered filaments
// in the disk plane. The back half is hidden by the opaque event horizon.
function disk(hot){
 return disks[+hot]??=tile(512,512,g=>{
  const im=g.createImageData(512,512),d=im.data;
  for(let j=0;j<512;j++)for(let i=0;i<512;i++){
   const u=i-255.5,v=j-255.5,r=Math.sqrt(u*u+v*v)/256;
   if(r>.999||r<.36)continue;
   const b=Math.atan2(v,u),w=r+.006*Math.cos(b*4+13*r)+.004*Math.sin(7*b-15*r),
    clouds=.62+.21*Math.cos(b+w*12)+.12*Math.sin(5*b-r*12)+.07*Math.cos(b*13+w*24),
    lanes=.74+.15*Math.cos(198*w+3*b)+.1*Math.cos(350*w-2*b),
    spine=Math.exp(-((w-.684)**2)*4700),gas=Math.exp(-((w-.68)**2)*195),fog=Math.exp(-((w-.672)**2)*49),
    a=clouds*lanes*(.46*fog+.93*gas)+.72*spine,l=sat(.1*fog+clouds*gas*lanes+spine),h=4*(j*512+i);
   d[h]=hot?255:84+165*l*l;d[h+1]=hot?102+140*l:95+158*l;d[h+2]=hot?24+182*l*l:255;
   if(hot===2){d[h]=18+200*l*l;d[h+1]=181+74*l;d[h+2]=130+117*l}
   d[h+3]=255*sat(a)*sat((1-r)*13)*sat((r-.36)*20)
  }
  g.putImageData(im,0,0)
 })
}
function orbit(g,x,y,alpha,t,front,q=0){
 const pull=inCity&&mode==='play'&&City.gravity;
 q=pull?(.26+.74*pull):sat(q||0);
 if(!front&&last!==t){
  const dt=Math.max(0,Math.min(.07,t-last));
  speed+=(.67+q*q*3.9-speed)*(1-Math.exp(-dt*9));spin+=speed*dt;last=t
 }
 g.save();g.translate(x,y);g.globalAlpha=alpha;
 if(!front){
  const aura=g.createRadialGradient(0,0,18,0,0,35+9*q);
  aura.addColorStop(0,'transparent');aura.addColorStop(.22,pull?'#15ffb7ef':q>.16?'#ffb542cb':'#81d7ffb8');aura.addColorStop(1,'transparent');
  g.fillStyle=aura;g.fillRect(-45,-45,90,90);
  // Lensed far arc and secondary photon line.
  for(let i=0;i<2;i++){
   g.strokeStyle=pull?(i?'#c6ffff':'#18ffb2'):i?(q>.16?'#fff6ac':'#e1ffff'):(q>.16?'#ffaf54':'#91bcff');
   g.lineWidth=i?.49:1.25;g.globalAlpha=alpha*(i?.95:.63);
   g.beginPath();g.arc(0,0,21.3+i*1.92+q*.7,2.8,6.44);g.stroke()
  }
 }
 // An unbroken, tapered spiral feeds the disk. Nothing is emitted outwards.
 if(!front&&pull){
  g.save();g.scale(1,.76);g.rotate(-spin*.75);
  for(let i=0;i<3;i++){
   g.rotate(tau/3);g.beginPath();
   g.moveTo(-81,0);g.bezierCurveTo(-70,-48,16,-66,31,-19);
   g.bezierCurveTo(13,-59,-70,-45,-81,0);
   const c=g.createLinearGradient(-81,0,31,0);c.addColorStop(0,'#5efbfa00');c.addColorStop(.58,'#40ffd8bd');c.addColorStop(1,'#edfff8');
   g.fillStyle=c;g.fill()
  }g.restore()
 }
 g.translate(0,2.2);g.rotate(-.152);
 g.beginPath();g.rect(-88,front?-.04:-49,176,49.04);g.clip();
 g.scale(67+q*5,23.7+q*2.4);
 const hot=sat(q*2.6);
 g.save();g.rotate(spin);
 if(hot<1){g.globalAlpha=alpha*(1-hot);g.drawImage(disk(false),-1,-1,2,2)}
 if(hot>0){g.globalAlpha=alpha*hot;g.drawImage(disk(pull?2:1),-1,-1,2,2)}
 g.restore();g.globalCompositeOperation='lighter';
 // Continuous fine ribbons lie in the same plane as the gas lanes.
 for(let i=0;i<(quality===2?3:6);i++){
  const r=.59+i*.033,a=spin*(1.51-i*.063)+i*2.39996,len=2.9;
  g.globalAlpha=alpha*(.26+.18*Math.cos(i*3.5+spin*.77));
  g.fillStyle=pull?'#67ffcf':hot>.5?'#ffca61':'#84deff';
  g.beginPath();g.arc(0,0,r,a-len,a);
  for(let j=1;j<=24;j++){
   const u=j/24,b=a-len*u,k=r+(.009+.015*q)*Math.sin(u*Math.PI);
   g.lineTo(k*Math.cos(b),k*Math.sin(b))
  }g.closePath();g.fill()
 }
 g.restore()
}
return {orbit,eyes,body,version:'18.0'}
})();
