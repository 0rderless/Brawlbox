const vm=require('vm'),assert=require('assert')
const fake=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})})
const events={},windowMock={addEventListener:(type,fn)=>events[type]=fn,requestAnimationFrame:fn=>fn(),getComputedStyle:()=>({})};
const els={},el=()=>({children:[],listeners:{},addEventListener(k,f){this.listeners[k]=f},replaceChildren(){this.children=[]},setAttribute(){},setPointerCapture(){},offsetWidth:60,offsetHeight:60,getBoundingClientRect(){return {left:0,top:0}},style:{setProperty(){}},className:"",classList:fake,append(...a){this.children.push(...a)},getContext:()=>fake})
let document={getElementById:id=>els[id]??=el(),createElement:el,querySelectorAll:()=>[]}
vm.runInNewContext(['core','art','controls','combat','setup','scene'].map(n=>require('fs').readFileSync('src/'+n+'.js','utf8')).join('\n')+`
assert.equal($('cards').children.length,6);
assert.equal($('cards').children[5].children[1],'ONTRO');
assert(ontro.src.endsWith('ontro.webp?v=4.1'));
$('cards').children[5].onclick();
assert.equal(choice,5);assert($('gear').textContent.includes('Dual pistols'));
function run(n){for(let i=0;i<n&&!paused;i++)step(1/120);render(1)}
for(choice=0;choice<roster.length;choice++){
 start('train');p.x=60;request('attack');release('attack');run(22);assert(b.percent===roster[choice][5]);console.log(choice,b.percent);
 start('train');p.x=40;request('attack');run(48);release('attack');run(30);assert(b.percent===2*roster[choice][5])
 start('train');p.x=55;request('special');run(26);assert(b.percent>0);start('train');request('dodge');run(10);assert(p.inv>0);start('train');request('jump');run(20);assert(p.y<0);
 start('train');p.x=403;run(200);assert(p.ground&&p.x>0&&p.x<=360);
 start('duel');run(1200);console.log('bot',p.percent,p.lives);assert(p.percent>0||p.lives<3)
}
choice=0;start('train');onpointerdown({target:game,pointerId:1,clientX:100,clientY:280});onpointermove({pointerId:1,clientX:160,clientY:280});run(50);onpointerdown({target:{id:'attack',classList:fake},pointerId:2});onpointerup({pointerId:2});run(20);console.log('multi',p.x,b.percent);assert(b.percent>0)

start('train');request('throw');run(45);assert(b.percent===11);run(430);assert(!p.toss)
start('train');request('jump');run(10);request('dodge');run(3);request('special');run(2);assert(p.move.signature&&p.hover>0)
start('train');request('jump');run(16);request('special');run(5);assert(!p.air&&p.vy<0)
start('train');p.x=55;for(let n=0;n<3;n++){request('light');run(41)}assert(best===3)
start('duel');b.lives=1;b.x=600;run(1);assert(over&&paused)
for(map=0;map<maps.length;map++){
 resize();assert(pads.length===1+maps[map].ledges.length);
 assert(pads.length>=6);
 for(const [l,r,y] of pads){
   start('train');
   p.x=(l+r)/2;p.y=y-5;p.vy=275;p.ground=false;run(4);
   assert(p.ground&&p.y===y,'platform landing '+map+' at '+y);
   if(y<0){keys.add('KeyS');run(5);assert(p.y>y,'drop through');keys.clear()}
 }
 for(difficulty=0;difficulty<levels.length;difficulty++){
   start('duel');run(7200);assert(Number.isFinite(p.x+b.y+camera))
 }
}
console.log('Combat and control checks passed')
function flick(x,y){
 const base={pointerId:71,target:{id:'attack',classList:fake},clientX:700,clientY:315};
 onpointerdown(base);
 const end={...base,clientX:base.clientX+x,clientY:base.clientY+y};
 onpointermove(end);
 onpointerup(end)
}
map=0;resize();
for(const setting of [false,true]){
 assist=setting;
 for(choice=0;choice<roster.length;choice++){
   drill=1;start('train');flick(4,-35);run(14);
   assert(b.vy< -500&&p.move.hit&&!p.toss,'launcher');
   request('jump');run(12);assert(p.y<0&&!p.move,'chase');
   drill=2;start('train');run(50);assert(b.waiting&&b.y===0);
   flick(0,26);run(16);assert(b.vy>700&&b.y>0,'spike');
   run(40);assert(b.waiting&&notice.includes('KO'),'offstage KO');
   drill=1;start('train');flick(0,38);run(14);
   assert(b.vy<0&&notice==='BOUNCE','floor bounce');
   drill=0;start('train');p.x=150;b.x=210;p.y=b.y=-112;
   request('spike');run(18);assert(b.y> -112&&b.vy>0,'platform spike');
   start('train');flick(52,3);run(4);assert(choice===5?p.move.signature:p.toss,'throw or crossfire');
 }
}
console.log('All six loadouts passed swipe, chase, bounce, platform and KO tests with Assist on and off')
$('menu').onclick();
choice=0;$('duel').onclick();assert(!mode&&!$('picker').hidden);assert.equal($('options').children.length,8);
$('back').onclick();assert(!mode&&!$('home').hidden);
$('duel').onclick();
$('options').children[6].onclick();assert.equal(map,6);assert.equal(pads.length,6);
assert.equal(mode,'duel');$('menu').onclick();
$('train').onclick();$('options').children[3].onclick();assert.equal(mode,'train');assert(b.dummy&&map===3);
$('menu').onclick();
$('rank').onclick();assert.equal($('options').children.length,5);
$('options').children[4].onclick();assert.equal(difficulty,4);
choice=5;drill=0;map=2;resize();start('train');request('light');run(24);assert.equal(b.percent,7);
start('train');p.x=-203;request('special');run(22);assert(b.percent>0&&p.move.gun&&p.move.fired);
start('train');p.x=-210;request('light');run(18);assert.equal(b.percent,0);
start('train');request('jump');run(30);assert(p.vy<0&&p.jumps===2);
request('jump');run(20);assert(p.jumps===1&&p.vy<0);
request('jump');run(20);assert(p.jumps===0&&p.vy<0);
assert(!action(p,b,'jump',true,0));run(140);assert(p.ground&&p.jumps===2);
start('train');request('dodge');run(6);request('jump');run(3);assert(!p.ground&&p.dashCarry>0&&p.vx>400);
start('train');request('jump');run(54);keys.add('KeyS');run(2);assert(p.vy>650);
start('train');p.x=365;p.y=48;p.ground=false;p.jumps=0;assert(action(p,b,'jump',true,0)&&p.vy<0&&p.jumps>0);
$('menu').onclick();
function reposition(id,x,y){
 const el=$(id);
 el.listeners.pointerdown({pointerId:13,clientX:6,clientY:6,preventDefault(){}});
 events.pointermove({type:'pointermove',pointerId:13,clientX:x,clientY:y});
 events.pointerup({type:'pointerup',pointerId:13})
}
$('layout').onclick();assert(editing&&paused);
reposition('attack',380,310);reposition('stickHandle',180,201);
assert(stickHome().fixed);
$('saveHud').onclick();assert(!editing&&layouts.wide.attack);
const saved=JSON.stringify(layouts);
$('layout').onclick();$('restore').onclick();assert(!stickHome().fixed);
$('cancelHud').onclick();assert.equal(saved,JSON.stringify(layouts));
$('layout').onclick();innerWidth=390;innerHeight=844;resize();assert(!stickHome().fixed);
reposition('jump',600,930);assert.equal(currentLayout().jump[0],1);
$('saveHud').onclick();assert(layouts.tall.jump&&layouts.wide.attack);
innerWidth=844;innerHeight=390;resize();
$('layout').onclick();$('restore').onclick();$('saveHud').onclick();
assert(!currentLayout().attack&&!stickHome().fixed&&layouts.tall.jump);
$('layout').onclick();
function finger(type,identifier,x,y){
 return {type,changedTouches:[{identifier,clientX:x,clientY:y}],cancelable:true,preventDefault(){this.prevented=true}}
}
for(const id of movable){
 const el=$(id);
 el.listeners.pointerdown({pointerId:10,pointerType:'touch',clientX:10,clientY:10});
 const touch=finger('touchstart',3,10,10);
 el.listeners.touchstart(touch);
 assert(touch.prevented);
 events.pointercancel({type:'pointercancel',pointerId:10});
 events.touchmove(finger('touchmove',4,80,85));
 assert(!currentLayout()[id]);
 events.touchmove(finger('touchmove',3,480,168));
 const moved=currentLayout()[id];
 assert(moved&&moved[0]>.5&&moved[1]>.3);
 events.touchend(finger('touchend',3,480,168));
 assert(!dragging)
}
$('saveHud').onclick();
assert(stickHome().fixed);
$('layout').onclick();
$('attack').listeners.touchstart(finger('touchstart',9,10,10));
events.touchmove(finger('touchmove',9,200,167));
events.touchcancel(finger('touchcancel',9,200,167));
assert(!dragging&&currentLayout().attack[0]<.4);
$('cancelHud').onclick();
assert(currentLayout().attack[0]>.5);
console.log('Six cards, Ontro selection and touch dragging of all eight HUD elements passed');
console.log('Passed selection, Ontro range, aerial movement, HUD dragging, saving, rotation, cancel and reset')
`,{window:windowMock,events,Image:class {naturalWidth=1619;width=1672;height=941},fake,document,assert,console,innerWidth:844,innerHeight:390,devicePixelRatio:2,requestAnimationFrame(){},onresize:null,onpointerup:null,onpointerdown:null,onpointermove:null,onpointercancel:null,onkeydown:null,onkeyup:null,onblur:null})
