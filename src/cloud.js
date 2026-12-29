'use strict';
// The optional self-hosted server remains available at ?server=node.
const firebaseConfig={
 apiKey:'AIzaSyCf1_uelYRFLSW8e652hHBppFUwmegkJE0',
 databaseURL:'https://mingchat-e8a29-default-rtdb.firebaseio.com',
 projectId:'mingchat-e8a29',storageBucket:'mingchat-e8a29.appspot.com',
 messagingSenderId:'570070920841',appId:'1:570070920841:web:fa45f0f67b6fb33598e058'
};
const cloudEnabled=new URLSearchParams(location.search).get('server')!=='node';
let cloudInit,cloudRoot,me='',match=null,cloudFinish=()=>{};
const gamePath='brawlbox61';
const ref=path=>cloudRoot.child(path);
// Passwords are processed on this device. Only the account service receives
// the password-equivalent proof and session token, never the realtime lobby.
const accountURL='https://brawlbox-login-0rderless.team-8562.chatgpt.site/v1';
const tokenKey='brawlbox61:session';
let sessionToken='',profileKey=null,saveChain=Promise.resolve();
const utf8=new TextEncoder();
function toHex(bytes){return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')}
function unhex(s){
 if(!/^(?:[0-9a-f]{2})+$/.test(s))throw Error('Invalid account data');
 return Uint8Array.from(s.match(/../g),x=>parseInt(x,16))
}
async function service(op,fields={}){
 const res=await fetch(accountURL,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...fields}),signal:AbortSignal.timeout(15000)});
 const data=await res.json();
 if(!res.ok||data.error){
   if(res.status===401&&fields.token===sessionToken)localStorage.removeItem(tokenKey);
   throw Error(data.error||'Account server unavailable')
 }
 return data
}
async function openAccount(name,password,create){
 const display=name.trim();name=display.toLowerCase();
 const key=await crypto.subtle.importKey('raw',utf8.encode(password),'PBKDF2',false,['deriveBits']);
 const proof=toHex(await crypto.subtle.deriveBits({
   name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:utf8.encode('brawlbox/v1/player/'+name)
 },key,256));
 const data=await service(create?'create':'login',{name,proof});
 await useAccount(data,data.token,display)
}
async function useAccount(data,token,display){
 if(!validName(data.name)||!/^[0-9a-f]{64}$/.test(data.id))throw Error('Invalid account');
 const key=await crypto.subtle.importKey('raw',unhex(data.vault),'AES-GCM',false,['encrypt','decrypt']);
 // Use the server's latest authenticated copy to recover from missing or replaced Firebase data.
 let saved=null;
 if(data.saved){
   let record=data.saved;
   try{
     const copy=(await ref('profiles/'+data.id).get()).val();
     if(copy===data.saved)record=copy
   }catch{}
   const [nonce,body]=record.split('.');
   const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(nonce),additionalData:utf8.encode(data.id)},key,unhex(body));
   saved=JSON.parse(new TextDecoder().decode(clear))
 }
 me=data.name;account=data.id;profileKey=key;sessionToken=token;profileName='@'+me;
 localStorage.setItem(tokenKey,token);
 loadProfile();elo=1000;
 if(saved){profile={...profile,...saved.profile};elo=saved.elo;daily()}
 const desired=playerCase(me,profile.display||(saved?undefined:display));
 profileName='@'+desired;
 if(!saved||profile.display!==desired){profile.display=desired;await saveAccount()}
 else publishSummary();
 startPresence();
 roster.forEach((_,i)=>portrait(i));refreshHub()
}
function saveAccount(){
 publishSummary();
 const token=sessionToken,key=profileKey,id=account;
 const payload=utf8.encode(JSON.stringify({profile,elo}));
 saveChain=saveChain.then(async()=>{
   if(!id||!key)return;
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode(id)},key,payload);
   const saved=toHex(iv)+'.'+toHex(encrypted);
   await service('save',{token,saved});
   await ref('profiles/'+id).set(saved)
 }).catch(()=>announce('Cloud save unavailable · saved locally'));
 return saveChain
}
async function restoreSession(){
 const token=localStorage.getItem(tokenKey);
 if(!token)return;
 await loadFirebase();
 const data=await service('resume',{token});
 if(!mode&&!account&&localStorage.getItem(tokenKey)===token){
   await useAccount(data,token);
   if(!$('desk').hidden&&$('deskTitle').textContent==='Profile')accountDesk()
 }
}
async function endSession(){
 stopPresence();
 const token=sessionToken;
 localStorage.removeItem(tokenKey);sessionToken='';profileKey=null;
 await saveChain;
 await service('logout',{token}).catch(()=>{})
}
function loadFirebase(){
 if(cloudRoot)return Promise.resolve();
 if(!cloudInit)cloudInit=(async()=>{
   for(const name of ['app','database']){
     if(window.firebase?.[name])continue;
     await new Promise((resolve,reject)=>{
       const script=document.createElement('script');
       script.src='https://www.gstatic.com/firebasejs/11.10.0/firebase-'+name+'-compat.js';
       script.onload=resolve;script.onerror=()=>reject(Error('Reconnect to load Firebase'));
       document.head.append(script)
     })
   }
   const app=firebase.initializeApp(firebaseConfig,'brawlbox');
   cloudRoot=app.database().ref(gamePath);
 })().catch(e=>{cloudInit=null;throw e});
 return cloudInit
}
const validName=v=>typeof v==='string'&&/^[a-z0-9_]{3,18}$/.test(v);
function message(e){return e.message||'Could not connect'}
const cleanups=[];
function listen(r,fn){
 const handler=s=>fn(s.val());
 r.on('value',handler,e=>cloudError(e));cleanups.push(()=>r.off('value',handler))
}
function later(fn,ms){
 const id=setInterval(fn,ms);cleanups.push(()=>clearInterval(id))
}
function cleanCloud(){
 generation++;
 for(const fn of cleanups.splice(0))fn();
 window.bbHosting=false;connected=false;commands=[];match=null;cloudFinish=()=>{}
}
function cloudError(e){
 if(!match&&$('desk').hidden)return;
 if(match){cleanCloud();goHome()}
 $('hub').hidden=$('home').hidden=true;
 $('desk').hidden=false;desk.replaceChildren();$('deskTitle').textContent='Online';
 noteCloud(message(e))
}
function noteCloud(text){
 const e=document.createElement('div');e.className='wide';e.textContent=text;desk.append(e);return e
}
function optionCloud(label,run){
 const e=document.createElement('button');e.textContent=label;desk.append(e);
 e.onclick=async()=>{e.disabled=true;try{await run()}catch(err){noteCloud(message(err))}finally{e.disabled=false}};
 return e
}
function fieldCloud(title){
 const e=document.createElement('input');e.placeholder=title;e.setAttribute('aria-label',title);
 e.autocapitalize='none';e.autocomplete='off';desk.append(e);return e
}
function cloudLobby(kind){
 cleanCloud();desk.replaceChildren();$('hub').hidden=$('home').hidden=$('panel').hidden=true;
 $('desk').hidden=false;$('deskTitle').textContent=formats[kind]||'Account';
 if(!account){
   const name=fieldCloud('Username'),pass=fieldCloud('Password');
   name.autocomplete='username';pass.type='password';pass.autocomplete='current-password';
   const status=noteCloud('3–18 letters, digits or underscores. Use a unique game password of 10+ characters.');
   async function logon(create){
     const id=name.value.trim().toLowerCase();
     if(!validName(id)||pass.value.length<10||pass.value.length>128)throw Error('Check username and password length');
     status.textContent='Connecting…';
     try{
       await loadFirebase();
       await openAccount(name.value.trim(),pass.value,create);
       pass.value='';cloudLobby(kind)
     }catch(e){status.textContent=message(e)}
   }
   optionCloud('Sign in',()=>logon(false));optionCloud('Create account',()=>logon(true));
   optionCloud('Local profile',()=>{
     const id=name.value.trim();if(!validName(id.toLowerCase()))throw Error('Enter a username');
     profileName=id;localStorage.bbPlayer=id;loadProfile();roster.forEach((_,i)=>portrait(i));accountDesk()
   });return
 }
 if(kind==='account'){
   noteCloud(profileName+' · '+division(elo)+' · '+elo+' Elo');
   const casing=fieldCloud('Display capitalization');casing.value=profileName.slice(1);
   optionCloud('Save capitalization',async()=>{
     const display=casing.value.trim();
     if(display.toLowerCase()!==me)throw Error('Keep the same username and change only its capitalization.');
     profile.display=display;profileName='@'+display;await saveAccount();refreshHub();cloudLobby('account')
   });
   optionCloud('Friends',()=>cloudLobby('friends'));
   optionCloud('Sign out',async()=>{
     await endSession();account=me='';profileName=localStorage.bbPlayer||'Guest';elo=1000;
     loadProfile();roster.forEach((_,i)=>portrait(i));hub()
   })
 }else if(kind==='quick'||kind==='ranked'){
   queueCloud(kind).catch(cloudError)
 }else if(kind==='online'){
   const code=fieldCloud('Room code');
   optionCloud('Join',()=>joinCloud(code.value.trim().toUpperCase(),'online'));
   optionCloud('Host · '+maps[map].name,()=>hostCloud('online'))
 }else social(kind)
}
// This lives for the signed-in session, independently of lobby and match listeners.
let stopPresence=()=>{};
function startPresence(){
 stopPresence();
 const node=ref('inbox/'+me+'/-presence');
 const connection=cloudRoot.root.child('.info/connected');
 const stamp={'.sv':'timestamp'};
 let active=true,connectedNow=false,current=null;
 function leave(){
   const entry=current;current=null;
   if(!entry)return;
   // Only remove this tab. Another phone may still be playing.
   if(connectedNow)node.update(entry.offline).then(()=>{
     if(!current)entry.disconnect.cancel().catch(()=>{})
   }).catch(()=>{})
 }
 function sync(){
   if(!active||!connectedNow||document.hidden){leave();return}
   if(current)return;
   const path='sessions/'+node.push().key;
   const entry=current={offline:{[path]:null,seen:stamp},disconnect:node.onDisconnect()};
   // Register cleanup before publishing, including after every reconnect.
   entry.disconnect.update(entry.offline).then(()=>{
     if(current===entry)return node.child(path).set(true)
   }).catch(()=>{if(current===entry)current=null})
 }
 function change(s){connectedNow=s.val()===true;sync()}
 connection.on('value',change);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',leave);
 window.addEventListener('pageshow',sync);
 stopPresence=()=>{
   active=false;connection.off('value',change);
   document.removeEventListener('visibilitychange',sync);
   window.removeEventListener('pagehide',leave);
   window.removeEventListener('pageshow',sync);
   leave()
 }
}
function onlineNow(state){
 return Object.values(state?.sessions||{}).some(value=>value===true)
}
function presenceText(state){
 if(state===undefined)return 'Checking status…';
 if(onlineNow(state))return 'Online';
 const time=state?.seen;
 if(!Number.isSafeInteger(time)||time<=0||time>8640000000000000)return 'Offline · Last seen unknown';
 const date=new Date(time);
 const today=date.toDateString()===new Date().toDateString();
 return 'Offline · Last seen '+(today?'today':date.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}))+
   ' at '+date.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})
}
// Public summary totals only. Never load another player's private save for a friend card.
function friendSummary(){
 return {display:playerCase(me,profile.display),rating:elo,fighter:choice,
   stats:{played:profile.played,wins:profile.wins,kos:profile.kos},
   mastery:1+Math.floor((profile.xp[choice]||0)/100)}
}
function publishSummary(){
 if(cloudRoot&&me&&account)ref('inbox/'+me+'/-card').set(friendSummary()).catch(()=>{})
}
function social(kind){
 const input=fieldCloud('Friend username');
 const send=optionCloud('Add friend',async()=>{
   const id=input.value.trim().replace(/^@/,'').toLowerCase();
   if(!validName(id)||id===me)throw Error('Enter another player’s username');
   if(links.get(id)?.mutual)throw Error('Already friends');
   if(!(await service('lookup',{token:sessionToken,name:id})).player)throw Error('Player not found');
   await ref('inbox/'+id+'/'+me).set(true);
   input.value='';status.textContent='Request sent to @'+playerCase(id)
 });
 input.onkeydown=e=>{if(e.key==='Enter')send.click()};
 const status=noteCloud(kind==='coop'?'Choose a friend to face two Legend bots.':'Tap a friend to see their stats or invite them to Co-op.');
 const list=document.createElement('div');
 list.className='wide friendsList';desk.append(list);
 const links=new Map(),expanded=new Set();
 let invites={},loaded=false;
 function element(parent,tag,text,cls){
   const el=document.createElement(tag);el.className=cls||'';el.textContent=text;parent.append(el);return el
 }
 function actionButton(parent,label,fn){
   const el=optionCloud(label,fn);parent.append(el);return el
 }
 function redraw(){
   if(!list.isConnected)return;
   const rows=[...links.values()].sort((a,b)=>a.id.localeCompare(b.id));
   const friends=rows.filter(row=>row.mutual),requests=rows.filter(row=>row.mutual===false);
   const scroll=desk.scrollTop;
   list.replaceChildren();
   if(!loaded||rows.some(r=>r.mutual==null))element(list,'p','Loading players…');
   if(requests.length){
     element(list,'h3','Requests · '+requests.length);
     for(const {id,card} of requests){
       const line=element(list,'div','','requestLine');
       actionButton(line,'Accept @'+playerCase(id,card?.display),()=>ref('inbox/'+id+'/'+me).set(true));
       actionButton(line,'Decline',()=>ref('inbox/'+me+'/'+id).remove())
     }
   }
   element(list,'h3','Friends · '+friends.length);
   if(loaded&&!rows.length)element(list,'p','No friends yet. Enter a username above to send a request.');
   friends.sort((a,b)=>Number(onlineNow(b.presence))-Number(onlineNow(a.presence)));
   for(const {id,card,presence} of friends){
     const name=playerCase(id,card?.display);
     const row=element(list,'article','','friendCard');
     const info=element(row,'button','','friendInfo');
     const face=element(info,'canvas','');face.width=face.height=120;
     const valid=Number.isInteger(card?.fighter)&&!!roster[card.fighter];
     const pen=face.getContext('2d');
     if(valid){
       const old=c;c=pen;pose(card.fighter,0,57,148,151);c=old
     }else{
       pen.fillStyle='#c6e6ff';pen.font='900 60px system-ui';pen.textAlign='center';pen.fillText(name[0].toUpperCase(),60,82)
     }
     const identity=element(info,'div','');
     element(identity,'strong','@'+name);
     const rated=Number.isInteger(card?.rating)&&Math.abs(card.rating)<100000;
     const tier=rated?division(card.rating):'';
     row.style.setProperty('--medal',({Diamond:'#65f5ff',Platinum:'#a5bfff',Gold:'#ffdb68',Silver:'#d5e8ff',Bronze:'#efac83'})[tier]||'#95acc7');
     element(identity,'span',rated?tier+' · '+card.rating+' Elo':'Rank unavailable','friendRank');
     element(identity,'span',presenceText(presence),'friendPresence'+(onlineNow(presence)?' isOnline':''));
     info.setAttribute('aria-label','View stats for @'+name+' · '+presenceText(presence));
     const invite=invites[id],canJoin=typeof invite==='string'&&/^[A-F0-9]{12}$/.test(invite);
     const button=actionButton(row,(canJoin?'Join @':'Invite @')+name+' · Co-op',async()=>{
       if(!canJoin)return hostCloud('coop',id);
       await ref('invites/'+me+'/'+id).remove();await joinCloud(invite,'coop')
     });
     button.className=canJoin?'joinFriend':'inviteFriend';
     const details=element(row,'div','','friendDetails');
     const mastery=Number.isSafeInteger(card?.mastery)&&card.mastery>0?' · Mastery '+card.mastery:'';
     element(details,'strong',valid?roster[card.fighter][0]+mastery:'Profile available after their next sign-in');
     if(rated){
       const next=[1000,1200,1400,1600].find(v=>v>card.rating);
       element(details,'span',next?(next-card.rating)+' Elo to '+division(next):'Highest division');
     }
     careerStats(details,card?.stats);
     actionButton(details,'Remove @'+name,async()=>{
       if(confirm('Remove @'+name+' from friends?'))await cloudRoot.update({['inbox/'+me+'/'+id]:null,['inbox/'+id+'/'+me]:null,['invites/'+me+'/'+id]:null,['invites/'+id+'/'+me]:null})
     });
     function toggle(){details.hidden=!expanded.has(id);info.setAttribute('aria-expanded',String(!details.hidden))}
     info.onclick=()=>{if(expanded.has(id))expanded.delete(id);else expanded.add(id);toggle()};toggle()
   }
   desk.scrollTop=scroll
 }
 function watch(row,path,key,parse){
   const node=ref(path),handler=s=>{row[key]=parse(s);redraw()};
   node.on('value',handler,()=>{row[key]=null;redraw()});
   row.stop.push(()=>node.off('value',handler))
 }
 listen(ref('inbox/'+me),value=>{
   loaded=true;
   const names=new Set(Object.keys(value||{}).filter(id=>validName(id)&&id!==me));
   for(const [id,row] of links)if(!names.has(id)){
     row.stop.forEach(fn=>fn());links.delete(id);expanded.delete(id)
   }
   for(const id of names)if(!links.has(id)){
     const row={id,stop:[]};links.set(id,row);
     watch(row,'inbox/'+id+'/'+me,'mutual',s=>s.exists());
     watch(row,'inbox/'+id+'/-card','card',s=>s.val());
     watch(row,'inbox/'+id+'/-presence','presence',s=>s.val())
   }
   redraw()
 });
 listen(ref('invites/'+me),value=>{invites=value||{};redraw()});
 cleanups.push(()=>{for(const row of links.values())row.stop.forEach(fn=>fn())})
}
function ticket(){
 return {name:me,display:profileName.slice(1),uid:account,id:choice,rating:elo}
}
function roomId(){
 return [...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
}
async function queueCloud(kind){
 const gen=generation;
 desk.replaceChildren();noteCloud('Finding a player…');
 const q=ref('queues/'+kind);
 // Publish only after the host room is ready. A transaction pairs one guest per ticket.
 const code=roomId(),room=ref('rooms/'+code);
 await room.set({host:ticket(),kind,arena:Math.floor(Math.random()*maps.length)});
 await room.onDisconnect().remove();
 let rival;
 const result=await q.transaction(old=>{
   rival=null;
   if(old&&old.uid!==account&&Date.now()-old.time<45000){rival=old.code;return null}
   return {code,uid:account,time:Date.now()}
 },undefined,false);
 if(gen!==generation){await room.remove();return}
 if(!result.committed)throw Error('Please retry matchmaking');
 if(rival){
   await room.remove();
   try{await joinCloud(rival,kind)}catch(e){if(gen===generation)return queueCloud(kind)}
 }else{
   waitCloud(code,kind);
   const touch=remove=>q.transaction(v=>v?.code===code?(remove?null:{...v,time:Date.now()}):undefined,undefined,false).catch(()=>{});
   later(()=>touch(false),15000);cleanups.push(()=>touch(true))
 }
}
async function hostCloud(kind,friend){
 cleanCloud();
 const code=roomId(),r=ref('rooms/'+code),gen=generation;
 await r.set({kind,arena:map,host:ticket(),...(friend?{friend}:{})});
 await r.onDisconnect().remove();
 if(gen!==generation){await r.remove();return}
 waitCloud(code,kind,friend);
 if(friend){
   const invitation=ref('invites/'+friend+'/'+me);
   await invitation.set(code);
   cleanups.push(()=>invitation.remove().catch(()=>{}))
 }
}
function waitCloud(code,kind,friend){
 const room=ref('rooms/'+code);
 match={room,host:true,kind};desk.replaceChildren();
 noteCloud(friend?'Waiting for @'+friend:kind==='online'?'Room code · '+code:'Searching for another player…');
 optionCloud('Cancel',()=>{disconnect();hub()});
 listen(room.child('guest'),guest=>{
   if(!guest||connected||!validName(guest.name)||!Number.isInteger(guest.id)||!roster[guest.id]||friend&&guest.name!==friend)return;
   room.get().then(s=>{if(match?.room===room)beginCloud(room,s.val(),0)}).catch(cloudError)
 })
}
async function joinCloud(code,kind){
 if(!/^[A-F0-9]{12}$/.test(code))throw Error('Invalid code');
 const room=ref('rooms/'+code),gen=generation;
 const data=(await room.get()).val();
 if(!data||!data.host||kind==="coop"&&data.friend!==me||data.kind!==kind||data.host.uid===account||data.guest)throw Error('Room unavailable');
 const join=await room.child('guest').transaction(old=>old?undefined:ticket(),undefined,false);
 if(!join.committed)throw Error('Room full');
 if(gen!==generation){await room.child('left').set(true);return}
 beginCloud(room,{...data,guest:ticket()},1)
}
function beginCloud(room,data,slot){
 cleanCloud();const gen=generation;
 const {kind,host,guest,arena}=data,coop=kind==='coop';
 if(!Number.isInteger(arena)||!maps[arena]||![host,guest].every(u=>validName(u.name)&&Number.isInteger(u.id)&&roster[u.id]))throw Error('Invalid lobby');
 match={room,host:!slot,kind,active:true};selectedMode=kind;
 $('desk').hidden=true;map=arena;resize();start(kind);
 localSlot=slot;connected=true;window.bbHosting=!slot;
 units=[spawn(host.id,-130),spawn(guest.id,130)];
 if(coop){
   difficulty=4;units[0].x=-355;units[1].x=-130;units[1].face=1;
   const ids=shuffled(host.id).filter(id=>id!==guest.id);
   units.push(spawn(ids[0],130),spawn(ids[1],355))
 }
 units.forEach((u,i)=>{u.slot=i;u.team=coop?Number(i>1):i});
 p=units[slot];b=units[1-slot];p.skin=profile.skins[p.i];p.trim=profile.trims[p.i];

 $('right').style.setProperty('--tone',roster[b.i][1]);
 units[0].handle=playerCase(host.name,host.display);units[1].handle=playerCase(guest.name,guest.display);
 const remote=units[1];remote.remote=true;remote.inputX=remote.inputY=0;remote.auto=true;
 let heard=Date.now(),lastId=0,seq=0,done=false;
 const input=room.child('input'),state=room.child('state');
 function fail(e){if(gen===generation)cloudError(e)}
 function send(node,value){node.set(JSON.stringify(value)).catch(fail)}
 function publish(){
   send(state,{units,clock,pan,shake,intro,notice:clock<noticeEnd?notice:'',fx:fx.slice(-16),
     winner:over?champion?.team:undefined})
 }
 cloudFinish=success=>{
   if(done)return;done=true;
   if(!slot)publish();
   else room.child('left').onDisconnect().cancel().catch(()=>{});
   if(kind==='ranked'){
     const rival=slot?host:guest;
     elo+=Math.round(32*(Number(success)-1/(1+10**((rival.rating-elo)/400))));
     syncProgress()
   }
   match=null;cleanCloud();connected=true;
   if(!slot)setTimeout(()=>room.remove().catch(()=>{}),6000)
 };
 if(!slot){
   listen(room.child('left'),left=>{
     if(left&&!over){over=true;finishFight(coop?units[2]:p,!coop)}
   });
   listen(input,raw=>{
     if(!raw)return;
     try{
       const d=JSON.parse(raw);heard=Date.now();
       remote.inputX=clamp(+d.x||0,-1,1);remote.inputY=clamp(+d.y||0,-1,1);remote.auto=!!d.assist;
       if(d.seq>lastId&&['jump','heavy','light','launch','spike','special','ultimate','throw','dodge'].includes(d.k)){
         lastId=d.seq;remote.queue={k:d.k,aim:Number.isFinite(d.aim)?d.aim:null,charge:clamp(+d.charge||0,0,1),until:clock+.2}
       }
     }catch{fail(Error('Invalid input'))}
   });
   later(publish,58)
 }else{
   room.child('left').onDisconnect().set(true).catch(fail);
   listen(state,raw=>{
     if(!raw)return;
     try{
       const d=JSON.parse(raw);heard=Date.now();
       if(!Array.isArray(d.fx)||!Number.isFinite(d.clock)||!Number.isFinite(d.pan)||!Number.isFinite(d.shake)||!Array.isArray(d.units)||d.units.length!==(coop?4:2)||d.units.some(u=>!Number.isInteger(u.i)||!roster[u.i]||!Number.isInteger(u.lives)||!Number.isFinite(u.percent)||!Number.isFinite(u.x)||!Number.isFinite(u.y)))throw Error();
       const old=p;units=d.units;p=units[1];b=units[0];
       p.hold=old.hold;p.charge=old.charge;p.skin=profile.skins[p.i];p.trim=profile.trims[p.i];
       clock=d.clock;intro=d.intro;pan=d.pan;shake=d.shake;fx=d.fx.filter(q=>!q.ko||Number.isInteger(q.i)&&roster[q.i]);
       camera=coop?teamCamera(units):Math.min(1.06,(Y-54)/(S*Math.max(132-Math.min(0,...units.map(u=>u.y)),-pads[0][2]+24)),W/(2*S*(Math.max(...units.map(u=>Math.abs(u.x)))+75)));
       if(d.notice)announce(d.notice,.2);
       if(d.winner!==undefined&&!over){over=true;finishFight(units.find(u=>u.team===d.winner),p.team===d.winner)}
     }catch{fail(Error('Invalid match data'))}
   });
   let prev='',last=0;
   later(()=>{
     if(p.hold){p.hold.t+=.033;if(p.hold.t>.62&&!p.hold.swipe)release('attack')}
     if(p.charge)p.charge.t=Math.min(.85,p.charge.t+.033);
     const x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))||ax;
     const y=keys.has('KeyS')||keys.has('ArrowDown')?1:keys.has('KeyW')||keys.has('ArrowUp')?-1:ay;
     const key=x+','+y+assist;
     if(key===prev&&!commands.length&&Date.now()-last<900)return;
     const [k,charge,aim]=commands.shift()||[];last=Date.now();prev=key;
     send(input,{x,y,assist,k,charge,aim,seq:++seq})
   },33)
 }
 later(()=>{if(Date.now()-heard>12000)fail(Error('Connection lost. Return to the lobby.'))},1000)
}
if(cloudEnabled){
 lobby=cloudLobby;
 syncProgress=saveAccount;
 disconnect=()=>{
   const old=match;
   if(old?.active&&!over){
     over=true;
     if(old.host)finishFight(old.kind==='coop'?units[2]:units[1],false);
     else{old.room.child('left').set(true).catch(()=>{});cloudFinish(false)}
     cleanCloud();return
   }
   cleanCloud();
   if(old){
     if(old.host)old.room.remove().catch(()=>{});
     else old.room.child('left').set(true).catch(()=>{})
   }
 };
 $('deskBack').onclick=()=>{disconnect();hub()};
 restoreSession().catch(()=>{})
}
