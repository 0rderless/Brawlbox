'use strict';
function select(i){choice=i;[...$('cards').children].forEach((el,j)=>el.classList.toggle('chosen',i===j));$('gear').textContent=roster[i][2]+'   •   '+roster[i][3];try{localStorage.fighter=i}catch{}}
select(choice);
function sync(){document.querySelectorAll('.assist').forEach(el=>{el.innerText='Super Assist '+(assist?'ON':'OFF');el.setAttribute('aria-pressed',assist);el.onclick=()=>{assist=!assist;sync()}});try{localStorage.assist=assist}catch{}}
sync()
const keys=new Set(),pointers=new Map();
let stick=null,ax=0,ay=0,ac;
function tone(hz,d=.08){
 if(!ac)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.3,t+d);g.gain.value=.095;g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)
}
function spawn(i,x,dummy=false,lives=3){
 return {i,x,y:0,dummy,lives,face:x>0?-1:1,vx:0,vy:0,ground:true,jumps:2,air:true,percent:0,stun:0,flash:0,chain:0,last:-9,cool:0,dash:0,inv:0,drop:0,think:0,grace:0}
}
function clear(){
 stick=null;keys.clear();pointers.clear();ax=ay=0;
 document.querySelectorAll('.held').forEach(e=>e.classList.remove('held'));
 if(p)p.hold=p.queue=null
}
function start(m){
 try{ac??=new AudioContext();ac.resume()}catch{}
 clear();camera=1;mode=m;paused=over=false;hits=best=damage=freeze=shake=0;fx=[];
 p=spawn(choice,-114);b=spawn((choice+1+Math.floor(Math.random()*4))%5,114,m==='train');
 $('home').hidden=$('panel').hidden=true;$('play').hidden=false;$('reset').hidden=!b.dummy;
 $('left').style.setProperty('--tone',roster[choice][1]);$('right').style.setProperty('--tone',b.dummy?'#ff8d55':roster[b.i][1]);tone(640)
}
function panel(label){
 paused=true;clear();$('panel').hidden=false;$('title').textContent=label;
 $('help').innerHTML=over?'Three stocks • '+maps[map].name:'Drag the left half to move. Flick up to jump with Assist, or down to drop through a platform. Tap Attack for combos or hold for a heavy hit. Swipe Attack to throw. Walk over your weapon to retrieve it. Air Special recovers, or dive with Down + Special.<br><br>Air dodge in place, then tap Special for a grounded move in midair. Assist aims, closes short gaps and helps you recover.<br><br>WASD / arrows · Space jump · J attack · K special · L dodge · I throw · Esc pause';
 $('resume').textContent=over?'Rematch':mode?'Resume':'Got it'
}
$('train').onclick=()=>start('train');$('duel').onclick=()=>start('duel');$('reset').onclick=()=>start('train');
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
 }else if(e.target===game&&e.clientX<W*.5&&!stick)stick={x:e.clientX,y:e.clientY,id:e.pointerId}
};
onpointermove=e=>{if(stick?.id===e.pointerId)drag(e)};
onpointerup=onpointercancel=e=>{
 if(stick?.id===e.pointerId){stick=null;ax=ay=0}
 let k=pointers.get(e.pointerId);if(k){pointers.delete(e.pointerId);$(k).classList.remove('held');
 if(e.type==='pointercancel'){if(k==='attack')p.hold=null;return}
 if(k==='attack'&&p?.hold?.from&&!p.toss&&Math.hypot(e.clientX-p.hold.from[0],e.clientY-p.hold.from[1])>38){
    p.hold=null;request('throw')
 }else release(k)}
};
const binds={Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'attack',KeyI:'throw',KeyK:'special',KeyL:'dodge',ShiftLeft:'dodge'};
onkeydown=e=>{
 if(!mode||e.repeat)return;
 if(e.code==='Space')e.preventDefault();
 if(e.code==='Escape'){paused?$('resume').click():panel('Paused');return}
 if(paused)return;
 keys.add(e.code);if(binds[e.code]){e.preventDefault();request(binds[e.code])}
};
onkeyup=e=>{keys.delete(e.code);release(binds[e.code])};
onblur=()=>{if(mode&&!paused)panel('Paused')};

$('rank').onclick=()=>{
 difficulty=(difficulty+1)%levels.length;
 $('rank').textContent='Bot · '+levels[difficulty]
};
$('arena').onclick=()=>{
 map=(map+1)%maps.length;
 $('arena').textContent='Stage · '+maps[map].name;
 resize()
};
window.addEventListener('contextmenu',e=>e.preventDefault());
