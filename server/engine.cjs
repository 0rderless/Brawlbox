// The same combat rules run on both sides. Only this repository's source is evaluated.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=['data','combat'].map(name=>fs.readFileSync(path.join(__dirname,'../src/'+name+'.js'),'utf8')).join('\n');
const program=new vm.Script(source+`
let p,b,clock=0,fx=[],freeze=0,shake=0,camera=1,over=false,mode='duel',damage=0,hits=0,best=0;
const W=844,Y=246,S=.8,clamp=(v,a,z)=>Math.min(z,Math.max(a,v)),tau=Math.PI*2;
const pads=[...maps[arena].ledges,[-360,360,0]].sort((a,b)=>a[2]-b[2]);
let notice='',until=0,winner=-1;
function announce(s){notice=s;until=clock+.6}
function tone(){}
function finishFight(u){winner=u.slot}
units=ids.map((id,slot)=>Object.assign(spawn(id,slot?114:-114),{slot,team:slot,remote:true,inputX:0,inputY:0,auto:true}));
[p,b]=units;
({
 input(i,x,y,assist,commands){
   const u=units[i];u.inputX=x;u.inputY=y;u.auto=assist;
   for(const [k,charge,aim] of commands)u.queue={k,charge,aim,until:clock+.19}
 },
 tick(){if(!over)step(1/120);return winner},
 state(){return {units,clock,camera,pan,shake,fx:fx.slice(-22),notice:clock<until?notice:''}}
})
`);
module.exports=(ids,arena)=>program.runInNewContext({ids,arena});
