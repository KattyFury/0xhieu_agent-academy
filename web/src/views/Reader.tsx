// Course reader (Textbook). Every course = 12 pages = 6 pairs (learn + practice); one page at a time everywhere.
// Desktop (≥1024): lesson list on the left, one reading column. Phone: the list folds into one row above the page.
// Save points come from the book (book 1: page 12; book 2: pages 4, 8, 12). When the chain shows all 12 pages after the last save, the certificate popup opens.
// Next / Space / → next; Shift+Space / ← back.
// QA: every state has a URL, e.g. /course/1/5/practice?qa=copied (qa: notready|nowallet|copied|timeout|confirmed|unpublished|error|own|pro|cert).
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Address } from "viem";
import { ArrowLeft, ArrowRight, Award, Check, Loader2, Lock } from "lucide-react";
import { go } from "../App";
import { Label, Nav, two } from "./Shell";
import { useLang, useT } from "../i18n";
import { SPREADS, bookById, savePrompt } from "../books";
import { ACADEMY, BOOK_PAGES, certificate, chapterCount, completeCalldata, hasAgentId, isAddr, progressOf, savedPages } from "../chain";
import { Code, WalletInput, book1, type Ctx, type Track } from "./Pages";
import { book2 } from "./Pages2";
import { book3 } from "./Pages3";
import { CertPopup } from "./CertPopup";

const CONTENT = { 1: book1, 2: book2, 3: book3 } as const;
const LAST = SPREADS - 1;
const PAGES = 2 * SPREADS;
const WATCH_MS = 5 * 60 * 1000;
const POLL_MS = 5000;
const TRACK_KEY = "academy.track";
const READY_KEY = "academy.ready"; // learner confirmed: wallet + Agent ID (shared by all courses)
const qa = () => new URLSearchParams(location.search).get("qa") ?? "";

type Rec = { phase: "idle" } | { phase: "copied"; since: number } | { phase: "timeout" };

// ---------- chain state ----------
function useChain(wallet: Address | null, chainId: number) {
  const [published, setPublished] = useState<boolean | null>(null);
  const [mask, setMask] = useState(0n);
  const [error, setError] = useState(false);
  const loadBook = useCallback(() => chapterCount(chainId).then((n) => { setPublished(n > 0); setError(false); }).catch(() => setError(true)), [chainId]);
  const loadMask = useCallback(() => {
    if (!wallet) return Promise.resolve();
    return progressOf(wallet, chainId).then((p) => { setMask(p.mask); setError(false); }).catch(() => setError(true));
  }, [wallet, chainId]);
  useEffect(() => { loadBook(); loadMask(); }, [loadBook, loadMask]);
  useEffect(() => { if (!error) return; const t = setInterval(() => { loadBook(); loadMask(); }, 30000); return () => clearInterval(t); }, [error, loadBook, loadMask]);
  return { published, mask, error, loadMask };
}

// ---------- reader ----------
export default function Reader({ bookId, day, side, wallet: realWallet, setWallet }: { bookId: number; day: number; side: "learn" | "practice"; wallet: Address | null; setWallet: (a: Address | null) => void }) {
  const book = bookById(bookId);
  const content = CONTENT[book.id as 1 | 2 | 3];
  const q = qa();
  const { lang } = useLang();
  const t = useT();
  const demo = q && !["notready", "nowallet", "unpublished", "error", "own", "pro"].includes(q);
  const wallet = q === "nowallet" ? null : realWallet ?? (demo || q === "own" || q === "pro" ? ("0x0000000000000000000000000000000000000001" as Address) : null);
  const chain = useChain(realWallet, book.chainId);
  const published = q === "unpublished" ? false : q ? true : chain.published;
  const target = Math.max(0, Math.min(LAST, Number.isNaN(day) ? 0 : day));
  const wide = useMedia("(min-width: 1024px)");

  // Track (page 3). ?qa=own|pro forces one for screenshots.
  const [trackState, setTrackState] = useState<Track | null>(() => { const v = localStorage.getItem(TRACK_KEY); return v === "own" || v === "pro" ? v : null; });
  const track: Track = q === "own" || q === "pro" ? q : trackState ?? "own"; // nothing picked yet = the recommended path
  const setTrack = (k: Track) => { localStorage.setItem(TRACK_KEY, k); setTrackState(k); };

  // Save state (the chain is the only proof).
  const [recState, setRec] = useState<Rec>({ phase: "idle" });
  const rec: Rec = q === "copied" ? { phase: "copied", since: Date.now() } : q === "timeout" ? { phase: "timeout" } : recState;
  const saved = q === "confirmed" || q === "cert" ? BOOK_PAGES : savedPages(chain.mask);
  const done = saved === BOOK_PAGES;
  const { loadMask } = chain;
  // The contract refuses a save with nothing new (NothingNew) or from a wallet without an Agent ID (NoAgentId): check both before showing a save prompt.
  const [agentOk, setAgentOk] = useState<boolean | null>(null);
  useEffect(() => { setAgentOk(null); if (realWallet && !q) hasAgentId(realWallet).then(setAgentOk).catch(() => setAgentOk(null)); }, [realWallet, q]);
  useEffect(() => {
    if (q || rec.phase !== "copied") return;
    const id = setInterval(() => { loadMask(); if (Date.now() - rec.since > WATCH_MS) setRec({ phase: "timeout" }); }, POLL_MS);
    return () => clearInterval(id);
  }, [q, rec, loadMask]);

  // Saved while we watched: open the certificate popup.
  const [issuedAt, setIssuedAt] = useState(0);
  const certRef = useRef<HTMLDialogElement>(null);
  const openCert = useCallback(() => {
    if (wallet && !q) certificate(wallet, book.chainId).then((c) => setIssuedAt(c.issuedAt)).catch(() => {});
    certRef.current?.showModal();
  }, [wallet, q, book.chainId]);
  useEffect(() => { if (done && rec.phase === "copied" && !q) { setRec({ phase: "idle" }); openCert(); } }, [done, rec.phase, q, openCert]);
  useEffect(() => { if (q === "cert") openCert(); }, [q, openCert]);

  // Phone check: pages after `gate` stay locked until the learner confirms, or their saved wallet holds an Agent ID.
  const [readyState, setReadyState] = useState(() => localStorage.getItem(READY_KEY) === "1");
  // Confirming also moves on when the check is a page of its own (course 1, page 2).
  const setReady = () => { localStorage.setItem(READY_KEY, "1"); setReadyState(true); if (content.gate === 2 && side === "practice" && target === 0) go(`/course/${book.id}/1`); };
  const ready = q ? q !== "notready" : readyState || agentOk === true;
  const checking = !q && !!realWallet && agentOk === null; // don't bounce a returning learner while the chain answers
  const open = ready || checking ? PAGES : content.gate;
  const pageNo = 2 * target + (side === "practice" ? 2 : 1);
  useEffect(() => {
    const g = content.gate - 1;
    if (pageNo > open) go(`/course/${book.id}/${Math.floor(g / 2)}${g % 2 ? "/practice" : ""}${location.search}`, true);
  }, [pageNo, open, book.id, content.gate]);
  const nav = useCallback((p: number, s: "learn" | "practice" = "learn") => {
    const pp = Math.max(0, Math.min(LAST, p));
    if (2 * pp + (s === "practice" ? 2 : 1) > open) return;
    go(`/course/${book.id}/${pp}${s === "practice" ? "/practice" : ""}`);
  }, [book.id, open]);
  // Page by page: 1, 2, 3 …
  const stepPage = (delta: 1 | -1) => {
    if (delta === 1) return side === "learn" ? nav(target, "practice") : target < LAST && nav(target + 1);
    return side === "practice" ? nav(target, "learn") : target > 0 && nav(target - 1, "practice");
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const el = e.target as Element | null;
      if (el instanceof Element && el.closest("input, textarea, select, dialog[open]")) return;
      if (e.key === " ") {
        if (el instanceof Element && el.closest("button, a")) return; // Space on a focused button presses that button
        e.preventDefault(); stepPage(e.shiftKey ? -1 : 1);
      } else if (e.key === "ArrowRight") stepPage(1); else if (e.key === "ArrowLeft") stepPage(-1);
      else if (e.key === "Home") nav(0); else if (e.key === "End") nav(LAST);
    };
    addEventListener("keydown", on); return () => removeEventListener("keydown", on);
  });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const names = content.usePageNames(track);
  useEffect(() => { document.title = `${names[pageNo - 1]} · Agent Academy`; }, [pageNo, names]);

  // A save point: the address box first if no wallet yet, then the command (copy adds the technical block). Only the last save is watched.
  const [addr, setAddr] = useState("");
  const [addrErr, setAddrErr] = useState("");
  const saveAddr = () => { const a = addr.trim(); if (isAddr(a)) setWallet(a as Address); else setAddrErr(t("That doesn't look like a wallet address (0x + 40 characters).", "Đây không giống địa chỉ ví (0x + 40 ký tự).")); };
  const walletBox: ReactNode = !wallet && <div className="bk-addr-row"><WalletInput value={addr} onChange={(v) => { setAddr(v); setAddrErr(""); }} onEnter={saveAddr} err={addrErr} />
    <button className="btn btn-dark t-button" onClick={saveAddr}>OK</button></div>;
  const save = (i: number, sentence: string): ReactNode => {
    const mask = content.saves[i], last = i === content.saves.length - 1;
    const already = !q && (chain.mask & mask) === mask;
    // The Copy button stays whenever there is a wallet; the state is a line under it.
    const note: ReactNode = !wallet ? null
      : already ? (last ? null : <p className="bk-status bk-recorded t-content" role="status"><Check size={16} aria-hidden /> {t("Already saved. Go on to the next page.", "Đã lưu rồi. Sang trang tiếp theo.")}</p>)
      : agentOk === false ? <p className="bk-status t-content sw-warn" role="alert"><Lock size={16} aria-hidden /> {t("This wallet has no Agent ID, so it can't save. Check you pasted your Agentic Wallet address (not your regular Binance Wallet). No Agent ID yet? Do Course 1, page 2, then reload this page.", "Ví này không có Agent ID nên chưa lưu được. Kiểm tra xem bạn có dán đúng địa chỉ Ví Agentic không (không phải Ví Binance thường). Chưa có Agent ID thì làm theo Khóa học 1, trang 2, rồi tải lại trang này.")}</p>
      : published === false ? <p className="bk-status t-content"><Lock size={16} aria-hidden /> {t("Opens soon.", "Sắp mở.")}</p>
      : null;
    const which: ReactNode = wallet && !already && <p className="t-secondary">{t("Saving for wallet ", "Đang lưu cho ví ")}{wallet.slice(0, 6)}…{wallet.slice(-4)} · <button type="button" className="sw-link" onClick={() => { setWallet(null); setAddr(""); setRec({ phase: "idle" }); }}>{t("Change wallet", "Đổi ví")}</button></p>;
    return <>{walletBox}{which}{!wallet || published === false
      ? <div className="bk-code"><pre className="t-data">{sentence}</pre></div>
      : <Code text={sentence} copy={savePrompt(sentence, { wallet, academy: ACADEMY, bookId: book.chainId, mask, calldata: completeCalldata(book.chainId, mask) }, lang)}
          onCopied={last ? () => setRec({ phase: "copied", since: Date.now() }) : undefined} />}{note}</>;
  };
  // Temporary status words (owner approves).
  const status: ReactNode = !wallet ? null
    : done ? <div className="bk-record"><p className="bk-status bk-recorded t-content" role="status"><Check size={16} aria-hidden /> {t("Saved.", "Đã lưu.")}</p>
        <button className="btn btn-primary t-button" onClick={openCert}><Award size={16} aria-hidden /> {t("Open certificate", "Mở chứng chỉ")}</button>
        {book.id === 1 && <a className="btn btn-dark t-button" href="/course/2/0">{t("Next: Course 2", "Học tiếp Khóa học 2")} <ArrowRight size={16} aria-hidden /></a>}</div>
    : rec.phase === "copied" ? <p className="bk-status t-secondary" role="status"><Loader2 size={14} className="animate-spin" /> {t("Waiting for your save…", "Đang chờ bạn lưu…")}</p>
    : rec.phase === "timeout" ? <div className="bk-record"><p className="bk-status t-secondary" role="status">{t("Not saved yet.", "Chưa thấy lưu.")}</p>
        <button className="btn btn-dark t-button" onClick={() => { setRec({ phase: "copied", since: Date.now() }); loadMask(); }}>{t("Try again", "Thử lại")}</button></div>
    : null;

  const page = (which: "learn" | "practice") => {
    const c: Ctx = { track, picked: q === "own" || q === "pro" ? q : trackState, setTrack, wallet, setWallet, save, status, ready, setReady };
    const no = 2 * target + (which === "learn" ? 1 : 2);
    return (
      <article className={`mz-col mz-${which}`} aria-label={t(`Page ${no}`, `Trang ${no}`)}>
        <Label>{t(`Page ${no} of ${PAGES}`, `Trang ${no} / ${PAGES}`)} · {which === "learn" ? t("Learn", "Học") : t("Practice", "Thực hành")}{wide && no < Math.min(PAGES, open) && t(" · Space → next", " · Space → trang sau")}</Label>
        {content.page(target, which, c)}
      </article>
    );
  };

  // Lesson list (Textbook): beside the page on desktop, folded into one row above it on phones.
  const listRef = useRef<HTMLDetailsElement>(null);
  const toc = (
    <ol className="mz-toc-list">
      {names.map((n, i) => {
        const sp = Math.floor(i / 2), on = i === pageNo - 1;
        return <li key={i}><button className={`mz-toc-row ${on ? "on" : ""}`} aria-current={on ? "page" : undefined} disabled={i >= open}
          onClick={() => { if (!wide && listRef.current) listRef.current.open = false; nav(sp, i % 2 ? "practice" : "learn"); }}>
          <span>{i >= open ? <Lock size={16} aria-label={t("Locked", "Đang khoá")} /> : i < pageNo - 1 ? <Check size={16} aria-label={t("Read", "Đã đọc")} /> : i + 1}</span>{n}</button></li>;
      })}
    </ol>
  );

  return (
    <div className="page mz"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => { const s = touch.current; touch.current = null; if (!s || wide || getSelection()?.toString()) return;
        const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) stepPage(dx < 0 ? 1 : -1); }}>
      <Nav active="library" banner={(chain.error || q === "error") && <p className="sw-banner t-label" role="status">{t("Can't reach the chain. Progress may be out of date.", "Không kết nối được chuỗi. Tiến độ có thể chưa mới.")}</p>} />

      <section className="ps ps-lesson" data-ds-style="poster" aria-label={book.title[lang]}>
        <div className="ps-lesson-in">
          <div className="ps-head">
            <p className="ps-kicker">{t(`Page ${pageNo} of ${PAGES}`, `Trang ${pageNo} / ${PAGES}`)} · {side === "learn" ? t("Learn", "Học") : t("Practice", "Thực hành")}</p>
            <p className="ps-ltitle">{book.title[lang]}</p>
          </div>
          <span className="ps-num" aria-hidden>{two(pageNo)}</span>
        </div>
      </section>

      <div className="mz-grid">
        <nav className="mz-toc" aria-label={t("Contents", "Mục lục")}>
          <details ref={listRef} open={wide}>
            <summary>
              <b className="mz-course">{book.title[lang]}</b>
              <Label>{t(`Page ${pageNo} of ${PAGES}`, `Trang ${pageNo} / ${PAGES}`)}</Label>
              <span className="mz-bar" aria-hidden><i style={{ width: `${(100 * pageNo) / PAGES}%` }} /></span>
            </summary>
            {toc}
          </details>
        </nav>

        <main className="mz-main">
          {page(side)}
          <footer className="mz-pager" aria-label={t("Pages", "Các trang")}>
            <button className="btn btn-dark t-button" onClick={() => stepPage(-1)} disabled={pageNo === 1}><ArrowLeft size={16} aria-hidden /> {t("Previous", "Trước")}</button>
            <button className="btn btn-primary t-button" onClick={() => stepPage(1)} disabled={pageNo === PAGES || pageNo >= open}>{t("Next", "Tiếp")} <ArrowRight size={16} aria-hidden /></button>
          </footer>
        </main>
      </div>
      {wallet && <CertPopup ref={certRef} book={book} wallet={wallet} issuedAt={issuedAt} onClose={() => {}} />}
    </div>
  );
}

function useMedia(query: string) {
  const [m, setM] = useState(() => matchMedia(query).matches);
  useEffect(() => { const mq = matchMedia(query); const on = () => setM(mq.matches); mq.addEventListener("change", on); return () => mq.removeEventListener("change", on); }, [query]);
  return m;
}
