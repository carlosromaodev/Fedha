/** Run manually with isolated, trusted MUTH source checkout. Never contacts live MUTH. */
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { buildApp } from "../../src/app";
import { schema } from "../../src/shared/database/client";
import { MUTH_ISSUER } from "../../src/modules/auth/application/muth-oidc";
const root=process.env.MUTH_LAB_ROOT, python=process.env.MUTH_LAB_PYTHON;
assert(root && python, "Set MUTH_LAB_ROOT and MUTH_LAB_PYTHON to an isolated MUTH checkout");
const clientId="app-16dc38e4cdbda328"; // public identifier pinned by staging-only guard; local synthetic record only
const origin="https://app.fedha.live", callback=origin+"/v1/auth/muth/callback";
const child=spawn(python, [fileURLToPath(new URL("./muth_bridge.py",import.meta.url))], {
  cwd:root, env:{PATH:process.env.PATH,HOME:process.env.HOME,PYTHONPATH:root+":"+root+"/src",LAB_PINNED_CLIENT_ID:clientId},
  stdio:["pipe","pipe","pipe"]
});
child.stderr.on("data",()=>{}); // Never log claims, credentials or provider debug.
const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
const next=async()=>{const r=await lines.next();assert(!r.done,"MUTH lab bridge terminated");return JSON.parse(r.value)};
const request=async(method:string,path:string,extra:Record<string,unknown>={})=>{
  child.stdin.write(JSON.stringify({method,path,...extra})+"\n");
  const r=await next();assert(!r.error,"MUTH bridge error");return r;
};
let app:Awaited<ReturnType<typeof buildApp>>|undefined;
const originalFetch=globalThis.fetch;
try{
 const setup=await next(); assert.equal(setup.ready,true); assert.equal(setup.client,clientId);
 // Actual Fedha PGlite database and API test runtime. Deployment guard is tested
 // separately against NODE_ENV=production: this lab deliberately uses memory DB.
 app=await buildApp({logger:false,now:()=>new Date(1_800_000_000_000),env:{NODE_ENV:"test",DATABASE_URL:"memory://",MUTH_OIDC_ENABLED:"true",MUTH_OIDC_CLIENT_ID:clientId,
 MUTH_OIDC_CLIENT_SECRET:setup.secret, MUTH_OIDC_REDIRECT_URI:callback,MUTH_OIDC_RETURN_URL:origin+"/auth/muth/complete",PUBLIC_WEB_URL:origin,FREE_LAUNCH:"true",TTS_PROVIDER:"mock",JOBS_ENABLED:"false",SMS_PROVIDER:"console",EMAIL_PROVIDER:"console",WHATSAPP_PROVIDER:"console"}});
 app.ctx.env.MUTH_OIDC_SANDBOX_ONLY=true;
 globalThis.fetch=async(input,opts)=>{
  const u=new URL(typeof input==="string"?input:input instanceof URL?input.href:input.url);
  assert.equal(u.origin,MUTH_ISSUER); assert(["/oauth/token","/oauth/jwks"].includes(u.pathname),"Unexpected external request");
  const r=await request(opts?.method||"GET",u.pathname+u.search,{headers:Object.fromEntries(new Headers(opts?.headers)),body:opts?.body?.toString()});
  return new Response(r.body,{status:r.status});
 };
 async function begin(intent:"signup"|"login"){
   const r=await app!.app.inject({method:"POST",url:"/v1/auth/muth/start",headers:{origin},payload:{intent}});
   assert.equal(r.statusCode,200);
   const u=new URL(r.json().authorizationUrl);assert.equal(u.origin,MUTH_ISSUER);assert.equal(u.searchParams.get("scope"),"openid muth.verified_identity");
   assert.equal(u.searchParams.get("code_challenge_method"),"S256");
   return {u,cookie:String(r.headers["set-cookie"]).split(";")[0]};
 }
 async function consent(u:URL,allow:boolean){
   const authorize=await request("GET",u.pathname+u.search);
   if(authorize.status===303){ assert(allow);return new URL(authorize.location); }
   assert.equal(authorize.status,200);
   const q=await request("GET","/oauth-api/request"+u.search);assert.equal(q.status,200);
   const shown=JSON.parse(q.body);assert.deepEqual(shown.scopes.map((s:{scope:string})=>s.scope).sort(),["muth.verified_identity","openid"]);
   const d=await request("POST","/oauth-api/decision",{json:{query:u.search.slice(1),allow},headers:{"X-CSRF-Token":shown.csrf_token}});
   assert.equal(d.status,200);
   return new URL(JSON.parse(d.body).redirect);
 }
 const cb=(url:URL,cookie:string)=>app!.app.inject({url:url.pathname+url.search,headers:{cookie}});
 const complete=(cookie:string)=>app!.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie}});
 const refused=await begin("signup");
 const denied=await consent(refused.u,false);assert.equal(denied.searchParams.get("error"),"access_denied");assert(!denied.searchParams.has("code"));
 assert(String((await cb(denied,refused.cookie)).headers.location).includes("muth=error"));assert.equal((await complete(refused.cookie)).statusCode,401);
 console.log("PASS actual MUTH consent refusal -> Fedha rejects");
 const flow=await begin("signup");
 const granted=await consent(flow.u,true);assert(granted.searchParams.has("code"));assert.equal(granted.searchParams.get("iss"),MUTH_ISSUER);
 const bad=await cb(granted,"__Host-fedha_muth="+"a".repeat(43));assert(String(bad.headers.location).includes("muth=error"));
 const ok=await cb(granted,flow.cookie);assert(String(ok.headers.location).includes("muth=complete"));
 const replay=await cb(granted,flow.cookie);assert(String(replay.headers.location).includes("muth=error"));
 const details=await complete(flow.cookie);assert.deepEqual(details.json(),{signupRequired:true,verifiedIdentity:false});
 const reg=await app.app.inject({method:"POST",url:"/v1/auth/muth/register",headers:{origin,cookie:flow.cookie},payload:{
 displayName:"Laboratory Runner",handle:"laboratory_runner",email:"runner@example.test",phone:"923555019",password:"LaboratoryPassword123",birthDate:"1995-01-01",acceptTerms:true}});
 assert.equal(reg.statusCode,201); const first=reg.json();assert(first.accessToken);assert.equal(first.user.streamer.kycStatus,"not_started");
 const rows=await app.ctx.db.select().from(schema.muthIdentities);assert.equal(rows.length,1);
 assert.equal(rows[0]?.identityRef,null);assert.equal(rows[0]?.identityVerifiedAt,null);assert(rows[0]?.subject);
 const publicProfile=await app.app.inject({url:"/v1/public/streamers/laboratory_runner"});assert.equal(publicProfile.json().verified,false);
 console.log("PASS actual MUTH RS256 + PKCE token exchange -> Fedha signup/session; replay & wrong cookie denied; no verified identity/KYC");
 const login=await begin("login");const answer=await consent(login.u,true);
 assert(String((await cb(answer,login.cookie)).headers.location).includes("muth=complete"));
 const signed=await complete(login.cookie);assert.equal(signed.statusCode,200);assert.equal(signed.json().user.id,first.user.id);assert(signed.json().accessToken);
 assert.equal((await complete(login.cookie)).statusCode,401);
 const platform=(await app.app.inject({url:"/v1/public/platform"})).json();assert.equal(platform.freeLaunch,true);assert(platform.methods.every((x:{active:boolean})=>!x.active));
 console.log("PASS newly linked synthetic identity logs into same Fedha account, one-use completion, all payments disabled");
}finally{
 globalThis.fetch=originalFetch;await app?.app.close();child.stdin.end();child.kill();
}
