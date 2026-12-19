(()=>{
const tag=document.createElement('div');
tag.style.cssText='position:fixed;bottom:3px;left:50%;transform:translateX(-50%);font:600 11px system-ui;padding:2px 8px;color:#fff1c9;background:#071027c9;border-radius:9px;z-index:9999;pointer-events:none;direction:ltr';
document.body.append(tag);
const city=location.pathname.includes('/city/')&&document.querySelector('#pad');
const valid=typeof VoidArt!=='undefined'&&VoidArt.version==='16.8'&&(city?typeof hero==='function':typeof drawV5Horizon==='function');
tag.textContent=valid?'✦ V16.8':'⚠ ملفات ناقصة • update.html';
if(!valid)tag.style.background='#8c2a26';
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(valid)tag.textContent='✦ V16.8'});
 if(city)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
}
})();
