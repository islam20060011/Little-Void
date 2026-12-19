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
   d[h+3]=255*sat(a)*sat((1-r)*13)*sat((r-.36)*20)
  }
  g.putImageData(im,0,0)
 })
}
function orbit(g,x,y,alpha,t,front,q=0){
 q=sat(q||0);
 if(!front&&last!==t){
  const dt=Math.max(0,Math.min(.07,t-last));
  speed+=(.67+q*q*3.9-speed)*(1-Math.exp(-dt*9));spin+=speed*dt;last=t
 }
 g.save();g.translate(x,y);g.globalAlpha=alpha;
 if(!front){
  const aura=g.createRadialGradient(0,0,18,0,0,35+9*q);
  aura.addColorStop(0,'transparent');aura.addColorStop(.22,q>.16?'#ffb542cb':'#81d7ffb8');aura.addColorStop(1,'transparent');
  g.fillStyle=aura;g.fillRect(-45,-45,90,90);
  // Lensed far arc and secondary photon line.
  for(let i=0;i<2;i++){
   g.strokeStyle=i?(q>.16?'#fff6ac':'#e1ffff'):(q>.16?'#ffaf54':'#91bcff');
   g.lineWidth=i?.49:1.25;g.globalAlpha=alpha*(i?.95:.63);
   g.beginPath();g.arc(0,0,21.3+i*1.92+q*.7,2.8,6.44);g.stroke()
  }
 }
 if(!front&&q>.05){
   g.globalCompositeOperation='lighter';
   const n=quality===2?7:17;
   for(let i=0;i<n;i++){
    const f=(spin*.26+i*.618)%1,a=i*2.4+f*2.2,r=23+(1-f)*(1-f)*42;
    g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r*.68);g.rotate(a+f*1.53);
    g.globalAlpha=alpha*q*Math.sin(f*Math.PI)*.85;g.fillStyle=i%3?'#ffc56d':'#fafff4';
    g.beginPath();g.moveTo(-3,0);g.quadraticCurveTo(.1,-1.27,3.4,0);g.quadraticCurveTo(.2,.73,-3,0);g.fill();g.restore()
   }
   g.globalCompositeOperation='source-over'
 }
 g.translate(0,2.2);g.rotate(-.152);
 g.beginPath();g.rect(-88,front?-.04:-49,176,49.04);g.clip();
 g.scale(67+q*5,23.7+q*2.4);
 const hot=sat(q*2.6);
 g.save();g.rotate(spin);
 if(hot<1){g.globalAlpha=alpha*(1-hot);g.drawImage(disk(false),-1,-1,2,2)}
 if(hot>0){g.globalAlpha=alpha*hot;g.drawImage(disk(true),-1,-1,2,2)}
 g.restore();g.globalCompositeOperation='lighter';
 const n=quality===2?8:16;
 for(let i=0;i<n;i++){
  const r=.51+(i*.618%1)*.36,a=spin*(1.76-r*1.18)+i*2.39996,len=.35+((i*37)%17)*.055;
  g.globalAlpha=alpha*(.41+.37*Math.cos(i*3.5+spin*.77));
  g.fillStyle=i%4===0?'#fffef3':hot>.5?'#ffca61':'#6fddff';
  g.beginPath();g.arc(0,0,r,a-len,a);g.arc(0,0,r+.011+.008*q,a,a-len,true);g.fill();
  if(i%4===0){g.beginPath();g.ellipse(r*Math.cos(a),r*Math.sin(a),.05,.023,a+1.57,0,tau);g.fill()}
 }
 g.restore()
}
return {orbit,eyes,body,version:'17.0'}
})();
