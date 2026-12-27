const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const scope='https://example.org/Brawlbox/';
const store=new Map(), events={};
const self={registration:{scope},location:new URL(scope),
 addEventListener:(name,fn)=>events[name]=fn};
const cache={
 put:(key,response)=>store.set(new URL(key,scope).pathname,response),
 match:key=>store.get(key)
};
let failure=false,fetches=0;
const context={self,URL,caches:{open:async()=>cache},fetch:async(path,options)=>{
 const url=new URL(path);
 assert.equal(options.cache,'no-store');
 assert(url.searchParams.has('bbFresh'));
 const name=url.pathname.slice('/Brawlbox/'.length);
 fetches++;
 if(failure&&name==='src/combat.js')throw Error('network error');
 return new Response(fs.readFileSync(name))
}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),context);
async function update(){
 let reply;
 await new Promise(resolve=>events.message({
   data:{type:'refresh',key:'456'},ports:[{postMessage:r=>reply=r}],waitUntil:resolve
 }));
 return reply
}
(async()=>{
 assert.equal(await update(),'ready');
 assert.equal(store.size,fetches+1);
 assert.equal(await store.get('/Brawlbox/').clone().text(),fs.readFileSync('index.html','utf8'));
 const old=store.get('/Brawlbox/src/controls.js');
 failure=true;
 assert.equal(await update(),'failed');
 assert.equal(old,store.get('/Brawlbox/src/controls.js'));
 const before=fetches;
 let result;
 events.fetch({request:{method:'GET',url:scope+'src/controls.js',referrer:scope+'?bbRefresh=456'},respondWith:p=>result=p});
 assert.equal(await result,old);
 assert.equal(fetches,before);
 const button={},note={},location={href:scope,protocol:'https:',replace:next=>location.target=next};
 let online=false;
 const worker={state:'activated',postMessage(data,ports){ports[0].postMessage('ready')}};
 const navigator={serviceWorker:{getRegistration:async()=>({active:worker,update:async()=>{}})}};
 vm.runInNewContext(fs.readFileSync('src/update.js','utf8'),{URL,navigator,MessageChannel,location,
  document:{getElementById:id=>id==='forceUpdate'?button:note},setTimeout:(f,t)=>setTimeout(f,t).unref(),clearTimeout,
  fetch:async()=>{if(!online)throw Error('offline');return new Response(fs.readFileSync('index.html'))}});
 await button.onclick();assert(!button.disabled&&!location.target);
 online=true;await button.onclick();assert(new URL(location.target).searchParams.has('bbRefresh'));
 console.log('Force Update passed refresh, partial failure, cache reuse and offline retry tests')
})().catch(e=>{console.error(e);process.exitCode=1});
