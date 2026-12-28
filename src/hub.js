'use strict';
function division(score){
 return score>=1600?'Diamond':score>=1400?'Platinum':score>=1200?'Gold':score>=1000?'Silver':'Bronze'
}
function refreshHub(){
 daily();
 $('myName').textContent=profileName;
 $('myRank').textContent=account?division(elo)+' · '+elo+' Elo':'Profile · Sign in';
 $('money').textContent=String(profile.coins);
 $('heroName').textContent=roster[choice][0];
 $('mastery').textContent='Mastery '+(1+Math.floor((profile.xp[choice]||0)/100))+'　·　Change fighter';
 const j=profile.today.findIndex((v,i)=>v<[3,5,2][i]),goal=[3,5,2][j];
 $('goal').textContent=j<0?'All challenges complete':['Play 3 matches','Score 5 KOs','Win 2 matches'][j];
 $('track').children[0].style.width=(j<0?100:profile.today[j]/goal*100)+'%';
 $('dailyBonus').textContent=j<0?'120 coins earned':profile.today[j]+' / '+goal+'　+40 coins'
}
function hub(){
 for(const id of ['desk','home','panel','picker','play'])$(id).hidden=true;
 $('hub').hidden=false;refreshHub()
}
function fromHub(fn){
 $('hub').hidden=true;fn()
}
function heroFrame(t){
 if($('hub').hidden)return;
 const v=$('hero');c=v.getContext('2d');c.clearRect(0,0,640,596);
 c.save();c.translate(320,535);
 oval('#091633bd',0,0,243,54);oval('#143363',0,-9,237,49);
 oval(roster[choice][1],0,-16,228,45);oval('#10274b',0,-16,214,40);
 for(let j=0;j<28;j++){
   const u=(t*.32+j*.337)%1;
   c.globalAlpha=Math.sin(u*Math.PI);
   oval(j%3?'#fff6b8':roster[choice][1],Math.sin(j*37+t*.2)*213,-10-u*380,2+j%4)
 }
 c.globalAlpha=1;c.translate(0,-20);c.scale(1,1+.012*Math.sin(t*3));
 if(profile.skins[choice])c.filter='hue-rotate('+profile.skins[choice]+'deg)';
 pose(choice,0,0,0,480);c.filter='none';
 if([6,8].includes(choice)){
   c.save();c.translate(choice===6?150:114,-186);c.rotate(-1.06);c.scale(3,3);c.translate(-19,30);weapon(choice,profile.trims[choice]||roster[choice][1]);c.restore();
   if(choice===6){c.translate(-63,-175);c.rotate(-2.1);c.scale(3,3);dagger(roster[choice][1])}
 }
 c.restore();c=ctx
}
$('fighters').onclick=$('showcase').onclick=()=>fromHub(()=>{$('home').hidden=false});
$('toHub').onclick=hub;
$('mainPlay').onclick=()=>fromHub(()=>chooseFormat(true));
$('practice').onclick=()=>fromHub(()=>showPicker(true,'train'));
$('myProfile').onclick=()=>fromHub(accountDesk);
$('settings').onclick=()=>fromHub(()=>panel('Controls'));
for(const id of ['friends','coop','quick'])$(id).onclick=()=>fromHub(()=>lobby(id));
refreshHub()
