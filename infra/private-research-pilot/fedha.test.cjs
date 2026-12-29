const {test}=require("node:test"),assert=require("node:assert/strict"),http=require("node:http"),crypto=require("node:crypto");
const {makeApp,ORIGIN,RETURN,HOME}=require("./fedha.cjs");
test("single link, signed launch, state-bound one-use return, never confirms identity",async()=>{
 const access="a".repeat(43),key="k".repeat(64);let state;
 const server=http.createServer(makeApp({key,access,secure:false,exchange:async d=>{assert.equal(d.state,state);return {outcome:"capture_complete",research:true,verified:false}}}));
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const req=(url,method="GET",cookie="",origin=ORIGIN)=>new Promise((resolve,reject)=>{
 const r=http.request({hostname:"127.0.0.1",port:server.address().port,path:url,method,headers:{Host:"piloto.muth.africa:8444",Cookie:cookie,Origin:origin}},res=>{let body="";res.on("data",v=>body+=v);res.on("end",()=>resolve({status:res.statusCode,headers:res.headers,body}))});r.on("error",reject);r.end();
 });
 try{
 assert.equal((await req(HOME)).status,403);
 const a=await req(HOME+"?access="+access);assert.equal(a.status,303);const c=a.headers["set-cookie"][0].split(";")[0];assert(a.headers["set-cookie"][0].includes("Secure"));
 assert.equal((await req(HOME+"?access="+access)).status,403);
 assert.equal((await req(HOME,"GET",c)).status,200);
 assert.equal((await req(HOME+"/iniciar","POST",c,"https://bad.example")).status,403);
 const begin=await req(HOME+"/iniciar","POST",c);assert.equal(begin.status,303);
 const u=new URL(begin.headers.location);assert.equal(u.origin,"https://piloto.muth.africa:8445");
 const [p,sig]=u.searchParams.get("ticket").split(".");assert.equal(sig,crypto.createHmac("sha256",key).update(p).digest("base64url"));
 const v=JSON.parse(Buffer.from(p,"base64url"));state=v.state;assert.equal(v.returnUri,RETURN);
 const code="z".repeat(43);assert.equal((await req(HOME+"/retorno?state=wrong&code="+code,"GET",c)).status,403);
 const cb=await req(HOME+"/retorno?state="+state+"&code="+code,"GET",c);assert.equal(cb.status,303);
 const done=await req(HOME,"GET",c);assert.match(done.body,/verificação oficial continua pendente/);
 assert.equal((await req(HOME+"/retorno?state="+state+"&code="+code,"GET",c)).status,403);
 }finally{server.close();}
});
