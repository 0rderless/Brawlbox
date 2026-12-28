'use strict';
let elo=1000,roomCode='',generation=0,commands=[],networkHold=0;
const desk=$('deskBody');
async function rpc(op,fields={}){
 const req=await fetch('./api/game',{method:'POST',cache:'no-store',headers:{
   'Content-Type':'application/json',Authorization:'Bearer '+account
 },body:JSON.stringify({op,...fields}),signal:AbortSignal.timeout(8500)});
 if(!req.headers.get('content-type')?.includes('application/json'))throw Error('Online server unavailable on this host. Local modes are ready.');
 const answer=await req.json();
 if(answer.error)throw Error(answer.error);
 return answer
}
function syncProgress(){
 rpc('save',{profile}).catch(()=>announce('Progress saved locally'))
}
function disconnect(){
 generation++;connected=false;commands=[];networkHold=0;
 if(roomCode)rpc('leave').catch(()=>{});
 roomCode=''
}
function sendAction(k,z,aim){commands.push([k,z,aim])}
function lobby(kind){
 const signed=!!account;
 $('home').hidden=$('panel').hidden=true;$('desk').hidden=false;desk.replaceChildren();
 $('deskTitle').textContent=kind==='account'?'Accounts':formats[kind];
 function field(title){
   const e=document.createElement('input');e.placeholder=title;e.setAttribute('aria-label',title);
   e.autocapitalize='none';desk.append(e);return e
 }
 function note(text){
   const e=document.createElement('div');e.className='wide';e.textContent=text;desk.append(e);return e
 }
 const status=note(signed?profileName+' • '+elo+' Elo':'Online accounts require the Brawlbox game server. Local profiles work offline.');
 function option(label,run){
   const e=document.createElement('button');e.textContent=label;
   e.onclick=async()=>{
     e.disabled=true;
     try{await run()}catch(error){status.textContent=error.message}
     finally{e.disabled=false}
   };desk.append(e)
 }
 if(!signed){
   const name=field('Player name'),pass=field('Account password');
   pass.type='password';pass.autocomplete='current-password';
   async function login(register){
     const data=await rpc('auth',{name:name.value.trim(),pass:pass.value,register});
     account=data.key;profileName='@'+playerCase(data.name,name.value.trim());elo=data.elo;loadProfile();
     if(data.progress)profile=data.progress;
     daily();roster.forEach((_,i)=>portrait(i));lobby(kind)
   }
   option('Sign in',()=>login(false));option('Register',()=>login(true));
   option('Open local profile',()=>{
     const value=name.value.trim();
     if(!/^[a-z0-9_]{1,18}$/i.test(value))throw Error('Choose a short player name');
     profileName=value;try{localStorage.bbPlayer=value}catch{}
     loadProfile();roster.forEach((_,i)=>portrait(i));accountDesk()
   })
 }else if(kind==='account'){
   option('Sign out',async()=>{
     await rpc('logout').catch(()=>{});account='';profileName='Guest';loadProfile();
     roster.forEach((_,i)=>portrait(i));accountDesk()
   })
 }else if(kind==='ranked'){
   option('Find ranked opponent',()=>queue('ranked'))
 }else{
   const code=field('Room code');
   option('Join room',()=>queue('join',code.value.trim().toUpperCase()));
   option('Create room · '+maps[map].name,()=>queue('create'))
 }
 async function queue(op,code){
   const gen=++generation;
   const info=await rpc(op,{code,id:choice,map});
   if(gen!==generation){rpc('leave').catch(()=>{});return}
   roomCode=info.code;
   desk.replaceChildren();
   note(op==='ranked'?'Matching by Elo…':'Room '+roomCode+' · Waiting for opponent');
   option('Cancel',()=>{disconnect();lobby(kind)});
   poll(gen,kind)
 }
}
$('deskBack').onclick=()=>{disconnect();closeDesk()};
async function poll(gen,kind){
 if(gen!==generation)return;
 const before=performance.now();
 try{
   if(connected&&p.hold){
     p.hold.t+=.034;
     if(p.hold.t>.62&&!p.hold.swipe)release('attack')
   }
   const x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))||ax;
   const y=keys.has('KeyS')||keys.has('ArrowDown')?1:keys.has('KeyW')||keys.has('ArrowUp')?-1:ay;
   const state=await rpc('frame',{x,y,assist,actions:commands.splice(0,1),code:roomCode});
   if(gen!==generation)return;
   if(state.waiting){setTimeout(()=>poll(gen,kind),350);return}
   if(!connected){
     $('desk').hidden=true;map=state.arena;resize();start(kind);
     localSlot=state.slot;connected=true;commands=[]
   }
   const prior=p;
   units=state.units;p=units[localSlot];b=units[1-localSlot];
   units.forEach((u,i)=>u.handle=playerCase(state.names[i]));
   p.hold=prior.hold;p.charge=prior.charge;p.trim=profile.trims[p.i];p.skin=profile.skins[p.i];
   if(p.flash>0&&!prior.flash)tone(110);
   clock=state.clock;camera=state.camera;pan=state.pan;fx=state.fx;shake=state.shake;
   $('right').style.setProperty('--tone',roster[b.i][1]);
   intro=state.countdown/1000;
   if(intro)announce(state.names.join(' vs '),1);
   else if(state.notice)announce(state.notice,.25);
   if(state.winner!==undefined){
     elo=state.elo;roomCode='';over=true;
     for(const u of units)u.victory=u.slot===state.winner;
     finishFight(units[state.winner],state.winner===localSlot);return
   }
   setTimeout(()=>poll(gen,kind),Math.max(0,33-(performance.now()-before)))
 }catch(error){
   if(gen!==generation)return;
   disconnect();goHome();lobby(kind);desk.children[0].textContent=error.message
 }
}
