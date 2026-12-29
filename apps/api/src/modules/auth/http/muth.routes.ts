import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { RegisterBody } from "@fedha/contracts";
import { eq } from "drizzle-orm";
import { schema } from "../../../shared/database/client";
import type { Ctx } from "../../../shared/context";
import { badRequest, conflict, forbidden, unauthorized } from "../../../shared/errors/app-error";
import { authenticate, loginWithMuth, register, revokeSessions, userById, verifySecondFactor } from "../application/auth.service";
import { verifyPassword } from "../../../shared/security/crypto";
import { meta } from "../../../shared/http/auth";
import * as muth from "../application/muth-oidc";
const COOKIE = "__Host-fedha_muth";
const cookie = (value: string, age: number) => COOKIE + "=" + value + "; Path=/; Max-Age=" + age + "; Secure; HttpOnly; SameSite=Lax";
const browser = (req: FastifyRequest) => {
  const values = (req.headers.cookie || "").split(";").map(s => s.trim()).filter(s => s.startsWith(COOKIE + "="));
  if (values.length !== 1) throw unauthorized("Inicia novamente a entrada com MUTH.", "muth_invalid");
  const value = values[0]!.slice(COOKIE.length+1);
  if (!/^[A-Za-z0-9_-]{43}$/.test(value)) throw unauthorized("Inicia novamente a entrada com MUTH.", "muth_invalid");
  return value;
};
function origin(ctx: Ctx, req: FastifyRequest) {
  if (!muth.muthEnabled(ctx)) throw forbidden("A entrada com MUTH ainda não está disponível.", "muth_disabled");
  if (req.headers.origin !== new URL(ctx.env.PUBLIC_WEB_URL).origin) throw forbidden("Origem inválida.");
}
function safe(reply: FastifyReply) {
  return reply.header("Cache-Control", "no-store").header("Referrer-Policy", "no-referrer");
}
const Start = z.object({ intent: z.enum(["login", "link", "signup"]), currentPassword: z.string().max(256).optional(), code: z.string().max(100).optional() }).strict();
const Callback = z.object({ code: z.string().max(512), state: z.string().max(512), iss: z.string().max(512) }).passthrough();
async function localAuth(ctx: Ctx, req: FastifyRequest) {
  // Never accept access_token in a URL, including through the generic auth helper.
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw unauthorized();
  const auth = await authenticate(ctx, header.slice(7));
  if (auth.user.role !== "streamer") throw forbidden();
  return auth;
}

const signupEnabled = (ctx: Ctx) => muth.muthEnabled(ctx) && (ctx.env.NODE_ENV !== "production" || ctx.env.PUBLIC_SIGNUP_ENABLED);
const requiresProof = (ctx: Ctx) => ctx.env.NODE_ENV === "production" || ctx.env.PUBLIC_SIGNUP_ENABLED;
const verified = (row: {identityRef: string|null; identityVerifiedAt: Date|null}) => !!row.identityRef && !!row.identityVerifiedAt;
const noProof = () => forbidden("Conclui a verificação do Bilhete de Identidade, rosto e prova de vida na MUTH antes de criar a conta.", "muth_identity_required");

export async function muthRoutes(app: FastifyInstance, ctx: Ctx) {
  if (muth.muthEnabled(ctx)) {
    const purge = setInterval(() => { void muth.cleanupMuthRequests(ctx).catch(() => undefined); }, 60_000);
    purge.unref();
    app.addHook("onClose", async () => clearInterval(purge));
  }
  const config = { rateLimit: { max: 10, timeWindow: "1 minute" } };
  app.get("/v1/auth/muth/status", async (_req, reply) => safe(reply).send({ enabled: muth.muthEnabled(ctx), signupEnabled: signupEnabled(ctx), prelaunch: ctx.env.PUBLIC_PRELAUNCH }));
  app.get("/v1/auth/muth/signup-status", { config }, async (req, reply) => {
    safe(reply);
    if (!signupEnabled(ctx)) return reply.send({ verified: false });
    try {
      const row = await muth.readMuthRequest(ctx, browser(req));
      return reply.send({ verified: row.intent === "signup" && verified(row) && !await muth.identityForSubject(ctx, row.subject!) });
    } catch { return reply.send({ verified: false }); }
  });
  app.get("/v1/auth/muth/connection", async (req, reply) => {
    const auth = await localAuth(ctx, req);
    const linked = await ctx.db.query.muthIdentities.findFirst({ where: eq(schema.muthIdentities.userId, auth.user.id) });
    return safe(reply).send({ linked: !!linked, identityProofRecordedAt: linked?.identityVerifiedAt?.toISOString() ?? null });
  });
  app.delete("/v1/auth/muth/connection", { config }, async (req, reply) => {
    if (req.headers.origin !== new URL(ctx.env.PUBLIC_WEB_URL).origin) throw forbidden("Origem inválida.");
    const auth = await localAuth(ctx, req);
    const p = z.object({ currentPassword: z.string().min(1).max(256), code: z.string().max(100).optional() }).strict().safeParse(req.body);
    if (!p.success || !(await verifyPassword(p.data.currentPassword, auth.user.passwordHash))) throw unauthorized("Confirma a palavra-passe atual.");
    if (auth.user.twoFactorMethod) {
      if (!p.data.code) throw unauthorized("Confirma o segundo fator de autenticação.");
      await verifySecondFactor(ctx, auth.user, p.data.code, "login_2fa");
    }
    await ctx.db.delete(schema.muthIdentities).where(eq(schema.muthIdentities.userId, auth.user.id));
    await ctx.db.delete(schema.muthOauthRequests).where(eq(schema.muthOauthRequests.userId, auth.user.id));
    await revokeSessions(ctx, auth.user.id, { except: auth.sessionId });
    return safe(reply).header("Set-Cookie", cookie("", 0)).send({ linked: false });
  });
  app.post("/v1/auth/muth/start", { config }, async (req, reply) => {
    origin(ctx, req);
    const p = Start.safeParse(req.body);
    if (!p.success) throw badRequest("muth_invalid", "Pedido inválido.");
    const { intent, currentPassword, code } = p.data;
    if (intent === "signup" && !signupEnabled(ctx)) throw forbidden("O cadastro ainda não está disponível.", "signup_disabled");
    let local: { userId: string; sessionId: string } | undefined;
    if (intent === "link") {
      const auth = await localAuth(ctx, req);
      if (!currentPassword || !(await verifyPassword(currentPassword, auth.user.passwordHash))) throw unauthorized("Confirma a palavra-passe atual.");
      if (auth.user.twoFactorMethod) {
        if (!code) throw unauthorized("Confirma o segundo fator de autenticação.");
        await verifySecondFactor(ctx, auth.user, code, "login_2fa");
      }
      local = { userId: auth.user.id, sessionId: auth.sessionId };
    }
    const { authorizationUrl, browser: value } = await muth.startMuth(ctx, intent, local);
    return safe(reply).header("Set-Cookie", cookie(value, muth.STATE_TTL / 1000)).send({ authorizationUrl });
  });
  // No URL logging here: OIDC codes/state must never get into application logs.
  app.get("/v1/auth/muth/callback", { logLevel: "silent", config }, async (req, reply) => {
    if (!muth.muthEnabled(ctx)) throw forbidden("A entrada com MUTH ainda não está disponível.", "muth_disabled");
    const destination = new URL(ctx.env.MUTH_OIDC_RETURN_URL!);
    try {
      const p = Callback.safeParse(req.query);
      if (!p.success || Object.hasOwn(p.data, "error")) throw unauthorized();
      // Fastify's parsed query uses arrays for duplicate keys; the schema rejects them.
      await muth.finishMuthCallback(ctx, browser(req), p.data.state, p.data.code, p.data.iss);
      destination.searchParams.set("muth", "complete");
      return safe(reply).redirect(destination.toString(), 303);
    } catch {
      destination.searchParams.set("muth", "error");
      return safe(reply).header("Set-Cookie", cookie("", 0)).redirect(destination.toString(), 303);
    }
  });
  app.post("/v1/auth/muth/complete", { config }, async (req, reply) => {
    origin(ctx, req);
    const row = await muth.readMuthRequest(ctx, browser(req));
    if (row.intent === "signup") {
      if (!signupEnabled(ctx)) throw forbidden("O cadastro ainda não está disponível.", "signup_disabled");
      if (requiresProof(ctx) && !verified(row)) { await muth.consumeMuthRequest(ctx, row); reply.header("Set-Cookie", cookie("", 0)); throw noProof(); }
      if (await muth.identityForSubject(ctx, row.subject!)) throw conflict("muth_already_linked", "Já tens uma conta Fedha ligada. Escolhe entrar.");
      return safe(reply).send({ signupRequired: true, verifiedIdentity: verified(row) });
    }
    // Authenticated linking requires the very same session that requested the action.
    if (row.intent === "link") {
      const auth = await localAuth(ctx, req);
      if (row.userId !== auth.user.id || row.sessionId !== auth.sessionId) throw forbidden();
      const binding = await muth.consumeMuthRequest(ctx, row);
      await muth.linkMuth(ctx, auth.user.id, binding);
      return safe(reply).header("Set-Cookie", cookie("", 0)).send({ linked: true, verifiedIdentity: !!binding.identityRef });
    }
    if (row.intent !== "login") throw badRequest("muth_invalid", "Pedido inválido.");
    const binding = await muth.consumeMuthRequest(ctx, row);
    const identity = await muth.identityForSubject(ctx, binding.subject);
    if (!identity) throw unauthorized("Ainda não tens uma conta Fedha ligada a esta identidade. Cria uma conta ou liga uma existente.", "muth_not_linked");
    const result = await loginWithMuth(ctx, await userById(ctx, identity.userId), meta(req));
    return safe(reply).header("Set-Cookie", cookie("", 0)).send(result);
  });
  app.post("/v1/auth/muth/register", { config }, async (req, reply) => {
    origin(ctx, req);
    if (!signupEnabled(ctx)) throw forbidden("O cadastro ainda não está disponível.", "signup_disabled");
    const body = RegisterBody.safeParse(req.body);
    if (!body.success) {
      const i = body.error.issues[0]!;
      throw badRequest("validation_error", i.message, { field: String(i.path[0] ?? "") });
    }
    const row = await muth.readMuthRequest(ctx, browser(req));
    if (row.intent !== "signup" || !row.subject) throw forbidden();
    if (requiresProof(ctx) && !verified(row)) throw noProof();
    if (await muth.identityForSubject(ctx, row.subject)) throw conflict("muth_already_linked", "Já tens uma conta Fedha ligada.");
    const binding = await muth.consumeMuthRequest(ctx, row);
    // Common registration enforces age, duplicate identifiers, terms and original OTP.
    const result = await register(ctx, body.data, meta(req), binding);
    return safe(reply).header("Set-Cookie", cookie("", 0)).status(201).send(result);
  });
}
