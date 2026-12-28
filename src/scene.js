'use strict';
function drawUnit(f){
 if(f.out)return;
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
   if(![2,7,10].includes(f.i))specialArt(f,m)
 }else if(m?.ultimate){
   c.save();c.translate(f.x,f.y-43);c.rotate(clock*4);
   const radius=m.reach*Math.min(1,m.t/.21);
   for(let j=0;j<8;j++){c.rotate(tau/8);poly(a+'ab',0,0,radius*.6,-12,radius,0,radius*.6,12)}
   c.beginPath();c.arc(0,0,radius,0,tau);c.lineWidth=6;c.strokeStyle='#fff7ab';c.stroke();c.restore()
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
 }else if(m&&[5,7,10].includes(f.i)&&!m.gun&&!m.orb&&m.t>=m.wind&&m.t<m.wind+.16){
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
function ui(el,f){
 let name=f.dummy?'DUMMY':roster[f.i][0],html='<span>'+name+(mode!=='train'?'<br>'+'◆'.repeat(Math.max(0,f.lives)):'')+'</span><b style="color:'+(f.percent>=80?'#ff866c':'#fff')+'">'+f.percent+'%</b>';
 if(el.last!==html){el.innerHTML=html;el.last=html}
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
 if(!mode)return;
 c.save();
 let zoom=S*camera*(ending?1.06:1);
 c.translate(X-pan*zoom+shake*Math.sin(t*200),Y);c.scale(zoom,zoom);
 stage();for(const unit of units)drawUnit(unit);
 for(let q of fx)if(q.nova)nova(q);else if(q.ko)elimination(q);else if(q.smoke)oval("#fff8",q.x,q.y,4+(.32-q.t)*27);else line(q.color,3,q.x,q.y,q.x-q.vx*.032,q.y-q.vy*.032);
 c.restore();
 const labelMove=intro>0?stageLabel()+'   •   '+units.map(u=>roster[u.i][0]).join(' / '):clock<noticeEnd?notice:'';
 if($('callout').textContent!==labelMove)$('callout').textContent=labelMove;
 ui($('left'),p);ui($('right'),b);
 if(units.length>2)$('extraStats').textContent=units.slice(2).map(u=>'P'+(u.slot+1)+' '+roster[u.i][0]+' '+(u.out?'OUT':u.percent+'% ×'+u.lives)).join('    ');
 const energy=Math.floor(p.energy);
 const skill=energy>=100?'ULT':p.charge?'Charge':'Special';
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
     }else if(!connected)step(dt);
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
 if(f.i===0){
   const x=(m.start-f.x)*f.face;
   for(let j=0;j<8;j++){
     const y=14*Math.sin(t*19+j);
     poly(j%2?'#ff491bdb':'#ffbf19bb',x-36,y,38,y-20,83,y-82+j*13,15,y+20)
   }
   line('#fff9ba',6,x-18,25,45,-34)
 }else if(f.i===1){
   oval('#280f5680',0,0,r,r*.55);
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
   const y=[-51,46,-18][m.pulse]||0;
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
 }else if(f.i===8){
   for(let j=0;j<4;j++){
     arc(r*.32,-28,r*.69-j*14,-1.15+u,1.45+u,11-j*2,j%2?'#d1ffff':'#0ad1c5');
   }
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
 c.rotate(m.angle);c.globalAlpha=strength;
 const palette=hot?['#bf210c','#f94d08','#ff9811','#ffe633','#fffde4']:['#cc2415','#ff6610','#ffbc19','#ffec81','#ffffff'];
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
