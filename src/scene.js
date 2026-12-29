'use strict';
function drawUnit(f){
 if(f.out||f.returnTime>.66)return;
 if(f.returnTime){for(let j=-2;j<=2;j++){const x=f.x+j*11;line(j%2?"#ffffffbf":roster[f.i][1],5,x,f.y-46,x+j*9,f.y-174+j*15)}}
 if(units.length>2){
   c.fillStyle=f.team===p.team?'#61ffde':'#ff7956';c.font='900 15px system-ui';
   c.fillText('P'+(f.slot+1),f.x-10,f.y-95)
 }
 if(f.charge||f.counter||f.energy>=100){
   c.lineWidth=3;c.strokeStyle=f.counter?'#4fffff':'#ffdf50';
   c.beginPath();c.arc(f.x,f.y-46,55,-1.57,-1.57+tau*(f.charge?Math.min(1,f.charge.t/.8):1));c.stroke()
 }
 let a=roster[f.i][1],m=f.move;
 if(f.jumpRing>0){
   c.save();c.globalAlpha=f.jumpRing/.19;
   c.lineWidth=3;c.strokeStyle='#e7ffff';
   c.beginPath();c.ellipse(f.jumpX,f.jumpY,44-f.jumpRing*135,7,0,0,tau);c.stroke();c.restore()
 }
 if(f.trailTime>0){
   const color=f.trail<0?'#25bdff':'#ff5f34';
   for(let j=-1;j<=1;j++){
     let x=f.x+j*20,y=f.y-37;
     poly(color,x-7,y,x+7,y,x,y-f.trail*(j?80:125));
     line('#fff8e9',3,x,y,x,y-f.trail*(j?55:87))
   }
 }
 if(f.toss){
   const w=f.toss;
   c.save();c.translate(w.x,w.y);c.rotate(w.rest?-.21:w.time*22);
   c.scale(.72,.72);c.translate(-51,30);weapon(f.i,a);c.restore()
 }
 if(m&&m.t<m.wind&&f===b)oval("#ff6144",f.x,f.y-122,7);
 if(f.ground&&Math.abs(f.vx)>180){
   for(let j=0;j<4;j++)oval('#fff9',f.x-Math.sign(f.vx)*(30+j*9),f.y-j*2,7-j,5-j);
 }
 if(f.ground)oval('#28143388',f.x,f.y,26,5);
 if(m?.signature){
   if(f.i===15&&m.pulse===0){
     const u=clamp((m.t-m.wind)/.26,0,1);
     c.save();c.translate(m.sx,m.sy-3);c.globalAlpha=1-u;
     for(const [radius,color,width] of [[m.reach,'#5efaff',3],[m.reach*(1-(1-u)**5),'#faffff',6]]){
       c.beginPath();c.ellipse(0,0,radius,radius*.22,0,0,tau);
       c.strokeStyle=color;c.lineWidth=width;c.stroke()
     }
     for(let j=0;j<16;j++){
       const a=j*tau/16,d=m.reach*(.68+.31*u);
       const x=d*Math.cos(a),y=d*.21*Math.sin(a);
       poly(j%2?'#ffde36':'#16efff',x-5,y,x*1.14,y-(j%3+1)*11,x+5,y)
     }
     c.restore()
   }
   if(f.i<11&&![2,7].includes(f.i))specialArt(f,m)
 }else if(m?.ultimate){
   ultimateArt(f,m)
 }else if(m?.gun&&m.fired&&m.t<m.wind+.12){
   c.save();c.translate(f.x,f.y-54);c.scale(f.face,1);c.rotate(m.angle);
   c.globalAlpha=clamp(1-(m.t-m.wind)/.12,0,1);
   for(const y of m.signature?[-8,8]:[m.chain===2?-4:3]){
     const x=Math.max(50,m.distance);
     line('#ff9c2d',m.signature?8:5,38,y,x,0);
     line('#fffcd0',2,38,y,x,0);
     poly('#fff8bc',38,y-2,57,y-11,53,y-2,79,y,53,y+4,57,y+11)
   }
   c.restore();
 }else if(m&&!m.pair&&[5,7,10].includes(f.i)&&!m.gun&&!m.orb&&m.t>=m.wind&&m.t<m.wind+.16){
 c.save();c.translate(f.x,f.y-34);c.scale(f.face,1);c.rotate(m.angle);
 let w=m.vertical?1.18:m.signature?([1,3].includes(f.i)?Math.PI:1.15):.76;
 c.beginPath();c.moveTo(0,0);c.arc(0,0,m.reach,-w,w);c.fillStyle=a+'66';c.fill();
 c.beginPath();c.arc(0,0,m.reach,-w,w);c.lineWidth=m.strong?9:4;c.strokeStyle=a;c.stroke();c.restore()
 }
 fighter(f);
 if(f.i===10){
   for(const w of f.flames||[])blackFire(w.x,w.y,w.size,w.face,w.angle);
   if(m?.orb&&!m.fired)blackFire(f.x-21*f.face,f.y-47,4+12*m.t/m.wind,f.face,0);
 }
 if(f.frozen>0)poly('#90f5ff88',f.x-43,f.y,f.x-39,f.y-70,f.x,f.y-109,f.x+43,f.y-51,f.x+36,f.y);
 if(f.burn>0)for(let j=-2;j<=2;j++)oval('#ff7a1766',f.x+j*12,f.y-32+Math.sin(clock*32+j)*12,9,21);
 if(f.flash>0){
   c.save();c.translate(f.x,f.y-43);c.rotate(clock*4);
   for(let j=0;j<8;j++){c.rotate(Math.PI/4);poly(j%2?'#ffef6a':'#fff',0,-7,j%2?50:74,0,0,7)}
   c.restore()
 }
 if(f.inv>0){c.strokeStyle='#fff9';c.lineWidth=2;c.beginPath();c.arc(f.x,f.y-39,53,0,tau);c.stroke()}
 if(f===p){
 poly('#001839',f.x-12,f.y-123,f.x+12,f.y-123,f.x,f.y-107);
 poly('#65ffce',f.x-8,f.y-121,f.x+8,f.y-121,f.x,f.y-111);
 if(f.hold)box('#ffdf51',f.x-22,f.y-133,44*Math.min(1,f.hold.t/.32),5);
 for(let i=0;i<f.jumps;i++)oval('#14355e',f.x-4+i*8,f.y-105,3)
 }}
function damageColor(percent){
 const hue=Math.round(132*(1-clamp(percent/150,0,1)));
 return 'hsl('+hue+',92%,61%)'
}
function statusCard(){
 const card=document.createElement('div'),icon=document.createElement('canvas');
 icon.width=icon.height=96;
 const label=document.createElement('span'),value=document.createElement('b'),bar=document.createElement('i');
 card.className='fighterStatus';card.append(icon,label,value,bar);
 return {card,icon,label,value,bar}
}
function showStatus(side,f,index){
 const entry=side.entries[index],{card,icon,label,value,bar}=entry;
 const id=f.dummy?'dummy':f.i+'-'+(f.skin||0);
 if(entry.id!==id){
   const pen=icon.getContext('2d');pen.clearRect(0,0,96,96);
   if(f.dummy){
     pen.fillStyle='#e6a25e';pen.fillRect(20,17,56,62);
     pen.fillStyle='#302039';pen.fillRect(20,37,56,12);
     pen.fillStyle='#fff382';pen.fillRect(32,40,7,6);pen.fillRect(56,40,7,6)
   }else{
     const old=c;c=pen;
     if(f.skin)c.filter='hue-rotate('+f.skin+'deg) saturate(1.3)';
     pose(f.i,0,44,143,150);c.filter='none';c=old
   }
   entry.id=id
 }
 const damage=Math.round(f.percent);
 const who=f===p?'YOU':'P'+(f.slot+1);
 const stocks=infiniteMatch()?'∞ '+(f.kos||0)+' KO':mode==='train'?'':'◆'.repeat(clamp(f.lives,0,5));
 const caption=who+' '+stocks;
 const key=caption+'|'+damage+'|'+f.out+'|'+id;
 if(entry.key===key)return;
 entry.key=key;
 label.textContent=caption;
 value.textContent=f.out?'OUT':damage+'%';
 card.classList.toggle('eliminated',!!f.out);
 card.style.setProperty('--damage',damageColor(damage));
 bar.style.width=(f.out?0:Math.max(5,100-damage/1.5))+'%';
 card.setAttribute('aria-label',who+' '+(f.dummy?'Dummy':roster[f.i][0])+' '+value.textContent+' '+stocks)
}
function matchHud(){
 const left=$('left'),right=$('right'),count=units.length===4?2:1;
 if(left.entries?.length!==count){
   for(const side of [left,right]){
     side.entries=Array.from({length:count},statusCard);
     side.replaceChildren();side.append(...side.entries.map(e=>e.card))
   }
   $('hud').classList.toggle('four',count===2);
   window.requestAnimationFrame(applyLayout)
 }
 showStatus(left,p,0);
 let a=1,b=0;
 for(const u of units){
   if(u===p)continue;
   if(u.team===p.team||(mode==='ffa'&&a<2))showStatus(left,u,a++);
   else showStatus(right,u,b++)
 }
}
function atmosphere(t){
 const colors=['#ffaecd','#ffc858','#e6edff','#83feff','#ffffff','#ffb138','#acfff7','#b5ff56'];
 for(let j=0;j<30;j++){
   const x=(j*247+t*18)%W,y=(j*147+t*31)%H;
   c.save();c.globalAlpha=.66;c.translate(x,[5,6].includes(map)?H-y:y);
   if(map===6){c.lineWidth=1;c.strokeStyle=colors[map];c.beginPath();c.arc(0,0,3+j%6,0,tau);c.stroke()}
   else{c.rotate(j+t);oval(colors[map],0,0,map===4?2:5,2)}
   c.restore()
 }
 if(map===3||map===4){
   c.save();c.globalAlpha=.17;
   for(let i=0;i<4;i++){
     const x=(W*(i*.31)+t*22)%W;
     poly(colors[map],x,0,x+35,0,x-W*.25,H,x-W*.37,H)
   }c.restore()
 }
}
function elimination(q){
 c.save();c.translate(q.x,q.y);c.rotate(q.t*4);
 c.globalAlpha=Math.min(1,q.t*2);
 const radius=(.68-q.t)*220+10;
 const color=roster[q.i][1];
 c.save();c.rotate(-q.t*4+Math.atan2(q.y+70,q.x));
 for(const dir of [-1,1])poly(color+"8a",-275,0,-45,dir*16,100,dir*64,195,0);
 line("#fff9cb",7,-170,0,135,0);c.restore();
 c.beginPath();c.arc(0,0,radius*.72,0,tau);c.lineWidth=7;c.strokeStyle=color;c.stroke();
 for(let j=0;j<6+q.i;j++){
   c.rotate(tau/(6+q.i));
   poly(roster[q.i][1],10,0,radius*.56,-13,radius,0,radius*.75,11);
   oval('#fff7ad',radius,0,4)
 }
 c.restore()
}
function render(t){
 c.setTransform(1,0,0,1,0,0);const drift=mode?Math.sin(t*.33)*W*.008:0;
 c.drawImage(bg,(-W*.012+drift)*dpr,-H*.012*dpr,W*1.024*dpr,H*1.024*dpr);c.scale(dpr,dpr);
 atmosphere(t);
 if(!mode){if(typeof heroFrame==="function")heroFrame(t);return}
 c.save();
 let zoom=S*camera*(ending?1.06:1);
 c.translate(X-pan*zoom+shake*Math.sin(t*200),Y);c.scale(zoom,zoom);
 stage();for(const unit of units)drawUnit(unit);
 for(let q of fx)if(q.nova)nova(q);else if(q.ko)elimination(q);else if(q.smoke)oval("#fff8",q.x,q.y,4+(.32-q.t)*27);else line(q.color,3,q.x,q.y,q.x-q.vx*.032,q.y-q.vy*.032);
 c.restore();
 const labelMove=intro>0?stageLabel()+'   •   '+units.map(u=>u.handle||roster[u.i][0]).join(' / '):clock<noticeEnd?notice:'';
 if($('callout').textContent!==labelMove)$('callout').textContent=labelMove;
 matchHud();
 const energy=Math.floor(p.energy);
 const aim=p.charge?.aim;
 $('special').classList.toggle('aiming',aim!=null);
 const skill=aim!=null?['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(aim*4/Math.PI)+8)%8]:energy>=100?'ULT':p.charge?'Charge':'Special';
 if($('special').textContent!==skill)$('special').textContent=skill;
 $('special').style.setProperty('--energy',energy+'%');
 let label=(clock-p.hitAt<.87?hits+' HIT   +'+damage+'%   •   ':'')+(b.dummy?'Best '+record+'   •   ':'')+(p.toss?'Unarmed':assist?'Assist ON':'Manual');
 label+=' · '+energy+'% power';if($('readout').textContent!==label)$('readout').textContent=label;
 $('dodge').style.opacity=p.cool?'.48':'1';$('special').style.opacity=(p.ground?p.specialCD:!p.air)?'.48':'1';
 const home=stickHome();
 let r=home.r,x=stick?.x??home.x,y=stick?.y??home.y;
 if(editing)return;
 oval('#21173466',x,y,r);c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle='#fff8';c.lineWidth=2;c.stroke();oval('#fff9',x+ax*r*.65,y+ay*r*.65,r*.42)
}
let last=0,acc=0;
function frame(now){
 acc+=Math.min(.06,(now-last)/1000);last=now;
 while(acc>=1/120){
   const dt=1/120;
   if(mode&&!paused){
     if(ending>0){
       ending-=dt;clock+=dt*.23;ageEffects(dt*.35);
       if(ending<=0){ending=0;result()}
     }else if(intro>0){
       intro=Math.max(0,intro-dt);
       for(const u of units)u.entrance=intro
     }else if(!connected||window.bbHosting)step(dt);
   }
   acc-=dt
 }
 render(now/1000);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

function specialArt(f,m){
 const t=m.t-m.wind;
 if(t<0)return;
 const r=m.reach,u=t/(m.end-m.wind),turn=t*tau*3;
 c.save();c.translate(f.x,f.y-44);c.scale(f.face,1);
 c.lineCap='round';c.globalAlpha=Math.min(1,(1-u)*6);
 const arc=(x,y,r,a,b,w,color)=>{
   c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 };
 if(m.aimed&&![5,10].includes(f.i)){
   c.rotate(m.angle);
   if([1,3,4,6,9].includes(f.i)){c.translate(r*.48,0);c.scale(.58,.78)}
 }
 if(f.i===0){
   if(m.aimed){
     for(let j=-2;j<=2;j++)line(j?'#ff5727':'#ffe78b',9,10,j*7,r*.65,j*18,r,0);
     c.restore();return
   }
   if(m.start==null){c.restore();return}
   const x=(m.start-f.x)*f.face;
   for(let j=0;j<8;j++){
     const y=14*Math.sin(t*19+j);
     poly(j%2?'#ff491bdb':'#ffbf19bb',x-36,y,38,y-20,83,y-82+j*13,15,y+20)
   }
   line('#fff9ba',6,x-18,25,45,-34)
 }else if(f.i===1){
   oval('#280f5680',0,0,r,r*.55);
   oval("#fff3ae",0,-54,36);oval("#39196a",13,-61,34);
   for(let j=0;j<5;j++){
     const a=turn+j*1.26;
     arc(0,0,r*(.48+.12*j),a,a+2,9,'#b488ff');
     arc(0,0,r*(.47+.12*j),a,a+1.6,3,'#fff6ff')
   }
 }else if(f.i===3){
   for(const sign of [-1,1]){
     const x=sign*r*Math.min(1,t*8);
     line('#446eff',11,x,-151,x-28,-89,x+9,-101,x-8,33);
     line('#ffffe8',4,x,-151,x-28,-89,x+9,-101,x-8,33);
     line('#ffe368',7,0,32,x*.4,41,x*.6,28,x,38)
   }
 }else if(f.i===4){
   for(let j=-5;j<=5;j++){
     const x=r*j/5,h=45+Math.sin(j*32+t*8)*29;
     poly('#3887dcbe',x-19,43,x,-h,x+20,43);
     poly('#b9ffffef',x-13,37,x,-h,x+4,21)
   }
 }else if(f.i===5){
   c.rotate(m.angle);
   const y=bankOffset(m.pulse,.6);
   line('#e76b29',7,38,-4,r*.6,y,r,0);
   line('#fffbc1',3,38,-4,r*.6,y,r,0);
   oval('#ffeb85',r*.6,y,8);
   for(const s of [-1,1])line('#ffc041',2,37,-5,r,s*37)
 }else if(f.i===6){
   c.scale(1,.56);
   for(let j=0;j<2;j++){
     const a=turn+j*Math.PI;
     arc(0,0,r-9,a-2.8,a,21,'#813fe2b0');
     arc(0,0,r-4,a-2.2,a,5,'#caff87');
     c.save();c.rotate(a);c.translate(r-18,0);c.rotate(1.4);
     c.scale(1.3,1.3);dagger('#9851fe');c.restore()
   }
 }else if(f.i===10){
   c.rotate(m.angle);
   const width=(14+9*m.charged)*(1+.15*Math.sin(t*43));
   for(const [color,k] of [["#bd50ff88",1.7],["#ffadff",1.1],["#0b031e",1]]){
     poly(color,20,-7*k,r,-width*k,r,width*k,20,7*k);oval(color,r,0,width*k)
   }
   for(let j=0;j<14;j++){const x=36+(j*47+t*890)%(r-42);oval(j%2?"#be60ff":"white",x,Math.sin(x*.06+t*60)*width,8,2)}
 }else if(f.i===8){
   for(let j=0;j<4;j++){
     arc(r*.32,-28,r*.69-j*14,-1.15+u,1.45+u,11-j*2,j%2?'#d1ffff':'#0ad1c5');
   }
   for(let j=0;j<13;j++){const v=j/12;oval(j%2?"#bdffff":"#0dd3d3",r*v,38-95*v*v,15,8+Math.sin(v*7+clock*21)*4)}
   line('#fff5af',5,5,24,r,-71)
 }else{
   for(let j=0;j<17;j++){
     const z=j/16,w=26+r*.8*z,y=43-z*202;
     c.save();c.translate(14*Math.sin(j*.28+clock*15),y);c.scale(1,.22);
     const a=turn+j*.5;
     arc(0,0,w,a,a+5.7,23,j%2?'#c77a24cf':'#f8be55dc');
     arc(0,0,w,a,a+3,8,'#fff4c3');c.restore();
     oval('#ffe193',Math.cos(a)*w,y+Math.sin(a)*12,5,3)
   }
 }
 c.restore()
}

// Coordinates are local to the attack pose, after facing and movement transforms.
function mouthFire(f,m){
 const hot=f.i===7, x=hot?19:23, y=hot?-54:-53;
 const t=m.t-m.wind;
 const strength=clamp((m.end-m.t)/.1,0,1);
 const length=(m.reach-x)*(.24+.76*clamp(t/.074,0,1));
 c.save();c.translate(x,y);
 oval('#400c17',0,0,7,4.4);oval('#ff9841',1,0,5,2.6);
 c.rotate(m.ultimate?0:m.angle);c.globalAlpha=strength;
 const palette=m.ultimate?["#086de0","#20cfef","#8bfff2","#fff1a3","#fff"]:hot?['#bf210c','#f94d08','#ff9811','#ffe633','#fffde4']:['#cc2415','#ff6610','#ffbc19','#ffec81','#ffffff'];
 for(let j=0;j<5;j++){
   const points=[],len=length*(1-j*.103);
   for(let side of [-1,1]){
     for(let k=0;k<=28;k++){
       const u=side<0?k/28:1-k/28;
       const ripple=Math.sin(u*25-t*39+j+side)+.6*Math.sin(u*48-t*52+side);
       const radius=(3.8+u*(hot?52:38))*(1-j*.17)*(1+.21*ripple);
       const tip=1-Math.pow(u,9);
       points.push(u*len,side*radius*tip+u*(Math.sin(u*12-t*34)*6-5))
     }
   }
   poly(palette[j],...points)
 }
 for(let j=0;j<25;j++){
   const u=(t*2.9+j*.381)%1;
   oval(palette[j%5],u*length,Math.sin(j*63+u*4)*u*(hot?58:43)-6*u,2+j%6,1+j%3)
 }
 c.restore()
}
function blackFire(x,y,r,face,angle){
 c.save();c.translate(x,y);c.scale(face,1);c.rotate(angle);c.scale(r/15,r/15);
 c.shadowColor='#b23eff';c.shadowBlur=10;
 for(let j=-2;j<=2;j++){
   const tail=-39-13*Math.sin(clock*28+j*3)-9*Math.cos(j);
   poly('#b050ff',1,j*5-6,-21,j*6-2,tail,j*7+Math.cos(j+clock*21)*6,-17,j*6+4,1,j*5+5);
   poly('#090318',2,j*5-4,tail*.86,j*7,-12,j*6+4,2,j*5+4)
 }
 oval('#e486ff',0,0,16);oval('#05020c',-1,0,15);
 c.shadowBlur=0;c.beginPath();c.arc(0,0,12,clock*9,clock*9+1.6);c.lineWidth=1.8;c.strokeStyle='#9248ef';c.stroke();
 c.restore()
}
function nova(q){
 c.save();c.globalAlpha=clamp(q.t*5,0,1);
 const r=q.radius*(1-q.t*4);
 oval('#160624bb',q.x,q.y,r);
 c.beginPath();c.arc(q.x,q.y,r,0,tau);c.strokeStyle='#de88ff';c.lineWidth=4;c.stroke();c.restore()
}

function ultimateArt(f,m){
 const i=f.i, r=m.reach, t=m.t-m.wind, n=m.pulse;
 const age=n<0?0:t-ultimateBeats[i][n];
 const progress=clamp(m.t/m.wind,0,1);
 const flash=clamp(1-age/.19,0,1);
 const a=roster[i][1],white='#fffce0', gold='#ffbb36';
 c.save();c.translate(m.origin,m.baseY-44);c.scale(f.face,1);
 c.lineCap='round';c.globalAlpha=clamp((m.end-m.t)/.18,0,1);
 function ring(x,y,w,h,color,thick){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.strokeStyle=color;c.lineWidth=thick;c.stroke()
 }
 // Telegraph the impact area during wind-up.
 if(n<0){
   const x=[3,9,10].includes(i)?m.mark:0;
   const width=i===3?47:i===9?76:i===10?107:31;
   ring(x,40,width,8,a,3);
   ring(x,40,width*(1-progress),8*(1-progress),white,2);
   for(let j=0;j<6;j++){
     const angle=j*tau/6+t*9;
     oval(a,x+Math.cos(angle)*width*(1-progress),Math.sin(angle)*44*(1-progress),4)
   }
 }else if(i===0){
   const x=f.face*(f.x-m.origin);
   for(let j=0;j<4;j++){
     c.save();c.translate((x+(n?1:-1)*j*r/4),0);c.scale(n?-1:1,1);
     c.globalAlpha*=flash*(.65-j*.12);pose(0,2,0,44,97);c.restore()
   }
   for(const sign of [-1,1]){
     if(sign===1&&!n)continue;
     const y=sign*52;
     poly('#f43517bb',-14,y,r*.42,-19,r+27,-y,r*.55,19);
     line(gold,7+flash*8,0,y,r,-y);line(white,4,0,y,r,-y)
   }
 }else if(i===1){
   const w=n===2?35+flash*60:32+n*15;
   oval('#42126788',0,0,r);oval('#ffc2ff',0,-23,w);oval('#1a0837',9,-30,w);
   for(let j=0;j<9;j++){
     c.rotate(tau/9);
     const d=r*(1-(t*3+j*.33)%1);
     poly('#c47bffb8',d,0,d+35,-12,d+19,0,d+32,9)
   }
 }else if(i===2){
   for(let j=0;j<4;j++)ring(32+j*47,0,6+j*2,12+j*9,'#baffff',3)
 }else if(i===3){
   c.translate(m.mark,0);
   oval('#479bff99',0,-83,46,149);
   for(let j=-1;j<=1;j++){
     const d=j*30;
     const path=[d,-245,d+18,-160,d-13,-128,d+10,-133,d-9,-54,d+7,-60,0,40];
     line('#4584ff',8+flash*10,...path);line(white,3+flash*4,...path)
   }
   ring(0,40,67-flash*41,10,gold,7)
 }else if(i===4){
   for(let j=-5;j<=5;j++){
     const x=j*r/5,h=89+Math.cos(j*2)*29;
     c.save();c.translate(x,43);
     if(n){c.translate(j*(1-flash)*11,-(1-flash)*90);c.rotate(j*(1-flash))}
     poly('#228affbd',-18,0,-16,-h*.6,0,-h,16,-h*.6,18,0);
     poly('#caffffea',-13,-h*.62,0,-h,1,-15);c.restore()
   }
 }else if(i===5){
   c.transform(1,Math.tan(m.aim),0,1,0,0);
   for(let j=0;j<5;j++){
     const x=60+j*42,y=j%2?-25:23;
     ring(x,y,9,9,'#ffbc4b',2);line(white,1,x-14,y,x+14,y)
   }
   const y=n%2?-27:25;
   line('#ff7042',4+flash*7,39,-6,r*.54,y,r,0);
   line(white,3,39,-6,r*.54,y,r,0);
   poly(gold,40,-5,60,-24,56,-10,86,-6,56,-2,62,12)
 }else if(i===6){
   const radius=r*(.93-.2*n);
   ring(0,0,radius,radius,'#b570ff99',5);
   c.rotate(t*5);
   for(let j=0;j<10;j++){
     c.rotate(tau/10);c.save();c.translate(radius,0);c.rotate(Math.PI);
     c.scale(.84,.84);dagger('#9cffca');c.restore()
   }
 }else if(i===7){
   for(let j=-2;j<=2;j++)line(j%2?"#36dfff":white,3,12,j*8,r*.68,j*9,r,n?-105+j*7:j*10);
   ring(r*.75,n?-55:0,14+flash*18,40,white,4)
 }else if(i===8){
   for(let j=0;j<3;j++){
     const x=27+j*68,y=34-clamp((j*.18-t)*890,0,205);
     if(j>n){line('#fffbc555',3,x+45,y-86,x,y);oval(ink,x,y,16);oval('#9daecc',x-4,y-7,5)}
     else{
       const h=clamp(1-(t-j*.18)/.31,0,1);
       ring(x,34,41-24*h,9,'#9affff',4);
       for(let k=-2;k<=2;k++)line(k%2?'#33c9fe':white,6,x,34,x+k*17,34-h*(137-15*k*k))
     }
   }
 }else if(i===9){
   c.translate(m.mark,0);
   for(let j=0;j<18;j++){
     const y=40-j*12,w=54+14*Math.cos(j*.42+t*16);
     ring(0,y,w,12,j%2?'#d68424ba':'#ffdb79d9',13);
     oval(white,Math.sin(t*21+j*.4)*w,y,5,3)
   }
   oval(gold,0,-174,31);oval(white,0,-174,21)
 }else if(i===10){
   c.translate(m.mark,0);
   const radius=n?108-flash*32:34+age*70;
   oval('#10051dec',0,0,radius);ring(0,0,radius,radius,'#bc61ff',6);
   c.rotate(t*7);
   for(let j=0;j<7;j++){
     c.rotate(tau/7);blackFire(n?radius:102-age*172,0,10,1,1.7)
   }
 }else if(i===11){
   for(let j=0;j<13;j++){
     const y=35-j*13,w=40+j*8,phase=t*17+j*.62;
     ring(Math.sin(phase)*12,y,w,10,j%2?'#45ff98':'#cbff87',3);
     oval(white,Math.cos(phase)*w,y+Math.sin(phase)*10,6,3)
   }
 }else if(i===15){
   for(let j=0;j<3;j++){
     c.beginPath();c.arc(0,0,r-j*10,-.55,.55);
     c.lineWidth=3+flash*5;c.strokeStyle=j===1?'#fff2ad':a;c.stroke()
   }
 }else if(i===14){
   ring(0,0,r,r*.46,"#ed215644",6);
   for(let j=0;j<4;j++){
     const angle=t*3.8+j*tau/4;
     line("#ff356f99",3,Math.cos(angle)*r,Math.sin(angle)*r*.46,0,0)
   }
   ring(0,0,Math.max(3,r*flash),Math.max(2,r*.46*flash),white,3*flash+.1)
 }else if(i===13){
   for(let j=0;j<5;j++){
     const u=(t*2+j/5)%1;
     ring(0,37-124*u,r*(1-u*.72),13,j%2?a:white,2+flash*3)
   }
 }else if(i===12){
   for(let j=-2;j<=2;j++)chain(j*76,43,j*63,-48-12*Math.cos(j),4);
   const y=n?10:-165+130*Math.pow(clamp(age/.38,0,1),3);
   chain(0,-260,0,y);wreckBall(0,y,60,t*5);
   if(n)ring(0,38,r,24,'#ff8445',8*flash)

 }
 c.restore()
}
