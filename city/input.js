let joystick=null,blade=0,bladeCD=0,cut=0,padPrev=[];
function bladeHit(){
 if(!running||bladeCD>0)return;
 blade=.24;bladeCD=.34;tone(520)
}
function releaseStick(){if(joystick){held.delete(joystick.id);joystick=null;$('#stick').style.display='none'}}
document.querySelector("canvas").onpointerdown=e=>{
 if(!running||joystick||e.clientX>innerWidth*.5)return;
 cv.setPointerCapture(e.pointerId);joystick={x:e.clientX,y:e.clientY,id:e.pointerId};
 Object.assign($('#stick').style,{display:'block',left:e.clientX-52+'px',top:e.clientY-52+'px'})
};
document.querySelector("canvas").onpointermove=e=>{
 if(e.pointerId!==joystick?.id)return;
 const x=e.clientX-joystick.x,y=e.clientY-joystick.y,k=Math.max(1,Math.hypot(x,y)/42);
 $('#nub').style.transform='translate(-50%,-50%) translate('+x/k+'px,'+y/k+'px)';
 held.set(e.pointerId,x>8?'r':x< -8?'l':'')
};
document.querySelector("canvas").onlostpointercapture=e=>{if(e.pointerId===joystick?.id)releaseStick()};
function controller(){
 let a=navigator.getGamepads?.()[0];if(!a)return;
 let b=a.buttons.map(i=>i.pressed);b[1] ||= b[5];b[2] ||= b[3];
 if(b[9]&&!padPrev[9])running?menu():start();
 if(running){
 held.set('pad',b[14]||a.axes[0]<-.3?'l':b[15]||a.axes[0]>.3?'r':'');
 held.set('gravity',b[7]?'g':'');
 for(let i=0;i<3;i++)if(b[i]&&!padPrev[i])press('pad'+i,['j','d','a'][i])
 }
 padPrev=b
}
