const ROOT=self.registration.scope,VERSION='void-'+new URL(ROOT).pathname+'-',CACHE=VERSION+'sky167b';
const files=["js/aura.js","city/input.js","city/paint.js","city/mine.webp","city/sky.webp","city/ray.webp","city/lamp.webp","city/deck.webp","city/index.html","city/play.js","city/0.webp","city/1.webp","city/2.webp","city/0.mp3","city/1.mp3","assets/bellArt-1.webp", "assets/biomePaint-1.webp", "assets/bodySprite-1.webp", "assets/city13-1.webp", "assets/corona17-1.webp", "assets/deathSprites-1.webp", "assets/deathSprites-2.webp", "assets/deathSprites-3.webp", "assets/deathSprites-4.webp", "assets/deathSprites-5.webp", "assets/deathSprites-6.webp", "assets/deathSprites-7.webp", "assets/deathSprites-8.webp", "assets/deathSprites-9.webp", "assets/enemy12-1.webp", "assets/expressions163-1.webp", "assets/eyeSprites-1.webp", "assets/eyeSprites-2.webp", "assets/eyeSprites-3.webp", "assets/eyeSprites-4.webp", "assets/farArt-1.webp", "assets/foregroundArt-1.webp", "assets/formSprites-1.webp", "assets/formSprites-2.webp", "assets/formSprites-3.webp", "assets/formSprites-4.webp", "assets/gemSprites-1.webp", "assets/gemSprites-2.webp", "assets/gemSprites-3.webp", "assets/gemSprites-4.webp", "assets/gemSprites-5.webp", "assets/gemSprites-6.webp", "assets/gemSprites-7.webp", "assets/gemSprites-8.webp", "assets/gemSprites-9.webp", "assets/gold-1.webp", "assets/gold-2.webp", "assets/gold-3.webp", "assets/gold-4.webp", "assets/gold-5.webp", "assets/groundPaint-1.webp", "assets/hall-1.webp", "assets/hero16-1.webp", "assets/horizon-1.webp", "assets/horizon-2.webp", "assets/horizon-3.webp", "assets/horizon-4.webp", "assets/icons14-1.webp", "assets/interactivePaint-1.webp", "assets/mechanisms-1.webp", "assets/newVoid-1.webp", "assets/p10-1.webp", "assets/paint12-1.webp", "assets/sky13-1.webp", "assets/stoneCreatures-1.webp", "assets/v7Atlases-1.webp", "assets/v7Atlases-2.webp", "assets/v7Atlases-3.webp", "assets/v7Atlases-4.webp", "audio/battle.mp3", "audio/break.mp3", "audio/charge.mp3", "audio/cut.mp3", "audio/dash.mp3", "audio/fire.mp3", "audio/flight.mp3", "audio/gong.mp3", "audio/hit.mp3", "audio/jump.mp3", "audio/pulse.mp3", "audio/rock.mp3", "audio/score.mp3", "audio/wind.mp3", "game.css", "icons/void-180.png", "icons/void-192.png", "icons/void-512.png", "icons/void-mask.png", "index.html", "js/app.js", "js/engine.js", "js/menus.js", "js/render.js", "js/sound.js", "js/world.js", "manifest.webmanifest"];
const urls=new Set(files.map(f=>new URL(f,ROOT).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 let next=0;
 async function save(){
  while(next<files.length){
   const f=files[next++],url=new URL(f,ROOT).href;
   const r=await fetch(f==='index.html'?ROOT:url,{cache:'no-cache',credentials:'same-origin'});
   if(r.status!==200||r.redirected||(!f.endsWith('.html')&&/text\/html/i.test(r.headers.get('content-type')||'')))throw Error('Missing '+f);
   await cache.put(url,r)
  }
 }
 await Promise.all(Array.from({length:4},save))
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(VERSION)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()
})()));
async function ranged(r,range){
 const m=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!m||(!m[1]&&!m[2]))return r;
 const buf=await r.arrayBuffer(),n=buf.byteLength;
 const a=m[1]?Number(m[1]):Math.max(0,n-Number(m[2])),b=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
 if(a>b||a>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(b-a+1),'Content-Range':'bytes '+a+'-'+b+'/'+n}})
}
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const u=new URL(req.url);if(u.origin!==self.location.origin)return;
 if(req.mode==='navigate')u.search='';
 let key=u.href===ROOT?new URL('index.html',ROOT).href:u.href;
 if(!urls.has(key))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),r=await c.match(key,{ignoreVary:true});
  if(!r)return fetch(req);
  const range=req.headers.get('range');
  return range&&key.endsWith('.mp3')?ranged(r,range):r
 })())
});
