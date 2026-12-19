(()=>{
 const valid=typeof VoidArt!=='undefined'&&VoidArt.version==='17.0'&&typeof City!=='undefined'&&typeof drawV5Horizon==='function';
 if(!valid){const el=document.createElement('a');el.href='./update.html';el.textContent='ملفات اللعبة ناقصة • تحديث';el.style.cssText='position:fixed;inset:10px auto auto 10px;background:#81282a;color:white;z-index:9999;padding:8px';document.body.append(el)}
})();
