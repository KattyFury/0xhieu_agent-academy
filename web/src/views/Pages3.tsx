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
        {left > 0 ? t("Nice, you have money left. Keep it for the next steps.", "Ngon, còn dư nè. Giữ phần này cho mấy bậc sau.")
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
    <P text={t("I was taught personal finance, but I didn't listen to my teacher, so 2025 hit me hard. That is why I want to share it with you, to build a foundation.", "Mình từng được học về tài chính cá nhân nhưng không nghe lời thầy nên 2025 thua ác. Bởi vậy mình muốn chia sẻ với anh em, để xây nền tảng.")} />
    <P text={t("There are 6 steps. Investing is step 5, so don't rush there. Today is step 1.", "Có 6 bậc. Đầu tư nằm tận bậc 5 nên đừng vội nha. Hôm nay mình đi bậc 1.")} />
    <Fig><Stairs now={1} /></Fig>
    <H3 text={t("How much did you have left last month?", "Tháng trước bạn dư bao nhiêu?")} />
    <P text={t("Can you answer right away? If not, leave coins and stocks alone for now. Take a $1,000 salary:", "Trả lời được liền không? Chưa được thì coin với cổ phiếu cứ để đó đã. Thử với lương 10 triệu nè:")} />
    <Fig><Bars of={10} rows={[
      [t("Rent, food, fuel, power", "Nhà, ăn, xăng, điện"), t("$600", "6 triệu"), 6],
      [t("Coffee, milk tea, online shopping", "Cà phê, trà sữa, Shopee"), t("$300", "3 triệu"), 3],
      [t("Left over", "Còn dư"), t("$100", "1 triệu"), 1],
    ]} /></Fig>
    <P text={t("Money in minus money out is called your **cash flow**. Here it is +$100. Paying debt, the emergency fund, investing later: all of it comes out of this number.", "Tiền vào trừ tiền ra gọi là **dòng tiền**. Ở đây là +1 triệu. Trả nợ, quỹ dự phòng, đầu tư sau này đều lấy từ con số này ra hết.")} />
    <H3 text={t("A mark to compare with: 50 / 30 / 20", "Mốc để so: 50 / 30 / 20")} />
    <P text={t("Out of every 100 you earn:", "Cứ 100 đồng kiếm được thì:")} />
    <Fig><Bars of={100} rows={[
      [t("Needs (can't skip)", "Nhu cầu (không bỏ được)"), "50", 50],
      [t("Wants (nice, but can skip)", "Sở thích (vui, bỏ cũng được)"), "30", 30],
      [t("Saving or paying debt", "Để dành hoặc trả nợ"), "20", 20],
    ]} /></Fig>
    <P text={t("This is not a law. With a small salary, needs can easily take 70, and that is normal. Saving 5 still counts, raise it when you earn more.", "Không phải luật đâu. Lương còn thấp thì riêng nhu cầu ăn tới 70 là chuyện thường. Để được 5 đồng cũng tính, kiếm khá hơn thì tăng lên.")} />
    <H3 text={t("Set it aside first, spend after", "Cất trước, tiêu sau")} />
    <P text={t("Waiting until the end of the month to save what is left usually means nothing is left. So do it the other way round:", "Đợi cuối tháng dư mới để dành thì thường là chẳng dư. Cho nên làm ngược lại:")} />
    <Fig><div className="art-win art-body"><Rows rows={[
      [t("1 · Salary arrives", "1 · Lương về"), t("$1,000", "10 triệu")],
      [t("2 · Pay what you must", "2 · Đóng khoản bắt buộc"), t("$600", "6 triệu")],
      [t("3 · Set savings aside now", "3 · Cất phần để dành liền"), t("$100", "1 triệu"), true],
      [t("4 · The rest is yours", "4 · Còn lại xài thoải mái"), t("$300", "3 triệu")],
    ]} /></div></Fig>
    <P text={t("This is called **paying yourself first**.", "Cái này gọi là **trả cho mình trước**.")} />
    <P text={t("Income up and down? Take the average of 3 months. $800, $1,200, $1,000 → plan with $1,000. Keep the extra from good months for slow ones.", "Thu nhập lúc nhiều lúc ít thì lấy trung bình 3 tháng. 8, 12, 10 triệu → cứ tính 10 triệu một tháng. Tháng ngon thì giữ phần dư cho tháng yếu.")} />
    <H3 text={t("Do this now", "Làm liền nè")} />
    <List items={[
      t("Open your banking app and e-wallet, look at last month.", "Mở app ngân hàng với ví điện tử, coi lại tháng trước."),
      t("Add up money in, needs, wants, debt payments. Don't forget cash.", "Cộng tiền vào, nhu cầu, sở thích, trả nợ. Nhớ tính cả tiền mặt."),
      t("Go to the next page and type the numbers in.", "Sang trang sau điền số vô."),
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
