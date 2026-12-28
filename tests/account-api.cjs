const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs');
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync('server/accounts/schema.sql','utf8'));
const worker=require('../server/accounts/index.mjs').default;
const DB={
 prepare(query){
   const s=db.prepare(query);
   return {bind:(...values)=>({
     first:()=>s.get(...values),run:()=>({meta:s.run(...values)})
   })}
 },
 batch:items=>items.map(item=>item.run())
};
module.exports=async(url,options)=>worker.fetch(new Request(url,options),{DB});
