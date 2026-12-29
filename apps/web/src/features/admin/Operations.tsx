import { api, download } from "../../shared/api/client";
import { useState } from "react";
import { Link, useLocation, useRouteLoaderData } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, CircleAlert, Filter, Inbox, Search, ShieldCheck, Users, AudioLines } from "lucide-react";
import "./admin-cloud.css";
import {
  Panel,
  Data,
  Submit,
  Input,
  Conversation,
} from "../streamer/Workspace";
import { ADMIN_PERMISSIONS, type Me, type PlatformInfo } from "@fedha/contracts";
import { change, Feedback, useResource } from "../../shared/api/resource";
import { Field } from "../../shared/ui";
import { kz } from "../../shared/lib/format";

const screens: Record<string, [string, string, string, string[]]> = {
  transacoes: [
    "Transações",
    "transactions",
    "items",
    ["id", "donorName", "streamer", "amount", "method", "orderStatus"],
  ],
  reembolsos: [
    "Reembolsos",
    "failures",
    "refunds",
    ["orderId", "amount", "reason", "status"],
  ],
  falhas: [
    "Falhas técnicas",
    "failures",
    "paymentErrors",
    ["orderId", "provider", "reason", "createdAt"],
  ],
  levantamentos: [
    "Levantamentos",
    "withdrawals",
    "items",
    ["id", "amount", "destinationLabel", "status"],
  ],
  streamers: [
    "Streamers",
    "streamers",
    "items",
    ["displayName", "handle", "status", "kycStatus"],
  ],
  verificacoes: [
    "Verificações",
    "kyc",
    "items",
    ["id", "streamer", "legalName", "status", "createdAt"],
  ],
  reconciliacao: [
    "Reconciliação",
    "reconciliation",
    "open",
    ["id", "provider", "type", "amount", "status"],
  ],
  antifraude: [
    "Antifraude",
    "fraud/alerts",
    "items",
    ["id", "kind", "severity", "status"],
  ],
  moderacao: [
    "Moderação",
    "moderation/reports",
    "items",
    ["orderId", "reason", "status"],
  ],
  suporte: [
    "Suporte",
    "support/tickets",
    "items",
    ["subject", "category", "priority", "status"],
  ],
  papeis: [
    "Equipa e permissões",
    "admins",
    "items",
    ["displayName", "email", "adminRole", "status"],
  ],
};
const labels: Record<string, string> = {
  id: "Código",
  orderId: "Pedido",
  donorName: "Espectador",
  streamer: "Streamer",
  amount: "Valor",
  method: "Método",
  orderStatus: "Estado",
  provider: "Fornecedor",
  createdAt: "Data",
  reason: "Motivo",
  destinationLabel: "Destino",
  status: "Estado",
  displayName: "Nome",
  handle: "Página",
  kycStatus: "Identidade",
  legalName: "Titular",
  type: "Tipo",
  kind: "Regra",
  severity: "Gravidade",
  subject: "Assunto",
  category: "Categoria",
  priority: "Prioridade",
  email: "Email",
  adminRole: "Papel",
  action: "Acção",
  targetId: "Recurso",
  actorId: "Operador",
  eventId: "Evento",
  error: "Erro",
};
type Row = Record<string, unknown>;

const statusNames: Record<string,string> = {active:"Ativo", suspended:"Suspenso", removed:"Removido", approved:"Aprovado", pending:"Pendente", correction_requested:"Correção pedida", rejected:"Rejeitado", queued:"Em fila", playing:"A tocar", played:"Reproduzido", failed:"Falhou", expired:"Expirou", awaiting_payment:"Aguarda pagamento", payment_failed:"Pagamento falhou", refund_pending:"A reembolsar", refunded:"Reembolsado", processing:"Em processamento", awaiting_claim:"Aguarda reclamação", confirmed:"Confirmado", open:"Aberto", in_progress:"Em análise", waiting_user:"Aguarda resposta", closed:"Fechado", upheld:"Confirmada", dismissed:"Arquivada", high:"Alta", normal:"Normal", low:"Baixa", operations:"Operações", finance:"Finanças", compliance:"Conformidade", super_admin:"Superadministrador"};
const statusKey = (r:Row) => String(r.status ?? r.orderStatus ?? "");
const badgeKeys = new Set(["status","orderStatus","kycStatus","paymentStatus","severity","priority","adminRole"]);
const tone = (x:string) => ["active","approved","played","confirmed","closed","upheld","paid","refunded"].includes(x)?"good":["failed","rejected","suspended","removed","high","payment_failed","expired"].includes(x)?"bad":["pending","open","queued","playing","in_progress","correction_requested","awaiting_payment","waiting_user","processing"].includes(x)?"wait":"neutral";
function Status({value}:{value:unknown}){const v=String(value??"");return <span className={"ad-badge "+tone(v)}><i/>{statusNames[v]??(v.replaceAll("_"," ")||"—")}</span>;}
const permissions:Record<string,[string,string?]>={transacoes:["transactions.read","transactions"],reembolsos:["transactions.read","transactions"],falhas:["transactions.read"],levantamentos:["withdrawals","withdrawals"],streamers:["streamers.read","streamers"],verificacoes:["kyc.read","kyc"],reconciliacao:["reconciliation","reconciliation"],antifraude:["fraud","fraud"],moderacao:["moderation","moderation"],suporte:["support","support"],papeis:["*"],configuracoes:["*"]};
const descriptions:Record<string,string>={transacoes:"Acompanha o percurso de cada mensagem, do envio à reprodução.",falhas:"Identifica os pedidos que não foram reproduzidos e investiga o histórico.",reembolsos:"Consulta a situação de cada reembolso.",levantamentos:"Revisão e acompanhamento dos levantamentos.",streamers:"Gere os canais, identidade e estado das contas.",verificacoes:"Analisa pedidos de confirmação de identidade.",reconciliacao:"Consulta divergências de liquidação.",antifraude:"Investiga padrões e alertas de segurança.",moderacao:"Revê denúncias e protege a comunidade.",suporte:"Pedidos de ajuda e conversas dos utilizadores.",papeis:"Equipa, acessos e histórico de auditoria.",configuracoes:"Parâmetros operacionais da plataforma."};
function Empty({filtered=false}:{filtered?:boolean}){return <div className="ad-empty"><Inbox size={29}/><h3>{filtered?"Nenhum resultado encontrado":"Ainda sem registos"}</h3><p>{filtered?"Ajusta a pesquisa ou retira os filtros.":"Os novos registos aparecem aqui quando estiverem disponíveis."}</p></div>;}
function Info({data,cols}:{data:Row;cols:string[]}){return <dl className="ad-info">{cols.filter(c=>data[c]!=null).map(c=><div key={c}><dt>{labels[c]??c}</dt><dd>{badgeKeys.has(c)?<Status value={data[c]}/>:cell(data,c)}</dd></div>)}</dl>;}

function cell(row: Row, key: string) {
  const v = row[key];
  if (v == null) return "—";
  if (key === "amount") return kz(Number(v));
  if (["createdAt","updatedAt","paidAt","playedAt","failedAt","startedAt","reviewedAt"].includes(key)) {
    const d = new Date(String(v)); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("pt-PT",{timeZone:"Africa/Luanda",dateStyle:"short",timeStyle:"short"});
  }
  if (["status","orderStatus","kycStatus","paymentStatus","severity","priority","adminRole"].includes(key)) return statusNames[String(v)] ?? String(v).replaceAll("_"," ");
  if (typeof v === "object")
    return String((v as Row).displayName ?? (v as Row).id ?? "—");
  return String(v);
}
function Table({
  rows,
  cols,
  select,
}: {
  rows: Row[];
  cols: string[];
  select?: (row: Row) => void;
}) {
  return !rows.length ? (
    <Empty/>
  ) : (
    <div className="ad-table data-table">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{labels[c] ?? c}</th>
            ))}
            {select && <th>Operação</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={String(r.id ?? i)}>
              {cols.map((c) => (
                <td key={c} data-label={labels[c]??c}>{badgeKeys.has(c)?<Status value={r[c]}/>:cell(r,c)}</td>
              ))}
              {select && (
                <td className="ad-row-action">
                  <button className="ad-open" onClick={() => select(r)}>
                    Ver detalhe <ArrowRight size={15}/>
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Decision({ screen, row, free }: { screen: string; row: Row; free:boolean }) {
  if(free && ["transacoes","reembolsos","levantamentos","reconciliacao","falhas"].includes(screen)) return null;
  if (["verificacoes","moderacao","antifraude"].includes(screen) && !["pending","open","correction_requested"].includes(statusKey(row))) return null;
  const base =
    "/admin/" + screens[screen]![1] + "/" + encodeURIComponent(String(row.id));
  if (screen === "suporte") return <Conversation path={base} />;
  if (screen === "reembolsos")
    return (
      <Submit
        title="Registar reembolso efectuado"
        run={(f) =>
          change("/admin/refunds/" + row.id + "/mark-paid", {
            providerRef: f.get("reference"),
          })
        }
      >
        <Input name="reference" label="Referência do comprovativo" />
      </Submit>
    );
  if (screen === "reconciliacao")
    return (
      <Submit
        title="Resolver divergência"
        run={(f) =>
          change("/admin/reconciliation/items/" + row.id + "/resolve", {
            resolution: f.get("reason"),
          })
        }
      >
        <Input name="reason" label="Justificação" />
      </Submit>
    );
  if (
    screen === "levantamentos" &&
    ["approved", "paying"].includes(String(row.status))
  )
    return (
      <Submit
        title="Registar pagamento"
        run={(f) => api(base + "/mark-paid", { method: "POST", body: f })}
      >
        <Input name="proof" type="file" label="Comprovativo" />
      </Submit>
    );
  if (screen === "antifraude")
    return (
      <Submit
        title="Concluir análise"
        run={(f) => change(base + "/resolve", { status: f.get("status") })}
      >
        <Field label="Decisão">
          <select name="status">
            <option value="dismissed">Descartar</option>
            <option value="confirmed">Confirmar ocorrência</option>
          </select>
        </Field>
      </Submit>
    );
  if (screen === "moderacao")
    return (
      <Submit
        title="Concluir revisão"
        run={(f) =>
          change(base + "/decide", {
            decision: f.get("decision"),
            resolution: f.get("reason"),
            suspendDonor: false,
          })
        }
      >
        <Field label="Decisão">
          <select name="decision">
            <option value="upheld">Confirmar denúncia</option>
            <option value="dismissed">Arquivar</option>
          </select>
        </Field>
        <Input name="reason" label="Fundamentação" />
      </Submit>
    );
  const options: Record<string, string[][]> = {
    transacoes: [["refund", "Pedir reembolso"]],
    levantamentos: [
      ["approve", "Aprovar"],
      ["reject", "Rejeitar"],
    ],
    verificacoes: [
      ["approve", "Aprovar"],
      ["request-correction", "Pedir correcção"],
      ["reject", "Rejeitar"],
    ],
    streamers:
      row.status === "active"
        ? [["suspend", "Suspender conta"]]
        : [["reactivate", "Reactivar conta"]],
  };
  if (!options[screen]) return null;
  return (
    <Submit
      title="Confirmar decisão"
      run={(f) =>
        change(base + "/" + f.get("action"), { reason: f.get("reason") })
      }
    >
      <Field label="Operação">
        <select required name="action" defaultValue="">
          <option disabled value="">
            Escolher operação
          </option>
          {options[screen]!.map(([k, l]) => (
            <option value={k} key={k}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Input name="reason" label="Motivo da decisão" />
    </Submit>
  );
}
function Settings({free}:{free:boolean}) {
  return (
    <Panel title="Configurações" sub={descriptions.configuracoes}><div className="ad-workspace">
      <Data<Record<string, number>> path="/admin/settings">
        {(d) => (
          <section className="ad-card"><h2>Limites de utilização</h2><p className="ad-muted">Os parâmetros guardados são aplicados pelo servidor.</p>
            <Submit
              title="Guardar parâmetros"
              run={(f) =>
                change(
                  "/admin/settings",
                  Object.fromEntries(Array.from(f, ([k, v]) => [k, Number(v)])),
                  "PUT",
                )
              }
            >
              {[
                ["donorDailyMaxMessages", "Mensagens por utilizador / dia"],
                ["maxCharsCeiling", "Limite de caracteres"],
                ["audioRetentionDays", "Retenção de áudio (dias)"],
                ...(!free ? [
                ["platformFeePercent", "Comissão (%)"],
                ["withdrawalMin", "Levantamento mínimo (Kz)"],
                ["withdrawalFee", "Taxa de levantamento (Kz)"],
                ["retentionHours", "Retenção (horas)"],
                ] : [])
              ].map(([k, l]) => (
                <Input
                  key={k}
                  name={k!}
                  label={l!}
                  type="number"
                  value={d[k!]}
                />
              ))}
            </Submit>
          </section>
        )}
      </Data></div>
    </Panel>
  );
}
export default function Operations() {
  const screen = useLocation().pathname.split("/")[2] ?? "";
  return <View key={screen} screen={screen} />;
}

type Overview = {gmv:{today:number;month:number};messages:{today:number;month:number};revenue:{month:number};pendingKyc:number;openFraudAlerts:number;activeStreamers:number;chart:{day:string;count:number;net:number;gross:number}[]};
function OverviewPanel({free,can}:{free:boolean;can:(p:string)=>boolean}){
  return <Panel title="Visão geral" sub="Centro de operações · actividade da plataforma"><div className="ad-workspace"><Data<Overview> path="/admin/overview">{d=>{
  const max=Math.max(1,...d.chart.map(x=>x.count));
  const metrics=[{label:free?"Mensagens hoje":"Volume hoje",v:free?String(d.messages.today):kz(d.gmv.today),Icon:AudioLines},
    {label:free?"Mensagens este mês":"Receita do mês",v:free?String(d.messages.month):kz(d.revenue.month),Icon:Inbox},
    {label:"Streamers activos (30 dias)",v:String(d.activeStreamers),Icon:Users},
    {label:"Identidades por verificar",v:String(d.pendingKyc),Icon:ShieldCheck},
    {label:"Alertas por analisar",v:String(d.openFraudAlerts),Icon:CircleAlert}];
  return <><div className="ad-overview-intro"><div><span className="ad-kicker">FEDHA LIVE / ADMIN</span><h2>O pulso da comunidade.</h2><p>Dados operacionais actualizados directamente pelo sistema.</p></div><span className="ad-mode">{free?"Lançamento gratuito":"Operações"}</span></div><div className="ad-metrics">{metrics.map(({label,v,Icon})=><article className="ad-metric" key={label}><Icon size={22}/><strong>{v}</strong><span>{label}</span></article>)}</div>
  <section className="ad-card ad-chart"><div className="ad-heading"><div><span className="ad-kicker">ÚLTIMOS 30 DIAS</span><h2>Mensagens registadas</h2></div><strong>{d.chart.reduce((n,x)=>n+x.count,0)}</strong></div><div className="ad-bars" aria-label="Mensagens nos últimos 30 dias">{d.chart.map(x=><div key={x.day} title={x.day+": "+x.count+" mensagens"}><i style={{height:Math.max(2,x.count/max*100)+"%"}}/></div>)}</div><div className="ad-chart-axis"><span>{d.chart[0]?.day??"—"}</span><span>{d.chart.at(-1)?.day??"—"}</span></div></section>
  <section className="ad-card"><h2>Áreas de trabalho</h2><div className="ad-links">{Object.keys(permissions).filter(k=>can(permissions[k]![0]) && !(free&&["reembolsos","reconciliacao","levantamentos"].includes(k))).map(k=><Link to={"/admin/"+k} key={k}><div><b>{free&&k==="transacoes"?"Mensagens":k==="configuracoes"?"Configurações":screens[k]?.[0]}</b><small>{descriptions[k]}</small></div><ArrowRight size={19}/></Link>)}</div></section></>;
  }}</Data></div></Panel>;
}
function TransactionDetail({row,free}:{row:Row;free:boolean}){
  return <Data<{order:Row;payments:Row[];refunds:Row[];audit:Row[];ledger:Row[];webhooks:Row[]}> path={"/admin/transactions/"+encodeURIComponent(String(row.id))}>{d=>{
    const events:[string,unknown][]=[["Pedido criado",d.order.createdAt],...(free?[]:[["Pagamento confirmado",d.order.paidAt] as [string,unknown]]),["Reprodução iniciada",d.order.startedAt],["Mensagem reproduzida",d.order.playedAt],["Falha técnica",d.order.failedAt]];
    return <><div className="ad-ticket"><div><span>Fedha LIVE · {free?"Mensagem":"Pedido"}</span><b>{free?"Envio":kz(Number(row.amount??0))}</b></div><Info data={{...row,...d.order}} cols={["id","donorName","kind","status","createdAt"]}/></div><h3>Cronologia</h3><ol className="ad-timeline">{events.filter(([,v])=>v!=null).map(([label,v])=><li key={label}><i/><div><b>{label}</b><span>{cell({createdAt:v},"createdAt")}</span></div></li>)}</ol>
    {d.order.statusReason!=null&&<p className="ad-note">{String(d.order.statusReason)}</p>}
    {!free&&d.payments.length>0&&<><h3>Pagamentos</h3><Table rows={d.payments} cols={["method","amount","status","createdAt"]}/></>}
    {d.audit.length>0&&<><h3>Histórico de operações</h3><Table rows={d.audit} cols={["action","createdAt"]}/></>}</>;
  }}</Data>;
}
function View({ screen }: { screen: string }) {
  const platform=useResource<PlatformInfo>("/public/platform");
  const free=platform.data?.freeLaunch===true;
  const me=useRouteLoaderData("admin") as Me;
  const perms=ADMIN_PERMISSIONS[me?.adminRole??"operations"]??[];
  const can=(p:string)=>perms.includes("*")||perms.includes(p)||(p.endsWith(".read")&&perms.includes(p.slice(0,-5)));
  const [filter,setFilter]=useState(""), [state,setState]=useState(""), [page,setPage]=useState(1), [row,setRow]=useState<Row|null>(null);
  if (!platform.data) return <Panel title="Administração"><Feedback pending={platform.isPending} error={platform.error}/></Panel>;
  if (!screen) return <OverviewPanel free={free} can={can}/>;
  if (!permissions[screen]||!can(permissions[screen]![0])) return <Panel title="Área reservada"><div className="ad-workspace"><div className="ad-card"><ShieldCheck/><h2>O teu papel não permite consultar esta área.</h2><Link to="/admin">Voltar à visão geral</Link></div></div></Panel>;
  if(free&&["reembolsos","levantamentos","reconciliacao"].includes(screen))return <Panel title="Área indisponível"><div className="ad-workspace"><div className="ad-card"><h2>Esta etapa do Fedha é gratuita.</h2><p>Não existem operações financeiras durante o lançamento gratuito.</p><Link to="/admin">Voltar à visão geral</Link></div></div></Panel>;
  if(screen==="configuracoes") return <Settings free={free}/>;
  const [originalTitle,originalEndpoint,originalList,originalCols]=screens[screen]!;
  const transaction=screen==="transacoes"||(screen==="falhas"&&free);
  const title=free&&screen==="transacoes"?"Mensagens":originalTitle;
  const endpoint=transaction?"transactions":originalEndpoint;
  const list=transaction?"items":originalList;
  const cols=transaction&&free?["id","donorName","streamer","orderStatus","createdAt"]:originalCols;
  const path="/admin/"+endpoint+(transaction?"?page="+page+"&pageSize=25"+(screen==="falhas"?"&status=failed":""):"");
  const canSelect=transaction||["levantamentos","verificacoes","streamers","moderacao","antifraude","suporte","reembolsos","reconciliacao"].includes(screen);
  return <Panel title={title} sub={descriptions[screen]}><div className="ad-workspace">
  {!row?<section className="ad-card"><div className="ad-heading"><div><span className="ad-kicker">CENTRO DE OPERAÇÕES</span><h2>{title}</h2></div><span className="ad-mode">{free?"Modo gratuito":"Admin"}</span></div>
    <Data<Record<string,unknown>> path={path}>{d=>{
    const all=(d[list]??[]) as Row[];
    const states=[...new Set(all.map(statusKey).filter(Boolean))];
    const filtered=all.filter(r=> (!state||statusKey(r)===state)&&cols.some(c=>cell(r,c).toLocaleLowerCase("pt").includes(filter.toLocaleLowerCase("pt"))));
    const total=typeof d.total==="number"?d.total:all.length;
    const pages=Math.max(1,Math.ceil(total/25));
    return <><div className="ad-toolbar"><label className="ad-search"><Search size={18}/><input aria-label="Pesquisar resultados" placeholder="Pesquisar nesta página…" value={filter} onChange={e=>setFilter(e.target.value)}/></label>{states.length>0&&<label className="ad-filter"><Filter size={16}/><select aria-label="Filtrar por estado" value={state} onChange={e=>setState(e.target.value)}><option value="">Todos os estados</option>{states.map(x=><option value={x} key={x}>{statusNames[x]??x}</option>)}</select></label>}</div><div className="ad-results"><span>{filtered.length} de {all.length} nesta página</span>{transaction&&<span>{total} no total</span>}</div>
    {!filtered.length?<Empty filtered={!!filter||!!state}/>:<Table rows={filtered} cols={cols} select={canSelect?setRow:undefined}/>}
    {transaction&&pages>1&&<div className="ad-pagination"><button disabled={page<=1} onClick={()=>{setPage(p=>p-1);setState("");setFilter("")}} aria-label="Página anterior"><ChevronLeft size={20}/></button><span>Página {page} de {pages}</span><button disabled={page>=pages} onClick={()=>{setPage(p=>p+1);setState("");setFilter("")}} aria-label="Página seguinte"><ChevronRight size={20}/></button></div>}</>;
    }}</Data></section>:<section className="ad-card ad-detail"><button className="ad-back" onClick={()=>setRow(null)}><ChevronLeft size={18}/> Voltar à lista</button><div className="ad-heading"><div><span className="ad-kicker">DETALHE</span><h2>{title}</h2><p className="ad-code">{String(row.id??row.orderId??"")}</p></div>{statusKey(row)&&<Status value={statusKey(row)}/>}</div>
      {transaction?<TransactionDetail row={row} free={free}/>:<Info data={row} cols={cols}/>}
      {screen==="verificacoes"&&<Data<{documents:string[]}> path={"/admin/kyc/"+encodeURIComponent(String(row.id))}>{k=><div className="ad-docs"><h3>Documentos submetidos</h3>{k.documents.map(field=><Submit key={field} title={"Consultar documento · "+field} run={()=>download("/admin/kyc/"+row.id+"/documents/"+encodeURIComponent(field),field)}/>)}</div>}</Data>}
      {screen==="moderacao"&&typeof row.order==="object"&&row.order!=null&&<div className="ad-note"><h3>Mensagem denunciada</h3><Info data={row.order as Row} cols={["id","donorName","kind","text"]}/></div>}
      {permissions[screen]?.[1]&&can(permissions[screen]![1]!)&&<div className="ad-decision"><Decision screen={screen} row={row} free={free}/></div>}
    </section>}
    {!row&&screen==="falhas"&&!free&&<Data<{webhookErrors:Row[]}> path="/admin/failures">{d=><section className="ad-card"><h2>Confirmações por processar</h2><Table rows={d.webhookErrors} cols={["provider","eventId","error","createdAt"]}/></section>}</Data>}
    {!row&&screen==="papeis"&&can("audit")&&<Data<{items:Row[]}> path="/admin/audit">{d=><section className="ad-card"><h2>Auditoria</h2><Table rows={d.items} cols={["action","actorId","targetId","createdAt"]}/></section>}</Data>}
    {!row&&screen==="reconciliacao"&&!free&&<section className="ad-card"><Submit title="Reconciliar dia" run={f=>change("/admin/reconciliation/run",{day:f.get("day")})}><Input name="day" type="date" label="Dia"/></Submit></section>}
  </div></Panel>;
}
