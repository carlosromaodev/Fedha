import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { QueueSnapshot, Tokens } from "@fedha/contracts";
import { Data, Submit, Input } from "../streamer/Workspace";
import { change, queries } from "../../shared/api/resource";
import { saveSession } from "../../shared/api/client";
import { Logo, Talao } from "../../shared/ui";
type Channel = { id: string; displayName: string; handle: string };
export default function Assistant() {
  const { token } = useParams(),
    nav = useNavigate(),
    [selected, setSelected] = useState("");
  return (
    <main className="flow-shell">
      <Logo />
      <section className="flow-card stack">
        {token ? (
          <Data<{ name: string; streamer: Channel; hasAccount: boolean }>
            path={"/assistant/invites/" + encodeURIComponent(token)}
          >
            {(a) => (
              <>
                <h1>{a.streamer.displayName} convidou-te.</h1>
                <Submit
                  title="Aceitar convite"
                  run={async (f) => {
                    const r = await change<Partial<Tokens>>(
                      "/assistant/invites/" +
                        encodeURIComponent(token) +
                        "/accept",
                      Object.fromEntries(f),
                    );
                    if (r.accessToken && r.refreshToken) {
                      queries.clear();
                      saveSession(r as Tokens, false);
                    }
                    nav("/assistente");
                  }}
                >
                  {!a.hasAccount && (
                    <>
                      <Input name="displayName" label="Nome" value={a.name} />
                      <Input
                        name="password"
                        type="password"
                        label="Palavra-passe"
                      />
                    </>
                  )}
                </Submit>
                {a.hasAccount && (
                  <Link
                    to={"/auth/entrar?convite=" + encodeURIComponent(token)}
                  >
                    Entrar na minha conta
                  </Link>
                )}
              </>
            )}
          </Data>
        ) : (
          <>
            <h1>As tuas lives</h1>
            <Data<{ items: Channel[] }> path="/assistant/streamers">
              {(d) => (
                <>
                  {!d.items.length && <p>Ainda não tens canais associados.</p>}
                  {d.items.map((s) => (
                    <button
                      className="btn"
                      key={s.id}
                      onClick={() => setSelected(s.id)}
                    >
                      {s.displayName}
                    </button>
                  ))}
                </>
              )}
            </Data>
            {selected && (
              <>
                <Data<QueueSnapshot>
                  interval={5000}
                  path={"/assistant/streamers/" + selected + "/queue"}
                >
                  {(q) => (
                    <>
                      <h2>{q.queued.length} na fila</h2>
                      {q.queued.map((x) => (
                        <Talao
                          key={x.id}
                          name={x.donorName}
                          text={x.text}
                          value={x.amount}
                        />
                      ))}
                    </>
                  )}
                </Data>
                <Submit
                  title="Abrir Player"
                  run={async () => {
                    const r = await change<{ url: string }>(
                      "/assistant/streamers/" + selected + "/player-token",
                    );
                    location.assign(r.url);
                  }}
                />
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
