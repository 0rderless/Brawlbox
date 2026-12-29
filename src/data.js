'use strict';
const roster=[
 ['KAI','#ff5945','Ember katana','Phoenix rush',98,10,.29],
 ['NYX','#aa77ff','Moon scythe','Lunar vortex',111,11,.34],
 ['FINN','#31d8bc','Tide spear','Ghostfire',126,9,.32],
 ['BOLT','#ffb929','Thunder hammer','Stormbreak',109,13,.37],
 ['LUX','#59b7ff','Frost claws','Glacier cage',82,8,.23],
 ['ONTRO','#889ad1','Dual pistols','Ricochet storm',272,8,.32],
 ['NECROMANCER','#9d53ff','Twin daggers','Reaper spin',102,11,.33],
 ['THE PUNCHER','#36dfff','Titanium fists','Piston rush',101,11,.29],
 ['VESPER','#19cabb','Pirate cutlass','Black sail',105,10,.30],
 ['RUNE','#e2b33b','Sun staff','Sand cyclone',118,10,.33],
 ['ZURI','#cf68ff','Black flame','Void lance',245,11,.52],
 ['COBRA','#42ed8a','Dual nunchucks','Serpent rush',101,9,.26],
 ['WARDEN','#ff586a','Ball and chain','Wrecking spin',145,12,.43],
 ['HAWA','#34efa2','Emerald tail','Coil spin',118,8,.24],
 ['HEXA','#ff3864','Four mechanical claws','Crimson clutch',121,10,.34],
 ['BLITZ','#15edff','Jet greaves','Shock stomp',88,9,.25]
];
const maps = [
 {name:'Summit', ledges:[[-325,-154,-112],[154,325,-112],[-70,70,-76],[-227,-68,-224],[68,227,-224]]},
 {name:'Dusk', ledges:[[-365,-235,-83],[235,365,-83],[-105,105,-117],[-291,-151,-196],[151,291,-196],[-66,66,-244]]},
 {name:'Skybridge', ledges:[[-375,-247,-128],[-198,-62,-128],[62,198,-128],[247,375,-128],[-174,-20,-239],[20,174,-239]]},
 {name:'Neon Heights',art:'neon',color:'#ff65d6',ledges:[[-345,-200,-85],[200,345,-85],[-79,79,-142],[-350,-225,-208],[225,350,-208],[-58,58,-253]]},
 {name:'Frostfall',art:'frost',color:'#8df7ff',ledges:[[-342,-195,-69],[-163,-25,-131],[25,163,-83],[195,342,-151],[-309,-167,-205],[10,159,-222]]},
 {name:'Ember Forge',art:'ember',color:'#ff9535',ledges:[[-111,111,-101],[-360,-226,-93],[226,360,-93],[-246,-70,-224],[70,246,-224]]},
 {name:'Sunken Crown',art:'crown',color:'#fadc6e',ledges:[[-240,-64,-91],[64,240,-91],[-375,-252,-190],[252,375,-190],[-82,82,-214]]},
 {name:'Wildspire',art:'wild',color:'#a2f174',ledges:[[-354,-222,-74],[-180,-54,-123],[-9,122,-77],[174,326,-155],[-310,-177,-227],[-49,94,-220]]}
];
const ultimates=[
 ['Phoenix cut',182,26,.55],['Eclipse',205,23,1.24],['Dragon torrent',227,22,.4],
 ['Thunderfall',180,27,1.37],['Whiteout',156,23,.69],['Midnight volley',338,19,.31],
 ['Soul prison',175,21,1.18],['Steel uppercut',166,28,.97],
 ['Broadside',195,24,1.03],['Buried sun',214,22,1.45],['Dark nova',205,24,.85],
 ['Dragon cyclone',159,23,1.36],['Prison break',184,27,1.1],
 ['Emerald vortex',164,24,1.22],
 ['Ruby lockdown',162,24,.92],
 ['Overdrive',157,25,.65]
];
let units=[],pan=0;
// Time of each hit relative to release, in seconds. Damage is split across hits.
const ultimateBeats=[
 [0,.22],[0,.19,.39],[0,.105,.21,.315],[0],[0,.32],[0,.09,.18,.27,.36],
 [0,.15,.30,.45],[0,.24],[0,.18,.36],[0,.14,.28,.42],[0,.35],[0,.1,.2,.3,.4],[0,.38],[0,.12,.24,.36,.48],[0,.135,.27,.405],[0,.19]
];
const moveHints=[
 ['Dash through a rival and cut back.','Cross the dash path twice with flaming blade strikes.'],
 ['Pull opponents into the scythe.','Collapse a dark moon and launch trapped rivals upward.'],
 ['Breathe a long stream of fire.','Channel a piercing jet of white-hot dragon fire.'],
 ['Bring lightning down on both sides.','Mark the ground under a rival for a thunderbolt.'],
 ['Freeze nearby enemies between ice claws.','Trap opponents in ice, then shatter it.'],
 ['Bounce a volley off two angles.','Fire five shots through a narrow lane.'],
 ['Spin with both daggers.','Close a ring of spectral knives on nearby enemies.'],
 ['Unload ten rapid punches and launch on the last hit.','Drive a body blow into a rising uppercut.'],
 ['Ride a rising cutlass wave.','Call down three cannonballs along the deck.'],
 ['Lift opponents in a sand tornado.','Summon a sand pillar that carries enemies skyward.'],
 ['Channel a black beam that launches enemies.','Pull enemies into a black star, then detonate it.'],
 ['Dash into eight nunchuck strikes and a finishing kick.','Sweep enemies upward in an emerald whirlwind.'],
 ['Spin the wrecking ball three times. Each pass can hit on either side.','Bind nearby foes in chains and crush them with a giant iron ball.'],
 ['Chain two tail whips into a five-hit spin. Swipe to aim the finish.','Pull nearby enemies into a rising spiral and launch them.'],
 ['Trap a rival with two claws, strike with the others and throw. Swipe to aim.','Surround nearby rivals with four claws and crush them together.'],
 ['Stomp to damage and repel every nearby rival. Charge for extra range.','Strike twice with jet kicks and launch rivals forward.']
];

// Team matches stretch the walkable floor and ledges, keeping jump heights unchanged.
function infiniteMatch(){return mode==='infinite'||mode==='infiniteTeam'}
function teamArena(){return mode==='team'||mode==='infiniteTeam'||mode==='coop'}
function arenaEdge(){return teamArena()?540:360}
function arenaPads(index){
 const edge=arenaEdge(),scale=edge/360;
 const ledges=maps[index].ledges.map(([l,r,y])=>[l*scale,r*scale,y]);
 return [...ledges,[-edge,edge,0]].sort((a,b)=>a[2]-b[2])
}
function teamCamera(fighters){
 const live=fighters.filter(f=>!f.out&&!(f.returnTime>.66));
 const high=Math.min(0,...live.map(f=>f.returnTime?-190:f.y));
 const width=Math.max(arenaEdge(),...live.map(f=>Math.abs(f.x)))+Math.abs(pan)+62;
 return Math.min(W/(2*S*width),(Y-54)/(S*Math.max(132-high,24-pads[0][2])))
}

// Shared world-space path for Warden's chain tip, relative to his feet.
function ballPath(m,age){
 const r=m.signature?18:14;
 let along,across,phase;
 if(m.signature){
   phase=age*6*Math.PI/(m.end-m.wind)-Math.PI/2;
   along=(m.reach-8)*Math.cos(phase);
   across=32*Math.sin(phase)
 }else{
   const u=clamp(age/.056,0,1);
   const back=clamp((age-.056)/.108,0,1);
   phase=(m.chain===2?-1:1)*(u+back-1);
   along=32+(m.reach-40)*Math.sin((u-back)*Math.PI/2);
   across=phase*25
 }
 const aim=m.vertical?m.vertical*.5:m.angle;
 return {x:along*Math.cos(aim)-across*Math.sin(aim),
   y:-44+along*Math.sin(aim)+across*Math.cos(aim),r,phase}
}
