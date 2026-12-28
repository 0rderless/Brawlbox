'use strict';
const roster=[
 ['KAI','#ff5945','Ember katana','Phoenix rush',98,10,.29],
 ['NYX','#aa77ff','Moon scythe','Lunar vortex',111,11,.34],
 ['FINN','#31d8bc','Tide spear','Ghostfire',126,9,.32],
 ['BOLT','#ffb929','Thunder hammer','Stormbreak',109,13,.37],
 ['LUX','#59b7ff','Frost claws','Glacier cage',82,8,.23],
 ['ONTRO','#889ad1','Dual pistols','Ricochet storm',187,8,.32],
 ['NECROMANCER','#9d53ff','Twin daggers','Reaper spin',102,11,.33],
 ['KRAKEN','#ff8231','Iron fists','Magma breath',96,12,.34],
 ['VESPER','#19cabb','Pirate cutlass','Black sail',105,10,.30],
 ['RUNE','#e2b33b','Sun staff','Sand cyclone',118,10,.33],
 ['ZURI','#cf68ff','Black flame','Void burst',245,11,.52]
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
 ['Phoenix cut',182,26,.55],['Eclipse',205,23,1.24],['Riptide',227,22,.4],
 ['Thunderfall',180,27,1.37],['Whiteout',156,23,.69],['Midnight volley',251,19,.31],
 ['Soul prison',175,21,1.18],['Abyss breaker',166,28,.97],
 ['Cyclone',195,24,1.03],['Solar flare',214,22,1.45],['Dark nova',205,24,.85]
];
let units=[],pan=0;
