(()=>{
 const install=document.getElementById('install'),offline=document.getElementById('offline');
 let promptEvent=null,timer;
 const status=(ar,en,hide=false)=>{clearTimeout(timer);offline.textContent=document.documentElement.lang==='en'?en:ar;if(hide)timer=setTimeout(()=>offline.textContent='',6500)};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false;install.textContent=document.documentElement.lang==='en'?'Install game':'تثبيت اللعبة'});
 install.onclick=async()=>{if(!promptEvent)return;const req=promptEvent;promptEvent=null;install.hidden=true;try{await req.prompt();await req.userChoice}catch{status('استخدم قائمة المتصفح للتثبيت','Install from your browser menu',true)}};
 window.addEventListener('appinstalled',()=>install.hidden=true);
 if(!('serviceWorker' in navigator)||!isSecureContext){status('الحفظ دون اتصال غير متاح هنا','Offline storage unavailable',true);return}
 function fail(){status('تعذّر الحفظ دون اتصال. أعد الفتح وأنت متصل.','Offline save failed. Reopen online.')}
 function ready(){status('جاهزة للعب دون إنترنت','Ready to play offline',true)}
 async function register(){
  try{
   const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   if(reg.active)ready();else status('جاري حفظ اللعبة على الجهاز…','Saving game for offline play…');
   const check=()=>{const sw=reg.installing;if(!sw)return;sw.addEventListener('statechange',()=>{if(sw.state==='redundant'&&!reg.active)fail();if(sw.state==='installed'&&reg.active)status('تحديث جاهز بعد إغلاق اللعبة وإعادة فتحها','Reopen after closing all game tabs to update',true)})};
   check();reg.addEventListener('updatefound',check);await navigator.serviceWorker.ready;ready()
  }catch{fail()}
 }
 window.addEventListener('load',register,{once:true});
 window.addEventListener('online',()=>navigator.serviceWorker.getRegistration().then(r=>{if(!r?.active)register()}))
})();
