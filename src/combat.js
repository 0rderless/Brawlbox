'use strict';
const tactics=[
 {delay:.74,wind:.2,dodge:0,speed:.69,description:'Slow reactions and simple attacks'},
 {delay:.49,wind:.15,dodge:.1,speed:.84,description:'Closes gaps and uses specials'},
 {delay:.31,wind:.105,dodge:.23,speed:.93,description:'Dodges and attempts launchers'},
 {delay:.21,wind:.065,dodge:.35,speed:1,description:'Chases launches and spikes'},
 {delay:.13,wind:.035,dodge:.52,speed:1,description:'Fast counters and aerial pressure'}
];

function spawn(i,x,dummy=false,lives=3){
 return {slot:0,team:0,energy:0,parry:0,counter:0,landing:0,chaseDodge:0,kos:0,falls:0,accidents:0,dealt:0,taken:0,landed:0,i,x,y:0,dummy,lives,face:x>0?-1:1,vx:0,vy:0,ground:true,jumps:2,air:true,percent:0,stun:0,flash:0,chain:0,last:-9,cool:0,dash:0,inv:0,drop:0,think:0,grace:0}
}

function spark(x,y,color,n=10){
 for(let i=0;i<n;i++){let a=Math.random()*tau,v=70+Math.random()*300;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.12+Math.random()*.19,color})}
}
// Ground jump plus two fresh impulses in the air. A dash jump keeps horizontal speed.
function jump(f,kind='ground'){
 const aerial=kind==='air';
 f.vy=kind==='wall'?-665:aerial?-616:-682;
 f.ground=false;f.grace=0;f.hover=0;
 f.jumpRing=.19;f.jumpY=f.y;f.jumpX=f.x;
 spark(f.x,f.y,aerial?'#7cfff9':'#fff1ca',aerial?9:5);
 tone(aerial?555:410)
}
function steer(f,dir,dt){
 if(f.i===14&&(f.move?.grabbed!=null||f.move?.ultimate)){f.vx=0;return}
 if(f.move?.ultimate&&[0,2,5].includes(f.i)){f.vx=0;return}
 const scale=isBot(f)?tactics[difficulty].speed:1;
 const target=dir*(f.ground?360:344)*scale*((f.hold||f.charge) ? .6 : f.move ? .55 : 1);
 const reverse=dir*f.vx<0;
 const accel=f.ground?(reverse?7100:4700):reverse?4750:dir?2480:740;
 if(f.dashCarry&&!reverse&&!f.ground&&Math.abs(f.vx)>344)return;
 f.vx+=clamp(target-f.vx,-accel*dt,accel*dt)
}
function isBot(f){return f!==p&&!f.dummy&&!f.remote}
function opponents(f){
 return units.filter(other=>other!==f&&other.team!==f.team&&!other.out)
}
function closest(f){
 return opponents(f).sort((x,y)=>Number(!!x.returnTime)-Number(!!y.returnTime)||Math.hypot(x.x-f.x,x.y-f.y)-Math.hypot(y.x-f.x,y.y-f.y))[0]
}
// Assign pairs once per simulation tick, before either bot starts moving.
function markRivals(){
 const marks=new Map();
 for(const side of [0,1]){
   const allies=units.filter(u=>!u.out&&u.team===side);
   if(allies.length!==2)continue;
   const [a,b]=allies,foes=opponents(a).filter(u=>!u.returnTime);
   if(foes.length!==2)continue;
   const dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
   // A lone human's teammate covers the rival farther from the player.
   const cost=(u,v)=>dist(u,v)*(isBot(u)?1:2)-(u.markSlot===v.slot?80:0);
   const [x,y]=foes;
   if(cost(a,x)+cost(b,y)>cost(a,y)+cost(b,x))foes.reverse();
   allies.forEach((u,i)=>{
     if(!isBot(u))return;
     let target=foes[i],other=foes[1-i];
     u.markSlot=target.slot;
     // A short opportunity to help a teammate, then resume the assignment.
     if(clock>=(u.helpAgain||0)&&dist(u,other)<115&&dist(u,target)>165&&
        !other.inv&&(other.stun>.08||other.percent>=90||allies[1-i].stun>.1)){
       u.helpUntil=clock+.65;u.helpAgain=clock+5;u.helpSlot=other.slot
     }
     if(clock<u.helpUntil&&other.slot===u.helpSlot&&dist(u,other)<165)target=other;
     marks.set(u,target)
   })
 }
 return marks
}
function cpu(f,t){
 const skill=tactics[difficulty],dx=t.x-f.x,dy=t.y-f.y;
 const range=roster[f.i][4],distance=Math.abs(dx);
 const dir=distance>range*.71?Math.sign(dx):0;
 if(Math.abs(f.x)>arenaEdge())return -Math.sign(f.x);
 if(f.chase&&difficulty>=3&&f.move?.vertical===-1){
   f.queue={k:'jump',until:clock+.2};
   f.think=.17
 }
 if(f.think>0||f.move||f.stun||f.dash)return dir;
 f.think=skill.delay*(.75+Math.random()*.55);
 f.face=Math.sign(dx)||f.face;
 if(f.energy>=100&&distance<150)action(f,t,'ultimate',true,0);
 else if(t.move&&!f.cool&&distance<155&&Math.random()<skill.dodge){
   if(Math.abs(f.x)<225)f.face*=-1;
   action(f,t,'dodge',false,0)
 }else if(difficulty>=3&&distance<78&&dy>38&&dy<133){
   action(f,t,'spike',true,0)
 }else if(dy< -93&&f.vy>=-175){
   action(f,t,'jump',true,0)
 }else if(dy>83&&f.ground&&f.y<0)f.drop=.25;
 else if(distance<range+35&&Math.abs(dy)<105){
   const roll=Math.random();
   if(difficulty>=2&&distance<85&&roll<.24)action(f,t,'launch',true,0);
   else if(t.percent>80&&difficulty>=2&&roll<.65)action(f,t,'heavy',true,0);
   else if(roll>.75&&!f.specialCD&&f.ground)action(f,t,'special',true,0);
   else action(f,t,roll<.14?'heavy':'light',true,0)
 }
 return dir
}
function action(f,t,k,smart,vertical,aim=null){
 if(f.returnTime||f.stun>0||f.move)return false;
 if(f.dash>0){
   if(k!=='jump'||!f.ground||f.dash>.13)return false;
   f.dash=0;f.inv=0;f.dashCarry=.14;f.vx*=.84
 }
 if([5,7,10,13,14,15].includes(f.i)&&k==='throw')k='special';
 let dx=t.x-f.x,dy=t.y-f.y,dist=Math.hypot(dx,dy);
 if(k==='ultimate'){
   if(f.energy<100)return false;
   f.energy=0;f.inv=.22;
   f.face=Math.sign(dx)||f.face;
   const [name,reach,power,angle]=ultimates[f.i];
   const beats=ultimateBeats[f.i],wind=f.i===3?.31:f.i===5?.14:.2;
   const mark=clamp(Math.abs(dx),0,reach);
   f.move={ultimate:true,strong:true,special:true,angle,reach,power,wind,t:0,
     end:wind+beats[beats.length-1]+.29,pulse:-1,origin:f.x,baseY:f.y,mark,aim:f.i===5&&smart?clamp(Math.atan2(dy,Math.abs(dx)),-.68,.68):0};
   f.approach=0;
   if([0,2,5].includes(f.i)){f.hover=wind+beats[beats.length-1]+.07;f.vy=0}
   announce(name,1);tone(720,.27);return true
 }
 if(k==='throw'){
   if(f.toss)return false;
   if(smart&&dist<480)f.face=Math.sign(dx)||f.face;
   f.toss={x:f.x,y:f.y-52,vx:f.face*790,vy:smart&&dist<480?clamp(dy*2-105,-370,230):vertical*320-120,time:0};
   tone(510);
 }else if(k==='jump'){
 if(f.ground||f.grace>0)jump(f);
 else if(Math.abs(Math.abs(f.x)-arenaEdge())<24&&f.y>0&&f.y<82&&!f.wallLock){f.vx=Math.sign(f.x)*290;f.wallLock=.23;f.jumps=Math.max(1,f.jumps);jump(f,'wall')}
 else if(f.jumps){f.jumps--;jump(f,'air')}
 else return false;
 }else if(k==='dodge'){
 if(f.cool>0&&!f.chaseDodge)return false;
 const chase=f.chaseDodge>0;
 f.chaseDodge=0;
 f.cool=chase?.52:.8;
 f.parry=chase?0:.095;
 f.dash=chase?.195:.16;
 f.inv=.22;
 f.neutral=!f.ground&&!f.axis&&Math.abs(vertical)<.2;
 f.vx=chase?f.face*760:f.neutral?0:f.face*(Math.abs(vertical)>.6&&!f.ground?290:620);
 f.vy=f.ground?0:vertical*480;
 tone(240)
 }else if(k==='launch'||k==='spike'){
   const up=k==='launch';
   const reach=f.toss?64:clamp(roster[f.i][4],80,116);
   if(smart&&dist<210)f.face=Math.sign(dx)||f.face;
   f.approach=smart&&Math.abs(dy)<62&&Math.abs(dx)<reach+50?
     clamp(Math.abs(dx)-reach+14,0,42):0;
   f.chain=0;
   f.move={vertical:up?-1:1,angle:up?-1.04:1.04,reach,
     power:f.toss?8:Math.round(roster[f.i][5]*1.23),
     strong:true,wind:isBot(f)?.22:.085,t:0,end:up?.37:.43};
   tone(up?590:210);
 }else{
 const aimed=k==='special'&&Number.isFinite(aim)&&!f.toss;
 f.approach=0;let heavy=k==='heavy',special=k==='special',dive=special&&!aimed&&!f.ground&&vertical>.62,recover=special&&!aimed&&!f.ground&&!dive;
 if(dive)f.vy=860;
 if(recover&&!f.air)return false;
 if(special&&f.specialCD>0&&!recover&&!dive)return false;
 let [,a,,,reach,power,duration]=roster[f.i];
 if(f.toss){reach=54;power=6;duration=.22}
 const signature=special&&!recover&&!dive&&!f.toss;
 if(smart&&dist<(f.i===5?335:275))f.face=Math.sign(dx)||f.face;
 let angle=smart&&dist<(f.i===5?320:245)?Math.atan2(dy,Math.abs(dx)):vertical*.97;
 if(dive)angle=1.44;
 else if(recover){f.air=false;f.vy=-660;f.vx=(smart&&Math.abs(f.x)>arenaEdge()-40?-Math.sign(f.x):f.face)*340;angle=-1.1}
 else if(signature){f.specialCD=1.2;reach=[176,158,226,165,146,300,129,132,195,142,320,126,170,132,143,140][f.i];
   angle=[2,5,7,10].includes(f.i)?clamp(angle,-.49,.49):0}
 if(!dive&&!signature&&smart&&f.i!==5&&f.i!==10&&Math.abs(dx)<reach+(f.i===3?83:67)&&Math.abs(dx)>reach-10&&Math.abs(dy)<70&&!recover)f.approach=Math.min(f.i===3?64:48,Math.abs(dx)-reach+12);
 let chain=k==='light'&&clock-f.last<.75?(f.chain%3)+1:k==='light'?1:0;
 f.chain=chain;f.last=clock;
 const charged=signature?clamp(f.storedCharge||0,0,1):0;
 f.storedCharge=0;
 const punish=f.counter>0;
 f.counter=0;
 const wind=(punish?.025:heavy?.14:special?.09:f.i===10?.115:f.i===5?.095:.055)+(isBot(f)?tactics[difficulty].wind:0);
 if(!special&&!smart&&vertical<-.6)angle=-1.33;
 if(k==='light'&&!f.toss&&!(f.i===5&&smart&&dist<320&&Math.abs(vertical)<.85)){
   if(vertical<-.56)angle=-1.15;
   else if(vertical>.56)angle=f.ground?.34:1.23;
   else if(Math.abs(f.axis)>.6&&f.i!==5&&f.i!==10){reach+=14;f.vx=f.face*300}
 }
 reach+=charged*38;
 power*=1+charged*.64+(punish?.35:0);
 if(!special&&!smart&&vertical<-.6)angle=-1.33;
 if(!f.ground&&vertical>.62&&!recover)angle=1.35;
 f.move={charged,punish,gun:f.i===5&&!dive&&!recover,chain,signature,dive,angle,reach:reach+(heavy?25:0),power:Math.round(power*(heavy?2:special?1.55:chain===3?1.35:1)),end:Math.max(duration,wind+.12)+(heavy?.21:special?.18:0),wind,t:0,strong:punish||heavy||special||chain===3,special};
 if(f.i===15){
   if(k==='light')f.kickSide=-(f.kickSide||-1);
   f.move.leg=heavy?-1:f.kickSide||1
 }
 if(f.i===14&&k==='light')Object.assign(f.move,{claws:0,clawGap:.05,target:t.slot});
 if(f.i===11&&!special&&!f.toss){
   f.move.hookGap=heavy?.155:.112;
   f.move.hookPower=f.move.power;
   f.move.hookStrong=f.move.strong;
   f.move.end=Math.max(f.move.end,wind+f.move.hookGap+.105)
 }
 if(f.i===7&&!special)f.move.pair=true;
 f.move.orb=f.i===10&&!special;
 if(f.move.orb)f.move.followAt=wind+.12;
 if(signature){
   const m=f.move;
   if(aimed){
     const horizontal=Math.cos(aim);
     if(Math.abs(horizontal)>.001)f.face=Math.sign(horizontal);
     m.aimed=true;m.angle=Math.atan2(Math.sin(aim),Math.abs(horizontal));
   }
   m.end=m.wind+[.42,.61,.63,.43,.54,.51,.65,.62,.47,.67,.52,.66,.87,.56,.68,.26][f.i];
   if(f.i===11&&dx*f.face>0&&Math.abs(dy)<61&&Math.abs(m.angle)<.6){
     f.approach=clamp(Math.abs(dx)-60,0,Math.min(72,Math.max(0,arenaEdge()-10-f.x*f.face)))
   }
   m.base=m.power;m.pulse=-1;m.gun=false;
   f.specialCD=1.6+charged*.34
 }
 tone(heavy?160:320)
 }
 return true
}
function strike(f,t,m){
 let dx=(t.x-f.x)*f.face,dy=t.y-f.y;
 let sweep=m.signature&&f.i===1,quake=m.signature&&f.i===3;
 if(sweep||quake)dx=Math.abs(dx);
 let along=dx*Math.cos(m.angle)+dy*Math.sin(m.angle),side=Math.abs(dy*Math.cos(m.angle)-dx*Math.sin(m.angle));
 if(m.hit||t.returnTime)return;
 if(m.ballContact){/* The ball already intersected the fighter. */}
 else if(m.vertical){
   const height=dy*m.vertical;
   if(dx< -25||dx>m.reach+12||height< -36||height>m.reach+42)return;
 }else if(m.ultimate){
   if(!m.confirmed)return;
 }else if(!m.signature&&(along< -22||along>m.reach+19||side>(m.gun?46:m.special?80:47)))return;
 if(t.parry>0&&!m.ultimate){
   const attacker=f.owner||f;
   attacker.move=null;attacker.stun=.32;attacker.vx=-attacker.face*170;
   t.parry=0;t.counter=.45;t.dash=0;t.vx=0;t.inv=.19;
   m.hit=true;freeze=.065;announce('PARRY · COUNTER');tone(920);
   spark(t.x,t.y-44,'#7affff',28);return
 }
 if(t.inv>0&&!m.ultimate)return;
 if(!f.owner&&!m.gun&&!m.ultimate&&t.move&&!t.move.hit&&!t.move.ultimate&&!t.move.gun&&!t.move.orb&&
    Math.abs(t.move.t-t.move.wind)<.036&&Math.abs(dx)<t.move.reach+20&&t.face!==f.face&&dx>0){
   for(const u of [f,t]){u.move=null;u.stun=.14;u.vx=-u.face*280;u.vy=-165}
   freeze=.05;spark((f.x+t.x)/2,f.y-46,'#fff293',28);tone(800);announce('CLASH');return
 }
 const owner=f.owner||f;
 if((f.i===14||f.i===15)&&!m.special&&f.move){f.move.contactX=dx;f.move.contactY=dy}
 owner.dealt+=m.power;owner.landed++;t.taken+=m.power;
 t.lastHitter=owner.slot;t.hitTime=clock;
 if(!m.ultimate)owner.energy=Math.min(100,owner.energy+m.power*1.25);
 t.energy=Math.min(100,t.energy+m.power*.72);
 owner.chaseDodge=.32;
 m.hit=true;t.percent+=m.power;t.move=null;t.hover=0;t.hold=null;t.charge=null;t.stun=m.strong?.32:.21;t.flash=.105;
 // Damage affects launch speed only. Stocks are lost at the arena boundaries.
 const wear=Math.max(0,t.percent-45);
 let v=m.strong?320+wear*4.45:105+Math.min(190,wear)*1.32;
 if(m.chain===3&&!m.special)v*=.8;
 t.vx=f.face*v*Math.cos(m.angle*.64);
 if(f.i===5&&m.gun)t.vx*=m.strong?.65:.48;
 if(sweep)t.vx=-Math.sign(t.x-f.x)*Math.min(230,v*.5);
 if(quake)t.vx=Math.sign(t.x-f.x)*v*.55;
 t.vy=m.strong?-v*.65:Math.min(-110,Math.sin(m.angle)*v-110);
 if(m.dive||m.angle>1.2)t.vy=t.ground?-420:Math.max(v,500);
 if(m.angle< -1.15)t.vy=-Math.max(v,335);
 if(m.signature){
   const side=Math.sign(t.x-f.x)||f.face;
   const force=v*(1+m.charged*.28);
   if(!m.finalPulse){
     t.stun=m.interval+.055;
     t.vx=[1,9].includes(f.i)?-side*170:side*35;
     t.vy=f.i===9?-160:-60;
     if([7,11,12,13].includes(f.i)){t.vx=0;t.vy=0}
     if(f.i===1)t.vx=clamp((f.x-t.x)*4,-390,390);
     if(f.i===4){t.frozen=m.interval;t.vx=0;t.vy=0}
     if(m.aimed){t.vx=0;t.vy=0}
     t.waiting=false
   }else{
     const angles=[.55,1.4,.32,1.23,.87,.34,.57,.68,1.04,1.46,.56,.62,.7,1.18,.72,.52];
     t.vx=side*force*Math.cos(angles[f.i]);t.vy=-force*Math.sin(angles[f.i]);
     if(f.i===15){
       const dx=t.x-f.x,dy=t.y-f.y;
       const away=Math.atan2(dy,Math.abs(dx)||.01);
       const tilt=t.ground?-.52:clamp(away-.32,-1.5,1.5);
       t.vx=side*force*Math.cos(tilt);t.vy=force*Math.sin(tilt)
     }
     if(f.i===4){t.frozen=.42;t.stun=.47;t.vx*=.46}
     if(f.i===5)f.vx=-f.face*148;
     if(f.i===8){f.vy=-406;f.vx=f.face*235}
     if(f.i===7){t.vx=f.face*force*1.18;t.vy=-force*.91}
     if(f.i===10){
       const launch=(490+Math.max(0,t.percent-45)*3.9)*(1+m.charged*.24);
       t.vx=f.face*launch;t.vy=-launch*.62;t.stun=.36
     }
     if(m.aimed){
       const speed=Math.hypot(t.vx,t.vy);
       t.vx=(m.backSwing?-1:1)*f.face*Math.cos(m.angle)*speed;
       t.vy=(m.backSwing?-1:1)*Math.sin(m.angle)*speed;
       if(t.vy>speed*.89&&t.ground)t.vy=-speed*.68
     }
   }
 }
 if(m.ultimate){
   const force=570+wear*3.2;
   t.vx=(Math.sign(t.x-f.x)||f.face)*force*Math.cos(m.angle);
   t.vy=-force*Math.sin(m.angle);t.stun=.43;
   if(f.i===6)t.stun=.56;
   if(f.i===4)f.inv=.55;
   if(!m.last){
     // Keep the victim in the path of the remaining strikes.
     t.stun=m.gap+.06;
     t.vx=0;t.vy=0;
     if([1,6,10,13,14].includes(f.i))t.vx=clamp((m.focus-t.x)*5,-345,345);
     if(f.i===4)t.frozen=m.gap+.04;
     if(f.i===9)t.vy=-245;
     if(f.i===7)t.vy=-180;
     if(f.i===11)t.vy=-220;
     if(f.i===12)t.frozen=m.gap
   }else{
     if(f.i===4)t.frozen=0;
     if(f.i===2)t.burn=.66;
     if([0,2,5,8].includes(f.i))t.vx=f.face*Math.abs(t.vx);
     if(f.i===3)t.vy=-force;
   }
   for(let n=0;n<4;n++)spark(t.x,t.y-n*26,roster[f.i][1],15)
 }
 if(m.chain&&m.chain<3&&!m.gun&&(!m.hookGap||m.secondHook)){
   t.stun=Math.max(.24,m.end-m.t+.095);t.vx*=.48;
   if(f.i===13){t.vx*=.35;t.vy=-65}
   f.link=.28;
 }
 if(!f.ground&&m.strong&&m.chain===3){t.vy=-v*.84;t.vx*=1.1;announce('AIR FINISH')}
 if(m.vertical){
   t.waiting=false;
   t.trail=m.vertical;
   t.trailTime=.34;
   t.stun=.34;
   if(m.vertical<0){
     t.vx=f.face*58;
     t.vy=-Math.min(1700,585+wear*4.25);
     f.chase=.32;
     announce('LAUNCH ↑');
   }else{
     t.vx=f.face*75;
     t.vy=755+wear*2.5;
     t.drop=.29;
     t.slam=.4;
     announce('SPIKE ↓');
   }
 }
 if(m.hookGap&&!m.secondHook){t.vx*=.22;t.vy=0;t.flash=.055}
 if(m.pair){
   m.contactX=dx;m.contactY=dy;
   spark(t.x,t.y-64,roster[f.i][1],10)
 }
 t.ground=false;
 const finisher=f.i===7&&m.signature&&m.finalPulse;
 const impactY=t.y-(finisher?76:m.pair?33:36);
 spark(t.x,impactY,roster[f.i][1],finisher?30:18);spark(t.x,impactY,'#fffacb');
 if(finisher){shake=9;freeze=.09;tone(64,.21)}
 else if(m.hookGap&&!m.secondHook){freeze=.016;shake=2}
 else if(m.quickClaw||[7,11,12,13,14].includes(f.i)&&m.signature&&!m.finalPulse){shake=1;freeze=.004}else{shake=m.strong?7:3;freeze=m.strong?.064:.032}if(!finisher)tone(m.strong?93:144,.16);
 if(f===p||f.owner===p){hits=clock-(p.hitAt??-10)<.87?hits+1:1;p.hitAt=clock;best=Math.max(best,hits);damage=m.power;
   if(b.dummy&&hits>record){
     record=hits;
     try{localStorage.brawlBest=record}catch{}
   }}
}
// Each pulse tests the shape actually drawn. Spins and shockwaves hit both sides.
// Sample the swept ball, including the fast pass between two physics steps.
function ballTick(f,m){
 const age=Math.min(m.t-m.wind,m.end-m.wind);
 if(age<0||(!m.signature&&m.ballAge>=.164))return;
 const from=m.ballAge??0,steps=Math.max(1,Math.ceil((age-from)*360));
 const rivals=opponents(f);
 m.ballAge=age;m.contacts??={};
 for(let j=0;j<=steps;j++){
   const time=from+(age-from)*j/steps;
   const pos=ballPath(m,time);
   const turn=m.signature?Math.min(2,Math.floor(time*3/(m.end-m.wind))):0;
   for(const t of rivals){
     const prev=m.contacts[t.slot];
     if(prev&&(prev.turn===turn||time-prev.time<.15))continue;
     const dx=(t.x-f.x)*f.face-pos.x,dy=t.y-f.y-pos.y;
     if(Math.hypot(dx,dy-clamp(dy,18,73))>pos.r+20)continue;
     const part={...m,hit:false,ballContact:true};
     if(m.signature){
       part.interval=(m.end-m.wind)/3;
       part.finalPulse=turn===2;
       part.backSwing=Math.cos(pos.phase)<0;
       part.power=Math.round(m.base*(turn+1)/3)-Math.round(m.base*turn/3)
     }
     strike(f,t,part);
     if(f.move!==m)return;
     if(part.hit){
       m.contacts[t.slot]={turn,time};m.hit=true;
       spark(f.x+f.face*pos.x,f.y+pos.y,'#ffcb78',7)
     }
   }
 }
}

// Keep only a slot and local contact coordinates in network snapshots.
function hexaGrab(f,m){
 const n=Math.min(5,Math.floor((m.t-m.wind)/.102));
 if(n<0||n<=m.pulse)return;
 m.pulse=n;m.interval=.102;m.finalPulse=n===5;
 const along=t=>(t.x-f.x)*f.face*Math.cos(m.angle)+(t.y-f.y)*Math.sin(m.angle);
 const across=t=>(t.y-f.y)*Math.cos(m.angle)-(t.x-f.x)*f.face*Math.sin(m.angle);
 const targets=opponents(f).filter(t=>!t.returnTime&&!t.inv);
 const t=n===0?targets.filter(u=>along(u)>=-12&&along(u)<=m.reach&&Math.abs(across(u))<=48)
   .sort((a,b)=>along(a)-along(b))[0]:targets.find(u=>u.slot===m.grabbed);
 if(!t||Math.hypot(t.x-f.x,t.y-f.y)>m.reach+32){delete m.grabbed;return}
 const power=Math.round(m.base*(n+1)/6)-Math.round(m.base*n/6);
 const part={...m,hit:false,power};
 strike(f,t,part);
 if(!part.hit||f.move!==m)return;
 m.contactX=(t.x-f.x)*f.face;m.contactY=t.y-f.y;
 if(!m.finalPulse){
   m.grabbed=t.slot;
   t.vx=t.vy=0;t.hover=m.interval+.02;t.slam=0;
   f.vx=f.vy=0;f.hover=m.interval+.02
 }else{
   delete m.grabbed;
   spark(t.x,t.y-45,'#ff2358',18)
 }
 tone(164+n*35,.065)
}
function hexaFlurry(f,m){
 const elapsed=m.t-m.wind;
 while(m.claws<4&&elapsed>=m.claws*m.clawGap){
   const n=m.claws++,last=n===3;
   const part={...m,hit:false,chain:last?m.chain:0,strong:last&&m.strong,
     power:Math.round(m.power*(n+1)/4)-Math.round(m.power*n/4),quickClaw:!last};
   const t=opponents(f).find(u=>u.slot===m.target);
   if(!t||t.returnTime)continue;
   strike(f,t,part);
   if(f.move!==m)return;
   if(!part.hit)continue;
   m.contactX=(t.x-f.x)*f.face;m.contactY=t.y-f.y;
   if(last)m.hit=true;
   else{t.stun=m.clawGap+.035;t.vx=t.vy=0;t.hover=m.clawGap}
 }
}
function signatureTick(f,m){
 if(f.i===15){
   // One simultaneous radial hit. Swiping never filters out the opposite side.
   if(m.t<m.wind||m.pulse>=0)return;
   m.pulse=0;m.finalPulse=true;m.sx=f.x;m.sy=f.y;
   for(const rival of opponents(f)){
     if(Math.hypot(rival.x-m.sx,rival.y-m.sy)>m.reach)continue;
     strike(f,rival,{...m,hit:false,aimed:false,angle:0})
   }
   spark(m.sx,m.sy-4,'#5dfaff',18);tone(76,.14);return
 }
 if(f.i===14)return hexaGrab(f,m);
 if(f.i===12)return ballTick(f,m);
 const elapsed=m.t-m.wind;
 const count=[2,3,5,1,2,3,4,10,2,5,4,9,6,5][f.i];
 m.interval=(m.end-m.wind-.12)/Math.max(1,count-1);
 const n=Math.min(count-1,Math.floor(elapsed/m.interval));
 if(n===m.pulse)return;
 m.pulse=n;
 m.finalPulse=n===count-1;
 if(f.i===7||f.i===11){delete m.contactX;delete m.contactY}
 if(!m.aimed&&f.i===0&&n===1){
   const end=f.x;
   f.x=m.start;m.start=end
 }
 if(!m.aimed&&f.i===0&&n===0){
   m.start=f.x;
   const far=closest(f);
   if(far&&Math.abs(far.x-f.x)<=m.reach+15)f.x=clamp(far.x+f.face*33,11-arenaEdge(),arenaEdge()-11);
   else f.x=clamp(f.x+f.face*109,11-arenaEdge(),arenaEdge()-11)
 }
 for(const t of opponents(f)){
   const x=(t.x-f.x)*f.face,y=t.y-f.y;
   const radius=Math.hypot(x,y);
   const inside=[
     Math.abs(y)<67&&t.x>=Math.min(m.start,f.x)-55&&t.x<=Math.max(m.start,f.x)+55,
     radius<=m.reach,
     x>=-15&&x<m.reach&&Math.abs(y-Math.tan(m.angle)*x)<38+x*.17,
     Math.abs(x)<m.reach&&y>=-105&&y<49,
     radius<m.reach,
     x>=-10&&x<m.reach&&Math.abs(y-Math.tan(m.angle)*x-bankOffset(n,x/m.reach))<42,
     radius<=m.reach,
     x>=-12&&x<m.reach&&Math.abs(y-Math.tan(m.angle)*x)<49,
     x>=-22&&x<m.reach&&y>-122&&y<50,
     Math.abs(x)<m.reach&&y>-172&&y<68,
     x>=-12&&x*Math.cos(m.angle)+y*Math.sin(m.angle)<=m.reach&&Math.abs(y*Math.cos(m.angle)-x*Math.sin(m.angle))<33+12*m.charged,
     x>=-12&&x<=m.reach&&Math.abs(y)<54,
     radius<=m.reach,
     radius<=m.reach
   ][f.i];
   if(m.aimed&&f.i!==13){
     const along=x*Math.cos(m.angle)+y*Math.sin(m.angle);
     const across=y*Math.cos(m.angle)-x*Math.sin(m.angle);
     const width=[57,76,38+Math.max(0,along)*.17,70,60,42,74,49,64,78,33+12*m.charged,54,65,64][f.i];
     const bend=f.i===5?bankOffset(n,along/m.reach):0;
     if(along< -12||along>m.reach||Math.abs(across-bend)>width)continue
   }else if(!inside)continue;
   if(f.i===7&&(m.contactX==null||x<m.contactX)){m.contactX=x;m.contactY=y}
   const part={...m,hit:false,power:Math.max(1,Math.round(m.base*(n+1)/count)-Math.round(m.base*n/count))};
   strike(f,t,part);
   if(f.move!==m)break
 }
 tone([320,185,145,86,754,175,440,110,298,205,96,315,70,236][f.i]+n*22,.09)
}
function projectile(f,t,dt){
 const w=f.toss;
 if(!w)return;
 w.time+=dt;
 if(!w.rest){
   const prev=w.y;
   w.vy+=1300*dt;
   w.x+=w.vx*dt;
   w.y+=w.vy*dt;
   if(!w.hit&&!t.inv&&Math.hypot(w.x-t.x,w.y-t.y+44)<51){
     w.hit=true;
     strike({owner:f,x:t.x-22*Math.sign(w.vx),y:t.y,face:Math.sign(w.vx),i:f.i},t,
       {angle:0,reach:85,power:11,strong:true});
     w.vx*=-.27;w.vy=-245;
   }
   for(const [l,r,y] of pads){
     if(prev<=y&&w.y>=y&&w.x>=l&&w.x<=r){w.y=y-8;w.rest=true;break}
   }
 }
 if(w.time>3.2||Math.abs(w.x)>arenaEdge()+190||w.y>215||(w.rest&&Math.hypot(w.x-f.x,w.y-f.y)<60)){
   f.toss=null;tone(690);spark(f.x,f.y-38,roster[f.i][1],6)
 }
}
function update(f,t,dt){
 if(f.waiting||f.out)return;
 if(f.returnTime>0){
   f.returnTime=Math.max(0,f.returnTime-dt);
   const q=clamp(1-f.returnTime/.66,0,1);
   f.y=-325*(1-q*q);f.x=f.dropX*(1.55-.55*q);
   if(!f.returnTime){
     f.ground=true;f.landing=.13;f.inv=.85;f.jumpRing=.19;f.jumpX=f.x;f.jumpY=0;
     spark(f.x,0,roster[f.i][1],24);tone(165,.2)
   }
   return
 }
 projectile(f,t,dt);
 if(f.flames)advanceFlames(f,dt);
 const smart=f.remote?f.auto:f!==p||assist,off=Math.abs(f.x)>arenaEdge();
 for(let k of ['stun','inv','cool','dash','drop','grace','flash','think','specialCD','hover','chase','trailTime','slam','jumpRing','wallLock','dashCarry','parry','counter','chaseDodge','landing','link','burn','frozen'])f[k]=Math.max(0,(f[k]||0)-dt);
 let dir=0,vertical=0;
 if(f.remote){
   dir=f.inputX;vertical=f.inputY;
   if(vertical>.7)f.drop=.16
 }else if(f===p){
 dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))||(Math.abs(ax)>.16?ax:0);
 vertical=keys.has('ArrowDown')||keys.has('KeyS')?1:keys.has('ArrowUp')||keys.has('KeyW')?-1:ay;
 if(vertical>.7)f.drop=.16;
 if(f.charge)f.charge.t=Math.min(.85,f.charge.t+dt);
 if(f.hold){f.hold.t+=dt;if(f.hold.t>.62&&!f.hold.swipe)release('attack')}
 }else if(!f.dummy)dir=cpu(f,t);
  f.axis=dir;
 // A stationary aerial dodge can be spent on a grounded attack.
 if(f.dash>0&&f.ground&&f.queue?.k==='jump'&&clock<=f.queue.until&&action(f,t,'jump',smart,vertical))f.queue=null;
 if(f.dash>0&&f.neutral&&f.stun<=0&&['special','light','heavy'].includes(f.queue?.k)){
   const wasGrounded=f.ground;
   f.ground=true;f.dash=0;f.inv=0;
   if(action(f,t,f.queue.k,smart,vertical,f.queue.aim)){
     f.hover=f.move.wind+.11;f.queue=null;
   }
   f.ground=wasGrounded;
 }
 if(!f.dummy&&f.stun<=0&&f.dash<=0){
 if(smart&&off&&f.y>-80){
 if(!dir||f!==p||f.y>0)dir=-Math.sign(f.x);
 if(f.y>15&&f.vy>0&&!f.move)action(f,t,f.jumps?'jump':'special',true,0)
 }
 if(f.link&&f.move?.hit&&f.move.t>=f.move.end-.11&&(['light','jump','dodge','launch','spike'].includes(f.queue?.k)||f.i===13&&f.queue?.k==='special'&&f.specialCD<=0)){
   f.move=null;f.link=0
 }
 if(f.chase&&f.move?.vertical===-1&&f.queue?.k==='jump'&&clock<=f.queue.until){
   f.move=null;
   f.chase=0;
   if(smart)f.vx=clamp((t.x-f.x)*4,-320,320);
 }
 if(!f.move){
 if(dir)f.face=Math.sign(dir);else if(smart&&Math.abs(t.x-f.x)<240)f.face=Math.sign(t.x-f.x)||f.face;
 if(f.queue){
   f.storedCharge=f.queue.charge||0;
   if(clock>f.queue.until||action(f,t,f.queue.k,smart,vertical,f.queue.aim))f.queue=null;
   f.storedCharge=0
 }
 }
 steer(f,dir,dt);
 if(smart&&!dir&&f.ground&&Math.abs(f.x)>arenaEdge()-28&&f.y===0)f.vx=0
 }else if(f.dummy&&f.stun<=0){
 f.vx+=(clamp((114-f.x)*3,-200,200)-f.vx)*dt*10
 }
 if(f.move){
 let m=f.move;m.t+=dt;
 if(f.approach>0){let advance=Math.min(f.approach,dt*900);f.x+=f.face*advance;f.approach-=advance}
 if(m.ultimate){
   ultimateTick(f,m)
 }else if(m.clawGap){
   hexaFlurry(f,m)
 }else if(m.hookGap){
   const age=m.t-m.wind;
   if(!m.secondHook&&age>=m.hookGap){
     m.secondHook=true;m.hit=false
   }
   const beat=age-(m.secondHook?m.hookGap:0);
   if(beat>=0&&beat<.052){
     const first=Math.floor(m.hookPower/2);
     m.power=m.secondHook?m.hookPower-first:first;
     m.strong=!!m.secondHook&&m.hookStrong;
     strike(f,t,m)
   }
 }else if(f.i===12&&!f.toss){
   ballTick(f,m)
 }else if(m.orb){
   if(!m.fired&&m.t>=m.wind)castFlame(f,m);
   if(!m.followed&&m.t>=m.followAt){
     m.followed=true;
     const aim=smart&&(t.x-f.x)*f.face>0?clamp(Math.atan2(t.y-f.y,Math.abs(t.x-f.x)),m.angle-.22,m.angle+.22):m.angle;
     castFlame(f,{...m,angle:aim,power:Math.round(m.power*.5),strong:false})
   }
 }else if(m.signature){
   if(m.t>=m.wind)signatureTick(f,m)
 }else if(m.gun&&m.t>=m.wind&&!m.fired){
   m.fired=true;
   // A limited correction at release compensates for movement during wind-up.
   const dx=(t.x-f.x)*f.face,dy=t.y-f.y;
   if(smart&&dx>0&&Math.hypot(dx,dy)<=m.reach+19&&Math.abs(vertical)<.85){
     m.angle+=clamp(Math.atan2(dy,dx)-m.angle,-.18,.18)
   }
   m.distance=m.reach;
   for(const rival of opponents(f).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))){
     strike(f,rival,m);
     if(m.hit){m.distance=Math.min(m.reach,Math.hypot(rival.x-f.x,rival.y-f.y));break}
   }
   tone(m.signature?98:190,.065);
   spark(f.x+f.face*49*Math.cos(m.angle),f.y-52+49*Math.sin(m.angle),'#ffdf77',6);
   if(m.signature)f.vx=-f.face*170
 }else if(!m.gun&&m.t>=m.wind&&m.t<m.wind+.115)strike(f,t,m);
 if(m.t>=m.end)f.move=null
 }
 let old=f.y;
 if(f.dash<=0&&!f.hover){
   if(vertical>.72&&!f.stun&&f.vy>=0)f.vy=Math.max(655,f.vy);
   f.vy+=dt*(f.vy<0?1640:1850);
   if(!f.stun&&!f.slam&&!f.move?.dive)f.vy=Math.min(f.vy,815)
 }
 f.wallSlide=!f.stun&&!f.dash&&Math.abs(Math.abs(f.x)-arenaEdge())<21&&f.y>0&&f.y<72&&f.x*dir<0&&f.vy>0;
 if(f.wallSlide)f.vy=Math.min(145,f.vy);
 if(f.stun&&Math.hypot(f.vx,f.vy)>340&&Math.floor(clock*60)%2===0){
   fx.push({smoke:true,x:f.x,y:f.y-40,vx:-f.vx*.07,vy:-42,t:.32,color:'#fff'})
 }
 if((f.i===4||f.i===14||f.i===15)&&f.ground&&!f.dash&&!f.move&&Math.abs(f.vx)>92)f.stride=((f.stride||0)+Math.abs(f.vx)*dt/(f.i===14?104:144))%1;
 f.x+=f.vx*dt;f.y+=f.vy*dt;
 if(old>0&&old<68&&Math.abs(f.x)<arenaEdge())f.x=(Math.sign(f.x)||1)*(arenaEdge()+1);
 if(smart&&!f.dummy&&f.stun<=0&&f.y>0&&f.y<57&&Math.abs(f.x)>=arenaEdge()&&Math.abs(f.x)<arenaEdge()+20&&dir*f.x<0){f.x=Math.sign(f.x)*(arenaEdge()-13);f.y=0;f.vy=0}
 let grounded=false;
 for(let [l,r,y] of pads)if(f.x>=l&&f.x<=r&&old<=y&&f.y>=y&&f.vy>=0&&(!y||!f.drop)){
 if(f.slam&&y===0){
   f.slam=0;f.trailTime=0;f.y=0;f.vy=-410;f.stun=.18;
   shake=6;spark(f.x,0,'#ffb233',20);tone(90,.13);
   announce('BOUNCE');
   break
 }
 if(!f.ground&&f.vy>245&&!f.dummy){f.landing=.085;spark(f.x,y,'#fffedb',5)}
 f.y=y;f.vy=0;grounded=true;f.jumps=2;f.air=true;break
 }
 if(f.ground&&!grounded&&f.vy>=0)f.grace=.095;
 f.ground=grounded;
 if(Math.abs(f.x)>arenaEdge()+230||f.y>(mode==='train'?218:277)||f.y< -585){
 spark(clamp(f.x,-arenaEdge()-110,arenaEdge()+110),clamp(f.y,-300,150),'#ffde71',32);tone(70,.32);
 if(mode==='train'&&drill){
   const scored=f===b;start('train');
   announce(scored?'KO  •  AGAIN':'TRY AGAIN',.8);
   return
 }
 knockout(f)
 }
}
function knockout(f){
 const attacker=units[f.lastHitter];
 f.falls++;
 if(attacker&&attacker!==f&&clock-f.hitTime<6)attacker.kos++;
 else f.accidents++;
 const marker={ko:true,x:clamp(f.x,-arenaEdge()-75,arenaEdge()+75),y:clamp(f.y,-270,95),vx:0,vy:0,i:f.i,t:.64};
 fx.push(marker);
 shake=10;freeze=.085;tone(69,.32);
 announce(roster[f.i][0]+'  •  KO',.75);
 if(mode!=='train'&&!infiniteMatch()&&--f.lives<=0){
   f.place=units.filter(u=>!u.out).length;f.out=true;f.move=null;
   const remaining=units.filter(u=>!u.out);
   if(new Set(remaining.map(u=>u.team)).size<=1){
     const winner=remaining[0];
     over=true;finishFight(winner,winner?.team===p.team)
   }
   return
 }
 const fresh=spawn(f.i,f.slot%2?114:-114,f.dummy,f.lives);
 const keep={handle:f.handle,slot:f.slot,team:f.team,remote:f.remote,auto:f.auto,inputX:0,inputY:0,kos:f.kos,falls:f.falls,accidents:f.accidents,dealt:f.dealt,taken:f.taken,landed:f.landed,skin:f.skin,trim:f.trim,energy:f.energy*.6};
 for(const key of Object.keys(f))delete f[key];
 Object.assign(f,fresh,keep,{inv:f.dummy?.18:.9});hits=0;
 if(!f.dummy)Object.assign(f,{returnTime:1.03,dropX:(f.team%2?1:-1)*(teamArena()?((mode==="coop"?f.slot===1||f.slot===2:f.slot>=2)?130:300):(f.slot>=2?62:136)),y:-325,ground:false})
}
function step(dt){
 if(freeze>0){freeze-=dt;return}
 clock+=dt;
 const marks=teamArena()?markRivals():null;
 for(const f of units){
   if(f.out||over)continue;
   const target=marks?.get(f)||closest(f);
   if(target)update(f,target,dt)
 }
 const live=units.filter(f=>!f.out&&!(f.returnTime>.66));
 const high=Math.min(0,...live.map(f=>f.returnTime?-190:f.y)),wide=Math.max(0,...live.map(f=>Math.abs(f.x)));
 const top=Math.max(132-high,-pads[0][2]+24);
 const target=teamArena()?teamCamera(live):Math.min(1.06,(Y-54)/(S*top),W/(2*S*(wide+75)));
 camera+=(target-camera)*Math.min(1,dt*(camera>target?16:4));
 pan+=(clamp(live.reduce((sum,f)=>sum+f.x,0)/Math.max(1,live.length)*.22,-50,50)-pan)*dt*5;
 ageEffects(dt)
}
function ageEffects(dt){
 for(const q of fx){q.x+=q.vx*dt;q.y+=q.vy*dt;if(!q.ko&&!q.smoke&&!q.nova)q.vy+=680*dt;q.t-=dt}
 fx=fx.filter(q=>q.t>0);shake=Math.max(0,shake-dt*48)
}

// A flame keeps its launch direction even when the caster turns or takes a hit.
function castFlame(f,m){
 m.fired=true;
 const speed=m.signature?575:680;
 const dx=f.face*Math.cos(m.angle),dy=Math.sin(m.angle);
 (f.flames??=[]).push({
   x:f.x+dx*26,y:f.y-44+dy*26,vx:dx*speed,vy:dy*speed,
   face:f.face,angle:m.angle,life:(m.reach-26)/speed,
   power:m.power,strong:m.strong,size:m.signature?23+8*m.charged:m.strong?17:12,
   burst:m.signature
 });
 tone(m.signature?115:236,.13)
}
function advanceFlames(f,dt){
 f.flames=f.flames.filter(w=>{
   const travel=Math.min(dt,w.life);
   w.x+=w.vx*travel;w.y+=w.vy*travel;w.life-=travel;
   const targets=opponents(f);
   const distance=t=>Math.hypot(t.x-w.x,t.y-44-w.y);
   const contact=targets.find(t=>(!t.inv||t.parry)&&distance(t)<w.size+19);
   if(!contact&&w.life>0)return true;
   const radius=w.size*2.6;
   const parried=contact?.parry>0;
   if(w.burst)fx.push({nova:true,x:w.x,y:w.y,vx:0,vy:0,t:.2,radius});
   spark(w.x,w.y,'#ac45ff',w.burst?22:8);
   for(const t of targets){
     if(t!==contact&&(!w.burst||distance(t)>radius||parried))continue;
     strike({owner:f,i:f.i,x:t.x,y:t.y,face:w.face,ground:true},t,
       {angle:w.angle,reach:1,gun:true,strong:w.strong,power:w.power});
   }
   return false
 })
}

function bankOffset(n,u){
 return [-37,37,0][n]*Math.max(0,Math.min(u/.6,(1-u)/.4))
}
function ultimateTick(f,m){
 const beats=ultimateBeats[f.i],n=m.pulse+1;
 if(n>=beats.length||m.t<m.wind+beats[n])return;
 m.pulse=n;
 const r=m.reach, last=n===beats.length-1;
 const focus=m.origin+f.face*m.mark;
 if(f.i===0)f.x=last?m.origin:clamp(m.origin+f.face*r,10-arenaEdge(),arenaEdge()-10);
 for(const t of opponents(f)){
   const x=(t.x-m.origin)*f.face,y=t.y-m.baseY;
   // Cast coordinates stay fixed so stepping out of a marked area works.
   const inside=[
     x>=-20&&x<=r&&Math.abs(y)<64,
     Math.hypot(x,y)<r,
     x>=-8&&x<=r&&Math.abs(y)<35+x*.12,
     Math.abs(x-m.mark)<47&&y>=-255&&y<50,
     Math.abs(x)<r&&y>=-92&&y<55,
     x>=-8&&x<=r&&Math.abs(y-Math.tan(m.aim)*x)<41,
     Math.hypot(x,y)<r,
     x>=-18&&x<r&&y>=-105&&y<48,
     x>=-12&&x<=r&&y>=-125&&y<48,
     Math.abs(x-m.mark)<76&&y>=-220&&y<60,
     Math.hypot(x-m.mark,y)<107,
     Math.hypot(x,y)<=r,
     Math.hypot(x,y)<=r,
     Math.hypot(x,y)<=r,
     Math.hypot(x,y)<=r,
     x>=-16&&x<=r&&Math.abs(y)<69
   ][f.i];
   if(!inside)continue;
   const power=Math.round(m.power*(n+1)/beats.length)-Math.round(m.power*n/beats.length);
   strike(f,t,{...m,confirmed:true,last,focus:f.i===10?focus:m.origin,
     gap:last?0:beats[n+1]-beats[n],power});
 }
 tone([365,148,124,69,840,215,533,86,110,285,92,330,66,188,201,340][f.i]+n*23,.13)
}
