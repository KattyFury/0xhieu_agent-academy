import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Address } from "viem";
import { BOOKS } from "../books";
import { useLang, useT } from "../i18n";
import { Nav, two } from "./Shell";

/** Courses page (Swiss; file name kept): one row per course: big number, label + title + one line, one button. A finished book says "Certified" in the label. */
export default function Library({ wallet }: { wallet: Address | null; setWallet: (a: Address | null) => void }) {
  const t = useT();
  const { lang } = useLang();
  const [certified, setCertified] = useState<Record<number, boolean>>({});
  useEffect(() => {
    if (!wallet) return;
    // Chain code loads only when needed (keeps the library light).
    import("../chain").then((m) => Promise.all(BOOKS.map((b) => m.certificate(wallet, b.chainId).then((c) => [b.id, c.ok] as const))))
      .then((r) => setCertified(Object.fromEntries(r))).catch(() => {});
  }, [wallet]);

  return (
    <div className="page">
      <Nav active="library" />
      <main className="sw-wrap">
        <h1 className="sw-title">{t("Courses", "Khóa học")}</h1>
        <ul className="sw-lib">
          {BOOKS.map((b, i) => (
            <li key={b.id}>
              <span className="sw-big">{two(i + 1)}</span>
              <div className="sw-lib-text">
                <span className="sw-label">{t("12 pages", "12 trang")}{certified[b.id] ? ` · ${t("Certified", "Đã có chứng chỉ")}` : ""}</span>
                <h2 className="sw-lib-title">{b.title[lang]}</h2>
                <p className="t-content">{b.blurb[lang]}</p>
              </div>
              <div className="sw-btns">
                <a className="btn btn-dark t-button" href={`/course/${b.id}/0`}>{t("Open the course", "Mở khóa học")} <ArrowRight size={16} aria-hidden /></a>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
