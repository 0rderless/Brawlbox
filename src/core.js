'use strict';
const $=id=>document.getElementById(id), game=$('game'), ctx=game.getContext('2d');
let c=ctx,W,H,dpr,S,X,Y;
const roster=[
 ['KAI','#ff5945','Ember katana','Flash cut',91,10,.27],
 ['NYX','#aa77ff','Moon scythe','Soul sweep',111,12,.36],
 ['FINN','#31d8bc','Tide spear','Riptide',134,9,.33],
 ['BOLT','#ffb929','Thunder hammer','Quake',88,16,.46],
 ['LUX','#59b7ff','Frost claws','Blitz',68,7,.20]
];
let choice=0,assist=true,mode='',paused=false,over=false,clock=0,p,b,fx=[],hits=0,best=0,damage=0,shake=0,freeze=0;
try{assist=localStorage.assist!=='false';choice=+localStorage.fighter||0;if(!roster[choice])choice=0}catch{}
const ink='#19152e',tau=Math.PI*2,clamp=(v,a,z)=>Math.max(a,Math.min(z,v));
function poly(color,...a){c.fillStyle=color;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function oval(color,x,y,w,h=w){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(color,w,...a){c.lineWidth=w;c.strokeStyle=color;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
function gradient(y,z,...colors){let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}

const maps = [
 {name:'Summit', ledges:[[-315,-144,-112],[144,315,-112]]},
 {name:'Dusk', ledges:[[-103,103,-117]]},
 {name:'Skybridge', ledges:[]}
];
let map=0, difficulty=0, pads, camera=1;
const levels=['Rookie','Rival','Ace'];
const heroes=new Image(), motion=new Image(), sky=new Image();
const bg=document.createElement('canvas');

function resize(){
 W=innerWidth;
 H=innerHeight;
 dpr=Math.min(2,devicePixelRatio);
 game.width=bg.width=W*dpr;
 game.height=bg.height=H*dpr;
 S=Math.min(W/956,H/492);
 X=W/2;
 Y=H*(H>W?.49:.63);
 c=bg.getContext('2d');
 c.scale(dpr,dpr);
 box(gradient(0,H,'#258ad2','#bef1ff','#77aac9'),0,0,W,H);
 if(sky.naturalWidth){
   const z=Math.max(W/sky.width,H/sky.height);
   c.drawImage(sky,(W-sky.width*z)/2,(H-sky.height*z)/2,sky.width*z,sky.height*z);
 }
 if(map===1)box(gradient(0,H,'#1b094dcb','#ea549198','#ff904184'),0,0,W,H);
 if(map===2)box(gradient(0,H,'#06236c99','#4e52bb40','#5132b872'),0,0,W,H);
 c=ctx;
 pads=[[-360,360,0],...maps[map].ledges];
}
window.onresize=resize;
sky.onload=resize;
sky.src='art/sky.webp';
resize();
