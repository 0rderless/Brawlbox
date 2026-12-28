process.env.BRAWL_DB=':memory:';
const server=require('../server/game.cjs'),assert=require('node:assert/strict');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
server.listen(0,'127.0.0.1',async()=>{
 const root='http://127.0.0.1:'+server.address().port;
 async function api(token,op,data={}){
   const reply=await fetch(root+'/api/game',{method:'POST',headers:{
     'Content-Type':'application/json',Authorization:'Bearer '+token
   },body:JSON.stringify({op,...data})});
   const answer=await reply.json();assert(!answer.error,answer.error);return answer
 }
 try{
   const pass='test-only-pass',auth=(name,register)=>api('','auth',{name,pass,register});
   const a=(await auth('alpha',true)).key,b=(await auth('bravo',true)).key;
   await api(a,'save',{profile:{coins:48}});
   assert.equal((await auth('alpha',false)).progress.coins,48);
   assert.equal((await fetch(root+'/server/players.sqlite')).status,404);
   const {code}=await api(a,'create',{id:6,map:4});
   assert((await api(a,'frame',{code})).waiting);
   await api(b,'join',{code,id:10});
   await sleep(1570);
   await api(a,'frame',{code,actions:[['jump',0]]});
   await sleep(80);
   const frame=await api(b,'frame',{code});
   assert.equal(frame.arena,4);assert.equal(frame.units[1].i,10);assert(frame.units[0].y<0);
   await api(a,'leave');assert.equal((await api(b,'frame',{code})).winner,1);
   const ranked=await api(a,'ranked',{id:7});
   assert.equal((await api(b,'ranked',{id:2})).code,ranked.code);
   await api(b,'leave');const final=await api(a,'frame',ranked);
   assert.equal(final.winner,0);assert.equal(final.elo,1016);
   assert.equal((await auth('bravo',false)).elo,984);
   console.log('Two clients passed account persistence, private join, jump replication, forfeit and ranked Elo checks')
 }finally{server.close()}
})
