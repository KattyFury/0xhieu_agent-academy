import { useEffect, useState } from "react";
import { ArrowRight, Award, Check } from "lucide-react";
import type { Address } from "viem";
import { BOOKS } from "../books";
import { useLang, useT } from "../i18n";
import { Nav, Poster, two } from "./Shell";

/** Courses page (Textbook; file name kept): one soft box per course — number, title, text, then chips + buttons. A finished book gets a "Certified" chip and a certificate button. */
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
      <Poster kicker={t(`${BOOKS.length} courses`, `${BOOKS.length} khóa học`)} title={t("Courses", "Khóa học")}
        line={t("Short courses. Read a little, practice a little, finish to get a certificate.", "Những khóa học ngắn. Đọc một chút, thực hành một chút, học xong nhận chứng chỉ.")} />
      <main>
        <ul className="ps-courses" data-ds-style="poster">
          {BOOKS.map((b, i) => (
            <li key={b.id}>
              <span className="ps-num">{two(i + 1)}</span>
              <div className="ps-head">
                <h2 className="ps-ltitle">{b.title[lang]}</h2>
                <p className="ps-kicker">{b.blurb[lang]} {t("Complete the course to get the certificate.", "Hoàn thành khóa học để nhận chứng chỉ.")}</p>
              </div>
              <div className="ps-meta">
                <div className="sw-chips">
                  <span className="sw-chip">{t("12 pages", "12 trang")}</span>
                  {certified[b.id] && <span className="sw-chip sw-chip-on"><Check size={12} aria-hidden /> {t("Certified", "Đã có chứng chỉ")}</span>}
                </div>
                <div className="sw-btns">
                  <a className="ps-btn" href={`/course/${b.id}/0`}>{t("Open the course", "Mở khóa học")} <ArrowRight size={20} aria-hidden /></a>
                  {certified[b.id] && wallet && <a className="btn btn-primary btn-sq" href={`/certificate/${b.id}/${wallet}`} aria-label={t("Open certificate", "Mở chứng chỉ")} title={t("Open certificate", "Mở chứng chỉ")}><Award size={20} aria-hidden /></a>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
