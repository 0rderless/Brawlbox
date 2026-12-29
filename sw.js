// Keep the game available after a successful online load.
const prefix='brawlbox-skyfall-'+self.registration.scope;
const cacheName=prefix+'-v6.5-blitz';
const assets=['./','./index.html','./style.css','./app.webmanifest',
  './art/classic-more.webp','./art/ontro-more.webp','./art/wave.webp','./art/wave-more.webp','./art/charge.webp','./art/zuri.webp','./art/puncher.webp','./art/cobra.webp','./art/warden.webp','./art/hawa.webp','./art/hexa.webp','./art/blitz.webp',
  './src/data.js','./src/league.js','./src/online.js','./src/hub.js','./src/cloud.js','./src/update.js','./src/core.js','./src/controls.js','./src/art.js','./src/combat.js','./src/scene.js','./src/setup.js',
  './art/ontro.webp','./art/neon.webp','./art/frost.webp','./art/ember.webp','./art/crown.webp','./art/wild.webp',
  './art/sky.webp','./art/motion.webp','./art/heroes.webp',
  './art/icon-180.png','./art/icon-192.png','./art/icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(refresh('6.5-blitz').then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
// A requested refresh bypasses both the HTTP cache and stale CDN URLs.
// Download every file before replacing cached entries, including the root alias.
async function refresh(key){
  const files=await Promise.all(assets.filter(path=>path!=='./').map(async path=>{
    const url=new URL(path,self.registration.scope);
    url.searchParams.set('bbFresh',key);
    const response=await fetch(url.href,{cache:'no-store'});
    if(!response.ok)throw Error('Missing '+path);
    const bytes=await response.clone().arrayBuffer();
    if(!bytes.byteLength)throw Error('Empty '+path);
    return [path,response]
  }));
  const cache=await caches.open(cacheName);
  await Promise.all(files.map(async ([path,file])=>{
    if(path==='./index.html')await cache.put('./',file.clone());
    await cache.put(path,file)
  }))
}
self.addEventListener('message',event=>{
  if(event.data==='activate'){event.waitUntil(self.skipWaiting());return}
  if(event.data?.type!=='refresh'||!event.ports[0])return;
  event.waitUntil(refresh(event.data.key).then(
    ()=>event.ports[0].postMessage('ready'),()=>event.ports[0].postMessage('failed')
  ))
});
const allowed=new Set(assets.map(path=>new URL(path,self.registration.scope).pathname));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!allowed.has(url.pathname))return;
  if(url.searchParams.has('bbProbe'))return;
  const refreshed=url.searchParams.has('bbRefresh')||
    (request.referrer&&new URL(request.referrer).searchParams.has('bbRefresh'));
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    // Pin this revision's scripts and sprites to the same installed release.
    if(refreshed||['6.1','6.5-blitz'].includes(url.searchParams.get('v'))){
      const fresh=await cache.match(url.pathname);
      if(fresh)return fresh
    }
    try{
      const response=await fetch(request,{cache:'no-cache'});
      if(response.ok){
        await cache.put(url.pathname,response.clone()).catch(()=>{});
        return response;
      }
      return (await cache.match(url.pathname))||response;
    }catch(error){
      const saved=await cache.match(url.pathname);
      if(saved)return saved;
      throw error;
    }
  })());
});
