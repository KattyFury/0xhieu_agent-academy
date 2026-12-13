// Course #4 "Personal finance in practice": DRAFT preview, hidden from the course list. Vietnamese only, no save, no certificate.
// The text is read straight from docs/course4-core-vi.md, so a fix there is a fix on the site.
import { Fragment, useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import source from "../../../docs/course4-core-vi.md?raw";
import { Code, H1, H2, Rich, type BookContent } from "./Pages";

const PAGES = source.replace(/\r/g, "").split(/^## Trang \d+: /m).slice(1).map((chunk) => {
  const [title, ...rest] = chunk.split("\n");
  return { title: title.trim(), body: rest.join("\n").split(/^# Bài /m)[0] };
});

const OPTION = /^(?:- )?([ABC])\. (.*)$/;
const QUESTION = /^(?:\*\*)?\d\. (.*?)(?:\*\*)?$/;

type Question = { ask: string[]; options: string[]; right: number; why: string[] };
function parseQuiz(lines: string[]): Question[] {
  const out: Question[] = [];
  for (const line of lines.map((l) => l.trim()).filter((l) => l && l !== "---")) {
    const q = out[out.length - 1], option = line.match(OPTION), answer = line.match(/Đáp án: ([ABC])/), head = line.match(QUESTION);
    // Lesson 1 and 2+ number their questions differently; a new one starts after the last one has its answer.
    if (head && (!q || q.right >= 0)) out.push({ ask: [head[1]], options: [], right: -1, why: [] });
    else if (!q) continue;
    else if (option && q.right < 0) q.options.push(option[2].trim());
    else if (answer) q.right = "ABC".indexOf(answer[1]);
    else (q.right < 0 ? q.ask : q.why).push(line);
  }
  return out;
}

function Quiz({ no, q }: { no: number; q: Question }) {
  const [picked, setPicked] = useState<number | null>(null);
  const ok = picked === q.right;
  return (
    <div className="fin-q">
      <p className="t-content"><strong>Câu {no}. <Rich text={q.ask[0]} /></strong></p>
      {q.ask.length > 1 && blocks(q.ask.slice(1))}
      <div className="fin-opts">
        {q.options.map((o, i) => (
          <button key={i} type="button" className={`fin-opt t-content ${picked === i ? (ok ? "right" : "wrong") : ""}`} aria-pressed={picked === i} onClick={() => setPicked(i)}>
            {picked === i && (ok ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />)}<span>{"ABC"[i]}. {o}</span>
          </button>
        ))}
      </div>
      {picked !== null && (ok ? <><p className="t-content" role="status"><strong>Đúng.</strong></p>{blocks(q.why)}</> : <p className="t-content" role="status">Chưa đúng, chọn lại nha.</p>)}
    </div>
  );
}

/** The small Markdown subset the lessons use: headings, lists, tables, one copy block, paragraphs. */
function blocks(lines: string[]): ReactNode[] {
  const out: ReactNode[] = [];
  const take = (from: number, re: RegExp) => { let end = from; while (end < lines.length && re.test(lines[end])) end++; return lines.slice(from, end); };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim(), key = out.length;
    if (!line || line === "---") continue;
    if (line.startsWith("```")) {
      let end = i + 1;
      while (end < lines.length && !lines[end].startsWith("```")) end++;
      const text = lines.slice(i + 1, end).join("\n").trim().replace(/^\* /gm, "- ");
      out.push(<details key={key}><summary className="t-content"><strong>Mở đoạn yêu cầu để gửi AI</strong></summary><Code text={text} /></details>);
      i = end;
    } else if (line === "### Trắc nghiệm") {
      let end = i + 1;
      while (end < lines.length && !lines[end].startsWith("### ")) end++;
      out.push(<h3 key={key} className="t-header">Trắc nghiệm</h3>, ...parseQuiz(lines.slice(i + 1, end)).map((q, n) => <Quiz key={`q${n}`} no={n + 1} q={q} />));
      i = end - 1;
    } else if (line.startsWith("#### ")) out.push(<h4 key={key} className="mg-sub">{line.slice(5)}</h4>);
    else if (line.startsWith("### ")) out.push(<h3 key={key} className="t-header">{line.slice(4)}</h3>);
    else if (line.startsWith("|")) {
      const rows = take(i, /^\s*\|/);
      i += rows.length - 1;
      const [head, , ...body] = rows.map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      out.push(<table key={key} className="bk-table"><thead><tr>{head.map((c, n) => <th key={n} className="t-content"><Rich text={c} /></th>)}</tr></thead>
        <tbody>{body.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m} className="t-content"><Rich text={c} /></td>)}</tr>)}</tbody></table>);
    } else if (/^[-*] /.test(line)) {
      const items = take(i, /^\s*[-*] /);
      i += items.length - 1;
      out.push(<ul key={key} className="bk-list">{items.map((s, n) => <li key={n} className="t-content"><Rich text={s.trim().slice(2)} /></li>)}</ul>);
    } else out.push(<p key={key} className="t-content"><Rich text={line} /></p>);
  }
  return out;
}

export const book4: BookContent = {
  gate: 12,
  saves: [],
  usePageNames: () => PAGES.map((p) => p.title),
  page: (p, which, c) => {
    const page = PAGES[2 * p + (which === "learn" ? 0 : 1)];
    // No wrapper element: the reading styles target the article's own children.
    return <Fragment key={`${p}${which}`}>
      {which === "learn" ? <H1 text={page.title} titleRef={c.titleRef} /> : <H2 text={page.title} />}
      {blocks(page.body.split("\n"))}
    </Fragment>;
  },
};
