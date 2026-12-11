// The certificate (Poster): one design for the popup, the share page and the saved PNG.
// Yellow block: kicker + seal icon, huge "CERTIFIED.", recipient, course. Black band: issued · course · on-chain proof.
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
    <div className={`cert ${compact ? "cert-compact" : ""}`} data-ds-style="poster">
      <div className="cert-top">
        <div className="cert-row"><span className="ps-kicker">{x.kicker}</span><Award className="cert-icon" strokeWidth={2} aria-hidden /></div>
        <span className="cert-big">{x.big}</span>
        <div className="cert-who">
          <span className="ps-kicker">{x.certifies}</span>
          <span className="cert-name" translate="no">{name}</span>
          <span className="ps-kicker">{x.completed}</span>
          <span className="cert-course">{book.title[lang]}</span>
        </div>
      </div>
      <dl className="cert-dl">
        <div><dt className="ps-kicker">{x.issued}</dt><dd className="cert-val">{certDate(issuedAt, lang)}</dd></div>
        <div><dt className="ps-kicker">{x.course}</dt><dd className="cert-val">{book.number}</dd></div>
        <div className="cert-wide"><dt className="ps-kicker">{x.proof}</dt><dd className="ps-kicker cert-mono" translate="no">{wallet}</dd></div>
      </dl>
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
    const ink = "#000000", paper = "#FFFFFF", accent = v("--ds-accent", "#F5B301");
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
    // Poster sheet: yellow block, black proof band at the bottom, square corners.
    const P = 64, BAND = 600, fit = (s: string, size: number, weight: number, max: number) => { g.font = `${weight} ${size}px ${font}`; const w = g.measureText(s).width; return w > max ? Math.floor((size * max) / w) : size; };
    g.fillStyle = accent; g.fillRect(0, 0, W, BAND);
    g.fillStyle = ink; g.fillRect(0, BAND, W, H - BAND);
    text(x.kicker, P, 96, 22, 400, ink, 0, W - 2 * P - 96);
    g.save(); g.translate(W - P - 72, 48); g.scale(3, 3); g.strokeStyle = ink; g.lineWidth = 2; g.lineCap = "round"; g.lineJoin = "round";
    g.stroke(new Path2D("m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526")); g.stroke(new Path2D("M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0")); g.restore();
    const big = x.big.toUpperCase(), bs = fit(big, 168, 800, W - 2 * P);
    text(big, P, 264, bs, 800, ink, -0.04 * bs, W - 2 * P);
    text(x.certifies, P, 336, 22, 400, ink, 0, W - 2 * P);
    const ns = fit(name, 64, 800, W - 2 * P);
    text(name, P, 408, ns, 800, ink, -0.02 * ns, W - 2 * P);
    text(x.completed, P, 456, 22, 400, ink, 0, W - 2 * P);
    wrap(book.title[lang], 32, 600, W - 2 * P).slice(0, 2).forEach((l, i) => text(l, P, 504 + i * 40, 32, 600, ink, 0, W - 2 * P));
    // Band: issued · course · on-chain proof (white on black), site at the bottom in yellow.
    const c2 = 344, c3 = 600;
    text(x.issued, P, BAND + 64, 18, 400, paper, 0, c2 - P - 24);
    text(certDate(issuedAt, lang), P, BAND + 108, 32, 700, paper, 0, c2 - P - 24);
    text(x.course, c2, BAND + 64, 18, 400, paper, 0, c3 - c2 - 24);
    text(book.number, c2, BAND + 108, 32, 700, paper, 0, c3 - c2 - 24);
    text(x.proof, c3, BAND + 64, 18, 400, paper, 0, W - c3 - P);
    g.font = `400 20px ui-monospace, Menlo, Consolas, monospace`; g.fillStyle = paper; g.fillText(wallet, c3, BAND + 104, W - c3 - P);
    text(location.host || "academy.0xhieu.xyz", P, H - 32, 18, 600, accent, 0, W - 2 * P);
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
