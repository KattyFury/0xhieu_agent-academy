// Course #3 "Personal finance" (owner 2026-12-10). Core knowledge from MoonSafe docs/CORE.md + src/kb/guide.ts.
// 6 pairs: learn page + quiz page. No wallet needed to learn. Only lesson 1 is written; the course is a draft (books.ts).
import { useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { useT } from "../i18n";
import { H1, H2, List, P, type BookContent, type TitleRef } from "./Pages";
import { Fig, Rows } from "./Art";

const H3 = ({ text }: { text: string }) => <h3 className="t-header">{text}</h3>;

function useNames() {
  const t = useT();
  return [
    t("Where does your money go?", "Tiền của bạn đi đâu?"),
    t("Quiz: your cash flow", "Bài tập: dòng tiền của bạn"),
    t("Debt", "Nợ"),
    t("Quiz: debt", "Bài tập: nợ"),
    t("Emergency fund", "Quỹ dự phòng"),
    t("Quiz: emergency fund", "Bài tập: quỹ dự phòng"),
    t("Protect yourself from risk", "Che chắn trước rủi ro"),
    t("Quiz: protection", "Bài tập: che chắn"),
    t("Before you invest", "Trước khi đầu tư"),
    t("Quiz: investing", "Bài tập: đầu tư"),
    t("Financial freedom", "Tự do tài chính"),
    t("Final check and sign", "Kiểm tra cuối và ký"),
  ];
}

// ---------- drawings ----------
/** The six steps of the course as stairs; `now` = the step being learned. */
function Stairs({ now }: { now: number }) {
  const t = useT();
  const steps = [
    t("Know your cash flow", "Nắm dòng tiền"),
    t("Clear expensive debt", "Trả nợ lãi cao"),
    t("Build an emergency fund", "Có quỹ dự phòng"),
    t("Protect against big risks", "Che chắn rủi ro lớn"),
    t("Invest", "Đầu tư"),
    t("Financial freedom", "Tự do tài chính"),
  ];
  return (
    <ol className="fin-stairs">
      {steps.map((s, i) => <li key={s} className={i + 1 === now ? "on t-content" : "t-content"} style={{ marginLeft: i ? `var(--ds-space-${[8, 16, 24, 32, 48][i - 1]})` : 0 }} aria-current={i + 1 === now ? "step" : undefined}><span className="sw-label">{i + 1}</span>{s}</li>)}
    </ol>
  );
}

/** Labelled horizontal bars; `of` = the amount that fills the whole width. */
function Bars({ of, rows }: { of: number; rows: [string, string, number][] }) {
  return (
    <div className="art-win art-body">
      {rows.map(([label, value, n]) => (
        <div key={label} className="fin-bar">
          <p className="art-row t-content"><span>{label}</span><strong>{value}</strong></p>
          <div aria-hidden><i style={{ width: `${Math.max(0, Math.min(100, of ? (n / of) * 100 : 0))}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

// ---------- quiz ----------
type Question = { q: string; options: string[]; right: number; why: string };

/** One question: a wrong pick says so and can be retried; the right pick shows why. */
function Quiz({ no, q, onRight }: { no: number; q: Question; onRight: () => void }) {
  const t = useT();
  const [picked, setPicked] = useState<number | null>(null);
  const ok = picked === q.right;
  return (
    <div className="fin-q">
      <p className="t-content"><strong>{no}. {q.q}</strong></p>
      <div className="fin-opts">
        {q.options.map((o, i) => (
          <button key={o} type="button" className={`fin-opt t-content ${picked === i ? (ok ? "right" : "wrong") : ""}`} aria-pressed={picked === i}
            onClick={() => { setPicked(i); if (i === q.right) onRight(); }}>
            {picked === i && (ok ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />)}<span>{o}</span>
          </button>
        ))}
      </div>
      {picked !== null && <p className="t-content" role="status">{ok ? <><strong>{t("Right.", "Đúng rồi.")}</strong> {q.why}</> : t("Not quite. Read the question again and try another answer.", "Chưa đúng. Đọc lại câu hỏi rồi chọn đáp án khác nhé.")}</p>}
    </div>
  );
}

function QuizSet({ questions }: { questions: Question[] }) {
  const t = useT();
  const [right, setRight] = useState<number[]>([]);
  return <>
    {questions.map((q, i) => <Quiz key={i} no={i + 1} q={q} onRight={() => setRight((r) => (r.includes(i) ? r : [...r, i]))} />)}
    <p className="bk-result t-content" role="status"><Check size={18} aria-hidden /><span>{right.length === questions.length
      ? t("All correct. You finished lesson 1.", "Đúng hết rồi. Bạn đã xong bài 1.")
      : t(`${right.length} of ${questions.length} correct.`, `Đúng ${right.length} trên ${questions.length} câu.`)}</span></p>
  </>;
}

/** The learner's own month. Nothing is stored or sent. */
function CashFlow() {
  const t = useT();
  const [v, setV] = useState(["", "", "", ""]);
  const num = (s: string) => Number(s.replace(/\D/g, "")) || 0;
  const [income, needs, wants, debt] = v.map(num);
  const left = income - needs - wants - debt;
  const fmt = (n: number) => n.toLocaleString(t("en-US", "vi-VN"));
  const share = (n: number) => `${fmt(n)} · ${Math.round((n / income) * 100)}%`;
  const labels = [
    t("Money in this month", "Tiền vào trong tháng"),
    t("Needs (rent, food, power, transport…)", "Chi cho nhu cầu (nhà, ăn, điện nước, đi lại…)"),
    t("Wants (coffee out, games, shopping…)", "Chi cho sở thích (cà phê, game, mua sắm…)"),
    t("Debt payments", "Tiền trả nợ"),
  ];
  return <>
    <div className="fin-form">
      {labels.map((l, i) => (
        <label key={l} className="t-content">{l}
          <input className="input t-content" inputMode="numeric" value={v[i] === "" ? "" : fmt(num(v[i]))} placeholder="0"
            onChange={(e) => setV(v.map((x, j) => (j === i ? e.target.value.replace(/\D/g, "").slice(0, 12) : x)))} />
        </label>
      ))}
    </div>
    {income > 0 && <>
      <Bars of={income} rows={[
        [t("Needs", "Nhu cầu"), share(needs), needs],
        [t("Wants", "Sở thích"), share(wants), wants],
        [t("Debt payments", "Trả nợ"), share(debt), debt],
        [t("Left over", "Còn lại"), share(Math.max(0, left)), left],
      ]} />
      <p className="t-content" role="status"><strong>{t("Your cash flow:", "Dòng tiền của bạn:")} {left > 0 ? "+" : ""}{fmt(left)}.</strong>{" "}
        {left > 0 ? t("You have money left. That money is what builds everything in the next lessons.", "Bạn còn dư. Chính phần dư này sẽ xây mọi thứ ở các bài sau.")
          : left === 0 ? t("Nothing is left. Look at the wants first: is there one small thing you can cut?", "Không dư đồng nào. Bạn xem lại phần sở thích trước: có khoản nhỏ nào bớt được không?")
          : t("You spend more than you earn. That gap is coming from savings or debt, so closing it is your first job. Start with the wants.", "Bạn đang tiêu nhiều hơn kiếm. Phần thiếu đang lấy từ tiền để dành hoặc đi vay, nên việc đầu tiên là bịt chỗ hụt này. Bắt đầu từ phần sở thích.")}</p>
    </>}
  </>;
}

// ---------- lesson 1 ----------
function Learn1({ titleRef }: TitleRef) {
  const t = useT();
  const n = useNames();
  return <>
    <H1 text={n[0]} titleRef={titleRef} />
    <P text={t("This lesson helps you see where your money goes each month. You need that before anything else: you can't save or invest money you don't know you have.", "Bài này giúp bạn nhìn ra mỗi tháng tiền đi đâu. Việc này phải làm trước tiên, vì bạn không thể để dành hay đầu tư số tiền mà bạn không biết mình có.")} />
    <H3 text={t("The road in this course", "Con đường của khóa học")} />
    <P text={t("Many people jump straight to **investing**, which means putting money into something hoping it grows. Then one bad day comes, they need cash, and they have to sell at a loss. So we climb step by step, like stairs. Today you are on step 1.", "Nhiều người nhảy thẳng vào **đầu tư**, tức là bỏ tiền vào một thứ với hy vọng nó lớn lên. Rồi gặp chuyện, cần tiền gấp, họ phải bán lỗ. Vì vậy mình đi từng bậc, như leo cầu thang. Hôm nay bạn ở bậc 1.")} />
    <Fig><Stairs now={1} /></Fig>
    <H3 text={t("Cash flow", "Dòng tiền")} />
    <P text={t("Think of a water tank. A tap pours water in, and holes at the bottom let water out. **Cash flow** is money in minus money out in the same month.", "Bạn hình dung một cái bồn nước. Vòi chảy nước vào, còn mấy lỗ ở đáy cho nước chảy ra. **Dòng tiền** là tiền vào trừ tiền ra trong cùng một tháng.")} />
    <Fig><Bars of={1000} rows={[
      [t("Money in (salary, side jobs)", "Tiền vào (lương, việc làm thêm)"), t("$1,000", "10 triệu"), 1000],
      [t("Money out (everything you pay)", "Tiền ra (mọi khoản bạn trả)"), t("$800", "8 triệu"), 800],
      [t("Left over", "Còn lại"), t("+$200", "+2 triệu"), 200],
    ]} /></Fig>
    <P text={t("If something is left, the tank slowly fills up. If you are short every month, the tank empties: your savings shrink or your debt grows.", "Còn dư thì bồn đầy dần. Tháng nào cũng thiếu thì bồn cạn dần: tiền để dành ít đi hoặc nợ nhiều lên.")} />
    <H3 text={t("Three buckets", "Ba cái hũ")} />
    <P text={t("To see where the water goes, put each cost into a bucket. **Needs** are things you can't live without: rent, food, power, getting to work. **Wants** are nice but optional: coffee out, games, new clothes you could skip. The third bucket is **saving or paying debt**.", "Muốn biết nước chảy đi đâu, bạn bỏ từng khoản chi vào một cái hũ. **Nhu cầu** là thứ không có thì không sống được: tiền nhà, ăn uống, điện nước, đi làm. **Sở thích** là thứ vui nhưng bỏ cũng được: cà phê ngoài tiệm, game, quần áo mới chưa cần. Hũ thứ ba là **để dành hoặc trả nợ**.")} />
    <P text={t("A common guide is called **50 / 30 / 20**: of every 100 you earn, about 50 go to needs, 30 to wants, and 20 to saving or debt.", "Có một mốc nhiều người dùng, gọi là **50 / 30 / 20**: cứ 100 đồng kiếm được thì khoảng 50 cho nhu cầu, 30 cho sở thích, 20 để dành hoặc trả nợ.")} />
    <Fig><Bars of={100} rows={[
      [t("Needs", "Nhu cầu"), t("50% · $500 of $1,000", "50% · 5 triệu trên 10 triệu"), 50],
      [t("Wants", "Sở thích"), t("30% · $300", "30% · 3 triệu"), 30],
      [t("Saving or debt", "Để dành hoặc trả nợ"), t("20% · $200", "20% · 2 triệu"), 20],
    ]} /></Fig>
    <P text={t("It is a guide, not a law. If your income is small, needs may take 70 or more. That is normal. Start by saving what you can, even 5, and raise it when you earn more.", "Đây là mốc để so, không phải luật. Thu nhập còn thấp thì nhu cầu có thể chiếm 70 hoặc hơn, chuyện đó bình thường. Bạn cứ để dành được bao nhiêu hay bấy nhiêu, 5 đồng cũng được, rồi tăng dần khi kiếm nhiều hơn.")} />
    <H3 text={t("Pay yourself first", "Trả cho mình trước")} />
    <P text={t("Most people spend first and save whatever is left, and often nothing is left. Turn it around: when money arrives, pay the bills you must pay, then **move your savings aside right away**, and only then spend on wants.", "Đa số tiêu trước, còn dư mới để dành, mà thường thì chẳng dư. Bạn làm ngược lại: có lương là đóng các khoản bắt buộc, rồi **cất ngay phần để dành**, xong mới tiêu cho sở thích.")} />
    <Fig><div className="art-win art-body"><Rows rows={[
      [t("1 · Money arrives", "1 · Tiền về"), t("$1,000", "10 triệu")],
      [t("2 · Bills you must pay", "2 · Khoản bắt buộc"), t("$500", "5 triệu")],
      [t("3 · Your savings, set aside now", "3 · Cất phần để dành ngay"), t("$200", "2 triệu"), true],
      [t("4 · Free to enjoy", "4 · Thoải mái tiêu"), t("$300", "3 triệu")],
    ]} /></div></Fig>
    <H3 text={t("Income that goes up and down", "Thu nhập lúc nhiều lúc ít")} />
    <P text={t("If you freelance or sell things, use the average of a few months. For example $800, $1,200 and $1,000 add up to $3,000, so plan with $1,000 a month. Keep the extra from good months for slow ones.", "Bạn làm tự do hay buôn bán thì lấy trung bình vài tháng. Ví dụ ba tháng kiếm 8, 12 và 10 triệu, cộng lại 30 triệu, vậy cứ tính mỗi tháng 10 triệu. Tháng khá thì giữ phần dư cho tháng yếu.")} />
    <H3 text={t("What to do now", "Việc cần làm")} />
    <List items={[
      t("Open your banking app and your e-wallet, and look at last month.", "Mở app ngân hàng và ví điện tử, xem lại tháng trước."),
      t("Add up what came in, then needs, wants and debt payments. Don't forget cash.", "Cộng tiền vào, rồi cộng phần nhu cầu, sở thích và trả nợ. Đừng quên tiền mặt."),
      t("Go to the next page and type your numbers.", "Sang trang sau và điền số của bạn."),
    ]} />
  </>;
}

function Quiz1() {
  const t = useT();
  const n = useNames();
  const questions: Question[] = [
    { q: t("You earn $1,200 and spend $900 this month. What is your cash flow?", "Tháng này bạn kiếm 12 triệu và tiêu 9 triệu. Dòng tiền là bao nhiêu?"), options: [t("+$300", "+3 triệu"), t("−$300", "−3 triệu"), t("$2,100", "21 triệu")], right: 0,
      why: t("Money in minus money out: 1,200 − 900 = +300.", "Lấy tiền vào trừ tiền ra: 12 − 9 = +3 triệu.") },
    { q: t("Which one is a want?", "Khoản nào là sở thích?"), options: [t("Rent", "Tiền thuê nhà"), t("Milk tea every afternoon", "Trà sữa mỗi chiều"), t("The power bill", "Tiền điện")], right: 1,
      why: t("You can live without the milk tea. You can't skip rent or power.", "Không uống trà sữa vẫn sống được, còn tiền nhà và tiền điện thì không bỏ được.") },
    { q: t("With 50 / 30 / 20 and $800 a month, how much goes to saving or debt?", "Lương 8 triệu, theo 50 / 30 / 20 thì để dành hoặc trả nợ bao nhiêu?"), options: [t("$400", "4 triệu"), t("$240", "2,4 triệu"), t("$160", "1,6 triệu")], right: 2,
      why: t("20 out of every 100: 800 × 20% = 160.", "Cứ 100 đồng lấy 20: 8 triệu × 20% = 1,6 triệu.") },
    { q: t("What does “pay yourself first” mean?", "“Trả cho mình trước” nghĩa là gì?"), options: [t("Buy yourself a treat as soon as you are paid", "Có lương là tự thưởng món mình thích"), t("After must-pay bills, set savings aside before spending on wants", "Đóng khoản bắt buộc xong thì cất phần để dành, rồi mới tiêu cho sở thích"), t("Spend first, save whatever is left", "Tiêu trước, còn bao nhiêu thì để dành")], right: 1,
      why: t("Saving happens first, so it can't be eaten by wants.", "Phần để dành được cất trước nên sở thích không ăn mất.") },
  ];
  return <>
    <H2 text={n[1]} />
    <H3 text={t("Check what you learned", "Kiểm tra nhanh")} />
    <QuizSet questions={questions} />
    <H3 text={t("Your own cash flow", "Tính dòng tiền của bạn")} />
    <P text={t("Type last month's numbers. They stay on this screen: nothing is saved or sent anywhere.", "Điền số của tháng trước. Số chỉ nằm trên màn hình này, không lưu và không gửi đi đâu.")} />
    <CashFlow />
  </>;
}

// ---------- lessons 2-6: not written yet ----------
function Soon({ page, titleRef }: { page: number } & Partial<TitleRef>) {
  const t = useT();
  const n = useNames();
  return <>
    {titleRef ? <H1 text={n[page]} titleRef={titleRef} /> : <H2 text={n[page]} />}
    <P text={t("This lesson is being written.", "Bài này đang được soạn.")} />
  </>;
}

export const book3: BookContent = {
  gate: 12, // nothing locked: no wallet needed to learn
  saves: [0xfffn], // one save, page 12
  usePageNames: useNames,
  page: (p, which, c): ReactNode => {
    if (p === 0) return which === "learn" ? <Learn1 titleRef={c.titleRef} /> : <Quiz1 />;
    return which === "learn" ? <Soon key={p} page={2 * p} titleRef={c.titleRef} /> : <Soon key={p} page={2 * p + 1} />;
  },
};
