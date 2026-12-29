import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams, useRouteLoaderData } from "react-router-dom";
import type { z } from "zod";
import type {
  Me,
  PlatformInfo,
  DashboardView,
  WalletView,
  QueueSnapshot,
  StreamerProfile,
  WidgetSummary,
  SessionView,
  LastTest,
  BlockedDonorView,
  GoalView,
  LedgerRow,
  HistoryItem,
  KycView,
  PricingConfig,
  WithdrawalView,
  AssistantView,
  NotificationView,
  TicketView,
  WidgetsResponse,
} from "@fedha/contracts";
import { Clipboard, ArrowUpRight, Radio, Bell, ShieldCheck, UserRound, Users, Target, AudioLines, CirclePlay, Link2, SlidersHorizontal, Activity, ImagePlus, CheckCircle2, ChevronDown, Headphones, MessageSquare } from "lucide-react";
import { Topbar, StepsLayout } from "../../layouts";
import { Field, Stat, Talao, Tag, Modal, RouteButton, Wave } from "../../shared/ui";
import { api, dashboardSocket, download } from "../../shared/api/client";
import {
  change,
  Feedback,
  useAction,
  useResource,
} from "../../shared/api/resource";
import { kz } from "../../shared/lib/format";
import { MuthIdentityButton } from "../auth/MuthIdentity";
import "./workspace-cloud.css";
import { WIDGETS } from "../overlay-setup/widgets";

type Items<T> = { items: T[] };
export function Panel({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Topbar title={title} sub={sub} />
      <main className="page cloud-workspace">{children}</main>
    </>
  );
}
export function Data<T>({
  path,
  children,
  interval,
}: {
  path: string;
  children: (value: T) => ReactNode;
  interval?: number;
}) {
  const q = useResource<T>(path, interval);
  return q.data != null ? (
    <>{children(q.data)}</>
  ) : (
    <>
      {q.isPending ? <div className="cloud-skeleton" role="status" aria-label="A carregar"><i/><i/><i/></div> : <Feedback error={q.error} />}
      {q.isError && (
        <button className="btn" onClick={() => q.refetch()}>
          Tentar de novo
        </button>
      )}
    </>
  );
}
export function Submit({
  title,
  run,
  children,
}: {
  title: string;
  run: (f: FormData) => Promise<unknown>;
  children?: ReactNode;
}) {
  const task = useAction(run);
  return (
    <form
      className="stack action-form"
      onSubmit={(e) => {
        e.preventDefault();
        task.mutate(new FormData(e.currentTarget));
      }}
    >
      {children}
      <Feedback error={task.error} />
      <button className="btn verde" disabled={task.isPending}>
        {task.isPending ? "A enviar…" : title}
      </button>
      {task.isSuccess && <small className="cloud-done" role="status"><CheckCircle2 size={15}/> Guardado.</small>}
    </form>
  );
}
export function Input({
  name,
  label,
  type = "text",
  value,
  required = true,
}: {
  name: string;
  label: string;
  type?: string;
  value?: string | number;
  required?: boolean;
}) {
  return (
    <Field label={label}>
      <input name={name} type={type} defaultValue={value} required={required} />
    </Field>
  );
}
export function Copy({ value }: { value: string }) {
  const copy = useAction(() => navigator.clipboard.writeText(value));
  return (
    <>
      <button type="button" className="btn" onClick={() => copy.mutate()}>
        <Clipboard size={15} />
        {copy.isSuccess ? "Copiado" : "Copiar link"}
      </button>
      <Feedback error={copy.error} />
    </>
  );
}
function Empty({children}:{children:ReactNode}){return <div className="cloud-empty"><span className="cloud-empty-icon"><AudioLines size={24}/></span><p>{children}</p></div>;}
const statusText:Record<string,string>={queued:"Na fila",playing:"A tocar",played:"Tocada",failed:"Falha técnica",active:"Ativo",closed:"Encerrado",invited:"Convite pendente",removed:"Removido",open:"Aberto",in_progress:"Em curso",waiting_user:"A aguardar resposta",refund_pending:"Reembolso pendente",refunded:"Reembolsado"};
const displayStatus=(v:string)=>statusText[v]??v.replaceAll("_"," ");
const valueText=(v:number)=>v===0?"Grátis":kz(v);
const hour=(s:string)=>new Date(s).toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Luanda"});
function SectionHead({title,meta,children}:{title:string;meta?:string;children?:ReactNode}){return <div className="cloud-section-head"><div><span className="eyebrow">{meta}</span><h2>{title}</h2></div>{children}</div>;}
function Switch({name,label,checked,description}:{name:string;label:string;checked:boolean;description?:string}){return <label className="cloud-switch"><span><b>{label}</b>{description&&<small>{description}</small>}</span><input type="checkbox" name={name} defaultChecked={checked}/></label>;}
const date = (s: string) =>
  new Date(s).toLocaleDateString("pt-PT", {
    timeZone: "Africa/Luanda",
    day: "2-digit",
    month: "2-digit",
  });
export function Dashboard() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 const me=useRouteLoaderData("streamer") as Me;
 return <Panel title={"Olá, "+me.displayName.split(" ")[0]} sub="Todo o som da tua comunidade, num só lugar.">
  <div className="cloud-public-link"><span><Link2 size={18}/><small>O teu link público</small><Link to={"/"+me.streamer!.handle}>{location.host}/{me.streamer!.handle}</Link></span><Copy value={location.origin+"/"+me.streamer!.handle}/></div>
  <Data<z.infer<typeof DashboardView>> path="/streamer/dashboard" interval={15000}>{d=><>
   <div className="cloud-dashboard-grid">
    <section className="cloud-live-hero">
     <div className="row between"><span className="eyebrow">{new Date().toLocaleDateString("pt-PT",{weekday:"long",day:"numeric",month:"long",timeZone:"Africa/Luanda"})}</span><span className="cloud-live-chip" data-connected={d.outputs.overlay||d.outputs.player}><i/>{d.outputs.overlay||d.outputs.player?"Saída ligada":"Sem saída ligada"}</span></div>
     <span className="cloud-hero-label">{free?"Mensagens recebidas hoje":"Hoje recebeste"}</span>
     <strong className="cloud-hero-value">{free?d.messages.today:kz(d.revenue.today)}</strong>
     <div className="cloud-bars" role="img" aria-label={free?"Atividade dos últimos dias":"Receita dos últimos dias"}>{d.chart.map(b=><div key={b.day}><i style={{height:Math.max(3,(free?b.count:b.net)/Math.max(1,...d.chart.map(x=>free?x.count:x.net))*100)+"%"}}/><small>{b.day.slice(-2)}</small></div>)}</div>
     <div className="row between"><small>{free?d.messages.month+" mensagens este mês":d.messages.today+" mensagens hoje"} · últimos {d.chart.length} dias</small><Link to="/painel/fila">Ver fila <ArrowUpRight size={14}/></Link></div>
    </section>
    <section className="cloud-quick-stack">
     {free?<><Link className="cloud-quick-card" to="/painel/widgets"><span className="cloud-tool-icon"><Radio/></span><div><b>Overlay</b><small>{d.outputs.overlay?"Ligado":"Configurar transmissão"}</small></div><ArrowUpRight size={19}/></Link><Link className="cloud-quick-card" to="/painel/player"><span className="cloud-tool-icon"><Headphones/></span><div><b>Player de áudio</b><small>{d.outputs.player?"Ligado":"Ouvir no telemóvel"}</small></div><ArrowUpRight size={19}/></Link></>:<><Stat label="Disponível" value={d.balances.available} tone="verde"><Link to="/painel/carteira">Abrir carteira ↗</Link></Stat><Stat label="Pendente" value={d.balances.pending} sub={d.balances.nextReleaseAt?"Liberta "+date(d.balances.nextReleaseAt):"Sem libertações agendadas"}/></>}
     <Link className="cloud-quick-card" to="/painel/metas"><span className="cloud-tool-icon"><Target/></span><div><b>Metas</b><small>Envolve a tua comunidade</small></div><ArrowUpRight size={19}/></Link>
     <Link className="cloud-quick-card" to="/painel/historico"><span className="cloud-tool-icon"><Activity/></span><div><b>Histórico</b><small>Revê as mensagens recebidas</small></div><ArrowUpRight size={19}/></Link>
    </section>
   </div>
   <div className="cloud-dashboard-grid">
    <section className="cloud-list-card"><SectionHead title="Últimas mensagens" meta="Atividade ao vivo"><Link to="/painel/historico" className="btn sm">Ver todas</Link></SectionHead>{d.latest.length?d.latest.map(m=><Talao key={m.id} name={m.donorName} value={m.amount===0?"Grátis":m.amount} text={m.text??"Áudio gravado"} meta={<Tag>{displayStatus(m.status)}</Tag>}/>):<Empty>A primeira mensagem aparece aqui.</Empty>}</section>
    <section className="cloud-list-card"><SectionHead title="Avisos" meta="Estado da live"><Link to="/painel/notificacoes" className="btn sm"><Bell size={15}/></Link></SectionHead>{d.alerts.length?d.alerts.map(a=><div className="cloud-notice" key={a.kind}><Bell size={20}/><p>{a.message}</p></div>):<Empty>Estás em dia.</Empty>}</section>
   </div>
  </>}</Data>
 </Panel>;
}

export function Queue() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 const q=useResource<QueueSnapshot>("/streamer/queue",15000);
 const volume=useAction<FormData>(f=>change("/streamer/playback",{volume:Number(f.get("volume"))},"PUT"));
 useEffect(()=>dashboardSocket((type)=>{if(type==="queue.snapshot"||type==="outputs.status")void q.refetch();}),[q.refetch]);
 return <Panel title="Fila ao vivo" sub="Só uma saída toca de cada vez. As mensagens aguardam sem se perder.">
  <Feedback error={q.error} pending={q.isPending}/>
  {q.data&&<div className="cloud-queue-layout">
   <section className="cloud-live-hero queue-hero">
    <div className="row between"><span className="eyebrow">A TOCAR AGORA</span><span className="cloud-live-chip" data-connected={q.data.outputs.connected}><i/>{q.data.outputs.connected?"Ligado":"Sem saída"}</span></div>
    <p className="cloud-quote">{q.data.nowPlaying?.text??(q.data.nowPlaying?"Mensagem de voz":"Ainda está tudo calmo.")}</p>
    {q.data.nowPlaying&&<div className="row between"><b>{q.data.nowPlaying.donorName}</b><span>{valueText(q.data.nowPlaying.amount)}</span></div>}
    <Wave n={36} still={!q.data.nowPlaying}/>
    <form className="cloud-volume" onSubmit={e=>{e.preventDefault();volume.mutate(new FormData(e.currentTarget));}}><label>Volume · {q.data.volume}%<input aria-label="Volume" name="volume" type="range" min="0" max="100" defaultValue={q.data.volume} key={q.data.volume}/></label><button className="btn ghost-light">Guardar</button></form><Feedback error={volume.error}/>
    {!q.data.outputs.connected&&<Link to="/painel/player" className="cloud-hero-action"><CirclePlay size={18}/> Configurar saída de som</Link>}
   </section>
   <section className="cloud-list-card"><SectionHead title={"A seguir · "+q.data.queued.length} meta={q.data.stats.avgWaitSeconds?"Espera média "+q.data.stats.avgWaitSeconds+" s":"A FILA"}/>
    {q.data.outputs.warnings.map(w=><p key={w} className="aviso">{w}</p>)}
    {q.data.queued.length?q.data.queued.map((m,i)=><article key={m.id} className="cloud-queue-item"><div className="cloud-order-index">{String(i+1).padStart(2,"0")}</div><div className="cloud-queue-content"><Talao name={m.donorName} value={m.amount===0?"Grátis":m.amount} text={m.text??"Mensagem de voz"}/><div className="cloud-tags">{m.tags.map(t=><Tag key={t}>{t}</Tag>)}</div><details className="cloud-disclosure"><summary>Gerir mensagem <ChevronDown size={16}/></summary><div className="cloud-disclosure-body"><Submit title="Bloquear remetente" run={()=>change("/streamer/queue/"+m.id+"/block-sender")}/><Submit title="Denunciar" run={f=>change("/streamer/queue/"+m.id+"/report",{reason:f.get("reason")})}><Input name="reason" label="Motivo"/></Submit></div></details></div></article>):<Empty>Partilha o teu link para trazer a malta à live.</Empty>}
    {!free&&<p className="hint">Total na live · {kz(q.data.stats.liveTotal)}</p>}
   </section>
  </div>}
 </Panel>;
}

export function History() {
  const [term,setTerm]=useState(""),[kind,setKind]=useState(""),[state,setState]=useState(""),[from,setFrom]=useState("");
  const [page,setPage]=useState(1);
  const params=new URLSearchParams({q:term,page:String(page),pageSize:"30"});if(kind)params.set("kind",kind);if(state)params.set("status",state);if(from)params.set("from",from);
  const filter=()=>setPage(1);
  return (
    <Panel title="Histórico" sub="Cada mensagem, com o estado real da reprodução.">
      <Submit
        title="Exportar histórico CSV"
        run={() => download("/streamer/messages/export.csv?"+params.toString(), "mensagens.csv")}
      />
      <div className="cloud-filters"><Field label="Procurar mensagem"><input value={term} onChange={e=>{setTerm(e.target.value);filter();}}/></Field><Field label="Tipo"><select value={kind} onChange={e=>{setKind(e.target.value);filter();}}><option value="">Todos</option><option value="text">Texto</option><option value="audio">Áudio</option></select></Field><Field label="Estado"><select value={state} onChange={e=>{setState(e.target.value);filter();}}><option value="">Todos</option><option value="queued">Na fila</option><option value="played">Tocada</option><option value="failed">Falha técnica</option></select></Field><Field label="Desde"><input type="date" value={from} onChange={e=>{setFrom(e.target.value);filter();}}/></Field></div>
      <Data<Items<z.infer<typeof HistoryItem>> & {total:number;page:number;pageSize:number}>
        path={"/streamer/messages?" + params.toString()}
      >
        {(d) => <div className="cloud-list-card">
          {d.items.length ? (
            d.items.map((m) => (
              <Talao
                key={m.id}
                name={m.donorName}
                value={m.amount === 0 ? "Grátis" : m.amount}
                text={m.text ?? "Áudio gravado"}
                meta={date(m.createdAt)}
              >
                <details>
                  <summary>Detalhes</summary>
                  <p>
                    {m.id} · {m.status}
                  </p>
                  {m.audioUrl && (
                    <audio controls preload="none" src={m.audioUrl} />
                  )}
                  <Submit
                    title="Repetir na live"
                    run={() => change("/streamer/queue/" + m.id + "/replay")}
                  />
                  {m.amount > 0 && <Submit
                    title="Pedir revisão de reembolso"
                    run={(f) =>
                      change("/streamer/messages/" + m.id + "/refund-request", {
                        reason: f.get("reason"),
                      })
                    }
                  >
                    <Input name="reason" label="Motivo" />
                  </Submit>}
                </details>
              </Talao>
            ))
          ) : (
            <Empty>Sem mensagens neste período.</Empty>
          )}<div className="cloud-pagination"><button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>{d.total} mensagens · página {page}</span><button className="btn" disabled={page*d.pageSize>=d.total} onClick={()=>setPage(p=>p+1)}>Seguinte</button></div></div>
        }
      </Data>
    </Panel>
  );
}
export function Goals() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 return <Panel title="Metas" sub={free?"Celebra marcos com a tua comunidade.":"Acompanha o apoio da tua comunidade."}>
  <Data<Items<z.infer<typeof GoalView>>> path="/streamer/goals">{d=>{
   const active=d.items.find(g=>g.status==="active"),past=d.items.filter(g=>g.status==="closed");
   return <div className="cloud-dashboard-grid"><section className="cloud-list-card">{active?<div className="cloud-live-hero goal-hero"><div className="row between"><span className="eyebrow">META ATIVA</span><Target size={22}/></div><h2>{active.title}</h2><strong className="cloud-hero-value">{Math.min(100,Math.round(active.current/active.target*100))}%</strong><progress value={Math.min(active.current,active.target)} max={active.target}/><div className="row between"><span>{active.unit==="messages"?active.current+" mensagens":kz(active.current)}</span><span>{active.unit==="messages"?active.target+" mensagens":kz(active.target)}</span></div><p>{active.reached?"Meta cumprida!":active.endsAt?"Até "+date(active.endsAt):"Sem data de término"}</p><Submit title="Encerrar meta" run={()=>change("/streamer/goals/"+active.id+"/close")}/></div>:<><SectionHead title="Cria uma meta" meta="PRÓXIMO OBJETIVO"/><Submit title="Criar meta" run={f=>change("/streamer/goals",{title:f.get("title"),target:Number(f.get("target")),endsAt:f.get("ends")?new Date(String(f.get("ends"))+"T23:59:59+01:00").toISOString():null})}><Input name="title" label="O que queres alcançar?"/><Input name="target" label={free?"Número de mensagens":"Valor em Kz"} type="number"/><Input name="ends" label="Data limite (opcional)" type="date" required={false}/></Submit></>}</section><section className="cloud-list-card"><SectionHead title="Antes desta" meta="HISTÓRICO"/>{past.length?past.map(g=><div className="cloud-quick-card" key={g.id}><span className="cloud-tool-icon"><Target/></span><div><b>{g.title}</b><small>{g.unit==="messages"?g.current+" de "+g.target+" mensagens":kz(g.current)+" de "+kz(g.target)}</small></div><Tag tone={g.reached?"ok":"pend"}>{g.reached?"Cumprida":"Encerrada"}</Tag></div>):<Empty>Ainda não tens metas encerradas.</Empty>}</section></div>;
  }}</Data>
 </Panel>;
}

export function Wallet() {
  const [open,setOpen] = useState(false);
  return (
    <>
      <Topbar title="Carteira" sub="Saldo, movimentos e levantamentos"><RouteButton size="sm" onClick={()=>setOpen(true)}>Levantar</RouteButton></Topbar>
      <main className="page">
      <Data<z.infer<typeof WalletView>> path="/streamer/wallet">
        {(w) => (
          <>
            <div className="grid g3">
              <Stat label="Disponível" value={w.available} sub="Pronto para levantamento" tone="verde" />
              <Stat label="Pendente" value={w.pending} sub={w.nextReleaseAt ? "Próxima libertação: "+date(w.nextReleaseAt) : "Sem libertação agendada"} />
              <Stat label="Últimos 30 dias · líquido" value={w.month.net} sub={`Bruto ${kz(w.month.gross)} · Taxa ${kz(w.month.fee)}`} />
            </div>
            {open && <Modal title="Levantar dinheiro" onClose={()=>setOpen(false)}>
              <p>
                Mínimo {kz(w.withdrawal.min)} · taxa {kz(w.withdrawal.fee)}
              </p>
              {w.withdrawal.canWithdraw ? (
                <>
                  <Submit
                    title="Enviar código por SMS"
                    run={() =>
                      change("/me/2fa/sms/send", { purpose: "withdrawal" })
                    }
                  />
                  <Submit
                    title="Confirmar levantamento"
                    run={(f) =>
                      change("/streamer/withdrawals", {
                        amount: Number(f.get("amount")),
                        destinationType: f.get("destinationType"),
                        twoFactorCode: f.get("code"),
                      })
                    }
                  >
                    <Input type="number" name="amount" label="Valor em Kz" />
                    <Field label="Destino">
                      <select name="destinationType">
                        <option value="iban">IBAN verificado</option>
                        <option value="mcx">Multicaixa Express</option>
                      </select>
                    </Field>
                    <Input name="code" label="Código 2FA" />
                  </Submit>
                </>
              ) : (
                <>
                  {w.withdrawal.blockers.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  <Link to="/verificacao">Verificação de identidade</Link>
                </>
              )}
            </Modal>}
          </>
        )}
      </Data>
      <div className="row between"><h2>Movimentos</h2><Link to="/painel/historico">Ver histórico completo</Link></div>
      <Data<Items<z.infer<typeof HistoryItem>>> path="/streamer/messages">{d=>(
        <div className="card table-wrap"><table className="table"><thead><tr>{["Data","Origem","Bruto","Taxa","Líquido","Estado"].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{d.items.map(m=><tr key={m.id}><td>{date(m.createdAt)}</td><td>{m.donorName}</td><td>{kz(m.amount)}</td><td>{kz(m.fee)}</td><td>{kz(m.net)}</td><td>{m.status.replaceAll("_"," ")}</td></tr>)}</tbody></table>{!d.items.length && <Empty>Ainda sem movimentos.</Empty>}</div>
      )}</Data>
      <h2>Levantamentos</h2>
      <Data<Items<z.infer<typeof WithdrawalView>>> path="/streamer/withdrawals">
        {(d) =>
          d.items.length ? (
            d.items.map((w) => (
              <Talao
                key={w.id}
                name={w.destinationLabel}
                value={w.amount}
                text={w.status}
              />
            ))
          ) : (
            <Empty>Sem levantamentos.</Empty>
          )
        }
      </Data>
      <h2>Extracto</h2>
      <Submit
        title="Descarregar extracto CSV"
        run={() => download("/streamer/ledger/export.csv", "extracto.csv")}
      />
      <Data<Items<z.infer<typeof LedgerRow>>> path="/streamer/ledger">
        {(d) =>
          d.items.length ? (
            d.items.map((r) => (
              <Talao
                key={r.id}
                name={r.label}
                value={r.amount}
                text={date(r.at)}
              />
            ))
          ) : (
            <Empty>Ainda sem movimentos.</Empty>
          )
        }
      </Data>
    </main></>
  );
}
export function Profile() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 return <Panel title="Página pública" sub="Personaliza a forma como a malta te encontra.">
  <Data<StreamerProfile> path="/streamer/profile">{s=><div className="cloud-profile-layout">
    <section className="cloud-list-card"><div className="cloud-profile-cover" style={s.bannerUrl?{backgroundImage:"url("+JSON.stringify(s.bannerUrl)+")"}:undefined}><span className="cloud-profile-avatar">{s.avatarUrl?<img src={s.avatarUrl} alt=""/>:s.displayName.slice(0,2)}</span><Tag tone={s.isLive?"sinal":"dark"}>{s.isLive?"Ao vivo":"Offline"}</Tag></div><h2>{s.displayName}</h2><p className="hint">@{s.handle} · {s.platform??"Plataforma por definir"}</p><p>{s.bio||"Acrescenta uma biografia."}</p><Link to={"/"+s.handle} className="btn verde">Ver página pública <ArrowUpRight size={16}/></Link><Copy value={location.origin+"/"+s.handle}/>
      <Submit title={s.isLive?"Terminar live":"Iniciar live"} run={()=>change("/streamer/live",{isLive:!s.isLive},"PUT")}/>
      <details className="cloud-disclosure"><summary>Foto e banner <ImagePlus size={18}/></summary><div className="cloud-disclosure-body">{(["avatar","banner"] as const).map(k=><Submit key={k} title={k==="avatar"?"Alterar fotografia":"Alterar banner"} run={f=>api("/streamer/profile/"+k,{method:"POST",body:f})}><Field label={k==="avatar"?"Fotografia JPG, PNG ou WebP":"Banner JPG, PNG ou WebP"}><input type="file" name="file" required accept="image/png,image/jpeg,image/webp"/></Field></Submit>)}</div></details>
    </section>
    <section className="cloud-list-card"><SectionHead title="Dados da página" meta="PERFIL"/><Submit title="Publicar alterações" run={f=>{const socials={...s.socials};for(const k of ["tiktok","youtube","instagram","twitch","kick","facebook"])socials[k]=String(f.get(k)||"").trim();return change("/streamer/profile",{displayName:f.get("name"),bio:f.get("bio"),thankYouMessage:f.get("thanks"),socials,acceptingMessages:f.has("accept"),showRecentMessages:f.has("recent"),...(free?{}:{showTopDonors:f.has("ranking")}),offlineBehavior:f.get("offline")},"PATCH")}}>
      <Input name="name" label="Nome público" value={s.displayName}/><Field label="Biografia"><textarea name="bio" maxLength={300} defaultValue={s.bio}/></Field><Input name="thanks" label="Agradecimento" value={s.thankYouMessage} required={false}/>
      <h3>Redes sociais</h3><div className="grid g2">{["tiktok","youtube","instagram","twitch","kick","facebook"].map(k=><Input key={k} name={k} label={k[0]!.toUpperCase()+k.slice(1)} value={s.socials[k]??""} required={false}/>)}</div>
      <h3>Mensagens e visibilidade</h3><Switch name="accept" label="Aceitar mensagens" checked={s.acceptingMessages}/><Switch name="recent" label="Mostrar últimas mensagens" checked={s.showRecentMessages}/>{!free&&<Switch name="ranking" label="Mostrar ranking" checked={s.showTopDonors}/>}<Field label="Quando estou offline"><select name="offline" defaultValue={s.offlineBehavior}><option value="queue">Guardar na fila</option><option value="block">Pausar mensagens</option></select></Field>
    </Submit></section>
    <section className="cloud-list-card"><SectionHead title="Regras da fila" meta="TRANSMISSÃO"/><Submit title="Guardar regras" run={f=>change("/streamer/playback",{intervalMs:Number(f.get("interval")),...(free?{queueOrder:"arrival"}:{queueOrder:f.get("order")})},"PUT")}><Field label="Intervalo entre mensagens"><select name="interval" defaultValue={s.intervalMs}>{[0,1000,1500,2000,3000,5000].map(v=><option value={v} key={v}>{v/1000} s</option>)}</select></Field>{!free&&<Field label="Ordem da fila"><select name="order" defaultValue={s.queueOrder}><option value="arrival">Por chegada</option><option value="amount">Por valor</option></select></Field>}</Submit></section>
  </div>}</Data>
 </Panel>;
}

function WidgetPreview({w,free}:{w:WidgetSummary;free:boolean}){
 const def=WIDGETS.find(x=>x.id===w.id)!;
 if(!free)return <iframe title={"Pré-visualização "+def.name} src={"/o/demo?demo=1&c=c3&dest=youtube&w="+def.n+"&theme="+w.config.theme} loading="lazy"/>;
 return <div className="cloud-widget-preview" data-theme={w.config.theme} style={{"--preview-accent":w.config.accent} as React.CSSProperties}>
 <div className="cloud-preview-caption">EXEMPLO DE APRESENTAÇÃO · {w.id.toUpperCase()}</div>
 {w.id==="w2"?<><b>Meta de mensagens</b><progress value={7} max={10}/><small>7 / 10 mensagens</small></>:w.id==="w3"?<><b>Participantes ativos</b><span>01 · Espectador A · 3 msgs</span><span>02 · Espectador B · 2 msgs</span></>:w.id==="w5"?<><Link2 size={32}/><b>Link da tua página</b></>:<><span className="eyebrow">Fedha LIVE</span><b>{w.id==="w4"?"Últimas mensagens":"Uma mensagem da tua live"}</b><Wave n={18} still/><small>Mensagem gratuita</small></>}
 </div>;
}
export function Widgets() {
 const {id}=useParams();
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 return <Panel title={id?id.toUpperCase()+" · Personalizar":"Widgets"} sub="Escolhe como a tua comunidade aparece na transmissão.">
  <Data<WidgetSummary[]> path="/widgets" interval={5000}>{items=>{
   const active=items.filter(w=>w.openCount>0), filtered=id?items.filter(w=>w.id===id):items;
   if(id&&!filtered.length)return <Empty>Este widget não existe. <Link to="/painel/widgets">Ver widgets</Link></Empty>;
   return <>
    {!id&&<div className="cloud-dashboard-grid"><section className="cloud-live-hero"><span className="eyebrow">SAÍDA PRINCIPAL</span><Radio size={28}/><h2>O som sai por aqui</h2><Data<z.infer<typeof WidgetsResponse>> path="/streamer/widgets" interval={5000}>{d=><><p>{d.outputMode==="audio_only"?"Player · só áudio":"Overlay · imagem e som"}</p><Submit title={d.outputMode==="audio_only"?"Usar overlay":"Usar Player"} run={()=>change("/streamer/playback",{outputMode:d.outputMode==="audio_only"?"overlay":"audio_only"},"PUT")}/></>}</Data><Link to="/painel/widgets/ajuda">Guias de ligação <ArrowUpRight size={15}/></Link></section><section className="cloud-list-card"><SectionHead title="Testar a ligação" meta={active.length+" WIDGETS ABERTOS"}/><Submit title="Enviar alerta de teste" run={async()=>{const r=await change<{sent:boolean}>("/widgets/test");if(!r.sent)throw Error("Abre uma saída antes de testar.");}}/><Data<LastTest> path="/widgets/last-test" interval={3000}>{t=><p className="hint">{!t.sentAt?"Ainda não testaste nesta sessão.":t.played?"Último teste confirmado.":t.pageOpen?"Teste enviado, à espera de reprodução.":"Nenhuma saída aberta."}</p>}</Data></section></div>}
    <div className={id?"cloud-widget-detail":"cloud-widget-grid"}>{filtered.map(w=>{
     const def=WIDGETS.find(x=>x.id===w.id)!;
     return <section className="cloud-list-card cloud-widget-card" key={w.id}><SectionHead title={free&&w.id==="w2"?"Meta de mensagens":free&&w.id==="w3"?"Participantes ativos":def.name} meta={w.id.toUpperCase()}><Tag tone={w.blocked?"pend":w.conn==="aberto"?"ok":"dark"}>{w.blocked?"Desligado":w.conn.replaceAll("_"," ")}</Tag></SectionHead><WidgetPreview w={w} free={free}/><p className="hint">{w.blockedReason??(free&&w.id==="w3"?"Ranking por número de mensagens":def.desc)}</p>{w.warning&&<p className="aviso">{w.warning}</p>}
     <div className="cloud-widget-actions"><Copy value={w.url}/>{!id?<Link className="btn" to={"/painel/widgets/"+w.id}>Personalizar <SlidersHorizontal size={16}/></Link>:<Link to="/painel/widgets" className="btn">Voltar aos widgets</Link>}</div>
     {id&&<><div className="cloud-widget-config"><h3>Visual e movimento</h3><Submit title="Guardar widget" run={f=>change("/widgets/"+id,{theme:f.get("theme"),enabled:f.has("enabled"),accent:f.get("accent"),size:f.get("size"),showName:f.has("name"),showValue:!free&&f.has("value"),reduceMotion:f.has("motion"),karaoke:f.has("karaoke"),enterMs:Number(f.get("enter")),exitMs:Number(f.get("exit")),gapMs:Number(f.get("gap")),volume:Number(f.get("volume"))/100},"PUT")}>
       <div className="grid g2"><Field label="Tema"><select name="theme" defaultValue={w.config.theme}>{["claro","noite","sinal"].map(t=><option key={t}>{t}</option>)}</select></Field><Input name="accent" type="color" label="Cor de destaque" value={w.config.accent}/><Field label="Tamanho"><select name="size" defaultValue={w.config.size}><option value="p">Pequeno</option><option value="m">Médio</option><option value="g">Grande</option></select></Field><Field label="Volume"><input type="range" name="volume" min="0" max="100" defaultValue={Math.round(w.config.volume*100)}/></Field><Field label="Entrada"><select name="enter" defaultValue={w.config.enterMs}>{[400,500,600,700].map(v=><option value={v} key={v}>{v} ms</option>)}</select></Field><Field label="Saída"><select name="exit" defaultValue={w.config.exitMs}>{[300,400,500].map(v=><option value={v} key={v}>{v} ms</option>)}</select></Field><Field label="Intervalo"><select name="gap" defaultValue={w.config.gapMs}>{[0,1000,1500,2000,5000].map(v=><option value={v} key={v}>{v/1000} s</option>)}</select></Field></div>
       <Switch name="enabled" label="Widget ativo" checked={w.config.enabled}/><Switch name="name" label="Mostrar nome" checked={w.config.showName}/>{!free&&<Switch name="value" label="Mostrar valor" checked={w.config.showValue}/>}<Switch name="karaoke" label="Texto acompanha a voz" checked={w.config.karaoke}/><Switch name="motion" label="Reduzir movimento" checked={w.config.reduceMotion}/>
      </Submit></div><details className="cloud-disclosure"><summary>Substituir link privado <ShieldCheck size={17}/></summary><div className="cloud-disclosure-body"><p>O endereço antigo deixa de funcionar. Atualiza a fonte do programa de transmissão.</p><Submit title="Gerar novo link" run={()=>change("/widgets/"+id+"/token")}/></div></details></>}
     </section>;
    })}</div>
   </>;
  }}</Data>
 </Panel>;
}

export function Assistants() {
 return <Panel title="Assistentes" sub="Quem te ajuda acompanha a fila e controla o som. Nunca vê a carteira.">
  <div className="cloud-dashboard-grid"><section className="cloud-list-card"><SectionHead title="A tua equipa" meta="PESSOAS COM ACESSO"/><Data<Items<z.infer<typeof AssistantView>>> path="/streamer/assistants">{d=>d.items.length?d.items.filter(a=>a.status!=="removed").map(a=><article className="cloud-member" key={a.id}><span className="cloud-member-avatar">{a.name.slice(0,2).toUpperCase()}</span><div className="cloud-member-info"><b>{a.name}</b><small>{a.contact}</small><Tag tone={a.status==="active"?"ok":"pend"}>{displayStatus(a.status)}</Tag>{a.inviteUrl&&<Copy value={a.inviteUrl}/>}<details className="cloud-disclosure"><summary>Gerir acesso <ChevronDown size={16}/></summary><div className="cloud-disclosure-body"><p>Revogar impede que esta pessoa continue a acompanhar a tua live.</p><Submit title="Remover acesso" run={()=>api("/streamer/assistants/"+a.id,{method:"DELETE"})}/></div></details></div></article>):<Empty>Convida alguém de confiança.</Empty>}</Data></section><section className="cloud-list-card"><span className="cloud-tool-icon"><Users/></span><SectionHead title="Convidar assistente" meta="UM NOVO ACESSO"/><p>O convite é pessoal. Só a pessoa convidada deve receber o link.</p><Submit title="Criar convite" run={f=>change("/streamer/assistants",Object.fromEntries(f))}><Input name="name" label="Nome"/><Input name="contact" label="Contacto"/></Submit></section></div>
 </Panel>;
}

export function Notifications() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 return <Panel title="Avisos" sub="Acompanha os acontecimentos importantes da tua conta e da live.">
  <div className="cloud-dashboard-grid"><section className="cloud-list-card"><Data<Items<z.infer<typeof NotificationView>>> path="/streamer/notifications">{d=><><SectionHead title="Notificações" meta={d.items.filter(n=>!n.readAt).length+" POR LER"}>{d.items.some(n=>!n.readAt)&&<Submit title="Marcar lidas" run={()=>change("/streamer/notifications/read")}/>}</SectionHead>{d.items.length?d.items.map(n=><article className="cloud-notification" data-unread={!n.readAt} key={n.id}><span className="cloud-tool-icon"><Bell size={19}/></span><div><b>{n.title}</b><p>{n.body}</p><small>{date(n.createdAt)} · {hour(n.createdAt)}</small></div>{!n.readAt&&<i/>}</article>):<Empty>Sem avisos novos. Estás em dia.</Empty>}</>}</Data></section>
  <section className="cloud-list-card"><SectionHead title="O que te avisa" meta="PREFERÊNCIAS"/><Data<Record<string,string[]>> path="/streamer/notification-preferences">{prefs=><Submit title="Guardar preferências" run={f=>change("/streamer/notification-preferences",Object.fromEntries(Object.keys(prefs).map(k=>[k,free&&["withdrawal_paid","withdrawal_rejected","refund"].includes(k)?prefs[k]:["email","sms","push","whatsapp"].filter(c=>f.has(k+"_"+c))])),"PUT")}>{Object.entries(prefs).filter(([k])=>!free||!["withdrawal_paid","withdrawal_rejected","refund"].includes(k)).map(([k,channels])=><div className="cloud-pref" key={k}><b>{({new_message:"Mensagens novas",security:"Segurança",report_reviewed:"Moderação",kyc_decided:"Identidade",withdrawal_paid:"Levantamentos",withdrawal_rejected:"Levantamento recusado",refund:"Reembolso"} as Record<string,string>)[k]??k}</b><div className="cloud-channel-list">{["push","email","sms","whatsapp"].map(c=><label key={c}><input type="checkbox" name={k+"_"+c} defaultChecked={channels.includes(c)}/>{({push:"App",email:"Email",sms:"SMS",whatsapp:"WhatsApp"} as Record<string,string>)[c]}</label>)}</div></div>)}</Submit>}</Data></section></div>
 </Panel>;
}

export function Help() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 const [subject,setSubject]=useState(""),[category,setCategory]=useState("other");
 return <Panel title="Ajuda" sub="Resolve os problemas ou fala diretamente com a equipa."><div className="cloud-dashboard-grid"><section className="cloud-list-card"><SectionHead title="O que se passa?" meta="AJUDA RÁPIDA"/>{[["O alerta não toca","other"],["Mensagem ofensiva","report"],["Dificuldade com a conta","account"],...(!free?[["Pagamento","payment"],["Reembolso","refund"]]:[])].map(([label,k])=><button key={label} className="cloud-quick-card" type="button" onClick={()=>{setSubject(label!);setCategory(k!);}}><span className="cloud-tool-icon"><MessageSquare/></span><div><b>{label}</b><small>Selecionar assunto</small></div><ChevronDown size={17}/></button>)}<Link to="/painel/widgets/ajuda" className="btn">Ver guias de ligação</Link><h3>Escrever à equipa</h3><Submit title="Enviar pedido" run={f=>change("/support/tickets",{subject:f.get("subject"),category,body:f.get("body")})}><Field label="Assunto"><input required name="subject" value={subject} onChange={e=>setSubject(e.target.value)}/></Field><Field label="O que aconteceu?"><textarea name="body" required minLength={5} maxLength={4000}/></Field></Submit></section>
 <section className="cloud-list-card"><SectionHead title="Os teus pedidos" meta="CONVERSAS"/><Data<Items<z.infer<typeof TicketView>>> path="/support/tickets">{d=>d.items.length?d.items.map(t=><details key={t.id} className="cloud-disclosure"><summary><span><b>{t.subject}</b><small className="hint"> · {date(t.updatedAt)}</small></span><Tag tone={t.status==="closed"?"ok":"pend"}>{displayStatus(t.status)}</Tag></summary><div className="cloud-disclosure-body"><Conversation path={"/support/tickets/"+t.id}/></div></details>):<Empty>Nenhum pedido aberto.</Empty>}</Data></section></div></Panel>;
}

export function Pricing() {
  const free = !!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  return (
    <Panel title={free?"Mensagens e filtros":"Preços e filtros"}>
      {free && <section className="cloud-list-card"><SectionHead title="Formatos de mensagem" meta="FASE GRATUITA"/><Data<PricingConfig> path="/streamer/pricing">{p=><Submit title="Guardar formatos" run={f=>change("/streamer/pricing",{...p,textEnabled:f.has("text"),audioEnabled:f.has("audio"),premiumEnabled:f.has("premium"),effectsEnabled:f.has("effects"),priorityEnabled:f.has("priority")},"PUT")}><Switch name="text" label="Texto" checked={p.textEnabled} description="Texto lido por voz na transmissão."/><Switch name="audio" label="Áudio gravado" checked={p.audioEnabled} description="O espectador grava a sua própria voz."/><Switch name="premium" label="Vozes adicionais" checked={p.premiumEnabled}/><Switch name="effects" label="Efeitos sonoros" checked={p.effectsEnabled}/><Switch name="priority" label="Prioridade na fila" checked={p.priorityEnabled}/></Submit>}</Data></section>}
      {!free && <Data<PricingConfig> path="/streamer/pricing">
        {(p) => (
          <section className="card">
            <Submit
              title="Guardar preços"
              run={(f) =>
                change(
                  "/streamer/pricing",
                  {
                    ...p,
                    textTiers: p.textTiers.map((t) => ({
                      ...t,
                      price: Number(f.get("t" + t.maxChars)),
                    })),
                    audioTiers: p.audioTiers.map((t) => ({
                      ...t,
                      price: Number(f.get("a" + t.seconds)),
                    })),
                    priorityPrice: Number(f.get("priority")),
                    effectPrice: Number(f.get("effect")),
                    premiumVoicePrice: Number(f.get("premium")),
                  },
                  "PUT",
                )
              }
            >
              {p.textTiers.map((t) => (
                <Input
                  key={t.maxChars}
                  name={"t" + t.maxChars}
                  label={"Texto até " + t.maxChars + " caracteres · Kz"}
                  value={t.price}
                  type="number"
                />
              ))}
              {p.audioTiers.map((t) => (
                <Input
                  key={t.seconds}
                  name={"a" + t.seconds}
                  label={"Áudio até " + t.seconds + " segundos · Kz"}
                  value={t.price}
                  type="number"
                />
              ))}
              <Input
                name="priority"
                label="Prioridade · Kz"
                value={p.priorityPrice}
                type="number"
              />
              <Input
                name="effect"
                label="Efeito · Kz"
                value={p.effectPrice}
                type="number"
              />
              <Input
                name="premium"
                label="Voz premium · Kz"
                value={p.premiumVoicePrice}
                type="number"
              />
            </Submit>
          </section>
        )}
      </Data>
      }
      <section className="cloud-list-card"><SectionHead title="Filtros de conteúdo" meta="PROTEÇÃO DA LIVE"/><p>Links, números de telefone, e-mails e códigos QR são filtrados automaticamente.</p><Data<{ blockedWords: string[] }> path="/streamer/filters">
        {(d) => (
          <Submit
            title="Guardar filtro"
            run={(f) =>
              change(
                "/streamer/filters",
                {
                  blockedWords: String(f.get("words"))
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
                },
                "PUT",
              )
            }
          >
            <Field label="Palavras bloqueadas, separadas por vírgulas">
              <textarea
                name="words"
                defaultValue={d.blockedWords?.join(", ")}
              />
            </Field>
          </Submit>
        )}
      </Data></section>
      <section className="cloud-list-card"><SectionHead title="Remetentes bloqueados" meta="MODERAÇÃO"/><Submit title="Bloquear número" run={f=>change("/streamer/blocked-donors",{phone:f.get("phone"),reason:f.get("reason")})}><Input name="phone" type="tel" label="Telemóvel"/><Input name="reason" label="Motivo" required={false}/></Submit><Data<Items<z.infer<typeof BlockedDonorView>>> path="/streamer/blocked-donors">{d=>d.items.length?d.items.map(x=><div className="cloud-notification" key={x.id}><div><b>{x.phone??"Dispositivo bloqueado"}</b><p>{x.reason}</p></div><Submit title="Desbloquear" run={()=>api("/streamer/blocked-donors/"+x.id,{method:"DELETE"})}/></div>):<Empty>Nenhum remetente bloqueado.</Empty>}</Data></section>
    </Panel>
  );
}
export function Account() {
 const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
 return <Panel title="Conta e segurança" sub="Os teus dados e a proteção da identidade.">
  <Data<Me> path="/me">{m=><div className="cloud-dashboard-grid"><section className="cloud-list-card"><div className="cloud-member"><span className="cloud-member-avatar">{m.displayName.slice(0,2).toUpperCase()}</span><div><h2>{m.displayName}</h2><small>{m.email} · {m.phone}</small></div></div><MuthIdentityButton intent="link"/><Submit title="Guardar nome" run={f=>change("/me",{displayName:f.get("name")},"PATCH")}><Input name="name" label="Nome" value={m.displayName}/></Submit>{!free&&<Link to="/verificacao">Verificação de identidade</Link>}
   <details className="cloud-disclosure"><summary>Palavra-passe <ShieldCheck size={16}/></summary><div className="cloud-disclosure-body"><Submit title="Alterar palavra-passe" run={f=>{if(f.get("newPassword")!==f.get("repeat"))throw Error("As palavras-passe não coincidem.");return change("/me/password",{currentPassword:f.get("currentPassword"),newPassword:f.get("newPassword")});}}><Input name="currentPassword" label="Atual" type="password"/><Input name="newPassword" label="Nova" type="password"/><Input name="repeat" label="Repetir nova" type="password"/></Submit></div></details>
   </section><section className="cloud-list-card"><SectionHead title="Segurança da conta" meta="PROTEÇÃO"/><div className="cloud-quick-card"><span className="cloud-tool-icon"><ShieldCheck/></span><div><b>Autenticação em dois passos</b><small>{m.twoFactor?"Ativa":"Por configurar"}</small></div><Tag tone={m.twoFactor?"ok":"pend"}>{m.twoFactor?"Ativa":"Inativa"}</Tag></div>{!m.twoFactor?<><Submit title="Enviar código SMS" run={()=>change("/me/2fa/sms/send",{purpose:"enable"})}/><Submit title="Ativar 2FA por SMS" run={f=>change("/me/2fa/enable",{method:"sms",code:f.get("code")})}><Input name="code" label="Código de segurança"/></Submit></>:<details className="cloud-disclosure"><summary>Desativar autenticação em dois passos</summary><div className="cloud-disclosure-body"><Submit title="Desativar" run={f=>change("/me/2fa/disable",{password:f.get("password"),code:f.get("code")})}><Input name="password" label="Palavra-passe" type="password"/><Input name="code" label="Código de segurança"/></Submit></div></details>}
   <SectionHead title="Sessões ativas" meta="APARELHOS"/><Data<Items<z.infer<typeof SessionView>>> path="/me/sessions">{d=>d.items.map(x=><div className="cloud-notification" key={x.id}><span className="cloud-tool-icon"><UserRound/></span><div><b>{x.userAgent?.slice(0,70)??"Sessão"}</b><small>{date(x.lastUsedAt)} · {hour(x.lastUsedAt)}</small></div>{x.current?<Tag tone="ok">Esta</Tag>:<Submit title="Terminar" run={()=>api("/me/sessions/"+x.id,{method:"DELETE"})}/>}</div>)}</Data><Link to="/painel/ajuda" className="btn">Contactar o suporte</Link></section></div>}</Data>
 </Panel>;
}

export function Kyc() {
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  if(free)return <StepsLayout title="A tua identidade." text="A fase gratuita não requer dados bancários."><div className="card stack"><h2>Identidade MUTH</h2><p>Associa a tua conta através da ligação de identidade segura, quando disponível.</p><MuthIdentityButton intent="link"/><Link to="/painel/conta">Voltar à conta</Link></div></StepsLayout>;
  return (
    <StepsLayout
      step={4}
      title="Verifica a identidade."
      text="Envia os dados do titular da conta para poderes levantar."
    >
      <Data<z.infer<typeof KycView>> path="/streamer/kyc">
        {(k) => (
          <>
            <Tag>{k.status}</Tag>
            {k.reason && <p>{k.reason}</p>}
            {!["pending", "approved"].includes(k.status) && (
              <Submit
                title="Enviar documentos"
                run={(f) => api("/streamer/kyc", { method: "POST", body: f })}
              >
                {[
                  ["fullName", "Nome completo"],
                  ["birthDate", "Data de nascimento"],
                  ["biNumber", "Número do BI"],
                  ["nif", "NIF"],
                  ["address", "Morada"],
                  ["iban", "IBAN"],
                  ["bankName", "Banco"],
                ].map(([n, l]) => (
                  <Input
                    key={n}
                    name={n!}
                    label={l!}
                    type={n === "birthDate" ? "date" : "text"}
                  />
                ))}
                {[
                  ["bi_front", "Frente do BI"],
                  ["bi_back", "Verso do BI"],
                  ["selfie", "Fotografia do titular"],
                  ["bank_proof", "Comprovativo bancário"],
                ].map(([n, l]) => (
                  <Input key={n} name={n!} label={l!} type="file" />
                ))}
              </Submit>
            )}
            <Link to="/painel">Voltar ao painel</Link>
          </>
        )}
      </Data>
    </StepsLayout>
  );
}
export function PlayerSetup() {
  const volume = useAction<FormData>(f=>change("/streamer/playback",{volume:Number(f.get("volume"))},"PUT"));
  const outputs = useResource<z.infer<typeof WidgetsResponse>>("/streamer/widgets",5000);
  const player = outputs.data?.widgets.find(w=>w.kind==="player");
  const test = useAction(async()=>{
    const res = await change<{sent:boolean}>("/widgets/test");
    if(!res.sent) throw Error("Abre a saída de som escolhida antes de testar.");
  });
  return <>
    <Topbar title="Player" sub="Para lives sem widget ou para tocar numa coluna">
      {player && <a className="btn" href={player.url}>Abrir Player</a>}
      <button className="btn" disabled={test.isPending} onClick={()=>test.mutate()}>Testar som</button>
    </Topbar>
    <main className="page"><Feedback error={test.error ?? outputs.error}/>
    <Data<QueueSnapshot> path="/streamer/queue" interval={5000}>{q=><div className="split">
      <section className="card verde pad-l stack" style={{gap:16,minHeight:360}}>
        <div className="row between"><span className="eyebrow">A tocar agora</span><Tag tone={q.outputs.connected?"ok":"pend"}>{q.outputs.connected?"Ligado":"À espera de ligação"}</Tag></div>
        <p style={{fontSize:"clamp(24px,4vw,36px)",lineHeight:1.2}}>{q.nowPlaying?.text ?? (q.nowPlaying?"Mensagem de voz":"À espera da próxima mensagem")}</p>
        {q.nowPlaying && <b>{q.nowPlaying.donorName} · {valueText(q.nowPlaying.amount)}</b>}
        <div className="row" aria-hidden="true" style={{height:64,gap:4,alignItems:"center"}}>{Array.from({length:36},(_,i)=><i key={i} style={{flex:1,background:"var(--sinal)",height:q.nowPlaying?(25+(i*47)%75)+"%":3}}/>)}</div>
        <label>Volume · {q.volume}% <input aria-label="Volume do Player" key={q.volume} type="range" min="0" max="100" name="volume" form="player-volume" defaultValue={q.volume}/></label>
        <form id="player-volume" onSubmit={e=>{e.preventDefault();volume.mutate(new FormData(e.currentTarget))}}><button className="btn ghost-light">Guardar volume</button></form>
        <Feedback error={volume.error}/>
      </section>
      <div className="stack"><section className="card pad-l"><h2>Saídas</h2>
      <p>Player · {q.outputs.player} ligado(s)</p><p>Overlay · {q.outputs.overlay} ligado(s)</p>
      <Submit title={q.outputs.outputMode==="audio_only"?"Usar novamente o overlay":"Usar o Player como saída de som"} run={()=>change("/streamer/playback",{outputMode:q.outputs.outputMode==="audio_only"?"overlay":"audio_only"},"PUT")}/>
      </section><section className="card pad-l"><h2>A seguir</h2>{q.queued.length?q.queued.slice(0,3).map(m=><p className="row between" key={m.id}>{m.donorName}<b>{valueText(m.amount)}</b></p>):<Empty>Sem mensagens na fila.</Empty>}</section></div>
    </div>}</Data></main></>;
}

export function WidgetHelp() {
 const programs=[
 ["OBS e Streamlabs","Fonte de navegador","Adiciona uma fonte de navegador e cola o link privado do widget."],
 ["TikTok LIVE Studio","Fonte de link","Adiciona o link do alerta como fonte de ligação e mantém a cena ativa."],
 ["PRISM e CameraFi","Uma camada","Usa o widget combinado quando o programa aceita apenas uma camada web."],
 ["Só o telemóvel","Player","Abre o Player num dispositivo ligado a uma coluna e ativa o som."]
 ];
 const [selected,setSelected]=useState(0);
 return <Panel title="Guias de ligação" sub="Escolhe o programa que usas e testa o som antes da live.">
  <div className="cloud-dashboard-grid"><section className="cloud-list-card"><SectionHead title="O teu programa" meta="CONFIGURAR TRANSMISSÃO"/>{programs.map(([name,detail],i)=><button className="cloud-quick-card" key={name} data-selected={selected===i} type="button" onClick={()=>setSelected(i)}><span className="cloud-tool-icon">{i===3?<Headphones/>:<Radio/>}</span><div><b>{name}</b><small>{detail}</small></div>{selected===i&&<CheckCircle2 size={18}/>}</button>)}</section><section className="cloud-list-card"><SectionHead title={programs[selected]![0]!} meta="PASSO A PASSO"/><ol className="cloud-guide-steps"><li>{programs[selected]![2]}</li><li>{selected===3?"Confirma que o áudio do dispositivo está ativo.":"Confirma que a fonte está visível e a cena ativa."}</li><li>Envia um alerta de teste para confirmar a ligação.</li></ol><Data<WidgetSummary[]> path="/widgets" interval={5000}>{items=><p className="hint">{items.find(w=>w.id==="w1")?.openCount??0} fontes de alerta ligadas.</p>}</Data><Submit title="Enviar alerta de teste" run={async()=>{const r=await change<{sent:boolean}>("/widgets/test");if(!r.sent)throw Error("Nenhuma saída ligada para receber o alerta.");}}/><Link to={selected===3?"/painel/player":"/painel/widgets"} className="btn verde">Abrir {selected===3?"Player":"widgets"} <ArrowUpRight size={16}/></Link></section></div>
 </Panel>;
}

export function Conversation({ path }: { path: string }) {
  return (
    <Data<z.infer<typeof TicketView>> path={path}>
      {(t) => (
        <>
          {t.messages?.map((m) => (
            <article className="cloud-chat-bubble" data-user={m.authorType==="user"} key={m.id}><b>{m.authorType==="user"?"Utente":"Equipa Fedha"}</b><p>{m.body}</p><small>{hour(m.createdAt)}</small></article>
          ))}
          <Submit
            title="Enviar resposta"
            run={(f) => change(path + "/messages", { body: f.get("body") })}
          >
            <Input name="body" label="Resposta" />
          </Submit>
        </>
      )}
    </Data>
  );
}
