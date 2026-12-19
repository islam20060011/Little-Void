const sceneArt={};
for(let name of ['sky','deck','lamp','ray','mine']){
 let im=sceneArt[name]=new Image();im.src=name+'.webp';im.onload=()=>{if(!running)draw()}
}
function sprite(name,x,y,w,h){
 const im=sceneArt[name];if(im.naturalWidth)c.drawImage(im,x,y,w,h)
}
function skyline(){
 for(let i=0;i<11;i++){
 let x=(i*337-cam*.44+3550)%3600-140;
 if(x>1060)continue;
 c.save();c.globalAlpha=.64;
 let y=85+Math.cos(i*6.9+t*.25)*21;
 sprite('lamp',x-27,y-98,54,108);glow(x,y-35,40,'#ffb55c9e');c.restore()
 }
}
function vines(){
 for(let i=0;i<9;i++){
 let x=(i*644-cam*1.29+6000)%5800-100;if(x>1060)continue;
 c.save();c.translate(x,-70);c.rotate(.066*Math.sin(t+i));let h=240+58*Math.sin(i*9);
 sprite('lamp',-h*.27,0,h*.54,h);glow(0,h*.58,85,'#ffb24266');c.restore()
 }
}
function manta(){
 const x=480+(p.x-cam-480)*.33,y=171+10*Math.sin(t*2)+Math.max(0,.4-Math.abs(next-t))*90;
 let im=sceneArt.ray;if(!im.naturalWidth)return;
 c.save();c.translate(x,y);c.rotate((p.x-cam-x)*.00023);
 // Articulated wing roots, rotating around shoulder joints. Separate depth and body.
 let beat=t*(2.5+phase*.73),a=.26*Math.sin(beat)+.1*Math.cos(2*beat);
 for(let s of [-1,1]){
 c.save();c.scale(s,1);c.translate(75,-17);c.rotate(a);c.scale(.98+.05*Math.cos(beat),1);
 c.drawImage(im,409,0,262,396,-13,-111,230,212);
 c.restore()
 }
 c.drawImage(im,203,0,264,586,-110,-124,220,316);
 let hot=next-t<.65||strike?.age>.55;
 for(let s of [-1,1])glow(s*28,8,hot?61:25,hot?'#ff4200ed':'#ffa933b0');
 glow(0,23,50,phase===2?'#bd5fff99':'#ffb94c66');c.restore()
}
function hero(x,y){
 let q=down('g')?1:0,yy=y+Math.sin(t*3)*1.4;
 if(p.dash)for(let i=1;i<6;i++)glow(x-p.face*i*18,y,31,'#68ffff73');
 glow(x,y,56,q?'#ffa02cbd':'#53e8ff8d');
 if(q)for(let i=0;i<18;i++){
 let r=147-((t*131+i*41)%121),a=i*2.4+t;glow(x+r*Math.cos(a),y+r*Math.sin(a),6,'#ffdf95')
 }
 VoidArt.orbit(c,x,yy,1,t,false,q);
 if(art[0].naturalWidth)c.drawImage(art[0],x-24,yy-24,48,48);
 VoidArt.eyes(c,x+2*p.face,yy,blade>0||q?'angry':'calm',1-.92*Math.pow(Math.max(0,Math.cos(t*1.6+2)),180),1,q);
 VoidArt.orbit(c,x,yy,1,t,true,q);
 if(blade>0){c.save();c.translate(x,y);c.scale(p.face,1);c.rotate(.65-blade*6);c.beginPath();c.moveTo(14,-49);c.quadraticCurveTo(121,-8,30,56);c.quadraticCurveTo(97,-2,14,-49);c.fillStyle='#fff1ad';c.shadowColor='#ffa445';c.shadowBlur=12;c.fill();c.restore()}
}
function water(x,y,w,h){
 let g=c.createLinearGradient(x,0,x+w,0);
 for(let [u,v] of [[0,'#30d9fe00'],[.28,'#00cfca66'],[.52,'#befffc77'],[1,'#49dcff00']])g.addColorStop(u,v);
 rect(x,y,w,h,g)
}
