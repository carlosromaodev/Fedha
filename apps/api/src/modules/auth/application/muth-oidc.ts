import { createHash, createPublicKey, verify, type JsonWebKey } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { schema } from "../../../shared/database/client";
import type { Ctx } from "../../../shared/context";
import { conflict, unauthorized, unavailable } from "../../../shared/errors/app-error";
import { decryptText, encryptText, sha256 } from "../../../shared/security/crypto";
import { secretToken } from "../../../shared/security/ids";
import type { MuthBinding } from "./auth.service";

export const MUTH_ISSUER = "https://muth.africa";
export const STATE_TTL = 10 * 60_000;
export type Intent = "login" | "link" | "signup";
const invalid = () => unauthorized("Não foi possível validar a entrada com MUTH. Inicia novamente.", "muth_invalid");
const hash = (s: string) => createHash("sha256").update(s).digest("base64url");
const object = (v: unknown): Record<string, unknown> => {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw invalid();
  return v as Record<string, unknown>;
};
const tokenPart = (s: string) => object(JSON.parse(Buffer.from(s, "base64url").toString("utf8")));
const bounded = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 512;
const integer = (v: unknown): v is number => Number.isSafeInteger(v);
const isoTimestamp = (v: unknown): v is string => bounded(v) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(v);
export const muthEnabled = (ctx: Ctx) => ctx.env.MUTH_OIDC_ENABLED;

export async function cleanupMuthRequests(ctx: Ctx) {
  await ctx.db.delete(schema.muthOauthRequests).where(lt(schema.muthOauthRequests.expiresAt, ctx.now()));
}
export async function startMuth(ctx: Ctx, intent: Intent, local?: { userId: string; sessionId: string }) {
  if (!muthEnabled(ctx)) throw unavailable("muth_disabled", "A entrada com MUTH ainda não está disponível.");
  const state = secretToken(32), browser = secretToken(32), nonce = secretToken(32), verifier = secretToken(48);
  const now = ctx.now();
  await cleanupMuthRequests(ctx);
  await ctx.db.insert(schema.muthOauthRequests).values({
    id: sha256(state), browserHash: sha256(browser), nonce, verifierEnc: encryptText(ctx.env.ENCRYPTION_KEY, verifier),
    intent, userId: local?.userId, sessionId: local?.sessionId, status: "pending", expiresAt: new Date(now.getTime() + STATE_TTL),
  });
  const uri = new URL(MUTH_ISSUER + "/oauth/authorize");
  uri.search = new URLSearchParams({
    client_id: ctx.env.MUTH_OIDC_CLIENT_ID!, redirect_uri: ctx.env.MUTH_OIDC_REDIRECT_URI!,
    response_type: "code", scope: intent === "login" ? "openid" : "openid muth.verified_identity",
    state, nonce, code_challenge: hash(verifier), code_challenge_method: "S256",
    ...(intent === "login" ? {} : { prompt: "consent" }),
  }).toString();
  return { authorizationUrl: uri.toString(), browser };
}

/** Fixed issuer and endpoints: never follow a token-supplied key URL or redirect. */
async function json(endpoint: string, options: RequestInit, fetcher: typeof fetch) {
  try {
    const response = await fetcher(MUTH_ISSUER + endpoint, { ...options, redirect: "error", signal: AbortSignal.timeout(8_000) });
    if (!response.ok) throw invalid();
    const text = await response.text();
    if (text.length > 100_000) throw invalid();
    return object(JSON.parse(text));
  } catch { throw invalid(); }
}

/** Validate using live issuer JWKS, never using untrusted JWT claims before signature verification. */
export async function verifyMuthIdToken(idToken: unknown, audience: string, nonce: string, nowMs: number, fetcher: typeof fetch = fetch, accessToken?: unknown): Promise<MuthBinding> {
  try {
    if (typeof idToken !== "string" || idToken.length > 20_000) throw invalid();
    const parts = idToken.split(".");
    if (parts.length !== 3 || parts.some(p => !/^[A-Za-z0-9_-]+$/.test(p))) throw invalid();
    const [h, b, sig] = parts as [string, string, string];
    const header = tokenPart(h);
    if (header.alg !== "RS256" || !bounded(header.kid) || header.jku || header.x5u || header.crit) throw invalid();
    const jwks = await json("/oauth/jwks", {}, fetcher);
    if (!Array.isArray(jwks.keys)) throw invalid();
    const candidates = jwks.keys.filter((item: unknown) => {
      const key = object(item);
      return key.kid === header.kid && key.kty === "RSA" && key.alg === "RS256" && key.use === "sig" && bounded(key.n) && bounded(key.e);
    });
    if (candidates.length !== 1) throw invalid();
    const key = createPublicKey({ key: candidates[0] as JsonWebKey, format: "jwk" });
    if (!key.asymmetricKeyDetails?.modulusLength || key.asymmetricKeyDetails.modulusLength < 2048) throw invalid();
    if (!verify("RSA-SHA256", Buffer.from(h + "." + b), key, Buffer.from(sig, "base64url"))) throw invalid();
    const c = tokenPart(b);
    const now = Math.floor(nowMs / 1000);
    const aud = typeof c.aud === "string" ? [c.aud] : c.aud;
    if (!Array.isArray(aud) || !aud.every(v => typeof v === "string") || !aud.includes(audience) ||
      (aud.length > 1 && c.azp !== audience) || (c.azp !== undefined && c.azp !== audience) ||
      c.iss !== MUTH_ISSUER || c.nonce !== nonce || !bounded(c.sub) ||
      !integer(c.exp) || c.exp <= now || !integer(c.iat) || c.iat > now + 60 ||
      c.exp <= c.iat || c.exp - c.iat > 900 || (c.nbf !== undefined && (!integer(c.nbf) || c.nbf > now + 60))) throw invalid();
    if (c.at_hash !== undefined && (typeof accessToken !== "string" || c.at_hash !== createHash("sha256").update(accessToken).digest().subarray(0,16).toString("base64url"))) throw invalid();
    // The minimized, signed MUTH claim is affirmative only when verified is explicitly true.
    // A signed subject can still authenticate without proof, but cannot confer financial KYC.
    // Never persist raw BI/name/portrait/ID token. A sandbox proof is never accepted as real.
    const proof = c.muth_verified_identity ? object(c.muth_verified_identity) : null;
    if (c.sandbox === true || proof?.sandbox === true) throw invalid();
    let identityRef: string | null = null, identityVerifiedAt: Date | null = null;
    // Only the new minimal proof contract can confer identity confirmation.
    // Legacy/raw attributes are discarded, not interpreted as proof. The signed
    // pairwise subject can still authenticate a previously linked account.
    const minimalProof = proof && Object.keys(proof).length === 3 &&
      Object.keys(proof).every(k => ["verified", "document_type", "verified_at"].includes(k));
    const rawFieldsPresent = ["name","document_number","bi","portrait","selfie","biometric","document","photos","email","phone_number"]
      .some(k => Object.hasOwn(c,k));
    if (minimalProof && !rawFieldsPresent && proof.verified === true &&
        typeof c.user_ref === "string" && /^mth_usr_[a-f0-9]{32}$/.test(c.user_ref) &&
        proof.document_type === "bi" && isoTimestamp(proof.verified_at)) {
      const when = new Date(proof.verified_at);
      if (Number.isFinite(when.getTime()) && when.getTime() > 0 && when.getTime() <= nowMs + 60_000) {
        identityRef = c.user_ref; identityVerifiedAt = when;
      }
    }
    return { subject: c.sub, identityRef, identityVerifiedAt };
  } catch { throw invalid(); }
}

export async function finishMuthCallback(ctx: Ctx, browser: string, state: string, code: string, issuer: string, fetcher: typeof fetch = fetch) {
  if (!muthEnabled(ctx) || issuer !== MUTH_ISSUER || !bounded(state) || !bounded(code)) throw invalid();
  const [request] = await ctx.db.update(schema.muthOauthRequests).set({ status: "exchanging" })
    .where(and(eq(schema.muthOauthRequests.id, sha256(state)), eq(schema.muthOauthRequests.browserHash, sha256(browser)),
      eq(schema.muthOauthRequests.status, "pending"), gt(schema.muthOauthRequests.expiresAt, ctx.now()))).returning();
  if (!request?.verifierEnc) throw invalid();
  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code", code, redirect_uri: ctx.env.MUTH_OIDC_REDIRECT_URI!,
      code_verifier: decryptText(ctx.env.ENCRYPTION_KEY, request.verifierEnc),
    });
    const secret = Buffer.from(encodeURIComponent(ctx.env.MUTH_OIDC_CLIENT_ID!) + ":" + encodeURIComponent(ctx.env.MUTH_OIDC_CLIENT_SECRET!)).toString("base64");
    const response = await json("/oauth/token", { method: "POST", headers: { Authorization: "Basic " + secret, "Content-Type": "application/x-www-form-urlencoded" }, body }, fetcher);
    const claims = await verifyMuthIdToken(response.id_token, ctx.env.MUTH_OIDC_CLIENT_ID!, request.nonce, ctx.now().getTime(), fetcher, response.access_token);
    if (request.intent === "login") { claims.identityRef = null; claims.identityVerifiedAt = null; }
    await ctx.db.update(schema.muthOauthRequests).set({ ...claims, status: "ready", verifierEnc: null }).where(eq(schema.muthOauthRequests.id, request.id));
  } catch {
    await ctx.db.delete(schema.muthOauthRequests).where(eq(schema.muthOauthRequests.id, request.id));
    throw invalid();
  }
}

export async function readMuthRequest(ctx: Ctx, browser: string) {
  if (!muthEnabled(ctx)) throw unavailable("muth_disabled", "A entrada com MUTH ainda não está disponível.");
  const row = await ctx.db.query.muthOauthRequests.findFirst({ where: and(eq(schema.muthOauthRequests.browserHash, sha256(browser)),
    eq(schema.muthOauthRequests.status, "ready"), gt(schema.muthOauthRequests.expiresAt, ctx.now())) });
  if (!row?.subject) throw invalid();
  return row;
}
export async function consumeMuthRequest(ctx: Ctx, row: Awaited<ReturnType<typeof readMuthRequest>>) {
  const [won] = await ctx.db.delete(schema.muthOauthRequests).where(and(eq(schema.muthOauthRequests.id, row.id),
    eq(schema.muthOauthRequests.status, "ready"), gt(schema.muthOauthRequests.expiresAt, ctx.now()))).returning();
  if (!won) throw invalid();
  return { subject: row.subject!, identityRef: row.identityRef, identityVerifiedAt: row.identityVerifiedAt };
}
export async function identityForSubject(ctx: Ctx, subject: string) {
  return ctx.db.query.muthIdentities.findFirst({ where: eq(schema.muthIdentities.subject, subject) });
}
export async function linkMuth(ctx: Ctx, userId: string, binding: MuthBinding) {
  const current = await ctx.db.query.muthIdentities.findFirst({ where: eq(schema.muthIdentities.userId, userId) });
  if (current && current.subject !== binding.subject) throw conflict("muth_already_linked", "Esta conta já está ligada a outra identidade MUTH.");
  const existing = await identityForSubject(ctx, binding.subject);
  if (existing && existing.userId !== userId) throw conflict("muth_already_linked", "Esta identidade já está ligada a outra conta Fedha.");
  if (current) await ctx.db.update(schema.muthIdentities).set({ identityRef: binding.identityRef, identityVerifiedAt: binding.identityVerifiedAt })
    .where(eq(schema.muthIdentities.userId, userId));
  else await ctx.db.insert(schema.muthIdentities).values({ userId, ...binding }).catch(() => { throw conflict("muth_already_linked", "Esta identidade já está ligada."); });
}
