const vm=require('vm'),assert=require('assert')
const fake=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})})
const events={},windowMock={addEventListener:(type,fn)=>events[type]=fn,requestAnimationFrame:fn=>fn(),getComputedStyle:()=>({})};
const els={},el=()=>({children:[],listeners:{},addEventListener(k,f){this.listeners[k]=f},replaceChildren(){this.children=[]},setAttribute(){},setPointerCapture(){},offsetWidth:60,offsetHeight:60,getBoundingClientRect(){return {left:0,top:0}},style:{setProperty(){}},className:"",classList:fake,append(...a){this.children.push(...a)},getContext:()=>fake})
let document={getElementById:id=>els[id]??=el(),createElement:el,querySelectorAll:()=>[]}
vm.runInNewContext(['data','core','league','art','controls','combat','setup','scene'].map(n=>require('fs').readFileSync('src/'+n+'.js','utf8')).join('\n')+`
assert.equal($('cards').children.length,16);
assert.equal($('cards').children[5].children[1],'ONTRO');
assert(ontro.src.endsWith('ontro.webp?v=6.5-blitz'));
$('cards').children[5].onclick();
assert.equal(choice,5);assert($('gear').textContent.includes('Dual pistols'));
for(const strong of [false,true])for(const face of [-1,1]){
 start('train');p.face=face;b.x=p.x+face*90;b.y=p.y;b.inv=0;b.percent=0;
 strike(p,b,{angle:0,reach:160,gun:true,strong,power:10});
 assert.equal(b.percent,10);assert.equal(b.vx,face*(strong?320*.65:105*.48))
}
function run(n){for(let i=0;i<n&&!paused;i++)step(1/120);render(1)}
for(choice=0;choice<roster.length;choice++){
 for(let j=0;j<8;j++){
   start('train');const a=j*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a);
   p.x=0;p.y=-110;b.x=dx*100;b.y=p.y+dy*100;
   const e={pointerId:140,clientX:600,clientY:200,target:{id:'special',classList:fake}};
   onpointerdown(e);e.clientX+=dx*45;e.clientY+=dy*45;onpointermove(e);onpointerup(e);
   assert.equal(p.queue.k,'special');assert(Number.isFinite(p.queue.aim));
   update(p,b,.001);const move=p.move;
   assert(move.aimed&&Math.abs(p.face*Math.cos(move.angle)-dx)<.001&&Math.abs(Math.sin(move.angle)-dy)<.001);
   move.t=move.wind+(choice===12?.052:.001);signatureTick(p,move);assert(b.percent>0,'aim '+choice+' '+j);drawUnit(p)
 }
}
choice=0;start('team');
const bots=units.filter(u=>u.team===1);
let targets=markRivals();assert.notEqual(targets.get(bots[0]),targets.get(bots[1]));
units[2].out=true;assert(bots.every(u=>closest(u)===p));
start('team');mode='coop';units.forEach((u,i)=>{u.team=Number(i>1);u.remote=i===1});
targets=markRivals();assert.notEqual(targets.get(units[2]),targets.get(units[3]));
console.log('Eight swipe directions per fighter and split bot targets passed');
choice=0;
for(choice=0;choice<roster.length;choice++){
 start('train');p.x=60;request('attack');release('attack');
 if(choice===7){
   run(12);assert(p.move.pair&&p.move.hit&&b.percent===11);
   run(16);assert(hits===1)
 }else run(choice===14?36:choice===11?32:22);
 assert(b.percent===roster[choice][5]);console.log(choice,b.percent);
 start('train');p.x=40;request('attack');run(48);release('attack');run(choice===11?48:30);assert(b.percent===2*roster[choice][5])
 start('train');p.x=55;request('special');run(26);assert(b.percent>0);start('train');request('dodge');run(10);assert(p.inv>0);start('train');request('jump');run(20);assert(p.y<0);
 start('train');p.x=403;run(200);assert(p.ground&&p.x>0&&p.x<=360);
 start('duel');run(1200);console.log('bot',p.percent,p.lives);assert(p.percent>0||p.lives<3)
}
choice=0;start('train');onpointerdown({target:game,pointerId:1,clientX:100,clientY:280});onpointermove({pointerId:1,clientX:160,clientY:280});run(50);onpointerdown({target:{id:'attack',classList:fake},pointerId:2});onpointerup({pointerId:2});run(20);console.log('multi',p.x,b.percent);assert(b.percent>0)

start('train');request('throw');run(45);assert(b.percent===11);run(430);assert(!p.toss)
start('train');request('jump');run(10);request('dodge');run(3);request('special');run(2);assert(p.move.signature&&p.hover>0)
start('train');request('jump');run(16);request('special');run(5);assert(!p.air&&p.vy<0)
start('train');p.x=55;for(let n=0;n<3;n++){request('light');run(41)}assert(best===3)
start('duel');b.lives=1;b.x=600;run(1);assert(over&&ending>0);result();assert(paused)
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
   start('train');flick(52,3);run(4);assert([5,7,10,13,14,15].includes(choice)?p.move.signature:p.toss,'throw or crossfire');
 }
}
console.log('All sixteen loadouts passed swipe, chase, bounce, platform and KO tests with Assist on and off')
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
choice=5;assist=true;drill=0;map=2;resize();start('train');p.x=-46;request('light');run(24);assert.equal(b.percent,8);
start('train');p.x=b.x-201;request('light');run(20);assert.equal(b.percent,8);assert.equal(p.move.end,.32);
start('train');p.x=b.x-285;request('light');run(20);assert.equal(b.percent,8);
start('train');p.x=-87;request('special');run(22);assert(b.percent>0&&p.move.signature&&p.move.pulse>=0);
start('train');p.x=-210;request('light');run(18);assert.equal(b.percent,0);
for(const direction of [-1,1]){
 start('train');p.x=0;b.x=direction*239;b.y=-72;p.face=-direction;
 action(p,b,'light',true,0);b.y=-130;
 update(p,b,.1);assert.equal(b.percent,8);assert.equal(p.face,direction);
 start('train');p.x=0;b.x=direction*239;b.y=-130;p.face=direction;
 action(p,b,'light',false,0);update(p,b,.1);assert.equal(b.percent,0);
 start('train');p.x=0;b.x=direction*300;p.face=direction;
 action(p,b,'light',true,0);update(p,b,.1);assert.equal(b.percent,0);
}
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
console.log('Sixteen cards, Ontro selection and touch dragging of all eight HUD elements passed');
console.log('Passed selection, Ontro range, aerial movement, HUD dragging, saving, rotation, cancel and reset')
choice=0;difficulty=1;map=0;resize();assist=true;drill=0;
for(const [format,rounds] of [['arcade',5],['cup',3],['survival',4]]){
 start(format);
 const seen=new Set();
 for(let j=0;j<rounds;j++){
   assert(!seen.has(b.i));seen.add(b.i);
   p.percent=25;
   b.lives=1;b.x=600;run(1);assert(over&&ending);
   result();
   if(j<rounds-1){
     assert(series.next);$('resume').onclick();
     assert.equal(p.percent,format==='survival'?25:0)
   }else if(format!=='survival')assert(!series.next)
 }
 goHome()
}
assert(profile.played>=12&&profile.history.length>=12&&profile.coins>=200);
accountDesk();closeDesk();
for(const kind of ['team','coop','duel']){
 start(kind);const edge=kind==='duel'?360:540;
 for(map=0;map<maps.length;map++){resize();assert.equal(pads.at(-1)[1],edge);assert.equal(pads.at(-1)[0],-edge)}
 map=0;resize();
 if(kind!=='duel'){p.x=490;p.y=-2;p.ground=false;p.vy=180;run(4);assert(p.ground);assert(S*camera*edge<=W/2)}
 map=0;resize();goHome()
}
for(const format of ['team','ffa']){
 start(format);assert(units.length===4);
 assert.equal(opponents(p).length,format==='team'?2:3);
 for(const u of opponents(p)){u.lives=1;knockout(u)}
 assert(over&&won);result();goHome()
}
for(choice=0;choice<roster.length;choice++){
 start('train');p.x=50;request('special',1);run(18);
 assert(p.move.signature&&p.move.charged===1&&b.percent>0);
 const first=b.percent;
 run(98);assert((choice===15?b.percent===first:b.percent>first||choice===3),'follow through '+choice);
 start('train');p.x=50;p.energy=100;request('ultimate');run(1);for(let frame=0;frame<168&&p.move&&p.move.pulse<ultimateBeats[choice].length-1;frame++)run(1);
 assert.equal(p.energy,0);assert.equal(b.percent,ultimates[choice][2],'ultimate '+choice+' did '+b.percent)
}
choice=15;
for(const face of [-1,1]){
 start('team');p.x=0;p.face=face;
 const [left,ally,right]=units.slice(1);
 for(const [u,x] of [[left,-100],[ally,20],[right,140]])Object.assign(u,{x,y:0,inv:0,ground:true});
 assert(action(p,left,'special',false,0,0));
 const stomp=p.move;
 stomp.t=stomp.wind-.001;signatureTick(p,stomp);assert.equal(p.landed,0);
 stomp.t=stomp.wind;signatureTick(p,stomp);signatureTick(p,stomp);
 assert.equal(p.landed,2);assert.equal(ally.percent,0);
 assert(left.vx<0&&right.vx>0&&left.percent===14&&right.percent===14);
 start('train');p.x=0;b.x=141;action(p,b,'special',false,0);
 p.move.t=p.move.wind;signatureTick(p,p.move);assert.equal(b.percent,0);
 p.move=null;action(p,b,'light',false,0);const leg=p.move.leg;
 p.move=null;action(p,b,'light',false,0);assert.equal(p.move.leg,-leg)
}
console.log('Blitz stomp timing, range, team safety, outward launch and alternating legs passed');
choice=14;
for(const face of [-1,1]){
 start('train');p.x=0;p.face=face;b.x=face*90;
 action(p,b,'light',false,0);
 const light=p.move;
 for(let n=0;n<4;n++){
   light.t=light.wind+n*light.clawGap+.001;
   hexaFlurry(p,light);hexaFlurry(p,light);
   assert.equal(p.landed,n+1)
 }
 assert.equal(b.percent,10);
 start('train');p.x=0;p.face=face;b.x=face*90;
 action(p,b,'heavy',false,0);update(p,b,.145);update(p,b,.01);
 assert.equal(p.landed,1);assert.equal(b.percent,20);
 start('team');p.x=0;p.face=face;
 units.slice(1).forEach((u,j)=>{u.x=face*[80,45,106][j];u.y=0;u.inv=0});
 action(p,b,'special',false,0);
 const grab=p.move;
 for(let n=0;n<6;n++){
   grab.t=grab.wind+n*.102+.001;signatureTick(p,grab);signatureTick(p,grab);
   if(n<5)assert.equal(grab.grabbed,1);
   if(n===0)units[3].x=face*50
 }
 assert.equal(p.landed,6);assert.equal(b.percent,16);assert(b.vx*face>0&&b.vy<0);
 assert.equal(units[2].percent+units[3].percent,0);
}
console.log('Hexa four-hit light, simultaneous heavy and single-target grab and throw passed');
choice=13;start("train");p.x=50;
for(const k of ["light","light","special"]){request(k);run(23)}
assert(p.move?.signature);run(74);assert.equal(p.landed,7);assert.equal(b.percent,28);
for(choice of [6,9,13]){
 start('team');p.x=0;
 for(const u of units.slice(1)){u.think=9;u.x=u.slot===1?48:-48}
 request('special');run(16);assert(units[1].percent>0&&units[3].percent>0&&!units[2].percent)
}
choice=0;start('train');p.x=60;p.face=1;b.face=-1;b.parry=.09;b.inv=.2;
request('light');run(10);assert(p.stun>0&&b.counter>0&&!b.percent);
start('train');p.x=60;b.move={wind:.06,t:0,reach:90,end:.3,angle:0,power:8};
request('light');run(10);assert(!p.move&&!b.move&&!p.percent&&!b.percent);
console.log('Passed arcade, tournament, survival, team, FFA, rewards, charged specials, ultimates, parry and clash')
for(choice=0;choice<roster.length;choice++){
 for(const face of [-1,1]){
   start('team');p.x=0;p.energy=100;
   const [enemy,ally,other]=units.slice(1);
   for(const u of units.slice(1)){u.x=face*65;u.y=0;u.inv=0}
   assert(action(p,enemy,'ultimate',true,0));
   const m=p.move;
   ultimateArt(p,m);
   for(const time of ultimateBeats[choice]){
     m.t=m.wind+time+.001;ultimateTick(p,m);ultimateArt(p,m);fighter(p);
     const dealt=enemy.percent;ultimateTick(p,m);assert.equal(enemy.percent,dealt)
   }
   assert.equal(ally.percent,0);assert.equal(enemy.percent,ultimates[choice][2]);
   assert.equal(other.percent,enemy.percent)
 }
}
for(choice of [3,9,10]){
 start('train');p.energy=100;p.x=0;b.x=80;
 action(p,b,'ultimate',true,0);b.x=-160;
 for(const t of ultimateBeats[choice]){p.move.t=p.move.wind+t+.001;ultimateTick(p,p.move)}
 assert.equal(b.percent,0)
}
console.log('Both facings, friendly fire, repeated frames and escaping marked attacks passed')
choice=10;assist=true;drill=0;start('train');p.x=-100;b.x=110;
request('special');run(18);assert(p.move.signature&&!p.move.orb&&!p.flames);
for(let i=0;i<120&&p.move?.pulse<3;i++)run(1);
assert(b.vx>400&&b.vy<0,'beam launches on final pulse');
choice=0;start('duel');b.think=30;p.percent=999;run(25);
assert.equal(p.lives,3);p.x=601;run(1);
assert.equal(p.lives,2);assert(p.returnTime>0&&!p.ground&&p.y<0);
run(90);assert(p.y<0&&p.y>-325);run(53);assert(p.ground&&p.inv>0&&p.percent===0);
console.log('Beam launch, blast zones and protected descent passed')
choice=10;
assert(roster[10][6]>roster[5][6]);
for(const facing of [-1,1]){
 start('train');p.face=facing;p.x=-105*facing;b.x=105*facing;
 request('light');run(20);
 assert.equal(b.percent,0);assert.equal(p.flames.length,1);
 assert.equal(Math.sign(p.flames[0].vx),facing);
 run(11);assert.equal(p.flames.length,2);assert(p.flames[1].power===6);
 run(55);assert.equal(b.percent,17);assert.equal(p.flames.length,0);
 start('train');p.face=facing;p.x=-105*facing;b.x=105*facing;
 request('light');run(20);b.inv=.7;run(55);
 assert.equal(b.percent,0);assert.equal(p.flames.length,0)
}
for(const id of [2,7]){
 choice=id;start('train');request('special');run(32);
 assert(p.move.signature);drawUnit(p);p.face*=-1;drawUnit(p)
}

for(const kind of ['infinite','infiniteTeam']){
 start(kind);const perTeam=kind==='infinite'?1:2;
 assert.equal(units.length,perTeam*2);assert.equal(arenaEdge(),perTeam===2?540:360);
 for(let n=0;n<10;n++){
   for(const f of units){
     const attacker=opponents(f)[0];f.lastHitter=attacker.slot;f.hitTime=clock;
     knockout(f);assert(!f.out&&!over&&f.returnTime>0&&f.percent===0)
   }
 }
 matchHud();assert.equal($('left').entries.length,perTeam);assert.equal($('right').entries.length,perTeam);
 assert(p.kos===10*perTeam);assert($('left').entries[0].label.textContent.includes('∞'));
 goHome()
}
start('team');units.forEach((u,j)=>u.percent=j*50);matchHud();
assert.equal($('left').entries[1].value.textContent,'100%');
assert.equal($('right').entries[1].value.textContent,'150%');
mode='coop';units.forEach((u,i)=>u.team=Number(i>1));p=units[1];matchHud();
assert.equal($('left').entries[0].value.textContent,'50%');
assert.equal($('right').entries[0].value.textContent,'100%');
assert.equal($('right').entries[1].value.textContent,'150%');
console.log('Infinite respawns, KO totals and four-player team and co-op portraits passed');

goHome();choice=0;start('team');p.x=0;b.x=40;
strike(p,b,{power:19,angle:0,reach:90});
assert.equal(p.landed,1);assert.equal(p.dealt,19);assert.equal(b.taken,19);
knockout(b);assert.equal(p.kos,1);assert.equal(b.falls,1);assert.equal(b.taken,19);
knockout(b);assert.equal(b.accidents,1);
knockout(b);units[3].lives=1;knockout(units[3]);result();
const board=$('scoreboard');assert.equal(board.children.length,4);
assert(board.children.slice(0,2).every(card=>card.className.includes('winner')));
assert.equal(board.children[0].children[8].children[0].textContent,19);
assert.equal(board.children[2].children[9].children[0].textContent,19);
goHome();start('infiniteTeam');panel('Paused');assert(!board.hidden&&board.children.length===4);
goHome();start('duel');panel('Paused');assert(board.hidden);
console.log('Scoreboard checked for damage, hits, falls, self-KOs, team winners and infinite matches');

choice=4;start('train');p.x=0;
for(const dir of [1,-1]){
 p.vx=dir*300;ax=dir;p.stride=0;
 const initial=p.x;
 for(let i=0;i<30;i++){update(p,b,1/120);fighter(p)}
 assert(Math.abs(p.stride-Math.abs(p.x-initial)/144)<.0001)
}
ax=0;p.vx=0;const stopped=p.stride;update(p,b,1/120);assert.equal(p.stride,stopped);
console.log('Lux stride matched movement in both directions and stopped at rest')

choice=12;start('team');p.x=0;p.face=1;
units[1].x=90;units[2].x=-60;units[3].x=-90;
action(p,units[1],'special',false,0);
for(let j=0;j<6;j++){
 const m=p.move;m.t=m.wind+j*.145+.073;signatureTick(p,m);fighter(p);
 assert.equal(p.landed,j+1);
}
assert.equal(units[1].percent,19);assert.equal(units[3].percent,19);
assert(units[1].vx>0&&units[3].vx<0);assert.equal(units[2].percent,0);
choice=11;start('train');p.x=25;request('special');run(120);
assert.equal(p.landed,9);assert(b.percent===14);
console.log('Warden spin hits both sides without friendly fire. Cobra lands eight strikes and a kick.');

for(const face of [-1,1]){
 for(const attack of ['light','special']){
   choice=12;start('train');p.x=0;p.face=face;b.x=face*(attack==='light'?160:187);
   action(p,b,attack,false,0);
   const swing=p.move;
   swing.t=swing.wind+.005;ballTick(p,swing);assert.equal(b.percent,0);
   swing.t=swing.wind+.1;ballTick(p,swing);assert(b.percent>0);
   ballTick(p,swing);assert.equal(p.landed,1);
   start('train');p.x=0;p.face=face;b.x=face*240;
   action(p,b,attack,false,0);p.move.t=p.move.end;ballTick(p,p.move);assert.equal(b.percent,0)
 }
 choice=11;start('train');p.x=0;b.x=face*98;p.face=face;
 action(p,b,'light',false,0);update(p,b,.06);
 assert.equal(p.landed,1);assert.equal(b.percent,4);
 const original=grasp;
 function sampleWeapons(i,time){
   const angles=[];
   grasp=(id,x,y,angle)=>{assert.equal(id,i);angles.push(angle)};
   drawGear({i,move:{...p.move,t:time}},2,false,'#ffffff',fighterHeight[i]);
   grasp=original;return angles
 }
 for(const time of [.02,.055,.1,.15,.22]){
   const angles=sampleWeapons(11,time);
   assert.equal(angles.length,2);assert.deepEqual(angles,sampleWeapons(6,time))
 }
 update(p,b,.112);assert.equal(p.landed,2);assert.equal(b.percent,9)
}
console.log('Ball travel, outer edge, misses and shared dual weapon animation passed')
`,{window:windowMock,performance,events,Image:class {naturalWidth=1619;width=1672;height=941},fake,document,assert,console,innerWidth:844,innerHeight:390,devicePixelRatio:2,requestAnimationFrame(){},onresize:null,onpointerup:null,onpointerdown:null,onpointermove:null,onpointercancel:null,onkeydown:null,onkeyup:null,onblur:null})
