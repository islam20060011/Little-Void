'use strict';
function draw(t){if(!hub.hidden){title16(t);return}if(dojo)return drawDojo(t);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#302c42';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(scale,0,0,scale,ox+(Math.random()-.5)*shake*scale,oy+(renderCamY+(Math.random()-.5)*shake)*scale);
 ctx.save();ctx.beginPath();ctx.rect(-80,-80,W+160,H+160);ctx.clip();
 drawWorldBack(t);
 for(const s of solids){const x=s.x-camX,w=s.w;if(!viewNear(s.x,w,60))continue;
 if(s.w>140&&s.h<=22&&s.y>=170&&s!==dropPlat){
 ctx.save();ctx.globalAlpha=.57;
 let ah=Math.min(164,w*.42);
 for(let side of [.103,.897]){
 let u=x+w*side,top=s.y+ah+2,sw=w*.112;
 if(city13.naturalWidth&&top<H+40){
 let fade=ctx.createLinearGradient(0,top,0,H+45);fade.addColorStop(0,'#2b20368c');fade.addColorStop(1,'#47304c14');
 ctx.fillStyle=fade;ctx.fillRect(u-sw*.5,top,sw,H+55-top);
 for(let yy=top;yy<H+50;yy+=65){ctx.globalAlpha=.43*clamp((H+56-yy)/134,0,1);ctx.drawImage(city13,59,246,80,104,u-sw*.5,yy,sw,66)}
 ctx.globalAlpha=.57}}
 part13(0,x+w/2,s.y+ah*.5+8,w,ah);ctx.restore()}
}
 drawV5Dress(t);
 if(paint12.naturalWidth){
 for(const s of solids)if(s.w>173&&viewNear(s.x,s.w,40)){
 for(let j=0;j<s.w-45;j+=153){
 let q=s.x+j+32-camX;if(spikes.some(sp=>q+camX>sp.x-52&&q+camX<sp.x+sp.w+52)||q<-90||q>W+90||Math.abs(q+camX-260)<113||pads.some(p=>Math.abs(p.x+22-camX-q)<64))continue;
 let h=22+lrnd(s.x+j,52)*28;ctx.save();ctx.translate(q,s.y+4);ctx.globalAlpha=.83;ctx.rotate(gustReduced?0:Math.sin(q*.005+t)*.039);
 art12(3,-.76*h,-h,h*1.5,h);ctx.restore()
 }}}
 drawOpeningBell(t);
 {const x=gravWell.x-camX;if(x>-140&&x<W+140)liftMechanism(x,gravWell.y,gravWell.w,gravWell.h,t)}
 // منارات حفظ: بلورة قلب عائمة تتفاعل مع اقتراب فويد ولمسه، لا علم
 if(!v7Checkpoints(t))for(const checkpoint of checkpoints){const x=checkpoint.x-camX;if(x>-110&&x<W+110){
  const cx=x+22,base=checkpoint.y+84,near=clamp(1-Math.hypot(P.x+17-(checkpoint.x+22),P.y+17-(checkpoint.y+42))/190,0,1);
  const on=checkpoint.on,touch=checkpoint.touch||0,bob=Math.sin(t*2.6+checkpoint.x*.01)*(3+near*3);
  ctx.save();ctx.translate(cx,base);
  // دائرة رونات على الأرض تستجيب للقرب والتشغيل
  ctx.strokeStyle=on?'rgba(103,232,249,.9)':'rgba(148,163,184,.55)';ctx.lineWidth=2.4;ctx.setLineDash([8,6]);ctx.lineDashOffset=-t*(on?46:16);
  ctx.beginPath();ctx.ellipse(0,2,38+near*8+touch*18,10+near*2,0,0,6.29);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle=on?'rgba(253,230,138,.75)':'rgba(100,116,139,.45)';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.ellipse(0,2,27+Math.sin(t*3)*2,7,0,0,6.29);ctx.stroke();
  // قاعدة حجرية صغيرة ببلورات جانبية
  const pg=ctx.createLinearGradient(0,-24,0,4);pg.addColorStop(0,'#3b2a63');pg.addColorStop(1,'#170d33');
  ctx.fillStyle=pg;ctx.beginPath();ctx.moveTo(-24,2);ctx.lineTo(-14,-20);ctx.lineTo(14,-20);ctx.lineTo(24,2);ctx.closePath();ctx.fill();
  ctx.strokeStyle=checkpoint.boss?'#fbbf24':'#67e8f9';ctx.lineWidth=2;ctx.stroke();
  const caustic=ctx.createRadialGradient(0,-19,1,0,-19,24);
  caustic.addColorStop(0,on?'rgba(165,243,252,.55)':'rgba(148,163,184,.28)');caustic.addColorStop(1,'rgba(103,232,249,0)');
  ctx.fillStyle=caustic;ctx.beginPath();ctx.ellipse(0,-19,23,5.5,0,0,6.29);ctx.fill();
  for(const d of[-1,1]){ctx.save();ctx.translate(d*23,-10+Math.sin(t*3+d)*2);ctx.rotate(d*(.25+near*.25));ctx.scale(.78,.78);
   const sg=ctx.createLinearGradient(0,-13,0,10);sg.addColorStop(0,on?'#a5f3fc':'#94a3b8');sg.addColorStop(1,on?'#6d28d9':'#334155');
   ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(5,0);ctx.lineTo(0,10);ctx.lineTo(-5,0);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(253,230,138,.55)';ctx.lineWidth=1;ctx.stroke();ctx.restore()}
  if(on){const beam=ctx.createLinearGradient(0,-168,0,-18);
   beam.addColorStop(0,'rgba(103,232,249,0)');beam.addColorStop(1,checkpoint.boss?'rgba(253,230,138,.42)':'rgba(103,232,249,.38)');
   ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(-7,-24);ctx.lineTo(0,-168);ctx.lineTo(7,-24);ctx.closePath();ctx.fill()}
  // بلورة القلب: تكبر وتتوهج كل ما تقرب، وتنبض عند اللمس
  const sc=(checkpoint.boss?1.18:1)*(1+near*.16+touch*.28);
  ctx.save();ctx.translate(0,-48+bob);ctx.scale(sc,sc);ctx.rotate(Math.sin(t*1.8)*.08);
  {const halo=ctx.createRadialGradient(0,0,4,0,0,40+near*10);
   halo.addColorStop(0,on?'rgba(103,232,249,.34)':'rgba(148,163,184,.20)');halo.addColorStop(1,'rgba(103,232,249,0)');
   ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,40+near*10,0,6.29);ctx.fill()}
  const facet=(pts,stops)=>{const g=ctx.createLinearGradient(-16,-30,16,32);
   for(const [at,col] of stops)g.addColorStop(at,col);ctx.fillStyle=g;ctx.beginPath();
   pts.forEach((pt,i)=>ctx[i?'lineTo':'moveTo'](pt[0],pt[1]));ctx.closePath();ctx.fill()};
  const hi=on?'#ffffff':'#e2e8f0',mid=on?'#67e8f9':'#94a3b8',deep=checkpoint.boss?'#b45309':(on?'#5b21b6':'#334155');
  facet([[0,-30],[-17,-8],[-6,-6]],[[0,hi],[.55,mid],[1,deep]]);
  facet([[0,-30],[-6,-6],[5,-7]],[[0,hi],[.5,on?'#cffafe':'#cbd5e1'],[1,mid]]);
  facet([[0,-30],[5,-7],[17,-8]],[[0,mid],[.6,checkpoint.boss?'#f59e0b':'#8b5cf6'],[1,deep]]);
  facet([[-17,-8],[-10,24],[-3,8],[-6,-6]],[[0,mid],[.65,deep],[1,'#170d33']]);
  facet([[-6,-6],[-3,8],[0,32],[5,7],[5,-7]],[[0,hi],[.38,on?'#22d3ee':'#7c8aa0'],[1,deep]]);
  facet([[5,-7],[5,7],[10,24],[17,-8]],[[0,checkpoint.boss?'#fbbf24':'#a78bfa'],[.7,deep],[1,'#170d33']]);
  facet([[-10,24],[0,32],[-3,8]],[[0,deep],[1,'#0f0a24']]);
  facet([[0,32],[10,24],[5,7]],[[0,mid],[1,'#0f0a24']]);
  ctx.save();ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(17,-8);ctx.lineTo(10,24);ctx.lineTo(0,32);ctx.lineTo(-10,24);ctx.lineTo(-17,-8);ctx.closePath();ctx.clip();
  const core=ctx.createRadialGradient(-2,-4,1,-2,-4,19);
  core.addColorStop(0,on?'rgba(255,255,255,.95)':'rgba(226,232,240,.55)');
  core.addColorStop(.38,on?'rgba(165,243,252,.55)':'rgba(148,163,184,.28)');core.addColorStop(1,'rgba(124,58,237,0)');
  ctx.fillStyle=core;ctx.beginPath();ctx.ellipse(-2,-3,11,19,.12,0,6.29);ctx.fill();
  ctx.save();ctx.translate(-1,-2);ctx.rotate(t*.5+checkpoint.x*.01);ctx.globalAlpha=.45;
  for(let i=0;i<3;i++){ctx.strokeStyle=i?'rgba(255,255,255,.5)':'rgba(253,224,71,.6)';ctx.lineWidth=2.4;
   ctx.beginPath();ctx.arc(0,0,5+i*4.5,i*2.1,i*2.1+3.8);ctx.stroke()}
  ctx.restore();ctx.globalAlpha=1;
  for(let i=0;i<12;i++){const a=i*2.399+t*.3,r=4+(i%4)*3.6;
   ctx.fillStyle=`rgba(255,255,255,${.4+.55*Math.abs(Math.sin(t*3+i*1.7))})`;
   ctx.beginPath();ctx.arc(Math.cos(a)*r,-2+Math.sin(a)*r*1.5,1.05,0,6.29);ctx.fill()}
  ctx.translate(-7+near*3,0);ctx.rotate(.42);ctx.fillStyle='rgba(255,255,255,.32)';ctx.fillRect(-3,-38,5,76);
  ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(4,-38,2.5,76);ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;ctx.beginPath();
  ctx.moveTo(0,-30);ctx.lineTo(-6,-6);ctx.lineTo(-3,8);ctx.lineTo(0,32);
  ctx.moveTo(0,-30);ctx.lineTo(5,-7);ctx.lineTo(5,7);ctx.lineTo(0,32);
  ctx.moveTo(-17,-8);ctx.lineTo(-6,-6);ctx.lineTo(5,-7);ctx.lineTo(17,-8);ctx.stroke();
  ctx.strokeStyle=on?'#fde68a':'rgba(226,232,240,.75)';ctx.lineWidth=2.1;ctx.beginPath();
  ctx.moveTo(0,-30);ctx.lineTo(17,-8);ctx.lineTo(10,24);ctx.lineTo(0,32);ctx.lineTo(-10,24);ctx.lineTo(-17,-8);ctx.closePath();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2.4;ctx.beginPath();
  ctx.moveTo(-1,-29);ctx.lineTo(-15,-10);ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-6,-17,3.2+near*1.3,5.2,-.45,0,6.29);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1.3;ctx.beginPath();
  const sp=6+near*3;ctx.moveTo(9,-22-sp);ctx.lineTo(9,-22+sp);ctx.moveTo(9-sp,-22);ctx.lineTo(9+sp,-22);ctx.stroke();
  // حلقة أفق حدث صغيرة مائلة حوالينها زي Void نفسه، وجواهره البنفسجية بتلف حواليها
  ctx.save();ctx.rotate(-.22);ctx.globalCompositeOperation='lighter';
  const hg=ctx.createLinearGradient(-34,0,34,0);
  hg.addColorStop(0,'rgba(124,58,237,0)');hg.addColorStop(.3,checkpoint.boss?'rgba(251,191,36,.75)':'rgba(167,139,250,.8)');
  hg.addColorStop(.55,'rgba(255,255,255,.9)');hg.addColorStop(.8,'rgba(103,232,249,.75)');hg.addColorStop(1,'rgba(103,232,249,0)');
  ctx.strokeStyle=hg;ctx.lineWidth=3.2;ctx.beginPath();ctx.ellipse(0,2,33,8.5,0,.15*Math.PI,.92*Math.PI);ctx.stroke();
  ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,2,33,8.5,0,1.08*Math.PI,1.92*Math.PI);ctx.stroke();
  ctx.restore();
  for(let i=0;i<5;i++){const a=t*(1.1+(i%3)*.35)+i*1.256,depth=Math.sin(a);
   const gx=Math.cos(a)*30,gy=2+depth*8,gk=.65+.45*((depth+1)/2);
   const im=gemSprites[i%gemSprites.length];
   ctx.save();ctx.translate(gx,gy);ctx.rotate(a*.4);ctx.globalAlpha=.55+.45*((depth+1)/2);
   if(im&&im.complete&&im.naturalWidth){ctx.beginPath();ctx.arc(0,0,5.2*gk,0,6.29);ctx.clip();
    ctx.drawImage(im,-5.6*gk,-5.6*gk,11.2*gk,11.2*gk)}
   else drawCuteCrystal(4.6*gk,['#f5d0fe','#c084fc','#581c87','rgba(192,132,252,.4)'],t,i*1.7);
   ctx.restore()}
  ctx.restore();
  for(let i=0;i<5;i++){const pr=(t*.55+i/5)%1,a=i*1.7+t*2.2;
   ctx.fillStyle=on?'rgba(165,243,252,.9)':'rgba(148,163,184,.55)';ctx.beginPath();
   ctx.arc(Math.cos(a)*(24+near*8),-18-pr*58+bob,1.8+pr*1.6,0,6.29);ctx.fill()}
  ctx.restore()}}
 // بوابة الهدف: قوس حجري بعمودين ودوامة مجرة ورونات دوارة
 if(!v7Exit(t)&&viewNear(goal.x,goal.w)){const gx=goal.x-camX;ctx.save();ctx.translate(gx+32,goal.y+92);
  const pg=ctx.createRadialGradient(0,-46,4,0,-46,72);
  pg.addColorStop(0,'rgba(255,255,255,.98)');pg.addColorStop(.35,'rgba(103,232,249,.85)');
  pg.addColorStop(.7,'rgba(124,58,237,.55)');pg.addColorStop(1,'rgba(124,58,237,0)');
  ctx.fillStyle=pg;ctx.beginPath();ctx.ellipse(0,-46,44,66,0,0,6.29);ctx.fill();
  ctx.save();ctx.translate(0,-46);ctx.rotate(t*.9);
  for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(255,255,255,${.75-i*.2})`;ctx.lineWidth=3-i*.7;
   ctx.beginPath();ctx.ellipse(0,0,34-i*8,52-i*11,.4,0,4.6);ctx.stroke()}ctx.restore();
  for(const sx of[-52,38]){const cg=ctx.createLinearGradient(0,-118,0,0);
   cg.addColorStop(0,'#4c1d95');cg.addColorStop(1,'#1e1038');ctx.fillStyle=cg;
   rr(sx,-112,14,112,5);ctx.fill();ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;rr(sx,-112,14,112,5);ctx.stroke();
   ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(sx+7,-120,7+Math.sin(t*4+sx)*1.6,0,6.29);ctx.fill()}
  ctx.strokeStyle='#fbbf24';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,-62,52,Math.PI,0);ctx.stroke();
  ctx.fillStyle='#fde68a';ctx.beginPath();
  for(let i=0;i<8;i++){const r=i%2?6:14,a=i*Math.PI/4+t*1.6;
   ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,-126+Math.sin(a)*r)}ctx.closePath();ctx.fill();
  for(let i=0;i<11;i++){const a=t*2.4+i*.57;ctx.fillStyle='#fff';ctx.beginPath();
   ctx.arc(Math.cos(a)*48,-46+Math.sin(a)*66,2.4,0,6.29);ctx.fill()}
  // نجوم تنشفط لدوامة البوابة + درجات حجرية وبلورات على العمودين
  for(let i=0;i<9;i++){const pr=((t*.35+i/9)%1),a=i*2.4+t*1.8,r=86*(1-pr)+8;
   ctx.fillStyle=`rgba(165,243,252,${.25+pr*.75})`;ctx.beginPath();
   ctx.arc(Math.cos(a)*r,-46+Math.sin(a)*r*1.25,1.6+pr*1.8,0,6.29);ctx.fill()}
  ctx.fillStyle='#241447';rr(-66,-8,132,8,3);ctx.fill();rr(-54,-16,108,8,3);ctx.fill();
  ctx.fillStyle='rgba(103,232,249,.85)';ctx.fillRect(-66,-9,132,2);
  for(const sx of[-45,45])for(let i=0;i<3;i++){ctx.save();ctx.translate(sx,-26-i*34);
   ctx.rotate(Math.sin(t*2+i+sx)*.3);ctx.fillStyle='#c084fc';
   ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(4.5,0);ctx.lineTo(0,8);ctx.lineTo(-4.5,0);ctx.fill();ctx.restore()}
  ctx.fillStyle='#fde68a';ctx.font='900 15px system-ui';ctx.textAlign='center';
  ctx.fillText(tr16('✨ بوابة النجوم ✨'),0,-142);
  ctx.restore()}
 for(const s of solids)drawSolid(s);ground15();
 for(const m of movers){drawSolid(m);
  ctx.strokeStyle='rgba(251,191,36,.55)';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.lineDashOffset=-t*36;
  ctx.beginPath();ctx.moveTo(m.cx+52-camX,m.cy-56);ctx.lineTo(m.cx+52-camX,m.cy+74);ctx.stroke();ctx.setLineDash([])}
 bridgeMechanism(t);
 // لوحة ضغط + صندوق
 if(viewNear(plate.x,plate.w)||viewNear(crate.x,crate.w)){const x=plate.x-camX;
  if(!crate.latched){ctx.strokeStyle='rgba(253,224,71,.75)';ctx.lineWidth=2.6;ctx.setLineDash([7,7]);
   ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.moveTo(crate.x+48-camX,crate.y+21);
   ctx.lineTo(plate.x+32-camX,plate.y-16);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#fde68a';ctx.font='900 18px system-ui';ctx.textAlign='center';
   ctx.fillText('➜ ⭐',plate.x+32-camX,plate.y-24)}
  const plateY=plate.y+(crate.latched?3:0);
  if(!mechanism(5,x,plateY-3,plate.w,10)){ctx.fillStyle=crate.latched?'#22d3ee':'#fbbf24';rr(x,plateY,plate.w,8,4);ctx.fill()}
  if(crate.latched){ctx.fillStyle='#a3ffef';ctx.fillRect(x+plate.w*.27,plateY-2,plate.w*.46,1.6)}
  const cx=crate.x-camX;ctx.save();ctx.translate(cx+21,crate.y+21);
  ctx.rotate(crate.latched?0:clamp(crate.vx*.0006,-.14,.14));
  if(!propTo(ctx,1,-22,-22,44,44)){const g=ctx.createLinearGradient(0,-21,0,21);g.addColorStop(0,'#4c1d95');g.addColorStop(1,'#1e1038');
  ctx.fillStyle=g;rr(-21,-21,42,42,8);ctx.fill();
  ctx.strokeStyle='#67e8f9';ctx.lineWidth=2.4;rr(-21,-21,42,42,8);ctx.stroke();
  ctx.fillStyle='#fde68a';ctx.beginPath();
  for(let i=0;i<8;i++){const r=i%2?5:12,a=i*Math.PI/4+t*(crate.latched?0:1.4);
   ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  ctx.closePath();ctx.fill();}ctx.restore()}
 // منصات انهيار: حجر متشقق يهتز تحذيرًا قبل السقوط
 for(const c of crumbles){if(c.state==='gone')continue;const x=c.x-camX;if(x<-140||x>W+140)continue;
  const shx=c.state==='shake'?Math.sin(66*c.t)*2:0;
  ctx.save();ctx.globalAlpha=.72;
  if(c.state==='shake')rubble16(x+c.w*.5,c.oy+16,c.t,5);
  if(c.state==='fall')plume16(x+c.w*.5,c.oy+16,c.vy/1600,110,.83);
  ctx.restore();
  if(!drawV5Terrain(c,true,shx)){ctx.fillStyle=c.state==='shake'?'#7c2d12':'#4c1d95';rr(x+shx,c.y,c.w,c.h,5);ctx.fill();
  ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;rr(x+shx,c.y,c.w,c.h,5);ctx.stroke();
  ctx.strokeStyle='rgba(253,230,138,.95)';ctx.beginPath();
  ctx.moveTo(x+18+shx,c.y+2);ctx.lineTo(x+34+shx,c.y+12);ctx.moveTo(x+62+shx,c.y+2);ctx.lineTo(x+78+shx,c.y+13);
  ctx.moveTo(x+96+shx,c.y+2);ctx.lineTo(x+108+shx,c.y+11);ctx.stroke()}}
 // جرس نجمي معلق بسلسلة فوق باب التيار
 if(!v7HangingBell(t)){const x=bell.x-camX;if(x>-90&&x<W+90){ctx.save();ctx.translate(x,236);
  ctx.strokeStyle='#94a3b8';ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(0,-46);ctx.lineTo(0,34);ctx.stroke();ctx.setLineDash([]);
  ctx.rotate(Math.sin(t*7)*.45*bell.swing+Math.sin(t*1.6)*.06);ctx.translate(0,60);
  ctx.fillStyle=bell.on?'rgba(103,232,249,.3)':'rgba(251,191,36,.3)';ctx.beginPath();ctx.arc(0,0,36+Math.sin(t*4)*3,0,6.29);ctx.fill();
   const bg=ctx.createLinearGradient(-20,-26,20,26);
   bg.addColorStop(0,'#fffbeb');bg.addColorStop(.4,'#fbbf24');bg.addColorStop(.78,'#d97706');bg.addColorStop(1,'#92400e');
   ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(-20,18);ctx.quadraticCurveTo(-20,-18,0,-24);
   ctx.quadraticCurveTo(20,-18,20,18);ctx.lineTo(24,24);ctx.lineTo(-24,24);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(255,251,235,.85)';ctx.lineWidth=1.6;ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();
   ctx.moveTo(-13,14);ctx.quadraticCurveTo(-15,-12,-4,-20);ctx.quadraticCurveTo(-8,-4,-7,14);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(146,64,14,.65)';ctx.lineWidth=1.4;ctx.beginPath();
   ctx.moveTo(-21,10);ctx.quadraticCurveTo(0,17,21,10);ctx.stroke();
   ctx.save();ctx.translate(0,31);ctx.rotate(Math.sin(t*7)*.3*bell.swing);
   drawCuteCrystal(6.5,['#ffffff','#67e8f9','#155e75','rgba(103,232,249,.45)'],t,3.3);ctx.restore();
   ctx.fillStyle='#451a03';ctx.font='900 15px system-ui';ctx.textAlign='center';ctx.fillText('🔔',0,8);ctx.restore()}}
 // تيار كوني: خطوط سرعة يمينًا تبين اتجاه الدفع
 {const x=current.x-camX;if(x+current.w>0&&x<W){
  ctx.fillStyle='rgba(34,211,238,.06)';ctx.fillRect(Math.max(0,x),current.y,Math.min(W,current.w),current.h);
  ctx.strokeStyle='rgba(103,232,249,.55)';ctx.lineWidth=2.4;ctx.lineCap='round';
  for(let i=0;i<9;i++){const yy=current.y+24+i*26,xx=x+((t*330+i*137)%current.w);
   ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+44,yy);ctx.stroke();
   ctx.beginPath();ctx.moveTo(xx+44,yy);ctx.lineTo(xx+34,yy-5);ctx.moveTo(xx+44,yy);ctx.lineTo(xx+34,yy+5);ctx.stroke()}}}
 {const x=phase.x-camX;if(x>-60&&x<W+60)phaseMechanism(x,phase.y,phase.w,phase.h,t)}
 for(const g of gates)drawGate14(g,t);
 for(const sw of switches){if(!viewNear(sw.x,0,35))continue;const x=sw.x-camX,y=sw.y+Math.sin(t*3+sw.pulse)*3;
   ctx.save();ctx.translate(x,y);
   ctx.strokeStyle=sw.on?'rgba(103,232,249,.75)':'rgba(240,171,252,.8)';ctx.lineWidth=2;
   ctx.setLineDash([6,7]);ctx.lineDashOffset=-t*30;
   ctx.beginPath();ctx.arc(0,0,sw.r+11+Math.sin(t*5)*2.2,0,6.29);ctx.stroke();ctx.setLineDash([]);
   ctx.rotate(Math.sin(t*2)*.22);
   if(!v7Paint('switch',-18,-18,36,36))drawCuteCrystal(17,sw.on?['#ffffff','#67e8f9','#155e75','rgba(103,232,249,.4)']
     :['#fdf4ff','#e879f9','#701a75','rgba(232,121,249,.42)'],t,sw.x*.01);
   ctx.restore()}
 for(const b of breakables)if(b.alive&&viewNear(b.x,b.w,50)){const x=b.x-camX;
  const bg2=ctx.createRadialGradient(x+18,b.y+34,3,x+18,b.y+34,46);
  bg2.addColorStop(0,`rgba(253,230,138,${.34+.16*Math.sin(t*4)})`);bg2.addColorStop(1,'rgba(253,230,138,0)');
  ctx.fillStyle=bg2;ctx.beginPath();ctx.arc(x+18,b.y+34,46,0,6.29);ctx.fill();
  if(mechanism(4,x-1,b.y,b.w+2,b.h))continue;
  ctx.fillStyle='#4c1d95';rr(x,b.y,b.w,b.h,6);ctx.fill();
  ctx.strokeStyle='#c084fc';ctx.lineWidth=2;rr(x,b.y,b.w,b.h,6);ctx.stroke();
  ctx.strokeStyle='rgba(103,232,249,.95)';ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(x+8,b.y+6);ctx.lineTo(x+20,b.y+26);ctx.lineTo(x+12,b.y+42);ctx.lineTo(x+26,b.y+b.h-6);ctx.stroke()}
 {const linkedBoss=enemies.find(e=>e.type==='boss'&&e.alive&&e.state==='sealed');
  for(const seal of chargeSeals)if(seal.alive)drawV7Seal(seal,t,linkedBoss)}
  for(const s of spikes)if(!s.rockTop||breakables[0].alive)drawSpikes(s);
 if(mode!=='replay')for(const m of deathMarks){const x=m.x-camX;if(x<-50||x>W+50)continue;
  drawRiftMark(x,m.y,t,m.seed||Math.floor(m.x*7+m.y*13),1,1)}
 for(const pad of pads){const x=pad.x-camX;if(x<-60||x>W+60)continue;
  const sq=pad.anim>0?Math.sin(pad.anim*Math.PI):0,topY=pad.y+sq*9-Math.sin(t*3+pad.x)*1.5;
  if(!propTo(ctx,0,x-3,topY-4,pad.w+6,Math.max(10,pad.y+21-topY))){ctx.fillStyle='#164e63';rr(x-2,pad.y+13,pad.w+4,7,3);ctx.fill();
  ctx.strokeStyle='#67e8f9';ctx.lineWidth=3;ctx.beginPath();
  for(let i=0;i<=4;i++){const yy=pad.y+13-(pad.y+13-topY-7)*i/4,
   xx=x+pad.w/2+(i%2?11:-11)*(i&&i<4?1:.4);ctx[i?'lineTo':'moveTo'](xx,yy)}ctx.stroke();
  const spring=ctx.createLinearGradient(0,topY-4,0,topY+7);spring.addColorStop(0,'#eeffff');spring.addColorStop(.25,'#97cdd0');spring.addColorStop(.65,'#456877');spring.addColorStop(1,'#202f48');ctx.fillStyle=spring;rr(x-3,topY-3,pad.w+6,10,4);ctx.fill();}
  ctx.fillStyle='#ecfeff';ctx.font='900 12px system-ui';ctx.textAlign='center';
  ctx.globalAlpha=.65+.35*Math.sin(t*5+pad.x);
  for(let j=0;j<2;j++){const px=x+pad.w/2,py=topY-9-j*7-Math.sin(t*5+pad.x)*2;
 line9(px-6,py,px,py-4,1.8,'#bcfffc');line9(px,py-4,px+6,py,1.8,'#bcfffc')}
 light15(x+pad.w/2,topY,30,.45,'76,231,255');ctx.globalAlpha=1}
 for(const dc of dashCrystals){const x=dc.x-camX;if(x<-50||x>W+50)continue;const y=dc.y+Math.sin(t*3+dc.x)*5;
  ctx.save();ctx.translate(x,y);
  if(dc.taken){const pr=clamp(dc.t/2.5,0,1);ctx.globalAlpha=.3+.4*pr;
   ctx.strokeStyle='#67e8f9';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,17,-Math.PI/2,-Math.PI/2+pr*6.28);ctx.stroke();
   ctx.fillStyle='#a5f3fc';ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.fillText('💨',0,5)}
   else{ctx.strokeStyle='rgba(165,243,252,.75)';ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.lineDashOffset=t*36;
    ctx.beginPath();ctx.arc(0,0,23+Math.sin(t*5)*2,0,6.29);ctx.stroke();ctx.setLineDash([]);
    ctx.save();ctx.rotate(Math.sin(t*2)*.16);
    if(!v7Paint('dashGem',-13,-21,26,42))drawCuteCrystal(14.5,['#ffffff','#22d3ee','#164e63','rgba(34,211,238,.42)'],t,dc.x*.01);ctx.restore();
    ctx.fillStyle='#ecfeff';ctx.font='900 15px system-ui';ctx.textAlign='center';
    ctx.shadowColor='rgba(8,47,73,.9)';ctx.shadowBlur=quality?0:4;ctx.fillText('»',0,6);ctx.shadowBlur=0;
    }
  ctx.restore()}
 for(const sh of shards){if(sh.got)continue;const x=sh.x-camX;if(x<-30||x>W+30)continue;
  const sk=sh.suck||0,y=sh.y+Math.sin(t*2.6+sh.ox)*4*(1-sk);
   ctx.save();if(sh.locked&&breakables[0].alive)ctx.globalAlpha=.5;ctx.translate(x,y);ctx.rotate(t*(1.8+sk*7));ctx.scale((1-sk*.45)*(sh.locked&&breakables[0].alive?.78:1),(1-sk*.45)*(sh.locked&&breakables[0].alive?.78:1));
   if(v7Loaded(1)){v7Glow(0,0,19,.73,'amber');if(v7Paint('shard',-12,-12,24,24)){ctx.restore();continue}}
   const gl=ctx.createRadialGradient(0,0,0,0,0,19);
   gl.addColorStop(0,'rgba(253,230,138,.5)');gl.addColorStop(1,'rgba(253,230,138,0)');
   ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,19,0,6.29);ctx.fill();
   for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);
    const fg=ctx.createLinearGradient(0,-13,0,0);
    fg.addColorStop(0,'#fffbeb');fg.addColorStop(.55,'#fbbf24');fg.addColorStop(1,'#b45309');
    ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(0,-13);
    ctx.quadraticCurveTo(3.4,-4,0,0);ctx.quadraticCurveTo(-3.4,-4,0,-13);ctx.fill();
    ctx.strokeStyle='rgba(255,251,235,.9)';ctx.lineWidth=.9;ctx.stroke();ctx.restore()}
   const core=ctx.createRadialGradient(-1.5,-1.5,0,0,0,6);
   core.addColorStop(0,'#ffffff');core.addColorStop(.55,'#fde68a');core.addColorStop(1,'#d97706');
   ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,0,5.2,0,6.29);ctx.fill();
   ctx.strokeStyle='rgba(255,251,235,.95)';ctx.lineWidth=1.1;ctx.stroke();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-1.8,-2,1.5,0,6.29);ctx.fill();ctx.restore()}
 for(const sw of saws){const x=sw.x-camX,tx1=sw.min-camX,tx2=sw.max-camX;
  if(tx2>-60&&tx1<W+60){ctx.strokeStyle='rgba(148,163,184,.85)';ctx.lineWidth=5;
   ctx.beginPath();ctx.moveTo(tx1,sw.y);ctx.lineTo(tx2,sw.y);ctx.stroke();
   ctx.strokeStyle='rgba(251,191,36,.85)';ctx.lineWidth=2;ctx.setLineDash([8,7]);ctx.lineDashOffset=-t*44;
   ctx.beginPath();ctx.moveTo(tx1,sw.y);ctx.lineTo(tx2,sw.y);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#475569';rr(tx1-7,sw.y-13,14,26,4);ctx.fill();rr(tx2-7,sw.y-13,14,26,4);ctx.fill();
   ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.arc(tx1,sw.y,3.5,0,6.29);ctx.arc(tx2,sw.y,3.5,0,6.29);ctx.fill()}
  if(x>-60&&x<W+60){ctx.fillStyle='#334155';rr(x-9,sw.y-9,18,18,5);ctx.fill();
   ctx.save();ctx.translate(x,sw.y);ctx.rotate(sw.a);if(!propTo(ctx,2,-sw.r,-sw.r,sw.r*2,sw.r*2)){const steel=ctx.createRadialGradient(-3,-4,1,0,0,sw.r);steel.addColorStop(0,'#453243');steel.addColorStop(.48,'#7e6370');steel.addColorStop(.76,'#ab8182');steel.addColorStop(1,'#ffcec3');ctx.fillStyle=steel;ctx.beginPath();
   for(let i=0;i<24;i++){const r=i%2?sw.r*.78:sw.r,a=i*Math.PI/12;ctx[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
   ctx.closePath();ctx.fill();ctx.strokeStyle='#ebc2b1';ctx.lineWidth=.8;ctx.stroke();ctx.fillStyle='#413047';ctx.beginPath();ctx.arc(0,0,7,0,6.29);ctx.fill();ctx.strokeStyle='#d69d87';ctx.stroke();}ctx.restore()}}
 // غبار نجمي منتشر ينجذب بهدوء لفويد
 for(const m of motes){const x=m.x-camX;if(x<-8||x>W+8)continue;
  if(Math.hypot(m.x-P.x-17,m.y-P.y-8)<112){
  const l=Math.min(16,Math.hypot(m.vx,m.vy)*.12);
  if(l>2){ctx.save();ctx.translate(x,m.y);ctx.rotate(Math.atan2(m.vy,m.vx));const g=ctx.createLinearGradient(-l,0,0,0);g.addColorStop(0,'#70dfff00');g.addColorStop(1,'#9ae9ff94');ctx.beginPath();ctx.moveTo(-l,-2);ctx.quadraticCurveTo(-l*.6,1,0,0);ctx.strokeStyle=g;ctx.lineWidth=1.25;ctx.stroke();ctx.restore()}continue}
  ctx.globalAlpha=.35+.5*Math.abs(Math.sin(t*2+m.p));ctx.fillStyle='#c4b5fd';
  if(quality===2||!v7Paint('mote',x-m.r*.4,m.y-m.r*.4,m.r*2.30,m.r*2.30))ctx.fillRect(x,m.y,m.r*1.5,m.r*1.5)}
 ctx.globalAlpha=1;
 // بلورات كونية تتفتح وتتوهج عند اقتراب فويد
 // حاجز شق يقفل بوابة الهدف لحد موت البوس + موجات الأرضية
 if(!v7EndLock(t)&&!bossDefeated){const x=bossGate.x-camX;if(x>-80&&x<W+80){ctx.save();ctx.translate(x+12,0);
  ctx.fillStyle='rgba(69,10,10,.72)';rr(-12,bossGate.y,24,bossGate.h,10);ctx.fill();
  for(let i=0;i<7;i++){const yy=bossGate.y+24+i*44;ctx.strokeStyle=i%2?'rgba(248,113,113,.9)':'rgba(253,230,138,.85)';
   ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-11,yy);ctx.lineTo(11,yy+18);ctx.lineTo(-11,yy+36);ctx.stroke()}
  ctx.fillStyle='#fca5a5';ctx.font='900 14px system-ui';ctx.textAlign='center';ctx.fillText(tr16('🔒 اهزم حارس الشق'),0,bossGate.y-14);ctx.restore()}}
 for(const wv of shockwaves){const x=wv.x-camX;if(x<-70||x>W+70)continue;ctx.save();ctx.translate(x+19,wv.y+18);
  if(v7Loaded(2)){ctx.save();ctx.scale(wv.dir||1,1);v7Glow(0,0,28,.57,'amber');v7Paint('impact',-26,-12,52,23);ctx.restore();ctx.restore();continue}
  ctx.fillStyle='rgba(103,232,249,.32)';ctx.beginPath();ctx.ellipse(0,0,30,12,0,0,6.29);ctx.fill();
  ctx.strokeStyle='#a5f3fc';ctx.lineWidth=3.4;ctx.beginPath();ctx.arc(0,2,20,Math.PI,0);ctx.stroke();
  ctx.strokeStyle='#fde68a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-wv.dir*8,4,13,Math.PI,0);ctx.stroke();ctx.restore()}
 for(const mt of meteors){const x=mt.x-camX;if(x<-70||x>W+70)continue;
  ctx.save();ctx.strokeStyle='rgba(253,224,71,.85)';ctx.lineWidth=2.4;ctx.setLineDash([7,7]);ctx.lineDashOffset=-t*50;
  ctx.beginPath();ctx.ellipse(x,428,34,9,0,0,6.29);ctx.stroke();ctx.setLineDash([]);
  if(mt.warn<=0){ctx.save();ctx.translate(x,mt.y);ctx.rotate(t*4+mt.x*.1);v7Glow(0,0,24,.82,'red');const painted=v7Paint('meteor',-16,-18,32,36);ctx.restore();if(painted){ctx.restore();continue}ctx.globalCompositeOperation='lighter';ctx.fillStyle='#fff7ed';
   ctx.beginPath();ctx.arc(x,mt.y,11,0,6.29);ctx.fill();ctx.fillStyle='rgba(251,191,36,.55)';
   ctx.beginPath();ctx.arc(x,mt.y,20,0,6.29);ctx.fill()}ctx.restore()}
 if(!v7Portals(t))for(const po of portals){const x=po.x-camX;if(x<-90||x>W+90)continue;
  ctx.save();ctx.translate(x,po.y);ctx.rotate(t*.8);
  for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(${i?'192,132,252':'103,232,249'},${.9-i*.22})`;
   ctx.lineWidth=3.4-i*.8;ctx.beginPath();ctx.ellipse(0,0,24-i*6,34-i*8,.3,i*2.1,i*2.1+4.2);ctx.stroke()}
  ctx.restore();ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='#d8ccff';ctx.font='600 11px system-ui';ctx.textAlign='center';
  ctx.shadowColor='rgba(5,2,20,.9)';ctx.shadowBlur=quality?0:5;ctx.fillText(tr16(po.label),x,po.y-46);ctx.restore();
  for(let i=0;i<6;i++){const a=t*2.6+i*1.05;ctx.fillStyle=i%2?'#fde68a':'#a5f3fc';
   ctx.globalAlpha=.55+.45*Math.sin(t*5+i);ctx.beginPath();
   ctx.arc(x+Math.cos(a)*31,po.y+Math.sin(a)*40,2,0,6.29);ctx.fill()}ctx.globalAlpha=1}
 for(const b of blooms){const x=b.x-camX;if(x<-40||x>W+40)continue;
  const d=Math.hypot(P.x+17-b.x,P.y+34-b.y),open=clamp(1-d/240,0,1);
  ctx.save();ctx.translate(x,b.y);ctx.globalAlpha=.55+.45*open;
  if(v7Loaded(1)){if(open>.05)v7Glow(0,-12,18+open*14,open*.82,'lilac');if(v7Paint('bloom',-18-open*4,-25-open*7,36+open*8,26+open*7)){ctx.restore();continue}}
  if(open>.05){const bg=ctx.createRadialGradient(0,-8,2,0,-8,44*open+8);
   bg.addColorStop(0,'rgba(103,232,249,.5)');bg.addColorStop(1,'rgba(103,232,249,0)');
   ctx.fillStyle=bg;ctx.beginPath();ctx.arc(0,-8,44*open+8,0,6.29);ctx.fill()}
  for(let i=-1;i<=1;i++){ctx.save();ctx.rotate(i*(.22+open*.5));ctx.translate(0,-4);
   ctx.fillStyle=i?'rgba(167,139,250,.9)':'#67e8f9';
   ctx.beginPath();ctx.moveTo(0,-13-open*9);ctx.lineTo(4.4,0);ctx.lineTo(0,3);ctx.lineTo(-4.4,0);ctx.fill();ctx.restore()}
  ctx.restore()}
 // لافتات الإرشاد في الخلفية: أقرب لافتة لسه ما اتعلمتش بس، نص صغير شفاف بلا خلفية، فلا تزحم ولا تغطي حدود الأماكن
 {let best=null,bd=1e9;for(const sg of signs){if(learnedSigns.has(sg.k))continue;
   const d=Math.abs(sg.x-(P.x+17));if(d<bd){bd=d;best=sg}}
  if(best&&!(P.x>3910&&P.x<4300&&rope.cut)&&bd<430&&P.x>=760&&best.k!=='dust'&&best.k!=='spring'){const a=(bd<230?1:1-(bd-230)/200)*.62;
   ctx.save();ctx.font='600 11.5px system-ui';ctx.textAlign='center';
   const w=best._w||(best._w=ctx.measureText(best.t).width);
   const x=clamp(best.x-camX,Math.min(w/2+8,W/2),Math.max(W-w/2-8,W/2));
   ctx.globalAlpha=a;ctx.shadowColor='rgba(5,2,20,.9)';ctx.shadowBlur=quality?0:5;
   ctx.fillStyle='rgba(216,204,255,.95)';text14(best.t,x,best.y);
   ctx.shadowBlur=0;ctx.globalAlpha=a*.5;ctx.fillStyle='#a78bfa';
   ctx.beginPath();ctx.arc(x,best.y+7,1.6,0,6.29);ctx.fill();ctx.restore()}}
 lighting12(t);for(const e of enemies)if(e.alive)drawEnemy(e,t);
 for(const o of orbs){if(!viewNear(o.x,0,48))continue;ctx.save();
  let bx=o.x+6-camX,by=o.y+6;
 for(let j=1;j<=6;j++){ctx.globalAlpha=(7-j)/9;line9(bx-o.vx*j*.019,by-o.vy*j*.019,bx-o.vx*(j-1)*.019,by-o.vy*(j-1)*.019,10-j*1.4,o.reflected?'#5fe3ff':'#ff7642')}
 ctx.globalAlpha=1;ctx.fillStyle=o.reflected?'rgba(103,232,249,.3)':'rgba(255,133,116,.3)';
  ctx.beginPath();ctx.arc(o.x-camX+6,o.y+6,15,0,6.29);ctx.fill();
  if(o.reflected||!v7Paint('orb',o.x-camX-4,o.y-4,20,20)){ctx.fillStyle=o.reflected?'#cffafe':'#ffad9c';
  ctx.beginPath();ctx.arc(o.x-camX+6,o.y+6,o.reflected?8.5:7.5,0,6.29);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x-camX+4,o.y+4,2.6,0,6.29);ctx.fill();}
  if(!o.reflected&&mode==='play'&&Math.hypot(o.x+6-(P.x+17),o.y+6-(P.y+17))<118){
   ctx.strokeStyle='rgba(103,232,249,.95)';ctx.lineWidth=2.4;ctx.setLineDash([5,5]);ctx.lineDashOffset=-t*46;
   ctx.beginPath();ctx.arc(o.x-camX+6,o.y+6,16+Math.sin(t*11)*2.4,0,6.29);ctx.stroke();ctx.setLineDash([])}
  if(o.reflected){ctx.strokeStyle='#fbbf24';ctx.lineWidth=2.4;
   ctx.beginPath();ctx.arc(o.x-camX+6,o.y+6,12,0,6.29);ctx.stroke()}ctx.restore()}
 for(const tr of trail){if(!viewNear(tr.x,0,52))continue;const a=1-tr.t/.3;
   if(bodySprite.complete&&bodySprite.naturalWidth){ctx.save();ctx.globalAlpha=.12*a;
    ctx.translate(tr.x-camX+17,tr.y+17);ctx.scale(tr.face*1.12,.9);ctx.drawImage(bodySprite,-23,-25,46,51);ctx.restore()}
   ctx.globalAlpha=.07*a;ctx.fillStyle='#67e8f9';
   ctx.beginPath();ctx.ellipse(tr.x-camX+17-tr.face*26,tr.y+17,24,9,0,0,6.29);ctx.fill()}
  ctx.globalAlpha=1;
 if(mode==='replay'&&replay){
  if(!ghosts.length){ctx.fillStyle='#fff';ctx.font='900 24px system-ui';ctx.textAlign='center';
   ctx.fillText(tr16('👻 مفيش موتات المرة دي — لعب نضيف!'),W/2,54)}
  ghosts.forEach((g,gi)=>{if(!g.length)return;
   const raw=Math.floor(replay.fi)-(gi%5)*12;if(raw<0)return; // كل شبح يبدأ بعد اللي قبله سنة فلا يمشوا فوق بعض
   const idx=Math.min(g.length-1,raw),f=g[idx],done=idx>=g.length-1;
   // أثر الشبح حتى لا يضيع بين الأشباح
   ctx.save();ctx.strokeStyle=`hsla(${185+gi*37},95%,72%,.4)`;ctx.lineWidth=2.4;ctx.beginPath();
   for(let k=Math.max(0,idx-26);k<=idx;k+=2){const q=g[k];
    k===Math.max(0,idx-26)?ctx.moveTo(q[0]-camX+17,q[1]+17):ctx.lineTo(q[0]-camX+17,q[1]+17)}
   ctx.stroke();ctx.restore();
   ctx.save();
   ctx.fillStyle=`hsla(${185+gi*37},95%,82%,.95)`;ctx.font='900 13px system-ui';ctx.textAlign='center';
   ctx.fillText('#'+(gi+1),f[0]-camX+17,f[1]-24);ctx.restore();
   if(done){const m=deathMarks[gi]; // الشق يظهر لما الشبح يوصل له وينتهي عنده بالظبط
    const ex=(m?m.x:g[g.length-1][0]+17)-camX,ey=m?m.y:g[g.length-1][1]+17;
    if(ex>-50&&ex<W+50)drawRiftMark(ex,ey,t,m?m.seed:gi*101+7,1.12,1)}
   drawVoid(f[0]-camX,f[1],f[2],done?.2:.34+.09*(gi%4),t,.92)}); // شفاف سنة كشبح فعلًا وبدرجة مختلفة لكل شبح
  ctx.textAlign='center';
   ctx.fillStyle='rgba(11,6,32,.66)';rr(70,H-44,W-140,26,13);ctx.fill();
   ctx.strokeStyle='rgba(196,181,253,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(92,H-31);ctx.lineTo(W-92,H-31);ctx.stroke();
   ctx.fillStyle='#fde68a';ctx.font='900 14px system-ui';ctx.fillText('🏁',W-78,H-25);ctx.fillText('▶',82,H-25);
   deathMarks.forEach((m,gi)=>{const g=ghosts[gi];if(!g||!g.length)return;
    if(Math.floor(replay.fi)-(gi%5)*12<g.length-1)return; // الشق على الخريطة لما شبحه يوصل بس
    drawRiftMark(92+(W-184)*clamp(m.x/LEVEL_W,0,1),H-31,t,m.seed,.3,.95)})
   ghosts.forEach((g,gi)=>{if(!g.length)return;const idx=Math.min(g.length-1,Math.max(0,Math.floor(replay.fi)-(gi%5)*12));
    ctx.fillStyle=`hsl(${185+gi*37},95%,72%)`;ctx.beginPath();
    ctx.arc(92+(W-184)*clamp(g[idx][0]/LEVEL_W,0,1),H-31,5,0,6.29);ctx.fill()})}
 else if(mode!=='menu'){
  if(respawnT>0&&mode==='play'){ // بعث نظيف: نجوم تلتف وتتكوّن فويد بلا فريمات مشوهة، والتحكم شغال فورًا
   const pr=1-respawnT/.48,e=1-Math.pow(1-pr,3);
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let i=0;i<16;i++){const a=i/16*6.28+pr*7.5,r=(1-e)*54+8;
    const sx=P.x-camX+17+Math.cos(a)*r,sy=P.y+15+Math.sin(a)*r*.62;
    ctx.globalAlpha=Math.min(1,(1-pr)*1.8);ctx.fillStyle=i%4?'#a5f3fc':'#fde68a';
    ctx.beginPath();ctx.arc(sx,sy,1.9+(i%3)*.8,0,6.29);ctx.fill()}
   ctx.restore();
   const pop=.25+e*.85+(pr>.8?Math.sin((pr-.8)/.2*Math.PI)*.07:0);
   ctx.save();ctx.translate(P.x-camX+17,P.y+17);ctx.scale(pop,pop);
   drawVoid(-17,-17,P.face,Math.min(1,.25+pr*1.4),t,1,false);ctx.restore()}
  else drawVoid(P.x-camX,P.y,P.face,1,t,1,true)}
 if(deathFx){ // موت كوني نظيف: فويد ينكمش بهدوء لقلب نجمي ثم انفجار نجوم ناعم، بلا فريمات مشوهة
  const pr=deathFx.t/.95,cx=deathFx.x-camX,cy=deathFx.y;
  ctx.save();ctx.globalCompositeOperation='lighter';
  // نجوم تنشفط لولبيًا ناحية المركز طول الانكماش
  for(let i=0;i<22;i++){const seed=i*2.39996,a=seed+pr*9,r=64*(1-pr)+6;
   const sx=cx+Math.cos(a)*r,sy=cy+Math.sin(a)*r*.66;
   ctx.globalAlpha=Math.sin(Math.min(1,pr*1.6)*Math.PI)*.95;
   ctx.fillStyle=i%4?'#c4b5fd':(i%8?'#67e8f9':'#fde68a');
   ctx.beginPath();ctx.arc(sx,sy,1.3+(i%3)*.8,0,6.29);ctx.fill()}
  // حلقة أفق حدث تنكمش معاه
  if(pr<.62){const rr2=46*(1-pr/.62)+7;ctx.globalAlpha=.85*(1-pr/.62);
   ctx.strokeStyle='#f5c542';ctx.lineWidth=2.2;
   ctx.beginPath();ctx.ellipse(cx,cy+4,rr2,rr2*.3,-.18,0,6.29);ctx.stroke();
   ctx.strokeStyle='rgba(167,139,250,.8)';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.ellipse(cx,cy+4,rr2*.78,rr2*.23,-.18,0,6.29);ctx.stroke()}
  ctx.restore();
  if(pr<.55){ // الجسم نفسه يصغر بانتظام من غير أي تشوه
   const k=pr/.55,sc=1-k*k*.92;
   ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);
   drawVoid(-17,-17,deathFx.face||1,1-k*.55,t,1,false);ctx.restore()}
  // قلب نجمي يلمع ثم انفجار ناعم
  ctx.save();ctx.globalCompositeOperation='lighter';
  const core=pr<.55?2+pr*16:Math.max(0,11-(pr-.55)*26);
  if(core>0){const cg=ctx.createRadialGradient(cx,cy,0,cx,cy,core*3.2);
   cg.addColorStop(0,'rgba(255,255,255,.95)');cg.addColorStop(.35,'rgba(165,243,252,.55)');
   cg.addColorStop(1,'rgba(124,58,237,0)');ctx.fillStyle=cg;
   ctx.beginPath();ctx.arc(cx,cy,core*3.2,0,6.29);ctx.fill()}
  if(pr>=.5){const bp=(pr-.5)/.5; // شرارات نجوم طالعة بنعومة وبعدين تخفت
   for(let i=0;i<18;i++){const a=i/18*6.28+(i%3)*.14,d=10+bp*(52+(i%5)*11);
    const sx=cx+Math.cos(a)*d,sy=cy+Math.sin(a)*d*.82;
    ctx.globalAlpha=(1-bp)*.95;ctx.fillStyle=i%4?'#e0f2fe':'#fde68a';
    ctx.beginPath();ctx.arc(sx,sy,2.1-bp*1.2,0,6.29);ctx.fill();
    if(i%3===0){ctx.strokeStyle='rgba(224,242,254,.75)';ctx.lineWidth=.8;
     const fl=5*(1-bp)+1;ctx.beginPath();
     ctx.moveTo(sx-fl,sy);ctx.lineTo(sx+fl,sy);ctx.moveTo(sx,sy-fl);ctx.lineTo(sx,sy+fl);ctx.stroke()}}
   ctx.globalAlpha=(1-bp)*.7;ctx.strokeStyle='#a5f3fc';ctx.lineWidth=2*(1-bp)+.6;
   ctx.beginPath();ctx.ellipse(cx,cy,14+bp*66,(14+bp*66)*.42,-.12,0,6.29);ctx.stroke()}
  ctx.restore()}
 // شق زمكان ممزّق فعلًا: محور متعرج غير منتظم، سديم ونجوم ومجرة جواه، فروع وشروخ، يفتح ويقفل بسلاسة
 for(const r of rifts){const life=r.life||.38,pr=r.t/life,pow=r.pow||0;
  const openT=Math.min(1,r.t/.18),open=1-Math.pow(1-openT,3);
  const closeT=r.t>life-.45?Math.min(1,(r.t-(life-.45))/.45):0,close=1-closeT*closeT*(3-2*closeT); // يثبت مفتوحًا ثم يقفل بنعومة في آخر .45 ثانية
  const env=open*close;if(env<=.01)continue;
  const seed=r.seed||1,rnd=i=>{const v=Math.sin(seed*13.7+i*37.7)*43758.5;return v-Math.floor(v)};
  const slashDir=r.slashDir||(r.combo===1?-1:1);
  ctx.save();ctx.translate(r.x-camX,r.y);ctx.scale(r.face,1); // ثابت في مكانه تمامًا: لا انسياب ولا حركة بعد الظهور
  ctx.lineCap='round';ctx.lineJoin='round';
  // توهج سديمي خفيف حوالين التمزق لا دايرة مرسومة
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=env*.5;
  const halo=ctx.createRadialGradient(0,0,2,0,0,26+pow*16);
  halo.addColorStop(0,'rgba(245,197,66,.20)');
  halo.addColorStop(.55,'rgba(76,29,149,.10)');halo.addColorStop(1,'rgba(76,29,149,0)');
  ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,26+pow*16,0,6.29);ctx.fill();ctx.restore();
  const tear=(ang,len,wid,ox,oy,k,main)=>{
   ctx.save();ctx.translate(ox,oy);ctx.rotate(ang);ctx.globalAlpha=env*(main?1:.75);
   const N=12,pts=[];
   for(let side=0;side<2;side++)for(let i=0;i<=N;i++){
    const u=side?N-i:i,f=u/N;
    const along=(f-.5)*len+(rnd(k+u)-.5)*4;
    const bend=Math.sin(f*6.3+seed+k)*2.1+(rnd(k+30+u)-.5)*2.2;
    const spike=(u%3===1)?1.22:.48+rnd(k+50+u)*.46;
    const w=Math.pow(Math.sin(Math.PI*f),.62)*wid*spike;
    pts.push([along,bend+(side?-w:w)])}
   const path=()=>{ctx.beginPath();pts.forEach((pt,i)=>ctx[i?'lineTo':'moveTo'](pt[0],pt[1]));ctx.closePath()};
   // جسم التمزق: فراغ عميق بتدرج مجري لا أسود مصمت
   const g=ctx.createLinearGradient(-len/2,0,len/2,0);
   g.addColorStop(0,'#05021a');g.addColorStop(.35,'#1e0a4a');g.addColorStop(.58,'#0b2a5e');g.addColorStop(1,'#030109');
   path();ctx.fillStyle=g;ctx.fill();
   // جواه: سديم ومجرة حلزونية صغيرة ونجوم متلألئة مقصوصة على شكل التمزق
   ctx.save();path();ctx.clip();ctx.globalCompositeOperation='lighter';
   for(let i=0;i<5;i++){const nx=(rnd(k+70+i)-.5)*len*.78,ny=(rnd(k+80+i)-.5)*wid*1.5,nr=9+rnd(k+90+i)*17;
    const ng=ctx.createRadialGradient(nx,ny,0,nx,ny,nr);
    ng.addColorStop(0,i%3===0?'rgba(245,197,66,.34)':i%2?'rgba(103,232,249,.40)':'rgba(167,139,250,.46)');
    ng.addColorStop(1,'rgba(76,29,149,0)');
    ctx.fillStyle=ng;ctx.beginPath();ctx.arc(nx,ny,nr,0,6.29);ctx.fill()}
   // مجرة حلزونية صغيرة بتلف ببطء جوّه الشق
   ctx.save();ctx.translate(len*.08,0);ctx.rotate(t*.7+seed);ctx.scale(1,.42);
   for(let arm=0;arm<2;arm++){ctx.strokeStyle=arm?'rgba(165,243,252,.75)':'rgba(216,180,254,.8)';ctx.lineWidth=1.3;
    ctx.beginPath();for(let i=0;i<=22;i++){const u=i/22,a=arm*Math.PI+u*3.6,rr=1.2+u*(4.5+pow*3);
     const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
   ctx.fillStyle='rgba(255,247,214,.95)';ctx.beginPath();ctx.arc(0,0,1.9,0,6.29);ctx.fill();ctx.restore();
   for(let i=0;i<16;i++){const sx=(rnd(k+110+i)-.5)*len*.94,sy=(rnd(k+140+i)-.5)*wid*1.7;
    ctx.globalAlpha=env*(.35+.65*Math.abs(Math.sin(t*3.8+i*1.9+seed)));
    ctx.fillStyle=i%4?'#e0f2fe':'#fde68a';
    ctx.beginPath();ctx.arc(sx,sy,i%5?.85:1.45,0,6.29);ctx.fill();
    if(i%6===0){ctx.strokeStyle='rgba(224,242,254,.8)';ctx.lineWidth=.7;ctx.beginPath();
     ctx.moveTo(sx-3.4,sy);ctx.lineTo(sx+3.4,sy);ctx.moveTo(sx,sy-3.4);ctx.lineTo(sx,sy+3.4);ctx.stroke()}}
   ctx.restore();
   // حواف مضيئة مزدوجة: توهج بنفسجي عريض خفيف ثم خط حاد سماوي/أبيض/ذهبي
   const eg=ctx.createLinearGradient(-len/2,0,len/2,0);
   eg.addColorStop(0,'rgba(103,232,249,.95)');eg.addColorStop(.45,'rgba(255,255,255,.98)');
   eg.addColorStop(.75,'rgba(196,181,253,.95)');eg.addColorStop(1,pow>=.35?'rgba(245,197,66,.95)':'rgba(103,232,249,.9)');
   ctx.save();ctx.globalCompositeOperation='lighter';
   path();ctx.strokeStyle='rgba(124,58,237,.40)';ctx.lineWidth=3.1;ctx.stroke();
   path();ctx.strokeStyle=eg;ctx.lineWidth=main?1.35:.95;ctx.stroke();ctx.restore();
   // شروخ شعرية متعرجة طالعة من طرفي التمزق
   if(main)for(const sgn of[-1,1])for(let i=0;i<3;i++){
    let cx=sgn*len*.46,cy=(rnd(k+180+i+(sgn>0?9:0))-.5)*wid;
    ctx.strokeStyle=`rgba(${i%2?'103,232,249':'216,180,254'},${env*.65})`;ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(cx,cy);
    for(let j=0;j<3;j++){cx+=sgn*(3.5+rnd(k+200+i*3+j)*5.5);cy+=(rnd(k+230+i*3+j)-.5)*7;ctx.lineTo(cx,cy)}
    ctx.stroke()}
   ctx.restore()};
  const axis=slashDir*.62,L=(48+pow*34)*(.72+.28*env),Wd=(1.55+pow*1.9)*env+.4; // أرفع بوضوح، مائل في اتجاه الضربة/التصادم
  tear(axis,L,Wd,0,0,0,true);
  tear(axis+1.15,L*.34,Wd*.34,L*.16,-slashDir*L*.1,300,false);
  tear(axis-.95,L*.27,Wd*.3,-L*.19,slashDir*L*.11,500,false);
  // غبار ينشفط ناحية الشق وهو مفتوح
  if(env>.25&&Math.random()<.45){const ox=(Math.random()-.5)*44,oy=(Math.random()-.5)*44;
   particles.push({x:r.x+ox,y:r.y+oy,vx:-ox*2.2,vy:-oy*2.2,life:.42,t:0,
    color:Math.random()<.5?'#fde68a':'#a5f3fc',r:1.25})}
  ctx.restore()}
 // أثناء hold لا دايرة/هالة حول جسمه: توهج الشحنة الدهبي على أفق الحدث نفسه في drawHorizon
 drawV6Slash();
 for(const r of rings){ctx.save();ctx.globalAlpha=.75*(1-r.t/.42);
  ctx.strokeStyle=r.color;ctx.lineWidth=3.4*(1-r.t/.42)+.6;
  ctx.beginPath();ctx.arc(r.x-camX,r.y,r.r,0,6.29);ctx.stroke();ctx.restore()}
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const p of particles){if(p.x-camX<-10||p.x-camX>W+10)continue;const a=1-p.t/p.life;
   ctx.globalAlpha=a*.9;ctx.fillStyle=p.color;
   ctx.beginPath();ctx.arc(p.x-camX,p.y,p.r*(0.6+a*.7),0,6.29);ctx.fill()}
 ctx.restore();ctx.globalAlpha=1;
 if(rescue&&mode==='play'){const rt=rescue.t;
  drawRescuePortal(rescue.fromX-camX+17,rescue.fromY+10,t,rt<.58?Math.min(1,rt/.2):Math.max(0,1-(rt-.58)/.22),3);
  drawRescuePortal(rescue.toX-camX+17,rescue.toY-34,t,rt<.5?0:rt<1.02?Math.min(1,(rt-.5)/.24):Math.max(0,1-(rt-1.02)/.18),9)}
 for(const c of crystalShards){ctx.save();ctx.globalAlpha=Math.min(1,(1-c.t/c.life)*1.6);
  ctx.translate(c.x-camX,c.y);ctx.rotate(c.rot);
  const sg=ctx.createLinearGradient(0,-c.size*1.5,0,c.size*1.5);
  sg.addColorStop(0,'#e0f2fe');sg.addColorStop(.45,c.color);sg.addColorStop(1,'#0e7490');
  ctx.fillStyle=sg;ctx.beginPath();
  ctx.moveTo(0,-c.size*1.5);ctx.lineTo(c.size*.72,-c.size*.2);ctx.lineTo(0,c.size*1.5);
  ctx.lineTo(-c.size*.72,-c.size*.2);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=.7;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath(); // خط وجه داخلي يدي إحساس الكريستال
  ctx.moveTo(0,-c.size*1.5);ctx.lineTo(0,c.size*1.5);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();
  ctx.arc(-c.size*.22,-c.size*.55,Math.max(.8,c.size*.2),0,6.29);ctx.fill();
  ctx.restore()}
 if(crystalBreakFx){const bf=crystalBreakFx,pr=bf.t/.85;ctx.save();
  ctx.globalCompositeOperation='lighter';ctx.translate(bf.x-camX,bf.y);
  const glow=ctx.createRadialGradient(0,0,0,0,0,20+pr*46); // توهج سماوي ناعم مكان الكريستالة
  glow.addColorStop(0,`rgba(224,242,254,${.85*(1-pr)})`);
  glow.addColorStop(.4,`rgba(103,232,249,${.4*(1-pr)})`);
  glow.addColorStop(1,'rgba(103,232,249,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,20+pr*46,0,6.29);ctx.fill();
  for(let i=0;i<7;i++){const a=i/7*6.28+.31,d=8+pr*(34+(i%4)*8); // بريق نجوم صغير حوالين نقطة الكسر
   const sx=Math.cos(a)*d,sy=Math.sin(a)*d*.85,fl=(1-pr)*(2.4+(i%3)*.9)+.4;
   ctx.globalAlpha=(1-pr)*.8;ctx.strokeStyle=i%3?'#e0f2fe':'#fde68a';ctx.lineWidth=.9;
   ctx.beginPath();ctx.moveTo(sx-fl,sy);ctx.lineTo(sx+fl,sy);
   ctx.moveTo(sx,sy-fl);ctx.lineTo(sx,sy+fl);ctx.stroke();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx,sy,1.3,0,6.29);ctx.fill()}
  ctx.globalAlpha=(1-pr)*.8;ctx.strokeStyle='#a5f3fc';ctx.lineWidth=1.8*(1-pr)+.5;
  ctx.beginPath();ctx.arc(0,0,9+pr*52,0,6.29);ctx.stroke(); // حلقة رفيعة واحدة نضيفة
  ctx.restore()}
 ctx.font='900 17px system-ui';ctx.textAlign='center';
 for(const f of floaters){ctx.globalAlpha=1-f.t/1.15;ctx.fillStyle=f.color;
  text14(f.txt,f.x-camX,f.y)}
 ctx.globalAlpha=1;
 if(flash>0){ctx.fillStyle=`rgba(190,180,215,${flash*.48})`;ctx.fillRect(0,0,W,H)}

 // تظليل حواف سينمائي
 // تدرج لوني سينمائي وتظليل حواف أقوى
 fireflies12(t);foliage12(t);
 ctx.restore()}
let last=performance.now();
let _fpsAcc=0,_fpsN=0,_fpsT=0,_qCool=0;
let echoGift=false, echoHeld=false;
const dash8=document.getElementById('btnDash'),tip8=document.getElementById('tip8');
function quest8(){
 let msg='';
 if(mode==='play'&&!paused&&P.x<760&&!$v('call16').textContent){
 const age=openingBell===null?-1:time-openingBell;
 if(age<0)msg=P.x>323?'ارجع للجرس على الشمال':'اضرب الجرس بالسيف';
 else if(age>2.45&&!echoGift&&P.x<407)msg=atkCharging&&atkCharge>=.67?'سيب السيف عشان تسحب الأشواك':'اشحن السيف عشان تسحب الأشواك';
 else if(echoGift&&P.x<476&&P.y>351&&plate15()>.95)msg='الطريق آمن • اطلع على منصة القفز';
 else if(P.x>546&&P.y<316&&enemies[0]?.alive)msg='راقب اندفاعة الزاحف واضربه لما يتعب';
 }
 msg=tr16(msg);if(tip8.textContent!==msg)tip8.textContent=msg;
 if(dash8._v!==voidCharge){dash8._v=voidCharge;dash8.style.setProperty('--nova',voidCharge*3.6+'deg');dash8.classList.toggle('ready',voidCharge>=100)}
}
const haloCache162=new Map();
function halo8(x,y,r,col){
 if(r<=0)return;
 if(typeof col==='string'&&/^#[\da-f]{3,8}$/i.test(col)){
  let c=haloCache162.get(col);
  if(!c&&haloCache162.size<110){c=spanLayer(96,96,g=>{let rg=g.createRadialGradient(48,48,0,48,48,48);rg.addColorStop(0,col);rg.addColorStop(1,'transparent');g.fillStyle=rg;g.fillRect(0,0,96,96)});haloCache162.set(col,c)}
  if(c){ctx.drawImage(c,x-r,y-r,r*2,r*2);return}
 }
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
const moon8=document.createElement('canvas');moon8.width=680;moon8.height=400;
{
const c=moon8.getContext('2d');c.translate(340,200);c.rotate(-.31);
function arcs(front){for(let i=0;i<39;i++){c.beginPath();c.ellipse(0,0,200+i*3,27+i*.47,0,front?0:Math.PI,front?Math.PI:2*Math.PI);c.strokeStyle=i%8===0?'#ffedc898':i%5?'#ffd5be43':'#a7cfff6a';c.lineWidth=i%6===2?5:1.4;c.stroke()}}
arcs(false);c.beginPath();c.arc(0,0,134,0,7);c.shadowColor='#ffb080';c.shadowBlur=22;
let g=c.createRadialGradient(-68,-56,6,-36,-33,181);['#201c43','#392853','#90527b','#ffb689','#fff4d5'].forEach((s,i)=>g.addColorStop([0,.55,.83,.97,1][i],s));c.fillStyle=g;c.fill();c.shadowBlur=0;c.save();c.clip();
for(let i=0;i<110;i++){c.beginPath();c.ellipse(0,i*3-160,176,26,0,0,Math.PI);c.strokeStyle=i%3?'#ffe9ed0e':'#1d174519';c.lineWidth=1+i%6;c.stroke()}c.restore();arcs(true)
}
function sky8(t){
 ctx.save();let g=ctx.createLinearGradient(0,-10,0,445);
 g.addColorStop(0,'#101039fb');g.addColorStop(.35,'#43266196');g.addColorStop(.74,'#fa8b6721');g.addColorStop(1,'#17153575');ctx.fillStyle=g;ctx.fillRect(-70,-90,W+140,H+180);
 let px=W*.8-camX*.067;
 if(camX<2000){ctx.globalAlpha=.87*clamp(1-camX/2000,0,1);ctx.drawImage(moon8,px-195,-36,390,230);ctx.globalAlpha=1}
 ctx.globalCompositeOperation='lighter';
 for(let i=1;i<119;i++){let x=(i*313.71-camX*.054+W*3)%W,y=(i*i*31.74)%235;ctx.globalAlpha=(.52+.38*Math.sin(i+t*1.7))*(1-y/265);ctx.fillStyle='#ffefd6';ctx.fillRect(x,y,1.6,1.6);if(i%12===0){ctx.fillRect(x-3,y,8,1);ctx.fillRect(x,y-4,1,10)}}
 ctx.globalAlpha=.75;halo8(W*.93,232,211,'#ff934275');ctx.restore()
}
function signal8(t){
 if(camX>1270)return;
 const a=openingBell===null?-1:time-openingBell,f=bellDrift**2*(3-2*bellDrift),x=827-camX*.28+187*f,y=191-137*f;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-f;
 halo8(x,y,a>.76?86:31,a>.76?'#ffaf42':'#ffb24ea6');
 if(a>=0&&a<2.6){
 for(let i=0;i<35;i++){let k=(a-i*.006)/.8;if(k<0||k>2)continue;k=1-Math.abs(k-1);ctx.fillStyle='#ffebb3';ctx.globalAlpha=(1-i/35)*.9;ctx.beginPath();ctx.arc(260-camX+(x-260+camX)*k,445+(y-445)*k-104*Math.sin(k*Math.PI),3-i*.062,0,7);ctx.fill()}
 }
 if(a>1.75)for(let i=0;i<29;i++){let k=(i*.473+a*.55)%1;ctx.fillStyle='#ffdb99';ctx.globalAlpha=(1-f)*Math.sin(k*Math.PI);ctx.fillRect(x-250*k,y+75*k+Math.sin(i*98)*54,3+16*k,2)}
 ctx.restore()
}
const lens8=document.createElement('canvas');lens8.width=lens8.height=216;
function field8(t){
 const x=P.x+17-camX,y=P.y+2,q=atkCharging?clamp(atkCharge/.7,0,1):0;
 ctx.save();ctx.translate(x,y);
 if(q>.05&&quality<2&&!gustReduced){
 const c=lens8.getContext('2d'),m=ctx.getTransform(),r=86;
 if(!field8.last163||quality===0||t-field8.last163>.031||Math.abs(m.e-field8.x163)+Math.abs(m.f-field8.y163)>5){
  c.clearRect(0,0,216,216);c.drawImage(cv,m.e-r*scale,m.f-r*scale,2*r*scale,2*r*scale,0,0,216,216);
  field8.last163=t;field8.x163=m.e;field8.y163=m.f
 }
 for(let i=8;i>1;i-=quality===0?2:3){let d=i*10,s=d*(1+q*(1-i/8)*.65);ctx.save();ctx.beginPath();ctx.arc(0,0,d,0,7);ctx.clip();ctx.drawImage(lens8,-r*s/d,-r*s/d,2*r*s/d,2*r*s/d);ctx.restore()}
 }
 ctx.globalCompositeOperation='lighter';halo8(0,0,55+q*83,q>.35?'#ff923895':'#259fff65');
 if(q>0||P.dash>0&&P.super16){
 const boost=P.dash>0&&P.super16,k=boost?1:q;
 ctx.rotate(-.24+.07*Math.sin(t*2));ctx.globalAlpha=k*.86;
 for(let j=0;j<(quality===0?2:1);j++){
 const a=t*(1.5+q)+j*Math.PI;
 const rad=56-11*k+4*Math.sin(t*3+j),g=ctx.createLinearGradient(-rad,0,rad,0);
 g.addColorStop(0,'#fa872300');g.addColorStop(.45,'#ff9e46');g.addColorStop(.71,'#fff7ad');g.addColorStop(1,'#ffb75b00');
 ctx.strokeStyle=g;ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,0,rad,24+j*3,0,a,a+1.75);ctx.stroke()
 }
 if(boost){ctx.rotate(.24);ctx.scale(P.dashDir,1);for(let j of [-1,1]){const g=ctx.createLinearGradient(-148,0,26,0);g.addColorStop(0,'#c8582000');g.addColorStop(.75,'#ffa13e');g.addColorStop(1,'#fffecc');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-148,j*9);ctx.quadraticCurveTo(-22,j*37,32,0);ctx.quadraticCurveTo(-15,j*20,-148,j*9);ctx.fill()}}
 }
 ctx.restore()
}

function frame(now){requestAnimationFrame(frame);if(document.hidden){last=now;return}start13();
 const rawDt=(now-last)/1000;
 let dt=Math.min(.064,Math.max(0,rawDt));last=now;const t=now/1000;
 // جودة تلقائية: قياس زمن الفريم الحقيقي وتدرج الدقة/الجسيمات بلا تغيير الشكل أو الميكانيكس
 if(gfxMode==='auto'&&(mode==='play'||!hub.hidden&&page16==='home')&&!paused&&rawDt>0&&rawDt<.25){_fpsAcc+=rawDt;_fpsN++;_fpsT+=rawDt;_qCool-=rawDt;
  if(_fpsT>=2&&_qCool<=0){const avg=_fpsAcc/Math.max(1,_fpsN);_fpsAcc=0;_fpsN=0;_fpsT=0;
   if(avg>.021&&quality<2){quality++;_qCool=4;viewW=0;resize()}
   else if(avg<(quality===2?.01715:.014)&&quality>0){quality--;_qCool=6;viewW=0;resize()}}}
 if(hitstop>0){hitstop-=dt;dt*=.07} // هيت ستوب: الزمن يبطأ لحظة الضربة
 if(slowT>0){slowT-=dt;dt*=.42} // slow بسيط بعد الـreflect يخلي ردة الفعل تتحس
 if(mode==='play'&&!paused){const slices=Math.max(1,Math.ceil(dt/.017)),h=dt/slices;for(let i=0;i<slices&&mode==='play'&&!paused;i++){update(h);if(!dojo)update13(h);tick9();updateFx(h)}}
 else if(mode==='replay'){replay.age+=dt;
  if(!ghosts.length||!replay.max){if(replay.age>1.6)finishReplay()}
  else{replay.fi+=dt*(replay.speed||42);const xs=[];
   ghosts.forEach((g,gi)=>{if(!g.length)return;const raw=Math.floor(replay.fi)-(gi%5)*12;
    if(raw>=0)xs.push(g[Math.min(g.length-1,raw)][0])});
   xs.sort((a,b)=>a-b);
   const fx=xs.length?xs[Math.floor(xs.length*.62)]:0; // كاميرا تجمع حزمة الأشباح لا أبعد واحد بس
   camX=lerp(camX,clamp(fx-W*.42,0,LEVEL_W-W),1-Math.pow(.001,dt));
   if(replay.fi>=replay.max&&replay.age>.6)finishReplay()}
  updateFx(dt)}
 else if(mode!=='play'){camX=12+12*Math.sin(t*.1)}
 if(mode==='play'||mode==='replay'){if(!dojo&&!paused){quest8();tick16()}updateBladeMeter();}
 const pauseKey=viewW+':'+viewH+':'+quality+':'+mode;
 if(!hub.hidden){
  const period=page16==='home'?1/65:1/12,menuKey=page16+':'+viewW+':'+viewH+':'+quality;
  if(frame.menuKey!==menuKey||t-(frame.menuDraw||0)>=period){draw(t);frame.menuDraw=t;frame.menuKey=menuKey}
  frame.pauseKey='';return;
 }
 frame.menuKey='';
 if(!paused||frame.pauseKey!==pauseKey){draw(t);frame.pauseKey=paused?pauseKey:''}
}
