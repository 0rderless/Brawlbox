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
 endDrag();editing=false;
 $('play').classList.remove('editing');
 $('editor').hidden=$('stickHandle').hidden=true;
 $('callout').hidden=false;
 if(returnToMenu)$('menu').onclick();
 else $('panel').hidden=false;
 applyLayout()
}
$('editHud').onclick=()=>openEditor(false);
$('layout').onclick=()=>openEditor(true);
$('restore').onclick=()=>{endDrag();delete draft[orientationKey()];applyLayout()};
$('saveHud').onclick=()=>finishEditor(true);
$('cancelHud').onclick=()=>finishEditor(false);
$('flip').onclick=()=>$('editor').classList.toggle('bottom');
// Track fingers on the window. A control can leave its original container
// or lose pointer capture while it is changing from default to fixed positioning.
function beginDrag(id,kind,key,point){
 if(!editing||dragging)return;
 const rect=$(id).getBoundingClientRect();
 dragging={id,kind,key,dx:point.clientX-rect.left,dy:point.clientY-rect.top};
 $(id).classList.add('moving')
}
function moveDrag(point){
 if(!editing||!dragging)return;
 const {id,dx:grabX,dy:grabY}=dragging;
 const el=$(id);
 const {x,y,dx,dy}=travel(el.offsetWidth,el.offsetHeight);
 const group=draft[orientationKey()]??={};
 group[id]=[clamp((point.clientX-grabX-x)/dx,0,1),clamp((point.clientY-grabY-y)/dy,0,1)];
 applyLayout()
}
function endDrag(){
 if(dragging)$(dragging.id).classList.remove('moving');
 dragging=null
}
const activeTouch={capture:true,passive:false};
for(const id of movable){
 const el=$(id);
 el.addEventListener('touchstart',e=>{
   if(!editing||!e.changedTouches.length)return;
   if(e.cancelable)e.preventDefault();
   // Some browsers send pointerdown before touchstart for the same finger.
   if(dragging?.kind==='pointer'&&dragging.id===id)endDrag();
   const finger=e.changedTouches[0];
   beginDrag(id,'finger',finger.identifier,finger)
 },activeTouch);
 el.addEventListener('pointerdown',e=>{
   if(!editing||dragging)return;
   if(e.pointerType!=='touch')e.preventDefault();
   beginDrag(id,'pointer',e.pointerId,e)
 });
 el.addEventListener('click',e=>{
   if(editing){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
function trackFinger(e){
 if(dragging?.kind!=='finger')return;
 const finger=Array.from(e.changedTouches).find(t=>t.identifier===dragging.key);
 if(!finger)return;
 if(e.cancelable)e.preventDefault();
 if(e.type==='touchmove')moveDrag(finger);
 else endDrag()
}
function trackPointer(e){
 if(dragging?.kind!=='pointer'||dragging.key!==e.pointerId)return;
 if(e.type==='pointermove')moveDrag(e);
 else endDrag()
}
for(const type of ['touchmove','touchend','touchcancel'])window.addEventListener(type,trackFinger,activeTouch);
for(const type of ['pointermove','pointerup','pointercancel'])window.addEventListener(type,trackPointer,true);
window.addEventListener('blur',endDrag);
window.addEventListener('resize',()=>{endDrag();clear();window.requestAnimationFrame(applyLayout)});
window.requestAnimationFrame(applyLayout);
