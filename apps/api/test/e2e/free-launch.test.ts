import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp } from "../../src/app";
import { schema } from "../../src/shared/database/client";
import { failOrder } from "../../src/modules/payments/application/payments.service";
import { eq } from "drizzle-orm";

let built: Awaited<ReturnType<typeof buildApp>>;
const call = async (url:string, payload?:unknown) => {
  const r = await built.app.inject({url, method:payload ? "POST":"GET", ...(payload ? {payload}: {})});
  return { status:r.statusCode, body:r.json() };
};
beforeAll(async()=>{built=await buildApp({ logger:false, env:{NODE_ENV:"test",DATABASE_URL:"memory://",SEED_DEMO:"true",FREE_LAUNCH:"true",TTS_PROVIDER:"mock",JOBS_ENABLED:"false",SANDBOX_AUTO_CONFIRM_MS:"0"} });});
afterAll(async()=>{await built?.app.close();});

it("submits a real free message, without a payment, ledger or refund even upon failure",async()=>{
  const baseline = await Promise.all([built.ctx.db.select().from(schema.payments),built.ctx.db.select().from(schema.ledgerEntries),built.ctx.db.select().from(schema.refunds)]);
  const platform = await call("/v1/public/platform");
  expect(platform.body.freeLaunch).toBe(true);
  expect(platform.body.methods.every((m:{active:boolean})=>!m.active)).toBe(true);
  const payload={kind:"text",text:"Boa noite, força!",donorName:"Teste gratuito",phone:"923456789",acceptTerms:true};
  const quote=await call("/v1/public/streamers/kiami/quote",{kind:"text",text:payload.text});
  expect(quote.body.total).toBe(0);
  const created=await call("/v1/public/streamers/kiami/orders",payload);
  expect(created.status,JSON.stringify(created.body)).toBeLessThan(300);
  expect(created.body).toMatchObject({amount:0,status:"queued",paidAt:null,payment:null,refund:null,lines:[]});
  const id=created.body.id;
  expect((await call("/v1/public/orders/"+id+"/payments",{method:"reference"})).status).toBe(409);
  expect((await call("/v1/public/orders/"+id+"/refund-claim",{phone:"923456789",mcxPhone:"923456789"})).status).toBe(409);
  for(let i=0;i<60;i++){
    const row=await built.ctx.db.query.orders.findFirst({where:eq(schema.orders.id,id)});
    if(row?.audioKey) break;
    await new Promise(r=>setTimeout(r,30));
  }
  const row=await built.ctx.db.query.orders.findFirst({where:eq(schema.orders.id,id)});
  expect(row?.audioKey).toBeTruthy();
  expect(row).toMatchObject({netAmount:0,feeAmount:0,feePercent:0});
  await failOrder(built.ctx,id,"Teste de falha técnica");
  expect((await call("/v1/public/orders/"+id)).body).toMatchObject({status:"failed",refund:null,payment:null,paidAt:null});
  const after=await Promise.all([built.ctx.db.select().from(schema.payments),built.ctx.db.select().from(schema.ledgerEntries),built.ctx.db.select().from(schema.refunds)]);
  expect(after).toEqual(baseline);
});

it("free goals and delivery acknowledgement use real data, while provider routes stay blocked",async()=>{
 const login=await call("/v1/auth/login",{identifier:"kiami@fedha.test",password:"fedha2026"});
 const token=login.body.accessToken;
 const headers={authorization:"Bearer "+token};
 const goal=await built.app.inject({url:"/v1/streamer/goals",method:"POST",headers,payload:{title:"Mensagem de boas-vindas",target:3}});
 expect(goal.statusCode).toBe(201); expect(goal.json()).toMatchObject({unit:"messages",current:0,target:3});
 const payload={kind:"text",text:"Olá, tudo bem por aí?",donorName:"QA grátis",phone:"923456780",acceptTerms:true};
 const created=await call("/v1/public/streamers/kiami/orders",payload);
 expect(created.status).toBe(201);expect(created.body.id.length).toBeGreaterThan(30);
 const refreshed=await call("/v1/public/streamers/kiami");expect(refreshed.body.goal).toMatchObject({unit:"messages",current:1,target:3});
 expect((await call("/v1/dev/payments/"+created.body.id+"/confirm",{})).status).toBe(403);
 expect((await call("/v1/sandbox/payments/"+created.body.id+"/confirm",{})).status).toBe(403);
 const payout=await built.app.inject({url:"/v1/streamer/withdrawals",method:"POST",headers,payload:{amount:5000,destinationType:"iban",twoFactorCode:"123456"}});
 expect(payout.statusCode).toBeGreaterThanOrEqual(400);
});
