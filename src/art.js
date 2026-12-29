'use strict';
function dagger(a){
 line(ink,9,-17,0,10,0);line('#eeb454',5,-15,0,9,0);
 poly(ink,2,0,14,-11,57,0,14,11);
 poly('#eeeaff',6,0,15,-7,51,0,15,7);
 poly(a,10,0,49,0,15,6);
 line('#ffbe55',5,5,-11,5,11)
}
function weapon(i,a){
 if(i===12){chain(12,-30,68,-30);wreckBall(70,-30,16,0);return}
 if(i===11){baton(20,-30,0,22);chain(42,-30,57,-30);baton(57,-30,.3,22);return}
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
const extraSheets=['wave','wave-more','charge','classic-more','ontro-more','zuri','puncher','cobra','warden','hawa','hexa','blitz'].map(name=>{
 const img=new Image();img.src='art/'+name+'.webp?v=6.1';return img
});
function pose(i,row,x,y,h){
 if(i===15)return blitz(x,y,h);
 if(i===14)return hexa(x,y,h);
 if(i===13)return hawa(x,y,h,row);
 if(i===5||i===11||i===12){trioPose(i,row,x,y,h);return}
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
ontro.src='art/ontro.webp?v=6.5-blitz';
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
   if(!small)for(let x of [40-arenaEdge(),0,arenaEdge()-40]){
     poly('#102944',x-28,29,x,2,x+28,29,x,56);
     poly('#ffbf47',x-21,29,x,8,x+21,29,x,50);
     poly('#104969',x-16,29,x,14,x+16,29,x,44);
     poly('#66ffdf',x-8,29,x,19,x+8,29,x,39)
   }
   c.restore();
 }
}

const fighterHeight=[97,98,95,101,96,102,99,101,97,102,100,97,107,100];
// Lux's run uses one registered torso and separate thigh, shin and boot pivots.
// The contact phase travels backwards at ground speed (144 world units per cycle).
function luxRun(phase,h){
 if(!heroes.naturalWidth)return;
 const scale=h/300;
 c.save();c.scale(scale,scale);c.translate(-165,-311);
 function part(points){
   c.save();c.beginPath();
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
   c.closePath();c.clip();
   c.drawImage(heroes,1295,325,324,321,0,0,324,321);c.restore()
 }
 function leg(t,back){
   const hip=back?154:174;
   const keys=[[0,57,68,-.17],[.15,-10.5,74,0],[.30,-78,59,.42],[.44,-98,32,.94],[.60,-61,4,1.15],[.75,8,16,.54],[.89,69,46,-.2],[1,57,68,-.17]];
   let j=1;while(t>keys[j][0])j++;
   const a=keys[j-1],b=keys[j],u=(t-a[0])/(b[0]-a[0]);
   const mix=k=>a[k]+(b[k]-a[k])*u;
   const dx=mix(1),dy=mix(2),len=Math.min(99,Math.hypot(dx,dy));
   const angle=Math.atan2(dy,dx)-Math.acos(clamp((len*len+60*60-40*40)/(120*len),-1,1));
   const kx=hip+60*Math.cos(angle),ky=213+60*Math.sin(angle);
   const shin=Math.atan2(213+dy-ky,hip+dx-kx);
   c.save();c.strokeStyle="#111534";c.lineCap="round";c.lineWidth=29;
   c.beginPath();c.moveTo(hip,213);c.lineTo(kx,ky);c.lineTo(hip+dx,213+dy);c.stroke();
   c.strokeStyle=back?"#202653":"#304476";c.lineWidth=23;c.stroke();c.restore();
   c.save();c.translate(hip,213);c.rotate(angle-.39);c.translate(-173,-214);
   part([151,237,169,219,190,207,210,210,234,221,240,237,222,252,196,246,160,244]);
   c.restore();
   c.save();c.translate(kx,ky);c.rotate(shin-.94);c.translate(-226,-236);
   part([206,246,233,222,254,225,259,254,269,266,232,293,204,272]);
   c.restore();
   c.save();c.translate(hip+dx,213+dy);c.rotate(mix(3)+.45);c.translate(-247,-274);
   part([225,283,253,257,270,254,312,253,311,312,228,313]);
   c.restore()
 }
 leg((phase+.5)%1,true);
 leg(phase,false);
 part([0,0,324,0,324,223,245,223,210,206,191,206,159,236,135,216,119,222,68,230,40,229,0,258]);
 c.restore()
}

// The wrist, forearm and three cutting edges share a shoulder pivot.
// Angles are local to Lux's facing. Each stroke crosses the target at wind.
function luxStroke(m,time){
 const dt=time-m.wind;
 const rise=m.vertical?m.vertical<0:m.chain===2||m.angle<-.65;
 const dir=rise?-1:1,heavy=m.strong&&!m.vertical;
 const span=heavy?1.38:m.chain===2?1.03:.86;
 const prep=Math.min(m.wind,.11),follow=heavy?.104:.072;
 const aim=clamp(m.angle,-1.26,1.26);
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const load=ease((dt+prep)/(prep*.45));
 const sweep=dt<0?-(1-Math.pow(clamp((dt+prep*.65)/(prep*.65),0,1),1.45)):1-Math.pow(1-clamp(dt/follow,0,1),2.3);
 const recover=ease((dt-follow)/(m.end-m.wind-follow));
 const arc=aim+dir*span*sweep;
 const turn=clamp(arc,-1.64,1.37);
 const effort=load*(1-recover);
 const drive=effort*((heavy?9:6)*Math.cos(sweep*1.65)-3*Math.max(0,-sweep));
 return {angle:-.46+(turn+.46)*effort,drive,follow,prep}
}
function luxAttack(f,color){
 if(!heroes.naturalWidth)return;
 const m=f.move,k=96/320;
 const {angle,drive,follow,prep}=luxStroke(m,m.t);
 const x=15+drive,y=-45;
 c.save();
 // Keep the boots planted as the chest leans over the lead leg.
 c.transform(1,0,-drive/45,1,0,0);
 c.beginPath();c.moveTo(-50,-96);c.lineTo(50,-96);c.lineTo(50,-51);
 c.lineTo(35,-51);c.lineTo(30,-48.7);c.lineTo(26,-45);c.lineTo(16,-45);c.lineTo(13,-33);
 c.lineTo(50,-30);c.lineTo(50,0);c.lineTo(-50,0);c.closePath();c.clip();
 c.drawImage(heroes,1295,650,324,320,-49,-92,324*k,320*k);
 c.restore();
 oval(ink,x,y,5.7);oval("#244889",x,y,4.6);
 c.save();c.translate(x,y);c.rotate(angle);
 // Reuse the original painted sleeve and fist, trimmed below the muzzle.
 c.beginPath();c.moveTo(-3,0);c.lineTo(9,-3);c.lineTo(15,-5);c.lineTo(32,-10);
 c.lineTo(35,12);c.lineTo(-3,7);c.closePath();c.clip();
 c.drawImage(heroes,1295,650,324,320,-64,-47,324*k,320*k);
 c.restore();
 const since=m.t-m.wind;
 if(since>=-prep*.52&&since<follow+.072){
   c.save();
   for(let j=0;j<9;j++){
     const time=Math.min(m.t,m.wind+follow)-j*.008;
     if(time-.008<m.wind-prep*.52)break;
     const before=luxStroke(m,time-.008),after=luxStroke(m,time);
     const tip=(s,d)=>[15+s.drive+(55+d)*Math.cos(s.angle),y+(55+d)*Math.sin(s.angle)];
     c.globalAlpha=(1-j/9)*clamp((follow+.072-since)/.072,0,1);
     for(const d of [-10,-5,0]){
       const a=tip(before,d),b=tip(after,d);
       line(color,m.strong?5:3,...a,...b);line('#eaffff',1.4,...a,...b)
     }
   }
   c.restore()
 }
 grasp(4,x+25*Math.cos(angle),y+25*Math.sin(angle),angle,color,.82)
}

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
 if(i===15){
   if(f.skin)c.filter='hue-rotate('+f.skin+'deg) saturate(1.3)';
   blitz(0,0,102,f);c.restore();return
 }
 if(i===14){
   if(f.skin)c.filter='hue-rotate('+f.skin+'deg) saturate(1.3)';
   hexa(0,0,101,f);c.restore();return
 }
 if(i===13){
   if(f.skin)c.filter='hue-rotate('+f.skin+'deg) saturate(1.3)';
   hawa(0,0,100,f.stun?5:Math.abs(vx)>92?1:0,m,f);
   c.restore();return
 }
 if(i===4&&m&&!m.signature&&!m.ultimate&&!f.toss&&!f.stun){
   if(f.skin)c.filter='hue-rotate('+f.skin+'deg) saturate(1.3)';
   luxAttack(f,f.trim||a);c.restore();return
 }
 const run=Math.abs(vx)>92,phase=(clock*4)%1;
 const breathing=(m?.signature&&i===2||m?.ultimate&&i===2)&&m.t>=m.wind;
 const volley=(m?.signature||m?.ultimate)&&i===5&&m.t>=m.wind;
 const active=m?.orb&&m.followed&&m.t<m.followAt+.13||m?.pair&&m.t>=m.wind||breathing||volley||m&&m.t>=m.wind&&m.t<m.wind+.15;
 const row=i===11&&m?.signature&&m.finalPulse?8:i===11&&(f.charge||m&&m.t<m.wind)?0:i===12&&m?.signature&&m.t>=m.wind?2:breathing?2:f.entrance>.64?6:f.entrance>.35?8:f.victory?6:f.stun?5:active?2:f.charge||m&&m.t<m.wind?8:f.landing>0?7:!f.ground?3:f.dash?1:run?(phase<.5?1:4):0;
 const striding=i===4&&run&&f.ground&&!f.dash&&!m&&(row===1||row===4);
 const bob=striding?-0.64*(1-Math.cos((f.stride||0)*tau*2)):run&&f.ground&&!m?-.65*(1-Math.cos(phase*tau)):0;
 const size=fighterHeight[i];
 c.translate(0,bob);
 if(f.dash)c.globalAlpha=.64;
 const spin=m?.signature&&[6,9].includes(gearMotion(i))&&m.t>=m.wind&&!(i===11&&m.finalPulse);
 if(spin){
   const rotation=(m.t-m.wind)*tau*4;
   c.scale(Math.cos(rotation),1)
 }
 if(f.stun)c.rotate(clamp(-f.vx*face/1950,-.6,.6));
 if(f.hold||m&&!active&&m.t<m.wind)c.rotate(-.12);
 if(m&&i!==12&&!m.hookGap&&!m.pair&&!spin&&!f.stun&&!breathing&&!(i===7&&m.signature)){
   const u=m.t-m.wind;
   const pulse=m.orb&&m.followed?m.t-m.followAt:volley&&m.pulse>=0?u-(m.ultimate?ultimateBeats[5][m.pulse]:m.pulse*m.interval):u;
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
 if(striding)luxRun(f.stride||0,height);else if(i===7)metalMan(row,0,0,height,m,f.trim);else if(i===11&&m?.hookGap&&!f.toss&&!f.stun){
   // Clip the painted gloves from the guard pose before drawing moving arms.
   c.save();c.scale(height/180,height/180);c.translate(-100,-180);
   c.beginPath();c.rect(0,0,200,186);
   c.rect(66,88,26,27);c.rect(136,85,30,30);c.clip('evenodd');
   trioPose(11,0,100,180,180);c.restore()
 }else pose(i,row,0,0,height);
 c.filter='none';
 if(f.trim){
   c.shadowColor=f.trim;c.shadowBlur=12;
   if(i===5){
     c.strokeStyle=f.trim;c.lineWidth=3;
     for(const x of [-26,27]){c.beginPath();c.arc(x,-44,13,0,tau);c.stroke()}
   }
 }
 if(i===12||i===11&&(!m||m.signature&&m.finalPulse)){
   if(!f.toss){c.save();c.scale(height/100,height/100);linkedGear(i,row,m,f.trim||a,false,height/100);c.restore()}
 }else if(breathing)mouthFire(f,m);
 else if(![5,7,10].includes(i)&&!f.stun&&!f.toss&&row!==6)drawGear(f,striding?1:row,spin,f.trim||a,height);
 c.restore()
}

// Sample the same path for the grip and the ribbon left by the cutting edge.
// Contact is at wind. Times after contact are relative to the existing recovery.
// Cobra uses Necromancer's two-weapon animation. Only the handles and art differ.
function gearMotion(i){return i===11?6:i}
function weaponPath(i,m,time,rest){
 i=gearMotion(i);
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
function cobraGrip(m,near,power){
 const [x,y]=pairedGrip(m,near,power);
 const sx=near?-11:18,dx=x-sx,dy=y+52;
 // Keep the reach in the weapon, even on a charged swing.
 const limit=Math.min(1,(near?48:39)/Math.max(1,Math.hypot(dx,dy)));
 return [sx+dx*limit,-52+dy*limit]
}
function drawGear(f,row,spin,a,h){
 const {i,move:m}=f;
 const running=row===1||row===4;
 const rest=f.hold||f.charge?-1.84:running&&i===4?-.38+.10*Math.sin((f.stride||0)*tau):running?-.38:-.82+Math.sin(clock*4)*.06;
 const motion=gearMotion(i);
 let hands=i===11?cobraHands(row,h/100):null;
 if(i===11&&m?.hookGap){
   const age=m.t-m.wind;
   const beat=age>=m.hookGap?age-m.hookGap:age;
   const power=beat<0?clamp(1+beat/m.wind,0,1)**2:clamp(1-(beat-.04)/.12,0,1);
   const scale=h/100;
   hands=[...cobraGrip(m,false,power),...cobraGrip(m,true,power)].map(v=>v*scale);
   c.save();c.scale(scale,scale);c.lineCap='round';
   for(const near of [false,true]){
     const [gx,gy]=cobraGrip(m,near,power);
     const sx=near?-11:18,sy=-52;
     for(const [color,width] of [['#150f21',14],['#139056',11],['#54d97a',3]])
       line(color,width,sx,sy,gx,gy)
   }
   c.restore()
 }
 const [x,y]=hands||grips[i][row].map(v=>row===7?v:v*h/fighterHeight[i]);
 const state=m?weaponPath(i,m,m.t,rest):{angle:rest,dx:0,dy:0};
 const scale=i===4?.8:.92;
 if(m&&!spin&&m.t>=m.wind*.6&&m.t<m.wind+.19){
   const reach=[82,90,116,68,38,0,61,0,101,100][motion]*scale;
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
 if(motion===6)grasp(i,...(hands?hands.slice(2):offHand[row]),spin?Math.PI:-2.28-(state.angle-rest)*.72,a,.87,true);
 grasp(i,x,y,spin?0:state.angle,a,i===3?1.09:scale)
}
// One wrist joint drives the palm, weapon shaft and curled fingers together.
// Paint their overlapping surfaces in depth order instead of masking a closed fist.
function grasp(i,x,y,angle,a,scale=1,back=false){
 const [leather,mid,light]={
   0:['#713523','#d5844b','#ffcc87'],1:['#572d79','#9355c9','#d799ff'],
   2:['#075454','#12978b','#59ead1'],3:['#873e25','#dc8448','#ffd190'],
   4:['#343e7f','#829ddc','#effaff'],6:['#542044','#a45281','#efa5a0'],
   8:['#773525','#d17840','#ffbe72'],9:['#231b32','#4c4252','#918599'],11:['#a05231','#ee9f59','#ffdc9c']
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
 }else if(i===11){
   baton(-10,0,0,27);chain(17,0,33,0,1);baton(33,0,0,28)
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
 if(i===13||i===14||i===15)return;
 if(i>=11){c.save();c.translate(x,y);c.scale(h/100,h/100);linkedGear(i,0,null,a,true);c.restore();return}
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

// Atlas coordinates are normalized to 750 units. Keep each pose on the same baseline.
// Both fighters extend the upper and lower hand to the same contact points.
function pairedGrip(m,near,power){
 const dx=m.contactX??(m.reach||95)*Math.cos(m.angle||0);
 const dy=m.contactY??(m.reach||95)*Math.sin(m.angle||0);
 const guard=near?-14:32;
 return [guard+(Math.max(m.aimed?0:40,dx-7)-guard)*power,-39+(dy-(near?33:64)+39)*power]
}
function metalMan(row,x,y,h,m,trim){
 const sheet=extraSheets[6];
 if(!sheet.naturalWidth)return;
 const k=sheet.naturalWidth/750;
 const active=m&&m.t>=m.wind&&(m.signature||m.ultimate||row===2);
 if(!active){
   const [sx,sy,w,v]=[[24,2,207,242],[256,4,222,240],[501,6,248,238],
     [28,250,201,229],[254,255,231,240],[500,258,248,234],
     [20,501,212,245],[259,533,224,213],[501,504,240,241]][row];
   const scale=h/239;
   c.drawImage(sheet,sx*k,sy*k,w*k,v*k,x-w*scale/2,y-(v-5)*scale,w*scale,v*scale);
   return
 }
 const n=m.pulse||0,finish=m.signature&&m.finalPulse;
 const age=m.t-m.wind-(m.signature?n*m.interval:m.ultimate?ultimateBeats[7][n]:0);
 const strength=m.signature?clamp(1-(age-.018)/(finish?.102:m.interval-.018),0,1):
   clamp(1-(age-.04)/(m.ultimate?.2:.12),0,1);
 c.save();c.translate(x,y);c.scale(h/100,h/100);
 c.lineCap='round';
 const lean=4*strength;
 function arm(near){
   const striking=m.pair||near===(n%2===0);
   const power=striking?strength:0;
   const ax=(near?-19:13)+lean,ay=-51;
   const dx=m.contactX??(m.reach||95)*Math.cos(m.angle||0);
   const dy=m.contactY??(m.reach||95)*Math.sin(m.angle||0);
   const guard=near?-14:32;
   const tx=m.ultimate?(n?54:85):m.aimed?Math.max(0,dx-7):Math.max(40,dx-7);
   const ty=m.ultimate?(n?-105:-47):dy-(finish?76:m.pair?(near?33:64):near?41:49);
   const [gx,gy]=m.pair?pairedGrip(m,near,power):[guard+(tx-guard)*power,-39+(ty+39)*power];
   if(striking&&power>.55)for(const d of [-10,10])line(trim||'#86faff',1.4,ax,ay+d,gx,gy+d);
   line('#140d27',15,ax,ay,gx,gy);line('#373560',11,ax,ay,gx,gy);
   line('#8786ba',2,ax,ay-3,gx,gy-3);
   c.save();c.translate(ax,ay);c.rotate(Math.atan2(gy-ay,gx-ax));
   const length=Math.hypot(gx-ax,gy-ay);
   for(let j=12;j<length-18;j+=13){
     c.fillStyle='#1a122c';c.fillRect(j,-6,6,12);
     c.fillStyle='#be7621';c.fillRect(j+1,-6,4,12);
     c.fillStyle='#ffe48c';c.fillRect(j+1,-5,4,5)
   }
   c.restore();
   if(near){
     c.save();c.translate(ax,ay-3);c.beginPath();c.ellipse(0,0,13,10,0,0,Math.PI*2);c.clip();
     c.drawImage(sheet,518*k,84*k,70*k,45*k,-13,-10,26,20);c.restore()
   }
   c.save();c.translate(gx,gy);c.rotate(Math.atan2(gy-ay,gx-ax)*.85);
   const size=finish&&striking?1.23:near?1.05:1;
   c.scale(size,size);
   c.drawImage(sheet,665*k,81*k,83*k,68*k,-22,-15,37,30);
   c.restore()
 }
 arm(false);
 // Mask the baked-in gloves so the painted gauntlets can follow each hit.
 c.save();c.translate(lean-45,-100);c.scale(100/224,100/224);
 c.beginPath();c.moveTo(0,0);c.lineTo(164,0);c.lineTo(164,89);
 c.lineTo(148,99);c.lineTo(135,127);c.lineTo(211,154);c.lineTo(211,226);
 c.lineTo(0,226);c.lineTo(0,190);c.lineTo(69,150);c.lineTo(83,112);
 c.lineTo(72,78);c.lineTo(0,66);c.closePath();c.clip();
 c.drawImage(sheet,501*k,14*k,211*k,226*k,0,0,211,226);c.restore();
 arm(true);c.restore()
}

// Hand positions in the nine painted poses, normalized to a 200-unit cell.
function trioFrame(i,row){
 const bottoms=i===5?[187,186,186,182,188,188,194,190,191]:i===11?[180,177,179,159,169,174,179,183,181]:[180,178,179,150,172,175,185,177,182];
 const cuts=i===5?[0,194,397,600]:[0,186,382,600],band=Math.floor(row/3);
 return {sx:row%3*200,sy:cuts[band],v:cuts[band+1]-cuts[band],floor:band*200+bottoms[row]}
}
function trioPose(i,row,x,y,h){
 const img=i===5?ontro:extraSheets[i-4];
 if(!img.naturalWidth)return;
 const {sx,sy,v,floor}=trioFrame(i,row),k=img.naturalWidth/600,s=h/180;
 c.drawImage(img,sx*k,sy*k,200*k,v*k,x-100*s,y-(floor-sy)*s,200*s,v*s)
}
function chain(x,y,ex,ey,sag=0){
 const count=Math.max(2,Math.ceil(Math.hypot(ex-x,ey-y)/7));
 for(let j=0;j<count;j++){
   const u=(j+.5)/count;
   c.save();c.translate(x+(ex-x)*u,y+(ey-y)*u+sag*4*u*(1-u));c.rotate(Math.atan2(ey-y+4*sag*(1-2*u),ex-x));
   oval('#100e22',0,0,5.8,3.6);oval(j%2?'#79758b':'#eee4e6',0,-.4,4.7,2.4);oval('#312b45',0,0,2.6,1);c.restore()
 }
}
function wreckBall(x,y,r,rotation){
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(r/16,r/16);
 for(let j=0;j<8;j++){
   c.rotate(tau/8);poly('#100d20',-6,-12,0,-23,6,-12);poly('#c7b9c6',-4,-13,0,-21,4,-13);poly('#574761',0,-21,4,-13,0,-13)
 }
 oval('#100c1d',0,0,17);oval('#443550',0,0,15.5);oval('#71617a',-3,-4,11);
 for(const [u,v] of [[-7,-5],[7,-4],[0,8]]){
   poly('#271e35',u-5,v,u,v-6,u+5,v,u,v+4);poly('#e9c4a5',u-4,v,u,v-5,u+4,v);poly('#98767c',u-4,v,u,v+3,u+4,v)
 }
 c.restore()
}
function baton(x,y,angle,length){
 c.save();c.translate(x,y);c.rotate(angle);
 c.lineCap='round';
 const pulse=Math.sin(clock*6);
 line('rgba(20,255,114,.13)',20+2*pulse,0,0,length,0);
 line('rgba(41,255,143,.28)',14+pulse,0,0,length,0);
 line('rgba(140,255,184,.78)',10,0,0,length,0);
 line('#0e0a21',8,0,0,length,0);line('#155e49',5,0,0,length,0);line('#7eff93',1,0,-1,length,-1);
 for(const j of [1,length-2])line('#ffc842',2,j,-3,j,3);
 c.restore()
}
function cobraHands(row,scale){
 const hands=[[148,101,79,102],[151,96,69,95],[175,80,72,103],[155,65,73,72],[150,88,68,99],[150,73,80,98],[144,16,80,96],[145,114,74,115],[111,61,62,87]];
 const floor=trioFrame(11,row).floor-Math.floor(row/3)*200;
 return hands[row].map((v,j)=>(v-(j%2?floor:100))*scale/1.8)
}
function linkedGear(i,row,m,accent,portrait=false,scale=1){
 const hands=
 [[154,91,96,90],[165,85,89,95],[180,70,72,94],[164,61,92,65],[162,68,87,87],[154,53,85,79],[165,90,73,0],[164,118,87,122],[167,101,58,38]];
 const [x,y,bx,by]=i===11?cobraHands(row,1):hands[row].map((v,j)=>(v-(j%2?trioFrame(i,row).floor-Math.floor(row/3)*200:100))/1.8);
 const age=m?m.t-m.wind:0,active=m&&age>=0,aim=m?.angle||0;
 c.save();c.lineCap='round';
 if(i===11){
   for(const d of [-1,1]){
     const gx=d>0?x:bx,gy=d>0?y:by;
       const a=-1.32,bend=d>0?1.12:2.06;
       const ex=gx+11*Math.cos(a),ey=gy+11*Math.sin(a);
       const hx=ex+7*Math.cos(bend)+9*d,hy=ey+7*Math.sin(bend);
       baton(gx-8*Math.cos(a),gy-8*Math.sin(a),a,19);
       chain(ex,ey,hx,hy,-5);baton(hx,hy,bend,portrait?18:23)
     oval('#170d24',gx,gy,5,5);oval('#f7ab61',gx,gy,4,4);line('#b65b43',1,gx-3,gy,gx+3,gy)
   }
 }else{
   let ex=x+(portrait?6:11),ey=-13,r=portrait?10:12;
   if(active&&!m.ultimate){
     const pos=ballPath(m,age);
     ex=pos.x/scale;ey=pos.y/scale;r=pos.r/scale;
     if(m.signature){
       c.save();c.scale(1/scale,1/scale);c.translate(0,-44);c.rotate(aim);
       c.beginPath();c.ellipse(0,0,m.reach-8,32,0,pos.phase-1.2,pos.phase);
       c.strokeStyle=accent;c.lineWidth=5;c.globalAlpha=.68;c.stroke();c.restore()
     }
   }
   chain(bx,by,x,y,8);chain(x,y,ex,ey,active?0:4);wreckBall(ex,ey,r,active?age*12:.28);
   for(const [u,v] of [[bx,by],[x,y]]){oval('#190f23',u,v,6);for(let j=-3;j<=3;j+=3)line('#88758c',2,u-3,v+j,u+3,v+j)}
 }
 c.restore()
}


// The waist stays attached to a grounded coil. Only the free end uncoils to strike.
function hawa(x,y,h,row,m=null,f=null){
 const sheet=extraSheets[9],cell=sheet.naturalWidth/2;
 if(!cell)return;
 const moving=row===1,phase=clock*(moving?11:3),wave=Math.sin(phase);
 const age=m?m.t-m.wind:0,spin=m&&(m.signature||m.ultimate);
 const extend=m?clamp(m.t/m.wind,0,1)*clamp((m.end-m.t)/(spin?.12:.11),0,1):0;
 const turn=spin?Math.max(0,age)*tau/(m.ultimate?.12:.11):0;
 const pose=spin?3:m&&age>=0&&extend>.3?2:moving?1:0;
 const waistX=wave*(moving?4:1)+(m?extend*4:0),waistY=-46+wave*(moving?1.5:.8);
 const reach=m?.reach||0;
 const angle=spin?0:(m?.angle||0)+(m?.chain===2?1:-1)*clamp(-age*9,-.5,1);
 const float=f&&!f.ground?-7:0;
 const tipX=spin?reach*Math.cos(turn):reach*Math.cos(angle);
 const tipY=spin?-40+Math.sin(turn)*32:-42+reach*Math.sin(angle);
 const mix=(a,b)=>a+(b-a)*extend;
 const ex=mix(-37+wave*4,tipX),ey=mix(-65+wave*4,tipY);
 c.save();c.translate(x,y);c.scale(h/100,h/100);c.lineCap='round';
 function tail(points,start,end,rings){
   const [a,b,d,e,g,k,l,n]=points;
   const path=[];
   for(let j=0;j<=24;j++){
     const t=j/24,u=1-t;
     path.push([a*u**3+3*d*t*u*u+3*g*t*t*u+l*t**3,b*u**3+3*e*t*u*u+3*k*t*t*u+n*t**3,start+(end-start)*t])
   }
   // Follow the curve normal so the belly and scales turn with the tail.
   const edge=path.map(([px,py,w],j)=>{
     const prev=path[Math.max(0,j-1)],next=path[Math.min(24,j+1)];
     const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1;
     return offset=>[px-dy*w*offset/len,py+dx*w*offset/len]
   });
   function band(color,lo,hi){
     c.fillStyle=color;c.beginPath();
     for(const at of edge)c.lineTo(...at(lo));
     for(let j=24;j>=0;j--)c.lineTo(...edge[j](hi));
     c.closePath();c.fill()
   }
   band('#061c20',-.5,.5);band('#006347',-.435,.435);
   band('#07a26a',-.19,.4);band('#56e29c',.22,.31);
   if(rings&&ex>anchor)band('#c2e95c',.23,.42);
   else band('#c2e95c',-.42,-.23);
   for(let j=2;j<22;j+=3){
     line('#073f39aa',.65,...edge[j](-.4),...edge[j+1](-.18),...edge[j](.15),...edge[j+1](.36))
   }
   if(rings)for(const j of [18,20]){
     const [px,py,w]=path[j],[qx,qy]=path[j+1];
     c.save();c.translate(px,py);c.rotate(Math.atan2(qy-py,qx-px));
     line('#372019',4,0,-w*.5,0,w*.5);line('#ffc631',2.8,0,-w*.5,0,w*.5);
     line('#fff6ac',1.6,0,-w*.4,0,-w*.15);c.restore()
   }
 }
 const anchor=-24+wave*(moving?6:1);
 const whip=()=>tail([anchor,-13+float,mix(-58,ex*.3),mix(-19,ey+32),mix(-63,ex*.76),mix(-53,ey-22),ex,ey],18,1,true);
 const front=spin?Math.sin(turn)>0:extend>.4;
 if(spin&&age>=0){
   c.save();c.translate(0,-40);c.scale(1,32/reach);
   for(let j=0;j<12;j++){
     c.beginPath();c.arc(0,0,reach*extend,turn-j*.26-.28,turn-j*.26);
     c.globalAlpha=(12-j)/15;c.lineWidth=9;c.strokeStyle=f?.trim||'#60ffbb';c.stroke()
   }
   c.restore()
 }
 oval('#062720',anchor,-13+float,9.5);oval('#00895c',anchor,-13+float,8);
 if(!front)whip();
 tail([waistX,waistY,waistX+14,-15+float,6,-8+float,anchor,-13+float],21,19,false);
 const [bx,by]=[[355,406],[303,444],[265,425],[330,427]][pose];
 c.save();c.translate(waistX,waistY);
 c.rotate(row===5?-.26:spin?.15*Math.sin(turn):m?.strong?-.23*(1-extend):0);
 const s=.132;
 if(pose===2){
   c.fillStyle='#004436';c.fillRect((112-bx)*s,(198-by)*s,89*s,67*s);
   c.beginPath();c.rect(-bx*s,-by*s,640*s,640*s);
   c.rect((113-bx)*s,(199-by)*s,87*s,65*s);c.clip('evenodd')
 }
 c.drawImage(sheet,pose%2*cell,Math.floor(pose/2)*cell,cell,cell,-bx*s,-by*s,640*s,640*s);
 c.restore();
 if(front)whip();
 c.restore()
}

// Four independent arms run from the backpack to the feet or strike points.
function hexa(x,y,h,f={}){
 const sheet=extraSheets[10],cell=sheet.naturalWidth/2;
 if(!cell)return;
 const m=f.move,run=!m&&!f.stun&&f.ground&&Math.abs(f.vx)>92;
 const age=m?m.t-m.wind:0,hold=m?.signature&&m.grabbed!=null;
 const row=m?(m.signature||m.ultimate||age<0?3:2):run||f.ground===false?1:0;
 const phase=f.stride||0,drift=Math.sin(clock*3);
 const lift=row===1?12+1.5*Math.sin(phase*tau*2):0;
 const [cx,feet,hub]=[[355,601,291],[315,518,242],[320,584,266],[355,589,281]][row];
 const scale=.151,base=(hub-cx)*scale,sy=-45-lift;
 c.save();c.translate(x,y);c.scale(h/100,h/100);c.lineCap='round';c.lineJoin='round';
 if(f.stun)c.rotate(-.19);
 const tips=[];
 for(let j=0;j<4;j++){
   const high=j<2,side=j%2?1:-1,sign=high?-1:1;
   let tx=side*(high?31:43),ty=(high?-84:-19)+side*drift*3-lift*.4;
   let rotation=side===1?2.75:.39,amount=0;
   if(run&&!high){
     const u=(phase+(j===3?.5:0))%1;
     tx=u<.5?26-104*u:-26+104*(u-.5);
     ty=-14-18*Math.max(0,-Math.sin(u*tau));rotation=Math.PI/2
   }else if(run){tx+=Math.cos(phase*tau)*6-8;ty+=10}
   if(m){
     const reach=m.reach||110,dir=m.ultimate?0:m.angle||0;
     let ex=m.contactX??reach*Math.cos(dir),ey=(m.contactY??reach*Math.sin(dir))-43;
     const pulse=t=>clamp(1+t/.055,0,1)*clamp(1-(t-.018)/.093,0,1);
     amount=pulse(age);
     if(m.clawGap)amount=pulse(age-[0,2,3,1][j]*m.clawGap);
     if(m.signature){
       if(j===0||j===3)amount=hold?1:age<0?pulse(age):m.finalPulse?pulse(age-.51):pulse(age);
       else{
         const start=j===1?.102:.204;
         amount=Math.max(pulse(age-start),pulse(age-start-.204),pulse(age-.51))
       }
     }
     if(m.ultimate){
       const a=j*tau/4+age*3.8,r=reach*(1-.72*pulse(age-.135*Math.max(0,m.pulse)));
       amount=clamp(m.t/m.wind,0,1)*clamp((m.end-m.t)/.17,0,1);
       ex=Math.cos(a)*r;ey=-44+Math.sin(a)*r*.46;rotation=a+Math.PI
     }
     const offset=sign*(j===0||j===3?23:8);
     if(!m.ultimate){
       ex-=Math.cos(dir)*7+Math.sin(dir)*offset;ey+=Math.cos(dir)*offset-Math.sin(dir)*7;
       rotation=amount>.22?dir-sign*.37:rotation
     }
     tx+=(ex-tx)*amount;ty+=(ey-ty)*amount
   }
   const bend=side*(high?60:48)*(1-amount);
   const ax=base+bend+amount*(tx-base)*.32,ay=sy+sign*(high?36:23);
   const bx=tx+bend*.35-amount*(tx-base)*.25,by=ty+sign*(high?14:12);
   for(const [color,width,dy] of [['#0b0719',8,0],['#433451',5.6,0],['#a890ad',1.25,-1.65],[f.trim||'#d42455',1,1.7]]){
     c.beginPath();c.moveTo(base,sy+dy);c.bezierCurveTo(ax,ay+dy,bx,by+dy,tx,ty+dy);
     c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   for(let k=1;k<8;k++){
     const t=k/8,u=1-t;
     const px=u**3*base+3*u*u*t*ax+3*u*t*t*bx+t**3*tx;
     const py=u**3*sy+3*u*u*t*ay+3*u*t*t*by+t**3*ty;
     c.save();c.translate(px,py);
     c.rotate(Math.atan2(u*u*(ay-sy)+2*u*t*(by-ay)+t*t*(ty-by),u*u*(ax-base)+2*u*t*(bx-ax)+t*t*(tx-bx)));
     line('#10091b',3,-.5,-3,-.5,3);line(k%2?'#ffc078':'#756087',1.45,0,-3,0,3);c.restore()
   }
   tips.push([tx,ty,rotation,amount])
 }
 c.drawImage(sheet,row%2*cell,Math.floor(row/2)*cell,cell,cell,-cx*scale,-feet*scale-lift,640*scale,640*scale);
 for(const [tx,ty,rotation,amount] of tips){
   c.save();c.translate(tx,ty);c.rotate(rotation);
   if(amount>.6)oval('#ff205544',0,0,13,10);
   for(const d of [-1,1]){
     c.save();c.scale(1,d);
     poly('#0b0719',-6,0,-1,-8,7,-9,14,-3,5,-5,1,0);
     poly('#bcb2e0',-4,0,-1,-7,7,-8,12,-4,4,-6,0,0);
     line('#fff8ff',1,0,-7,7,-8);c.restore()
   }
   poly('#160d23',-7,0,3,-3,15,0,3,3);
   poly('#e1daff',0,0,4,-2,13,0,4,2);
   oval('#170923',0,0,6);oval('#ffb044',0,0,4.7);oval(f.trim||'#e70845',0,0,3.7);oval('#fff6fb',1,-1,1.4);
   c.restore()
 }
 c.restore()
}

// Two hinged jet legs. The same foot targets drive the knee bend and exhaust.
function blitz(x,y,h,f={}){
 const sheet=extraSheets[11],cell=sheet.naturalWidth/2;
 if(!cell)return;
 const m=f.move,stomp=m?.signature,run=!m&&f.ground&&Math.abs(f.vx)>92;
 const age=m?m.t-m.wind:0,beat=m?.ultimate&&age>.095?1:0;
 const t=age-beat*.19,step=(f.stride||0)*tau;
 const power=m&&!stomp?clamp(1+t/(m.strong?.105:.055),0,1)*clamp((.155-t)/.12,0,1):0;
 const raise=stomp&&age<0?Math.sin(Math.PI*m.t/m.wind):0;
 const impact=stomp&&age>=0?clamp(1-age/.16,0,1):0;
 const frame=stomp?3:m?2:run?1:0;
 const waist=-43+(run?1.6*Math.cos(2*step):impact*8-raise*4+(f.landing?3:0));
 const shift=power*10+(run?3:0),color=f.trim||'#25eaff';
 c.save();c.translate(x,y);c.scale(h/100,h/100);c.lineCap='round';c.lineJoin='round';
 if(f.stun)c.rotate(-.2);
 function leg(side){
   const front=side===1,hip=shift+side*7,phase=step+(front?0:Math.PI);
   let ax=side*20,ay=-7,rot=0;
   const kick=power&&side===(beat?-1:m.leg||1);
   if(run){
     ax=25*Math.cos(phase);ay-=Math.max(0,-Math.sin(phase))*21;
     rot=clamp(-ax/26,0,.95)
   }else if(stomp&&front){
     ax+=raise*5;ay-=raise*34;rot=-raise*.45
   }else if(kick){
     const base=m.vertical?m.vertical*.85:m.ultimate?(beat?-.31:.16):m.angle||0;
     const arc=base+clamp(-t*6,-.4,.5)*(m.strong?1:.42);
     const length=clamp((m.contactX??m.reach)-9,40,m.strong?78:71);
     ax+=(length*Math.cos(arc)-ax)*power;
     ay+=(-44+length*Math.sin(arc)-ay)*power;
     rot=power*(arc-1.24)
   }else if(f.ground===false){ax-=10;ay-=front?19:8}
   else if(power){ax-=power*(front?24:4)}
   const dx=ax-hip,dy=ay-waist,len=Math.max(1,Math.hypot(dx,dy));
   const bend=Math.sqrt(Math.max(0,22*22-len*len/4));
   const kx=hip+dx*.5+dy/len*bend,ky=waist+dy*.5-dx/len*bend;
   if(kick||run||impact&&front){
     c.save();c.globalAlpha*=kick?power:run?.7:impact;
     const tail=kick?37:19;
     poly('#0ceaff88',ax,ay-7,ax-tail,ay+3,ax,ay+6);
     line('#bcffff',2,ax-tail*.7,ay+1,ax,ay);c.restore()
   }
   line('#100c21',17,hip,waist,kx,ky);
   line('#535267',12,hip,waist,kx,ky);
   line('#0c0b20',19,hip,waist,hip+dx*.09+(kx-hip)*.4,waist+(ky-waist)*.42);
   line('#ffca0b',3,hip-6,waist+1,hip-6+(kx-hip)*.49,waist+(ky-waist)*.51);
   c.save();c.translate(kx,ky);c.rotate(Math.atan2(ay-ky,ax-kx));
   const l=Math.hypot(ax-kx,ay-ky);
   line('#0d0b20',15,0,0,l,0);line('#60617d',11,0,0,l,0);
   poly('#ffb600',2,-6,l*.46,-8,l,-4,l,2,l*.38,6,3,4);
   line('#fff780',2,5,-4,l*.46,-6,l*.79,-4);c.restore();
   oval('#100d22',kx,ky,8.6);oval('#9792b0',kx,ky,6.6);oval('#083449',kx,ky,5.5);
   oval(color,kx,ky,4);oval('#fff',kx+1,ky-1,1.6);
   c.save();c.translate(ax,ay);c.rotate(rot);
   poly('#0c0a19',-9,7,-9,-1,-5,-8,3,-9,12,-4,15,2,15,7);
   poly('#ffcc12',-6,-1,-4,-6,3,-6,10,-3,6,3,-4,3);
   poly('#b6b3d0',5,4,6,-3,10,-2,13,1,13,4);
   line(color,2,-6,2,-6,-2);c.restore()
 }
 leg(1);leg(-1);
 c.save();c.translate(shift,waist+1);
 c.rotate(stomp?-.14*raise:power*-.14);
 const [bx,by]=[[335,548],[178,546],[402,523],[351,526]][frame];
 const s=.11;
 c.drawImage(sheet,frame%2*cell,Math.floor(frame/2)*cell,cell,cell,-bx*s,-by*s,640*s,640*s);
 c.restore();c.restore()
}
