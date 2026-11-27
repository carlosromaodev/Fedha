import { Link } from "react-router-dom";
import { Topbar } from "../../../layouts";
import { Stat, Talao, Tag } from "../../../shared/ui";
import { goal, last14, queue, streamer, wallet } from "../../../shared/mocks/data";
import { kz } from "../../../shared/lib/format";
import { LinkBox } from "../../../features/queue/LinkBox";

/** S1 — Dashboard (mockups E1 e E2). */
export default function Dashboard() {
  const max = Math.max(...last14.flat());
  const pct = Math.round((goal.current / goal.target) * 100);
  const recent = queue.filter((q) => q.status !== "na_fila").concat(queue.filter((q) => q.status === "na_fila")).slice(0, 4);
  return (
    <>
      <Topbar title={`Olá, ${streamer.name.split(" ")[0]}`} sub={`${new Date().toLocaleDateString("pt-PT", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })} · hora de Luanda`}>
        <LinkBox />
        <Link className="btn hide-m" to="/painel/player">Abrir Player</Link>
      </Topbar>
      <div className="page">
        <section className="live-readiness" aria-label="Preparação da live"><div><span className="eyebrow">Preparar a transmissão</span><h2>A tua live está pronta?</h2><p className="muted">Confirma a ligação do overlay e faz um teste de som antes de partilhares o teu link.</p></div><div className="row" style={{ gap: 10, flexWrap: "wrap" }}><Link className="btn verde" to="/painel/widgets">Configurar e testar</Link><Link className="btn" to="/painel/fila">Acompanhar fila →</Link></div></section>
        <div className="grid g4">
          <Stat label="Hoje" value={38500} sub={`21 mensagens · líquido ${kz(34650)}`} />
          <Stat label="Esta semana" value={186000} sub="+12% que a anterior" />
          <Stat label="Disponível" value={wallet.available} tone="verde">
            <div className="row between" style={{ marginTop: 8 }}>
              <span className="sub" style={{ marginTop: 0 }}>Pronto a levantar</span>
              <Link to="/painel/carteira" className="btn sm" style={{ background: "var(--sinal)", border: 0, color: "var(--tinta)" }}>Levantar</Link>
            </div>
          </Stat>
          <Stat label="Pendente · 48 h" value={wallet.pending} sub={`Liberta ${wallet.releaseAt.replace("/2026", "")}`} />
        </div>

        <div className="split" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
          <div className="card pad-l">
            <div className="row between"><h2>Recebido nos últimos 14 dias</h2><span className="mono muted" style={{ fontSize: 12 }}>Total {kz(642300)}</span></div>
            <div className="bars14" style={{ marginTop: 20 }} role="img" aria-label="Receitas por dia nos últimos 14 dias">
              {last14.map((d, i) => (
                <div key={i} className={i === 13 ? "today" : ""}>
                  <div className="trio">{d.map((v, k) => <i key={k} style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />)}</div>
                  <small>{String(i + 1).padStart(2, "0")}/11</small>
                </div>
              ))}
            </div>
          </div>
          <div className="stack" style={{ gap: 16 }}>
            <div className="card pad-l">
              <div className="row between"><h2>Meta ativa</h2><Link to="/painel/metas">Ver metas</Link></div>
              <p style={{ marginTop: 10 }}>{goal.title}</p>
              <progress className="goal-progress" style={{ marginTop: 12 }} value={goal.current} max={goal.target} aria-label={goal.title} />
              <div className="row between mono" style={{ marginTop: 10, fontSize: 13 }}><span>{kz(goal.current, false)} / {kz(goal.target)}</span><span className="muted">{pct}%</span></div>
            </div>
            <div className="card pad-l">
              <div className="row between"><h2>Saídas para a live</h2><Link to="/painel/widgets">Widgets</Link></div>
              <div className="lines" style={{ marginTop: 8, fontSize: 14 }}>
                <div className="row between"><span>W1 Alerta · TikTok LIVE Studio</span><Tag tone="ok">Ligado</Tag></div>
                <div className="row between"><span>Player · telemóvel</span><Tag tone="ok">Ligado</Tag></div>
                <div className="row between"><span>W2 Meta</span><Tag tone="pend">A religar</Tag></div>
              </div>
            </div>
          </div>
        </div>

        <div className="row between"><span className="eyebrow">Últimas mensagens</span><Link to="/painel/historico">Ver histórico</Link></div>
        <div className="grid g2">
          {recent.map((m) => (
            <Talao key={m.id} name={m.donor} text={m.text} value={m.kz} meta={<span className="mono muted" style={{ fontSize: 12 }}>{m.at}</span>}>
              {m.tags[0] && <Tag>{m.tags[0]}</Tag>}
            </Talao>
          ))}
        </div>
      </div>
    </>
  );
}
