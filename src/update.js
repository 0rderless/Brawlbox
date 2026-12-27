'use strict';
// Refresh only this game's files. Player data lives separately in localStorage.
(()=>{
 const button=document.getElementById('forceUpdate');
 const note=document.getElementById('updateNote');
 const url=new URL(location.href);
 let timer;
 function status(text){
   clearTimeout(timer);
   note.textContent=text;
   note.hidden=false;
   timer=setTimeout(()=>{note.hidden=true},4800)
 }
 if(url.searchParams.has('bbRefresh')){
   window.addEventListener('load',()=>{
     url.searchParams.delete('bbRefresh');
     history.replaceState(history.state,'',url.href);
     status('Brawlbox refreshed')
   },{once:true})
 }
 async function update(){
   const key=Date.now().toString();
   const probe=new URL('./index.html',url);
   probe.searchParams.set('bbProbe',key);
   const response=await fetch(probe,{cache:'no-store'});
   if(!response.ok||!(await response.text()).includes('id="game"'))throw Error('No game page');
   if('serviceWorker' in navigator&&location.protocol==='https:'){
     const reg=await navigator.serviceWorker.getRegistration();
     if(reg){
       await reg.update();
       const worker=reg.installing||reg.waiting||reg.active;
       if(worker){
         if(worker.state!=='activated'){
           await new Promise((resolve,reject)=>{
             function check(){
               if(worker.state==='installed')worker.postMessage('activate');
               if(worker.state==='redundant'||worker.state==='activated'){
                 worker.removeEventListener('statechange',check);
                 if(worker.state==='activated')resolve();else reject(Error('Install failed'))
               }
             }
             worker.addEventListener('statechange',check);
             check()
           })
         }
         await new Promise((resolve,reject)=>{
           const channel=new MessageChannel();
           channel.port1.onmessage=({data})=>{
             channel.port1.close();
             if(data==='ready')resolve();else reject(Error('Refresh failed'))
           };
           worker.postMessage({type:'refresh',key},[channel.port2])
         })
       }
     }
   }
   url.searchParams.set('bbRefresh',key);
   return url.href
 }
 button.onclick=async()=>{
   if(button.disabled)return;
   button.disabled=true;
   button.textContent='Updating…';
   let timeout;
   try{
     const target=await Promise.race([update(),new Promise((_,reject)=>{
       timeout=setTimeout(()=>reject(Error('Timed out')),40000)
     })]);
     location.replace(target)
   }catch{
     status('Update unavailable. Check your connection and retry.');
     button.textContent='Force Update';
     button.disabled=false
   }finally{clearTimeout(timeout)}
 }
})();
