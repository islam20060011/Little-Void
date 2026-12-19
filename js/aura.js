// The disk rotates in its own plane before projection, with separate depth passes.
const VoidArt=(()=>{
const tau=Math.PI*2,disks=[];
let angle=0,last=-1,speed=.82;
function disk(hot){
 if(disks[+hot])return disks[+hot];
 const a=document.createElement('canvas');a.width=a.height=512;const g=a.getContext('2d'),im=g.createImageData(512,512),d=im.data;
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
 let x=i-255.5,y=j-255.5,r=Math.hypot(x,y)/256;if(r>1||r<.36)continue;
 let b=Math.atan2(y,x),w=r,
 f=Math.sin(95*w+2*b)+.44*Math.cos(213*w-3*b)+.24*Math.sin(490*w+4*b),
 core=Math.exp(-((w-.674)**2)*310),mist=Math.exp(-((w-.69)**2)*49),
 k=(.74+.35*Math.cos(b+w*12)+.22*Math.sin(5*b-r*12))*(.81+.23*f),
 v=k*(core+.53*mist),h=(j*512+i)*4;
 d[h]=hot?255:9+190*v;d[h+1]=hot?96+112*v:145+122*v;d[h+2]=hot?24+98*v:255;
 d[h+3]=255*Math.min(1,.55*mist+v)*Math.min(1,(1-r)*14)
 }
 g.putImageData(im,0,0);return disks[+hot]=a
}
function body(g,x,y,tex){
 g.save();g.translate(x,y);g.globalCompositeOperation='source-over';
 const ink=g.createRadialGradient(0,2,7,0,0,25);
 ink.addColorStop(0,'#01010b');ink.addColorStop(.68,'#030315');ink.addColorStop(.88,'#191536');ink.addColorStop(1,'#38295700');
 g.fillStyle=ink;g.beginPath();g.arc(0,0,25,0,tau);g.fill();
 if(tex?.naturalWidth){g.globalAlpha*=.55;g.drawImage(tex,-23,-23,46,46)}
 g.restore()
}
function orbit(g,x,y,a,t,front,q=0){
 q=Math.min(1,Math.max(0,q||0));
 if(!front&&last!==t){const dt=Math.max(0,Math.min(.07,t-last));speed+=(.86+q*4.7-speed)*(1-Math.exp(-dt*9));angle=(angle+speed*dt)%tau;last=t}
 g.save();g.globalCompositeOperation='source-over';g.translate(x,y+2);g.rotate(-.145);
 const h=25;
 if(!front){
 let sky=g.createRadialGradient(0,-2,17,0,-2,36);
 sky.addColorStop(0,'transparent');sky.addColorStop(.33,q>.5?'#ffbb579e':'#4bd9ffaf');sky.addColorStop(1,'transparent');
 g.fillStyle=sky;g.globalAlpha=a;g.fillRect(-38,-40,76,76);
 }
 g.beginPath();g.rect(-80,front?-.08:-45,160,45.08);g.clip();
 g.scale(68/256,h/256);g.rotate(angle);
 if(q<1){g.globalAlpha=a;g.drawImage(disk(false),-256,-256)}
 if(q>0){g.globalAlpha=a*q;g.drawImage(disk(true),-256,-256)}
 g.rotate(-angle);
 // A continuous trail of glowing gas follows each orbit. Points behind the core are occluded.
 g.globalCompositeOperation='lighter';
 for(let i=0;i<3;i++){
 let u=angle*(1+.081*i)+i*2.14,r=175+(i-1)*13;
 g.save();g.rotate(u);g.translate(r,0);g.scale(.48,1.8);
 let gl=g.createRadialGradient(0,0,0,0,0,44);
 gl.addColorStop(0,'#fffffa');gl.addColorStop(.25,q>.45?'#ffab3dda':'#3ceaffda');gl.addColorStop(1,'#0cbcff00');
 g.fillStyle=gl;g.globalAlpha=a*(1-i*.28);g.fillRect(-45,-45,90,90);g.restore()
 }
 g.restore()
}
function eyes(g,x,y,mood,blink,a,q=0){
 if(a<.002)return;
 g.save();g.globalAlpha=a;g.translate(x,y);g.scale(1,Math.max(.065,blink));
 for(let s of [-1,1]){
 g.save();g.translate(9.45*s,0);g.scale(s,1);g.rotate(.09+(mood==='angry'?.48:mood==='sad'?-.62:q*.43));
 let h=mood==='wow'?7.9:6.7;
 if(mood==='happy'||mood==='laugh'){g.beginPath();g.arc(0,2,5,3.35,6.12);g.lineCap='round';g.strokeStyle='#baffff';g.lineWidth=2.3;g.stroke();g.restore();continue}
 let grad=g.createRadialGradient(-1,-2,1,0,0,7.6);
 let colors=q>.38?['#481217','#b14b08','#ffaf1c','#ffed93','#fffcef']:['#050f38','#063c8d','#02caff','#88fcff','#f6ffff'];
 colors.forEach((v,i)=>grad.addColorStop([0,.32,.58,.78,1][i],v));
 function oval(x,y,w,h,col){g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=col;g.fill()}
 oval(0,0,6.05,h+.42,grad);oval(-.72,-1.25,3.48,4.32,q>.38?'#652607':'#031844');
 oval(-1.78,-3.02,1.72,1.64,'#fff');oval(1.45,-.55,.85,.85,'#ddffff');oval(1.4,4.18,1.5,.55,'#ffffff88');g.restore()
 }
 g.restore()
}
return {orbit,eyes,body,version:'16.8'}
})();
