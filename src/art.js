'use strict';
function dagger(a){
 line(ink,9,-17,0,10,0);line('#eeb454',5,-15,0,9,0);
 poly(ink,2,0,14,-11,57,0,14,11);
 poly('#eeeaff',6,0,15,-7,51,0,15,7);
 poly(a,10,0,49,0,15,6);
 line('#ffbe55',5,5,-11,5,11)
}
function weapon(i,a){
 if(i===6){
   c.save();c.translate(19,-30);dagger(a);c.restore();return
 }
 if(i===9){
   c.save();c.translate(19,-30);line(ink,10,-23,0,84,0);line('#f5c669',5,-23,0,84,0);
   for(let j=0;j<8;j++){c.save();c.translate(80,0);c.rotate(j*tau/8);poly(ink,-9,-8,0,-26,9,-8);poly(i===6?a:'#ffe280',-6,-9,0,-21,6,-9);c.restore()}
   oval(ink,80,0,15);oval(i===6?'#9aff83':'#50ecff',80,0,10);oval('#fff',77,-3,4);c.restore();return
 }
 if(i===8){
   c.save();c.translate(19,-30);
   line(ink,10,-19,0,8,0);
   poly(ink,-2,-7,52,-6,73,-14,95,-36,89,-11,73,5,54,12,-2,8);
   poly('#d9faff',3,-4,55,-3,74,-11,89,-27,84,-12,70,1,54,8,2,5);
   poly('#61aed1',7,1,54,1,78,-10,69,-2,53,6,7,4);
   line(ink,10,-19,2,-17,13,0,18,11,10,7,-13);
   line('#fcbc3e',5,-19,2,-17,13,0,18,11,10,7,-13);oval('#ffde78',-17,0,6);
   c.restore();return
 }
 let white='#fff4da';
 c.save();c.translate(19,-30);
 if(i===0){poly(ink,-12,5,63,5,79,-10,0,-7);poly(white,5,2,62,2,73,-7,5,-4);line(a,3,6,-4,70,-6);box('#ffc366',4,-11,5,21)}
 if(i===1||i===2){box(ink,-34,-4,i===1?107:124,8);box('#f6b96b',-33,-2,102,3);
 if(i===1){poly(ink,52,-10,83,-16,91,8,81,31,51,44,69,18);poly(a,58,-8,80,-12,87,7,78,28,58,39,74,17);poly(white,80,-10,87,7,78,28,58,39,74,25,84,6)}
 else{poly(ink,67,0,80,-12,117,0,80,12);poly(white,74,0,81,-8,111,0,81,8);poly(a,73,0,105,0,81,6)}}
 if(i===3){box(ink,-19,-6,80,12);box('#dd7050',-17,-2,65,4);box(ink,34,-26,36,52);box('#68507b',39,-21,26,42);for(let y of [-23,14])box(a,33,y,38,9);poly(a,55,-13,43,3,51,3,48,13,61,-4,54,-4)}
 if(i===4){oval(ink,10,0,17);oval(a,10,0,13);for(let j of [-10,0,10])poly(white,16,j-4,49,j-5,16,j+4)}
 c.restore()
}

// Rectangles measured independently for each pose, in 850-wide sheet coordinates.
const frames=[
 [[0,0,158,173],[176,0,144,173],[335,0,155,173],[509,0,162,173],[680,0,169,173]],
 [[0,174,166,166],[170,174,158,166],[329,174,174,166],[511,174,166,166],[678,174,171,166]],
 [[0,341,171,168],[171,341,161,168],[336,341,166,168],[504,341,176,168],[680,341,170,168]],
 [[0,0,166,169],[173,0,148,169],[331,0,161,169],[507,0,159,169],[680,0,163,169]],
 [[0,170,164,166],[170,170,151,166],[332,170,161,166],[508,170,156,166],[678,170,166,166]],
 [[0,341,164,167],[170,341,153,167],[324,341,168,167],[493,341,175,167],[669,341,181,167]]
];
const extraSheets=['wave','wave-more','charge','classic-more','ontro-more','zuri'].map(name=>{
 const img=new Image();img.src='art/'+name+'.webp?v=6.1';return img
});
function pose(i,row,x,y,h){
 if(i===7){metalMan(row,x,y,h);return}
 if(i===10){
   const sheet=extraSheets[5],w=sheet.naturalWidth/3,v=sheet.height/3;
   // Exclude the painted projectile from the casting frame.
   const crop=row===2?.73:1;
   if(w){
     const offset=row===2?h*.12:0;
     if(row===2){c.save();c.beginPath();c.rect(x-h*.5,y-h*.62,h,h*.68);c.rect(x-h*.5,y-h*1.04,h*.75,h*.42);c.clip()}
     c.drawImage(sheet,(row%3)*w,Math.floor(row/3)*v,w*crop,v,x-h*.55+offset,y-h*1.04,h*1.1*crop,h*1.1)
     if(row===2)c.restore()
   }
   return
 }
 if(i>=6||row>=6){
   // Frames 6–8 are victory, landing and wind-up respectively.
   const agent=i===5, newcomer=i>=6;
   const [sheetIndex,band]=newcomer?[[0,0],[0,1],[0,2],[1,0],[2,2],[1,1],[1,2],[2,0],[2,1]][row]:[agent?4:3,row-6];
   const sheet=extraSheets[sheetIndex];
   if(!sheet.naturalWidth)return;
   const col=newcomer?[0,2,3,4][i-6]:agent?band%3:i;
   const sx=col*sheet.naturalWidth/(agent?3:5),width=sheet.naturalWidth/(agent?3:5);
   const bounds=[[0,165,320,480],[0,121,232,360],[0,112,234,360],[0,127,241,360],[0,200,400]][sheetIndex];
   const unit=sheet.naturalWidth/(sheetIndex===0?800:600);
   const r=agent?Math.floor(band/3):band;
   const sy=bounds[r]*unit, height=Math.min(sheet.height-sy,(bounds[r+1]-bounds[r])*unit);
   if(height>0)c.drawImage(sheet,sx,sy,width,height,x-h*width/height/2,y-h,h*width/height,h);
   return
 }
 if(i===5){
   if(!ontro.naturalWidth)return;
   const [sx,sy,w,v]=[[27,0,191,257],[251,2,247,252],[518,3,258,254],
     [18,259,213,228],[256,259,232,260],[513,260,255,260]][row];
   const k=ontro.naturalWidth/780;
   c.drawImage(ontro,sx*k,sy*k,w*k,v*k,x-h*w/v/2,y-h,h*w/v,h);
   return;
 }
 const sheet=row>=3?motion:heroes;
 if(!sheet.naturalWidth)return;
 const [sx,sy,w,v]=frames[row][i], k=sheet.naturalWidth/850;
 c.drawImage(sheet,sx*k,sy*k,w*k,v*k,x-h*w/v/2,y-h,h*w/v,h);
}
function portrait(i){
 const v=$('cards').children[i].children[0];
 c=v.getContext('2d');
 c.clearRect(0,0,v.width,v.height);
 oval('#ffffff2b',157,165,130);
 oval('#08163388',165,268,114,12);
 if(typeof profile!=='undefined'&&profile.skins[i])c.filter='hue-rotate('+profile.skins[i]+'deg) saturate(1.3)';
 pose(i,0,155,276,268);
 c.filter='none';
 portraitGear(i,155,276,268,profile.trims[i]||roster[i][1]);
 c=ctx;
}
roster.forEach(([name,a],i)=>{
 const el=document.createElement('button'),v=document.createElement('canvas');
 v.width=320;v.height=290;
 el.setAttribute('aria-label',name);
 el.style.setProperty('--c',a);
 el.append(v,name);
 $('cards').append(el);
 el.onclick=()=>select(i);
});
function ready(){
 const ok=heroes.naturalWidth&&motion.naturalWidth&&ontro.naturalWidth&&extraSheets.every(img=>img.naturalWidth);
 $('train').disabled=$('duel').disabled=!ok;
 roster.forEach((_,i)=>{
   if((i>=6?extraSheets[0]:i===5?ontro:heroes).naturalWidth)portrait(i)
 });
}
heroes.onload=motion.onload=ontro.onload=ready;
heroes.onerror=motion.onerror=ontro.onerror=()=>{$('gear').textContent='Fighter art failed to load. Reload to retry.'};
for(const img of extraSheets){img.onload=ready;img.onerror=heroes.onerror}
ontro.src='art/ontro.webp?v=6.1';
heroes.src='art/heroes.webp';
motion.src='art/motion.webp';


function stage(){
 for(const [l,r,y] of pads){
   let small=y!==0,h=small?17:45;
   c.save();c.translate(0,y);
   if(maps[map].art){
     island(l,r,small,maps[map].color);
     c.restore();
     continue
   }
   if(!small){
     // Interlocking stone courses and hanging jade ornaments.
     poly('#152343',-348,16,348,16,307,70,214,75,175,105,65,108,0,154,-65,108,-175,105,-214,75,-307,70);
     for(let row=0;row<2;row++){
       const n=row?7:11;
       for(let j=0;j<n;j++){
         let x=(j-n/2)*54,y=row?71:43;
         poly('#335678',x,y,x+51,y,x+47,y+25,x+6,y+25);
         poly('#447290',x,y,x+51,y,x+45,y+6,x+7,y+6);
         poly('#274664',x+6,y+25,x+47,y+25,x+51,y+4,x+31,y+14)
       }
     }
     for(let side of [-1,1]){
       c.save();c.scale(side,1);
       poly('#941e38',37,41,88,41,85,121,62,107,39,125);
       line('#ffbc53',3,42,42,44,115,62,101,81,112,83,42);
       poly('#ffd25a',48,73,62,53,76,73,62,92);
       poly('#9c3839',54,73,62,62,70,73,62,83);
       line('#bc782f',4,0,107,45,87,112,102,167,90,211,58);
       for(let x of [112,167]){
         let y=x===112?104:91;
         oval('#ffc650',x,y,6);line('#ff4e40',4,x,y+6,x,y+22)
       }
       c.restore()
     }
     poly('#0b304b',-38,46,38,46,29,118,0,146,-29,118);
     poly('#10949c',-29,56,29,56,22,114,0,137,-22,114);
     poly('#94f9d4',-15,93,0,64,15,93,0,119);
     poly('#13aec7',0,64,15,93,0,119);
     for(let x of [-303,-230,230,303]){
       c.save();c.translate(x,26);c.rotate(.085*Math.sin(clock*2+x));
       line('#462338',3,0,0,0,65);
       oval('#8b2940',0,46,13,17);oval('#ff5c34',0,45,10,15);
       oval('#ffca52',-3,44,4,12);
       for(let j of [28,59])box('#ffca5a',-8,j,16,4);
       line('#ffbe43',3,0,63,0,76);c.restore()
     }
   }
   poly('#15233c',l-5,0,r+5,0,r-12,h,l+12,h);
   box('#b94232',l+9,10,r-l-18,h-12);
   for(let x=l+16;x<r-8;x+=24)box('#712646',x,12,5,h-14);
   box('#ffba4d',l+8,h-5,r-l-16,4);
   for(let x=l;x<r;x+=24){
     let end=Math.min(x+24,r);
     poly('#0f4762',x-6,1,end,1,end-3,13,x,13);
     poly('#1d94a2',x-5,1,end-4,1,end-8,9,x,9);
     line('#69e8d2',2,x,2,x+4,9)
   }
   box('#ffd469',l-5,-3,r-l+10,5);
   box('#fff8c3',l-4,-4,r-l+8,2);
   if(!small)for(let x of [-320,0,320]){
     poly('#102944',x-28,29,x,2,x+28,29,x,56);
     poly('#ffbf47',x-21,29,x,8,x+21,29,x,50);
     poly('#104969',x-16,29,x,14,x+16,29,x,44);
     poly('#66ffdf',x-8,29,x,19,x+8,29,x,39)
   }
   c.restore();
 }
}

const fighterHeight=[97,98,95,101,96,102,99,101,97,102,100];
function fighter(f){
 const {i,x,y,face,vx,move:m}=f;
 const a=roster[i][1];
 c.save();c.translate(x,y);c.scale(face,1);c.lineCap='round';
 if(f.dummy){
   box(ink,-6,-56,12,56);box(ink,-34,-40,68,10);
   oval(ink,0,-63,24);oval('#de9553',0,-63,20);box(ink,-18,-68,36,11);
   for(let dx of [-8,8])box('#ffdb76',dx-2,-65,4,4);
   for(let j=4;j;j--)oval([0,'#e63737','#fff4dc','#ea4348',ink][j],0,-30,j*5);
   box(ink,-21,-8,42,8);c.restore();return
 }
 const run=Math.abs(vx)>92,phase=(clock*4)%1;
 const breathing=(m?.signature&&i===2||m?.ultimate&&i===2)&&m.t>=m.wind;
 const volley=(m?.signature||m?.ultimate)&&i===5&&m.t>=m.wind;
 const active=m?.pair&&m.t>=m.wind||breathing||volley||m&&m.t>=m.wind&&m.t<m.wind+.15;
 const row=breathing?2:f.entrance>.64?6:f.entrance>.35?8:f.victory?6:f.stun?5:active?2:f.charge||m&&m.t<m.wind?8:f.landing>0?7:!f.ground?3:f.dash?1:run?(phase<.5?1:4):0;
 const bob=run&&f.ground&&!m?-.65*(1-Math.cos(phase*tau)):0;
 const size=fighterHeight[i];
 c.translate(0,bob);
 if(f.dash)c.globalAlpha=.64;
 const spin=m?.signature&&[6,9].includes(i)&&m.t>=m.wind;
 if(spin){
   const rotation=(m.t-m.wind)*tau*4;
   c.scale(Math.cos(rotation),1)
 }
 if(f.stun)c.rotate(clamp(-f.vx*face/1950,-.6,.6));
 if(f.hold||m&&!active&&m.t<m.wind)c.rotate(-.12);
 if(m&&!m.pair&&!spin&&!f.stun&&!breathing&&!(i===7&&m.signature)){
   const u=m.t-m.wind;
   const pulse=volley&&m.pulse>=0?u-(m.ultimate?ultimateBeats[5][m.pulse]:m.pulse*m.interval):u;
   const kick=pulse<0?0:Math.sin(Math.PI*clamp(pulse/.135,0,1))**.65;
   if(m.gun||m.orb||volley){
     c.translate(-kick*(m.orb?4:7),0);c.rotate(-kick*.095)
   }else{
     const {drive}=weaponPath(i,m,m.t,0);
     c.translate(drive,0);c.rotate(drive*.011)
   }
 }
 if(f.skin)c.filter='hue-rotate('+f.skin+'deg) saturate(1.3)';
 const height=size*(row===7?.82:1)+(row===0?Math.sin(clock*4)*1.25:0);
 if(i===7)metalMan(row,0,0,height,m,f.trim);else pose(i,row,0,0,height);
 c.filter='none';
 if(f.trim){
   c.shadowColor=f.trim;c.shadowBlur=12;
   if(i===5){
     c.strokeStyle=f.trim;c.lineWidth=3;
     for(const x of [-26,27]){c.beginPath();c.arc(x,-44,13,0,tau);c.stroke()}
   }
 }
 if(breathing)mouthFire(f,m);
 else if(![5,7,10].includes(i)&&!f.stun&&!f.toss&&row!==6)drawGear(f,row,spin,f.trim||a,height);
 c.restore()
}

// Sample the same path for the grip and the ribbon left by the cutting edge.
// Contact is at wind. Times after contact are relative to the existing recovery.
function weaponPath(i,m,time,rest){
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const thrust=i===2||i===4||i===9&&!m.signature;
 const weight=i===3?1.34:i===1?1.15:i===6?.72:1;
 const direction=m.vertical|| (m.chain===2?-1:1);
 const back=thrust?.24:i===3?1.98:i===1?1.78:i===6?1.18:1.55;
 const follow=thrust?.12:i===3?1.32:i===8?1.54:1.11;
 const t=time-m.wind, duration=m.end-m.wind;
 const prep=ease(time/(m.wind*.46));
 const release=ease((time/m.wind-.46)/.61);
 const sweep=1-Math.pow(1-clamp(t/(.135*weight),0,1),3);
 const recover=ease((t/duration-.42)/.58);
 const effort=(1-recover)*prep;
 const arc=direction*(follow*sweep-back*(1-release));
 const aim=m.angle+arc;
 const extend=release*(1-sweep*(thrust?.92:.52));
 const pull=thrust?19:9;
 const dx=-(1-release)*pull+extend*(thrust?9:2);
 return {angle:rest+(aim-rest)*effort,dx:dx*effort,dy:(Math.sin(aim)*8-(i===3?8*(1-release):0))*effort,
   drive:effort*(extend*(thrust?8:5)-6*(1-release)),sweep}
}
// Hand centres in local pose coordinates. Columns follow the sprite rows.
const grips={
 0:[[33,-39],[39,-43],[39,-47],[32,-84],[35,-50],,,[17,-11],[27,-33]],
 1:[[30,-38],[36,-41],[41,-48],[30,-84],[31,-50],,,[16,-11],[26,-40]],
 2:[[30,-37],[35,-38],[38,-45],[32,-79],[30,-46],,,[13,-12],[25,-33]],
 3:[[34,-38],[38,-48],[42,-50],[33,-84],[35,-53],,,[14,-12],[33,-42]],
 4:[[34,-36],[39,-40],[40,-44],[29,-82],[32,-48],,,[20,-11],[33,-34]],
 6:[[31,-38],[36,-43],[40,-41],[33,-50],[30,-42],,,[26,-11],[30,-36]],
 8:[[23,-38],[27,-41],[33,-40],[24,-48],[20,-42],,,[18,-11],[24,-34]],
 9:[[33,-39],[36,-42],[41,-40],[30,-53],[24,-43],,,[27,-12],[32,-35]]
};
const offHand=[[-13,-36],[-20,-39],[-13,-40],[-9,-43],[3,-43],,,[-14,-34],[-10,-58]];
function drawGear(f,row,spin,a,h){
 const {i,move:m}=f;
 const running=row===1||row===4;
 const rest=f.hold||f.charge?-1.84:running?-.38:-.82+Math.sin(clock*4)*.06;
 const [x,y]=grips[i][row].map(v=>row===7?v:v*h/fighterHeight[i]);
 const state=m?weaponPath(i,m,m.t,rest):{angle:rest,dx:0,dy:0};
 const scale=i===4?.8:.92;
 if(m&&!spin&&m.t>=m.wind*.6&&m.t<m.wind+.19){
   const reach=[82,90,116,68,38,0,61,0,101,100][i]*scale;
   const offset=i===8?-.33:i===1?.22:0;
   const point=(time,length)=>{
     const pose=weaponPath(i,m,time,rest);
     return [x+length*Math.cos(pose.angle+offset),y+length*Math.sin(pose.angle+offset)]
   };
   c.save();c.lineCap='round';
   for(let j=8;j>0;j--){
     const t=m.t-j*.011;
     if(t<m.wind*.46)continue;
     const end=point(t+.011,reach),start=point(t,reach);
     c.globalAlpha=(1-j/10)*clamp(1-(m.t-m.wind)/.19,0,1);
     poly(a+'91',...start,...end,...point(t+.011,reach*.62),...point(t,reach*.62));
     line(a,i===3?12:7,...start,...end);
     line('#fffeec',2.4,...start,...end)
   }
   c.restore()
 }
 if(i===6)grasp(i,...offHand[row],spin?Math.PI:-2.28-(state.angle-rest)*.72,a,.87,true);
 grasp(i,x,y,spin?0:state.angle,a,i===3?1.09:scale)
}
// One wrist joint drives the palm, weapon shaft and curled fingers together.
// Paint their overlapping surfaces in depth order instead of masking a closed fist.
function grasp(i,x,y,angle,a,scale=1,back=false){
 const [leather,mid,light]={
   0:['#713523','#d5844b','#ffcc87'],1:['#572d79','#9355c9','#d799ff'],
   2:['#075454','#12978b','#59ead1'],3:['#873e25','#dc8448','#ffd190'],
   4:['#343e7f','#829ddc','#effaff'],6:['#542044','#a45281','#efa5a0'],
   8:['#773525','#d17840','#ffbe72'],9:['#231b32','#4c4252','#918599']
 }[i];
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,back?-scale:scale);
 c.lineCap='round';c.lineJoin='round';
 const edge='#160e24';
 oval(edge,0,0,9.1,8.8);oval(leather,0,0,7.9,7.6);
 // The claws are strapped across Lux's knuckles, with a leather wrist cuff.
 if(i===4){
   for(const dy of [-6,0,6]){
     poly(edge,2,dy-3.7,38,dy*1.6-2,30,dy*1.6+2,3,dy+4);
     poly('#ebfcff',5,dy-2,34,dy*1.6-1,6,dy+2);
     poly(a,6,dy,32,dy*1.6-1,6,dy+2)
   }
   line(edge,6,6,-7,6,7);line('#ffc651',3,6,-7,6,7)
 }else{
   // Extend short hilts through the palm and leave the pommel exposed.
   if([0,6,8].includes(i)){
     line(edge,8,-16,0,13,0);line('#85412c',5,-16,0,13,0);
     for(let j=-13;j<12;j+=4)line('#f7ae4c',1.5,j,-2,j+2,2);
     oval(edge,-16,0,4.7);oval('#ffbe4b',-16,0,3.2);oval('#fff3a5',-17,-1,1.4)
   }
   c.save();
   if(i===0||i===6)c.translate(6,0);
   if(i===8)c.translate(3,0);
   c.translate(-19,30);weapon(i,a);c.restore()
 }
 // Knuckles curl perpendicular to the handle. The thumb locks across them.
 c.shadowBlur=0;
 for(let j=0;j<4;j++){
   const k=-5.6+j*3.65,tip=j===0?2:3.6;
   line(edge,5.6,k,-4,k+.6,tip);
   line(leather,3.9,k,-4,k+.6,tip);
   line(mid,3.45,k,-4,k+.5,tip-1.5);
   line(light,1.7,k-.35,-3.7,k+.9,-3.8)
 }
 line(edge,6.7,6.4,3.7,4.6,5.3,-.8,4);
 line(leather,4.7,6.4,3.7,4.6,5.3,-.8,4);
 line(mid,3.4,6.2,3.2,4.3,4.8,-.8,3.6);
 line(light,1.4,4.1,3.7,.2,2.9);
 c.restore()
}
function portraitGear(i,x,y,h,a){
 if(!grips[i])return;
 const k=h/fighterHeight[i];
 const [gx,gy]=grips[i][0];
 c.save();c.translate(x,y);c.scale(k,k);
 if(i===6)grasp(i,...offHand[0],-2.24,a,.74,true);
 grasp(i,gx,gy,i===8?-1.06:-1.23,a,[1,2,9].includes(i)?.56:i===3?.73:.69);
 c.restore()
}
function island(l,r,small,accent){
 const dark=['','','','#24134e','#254e83','#451832','#06436a','#153934'][map];
 const light=['','','','#7340ad','#83cee8','#a9442c','#159297','#45874d'][map];
 const depth=small?15:64;
 poly(ink,l-4,0,r+4,0,r-10,depth,(l+r)/2,depth*1.4,l+10,depth);
 poly(dark,l,1,r,1,r-13,depth-4,(l+r)/2,depth*1.3,l+13,depth-4);
 for(let x=l+18;x<r-16;x+=32){
   const bottom=small?13:40+25*Math.cos(x/220);
   poly(light,x-14,6,x+14,6,x+10,bottom-7,x-6,bottom);
   if(small)continue;
   if(map===3){
     line(accent,3,x-14,12,x,29,x+14,12);
     box('#66fff4',x-4,44,8,4);
   }else if(map===4){
     poly('#bdf6ff',x-11,16,x+13,16,x-4,bottom+20+17*Math.cos(x));
     poly('#5fa3df',x+13,16,x+1,21,x-4,bottom+20+17*Math.cos(x))
   }else if(map===5){
     line(accent,3,x,7,x-9,22,x+4,36,x-4,bottom);
     oval('#ffdf72',x-4,bottom+6+((clock*50+x+400)%48),2,4)
   }else if(map===6){
     oval('#062341',x,32,12);oval(accent,x,32,9);oval('#89fbff',x,32,6);
     line('#fff2a6',2,x-8,56,x+8,56)
   }else{
     line('#254f3f',4,x,10,x+3,bottom+23,x+Math.sin(clock+x)*5,bottom+38);
     for(let j=0;j<4;j++)oval(j%2?accent:light,x+(j%2?6:-4),bottom+10*j,7,4)
   }
 }
 box(ink,l-4,-5,r-l+8,13);
 box(accent,l-3,-3,r-l+6,7);
 box('#ffffffca',l,-3,r-l,2);
}

ready();

// The Puncher has independent piston arms so each contact matches the simulation.
function metalMan(row,x,y,h,m,trim){
 c.save();c.translate(x,y);c.scale(h/100,h/100);c.lineJoin=c.lineCap='round';
 const steel='#9bb2cc',shade='#435573',dark='#0c172e',ice='#efffff',light=trim||'#2dfaff',gold='#ffb830';
 function plate(color,...points){
   poly(color,...points);line(dark,1.8,...points,points[0],points[1])
 }
 const running=row===1||row===4,attack=m&&m.t>=m.wind;
 const rush=attack&&m.signature,upper=attack&&m.ultimate;
 const n=m?.pulse??0;
 const rear=rush||upper?n%2===1:row===2&&m?.rear;
 const finish=rush&&m.finalPulse;
 const age=rush?m.t-m.wind-n*m.interval:upper?m.t-m.wind-(n?.24:0):0;
 const beat=m?.pair?m.t-m.wind-(m.rear?m.interval:0):0;
 const extension=m?.pair?clamp(Math.min(1+beat/.045,1-(beat-.016)/.09),0,1):0;
 const lean=m?.pair?extension*(rear?7:4):row===5?-10:running||rush||row===2?6:0;
 for(const d of [-1,1]){
   const knee=running&&d===(row===1?1:-1)||row===3&&d===1;
   const fx=d*(running?26:19),fy=knee?-13:0;
   line(dark,16,0,-32,fx,-15+fy,fx,fy-7);line(shade,11,0,-32,fx,-15+fy);
   c.save();c.translate(fx,fy);
   plate(steel,-10,-18,5,-20,8,-11,15,-7,16,-1,-10,-1);
   poly(shade,-9,-14,0,-10,-1,-4,14,-4,15,-2,-9,-2);
   line(ice,2,-6,-16,4,-17);line(light,2,4,-8,11,-6);c.restore()
 }
 c.translate(lean,0);
 function arm(front){
   const sign=front?1:-1,ax=sign*17,ay=-53;
   let gx=sign*29,gy=-42;
   if(row===6)gy=-78;
   if(row===7)gy=-22;
   if(row===3&&front)gy=-80;
   if(row===8){gx-=9;gy=-48}
   const punching=(rush||upper||row===2)&&front!==!!rear;
   if(m?.pair){
     // The rear fist crosses the torso while the lead hand returns to guard.
     const guardX=front?27:-16,guardY=front?-44:-56;
     const reach=front===!!m.rear?0:extension;
     const targetX=m.contactX??m.reach*Math.cos(m.angle);
     const targetY=m.contactY??m.reach*Math.sin(m.angle);
     gx=guardX+(Math.max(19,targetX-lean-7)-guardX)*reach;
     gy=guardY+(targetY-(front?39:57)-guardY)*reach;
     if(reach>.75)line(ice,2,ax,ay-6,gx,gy-6)
   }else if(punching){
     const force=rush?clamp(1-(age-.018)/(finish?.102:m.interval-.018),0,1):upper?clamp(1-age/.25,0,1):m?clamp((.15-(m.t-m.wind))/.09,0,1):1;
     gx=25+force*(rush?m.reach-52:upper?95:37);
     gy=-45+(rush?Math.sin(n*4)*11+Math.tan(m.angle)*gx:upper&&n?-59*force:Math.sin(m?.angle||0)*41);
     if(rush){
       const hitX=m.contactX??m.reach;
       gx=sign*29+force*(Math.max(22,hitX-lean-6)-sign*29);
       gy=-42+force*((m.contactY??Math.tan(m.angle)*hitX)+(finish?-34:n%2?4:-4));
     }
     if(rush||upper)for(let j=-1;j<=1;j++)line(j?light:ice,2,ax,ay+j*9,gx,gy+j*9)
   }
   line(dark,16,ax,ay,gx,gy);line(shade,12,ax,ay,gx,gy);line(ice,3,ax,ay-3,gx,gy-3);
   oval(dark,ax,ay,12);oval(steel,ax,ay,10);oval(shade,ax,ay+2,8);oval(light,ax,ay,4);
   c.save();c.translate(gx,gy);c.rotate(punching?(finish?-.38:-.05):sign*-.26);
   if(punching&&finish)c.scale(1.3,1.3);
   plate(shade,-14,-8,-6,-14,8,-13,14,-7,13,8,6,14,-9,11,-15,3);
   plate(steel,-12,-7,-6,-12,4,-11,6,7,-6,9,-13,3);
   line(ice,2,-10,-6,-5,-10,2,-9);line(gold,3,-10,-1,-7,5);
   for(let j=-9;j<=6;j+=5){
     plate(steel,3,j,11,j,14,j+3,11,j+5,4,j+5);line(ice,1.5,6,j+1.6,10,j+1.6)
   }
   plate(steel,-6,4,1,1,8,5,6,10,-3,10);
   c.restore()
 }
 if(!rear)arm(false);
 plate(shade,-21,-59,-8,-65,16,-62,23,-52,13,-28,-10,-26);
 plate(steel,-20,-57,-8,-61,5,-56,21,-60,15,-44,4,-38,-10,-43);
 line(ice,3,-15,-55,4,-50,17,-56);
 oval(dark,5,-48,7);oval(light,5,-48,5);oval(ice,6,-49,2.6);
 line(dark,7,-10,-29,12,-29);line(gold,3,-9,-29,11,-29);
 plate(steel,-18,-76,-12,-91,0,-98,16,-95,25,-83,23,-67,15,-59,-2,-61,-15,-67);
 poly(shade,-17,-76,-11,-87,-8,-74,1,-67,17,-62,0,-62,-14,-68);
 poly(ice,-11,-89,1,-96,15,-93,20,-86,3,-91);
 plate(dark,-8,-81,12,-77,24,-81,22,-71,12,-70,-6,-73);
 poly(light,-5,-79,10,-76,9,-73,0,-75);poly(light,15,-76,23,-79,20,-74,15,-73);
 plate(steel,0,-70,12,-68,21,-70,17,-61,7,-61);
 for(let j=7;j<17;j+=4)line(dark,1.8,j,-66,j,-63);
 oval(dark,-13,-74,7);oval(shade,-13,-74,5);oval(gold,-13,-74,3);
 arm(true);if(rear)arm(false);
 c.restore()
}
