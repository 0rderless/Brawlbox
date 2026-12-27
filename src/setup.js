'use strict';
const tactics=[
 {delay:.74,wind:.2,dodge:0,speed:.69,description:'Slow reactions and simple attacks'},
 {delay:.49,wind:.15,dodge:.1,speed:.84,description:'Closes gaps and uses specials'},
 {delay:.31,wind:.105,dodge:.23,speed:.93,description:'Dodges and attempts launchers'},
 {delay:.21,wind:.065,dodge:.35,speed:1,description:'Chases launches and spikes'},
 {delay:.13,wind:.035,dodge:.52,speed:1,description:'Fast counters and aerial pressure'}
];
function refreshSettings(){
 $('rank').textContent='Bot · '+levels[difficulty];
 try{localStorage.brawlSettings=JSON.stringify({map,difficulty})}catch{}
}
function closePicker(){
 $('picker').hidden=true;
 $('home').hidden=false
}
function showPicker(stages,nextMode){
 const list=$('options');
 $('home').hidden=true;
 $('picker').hidden=false;
 $('pickTitle').textContent=stages?(nextMode==='train'?'Training · Choose a map':'Play · Choose a map'):'Bot difficulty';
 list.className=stages?'maps':'levels';
 list.replaceChildren();
 (stages?maps:levels).forEach((entry,i)=>{
   const option=document.createElement('button');
   option.setAttribute('aria-pressed',String(i===(stages?map:difficulty)));
   if(stages){
     const preview=document.createElement('div');
     preview.className='preview';
     preview.style.backgroundImage='url("art/'+(entry.art||'sky')+'.webp")';
     if(i===1)preview.style.filter='hue-rotate(115deg) brightness(.77)';
     if(i===2)preview.style.filter='hue-rotate(38deg) brightness(.88)';
     for(const [l,r,y] of [[-360,360,0],...entry.ledges]){
       const ledge=document.createElement('i');
       ledge.style.left=(50+l/9)+'%';
       ledge.style.width=(r-l)/9+'%';
       ledge.style.top=(74+y/4)+'%';
       ledge.style.borderColor=entry.color||'#ffd469';
       preview.append(ledge);
     }
     const count=document.createElement('span');
     count.textContent=entry.ledges.length+1+' platforms';
     option.append(preview,entry.name,count)
   }else{
     const hint=document.createElement('span');
     hint.textContent=tactics[i].description;
     option.append(entry,hint)
   }
   option.onclick=()=>{
     if(stages){map=i;resize()}else difficulty=i;
     refreshSettings();
     closePicker();
     if(stages){
       drill=0;
       start(nextMode)
     }
   };
   list.append(option)
 })
}
$('rank').onclick=()=>showPicker(false);
$('back').onclick=closePicker;
refreshSettings();

// Positions are fractions of the usable travel for each control.
const movable=['jump','attack','special','dodge','stickHandle','hud','readout','drill'];
let layouts={},editing=false,returnToMenu=false,dragging=null,draft={};
try{layouts=JSON.parse(localStorage.brawlHud)||{}}catch{}
function orientationKey(){return W>=H?'wide':'tall'}
function currentLayout(){return (editing?draft:layouts)[orientationKey()]||{}}
function stickHome(){
 const r=Math.min(W*.09,H*.15,76);
 const custom=currentLayout().stickHandle;
 const point=custom?place(custom,r*2,r*2):null;
 return point?{r,x:point.x+r,y:point.y+r,fixed:true}:
   {r,x:Math.max(73,W*.14),y:H-(H>W?H*.16:H*.23),fixed:false}
}
function travel(w,h){
 const safe=$('play');
 const css=window.getComputedStyle(safe);
 const x=8+(parseFloat(css?.paddingLeft)||0),y=8+(parseFloat(css?.paddingTop)||0);
 return {x,y,dx:Math.max(1,W-w-x-8-(parseFloat(css?.paddingRight)||0)),
             dy:Math.max(1,H-h-y-8-(parseFloat(css?.paddingBottom)||0))}
}
function place(pos,w,h){
 const {x,y,dx,dy}=travel(w,h);
 return {x:x+pos[0]*dx,y:y+pos[1]*dy}
}
function applyLayout(){
 const layout=currentLayout();
 for(const id of movable){
   const el=$(id);
   const point=layout[id];
   if(id==='stickHandle'){
     if(editing){
       const {r,x,y}=stickHome();
       el.style.cssText='width:'+2*r+'px;height:'+2*r+'px;left:'+(x-r)+'px;top:'+(y-r)+'px'
     }
     continue
   }
   el.classList.toggle('placed',!!point);
   if(point){
     const pos=place(point,el.offsetWidth,el.offsetHeight);
     el.style.left=pos.x+'px';el.style.top=pos.y+'px';
   }else{
     el.style.left='';el.style.top=''
   }
 }
}
function openEditor(fromHome){
 returnToMenu=fromHome;
 if(fromHome){drill=0;start('train')}
 clear();paused=true;editing=true;
 draft=JSON.parse(JSON.stringify(layouts));
 $('panel').hidden=true;
 $('editor').hidden=$('stickHandle').hidden=false;
 $('play').classList.add('editing');
 $('callout').hidden=true;
 window.requestAnimationFrame(applyLayout)
}
function finishEditor(save){
 if(save){
   layouts=draft;
   try{localStorage.brawlHud=JSON.stringify(layouts)}catch{}
 }
 editing=false;dragging=null;
 $('play').classList.remove('editing');
 $('editor').hidden=$('stickHandle').hidden=true;
 $('callout').hidden=false;
 if(returnToMenu)$('menu').onclick();
 else $('panel').hidden=false;
 applyLayout()
}
$('editHud').onclick=()=>openEditor(false);
$('layout').onclick=()=>openEditor(true);
$('restore').onclick=()=>{delete draft[orientationKey()];applyLayout()};
$('saveHud').onclick=()=>finishEditor(true);
$('cancelHud').onclick=()=>finishEditor(false);
$('flip').onclick=()=>$('editor').classList.toggle('bottom');
for(const id of movable){
 const el=$(id);
 el.addEventListener('pointerdown',e=>{
   if(!editing||dragging)return;
   e.preventDefault();
   const rect=el.getBoundingClientRect();
   dragging={id,pointer:e.pointerId,dx:e.clientX-rect.left,dy:e.clientY-rect.top};
   el.setPointerCapture(e.pointerId)
 });
 el.addEventListener('pointermove',e=>{
   if(!editing||dragging?.pointer!==e.pointerId||dragging.id!==id)return;
   const {x,y,dx,dy}=travel(el.offsetWidth,el.offsetHeight);
   const group=draft[orientationKey()]??={};
   group[id]=[clamp((e.clientX-dragging.dx-x)/dx,0,1),clamp((e.clientY-dragging.dy-y)/dy,0,1)];
   applyLayout()
 });
 el.addEventListener('lostpointercapture',()=>{if(dragging?.id===id)dragging=null});
 el.addEventListener('click',e=>{if(editing)e.stopImmediatePropagation()},true);
}
window.addEventListener('resize',()=>{dragging=null;clear();window.requestAnimationFrame(applyLayout)});
window.requestAnimationFrame(applyLayout);
