import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, ShieldCheck, CircleAlert } from "lucide-react";
import type { AuthResult, Me } from "@fedha/contracts";
import { api, saveSession } from "../../shared/api/client";
import { queries, useResource } from "../../shared/api/resource";
import { homeFor } from "./AccountFlow";


/** Identity provider links exist only when the real backend declares readiness. */
export function MuthIdentityButton({ intent }: { intent: "login" | "link" | "signup" }) {
  const status = useResource<{ enabled: boolean; signupEnabled?:boolean }>("/auth/muth/status");
  const connection=useQuery({queryKey:["/auth/muth/connection"],queryFn:()=>api<{linked:boolean;identityProofRecordedAt:string|null}>("/auth/muth/connection"),enabled:intent==="link"&&!!status.data?.enabled});
  const linked=!!connection.data?.linked;
  const [pending,setPending]=useState(false), [error,setError]=useState("");
  const [credentials,setCredentials]=useState(false), [password,setPassword]=useState(""), [code,setCode]=useState("");
  if (!status.data?.enabled || (intent==="signup" && status.data.signupEnabled===false)) {
    if(intent!=="signup")return null;
    return <div className="muth-auth" role="status"><p className="account-status">{status.isPending?"A confirmar disponibilidade da MUTH…":"A verificação de identidade pela MUTH não está disponível neste momento. Não é possível criar uma conta sem a confirmação."}</p>{!status.isPending&&<button type="button" className="muth-auth-button" onClick={()=>void status.refetch()}>Tentar de novo <ArrowUpRight size={17}/></button>}</div>;
  }
  async function start() {
    if(intent==="link"&&!credentials){setCredentials(true);return;}
    setPending(true); setError("");
    try {
      if(intent==="link"&&linked){
        await api("/auth/muth/connection",{method:"DELETE",json:{currentPassword:password,...(code?{code}:{})}});
        setPassword("");setCode("");setCredentials(false);setPending(false);await connection.refetch();return;
      }
      const { authorizationUrl } = await api<{authorizationUrl:string}>("/auth/muth/start",{method:"POST",json:{intent,...(intent==="link"?{currentPassword:password,...(code?{code}:{})}:{})}});
      const url=new URL(authorizationUrl);
      // Never follow an arbitrary URL returned by a non-provider API.
      if(url.origin!=="https://muth.africa" || url.pathname!=="/oauth/authorize") throw Error("Não foi possível validar o endereço de identidade.");
      setPassword("");setCode("");location.assign(url.href);
    } catch(e) {setError(e instanceof Error?e.message:"Não foi possível iniciar a ligação.");setPending(false);}
  }
  return <div className="muth-auth">
    {linked && <p className="account-status">Identidade MUTH associada{connection.data?.identityProofRecordedAt?" · identidade confirmada":""}.</p>}
    {credentials && <div className="stack"><label>Palavra-passe atual<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Código 2FA (se ativo)<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value)}/></label></div>}
    <button className="muth-auth-button" type="button" disabled={pending || (credentials&&!password)} onClick={start}>
      <ShieldCheck size={21} aria-hidden="true"/>
      <span><b>{pending?"A ligar…":intent==="login"?"Entrar com MUTH":intent==="signup"?"Confirmar identidade na MUTH":linked?"Desassociar identidade MUTH":"Associar identidade MUTH"}</b><small>Identidade segura · MUTH Africa</small></span>
      <ArrowUpRight size={17} aria-hidden="true"/>
    </button>
    {error && <p role="alert">{error}</p>}
  </div>;
}

type Result = AuthResult | {linked:true;verifiedIdentity?:boolean} | {signupRequired:true;verifiedIdentity:boolean};
export function MuthComplete() {
  const nav=useNavigate(), started=useRef(false), [error,setError]=useState("");
  useEffect(()=>{
    if(started.current)return; started.current=true;
    if(new URLSearchParams(location.search).get("muth")==="error"){setError("A confirmação foi interrompida ou não foi concluída. Podes tentar novamente.");return;}
    void api<Result>("/auth/muth/complete",{method:"POST",json:{}}).then(async r=>{
      if("signupRequired" in r){
        if(r.verifiedIdentity!==true)throw Error("A identidade ainda não foi confirmada. Completa a verificação na MUTH e tenta novamente.");
        nav("/auth/registo?muth=signup",{replace:true});return;
      }
      if("linked" in r){ await queries.invalidateQueries(); nav("/painel/conta",{replace:true}); return; }
      if("challengeToken" in r){nav("/auth/2fa",{replace:true,state:{challengeToken:r.challengeToken,method:r.method,keep:false}});return;}
      if(!("accessToken" in r))throw Error("Não foi possível validar a identidade.");
      saveSession(r,false);queries.clear();
      const me:Me=r.user ?? await api<Me>("/me");
      nav(homeFor(me),{replace:true});
    }).catch(e=>setError(e instanceof Error?e.message:"Não foi possível concluir a ligação."));
  },[nav]);
  return <main className="muth-complete"><Link to="/" className="account-brand"><span className="account-symbol"/>Fedha <span className="account-brand-live">LIVE</span></Link><section className="muth-complete-card" aria-live="polite"><span className="muth-complete-symbol" data-error={!!error}>{error?<CircleAlert size={40}/>:<ShieldCheck size={40}/>}</span><span className="muth-complete-label">FEDHA × MUTH · IDENTIDADE SEGURA</span><h1>{error?"Não foi possível entrar":"A confirmar a tua identidade"}</h1><p>{error||"A ligação segura está a ser concluída. Aguarda um instante."}</p>{error?<><Link className="account-action" to="/auth/registo">Repetir verificação para criar conta <ArrowUpRight size={18}/></Link><Link to="/auth/entrar" className="account-footer">Voltar a entrar</Link></>:<div className="muth-complete-progress" role="status" aria-label="A aguardar confirmação"><i/></div>}</section></main>;
}
