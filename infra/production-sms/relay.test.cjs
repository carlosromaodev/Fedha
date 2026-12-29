const {test}=require("node:test"),assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {createHandler}=require("./relay.cjs");
test("atomic persistent quotas, exact templates, idempotency and fail-closed provider failures",async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"fedha-sms-"));const dbPath=path.join(tmp,"quota.sqlite"),token="x".repeat(40);
 let now=100000000,called=0,fail=false;
 let relay,server;
 async function start(){relay=createHandler({dbPath,internalToken:token,providerToken:"synthetic",clock:()=>now,send:async(url,opts)=>{called++;assert.equal(url,"https://api.useombala.ao/v1/messages");assert.equal(JSON.parse(opts.body).to,"923000000");return new Response("{}",{status:fail?503:200})}});server=http.createServer(relay.handler);await new Promise(r=>server.listen(0,"127.0.0.1",r));}
 async function stop(){await new Promise(r=>server.close(r));relay.close();}
 const body=(code="123456")=>({to:"+244923000000",from:"CODESMS",text:"Fedha Live: "+code+" é o teu código de verificação. Válido 10 minutos. Não partilhes este código."});
 const send=(b=body(),t=token)=>fetch("http://127.0.0.1:"+server.address().port+"/v1/send",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(b)});
 await start();
 try{
  assert.equal((await send(body(),"bad")).status,401);assert.equal((await send({...body(),text:"freeform"})).status,403);
  assert.equal((await send({...body(),to:"+15551234567"})).status,403);assert.equal(called,0);
  assert.equal((await send()).status,200);assert.equal((await send()).status,200);assert.equal(called,1);
  assert.equal((await send(body("999999"))).status,429);await stop();await start();
  assert.equal((await send()).status,200);assert.equal(called,1);
  now+=61000;fail=true;assert.equal((await send(body("222222"))).status,502);assert.equal((await send(body("222222"))).status,429);assert.equal(called,2);
 }finally{await stop();fs.rmSync(tmp,{recursive:true,force:true});}
});
