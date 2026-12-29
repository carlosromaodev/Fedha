"use strict";
const crypto=require("node:crypto"),http=require("node:http"),{DatabaseSync}=require("node:sqlite");
const endpoint="https://api.useombala.ao/v1/messages";
const textPattern=/^Fedha Live: [0-9]{6} é (?:o teu código de verificação|o código para recuperar a palavra-passe|o código de entrada|o código para confirmar o novo contacto|o código para ativar a verificação em dois passos|o código para eliminar a conta)\. Válido 10 minutos\. Não partilhes este código\.$/u;
function createHandler({dbPath,internalToken,providerToken,send=fetch,clock=Date.now}){
 if(!dbPath||internalToken.length<32||!providerToken)throw Error("SMS relay configuration invalid");
 const db=new DatabaseSync(dbPath);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS sends (key TEXT PRIMARY KEY, recipient TEXT NOT NULL, at INTEGER NOT NULL, state TEXT NOT NULL); CREATE INDEX IF NOT EXISTS sends_recipient_at ON sends(recipient,at); CREATE INDEX IF NOT EXISTS sends_at ON sends(at);");
 const digest=(s)=>crypto.createHmac("sha256",internalToken).update(s).digest("hex");
 const eq=(a,b)=>{a=Buffer.from(a||"");b=Buffer.from(b);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
 const json=(res,status,data)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
 const count=(sql,...args)=>Number(db.prepare(sql).get(...args).n);
 function reserve(recipient,key,now){
   db.exec("BEGIN IMMEDIATE");
   try{
     db.prepare("DELETE FROM sends WHERE at < ?").run(now-86400000);
     const old=db.prepare("SELECT state FROM sends WHERE key=?").get(key);
     if(old){db.exec("COMMIT");return old.state==="accepted"?"accepted":"duplicate";}
     const checks=[
      [count("SELECT COUNT(*) n FROM sends WHERE recipient=? AND at>?",recipient,now-60000),1],
      [count("SELECT COUNT(*) n FROM sends WHERE recipient=? AND at>?",recipient,now-3600000),3],
      [count("SELECT COUNT(*) n FROM sends WHERE recipient=? AND at>?",recipient,now-86400000),8],
      [count("SELECT COUNT(*) n FROM sends WHERE at>?",now-60000),30],
      [count("SELECT COUNT(*) n FROM sends WHERE at>?",now-3600000),120],
      [count("SELECT COUNT(*) n FROM sends WHERE at>?",now-86400000),500],
     ];
     if(checks.some(([n,max])=>n>=max)){db.exec("COMMIT");return "limited";}
     db.prepare("INSERT INTO sends VALUES (?,?,?,?)").run(key,recipient,now,"pending");
     db.exec("COMMIT");return "reserved";
   }catch(e){db.exec("ROLLBACK");throw e;}
 }
 return {close:()=>db.close(),handler:async(req,res)=>{
   if(req.method!=="POST"||req.url!=="/v1/send")return json(res,404,{error:"not_found"});
   if(!eq(req.headers.authorization,"Bearer "+internalToken))return json(res,401,{error:"unauthorized"});
   if(req.headers["content-type"]?.split(";")[0]!=="application/json")return json(res,415,{error:"media"});
   let raw="";try{for await(const chunk of req){raw+=chunk;if(raw.length>1024)return json(res,413,{error:"size"});}}catch{return json(res,400,{error:"invalid"});}
   let b;try{b=JSON.parse(raw)}catch{return json(res,400,{error:"invalid"});}
   if(!b||typeof b.to!=="string"||!/^\+2449[0-9]{8}$/.test(b.to)||b.from!=="CODESMS"||typeof b.text!=="string"||!textPattern.test(b.text))return json(res,403,{error:"not_allowed"});
   const who=digest("recipient:"+b.to),key=digest("message:"+b.to+":"+b.text);
   let permit;try{permit=reserve(who,key,clock())}catch{return json(res,503,{error:"quota_unavailable"});}
   if(permit==="accepted")return json(res,200,{id:"provider-accepted"});
   if(permit!=="reserved")return json(res,429,{error:"rate_limit"});
   let accepted=false;
   try{const r=await send(endpoint,{method:"POST",headers:{Authorization:"Token "+providerToken,"Content-Type":"application/json"},body:JSON.stringify({message:b.text,from:"CODESMS",to:b.to.slice(4)}),redirect:"error",signal:AbortSignal.timeout(8000)});accepted=r.ok;}catch{}
   // A failed/unknown result is never retried; quota and idempotency survive restart.
   try{db.prepare("UPDATE sends SET state=? WHERE key=?").run(accepted?"accepted":"failed",key);}catch{return json(res,502,{error:"provider_result_unknown"});}
   return accepted?json(res,200,{id:"provider-accepted"}):json(res,502,{error:"provider_unavailable"});
 }};
}
module.exports={createHandler};
if(require.main===module){
 const {handler}=createHandler({dbPath:process.env.SMS_QUOTA_DB,internalToken:process.env.SMS_INTERNAL_TOKEN||"",providerToken:process.env.OMBALA_API_TOKEN||""});
 const server=http.createServer(handler);server.maxConnections=32;server.requestTimeout=5000;server.listen(8080,"0.0.0.0");
}
