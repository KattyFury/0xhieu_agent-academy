import { useState, type ReactNode } from "react";
import type { Address } from "viem";
import { isAddr } from "../addr";
import { LangSwitch, useT } from "../i18n";

type Tab = "library" | "cert";

/** Header (Textbook): icon + name on the left, nav + EN / VI on the right, one thin line below. Active link = bold 600, no fill. */
export function Nav({ active, banner }: { active?: Tab; banner?: ReactNode }) {
  const t = useT();
  const tab = (key: Tab, href: string, label: string) =>
    key === active ? <span className="sw-link on" aria-current="page">{label}</span> : <a className="sw-link" href={href}>{label}</a>;
  return (
    <header className="sw-head">
      <nav className="sw-wrap sw-head-in" aria-label="Main">
        <a className="sw-logo" href="/"><img src="/icon.png" alt="" /><span>Agent Academy</span></a>
        {banner}
        <div className="sw-head-right">
          {tab("library", "/courses", t("Courses", "Khóa học"))}
          {tab("cert", "/certificate", t("Certificate", "Chứng chỉ"))}
          <LangSwitch />
        </div>
      </nav>
    </header>
  );
}

/** Poster block (DS Poster, owner 2026-12-11): yellow edge to edge, huge uppercase headline bottom-left, at most one button bottom-right,
 *  then an optional band of up to 3 number blocks (ink / quiet / ink). Rest of the page stays Textbook. */
export function Poster({ kicker, title, line, action, band }: { kicker: ReactNode; title: string; line?: string; action?: ReactNode; band?: [ReactNode, string][] }) {
  return (
    <section className="ps" data-ds-style="poster">
      <div className="sw-wrap ps-hero">
        <p className="ps-kicker">{kicker}</p>
        <div className="ps-foot">
          <div className="ps-head"><h1 className="ps-title">{title}</h1>{line && <p className="ps-line">{line}</p>}</div>
          {action}
        </div>
      </div>
      {band && <ul className="ps-band">{band.map(([n, label], i) => <li key={i}><span className="ps-num">{n}</span><span className="ps-kicker">{label}</span></li>)}</ul>}
    </section>
  );
}

/** Small grey label (textbook-label). */
export const Label = ({ children, className = "" }: { children: ReactNode; className?: string }) => <span className={`sw-label ${className}`}>{children}</span>;

/** 01, 02 … */
export const two = (n: number) => String(n).padStart(2, "0");

/** Progress is looked up by wallet address only (spec red line: never by .ai name). Saved in this browser. */
export function AddressForm({ wallet, setWallet }: { wallet: Address | null; setWallet: (a: Address | null) => void }) {
  const t = useT();
  const [v, setV] = useState(wallet ?? "");
  const [err, setErr] = useState(false);
  const save = () => { if (isAddr(v.trim())) { setWallet(v.trim() as Address); setErr(false); } else setErr(true); };
  return (
    <form className="address-form" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <input className="input t-input" value={v} onChange={(e) => { setV(e.target.value); setErr(false); }} placeholder={t("Your wallet address (0x…)", "Địa chỉ ví của bạn (0x…)")}
        aria-label={t("Wallet address", "Địa chỉ ví")} spellCheck={false} autoComplete="off" />
      <button className="btn btn-dark t-button" type="submit">{t("Show progress", "Xem tiến độ")}</button>
      {err && <p className="t-note sw-err" role="alert">{t("That doesn't look like a wallet address.", "Đây không giống địa chỉ ví.")}</p>}
    </form>
  );
}
