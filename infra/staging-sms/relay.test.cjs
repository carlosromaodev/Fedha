const {test}=require("node:test"),assert=require("node:assert/strict"),http=require("node:http");
const {createHandler}=require("./relay.cjs");
test("allow only the single authorized verification OTP, sender and token; no retry or leakage",async()=>{
 let called=0;const number="923000000",token="x".repeat(40),provider="synthetic-only";
 const server=http.createServer(createHandler({number,internalToken:token,providerToken:provider,clock:()=>100000000,send:async(url,opts)=>{
  called++;assert.equal(url,"https://api.useombala.ao/v1/messages");assert.equal(opts.headers.Authorization,"Token "+provider);assert.equal(JSON.parse(opts.body).to,number);return new Response("{}",{status:200});
 }}));
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 try{
  const url="http://127.0.0.1:"+server.address().port+"/v1/send",body={to:"+244"+number,from:"CODESMS",text:"Fedha Live: 123456 é o teu código de verificação. Válido 10 minutos. Não partilhes este código."};
  const send=(b=body,t=token)=>fetch(url,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(b)});
  assert.equal((await send(body,"bad")).status,401);
  assert.equal((await send({...body,to:"+244923000001"})).status,403);
  assert.equal((await send({...body,text:"unrelated"})).status,403);
  assert.equal((await send({...body,from:"OTHER"})).status,403);
  assert.equal(called,0);assert.equal((await send()).status,200);assert.equal(called,1);assert.equal((await send()).status,429);assert.equal(called,1);
 }finally{server.close();}
});
