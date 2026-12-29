const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scope='https://example.org/Brawlbox/';
const manifest=JSON.parse(fs.readFileSync('app.webmanifest','utf8'));
assert.equal(manifest.display,'standalone');
assert.equal(new URL(manifest.start_url,scope).href,scope);
for(const icon of [...manifest.icons,{src:'art/icon-180.png',sizes:'180x180'}]){
 const bytes=fs.readFileSync(icon.src);
 assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),icon.sizes);
 assert.equal(bytes[25],2);
}
const handlers={},store=new Map();
const self={skipWaiting:async()=>{},registration:{scope},location:new URL(scope),clients:{claim(){}},
 addEventListener:(name,fn)=>handlers[name]=fn};
const cache={
 put:(key,content)=>store.set(new URL(key,scope).pathname,content),
 match:key=>store.get(key)
};
const caches={open:async()=>cache,keys:async()=>[]};
let online=true;
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,URL,caches,fetch:async path=>{
 if(!online)throw Error('offline');
 return new Response(fs.readFileSync(new URL(path).pathname.slice('/Brawlbox/'.length)))
}});
(async()=>{
 for(const key of ['install','activate'])await new Promise(resolve=>handlers[key]({waitUntil:resolve}));
 online=false;
 assert(store.size>=23);
 const html=fs.readFileSync('index.html','utf8');
 const scripts=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1]);
 assert.equal(scripts.length,12);
 for(const asset of [...scripts,'style.css?v=6.5-blitz','art/puncher.webp?v=6.1','art/cobra.webp?v=6.1','art/warden.webp?v=6.1','art/hawa.webp?v=6.1','art/hexa.webp?v=6.1','art/blitz.webp?v=6.1','art/ontro.webp?v=6.5-blitz','art/zuri.webp?v=6.1']){
   assert(asset.endsWith(asset.startsWith('art/')&&!asset.includes('ontro')?'?v=6.1':'?v=6.5-blitz'));
   const url=new URL(asset,scope);
   let result;
   handlers.fetch({request:{method:'GET',url:url.href},respondWith:value=>result=value});
   const bytes=await (await result).clone().arrayBuffer();
   assert.deepEqual(Buffer.from(bytes),fs.readFileSync(asset.split('?')[0]))
 }
 for(const [path,content] of store){
   let response;
   handlers.fetch({request:{method:'GET',url:new URL(path,scope).href},respondWith:value=>response=value});
   assert.equal(await response,content);
 }
 console.log('Verified icons and offline routes:',store.size);
})().catch(e=>{console.error(e);process.exitCode=1});
