// Run only against a local Realtime Database emulator, with a temporary account database.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom'),firebase=require('firebase/compat/app');
require('firebase/compat/database');
const sleep=t=>new Promise(resolve=>setTimeout(resolve,t));
const databaseURL='https://demo-brawlbox.firebaseio.com';
async function player(id){
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'http://127.0.0.1/',runScripts:'outside-only',pretendToBeVisual:true});
 const win=dom.window,ctx=dom.getInternalVMContext(),run=code=>vm.runInContext(code,ctx);
 Object.defineProperty(win,'crypto',{value:crypto});
 Object.assign(win,{fetch:require('./account-api.cjs'),TextEncoder,TextDecoder,AbortSignal});
 const drawing=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]||(()=>{})});
 win.HTMLMediaElement.prototype.play=async()=>{};win.HTMLMediaElement.prototype.pause=()=>{};
 win.HTMLCanvasElement.prototype.getContext=()=>drawing;
 win.Image=class{width=850;height=510;naturalWidth=850};
 win.requestAnimationFrame=fn=>setTimeout(()=>fn(win.performance.now()),16);
 const app=firebase.initializeApp({projectId:'demo-brawlbox',databaseURL},id);
 const db=app.database();
 db.useEmulator('127.0.0.1',9000);
 win.rootRef=db.ref('brawlbox61');
 for(const script of win.document.querySelectorAll('script[src]'))run(fs.readFileSync(script.getAttribute('src').split('?')[0],'utf8'));
 await run("cloudRoot=rootRef;openAccount('"+id+"','test-long-password',true)");
 const wait=async cond=>{
   for(let j=0;j<100;j++){if(run(cond))return;await sleep(50)}
   throw Error(cond+' timed out '+run("desk.textContent"))
 };
 return {run,wait,db,click:async label=>{
   const cond="Array.from(desk.querySelectorAll('button')).find(btn=>btn.textContent.includes('"+label+"'))";
   await wait(cond);await run(cond+'.onclick()')
 }}
}
(async()=>{
 const a=await player('ava'),b=await player('ben');
 await assert.rejects(b.run("openAccount('ava','wrong-password',false)"),/Check username/);
 await assert.rejects(b.run("openAccount('ava','another-password',true)"),/taken/);
 await a.run("profile.coins=53;saveAccount()");
 const key=a.run('account');
 const record=(await b.db.ref('brawlbox61/profiles/'+key).get()).val();
 assert.match(record,/^[0-9a-f]{24}\.[0-9a-f]+$/);
 const restored=await player('reader');
 await restored.run("endSession()");await restored.run("openAccount('ava','test-long-password',false)");
 assert.equal(restored.run('profile.coins'),53);
 const old=restored.run('sessionToken');
 await restored.run('endSession()');
 await assert.rejects(restored.run("service('resume',{token:'"+old+"'})"),/expired/);
 console.log('Wrong password, duplicate username, encrypted saves, second device and logout passed');
 for(const x of [a,b])x.run("$('quick').click()");
 for(const x of [a,b])await x.wait('connected&&clock>0');
 const guest=a.run('localSlot')?a:b,host=guest===a?b:a;
 guest.run("request('jump')");await host.wait('units[1].y<0');
 console.log('Automatic 1v1 and remote input passed');
 host.run("units[1].lives=1;knockout(units[1])");await guest.wait("over&&!won");await host.wait("over&&won");
 for(const x of [a,b])x.run('disconnect();goHome()');
 a.run("$('friends').click();desk.querySelector('input').value='ben'");
 await a.click('Add friend');
 b.run("$('friends').click()");await b.click('Accept @ava');
 await a.run("Object.assign(profile,{wins:9,played:12,kos:30});saveAccount()");
 await b.wait("desk.querySelector('.friendPresence')?.textContent==='Online'");
 b.run("desk.querySelector('.friendInfo').click()");
 await b.wait("desk.querySelector('.friendDetails:not([hidden]) .careerStats')?.textContent.includes('75%')");
 assert.equal(b.run("desk.querySelector('.careerStats').textContent"),"12Matches9Wins3Losses75%Win rate30KOs2.5KOs / match");
 a.run("accountDesk()");
 assert.equal(a.run("desk.querySelector('.careerStats').textContent"),b.run("desk.querySelector('.careerStats').textContent"));
 a.run("window.dispatchEvent(new Event('pagehide'))");
 await b.wait("desk.querySelector('.friendPresence').textContent.includes('Offline · Last seen today')");
 a.run("window.dispatchEvent(new Event('pageshow'))");
 await b.wait("desk.querySelector('.friendPresence').textContent==='Online'");
 a.db.goOffline();
 await b.wait("desk.querySelector('.friendPresence').textContent.includes('Offline · Last seen today')");
 a.db.goOnline();
 await b.wait("desk.querySelector('.friendPresence').textContent==='Online'");
 a.run("cloudLobby('friends')");
 console.log('Presence, last seen, reconnect and matching career totals passed');
 await b.click('Invite @ava');
 await a.click('Join @ben');
 for(const x of [a,b]){
   await x.wait('connected&&clock>0&&units.length===4');
   assert.equal(x.run("difficulty===4&&units.map(u=>u.team).join('')==='0011'"),true)
 }
 console.log('Friends, invites and co-op passed');
 b.run("for(const u of units.slice(2)){u.lives=1;knockout(u)}");await a.wait("over&&won");await b.wait("over&&won");
 for(const x of [a,b]){x.run("goHome();cloudLobby(\"ranked\")")}
 for(const x of [a,b])await x.wait("connected&&clock>0");
 const first=a.run("localSlot")?b:a,second=first===a?b:a;
 first.run("goHome()");await second.wait("over&&won");
 assert.equal(first.run("elo"),984);assert.equal(second.run("elo"),1016);console.log("Team win and ranked forfeit passed");
 process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
