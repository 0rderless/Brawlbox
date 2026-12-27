'use strict';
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
 const scale=f===b?tactics[difficulty].speed:1;
 const target=dir*(f.ground?360:344)*scale*(f.hold?.6:f.move?.55:1);
 const reverse=dir*f.vx<0;
 const accel=f.ground?(reverse?5500:4100):reverse?3750:dir?2480:740;
 if(f.dashCarry&&!reverse&&!f.ground&&Math.abs(f.vx)>344)return;
 f.vx+=clamp(target-f.vx,-accel*dt,accel*dt)
}
function cpu(f,t){
 const skill=tactics[difficulty],dx=t.x-f.x,dy=t.y-f.y;
 const range=roster[f.i][4],distance=Math.abs(dx);
 const dir=distance>range*.71?Math.sign(dx):0;
 if(Math.abs(f.x)>360)return -Math.sign(f.x);
 if(f.chase&&difficulty>=3&&f.move?.vertical===-1){
   f.queue={k:'jump',until:clock+.2};
   f.think=.17
 }
 if(f.think>0||f.move||f.stun||f.dash)return dir;
 f.think=skill.delay*(.75+Math.random()*.55);
 f.face=Math.sign(dx)||f.face;
 if(t.move&&!f.cool&&distance<155&&Math.random()<skill.dodge){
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
function action(f,t,k,smart,vertical){
 if(f.stun>0||f.move)return false;
 if(f.dash>0){
   if(k!=='jump'||!f.ground||f.dash>.13)return false;
   f.dash=0;f.inv=0;f.dashCarry=.14;f.vx*=.84
 }
 if(f.i===5&&k==='throw')k='special';
 let dx=t.x-f.x,dy=t.y-f.y,dist=Math.hypot(dx,dy);
 if(k==='throw'){
   if(f.toss)return false;
   if(smart&&dist<480)f.face=Math.sign(dx)||f.face;
   f.toss={x:f.x,y:f.y-52,vx:f.face*790,vy:smart&&dist<480?clamp(dy*2-105,-370,230):vertical*320-120,time:0};
   tone(510);
 }else if(k==='jump'){
 if(f.ground||f.grace>0)jump(f);
 else if(Math.abs(Math.abs(f.x)-360)<24&&f.y>0&&f.y<82&&!f.wallLock){f.vx=Math.sign(f.x)*290;f.wallLock=.23;f.jumps=Math.max(1,f.jumps);jump(f,'wall')}
 else if(f.jumps){f.jumps--;jump(f,'air')}
 else return false;
 }else if(k==='dodge'){
 if(f.cool>0)return false;
 f.cool=.8;
 f.dash=.16;
 f.inv=.22;
 f.neutral=!f.ground&&!f.axis&&Math.abs(vertical)<.2;
 f.vx=f.neutral?0:f.face*(Math.abs(vertical)>.6&&!f.ground?290:620);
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
     strong:true,wind:f===p?.085:.22,t:0,end:up?.37:.43};
   tone(up?590:210);
 }else{
 f.approach=0;let heavy=k==='heavy',special=k==='special',dive=special&&!f.ground&&vertical>.62,recover=special&&!f.ground&&!dive;
 if(dive)f.vy=860;
 if(recover&&!f.air)return false;
 if(special&&f.specialCD>0&&!recover&&!dive)return false;
 let [,a,,,reach,power,duration]=roster[f.i];
 if(f.toss){reach=54;power=6;duration=.22}
 const signature=special&&!recover&&!dive&&!f.toss;
 if(smart&&dist<(f.i===5?385:275))f.face=Math.sign(dx)||f.face;
 let angle=smart&&dist<(f.i===5?385:245)?Math.atan2(dy,Math.abs(dx)):vertical*.97;
 if(dive)angle=1.44;
 else if(recover){f.air=false;f.vy=-660;f.vx=(smart&&Math.abs(f.x)>320?-Math.sign(f.x):f.face)*340;angle=-1.1}
 else if(signature){f.specialCD=1.2;reach+=[58,68,78,53,70,108][f.i];if(f.i!==5)angle*=.55}
 if(!dive&&smart&&Math.abs(dx)<reach+67&&Math.abs(dx)>reach-10&&Math.abs(dy)<70&&!recover)f.approach=Math.min(48,Math.abs(dx)-reach+12);
 let chain=k==='light'&&clock-f.last<.75?(f.chain%3)+1:k==='light'?1:0;
 f.chain=chain;f.last=clock;
 const wind=(heavy?.14:special?.09:.055)+(f===b?tactics[difficulty].wind:0);
 if(!smart&&vertical<-.6)angle=-1.33;
 if(!f.ground&&vertical>.62&&!recover)angle=1.35;
 f.move={gun:f.i===5&&!dive&&!recover,chain,signature,dive,angle,reach:reach+(heavy?25:0),power:Math.round(power*(heavy?2:special?1.55:chain===3?1.35:1)),end:Math.max(duration,wind+.12)+(heavy?.21:special?.18:0),wind,t:0,strong:heavy||special||chain===3,special};
 tone(heavy?160:320)
 }
 return true
}
function strike(f,t,m){
 let dx=(t.x-f.x)*f.face,dy=t.y-f.y;
 let sweep=m.signature&&f.i===1,quake=m.signature&&f.i===3;
 if(sweep||quake)dx=Math.abs(dx);
 let along=dx*Math.cos(m.angle)+dy*Math.sin(m.angle),side=Math.abs(dy*Math.cos(m.angle)-dx*Math.sin(m.angle));
 if(m.hit||t.inv>0)return;
 if(m.vertical){
   const height=dy*m.vertical;
   if(dx< -25||dx>m.reach+12||height< -36||height>m.reach+42)return;
 }else if(along< -22||along>m.reach+19||side>(m.gun?38:m.special?80:47))return;
 m.hit=true;t.percent+=m.power;t.move=null;t.hover=0;t.hold=null;t.stun=m.strong?.32:.21;t.flash=.105;
 let v=m.strong?355+t.percent*5.6:105+t.percent*1.65;
 t.vx=f.face*v*Math.cos(m.angle*.64);
 if(sweep)t.vx=-Math.sign(t.x-f.x)*Math.min(230,v*.5);
 if(quake)t.vx=Math.sign(t.x-f.x)*v*.55;
 if(m.signature&&f.i===5)t.vx*=1.27;
 if(m.signature&&f.i===2)t.vx*=1.2;t.vy=m.strong?-v*.65:Math.min(-110,Math.sin(m.angle)*v-110);if(quake)t.vy=-v;
 if(m.signature&&f.i===4){t.stun=.44;spark(t.x,t.y-55,'#b8faff',20)}
 if(m.signature&&f.i===0&&f.ground){
   const dest=clamp(t.x+f.face*35,-352,352);
   for(let k=0;k<8;k++)spark(f.x+(dest-f.x)*k/8,f.y-40,'#ff9445',3);
   f.x=dest;
 }
 if(m.dive||m.angle>1.2)t.vy=t.ground?-420:Math.max(v,500);
 if(m.angle< -1.15)t.vy=-Math.max(v,335);
 if(m.vertical){
   t.waiting=false;
   t.trail=m.vertical;
   t.trailTime=.34;
   t.stun=.34;
   if(m.vertical<0){
     t.vx=f.face*58;
     t.vy=-Math.min(1700,585+t.percent*5.2);
     f.chase=.32;
     announce('LAUNCH ↑');
   }else{
     t.vx=f.face*75;
     t.vy=755+t.percent*3;
     t.drop=.29;
     t.slam=.4;
     announce('SPIKE ↓');
   }
 }
 t.ground=false;
 spark(t.x,t.y-36,roster[f.i][1],18);spark(t.x,t.y-36,'#fffacb');shake=m.strong?7:3;freeze=m.strong?.064:.032;tone(m.strong?93:144,.16);
 if(f===p||f.owner===p){hits=clock-(p.hitAt??-10)<.87?hits+1:1;p.hitAt=clock;best=Math.max(best,hits);damage=m.power;
   if(b.dummy&&hits>record){
     record=hits;
     try{localStorage.brawlBest=record}catch{}
   }}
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
 if(w.time>3.2||Math.abs(w.x)>550||w.y>215||(w.rest&&Math.hypot(w.x-f.x,w.y-f.y)<60)){
   f.toss=null;tone(690);spark(f.x,f.y-38,roster[f.i][1],6)
 }
}
function update(f,t,dt){
 if(f.waiting)return;
 projectile(f,t,dt);
 const smart=f!==p||assist,off=Math.abs(f.x)>360;
 for(let k of ['stun','inv','cool','dash','drop','grace','flash','think','specialCD','hover','chase','trailTime','slam','jumpRing','wallLock','dashCarry'])f[k]=Math.max(0,(f[k]||0)-dt);
 let dir=0,vertical=0;
 if(f===p){
 dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))||(Math.abs(ax)>.16?ax:0);
 vertical=keys.has('ArrowDown')||keys.has('KeyS')?1:keys.has('ArrowUp')||keys.has('KeyW')?-1:ay;
 if(vertical>.7)f.drop=.16;
 if(f.hold){f.hold.t+=dt;if(f.hold.t>.62&&!f.hold.swipe)release('attack')}
 }else if(!f.dummy)dir=cpu(f,t);
  f.axis=dir;
 // A stationary aerial dodge can be spent on a grounded attack.
 if(f.dash>0&&f.ground&&f.queue?.k==='jump'&&clock<=f.queue.until&&action(f,t,'jump',smart,vertical))f.queue=null;
 if(f.dash>0&&f.neutral&&f.stun<=0&&['special','light','heavy'].includes(f.queue?.k)){
   const wasGrounded=f.ground;
   f.ground=true;f.dash=0;f.inv=0;
   if(action(f,t,f.queue.k,smart,vertical)){
     f.hover=f.move.wind+.11;f.queue=null;
   }
   f.ground=wasGrounded;
 }
 if(!f.dummy&&f.stun<=0&&f.dash<=0){
 if(smart&&off&&f.y>-80){
 if(!dir||f!==p||f.y>0)dir=-Math.sign(f.x);
 if(f.y>15&&f.vy>0&&!f.move)action(f,t,f.jumps?'jump':'special',true,0)
 }
 if(f.chase&&f.move?.vertical===-1&&f.queue?.k==='jump'&&clock<=f.queue.until){
   f.move=null;
   f.chase=0;
   if(smart)f.vx=clamp((t.x-f.x)*4,-320,320);
 }
 if(!f.move){
 if(dir)f.face=Math.sign(dir);else if(smart&&Math.abs(t.x-f.x)<240)f.face=Math.sign(t.x-f.x)||f.face;
 if(f.queue&&(clock>f.queue.until||action(f,t,f.queue.k,smart,vertical)))f.queue=null
 }
 steer(f,dir,dt);
 if(smart&&!dir&&f.ground&&Math.abs(f.x)>332&&f.y===0)f.vx=0
 }else if(f.dummy&&f.stun<=0){
 f.vx+=(clamp((114-f.x)*3,-200,200)-f.vx)*dt*10
 }
 if(f.move){
 let m=f.move;m.t+=dt;
 if(f.approach>0){let advance=Math.min(f.approach,dt*900);f.x+=f.face*advance;f.approach-=advance}
 if(m.gun&&m.t>=m.wind&&!m.fired){
   m.fired=true;
   strike(f,t,m);
   m.distance=m.hit?Math.min(m.reach,Math.hypot(t.x-f.x,t.y-f.y)):m.reach;
   tone(m.signature?98:190,.065);
   spark(f.x+f.face*49,f.y-52,'#ffdf77',6);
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
 f.x+=f.vx*dt;f.y+=f.vy*dt;
 if(old>0&&old<68&&Math.abs(f.x)<360)f.x=(Math.sign(f.x)||1)*361;
 if(smart&&!f.dummy&&f.stun<=0&&f.y>0&&f.y<57&&Math.abs(f.x)>=360&&Math.abs(f.x)<380&&dir*f.x<0){f.x=Math.sign(f.x)*347;f.y=0;f.vy=0}
 let grounded=false;
 for(let [l,r,y] of pads)if(f.x>=l&&f.x<=r&&old<=y&&f.y>=y&&f.vy>=0&&(!y||!f.drop)){
 if(f.slam&&y===0){
   f.slam=0;f.trailTime=0;f.y=0;f.vy=-410;f.stun=.18;
   shake=6;spark(f.x,0,'#ffb233',20);tone(90,.13);
   announce('BOUNCE');
   break
 }
 f.y=y;f.vy=0;grounded=true;f.jumps=2;f.air=true;break
 }
 if(f.ground&&!grounded&&f.vy>=0)f.grace=.095;
 f.ground=grounded;
 if(Math.abs(f.x)>550||f.y>218||f.y< -535){
 spark(clamp(f.x,-470,470),clamp(f.y,-300,150),'#ffde71',32);tone(70,.32);
 if(mode==='train'&&drill){
   const scored=f===b;start('train');
   announce(scored?'KO  •  AGAIN':'TRY AGAIN',.8);
   return
 }
 if(mode==='duel'&&--f.lives<=0){over=true;panel(f===p?'Defeat':'Victory');return}
 let fresh=spawn(f.i,f===p?-114:114,f.dummy,f.lives);Object.assign(f,fresh,{jumpRing:0,dashCarry:0,wallLock:0,slam:0,trailTime:0,hover:0,chase:0,toss:null,move:null,queue:null,hold:null,inv:f.dummy?.18:.9,specialCD:0,hitAt:-10});hits=0
 }
}
function step(dt){
 if(freeze>0){freeze-=dt;return}
 clock+=dt;update(p,b,dt);if(!paused)update(b,p,dt);
 // Ease framing to follow aerial fights and distant knockback.
 let high=Math.min(p.y,b.y),wide=Math.max(Math.abs(p.x),Math.abs(b.x));
 const top=Math.max(132-high,-pads[0][2]+24);
 const target=Math.min(1.06,(Y-54)/(S*top),W/(2*S*(wide+75)));
 camera+=(target-camera)*Math.min(1,dt*(camera>target?16:4));
 for(let q of fx){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=680*dt;q.t-=dt}
 fx=fx.filter(q=>q.t>0);shake=Math.max(0,shake-dt*48)
}
