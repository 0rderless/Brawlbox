'use strict';
const $=id=>document.getElementById(id), game=$('game'), ctx=game.getContext('2d');
let c=ctx,W,H,dpr,S,X,Y;
const roster=[
 ['KAI','#ff5945','Ember katana','Flash cut',91,10,.27],
 ['NYX','#aa77ff','Moon scythe','Soul sweep',111,12,.36],
 ['FINN','#31d8bc','Tide spear','Riptide',134,9,.33],
 ['BOLT','#ffb929','Thunder hammer','Quake',88,16,.46],
 ['LUX','#59b7ff','Frost claws','Blitz',68,7,.20],
 ['ONTRO','#889ad1','Dual pistols','Crossfire',254,7,.26]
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
 {name:'Skybridge', ledges:[]},
 {name:'Neon Heights',art:'neon',color:'#ff65d6',ledges:[[-344,-194,-76],[-94,94,-171],[194,344,-76]]},
 {name:'Frostfall',art:'frost',color:'#8df7ff',ledges:[[-295,-77,-148],[50,285,-84]]},
 {name:'Ember Forge',art:'ember',color:'#ff9535',ledges:[[-344,-238,-140],[-130,130,-68],[238,344,-140]]},
 {name:'Sunken Crown',art:'crown',color:'#fadc6e',ledges:[[-240,-55,-79],[55,240,-79],[-85,85,-184]]},
 {name:'Wildspire',art:'wild',color:'#a2f174',ledges:[[-337,-158,-62],[-134,37,-115],[94,297,-166]]}
];
let map=0, difficulty=0, pads, camera=1;
const levels=['Rookie','Rival','Ace','Elite','Legend'];
try{
 const prefs=JSON.parse(localStorage.brawlSettings);
 if(maps[prefs.map])map=prefs.map;
 if(levels[prefs.difficulty])difficulty=prefs.difficulty;
}catch{}
const ontro=new Image();
const backgrounds=new Map();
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
 const current=backgrounds.get(map);
 const scene=current?.naturalWidth?current:sky;
 if(scene.naturalWidth){
   const z=Math.max(W/scene.width,H/scene.height);
   c.drawImage(scene,(W-scene.width*z)/2,(H-scene.height*z)/2,scene.width*z,scene.height*z);
 }
 if(map===1)box(gradient(0,H,'#1b094dcb','#ea549198','#ff904184'),0,0,W,H);
 if(map===2)box(gradient(0,H,'#06236c99','#4e52bb40','#5132b872'),0,0,W,H);
 c=ctx;
 pads=[[-360,360,0],...maps[map].ledges];
}
window.onresize=resize;
sky.onload=resize;
sky.src='art/sky.webp';
maps.forEach((stage,i)=>{
 if(!stage.art)return;
 const image=new Image();
 backgrounds.set(i,image);
 image.onload=()=>{if(map===i)resize()};
 image.src='art/'+stage.art+'.webp';
});
resize();
