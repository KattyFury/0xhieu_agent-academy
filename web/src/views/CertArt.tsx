// The certificate (Textbook): one design for the popup, the share page and the saved PNG.
// Left: "Certified." + recipient + course. Right (mist): yellow seal block, then issued · course · on-chain proof.
import { Award } from "lucide-react";
import type { BookMeta } from "../books";
import { useLang, useT } from "../i18n";

export const certDate = (issuedAt: number, lang: "en" | "vi") =>
  new Date((issuedAt || Date.now() / 1000) * 1000).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US", { year: "numeric", month: "short", day: "numeric" });

/** Copy shared by the screen and the PNG. */
function useCertText() {
  const t = useT();
  return {
    kicker: t("Agent Academy — Certificate of completion", "Agent Academy — Chứng chỉ hoàn thành"),
    big: t("Certified.", "Hoàn thành."),
    certifies: t("This certifies that", "Chứng nhận"),
    completed: t("has completed the course", "đã hoàn thành khóa học"),
    issued: t("Issued", "Ngày cấp"),
    course: t("Course", "Khóa học"),
    proof: t("Recorded on-chain", "Ghi nhận on-chain"),
  };
}

export function CertArt({ book, name, wallet, issuedAt, compact = false }: { book: BookMeta; name: string; wallet: string; issuedAt: number; compact?: boolean }) {
  const { lang } = useLang();
  const x = useCertText();
  return (
    <div className={`cert ${compact ? "cert-compact" : ""}`}>
      <div className="cert-l">
        <span className="sw-label">{x.kicker}</span>
        <span className="cert-big">{x.big}</span>
        <span className="sw-label">{x.certifies}</span>
        <span className="cert-name" translate="no">{name}</span>
        <span className="sw-label">{x.completed}</span>
        <span className="cert-course">{book.title[lang]}</span>
      </div>
      <div className="cert-r">
        <div className="cert-seal" aria-hidden><Award strokeWidth={1.5} /></div>
        <dl className="cert-dl">
          <div><dt className="sw-label">{x.issued}</dt><dd>{certDate(issuedAt, lang)}</dd></div>
          <div><dt className="sw-label">{x.course}</dt><dd>{book.number}</dd></div>
          <div className="cert-wide"><dt className="sw-label">{x.proof}</dt><dd className="cert-mono" translate="no">{wallet}</dd></div>
        </dl>
      </div>
    </div>
  );
}

/** Same poster drawn on a 1200x800 canvas, colors from the DS variables. */
export function useCertPng() {
  const x = useCertText();
  const { lang } = useLang();
  return (book: BookMeta, name: string, wallet: string, issuedAt: number) => {
    const css = getComputedStyle(document.documentElement);
    const v = (k: string, d: string) => css.getPropertyValue(k).trim() || d;
    const ink = "#000000", paper = "#FFFFFF", accent = v("--ds-accent", "#F5B301"), grey = v("--ds-color-grey", "#525252"), mist = v("--ds-color-mist", "#ECF0F8"), rule = v("--ds-color-line", "#A3A3A3");
    const font = getComputedStyle(document.body).fontFamily;
    const W = 1200, H = 800, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    g.fillStyle = paper; g.fillRect(0, 0, W, H);
    const L = 48, T = 48, R = W - 48, B = H - 48, SPLIT = 744; // outer box, left/right split
    const text = (s: string, x0: number, y: number, size: number, weight: number, color = ink, track = 0, max = SPLIT - L - 96) => {
      g.fillStyle = color; g.font = `${weight} ${size}px ${font}`; g.letterSpacing = `${track}px`; g.fillText(s, x0, y, max); g.letterSpacing = "0px";
    };
    const wrap = (s: string, size: number, weight: number, max: number) => {
      g.font = `${weight} ${size}px ${font}`;
      const out: string[] = []; let cur = "";
      for (const w of s.split(" ")) { const tryL = cur ? `${cur} ${w}` : w; if (g.measureText(tryL).width > max && cur) { out.push(cur); cur = w; } else cur = tryL; }
      return [...out, cur];
    };
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    // Soft sheet: mist right column, yellow seal on top, thin grey border, rounded 20 (= 10 at half size).
    g.save(); g.beginPath(); g.roundRect(L, T, R - L, B - T, 20); g.clip();
    g.fillStyle = mist; g.fillRect(SPLIT, T, R - SPLIT, B - T);
    // Left column
    const lx = L + 48;
    text(x.kicker, lx, T + 72, 20, 400, grey);
    text(x.big, lx, T + 176, 96, 700, ink, -2);
    text(x.certifies, lx, T + 248, 20, 400, grey);
    text(name, lx, T + 330, 64, 700, ink, -1);
    text(x.completed, lx, T + 392, 20, 400, grey);
    wrap(book.title[lang], 32, 700, SPLIT - lx - 48).slice(0, 3).forEach((l, i) => text(l, lx, T + 448 + i * 40, 32, 700, ink, -0.5));
    // Right column: yellow seal block, then rule grid
    const sealB = T + 400;
    g.fillStyle = accent; g.fillRect(SPLIT, T, R - SPLIT, sealB - T);
    g.save(); g.translate((SPLIT + R) / 2 - 72, (T + sealB) / 2 - 72); g.scale(6, 6); g.strokeStyle = ink; g.lineWidth = 1.5; g.lineCap = "round"; g.lineJoin = "round";
    g.stroke(new Path2D("m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526")); g.stroke(new Path2D("M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0")); g.restore();
    g.restore();
    g.strokeStyle = rule; g.lineWidth = 2; g.beginPath(); g.roundRect(L, T, R - L, B - T, 20); g.stroke();
    const mid = (SPLIT + R) / 2, rowB = sealB + 112;
    text(x.issued, SPLIT + 24, sealB + 40, 18, 400, grey, 0, 180);
    text(certDate(issuedAt, lang), SPLIT + 24, sealB + 80, 24, 600, ink, 0, 180);
    text(x.course, mid + 24, sealB + 40, 18, 400, grey, 0, 180);
    text(book.number, mid + 24, sealB + 80, 24, 600, ink, 0, 180);
    text(x.proof, SPLIT + 24, rowB + 40, 18, 400, grey, 0, R - SPLIT - 48);
    g.font = `400 16px ui-monospace, Menlo, Consolas, monospace`; g.fillStyle = ink;
    g.fillText(wallet.slice(0, 22), SPLIT + 24, rowB + 76); g.fillText(wallet.slice(22), SPLIT + 24, rowB + 100);
    const fname = "agent-academy-certificate.png", url = c.toDataURL("image/png");
    const download = () => { const a = document.createElement("a"); a.download = fname; a.href = url; a.click(); };
    // Phones: open the share sheet so iOS offers "Save Image" (Photos) instead of a download to Files.
    // Blob built synchronously so share() runs inside the tap gesture (iOS requires it).
    const bin = atob(url.split(",")[1]), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const file = new File([buf], fname, { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file] }).catch((e) => { if (e?.name !== "AbortError") download(); });
    } else download();
  };
}
