const vm=require('vm'),assert=require('assert')
const fake=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})})
const els={},el=()=>({children:[],style:fake,classList:fake,append(...a){this.children.push(...a)},getContext:()=>fake})
let document={getElementById:id=>els[id]??=el(),createElement:el,querySelectorAll:()=>[]}
vm.runInNewContext(['core','art','controls','combat','scene'].map(n=>require('fs').readFileSync('src/'+n+'.js','utf8')).join('\n')+`
function run(n){for(let i=0;i<n&&!paused;i++)step(1/120);render(1)}
for(choice=0;choice<5;choice++){
 start('train');p.x=60;request('attack');release('attack');run(22);assert(b.percent===roster[choice][5]);console.log(choice,b.percent);
 start('train');p.x=40;request('attack');run(48);release('attack');run(30);assert(b.percent===2*roster[choice][5])
 start('train');p.x=55;request('special');run(26);assert(b.percent>0);start('train');request('dodge');run(10);assert(p.inv>0);start('train');request('jump');run(20);assert(p.y<0);
 start('train');p.x=403;run(200);assert(p.ground&&p.x>0&&p.x<=360);
 start('duel');run(1200);console.log('bot',p.percent,p.lives);assert(p.percent>0||p.lives<3)
}
choice=0;start('train');onpointerdown({target:game,pointerId:1,clientX:100,clientY:280});onpointermove({pointerId:1,clientX:160,clientY:280});run(50);onpointerdown({target:{id:'attack',classList:fake},pointerId:2});onpointerup({pointerId:2});run(20);console.log('multi',p.x,b.percent);assert(b.percent>0)

start('train');request('throw');run(45);assert(b.percent===11);run(430);assert(!p.toss)
start('train');request('jump');run(10);request('dodge');run(3);request('special');run(2);assert(p.move.signature&&p.hover>0)
start('train');request('jump');run(16);request('special');run(5);assert(!p.air&&p.vy<0)
start('train');p.x=55;for(let n=0;n<3;n++){request('light');run(41)}assert(best===3)
start('duel');b.lives=1;b.x=600;run(1);assert(over&&paused)
for(map=0;map<3;map++){
 resize();assert(pads.length===3-map);
 for(difficulty=0;difficulty<3;difficulty++){
   start('duel');run(7200);assert(Number.isFinite(p.x+b.y+camera))
 }
}
console.log('Combat and control checks passed')
function flick(x,y){
 const base={pointerId:71,target:{id:'attack',classList:fake},clientX:700,clientY:315};
 onpointerdown(base);
 const end={...base,clientX:base.clientX+x,clientY:base.clientY+y};
 onpointermove(end);
 onpointerup(end)
}
map=0;resize();
for(const setting of [false,true]){
 assist=setting;
 for(choice=0;choice<5;choice++){
   drill=1;start('train');flick(4,-35);run(14);
   assert(b.vy< -500&&p.move.hit&&!p.toss,'launcher');
   request('jump');run(12);assert(p.y<0&&!p.move,'chase');
   drill=2;start('train');run(50);assert(b.waiting&&b.y===0);
   flick(0,26);run(16);assert(b.vy>700&&b.y>0,'spike');
   run(40);assert(b.waiting&&notice.includes('KO'),'offstage KO');
   drill=1;start('train');flick(0,38);run(14);
   assert(b.vy<0&&notice==='BOUNCE','floor bounce');
   drill=0;start('train');p.x=150;b.x=210;p.y=b.y=-112;
   request('spike');run(18);assert(b.y> -112&&b.vy>0,'platform spike');
   start('train');flick(52,3);run(4);assert(p.toss,'throw');
 }
}
console.log('All five loadouts passed swipe, chase, bounce, platform and KO tests with Assist on and off')
`,{window:fake,Image:class {naturalWidth=1619;width=1672;height=941},fake,document,assert,console,innerWidth:844,innerHeight:390,devicePixelRatio:2,requestAnimationFrame(){},onresize:null,onpointerup:null,onpointerdown:null,onpointermove:null,onpointercancel:null,onkeydown:null,onkeyup:null,onblur:null})
