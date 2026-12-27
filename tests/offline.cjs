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
const self={registration:{scope},location:new URL(scope),clients:{claim(){}},
 addEventListener:(name,fn)=>handlers[name]=fn};
const cache={
 addAll:assets=>assets.forEach(key=>{
   const path=new URL(key,scope).pathname;
   const file=key==='./'?'index.html':key;
   store.set(path,fs.readFileSync(file));
 }),
 match:key=>store.get(key)
};
const caches={open:async()=>cache,keys:async()=>[]};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,URL,caches,fetch:async()=>{throw Error('offline')}});
(async()=>{
 for(const key of ['install','activate'])await new Promise(resolve=>handlers[key]({waitUntil:resolve}));
 assert(store.size>=15);
 for(const [path,content] of store){
   let response;
   handlers.fetch({request:{method:'GET',url:new URL(path,scope).href},respondWith:value=>response=value});
   assert.equal(await response,content);
 }
 console.log('Verified icons and offline routes:',store.size);
})().catch(e=>{console.error(e);process.exitCode=1});
