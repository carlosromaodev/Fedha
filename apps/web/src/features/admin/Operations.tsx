import { api, download } from "../../shared/api/client";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Panel,
  Data,
  Submit,
  Input,
  Conversation,
} from "../streamer/Workspace";
import type {PlatformInfo} from "@fedha/contracts";
import { change, useResource } from "../../shared/api/resource";
import { Stat, Field } from "../../shared/ui";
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
function cell(row: Row, key: string) {
  const v = row[key];
  if (v == null) return "—";
  if (key === "amount") return kz(Number(v));
  if (key === "createdAt")
    return new Date(String(v)).toLocaleDateString("pt-PT");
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
    <p className="empty-note">Sem registos.</p>
  ) : (
    <div className="data-table">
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
                <td key={c}>{cell(r, c)}</td>
              ))}
              {select && (
                <td>
                  <button className="btn sm" onClick={() => select(r)}>
                    Abrir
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
function Decision({ screen, row }: { screen: string; row: Row }) {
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
function Settings() {
  return (
    <Panel title="Configurações">
      <Data<Record<string, number>> path="/admin/settings">
        {(d) => (
          <section className="card">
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
                ["platformFeePercent", "Comissão (%)"],
                ["withdrawalMin", "Levantamento mínimo (Kz)"],
                ["withdrawalFee", "Taxa de levantamento (Kz)"],
                ["retentionHours", "Retenção (horas)"],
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
      </Data>
    </Panel>
  );
}
export default function Operations() {
  const screen = useLocation().pathname.split("/")[2] ?? "";
  return <View key={screen} screen={screen} />;
}
function View({ screen }: { screen: string }) {
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  const [filter, setFilter] = useState(""),
    [row, setRow] = useState<Row | null>(null);
  if (!screen)
    return (
      <Panel title="Visão geral">
        <Data<{
          gmv: { today: number; month: number };
          messages:{today:number;month:number};
          revenue: { month: number };
          pendingKyc: number;
          openFraudAlerts: number;
        }> path="/admin/overview">
          {(d) => (
            <div className="grid g2">
              <Stat label={free?"Mensagens hoje":"Volume hoje"} value={free?String(d.messages.today):d.gmv.today} />
              <Stat label={free?"Mensagens este mês":"Receita do mês"} value={free?String(d.messages.month):d.revenue.month} />
              <Stat
                label="Verificações pendentes"
                value={String(d.pendingKyc)}
              />
              <Stat
                label="Alertas por analisar"
                value={String(d.openFraudAlerts)}
              />
            </div>
          )}
        </Data>
      </Panel>
    );
  if (screen === "configuracoes") return <Settings />;
  const [title, endpoint, list, cols] = screens[screen]!;
  return (
    <Panel title={title}>
      <section className="card">
        <Field label="Procurar nos resultados">
          <input value={filter} onChange={(e) => setFilter(e.target.value)} />
        </Field>
        <Data<Record<string, Row[]>> path={"/admin/" + endpoint}>
          {(d) => (
            <Table
              cols={cols}
              rows={(d[list] ?? []).filter((r) =>
                cols.some((c) =>
                  cell(r, c).toLowerCase().includes(filter.toLowerCase()),
                ),
              )}
              select={
                [
                  "transacoes",
                  "levantamentos",
                  "verificacoes",
                  "streamers",
                  "moderacao",
                  "antifraude",
                  "suporte",
                  "reembolsos",
                  "reconciliacao",
                ].includes(screen)
                  ? setRow
                  : undefined
              }
            />
          )}
        </Data>
      </section>
      {row && (
        <section className="card">
          <button className="link" onClick={() => setRow(null)}>
            Fechar detalhe
          </button>
          <h2>
            {title} · {String(row.id)}
          </h2>
          {screen === "verificacoes" && (
            <Data<{ documents: string[] }> path={"/admin/kyc/" + row.id}>
              {(k) =>
                k.documents.map((field) => (
                  <Submit
                    key={field}
                    title={"Consultar documento · " + field}
                    run={() =>
                      download(
                        "/admin/kyc/" +
                          row.id +
                          "/documents/" +
                          encodeURIComponent(field),
                        field,
                      )
                    }
                  />
                ))
              }
            </Data>
          )}
          <Decision screen={screen} row={row} />
        </section>
      )}
      {screen === "falhas" && (
        <Data<{ webhookErrors: Row[] }> path="/admin/failures">
          {(d) => (
            <section className="card">
              <h2>Confirmações por processar</h2>
              <Table
                rows={d.webhookErrors}
                cols={["provider", "eventId", "error", "createdAt"]}
              />
            </section>
          )}
        </Data>
      )}
      {screen === "papeis" && (
        <Data<{ items: Row[] }> path="/admin/audit">
          {(d) => (
            <section className="card">
              <h2>Auditoria</h2>
              <Table
                rows={d.items}
                cols={["action", "actorId", "targetId", "createdAt"]}
              />
            </section>
          )}
        </Data>
      )}
      {screen === "reconciliacao" && (
        <Submit
          title="Reconciliar dia"
          run={(f) =>
            change("/admin/reconciliation/run", { day: f.get("day") })
          }
        >
          <Input name="day" type="date" label="Dia" />
        </Submit>
      )}
    </Panel>
  );
}
