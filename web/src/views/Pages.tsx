// Book #1, the 12 pages (owner's spec 2026-11-24). Vietnamese text is the owner's approved copy, word for word; English is its translation.
// Odd pages = learn (left), even pages = practice (right). Pages 4 and 6 follow the learner's `track` (picked on page 3).
// Status words (gas button, save) and the X share text are temporary: the owner approves them (spec §9.5).
import { useState, type ReactNode, type Ref } from "react";
import type { Address } from "viem";
import { Bot, Check, CircleCheck, Copy, Eye, Keyboard, Link2, Loader2, ShieldCheck, Smartphone, User, Wallet } from "lucide-react";
import { BSCSCAN, isAddr } from "../chain";
import { useT } from "../i18n";
import { Btn, Chat, Connected, GuideLink, Shot, Fig, Flow, Help, Meter, Need, Phone, Preview, Rows, Step, Tick, Toggle, Window } from "./Art";

export type Track = "own" | "pro";

/** What the reader hands to a book's pages. `save(i, sentence)` = save point i (wallet box if needed + the command; copy adds the technical block). `status` = the last save's status line. */
export type Ctx = {
  titleRef?: Ref<HTMLHeadingElement>; track: Track; picked?: Track | null; setTrack: (t: Track) => void;
  wallet: Address | null; setWallet: (a: Address | null) => void;
  save: (i: number, sentence: string) => ReactNode; status: ReactNode;
  ready: boolean; setReady: () => void;
};
/** `gate` = the page with the phone check; later pages stay locked until the learner has a wallet + Agent ID. */
/** A book's content: its save points (cumulative masks, the last = all 12 pages), page names, and pages. */
export type BookContent = { gate: number; saves: bigint[]; usePageNames: (track: Track) => string[]; page: (p: number, which: "learn" | "practice", c: Ctx) => ReactNode };

// ---------- shared bits ----------
/** **bold** inside text. */
export const Rich = ({ text }: { text: string }) => <>{text.split(/\*\*(.+?)\*\*/g).map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s))}</>;

export function CopyButton({ text, label, primary, onCopied }: { text: string; label: string; primary?: boolean; onCopied?: () => void }) {
  const t = useT();
  const [state, setState] = useState<"idle" | "ok" | "blocked">("idle");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState("ok"); onCopied?.(); setTimeout(() => setState("idle"), 2000); }
    catch { setState("blocked"); }
  };
  return (
    <>
      <button className={`btn t-button ${primary ? "btn-primary" : "btn-ghost"}`} onClick={copy}>
        {state === "ok" ? <Check size={16} /> : <Copy size={16} />} {state === "ok" ? t("Copied", "Đã chép") : label}
      </button>
      {state === "blocked" && <textarea className="input t-data" readOnly value={text} rows={3} onFocus={(e) => e.currentTarget.select()} aria-label="Copy this text with Ctrl+C" />}
    </>
  );
}

/** A command for the AI: code frame, [Copy prompt] below. `copy` = what gets copied when it differs from what is shown. */
export function Code({ text, copy, onCopied, command }: { text: string; copy?: string; onCopied?: () => void; command?: boolean }) {
  const t = useT();
  return (
    <div className="bk-code">
      <pre className="t-data">{text}</pre>
      <CopyButton text={copy ?? text} label={command ? t("Copy command", "Chép lệnh") : t("Copy, paste to your AI", "Chép, dán cho AI")} onCopied={onCopied} />
    </div>
  );
}

export const Ok = ({ text }: { text: string }) => {
  const t = useT();
  return <p className="bk-result t-content"><CircleCheck size={18} aria-hidden /><span><strong>{t("Right result:", "Kết quả đúng:")}</strong> <Rich text={text} /></span></p>;
};
export const List = ({ items }: { items: string[] }) => <ul className="bk-list">{items.map((s) => <li key={s} className="t-lead"><Rich text={s} /></li>)}</ul>;
export const P = ({ text }: { text: string }) => <p className="t-lead"><Rich text={text} /></p>;
export const Steps = ({ start = 0, children }: { start?: number; children: ReactNode }) => <ol className="bk-steps bk-steps-tight" style={start ? { counterReset: `s ${start}` } : undefined}>{children}</ol>;
export const S = ({ text, children }: { text?: string; children?: ReactNode }) => <li>{text && <p className="t-content"><Rich text={text} /></p>}{children}</li>;
export type TitleRef = { titleRef?: Ref<HTMLHeadingElement> };
export const H1 = ({ text, titleRef }: { text: string } & TitleRef) => <h1 className="t-page" tabIndex={-1} ref={titleRef} style={{ outline: "none" }}>{text}</h1>;
export const H2 = ({ text }: { text: string }) => <h2 className="t-page">{text}</h2>;

/** One practice question: copy the prompt, send it to your AI, compare with the drawn reply and the right result. */
export function Ask({ title, q, reply, ok, children }: { title: string; q: string; reply: ReactNode; ok: string; children?: ReactNode }) {
  const t = useT();
  return (
    <Step on="ai" title={title} art={<Chat me={q}>{reply}</Chat>}>
      <Code text={q} />
      <Ok text={ok} />
      {children}
    </Step>
  );
}
export const Say = ({ text }: { text: string }) => <p className="t-content">{text}</p>;

/** A progress save: the copy block from the reader + how to read the preview. */
export function SaveStep({ title, intro, me, block }: { title: string; intro: string; me: string; block: ReactNode }) {
  const t = useT();
  return (
    <Step on="ai" title={title} art={<Preview me={me} />}>
      {intro && <p className="t-content"><Rich text={intro} /></p>}
      {block}
      <p className="t-content"><Rich text={t("Your AI shows a preview first. Check **no token leaves your wallet** and **no approval** is asked. All good? Type “confirm”. Anything else? Don't confirm.", "AI cho xem trước. Kiểm tra **không có token nào bị chuyển đi** và **không xin cấp quyền**. Đúng hết thì gõ “xác nhận”. Thấy khác thì đừng xác nhận.")} /></p>
    </Step>
  );
}

/** Fixes for a save that doesn't go through (error codes from the official skill docs). */
export function SaveHelp() {
  const t = useT();
  return <Help items={[
    [t("The AI says Developer Mode is off or expired (351802)", "AI báo Developer Mode đang tắt hoặc hết hạn (351802)"), t("Binance App → More → Agentic Wallet → settings icon at the top right → turn on Developer Mode. Then send the command again.", "App Binance → Khác → Agentic Wallet → biểu tượng cài đặt góc trên bên phải → bật Developer Mode. Rồi gửi lại câu lệnh.")],
    [t("The AI says “execution reverted”", "AI báo “execution reverted”"), t("Usually these pages are already saved, or the wallet has no Agent ID. Reload this page: if it says “Already saved”, you're done.", "Thường là các trang này đã lưu rồi, hoặc ví chưa có Agent ID. Tải lại trang này: thấy “Đã lưu rồi” là xong.")],
    [t("The AI says there isn't enough BNB for gas", "AI báo không đủ BNB để trả gas"), t("Course 1, page 7: enter your wallet to get free gas (for a wallet under 0.0002 BNB, once). Or add a little BNB on BNB Smart Chain.", "Khóa học 1, trang 7: nhập ví để nhận gas miễn phí (ví còn dưới 0,0002 BNB, một lần). Hoặc nạp một ít BNB trên mạng BNB Smart Chain.")],
    [t("The AI says PENDING_CONFIRMATION", "AI báo PENDING_CONFIRMATION"), t("Open the Binance App and approve the transaction there. Then ask your AI again.", "Mở app Binance và duyệt giao dịch ở đó. Rồi hỏi lại AI.")],
    [t("The AI says it was blocked as high risk (351803)", "AI báo bị chặn vì rủi ro cao (351803)"), t("Stop. Don't confirm and don't look for a way around it.", "Dừng lại. Đừng xác nhận và đừng tìm cách khác để làm.")],
    [t("I closed the page and missed my certificate", "Lỡ đóng trang, chưa thấy chứng chỉ"), t("Tap Certificate at the top of the site and paste your wallet address.", "Bấm Chứng chỉ ở thanh trên cùng của trang và dán địa chỉ ví.")],
  ]} />;
}

// ---------- prompts ----------
const INSTALL = "npx skills add binance/binance-skills-hub/skills/binance-web3/binance-agentic-wallet";
export const usePrompts = () => {
  const t = useT();
  return {
    login: t("Sign in to Binance Agentic Wallet", "Đăng nhập Binance Agentic Wallet"),
    connected: t("Is my wallet connected?", "Ví của tôi đã kết nối chưa?"),
    address: t("What is my wallet address?", "Địa chỉ ví của tôi là gì?"),
    balance: t("What is my BNB balance on BNB Smart Chain?", "Số dư BNB của tôi trên BNB Smart Chain là bao nhiêu?"),
    limit: t("What is my daily limit?", "Hạn mức mỗi ngày của tôi là bao nhiêu?"),
    devLimit: t("What is my Developer Mode daily limit?", "Hạn mức Developer Mode mỗi ngày của tôi là bao nhiêu?"),
    save: t("Save my learning progress on Agent Academy: finished pages 1 to 12 of course 1.", "Lưu tiến độ học của tôi trên Agent Academy: đã xong trang 1 đến 12 của khóa học 1."),
  };
};

/** Page titles in reading order (12). Pages 4 and 6 depend on the track. */
function usePageNames(track: Track) {
  const t = useT();
  return [
    t("What is Binance Agentic Wallet?", "Binance Agentic Wallet là gì?"),
    t("Get your wallet and Agent ID (on your phone)", "Tạo ví và nhận Agent ID (trên điện thoại)"),
    t("Choose how to use your wallet", "Chọn cách để dùng ví của bạn"),
    t("Connect your AI to the wallet", "Kết nối AI với ví"),
    t("Wallet address and Agent ID", "Địa chỉ ví và Agent ID"),
    t("Check your Agent ID and get your address", "Kiểm tra Agent ID và lấy địa chỉ ví"),
    "Gas",
    t("Check your gas", "Kiểm tra gas"),
    t("Wallet rules", "Luật của ví"),
    t("Read your rules", "Đọc luật của bạn"),
    t("What is signing?", "Ký là gì?"),
    t("Turn on Developer Mode and save your progress", "Bật Developer Mode và lưu tiến độ"),
  ];
}

// ---------- pages ----------
export function Page1({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("What is Binance Agentic Wallet?", "Binance Agentic Wallet là gì?")} titleRef={titleRef} />
    <P text={t("A **crypto wallet made for your AI**, by Binance. You tell the AI what to do, and it does it with that wallet.", "Là **ví crypto dành cho AI của bạn**, do Binance làm. Bạn ra lệnh, AI dùng ví đó làm cho bạn.")} />
    <Fig><Flow items={[[User, t("You give an order", "Bạn ra lệnh")], [Bot, t("The AI does it", "AI làm")], [Wallet, t("in this wallet", "trên ví này")]]} /></Fig>
    <P text={t("For example: check the balance, send and receive, buy and sell.", "Ví dụ: xem số dư, gửi và nhận, mua và bán.")} />
    <H2 text={t("Is my money safe?", "Tiền có an toàn không?")} />
    <List items={[
      t("**You set a daily limit.** The AI can't go over it or change it.", "**Bạn đặt hạn mức mỗi ngày.** AI không vượt qua và không sửa được."),
      t("**Strange transactions** are refused, or you are asked again.", "**Giao dịch bất thường** bị từ chối hoặc hỏi lại bạn."),
      t("**The AI never holds the wallet's key.** Sign out and it loses access.", "**AI không cầm chìa khoá ví.** Đăng xuất là AI hết quyền."),
    ]} />
  </>;
}

/** The phone check (course 1 page 2, top of course 2 page 1). Screenshots: the owner's new account, 2026-11-29, app in Vietnamese. Nothing was captured after face verification: don't invent those screens. */
export function PhoneCheck({ ready, setReady, wallet, setWallet }: Pick<Ctx, "ready" | "setReady" | "wallet" | "setWallet">) {
  const t = useT();
  const [how, setHow] = useState(false);
  const confirm = () => { setHow(false); window.scrollTo(0, 0); setReady(); };
  // One step = one screenshot. The app in the pictures is in Vietnamese; English text translates each button.
  const shot = (n: number, title: string, text: string) => (
    <Step on="phone" real title={title} art={<Shot name={`p2-${n}`} alt={title} />}><p className="t-content"><Rich text={text} /></p></Step>
  );
  const part = (text: string) => <h3 className="t-header">{text}</h3>;
  return <>
    <P text={t("**Do you already have a Binance Agentic Wallet and an Agent ID?** An Agent ID is your own .ai name, e.g. you.ai. You get both **on your phone**. The course needs them, so the next pages stay locked until you have both.", "**Bạn đã có ví Binance Agentic Wallet và Agent ID chưa?** Agent ID là tên .ai riêng của bạn, ví dụ you.ai. Cả hai làm **trên điện thoại**. Khóa học cần cả hai, nên chưa có thì các trang sau còn khoá.")} />
    {ready
      ? <p className="bk-status bk-recorded t-content" role="status"><Check size={16} aria-hidden /> {t("You have both. Go on.", "Bạn đã có đủ. Học tiếp nhé.")}</p>
      : <div className="bk-record">
          <button className="btn btn-primary t-button" onClick={confirm}><Check size={16} aria-hidden /> {t("I have both", "Tôi có đủ cả hai")}</button>
          {!how && <button className="btn btn-ghost t-button" onClick={() => setHow(true)}>{t("Not yet, show me how", "Chưa, chỉ tôi cách làm")}</button>}
        </div>}
    {ready && !how && <div><button className="btn btn-ghost t-button" onClick={() => setHow(true)}>{t("Show the steps", "Xem lại các bước")}</button></div>}
    {how && <>
      <Need items={[["phone", t("A phone with the Binance App (version 3.22.2 or newer), signed in to your account", "Điện thoại có app Binance (bản 3.22.2 trở lên), đã đăng nhập tài khoản")]]}>
      </Need>
      {part(t("A. Create your Binance Wallet and back it up", "A. Tạo ví Binance và sao lưu"))}
      <p className="t-content">{t("The pictures show the app in Vietnamese. Already have a backed-up Binance Wallet? Go to part B.", "Bạn đã có ví Binance đã sao lưu rồi thì sang phần B.")}</p>
      <Steps>
        {shot(1, t("Agree to the terms", "Đồng ý điều khoản"), t("In the app, switch to the Wallet tab at the top. Read the disclaimer, then tap **“Tôi đồng ý”** (I agree).", "Trong app, chuyển sang tab **Ví** ở trên cùng. Đọc phần Miễn trừ trách nhiệm, rồi bấm **Tôi đồng ý**."))}
        {shot(2, t("Back up the wallet", "Sao lưu ví"), t("Tap **“Sao lưu”** (Back up) next to one method. **“Sao lưu nhanh”** (Quick backup) is the one the app recommends. Never share your backup with anyone.", "Bấm **Sao lưu** ở một cách. App đề xuất **Sao lưu nhanh**. Đừng đưa bản sao lưu cho bất kỳ ai."))}
        {shot(3, t("Backup done", "Sao lưu xong"), t("You see **“Sao lưu thành công”** (Backup successful). Tap OK.", "Thấy **Sao lưu thành công** thì bấm OK."))}
      </Steps>
      {part(t("B. Pick your Agent ID and create the Agentic Wallet", "B. Chọn Agent ID và tạo Ví Agentic"))}
      <Steps start={3}>
        <Step on="phone" real title={t("Tap the Agent ID banner", "Bấm banner Agent ID")} art={<Shot name="p2-4" alt={t("Tap the Agent ID banner", "Bấm banner Agent ID")} />}>
          <p className="t-content"><Rich text={t("On the home screen, tap “Claim your unique Agent ID”. The banners rotate, so swipe to find it. No banner? In the row of menu buttons, tap **“Khác”** (More), then choose **Agentic Wallet**.", "Ở trang chủ, bấm “Claim your unique Agent ID”. Banner tự đổi qua lại, vuốt để tìm. Không thấy thì ở hàng nút menu, bấm **Khác** rồi chọn **Agentic Wallet**.")} /></p>
        </Step>
        {shot(5, t("Pick your name", "Chọn tên"), t("3–15 lowercase letters or numbers. One name per person, no renaming, no transfer. When the green line says it's available, tap **“Tạo Ví Agentic”** (Create Agentic Wallet).", "3–15 ký tự, chữ thường hoặc số. Mỗi người một tên, không đổi tên, không chuyển nhượng. Dòng chữ xanh báo tên dùng được thì bấm **Tạo Ví Agentic**."))}
        {shot(6, t("Create the Agentic Wallet", "Tạo Ví Agentic"), t("Tick the box (it turns on auto-signing, so the AI can do small tasks within your limit), then tap **“Tạo Ví Agentic”**. This wallet is just for the AI: one 0x (EVM) address and one Solana address.", "Tick ô đồng ý (bật **Tự động ký giao dịch**, để AI tự làm việc nhỏ trong hạn mức), rồi bấm **Tạo Ví Agentic**. Đây là ví riêng cho AI, gồm một địa chỉ 0x (EVM) và một địa chỉ Solana."))}
      </Steps>
      {part(t("C. Add gas and get your ID", "C. Nạp gas và nhận ID"))}
      <Steps start={6}>
        <Step on="phone" real title={t("Get gas, then tap Add BNB", "Lấy gas, rồi bấm Nạp BNB")} art={<Shot name="p2-7" alt={t("Screen with your wallet address and the Add BNB button", "Màn hình có địa chỉ ví và nút Nạp BNB")} />}>
          <p className="t-content"><Rich text={t("Your Agent ID will be tied to the wallet address on this screen. You need at least 0.0001 BNB on BNB Chain for the network fee.", "Agent ID sẽ gắn với địa chỉ ví trên màn này. Cần ít nhất 0,0001 BNB trên BNB Chain để trả phí mạng.")} /></p>
          <GasBox wallet={wallet} setWallet={setWallet}>
            <p className="t-content"><Rich text={t("**No BNB? We send you some, free.** Tap the copy icon next to the address, paste it here, tap Get free gas. When it arrives, go back to the app and carry on. Only for a wallet with 0 BNB, once. The number of sends is limited.", "**Chưa có BNB? Bọn mình tặng.** Bấm biểu tượng chép cạnh địa chỉ, dán vào đây, bấm Nhận gas. Tiền về thì quay lại app làm tiếp. Chỉ ví đang có 0 BNB, một lần. Số lượt có hạn.")} /></p>
          </GasBox>
          <p className="t-content"><Rich text={t("Have your own BNB instead? Tap **“Nạp BNB”** (Add BNB).", "Muốn tự nạp thì bấm **Nạp BNB**.")} /></p>
        </Step>
        {shot(8, t("Choose how to add it", "Chọn cách nạp"), t("Pick one: **move it from your Binance Wallet** (first box, no address to copy), **receive it to the address** (second), or **buy by card** (third).", "Chọn một: **Chuyển từ các ví khác** (từ Ví Binance của bạn, không cần chép địa chỉ), **Nhận token qua địa chỉ**, hoặc **Thanh toán bằng thẻ**."))}
        {shot(9, t("Verify your face if asked", "Xác minh khuôn mặt nếu app hỏi"), t("Tap **“Xác minh qua Nhận dạng khuôn mặt”** (Verify with face recognition) and follow it. Then follow the screens until you see your .ai name.", "Bấm **Xác minh qua Nhận dạng khuôn mặt** rồi làm theo. Sau đó làm tiếp theo màn hình đến khi thấy tên .ai của bạn."))}
      </Steps>
      <GuideLink page="ai-pro" />
      {!ready && <div className="bk-record"><button className="btn btn-primary t-button" onClick={confirm}><Check size={16} aria-hidden /> {t("Done, I have both", "Xong, tôi có đủ cả hai")}</button></div>}
    </>}
  </>;
}

export function Page2({ ready, setReady, wallet, setWallet }: Pick<Ctx, "ready" | "setReady" | "wallet" | "setWallet">) {
  const t = useT();
  return <>
    <Stages now={1} />
    <H2 text={t("Get your wallet and Agent ID (on your phone)", "Tạo ví và nhận Agent ID (trên điện thoại)")} />
    <PhoneCheck ready={ready} setReady={setReady} wallet={wallet} setWallet={setWallet} />
  </>;
}

/** The course's three stages, shown where one ends and the next begins. */
function Stages({ now }: { now: 1 | 2 | 3 }) {
  const t = useT();
  const names = [t("Get a wallet", "Có ví"), t("Connect your AI to it", "Kết nối AI với ví"), t("Use the wallet", "Dùng ví")];
  return (
    <ol className="stages" aria-label={t("Course stages", "Các bước của khóa học")}>
      {names.map((n, i) => <li key={n} className={i + 1 === now ? "on" : ""} aria-current={i + 1 === now ? "step" : undefined}>
        <span className="sw-label">{i + 1 < now ? <Check size={12} aria-label={t("Done", "Xong")} /> : null} {t("Step", "Bước")} {i + 1}</span><span className="t-secondary">{n}</span></li>)}
    </ol>
  );
}

export function Page3({ picked, setTrack, titleRef }: { picked: Track | null; setTrack: (t: Track) => void } & TitleRef) {
  const t = useT();
  const labels = [t("What it is", "Là gì"), t("Cost", "Chi phí"), t("Setup", "Cài đặt"), t("Device", "Thiết bị")];
  const card = (k: Track, title: string, facts: string[], button: string) => (
    <div className={`setup-card pick-card ${picked === k ? "on" : ""}`}>
      <span className="t-header">{title}</span>
      <dl className="pick-facts">{facts.map((f, i) => <div key={labels[i]}><dt className="sw-label">{labels[i]}</dt><dd className="t-content"><Rich text={f} /></dd></div>)}</dl>
      <button className={`btn t-button ${picked === k ? "btn-primary" : "btn-ghost"}`} aria-pressed={picked === k} onClick={() => setTrack(k)}>
        {picked === k && <Check size={16} aria-hidden />} {button}
      </button>
    </div>
  );
  return <>
    <Stages now={2} />
    <H1 text={t("Choose how to use your wallet", "Chọn cách để dùng ví của bạn")} titleRef={titleRef} />
    <P text={t("You have your Agentic Wallet and Agent ID. But the wallet **does nothing by itself**: you need an AI. You tell the AI what to do, and the AI uses the wallet for you.", "Bạn đã có Ví Agentic và Agent ID. Nhưng ví **không tự làm gì**: bạn cần một AI. Bạn ra lệnh cho AI, AI dùng ví làm giúp bạn.")} />
    <Fig><Flow items={[[User, t("You give an order", "Bạn ra lệnh")], [Bot, t("An AI (choose which one below)", "AI (chọn AI nào ở dưới)")], [Wallet, t("uses your Agentic Wallet (you have it)", "dùng Ví Agentic (bạn đã có)")]]} /></Fig>
    <P text={t("**There are 2 choices.** The next pages show only the one you pick.", "**Có 2 lựa chọn.** Bạn chọn cái nào thì các trang sau chỉ hiện đường đó.")} />
    <div className="setup-cards">
      {card("own", t("An AI you already have", "AI bạn đang có"), [
        t("Claude Code, Codex or Gemini CLI (not the web chat).", "Claude Code, Codex hoặc Gemini CLI (không phải chat trên web)."),
        t("**No extra cost.**", "**Không tốn thêm.**"),
        t("Add the wallet skill (needs Node.js 18+).", "Cài thêm skill ví (cần Node.js 18+)."),
        t("Computer.", "Máy tính."),
      ], t("Use the AI I have", "Dùng AI tôi đang có"))}
      {card("pro", "Binance AI Pro", [
        t("Binance's own AI. Not in every country yet.", "AI của Binance. Có nước chưa dùng được."),
        t("**Uses credits.** Some are free (250K tokens a week); when they run out you pay. Agent ID holders get 2.5 million extra, first come first served.", "**Tốn credit.** Được tặng một ít (250K token mỗi tuần), hết thì trả tiền. Có Agent ID được tặng thêm 2,5 triệu, ai trước được trước."),
        t("Nothing to install.", "Không cần cài."),
        t("Phone or computer.", "Điện thoại hoặc máy tính."),
      ], t("Use Binance AI Pro", "Dùng Binance AI Pro"))}
    </div>
    <P text={t("**Which one?** Already use Claude Code, Codex or Gemini CLI: pick **the AI you have**. Use none of them: pick **Binance AI Pro**.", "**Chọn thế nào?** Đã dùng Claude Code, Codex hoặc Gemini CLI: chọn **AI bạn đang có**. Chưa dùng cái nào: chọn **Binance AI Pro**.")} />
    {picked && <p className="bk-status bk-recorded t-content" role="status"><Check size={16} aria-hidden /> {t("Chosen. Tap Next.", "Đã chọn. Bấm Tiếp.")}</p>}
  </>;
}

export function Page4({ track }: { track: Track }) {
  const t = useT();
  const pr = usePrompts();
  const notYet: [string, string] = [t("The app says signed in, but the AI says not connected", "App báo xong, nhưng AI báo chưa kết nối"), t("Believe the AI. Tell it: “Sign in again”.", "Tin theo AI. Nói với nó: “Đăng nhập lại”.")];
  if (track === "own") return <>
    <Stages now={2} />
    <H2 text={t("Connect your AI to the wallet", "Kết nối AI với ví")} />
    <P text={t("Now connect the AI you picked to your wallet.", "Giờ nối AI bạn vừa chọn vào ví.")} />
    <Need items={[
      ["pc", t("A computer", "Một máy tính")],
      ["ai", t("Claude Code, Codex or Gemini CLI, already working on it", "Claude Code, Codex hoặc Gemini CLI đã dùng được trên máy đó")],
      ["phone", t("A phone with the Binance App, signed in", "Điện thoại có app Binance, đã đăng nhập")],
    ]}>
      <p className="t-content">{t("Don't have these AI tools? The normal ChatGPT or Gemini web chat won't work. Go back to page 3 and pick Binance AI Pro.", "Chưa có mấy AI này? Chat ChatGPT hay Gemini trên web không làm được. Quay lại trang 3, chọn Binance AI Pro.")}</p>
    </Need>
    <GuideLink page="install" pictures />
    <Steps>
      <Step on="pc" title={t("Teach your AI to use the wallet", "Dạy AI cách dùng ví")} art={<Chat me={t("Install the wallet skill for me", "Cài skill ví giúp tôi")}><p className="art-ok t-content"><Check size={16} aria-hidden /> {t("Installed", "Cài xong")}</p></Chat>}>
        <p className="t-content">{t("A “skill” is a guide pack that shows your AI how to use the wallet. Tap Copy, paste into your AI, press Enter.", "“Skill” là gói hướng dẫn để AI biết dùng ví. Bấm Chép, dán vào khung chat của AI, rồi nhấn Enter.")}</p>
        <Code text={t("Install the Binance wallet skill for me.", "Cài skill ví Binance giúp tôi.")} copy={t(`Install the Binance wallet skill for me by running the command below. If my computer is missing something (like Node.js 18+), guide me one step at a time:\n${INSTALL}`, `Cài skill ví Binance giúp tôi bằng lệnh dưới đây. Máy thiếu gì (ví dụ Node.js 18+) thì hướng dẫn tôi từng bước một:\n${INSTALL}`)} />
        <p className="t-content">{t("The copy also includes the install command. If the AI asks permission to run it, allow it. Wait until it says it's installed (its words may differ from the picture).", "Khi chép sẽ có kèm lệnh cài. AI xin phép chạy lệnh thì đồng ý. Chờ đến khi nó báo cài xong (câu chữ có thể khác hình).")}</p>
      </Step>
      <Step on="pc" title={t("Ask your AI to sign in", "Bảo AI đăng nhập")} art={<Chat me={pr.login}><p className="t-content">{t("Open this link and scan the QR code with the Binance App. Pairing code:", "Mở link này và quét mã QR bằng app Binance. Mã ghép cặp:")}</p><p className="art-status sw-label">654321</p><p className="t-content">{t("Confirm only if the app shows the same code.", "Chỉ xác nhận nếu app hiện đúng mã này.")}</p></Chat>}>
        <Code text={pr.login} />
        <p className="t-content">{t("The AI gives you a link and a 6-character code. Keep the code on screen.", "AI đưa một đường link và mã 6 ký tự. Để mã đó trên màn hình.")}</p>
      </Step>
      <Step on="phone" title={t("Scan the QR code, compare the codes", "Quét mã QR, so hai mã")}>
        <p className="t-content">{t("On your computer, click the AI's link. A web page opens with a QR code (a square pattern). On your phone, open the Binance App and tap the scan icon at the top right of the home screen, then point it at the code. The code in the app must be exactly the one your AI gave you.", "Trên máy tính, bấm vào link AI đưa. Trang web mở ra có mã QR (ô vuông chấm đen). Trên điện thoại, mở app Binance, bấm biểu tượng quét (khung vuông) góc trên bên phải trang chủ rồi đưa vào mã. Mã trong app phải giống hệt mã AI đưa.")}</p>
        <p className="art-stop t-content">{t("Didn't ask to sign in, or see an unknown IP warning? Don't confirm.", "Bạn không hề yêu cầu đăng nhập, hoặc thấy cảnh báo IP lạ? Đừng xác nhận.")}</p>
      </Step>
      <Step on="phone" title={t("Tick the Secure Auto Sign box, then Confirm", "Tick ô Secure Auto Sign, rồi Confirm")}>
        <p className="t-content">{t("The box is under the code. It lets your AI do small tasks by itself, within your limit. If your app is not in English, the button names are translated.", "Ô này nằm dưới mã. Tick vào để AI tự làm việc nhỏ, trong hạn mức của ví. App tiếng Việt thì tên nút được dịch ra, nút Confirm là nút xác nhận.")}</p>
      </Step>
      <Step on="phone" title={t("Tick the 3 safety checks", "Tick 3 ô an toàn")}>
        <p className="t-content">{t("Read them, tick all 3, tap Continue.", "Đọc, tick đủ 3 ô, rồi bấm nút tiếp tục (Continue).")}</p>
      </Step>
      <Step on="pc" title={t("Check that it worked", "Kiểm tra đã được chưa")} art={<Chat me={pr.connected}><Connected /></Chat>}>
        <Code text={pr.connected} />
        <p className="t-content">{t("The AI says CONNECTED? You're done with this page.", "AI báo CONNECTED (đã kết nối) là bạn xong trang này.")}</p>
      </Step>
    </Steps>
    <Help items={[
      [t("The install shows an error", "Cài bị báo lỗi"), t("Copy the whole error, send it to your AI and say: “Explain this simply and help me fix it”.", "Chép nguyên dòng lỗi, gửi cho AI và nói: “Giải thích đơn giản và giúp tôi sửa”.")],
      [t("The link or code stopped working", "Link hoặc mã không dùng được nữa"), t("A code lasts about 5 minutes. Tell your AI: “Sign in again”. Use the new link and code.", "Mã chỉ dùng được khoảng 5 phút. Nói với AI: “Đăng nhập lại”. Rồi dùng link và mã mới.")],
      notYet,
    ]} />
  </>;
  return <>
    <Stages now={2} />
    <H2 text={t("Connect your AI to the wallet", "Kết nối AI với ví")} />
    <P text={t("Now connect the AI you picked to your wallet.", "Giờ nối AI bạn vừa chọn vào ví.")} />
    <Need items={[
      ["phone", t("A phone with the Binance App, signed in", "Điện thoại có app Binance, đã đăng nhập")],
      ["ai", t("Binance AI Pro (may not be available in your country yet)", "Binance AI Pro (có thể chưa dùng được ở nước bạn)")],
    ]} />
    <GuideLink page="ai-pro" pictures />
    <Steps>
      <Step on="any" title={t("Open Binance AI", "Mở Binance AI")}>
        <p className="t-content">{t("Open Binance AI in the app, or type ai.binance.com in your browser. Tap Activate.", "Mở Binance AI trong app, hoặc gõ ai.binance.com trên trình duyệt. Bấm Activate.")}</p>
      </Step>
      <Step on="any" title={t("Ask it to sign in", "Bảo AI đăng nhập")}>
        <Code text={pr.login} />
        <p className="t-content">{t("A sign-in card opens in the chat. Follow it.", "Một thẻ đăng nhập hiện ra ngay trong chat. Làm theo thẻ.")}</p>
      </Step>
      <Step on="any" title={t("Check that it worked", "Kiểm tra đã được chưa")} art={<Chat me={pr.connected}><Connected /></Chat>}>
        <Code text={pr.connected} />
        <p className="t-content">{t("The AI should say CONNECTED.", "AI phải báo CONNECTED (đã kết nối).")}</p>
      </Step>
    </Steps>
    <Help items={[notYet]} />
    <P text={t("By default you can use 250K AI tokens (AI usage credits) a week.", "Mặc định bạn dùng được 250K token AI (lượt dùng AI) mỗi tuần.")} />
  </>;
}

export function Page5({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("Wallet address and Agent ID", "Địa chỉ ví và Agent ID")} titleRef={titleRef} />
    <List items={[
      t("**Wallet address** starts with 0x. It works like an account number: share it to receive money.", "**Địa chỉ ví** bắt đầu bằng 0x. Giống số tài khoản: đưa cho người khác để nhận tiền."),
      t("**Agent ID** is a short name for it, e.g. you.ai. You need it to get the certificate.", "**Agent ID** là tên ngắn thay cho nó, ví dụ you.ai. Có nó mới nhận được chứng chỉ."),
      t("**Check the network** before sending. Wrong network can lose the money.", "**Kiểm tra mạng** trước khi gửi. Gửi nhầm mạng có thể mất tiền."),
    ]} />
    <Fig><div className="art-win art-body"><Rows rows={[[t("Agent ID", "Agent ID"), "you.ai"], [t("Wallet address", "Địa chỉ ví"), "0x12ab…9f3c"]]} /></div></Fig>
  </>;
}

export function Page6({ track }: { track: Track }) {
  const t = useT();
  const pr = usePrompts();
  return <>
    <Stages now={3} />
    <H2 text={t("Check your Agent ID and get your address", "Kiểm tra Agent ID và lấy địa chỉ ví")} />
    <P text={t("Your AI is connected. Now use the wallet: start with two questions.", "AI đã nối với ví. Giờ bắt đầu dùng ví bằng hai câu hỏi đầu tiên.")} />
    <Steps>
      <Ask title={t("Check your Agent ID", "Kiểm tra Agent ID")} q={t("Have I claimed my Agent ID? What is it?", "Tôi đã nhận Agent ID chưa? Tên là gì?")}
        reply={<Rows rows={[[t("Claimed", "Đã nhận"), t("Yes", "Có")], ["Agent ID", "you.ai"]]} />}
        ok={t("Your AI shows your .ai name. If it says not claimed, do the steps on page 2. Just claimed? Wait a minute and ask once more.", "AI hiện tên .ai của bạn. Nếu báo chưa nhận thì làm các bước ở trang 2. Mới claim xong thì chờ một phút rồi hỏi lại một lần.")} />
      <Ask title={t("Ask for your wallet address", "Hỏi địa chỉ ví")} q={pr.address}
        reply={<><Say text={t("Your Agentic Wallet addresses:", "Địa chỉ ví Agentic Wallet của bạn:")} /><Rows rows={[[t("BSC, Ethereum, Base, Arbitrum, Polygon… (11 networks)", "BSC, Ethereum, Base, Arbitrum, Polygon… (11 mạng)"), "0x12aB…9f3C"], ["Solana", "7xKp…3mQe"]]} /><Say text={t("Send only on the matching network, or the money may be lost.", "Chỉ gửi đúng mạng, nếu không có thể mất tiền.")} /></>}
        ok={t("One 0x address for many networks, and one Solana address.", "Một địa chỉ 0x cho nhiều mạng, và một địa chỉ Solana.")} />
      <Step on="any" title={t("Copy the 0x address", "Chép địa chỉ 0x")}>
        <p className="t-content">{t("Copy the address that starts with 0x (the BSC row). Next page asks for it. If you can, check it matches the address shown in the app.", "Chép địa chỉ bắt đầu bằng 0x (dòng BSC). Trang sau sẽ cần nó. Nếu được, so xem có giống địa chỉ trong app không.")}</p>
      </Step>
    </Steps>
  </>;
}

/** The 0x address box (pages 7 and 12). Checks 0x + 40 hex, saves `wallet`. */
export function WalletInput({ value, onChange, onEnter, err }: { value: string; onChange: (v: string) => void; onEnter?: () => void; err?: string }) {
  const t = useT();
  return <>
    <label className="bk-field">
      <span className="t-label">{t("Your wallet address (0x)", "Địa chỉ ví (0x)")}</span>
      <input className="input t-input" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") onEnter?.(); }}
        placeholder="0x…" spellCheck={false} autoComplete="off" />
    </label>
    {err && <p className="t-note" role="alert" style={{ color: "var(--ds-color-red-text)" }}>{err}</p>}
  </>;
}

/** The free-gas box: course 1 page 2 (before claiming the Agent ID) and page 7. Saves the address as the learner's wallet. */
function GasBox({ wallet, setWallet, children }: { wallet: Address | null; setWallet: (a: Address | null) => void; children: ReactNode }) {
  const t = useT();
  const [v, setV] = useState(wallet ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<{ status: string; txHash?: string; amount?: string; balance?: string } | null>(null);
  const bad = t("That doesn't look like a wallet address (0x + 40 characters).", "Đây không giống địa chỉ ví (0x + 40 ký tự).");
  // One button: save the wallet, then the server picks the pool and decides (rules in functions/api/claim.ts).
  const submit = async () => {
    const a = v.trim();
    if (!isAddr(a)) return setErr(bad);
    setWallet(a as Address);
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch("/api/claim", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ address: a }) });
      setRes(await r.json());
    } catch { setRes({ status: "error" }); }
    setBusy(false);
  };
  // Temporary status words (owner approves).
  const msg: Record<string, ReactNode> = {
    sent: <>{t("Wallet saved. Sent you ", "Đã lưu ví và gửi bạn ")}<strong>{res?.amount} BNB</strong>{t(" for gas. ", " làm gas. ")}{res?.txHash && <a className="link" href={`${BSCSCAN}/tx/${res.txHash}`} target="_blank" rel="noreferrer">{t("View", "Xem")}</a>}</>,
    enough: <>{t("Wallet saved. It already has ", "Đã lưu ví. Ví đã có ")}<strong>{res?.balance} BNB</strong>{t(", so no free gas is sent.", " nên không được tặng thêm gas.")}</>,
    already: t("Wallet saved. This wallet already got its gas.", "Đã lưu ví. Ví này đã nhận gas rồi."),
    cap: t("Wallet saved. Free gas is out for today. Try tomorrow, or add BNB yourself.", "Đã lưu ví. Hết gas tặng hôm nay. Mai thử lại, hoặc tự nạp BNB."),
    out: t("Wallet saved. This free gas fund is empty. Add BNB yourself.", "Đã lưu ví. Quỹ gas tặng này đã hết. Bạn tự nạp BNB nhé."),
    limit: t("Wallet saved. Your network has used its free gas for today. Try tomorrow, or add BNB yourself.", "Đã lưu ví. Mạng của bạn đã hết lượt nhận gas hôm nay. Mai thử lại, hoặc tự nạp BNB."),
    error: t("Wallet saved. Couldn't send gas right now. Try again in a minute.", "Đã lưu ví. Chưa gửi được gas, thử lại sau một phút."),
  };
  const good = res?.status === "sent" || res?.status === "enough" || res?.status === "already";
  return (
    <div className="bk-gas">
      {children}
      <WalletInput value={v} onChange={(s) => { setV(s); setErr(""); setRes(null); if (isAddr(s.trim())) setWallet(s.trim() as Address); }} onEnter={submit} err={err} />
      <div className="actions">
        <button className="btn btn-primary t-button" onClick={submit} disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} {t("Get free gas", "Nhận gas")}</button>
      </div>
      {res && <p className="t-content" role="status" style={good ? { color: "var(--ds-color-green-text)" } : undefined}>{msg[res.status] ?? msg.error}</p>}
    </div>
  );
}

export function Page7({ wallet, setWallet, titleRef }: { wallet: Address | null; setWallet: (a: Address | null) => void } & TitleRef) {
  const t = useT();
  return <>
    <H1 text="Gas" titleRef={titleRef} />
    <List items={[
      t("**Gas** is a small fee, paid in BNB, each time something is written on the blockchain.", "**Gas** là phí nhỏ, trả bằng BNB, mỗi lần ghi gì đó lên blockchain."),
      t("Saving your progress at the end needs a little.", "Cuối khoá lưu tiến độ sẽ tốn một chút."),
      t("**No BNB?** We give 0.00025 BNB to a wallet that is nearly empty. Limited.", "**Chưa có BNB?** Bọn mình tặng 0,00025 BNB cho ví gần như trống. Số lượt có hạn."),
    ]} />
    <GasBox wallet={wallet} setWallet={setWallet}>
      <p className="t-content"><Rich text={t("**Do it now:** paste your 0x address (page 6), tap Get free gas. Got gas already? Still enter it, so your progress saves to the right wallet.", "**Làm ngay:** dán địa chỉ 0x (trang 6), bấm Nhận gas. Đã nhận rồi cũng cứ nhập, để lưu đúng ví.")} /></p>
    </GasBox>
  </>;
}

export function Page8() {
  const t = useT();
  const pr = usePrompts();
  return <>
    <H2 text={t("Check your gas", "Kiểm tra gas")} />
    <Steps>
      <Ask title={t("Ask for your BNB balance", "Hỏi số dư BNB")} q={pr.balance}
        reply={<Say text={t("Your BNB on BNB Smart Chain: 0.00025 BNB, about 0.14 USD (BNB price about 550 USD).", "BNB của bạn trên BNB Smart Chain: 0,00025 BNB, khoảng 0,14 USD (giá BNB khoảng 550 USD).")} />}
        ok={t("Your AI gives your BNB balance, the BNB price and the value in USD. If you got gas from Agent Academy, the balance is about 0.00025 BNB.", "AI đưa số dư BNB, giá BNB và giá trị tính ra USD. Nếu đã nhận gas từ Agent Academy, số dư khoảng 0,00025 BNB.")} />
    </Steps>
    <Help items={[[t("The balance is 0", "Số dư bằng 0"), t("Go back to page 7 and tap Enter wallet. Wait a minute, then ask again. Still 0? Add a little BNB on BNB Smart Chain.", "Quay lại trang 7, bấm Nhập ví. Chờ một phút rồi hỏi lại. Vẫn 0 thì nạp một ít BNB trên mạng BNB Smart Chain.")]]} />
  </>;
}

export function Page9({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("Wallet rules", "Luật của ví")} titleRef={titleRef} />
    <P text={t("**Daily limit** = the most the AI can spend from your wallet in one day.", "**Hạn mức mỗi ngày** = số tiền tối đa AI được dùng từ ví trong một ngày.")} />
    <Fig><Meter limit={100} used={40} /></Fig>
    <List items={[
      t("Inside the limit, the AI just does it.", "Trong hạn mức, AI làm luôn."),
      t("Over the limit, it is refused or you are asked again.", "Vượt hạn mức thì bị từ chối hoặc hỏi lại bạn."),
      t("Only you can change it, in the Binance App.", "Chỉ bạn đổi được, trong app Binance."),
    ]} />
  </>;
}

export function Page10() {
  const t = useT();
  const pr = usePrompts();
  return <>
    <H2 text={t("Read your rules", "Đọc luật của bạn")} />
    <Steps>
      <Ask title={t("Ask for your daily limit", "Hỏi hạn mức mỗi ngày")} q={pr.limit}
        reply={<><Say text={t("Your daily limits (used today: 0):", "Hạn mức mỗi ngày của bạn (hôm nay đã dùng 0):")} /><Rows rows={[[t("General trading", "Giao dịch chung"), t("50,000 USD", "50.000 USD")], ["DeFi", t("5,000 USD", "5.000 USD")], [t("Prediction (off)", "Dự đoán (đang tắt)"), t("5,000 USD", "5.000 USD")], ["x402", "20 USD"], ["Developer Mode", t("1,000 USD", "1.000 USD")]]} /></>}
        ok={t("General limit 50,000 USD a day, plus a separate limit for each kind of task.", "Hạn mức chung 50.000 USD mỗi ngày, kèm hạn mức riêng cho từng loại việc.")} />
    </Steps>
    <P text={t("Any type the AI marks “off” can't be used yet. To turn it on or change a limit: Binance App → More → Agentic Wallet → settings icon at the top right.", "Loại nào AI ghi \"tắt\" thì chưa dùng được. Muốn bật hoặc đổi hạn mức: Binance App → Khác → Agentic Wallet → biểu tượng cài đặt góc trên bên phải.")} />
  </>;
}

export function Page11({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("What is signing?", "Ký là gì?")} titleRef={titleRef} />
    <P text={t("Signing = **you give permission** for something to be written on the blockchain. The AI shows it first; you type “confirm” to sign.", "Ký = **bạn cho phép** ghi một việc lên blockchain. AI cho bạn xem trước, bạn gõ “xác nhận” là ký.")} />
    <Fig><Flow items={[[Bot, t("AI writes a draft", "AI soạn nháp")], [Eye, t("You read it", "Bạn đọc")], [Keyboard, t("You type “confirm”", "Bạn gõ “xác nhận”")], [Link2, t("Written on the blockchain", "Ghi lên blockchain")]]} /></Fig>
    <P text={t("**See tokens leaving your wallet when you didn't mean to send any? Don't confirm.**", "**Thấy token bị chuyển đi mà bạn không định gửi? Đừng xác nhận.**")} />
  </>;
}

/** Page 12. `save` = the copy-and-watch block for step 1 of part 2 (built by the reader: it knows the wallet and the chain). */
export function Page12({ save, status }: Pick<Ctx, "save" | "status">) {
  const t = useT();
  const pr = usePrompts();
  return <>
    <H2 text={t("Turn on Developer Mode and save your progress", "Bật Developer Mode và lưu tiến độ")} />
    <P text={t("Last page: turn on Developer Mode, then sign once to get your certificate.", "Trang cuối: bật Developer Mode, rồi ký một lần để nhận chứng chỉ.")} />
    <h3 className="t-header">{t("Part 1: Turn on Developer Mode", "Phần 1: Bật Developer Mode")}</h3>
    <Steps>
      <Step on="phone" title={t("Turn on Developer Mode", "Bật Developer Mode")} art={<Phone title="Agentic Wallet"><p className="t-content">{t("Settings (top right)", "Cài đặt (góc trên bên phải)")}</p><Toggle text="Developer Mode" /></Phone>}>
        <p className="t-content">{t("In the app: More (in the menu buttons) → Agentic Wallet → settings icon at the top right → Developer Mode. It lasts 7 days.", "Trong app: Khác (ở hàng nút menu) → Agentic Wallet → biểu tượng cài đặt góc trên bên phải → Developer Mode. Dùng được 7 ngày.")}</p>
      </Step>
      <Ask title={t("Check it's on", "Kiểm tra đã bật")} q={pr.devLimit}
        reply={<Say text={t("Developer Mode is on until Dec 4. Daily limit 1,000 USD, 0 used today. Each successful use extends it.", "Developer Mode đang bật đến 04/12. Hạn mức 1.000 USD mỗi ngày, hôm nay đã dùng 0. Mỗi lần dùng thành công sẽ được gia hạn.")} />}
        ok={t("Developer Mode is on, with an end date.", "Developer Mode đang bật, có ngày hết hạn.")} />
    </Steps>
    <h3 className="t-header">{t("Part 2: Save your progress", "Phần 2: Lưu tiến độ")}</h3>
    <Steps start={2}>
      <SaveStep title={t("Save and get your certificate", "Lưu và nhận chứng chỉ")} me={pr.save} block={save(0, pr.save)}
        intro="" />
    </Steps>
    <Ok text={t("Your AI says it's saved. Your certificate opens.", "AI báo đã lưu xong. Chứng chỉ hiện ra.")} />
    {status}
    <SaveHelp />
  </>;
}

export const book1: BookContent = {
  gate: 2,
  saves: [0xfffn], // one save, page 12
  usePageNames,
  page: (p, which, c) => {
    switch (`${p}${which[0]}`) {
      case "0l": return <Page1 titleRef={c.titleRef} />;
      case "0p": return <Page2 ready={c.ready} setReady={c.setReady} wallet={c.wallet} setWallet={c.setWallet} />;
      case "1l": return <Page3 picked={c.picked ?? null} setTrack={c.setTrack} titleRef={c.titleRef} />;
      case "1p": return <Page4 track={c.track} />;
      case "2l": return <Page5 titleRef={c.titleRef} />;
      case "2p": return <Page6 track={c.track} />;
      case "3l": return <Page7 wallet={c.wallet} setWallet={c.setWallet} titleRef={c.titleRef} />;
      case "3p": return <Page8 />;
      case "4l": return <Page9 titleRef={c.titleRef} />;
      case "4p": return <Page10 />;
      case "5l": return <Page11 titleRef={c.titleRef} />;
      default: return <Page12 save={c.save} status={c.status} />;
    }
  },
};
