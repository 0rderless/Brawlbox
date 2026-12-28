const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {randomBytes,randomInt,scrypt,timingSafeEqual}=require('node:crypto');
const hash=require('node:util').promisify(scrypt);
const engine=require('./engine.cjs');
const root=path.resolve(__dirname,'..');
const db=new DatabaseSync(process.env.BRAWL_DB||path.join(__dirname,'players.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS players(name TEXT PRIMARY KEY, salt TEXT, password BLOB, elo INTEGER DEFAULT 1000, progress TEXT)');
const user=name=>db.prepare('SELECT * FROM players WHERE name=?').get(name);
const sessions=new Map(),lobbies=new Map(),current=new Map(),attempts=new Map();
const actions=new Set(['light','heavy','throw','jump','dodge','launch','spike','special','ultimate']);
function check(ok,msg){if(!ok)throw Error(msg)}
const clamp=n=>Number.isFinite(n)?Math.min(1,Math.max(-1,n)):0;
function finish(room,winner){
 if(room.done)return;
 room.done=Date.now();room.winner=winner;
 if(room.ranked&&room.names.length===2){
   const [a,b]=room.names.map(user);
   const change=Math.round(32*((winner===0?1:0)-1/(1+10**((b.elo-a.elo)/400))));
   const update=db.prepare('UPDATE players SET elo=elo+? WHERE name=?');
   db.exec('BEGIN');
   try{update.run(change,a.name);update.run(-change,b.name);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
}
function leave(name){
 const room=current.get(name);
 if(!room)return;
 if(room.game)finish(room,1-room.names.indexOf(name));
 else lobbies.delete(room.code);
 current.delete(name)
}
function join(room,name,id){
 room.names.push(name);room.ids.push(id);room.seen.push(Date.now());
 current.set(name,room);
 if(room.names.length===2){
   room.game=engine(room.ids,room.arena);
   room.start=room.last=Date.now()+1500
 }
}
function tick(){
 const now=Date.now();
 for(const [code,r] of lobbies){
   if(r.done||!r.game){
     if(now-(r.done||r.seen[0])>(r.done?30000:18000)){
       lobbies.delete(code);
       for(const n of r.names)if(current.get(n)===r)current.delete(n)
     }
     continue
   }
   const lost=r.seen.findIndex(t=>now-t>14000);
   if(lost>=0){finish(r,1-lost);continue}
   for(let n=0;n<12&&r.last+1000/120<=now;n++){
     r.last+=1000/120;
     const win=r.game.tick();
     if(win>=0){finish(r,win);break}
   }
 }
}
setInterval(tick,1000/60).unref();
setInterval(()=>{
 for(const [key,s] of sessions)if(s.exp<Date.now())sessions.delete(key);
 for(const [key,v] of attempts)if(Date.now()>v.end)attempts.delete(key)
},60000).unref();
async function api(req,d){
 const token=req.headers.authorization?.slice(7);
 if(d.op==='auth'){
   const ip=req.socket.remoteAddress;
   let a=attempts.get(ip);
   if(!a||a.end<Date.now())attempts.set(ip,a={n:0,end:Date.now()+60000});
   check(++a.n<=24,'Try again in a minute');
   check(typeof d.name==='string'&&/^[a-z0-9_]{3,18}$/i.test(d.name),'Use 3–18 letters, numbers or underscores');
   check(typeof d.pass==='string'&&d.pass.length>=10&&d.pass.length<=128,'Use 10–128 characters');
   const name=d.name.toLowerCase(),row=user(name),salt=row?.salt||randomBytes(16).toString('hex');
   const digest=await hash(d.pass,salt,64);
   if(d.register){
     check(!user(name),'Name taken');
     db.prepare('INSERT INTO players(name,salt,password) VALUES (?,?,?)').run(name,salt,digest)
   }else check(row&&timingSafeEqual(row.password,digest),'Check name and password');
   const key=randomBytes(32).toString('hex');
   sessions.set(key,{name,exp:Date.now()+86400000});
   return {name,key,elo:row?.elo??1000,progress:row?.progress?JSON.parse(row.progress):null}
 }
 const session=sessions.get(token);
 check(session&&session.exp>Date.now(),'Please sign in');
 const name=session.name;
 if(d.op==='logout'){sessions.delete(token);leave(name);return {}}
 if(d.op==='save'){
   check(d.profile&&typeof d.profile==='object','Missing progress');
   db.prepare('UPDATE players SET progress=? WHERE name=?').run(JSON.stringify(d.profile),name);
   return {}
 }
 if(d.op==='leave'){leave(name);return {}}
 if(['create','join','ranked'].includes(d.op)){
   check(Number.isInteger(d.id)&&d.id>=0&&d.id<11,'Invalid fighter');
   leave(name);
   let room;
   if(d.op==='join'){
     room=lobbies.get(d.code);
     check(room&&!room.ranked&&!room.done&&room.names.length===1,'Room unavailable')
   }else{
     const ranked=d.op==='ranked';
     if(ranked){
       const delta=r=>Math.abs(user(name).elo-user(r.names[0]).elo);
       room=[...lobbies.values()].filter(r=>r.ranked&&!r.game&&r.names[0]!==name&&delta(r)<200+(Date.now()-r.created)/50)
         .sort((a,b)=>delta(a)-delta(b))[0]
     }
     if(!room){
       let code;
       do{code=randomBytes(3).toString('hex').toUpperCase()}while(lobbies.has(code));
       room={code,arena:ranked?randomInt(8):Number.isInteger(d.map)&&d.map>=0&&d.map<8?d.map:0,ranked,created:Date.now(),names:[],ids:[],seen:[]};
       lobbies.set(code,room)
     }
   }
   join(room,name,d.id);return {code:room.code}
 }
 const room=current.get(name);
 check(room&&d.op==='frame'&&room.code===d.code,'Match ended');
 const slot=room.names.indexOf(name);
 room.seen[slot]=Date.now();
 if(!room.game)return {waiting:true};
 if(!room.done&&Date.now()>=room.start){
   const commands=Array.isArray(d.actions)?d.actions.filter(v=>Array.isArray(v)&&actions.has(v[0])).slice(-1).map(([k,z,aim])=>[k,Math.max(0,clamp(z)),Number.isFinite(aim)?aim:null]):[];
   room.game.input(slot,clamp(d.x),clamp(d.y),!!d.assist,commands)
 }
 return {...room.game.state(),slot,names:room.names,arena:room.arena,countdown:Math.max(0,room.start-Date.now()),winner:room.winner,elo:room.done?user(name).elo:undefined}
}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer(async(req,res)=>{
 const file=req.url.split('?')[0];
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','no-store');
 if(file==='/api/game'&&req.method==='POST'){
   res.setHeader('Content-Type','application/json');
   try{
     check(req.headers['content-type']==='application/json','JSON required');
     let raw='';req.setEncoding('utf8');
     for await(const chunk of req){raw+=chunk;check(raw.length<=24576,'Too large')}
     res.end(JSON.stringify(await api(req,JSON.parse(raw))))
   }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.code?'Request failed':e.message}))}
   return
 }
 const name=file==='/'?'/index.html':file;
 if(!/^\/(index\.html|sw\.js|style\.css|app\.webmanifest|src\/[\w-]+\.js|art\/[\w-]+\.(webp|png|jpg))$/.test(name)){
   res.writeHead(404);res.end();return
 }
 fs.readFile(path.join(root,name),(err,data)=>{
   if(err){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',types[path.extname(name)]);res.end(data)
 })
});
if(require.main===module)server.listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1');
module.exports=server;
