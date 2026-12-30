import { z } from "zod";

const bool = z.union([z.boolean(), z.string()]).transform((v) => v === true || v === "true" || v === "1");

const Env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3333),
  HOST: z.string().default("0.0.0.0"),
  /** URL pública da API (links de áudio e webhooks). */
  PUBLIC_API_URL: z.string().default("http://localhost:3333"),
  PUBLIC_REALTIME_ORIGIN: z.string().url().optional(),
  /** URL pública do site (página do doador, overlay, Player). */
  PUBLIC_WEB_URL: z.string().default("http://localhost:5173"),
  /** URL pública do overlay (apps/overlay). Por omissão igual ao site. */
  /** Origem onde abrem os widgets (/o/<token>). Os widgets vivem no próprio site (RN-WID-01). */
  PUBLIC_OVERLAY_URL: z.string().optional(),
  CORS_ORIGINS: z.string().default("http://localhost:5173,http://localhost:5174"),
  DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(16).default("dev-secret-troca-isto-em-producao"),
  /** 32 bytes em hex para cifrar documentos KYC e segredos 2FA. */
  ENCRYPTION_KEY: z.string().regex(/^[0-9a-f]{64}$/i).default("0".repeat(64)),
  ACCESS_TOKEN_TTL_MIN: z.coerce.number().default(15),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(30),
  STORAGE_DIR: z.string().default("./.data/storage"),
  JOBS_ENABLED: bool.default(true),
  SEED_DEMO: bool.default(false),
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  /** Mostra os códigos OTP na resposta (só desenvolvimento, nunca em produção). */
  DEV_EXPOSE_OTP: bool.default(false),

  // Modo gratuito: nunca permite movimentações financeiras.
  FREE_LAUNCH: bool.default(false),

  // Entrar com MUTH: permanece desligado até provisionamento de um cliente próprio.
  MUTH_OIDC_ENABLED: bool.default(false),
  // Public registration is OFF unless a separately approved production client and database are ready.
  PUBLIC_SIGNUP_ENABLED: bool.default(false),
  PUBLIC_PRELAUNCH: bool.default(false),
  MUTH_OIDC_PRODUCTION_APPROVED: bool.default(false),
  MUTH_OIDC_ISSUER: z.literal("https://muth.africa").default("https://muth.africa"),
  MUTH_OIDC_CLIENT_ID: z.string().min(1).optional(),
  MUTH_OIDC_CLIENT_SECRET: z.string().min(1).optional(),
  MUTH_OIDC_REDIRECT_URI: z.string().url().optional(),
  MUTH_OIDC_RETURN_URL: z.string().url().optional(),

  // Pagamentos
  /** Fornecedor por método. "sandbox" simula tudo sem credenciais. */
  PAYMENTS_MCX_PROVIDER: z.enum(["sandbox", "appypay", "emis"]).default("sandbox"),
  PAYMENTS_REFERENCE_PROVIDER: z.enum(["sandbox", "proxypay", "appypay"]).default("sandbox"),
  PAYMENTS_WALLET_PROVIDER: z.enum(["sandbox", "appypay"]).default("sandbox"),
  PAYMENTS_CARD_PROVIDER: z.enum(["sandbox", "appypay"]).default("sandbox"),
  PROXYPAY_ENTITY: z.string().optional(),
  /** Sandbox: confirma o Multicaixa Express sozinho ao fim de N ms (0 = só manual). */
  SANDBOX_AUTO_CONFIRM_MS: z.coerce.number().default(5000),
  SANDBOX_WEBHOOK_SECRET: z.string().default("sandbox-webhook-secret"),
  PROXYPAY_API_KEY: z.string().optional(),
  PROXYPAY_ENV: z.enum(["sandbox", "production"]).default("sandbox"),
  APPYPAY_CLIENT_ID: z.string().optional(),
  APPYPAY_CLIENT_SECRET: z.string().optional(),
  APPYPAY_BASE_URL: z.string().optional(),
  APPYPAY_WEBHOOK_SECRET: z.string().optional(),
  EMIS_GPO_TOKEN: z.string().optional(),
  EMIS_GPO_BASE_URL: z.string().optional(),

  // TTS
  TTS_PROVIDER: z.enum(["espeak", "mock", "azure", "elevenlabs"]).default("espeak"),
  ELEVENLABS_API_KEY: z.string().min(1).optional(),
  ELEVENLABS_VOICE_NZINGA: z.string().min(1).optional(),
  ELEVENLABS_VOICE_KANDIMBA: z.string().min(1).optional(),
  ELEVENLABS_VOICE_NGOLA: z.string().min(1).optional(),
  AZURE_TTS_KEY: z.string().optional(),
  AZURE_TTS_REGION: z.string().optional(),

  // Mensagens
  /** SMS: "ombala" (fornecedor angolano, o mesmo do MUTH e do UOR Connect), "http" (outro gateway) ou "console" (só log). */
  SMS_PROVIDER: z.enum(["console", "ombala", "http"]).default("console"),
  /** Remetente aprovado no fornecedor (até 11 caracteres). */
  SMS_SENDER: z.string().max(11).default("CODESMS"),
  OMBALA_API_URL: z.string().url().default("https://api.useombala.ao"),
  OMBALA_API_TOKEN: z.string().optional(),
  SMS_HTTP_URL: z.string().optional(),
  SMS_HTTP_TOKEN: z.string().optional(),
  EMAIL_PROVIDER: z.enum(["console", "resend", "http"]).default("console"),
  EMAIL_HTTP_URL: z.string().optional(),
  EMAIL_HTTP_TOKEN: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("Fedha Live <nao-responder@fedha.live>"),
  /** WhatsApp: "evolution" (Evolution API self-hosted, como no UOR Connect), "meta" (Cloud API oficial) ou "console". */
  WHATSAPP_PROVIDER: z.enum(["console", "evolution", "meta"]).default("console"),
  EVOLUTION_API_URL: z.string().optional(),
  EVOLUTION_API_KEY: z.string().optional(),
  /** Nome da instância (o número ligado por QR code) na Evolution API. */
  EVOLUTION_INSTANCE: z.string().default("fedha"),
  WHATSAPP_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_ID: z.string().optional(),
});

export type Env = z.infer<typeof Env>;

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const env = Env.parse(source);
  if (env.TTS_PROVIDER === "elevenlabs" && !(env.ELEVENLABS_API_KEY && env.ELEVENLABS_VOICE_NZINGA && env.ELEVENLABS_VOICE_KANDIMBA && env.ELEVENLABS_VOICE_NGOLA)) {
    throw new Error("Configura a chave ElevenLabs e os IDs das vozes Nzinga, Kandimba e Ngola.");
  }
  if (env.PUBLIC_PRELAUNCH && (env.PUBLIC_SIGNUP_ENABLED || env.MUTH_OIDC_ENABLED || !env.FREE_LAUNCH ||
      env.SEED_DEMO || env.DEV_EXPOSE_OTP || env.JOBS_ENABLED || env.ADMIN_EMAIL || env.ADMIN_PASSWORD ||
      env.SMS_PROVIDER !== "http" || env.SMS_HTTP_URL !== "http://127.0.0.1:9/disabled" ||
      env.SMS_HTTP_TOKEN || env.OMBALA_API_TOKEN || env.RESEND_API_KEY || env.EMAIL_HTTP_TOKEN || env.EMAIL_HTTP_URL ||
      env.EMAIL_PROVIDER !== "console" || env.WHATSAPP_PROVIDER !== "console" ||
      env.PAYMENTS_MCX_PROVIDER !== "sandbox" || env.PAYMENTS_REFERENCE_PROVIDER !== "sandbox" ||
      env.PAYMENTS_WALLET_PROVIDER !== "sandbox" || env.PAYMENTS_CARD_PROVIDER !== "sandbox" ||
      env.SANDBOX_AUTO_CONFIRM_MS !== 0 || env.APPYPAY_CLIENT_SECRET || env.PROXYPAY_API_KEY || env.EMIS_GPO_TOKEN))
    throw new Error("Prelaunch público só permite páginas informativas, gratuitamente, sem registo ou comunicações.");
  if (env.NODE_ENV === "production" && env.PUBLIC_PRELAUNCH) {
    const db = new URL(env.DATABASE_URL ?? "invalid:");
    if (db.hostname !== "fedha-production-db" || db.pathname !== "/fedha_production") throw new Error("Prelaunch exige base de produção segregada.");
  }
  if (env.PUBLIC_SIGNUP_ENABLED && !env.MUTH_OIDC_ENABLED) throw new Error("Cadastro público exige MUTH.");
  if (env.NODE_ENV === "production" && env.PUBLIC_SIGNUP_ENABLED) {
    const db = new URL(env.DATABASE_URL ?? "invalid:");
    if (!env.FREE_LAUNCH || !env.MUTH_OIDC_PRODUCTION_APPROVED || env.SEED_DEMO || env.DEV_EXPOSE_OTP ||
        env.MUTH_OIDC_CLIENT_ID === "app-16dc38e4cdbda328" ||
        db.hostname !== "fedha-production-db" || db.pathname !== "/fedha_production" ||
        env.PUBLIC_WEB_URL !== "https://app.fedha.live" ||
        env.PAYMENTS_MCX_PROVIDER !== "sandbox" || env.PAYMENTS_REFERENCE_PROVIDER !== "sandbox" ||
        env.PAYMENTS_CARD_PROVIDER !== "sandbox" || env.PAYMENTS_WALLET_PROVIDER !== "sandbox" ||
        env.SANDBOX_AUTO_CONFIRM_MS !== 0 ||
        env.APPYPAY_CLIENT_SECRET || env.PROXYPAY_API_KEY || env.EMIS_GPO_TOKEN ||
        env.SMS_PROVIDER !== "http" || env.SMS_HTTP_URL !== "http://fedha-production-sms-relay:8080/v1/send" ||
        !env.SMS_HTTP_TOKEN || env.SMS_HTTP_TOKEN.length < 32 ||
        env.OMBALA_API_TOKEN ||
        env.EMAIL_PROVIDER !== "http" || env.EMAIL_HTTP_URL !== "http://fedha-production-email-relay:8080/v1/send" ||
        !env.EMAIL_HTTP_TOKEN || env.EMAIL_HTTP_TOKEN.length < 32 || env.RESEND_API_KEY ||
        env.WHATSAPP_PROVIDER !== "console") {
      throw new Error("Cadastro público exige fase gratuita, cliente MUTH LIVE aprovado e base de produção segregada.");
    }
  }
  if (env.MUTH_OIDC_ENABLED) {
    if (!env.MUTH_OIDC_CLIENT_ID || !env.MUTH_OIDC_CLIENT_SECRET || !env.MUTH_OIDC_REDIRECT_URI || !env.MUTH_OIDC_RETURN_URL) throw new Error("Configura o cliente, segredo, callback e retorno HTTPS do MUTH.");
    if (/^0+$/.test(env.ENCRYPTION_KEY) && env.NODE_ENV !== "test") throw new Error("Define ENCRYPTION_KEY para os pedidos MUTH.");
    for (const [value, path] of [[env.MUTH_OIDC_REDIRECT_URI, "/v1/auth/muth/callback"], [env.MUTH_OIDC_RETURN_URL, "/auth/muth/complete"]] as const) {
      const u = new URL(value);
      if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash || !u.pathname.endsWith(path)) throw new Error("Endereço de callback/retorno MUTH inválido.");
    }
    if (new URL(env.MUTH_OIDC_REDIRECT_URI).origin !== new URL(env.MUTH_OIDC_RETURN_URL).origin) throw new Error("Callback MUTH e aplicação devem usar a mesma origem HTTPS.");
    if (new URL(env.PUBLIC_WEB_URL).origin !== new URL(env.MUTH_OIDC_RETURN_URL).origin) throw new Error("O retorno MUTH deve estar na origem pública do Fedha.");
  }
  if (env.NODE_ENV === "production") {
    if (!/^postgres(ql)?:\/\//.test(env.DATABASE_URL ?? "")) throw new Error("Define DATABASE_URL com o PostgreSQL de produção");
    if (env.SEED_DEMO) throw new Error("Desliga SEED_DEMO em produção");
    if (env.JWT_SECRET.startsWith("dev-")) throw new Error("JWT_SECRET tem de ser definido em produção");
    if (/^0+$/.test(env.ENCRYPTION_KEY)) throw new Error("ENCRYPTION_KEY tem de ser definido em produção");
    if (env.DEV_EXPOSE_OTP) throw new Error("DEV_EXPOSE_OTP não pode estar ligado em produção");
    // Os códigos de verificação (RN-CON-02) só chegam às pessoas com um fornecedor de SMS real.
    if (env.SMS_PROVIDER === "console") throw new Error("SMS_PROVIDER=console não envia SMS: escolhe ombala ou http em produção");
    if (env.SMS_PROVIDER === "ombala" && !env.OMBALA_API_TOKEN) throw new Error("OMBALA_API_TOKEN tem de ser definido com SMS_PROVIDER=ombala");
    if (env.SMS_PROVIDER === "http" && !env.SMS_HTTP_URL) throw new Error("SMS_HTTP_URL tem de ser definido com SMS_PROVIDER=http");
    if (env.EMAIL_PROVIDER === "http" && (!env.EMAIL_HTTP_URL || !env.EMAIL_HTTP_TOKEN || env.EMAIL_HTTP_TOKEN.length < 32)) throw new Error("EMAIL_HTTP_URL e EMAIL_HTTP_TOKEN têm de ser definidos com EMAIL_PROVIDER=http");
    if (env.WHATSAPP_PROVIDER === "evolution" && !(env.EVOLUTION_API_URL && env.EVOLUTION_API_KEY)) throw new Error("EVOLUTION_API_URL e EVOLUTION_API_KEY têm de ser definidos com WHATSAPP_PROVIDER=evolution");
    if (env.WHATSAPP_PROVIDER === "meta" && !(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID)) throw new Error("WHATSAPP_TOKEN e WHATSAPP_PHONE_ID têm de ser definidos com WHATSAPP_PROVIDER=meta");
  }
  return env;
}
