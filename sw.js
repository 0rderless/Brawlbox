// Keep the game available after a successful online load.
const prefix='brawlbox-skyfall-'+self.registration.scope;
const cacheName=prefix+'-v2';
const assets=['./','./index.html','./style.css','./app.webmanifest',
  './src/core.js','./src/controls.js','./src/art.js','./src/combat.js','./src/scene.js','./src/setup.js',
  './art/ontro.webp','./art/neon.webp','./art/frost.webp','./art/ember.webp','./art/crown.webp','./art/wild.webp',
  './art/sky.webp','./art/motion.webp','./art/heroes.webp',
  './art/icon-180.png','./art/icon-192.png','./art/icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
const allowed=new Set(assets.map(path=>new URL(path,self.registration.scope).pathname));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!allowed.has(url.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const response=await fetch(request);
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
