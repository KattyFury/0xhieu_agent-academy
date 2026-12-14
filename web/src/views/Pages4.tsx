// Course #4 "Personal finance in practice". The text is read straight from docs/course4-core-{vi,en}.md, so a fix there is a fix on the site.
import { useState, type ReactNode } from "react";
import vi from "../../../docs/course4-core-vi.md?raw";
import en from "../../../docs/course4-core-en.md?raw";
import { useLang } from "../i18n";
import { Code, H1, H2, Rich, type BookContent, type Ctx } from "./Pages";
import { QuizList, SignSection, type Question } from "./Pages3";

const STORE = "academy.quiz4";

function parse(source: string) {
  const text = source.replace(/\r/g, "");
  const pages = text.split(/^## (?:Trang|Page) \d+: /m).slice(1).map((chunk) => {
    const [title, ...rest] = chunk.split("\n");
    return { title: title.trim(), body: rest.join("\n").split(/^# (?:Bài|Lesson) /m)[0] };
  });
  const lessons = [...text.matchAll(/^# (?:Bài|Lesson) \d+: (.*)$/gm)].map((m) => m[1].trim());
  return { pages, lessons };
}
const TEXT = { vi: parse(vi), en: parse(en) };

const OPTION = /^(?:- )?([ABC])\. (.*)$/;
const QUESTION = /^(?:\*\*)?\d\. (.*?)(?:\*\*)?$/;

function parseQuiz(lines: string[]): Question[] {
  const out: { ask: string[]; options: string[]; right: number; why: string[] }[] = [];
  for (const line of lines.map((l) => l.trim()).filter((l) => l && l !== "---")) {
    const q = out[out.length - 1], option = line.match(OPTION), answer = line.match(/(?:Đáp án|Answer): ([ABC])/), head = line.match(QUESTION);
    // A new question starts only after the last one has its answer.
    if (head && (!q || q.right >= 0)) out.push({ ask: [head[1]], options: [], right: -1, why: [] });
    else if (!q) continue;
    else if (option && q.right < 0) q.options.push(option[2].trim());
    else if (answer) q.right = "ABC".indexOf(answer[1]);
    else (q.right < 0 ? q.ask : q.why).push(line);
  }
  return out.map((q) => ({
    q: <><Rich text={q.ask[0]} />{q.ask.slice(1).map((l, i) => <span key={i} style={{ display: "block", fontWeight: 400 }}><Rich text={l} /></span>)}</>,
    options: q.options, right: q.right,
    why: <Rich text={q.why.join(" ")} />,
  }));
}

/** The small Markdown subset the lessons use: headings, lists, tables, one copy block, paragraphs. */
function blocks(lines: string[], lang: "en" | "vi", lesson: number, onPass: () => void): ReactNode[] {
  const out: ReactNode[] = [];
  const take = (from: number, re: RegExp) => { let end = from; while (end < lines.length && re.test(lines[end])) end++; return lines.slice(from, end); };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim(), key = out.length;
    if (!line || line === "---") continue;
    if (line.startsWith("```")) {
      let end = i + 1;
      while (end < lines.length && !lines[end].startsWith("```")) end++;
      const text = lines.slice(i + 1, end).join("\n").trim().replace(/^\* /gm, "- ");
      out.push(<details key={key}><summary className="t-lead"><strong>{lang === "vi" ? "Mở đoạn yêu cầu để gửi AI" : "Open the request to send your AI"}</strong></summary><Code text={text} /></details>);
      i = end;
    } else if (line === "### Trắc nghiệm" || line === "### Quiz") {
      let end = i + 1;
      while (end < lines.length && !lines[end].startsWith("### ")) end++;
      out.push(<h3 key={key} className="t-header">{line.slice(4)}</h3>, <QuizList key="quiz" store={STORE} lesson={lesson} questions={parseQuiz(lines.slice(i + 1, end))} onPass={onPass} />);
      i = end - 1;
    } else if (line.startsWith("#### ")) out.push(<h4 key={key} className="mg-sub">{line.slice(5)}</h4>);
    else if (line.startsWith("### ")) out.push(<h3 key={key} className="t-header">{line.slice(4)}</h3>);
    else if (line.startsWith("|")) {
      const rows = take(i, /^\s*\|/);
      i += rows.length - 1;
      const [head, , ...body] = rows.map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      // A wide table scrolls by itself on a phone, never the whole page.
      out.push(<div key={key} style={{ overflowX: "auto" }}><table className="bk-table"><thead><tr>{head.map((c, n) => <th key={n} className="t-content"><Rich text={c} /></th>)}</tr></thead>
        <tbody>{body.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m} className="t-content"><Rich text={c} /></td>)}</tr>)}</tbody></table></div>);
    } else if (/^[-*] /.test(line)) {
      const items = take(i, /^\s*[-*] /);
      i += items.length - 1;
      out.push(<ul key={key} className="bk-list">{items.map((s, n) => <li key={n} className="t-lead"><Rich text={s.trim().slice(2)} /></li>)}</ul>);
    } else out.push(<p key={key} className="t-lead"><Rich text={line} /></p>);
  }
  return out;
}

function Page({ p, which, c }: { p: number; which: "learn" | "practice"; c: Ctx }) {
  const { lang } = useLang();
  const { pages, lessons } = TEXT[lang];
  const page = pages[2 * p + (which === "learn" ? 0 : 1)];
  const [, setPassed] = useState(false); // re-renders the sign block when the last quiz is finished
  // No wrapper element: the reading styles target the article's own children.
  return <>
    {which === "learn" ? <H1 text={page.title} titleRef={c.titleRef} /> : <H2 text={page.title} />}
    {blocks(page.body.split("\n"), lang, p, () => setPassed(true))}
    {p === 5 && which === "practice" && <SignSection store={STORE} course={4} titles={lessons} save={c.save} status={c.status} />}
  </>;
}

export const book4: BookContent = {
  gate: 12, // nothing locked: no wallet needed to learn
  saves: [0xfffn], // one save, page 12
  usePageNames: () => TEXT[useLang().lang].pages.map((p) => p.title),
  page: (p, which, c) => <Page key={`${p}${which}`} p={p} which={which} c={c} />,
};
