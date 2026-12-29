/** Actual isolated MUTH provider + Fedha API. Synthetic LIVE registration deliberately lacks BI proof. */
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { buildApp } from "../../src/app";
import { schema } from "../../src/shared/database/client";
import { MUTH_ISSUER } from "../../src/modules/auth/application/muth-oidc";
const root=process.env.MUTH_LAB_ROOT, python=process.env.MUTH_LAB_PYTHON;
assert(root && python,"Set isolated MUTH checkout and Python");
const origin="https://app.fedha.live",callback=origin+"/v1/auth/muth/callback";
const child=spawn(python,[fileURLToPath(new URL("../../../../infra/muth-live/lab_bridge.py",import.meta.url))],{cwd:root,env:{PATH:process.env.PATH,HOME:process.env.HOME,PYTHONPATH:root+":"+root+"/src"},stdio:["pipe","pipe","pipe"]});
child.stderr.on("data",()=>{});
const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
const next=async()=>{const r=await lines.next();assert(!r.done,"MUTH lab terminated");return JSON.parse(r.value)};
const request=async(method:string,path:string,extra:Record<string,unknown>={})=>{child.stdin.write(JSON.stringify({method,path,...extra})+"\n");const r=await next();assert(!r.error,"MUTH lab request failed");return r};
let app:Awaited<ReturnType<typeof buildApp>>|undefined;
const originalFetch=globalThis.fetch;
try {
 const setup=await next();assert.equal(setup.ready,true);
 app=await buildApp({logger:false,now:()=>new Date(1_800_000_000_000),env:{
 NODE_ENV:"test",DATABASE_URL:"memory://",MUTH_OIDC_ENABLED:"true",MUTH_OIDC_CLIENT_ID:setup.client,MUTH_OIDC_CLIENT_SECRET:setup.secret,
 MUTH_OIDC_REDIRECT_URI:callback,MUTH_OIDC_RETURN_URL:origin+"/auth/muth/complete",PUBLIC_WEB_URL:origin,PUBLIC_SIGNUP_ENABLED:"true",
 FREE_LAUNCH:"true",TTS_PROVIDER:"mock",JOBS_ENABLED:"false",SMS_PROVIDER:"console",EMAIL_PROVIDER:"console"}});
 let tokenExchanges=0,successfulExchanges=0;
 globalThis.fetch=async(input,opts)=>{
  const u=new URL(typeof input==="string"?input:input instanceof URL?input.href:input.url);
  assert.equal(u.origin,MUTH_ISSUER);assert(["/oauth/token","/oauth/jwks"].includes(u.pathname));
  const r=await request(opts?.method||"GET",u.pathname+u.search,{headers:Object.fromEntries(new Headers(opts?.headers)),body:opts?.body?.toString()});
  if(u.pathname==="/oauth/token"){tokenExchanges++;if(r.status===200)successfulExchanges++;}
  return new Response(r.body,{status:r.status});
 };
 const start=await app.app.inject({method:"POST",url:"/v1/auth/muth/start",headers:{origin},payload:{intent:"signup"}});
 assert.equal(start.statusCode,200);const u=new URL(start.json().authorizationUrl),cookie=String(start.headers["set-cookie"]).split(";")[0];
 assert.equal(u.searchParams.get("scope"),"openid muth.verified_identity");assert.equal(u.searchParams.get("code_challenge_method"),"S256");
 assert.equal((await request("GET",u.pathname+u.search)).status,200);
 const consent=await request("GET","/oauth-api/request"+u.search);assert.equal(consent.status,200);
 const answer=await request("POST","/oauth-api/decision",{json:{query:u.search.slice(1),allow:true},headers:{"X-CSRF-Token":JSON.parse(consent.body).csrf_token}});
 assert.equal(answer.status,200);const returned=new URL(JSON.parse(answer.body).redirect);
 assert(returned.searchParams.has("code"));
 const cb=await app.app.inject({url:returned.pathname+returned.search,headers:{cookie}});
 assert(String(cb.headers.location).includes("muth=complete"));assert.equal(tokenExchanges,1);assert.equal(successfulExchanges,1);
 assert.deepEqual((await app.app.inject({url:"/v1/auth/muth/signup-status",headers:{cookie}})).json(),{verified:false});
 const attempt=await app.app.inject({method:"POST",url:"/v1/auth/muth/register",headers:{origin,cookie},payload:{displayName:"Synthetic Lab",handle:"synthetic_lab",email:"test@example.test",phone:"923555019",password:"SyntheticPassword123",birthDate:"1995-01-01",acceptTerms:true}});
 assert.equal(attempt.statusCode,403);
 const complete=await app.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie}});assert.equal(complete.statusCode,403);
 assert.equal((await app.ctx.db.select().from(schema.users)).length,0);assert.equal((await app.ctx.db.select().from(schema.sessions)).length,0);assert.equal((await app.ctx.db.select().from(schema.muthIdentities)).length,0);
 console.log("PASS actual MUTH synthetic LIVE client, PKCE/RS256/JWKS exchange; absent proof denies signup; zero users/sessions/links");
}finally{globalThis.fetch=originalFetch;await app?.app.close();child.stdin.end();child.kill();}
