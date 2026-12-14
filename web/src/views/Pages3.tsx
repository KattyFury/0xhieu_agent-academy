// Course #3 "Personal finance": 6 lessons = learn page + quiz page, one save on page 12 (on-chain bookId 4).
// The Vietnamese text is the owner's approved document (2026-12-10): do not reword it. English is its own version for readers outside Vietnam:
// own USD amounts and no Vietnam-only content (owner 2026-12-11).
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { useLang, useT } from "../i18n";
import { H1, H2, List, P, S, SaveHelp, SaveStep, Steps, type BookContent, type Ctx, type TitleRef } from "./Pages";
import { Fig, Rows } from "./Art";

/** Section heading. A leading "1. " moves into the Magazine gutter as the section number (same words, number shown big). */
const H3 = ({ text }: { text: string }) => { const m = text.match(/^(\d+)\.\s+(.*)$/); return <h3 className="t-header" data-n={m?.[1]}>{m ? m[2] : text}</h3>; };
const LESSONS = 6;

function useTitles() {
  const t = useT();
  return [
    t("Managing cash flow", "Quản lý dòng tiền"),
    t("Managing personal debt", "Quản lý nợ cá nhân"),
    t("Emergency fund", "Quỹ dự phòng"),
    t("Covering risks and preparing for big costs", "Che chắn rủi ro và chuẩn bị chi phí lớn"),
    t("Before you invest", "Trước khi đầu tư"),
    t("Financial freedom", "Tự do tài chính"),
  ];
}
function useNames() {
  const t = useT();
  return useTitles().flatMap((s, i) => [s, `${t("Quiz", "Bài tập")} 0${i + 1}: ${s}`]);
}

/** Amounts: m = millions as written in the Vietnamese text (English has its own USD amounts at US living costs, not a conversion), cash = a typed number. */
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
function useMoney() {
  const t = useT();
  const locale = t("en-US", "vi-VN");
  return {
    m: (vi: number, en: number) => t(usd(en), `${vi.toLocaleString("vi-VN")} triệu`),
    cash: (n: number) => t(usd(Math.round(n)), `${Math.round(n).toLocaleString("vi-VN")}đ`),
    num: (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 }),
  };
}

// ---------- drawings ----------
type Bar = { label: string; value: string; n: number; note?: string; tone?: "good" | "bad" };
/** Horizontal bars; `of` = the amount that fills the whole width. */
function Bars({ of, rows }: { of: number; rows: Bar[] }) {
  return (
    <div className="art-win art-body">
      {rows.map((r) => (
        <div key={r.label} className={`fin-bar ${r.tone ?? ""}`}>
          <p className="art-row t-content"><span>{r.label}</span><strong>{r.value}</strong></p>
          <div aria-hidden><i style={{ width: `${Math.max(0, Math.min(100, of ? (r.n / of) * 100 : 0))}%` }} /></div>
          {r.note && <p className="t-secondary">{r.note}</p>}
        </div>
      ))}
    </div>
  );
}
/** Lesson picture (Magazine): key figures as big numbers between black lines, label above, note below. */
const Pic = ({ rows, note }: { of: number; rows: Bar[]; note?: string }) => <Fig>
  <dl className="mg-figs">{rows.map((r) => <div key={r.label} className={r.tone ?? ""}><dt className="mg-label">{r.label}</dt><dd className="mg-fig">{r.value}</dd>{r.note && <dd className="mg-note">{r.note}</dd>}</div>)}</dl>
  {note && <p className="t-secondary">{note}</p>}
</Fig>;

/** Boxes joined by arrows, with a label above. */
function Chain({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="fin-chain">
      <p className="sw-label">{label}</p>
      <ol>{items.map((s, i) => <li key={s}>{i > 0 && <ArrowRight size={16} aria-hidden />}<span className="t-content">{s}</span></li>)}</ol>
    </div>
  );
}

/** Stairs, step 1 at the bottom. */
function Stairs({ steps }: { steps: string[] }) {
  return (
    <ol className="fin-stairs">
      {steps.map((s, i) => <li key={s} className="t-content" style={{ marginLeft: i ? `var(--ds-space-${[8, 16, 24, 32, 48][i - 1]})` : 0 }}><span className="sw-label">{i + 1}</span>{s}</li>)}
    </ol>
  );
}

// ---------- calculators (nothing is stored or sent) ----------
/** Vietnamese money fields are typed in millions (15 = 15 triệu, 0,5 = 500 nghìn); English ones in plain dollars. `plain` = fields that are not money; `decimal` = of those, the ones that take decimals (a rate). */
function Calc({ title, fields, hints, plain = [], decimal = [], result }: { title: string; fields: string[]; hints?: string[]; plain?: number[]; decimal?: number[]; result: (v: number[], filled: boolean[]) => ReactNode }) {
  const t = useT();
  const { num } = useMoney();
  const { lang } = useLang();
  const million = (i: number) => lang === "vi" && !plain.includes(i);
  const [v, setV] = useState(() => fields.map(() => ""));
  useEffect(() => setV(fields.map(() => "")), [lang]); // eslint-disable-line react-hooks/exhaustive-deps -- the unit changes with the language
  const typed = (i: number) => million(i) || decimal.includes(i); // shown as typed, one decimal mark
  const value = (x: string, i: number) => (million(i) ? Math.round(Number(x.replace(",", ".")) * 1e6) : Number(x.replace(",", ".")));
  const clean = (x: string, i: number) => {
    if (!typed(i)) return x.replace(/\D/g, "").slice(0, 12);
    const [whole, ...rest] = x.replace(/[^\d.,]/g, "").split(/[.,]/);
    return (rest.length ? `${whole || "0"}${lang === "vi" ? "," : "."}${rest.join("")}` : whole).slice(0, 9);
  };
  return <>
    <h4 className="mg-sub">{title}</h4>
    <div className="fin-form">
      {fields.map((l, i) => (
        <label key={l} className="t-content">{l}
          {hints && <span className="t-secondary">{hints[i]}</span>}
          <span className="fin-input">
            <input className="input t-content" inputMode={typed(i) ? "decimal" : "numeric"} placeholder="0" value={typed(i) || v[i] === "" ? v[i] : num(Number(v[i]))}
              onChange={(e) => setV(v.map((x, j) => (j === i ? clean(e.target.value, i) : x)))} />
            {million(i) && <span className="t-secondary">triệu</span>}
          </span>
        </label>
      ))}
    </div>
    <div role="status">{result(v.map(value), v.map((x) => x !== ""))}</div>
    <p className="t-secondary">{t("Your numbers stay on this screen. Nothing is saved or sent.", "Số bạn nhập chỉ nằm trên màn hình này, không lưu và không gửi đi đâu.")}</p>
  </>;
}
const Line = ({ label, value }: { label: string; value: string }) => <p className="art-row t-content fin-line"><span>{label}</span><strong>{value}</strong></p>;

function CashCalc() {
  const t = useT();
  const { cash, num } = useMoney();
  return (
    <Calc title={t("Cash flow calculator", "Máy tính dòng tiền")}
      fields={[t("Income after tax", "Thu nhập sau thuế"), t("Essential costs", "Chi phí thiết yếu"), t("Wants", "Chi phí sở thích"), t("Debt payments", "Khoản trả nợ")]}
      hints={[
        t("Salary, rent you receive, bank interest, side jobs, business.", "Lương, tiền cho thuê nhà, lãi gửi ngân hàng, làm thêm, kinh doanh."),
        t("Must pay to live: rent, food, power and water, transport.", "Bắt buộc phải có để sống: tiền nhà, ăn uống, điện nước, đi lại."),
        t("You can live without it: coffee, travel, fun, shopping.", "Không có vẫn sống được: cà phê, du lịch, giải trí, mua sắm."),
        t("Loan and card payments due this month.", "Tiền vay, trả góp, thẻ tín dụng phải trả trong tháng."),
      ]}
      result={([income, needs, wants, debt]) => {
        const out = needs + wants + debt, left = income - out;
        if (!income && !out) return null;
        const row = (label: string, n: number, tone?: "good" | "bad"): Bar => ({ label, value: income ? `${cash(n)} · ${num((n / income) * 100)}%` : cash(n), n, tone });
        return <>
          <Line label={t("Total money out", "Tổng tiền ra")} value={cash(out)} />
          <Line label={left < 0 ? t("Short by", "Còn thiếu") : t("Money left", "Tiền còn lại")} value={cash(Math.abs(left))} />
          <Bars of={income || out} rows={[row(t("Essentials", "Thiết yếu"), needs), row(t("Wants", "Sở thích"), wants), row(t("Debt", "Trả nợ"), debt),
            left < 0 ? row(t("Shortfall", "Thiếu hụt"), -left, "bad") : row(t("Left", "Còn lại"), left, "good")]} />
          {left > 0 && <p className="t-content">{t(`You could save up to ${cash(left * 12)} a year if you keep this cash flow.`, `Bạn có thể tích lũy tối đa ${cash(left * 12)} mỗi năm nếu duy trì dòng tiền này.`)}</p>}
        </>;
      }} />
  );
}

function InterestCalc() {
  const t = useT();
  const { cash } = useMoney();
  return (
    <Calc title={t("What does a loan cost in a year?", "Vay một năm tốn bao nhiêu lãi?")} fields={[t("Amount borrowed", "Số tiền vay"), t("Interest rate (% a year)", "Lãi suất (%/năm)")]} plain={[1]} decimal={[1]}
      result={([debt, rate]) => debt > 0 && rate > 0 && <>
        <Line label={t("Interest for one year", "Tiền lãi một năm")} value={cash((debt * rate) / 100)} />
        <Line label={t("Total to pay back", "Tổng phải trả")} value={cash(debt * (1 + rate / 100))} />
        <p className="t-secondary">{t("Simple interest, balance unchanged, fees not included.", "Lãi đơn, dư nợ không đổi, chưa tính phí.")}</p>
      </>} />
  );
}

function FundCalc() {
  const t = useT();
  const { cash } = useMoney();
  const note = (text: string) => <p className="t-secondary">{text}</p>;
  return (
    <Calc title={t("Your emergency fund", "Tính quỹ dự phòng của bạn")} plain={[3]}
      fields={[t("Income a month", "Thu nhập mỗi tháng"), t("Essential costs a month", "Chi phí thiết yếu mỗi tháng"), t("Required debt payments a month", "Tiền trả nợ bắt buộc mỗi tháng"), t("Months to cover", "Số tháng dự phòng"), t("Already saved", "Số tiền đang có"), t("You can add each month", "Mỗi tháng góp được")]}
      result={([income, costs, debt, months, have, add], [hasIncome, , , , , hasAdd]) => {
        const goal = (costs + debt) * months, missing = Math.max(0, goal - have);
        if (!goal) return null;
        const left = income - costs - debt;
        const use = hasAdd ? Math.min(add, left) : left; // you cannot add more than what is left over
        return <>
          <Line label={t("Target", "Mục tiêu")} value={cash(goal)} />
          <Line label={t("Still missing", "Còn thiếu")} value={cash(missing)} />
          {missing > 0 && (!hasIncome
            ? note(t("Enter your income to see how long it takes.", "Nhập thu nhập để biết bao lâu thì đủ quỹ."))
            : left <= 0
              ? note(t("Your income leaves nothing after costs and debt, so you can't add to the fund yet. Go back to lesson 1 and fix your cash flow.", "Thu nhập trừ chi phí và nợ không còn đồng nào, nên chưa góp được. Quay lại bài 1 để chỉnh dòng tiền."))
              : <>
                <Line label={t("Money you can save each month", "Tiền tiết kiệm được mỗi tháng")} value={cash(left)} />
                {hasAdd && add > left && note(t(`You only have ${cash(left)} left a month, so you can't add more than that.`, `Mỗi tháng bạn chỉ tiết kiệm được ${cash(left)} nên không góp hơn được.`))}
                {!hasAdd && note(t("Counted as if you add everything left after essentials and debt.", "Đang tính như bạn góp hết số tiền còn lại sau chi thiết yếu và trả nợ."))}
                {use > 0
                  ? <Line label={t("Months to go", "Số tháng cần thêm")} value={String(Math.ceil(missing / use))} />
                  : note(t("With nothing to add each month, there is no finish date yet.", "Chưa có tiền góp mỗi tháng thì chưa ước tính được ngày đủ quỹ."))}
              </>)}
        </>;
      }} />
  );
}

function SinkingCalc() {
  const t = useT();
  const { cash } = useMoney();
  return (
    <Calc title={t("How much to set aside each month", "Mỗi tháng cần dành bao nhiêu")} plain={[2]}
      fields={[t("Target amount", "Số tiền mục tiêu"), t("Already saved", "Số tiền đã có"), t("Months left", "Số tháng còn lại"), t("You save each month now", "Mỗi tháng đang tiết kiệm được")]}
      result={([goal, have, months, left], [, , hasMonths, hasLeft]) => {
        const missing = Math.max(0, goal - have);
        if (!goal) return null;
        if (!missing) return <Line label={t("Still missing", "Còn thiếu")} value={cash(0)} />;
        if (!hasMonths) return null;
        if (!(months > 0)) return <Line label={t("Due now, still missing", "Đã đến hạn, còn thiếu")} value={cash(missing)} />;
        const each = missing / months;
        return <>
          <Line label={t("Each month", "Mỗi tháng")} value={cash(each)} />
          {hasLeft && <p className="t-secondary">{left >= each
            ? t("What you have left over is enough.", "Số tiền bạn tiết kiệm được mỗi tháng là đủ để góp.")
            : t(`You are ${cash(each - left)} short each month. Push the date back, aim lower or fix your cash flow first.`, `Mỗi tháng còn thiếu ${cash(each - left)}. Lùi ngày mua, giảm mục tiêu hoặc chỉnh dòng tiền trước.`)}</p>}
        </>;
      }} />
  );
}

function CoverCalc() {
  const t = useT();
  const { cash, num } = useMoney();
  return (
    <Calc title={t("How far are you?", "Tính xem bạn đang cách bao xa")} fields={[t("Total costs a month", "Tổng chi phí mỗi tháng"), t("Net passive income a month", "Thu nhập thụ động ròng mỗi tháng")]}
      result={([costs, passive]) => costs > 0 && <>
        <Line label={t("Costs covered", "Tỷ lệ bao phủ chi phí")} value={`${num((passive / costs) * 100)}%`} />
        <Line label={t("Gap each month", "Khoảng thiếu mỗi tháng")} value={cash(Math.max(0, costs - passive))} />
      </>} />
  );
}

// ---------- quiz ----------
export type Question = { q: ReactNode; options: string[]; right: number; why: ReactNode };

function useQuestions(lesson: number): Question[] {
  const t = useT();
  const one = (q: [string, string], options: [string, string][], right: number, why: [string, string]): Question =>
    ({ q: t(...q), options: options.map((o) => t(...o)), right, why: t(...why) });
  const same = (s: string): [string, string] => [s, s];
  switch (lesson) {
    case 0: return [
      one(["You earn $4,000 a month and spend $3,200. What is your cash flow?", "Bạn kiếm được 12 triệu/tháng và tiêu hết 9 triệu. Dòng tiền của bạn là bao nhiêu?"],
        [["Plus $800", "Dương 3 triệu"], ["Minus $800", "Âm 3 triệu"], ["Plus $3,200", "Dương 9 triệu"]], 0, ["$4,000 minus $3,200 leaves you $800.", "Lấy 12 triệu trừ 9 triệu, bạn còn 3 triệu."]),
      one(["You want a new phone although your current one still does the job. Which group is this?", "Bạn muốn mua điện thoại mới dù điện thoại hiện tại vẫn đáp ứng tốt nhu cầu. Khoản chi này thuộc nhóm nào?"],
        [["Essential need", "Nhu cầu thiết yếu"], ["Want", "Sở thích"], ["Savings", "Tiết kiệm"]], 1, ["You want the new phone but don't really need it yet.", "Bạn muốn có chiếc máy mới nhưng chưa thực sự cần nó."]),
      one(["With Pay Yourself First, what do you do when your salary arrives?", "Theo phương pháp Pay Yourself First, bạn nên làm gì khi nhận lương?"],
        [["Spend freely, then save what is left", "Chi tiêu thoải mái rồi tiết kiệm phần còn lại"], ["Invest all of it", "Dùng toàn bộ tiền để đầu tư"], ["Set a suitable amount aside first, then plan your spending", "Dành trước một khoản tiết kiệm phù hợp rồi lên kế hoạch chi tiêu"]], 2,
        ["You save on purpose and still cover what you must.", "Bạn chủ động tích lũy mà vẫn bảo đảm các nghĩa vụ cần thiết."]),
      one(["This month you made $10,000 from an airdrop (free tokens), but you usually earn about $3,000 a month. What should you do?", "Tháng này bạn kiếm được 50 triệu từ airdrop (token được tặng miễn phí), nhưng thu nhập thường xuyên chỉ khoảng 10 triệu/tháng. Bạn nên làm gì?"],
        [["Raise your lifestyle to $10,000 a month", "Nâng mức sống lên 50 triệu/tháng"], ["Budget on a careful income figure", "Lập ngân sách dựa trên mức thu nhập thận trọng"], ["Treat $10,000 as your fixed income from now on", "Xem 50 triệu là thu nhập cố định từ nay về sau"]], 1,
        ["A one-off windfall should not create long-term fixed costs.", "Khoản thu bất thường không nên tạo ra chi phí cố định lâu dài."]),
    ];
    case 1: return [
      one(["You borrow $5,000 at 20% a year, balance unchanged, no fees. Interest for one year?", "Vay 10 triệu, lãi 20%/năm, dư nợ không đổi và không có phí. Tiền lãi một năm?"],
        [["$100", "200 nghìn"], ["$1,000", "2 triệu"], ["$6,000", "12 triệu"]], 1, ["$5,000 × 20% = $1,000.", "10 triệu × 20% = 2 triệu."]),
      one(["Three debts at 12%, 18% and 25%, all else equal. With Avalanche, which gets the extra money first?", "Ba khoản nợ lãi 12%, 18%, 25%, điều kiện khác giống nhau. Theo Avalanche, ưu tiên trả thêm khoản nào?"],
        [["The 25% debt", "Khoản 25%"], ["The 12% debt", "Khoản 12%"], ["The 18% debt", "Khoản 18%"]], 0,
        ["The highest rate usually costs the most on every unit you owe.", "Khoản lãi cao nhất thường tốn nhiều chi phí nhất trên mỗi đồng dư nợ."]),
      one(["What is good about Snowball?", "Snowball có lợi thế gì?"],
        [["It always costs the least interest", "Luôn ít tốn lãi nhất"], ["Other debts don't need to be paid on time", "Không cần trả đúng hạn các khoản khác"], ["Small debts are cleared early, which keeps you going", "Sớm trả hết những khoản nhỏ, tạo động lực"]], 2,
        ["Seeing fewer debts can help you stick to the plan.", "Nhìn thấy số khoản nợ giảm có thể giúp bạn duy trì kế hoạch."]),
      one(["You have $10,000, borrow another $10,000 to invest, and the asset falls 50%. After repaying the principal, what is left (interest not counted)?", "Có 50 triệu, vay thêm 50 triệu đầu tư, tài sản giảm 50%. Sau khi trả nợ gốc còn bao nhiêu, chưa tính lãi?"],
        [["Nothing", "0 đồng"], ["$5,000", "25 triệu"], ["$10,000", "50 triệu"]], 0, ["The asset is now $10,000, exactly what you borrowed.", "Tài sản còn 50 triệu, bằng đúng khoản nợ gốc."]),
    ];
    case 2: return [
      one(["Essential costs $2,500, debt payments $500 (not included), 6 months of cover. The target is?", "Chi thiết yếu 8 triệu, trả nợ 2 triệu chưa tính trong đó, chọn 6 tháng dự phòng. Mục tiêu là?"],
        [["$15,000", "48 triệu"], ["$18,000", "60 triệu"], ["$3,000", "12 triệu"]], 1, ["($2,500 + $500) × 6 = $18,000.", "(8 + 2) × 6 = 60 triệu."]),
      one(["When is it right to use the emergency fund?", "Tình huống nào phù hợp để dùng quỹ dự phòng?"],
        [["Crypto prices fall hard", "Thấy giá crypto giảm mạnh"], ["Buying a new phone because you like it", "Mua điện thoại mới theo sở thích"], ["You lost your job and need to pay rent", "Mất việc và cần trả tiền nhà"]], 2,
        ["This is an essential need caused by losing your income.", "Đây là nhu cầu thiết yếu phát sinh do mất thu nhập."]),
      one(["Someone with unsteady income and a small child should consider what?", "Người thu nhập bấp bênh và có con nhỏ nên cân nhắc điều gì?"],
        [["They may need more months of cover", "Có thể cần nhiều tháng dự phòng hơn"], ["Exactly one month is enough", "Chỉ cần đúng một tháng"], ["No fund is needed if they own investments", "Không cần dự phòng nếu có tài sản đầu tư"]], 0,
        ["How long it takes to earn again and your family duties both affect the amount.", "Thời gian phục hồi thu nhập và trách nhiệm gia đình ảnh hưởng tới mức dự phòng."]),
      one(["The fund is $4,800 short and you add $600 a month. How long, if nothing changes?", "Quỹ còn thiếu 24 triệu, góp 3 triệu/tháng. Cần bao lâu nếu không có thay đổi?"],
        [["6 months", "6 tháng"], ["8 months", "8 tháng"], ["12 months", "12 tháng"]], 1, ["$4,800 ÷ $600 = 8 months.", "24 ÷ 3 = 8 tháng."]),
    ];
    case 3: return [
      one(["What does having health insurance mean?", "Có BHYT có nghĩa là gì?"],
        [["Every bill is free", "Mọi hóa đơn đều miễn phí"], ["You are supported within the set scope, benefit level and conditions", "Được hỗ trợ theo phạm vi, mức hưởng và điều kiện quy định"], ["You never need money for any medical cost", "Không cần chuẩn bị tiền cho bất kỳ chi phí y tế nào"]], 1,
        ["Health insurance does not automatically pay every cost in full.", "BHYT không mặc định thanh toán toàn bộ mọi chi phí."]),
      one(["School fees are due in six months. How do you prepare?", "Cần đóng học phí sau sáu tháng. Nên chuẩn bị bằng cách nào?"],
        [["Set up a sinking fund", "Lập quỹ chi tiêu định trước"], ["Wait until due, then use the emergency fund", "Đợi đến hạn rồi dùng quỹ dự phòng"], ["Treat it as a cost no one could predict", "Coi đây là khoản không thể dự đoán"]], 0,
        ["School fees are known ahead, so they get their own fund.", "Học phí đã biết trước nên có quỹ riêng."]),
      one(["Target $3,000, you have $1,000, 5 months left. How much a month?", "Mục tiêu 15 triệu, đã có 5 triệu, còn 5 tháng. Cần góp bao nhiêu?"],
        [["$200 a month", "1 triệu/tháng"], ["$600 a month", "3 triệu/tháng"], ["$400 a month", "2 triệu/tháng"]], 2, ["($3,000 − $1,000) ÷ 5 = $400 a month.", "(15 − 5) ÷ 5 = 2 triệu/tháng."]),
      one(["Before buying health insurance, what should you read?", "Trước khi mua bảo hiểm sức khỏe, thông tin nào cần xem?"],
        [["Only the price", "Chỉ giá phí"], ["Benefits, limits, exclusions and waiting periods", "Quyền lợi, giới hạn, loại trừ và thời gian chờ"], ["Only the adverts", "Chỉ hình ảnh quảng cáo"]], 1,
        ["These terms decide when the policy helps you and by how much.", "Những điều khoản này quyết định hợp đồng hỗ trợ bạn khi nào và bao nhiêu."]),
    ];
    case 4: return [
      one(["You need exactly $8,000 for school fees in three months. Where should that money wait for those three months?", "Ba tháng nữa bạn cần đúng 30 triệu để đóng học phí. Trong ba tháng chờ đó, nên để số tiền này ở đâu?"],
        [["In crypto, hoping it rises fast", "Mua crypto, hy vọng giá tăng thật nhanh"], ["Somewhere safe where you can take it out on the due date, such as a bank deposit", "Để chỗ an toàn, rút ra được đúng ngày cần, ví dụ gửi ngân hàng"], ["In shares, because they earn more over the long run", "Mua cổ phiếu, vì giữ lâu dài thường lời hơn"]], 1,
        ["Three months is too short: if the price is low on the very day the fee is due, you will not have enough. Money you need soon should be kept safe, not used to chase profit.", "Ba tháng là quá ngắn: nếu đúng ngày đóng học phí mà giá đang thấp thì bạn sẽ không đủ tiền. Tiền cần dùng sớm thì phải giữ an toàn, đừng đem đi tìm lợi nhuận."]),
      one(["$10,000 grows a fixed 5% a year for two years, all interest reinvested. What do you end with?", "10 triệu tăng cố định 5%/năm trong hai năm, tái đầu tư toàn bộ lãi. Số tiền cuối kỳ là?"],
        [["$11,000", "11 triệu"], ["$10,500", "10,5 triệu"], ["$11,025", "11,025 triệu"]], 2, ["$10,000 × 1.05 × 1.05 = $11,025.", "10 triệu × 1,05 × 1,05 = 11,025 triệu."]),
      one(["You hold 20 different crypto tokens. Are you well diversified, and what kind of investing is crypto?", "Bạn đang giữ 20 token crypto khác nhau. Như vậy đã đa dạng hóa tốt chưa, và crypto thuộc loại đầu tư nào?"],
        [["Yes, 20 tokens is enough to be safe", "Rồi, 20 token là đủ an toàn"], ["No. Crypto is high-risk investing, and when the market falls most tokens fall together, so 20 tokens still share one risk", "Chưa. Crypto là đầu tư mạo hiểm, khi thị trường giảm thì đa số token giảm cùng lúc, nên 20 token vẫn chung một rủi ro"], ["Yes, because tokens always move in opposite directions", "Rồi, vì các token luôn lên xuống ngược chiều nhau"]], 1,
        ["Holding many tokens does not remove the risk the whole crypto market shares. Only put in money you can afford to lose completely.", "Giữ nhiều token không làm mất rủi ro chung của cả thị trường crypto. Chỉ bỏ vào số tiền bạn mất sạch cũng không ảnh hưởng cuộc sống."]),
      one(["An asset drops from $20,000 to $10,000. How much must it rise from $10,000 to break even?", "Một tài sản giảm từ 100 triệu xuống 50 triệu. Cần tăng bao nhiêu từ mức 50 triệu để hòa vốn?"],
        [same("50%"), same("100%"), same("150%")], 1, ["Adding $10,000 to the $10,000 you have left is 100%.", "Tăng thêm 50 triệu trên số vốn còn lại 50 triệu tương đương 100%."]),
    ];
    default: return [
      one(["Costs are $4,000 a month, net passive income $800. How much is covered?", "Chi 15 triệu/tháng, thu nhập thụ động ròng 3 triệu. Tỷ lệ bao phủ là?"],
        [same("15%"), same("20%"), same("80%")], 1, ["$800 ÷ $4,000 × 100% = 20%.", "3 ÷ 15 × 100% = 20%."]),
      one(["Costs are $3,000 a month, net passive income $1,200. What is the monthly gap?", "Chi 10 triệu/tháng, nguồn thu thụ động ròng 4 triệu. Còn thiếu bao nhiêu trên mỗi tháng?"],
        [["$1,800", "6 triệu"], ["$1,200", "4 triệu"], ["$4,200", "14 triệu"]], 0, ["$3,000 − $1,200 = $1,800.", "10 − 4 = 6 triệu."]),
      one(["Costs are $36,000 a year and you assume taking out 3% of your capital each year. The reference capital is?", "Chi 120 triệu/năm và giả định rút 3% giá trị vốn mỗi năm. Vốn tham chiếu ban đầu là?"],
        [["$108,000", "360 triệu"], ["$360,000", "1,2 tỷ"], ["$1,200,000", "4 tỷ"]], 2, ["$36,000 ÷ 0.03 = $1,200,000, under this example assumption.", "120 triệu ÷ 0,03 = 4 tỷ, theo giả định minh họa."]),
      one(["Passive income just covers this month's spending. What does that mean?", "Thu nhập thụ động vừa đủ chi tiêu tháng này có nghĩa là?"],
        [["You surely never need to work again", "Chắc chắn không cần làm việc thêm suốt đời"], ["You reached a milestone but should check how lasting it is and the risks", "Đã đạt một mốc nhưng cần kiểm tra tính bền vững và rủi ro"], ["You no longer need an emergency fund", "Không còn cần quỹ dự phòng"]], 1,
        ["Both costs and income can change in the future.", "Chi phí và thu nhập tương lai đều có thể thay đổi."]),
    ];
  }
}

// Lessons whose quiz was fully answered, kept in this browser (one store per course). Page 12 needs all six before the save.
const passedLessons = (store: string): number[] => {
  if (new URLSearchParams(location.search).get("qa") === "passed") return [...Array(LESSONS).keys()];
  return (localStorage.getItem(store) ?? "").split(",").filter(Boolean).map(Number);
};

// Right answers per lesson, kept in this browser so a reload does not start the quiz again.
const savedRight = (store: string, lesson: number): number[] => {
  try { const v = JSON.parse(localStorage.getItem(`${store}.right`) ?? "{}")[lesson]; return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : []; } catch { return []; }
};
const saveRight = (store: string, lesson: number, right: number[]) => {
  try { const all = JSON.parse(localStorage.getItem(`${store}.right`) ?? "{}"); all[lesson] = right; localStorage.setItem(`${store}.right`, JSON.stringify(all)); } catch { /* not remembered */ }
};

/** One question: a wrong pick says so and can be retried; the right pick shows why. */
function Quiz({ no, q, solved, onRight }: { no: number; q: Question; solved: boolean; onRight: () => void }) {
  const t = useT();
  const [picked, setPicked] = useState<number | null>(solved ? q.right : null);
  const ok = picked === q.right;
  return (
    <div className="fin-q">
      <p className="t-content"><strong>{t("Question", "Câu")} {no}. {q.q}</strong></p>
      <div className="fin-opts">
        {q.options.map((o, i) => (
          <button key={o} type="button" className={`fin-opt t-content ${picked === i ? (ok ? "right" : "wrong") : ""}`} aria-pressed={picked === i}
            onClick={() => { setPicked(i); if (i === q.right) onRight(); }}>
            {picked === i && (ok ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />)}<span>{"ABC"[i]}. {o}</span>
          </button>
        ))}
      </div>
      {picked !== null && <p className="t-content" role="status">{ok ? <><strong>{t("Correct.", "Đúng.")}</strong> {q.why}</> : t("Not correct. Try again.", "Chưa đúng, chọn lại nha.")}</p>}
    </div>
  );
}

export function QuizList({ store, lesson, questions, onPass }: { store: string; lesson: number; questions: Question[]; onPass?: () => void }) {
  const t = useT();
  const [right, setRight] = useState<number[]>(() => savedRight(store, lesson));
  const all = right.length === questions.length;
  useEffect(() => {
    if (!all) return;
    const done = passedLessons(store);
    if (!done.includes(lesson)) localStorage.setItem(store, [...done, lesson].join(","));
    onPass?.();
  }, [all, lesson]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    {questions.map((q, i) => <Quiz key={i} no={i + 1} q={q} solved={right.includes(i)} onRight={() => { if (right.includes(i)) return; const next = [...right, i]; setRight(next); saveRight(store, lesson, next); }} />)}
    <p className="bk-result t-content" role="status"><Check size={18} aria-hidden /><span>{t(`${right.length}/${questions.length} correct`, `${right.length}/${questions.length} câu đúng`)}</span></p>
  </>;
}

function QuizSet({ lesson }: { lesson: number }) {
  return <QuizList store="academy.quiz3" lesson={lesson} questions={useQuestions(lesson)} />;
}

// ---------- learn pages ----------
function Learn1() {
  const t = useT();
  const { m } = useMoney();
  return <>
    <P text={t("I was taught personal finance, but I didn't listen to my teacher, so 2025 hit me hard. That is why I want to share this knowledge with you, so that everyone can build a solid financial foundation before thinking about investing and getting rich.", "Mình từng được học về tài chính cá nhân nhưng không nghe lời thầy nên 2025 thua ác. Bởi vậy mình muốn chia sẻ với anh em những kiến thức này để mọi người có thể xây dựng nền tảng tài chính vững chắc cho bản thân trước khi nghĩ đến chuyện đầu tư và làm giàu.")} />
    <H3 text={t("1. Where is your money going?", "1. Tiền của bạn đang đi đâu?")} />
    <P text={t("Cash flow is simply the money going into and out of your pocket. Picture water flowing into a bucket and out of it: when more comes in than goes out, the bucket slowly fills up.", "Dòng tiền (Cash Flow) đơn giản là số tiền đi vào và đi ra khỏi túi bạn. Hình dung như nước chảy vào và chảy ra khỏi một cái xô: nước vào nhiều hơn nước ra thì xô đầy dần lên.")} />
    <P text={t("**Income** is all the money coming in: salary, rent from a house you let out, bank deposit interest, side jobs, business and so on.", "**Thu nhập** là mọi khoản tiền đi vào: lương, tiền cho thuê nhà, lãi gửi ngân hàng, làm thêm, kinh doanh…")} />
    <P text={t("For example, you earn $4,000 a month and spend $3,200, so you have $800 left.", "Ví dụ mỗi tháng bạn kiếm được 15 triệu, tiêu hết 12 triệu thì bạn còn lại 3 triệu.")} />
    <Pic of={15} rows={[
      { label: t("Income", "Thu nhập"), value: `+${m(15, 4000)}`, n: 15 },
      { label: t("Spending", "Chi tiêu"), value: `−${m(12, 3200)}`, n: 12 },
      { label: t("Money left", "Tiền còn lại"), value: m(3, 800), n: 3, tone: "good" },
    ]} />
    <P text={t("If you earn more than you spend, your cash flow is positive. If you spend more than you earn, it is negative and you have to use savings or borrow to cover it.", "Nếu kiếm nhiều hơn tiêu, bạn có dòng tiền dương. Nếu tiêu nhiều hơn kiếm, bạn có dòng tiền âm và phải lấy tiền tích lũy ra dùng hoặc vay mượn để bù đắp.")} />
    <P text={t("Someone who earns $4,000 and spends $3,000 saves more than someone who earns $12,000 and spends $11,500.", "Một người kiếm 15 triệu, tiêu 10 triệu sẽ tích lũy được nhiều hơn một người kiếm 50 triệu nhưng tiêu hết 48 triệu.")} />
    <P text={t("So how much you earn is one thing, and how much you keep is another.", "Cho nên kiếm được bao nhiêu tiền là một chuyện, giữ lại được bao nhiêu tiền lại là chuyện khác.")} />
    <H3 text={t("2. How should you split your money?", "2. Nên chia tiền như thế nào?")} />
    <P text={t("A fairly common method for beginners is called **50/30/20**.", "Có một phương pháp quản lý chi tiêu khá phổ biến dành cho người mới, gọi là **50/30/20**.")} />
    <P text={t("With this method, your income after tax (what you really take home once tax is paid) is split into 3 parts. Example: $4,000 a month.", "Theo phương pháp này, thu nhập sau thuế của bạn (số tiền thật sự bạn cầm về, sau khi đã đóng thuế) được chia thành 3 phần. Ví dụ thu nhập 15 triệu/tháng:")} />
    <Pic of={100} rows={[
      { label: t("50% · Needs", "50% · Nhu cầu thiết yếu (Needs)"), value: m(7.5, 2000), n: 50, note: t("Rent, food, power and water, transport, required debt payments.", "Tiền nhà, ăn uống, điện nước, đi lại, khoản nợ bắt buộc phải trả.") },
      { label: t("30% · Wants", "30% · Sở thích (Wants)"), value: m(4.5, 1200), n: 30, note: t("Nice to have, you can live without it: coffee, travel, fun, shopping.", "Thích thì mua, không có vẫn sống được: cà phê, du lịch, giải trí, mua sắm.") },
      { label: t("20% · Savings", "20% · Tích lũy (Savings)"), value: m(3, 800), n: 20, note: t("Saving, building an emergency fund, paying extra on debt.", "Tiết kiệm, xây quỹ dự phòng, trả thêm nợ.") },
    ]} />
    <P text={t("**Savings** means the part of your money you keep for later instead of spending it.", "**Tích lũy** nghĩa là phần tiền bạn giữ lại để dành cho sau này, thay vì tiêu hết.")} />
    <P text={t("50/30/20 is only a reference ratio, not a required formula.", "50/30/20 chỉ là một tỷ lệ tham khảo chứ không phải công thức bắt buộc.")} />
    <P text={t("With a low income you may need up to 70% for essentials. With a good income you can easily save 40–50%.", "Nếu thu nhập còn thấp, bạn có thể cần tới 70% cho nhu cầu thiết yếu. Nếu thu nhập tốt, bạn hoàn toàn có thể dành 40–50% để tích lũy.")} />
    <P text={t("You also don't have to spend the whole 30% on wants just because the formula allows it.", "Anh em cũng không nhất thiết phải tiêu hết 30% dành cho sở thích chỉ vì công thức cho phép.")} />
    <H3 text={t("3. Save first, spend after", "3. Tiết kiệm trước, chi tiêu sau")} />
    <P text={t("Usually when the salary arrives we spend first, and at the end of the month we save whatever is left.", "Thông thường khi nhận lương, chúng ta sẽ chi tiêu trước rồi cuối tháng còn bao nhiêu thì tiết kiệm bấy nhiêu.")} />
    <P text={t("You can try the other way round. This is called Pay Yourself First, which means you “pay yourself” before anyone else: you take your savings out right away and only then spend what is left.", "Bạn có thể thử làm ngược lại. Phương pháp này gọi là Pay Yourself First, nghĩa là “trả cho chính mình trước”: bạn lấy phần tiền tiết kiệm ra ngay, rồi mới tiêu phần còn lại.")} />
    <Fig>
      <Chain label={t("The usual way", "Cách thông thường")} items={[t("Get paid", "Nhận lương"), t("Spend", "Chi tiêu"), t("Save", "Tiết kiệm")]} />
      <Chain label="Pay Yourself First" items={[t("Get paid", "Nhận lương"), t("Save", "Tiết kiệm"), t("Spend", "Chi tiêu")]} />
    </Fig>
    <P text={t("For example, from a $4,000 salary you put $800 into savings right away and plan your living on the $3,200 left.", "Ví dụ nhận lương 15 triệu, bạn dành ngay 3 triệu vào tài khoản tiết kiệm và lên kế hoạch sinh hoạt với 12 triệu còn lại.")} />
    <P text={t("Of course, the amount you save must still leave enough for your essential needs and debt payments.", "Tất nhiên, số tiền tiết kiệm phải phù hợp với khả năng chi trả các nhu cầu thiết yếu và nghĩa vụ trả nợ của bạn.")} />
    <H3 text={t("4. What if your income is not steady?", "4. Nếu thu nhập không ổn định thì sao?")} />
    <P text={t("Freelancers, business owners and people earning from crypto often have this.", "Anh em làm freelancer, kinh doanh hoặc kiếm tiền từ crypto thường gặp trường hợp này.")} />
    <Fig><div className="art-win art-body"><Rows rows={[
      [t("Month 1", "Tháng 1"), m(10, 3000)], [t("Month 2", "Tháng 2"), m(30, 7000)], [t("Month 3", "Tháng 3"), m(5, 2000)],
      [t("Average", "Trung bình"), t(`${m(15, 4000)} a month`, `${m(15, 4000)}/tháng`)],
    ]} /></div></Fig>
    <P text={t("You can average your income over 6–12 months to know what you are able to earn. But when budgeting (planning how much to spend on each thing each month), use a more careful figure if your income swings a lot.", "Bạn có thể tính thu nhập trung bình trong 6–12 tháng để biết khả năng kiếm tiền của mình. Tuy nhiên, khi lập ngân sách (kế hoạch xem mỗi tháng chi bao nhiêu cho từng việc), nên sử dụng một mức thu nhập thận trọng hơn nếu thu nhập biến động mạnh.")} />
    <P text={t("Don't turn one $7,000 month into a lifestyle that needs $7,000 every month to keep up.", "Đừng vì tháng này kiếm được 30 triệu mà tự tạo cho mình một mức sống cần tới 30 triệu mỗi tháng để duy trì.")} />
    <H3 text={t("5. Work out your own cash flow", "5. Thử tính dòng tiền của bạn")} />
    <CashCalc />
    <H3 text={t("Do it now", "Làm liền")} />
    <List items={[
      t("Write down all your sources of income.", "Ghi lại tất cả các nguồn thu nhập của bạn."),
      t("List last month's spending and mark which are needs and which are wants.", "Thống kê chi tiêu tháng vừa rồi, phân biệt đâu là nhu cầu và đâu là sở thích."),
      t("Pick an exact amount to save as soon as next month's income arrives.", "Đặt ra một số tiền cụ thể sẽ tiết kiệm ngay khi nhận thu nhập tháng tới."),
    ]} />
    <p className="t-secondary">{t("All amounts, interest rates and scenarios in this course are made-up examples, not forecasts or advice to buy or sell anything.", "Tất cả số tiền, lãi suất và kịch bản tính toán trong ví dụ là giả định, không phải dự báo hoặc lời khuyên mua bán tài sản.")}</p>
  </>;
}

function Learn2() {
  const t = useT();
  const { m } = useMoney();
  return <>
    <P text={t("Being in debt does not always mean you manage money badly. Borrowing for work or an essential need can make sense if you know the cost and can repay it.", "Không phải cứ mắc nợ là quản lý tài chính kém. Vay để phục vụ công việc hay nhu cầu thiết yếu có thể hợp lý nếu bạn hiểu chi phí và đủ khả năng trả.")} />
    <H3 text={t("What does borrowing really cost?", "Vay tiền thực sự tốn bao nhiêu?")} />
    <P text={t("Principal is the amount you borrow. Interest is the price of using the loan.", "Tiền gốc là số tiền bạn vay. Tiền lãi là chi phí sử dụng khoản vay.")} />
    <P text={t("The **interest rate** tells you how big the interest is compared with the principal: 15% a year means that for every 100 you borrow, you pay 15 extra each year.", "**Lãi suất** cho biết tiền lãi bằng bao nhiêu phần trăm tiền gốc: lãi suất 15%/năm nghĩa là cứ vay 100 đồng thì mỗi năm bạn phải trả thêm 15 đồng.")} />
    <P text={t("Say you borrow $5,000 at 15% a year. If you repay no principal during the year and there are no fees, the interest is $5,000 × 15% = $750.", "Ví dụ vay 20 triệu với lãi suất 15%/năm. Nếu chưa trả bớt gốc trong năm và không có phí, tiền lãi là 20 triệu × 15% = 3 triệu.")} />
    <Pic of={23} note={t("Example with simple interest (interest counted only on the principal), an unchanged balance (the part of the loan you still owe) and no fees.", "Ví dụ lãi đơn (lãi chỉ tính trên tiền gốc), dư nợ (số tiền vay còn chưa trả) không đổi, chưa tính phí.")} rows={[
      { label: t("Principal", "Tiền gốc"), value: m(20, 5000), n: 20 },
      { label: t("Interest", "Tiền lãi"), value: m(3, 750), n: 3, tone: "bad" },
      { label: t("Total to pay", "Tổng phải trả"), value: m(23, 5750), n: 23 },
    ]} />
    <P text={t("Don't only ask how much you pay each month. Look at the total to pay, at late fees (a penalty when you pay late), at early repayment fees (a penalty when you pay everything back sooner than the contract says), and at how interest is charged on the balance, meaning the part of the loan you still owe.", "Đừng chỉ hỏi mỗi tháng trả bao nhiêu. Hãy xem tổng tiền phải trả, phí trả chậm (tiền phạt khi bạn trả trễ), phí trả trước hạn (tiền phạt khi bạn trả hết sớm hơn hợp đồng) và cách tính lãi trên dư nợ, tức là phần tiền vay bạn còn chưa trả.")} />
    <H3 text={t("Save first or repay first?", "Nên tiết kiệm hay trả nợ trước?")} />
    <P text={t("High-interest debt should be dealt with first. Say you owe $5,000 at 20% a year, while saving the same amount would earn only 5% a year.", "Nợ lãi suất cao nên được ưu tiên giải quyết. Ví dụ bạn đang nợ 20 triệu với lãi suất 20%/năm, trong khi gửi tiết kiệm cùng số tiền chỉ nhận 5%/năm.")} />
    <Pic of={4} note={t("You lose $750, assuming the balance stays the same, before fees and tax.", "Chênh lệch bất lợi 3 triệu, giả định dư nợ không đổi, chưa tính phí và thuế.")} rows={[
      { label: t("Loan interest a year", "Chi phí lãi vay một năm"), value: m(4, 1000), n: 4, tone: "bad" },
      { label: t("Savings interest a year", "Lãi tiết kiệm một năm"), value: m(1, 250), n: 1, tone: "good" },
    ]} />
    <P text={t("No single interest rate fits everyone. Compare what the loan really costs, how urgent it is and what you can pay.", "Không có một mức lãi suất cố định phù hợp với tất cả mọi người. Hãy so sánh chi phí thực tế của khoản vay, mức độ cấp bách và khả năng chi trả.")} />
    <P text={t("Before putting spare money into extra repayments, pay what is due and try to keep at least one month of essential costs, including required debt payments. With no backup money, one surprise can push you to borrow again.", "Trước khi dồn tiền trả thêm nợ, hãy thanh toán các khoản đến hạn và cố gắng giữ sẵn ít nhất một tháng chi phí thiết yếu, gồm cả tiền trả nợ bắt buộc. Nếu không có tiền dự phòng, một chuyện bất ngờ có thể khiến bạn phải đi vay tiếp.")} />
    <H3 text={t("Several debts: how to repay them?", "Có nhiều khoản nợ thì trả thế nào?")} />
    <Fig><div className="art-win art-body"><Rows rows={["A", "B", "C"].map((k, i) => [t(`Debt ${k}`, `Khoản ${k}`), t(`${m([20, 10, 5][i], [8000, 4000, 2000][i])} · ${[24, 15, 12][i]}% a year`, `${m([20, 10, 5][i], [8000, 4000, 2000][i])} · ${[24, 15, 12][i]}%/năm`)] as [string, string])} /></div></Fig>
    <P text={t("**Avalanche** (highest rate first): put spare money on debt A first, then B, then C. The debt with the highest rate eats your money fastest, so paying it first usually saves the most interest if everything else is similar.", "**Avalanche** (tuyết lở, lãi cao trước): dùng tiền tiết kiệm được để trả thêm khoản A trước, rồi B, C. Khoản lãi cao nhất \"ngốn\" tiền của bạn nhanh nhất, nên trả nó trước thường tiết kiệm được nhiều lãi hơn nếu các điều kiện khác tương đương.")} />
    <P text={t("**Snowball** (smallest first): C first, then B, then A. Each debt you finish is a small win that keeps you going, like a snowball growing as it rolls, but you may pay more interest.", "**Snowball** (quả cầu tuyết, khoản nhỏ trước): ưu tiên C, rồi B, A. Mỗi khoản trả xong là một chiến thắng nhỏ giúp bạn có thêm động lực, như quả cầu tuyết lăn càng lúc càng to, nhưng bạn có thể tốn nhiều lãi hơn.")} />
    <Fig>
      <Chain label="Avalanche" items={["A · 24%", "B · 15%", "C · 12%"]} />
      <Chain label="Snowball" items={[`C · ${m(5, 2000)}`, `B · ${m(10, 4000)}`, `A · ${m(20, 8000)}`]} />
    </Fig>
    <P text={t("Whichever you choose, the other debts must still be paid on time. If you can't pay, talk to the lender about options instead of taking a new loan just to pay the old one, because that only piles debt on debt.", "Dù chọn cách nào, các khoản khác vẫn phải được trả đúng hạn. Nếu đang không đủ tiền thanh toán, liên hệ bên cho vay để trao đổi phương án thay vì vay một khoản mới chỉ để trả khoản cũ, vì như vậy nợ sẽ chồng lên nhau.")} />
    <H3 text={t("Don't borrow to speculate", "Đừng vay để đầu cơ")} />
    <P text={t("**Speculating** means putting money into something whose price jumps up and down, hoping it rises fast for a big profit, while accepting that you could lose a lot.", "**Đầu cơ** là bỏ tiền vào thứ có giá lên xuống thất thường, hy vọng giá tăng nhanh để lời lớn, và chấp nhận có thể mất rất nhiều tiền.")} />
    <P text={t("You have $10,000 and borrow another $10,000 to invest. If the asset halves, you have just $10,000, only enough to repay the principal, before interest.", "Bạn có 50 triệu, vay thêm 50 triệu để đầu tư. Nếu tài sản giảm một nửa, bạn chỉ còn 50 triệu, vừa đủ trả nợ gốc và chưa tính tiền lãi.")} />
    <P text={t("The market may not recover, but the debt still has a due date.", "Thị trường có thể chưa phục hồi, nhưng nợ vẫn có ngày đến hạn.")} />
    <InterestCalc />
    <H3 text={t("Do it now", "Làm liền")} />
    <List items={[
      t("Write down the balance, rate, fees and due date of each debt.", "Ghi lại dư nợ, lãi suất, phí và ngày trả của từng khoản."),
      t("Check your short-term backup money.", "Kiểm tra khoản tiền dự phòng ngắn hạn."),
      t("Choose the order of extra repayments based on cost and what you can keep up.", "Chọn thứ tự trả thêm nợ dựa trên chi phí và khả năng duy trì kế hoạch."),
    ]} />
  </>;
}

function Learn3() {
  const t = useT();
  const { m } = useMoney();
  return <>
    <P text={t("If your job disappeared tomorrow, how long could you live without borrowing or selling assets at a loss?", "Nếu ngày mai công việc không còn, bạn có thể sống được bao lâu mà không phải vay tiền hoặc bán tài sản lúc đang thua lỗ?")} />
    <P text={t("That is why we need an **emergency fund**: a pot of money kept aside and used only when something urgent happens.", "Đó là lý do mình cần một **quỹ dự phòng** (Emergency Fund): một khoản tiền để riêng, chỉ dùng khi có chuyện khẩn cấp.")} />
    <H3 text={t("What is the fund for?", "Quỹ này dùng làm gì?")} />
    <P text={t("It is for things that are needed, urgent and hard to predict: losing your income, a sudden hospital bill, or your ride to work breaking down.", "Quỹ dự phòng dành cho những việc cần thiết, cấp bách và khó đoán trước: mất thu nhập, viện phí bất ngờ hoặc phương tiện đi làm bị hỏng đột ngột.")} />
    <P text={t("A crypto sell-off is not a reason to use it. A laptop you planned to buy since last year is not a surprise either.", "Đợt giảm giá crypto không phải tình huống cần sử dụng quỹ dự phòng. Một chiếc laptop đã có kế hoạch mua từ năm ngoái cũng không phải khoản bất ngờ.")} />
    <H3 text={t("How much do you need?", "Cần để dành bao nhiêu?")} />
    <P text={t("Add your essential monthly costs and required monthly debt payments (if not already included), then multiply by the number of months.", "Lấy chi phí thiết yếu mỗi tháng cộng tiền trả nợ bắt buộc hàng tháng (nếu chưa tính trong chi phí), rồi nhân số tháng dự phòng.")} />
    <P text={t("Say you need $2,500 to live and $500 for debt each month, $3,000 in total.", "Ví dụ bạn cần 8 triệu sinh hoạt và 2 triệu trả nợ mỗi tháng, tổng cộng 10 triệu.")} />
    <Pic of={120} rows={[3, 6, 9, 12].map((n) => ({ label: t(`${n} months`, `${n} tháng`), value: m(n * 10, n * 3000), n: n * 10 }))} />
    <P text={t("Three to six months can be a starting point if your job is steady. If your income is irregular, a new job is hard to find, or you support children and parents, you may need 9–12 months or more.", "Ba đến sáu tháng có thể là điểm khởi đầu nếu công việc ổn định. Nếu thu nhập thất thường, khó tìm việc thay thế hoặc đang nuôi con và bố mẹ, bạn có thể cần 9–12 tháng hoặc hơn.")} />
    <P text={t("These are marks for judging your own case, not everyone needs the same amount. Choose by your real situation.", "Đây là những mốc để bạn tự đánh giá, không phải ai cũng cần cùng số tiền. Chọn theo hoàn cảnh thực tế.")} />
    <H3 text={t("Where to keep it?", "Để quỹ ở đâu?")} />
    <P text={t("The most important thing: when you need it, you can use it right away.", "Quan trọng nhất: lúc cần là phải xài được ngay.")} />
    <P text={t("**Good:** cash and a bank account you can withdraw from any time. Keeping part of it in **stablecoins** (digital money whose price is kept steady, usually at 1 US dollar, so it does not swing like other crypto) is fine too, but remember its price can still drop and you may not get cash right away.", "**Ổn:** tiền mặt, tài khoản ngân hàng rút lúc nào cũng được. Để một phần ở **stablecoin** (loại tiền số có giá giữ ổn định, thường bằng 1 đô la, nên không lên xuống mạnh như các đồng crypto khác) cũng được, nhưng nhớ là giá vẫn có thể rớt và không phải lúc nào cũng đổi ra tiền mặt ngay được.")} />
    <P text={t("**Bad:** locking it in a one-year deposit (the money is stuck until it ends, and taking it out early usually costs you), or buying gold, diamonds and other things you have to sell first and may sell at a loss.", "**Không ổn:** gửi ngân hàng kỳ hạn 1 năm (tiền bị khóa tới hết hạn mới rút được, rút sớm thường bị thiệt), mua vàng, kim cương hay những thứ phải bán đi mới có tiền, lúc bán dễ bị lỗ.")} />
    <H3 text={t("How to fill it?", "Làm đầy quỹ thế nào?")} />
    <P text={t("Each month, put your savings into the fund until it reaches your target.", "Mỗi tháng, dùng tiền tiết kiệm để bổ sung vào quỹ cho đến khi đủ mục tiêu.")} />
    <P text={t("If you cannot save yet, or your cash flow is negative, go back to lesson 1 and fix your cash flow first.", "Nếu chưa tiết kiệm được hoặc dòng tiền âm, quay lại bài 1 để điều chỉnh dòng tiền trước.")} />
    <P text={t("After using the fund for an emergency, you can make a plan to refill it.", "Sau khi dùng quỹ cho một biến cố, bạn có thể lập kế hoạch bổ sung lại.")} />
    <FundCalc />
    <H3 text={t("Do it now", "Làm liền")} />
    <List items={[
      t("Add up essential costs and debt payments a month, without counting anything twice.", "Tính chi phí thiết yếu và khoản trả nợ mỗi tháng, không tính trùng."),
      t("Choose a number of months that fits your income and family duties.", "Chọn số tháng phù hợp với thu nhập và trách nhiệm gia đình."),
      t("Write down what you have, what is missing and what you can add each month.", "Ghi số tiền đang có, số còn thiếu và khả năng góp hàng tháng."),
    ]} />
  </>;
}

function Learn4() {
  const t = useT();
  const { m } = useMoney();
  const { lang } = useLang(); // the Vietnamese lesson covers BHYT, the English one does not
  const link = (href: string, text: string) => <a className="sw-link" href={href} target="_blank" rel="noreferrer">{text}</a>;
  return <>
    <P text={t("Imagine you are saving up nicely. Then school fees come due, or you suddenly end up in hospital, and all your savings are gone in one go. It happens to many people, because big costs come in two kinds, and each kind needs its own way of getting ready:", "Hình dung bạn đang để dành tiền rất ngon lành. Rồi bỗng tới hạn đóng học phí, hoặc tự nhiên phải nằm viện, và số tiền để dành sạch bay chỉ trong một lần. Chuyện này xảy ra với rất nhiều người, vì các khoản chi lớn thật ra có 2 loại, và mỗi loại cần được chuẩn bị theo một cách riêng:")} />
    <List items={[
      t("**You know it is coming.** For example school fees, a new laptop or servicing your car. You know roughly how much it costs and when it is due, so you can start saving for it early, a little at a time, in its own separate pot.", "**Biết trước.** Ví dụ học phí, đổi laptop hay bảo dưỡng xe. Bạn biết khoảng bao nhiêu tiền và khi nào phải trả, nên có thể để dành từ sớm, mỗi lần một ít, vào một chỗ riêng."),
      t("**You can't know, and it is too big.** For example a serious illness or an accident. You can't predict when it happens, and one bill can be bigger than everything you have saved. For this kind you use **insurance**, which means a company pays a large part of the bill for you.", "**Không biết trước và quá lớn.** Ví dụ bệnh nặng hoặc tai nạn. Bạn không đoán được khi nào xảy ra, và chỉ một hóa đơn thôi cũng có thể lớn hơn toàn bộ số tiền bạn có. Với loại này, bạn dùng **bảo hiểm**, nghĩa là có một công ty gánh giúp bạn phần lớn hóa đơn."),
    ]} />
    <H3 text={t("1. Known costs: cut them into pieces", "1. Biết trước thì chia nhỏ ra")} />
    <P text={t("Say you need a $1,200 laptop in one year. Instead of finding all of it on the day, cut it into pieces: put $100 aside every month. When the day comes the whole amount is already there, and your emergency fund stays untouched. This separate pot for a cost you know in advance is called a **sinking fund**.", "Giả sử sau 1 năm bạn cần mua laptop 12 triệu. Thay vì đợi tới ngày đó mới móc ra một cục, bạn chia nhỏ ra: mỗi tháng bỏ riêng 1 triệu. Tới ngày mua là đã đủ tiền, và quỹ dự phòng của bạn vẫn còn nguyên. Cái quỹ riêng này, dành cho khoản chi mình biết trước, gọi là quỹ chi tiêu định trước (**Sinking Fund**).")} />
    <P text={t("Starting late makes every month heavier. With only 4 months left and just $600 saved, you have to add $150 each month instead of $100. So the earlier you start, the lighter it feels.", "Bắt đầu càng trễ thì mỗi tháng càng phải góp nặng hơn. Ví dụ chỉ còn 4 tháng mà mới có 6 triệu, bạn phải góp 1,5 triệu mỗi tháng thay vì 1 triệu. Cho nên bắt đầu sớm thì sẽ nhẹ nhàng hơn nhiều.")} />
    <P text={t("It takes 3 simple steps:", "Làm chỉ có 3 bước đơn giản:")} />
    <Steps>
      <S text={t("Write down what you need to pay, how much it is and the date you need the money.", "Ghi ra khoản cần chi, số tiền và ngày bạn cần có tiền.")} />
      <S text={t("Divide the amount still missing by the number of months left. The answer is what you add each month.", "Lấy số tiền còn thiếu chia cho số tháng còn lại. Kết quả là số tiền phải góp mỗi tháng.")} />
      <S text={t("Keep it in a separate place, and set up an automatic transfer on payday so you never forget.", "Để riêng ở một chỗ, và cài chuyển tiền tự động vào ngày nhận lương để không bao giờ quên.")} />
    </Steps>
    <SinkingCalc />
    {lang === "vi" && <>
      <H3 text="2. Bảo hiểm y tế (BHYT): có trước đã" />
      <P text="BHYT do Nhà nước tổ chức, đi khám chữa bệnh được trả bớt. Nhưng **có thẻ không có nghĩa là miễn phí hết**." />
      <P text="Kiểm tra 3 thứ: thẻ còn hạn không, nơi đăng ký khám chữa bệnh ban đầu là đâu (bệnh viện hoặc trạm y tế được ghi trên thẻ của bạn), và mình được hưởng tới đâu." />
      <p className="t-secondary">Nguồn chính thức, kiểm tra ngày 10/12/2026:{" "}
        {link("https://baohiemxahoi.gov.vn/tintuc/Pages/linh-vuc-bao-hiem-y-te.aspx?CateID=169&ItemID=26727", "BHXH Việt Nam – Những điểm mới về chính sách BHYT có hiệu lực từ ngày 01/7/2026")}{"; "}
        {link("https://baohiemxahoi.gov.vn/tintuc/Pages/linh-vuc-bao-hiem-y-te.aspx?CateID=0&ItemID=26621&OtItem=date", "BHXH Việt Nam – Mở rộng quyền lợi, điều chỉnh mức hưởng BHYT")}.</p>
    </>}
    <H3 text={t("2. Health insurance: you need it", "3. Bảo hiểm sức khỏe: cần có")} />
    <P text={t("Insurance works like a shared pot. Many people each put in a small amount every year. Whoever falls seriously ill is paid from the pot. You lose a little for sure each year, and in return you never face a huge bill alone.", "Bảo hiểm giống một cái hũ chung. Nhiều người cùng bỏ vào một ít tiền mỗi năm. Ai chẳng may bệnh nặng thì lấy tiền từ hũ để trả viện phí (tiền bệnh viện). Mỗi năm bạn chắc chắn mất một khoản nhỏ, đổi lại không phải một mình gánh khoản khổng lồ.")} />
    <P text={t("Straight talk: **you need health insurance**. The yearly premium won't make you poor, one huge hospital bill will. Without insurance, a serious illness or accident can wipe out everything you have.", "Nói thẳng: **bảo hiểm sức khỏe là cần**. Bạn không nghèo vì 10 triệu phí mỗi năm, bạn nghèo vì viện phí 500 triệu. Không có bảo hiểm mà lỡ bị gì nặng là tán gia bại sản.")} />
    {lang === "en" && <>
      <P text="In the United States, for example, fixing a broken leg can cost up to $7,500, a 3-day hospital stay is around $30,000, and cancer care can cost hundreds of thousands of dollars." />
      <p className="t-secondary">Source: {link("https://www.healthcare.gov/why-coverage-is-important/protection-from-high-medical-costs/", "HealthCare.gov, protection from high medical costs")}.</p>
    </>}
    <P text={t("The rule: **insure what is too big for you to carry**. Small things come out of your emergency fund. You pay a premium, and the insurer pays part of the big bill under your plan.", "Nguyên tắc: **mua bảo hiểm cho cái quá lớn, mình gánh không nổi**. Chuyện lặt vặt thì quỹ dự phòng lo. Bạn đóng phí, lúc có chuyện công ty bảo hiểm trả một phần theo hợp đồng.")} />
    <P text={t(`Here is an example: a ${m(500, 100000)} hospital bill. In this made-up plan the insurance pays ${m(400, 80000)} and you pay only ${m(100, 20000)}. Without insurance you would pay all of it.`, `Xem ví dụ: một hóa đơn viện phí ${m(500, 100000)}. Với hợp đồng giả định này, bảo hiểm trả ${m(400, 80000)} và bạn chỉ tự trả ${m(100, 20000)}. Nếu không có bảo hiểm, bạn phải trả hết.`)} />
    <Pic of={500} note={t("A made-up plan, not the benefit of any real product.", "Hợp đồng giả định. Đây không phải mức hưởng BHYT hay quyền lợi của một sản phẩm thực tế.")} rows={[
      { label: t("Hospital bill", "Viện phí"), value: m(500, 100000), n: 500 },
      { label: t("Insurance pays", "Bảo hiểm trả"), value: m(400, 80000), n: 400, tone: "good" },
      { label: t("You pay", "Tự trả"), value: m(100, 20000), n: 100 },
    ]} />
    <P text={t("**Before you sign**, find these words in the plan. They decide how much the insurer really pays you:", "**Trước khi ký**, tìm mấy chữ này trong hợp đồng. Chúng quyết định bảo hiểm thật sự trả cho bạn bao nhiêu:")} />
    <Fig><div className="art-win art-body"><Rows rows={[
      [t("Premium", "Phí bảo hiểm"), t("The money you pay every month or year to keep the plan alive", "Số tiền bạn đóng mỗi tháng hoặc mỗi năm để hợp đồng còn hiệu lực")],
      [t("Deductible", "Mức khấu trừ"), t("The first part of a bill that you pay yourself, before the insurer starts paying", "Phần đầu của hóa đơn bạn tự trả trước, sau đó bảo hiểm mới bắt đầu trả")],
      [t("Co-insurance", "Đồng chi trả"), t("Your share of each bill, even after the insurer starts paying (for example you pay 20%)", "Phần bạn tự góp trong mỗi hóa đơn, ngay cả khi bảo hiểm đã trả (ví dụ bạn góp 20%)")],
      [t("Limit", "Hạn mức"), t("The most the insurer will pay, for example per hospital stay or per year", "Số tiền nhiều nhất mà bảo hiểm sẽ trả, ví dụ cho một lần nằm viện hoặc một năm")],
      [t("Exclusions", "Loại trừ"), t("Things the plan never pays for", "Những thứ hợp đồng không bao giờ trả")],
      [t("Waiting period", "Thời gian chờ"), t("How long after buying before the plan starts paying", "Mua xong phải chờ bao lâu thì hợp đồng mới bắt đầu trả")],
    ]} /></div></Fig>
    <P text={t("**Answer any health questions honestly.** Some insurers ask about illnesses you already have. If you hide one, they can refuse to pay. (U.S. Marketplace plans must cover illnesses you already have.) Also, a pricier plan is not always the better fit for you, so compare a few before you choose.", "**Khai thật bệnh đang có.** Lúc mua, công ty thường hỏi bạn đang có bệnh gì không. Nếu bạn giấu mà sau này bị phát hiện, công ty có thể từ chối trả. Ngoài ra, gói đắt chưa chắc đã hợp với bạn, nên so vài gói trước khi chọn.")} />
    <P text={t("If someone lives on your income (for example children or parents), also look at **term life insurance**. It is a plan that pays your family a sum of money if you pass away during the term of the contract, so they can keep living normally.", "Nếu có người sống nhờ vào thu nhập của bạn (ví dụ con cái hoặc bố mẹ), hãy xem thêm **bảo hiểm tử kỳ**. Đây là loại bảo hiểm trả một khoản tiền cho gia đình nếu bạn mất trong thời hạn của hợp đồng, để người nhà vẫn sống được bình thường.")} />
    <H3 text={t("Which tool for what", "Tóm lại")} />
    <Fig><div className="art-win art-body"><Rows rows={[
      [t("Urgent, can't be predicted", "Gấp, không đoán được"), t("Emergency fund", "Quỹ dự phòng")],
      [t("You know the date", "Biết trước ngày cần"), t("Sinking fund", "Quỹ để dành riêng")],
      [t("Too big to carry alone", "Quá lớn, tự gánh không nổi"), t("Insurance", "Bảo hiểm")],
    ]} /></div></Fig>
    <H3 text={t("Do it now", "Làm liền")} />
    <List items={[
      t("Check that your health insurance is active and what it covers.", "Kiểm tra thẻ BHYT còn hạn và được hưởng gì."),
      t("No private plan yet? Compare two or three and read the words above.", "Chưa có bảo hiểm sức khỏe thì so 2–3 gói, đọc kỹ mấy chữ ở trên."),
      t("Write down three big costs coming up and when you need the money.", "Ghi 3 khoản lớn sắp tới và ngày cần tiền."),
      t("Work out the monthly amount for each.", "Tính mỗi tháng góp bao nhiêu cho từng khoản."),
    ]} />
  </>;
}

function Learn5() {
  const t = useT();
  const { m } = useMoney();
  return <>
    <P text={t("I think the first question is not what to invest in for a big profit. It is: if the investment loses, will my life be affected?", "Mình nghĩ câu hỏi đầu tiên không phải là đầu tư cái gì để lời nhiều. Mà là nếu đầu tư thua lỗ, cuộc sống của mình có bị ảnh hưởng không?")} />
    <H3 text={t("Are you ready?", "Bạn đã sẵn sàng chưa?")} />
    <P text={t("Before setting money aside to invest, check that your cash flow is positive (you earn more than you spend), debt is under control, you have a suitable emergency fund and the essential costs coming up are covered.", "Trước khi dành tiền đầu tư, hãy kiểm tra mình đã có dòng tiền dương (kiếm nhiều hơn tiêu), đang kiểm soát nợ, có quỹ dự phòng phù hợp và đã chuẩn bị cho các khoản chi thiết yếu sắp tới hay chưa.")} />
    <Fig><Stairs steps={[
      t("Control cash flow and debt", "Kiểm soát dòng tiền và nợ"),
      t("Complete the emergency fund", "Hoàn thành quỹ dự phòng"),
      t("Prepare known costs and set goals", "Chuẩn bị khoản chi đã biết và xác định mục tiêu"),
      t("Consider investing money you won't need for a suitable time", "Xem xét đầu tư bằng tiền chưa cần dùng trong thời gian phù hợp"),
    ]} /></Fig>
    <P text={t("If you need that money for school fees in a few months, don't put it into an **asset** (something of value that you own, like shares or crypto) whose price swings hard, because the price may be low exactly when you need the cash. The time until you need the money is called your **time horizon**.", "Nếu bạn cần khoản tiền ấy để đóng học phí vài tháng nữa, đừng đặt nó vào **tài sản** (những thứ có giá trị mà bạn sở hữu, như cổ phiếu hay crypto) có giá lên xuống rất mạnh, vì đúng lúc cần dùng tiền, giá có thể đang thấp. Khoảng thời gian từ bây giờ tới lúc bạn cần dùng tiền gọi là **thời gian đầu tư** (Time Horizon).")} />
    <H3 text={t("How does compound interest work?", "Lãi kép hoạt động thế nào?")} />
    <P text={t("Compound interest is when the interest stays in and earns interest too, like a snowball that grows bigger as it rolls. Say $10,000 earns a fixed 5% a year, nothing withdrawn, nothing added, before tax and fees.", "Lãi kép là khi phần lãi được giữ lại và tiếp tục sinh lãi, giống quả cầu tuyết lăn càng lúc càng to. Giả sử 10 triệu sinh lãi cố định 5% mỗi năm, không rút ra, không góp thêm và chưa tính thuế, phí.")} />
    <Pic of={11.57625} rows={[10, 10.5, 11.025, 11.57625].map((n, i) => ({ label: i ? t(`Year ${i}`, `Năm ${i}`) : t("Start", "Ban đầu"), value: t(usd(n * 1000), `${String(n).replace(".", ",")} triệu`), n }))} />
    <P text={t("In year two, interest is counted on $10,500, not the first $10,000. In real investing, returns can be negative and are not as even as this example.", "Năm thứ hai, lãi được tính trên 10,5 triệu thay vì 10 triệu ban đầu. Nhưng khi đầu tư thực tế, lợi nhuận có thể âm và không đều như ví dụ.")} />
    <P text={t("**Inflation** means prices slowly rise over time, so the same money buys fewer things next year than this year. That is why more money does not always mean more goods.", "**Lạm phát** là khi giá cả tăng dần theo thời gian, nên cùng một số tiền, năm sau mua được ít hàng hơn năm nay. Vì vậy tiền tăng về số lượng chưa chắc đã mua được nhiều hàng hóa hơn.")} />
    <H3 text={t("Splitting money across asset types", "Chia tiền vào nhiều loại tài sản")} />
    <P text={t("**Risk** means the chance that you lose part or all of your money, or that the price moves in ways you did not expect. As a rule, the more something can earn, the more you can lose. Nothing pays a lot and is also safe. From the least risky to the most risky:", "**Rủi ro** là khả năng bạn mất một phần hoặc toàn bộ tiền, hoặc giá đi lên xuống ngoài dự đoán của bạn. Thường thì thứ càng có thể lời nhiều, bạn càng có thể mất nhiều. Không có thứ nào vừa lãi cao vừa an toàn. Xếp từ ít rủi ro đến nhiều rủi ro:")} />
    <List items={[
      t("**Government bonds** (you lend money to the government, which pays you interest and gives your money back on the due date). They are seen as very safe, because a government rarely fails to repay. So the interest is low and the risk is very low. Very low is not zero: if you sell before the due date the price can be lower, and inflation can eat the interest.", "**Trái phiếu chính phủ** (bạn cho nhà nước vay, nhà nước trả lãi cho bạn và trả lại tiền gốc khi đến hạn). Loại này được xem là rất an toàn vì nhà nước hiếm khi quỵt nợ, nên lãi thấp và rủi ro rất thấp. Rất thấp không phải bằng 0: nếu bạn bán trước hạn thì giá có thể thấp hơn, và lạm phát có thể ăn mất phần lãi."),
      t("**Cash and bank deposits.** A deposit is protected by deposit insurance: if the bank fails, the insurer gives your money back, but only up to a limit, and only for banks and accounts that qualify. In the United States it is usually $250,000 per person at each bank, counted separately for different kinds of account ownership. Anything above the limit is not protected. So it is not zero risk. In 2013 Bank of Cyprus got into a crisis, and customers with more than €100,000 there lost 47.5% of the part above the insured amount. To lower this risk, spread big savings over several banks, each below the limit.", "**Tiền mặt và tiền gửi ngân hàng.** Tiền gửi được bảo vệ bởi bảo hiểm tiền gửi: nếu ngân hàng phá sản, cơ quan bảo hiểm trả lại tiền cho bạn, nhưng chỉ tới một mức, và chỉ với ngân hàng, khoản gửi đủ điều kiện. Ở Việt Nam mức này là 350 triệu đồng cho mỗi người ở mỗi ngân hàng, tính cả gốc lẫn lãi (Thông tư 05/2026/TT-NHNN, từ 13/7/2026). Ở Mỹ là 250.000 USD cho mỗi người ở mỗi ngân hàng. Phần vượt mức thì không được bảo vệ, nên đây không phải là 0 rủi ro. Năm 2013, Bank of Cyprus (đảo Síp) rơi vào khủng hoảng, và khách gửi trên 100.000 euro ở đó mất 47,5% phần vượt mức được bảo hiểm. Muốn giảm rủi ro này, hãy chia khoản tiền lớn ra nhiều ngân hàng, mỗi nơi dưới mức được bảo hiểm."),
      t("**Shares** (a small piece of ownership of a company). The price moves with how the company does and with the mood of the market. A company can lose money or even go bankrupt, and then shareholders are paid last and can lose everything. People expect shares to earn more than deposits over many years, but it is not guaranteed, and prices can stay low for years. Medium to high risk.", "**Cổ phiếu** (một phần quyền sở hữu của một công ty). Giá đi theo việc công ty làm ăn ra sao và theo tâm lý của thị trường. Công ty có thể thua lỗ, thậm chí phá sản, lúc đó cổ đông được trả sau cùng và có thể mất sạch. Người ta kỳ vọng cổ phiếu lời hơn tiền gửi nếu giữ nhiều năm, nhưng không được bảo đảm, và giá có thể nằm ở mức thấp nhiều năm liền. Rủi ro trung bình đến cao."),
      t("**Gold.** Many people see gold as a safe place to hide money, but its price still goes up and down with the world market, and it can stay down for years. Gold pays no interest and no dividends, so you only gain if the price rises, and when you buy and sell there is a gap between the buying and selling price. Medium risk.", "**Vàng.** Nhiều người xem vàng là nơi trú ẩn an toàn, nhưng giá vàng vẫn lên xuống theo thị trường thế giới và có thể giảm nhiều năm. Vàng không trả lãi hay cổ tức, nên bạn chỉ lời khi giá tăng, và khi mua bán còn có chênh lệch giữa giá mua và giá bán. Rủi ro trung bình."),
      t("**Crypto is high-risk investing.** The price can fall by half or more in a few weeks, many tokens go all the way to zero, and exchanges or projects can be hacked or simply disappear, with no deposit insurance to give your money back. Only put in money you can afford to lose completely without your life being affected.", "**Crypto là đầu tư mạo hiểm.** Giá có thể giảm một nửa hoặc hơn chỉ trong vài tuần, nhiều token về 0, sàn hoặc dự án có thể bị hack hay biến mất, và không có bảo hiểm tiền gửi nào trả lại tiền cho bạn. Chỉ bỏ vào số tiền mà bạn mất sạch cũng không làm ảnh hưởng cuộc sống."),
    ]} />
    <p className="t-secondary">{t("Sources, checked 2026-12-12: ", "Nguồn, kiểm tra ngày 12/12/2026: ")}{t("en", "vi") === "vi" && <><a className="sw-link" href="https://www.vietnamplus.vn/chi-tra-bao-hiem-tien-gui-duoc-nang-han-muc-len-toi-da-350-trieu-dong-post1125278.vnp" target="_blank" rel="noreferrer">VietnamPlus (350 triệu)</a>{"; "}</>}<a className="sw-link" href="https://www.nerdwallet.com/banking/learn/fdic-insurance" target="_blank" rel="noreferrer">NerdWallet (FDIC $250,000)</a>{"; "}<a className="sw-link" href="https://www.startribune.com/bank-of-cyprus-depositors-lose-47-5-percent-of-uninsured-savings-as-part-of-national-bailout/217376361/" target="_blank" rel="noreferrer">Star Tribune (Cyprus 2013)</a>.</p>
    <P text={t("**Asset allocation** is splitting your money between groups of assets, based on your goals and how much risk you can take. **Diversifying** means not putting all your eggs in one basket: it lowers your reliance on one asset, but does not guarantee you won't lose.", "**Phân bổ tài sản** (Asset Allocation) là chia tiền giữa các nhóm tài sản theo mục tiêu và khả năng chịu rủi ro của bạn. **Đa dạng hóa** là không bỏ hết trứng vào một giỏ: cách này giúp bạn bớt phụ thuộc vào một loại tài sản, nhưng không đảm bảo tránh thua lỗ.")} />
    <P text={t("Holding many tokens can still be concentrated in the same crypto market. If you earn from Web3, your income and your portfolio (everything you own that is worth money) can fall at the same time.", "Nắm nhiều token vẫn có thể là tập trung vào cùng một thị trường crypto. Với anh em kiếm tiền từ Web3, thu nhập và danh mục (toàn bộ tài sản bạn đang nắm) còn có thể giảm cùng lúc.")} />
    <P text={t("No ratio fits everyone. Age, when you need the money, income, family duties and how much you can afford to lose all matter.", "Không có tỷ lệ phù hợp với tất cả. Tuổi, thời gian cần tiền, thu nhập, nghĩa vụ gia đình và số tiền bạn chịu mất được mà cuộc sống không bị ảnh hưởng đều quan trọng.")} />
    <H3 text={t("Down 50%: how much to get back?", "Lỗ 50% phải lời bao nhiêu mới hòa?")} />
    <Pic of={100} rows={[
      { label: t("Start", "Ban đầu"), value: m(100, 20000), n: 100 },
      { label: t("Falls 50%", "Giảm 50%"), value: m(50, 10000), n: 50, tone: "bad" },
      { label: t("Must rise 100% to get back", "Phải tăng 100% mới về lại"), value: m(100, 20000), n: 100, tone: "good" },
    ]} />
    <P text={t("The deeper the loss, the bigger the rise needed to break even. So don't only think about the profit you might make and forget the money you might lose. **Breaking even** means getting back exactly what you started with, no profit and no loss.", "Càng lỗ sâu, mức tăng cần để hòa vốn càng lớn. Vì thế, đừng chỉ nghĩ tới khoản lời có thể kiếm được mà quên khoản tiền mình có thể mất. **Hòa vốn** nghĩa là lấy lại đủ số tiền ban đầu, không lời cũng không lỗ.")} />
    <H3 text={t("Do it now", "Làm liền")} />
    <List items={[
      t("Check the four readiness conditions at the top of this lesson.", "Kiểm tra bốn điều kiện sẵn sàng ở đầu bài."),
      t("Separate money you need soon from long-term capital.", "Tách tiền cần dùng sớm khỏi vốn dài hạn."),
      t("Imagine your portfolio halves and your income drops at the same time; write down how your life would be affected.", "Thử giả định danh mục giảm một nửa và thu nhập giảm cùng lúc; ghi xem cuộc sống bị ảnh hưởng thế nào."),
    ]} />
  </>;
}

function Learn6() {
  const t = useT();
  const { m } = useMoney();
  return <>
    <P text={t("Financial freedom does not have to mean a big house or a nice car. A simple way to see it: you no longer depend completely on daily work to pay for your life.", "Tự do tài chính không nhất thiết là có nhà to hay xe đẹp. Một cách hiểu đơn giản là bạn không còn phải phụ thuộc hoàn toàn vào công việc hàng ngày để trang trải cuộc sống.")} />
    <H3 text={t("What is passive income?", "Thu nhập thụ động là gì?")} />
    <P text={t("Passive income is money that does not require you to keep working directly to receive it. Examples: interest (what a bank pays you for keeping money there), dividends (a share of a company's profit, paid to the people who hold its shares) or rent after costs.", "Thu nhập thụ động là khoản thu không đòi hỏi bạn làm việc trực tiếp liên tục để nhận tiền. Ví dụ: tiền lãi (khoản ngân hàng trả cho bạn khi bạn gửi tiền ở đó), cổ tức (phần lợi nhuận công ty chia cho người đang giữ cổ phiếu) hoặc tiền cho thuê sau khi trừ chi phí.")} />
    <P text={t("It does not mean this income is certain or needs no effort to manage. A house can sit empty, a company can cut its dividend and assets can lose value.", "Không có nghĩa là những khoản thu này chắc chắn hoặc không cần công sức quản lý. Nhà có thể trống thuê, doanh nghiệp có thể giảm cổ tức và tài sản có thể mất giá.")} />
    <H3 text={t("How far are you from financial freedom?", "Bạn đang cách tự do tài chính bao xa?")} />
    <P text={t("Say your total monthly costs are $4,000, including living costs, other must-pay duties and a share for regular costs (ones that do not come every month but still come due). Net passive income, meaning what is left after costs and tax, is $800.", "Giả sử tổng chi phí hàng tháng của bạn là 15 triệu, gồm sinh hoạt, các khoản bắt buộc phải trả và phần dành cho các chi phí định kỳ (những khoản không phải tháng nào cũng trả nhưng đến kỳ là phải trả). Thu nhập thụ động **ròng**, tức là số còn lại sau khi trừ chi phí và thuế, là 3 triệu.")} />
    <Pic of={15} rows={[
      { label: t("Costs (100%)", "Chi phí (100%)"), value: m(15, 4000), n: 15 },
      { label: t("Net passive income (20%)", "Thu nhập thụ động ròng (20%)"), value: m(3, 800), n: 3, tone: "good" },
      { label: t("Gap (80%)", "Khoảng thiếu (80%)"), value: m(12, 3200), n: 12 },
    ]} />
    <P text={t("Coverage tells you what share of your costs your passive income pays for. Coverage = net passive income ÷ total costs × 100%.", "Tỷ lệ bao phủ chi phí cho biết thu nhập thụ động của bạn trả được bao nhiêu phần trăm chi phí. Tỷ lệ bao phủ chi phí = thu nhập thụ động ròng ÷ tổng chi phí × 100%.")} />
    <P text={t("In this example 20% of costs are covered. At 100% you have reached a milestone: your passive income pays for all your costs. Still check that the income will last, whether future costs will rise and whether your backup is enough.", "Ở ví dụ này, 20% chi phí đã được bao phủ. Khi đạt 100%, bạn đã chạm một cột mốc đáng mừng: thu nhập thụ động đã đủ trả mọi chi phí. Dù vậy vẫn cần kiểm tra xem nguồn thu này có kéo dài lâu không, chi phí tương lai có tăng không và mình có đủ dự phòng không.")} />
    <CoverCalc />
    <H3 text={t("How much capital do you need?", "Cần bao nhiêu tài sản?")} />
    <P text={t("Let's flip the question. Say you spend $4,000 a month, so you need $48,000 a year. Now imagine you stop working and live on your investments: each year you take a small slice of the whole pile, say 3%, to pay for your life. The question is: how big must the pile be so that 3% of it is exactly $48,000?", "Mình đặt câu hỏi ngược lại nhé. Giả sử bạn chi 15 triệu mỗi tháng, tức là một năm cần 180 triệu. Bây giờ hình dung bạn nghỉ làm và sống nhờ tiền đã đầu tư: mỗi năm bạn rút một phần nhỏ của cả \"đống tiền\" đó, ví dụ 3%, để lo cuộc sống. Câu hỏi là: đống tiền phải lớn cỡ nào thì 3% của nó bằng đúng 180 triệu?")} />
    <P text={t("Work it backwards: $48,000 is 3 out of every 100 parts of the pile, so the whole pile is $48,000 ÷ 3% = $1,600,000. A quick way to remember: dividing by 3% is the same as multiplying by about 33.", "Tính ngược lại: 180 triệu chính là 3 phần trong 100 phần của đống tiền, nên cả đống tiền là 180 triệu ÷ 3% = 6 tỷ đồng. Mẹo nhớ: chia cho 3% cũng giống như nhân với khoảng 33.")} />
    <Pic of={6000} note={t("An illustration only. Not a guaranteed return or a guaranteed safe withdrawal rate.", "Đây là phép tính minh họa, không phải mức sinh lời hoặc tỷ lệ rút tiền an toàn được bảo đảm.")} rows={[
      { label: t("Need a year", "Nhu cầu một năm"), value: m(180, 48000), n: 180 },
      { label: t("Capital at 3% a year", "Vốn nếu rút 3%/năm"), value: t("$1,600,000", "6 tỷ"), n: 6000 },
      { label: t("Capital at 4% a year", "Vốn nếu rút 4%/năm"), value: t("$1,200,000", "4,5 tỷ"), n: 4500 },
    ]} />
    <P text={t("If you take out 4% instead, the pile can be smaller ($1,200,000), but you use your money up faster, so it is easier to run out. The smaller the slice you take each year, the safer you are, and the bigger the pile you need.", "Nếu rút 4% mỗi năm thì đống tiền chỉ cần 4,5 tỷ, nhỏ hơn. Nhưng bạn dùng tiền nhanh hơn nên dễ cạn hơn. Rút càng ít mỗi năm thì càng an toàn, nhưng cần đống tiền càng lớn.")} />
    <P text={t("The percentage you take out each year (3%, 4%...) is called the **withdrawal rate**. The money can come from interest, from dividends, or from selling a little of what you own, not only from interest. This is only a way to picture the size, not a promise: losses, inflation, tax, fees and how long you live can all change the amount you need.", "Phần trăm bạn rút ra mỗi năm (3%, 4%…) gọi là **tỷ lệ rút tiền**. Tiền rút ra có thể đến từ tiền lãi, từ cổ tức, hoặc từ việc bán bớt một ít tài sản, chứ không chỉ từ tiền lãi. Đây chỉ là phép tính để hình dung độ lớn, không phải lời hứa: thua lỗ, lạm phát, thuế, phí và việc bạn sống bao lâu đều có thể làm số tiền cần có thay đổi.")} />
    <P text={t("If you have a pension (money paid to you regularly when you are old) or another lasting income, only work out the part of your costs that it does not pay. For example, costs are $4,000 a month and a pension already pays $1,000, so you only need to work this out for the other $3,000.", "Nếu bạn có lương hưu (khoản tiền được trả đều đặn mỗi tháng khi bạn về già) hoặc nguồn thu lâu dài khác, thì chỉ cần tính cho phần chi phí mà chúng chưa trả đủ. Ví dụ chi phí 15 triệu/tháng, lương hưu đã lo 5 triệu, thì bạn chỉ cần tính cho 10 triệu còn lại.")} />
    <H3 text={t("What is your roadmap?", "Lộ trình của mình là gì?")} />
    <Fig><Stairs steps={[
      t("Spend less than you earn", "Tiêu ít hơn thu nhập"),
      t("Control debt", "Kiểm soát nợ"),
      t("Have a backup and prepare for risks", "Có dự phòng và chuẩn bị rủi ro"),
      t("Earn more, save and invest suitably", "Tăng thu nhập, tích lũy và đầu tư phù hợp"),
      t("Check your money can pay for long-term costs, and update the plan regularly", "Kiểm tra tiền của bạn có đủ lo các chi phí dài hạn không, và cập nhật kế hoạch đều đặn"),
    ]} /></Fig>
    <P text={t("You don't need to reach financial freedom to see results. Each month with less debt pressure, a bit more backup and less reliance on irregular income is progress too.", "Bạn không cần đạt tự do tài chính ngay mới thấy kết quả. Mỗi tháng ít áp lực nợ hơn, có thêm khoản dự phòng và giảm phụ thuộc vào thu nhập bất thường cũng là tiến bộ.")} />
    <H3 text={t("Do it now", "Làm liền")} />
    <List items={[
      t("Work out your average total monthly costs, including regular ones.", "Tính tổng chi phí bình quân tháng, kể cả khoản chi định kỳ."),
      t("Work out your net passive income and coverage, if you have any.", "Tính thu nhập thụ động ròng và tỷ lệ bao phủ nếu có."),
      t("Pick one concrete job for the next 90 days: better cash flow, less debt, more backup or a skill that earns.", "Chọn một việc cụ thể trong 90 ngày tới: cải thiện dòng tiền, giảm nợ, bổ sung dự phòng hoặc phát triển kỹ năng kiếm tiền."),
    ]} />
  </>;
}
const LEARN = [Learn1, Learn2, Learn3, Learn4, Learn5, Learn6];

// ---------- quiz pages ----------
function QuizPage({ lesson }: { lesson: number }) {
  const t = useT();
  const n = useNames();
  return <>
    <H2 text={n[2 * lesson + 1]} />
    <QuizSet key={lesson} lesson={lesson} />
    {lesson === 0 && <p className="t-secondary">{t("Next lesson: Managing personal debt. When you have money, save first or repay first?", "Bài tiếp theo: Quản lý nợ cá nhân. Khi có tiền, nên tiết kiệm hay trả nợ trước?")}</p>}
  </>;
}

/** End of page 12: the one save, open once all six quizzes of the course are right. */
export function SignSection({ store, course, titles, save, status }: { store: string; course: number; titles: string[] } & Pick<Ctx, "save" | "status">) {
  const t = useT();
  const done = passedLessons(store);
  const missing = titles.map((_, i) => i).filter((i) => !done.includes(i));
  const me = t(`Save my learning progress on Agent Academy: finished all 12 pages of course ${course}.`, `Lưu tiến độ học bài của tôi trên Agent Academy: đã học xong 12 trang của khóa học ${course}.`);
  return <>
    <H3 text={t("Sign with your Agent ID, get your certificate", "Ký bằng Agent ID, nhận chứng chỉ")} />
    {missing.length > 0 ? <>
      <P text={t("Finish all 6 quizzes first. Still to do:", "Làm đúng hết 6 bài tập rồi mới ký được. Còn:")} />
      <ul className="bk-list">{missing.map((i) => <li key={i} className="t-lead"><a className="sw-link" href={`/course/${course}/${i}/practice`}>{t("Quiz", "Bài tập")} 0{i + 1}: {titles[i]}</a></li>)}</ul>
    </> : <>
      <p className="t-content">{t("You need an Agent ID, your AI connected to the wallet and Developer Mode on. Not there yet? ", "Bạn cần có Agent ID, AI đã nối với ví và bật Developer Mode. Chưa có thì ")}<a className="sw-link" href="/course/1/0/practice">{t("Start at Course 1, page 2.", "làm từ Khóa học 1, trang 2.")}</a></p>
      <Steps>
        <SaveStep title={t("Sign", "Ký")} me={me} block={save(0, me)} intro={t("If you see a wallet address box, paste your 0x address there and tap OK first. Then tap the button below to copy, paste it into your AI's chat, and send it.", "Nếu thấy ô địa chỉ ví thì dán địa chỉ 0x của bạn vào và bấm OK trước. Rồi bấm nút bên dưới để chép, dán vào khung chat với AI và gửi.")} />
      </Steps>
      {status}
      <SaveHelp />
    </>}
  </>;
}

/** Page 12: last quiz, closing words, then the save. */
function LastPage({ save, status }: Pick<Ctx, "save" | "status">) {
  const t = useT();
  const n = useNames();
  const [, setPassed] = useState(false); // re-renders the sign block when the last quiz is finished
  return <>
    <H2 text={n[11]} />
    <QuizList store="academy.quiz3" lesson={5} questions={useQuestions(5)} onPass={() => setPassed(true)} />
    <H3 text={t("Last words", "Lời cuối khóa học")} />
    <P text={t("You don't need to remember every ratio or formula right away. What matters is knowing where your money goes, being ready for costs and surprises, and understanding the risk before you invest.", "Anh em không cần nhớ tất cả tỷ lệ hay công thức ngay. Quan trọng là biết tiền của mình đi đâu, chuẩn bị được cho những khoản chi và biến cố, hiểu rủi ro trước khi đầu tư.")} />
    <P text={t("Take a little time each month to review your plan. When your situation changes, your financial plan should change too.", "Mỗi tháng hãy dành chút thời gian xem lại kế hoạch. Nếu hoàn cảnh thay đổi, kế hoạch tài chính cũng nên thay đổi theo.")} />
    <SignSection store="academy.quiz3" course={3} titles={useTitles()} save={save} status={status} />
  </>;
}

export const book3: BookContent = {
  gate: 12, // nothing locked: no wallet needed to learn
  saves: [0xfffn], // one save, page 12
  usePageNames: useNames,
  page: (p, which, c): ReactNode => {
    if (which === "learn") return <Learn key={p} lesson={p} titleRef={c.titleRef} />;
    return p === LESSONS - 1 ? <LastPage key={p} save={c.save} status={c.status} /> : <QuizPage key={p} lesson={p} />;
  },
};

function Learn({ lesson, titleRef }: { lesson: number } & TitleRef) {
  const n = useNames();
  const Body = LEARN[lesson];
  return <>
    <H1 text={n[2 * lesson]} titleRef={titleRef} />
    <Body />
  </>;
}
