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
import { Clipboard, ArrowUpRight, Radio } from "lucide-react";
import { Topbar, StepsLayout } from "../../layouts";
import { Field, Stat, Talao, Tag, Modal, RouteButton } from "../../shared/ui";
import { api, dashboardSocket, download } from "../../shared/api/client";
import {
  change,
  Feedback,
  useAction,
  useResource,
} from "../../shared/api/resource";
import { kz } from "../../shared/lib/format";
import { MuthIdentityButton } from "../auth/MuthIdentity";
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
      <main className="page">{children}</main>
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
      <Feedback error={q.error} pending={q.isPending} />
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
      {task.isSuccess && <small role="status">Concluído.</small>}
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
function Empty({ children }: { children: ReactNode }) {
  return <p className="empty-note">{children}</p>;
}
const date = (s: string) =>
  new Date(s).toLocaleDateString("pt-PT", {
    timeZone: "Africa/Luanda",
    day: "2-digit",
    month: "2-digit",
  });
export function Dashboard() {
  const free = !!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  const me = useRouteLoaderData("streamer") as Me;
  return (
    <Panel
      title={"Olá, " + me.displayName.split(" ")[0]}
      sub={
        new Date().toLocaleDateString("pt-PT", {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: "Africa/Luanda",
        }) + " · hora de Luanda"
      }
    >
      <div className="public-link">
        <Link to={"/" + me.streamer!.handle}>
          fedha.live/{me.streamer!.handle} <ArrowUpRight size={14} />
        </Link>
        <Copy value={location.origin + "/" + me.streamer!.handle} />
      </div>
      <Data<z.infer<typeof DashboardView>>
        path="/streamer/dashboard"
        interval={15000}
      >
        {(d) => (
          <>
            <div className="m-only fedha-mobile-shortcuts">
              <div className="m-grid">
                <Link className="card verde" to="/painel/fila"><span className="eyebrow">Ao vivo</span><b className="big">Fila de mensagens</b></Link>
                <Link className="card" to="/painel/widgets"><span className="eyebrow">Transmissão</span><b className="big">Widgets e overlay</b></Link>
                <Link className="card" to="/painel/player"><span className="eyebrow">Escutar</span><b className="big">Abrir Player</b></Link>
                <Link className="card" to="/painel/historico"><span className="eyebrow">Atividade</span><b className="big">Histórico</b></Link>
              </div>
            </div>
            {free && <section className="card free-activity"><span className="eyebrow">Atividade · fase gratuita</span><h2>{d.messages.today}</h2><p>Mensagens recebidas hoje · {d.messages.month} este mês</p><Link to="/painel/fila">Abrir a fila ↗</Link></section>}
            {!free && <div className="revenue-grid">
              <section className="chart-card">
                <span className="eyebrow">Hoje · líquido</span>
                <h2>{kz(d.revenue.today)}</h2>
                <p>{d.messages.today} {d.messages.today === 1 ? "mensagem" : "mensagens"}</p>
                <div
                  className="revenue-chart"
                  aria-label="Receita líquida nos últimos 14 dias"
                >
                  {d.chart.map((b) => (
                    <div key={b.day} title={b.day + " · " + kz(b.net)}>
                      <i
                        style={{
                          height:
                            Math.max(
                              2,
                              (b.net /
                                Math.max(1, ...d.chart.map((x) => x.net))) *
                                100,
                            ) + "%",
                        }}
                      />
                      <small>{b.day.slice(-2)}</small>
                    </div>
                  ))}
                </div>
                <span className="eyebrow">Últimos {d.chart.length} dias</span>
              </section>
              <div className="stack">
                <Stat
                  label="Disponível"
                  value={d.balances.available}
                  tone="verde"
                >
                  <Link to="/painel/carteira">Abrir carteira ↗</Link>
                </Stat>
                <Stat
                  label="Pendente"
                  value={d.balances.pending}
                  sub={
                    d.balances.nextReleaseAt
                      ? "Liberta " + date(d.balances.nextReleaseAt)
                      : "Sem libertações agendadas"
                  }
                />
              </div>
            </div>
            }<div className="grid g2">
              <section className="card">
                <Radio />
                <h2>Saídas para a live</h2>
                <p>Overlay · {d.outputs.overlay ? "ligado" : "desligado"}</p>
                <p>Player · {d.outputs.player ? "ligado" : "desligado"}</p>
                <Link to="/painel/widgets">Gerir widgets ↗</Link>
              </section>
              <section className="card">
                <h2>Avisos</h2>
                {d.alerts.length ? (
                  d.alerts.map((a) => <p key={a.kind}>{a.message}</p>)
                ) : (
                  <Empty>Estás em dia.</Empty>
                )}
              </section>
            </div>
            <h2>Últimas mensagens</h2>
            {d.latest.length ? (
              d.latest.map((m) => (
                <Talao
                  key={m.id}
                  name={m.donorName}
                  value={m.amount === 0 ? "Grátis" : m.amount}
                  text={m.text ?? "Áudio gravado"}
                />
              ))
            ) : (
              <Empty>A primeira mensagem aparece aqui.</Empty>
            )}
          </>
        )}
      </Data>
    </Panel>
  );
}
export function Queue() {
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  const q = useResource<QueueSnapshot>("/streamer/queue", 15000);
  useEffect(
    () =>
      dashboardSocket((type) => {
        if (type === "queue.snapshot" || type === "outputs.status")
          void q.refetch();
      }),
    [q.refetch],
  );
  return (
    <Panel title="Fila ao vivo">
      <Feedback error={q.error} pending={q.isPending} />
      {q.data && (
        <>
          <div className="grid g2">
            <Stat label="Na fila" value={String(q.data.stats.queued)} />
            <Stat label={free?"Espera média (s)":"Total na live"} value={free?String(q.data.stats.avgWaitSeconds):q.data.stats.liveTotal} />
          </div>
          <h2>A tocar agora</h2>
          {q.data.nowPlaying ? (
            <Talao
              name={q.data.nowPlaying.donorName}
              value={q.data.nowPlaying.amount===0?"Grátis":q.data.nowPlaying.amount}
              text={q.data.nowPlaying.text}
            />
          ) : (
            <Empty>Ainda está tudo calmo.</Empty>
          )}
          <h2>A seguir</h2>
          {q.data.queued.map((m) => (
            <Talao key={m.id} name={m.donorName} value={m.amount === 0 ? "Grátis" : m.amount} text={m.text}>
              <details>
                <summary>Gerir mensagem</summary>
                <Submit
                  title="Bloquear remetente"
                  run={() =>
                    change("/streamer/queue/" + m.id + "/block-sender")
                  }
                />
                <Submit
                  title="Denunciar"
                  run={(f) =>
                    change("/streamer/queue/" + m.id + "/report", {
                      reason: f.get("reason"),
                    })
                  }
                >
                  <Input name="reason" label="Motivo" />
                </Submit>
              </details>
            </Talao>
          ))}
        </>
      )}
    </Panel>
  );
}
export function History() {
  const [term, setTerm] = useState("");
  return (
    <Panel title="Histórico">
      <Submit
        title="Exportar histórico CSV"
        run={() => download("/streamer/messages/export.csv", "mensagens.csv")}
      />
      <Field label="Procurar mensagem">
        <input value={term} onChange={(e) => setTerm(e.target.value)} />
      </Field>
      <Data<Items<z.infer<typeof HistoryItem>>>
        path={"/streamer/messages?q=" + encodeURIComponent(term)}
      >
        {(d) =>
          d.items.length ? (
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
          )
        }
      </Data>
    </Panel>
  );
}
export function Goals() {
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  return (
    <Panel title="Metas">
      <section className="card">
        <h2>Nova meta</h2>
        <Submit
          title="Criar meta"
          run={(f) =>
            change("/streamer/goals", {
              title: f.get("title"),
              target: Number(f.get("target")),
            })
          }
        >
          <Input name="title" label="Título" />
          <Input name="target" label={free?"Número de mensagens":"Objectivo em Kz"} type="number" />
        </Submit>
      </section>
      <Data<Items<z.infer<typeof GoalView>>> path="/streamer/goals">
        {(d) =>
          d.items.length ? (
            d.items.map((g) => (
              <section className="card" key={g.id}>
                <h2>{g.title}</h2>
                <progress value={g.current} max={g.target} />
                <p>
                  {g.unit==="messages"?g.current+" / "+g.target+" mensagens":kz(g.current)+" / "+kz(g.target)}
                </p>
                {g.status === "active" && (
                  <Submit
                    title="Encerrar meta"
                    run={() => change("/streamer/goals/" + g.id + "/close")}
                  />
                )}
              </section>
            ))
          ) : (
            <Empty>Ainda não criaste uma meta.</Empty>
          )
        }
      </Data>
    </Panel>
  );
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
  return (
    <Panel title="Página pública">
      <Data<StreamerProfile> path="/streamer/profile">
        {(s) => (
          <section className="card">
            <Link to={"/" + s.handle}>Ver a minha página ↗</Link>
            <Submit
              title="Guardar página"
              run={(f) =>
                change(
                  "/streamer/profile",
                  {
                    displayName: f.get("name"),
                    bio: f.get("bio"),
                    thankYouMessage: f.get("thanks"),
                    acceptingMessages: f.has("accept"),
                    offlineBehavior: f.get("offline"),
                  },
                  "PATCH",
                )
              }
            >
              <Input name="name" label="Nome público" value={s.displayName} />
              <Field label="Biografia">
                <textarea name="bio" maxLength={300} defaultValue={s.bio} />
              </Field>
              <Input
                name="thanks"
                label="Mensagem de agradecimento"
                value={s.thankYouMessage}
                required={false}
              />
              <label>
                <input
                  type="checkbox"
                  name="accept"
                  defaultChecked={s.acceptingMessages}
                />{" "}
                Aceitar mensagens
              </label>
              <Field label="Quando estou offline">
                <select name="offline" defaultValue={s.offlineBehavior}>
                  <option value="queue">Guardar na fila</option>
                  <option value="block">Pausar pagamentos</option>
                </select>
              </Field>
            </Submit>
            <Submit
              title={s.isLive ? "Terminar live" : "Iniciar live"}
              run={() => change("/streamer/live", { isLive: !s.isLive }, "PUT")}
            />
          </section>
        )}
      </Data>
    </Panel>
  );
}
export function Widgets() {
  const { id } = useParams();
  return (
    <Panel title="Widgets">
      <Data<WidgetSummary[]> path="/widgets" interval={5000}>
        {(items) => {
          const filtered = id ? items.filter((w) => w.id === id) : items;
          return (
            <>
              {!id && (
                <Submit
                  title="Enviar alerta de teste"
                  run={async () => { const r=await change<{sent:boolean}>("/widgets/test"); if(!r.sent) throw Error("Nenhuma saída ligada para receber o alerta."); }}
                />
              )}
              <div className={id ? "stack" : "grid g2"}>
                {filtered.map((w) => {
                  const def = WIDGETS.find((x) => x.id === w.id)!;
                  return (
                    <section className="widget-sheet" key={w.id}>
                      <span className="eyebrow">
                        {w.id.toUpperCase()} · {w.conn}
                      </span>
                      <h2>{def.name}</h2>
                      <iframe
                        title={"Pré-visualização " + def.name}
                        src={
                          "/o/demo?demo=1&c=c3&dest=youtube&w=" +
                          def.n +
                          "&theme=" +
                          w.config.theme
                        }
                        loading="lazy"
                      />
                      {w.openCount > 1 && <p role="status">Aberto em {w.openCount} saídas. Para ouvir na live, mantém apenas a fonte do programa de transmissão aberta.</p>}
                      <p>{w.blockedReason ?? def.desc}</p>
                      <div className="row">
                        <Copy value={w.url} />
                        {!id && (
                          <Link to={"/painel/widgets/" + w.id}>
                            Personalizar
                          </Link>
                        )}
                      </div>
                      {id && (
                        <Submit
                          title="Guardar widget"
                          run={(f) =>
                            change(
                              "/widgets/" + id,
                              {
                                theme: f.get("theme"),
                                enabled: f.has("enabled"),
                                accent: f.get("accent"),
                                showName: f.has("name"),
                                showValue: f.has("value"),
                              },
                              "PUT",
                            )
                          }
                        >
                          <Field label="Tema">
                            <select name="theme" defaultValue={w.config.theme}>
                              {["claro", "noite", "sinal"].map((t) => (
                                <option key={t}>{t}</option>
                              ))}
                            </select>
                          </Field>
                          <Input
                            name="accent"
                            type="color"
                            label="Cor de destaque"
                            value={w.config.accent}
                          />
                          {[
                            ["enabled", "Activar", w.config.enabled],
                            ["name", "Mostrar nome", w.config.showName],
                            ["value", "Mostrar valor", w.config.showValue],
                          ].map(([n, l, on]) => (
                            <label key={String(n)}>
                              <input
                                name={String(n)}
                                type="checkbox"
                                defaultChecked={Boolean(on)}
                              />{" "}
                              {l}
                            </label>
                          ))}
                        </Submit>
                      )}
                      {id && (
                        <details>
                          <summary>Substituir link privado</summary>
                          <p>
                            Depois de gerar outro link, actualiza a fonte no
                            programa de transmissão.
                          </p>
                          <Submit
                            title="Gerar novo link"
                            run={() => change("/widgets/" + id + "/token")}
                          />
                        </details>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          );
        }}
      </Data>
    </Panel>
  );
}
export function Assistants() {
  return (
    <Panel title="Assistentes">
      <section className="card">
        <Submit
          title="Convidar assistente"
          run={(f) => change("/streamer/assistants", Object.fromEntries(f))}
        >
          <Input name="name" label="Nome" />
          <Input name="contact" label="Contacto" />
        </Submit>
      </section>
      <Data<Items<z.infer<typeof AssistantView>>> path="/streamer/assistants">
        {(d) =>
          d.items.map((a) => (
            <section key={a.id} className="card">
              <h2>{a.name}</h2>
              <p>
                {a.contact} · {a.status}
              </p>
              {a.inviteUrl && <Copy value={a.inviteUrl} />}
              <Submit
                title="Remover acesso"
                run={() =>
                  api("/streamer/assistants/" + a.id, { method: "DELETE" })
                }
              />
            </section>
          ))
        }
      </Data>
    </Panel>
  );
}
export function Notifications() {
  return (
    <Panel title="Notificações">
      <Data<
        Items<z.infer<typeof NotificationView>>
      > path="/streamer/notifications">
        {(d) =>
          d.items.length ? (
            <>
              <Submit
                title="Marcar como lidas"
                run={() => change("/streamer/notifications/read")}
              />
              {d.items.map((n) => (
                <section key={n.id} className="card">
                  <h2>{n.title}</h2>
                  <p>{n.body}</p>
                </section>
              ))}
            </>
          ) : (
            <Empty>Sem notificações.</Empty>
          )
        }
      </Data>
    </Panel>
  );
}
export function Help() {
  return (
    <Panel title="Suporte">
      <section className="card">
        <Submit
          title="Abrir pedido"
          run={(f) =>
            change("/support/tickets", {
              ...Object.fromEntries(f),
              category: "other",
            })
          }
        >
          <Input name="subject" label="Assunto" />
          <Field label="Mensagem">
            <textarea name="body" required minLength={5} />
          </Field>
        </Submit>
      </section>
      <Data<Items<z.infer<typeof TicketView>>> path="/support/tickets">
        {(d) =>
          d.items.map((t) => (
            <section key={t.id} className="card">
              <h2>{t.subject}</h2>
              <p>{t.status}</p>
              <details>
                <summary>Conversa</summary>
                <Conversation path={"/support/tickets/" + t.id} />
              </details>
            </section>
          ))
        }
      </Data>
    </Panel>
  );
}
export function Pricing() {
  const free = !!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  return (
    <Panel title={free?"Mensagens e filtros":"Preços e filtros"}>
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
      <Data<{ blockedWords: string[] }> path="/streamer/filters">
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
      </Data>
    </Panel>
  );
}
export function Account() {
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  return (
    <Panel title="Conta">
      <Data<Me> path="/me">
        {(m) => (
          <section className="card">
            <p>
              {m.email} · {m.phone}
            </p>
            <Submit
              title="Actualizar nome"
              run={(f) =>
                change("/me", { displayName: f.get("name") }, "PATCH")
              }
            >
              <Input name="name" label="Nome" value={m.displayName} />
            </Submit>
            {!m.twoFactor && (
              <>
                <Submit
                  title="Enviar código para activar 2FA"
                  run={() => change("/me/2fa/sms/send", { purpose: "enable" })}
                />
                <Submit
                  title="Activar autenticação por SMS"
                  run={(f) =>
                    change("/me/2fa/enable", {
                      method: "sms",
                      code: f.get("code"),
                    })
                  }
                >
                  <Input name="code" label="Código de segurança" />
                </Submit>
              </>
            )}
            <MuthIdentityButton intent="link"/>
            {!free && <Link to="/verificacao">Verificar identidade</Link>}
          </section>
        )}
      </Data>
      <Link to="/painel/ajuda">Contactar o suporte</Link>
    </Panel>
  );
}
export function Kyc() {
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
        {q.nowPlaying && <b>{q.nowPlaying.donorName} · {kz(q.nowPlaying.amount)}</b>}
        <div className="row" aria-hidden="true" style={{height:64,gap:4,alignItems:"center"}}>{Array.from({length:36},(_,i)=><i key={i} style={{flex:1,background:"var(--sinal)",height:q.nowPlaying?(25+(i*47)%75)+"%":3}}/>)}</div>
        <label>Volume · {q.volume}% <input aria-label="Volume do Player" key={q.volume} type="range" min="0" max="100" name="volume" form="player-volume" defaultValue={q.volume}/></label>
        <form id="player-volume" onSubmit={e=>{e.preventDefault();volume.mutate(new FormData(e.currentTarget))}}><button className="btn ghost-light">Guardar volume</button></form>
        <Feedback error={volume.error}/>
      </section>
      <div className="stack"><section className="card pad-l"><h2>Saídas</h2>
      <p>Player · {q.outputs.player} ligado(s)</p><p>Overlay · {q.outputs.overlay} ligado(s)</p>
      <Submit title={q.outputs.outputMode==="audio_only"?"Usar novamente o overlay":"Usar o Player como saída de som"} run={()=>change("/streamer/playback",{outputMode:q.outputs.outputMode==="audio_only"?"overlay":"audio_only"},"PUT")}/>
      </section><section className="card pad-l"><h2>A seguir</h2>{q.queued.length?q.queued.slice(0,3).map(m=><p className="row between" key={m.id}>{m.donorName}<b>{kz(m.amount)}</b></p>):<Empty>Sem mensagens na fila.</Empty>}</section></div>
    </div>}</Data></main></>;
}

export function WidgetHelp() {
  return (
    <Panel title="O alerta não aparece">
      <section className="card">
        <h2>Confirma a fonte de navegador</h2>
        <p>
          Abre o URL do W1 como fonte de navegador no OBS ou no LIVE Studio e
          mantém a cena activa.
        </p>
        <Data<WidgetSummary[]> path="/widgets" interval={5000}>
          {(items) => (
            <p>
              {items.find((w) => w.id === "w1")?.openCount ?? 0} fontes de
              alerta ligadas.
            </p>
          )}
        </Data>
        <Submit
          title="Enviar alerta de teste"
          run={async () => { const r=await change<{sent:boolean}>("/widgets/test"); if(!r.sent) throw Error("Nenhuma saída ligada para receber o alerta."); }}
        />
        <Link to="/painel/widgets">Voltar aos widgets</Link>
      </section>
    </Panel>
  );
}

export function Conversation({ path }: { path: string }) {
  return (
    <Data<z.infer<typeof TicketView>> path={path}>
      {(t) => (
        <>
          {t.messages?.map((m) => (
            <p key={m.id}>
              <b>{m.authorType}</b> · {m.body}
            </p>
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
