"use strict";
const crypto=require("node:crypto"),https=require("node:https"),fs=require("node:fs"),path=require("node:path");
const HOST="piloto.muth.africa:8444", ORIGIN="https://"+HOST, MUTH="https://piloto.muth.africa:8445";
const HOME="/piloto-identidade", RETURN=ORIGIN+HOME+"/retorno", COOKIE="__Host-fedha_research", TTL=1800;
const random=()=>crypto.randomBytes(32).toString("base64url");
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
const same=(a,b)=>typeof a==="string"&&typeof b==="string"&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const ticket=(payload,key)=>{const p=Buffer.from(JSON.stringify(payload)).toString("base64url");return p+"."+crypto.createHmac("sha256",key).update(p).digest("base64url")};
const isLocal=ip=>/^(?:127\.0\.0\.1|::1|192\.168\.1\.[0-9]{1,3})$/.test(ip?.replace(/^::ffff:/,"")||"");
const logo=fs.readFileSync(path.join(__dirname,"../../apps/web/public/symbol.png")).toString("base64");
const style=`*{box-sizing:border-box}body{font-family:system-ui,-apple-system,sans-serif;color:#102d25;background:#f5f3e9;margin:0;min-height:100svh;display:grid;place-items:center;padding:24px}main{max-width:520px;width:100%;padding:28px 0}header{display:flex;align-items:center;gap:8px;margin-bottom:48px}header img{width:30px;height:30px}header b{font-size:25px;letter-spacing:-1.5px}header small{font-size:10px;font-weight:600;letter-spacing:.11em;margin-top:2px}.eyebrow{font-size:11px;font-weight:800;letter-spacing:.12em;background:#d5f96d;border-radius:99px;padding:8px 12px;display:inline-block}h1{font-size:clamp(32px,8vw,48px);line-height:1.08;letter-spacing:-2px;margin:24px 0 16px}p{line-height:1.6;color:#425b50}ul{padding-left:22px;line-height:1.65;color:#425b50}button{font:600 15px system-ui;padding:17px 22px;border:0;background:#102d25;color:white;border-radius:999px;width:100%;margin-top:24px;text-align:left;cursor:pointer}button span{float:right;color:#d5f96d}.note{font-size:13px;border-top:1px solid #cdd5c7;padding-top:18px;margin-top:28px}section{animation:arrive .45s ease both}@keyframes arrive{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){section{animation:none}}`;
function makeApp({key,access,exchange,now=()=>Date.now(),secure=true}){
 if(key.length<32||access.length<32)throw Error("pilot configuration invalid");
 const started=now(),accessHash=hash(access);let accessUsed=false;const sessions=new Map();
 const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'","Permissions-Policy":"camera=(), microphone=(), geolocation=()"};
 const send=(res,status,body,extra={})=>{res.writeHead(status,{...headers,"Content-Type":"text/html; charset=utf-8",...extra});res.end(body)};
 const page=(title,text,action=false)=>`<!doctype html><html lang="pt-AO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fedha Live · Ensaio privado</title><style>${style}</style><main><header><img alt="" src="data:image/png;base64,${logo}"><b>Fedha</b><small>LIVE</small></header><section><span class="eyebrow">ENSAIO PRIVADO · PESQUISA</span><h1>${title}</h1><p>${text}</p>${action?`<ul><li>A captura decorre exclusivamente na MUTH.</li><li>O ensaio não confirma oficialmente a identidade nem cria uma conta.</li><li>O Fedha recebe apenas o resultado técnico da pesquisa.</li></ul><form method="post" action="${HOME}/iniciar"><button>Continuar para a MUTH <span>↗</span></button></form>`:""}<p class="note">Sem pagamentos, acesso de criador ou prova oficial de identidade. Ambiente temporário de testes.</p></section></main></html>`;
 const fail=(res,status=403)=>send(res,status,page("Ensaio indisponível","O acesso expirou ou não pertence a esta sessão."));
 const go=(res,url,extra={})=>send(res,303,"",{Location:url,...extra});
 const cookie=req=>(req.headers.cookie||"").split(";").map(v=>v.trim()).find(v=>v.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
 return async(req,res)=>{
  try{
   if(req.headers.host!==HOST||!isLocal(req.socket.remoteAddress)||(secure&&!req.socket.encrypted))return fail(res);
   if(now()-started>=TTL*1000)return fail(res,410);
   const u=new URL(req.url,ORIGIN),c=cookie(req);
   if(req.method==="GET"&&u.pathname===HOME&&u.searchParams.has("access")){
     const token=u.searchParams.get("access");
     if(accessUsed||!token||!same(hash(token),accessHash))return fail(res);
     accessUsed=true;const s=random();sessions.set(hash(s),{expires:now()+TTL*1000,status:"initial"});
     return go(res,HOME,{"Set-Cookie":COOKIE+"="+s+"; Path=/; Max-Age="+TTL+"; Secure; HttpOnly; SameSite=Strict"});
   }
   const session=c&&sessions.get(hash(c));
   if(!session||session.expires<now())return fail(res);
   if(req.method==="GET"&&u.pathname===HOME){
     if(session.status==="initial")return send(res,200,page("A tua identidade, com segurança.","Vamos experimentar a jornada de identidade através da MUTH. A participação é voluntária e este resultado não substitui a verificação real.",true));
     if(session.status==="done"){
       if(session.outcome==="error")return send(res,502,page("Não foi possível concluir","O retorno seguro não foi confirmado. Nenhuma conta foi criada."));
       return send(res,200,page(session.outcome==="cancelled"?"Ensaio cancelado":"Ensaio concluído",session.outcome==="cancelled"?"A captura foi interrompida. Nenhuma conta foi criada.":"A etapa de pesquisa terminou. A verificação oficial continua pendente; não foi criada uma conta nem validada a identidade."));
     }
     return send(res,409,page("Ensaio em curso","Segue a página da MUTH para concluir a captura."));
   }
   if(req.method==="POST"&&u.pathname===HOME+"/iniciar"){
     if(req.headers.origin!==ORIGIN||session.status!=="initial")return fail(res);
     const state=random(),nonce=random();session.state=state;session.status="started";
     const t=ticket({state,nonce,exp:Math.floor(Math.min(session.expires,now()+1200000)/1000),returnUri:RETURN},key);
     return go(res,MUTH+"/pilot/start?ticket="+encodeURIComponent(t));
   }
   if(req.method==="GET"&&u.pathname===HOME+"/retorno"){
     const state=u.searchParams.get("state"),code=u.searchParams.get("code");
     if(session.status!=="started"||!same(state,session.state)||!code||!/^[A-Za-z0-9_-]{32,128}$/.test(code))return fail(res);
     session.status="exchanging";
     try{
       const result=await exchange({state,code});
       if(!result||result.research!==true||result.verified!==false||!["capture_complete","inconclusive","cancelled"].includes(result.outcome)||Object.keys(result).some(k=>!["outcome","research","verified"].includes(k)))throw Error("invalid");
       session.outcome=result.outcome;session.status="done";delete session.state;return go(res,HOME);
     }catch{session.status="done";session.outcome="error";return send(res,502,page("Não foi possível concluir","O retorno seguro não foi confirmado. Nenhuma conta foi criada."));}
   }
   return fail(res,404);
  }catch{return fail(res);}
 };
}
function createExchange({key,localAddress}){
 return data=>new Promise((resolve,reject)=>{
  const body=JSON.stringify(data);
  const req=https.request({hostname:"piloto.muth.africa",port:8445,path:"/pilot/exchange",method:"POST",servername:"piloto.muth.africa",family:4,lookup:(_h,o,cb)=>o.all?cb(null,[{address:localAddress,family:4}]):cb(null,localAddress,4),headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Content-Length":Buffer.byteLength(body)},timeout:8000},res=>{
   let raw="";res.on("data",x=>{raw+=x;if(raw.length>2048)req.destroy()});res.on("end",()=>{if(res.statusCode!==200)return reject(Error("exchange refused"));try{resolve(JSON.parse(raw))}catch{reject(Error("exchange invalid"))}});
  });req.on("error",reject);req.on("timeout",()=>req.destroy(Error("timeout")));req.end(body);
 });
}
module.exports={makeApp,ticket,createExchange,ORIGIN,HOME,RETURN};
if(require.main===module){
 const key=fs.readFileSync(process.env.PILOT_SHARED_KEY_FILE,"utf8").trim(),access=fs.readFileSync(process.env.PILOT_ACCESS_FILE,"utf8").trim(),ip=process.env.PILOT_LAN_IP;
 if(!/^192\.168\.1\.[0-9]{1,3}$/.test(ip||""))throw Error("Private LAN required");
 const server=https.createServer({key:fs.readFileSync(process.env.PILOT_TLS_KEY),cert:fs.readFileSync(process.env.PILOT_TLS_CERT),minVersion:"TLSv1.2"},makeApp({key,access,exchange:createExchange({key,localAddress:ip})}));
 server.maxConnections=12;server.requestTimeout=5000;server.listen(8444,ip);
 setTimeout(()=>{server.close();process.exit(0)},TTL*1000).unref();
}
