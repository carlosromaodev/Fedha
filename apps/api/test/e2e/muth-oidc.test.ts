import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { buildApp } from "../../src/app";
import { eq } from "drizzle-orm";
import { schema } from "../../src/shared/database/client";
import { loadEnv } from "../../src/shared/config/env";
import { MUTH_ISSUER, verifyMuthIdToken } from "../../src/modules/auth/application/muth-oidc";
const origin = "https://fedha.test", client = "fedha-test", callback = origin + "/v1/auth/muth/callback";
const now = Date.now(), seconds = Math.floor(now / 1000);
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), use: "sig", alg: "RS256", kid: "test" };
const idToken = (claims: Record<string, unknown>, header: Record<string, unknown> = {}) => {
  const enc = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const msg = enc({ alg: "RS256", kid: "test", ...header }) + "." + enc(claims);
  return msg + "." + sign("RSA-SHA256", Buffer.from(msg), privateKey).toString("base64url");
};
const payload = { iss: MUTH_ISSUER, aud: client, sub: "pairwise-test-subject", nonce: "nonce", iat: seconds, exp: seconds + 600 };
const mockJwks: typeof fetch = async () => new Response(JSON.stringify({ keys: [jwk] }));
let built: Awaited<ReturnType<typeof buildApp>>;
let authorize: URL;
let subject = payload.sub;
let proofMode: "verified" | "missing" | "sandbox" = "verified";
let exchanges = 0;
const body = { displayName: "Pessoa Teste", handle: "pessoa_teste", email: "pessoa@example.test", phone: "923555019", password: "SenhaTeste123", birthDate: "1995-01-01", acceptTerms: true };
beforeAll(async () => {
  built = await buildApp({ logger: false, now: () => new Date(now), env: {
    NODE_ENV: "test", DATABASE_URL: "memory://", TTS_PROVIDER: "mock", JOBS_ENABLED: "false", FREE_LAUNCH: "true",
    PUBLIC_WEB_URL: origin, MUTH_OIDC_ENABLED: "true", MUTH_OIDC_CLIENT_ID: client,
    MUTH_OIDC_CLIENT_SECRET: "fake-only", MUTH_OIDC_REDIRECT_URI: callback, MUTH_OIDC_RETURN_URL: origin + "/auth/muth/complete",
  }});
  vi.stubGlobal("fetch", async (url: string, options?: RequestInit) => {
    if (url === MUTH_ISSUER + "/oauth/jwks") return mockJwks(url, options);
    if (url !== MUTH_ISSUER + "/oauth/token") throw new Error("Unexpected external request");
    exchanges++;
    const fields = options!.body as URLSearchParams;
    expect(fields.get("redirect_uri")).toBe(callback);
    expect(fields.get("grant_type")).toBe("authorization_code");
    expect(createHash("sha256").update(fields.get("code_verifier")!).digest("base64url")).toBe(authorize.searchParams.get("code_challenge"));
    expect(options?.redirect).toBe("error");
    const access = "fake-access-token";
    return new Response(JSON.stringify({ access_token: access, id_token: idToken({
      ...payload, sub: subject, nonce: authorize.searchParams.get("nonce"),
      at_hash: createHash("sha256").update(access).digest().subarray(0,16).toString("base64url"),
      ...(proofMode !== "missing" && authorize.searchParams.get("scope")?.includes("muth.verified_identity") ? {
        muth_verified_identity: { verified: true, document_type: "bi", verified_at: new Date(now).toISOString(), ...(proofMode === "sandbox" ? {sandbox:true} : {}) },
        user_ref: "mth_usr_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      } : {}),
    }) }));
  });
}, 30_000);
afterAll(async () => { vi.unstubAllGlobals(); await built?.app.close(); });
async function begin(intent: "signup" | "login" | "link", token?: string, password?: string) {
  const r = await built.app.inject({method:"POST", url:"/v1/auth/muth/start", headers:{ origin, ...(token ? { authorization:"Bearer " + token } : {}) }, payload:{intent, ...(password ? {currentPassword:password} : {})}});
  expect(r.statusCode, r.body).toBe(200);
  authorize = new URL(r.json().authorizationUrl);
  expect(authorize.origin).toBe(MUTH_ISSUER);
  expect(authorize.searchParams.get("code_challenge_method")).toBe("S256");
  expect(authorize.searchParams.get("scope")).not.toContain("offline_access");
  const c = r.headers["set-cookie"] as string;
  expect(c).toContain("HttpOnly"); expect(c).toContain("Secure"); expect(c).toContain("SameSite=Lax");
  return { cookie:c.split(";")[0]!, state:authorize.searchParams.get("state")! };
}
const callbackUrl = (state: string) => "/v1/auth/muth/callback?" + new URLSearchParams({code:"synthetic-code",state,iss:MUTH_ISSUER});
it("strictly verifies signed claims, rejects issuer/aud/nonce/expiry/algorithm/sandbox", async () => {
  const call = (c:Record<string,unknown>, h?:Record<string,unknown>) => verifyMuthIdToken(idToken(c,h),client,"nonce",now,mockJwks);
  expect(await call(payload)).toEqual({subject:payload.sub,identityRef:null,identityVerifiedAt:null});
  for (const wrong of [{iss:"https://evil.test"},{aud:"wrong"},{nonce:"wrong"},{exp:seconds-1},{iat:seconds+360},{muth_verified_identity:{sandbox:true}}]) await expect(call({...payload,...wrong})).rejects.toThrow();
  await expect(call(payload,{alg:"HS256"})).rejects.toThrow();
  await expect(verifyMuthIdToken(idToken(payload).replace(/.$/,"!"),client,"nonce",now,mockJwks)).rejects.toThrow();
});
it("accepts only affirmative minimal signed identity proof and never interprets missing or false proof as verified", async () => {
  const checked = (claims: Record<string, unknown>) => verifyMuthIdToken(idToken(claims), client, "nonce", now, mockJwks);
  const verifiedAt = new Date(now).toISOString();
  const proof = { verified: true, document_type: "bi", verified_at: verifiedAt };
  const claims = { ...payload, muth_verified_identity: proof, user_ref: "mth_usr_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" };
  expect(await checked(claims)).toEqual({ subject: payload.sub, identityRef: "mth_usr_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", identityVerifiedAt: new Date(verifiedAt) });
  for (const invalidProof of [
    { ...proof, verified: false }, { document_type: "bi", verified_at: verifiedAt },
    { ...proof, verified: "true" }, { ...proof, document_type: "passport" },
    { ...proof, verified_at: "invalid" }, { ...proof, verified_at: "2026" },
    { ...proof, verified_at: new Date(now + 120000).toISOString() },
  ]) expect(await checked({ ...claims, muth_verified_identity: invalidProof })).toEqual({ subject: payload.sub, identityRef: null, identityVerifiedAt: null });
  expect(await checked({ ...claims, user_ref: "" })).toEqual({ subject: payload.sub, identityRef: null, identityVerifiedAt: null });
  // Legacy/raw attributes are discarded and cannot confer identity confirmation.
  expect(await checked({ ...claims, muth_verified_identity: { ...proof, name: "synthetic-only", document_number: "FAKE-DO-NOT-STORE" } })).toEqual({ subject: payload.sub, identityRef: null, identityVerifiedAt: null });
  expect(await checked({ ...claims, user_ref:"000000000LA000" })).toEqual({ subject:payload.sub,identityRef:null,identityVerifiedAt:null });
  expect(await checked({ ...claims, name:"synthetic-only" })).toEqual({ subject:payload.sub,identityRef:null,identityVerifiedAt:null });
  await expect(checked({ ...claims, muth_verified_identity: { ...proof, sandbox: true } })).rejects.toThrow();
  await expect(checked({ ...claims, sandbox: true })).rejects.toThrow();
});

it("registers explicitly, consumes state once, stores only minimized references, logs in linked subject", async () => {
  const f = await begin("signup");
  const bad = await built.app.inject({url:callbackUrl(f.state), headers:{cookie:"__Host-fedha_muth=" + "a".repeat(43)}});
  expect(bad.headers.location).toContain("muth=error");
  expect(exchanges).toBe(0);
  const ok = await built.app.inject({url:callbackUrl(f.state), headers:{cookie:f.cookie}});
  expect(ok.headers.location).toContain("muth=complete");
  expect(exchanges).toBe(1);
  const replay = await built.app.inject({url:callbackUrl(f.state), headers:{cookie:f.cookie}});
  expect(replay.headers.location).toContain("muth=error");
  expect(exchanges).toBe(1);
  const prompt = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:f.cookie}});
  expect(prompt.json()).toEqual({signupRequired:true,verifiedIdentity:true});
  const created = await built.app.inject({method:"POST",url:"/v1/auth/muth/register",headers:{origin,cookie:f.cookie},payload:body});
  expect(created.statusCode,created.body).toBe(201);
  expect(created.json().accessToken).toBeTruthy();
  const rows = await built.ctx.db.select().from(schema.muthIdentities);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({subject:payload.sub,identityRef:"mth_usr_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",userId:created.json().user.id});
  expect(Object.keys(rows[0]!).sort()).toEqual(["identityRef","identityVerifiedAt","linkedAt","subject","userId"].sort());
  expect(JSON.stringify(rows)).not.toContain("fake-access-token");
  expect(created.json().user.streamer.kycStatus).toBe("not_started");
  const publicProfile = await built.app.inject({url:"/v1/public/streamers/"+body.handle});
  expect(publicProfile.json()).toMatchObject({verified:true,freeLaunch:true,methods:[]});
  const g = await begin("login");
  await built.app.inject({url:callbackUrl(g.state),headers:{cookie:g.cookie}});
  const login = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:g.cookie}});
  expect(login.statusCode,login.body).toBe(200);
  expect(login.json().user.id).toBe(created.json().user.id);
  const replayLogin = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:g.cookie}});
  expect(replayLogin.statusCode).toBe(401);
});
it("rejects unknown subject (no email match or automatic linking) and cross-origin starts", async () => {
  subject = "unknown-pairwise-subject";
  const f = await begin("login");
  await built.app.inject({url:callbackUrl(f.state),headers:{cookie:f.cookie}});
  const r = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:f.cookie}});
  expect(r.statusCode).toBe(401);
  expect((await built.ctx.db.select().from(schema.muthIdentities)).length).toBe(1);
  const cross = await built.app.inject({method:"POST",url:"/v1/auth/muth/start",headers:{origin:"https://evil.test"},payload:{intent:"login"}});
  expect(cross.statusCode).toBe(403);
});

it("links only an explicitly reauthenticated existing account, preserves 2FA, and unlinks", async () => {
  subject = "linked-second-subject";
  const created = await built.app.inject({method:"POST",url:"/v1/auth/register",payload:{...body,handle:"pessoa_dois",email:"two@example.test",phone:"923555020",verified:true,muth_verified_identity:{verified:true,document_type:"bi",verified_at:new Date(now).toISOString()},user_ref:"untrusted-client-ref"}});
  expect(created.statusCode,created.body).toBe(201);
  const account = created.json();
  expect(account.user.streamer.kycStatus).toBe("not_started");
  const unauthenticatedProof=await built.app.inject({url:"/v1/public/streamers/pessoa_dois"});
  expect(unauthenticatedProof.json().verified).toBe(false);
  const headers = {origin, authorization:"Bearer " + account.accessToken};
  const denied = await built.app.inject({method:"POST",url:"/v1/auth/muth/start",headers,payload:{intent:"link",currentPassword:"wrong"}});
  expect(denied.statusCode).toBe(401);
  const f = await begin("link",account.accessToken,body.password);
  await built.app.inject({url:callbackUrl(f.state),headers:{cookie:f.cookie}});
  const noSession = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:f.cookie}});
  expect(noSession.statusCode).toBe(401);
  const linked = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{...headers,cookie:f.cookie}});
  expect(linked.json()).toMatchObject({linked:true,verifiedIdentity:true});
  const status = await built.app.inject({url:"/v1/auth/muth/connection",headers});
  expect(status.json()).toMatchObject({linked:true,identityProofRecordedAt:new Date(now).toISOString()});
  await built.ctx.db.update(schema.users).set({twoFactorMethod:"totp"}).where(eq(schema.users.id,account.user.id));
  const g = await begin("login");
  await built.app.inject({url:callbackUrl(g.state),headers:{cookie:g.cookie}});
  const challenge = await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:g.cookie}});
  expect(challenge.json()).toMatchObject({twoFactorRequired:true,method:"totp"});
  expect(challenge.json().accessToken).toBeUndefined();
  await built.ctx.db.update(schema.users).set({twoFactorMethod:null}).where(eq(schema.users.id,account.user.id));
  const unlink = await built.app.inject({method:"DELETE",url:"/v1/auth/muth/connection",headers,payload:{currentPassword:body.password}});
  expect(unlink.json()).toEqual({linked:false});
  expect((await built.ctx.db.select().from(schema.muthIdentities)).length).toBe(1);
});

it("public production gate fails closed without an approved real client and segregated DB",()=>{
 const e={NODE_ENV:"production",PUBLIC_SIGNUP_ENABLED:"true",MUTH_OIDC_ENABLED:"true",FREE_LAUNCH:"true",MUTH_OIDC_PRODUCTION_APPROVED:"true",
 DATABASE_URL:"postgresql://fedha:fake@fedha-production-db:5432/fedha_production",JWT_SECRET:"synthetic-secret",ENCRYPTION_KEY:"a".repeat(64),
 PUBLIC_WEB_URL:"https://app.fedha.live",MUTH_OIDC_CLIENT_ID:"fake-live-lab-only",MUTH_OIDC_CLIENT_SECRET:"fake",
 MUTH_OIDC_REDIRECT_URI:"https://app.fedha.live/v1/auth/muth/callback",MUTH_OIDC_RETURN_URL:"https://app.fedha.live/auth/muth/complete",
 SMS_PROVIDER:"http",SMS_HTTP_URL:"http://fedha-production-sms-relay:8080/v1/send",SMS_HTTP_TOKEN:"x".repeat(48),EMAIL_PROVIDER:"http",EMAIL_HTTP_URL:"http://fedha-production-email-relay:8080/v1/send",EMAIL_HTTP_TOKEN:"y".repeat(48),SANDBOX_AUTO_CONFIRM_MS:"0"};
 expect(loadEnv(e).PUBLIC_SIGNUP_ENABLED).toBe(true);
 for(const x of [{MUTH_OIDC_ENABLED:"false"},{MUTH_OIDC_PRODUCTION_APPROVED:"false"},{FREE_LAUNCH:"false"},{DATABASE_URL:"postgresql://fedha:fake@db:5432/fedha"},{MUTH_OIDC_CLIENT_ID:"app-16dc38e4cdbda328"},{SANDBOX_AUTO_CONFIRM_MS:"5000"},{APPYPAY_CLIENT_SECRET:"synthetic"},{SMS_HTTP_TOKEN:"short"},{SMS_HTTP_URL:"https://external.example.test"},{OMBALA_API_TOKEN:"synthetic"},{EMAIL_PROVIDER:"console"},{EMAIL_HTTP_TOKEN:"short"},{EMAIL_HTTP_URL:"https://external.example.test"},{RESEND_API_KEY:"fake"}])
   expect(()=>loadEnv({...e,...x})).toThrow();
});
it("public signup requires signed real proof before details/register, never accepts sandbox or forged UI state",async()=>{
 built.ctx.env.PUBLIC_SIGNUP_ENABLED=true;
 try{
  const publicBody={...body, handle:"public_verified",email:"public@example.test",phone:"923555022"};
  expect((await built.app.inject({method:"POST",url:"/v1/auth/register",payload:publicBody})).statusCode).toBe(403);
  expect((await built.app.inject({url:"/v1/auth/muth/signup-status"})).json()).toEqual({verified:false});
  subject="public-sandbox-subject";proofMode="sandbox";
  const sandbox=await begin("signup");const bad=await built.app.inject({url:callbackUrl(sandbox.state),headers:{cookie:sandbox.cookie}});
  expect(bad.headers.location).toContain("muth=error");
  expect((await built.app.inject({method:"POST",url:"/v1/auth/muth/register",headers:{origin,cookie:sandbox.cookie},payload:publicBody})).statusCode).toBe(401);
  subject="public-unverified-subject";proofMode="missing";
  const absent=await begin("signup");await built.app.inject({url:callbackUrl(absent.state),headers:{cookie:absent.cookie}});
  expect((await built.app.inject({url:"/v1/auth/muth/signup-status",headers:{cookie:absent.cookie}})).json()).toEqual({verified:false});
  const denied=await built.app.inject({method:"POST",url:"/v1/auth/muth/register",headers:{origin,cookie:absent.cookie},payload:publicBody});
  expect(denied.statusCode).toBe(403);
  expect((await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:absent.cookie}})).statusCode).toBe(403);
  subject="public-verified-subject";proofMode="verified";
  const good=await begin("signup");await built.app.inject({url:callbackUrl(good.state),headers:{cookie:good.cookie}});
  expect((await built.app.inject({url:"/v1/auth/muth/signup-status",headers:{cookie:good.cookie}})).json()).toEqual({verified:true});
  expect((await built.app.inject({method:"POST",url:"/v1/auth/muth/complete",headers:{origin,cookie:good.cookie}})).json()).toEqual({signupRequired:true,verifiedIdentity:true});
  const created=await built.app.inject({method:"POST",url:"/v1/auth/muth/register",headers:{origin,cookie:good.cookie},payload:publicBody});
  expect(created.statusCode).toBe(201);expect(created.json().user.streamer.kycStatus).toBe("not_started");
  expect((await built.app.inject({url:"/v1/auth/muth/signup-status",headers:{cookie:good.cookie}})).json()).toEqual({verified:false});
 }finally{built.ctx.env.PUBLIC_SIGNUP_ENABLED=false;proofMode="verified";}
});
