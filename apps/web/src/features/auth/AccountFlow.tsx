import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, Check, Copy, Monitor, Smartphone, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { AuthResult, Me, Tokens } from "@fedha/contracts";
import { api, ApiError, saveSession } from "../../shared/api/client";
import {
  change,
  queries,
  useAction,
} from "../../shared/api/resource";
import "./account.css";
import {MuthIdentityButton} from "./MuthIdentity";
import {useResource} from "../../shared/api/resource";
import type {PlatformInfo} from "@fedha/contracts";

export const homeFor = (me: Me) =>
  me.role === "admin"
    ? "/admin"
    : me.role === "assistant"
      ? "/assistente"
      : !me.phoneVerified
        ? "/auth/verificar"
        : !me.streamer?.onboardingCompleted
          ? "/boas-vindas"
          : "/painel";
const stages: Record<string, [number | undefined, string, string]> = {
  registo: [
    0,
    "Cria a tua página.",
    "Recebe mensagens pagas em Kwanza.",
  ],
  verificar: [
    1,
    "Confirma o teu número.",
    "Introduz o código que enviámos por SMS.",
  ],
  link: [
    2,
    "O teu link na live.",
    "É este o endereço que partilhas com a malta.",
  ],
  "boas-vindas": [
    3,
    "Onde fazes as tuas lives?",
    "Escolhe onde transmites e que equipamento usas.",
  ],
  entrar: [undefined, "Bem-vindo de volta.", "A malta está à espera."],
  "2fa": [
    undefined,
    "Confirma que és tu.",
    "Introduz o segundo factor de autenticação.",
  ],
  recuperar: [
    undefined,
    "Recupera o acesso.",
    "Enviamos um código para o contacto da tua conta.",
  ],
};
const steps = ["Conta", "Telemóvel", "Link", "Plataformas"];
const platforms = [
  ["tiktok", "TikTok"],
  ["youtube", "YouTube"],
  ["twitch", "Twitch"],
  ["instagram", "Instagram"],
  ["kick", "Kick"],
  ["facebook", "Facebook"],
];

function pulse(milliseconds: number) {
  if (matchMedia("(any-pointer: coarse)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    navigator.vibrate?.(milliseconds);
  }
}

function Wordmark() {
  return (
    <Link to="/" className="account-brand" aria-label="Fedha Live — início">
      <span className="account-symbol" aria-hidden="true" />
      <span>Fedha</span><span className="account-brand-live">LIVE</span>
    </Link>
  );
}

function AccountLayout({ step, back, onBack, children }: {
  step?: number;
  back?: string;
  onBack?: () => void;
  children: ReactNode;
}) {
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  return (
    <main className="account-page">
      <aside className="account-scene">
        <Wordmark />
        <div className="account-scene-content" aria-hidden="true">
          {step === undefined ? (
            <>
              <p className="account-display">A malta está<br /><strong>à espera.</strong></p>
              <div className="account-ticket-float">
                <div className="account-ticket">
                  <div className="account-ticket-top">
                    <span className="account-symbol" />
                    <span>Fedha <span className="account-brand-live">LIVE</span></span>
                    <strong>{free?"Grátis":"3.000 Kz"}</strong>
                  </div>
                  <div className="account-ticket-body">
                    <strong>Luana</strong>
                    <small>EXEMPLO DE MENSAGEM · VOZ NZINGA</small>
                    <p>Feliz aniversário DJ Nelo, és o maior!</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="account-display">Cria a tua<br /><strong>página.</strong></p>
              <ol className="account-steps">
                {steps.map((label, index) => (
                  <li key={label} data-current={index === step} data-done={index < step}>
                    <span>{index < step ? <Check size={16}/> : index + 1}</span>{label}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </aside>
      <section className="account-panel">
        <header className="account-top">
          {onBack ? (
            <button className="account-back" type="button" onClick={onBack}><ArrowLeft size={18} /> Voltar</button>
          ) : back ? (
            <Link className="account-back" to={back}><ArrowLeft size={18} /> Voltar</Link>
          ) : <Wordmark />}
          {step !== undefined ? (
            <span className="account-step-count">Passo {step + 1} de {steps.length}</span>
          ) : !back && (
            <details className="account-menu">
              <summary aria-label="Menu"><Menu size={20} aria-hidden="true" /></summary>
              <nav aria-label="Principal">
                <Link to="/">Início</Link>
                <Link to="/widgets">Widgets</Link>
                {!free && <Link to="/taxas">Taxas</Link>}
                <Link to="/ajuda">Ajuda</Link>
              </nav>
            </details>
          )}
        </header>
        {step !== undefined && (
          <div className="account-progress" role="progressbar" aria-label="Progresso do registo"
            aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
            {steps.map((label, index) => <span key={label} data-complete={index <= step} />)}
          </div>
        )}
        {children}
      </section>
    </main>
  );
}

function Input({
  name,
  label,
  type = "text",
  min,
  max,
  initial = "",
  pattern,
  autoComplete,
  hint,
  prefix,
  inputMode,
  invalid,
  errorId,
  errorMessage,
  onValueChange,
}: {
  name: string;
  label: string;
  type?: string;
  min?: number;
  max?: number;
  initial?: string;
  pattern?: string;
  autoComplete?: string;
  hint?: string;
  prefix?: string;
  inputMode?: "numeric" | "tel";
  invalid?: boolean;
  errorId?: string;
  errorMessage?: string;
  onValueChange?: (value: string) => void;
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  const password = type === "password";
  const describedBy = [hint && !errorMessage ? id + "-hint" : "", invalid ? errorId : ""].filter(Boolean).join(" ");
  return (
    <div className="account-field-group">
      <div className="account-field" data-invalid={invalid || undefined}>
        <label htmlFor={id}>{label}</label>
        <div className="account-field-line">
          {prefix && <span className="account-prefix" aria-hidden="true">{prefix}</span>}
          <input
            id={id}
            name={name}
            required
            type={password && show ? "text" : type}
            defaultValue={initial}
            minLength={min}
            maxLength={max}
            pattern={pattern}
            autoComplete={autoComplete}
            inputMode={inputMode}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy || undefined}
            onChange={onValueChange && ((event) => onValueChange(event.currentTarget.value))}
          />
          {password && (
            <button type="button" className="account-reveal" aria-controls={id} onClick={() => {
              setShow(!show);
              pulse(8);
            }}>
              {show ? "Ocultar" : "Mostrar"}
            </button>
          )}
        </div>
      </div>
      {errorMessage ? (
        <small className="account-hint account-field-error" id={errorId} role="alert">{errorMessage}</small>
      ) : hint && <small className="account-hint" id={id + "-hint"}>{hint}</small>}
    </div>
  );
}

function CodeInput({ invalid, errorId }: { invalid: boolean; errorId: string }) {
  const id = useId();
  const [code, setCode] = useState("");
  const [cursor, setCursor] = useState(0);
  return (
    <div className="account-code-group">
      <label htmlFor={id}>Código de verificação</label>
      <div className="account-code" data-invalid={invalid || undefined}>
        <input id={id} name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
          required pattern="[0-9]{6}" value={code} aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          onSelect={(event) => setCursor(event.currentTarget.selectionStart ?? code.length)}
          onChange={(event) => {
            const next = event.currentTarget.value.replace(/[^0-9]/g, "").slice(0, 6);
            setCode(next);
            setCursor(Math.min(event.currentTarget.selectionStart ?? next.length, next.length));
          }}
        />
        <div className="account-code-cells" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} data-current={cursor === index || (cursor === 6 && index === 5)}>
              {code[index]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
export default function AccountFlow() {
  const location = useLocation(),
    nav = useNavigate();
  const stage = location.pathname.split("/").filter(Boolean).pop()!,
    [step, title, desc] = stages[stage]!;
  const [reset, setReset] = useState(""),
    [info, setInfo] = useState("");
  const [registrationDetails, setRegistrationDetails] = useState(false);
  const state = location.state ?? {};
  const [handle, setHandle] = useState(String(state.handle ?? ""));
  const [linkCopied,setLinkCopied]=useState(false);
  const [recoveryCode, setRecoveryCode] = useState(false);
  const [feedbackAttempt, setFeedbackAttempt] = useState(0);
  const [resendAfter, setResendAfter] = useState<number>(state.resendAfter ?? 0);
  const [now, setNow] = useState(Date.now);
  const errorId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  const accessStatus=useResource<{enabled:boolean;signupEnabled?:boolean;prelaunch?:boolean}>("/auth/muth/status");
  const login = stage === "entrar";
  const registering = stage === "registo";
  const muthSignup=registering&&new URLSearchParams(location.search).get("muth")==="signup";
  // The URL is only a navigation hint. Only a fresh server-side, cookie-bound proof
  // can unlock the signup form; no identity evidence is put in browser storage.
  const [identityProof,setIdentityProof]=useState<"checking"|"verified"|"missing">("checking");
  const [proofLocation,setProofLocation]=useState("");
  useEffect(()=>{
    if(!muthSignup){setIdentityProof("missing");return;}
    setIdentityProof("checking");setProofLocation(location.key);
    const controller=new AbortController();
    void api<{verified:boolean}>("/auth/muth/signup-status",{signal:controller.signal})
      .then(result=>{if(!controller.signal.aborted)setIdentityProof(result.verified===true?"verified":"missing");})
      .catch(()=>{if(!controller.signal.aborted)setIdentityProof("missing");});
    return ()=>controller.abort();
  },[muthSignup,location.key]);
  const canRegister=muthSignup&&proofLocation===location.key&&identityProof==="verified";
  const twoFactor = stage === "2fa";
  const verifying = stage === "verificar";
  const recovering = stage === "recuperar";
  const expiredEntry = twoFactor && !state.challengeToken;
  const seconds = Math.max(0, Math.ceil((resendAfter - now) / 1000));

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [registrationDetails, reset, stage]);

  useEffect(() => {
    if (!seconds) return;
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds, now]);

  const submit = useAction(async (data: FormData) => {
    const v = (k: string) => String(data.get(k) ?? "").trim();
    const next = (url: string, extra: object = {}) =>
      nav(url, { state: extra });
    const enter = (t: Tokens & { user: Me }, keep: boolean) => {
      queries.clear();
      saveSession(t, keep);
      const invite =
        new URLSearchParams(location.search).get("convite") ?? state.invite;
      next(
        invite && t.user.role === "assistant"
          ? "/assistente/convite/" + encodeURIComponent(invite)
          : homeFor(t.user),
      );
    };
    switch (stage) {
      case "registo": {
        if(!canRegister)throw new Error("Confirma a tua identidade com a MUTH antes de criar a conta.");
        const t = await change<
          Tokens & {
            user: Me;
            devCodes?: { phone: string };
            unsentCodes?: string[];
          }
        >("/auth/muth/register", {
          displayName: v("name"),
          birthDate: v("birthDate"),
          email: v("email"),
          phone: v("phone"),
          handle: v("handle"),
          password: data.get("password"),
          acceptTerms: data.has("terms"),
        });
        queries.clear();
        saveSession(t, true);
        next("/auth/verificar", {
          handle: v("handle"),
          phone: v("phone"),
          name: v("name"),
          dev: t.devCodes?.phone,
          unsent: t.unsentCodes?.includes("phone"),
          resendAfter: t.unsentCodes?.includes("phone") ? 0 : Date.now() + 60_000,
        });
        break;
      }
      case "verificar":
        await change("/auth/verify-phone", { code: v("code") });
        next("/auth/link", state);
        break;
      case "link":
        await change("/streamer/handle", { handle: v("handle") }, "PUT");
        next("/boas-vindas");
        break;
      case "boas-vindas":
        await change("/streamer/onboarding", {
          platform: v("platform"),
          device: v("device"),
        });
        await change("/streamer/onboarding/complete");
        next("/painel");
        break;
      case "entrar": {
        const t = await change<AuthResult>("/auth/login", {
          identifier: v("identifier"),
          password: data.get("password"),
        });
        if ("challengeToken" in t)
          next("/auth/2fa", {
            challengeToken: t.challengeToken,
            method: t.method,
            keep: data.has("keep"),
            invite: new URLSearchParams(location.search).get("convite"),
          });
        else enter(t, data.has("keep"));
        break;
      }
      case "2fa":
        enter(
          await change("/auth/2fa/verify", {
            challengeToken: state.challengeToken,
            code: v("code"),
          }),
          state.keep,
        );
        break;
      case "recuperar":
        if (!reset) {
          const r = await change<{ devCode?: string }>(
            "/auth/password/forgot",
            { identifier: v("identifier"), channel: "sms" },
          );
          setReset(v("identifier"));
          setInfo(
            r.devCode
              ? "Código local: " + r.devCode
              : "Se a conta existir, receberás um código.",
          );
        } else {
          await change("/auth/password/reset", {
            identifier: reset,
            code: v("code"),
            newPassword: data.get("password"),
          });
          next("/auth/entrar");
        }
        break;
    }
  });
  const resend = useAction(async () => {
    const r = await change<{ devCode?: string }>("/auth/otp/resend", {
      channel: "sms",
    });
    setNow(Date.now());
    setResendAfter(Date.now() + 60_000);
    setInfo(r.devCode ? "Código local: " + r.devCode : "Código reenviado.");
  });

  const error = submit.error ?? resend.error;
  const apiError = submit.error instanceof ApiError ? submit.error : undefined;
  const registrationField = registering && !registrationDetails &&
    ["displayName", "phone", "email", "birthDate", "password"].includes(apiError?.field ?? "") ? apiError?.field : undefined;
  const wrongLogin = login && apiError?.code === "invalid_credentials";
  const wrongCode = apiError?.field === "code" || apiError?.code === "otp_invalid";
  function invalidField(name: string) {
    return apiError?.field === name || (wrongLogin && (name === "identifier" || name === "password"));
  }

  useEffect(() => {
    if (error) pulse(24);
  }, [error]);

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submit.isPending || resend.isPending || expiredEntry || (registering&&!canRegister)) return;
    resend.reset();
    setFeedbackAttempt((attempt) => attempt + 1);
    pulse(12);
    if (registering && !registrationDetails) {
      submit.reset();
      setRegistrationDetails(true);
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    if (registering) {
      for (const name of ["name", "phone", "email", "birthDate", "password"]) {
        const field = form.elements.namedItem(name);
        if (field instanceof HTMLInputElement) data.set(name, field.value);
      }
    }
    submit.mutate(data, {
      onError: (failure) => {
        if (registering && failure instanceof ApiError &&
            ["displayName", "phone", "email", "birthDate", "password"].includes(failure.field ?? "")) {
          setRegistrationDetails(false);
        }
      },
    });
  }

  const accountTitle = login ? (
    <><span className="account-login-desktop">Entrar no painel</span>
      <span className="account-login-mobile">Bem-vindo<br /> de volta.</span></>
  ) : registering ? (
    registrationDetails ? "Completa o registo." : (
      <><span className="account-login-desktop">Os teus dados</span>
        <span className="account-login-mobile">Cria a tua<br /> <strong>página.</strong></span></>
    )
  )
    : reset ? "Define uma nova palavra-passe." : title;
  const accountDesc = verifying && state.phone
    ? <>Introduz os 6 dígitos enviados para <b>{state.phone}</b>.</>
    : twoFactor && state.method === "totp"
      ? "Introduz o código da tua aplicação de autenticação."
      : reset ? "Usa o código recebido para escolher uma nova palavra-passe."
        : registrationDetails ? "Define o endereço que vais partilhar na live." : free && registering ? "Recebe mensagens e interage com a tua comunidade." : desc;
  const actionLabel = login ? "Entrar" : verifying || twoFactor ? "Confirmar"
    : recovering ? reset ? "Alterar palavra-passe" : "Pedir código"
      : registrationDetails ? "Criar conta" : "Continuar";
  const returnToLogin = state.invite
    ? "/auth/entrar?convite=" + encodeURIComponent(state.invite)
    : "/auth/entrar";

  if(!accessStatus.data || accessStatus.data.prelaunch) return <AccountLayout step={0} back="/">
    <section className="muth-signup-gate" aria-live="polite">
      <span className="account-verify-mark"><ShieldCheck size={32}/></span>
      <span className="muth-complete-label">FEDHA LIVE · ACESSO SEGURO</span>
      <h1>{accessStatus.data?.prelaunch?"Abertura em preparação.":accessStatus.isError?"Acesso temporariamente indisponível.":"A verificar disponibilidade."}</h1>
      <p>{accessStatus.data?.prelaunch?"A plataforma será gratuita. Estamos a preparar o cadastro com a verificação de identidade MUTH Africa. Ainda não é possível criar conta ou entrar; nenhum dado ou documento será solicitado agora.":accessStatus.isError?"Tenta novamente mais tarde. Não introduzas credenciais enquanto não for possível confirmar o estado do serviço.":"A confirmar se o acesso está disponível."}</p>
      {accessStatus.data?.prelaunch&&<><p>Conhece a plataforma e as informações de privacidade e termos de pré-lançamento.</p><a href="https://fedha.live/" className="account-action">Voltar à apresentação <ArrowUpRight size={18}/></a><p className="account-footer"><a href="https://fedha.live/privacidade">Privacidade</a> · <a href="https://fedha.live/termos">Termos</a></p></>}
    </section>
  </AccountLayout>;
  if(registering&&!canRegister) return <AccountLayout step={0} back="/auth/entrar">
    <section className="muth-signup-gate" aria-live="polite">
      <span className="account-verify-mark"><ShieldCheck size={32}/></span>
      <span className="muth-complete-label">PASSO 1 · IDENTIDADE OBRIGATÓRIA</span>
      <h1>{muthSignup&&identityProof==="checking"?"A confirmar a tua identidade":"Confirma quem és."}</h1>
      <p>Para criar uma conta na Fedha precisas de completar a verificação de identidade na MUTH Africa. A MUTH trata dos documentos e da verificação facial; a Fedha recebe apenas a confirmação necessária.</p>
      <ol className="muth-signup-steps"><li><span>1</span><div><b>Verifica a identidade na MUTH</b><small>Segue o processo seguro na plataforma MUTH.</small></div></li><li><span>2</span><div><b>Volta para a Fedha</b><small>Completa os dados da conta e confirma o contacto.</small></div></li></ol>
      {muthSignup&&identityProof==="missing"&&<p className="account-feedback" role="alert">Não encontrámos uma verificação válida nesta sessão. Repete a confirmação na MUTH.</p>}
      {muthSignup&&identityProof==="checking"?<div className="muth-complete-progress" role="status" aria-label="A verificar"><i/></div>:<MuthIdentityButton intent="signup"/>}
      <p className="account-footer">Já tens conta? <Link to="/auth/entrar">Entrar</Link></p>
    </section>
  </AccountLayout>;
  return (
    <AccountLayout step={step} back={recovering || twoFactor ? returnToLogin : undefined}
      onBack={registrationDetails ? () => {
        if (submit.isPending) return;
        submit.reset();
        setRegistrationDetails(false);
      } : undefined}>
      <form className="account-form" data-stage={stage} onSubmit={send}
        onInvalidCapture={() => pulse(24)} aria-busy={submit.isPending || undefined}>
        <div className="account-fields">
          <div className="account-intro">
            <div key={registrationDetails ? "registration-details" : reset ? "reset" : stage} className="account-heading">
              {(twoFactor||verifying||recovering) && <div className="account-verify-mark" aria-hidden="true">{twoFactor||verifying?<ShieldCheck size={29}/>:<LockKeyhole size={29}/>}</div>}
              <h1 ref={heading} tabIndex={-1}>{accountTitle}</h1>
              <p>{expiredEntry ? "Entra de novo para receber ou introduzir o teu código." : accountDesc}</p>
            </div>
            {error && !registrationField && (
              <div id={errorId} key={feedbackAttempt} className="account-feedback" role="alert">
                {wrongLogin ? "Telemóvel, email ou palavra-passe incorretos." : error.message}
              </div>
            )}
          </div>
          {!expiredEntry && <div className="account-inputs">
            {registering && (
              <>
                <fieldset className="account-registration-fields" hidden={registrationDetails} disabled={registrationDetails}
                  aria-label="Dados da conta">
                  <Input name="name" label="Nome público" min={2} max={40} autoComplete="nickname"
                    invalid={invalidField("displayName")} errorId={errorId}
                    errorMessage={registrationField === "displayName" ? error?.message : undefined} />
                  <Input name="birthDate" label="Data de nascimento" type="date" autoComplete="bday"
                    invalid={invalidField("birthDate")} errorId={errorId} />
                  <Input name="phone" label="Telemóvel" type="tel" autoComplete="tel" initial="+244 "
                    pattern="(?:\+?244|00244)?[ .\-]*9(?:[ .\-]*[0-9]){8}"
                    hint="Recebes um código por SMS." invalid={invalidField("phone")} errorId={errorId}
                    errorMessage={registrationField === "phone" ? error?.message : undefined} />
                  <Input name="email" label="Email" type="email" autoComplete="email"
                    invalid={invalidField("email")} errorId={errorId} />
                  <Input
                    name="password"
                    label="Palavra-passe"
                    type="password"
                    min={8}
                    max={128}
                    pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,128}"
                    autoComplete="new-password"
                    hint="8 caracteres ou mais, com letra e número."
                    invalid={invalidField("password")}
                    errorId={errorId}
                    errorMessage={registrationField === "password" ? error?.message : undefined}
                  />
                </fieldset>
                <fieldset className="account-registration-fields" hidden={!registrationDetails} disabled={!registrationDetails}
                  aria-label="Dados para concluir o registo">
                  <div className="account-public-preview"><span className="account-symbol"/><div><small>O TEU ENDEREÇO NA LIVE</small><b>fedha.live/{handle||"o-teu-nome"}</b></div></div>
                  <Input
                    name="handle"
                    label="Endereço da página"
                    prefix="fedha.live/"
                    pattern="[a-z0-9_.]{3,30}"
                    invalid={invalidField("handle")}
                    errorId={errorId}
                    onValueChange={setHandle}
                  />
                  <label className="account-terms">
                    <input type="checkbox" required name="terms" /> Aceito os termos
                    de utilização.
                  </label>
                </fieldset>
              </>
            )}
            {login && (
              <>
                <Input
                  name="identifier"
                  label="Telemóvel ou email"
                  min={3}
                  autoComplete="username"
                  invalid={invalidField("identifier")}
                  errorId={errorId}
                />
                <Input
                  name="password"
                  label="Palavra-passe"
                  type="password"
                  autoComplete="current-password"
                  invalid={invalidField("password")}
                  errorId={errorId}
                />
                <div className="account-options">
                  <label className="account-switch">
                    <input type="checkbox" name="keep" role="switch" defaultChecked onChange={() => pulse(8)} />
                    <span className="account-switch-track" aria-hidden="true" /> Manter sessão
                  </label>
                  <Link to="/auth/recuperar" aria-label="Esqueci-me da palavra-passe">Esqueci-me</Link>
                </div>
              </>
            )}
            {(verifying || twoFactor || reset) && (
              recoveryCode ? <Input name="code" label="Código de recuperação" min={6} max={20}
                invalid={wrongCode} errorId={errorId} />
                : <CodeInput invalid={wrongCode} errorId={errorId} />
            )}
            {twoFactor && (
              <button type="button" className="account-text-button" onClick={() => {
                submit.reset();
                setRecoveryCode(!recoveryCode);
                pulse(8);
              }}>{recoveryCode ? "Usar código de seis dígitos" : "Usar código de recuperação"}</button>
            )}
            {verifying && (
              <>
                {state.unsent && !info && <p className="account-hint">A entrega do SMS falhou. Podes pedir outro código.</p>}
                {state.dev && !info && <small className="account-hint">Código local · {state.dev}</small>}
                <button
                  type="button"
                  className="account-text-button"
                  disabled={resend.isPending || submit.isPending || seconds > 0}
                  onClick={() => {
                    submit.reset();
                    pulse(12);
                    resend.mutate();
                  }}
                >
                  {resend.isPending ? "A enviar…" : seconds > 0 ? `Reenviar em ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : "Reenviar SMS"}
                </button>
              </>
            )}
            {stage === "link" && (
              <>
                <Input name="handle" label="Endereço" prefix="fedha.live/" initial={handle}
                  pattern="[a-z0-9_.]{3,30}" onValueChange={setHandle}
                  invalid={invalidField("handle")} errorId={errorId} />
                {handle && <div className="account-link-preview">
                  <span className="account-preview-avatar" aria-hidden="true">{(state.name || handle).charAt(0).toUpperCase()}</span>
                  <div><b>{state.name || handle}</b><small>fedha.live/{handle}</small></div>
                  {state.handle===handle && <button type="button" className="account-preview-copy" aria-label="Copiar endereço" onClick={async()=>{try{await navigator.clipboard.writeText(`https://fedha.live/${handle}`);setLinkCopied(true);}catch{setLinkCopied(false);}}}>{linkCopied?<Check size={18}/>:<Copy size={18}/>}</button>}
                </div>}
              </>
            )}
            {stage === "boas-vindas" && (
              <>
                <div className="account-platforms cloud-platform-rows" role="group" aria-label="Plataforma principal">
                    {platforms.map(([value, name], index) => (
                      <label key={value}>
                        <input type="radio" name="platform" value={value} defaultChecked={index === 0} onChange={() => pulse(8)} />
                        <span className="platform-symbol" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
                        <div><b>{name}</b><small>Plataforma principal</small></div><i className="platform-choice"><Check size={15}/></i>
                      </label>
                    ))}
                </div>
                <fieldset className="account-equipment"><legend>Equipamento</legend><div>
                 <label><input type="radio" name="device" value="pc" defaultChecked/><Monitor size={19}/><span>Computador</span></label>
                 <label><input type="radio" name="device" value="telemovel"/><Smartphone size={19}/><span>Telemóvel</span></label>
                </div></fieldset>
              </>
            )}
            {recovering &&
              (reset ? (
                <><Input
                  name="password"
                  label="Nova palavra-passe"
                  type="password"
                  min={8}
                  max={128}
                  pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,128}"
                  autoComplete="new-password"
                  hint="8 caracteres ou mais, com letra e número."
                  invalid={invalidField("newPassword")}
                  errorId={errorId}
                /><p className="account-security-note"><LockKeyhole size={17}/> As outras sessões abertas ficam terminadas quando alteras a palavra-passe.</p></>
              ) : (
                <Input name="identifier" label="Telemóvel ou email" min={3} autoComplete="username" />
              ))}
            {info && <p className="account-status" role="status">{info}</p>}
          </div>}
        </div>
        <div className="account-actions">
          {expiredEntry ? <Link className="account-action" to={returnToLogin}>Voltar a entrar</Link> : <>
            <button className="account-action" type="submit" disabled={submit.isPending || resend.isPending}>
              <span>{submit.isPending ? "A enviar…" : actionLabel}</span>
              <span className="account-action-icon" aria-hidden="true">
                {submit.isPending ? <span className="account-spinner" /> : <ArrowRight size={20} />}
              </span>
            </button>
            {login && <MuthIdentityButton intent="login"/>}
            {canRegister && <p className="account-status muth-proof-ok" role="status"><ShieldCheck size={17}/> Identidade confirmada pela MUTH. Completa os dados da tua conta.</p>}
            {registering&&error&&<Link to="/auth/registo" className="account-text-button">Voltar à confirmação de identidade</Link>}
            {login && <p className="account-footer">Ainda não tens conta? <Link to="/auth/registo">Criar conta</Link></p>}
            {registering && !registrationDetails && <p className="account-footer">Já tens conta? <Link to="/auth/entrar">Entrar</Link></p>}
          </>}
        </div>
      </form>
    </AccountLayout>
  );
}
