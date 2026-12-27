'use strict';
function select(i){choice=i;[...$('cards').children].forEach((el,j)=>el.classList.toggle('chosen',i===j));$('gear').textContent=roster[i][2]+'   •   '+roster[i][3];try{localStorage.fighter=i}catch{}}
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
function audioLabel(){ $('sound').textContent=muted?'Sound OFF':'Sound ON' }
audioLabel();
$('sound').onclick=()=>{
 muted=!muted;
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
function spawn(i,x,dummy=false,lives=3){
 return {i,x,y:0,dummy,lives,face:x>0?-1:1,vx:0,vy:0,ground:true,jumps:2,air:true,percent:0,stun:0,flash:0,chain:0,last:-9,cool:0,dash:0,inv:0,drop:0,think:0,grace:0}
}
function clear(){
 stick=null;$('attack').textContent='Attack';keys.clear();pointers.clear();ax=ay=0;
 document.querySelectorAll('.held').forEach(e=>e.classList.remove('held'));
 if(p)p.hold=p.queue=null
}
function start(m){
 try{ac??=new AudioContext();ac.resume()}catch{}
 clear();noticeEnd=0;camera=1;mode=m;paused=over=false;hits=best=damage=freeze=shake=0;fx=[];
 p=spawn(choice,-114);b=spawn((choice+1+Math.floor(Math.random()*(roster.length-1)))%roster.length,114,m==='train');
 $('home').hidden=$('panel').hidden=true;$('play').hidden=false;$('reset').hidden=!b.dummy;
 $('drill').hidden=!b.dummy;
 if(b.dummy)trainingSetup();
 window.requestAnimationFrame(applyLayout);
 $('left').style.setProperty('--tone',roster[choice][1]);$('right').style.setProperty('--tone',b.dummy?'#ff8d55':roster[b.i][1]);tone(640)
}
function panel(label){
 paused=true;clear();$('panel').hidden=false;$('title').textContent=label;
 $('help').innerHTML=over?'Three stocks • '+maps[map].name:'Use the stick to move. Jump from the ground, then jump twice in the air. Push down to fast-fall. Tap Attack for combos or hold for a heavy hit. Swipe Attack ↑ to launch, ↓ to spike or sideways to throw (Ontro fires a burst). Jump after a launcher to chase. Air Special recovers, or dive with Down + Special.<br><br>Dodge in place in the air, then tap Special for a grounded move.<br><br>WASD / arrows · Space jump · J attack · U launch · O spike · K special · L dodge · I throw · Esc pause';
 $('resume').textContent=over?'Rematch':mode?'Resume':'Got it'
}
$('train').onclick=()=>showPicker(true,'train');$('duel').onclick=()=>showPicker(true,'duel');$('reset').onclick=()=>start('train');
$('tips').onclick=()=>panel('Controls');$('pause').onclick=()=>panel('Paused');
$('menu').onclick=()=>{clear();mode='';over=paused=false;$('panel').hidden=$('play').hidden=true;$('home').hidden=false};
$('resume').onclick=()=>{if(over)return start(mode);paused=false;$('panel').hidden=true};
function request(k){if(!mode||paused)return;
 if(k==='attack'){p.hold={t:0};return}
 p.queue={k,until:clock+(assist?.24:.13)}
}
function release(k){if(k==='attack'&&p?.hold){let t=p.hold.t;p.hold=null;request(t>=.32?'heavy':'light')}}
function drag(e){
 let u=Math.min(W*.09,H*.15,76)*.65,dx=e.clientX-stick.x,dy=e.clientY-stick.y;
 let length=Math.max(u,Math.hypot(dx,dy));ax=dx/length;ay=dy/length;
 if(ay<-.78&&!stick.up&&assist){request('jump');stick.up=true}
 if(ay>-.35)stick.up=false;
 if(ay>.77)p.drop=.2
}
onpointerdown=e=>{
 if(!mode||paused)return;
 let k=e.target.id;
 if(['attack','special','jump','dodge'].includes(k)){
 pointers.set(e.pointerId,k);e.target.classList.add('held');request(k);if(k==='attack'&&p.hold)p.hold.from=[e.clientX,e.clientY]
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
 keys.add(e.code);if(binds[e.code]){e.preventDefault();request(binds[e.code])}
};
onkeyup=e=>{keys.delete(e.code);release(binds[e.code])};
onblur=()=>{if(mode&&!paused)panel('Paused')};

window.addEventListener('contextmenu',e=>e.preventDefault());
