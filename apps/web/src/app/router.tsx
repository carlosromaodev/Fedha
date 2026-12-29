import { api, ApiError } from "../shared/api/client";
import type { Me } from "@fedha/contracts";
import { MuthComplete } from "../features/auth/MuthIdentity";
import AccountFlow, {homeFor} from "../features/auth/AccountFlow";
import {useLocation} from "react-router-dom";
import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, redirect, Navigate, Outlet } from "react-router-dom";
import { AdminLayout, StreamerLayout } from "../layouts";

function AccountPage(){const {pathname}=useLocation();return <AccountFlow key={pathname}/>;}
const requireRole = (role: Me["role"]) => async () => {
  try {const me=await api<Me>("/me"); if(me.role!==role)return redirect(homeFor(me)); return me;}
  catch(e){if(e instanceof ApiError && e.status===401)return redirect("/auth/entrar");throw e;}
};

const L = (f: () => Promise<{ default: React.ComponentType }>) => {
  const C = lazy(f);
  return <C />;
};
const S = ({ children }: { children: ReactNode }) => <Suspense fallback={<div className="skel" style={{ height: 4 }} />}>{children}</Suspense>;

const Donor = () => <S><Outlet /></S>;
const Lazy = ({ children }: { children: ReactNode }) => <S>{children}</S>;

const work = (key: keyof typeof import("../features/streamer/Workspace")) => L(async()=>({default:(await import("../features/streamer/Workspace"))[key] as React.ComponentType}));
const donor = (key: keyof typeof import("../features/checkout/CheckoutFlow")) => L(async()=>({default:(await import("../features/checkout/CheckoutFlow"))[key]}));
export const router = createBrowserRouter([
  ...["/", "/mensagens", "/widgets", "/taxas", "/sobre", "/ajuda"].map(path => ({ path, element: <Lazy>{L(() => import("../pages/public/site/Site"))}</Lazy> })),
  { path: "/pedido", element: <Lazy>{donor("LookupPage")}</Lazy> },

  ...["/auth/entrar","/auth/recuperar","/auth/2fa","/auth/registo","/auth/verificar","/auth/link","/boas-vindas"].map(path=>({path,element:<AccountPage/>})),
  { path: "/auth/muth/complete", element:<MuthComplete/> },
  { path: "/verificacao", loader:requireRole("streamer"), element: <Lazy>{work("Kyc")}</Lazy> },

  {
    path: "/painel", id:"streamer", loader:requireRole("streamer"),
    element: <StreamerLayout />,
    children: [
      { index: true, element: <Lazy>{work("Dashboard")}</Lazy> },
      { path: "fila", element: <Lazy>{work("Queue")}</Lazy> },
      { path: "player", element: <Lazy>{work("PlayerSetup")}</Lazy> },
      { path: "widgets", element: <Lazy>{work("Widgets")}</Lazy> },
      { path: "widgets/ajuda", element: <Lazy>{work("WidgetHelp")}</Lazy> },
      { path: "widgets/:id", element: <Lazy>{work("Widgets")}</Lazy> },
      { path: "overlay", element: <Navigate to="/painel/widgets" replace /> },
      { path: "historico", element: <Lazy>{work("History")}</Lazy> },
      { path: "carteira", element: <Lazy>{work("Wallet")}</Lazy> },
      { path: "metas", element: <Lazy>{work("Goals")}</Lazy> },
      { path: "pagina", element: <Lazy>{work("Profile")}</Lazy> },
      { path: "precos", element: <Lazy>{work("Pricing")}</Lazy> },
      { path: "filtros", element: <Navigate to="/painel/precos" replace /> },
      { path: "assistentes", element: <Lazy>{work("Assistants")}</Lazy> },
      { path: "notificacoes", element: <Lazy>{work("Notifications")}</Lazy> },
      { path: "conta", element: <Lazy>{work("Account")}</Lazy> },
      { path: "ajuda", element: <Lazy>{work("Help")}</Lazy> },
    ],
  },
  {path:"/player/:token",element:<Lazy>{L(()=>import("../features/player/LivePlayer"))}</Lazy>},
  // Player em ecrã inteiro, pensado para o telemóvel ligado à coluna.
  { path: "/player", loader:requireRole("streamer"), element: <Lazy>{work("PlayerSetup")}</Lazy> },

  { path: "/assistente", loader:requireRole("assistant"), element: <Lazy>{L(()=>import("../features/assistant/Assistant"))}</Lazy> },
  { path: "/assistente/convite/:token", element: <Lazy>{L(()=>import("../features/assistant/Assistant"))}</Lazy> },
  { path: "/assistente/player", loader:requireRole("assistant"), element: <Lazy>{L(()=>import("../features/assistant/Assistant"))}</Lazy> },

  {
    path: "/admin", id:"admin", loader:requireRole("admin"),
    element: <AdminLayout />,
    children: [
      { index: true, element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "transacoes", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "reembolsos", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "falhas", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "levantamentos", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "streamers", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "verificacoes", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "reconciliacao", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "antifraude", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "moderacao", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "configuracoes", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "suporte", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
      { path: "papeis", element: <Lazy>{L(()=>import("../features/admin/Operations"))}</Lazy> },
    ],
  },

  // Doador: fedha.live/:nome e o fluxo de pagamento partilham o rascunho.
  {
    element: <Donor />,
    children: [
      { path: "/:handle", element: donor("DonorPage") },
      { path: "/:handle/pagar", element: donor("PayPage") },
      { path: "/:handle/pagar/express", element: donor("PayPage") },
      { path: "/:handle/pagar/referencia", element: donor("PayPage") },
      { path: "/pedido/:id", element: donor("ReceiptPage") },
      {path:"/r/:id/recibo",element:donor("PrintableReceipt")},
      { path: "/r/:id", element: donor("ReceiptPage") },
    ],
  },
]);
