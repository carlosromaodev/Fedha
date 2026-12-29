import type { Me, StreamerProfile, PlatformInfo } from "@fedha/contracts";
import { clearSession, api } from "../shared/api/client";
import { queries, useResource } from "../shared/api/resource";
﻿import { ArrowLeft, Bell, LayoutDashboard, ListMusic, CirclePlay, Link2, SlidersHorizontal, PanelsTopLeft, Target, Wallet, History, Users, UserRound, Receipt, TriangleAlert, LifeBuoy, ArrowUpRight, Undo2, Scale, BadgeCheck, Radio, ShieldCheck, ListFilter, Settings, KeyRound, type LucideIcon } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useRouteLoaderData, useLocation, Navigate } from "react-router-dom";
import { Logo, Talao, Wave, LiveBadge } from "../shared/ui";
import { queue } from "../shared/mocks/data";

/** Mensagens a subir em ciclo (página inicial e login). */
export function CyclingTalao() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % 5), 3200); return () => clearInterval(t); }, []);
  const m = queue[i]!;
  return <div key={i} style={{ animation: "fl-in .4s" }}><Talao tone="sinal" name={m.donor} text={m.text} value={m.kz} /></div>;
}

type NavItem = { to: string; label: string; n?: number; end?: boolean };
const navIcons: Record<string, LucideIcon> = {
  "Início": LayoutDashboard, "Mensagens e filtros":SlidersHorizontal, "Dashboard": LayoutDashboard, "Visão geral": LayoutDashboard, "Fila": ListMusic, "Player": CirclePlay,
  "Página pública": Link2, "Preços e filtros": SlidersHorizontal, "Widgets": PanelsTopLeft, "Metas": Target,
  "Carteira": Wallet, "Histórico": History, "Assistentes": Users, "Conta": UserRound, "Transações": Receipt,
  "Falhas técnicas": TriangleAlert, "Suporte": LifeBuoy, "Levantamentos": ArrowUpRight, "Reembolsos": Undo2,
  "Reconciliação": Scale, "Verificações": BadgeCheck, "Streamers": Radio, "Antifraude": ShieldCheck,
  "Moderação": ListFilter, "Configurações": Settings, "Papéis": KeyRound,
};
function NavLabel({ label }: { label: string }) {
  const Icon = navIcons[label] ?? LayoutDashboard;
  return <span className="nav-label"><Icon size={17} strokeWidth={1.7} aria-hidden />{label}</span>;
}
type NavGroup = { title?: string; items: NavItem[] };

const STREAMER_NAV: NavGroup[] = [
  { items: [{ to: "/painel", label: "Dashboard", end: true }] },
  { title: "Ao vivo", items: [{ to: "/painel/fila", label: "Fila" }, { to: "/painel/player", label: "Player" }] },
  { title: "Preparar", items: [
    { to: "/painel/pagina", label: "Página pública" },
    { to: "/painel/precos", label: "Preços e filtros" },
    { to: "/painel/widgets", label: "Widgets" },
    { to: "/painel/metas", label: "Metas" },
  ] },
  { title: "Dinheiro", items: [{ to: "/painel/carteira", label: "Carteira" }, { to: "/painel/historico", label: "Histórico" }] },
  { title: "Conta", items: [{ to: "/painel/assistentes", label: "Assistentes" }, { to: "/painel/conta", label: "Conta" }] },
];

const ADMIN_NAV: NavGroup[] = [
  { items: [{ to: "/admin", label: "Visão geral", end: true }] },
  { title: "Operações", items: [{ to: "/admin/transacoes", label: "Transações" }, { to: "/admin/falhas", label: "Falhas técnicas" }, { to: "/admin/suporte", label: "Suporte" }] },
  { title: "Finanças", items: [{ to: "/admin/levantamentos", label: "Levantamentos" }, { to: "/admin/reembolsos", label: "Reembolsos" }, { to: "/admin/reconciliacao", label: "Reconciliação" }] },
  { title: "Compliance", items: [{ to: "/admin/verificacoes", label: "Verificações" }, { to: "/admin/streamers", label: "Streamers" }, { to: "/admin/antifraude", label: "Antifraude" }, { to: "/admin/moderacao", label: "Moderação" }] },
  { title: "Super admin", items: [{ to: "/admin/papeis", label: "Papéis" }, { to: "/admin/configuracoes", label: "Configurações" }] },
];

const MenuContext = createContext<{ open: () => void; admin: boolean }>({ open: () => {}, admin: false });

function Shell({ nav, head, foot, admin = false }: { nav: NavGroup[]; head: ReactNode; foot: ReactNode; admin?: boolean }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const platform = useResource<PlatformInfo>("/public/platform");
  const free = !!platform.data?.freeLaunch;
  const hidden = new Set(["/painel/carteira","/admin/levantamentos","/admin/reembolsos","/admin/reconciliacao"]);
  const shown = free ? nav.map(g=>({...g, title:g.title==="Dinheiro"?"Atividade":g.title,items:g.items.filter(i=>!hidden.has(i.to)).map(i=>i.label==="Preços e filtros"?{...i,label:"Mensagens e filtros"}:i)})).filter(g=>g.items.length) : nav;
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menu = document.querySelector<HTMLElement>(".side nav a.active, .side nav a");
    menu?.focus();
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", close); previous?.focus(); };
  }, [open]);
  if (free && [...hidden].some(h=>loc.pathname===h || loc.pathname.startsWith(h+"/"))) return <Navigate to={admin ? "/admin" : "/painel"} replace />;
  return (
    <div className={["shell", !admin && loc.pathname.startsWith("/painel/widgets") && "widget-shell", open && "open", admin && "admin-shell"].filter(Boolean).join(" ")} onClick={(e) => { if (open && (e.target as HTMLElement).classList.contains("shell")) setOpen(false); }}>
      {open && <button className="menu-scrim" aria-label="Fechar menu" onClick={() => setOpen(false)} />}
      <aside className="side" id="main-menu">
        {open && <button className="menu-close" aria-label="Fechar menu" onClick={() => setOpen(false)}>×</button>}
        {head}
        <nav aria-label="Navegação principal">
          {shown.map((g, gi) => (
            <div key={gi} className="grp">
              {g.title && <span className="grp-t">{g.title}</span>}
              {g.items.map((i) => (
                <NavLink key={i.to} to={i.to} end={i.end}>
                  <NavLabel label={i.label} />
                  {i.n ? <span className="n">{i.n}</span> : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {foot}
      </aside>
      <div className="content">
        <MenuContext.Provider value={{ open: () => setOpen(true), admin }}>
          <Outlet />
          {!admin && <nav className="mobile-tabs" aria-label="Atalhos da live">
            {[[ "/painel","Início"],["/painel/fila","Fila"],["/painel/player","Player"],[free?"/painel/widgets":"/painel/carteira",free?"Widgets":"Carteira"]].map(([to,label])=>{const Icon=navIcons[label!]??LayoutDashboard;return <NavLink key={to} to={to!} end><Icon size={19} strokeWidth={1.8}/><span>{label}</span></NavLink>})}
          </nav>}
        </MenuContext.Provider>
      </div>
    </div>
  );
}

/** Barra de topo: título e subtítulo à esquerda, ações, estado "Ao vivo" e avisos à direita. */
function StreamerOutputBadge(){
  const profile=useResource<StreamerProfile>("/streamer/profile",15000);
  return profile.data?.isLive?<LiveBadge>Saída ativa</LiveBadge>:null;
}
export function Topbar({ title, sub, mtitle, mActions = true, children }: { title: string; sub?: ReactNode; mtitle?: string; mActions?: boolean; children?: ReactNode }) {
  const { open, admin } = useContext(MenuContext);
  const {pathname}=useLocation();
  const isHome=pathname==="/painel"||pathname==="/admin";
  const now = new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Luanda" });
  return (
    <>
    {/* Telemóvel: barra verde com o título, "Ao vivo" e o menu à direita (design mobile 08/23). */}
    <header className="mbar">
      {!isHome&&<Link to={admin?"/admin":"/painel"} className="mbar-back" aria-label="Voltar ao início"><ArrowLeft size={19}/></Link>}
      <b>{mtitle ?? title}</b>
      {!admin && <StreamerOutputBadge />}
      {!admin&&<Link className="mbar-alert" to="/painel/notificacoes" aria-label="Avisos"><Bell size={19}/></Link>}
      <button className="mburger" aria-label="Abrir menu" onClick={open}>
        <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden><path d="M0 1h20M4 7h16M8 13h12" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
    </header>
    {mActions && children && <div className="m-actions">{children}</div>}
    <header className="topbar">
      <button className="burger" aria-label="Abrir menu" onClick={open}>
        <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden><path d="M0 1h20M0 7h20M0 13h20" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
      <div className="tb-title">
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="tb-actions">{children}</div>
      {admin ? (
        <span className="mono muted hide-m" style={{ fontSize: 12 }}>Hora de Luanda · {now}</span>
      ) : (
        <div className="tb-status hide-m">
          <StreamerOutputBadge />
          <Link to="/painel/notificacoes" className="avisos">Avisos</Link>
        </div>
      )}
    </header>
    </>
  );
}

function SignOut(){return <button className="link" style={{color:"inherit"}} onClick={async()=>{try{await api("/auth/logout",{method:"POST"})}finally{clearSession();queries.clear();location.replace("/auth/entrar")}}}>Sair</button>;}
export function StreamerLayout() {
  const me=useRouteLoaderData("streamer") as Me;
  const free=!!useResource<PlatformInfo>("/public/platform").data?.freeLaunch;
  return (
    <Shell
      nav={STREAMER_NAV}
      head={<Logo to="/painel" />}
      foot={
        <div className="who">
          <span className="avatar">{me.displayName.slice(0,2).toUpperCase()}</span>
          <div><b>{me.displayName}</b><small>{free?"Fase gratuita":me.streamer?.kycStatus==="approved" ? "Conta verificada" : "Por verificar"}</small><SignOut/></div>
        </div>
      }
    />
  );
}

export function AdminLayout() {
  const me=useRouteLoaderData("admin") as Me;
  return (
    <Shell
      admin
      nav={ADMIN_NAV}
      head={<Link to="/admin" className="logo"><b>Fedha</b><span>ADMIN</span></Link>}
      foot={<div className="who" style={{ display: "block" }}><b>{me.displayName}</b><small>{me.adminRole}</small><SignOut/></div>}
    />
  );
}

/* ------------------------------------------------------------------ Registo: painel verde com os 5 passos */

export const SIGNUP_STEPS = [
  { key: "conta", label: "Conta", to: "/auth/registo" },
  { key: "telemovel", label: "Telemóvel", to: "/auth/verificar" },
  { key: "link", label: "Link", to: "/auth/link" },
  { key: "plataformas", label: "Plataformas", to: "/boas-vindas" },
  { key: "identidade", label: "Identidade", to: "/verificacao" },
] as const;

/** Layout de duas colunas: painel verde com título, texto e passos clicáveis; formulário à direita. */
export function StepsLayout({ step, title, text, foot, headLink, children }: { step?: number; title: ReactNode; text: ReactNode; foot?: ReactNode; headLink?: ReactNode; children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo to="/" />
        <div>
          <h2 className="auth-h">{title}</h2>
          <p className="auth-p">{text}</p>
          {step !== undefined && (
            <ol className="auth-steps">
              {SIGNUP_STEPS.map((s, i) => (
                <li key={s.key} className={i < step ? "done" : i === step ? "now" : ""}>
                  {i < step ? <Link to={s.to}><i aria-hidden />{s.label}</Link> : <span><i aria-hidden>{i + 1}</i>{s.label}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <span />
      </aside>
      <div className="auth-right">
        <div className="auth-head"><Logo to="/" />{headLink}</div>
        {step !== undefined && (
          <div className="auth-steps-m">
            <div className="steps">{SIGNUP_STEPS.map((s, i) => <i key={s.key} className={i <= step ? "on" : ""} />)}</div>
            <span className="eyebrow">Passo {step + 1} de 5 · {SIGNUP_STEPS[step]!.label}</span>
          </div>
        )}
        <main className="auth-main">
          {children}
          {foot && <div className="auth-foot">{foot}</div>}
        </main>
      </div>
    </div>
  );
}

/** Login e recuperação: painel verde com a mensagem da marca. */
export function AuthLayout() {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo to="/" />
        <div>
          <p style={{ fontSize: 52, fontWeight: 300, letterSpacing: "-0.04em", lineHeight: 1.05 }}>Dinheiro<br />que se ouve.</p>
          <div style={{ marginTop: 32, maxWidth: 420, color: "var(--tinta)" }}><CyclingTalao /></div>
        </div>
        <div className="row" style={{ gap: 12, fontSize: 13 }}><Wave n={8} /> 38 lives a receber mensagens agora</div>
      </aside>
      <div className="auth-right">
        <div className="auth-head"><Logo to="/" /></div>
        <main className="auth-main"><Outlet /></main>
      </div>
    </div>
  );
}
