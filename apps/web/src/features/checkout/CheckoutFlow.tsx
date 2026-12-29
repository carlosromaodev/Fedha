import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import type {
  PublicStreamer,
  Quote,
  QuoteBody,
  OrderView,
  PaymentMethod,
  PlatformInfo,
} from "@fedha/contracts";
import { Mic, Play, Square, Check, Radio, Clock3, CircleAlert, ArrowUpRight, MessageCircle, AudioLines, Copy, RotateCcw, Search } from "lucide-react";
import { api, API_URL, orderEvents } from "../../shared/api/client";
import {
  change,
  Feedback,
  useAction,
  useResource,
} from "../../shared/api/resource";
import { Field, Logo, RouteButton, Talao } from "../../shared/ui";
import { kz } from "../../shared/lib/format";

import "./spectator.css";

const status: Record<OrderView["status"], string> = {
  awaiting_payment: "A aguardar pagamento",
  payment_failed: "Pagamento recusado",
  queued: "Na fila da live",
  playing: "A tocar na live",
  played: "A tua mensagem tocou.",
  expired: "O pedido expirou.",
  failed: "A mensagem não tocou.",
  refund_pending: "Reembolso em processamento",
  refunded: "Valor reembolsado",
};
function Recording({
  onFile,
  onReset,
  max,
}: {
  onFile: (file: Blob, ms: number) => void;
  onReset: () => void;
  max: number;
}) {
  const rec = useRef<MediaRecorder | null>(null),
    timer = useRef<ReturnType<typeof setTimeout>>(),
    mounted = useRef(true);
  const [recording, setRecording] = useState(false),
    [err, setErr] = useState(""),
    [url, setUrl] = useState(""),
    [elapsed, setElapsed] = useState(0), [starting,setStarting]=useState(false);
  const startedAt=useRef(0);
  useEffect(()=>{if(!recording)return;const tick=setInterval(()=>setElapsed(Math.min(max,Math.floor((Date.now()-startedAt.current)/1000))),200);return ()=>clearInterval(tick);},[recording,max]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      if (rec.current?.state === "recording") rec.current.stop();
    };
  }, []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function start() {
    try {
      setErr(""); setStarting(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = new MediaRecorder(stream),
        chunks: Blob[] = [];
      rec.current = r;
      const start = Date.now(); startedAt.current=start; setElapsed(0); setUrl(""); onReset();
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        clearTimeout(timer.current);
        stream.getTracks().forEach((t) => t.stop());
        if (!mounted.current) return;
        setRecording(false);
        const blob = new Blob(chunks, { type: r.mimeType });
        onFile(blob, Date.now() - start);
        setUrl(URL.createObjectURL(blob));
      };
      r.start();
      setRecording(true);
      timer.current = setTimeout(() => {
        if (r.state === "recording") r.stop();
      }, max * 1000);
    } catch {
      setErr(
        "Não foi possível abrir o microfone. Confirma a permissão no navegador.",
      );
    } finally { if(mounted.current)setStarting(false); }
  }
  const clock=(n:number)=>"00:"+String(n).padStart(2,"0");
  return (
    <div className="recording-studio" data-recording={recording}>
      <span className="spectator-caption">{url?"Gravação pronta":"A tua voz, na live"}</span>
      <div className="recording-time" aria-live="off">{clock(elapsed)} <small>/ {clock(max)}</small></div>
      <div className="recording-wave" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{"--bar":`${25+((i*13)%42)}px`,"--delay":`${i*32}ms`} as React.CSSProperties}/>)}</div>
      <button type="button" className="recording-control" disabled={starting} onClick={() => (recording ? rec.current?.stop() : void start())} aria-label={recording?"Terminar gravação":url?"Gravar novamente":"Gravar a minha voz"}>
        {recording?<Square size={23} fill="currentColor"/>:url?<RotateCcw size={25}/>:<Mic size={26}/>}
      </button>
      <strong>{starting?"A abrir o microfone…":recording?"A gravar · toca para parar":url?"Ouve antes de enviar":"Toca para gravar"}</strong>
      {url && <audio src={url} controls aria-label="Ouvir gravação"/>}
      {err && <p role="alert">{err}</p>}
    </div>
  );
}
/** Local random sender id, not derived from hardware or identity, for rate limits and moderation. */
function localSenderId(): string | undefined {
  try {
    const key="fedha.sender.v1"; const existing=localStorage.getItem(key);
    if(existing)return existing;
    const created=crypto.randomUUID(); localStorage.setItem(key,created);return created;
  }catch{return undefined;}
}
function Composer({ s }: { s: PublicStreamer }) {
  const nav = useNavigate(),
    p = s.pricing;
  const free = !!s.freeLaunch;
  const [kind, setKind] = useState<"text" | "audio">(
      p.textEnabled ? "text" : "audio",
    ),
    [text, setText] = useState(""),
    [voice, setVoice] = useState(p.defaultVoiceId),
    [effect, setEffect] = useState(""),
    [priority, setPriority] = useState(false);
  const [tier, setTier] = useState(p.audioTiers[0]?.seconds ?? 10),
    [file, setFile] = useState<{ blob: Blob; ms: number } | null>(null);
  const [anon, setAnon] = useState(false),
    [quote, setQuote] = useState<Quote | null>(null),
    [error, setError] = useState("");
  const base = "/public/streamers/" + encodeURIComponent(s.handle);
  const body: QuoteBody = {
    kind,
    priority,
    ...(kind === "text"
      ? { text, voiceId: voice, effectId: effect || null }
      : { audioTierSeconds: tier }),
  };
  const payload = JSON.stringify(body);
  useEffect(() => {
    setQuote(null);
    setError("");
    if (kind === "text" && !text.trim()) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      api<Quote & { problem?: { message: string } }>(base + "/quote", {
        method: "POST",
        body: payload,
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
      })
        .then((q) => {
          if (!ctrl.signal.aborted) {
            setQuote(q);
            setError(q.hit?.message ?? q.problem?.message ?? "");
          }
        })
        .catch((e) => {
          if (!ctrl.signal.aborted) setError(e.message);
        });
    }, 240);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [base, payload, kind, text]);
  const order = useAction(async (data: FormData) => {
    let audioUploadId: string | undefined;
    if (kind === "audio") {
      if (!file) throw Error("Grava a tua mensagem.");
      const form = new FormData();
      form.append("durationMs", String(file.ms));
      form.append("handle", s.handle);
      form.append("file", file.blob, "mensagem");
      audioUploadId = (
        await api<{ uploadId: string }>("/public/audio-uploads", {
          method: "POST",
          body: form,
        })
      ).uploadId;
    }
    const result = await change<OrderView>(base + "/orders", {
      ...body,
      audioUploadId,
      donorName: String(data.get("name") ?? ""),
      anonymous: anon,
      ...(free?{deviceId:localSenderId()}:{}),
      acceptTerms: data.has("terms"),
      ...(free && data.get("phone") ? { phone: String(data.get("phone")) } : {}),
    });
    nav(free ? "/r/" + encodeURIComponent(result.id) : "/" + s.handle + "/pagar?pedido=" + encodeURIComponent(result.id));
  });
  const enabled = ["open", "offline_queue"].includes(s.acceptState);
  const limit = p.textTiers.at(-1)?.maxChars ?? 200;
  const count = [...text].length;
  const preview = useRef<HTMLAudioElement>(null);
  const recent = s.recentMessages ?? [];
  const latest = recent[0];
  const premiums = s.voices.filter(v => v.premium && p.premiumVoiceIds.includes(v.id));
  const sounds = s.effects.filter(v => p.effectIds.includes(v.id));
  const premiumSelected = premiums.some(v => v.id === voice);
  const voiceChoices = premiumSelected ? premiums : s.voices.filter(v => !v.premium);
  return (
    <div className="spectator">
      <header className="spectator-head" data-banner={!!s.bannerUrl}>
        {s.bannerUrl && <img className="spectator-banner" src={s.bannerUrl} alt="" />}
        <div className="spectator-avatar">{s.avatarUrl ? <img src={s.avatarUrl} alt="" /> : s.displayName.slice(0, 1)}</div>
        <div className="spectator-identity"><h1>{s.displayName}{s.verified && <span className="spectator-verified" title="Identidade verificada"><Check size={14}/></span>}</h1><span className="spectator-live"><i aria-hidden="true" data-live={s.isLive}/>{s.platform ? s.platform+" · " : ""}{s.isLive ? "Ao vivo" : "Offline"}</span></div>
        <Logo /><span className="spectator-mobile-platform">{s.platform}</span>
      </header>
      {(s.bio || Object.keys(s.socials).length>0) && <section className="spectator-profile" aria-label="Sobre o streamer">
        <div><span className="spectator-caption">Sobre o streamer</span>{s.bio&&<p>{s.bio}</p>}</div>
        <div className="spectator-socials">{Object.entries(s.socials).filter(([,v])=>!!v).map(([key,value])=>{
          let url: string|null=null;try{const u=new URL(value);if(u.protocol==="https:")url=u.href;}catch{}
          return url?<a key={key} href={url} target="_blank" rel="noopener noreferrer"><span>{key}</span><ArrowUpRight size={13}/></a>:<span key={key} title={key}>{key} · {value}</span>;
        })}</div>
      </section>}
      <div className="spectator-layout">
        <aside className="spectator-feed">
          <span className="spectator-caption">{latest ? "Última mensagem na live" : "Na live"}</span>
          <div className="spectator-playing"><p>{latest?.text ?? (latest ? "Mensagem de voz" : s.isLive ? "À espera da primeira mensagem." : "A live está offline.")}</p>
            <small>{latest ? latest.donorName + (free ? "" : " · " + kz(latest.amount)) : "@" + s.handle}</small>
          </div>
          {recent.length > 1 && <span className="spectator-caption">Mensagens anteriores</span>}
          {recent.slice(1).map(m => <Talao key={m.id} name={m.donorName} value={m.amount === 0 ? "Grátis" : m.amount} text={m.text ?? "Mensagem de voz"} />)}

          {s.goal && <section><h3>{s.goal.title}</h3><progress value={s.goal.current} max={s.goal.target}/><p>{s.goal.unit==="messages"?s.goal.current+" / "+s.goal.target+" mensagens":kz(s.goal.current)+" / "+kz(s.goal.target)}</p></section>}
        </aside>
        <form className="spectator-form" onSubmit={e => { e.preventDefault(); order.mutate(new FormData(e.currentTarget)); }}>
          {s.acceptMessage && <p className="aviso">{s.acceptMessage}</p>}
          <div className="composer-lede"><span className="spectator-caption">Como queres participar?</span><h2>Faz-te ouvir.</h2><p>{free?"Envia uma mensagem gratuitamente para a comunidade do "+s.displayName+".":"Escolhe uma mensagem para a live."}</p></div>
          <div className="seg" role="group" aria-label="Tipo de mensagem">
            {p.textEnabled && (
              <button
                type="button"
                className={kind === "text" ? "on" : ""}
                onClick={() => setKind("text")}
              >
                <MessageCircle size={16}/> Texto
              </button>
            )}
            {p.audioEnabled && (
              <button
                type="button"
                className={kind === "audio" ? "on" : ""}
                onClick={() => setKind("audio")}
              >
                <AudioLines size={16}/> Áudio gravado
              </button>
            )}
          </div>
          <div className="spectator-name">
            <label className="spectator-caption" htmlFor="donor-name">O teu nome</label>
            <div><input id="donor-name" name="name" placeholder="Escreve o teu nome" maxLength={40} required={!anon} disabled={anon}/>
              <label>Anónimo <input type="checkbox" className="spectator-switch" checked={anon} onChange={e => setAnon(e.target.checked)}/></label>
            </div>
          </div>
          {kind === "text" ? (
            <>
              <Field label="Mensagem" aside={
                <span className="message-character-count" key={text.length}>{count}/{limit}</span>
              }>
                <textarea
                  required
                  value={text}
                  maxLength={p.textTiers.at(-1)?.maxChars}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Manda um salve à malta…"
                />
              </Field>
              <small className="spectator-helper">Links, emails e telefones não passam. Confirma a mensagem antes de enviar.</small>
              {!free && <div className="spectator-tiers">{p.textTiers.map((t,i) => <div key={t.maxChars} data-active={count > (p.textTiers[i-1]?.maxChars ?? 0)}><b>{kz(t.price)}</b><small>{(p.textTiers[i-1]?.maxChars ?? 0)+1}–{t.maxChars}</small></div>)}</div>}
              {p.effectsEnabled && sounds.length > 0 && <>
                <label className="spectator-option"><input className="spectator-switch" type="checkbox" checked={!!effect} onChange={e => setEffect(e.target.checked ? sounds[0].id : "")}/>Efeito sonoro {!free && <small>+{kz(p.effectPrice)}</small>}</label>
                {effect && <Field label="Efeito"><select value={effect} onChange={e=>setEffect(e.target.value)}>{sounds.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>}
              </>}
              {p.premiumEnabled && premiums.length > 0 && <label className="spectator-option"><input className="spectator-switch" type="checkbox" checked={premiumSelected} onChange={e=>setVoice(e.target.checked ? premiums[0].id : p.defaultVoiceId)}/>Voz premium {!free && <small>+{kz(p.premiumVoicePrice)}</small>}</label>}
              {voiceChoices.length > 1 && <Field label="Voz"><select value={voice} onChange={e=>setVoice(e.target.value)}>{voiceChoices.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>}
            </>
          ) : (
            <>
              <fieldset className="spectator-duration"><legend className="spectator-caption">Escolhe a duração</legend><div className="duration-options">{p.audioTiers.map(t=><label key={t.seconds} data-selected={tier===t.seconds}>
                <input type="radio" name="duration" checked={tier===t.seconds} onChange={()=>{setTier(t.seconds);setFile(null);}} />
                <strong>Até {t.seconds} s</strong>{!free&&<small>{kz(t.price)}</small>}
              </label>)}</div></fieldset>
              <Recording
                key={tier}
                max={tier}
                onReset={()=>setFile(null)}
                onFile={(blob, ms) => setFile({ blob, ms })}
              />
            </>
          )}
          {p.priorityEnabled && (
            <label className="spectator-option">
              <input
                type="checkbox"
                className="spectator-switch" checked={priority}
                onChange={(e) => setPriority(e.target.checked)}
              />{" "}
              Prioridade na fila {!free && <small>+{kz(p.priorityPrice)}</small>}
            </label>
          )}
          {free && <Field label="Telemóvel · opcional"><input type="tel" name="phone" placeholder="9XX XXX XXX" autoComplete="tel" /><small className="spectator-helper">Permite consultar o pedido mais tarde.</small></Field>}
          <label className="spectator-terms">
            <input type="checkbox" required name="terms" /> Aceito as condições
            de envio.
          </label>
          {error && (
            <p className="aviso erro" role="alert">
              {error}
            </p>
          )}
          <Feedback error={order.error} />
          <footer className="spectator-foot">
            {kind==="text" && <><button className="spectator-preview" type="button" disabled={!text.trim() || !!error} onClick={()=>preview.current?.play().catch(()=>setError("Não foi possível ouvir a prévia."))}><Play size={16}/> Ouvir como vai soar</button><audio ref={preview} preload="none" src={text.trim() ? API_URL+"/v1/public/tts-preview?"+new URLSearchParams({text,voiceId:voice,handle:s.handle}) : undefined}/></>}
          <RouteButton
            tone="sinal"
            value={free ? undefined : quote?.total}
            disabled={
              !enabled ||
              !quote ||
              !!error ||
              order.isPending ||
              (kind === "audio" && !file)
            }
          >
            {free ? "Enviar mensagem" : "Continuar"}
          </RouteButton>
          </footer>
        </form>
      </div>
    </div>
  );
}
export function DonorPage() {
  const { handle } = useParams();
  const q = useResource<PublicStreamer>(
    "/public/streamers/" + encodeURIComponent(handle!),
    10000,
  );
  return q.data ? (
    <Composer key={q.data.id} s={q.data} />
  ) : (
    <div className="pub-main">
      <Logo />
      {q.isPending?<section className="donor-skeleton" aria-busy="true" role="status"><span className="sr-only">A carregar</span>{Array.from({length:4},(_,i)=><i key={i}/>)}</section>:<section className="donor-unavailable">
        <span className="donor-state-icon"><Search size={30}/></span><h1>{q.error?.message?.includes("404")?"Não conhecemos este nome.":"Não conseguimos abrir esta página."}</h1>
        <p>Confirma o endereço ou tenta novamente.</p><Feedback error={q.error}/><button className="btn verde" onClick={()=>void q.refetch()}>Tentar de novo</button><Link to="/">Voltar ao início</Link>
      </section>}
    </div>
  );
}
export function PayPage() {
  const [params] = useSearchParams(),
    id = params.get("pedido"),
    { handle } = useParams();
  const platform = useResource<PlatformInfo>("/public/platform");
  const nav = useNavigate();
  useEffect(() => { if (platform.data?.freeLaunch) nav("/" + handle, { replace: true }); }, [platform.data?.freeLaunch, nav, handle]);
  if (!platform.data || platform.data.freeLaunch) return <Feedback error={platform.error} pending={platform.isPending} />;
  return id ? (
    <Payment id={id} />
  ) : (
    <div className="pub-main">
      <Logo />
      <p>Escolhe a mensagem antes de pagar.</p>
      <Link to={"/" + handle}>Escrever mensagem</Link>
    </div>
  );
}
function Payment({ id }: { id: string }) {
  const nav = useNavigate(),
    q = useResource<OrderView>("/public/orders/" + encodeURIComponent(id)),
    methods = useResource<PlatformInfo>("/public/platform");
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const active = methods.data?.methods.filter((m) => m.active) ?? [],
    selected = method ?? active[0]?.id;
  const pay = useAction(async (f: FormData) => {
    const phone = String(f.get("phone") ?? "").trim();
    await change("/public/orders/" + encodeURIComponent(id) + "/payments", {
      method: selected,
      phone: phone || undefined,
    });
    nav("/r/" + encodeURIComponent(id));
  });
  useEffect(() => {
    if (
      q.data &&
      (q.data.payment?.status === "pending" ||
        !["awaiting_payment", "payment_failed"].includes(q.data.status))
    )
      nav("/r/" + encodeURIComponent(id), { replace: true });
  }, [q.data, id, nav]);
  return (
    <main className="donor-paper flow-shell donor-payment">
      <Logo />
      <form
        className="flow-card stack"
        onSubmit={(e) => {
          e.preventDefault();
          pay.mutate(new FormData(e.currentTarget));
        }}
      >
        <div className="payment-summary">
        {q.data && <span className="eyebrow">A enviar para {q.data.streamer.displayName}</span>}
        <h1>Pagamento</h1>
        <Feedback
          error={q.error ?? methods.error}
          pending={!q.data || !methods.data}
        />
        {q.data && (
          <Talao
            name={q.data.donorName}
            value={q.data.amount}
            text={q.data.text ?? "Áudio gravado"}
          />
        )}
        </div><div className="payment-methods">
        {methods.data && !active.length && <p className="aviso" role="status">Os pagamentos estão temporariamente indisponíveis.</p>}
        {q.data && <div className="donor-costs">{q.data.lines.map((line,i)=><div key={i}><span>{line.label}</span><strong>{kz(line.kz)}</strong></div>)}<div><b>Total</b><b>{kz(q.data.amount)}</b></div></div>}
        <span className="eyebrow">Método de pagamento</span>
        {active.map((m) => (
          <label key={m.id} className="pay-choice">
            <input
              type="radio"
              name="method"
              checked={selected === m.id}
              onChange={() => setMethod(m.id)}
            />
            {m.label}
          </label>
        ))}
        <Field label="Telemóvel para o pedido">
          <input type="tel" name="phone" required autoComplete="tel" defaultValue="+244 "
            pattern="(?:\+?244|00244)?[ .\-]*9(?:[ .\-]*[0-9]){8}" />
        </Field>
          <label className="spectator-terms"><input type="checkbox" required /> Aceito que a mensagem seja emitida automaticamente na live após o pagamento.</label>
        <Feedback error={pay.error} />
        <RouteButton
          disabled={!selected || !q.data || pay.isPending}
          value={q.data?.amount}
        >
          Pagar
        </RouteButton>
        </div>
      </form>
    </main>
  );
}
export function ReceiptPage() {
  const { id } = useParams(),
    path = "/public/orders/" + encodeURIComponent(id!);
  const q = useResource<OrderView>(path, 5000);
  const { refetch } = q;
  useEffect(() => orderEvents(id!, () => { void refetch(); }), [id, refetch]);
  const o = q.data,
    pay = o?.payment;
  const [copied,setCopied]=useState(false);
  const copyId=async()=>{if(!o)return;try{await navigator.clipboard.writeText(o.id);setCopied(true);}catch{setCopied(false);}};
  const good=o&&["queued","playing","played"].includes(o.status);
  const terminal=o&&["expired","failed","payment_failed","refunded"].includes(o.status);
  const timeLabel=(x:string)=>new Date(x).toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Luanda"});
  const waitLabel=o?.estimatedWaitSeconds!=null?(o.estimatedWaitSeconds<60?"Menos de 1 min":`~${Math.ceil(o.estimatedWaitSeconds/60)} min`):"A aguardar";
  const refund = useAction(async (f: FormData) => {
    await change(path + "/refund-claim", Object.fromEntries(f));
    await q.refetch();

  });
  return (
    <main className="donor-paper flow-shell donor-confirm">
      <Logo />
      <section className="flow-card stack">
        <span className="eyebrow">O teu pedido · {id}</span>
        <Feedback error={q.error} pending={!o} />
        {o && (
          <>
            <div className="donor-confirm-lede" data-terminal={!!terminal}><span className="donor-confirm-icon">{terminal?<CircleAlert size={34}/>:good?<Check size={36}/>:<Clock3 size={34}/>}</span><div>
            <span className="donor-stamp">{o.paidAt&&!terminal ? "Pagamento confirmado" : status[o.status]}</span>
            <h1>{o.amount === 0 ? terminal?status[o.status]:"Mensagem enviada" : kz(o.amount)}</h1></div></div>
            <p className="donor-confirm-description">{terminal?o.statusReason||status[o.status]:good?o.status==="played"?"A tua mensagem tocou na live de "+o.streamer.displayName+".":"A tua mensagem vai tocar na live de "+o.streamer.displayName+".":status[o.status]}</p>
            <Talao
              name={o.donorName}
              value={o.amount === 0 ? "Grátis" : o.amount}
              text={o.text ?? "Áudio gravado"}
            />
            {o.statusReason && <p>{o.statusReason}</p>}
            {o.status === "awaiting_payment" && (
              <>
                {pay?.reference ? (
                  <>
                    <p>
                      Entidade <b>{pay.reference.entity}</b>
                    </p>
                    <p>
                      Referência <b>{pay.reference.reference}</b>
                    </p>
                  </>
                ) : (
                  <p>
                    {pay
                      ? "Aprova o pagamento na aplicação."
                      : "Escolhe um método para pagar."}
                  </p>
                )}
                {pay?.redirectUrl && (
                  <a href={pay.redirectUrl}>Abrir pagamento</a>
                )}
              </>
            )}
            {(o.paidAt || o.amount === 0) && !terminal && <ol className="donor-timeline">
              <li data-complete="true"><span className="timeline-marker"><Check size={14}/></span><b>{o.paidAt ? "Pago" : "Enviado"}</b><time>{timeLabel(o.paidAt ?? o.createdAt)}</time></li>
              <li data-complete={o.status==="played"||o.status==="playing"}><span className="timeline-marker">{o.status==="played"||o.status==="playing"?<Check size={14}/>:<Clock3 size={14}/>}</span><b>Na fila {o.queuePosition ? "· "+o.queuePosition+".º":""}</b><span>{o.status==="queued"?waitLabel:o.status==="playing"||o.status==="played"?"Concluído":"A aguardar"}</span></li>
              <li data-complete={o.status==="played"}><span className="timeline-marker">{o.status==="played"?<Check size={14}/>:<Radio size={14}/>}</span><b>A tocar na live</b><span>{o.playedAt?timeLabel(o.playedAt):o.status==="playing"?"Agora":"A seguir"}</span></li>
            </ol>}
            <div className="receipt-ticket">
              <span className="spectator-caption">{o.amount===0?"Comprovativo":"Recibo"} · {timeLabel(o.createdAt)}</span><strong>{o.id}</strong>
              <button className="receipt-copy" type="button" onClick={()=>void copyId()} aria-label="Copiar código"><Copy size={16}/>{copied?"Copiado":"Copiar código"}</button>
            </div>
            {(o.paidAt || o.amount === 0) && !terminal && <Link className="receipt-action" to={"/r/" + encodeURIComponent(o.id) + "/recibo"}>{o.amount === 0 ? "Ver comprovativo" : "Ver recibo"}<ArrowUpRight size={18}/></Link>}
            {o.refund && (
              <p>
                Reembolso · {kz(o.refund.amount)} · {o.refund.reason}
              </p>
            )}
            {o.refund?.status === "awaiting_claim" && (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  refund.mutate(new FormData(e.currentTarget));
                }}
              >
                <Field label="Telemóvel do pedido">
                  <input type="tel" required name="phone" defaultValue="+244 "
                    pattern="(?:\+?244|00244)?[ .\-]*9(?:[ .\-]*[0-9]){8}" />
                </Field>
                <Field label="Telemóvel Multicaixa Express">
                  <input type="tel" required name="mcxPhone" defaultValue="+244 "
                    pattern="(?:\+?244|00244)?[ .\-]*9(?:[ .\-]*[0-9]){8}" />
                </Field>
                <button disabled={refund.isPending}>Pedir reembolso</button>
                <Feedback error={refund.error} />
              </form>
            )}
            {(o.status === "payment_failed" ||
              (!pay && o.status === "awaiting_payment")) && (
              <Link to={"/" + o.streamer.handle + "/pagar?pedido=" + o.id}>
                Escolher pagamento
              </Link>
            )}
            <Link className="receipt-new" to={"/" + o.streamer.handle}>Enviar outra mensagem <ArrowUpRight size={18}/></Link>
          </>
        )}
      </section>
    </main>
  );
}
export function LookupPage() {
  const nav = useNavigate();
  const lookup = useAction(async (f: FormData) => {
    const o = await change<OrderView>(
      "/public/orders/lookup",
      Object.fromEntries(f),
    );
    nav("/r/" + o.id);
  });
  return (
    <main className="donor-paper flow-shell">
      <Logo />
      <form
        className="flow-card stack"
        onSubmit={(e) => {
          e.preventDefault();
          lookup.mutate(new FormData(e.currentTarget));
        }}
      >
        <span className="donor-state-icon"><Search size={26}/></span><span className="spectator-caption">Acompanhar a mensagem</span><h1>Consultar pedido</h1><p>Introduz o código do pedido e o telemóvel associado para veres o estado da mensagem.</p>
        <Field label="Código do pedido">
          <input name="orderId" required />
        </Field>
        <Field label="Telemóvel">
          <input type="tel" name="phone" required defaultValue="+244 "
            pattern="(?:\+?244|00244)?[ .\-]*9(?:[ .\-]*[0-9]){8}" />
        </Field>
        <Feedback error={lookup.error} />
        <RouteButton disabled={lookup.isPending}>Consultar</RouteButton>
      </form>
    </main>
  );
}

export function PrintableReceipt() {
  const { id } = useParams();
  const q = useResource<{
    orderId: string;
    streamer: string;
    donorName: string;
    lines: { label: string; kz: number }[];
    total: number;
    paidAt: string | null;
    status: OrderView["status"];
  }>("/public/orders/" + encodeURIComponent(id!) + "/receipt");
  return (
    <main className="donor-paper flow-shell receipt">
      <Logo />
      <article className="flow-card stack">
        <span className="eyebrow">Comprovativo Fedha LIVE</span>
        <h1>{id}</h1>
        <Feedback error={q.error} pending={q.isPending} />
        {q.data && (
          <>
            <p>
              {q.data.donorName} → {q.data.streamer}
            </p>
            <p>
              {q.data.paidAt ? new Date(q.data.paidAt).toLocaleString("pt-PT", {
                timeZone: "Africa/Luanda",
              }) : "Mensagem gratuita"}{" "}
              · Luanda
            </p>
            {q.data.lines.map((r, i) => (
              <div key={i} className="row between">
                <span>{r.label}</span>
                <span>{kz(r.kz)}</span>
              </div>
            ))}
            <h2>{q.data.total === 0 ? "Envio gratuito" : "Total · " + kz(q.data.total)}</h2>
            <p>{status[q.data.status]}</p>
            <button className="btn verde" onClick={() => window.print()}>
              Imprimir ou guardar PDF
            </button>
          </>
        )}
        <Link to={"/r/" + id}>Voltar ao pedido</Link>
      </article>
    </main>
  );
}
