"use strict";
const crypto = require("node:crypto");
const http = require("node:http");
const { DatabaseSync } = require("node:sqlite");
const endpoint = "https://api.resend.com/emails";
const sender = "Fedha Live <no-reply@auth.cavinova.tech>";
const otp = /^Fedha Live: [0-9]{6} é (?:o teu código de verificação(?: de email)?|o código para recuperar a palavra-passe|o código de entrada|o código para confirmar o novo contacto|o código para ativar a verificação em dois passos|o código para eliminar a conta)\. Válido 10 minutos\. Não partilhes este código\.$/u;
const invite = /^.{1,80} convidou-te para assistente no Fedha Live: https:\/\/app\.fedha\.live\/assistente\/convite\/[A-Za-z0-9_-]{24}$/u;
function validMessage(subject,text) {
  if(typeof subject!=="string" || typeof text!=="string" || subject.length>120 || text.length>280 || /[\x00-\x1f\x7f]/.test(subject+text)) return false;
  if(subject==="O teu código Fedha Live") return otp.test(text);
  if(subject==="Convite para assistente") return invite.test(text);
  // No financial messages or arbitrary subjects during free launch.
  if(subject==="Nova mensagem" || subject==="Verificação de identidade" || subject==="Denúncia analisada" || /^Resposta ao ticket [a-f0-9-]{36}$/i.test(subject)) return !/https?:\/\/|www\./i.test(text);
  return false;
}
function createHandler({dbPath,internalToken,providerToken,send=fetch,clock=Date.now}) {
  if(!dbPath || internalToken.length<32 || !providerToken) throw Error("Email relay configuration invalid");
  const db=new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS sends (key TEXT PRIMARY KEY, recipient TEXT NOT NULL, at INTEGER NOT NULL, state TEXT NOT NULL); CREATE INDEX IF NOT EXISTS sends_recipient_at ON sends(recipient,at); CREATE INDEX IF NOT EXISTS sends_at ON sends(at);");
  const digest=s=>crypto.createHmac("sha256",internalToken).update(s).digest("hex");
  const eq=(a,b)=>{a=Buffer.from(a||"");b=Buffer.from(b);return a.length===b.length&&crypto.timingSafeEqual(a,b);};
  const json=(res,status,data)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
  const count=(sql,...args)=>Number(db.prepare(sql).get(...args).n);
  function reserve(recipient,key,now) {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare("DELETE FROM sends WHERE at < ?").run(now-86400000);
      const last=db.prepare("SELECT state FROM sends WHERE key=?").get(key);
      if(last){db.exec("COMMIT");return last.state==="accepted"?"accepted":"duplicate";}
      const checks=[
        [count("SELECT COUNT(*) n FROM sends WHERE recipient=? AND at>?",recipient,now-60000),1],
        [count("SELECT COUNT(*) n FROM sends WHERE recipient=? AND at>?",recipient,now-3600000),3],
        [count("SELECT COUNT(*) n FROM sends WHERE recipient=? AND at>?",recipient,now-86400000),6],
        [count("SELECT COUNT(*) n FROM sends WHERE at>?",now-3600000),15],
        [count("SELECT COUNT(*) n FROM sends WHERE at>?",now-86400000),50],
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
    let raw="";try{for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>2048)return json(res,413,{error:"size"});}}catch{return json(res,400,{error:"invalid"});}
    let b;try{b=JSON.parse(raw);}catch{return json(res,400,{error:"invalid"});}
    if(!b||Object.keys(b).length!==3||typeof b.to!=="string"||b.to.length>254||!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(b.to)||!validMessage(b.subject,b.text))return json(res,403,{error:"not_allowed"});
    const to=b.to.toLowerCase(),who=digest("recipient:"+to),key=digest(JSON.stringify([to,b.subject,b.text]));
    let permit;try{permit=reserve(who,key,clock());}catch{return json(res,503,{error:"quota_unavailable"});}
    if(permit==="accepted")return json(res,200,{id:"provider-accepted"});
    if(permit!=="reserved")return json(res,429,{error:"rate_limit"});
    let accepted=false;
    try{
      const r=await send(endpoint,{method:"POST",headers:{Authorization:"Bearer "+providerToken,"Content-Type":"application/json","Idempotency-Key":key},body:JSON.stringify({from:sender,to:[to],subject:b.subject,text:b.text}),redirect:"error",signal:AbortSignal.timeout(8000)});
      accepted=r.ok;
    }catch{}
    try{db.prepare("UPDATE sends SET state=? WHERE key=?").run(accepted?"accepted":"failed",key);}catch{return json(res,502,{error:"provider_result_unknown"});}
    return accepted?json(res,200,{id:"provider-accepted"}):json(res,502,{error:"provider_unavailable"});
  }};
}
module.exports={createHandler,validMessage};
if(require.main===module){
  const {handler}=createHandler({dbPath:process.env.EMAIL_QUOTA_DB,internalToken:process.env.EMAIL_INTERNAL_TOKEN||"",providerToken:process.env.RESEND_API_KEY||""});
  const server=http.createServer(handler);server.maxConnections=32;server.requestTimeout=5000;server.listen(8080,"0.0.0.0");
}
