'use strict';
function drawUnit(f){
 let a=roster[f.i][1],m=f.move;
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
 if(m&&m.t>=m.wind&&m.t<m.wind+.16){
 c.save();c.translate(f.x,f.y-34);c.scale(f.face,1);c.rotate(m.angle);
 let w=m.vertical?1.18:m.signature?([1,3].includes(f.i)?Math.PI:1.15):.76;
 c.beginPath();c.moveTo(0,0);c.arc(0,0,m.reach,-w,w);c.fillStyle=a+'66';c.fill();
 c.beginPath();c.arc(0,0,m.reach,-w,w);c.lineWidth=m.strong?9:4;c.strokeStyle=a;c.stroke();c.restore()
 }
 fighter(f);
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
 let name=f.dummy?'DUMMY':roster[f.i][0],html='<span>'+name+(mode==='duel'?'<br>'+'◆'.repeat(Math.max(0,f.lives)):'')+'</span><b style="color:'+(f.percent>=80?'#ff866c':'#fff')+'">'+f.percent+'%</b>';
 if(el.last!==html){el.innerHTML=html;el.last=html}
}
function render(t){
 c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.scale(dpr,dpr);
 for(let i=0;i<36;i++){let x=(i*317+t*(24+i%21))%(W+40)-20,y=(i*113+t*26)%H;c.save();c.translate(x,y);c.rotate(t+i);oval('#ffd0b899',0,0,5,1.8);c.restore()}
 if(!mode)return;
 c.save();
 let zoom=S*camera;
 c.translate(X+shake*Math.sin(t*200),Y);c.scale(zoom,zoom);
 stage();drawUnit(b);drawUnit(p);
 for(let q of fx)line(q.color,3,q.x,q.y,q.x-q.vx*.032,q.y-q.vy*.032);
 c.restore();
 const labelMove=clock<noticeEnd?notice:'';
 if($('callout').textContent!==labelMove)$('callout').textContent=labelMove;
 ui($('left'),p);ui($('right'),b);
 let label=(clock-p.hitAt<.87?hits+' HIT   +'+damage+'%   •   ':'')+(b.dummy?'Best '+record+'   •   ':'')+(p.toss?'Unarmed':assist?'Assist ON':'Manual');
 if($('readout').textContent!==label)$('readout').textContent=label;
 $('dodge').style.opacity=p.cool?'.48':'1';$('special').style.opacity=(p.ground?p.specialCD:!p.air)?'.48':'1';
 let r=Math.min(W*.09,H*.15,76),x=stick?.x??Math.max(73,W*.14),y=stick?.y??H-(H>W?H*.16:H*.23);
 oval('#21173466',x,y,r);c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle='#fff8';c.lineWidth=2;c.stroke();oval('#fff9',x+ax*r*.65,y+ay*r*.65,r*.42)
}
let last=0,acc=0;
function frame(now){
 acc+=Math.min(.06,(now-last)/1000);last=now;
 while(acc>=1/120){if(mode&&!paused)step(1/120);acc-=1/120}
 render(now/1000);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
