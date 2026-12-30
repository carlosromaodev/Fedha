const {test}=require("node:test"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {createHandler,validMessage}=require("./relay.cjs");
test("allowlist, authenticated internal requests, quotas, idempotency and provider failure persistence",async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"fedha-email-")),dbPath=path.join(tmp,"quota.sqlite"),token="x".repeat(40);
 let now=100000000,calls=0,fail=false,relay,server;
 const body=(code="123456")=>({to:"person@example.test",subject:"O teu código Fedha Live",text:"Fedha Live: "+code+" é o teu código de verificação de email. Válido 10 minutos. Não partilhes este código."});
 assert.equal(validMessage("O teu código Fedha Live",body().text),true);
 assert.equal(validMessage("Convite para assistente","Nome convidou-te para assistente no Fedha Live: https://app.fedha.live/assistente/convite/"+ "A".repeat(24)),true);
 assert.equal(validMessage("Convite para assistente","Nome convidou-te para assistente no Fedha Live: https://example.test/assistente/convite/"+ "A".repeat(24)),false);
 assert.equal(validMessage("Levantamento pago","ABC"),false);
 async function start(){
  relay=createHandler({dbPath,internalToken:token,providerToken:"synthetic",clock:()=>now,send:async(url,opts)=>{
    calls++;assert.equal(url,"https://api.resend.com/emails");assert.equal(JSON.parse(opts.body).from,"Fedha Live <no-reply@auth.cavinova.tech>");assert.deepEqual(JSON.parse(opts.body).to,["person@example.test"]);return new Response("{}",{status:fail?503:200});
  }});server=http.createServer(relay.handler);await new Promise(r=>server.listen(0,"127.0.0.1",r));
 }
 async function stop(){await new Promise(r=>server.close(r));relay.close();}
 const send=(b=body(),t=token)=>fetch("http://127.0.0.1:"+server.address().port+"/v1/send",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(b)});
 await start();
 try{
  assert.equal((await send(body(),"bad")).status,401);
  assert.equal((await send({...body(),subject:"Spam"})).status,403);
  assert.equal((await send({...body(),from:"spoof@example.test"})).status,403);
  assert.equal(calls,0);
  assert.equal((await send()).status,200);assert.equal((await send()).status,200);assert.equal(calls,1);
  assert.equal((await send(body("999999"))).status,429);
  await stop();await start();assert.equal((await send()).status,200);assert.equal(calls,1);
  now+=61000;fail=true;assert.equal((await send(body("222222"))).status,502);assert.equal((await send(body("222222"))).status,429);assert.equal(calls,2);
 }finally{await stop();fs.rmSync(tmp,{recursive:true,force:true});}
});
