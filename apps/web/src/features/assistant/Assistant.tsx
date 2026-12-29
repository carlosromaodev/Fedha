import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { QueueSnapshot, Tokens } from "@fedha/contracts";
import { Data, Submit, Input } from "../streamer/Workspace";
import { change, queries } from "../../shared/api/resource";
import { Headphones, Users, ArrowUpRight, AudioLines } from "lucide-react";
import { saveSession } from "../../shared/api/client";
import { Logo, Talao, Wave, Tag } from "../../shared/ui";
import "./assistant-cloud.css";
type Channel = { id: string; displayName: string; handle: string };
export default function Assistant() {
  const { token } = useParams(),
    nav = useNavigate(),
    [selected, setSelected] = useState("");
  return (
    <main className={"assistant-cloud "+(token?"assistant-invite":"assistant-workspace")}>
      <header className="assistant-head"><Logo/><Tag tone="dark">ASSISTENTE</Tag></header>
      <section className="flow-card stack">
        {token ? (
          <Data<{ name: string; streamer: Channel; hasAccount: boolean }>
            path={"/assistant/invites/" + encodeURIComponent(token)}
          >
            {(a) => (
              <>
                <div className="assistant-invite-mark"><Users size={32}/></div><span className="eyebrow">CONVITE PARA A EQUIPA</span><h1>{a.streamer.displayName} convidou-te.</h1><p>Acompanha a fila de mensagens e controla o som da transmissão. O acesso é pessoal.</p><div className="assistant-permissions"><span><AudioLines/> Acompanhar mensagens</span><span><Headphones/> Controlar o Player</span></div>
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
            <span className="eyebrow">A TUA EQUIPA</span><h1>As tuas lives</h1><p>Escolhe a transmissão que estás a ajudar.</p>
            <Data<{ items: Channel[] }> path="/assistant/streamers">
              {(d) => (
                <>
                  {!d.items.length && <p>Ainda não tens canais associados.</p>}
                  {d.items.map((s) => (
                    <button
                      className="assistant-channel"
                      data-active={selected===s.id}
                      key={s.id}
                      onClick={() => setSelected(s.id)}
                    >
                      <span className="assistant-avatar">{s.displayName.slice(0,2).toUpperCase()}</span><span><b>{s.displayName}</b><small>@{s.handle}</small></span><ArrowUpRight size={17}/></button>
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
                      <div className="assistant-live"><span className="eyebrow">A TOCAR AGORA</span><h2>{q.nowPlaying?.text??(q.nowPlaying?"Mensagem de voz":"À espera da próxima mensagem")}</h2>{q.nowPlaying&&<p>{q.nowPlaying.donorName}</p>}<Wave n={30} still={!q.nowPlaying}/></div><div className="assistant-controls"><Submit title="Guardar volume" run={f=>change("/assistant/streamers/"+selected+"/volume",{volume:Number(f.get("volume"))},"PUT")}><label>Volume · {q.volume}%<input name="volume" type="range" min="0" max="100" defaultValue={q.volume} key={q.volume}/></label></Submit><Submit title="Testar som" run={async()=>{const r=await change<{sent:boolean}>("/assistant/streamers/"+selected+"/test-sound");if(!r.sent)throw Error("Nenhuma saída ligada.");}}/></div><h2>{q.queued.length} na fila</h2>
                      {q.queued.map((x) => (
                        <Talao
                          key={x.id}
                          name={x.donorName}
                          text={x.text}
                          value={x.amount===0?"Grátis":x.amount}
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
