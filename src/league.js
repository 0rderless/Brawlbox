'use strict';
const formats={duel:'Bot duel',arcade:'Arcade',survival:'Survival',cup:'Tournament',team:'2v2',infinite:'Infinite 1v1',infiniteTeam:'Infinite 2v2',ffa:'Free-for-all',online:'Online rooms',ranked:'Ranked',quick:'Online 1v1',coop:'Co-op',friends:'Friends'};
let selectedMode='duel',series=null,intro=0,ending=0,champion=null,won=false,localSlot=0,connected=false;
let profileName='Guest',account='',profile;
function playerCase(id,display){
 return typeof display==='string'&&display.toLowerCase()===id.toLowerCase()?display:id==='terminator'?'Terminator':id
}
function visibleProfile(){return profileName.startsWith('@')?profileName:playerCase(profileName)}
function loadProfile(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem('bbStats:'+(account?profileName.toLowerCase():profileName)))}catch{}
 profile={coins:0,wins:0,played:0,kos:0,xp:{},history:[],owned:{},skins:{},trims:{},...saved};
 daily()
}
function daily(){
 const day=new Date().toISOString().slice(0,10);
 if(profile.day!==day)Object.assign(profile,{day,today:[0,0,0]})
}
function persist(){
 try{localStorage.setItem('bbStats:'+(account?profileName.toLowerCase():profileName),JSON.stringify(profile))}catch{}
 if(account)syncProgress()
}
try{profileName=localStorage.bbPlayer||'Guest'}catch{}
loadProfile();
function reward(win){
 daily();
 const ko=p.kos,amount=12+ko*4+(win?16:0);
 profile.coins+=amount;profile.wins+=Number(win);profile.played++;profile.kos+=ko;
 profile.xp[p.i]=(profile.xp[p.i]||0)+20+ko*10+Number(win)*30;
 let extra=0;
 [1,ko,Number(win)].forEach((v,j)=>{
   const goal=[3,5,2][j],n=profile.today[j];
   if(n<goal&&n+v>=goal)extra+=40;
   profile.today[j]+=v
 });
 profile.coins+=extra;
 profile.history.unshift({fighter:roster[p.i][0],stage:maps[map].name,mode:formats[mode],win,ko});
 profile.history.length=Math.min(profile.history.length,25);
 persist();return amount+extra
}
function shuffled(except){
 const ids=roster.map((r,i)=>i).filter(i=>i!==except);
 for(let j=ids.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[ids[j],ids[k]]=[ids[k],ids[j]]}
 return ids
}
function campaign(m,continuing){
 if(!continuing)series={round:0,ids:shuffled(choice).slice(0,m==='cup'?7:roster.length-1),level:difficulty};
 series.next=false;
 if(m==='arcade'||m==='survival'||m==='cup'){
   difficulty=Math.min(4,(m==='arcade'?0:series.level)+Math.floor(series.round/(m==='survival'?2:1)));
   b.i=series.ids[m==="cup"?0:series.round%series.ids.length];
   if(m==='survival'){
     b.lives=1;
     if(continuing)Object.assign(p,series.carry)
   }
 }
 units=[p,b];pan=0;localSlot=0;
 const teamed=m==='team'||m==='infiniteTeam';
 if(teamed||m==='ffa'){
   const rest=shuffled(choice).filter(i=>i!==b.i);
   const outer=teamed?355:220,inner=teamed?130:68;p.x=-outer;b.x=outer;
   units.push(spawn(rest[0],-inner),spawn(rest[1],inner))
 }
 units.forEach((u,i)=>{u.slot=i;u.team=teamed?i%2:i});
 p.skin=profile.skins[choice];p.trim=profile.trims[choice];
 intro=m==='train'?0:1.05;ending=0;champion=null;
 $('scoreboard').hidden=true;

}
function finishFight(winner,success){
 won=success;champion=winner;ending=.86;
 if(typeof cloudFinish==="function")cloudFinish(success);
 for(const unit of units)if(!unit.out)unit.victory=true
}
function result(){
 const gain=reward(won);
 let next=false;
 if(won&&mode==='cup'){
   const ids=series.ids;
   // Simulate the other three quarter-finals or the other semi-final.
   series.ids=[];
   for(let j=1;j<ids.length;j+=2)series.ids.push(ids[j+(Math.random()<.5?0:1)]);
   next=series.ids.length>0
 }else if(won&&mode==='survival'){
   series.carry={lives:p.lives,percent:p.percent,energy:p.energy};next=true
 }else if(won&&mode==='arcade')next=series.round<4;
 const label=won?(next?'Round won':mode==='cup'?'Champion':'Victory'):'Defeat';
 const info=stageLabel();
 if(next)series.round++;
 else difficulty=series.level;
 series.next=next;
 panel(label);
 $('help').textContent=info+' • '+maps[map].name+' • +'+gain+' coins • Mastery '+(1+Math.floor(profile.xp[p.i]/100));
 $('resume').textContent=next?'Next fight':connected?'Lobby':'Rematch';
 if(connected){connected=false;series.network=true}
}
function stageLabel(){
 if(mode==='cup')return ['Quarter-final','Semi-final','Final'][Math.min(2,series.round-(series.next?1:0))];
 if(mode==='survival')return 'Wave '+(series.round+1);
 if(mode==='arcade')return 'Arcade '+(series.round+1)+'/5';
 return formats[mode]||'Training'
}
function goHome(){
 if(connected)disconnect();
 if(series)difficulty=series.level;
 clear();intro=ending=0;mode='';over=paused=false;
 $('scoreboard').hidden=$('panel').hidden=$('play').hidden=true;
 $('home').hidden=false;
 refreshSettings();if(typeof hub==="function")hub()
}
function chooseFormat(play=false){
 $('home').hidden=true;$('desk').hidden=false;
 $('deskTitle').textContent='Choose mode';
 $('deskBody').replaceChildren();
 const desc=['Three stocks against a bot','Five rising difficulties','Keep your lives across waves','Eight fighters • single elimination','You and a bot against two rivals','Unlimited respawns against a bot','Unlimited respawns with a bot ally','Four fighters • last one standing','Host or join by code','Win fights to climb the ranks','Match with the next player','Two friends vs two Legend bots','Requests and invitations'];
 Object.keys(formats).forEach((m,i)=>{
   const btn=document.createElement('button');btn.textContent=formats[m];
   const small=document.createElement('span');small.textContent=desc[i];btn.append(small);
   btn.onclick=()=>{selectedMode=m;$('format').textContent=formats[m];closeDesk();
     if(play===true||['friends','quick','coop'].includes(m)){
       if(['friends','quick','coop','online','ranked'].includes(m))lobby(m);else showPicker(true,m)
     }};
   $('deskBody').append(btn)
 })
}
function closeDesk(){
 $('desk').hidden=true;$('home').hidden=false
}
function careerStats(parent,stats){
 const {played,wins,kos}=stats||{};
 if(![played,wins,kos].every(n=>Number.isSafeInteger(n)&&n>=0)||wins>played){
   const hint=document.createElement('span');
   hint.textContent='Stats appear after their next sign-in on the updated game.';
   parent.append(hint);return
 }
 const grid=document.createElement('div');grid.className='careerStats wide';
 for(const [label,value] of [['Matches',played],['Wins',wins],['Losses',played-wins],
     ['Win rate',played?Math.round(wins/played*100)+'%':'—'],['KOs',kos],['KOs / match',played?(kos/played).toFixed(1):'—']]){
   const cell=document.createElement('div'),number=document.createElement('b'),caption=document.createElement('span');
   number.textContent=String(value);caption.textContent=label;
   cell.append(number,caption);grid.append(cell)
 }
 parent.append(grid)
}
function accountDesk(){
 daily();$('home').hidden=true;$('desk').hidden=false;
 $('deskTitle').textContent='Profile';
 const body=$('deskBody');body.replaceChildren();
 function item(title,sub,fn){
   const btn=document.createElement(fn?'button':'div');btn.textContent=title;
   const hint=document.createElement('span');hint.textContent=sub;btn.append(hint);
   if(fn)btn.onclick=fn;body.append(btn)
 }
 item(visibleProfile()+' • '+profile.coins+' coins','Career stats');
 item(account?division(elo)+' · '+elo+' Elo':'Create account / Sign in',account?'Manage account':'Username and password',()=>lobby('account'));
 careerStats(body,profile);
 item(roster[choice][0]+' • Mastery '+(1+Math.floor((profile.xp[choice]||0)/100)),(profile.xp[choice]||0)%100+' / 100 XP to next level');
 item('Daily • 40 coins each',['matches','KOs','wins'].map((s,i)=>Math.min(profile.today[i],[3,5,2][i])+'/'+[3,5,2][i]+' '+s).join(' · '));
 for(const [name,field,value,price] of [['Prism','skins',120,80],['Ember','skins',245,120],['Gold','trims','#ffcf33',65],['Aurora','trims','#39ffcc',90]]){
   const id=choice+name,on=profile[field][choice]===value;
   item(name+(field==='skins'?' skin':' weapon'),on?'Equipped • remove':profile.owned[id]?'Equip':price+' coins',()=>{
     if(!profile.owned[id]){
       if(profile.coins<price){$('deskTitle').textContent='Need '+(price-profile.coins)+' more coins';return}
       profile.coins-=price;profile.owned[id]=true
     }
     profile[field][choice]=on?null:value;persist();portrait(choice);accountDesk()
   })
 }
 item('Match history',profile.history.length?'Last '+profile.history.length+' fights':'Finish a fight to start your record');
 for(const h of profile.history)item((h.win?'Win':'Loss')+' · '+h.fighter,h.mode+' · '+h.stage+' · '+h.ko+' KO')
}

function scoreBoard(live){
 const board=$('scoreboard');
 board.replaceChildren();board.hidden=false;
 board.classList.toggle('squads',units.length===4);
 const rank=u=>live?0:u.team===champion?.team?1:mode==='ffa'?u.place||units.length:2;
 const ordered=[...units].sort((a,b)=>rank(a)-rank(b)||a.team-b.team||a.slot-b.slot);
 function add(parent,tag,text){
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 for(const u of ordered){
   const winner=rank(u)===1;
   const card=add(board,'article','');
   card.className='scoreCard'+(winner?' winner':'');
   const side=teamArena()?(u.team===p.team?'#58dcff':'#ff8582'):roster[u.i][1];
   card.style.setProperty('--side',side);
   const place=live?'P'+(u.slot+1):['','1st','2nd','3rd','4th'][rank(u)];
   add(card,'header',place+(teamArena()?(u.team===p.team?' · ALLIES':' · RIVALS'):''));
   const art=add(card,'canvas','');art.width=220;art.height=180;
   const old=c;c=art.getContext('2d');
   if(u.skin)c.filter='hue-rotate('+u.skin+'deg) saturate(1.3)';
   pose(u.i,winner?6:0,110,177,170);
   c=old;
   add(card,'strong',u===p?'YOU':u.handle||'BOT '+(u.slot+1));
   add(card,'small',roster[u.i][0]);
   for(const [label,num] of [['KOs',u.kos],['Falls',u.falls],['Self-KOs',u.accidents],['Hits',u.landed],['Dmg dealt',u.dealt],['Dmg taken',u.taken]]){
     const line=add(card,'div',label);
     add(line,'b',Number.isFinite(num)?Math.round(num):'–')
   }
 }
}
