import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp } from "../../src/app";
import { loadEnv } from "../../src/shared/config/env";
import { schema } from "../../src/shared/database/client";
const env={NODE_ENV:"test",DATABASE_URL:"memory://",TTS_PROVIDER:"mock",PUBLIC_PRELAUNCH:"true",FREE_LAUNCH:"true",MUTH_OIDC_ENABLED:"false",PUBLIC_SIGNUP_ENABLED:"false",JOBS_ENABLED:"false",SMS_PROVIDER:"http",SMS_HTTP_URL:"http://127.0.0.1:9/disabled",SANDBOX_AUTO_CONFIRM_MS:"0"} as const;
let built:Awaited<ReturnType<typeof buildApp>>;
beforeAll(async()=>{built=await buildApp({env,logger:false});},30000);
afterAll(async()=>built.app.close());
it("prelaunch cannot be combined with signup, provider credentials or money",()=>{
 for(const x of [{PUBLIC_SIGNUP_ENABLED:"true"},{MUTH_OIDC_ENABLED:"true"},{FREE_LAUNCH:"false"},{SEED_DEMO:"true"},{OMBALA_API_TOKEN:"fake"},{RESEND_API_KEY:"fake"},{EMAIL_HTTP_TOKEN:"x".repeat(48)},{EMAIL_HTTP_URL:"http://fedha-production-email-relay:8080/v1/send"},{SANDBOX_AUTO_CONFIRM_MS:"5000"}])expect(()=>loadEnv({...env,...x})).toThrow();
});
it("only read-only health, platform and auth availability accessible, no accounts or messages",async()=>{
 expect((await built.app.inject({url:"/health"})).statusCode).toBe(200);
 expect((await built.app.inject({url:"/v1/auth/muth/status"})).json()).toEqual({enabled:false,signupEnabled:false,prelaunch:true});
 const p=(await built.app.inject({url:"/v1/public/platform"})).json();expect(p.freeLaunch).toBe(true);expect(p.methods.every((x:{active:boolean})=>!x.active)).toBe(true);
 for(const [method,url] of [["POST","/v1/auth/register"],["POST","/v1/auth/login"],["POST","/v1/auth/muth/start"],["POST","/v1/auth/otp/resend"],["GET","/v1/me"],["GET","/v1/public/streamers/kiami"],["POST","/v1/public/orders"],["POST","/v1/webhooks/sandbox"],["GET","/v1/auth/muth/callback"]]) expect((await built.app.inject({method:method as "GET"|"POST",url,...(method==="POST"?{payload:{}}:{})})).statusCode).toBe(403);
 expect(await built.ctx.db.select().from(schema.users)).toHaveLength(0);
 expect(await built.ctx.db.select().from(schema.orders)).toHaveLength(0);
});
