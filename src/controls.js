'use strict';
function select(i){choice=i;if(account&&typeof publishSummary==='function')publishSummary();[...$('cards').children].forEach((el,j)=>el.classList.toggle('chosen',i===j));$('gear').textContent=roster[i][2]+'   •   '+roster[i][3];try{localStorage.fighter=i}catch{}}
select(choice);
function sync(){document.querySelectorAll('.assist').forEach(el=>{el.innerText='Super Assist '+(assist?'ON':'OFF');el.setAttribute('aria-pressed',assist);el.onclick=()=>{assist=!assist;sync()}});try{localStorage.assist=assist}catch{}}
sync()
const keys=new Set(),pointers=new Map();
let stick=null,ax=0,ay=0,ac;
let drill=0, muted=false, record=0, notice='', noticeEnd=0;
const drills=['Free','Launch','Spike'];
try{
 muted=localStorage.brawlMuted==='true';
 record=Number(localStorage.brawlBest)||0;
}catch{}
// Start playback inside a user gesture for mobile Safari.
const music=typeof Audio==='function'?new Audio('art/brawlbox.m4a'):null;
function syncMusic(){
 if(!music)return;
 if(muted||document.hidden)music.pause();
 else if(music.paused)music.play().catch(()=>{})
}
if(music){
 music.loop=true;
 for(const event of ['click','keydown','touchend'])window.addEventListener(event,syncMusic,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause()})
}
function audioLabel(){ $('sound').textContent=muted?'Sound OFF':'Sound ON' }
audioLabel();
$('sound').onclick=()=>{
 muted=!muted;syncMusic();
 audioLabel();
 try{localStorage.brawlMuted=muted}catch{}
 tone(520);
};
function announce(text,seconds=.62){
 notice=text;
 noticeEnd=clock+seconds;
}
function trainingSetup(){
 $('drill').textContent='Drill · '+drills[drill];
 if(drill===1){
   p.x=36;b.x=110;
   announce('Swipe Attack ↑ then tap Jump',2.3)
 }else if(drill===2){
   p.x=326;b.x=391;b.ground=false;
   b.waiting=true;
   announce('Swipe Attack ↓ at the edge',2.3)
 }else announce('Attack ↑ launch   ↓ spike   ↔ throw',2.7);
}
$('drill').onclick=()=>{
 drill=(drill+1)%drills.length;
 start('train')
};
function tone(hz,d=.08){
 if(!ac||muted)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.3,t+d);g.gain.value=.095;g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)
}
function clear(){
 stick=null;$('attack').textContent='Attack';keys.clear();pointers.clear();ax=ay=0;
 document.querySelectorAll('.held').forEach(e=>e.classList.remove('held'));
 if(p)p.charge=p.hold=p.queue=null
}
function start(m,continuing=false){
 try{ac??=new AudioContext();ac.resume()}catch{}
 clear();noticeEnd=0;camera=1;mode=m;paused=over=false;hits=best=damage=freeze=shake=0;fx=[];
 p=spawn(choice,-114);b=spawn((choice+1+Math.floor(Math.random()*(roster.length-1)))%roster.length,114,m==='train');
 campaign(m,continuing);
 pads=arenaPads(map);if(teamArena())camera=teamCamera(units);
 $('home').hidden=$('panel').hidden=true;$('play').hidden=false;$('reset').hidden=!b.dummy;
 $('drill').hidden=!b.dummy;
 if(b.dummy)trainingSetup();
 window.requestAnimationFrame(applyLayout);
 $('left').style.setProperty('--tone',roster[choice][1]);$('right').style.setProperty('--tone',b.dummy?'#ff8d55':roster[b.i][1]);tone(640)
}
function panel(label){
 if(connected&&!over){if(confirm('Leave this match and forfeit?'))goHome();return}
 paused=true;clear();$('panel').hidden=false;$('title').textContent=label;
 $('help').innerHTML=over?'Three stocks • '+maps[map].name:'<b>'+roster[choice][3]+'</b> · '+moveHints[choice][0]+'<br><b>'+ultimates[choice][0]+'</b> · '+moveHints[choice][1]+'<br><br>Use the stick to move. Jump from the ground, then jump twice in the air. Push down to fast-fall. Tap Attack for combos or hold for a heavy hit. Swipe Attack ↑ to launch, ↓ to spike or sideways to throw (Ontro fires a burst). Jump after a launcher to chase. Air Special recovers, or dive with Down + Special.<br><br>Dodge just before impact to parry. Hold Special to charge. Swipe Special in any direction to aim. Tap it at full power for an ultimate. Dodge after a hit to chase.<br><br>WASD / arrows · Space jump · J attack · U launch · O spike · K special · L dodge · I throw · Esc pause';
 const live=!!mode&&infiniteMatch()&&!over;
 $('panel').classList.toggle('results',over||live);
 $('scoreboard').hidden=!over&&!live;
 if(over||live){
   scoreBoard(live);
   if(live)$('help').textContent=stageLabel()+' • '+maps[map].name;
 }
 $('panel').scrollTop=0;
 $('resume').textContent=over?'Rematch':mode?'Resume':'Got it'
}
$('train').onclick=()=>showPicker(true,'train');$('duel').onclick=()=>['online','ranked','quick','coop','friends'].includes(selectedMode)?lobby(selectedMode):showPicker(true,selectedMode);$('reset').onclick=()=>start('train');
$('tips').onclick=()=>panel('Controls');$('pause').onclick=()=>panel('Paused');
$('format').onclick=chooseFormat;
$('career').onclick=accountDesk;
$('deskBack').onclick=closeDesk;
$('menu').onclick=goHome;
$('resume').onclick=()=>{
 if(over){
   if(series.network){goHome();return lobby(selectedMode)}
   start(mode,series.next);return
 }
 paused=false;$('panel').hidden=true;if(!mode&&typeof hub==='function')hub()
};
function request(k,charge=0,aim=null){if(!mode||paused||over)return;
 if(connected&&!window.bbHosting&&k!=='attack'){sendAction(k,charge,aim);return}
 if(k==='attack'){p.hold={t:0};return}
 p.queue={k,charge,aim,until:clock+(assist?.24:.13)}
}
function aimSpecial(e){
 const charge=p?.charge;
 if(!charge?.from)return;
 const dx=e.clientX-charge.from[0],dy=e.clientY-charge.from[1];
 if(Math.hypot(dx,dy)<14){charge.aim=null;return}
 const a=Math.atan2(dy,dx),axis=Math.round(a/(Math.PI/2))*Math.PI/2;
 charge.aim=Math.abs(a-axis)<.2?axis:a
}
function press(k,e){
 if(k!=='special')return request(k);
 if(e){
   p.charge={t:0,since:performance.now(),from:[e.clientX,e.clientY],air:!p.ground||!!p.dash};
   return
 }
 if(p.energy>=100)return request('ultimate');
 if(!p.ground||p.dash)return request('special');
 p.charge={t:0,since:performance.now()}
}
function release(k){
 if(k==='special'&&p?.charge){
   const charge=Math.min(1,Math.max(0,(performance.now()-p.charge.since-140)/660));
   const {aim,air}=p.charge;p.charge=null;
   if(aim==null&&p.energy>=100)return request('ultimate');
   request('special',air?0:charge,aim);return
 }
 if(k==='attack'&&p?.hold){let t=p.hold.t;p.hold=null;request(t>=.32?'heavy':'light')}}
function drag(e){
 let u=Math.min(W*.09,H*.15,76)*.65,dx=e.clientX-stick.x,dy=e.clientY-stick.y;
 let length=Math.max(u,Math.hypot(dx,dy));ax=dx/length;ay=dy/length;
 if(ay<-.78&&!stick.up&&assist){request('jump');stick.up=true}
 if(ay>-.35)stick.up=false;
 if(ay>.77)p.drop=.2
}
onpointerdown=e=>{
 if(!mode||paused||over)return;
 let k=e.target.id;
 if(['attack','special','jump','dodge'].includes(k)){
 pointers.set(e.pointerId,k);e.target.classList.add('held');press(k,e);if(k==='attack'&&p.hold)p.hold.from=[e.clientX,e.clientY]
 }else if(e.target===game&&!stick){
   const home=stickHome();
   const near=Math.hypot(e.clientX-home.x,e.clientY-home.y)<home.r*1.4;
   if(near||(!home.fixed&&e.clientX<W*.5)){
     stick={x:home.fixed?home.x:e.clientX,y:home.fixed?home.y:e.clientY,id:e.pointerId};
     drag(e);
   }
 }
};
function gesture(e){
 const from=p?.hold?.from;
 if(!from)return '';
 const dx=e.clientX-from[0],dy=e.clientY-from[1];
 // Allow a downward flick even on short screens near the home indicator.
 if(Math.abs(dy)>=22&&Math.abs(dy)>Math.abs(dx))return dy<0?'launch':'spike';
 return Math.abs(dx)>=32&&!p.toss?'throw':'';
}
onpointermove=e=>{
 if(pointers.get(e.pointerId)==='special')aimSpecial(e);
 if(stick?.id===e.pointerId)drag(e);
 if(pointers.get(e.pointerId)==='attack'&&p.hold){
   p.hold.swipe=gesture(e);
   $('attack').textContent=({launch:'Launch',spike:'Spike',throw:p.i===5?'Burst':'Throw'})[p.hold.swipe]||'Attack'
 }
};
onpointerup=onpointercancel=e=>{
 if(stick?.id===e.pointerId){stick=null;ax=ay=0}
 const k=pointers.get(e.pointerId);
 if(!k)return;
 pointers.delete(e.pointerId);
 $(k).classList.remove('held');
 if(k==='special'){if(e.type==='pointercancel')p.charge=null;else {aimSpecial(e);release(k)}return}
 if(k!=='attack')return;
 $('attack').textContent='Attack';
 if(e.type==='pointercancel'){p.hold=null;return}
 const move=gesture(e)||p.hold?.swipe;
 if(move){p.hold=null;request(move==='throw'&&p.i===5?'special':move)}
 else release(k);
};
const binds={Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'attack',KeyU:'launch',KeyO:'spike',KeyI:'throw',KeyK:'special',KeyL:'dodge',ShiftLeft:'dodge'};
onkeydown=e=>{
 if(!mode||e.repeat||editing)return;
 if(e.code==='Space')e.preventDefault();
 if(e.code==='Escape'){paused?$('resume').click():panel('Paused');return}
 if(paused)return;
 keys.add(e.code);if(binds[e.code]){e.preventDefault();press(binds[e.code])}
};
onkeyup=e=>{keys.delete(e.code);release(binds[e.code])};
onblur=()=>{if(mode&&!paused&&!connected&&!over)panel('Paused')};

window.addEventListener('contextmenu',e=>e.preventDefault());
