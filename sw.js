const ROOT=self.registration.scope,VERSION='void-'+new URL(ROOT).pathname+'-',CACHE=VERSION+'orbit168';
const files=["build.js","js/aura.js","city/input.js","city/paint.js","city/mine.webp","city/sky.webp","city/ray.webp","city/lamp.webp","city/deck.webp","city/index.html","city/play.js","city/0.webp","city/1.webp","city/2.webp","city/0.mp3","city/1.mp3","assets/bellArt-1.webp", "assets/biomePaint-1.webp", "assets/bodySprite-1.webp", "assets/city13-1.webp", "assets/corona17-1.webp", "assets/deathSprites-1.webp", "assets/deathSprites-2.webp", "assets/deathSprites-3.webp", "assets/deathSprites-4.webp", "assets/deathSprites-5.webp", "assets/deathSprites-6.webp", "assets/deathSprites-7.webp", "assets/deathSprites-8.webp", "assets/deathSprites-9.webp", "assets/enemy12-1.webp", "assets/expressions163-1.webp", "assets/eyeSprites-1.webp", "assets/eyeSprites-2.webp", "assets/eyeSprites-3.webp", "assets/eyeSprites-4.webp", "assets/farArt-1.webp", "assets/foregroundArt-1.webp", "assets/formSprites-1.webp", "assets/formSprites-2.webp", "assets/formSprites-3.webp", "assets/formSprites-4.webp", "assets/gemSprites-1.webp", "assets/gemSprites-2.webp", "assets/gemSprites-3.webp", "assets/gemSprites-4.webp", "assets/gemSprites-5.webp", "assets/gemSprites-6.webp", "assets/gemSprites-7.webp", "assets/gemSprites-8.webp", "assets/gemSprites-9.webp", "assets/gold-1.webp", "assets/gold-2.webp", "assets/gold-3.webp", "assets/gold-4.webp", "assets/gold-5.webp", "assets/groundPaint-1.webp", "assets/hall-1.webp", "assets/hero16-1.webp", "assets/horizon-1.webp", "assets/horizon-2.webp", "assets/horizon-3.webp", "assets/horizon-4.webp", "assets/icons14-1.webp", "assets/interactivePaint-1.webp", "assets/mechanisms-1.webp", "assets/newVoid-1.webp", "assets/p10-1.webp", "assets/paint12-1.webp", "assets/sky13-1.webp", "assets/stoneCreatures-1.webp", "assets/v7Atlases-1.webp", "assets/v7Atlases-2.webp", "assets/v7Atlases-3.webp", "assets/v7Atlases-4.webp", "audio/battle.mp3", "audio/break.mp3", "audio/charge.mp3", "audio/cut.mp3", "audio/dash.mp3", "audio/fire.mp3", "audio/flight.mp3", "audio/gong.mp3", "audio/hit.mp3", "audio/jump.mp3", "audio/pulse.mp3", "audio/rock.mp3", "audio/score.mp3", "audio/wind.mp3", "game.css", "icons/void-180.png", "icons/void-192.png", "icons/void-512.png", "icons/void-mask.png", "index.html", "js/app.js", "js/engine.js", "js/menus.js", "js/render.js", "js/sound.js", "js/world.js", "manifest.webmanifest"];
async function digest(bytes,file){
 if(!file.endsWith('.webp'))bytes=new TextEncoder().encode(new TextDecoder().decode(bytes).replaceAll('\r\n','\n'));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
}
const checks={"build.js": "ca01aeeee738560ab533c37de91299fb754b56d907f8ad65c3780399943bd42a", "js/aura.js": "0b288d5a2294cfc6a5d1d517a94671f992ecd3d6083996ae1e6e4ec2c25545d0", "city/input.js": "eaa0e654894a48ce4308df8f44cde390dc003c271aaaca3e3eb1260c7b66a959", "city/paint.js": "8ed9dd3dc653fcb43997a27248505103ad8792e9adf3636d8951f5ce8d7740d1", "city/mine.webp": "e6e74426313247d35af7697f2079ce5b4e6630c8fa5cbc0a7b45a2cb1c77800d", "city/sky.webp": "f26471ac5f7b05c97ea0c59cf9272539cd284c7c3ae4825751afaae66987c191", "city/ray.webp": "0a40e64df9ddcdb033317b32d091bc40e6653722240a068fb555b48bedd78438", "city/lamp.webp": "067b8b9a18136c8aedf1b6ddc034e167eb2ddcbd83074ba65f0e30b9d0d31bf3", "city/deck.webp": "da0eb635f9c758f606f1e03acea6a13c9863fe3c1175c62f088ba0ecf983864d", "city/index.html": "68ded41af6b9f9a1ca0f7ef80cbc415e6c807d7cae23907c9d467d07b7fb195b", "city/play.js": "21881001377a49db89d4b35206357610642c55532639cd9086e02b8741ded474", "game.css": "16e0a128ebe33ef7a46d535395e874ad35f0997da3e45b914f17e96d6e30dd9b", "index.html": "8101c017fc4d04f568bcbcccc915a8d14aa462c924b9aa8d261f02aa16bc22e5", "js/app.js": "6cd68e05c7ab42bdaa4879891fa9fb7dd5b4caf5dad3ff53c43fb4d45baf5249", "js/engine.js": "e8784dadbd2ebdaa0490e5a7a3fd118ea7df7cc97c0c7e80cc94b70dad7d2d54", "js/menus.js": "313201e2f6b20570007671d18788e62f15d0836903836da4905f73c10d29716e", "js/render.js": "918978d19bc071f201eb9657f3f1e5328340644b6fcdc1164613add68c416de2", "js/sound.js": "66df50da6bebd1f622bb7f7e8dd6a0e51f71983d7822e25687da05e51a7960e4", "js/world.js": "7985ae81177608d079eb5a45220aeb7e8e5eb63cbe8cbdd443bc4d45daed4a84"};
const urls=new Set(files.map(f=>new URL(f,ROOT).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 let next=0;
 async function save(){
  while(next<files.length){
   const f=files[next++],url=new URL(f,ROOT).href;
   const r=await fetch(checks[f]?url+'?v=168':url,{cache:'no-store',credentials:'same-origin'});
   if(r.status!==200||r.redirected||(!f.endsWith('.html')&&/text\/html/i.test(r.headers.get('content-type')||'')))throw Error('Missing '+f);
   if(checks[f]&&await digest(new Uint8Array(await r.clone().arrayBuffer()),f)!==checks[f])throw Error('Version mismatch '+f);
   await cache.put(url,r)
  }
 }
 await Promise.all(Array.from({length:4},save));await self.skipWaiting()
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
 if(u.search==='?v=168'||req.mode==='navigate')u.search='';
 let key=u.href===ROOT?new URL('index.html',ROOT).href:u.href;
 if(!urls.has(key))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),r=await c.match(key,{ignoreVary:true});
  if(!r)return fetch(req);
  const range=req.headers.get('range');
  return range&&key.endsWith('.mp3')?ranged(r,range):r
 })())
});

self.addEventListener('message',e=>{if(e.data==='version')e.ports[0]?.postMessage('orbit168')});
