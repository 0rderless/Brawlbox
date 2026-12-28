const origin='https://0rderless.github.io';
const enc=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
async function digest(t){return hex(await crypto.subtle.digest('SHA-256',enc.encode(t)))}
async function verifier(pass,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256))
}
const headers={'cache-control':'no-store','access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS, GET','access-control-allow-headers':'content-type','access-control-max-age':'3600','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
const fail=(error,status=400)=>reply({error},status);
const valid=name=>typeof name==='string'&&/^[a-z0-9_]{3,18}$/.test(name);
function equal(a,b){
 let diff=a.length^b.length;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0
}
async function handle(req,db){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method==='GET')return reply({service:'Brawlbox player accounts',game:origin+'/Brawlbox/',version:1});
 if(req.method!=='POST'||new URL(req.url).pathname!=='/v1')return fail('Invalid route',404);
 if(req.headers.get('origin')&&req.headers.get('origin')!==origin)return fail('Open Brawlbox to sign in',403);
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>35000)return fail('Invalid request');
 const d=await req.json(),now=Date.now();
 const sql=(q,...args)=>db.prepare(q).bind(...args);
 const view=p=>({id:p.id,name:p.name,vault:p.vault,saved:p.saved});
 if(['create','login'].includes(d.op)){
   if(!valid(d.name)||typeof d.proof!=='string'||!/^[a-f0-9]{64}$/.test(d.proof))return fail('Invalid player details');
   const ip=req.headers.get('cf-connecting-ip')||'shared';
   for(const k of ['name:'+d.name,'ip:'+ip]){
     const row=await sql('INSERT INTO attempts(id,count,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET count=CASE WHEN expires<? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<? THEN ? ELSE expires END RETURNING count',await digest(k),now+60000,now,now,now+60000).first();
     if(row.count>(k.startsWith('ip:')?60:12))return fail('Too many attempts. Wait one minute.',429)
   }
   let p=await sql('SELECT * FROM players WHERE name=?',d.name).first();
   const salt=p?.salt||random(),hash=await verifier(d.proof,salt);
   if(d.op==='create'){
     if(p)return fail('Username is taken',409);
     p={name:d.name,id:random(),vault:random(),saved:null};
     const added=await sql('INSERT OR IGNORE INTO players(name,id,salt,digest,vault) VALUES(?,?,?,?,?)',p.name,p.id,salt,hash,p.vault).run();
     if(!added.meta.changes)return fail('Username is taken',409)
   }else if(!p||!equal(p.digest,hash))return fail('Check username and password',401);
   const token=random();
   await db.batch([sql('DELETE FROM sessions WHERE expires<?',now),sql('DELETE FROM attempts WHERE expires<?',now),sql('INSERT INTO sessions VALUES(?,?,?)',await digest(token),p.name,now+604800000)]);
   return reply({...view(p),token})
 }
 if(typeof d.token!=='string'||d.token.length!==64)return fail('Please sign in',401);
 const key=await digest(d.token);
 const p=await sql('SELECT players.* FROM players INNER JOIN sessions ON players.name=sessions.name WHERE sessions.digest=? AND expires>?',key,now).first();
 if(!p)return fail('Session expired. Sign in again.',401);
 if(d.op==='resume')return reply(view(p));
 if(d.op==='logout'){await sql('DELETE FROM sessions WHERE digest=?',key).run();return reply({ok:true})}
 if(d.op==='save'&&typeof d.saved==='string'&&d.saved.length<32000){
   await sql('UPDATE players SET saved=? WHERE name=?',d.saved,p.name).run();return reply({ok:true})
 }
 if(d.op==='lookup'&&valid(d.name))return reply({player:await sql('SELECT id,name FROM players WHERE name=?',d.name).first()});
 return fail('Invalid action')
}
export default {async fetch(req,env){
 try{return await handle(req,env.DB)}catch(e){return fail('Player service temporarily unavailable',503)}
}};
