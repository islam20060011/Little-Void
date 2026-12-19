// Motion shared between the village and the Hanging City.
// Simulation is driven by game time. Platform colliders never follow visual shake.
const LivingWorld=(()=>{
 const sheet=asset163('city/air.webp'),cells=[[10,136,612,399],[630,22,617,598],[26,795,594,275],[638,748,609,346]];
 const parts=[],flags=new Map(),lamps=new Map();
 let wind=0,flock=-30,flockX=0,flockY=0,spark=-30,launch=-30,boatX=0,storm=0,sweep=0;
 const sin=Math.sin,cos=Math.cos;
 function piece(k,x,y,w,h){
  if(sheet.naturalWidth)ctx.drawImage(sheet,...cells[k],x,y,w,h)
 }
 function reset(){
  parts.length=0;flags.clear();lamps.clear();wind=sweep=storm=0;spark=launch=-30;
  flock=-.6;flockX=525;flockY=220
 }
 function event(k,x,y){
  if(gustReduced)return;
  if(k==='bell'||k==='beacon'){
   flock=time;flockX=x;flockY=y-80;
   if(k==='beacon'){launch=time;boatX=x}
  }
  if(k==='flash'||k==='break')spark=time;
  if(k==='wind')wind=1;
  if(k==='thunder')storm=1;
  if(k==='wake')sweep=1;
  const n=({break:22,wind:23,beacon:12,wake:9,rock:15,flash:13,bell:14,thunder:16})[k]||0;
  for(let i=0;i<(quality===2?n*.45:n);i++){
   const b=i*2.4,s=65+Math.random()*174;
   parts.push({x:x+sin(i*55)*16,y,vx:s*cos(b),vy:k==='wind'?-157-s:-87+sin(b)*s,age:0,life:.57+Math.random()*.7,angle:b,spin:Math.random()*10-5,size:1.6+Math.random()*4.6,k})
  }
  if(parts.length>96)parts.splice(0,parts.length-96)
 }
 function cityLift(){return inCity&&City.gravity}
 function step(dt){
  wind*=Math.exp(-dt*1.8);storm*=Math.exp(-dt*4.6);sweep*=Math.exp(-dt*4);
  if(gustReduced)return;
  for(const z of parts){
   z.age+=dt;z.angle+=z.spin*dt;z.vy+=dt*(z.k==='wind'?67:z.k==='rock'?685:357);
   z.vx+=dt*(wind*280-z.vx*.78);z.x+=z.vx*dt;z.y+=z.vy*dt
  }
  compact(parts,z=>z.age<z.life);
  for(const [i,v] of lamps){
   if(time-v.seen>1){lamps.delete(i);continue}
   const delta=v.x-(P.x+17-camX),push=Math.exp(-Math.abs(delta)*.008);
   const lift=cityLift()|| (atkCharging?clamp(atkCharge/.7,0,1):0);
   const drive=.42*sin(time*1.53+i)-wind*3+push*(lift*Math.sign(delta)*2.4-(P.dash?P.face*9:0));
   v.v+=(drive-7.7*v.a-1.6*v.v)*dt;v.a=clamp(v.a+v.v*dt,-.46,.46)
  }
  // Damped, linked cloth cross-sections. Fixed at mast, free at the tip.
  for(const [i,f] of flags){
   if(time-f.seen>1){flags.delete(i);continue}
   const near=clamp(1-Math.abs(f.x-(P.x+17-camX))/255,0,1);
   for(let j=1;j<f.y.length;j++){
    const q=j/(f.y.length-1),prev=f.y[j-1],next=f.y[j+1]??f.y[j];
    let force=(prev+next-2*f.y[j])*410-88*f.y[j]-f.v[j]*8;
    force+=q*(480*sin(time*5.3+i-q*6)+170*sin(time*9+i-q*10)-wind*1530-near*sweep*800);
    f.v[j]+=force*dt;f.y[j]+=f.v[j]*dt
   }
  }
 }
 function swing(i,x){
  let v=lamps.get(i);if(!v){v={a:0,v:0};lamps.set(i,v)}
  v.x=x;v.seen=time;return v.a
 }
 function flag(i,x,y,w){
  if(!sheet.naturalWidth||x>W+10||x< -w-10)return;
  let f=flags.get(i);
  if(!f){f={y:new Float32Array(17),v:new Float32Array(17)};flags.set(i,f)}
  f.x=x;f.seen=time;
  line9(x,y-10,x,y+w*.79,3,'#65402d');line9(x-1,y-10,x-1,y+w*.79,1,'#ffc565');
  const n=quality===2?8:16,m=16/n;
  for(let j=0;j<n;j++){
   const u=f.y[j*m],v=f.y[(j+1)*m];ctx.save();ctx.translate(x+w*j/n,y+u);
   ctx.transform(1,(v-u)*n/w,0,1,0,0);
   ctx.drawImage(sheet,30+j*584/n,795,584/n,275,0,0,w/n+.48,w*.468);ctx.restore()
  }
 }
 function craft(x,y,w,dir,t){
  if(x< -w||x>W+w)return;
  ctx.save();ctx.translate(x,y+sin(t*.77)*9);ctx.scale(dir*w/243,w/243);ctx.rotate(.027*sin(t*.96));
  piece(0,-122,-80,244,160);
  for(let i=0;i<3;i++)halo8(-50+46*i,22+(i===1?8:0),14+3*sin(t*3+i),'#ffc262ce');
  ctx.translate(-112,-10);ctx.rotate(t*9);
  for(let i=0;i<3;i++){
   ctx.rotate(2.094);ctx.fillStyle='#ffd88d';ctx.beginPath();ctx.ellipse(0,7,1.36,8,.17,0,6.29);ctx.fill()
  }
  ctx.restore()
 }
 function birds(t){
  const a=t-flock;if(a<0||a>10)return;
  ctx.save();ctx.globalAlpha=.9*clamp(1-a/10,0,1);
  for(let j=0;j<10;j++){
   const u=Math.max(0,a-j*.072),x=W*.48+(flockX-camX-W*.48)*.62+(j-5)*18+u*(68+j*5),y=flockY-113*(1-Math.exp(-u*1.4))+sin(j*11+u)*17;
   const b=sin(u*10.6+j*.75),span=5+(j%3)*1.45;
   ctx.save();ctx.translate(x,y);ctx.rotate(-.14);ctx.beginPath();
   ctx.moveTo(-span,-b*6);ctx.quadraticCurveTo(-span*.5,-5*b-2,0,0);ctx.quadraticCurveTo(span*.5,-5*b-2,span,-6*b);
   ctx.quadraticCurveTo(span*.53,-2*b,0,1.9);ctx.quadraticCurveTo(-span*.55,-2*b,-span,-6*b);ctx.fillStyle='#27213a';ctx.fill();ctx.restore()
  }
  ctx.restore()
 }
 function distant(city){
  if(gustReduced)return;
  const t=time;
  ctx.save();
  // Sunrise scattering, slow cloud shadows, and high altitude traffic.
  if(quality<2){
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=city?.22:.16;
   for(let i=0;i<4;i++){
    const x=((i*498+camX*.09+t*18)%(W+600))-300;
    halo8(x,90+sin(t*.36+i)*26,232,'#f6d4a574')
   }
   ctx.globalCompositeOperation='source-over'
  }
  ctx.globalAlpha=city?1:.56;
  const span=W+593,flight=((t*(city?39:23)-camX*.16+W*.71+span*21)%span+span)%span;
  if(!city||!City.boss&&t-launch>8&&camX>500)craft(flight-240,city?131:123,city?124:85,1,t);
  if(city){
   const age=t-launch;
   if(age>=0&&age<8&&!City.boss){
    ctx.globalAlpha=clamp((8-age)*1.8,0,1);
    craft(W*.35+(boatX-camX-W*.35)*.58+158+age*88,126+219*Math.exp(-age*1.45),202,1,t)
   }
   for(let i=0;i<6;i++){
    const x=962+i*1415-camX*.256;
    if(x< -250||x>W+230||City.boss)continue;
    const y=78+17*sin(t*.64+i*5);
    ctx.globalAlpha=1;piece(1,x-81,y-39,162,156);
    flag(55+i,x+25,y-14,45)
   }
  }
  ctx.restore();birds(t)
 }
 function front(){
  if(gustReduced)return;
  ctx.save();
  const px=P.x+17-camX,py=P.y+3;
  for(const z of parts){
   const x=z.x-camX;if(x< -20||x>W+20)continue;
   ctx.save();ctx.translate(x,z.y);ctx.rotate(z.angle);ctx.globalAlpha=1-z.age/z.life;
   const r=z.size;ctx.fillStyle=z.k==='rock'?'#815333':z.k==='wind'?'#96fff1':z.k==='wake'?'#70f5ff':'#ffbc57';
   ctx.beginPath();ctx.moveTo(-r*.5,-r);ctx.lineTo(r*.68,-r*.4);ctx.lineTo(r*.39,r);ctx.lineTo(-r,r*.7);ctx.fill();
   line9(-r*.5,-r,r*.68,-r*.4,.9,'#fffbce');ctx.restore()
  }
  // Ember and leaf trajectories are deflected by Void's charge and dash.
  ctx.globalAlpha=.74;
  for(let i=0;i<(quality===2?9:24);i++){
   let x=(223*i+time*(32+i%5*15)-camX*(1.1+(i%4)*.079)+50000)%(W+112)-54;
   let y=45+(i*117+time*(21+i%6*5))%520+sin(i+time*2)*19;
   const dx=x-px,dy=y-py,d=Math.hypot(dx,dy),q=atkCharging?atkCharge/.7:0;
   const b=q*clamp(1-d/265,0,1);
   x-=dx*b*.73+dy*b*.55;y+=dx*b*.55-dy*b*.73-sweep*clamp(1-d/144,0,1)*52;
   if(Math.hypot(x-px,y-py)<(q?115:55))continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(time*(1+i%3)+i);
   ctx.fillStyle=i%3?'#ffe5a1':'#d18e4f';ctx.beginPath();ctx.ellipse(0,0,1.25+Math.abs(sin(time*3+i)),.6+(i%4)*.2,0,0,6.29);ctx.fill();ctx.restore()
  }
  if(storm>.02){ctx.globalAlpha=storm*.17;ctx.fillStyle='#bae8ff';ctx.fillRect(-12,-12,W+24,564)}
  const a=time-spark;
  if(a>=0&&a<.36){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.43*(1-a/.36);halo8(px,py,174,'#ffb35f8d')}
  ctx.restore()
 }
 return {reset,step,event,distant,front,swing,flag,piece}
})();
