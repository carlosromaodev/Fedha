import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cx, kz } from "../lib/format";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="logo" aria-label="Fedha LIVE">
      <i aria-hidden /><b>Fedha</b><span>LIVE</span>
    </Link>
  );
}

type RouteBtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { value?: number; tone?: "verde" | "sinal"; size?: "sm" };
/** Botão de rota: cápsula com o símbolo na ponta; o valor viaja dentro do botão. */
export function RouteButton({ children, value, tone = "verde", size, className, ...rest }: RouteBtnProps) {
  return (
    <button className={cx("btn-route", tone === "sinal" && "sinal", size, className)} {...rest}>
      <span className="label">{children}</span>
      {value !== undefined && <span className="val">{kz(value)}</span>}
      <span className="dot" aria-hidden><ArrowRight size={18} /></span>
    </button>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: "ok" | "pend" | "erro" | "dark" | "sinal" }) {
  return <span className={cx("tag", tone)}>{children}</span>;
}

export function LiveBadge({ children = "Ao vivo" }: { children?: ReactNode }) {
  return <span className="live">{children}</span>;
}

/** Talão: texto à esquerda, valor no canhoto, picotado entre os dois. */
export function Talao({ name, text, value, meta, tone, onMenu, children }: {
  name: ReactNode; text?: ReactNode; value: number | ReactNode; meta?: ReactNode; tone?: "verde" | "sinal"; onMenu?: () => void; children?: ReactNode;
}) {
  return (
    <div className={cx("talao", tone)}>
      <div className="corpo">
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          {meta}
          <span className="nome">{name}</span>
          {children}
        </div>
        {text && <div className="texto" style={{ marginTop: 4 }}>{text}</div>}
      </div>
      <div className="canhoto" style={{ flexDirection: "column", alignItems: "flex-end", justifyContent: "center", gap: 2 }}>
        <span>{typeof value === "number" ? kz(value) : value}</span>
        {onMenu && (
          <button aria-label="Mais ações" onClick={onMenu} style={{ border: 0, background: "none", padding: 0, color: "var(--tinta-3)", lineHeight: 1 }}>···</button>
        )}
      </div>
    </div>
  );
}

/** Barras a tocar (marca: "a tocar, barras em Sinal"). */
export function Wave({ n = 9, tone, still }: { n?: number; tone?: "verde"; still?: boolean }) {
  return (
    <span className={cx("wave", tone, still && "still")} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i * 137) % 900}ms`, height: `${40 + ((i * 53) % 60)}%` }} />
      ))}
    </span>
  );
}

/** Medidor de voz: tamanho da mensagem como nível de som. */
export function VoiceMeter({ ratio, bars = 40 }: { ratio: number; bars?: number }) {
  const on = Math.round(Math.min(1, Math.max(0, ratio)) * bars);
  return (
    <div className="meter" aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <i key={i} className={i < on ? "on" : ""} style={{ height: `${30 + ((i * 37) % 70)}%` }} />
      ))}
    </div>
  );
}

export function Volume({ value, onChange, dark }: { value: number; onChange?: (v: number) => void; dark?: boolean }) {
  const n = 20;
  const on = Math.round((value / 100) * n);
  return (
    <div className="vol">
      <span className="eyebrow" style={dark ? { color: "rgba(255,255,255,.7)" } : undefined}>Vol</span>
      <div className="bars" role="slider" aria-label="Volume" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} tabIndex={0}
        onKeyDown={(e) => {
          if (!onChange) return;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange(Math.min(100, value + 5));
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange(Math.max(0, value - 5));
        }}>
        {Array.from({ length: n }, (_, i) => (
          <i key={i} className={i < on ? "on" : ""} onClick={() => onChange?.(Math.round(((i + 1) / n) * 100))}
            style={{ height: `${45 + (i / n) * 55}%`, cursor: onChange ? "pointer" : undefined, ...(dark && i < on ? { background: "var(--sinal)" } : dark ? { background: "rgba(255,255,255,.15)" } : {}) }} />
        ))}
      </div>
      <span className="mono" style={{ fontSize: 12 }}>{value}%</span>
    </div>
  );
}

export function Field({ label, aside, error, ok, hint, children }: {
  label: string; aside?: ReactNode; error?: string | null; ok?: boolean; hint?: ReactNode; children: ReactNode;
}) {
  return (
    <div>
      <label className={cx("field", error && "erro", ok && "ok")}>
        <span className="lbl"><span>{label}</span>{aside && <span>{aside}</span>}</span>
        {children}
      </label>
      {error ? <p className="hint erro" role="alert">{error}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

/** Código de 6 casas num só talão. */
export function CodeInput({ length = 6, onComplete, error }: { length?: number; onComplete?: (code: string) => void; error?: boolean }) {
  const [vals, setVals] = useState<string[]>(Array(length).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  useEffect(() => { refs.current[0]?.focus(); }, []);
  const set = (i: number, v: string) => {
    const d = v.replace(/\D/g, "");
    if (d.length > 1) {
      const next = [...vals];
      d.slice(0, length - i).split("").forEach((c, k) => { next[i + k] = c; });
      setVals(next);
      refs.current[Math.min(length - 1, i + d.length)]?.focus();
      if (next.every(Boolean)) onComplete?.(next.join(""));
      return;
    }
    const next = [...vals]; next[i] = d; setVals(next);
    if (d && i < length - 1) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(""));
  };
  return (
    <div className={cx("code", error && "erro")}>
      {vals.map((v, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} value={v} inputMode="numeric" aria-label={`Dígito ${i + 1}`}
          onChange={(e) => set(i, e.target.value)}
          onKeyDown={(e) => { if (e.key === "Backspace" && !vals[i] && i > 0) refs.current[i - 1]?.focus(); }} />
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const items = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex="0"]') ?? []).filter(el => el.getClientRects().length);
        const first = items[0]; const last = items[items.length - 1];
        if (!first) { e.preventDefault(); return; }
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) { e.preventDefault(); first.focus(); }
      }}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2400);
    return () => clearTimeout(t);
  }, [msg]);
  return { show: setMsg, node: msg ? <div className="toast" role="status">{msg}</div> : null };
}

export function Stat({ label, value, sub, tone, children }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "verde"; children?: ReactNode }) {
  return (
    <div className={cx("card stat", tone)}>
      <div className="eyebrow">{label}</div>
      <div className="big">{typeof value === "number" ? kz(value) : value}</div>
      {sub && <div className="sub">{sub}</div>}
      {children}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="vazio">
      <span className="simb" aria-hidden />
      <b style={{ color: "var(--tinta)" }}>{title}</b>
      {children && <p style={{ maxWidth: 360, fontSize: 14 }}>{children}</p>}
    </div>
  );
}

export function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

export function copy(text: string) {
  try { void navigator.clipboard?.writeText(text); } catch { /* sem permissão */ }
}

