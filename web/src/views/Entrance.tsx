import { useEffect, useState } from "react";
import type { Address } from "viem";
import { ArrowRight } from "lucide-react";
import { BOOKS } from "../books";
import { useT } from "../i18n";
import { Nav, Poster, two } from "./Shell";

type Stats = { wallets: number; courses: { finished: number }[] };

/** Landing: Poster block (headline + one button) + live number band, then 4 numbered steps (Textbook). */
export default function Entrance(_: { wallet: Address | null }) {
  const t = useT();
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => { fetch("/api/status").then((r) => (r.ok ? r.json() : null)).then(setS).catch(() => {}); }, []);
  const certs = s ? s.courses.reduce((a, c) => a + (c.finished || 0), 0) : null;
  const steps = [
    [t("Learn", "Học"), t("Read a short, simple lesson.", "Đọc một bài lý thuyết ngắn, dễ hiểu.")],
    [t("Practice", "Thực hành"), t("Try it yourself with a small exercise.", "Tự làm một bài thực hành nhỏ.")],
    [t("Save progress", "Lưu tiến độ"), t("Save your progress when you finish the course.", "Lưu tiến độ khi học xong khóa.")],
    [t("Get certificate", "Nhận chứng chỉ"), t("Complete the course to get a certificate.", "Hoàn thành khóa học để nhận chứng chỉ.")],
  ];

  return (
    <div className="page">
      <Nav />
      <Poster
        kicker={t("A learning platform", "Nền tảng học tập")}
        title={t("Learn by doing.", "Học bằng cách làm.")}
        line={t("Short courses. Read a little, practice a little, finish to get a certificate.",
          "Những khóa học ngắn. Đọc một chút, thực hành một chút, học xong nhận chứng chỉ.")}
        action={<a className="ps-btn" href="/courses">{t("Start learning", "Bắt đầu học")} <ArrowRight size={20} aria-hidden /></a>}
        band={[
          [certs ?? "–", t("Certificates issued", "Chứng chỉ đã cấp")],
          [s ? s.wallets : "–", t("Learners", "Người học")],
          [BOOKS.length, t("Courses", "Khóa học")],
        ]}
      />
      <main className="sw-wrap">
        <ol className="sw-steps">
          {steps.map(([h, p], i) => (
            <li key={h}><span className="sw-num">{two(i + 1)}</span><h3 className="t-header">{h}</h3><p className="t-secondary">{p}</p></li>
          ))}
        </ol>
      </main>
    </div>
  );
}
