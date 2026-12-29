"use strict";
const crypto=require("node:crypto"),http=require("node:http");
const officialBase="https://api.useombala.ao";
const otp=/^Fedha Live: [0-9]{6} é o teu código de verificação\. Válido 10 minutos\. Não partilhes este código\.$/u;
function createHandler({number,internalToken,providerToken,send=fetch,clock=Date.now}){
  if(!/^9[0-9]{8}$/.test(number)||internalToken.length<32||!providerToken)throw Error("SMS relay configuration invalid");
  const history=[];
  const authorized=(s)=>{const a=Buffer.from(s||""),b=Buffer.from("Bearer "+internalToken);return a.length===b.length&&crypto.timingSafeEqual(a,b);};
  const json=(res,status,data)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
  return async(req,res)=>{
    if(req.method!=="POST"||req.url!=="/v1/send")return json(res,404,{error:"not_found"});
    if(!authorized(req.headers.authorization))return json(res,401,{error:"unauthorized"});
    if(req.headers["content-type"]?.split(";")[0]!=="application/json")return json(res,415,{error:"media"});
    let raw="";
    for await(const chunk of req){raw+=chunk;if(raw.length>1024){return json(res,413,{error:"size"});}}
    let body;try{body=JSON.parse(raw)}catch{return json(res,400,{error:"invalid"});}
    if(!body||body.to!=="+244"+number||body.from!=="CODESMS"||typeof body.text!=="string"||!otp.test(body.text))return json(res,403,{error:"not_allowed"});
    const now=clock();
    while(history.length&&history[0]<now-86400000)history.shift();
    if(history.length>=8||history.filter(t=>t>now-3600000).length>=3||history.some(t=>t>now-60000))return json(res,429,{error:"rate_limit"});
    history.push(now); // reserve before contacting provider; never auto-retry.
    try{
      const r=await send(officialBase+"/v1/messages",{method:"POST",headers:{"Authorization":"Token "+providerToken,"Content-Type":"application/json"},body:JSON.stringify({message:body.text,from:"CODESMS",to:number}),redirect:"error",signal:AbortSignal.timeout(8000)});
      return r.ok ? json(res,200,{id:"provider-accepted"}) : json(res,502,{error:"provider_rejected"});
    }catch{return json(res,502,{error:"provider_unavailable"});}
  };
}
module.exports={createHandler};
if(require.main===module){
  const server=http.createServer(createHandler({number:process.env.SMS_ALLOWED_NATIONAL,internalToken:process.env.SMS_INTERNAL_TOKEN||"",providerToken:process.env.OMBALA_API_TOKEN||""}));
  server.maxConnections=8;server.requestTimeout=5000;server.listen(8080,"0.0.0.0");
}
