import { useEffect, useMemo, useState } from "react";
import type { Address } from "viem";
import { ArrowRight, Download, ShieldCheck } from "lucide-react";
import { AddressForm, Nav, two } from "./Shell";
import { BOOKS, bookById, type BookMeta } from "../books";
import { ACADEMY, BOOK_PAGES, BSCSCAN, certificate, progressOf, savedPages, short, type Progress } from "../chain";
import { useLang, useT } from "../i18n";
import { CopyButton } from "./Pages";
import { CertArt, useCertDraw, useCertPng } from "./CertArt";

function useBook(wallet: Address | null, chainId: number) {
  const [p, setP] = useState<Progress | null>(null);
  const [c, setC] = useState<{ ok: boolean; issuedAt: number } | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    setP(null); setC(null); setErr(false);
    if (!wallet) return;
    Promise.all([progressOf(wallet, chainId), certificate(wallet, chainId)]).then(([pp, cc]) => { setP(pp); setC(cc); }).catch(() => setErr(true));
  }, [wallet, chainId]);
  return { p, c, err };
}

/** /certificate: a picture of each certificate the wallet holds. Unfinished courses show nothing (owner 2026-12-11). */
export function CertificateList({ wallet, setWallet }: { wallet: Address | null; setWallet: (a: Address | null) => void }) {
  const t = useT();
  const { lang } = useLang();
  const draw = useCertDraw();
  const [got, setGot] = useState<{ book: BookMeta; issuedAt: number }[] | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    setGot(null); setErr(false);
    if (!wallet) return;
    Promise.all(BOOKS.map((b) => certificate(wallet, b.chainId).then((c) => (c.ok ? { book: b, issuedAt: c.issuedAt } : null))))
      .then((r) => setGot(r.filter((x): x is { book: BookMeta; issuedAt: number } => !!x))).catch(() => setErr(true));
  }, [wallet]);
  const pics = useMemo(() => {
    if (!wallet || !got) return [];
    const name = (localStorage.getItem("academy.agentid") ?? "").trim() || short(wallet);
    return got.map((g) => ({ ...g, src: draw(g.book, name, wallet, g.issuedAt) }));
  }, [got, wallet, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="page">
      <Nav active="cert" />
      <main className="sw-wrap">
        <h1 className="sw-title">{t("Certificate", "Chứng chỉ")}</h1>
        {!wallet && <div className="sw-sec"><span className="sw-label">{t("Check your progress", "Xem tiến độ")}</span>
          <div className="sw-stack"><p className="t-content sw-measure">{t("This course is checked with the wallet you studied with.", "Khóa học này kiểm tra bằng ví bạn dùng để học.")}</p><AddressForm wallet={wallet} setWallet={setWallet} /></div></div>}
        {wallet && <>
          <div className="cert-who"><p className="t-data" translate="no">{short(wallet)}</p><button className="sw-textlink" onClick={() => setWallet(null)}>{t("Use another wallet", "Dùng ví khác")}</button></div>
          {err && <p className="t-content sw-grey cert-none" role="status">{t("Can't check right now. Try again in a minute.", "Chưa kiểm tra được. Thử lại sau một phút.")}</p>}
          {!err && !got && <p className="t-content sw-grey cert-none" role="status">{t("Checking…", "Đang kiểm tra…")}</p>}
          {got && got.length === 0 && <div className="cert-none"><p className="t-content">{t("No certificate yet. Finish a course to get one.", "Chưa có chứng chỉ. Học xong một khóa để nhận.")}</p>
            <a className="btn btn-dark t-button" href="/courses">{t("See the courses", "Xem các khóa học")} <ArrowRight size={16} aria-hidden /></a></div>}
          {pics.length > 0 && <ul className="cert-grid">{pics.map((p) => (
            <li key={p.book.id}><a href={`/certificate/${p.book.id}/${wallet}`}><img src={p.src} width={1200} height={800} alt={`${t("Certificate", "Chứng chỉ")}: ${p.book.title[lang]}`} /></a></li>))}</ul>}
        </>}
      </main>
    </div>
  );
}

/** /certificate/<book>/0x…: the full certificate of one book for one wallet (public share link). */
export default function Certificate({ wallet, bookId }: { wallet: Address; bookId: number }) {
  const t = useT();
  const { lang } = useLang();
  const book = bookById(bookId);
  const title = book.title[lang];
  const { p, c, err } = useBook(wallet, book.chainId);
  // Optional name, same rule as the popup: any text, never verified. Shown on this device only (never in the share link); the address is the proof.
  const [name, setName] = useState(() => localStorage.getItem("academy.agentid") ?? "");
  const [edit, setEdit] = useState("");
  const shown = name.trim() || short(wallet);
  const png = useCertPng();
  const saveName = () => { const v = edit.trim(); if (v) { localStorage.setItem("academy.agentid", v); setName(v); setEdit(""); } };

  return (
    <div className="page">
      <Nav active="cert" />
      <main className="sw-wrap">
        {c?.ok ? <div className="cert-page"><CertArt book={book} name={shown} wallet={wallet} issuedAt={c.issuedAt} /></div> : (
          <section className="sw-sec">
            <span className="sw-label">{t("Certificate", "Chứng chỉ")} · {book.number}</span>
            <div className="sw-stack">
              <h1 className="sw-heading">{title}</h1>
              <div className="bk-field"><span className="t-label">{t("Wallet", "Ví")}</span><p className="t-data sw-break" translate="no">{wallet}</p></div>
              {err && <p className="t-content sw-grey" role="status">{t("Can't check right now. Try again in a minute.", "Chưa kiểm tra được. Thử lại sau một phút.")}</p>}
              {!err && !c && <p className="t-content sw-grey" role="status">{t("Checking…", "Đang kiểm tra…")}</p>}
              {c && <p className="t-content">{t(`Not issued yet: ${p ? savedPages(p.mask) : 0} of ${BOOK_PAGES} pages done.`, `Chưa cấp: đã học ${p ? savedPages(p.mask) : 0}/${BOOK_PAGES} trang.`)}</p>}
              {c && <p className="t-content sw-grey">{t("Complete the course to get the certificate.", "Hoàn thành khóa học để nhận chứng chỉ.")}</p>}
              {c && <a className="btn btn-dark t-button" href={`/course/${book.id}/0`}>{t("Open the course", "Mở khóa học")} <ArrowRight size={16} aria-hidden /></a>}
            </div>
          </section>
        )}
        {c?.ok && <div className="cert-tools">
          <p className="bk-recorded t-content bk-status"><ShieldCheck size={16} aria-hidden /> {t("Verified on-chain", "Đã xác minh on-chain")}</p>
          {!name && <form className="address-form" onSubmit={(e) => { e.preventDefault(); saveName(); }}>
            <input className="input t-input" aria-label={t("Your name or Agent ID", "Tên hoặc Agent ID của bạn")} placeholder={t("Your name, e.g. you.ai", "Tên của bạn, ví dụ ban.ai")} value={edit} onChange={(e) => setEdit(e.target.value)} maxLength={40} spellCheck={false} autoCapitalize="none" />
            <button className="btn btn-dark t-button" type="submit">{t("Add my name", "Thêm tên")}</button>
          </form>}
          {name && <button className="sw-textlink" onClick={() => { localStorage.removeItem("academy.agentid"); setName(""); }}>{t("Remove name", "Xoá tên")}</button>}
          {(name || edit) && <p className="t-note">{t("The name shows on this device only. The wallet address is the proof.", "Tên chỉ hiện trên máy này. Địa chỉ ví mới là bằng chứng.")}</p>}
          <div className="sw-btns">
            <button className="btn btn-primary t-button" onClick={() => png(book, shown, wallet, c.issuedAt)}><Download size={16} aria-hidden /> {t("Download", "Tải ảnh")}</button>
            <CopyButton text={`${location.origin}/certificate/${book.id}/${wallet}`} label={t("Copy share link", "Chép link chia sẻ")} />
            <a className="btn btn-dark t-button" href={`${BSCSCAN}/address/${ACADEMY}#readContract`} target="_blank" rel="noreferrer"><ShieldCheck size={16} aria-hidden /> {t("Verify on BscScan", "Xác minh trên BscScan")}</a>
          </div>
        </div>}
      </main>
    </div>
  );
}
