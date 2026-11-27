import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Banknote, CircleHelp, Headphones, Link2, Mic2, MonitorPlay, Pause, Play, Radio, Smartphone, Volume2 } from "lucide-react";
import { Logo } from "../../../shared/ui";
import "./studio.css";

const samples = [
  { name: "Mila", message: "Kiami, essa vitória foi da banda toda!", amount: "1 000 Kz" },
  { name: "Dário", message: "Manda um abraço para o pessoal de Viana!", amount: "500 Kz" },
  { name: "Lúcia", message: "Mais uma partida, estamos contigo!", amount: "500 Kz" },
];

function SoundDesk() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const sample = samples[index]!;
  const stop = () => {
    if (utterance.current) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  };
  useEffect(() => () => { if (utterance.current) window.speechSynthesis.cancel(); }, []);
  function listen() {
    if (playing) { stop(); return; }
    if (!("speechSynthesis" in window)) { setNotice("A leitura em voz alta está indisponível neste navegador."); return; }
    const voice = new SpeechSynthesisUtterance(sample.message);
    voice.lang = "pt-PT";
    voice.onend = () => { setPlaying(false); utterance.current = null; };
    voice.onerror = () => { setPlaying(false); setNotice("A voz está indisponível neste dispositivo."); };
    utterance.current = voice;
    setNotice(""); setPlaying(true);
    window.speechSynthesis.speak(voice);
  }
  return <section className={"sound-desk" + (playing ? " playing" : "")} aria-label="Demonstração de uma mensagem paga">
    <header><span><Radio size={17}/> Estúdio Fedha</span><small>Demonstração</small></header>
    <div className="record-zone" aria-hidden="true"><div className="record"><div className="record-label"><i/></div></div>
      <div className="sound-bars">{Array.from({ length: 27 }, (_, i) => <b key={i} style={{height: 5 + ((i * 17) % 29), animationDelay: (i * -.08) + "s"}}/>)}</div>
    </div>
    <div className="air-ticket" key={index}><div><small>Mensagem para Kiami Gamer</small><strong>{sample.name}</strong><p>“{sample.message}”</p></div><b>{sample.amount}</b></div>
    <footer><button onClick={listen}>{playing ? <Pause/> : <Play/>}{playing ? "Parar amostra" : "Ouvir amostra"}</button><button onClick={() => { stop(); setNotice(""); setIndex(i => (i + 1) % samples.length); }}>Outra mensagem <ArrowRight/></button></footer>
    {notice && <p role="status">{notice}</p>}
  </section>;
}

export default function Landing() {
  return <main className="studio-home">
    <header className="studio-nav"><Logo/><nav aria-label="Menu principal"><a href="#como">Como funciona</a><a href="#precos">Preços</a><Link to="/auth/entrar">Entrar <ArrowUpRight size={16}/></Link></nav></header>
    <section className="studio-hero"><div className="studio-intro"><div className="studio-kicker"><Radio size={18}/> Mensagens pagas para lives</div>
      <h1>Dinheiro<br/>que se <em>ouve.</em></h1><p>Os teus seguidores escrevem ou gravam uma mensagem, pagam em Kwanza e fazem-se ouvir na tua transmissão.</p>
      <div className="studio-actions"><Link className="studio-primary" to="/auth/registo">Criar conta de streamer <ArrowUpRight/></Link><Link to="/kiami">Experimentar <ArrowRight size={16}/></Link></div>
    </div><SoundDesk/></section>
    <section className="studio-how" id="como"><div className="studio-section-title"><h2>Do público para o ar.</h2><ArrowDown/></div>
      <div className="signal-flow">{[
        {Icon: Link2, title:"Partilha o teu link", text:"Coloca a tua página Fedha na bio ou no chat da live."},
        {Icon: Mic2, title:"Recebe uma mensagem", text:"O espectador escreve ou grava, vê o preço e paga por Multicaixa."},
        {Icon: Volume2, title:"Ouve na transmissão", text:"A mensagem entra na fila e o alerta aparece no ecrã com som."},
      ].map(({Icon,title,text}) => <article key={title}><Icon/><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
    <section className="studio-info"><div><h2>A tua configuração</h2>{[
      {Icon: MonitorPlay, name:"OBS e Streamlabs", detail:"Adiciona o link do overlay como Browser Source."},
      {Icon: AudioLines, name:"TikTok LIVE Studio", detail:"Adiciona o overlay como Link Source para mostrar a mensagem e tocar o áudio."},
      {Icon: Smartphone, name:"PRISM e CameraFi Live", detail:"Adiciona o link como fonte web na transmissão pelo telemóvel."},
      {Icon: Headphones, name:"Só a app no telemóvel", detail:"Abre o Player num segundo aparelho para reproduzir o som."}
    ].map(({Icon,name,detail})=><details key={name}><summary><Icon/>{name}<span>+</span></summary><p>{detail}</p></details>)}</div>
    <article id="precos"><Banknote/><h2>Quanto recebes?</h2><strong>90<span>%</span></strong><p>Na demonstração, recebes 900 Kz por uma mensagem de 1 000 Kz. A comissão da plataforma é de 100 Kz.</p><Link to="/kiami">Ver preços de uma mensagem <ArrowRight/></Link></article></section>
    <footer className="studio-end"><Logo/><Link to="/pedido"><CircleHelp size={16}/> Consultar um pedido</Link></footer>
  </main>;
}
