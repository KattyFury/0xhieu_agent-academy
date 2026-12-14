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
export function Ask({ title, why, q, reply, ok, children }: { title: string; why?: string; q: string; reply: ReactNode; ok: string; children?: ReactNode }) {
  const t = useT();
  return (
    <Step on="ai" title={title} art={<Chat me={q}>{reply}</Chat>}>
      {why && <p className="t-content"><Rich text={why} /></p>}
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
      <p className="t-content"><Rich text={t("The AI does not write anything yet. First it shows you a preview, like a draft. Make sure it is saving your Agent Academy progress, then check two things: **apart from a little gas, no money leaves your wallet**, and **it does not ask for permission to use your tokens**. If both are right, type “confirm”. If you see anything else, do not confirm.", "AI chưa ghi gì ngay đâu. Đầu tiên nó cho bạn xem trước, giống như một bản nháp. Bạn đọc xem có đúng là lưu tiến độ Agent Academy không, rồi kiểm tra hai điều: **ngoài chút phí gas, không có tiền nào bị chuyển khỏi ví**, và **nó không xin quyền dùng tiền của bạn**. Đúng cả hai thì gõ “xác nhận”. Thấy gì khác thì đừng xác nhận.")} /></p>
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
    [t("The AI says PENDING_CONFIRMATION", "AI báo PENDING_CONFIRMATION"), t("Open the Binance App and check that the request matches the preview. Approve only if it does, then ask your AI again.", "Mở app Binance, xem yêu cầu có đúng như bản xem trước không. Đúng thì mới duyệt, rồi hỏi lại AI.")],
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
    t("What is a wallet for AI?", "Ví cho AI là gì?"),
    t("Get your wallet and Agent ID (on your phone)", "Tạo ví và nhận Agent ID (trên điện thoại)"),
    t("Choose how to use your wallet", "Chọn cách để dùng ví của bạn"),
    t("Connect your AI to the wallet", "Kết nối AI với ví"),
    t("Wallet address and Agent ID", "Địa chỉ ví và Agent ID"),
    t("Check your Agent ID and get your address", "Kiểm tra Agent ID và lấy địa chỉ ví"),
    t("Gas: the small fee", "Gas: khoản phí nhỏ"),
    t("Check your gas", "Kiểm tra gas"),
    t("The wallet's rules", "Luật của ví"),
    t("See your own rules", "Xem luật ví của bạn"),
    t("What does “signing” mean?", "“Ký” nghĩa là gì?"),
    t("Turn on Developer Mode and save your progress", "Bật Developer Mode và lưu tiến độ"),
  ];
}

// ---------- pages ----------
export function Page1({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("What is a wallet for AI?", "Ví cho AI là gì?")} titleRef={titleRef} />
    <P text={t("Have you ever asked an AI to write something or answer a question? AI is great at talking. But if you tell it “send money to my friend”, it can't. The reason is simple: **it has no wallet.**", "Bạn từng nhờ AI viết bài hay trả lời câu hỏi rồi đúng không? AI nói rất giỏi. Nhưng nếu bạn bảo “chuyển tiền cho bạn tôi” thì nó chịu. Lý do đơn giản: **nó không có ví.**")} />
    <P text={t("This course helps you give your AI a wallet.", "Khóa học này giúp bạn đưa cho AI một cái ví.")} />
    <H2 text={t("What goes in this wallet?", "Ví này đựng gì?")} />
    <P text={t("It holds **crypto**, which is digital money, for example BNB or USDT. The wallet is called **Binance Agentic Wallet** (Agentic Wallet for short). Binance made it for AI to use.", "Nó đựng **tiền crypto**, tức là tiền kỹ thuật số, ví dụ BNB hay USDT. Ví này tên là **Binance Agentic Wallet** (gọi tắt là Ví Agentic), do Binance làm riêng cho AI dùng.")} />
    <H2 text={t("With a wallet, what can the AI do?", "Có ví rồi thì AI làm được gì?")} />
    <P text={t("You just say what you want in normal words, and the AI does it. For example, you ask “How much money is in my wallet?”, the AI looks inside the wallet and tells you. You can also ask it to send money, or to swap one kind of money for another.", "Bạn cứ nói bằng lời bình thường, AI sẽ làm. Ví dụ bạn hỏi “Trong ví tôi còn bao nhiêu tiền?”, AI xem ví rồi trả lời. Bạn cũng có thể nhờ AI gửi tiền, hoặc đổi loại tiền này sang loại khác.")} />
    <Fig><Flow items={[[User, t("You say what you want", "Bạn nói điều bạn muốn")], [Bot, t("The AI understands", "AI hiểu và làm")], [Wallet, t("using the wallet", "bằng cái ví này")]]} /></Fig>
    <H2 text={t("What if the AI gets it wrong?", "Lỡ AI làm sai thì sao?")} />
    <P text={t("Think of giving **pocket money** to someone who shops for you. You decide the most they may spend.", "Hãy nghĩ như khi bạn đưa **tiền tiêu vặt** cho ai đó đi mua đồ giúp. Bạn quyết định họ được tiêu tối đa bao nhiêu.")} />
    <List items={[
      t("**You set the most the AI may use in one day.** This is called the **daily limit**. The AI can't raise it. The starting limit is quite high (50,000 USD a day for normal transactions), so you can lower it to feel safer.", "**Bạn đặt số tiền tối đa AI được dùng mỗi ngày.** Số này gọi là **hạn mức**. AI không tự nâng lên được. Mức có sẵn khá cao (giao dịch thường là 50.000 USD một ngày), nên bạn có thể hạ xuống cho yên tâm."),
      t("**If a transaction looks strange,** the wallet refuses it or asks you again.", "**Thấy giao dịch lạ,** ví sẽ từ chối hoặc hỏi lại bạn."),
      t("**The AI does not keep the key to the wallet.** When you sign out, the AI can't touch the wallet anymore.", "**AI không giữ chìa khóa ví.** Bạn đăng xuất là AI không đụng vào ví được nữa."),
    ]} />
    <P text={t("These limits lower the risk. They do not mean you can never lose money. While you are learning, keep only a little in the wallet.", "Các giới hạn này giúp giảm rủi ro, nhưng không có nghĩa là không thể mất tiền. Lúc mới học, bạn chỉ nên để trong ví một ít.")} />
    <H2 text={t("You will go through 3 steps", "Bạn sẽ đi qua 3 bước")} />
    <List items={[
      t("**Get a wallet:** you create it on your phone.", "**Có ví:** bạn tạo ví trên điện thoại."),
      t("**Connect your AI to it:** so the AI can see and use the wallet.", "**Nối AI với ví:** để AI nhìn thấy và dùng được ví."),
      t("**Try it:** you ask, the AI does.", "**Dùng thử:** bạn hỏi, AI làm."),
    ]} />
    <P text={t("Tap **Next** to do step 1.", "Bấm **Tiếp** để làm bước 1.")} />
  </>;
}

/** The phone check (course 1 page 2, top of course 2 page 1). Screenshots: the owner's new account, 2026-11-29, app in Vietnamese. Nothing was captured after face verification: don't invent those screens. */
export function PhoneCheck({ ready, setReady, wallet, setWallet }: Pick<Ctx, "ready" | "setReady" | "wallet" | "setWallet">) {
  const t = useT();
  const [how, setHow] = useState(false);
  const confirm = () => { setHow(false); window.scrollTo(0, 0); setReady(); };
  // One step = one screenshot. The app in the pictures is in Vietnamese: the English text names each button and quotes what the picture shows.
  const shot = (n: number, title: string, text: string) => (
    <Step on="phone" real title={title} art={<Shot name={`p2-${n}`} alt={title} />}><p className="t-content"><Rich text={text} /></p></Step>
  );
  const part = (text: string) => <h3 className="t-header">{text}</h3>;
  return <>
    <P text={t("To follow this course you need two things, and you get both **on your phone**:", "Muốn học tiếp, bạn cần hai thứ. Cả hai đều làm **trên điện thoại**:")} />
    <List items={[
      t("**An Agentic Wallet:** the wallet for your AI.", "**Ví Agentic:** cái ví dành cho AI."),
      t("**An Agent ID:** a name of your own that ends in .ai, for example you.ai. It is like a nickname for the wallet. Only people with an Agent ID can get the certificate.", "**Agent ID:** một cái tên của riêng bạn, đuôi .ai, ví dụ you.ai. Nó giống biệt danh của ví. Có Agent ID mới nhận được chứng chỉ."),
    ]} />
    <P text={t("**Do you have both already?** Pick an answer below. The next pages stay locked until you have both.", "**Bạn đã có cả hai chưa?** Chọn một câu trả lời bên dưới. Chưa có đủ thì các trang sau còn khoá.")} />
    {ready
      ? <p className="bk-status bk-recorded t-content" role="status"><Check size={16} aria-hidden /> {t("You have both. Keep going.", "Bạn đã có đủ. Học tiếp nhé.")}</p>
      : <div className="bk-record">
          <button className="btn btn-primary t-button" onClick={confirm}><Check size={16} aria-hidden /> {t("I have both", "Tôi có đủ cả hai")}</button>
          {!how && <button className="btn btn-ghost t-button" onClick={() => setHow(true)}>{t("Not yet, show me how", "Chưa, chỉ tôi cách làm")}</button>}
        </div>}
    {ready && !how && <div><button className="btn btn-ghost t-button" onClick={() => setHow(true)}>{t("Show the steps", "Xem lại các bước")}</button></div>}
    {how && <>
      <Need items={[["phone", t("A phone with the Binance App (version 3.22.2 or newer). Sign in to your account first.", "Điện thoại có app Binance (bản 3.22.2 trở lên). Bạn đăng nhập tài khoản trước.")]]}>
        <p className="t-content">{t("The pictures come from an app set to Vietnamese. Your buttons are in your own language, in the same places.", "Các hình dưới đây chụp từ app thật. Bạn làm theo từng hình, từ trên xuống.")}</p>
      </Need>
      {part(t("A. First, get the normal Binance Wallet and back it up", "A. Trước tiên, tạo Ví Binance thường và sao lưu"))}
      <p className="t-content">{t("This is the everyday wallet inside the app. The AI wallet is built on top of it. A backup is a spare copy, so you can get the wallet back if you lose your phone. Already have a backed-up Binance Wallet? Skip to part B.", "Đây là cái ví bình thường có sẵn trong app. Ví cho AI được tạo dựa trên nó. Sao lưu là cất một bản dự phòng, để lỡ mất điện thoại vẫn lấy lại được ví. Bạn có Ví Binance đã sao lưu rồi thì sang luôn phần B.")}</p>
      <Steps>
        {shot(1, t("Agree to the terms", "Đồng ý điều khoản"), t("Open the app and switch to the **Wallet** tab at the top. Read the notice that appears, then tap **I agree** (the picture shows “Tôi đồng ý”).", "Mở app, chuyển sang tab **Ví** ở trên cùng. Đọc bảng thông báo hiện ra, rồi bấm **Tôi đồng ý**."))}
        {shot(2, t("Back up the wallet", "Sao lưu ví"), t("You see a few ways to back up. Tap **Back up** next to one of them (“Sao lưu” in the picture). The app recommends **Quick backup** (“Sao lưu nhanh”). Never give your backup to anyone, not even someone who says they are support.", "App đưa ra vài cách sao lưu. Bấm nút **Sao lưu** ở một cách. App khuyên dùng **Sao lưu nhanh**. Đừng đưa bản sao lưu cho bất kỳ ai, kể cả người tự xưng là hỗ trợ."))}
        {shot(3, t("Backup done", "Sao lưu xong"), t("When you see **Backup successful** (“Sao lưu thành công”), tap OK.", "Khi thấy chữ **Sao lưu thành công** thì bấm OK."))}
      </Steps>
      {part(t("B. Choose your name and create the AI wallet", "B. Chọn tên và tạo ví cho AI"))}
      <Steps start={3}>
        <Step on="phone" real title={t("Tap the Agent ID banner", "Bấm vào tấm hình Agent ID")} art={<Shot name="p2-4" alt={t("Tap the Agent ID banner", "Bấm vào tấm hình Agent ID")} />}>
          <p className="t-content"><Rich text={t("On the home screen, find the picture that says “Claim your unique Agent ID” and tap it. The pictures there slide by on their own, so swipe if you don't see it. Still not there? In the row of round menu buttons, tap **More** (“Khác”), then choose **Agentic Wallet**.", "Ở trang chủ, tìm tấm hình có chữ “Claim your unique Agent ID” rồi bấm vào. Mấy tấm hình ở chỗ đó tự chạy qua lại, không thấy thì bạn vuốt ngang. Vẫn không có thì ở hàng nút menu, bấm **Khác** rồi chọn **Agentic Wallet**.")} /></p>
        </Step>
        {shot(5, t("Pick your name", "Chọn tên"), t("Type the name you want. It must be 3 to 15 characters, using lowercase letters or numbers. Choose carefully: each person gets only one name, and you can't change it or give it to someone else. When the green line says the name is free, tap **Create Agentic Wallet** (“Tạo Ví Agentic”).", "Gõ cái tên bạn muốn. Tên dài 3 đến 15 ký tự, chỉ gồm chữ thường hoặc số. Chọn cho kỹ, vì mỗi người chỉ có một tên, không đổi được và không chuyển cho ai được. Khi dòng chữ xanh báo tên còn dùng được thì bấm **Tạo Ví Agentic**."))}
        {shot(6, t("Create the AI wallet", "Tạo ví cho AI"), t("Tick the box. It turns on **auto-signing**, which means the AI may do small jobs by itself, inside the limit you set. Then tap **Create Agentic Wallet**. Your new wallet has two addresses: one that starts with 0x, and one for the Solana network.", "Tick vào ô đồng ý. Ô này bật **Tự động ký giao dịch**, nghĩa là AI được tự làm việc nhỏ, trong hạn mức bạn đặt. Rồi bấm **Tạo Ví Agentic**. Ví mới của bạn có hai địa chỉ: một địa chỉ bắt đầu bằng 0x, và một địa chỉ dành cho mạng Solana."))}
      </Steps>
      {part(t("C. Add a little gas and get your name", "C. Nạp một ít phí và nhận tên"))}
      <p className="t-content">{t("Saving your name on the blockchain (a public record book on the internet) costs a small fee. This fee is called **gas**, and here you pay it with BNB, a kind of crypto.", "Muốn ghi tên của bạn lên blockchain (một cuốn sổ công khai trên mạng) thì phải trả một khoản phí nhỏ. Phí này gọi là gas, và ở đây trả bằng BNB, một loại tiền crypto.")}</p>
      <Steps start={6}>
        <Step on="phone" real title={t("Get the gas", "Lấy phí gas")} art={<Shot name="p2-7" alt={t("Screen with your wallet address and the Add BNB button", "Màn hình có địa chỉ ví và nút Nạp BNB")} />}>
          <p className="t-content"><Rich text={t("This screen shows your wallet address. Your Agent ID will belong to this address. You need at least 0.0001 BNB on the BNB Chain network.", "Màn hình này cho bạn thấy địa chỉ ví. Agent ID của bạn sẽ gắn với địa chỉ này. Bạn cần có ít nhất 0,0001 BNB trên mạng BNB Chain.")} /></p>
          <GasBox wallet={wallet} setWallet={setWallet}>
            <p className="t-content"><Rich text={t("**No BNB? We can send you some for free.** Tap the copy icon next to the address in the app, paste it in the box here, then tap Get free gas. When the BNB arrives, go back to the app and carry on. This is only for a wallet that has 0 BNB, one time, and there are not many each day.", "**Chưa có BNB? Bọn mình tặng bạn.** Trong app, bấm biểu tượng chép cạnh địa chỉ, quay lại đây dán vào ô, rồi bấm Nhận gas. BNB về thì bạn quay lại app làm tiếp. Chỉ tặng cho ví đang có 0 BNB, mỗi ví một lần, và mỗi ngày số lượt có hạn.")} /></p>
          </GasBox>
          <p className="t-content"><Rich text={t("Do you have your own BNB? Then tap **Add BNB** (“Nạp BNB”) instead.", "Bạn có sẵn BNB thì bấm **Nạp BNB** để tự nạp.")} /></p>
        </Step>
        {shot(8, t("If you add it yourself, pick a way", "Nếu tự nạp, chọn một cách"), t("There are three ways. The first moves BNB from your normal Binance Wallet, and you don't have to copy any address. The second lets you receive BNB at your wallet address. The third lets you buy with a bank card.", "Có ba cách. Cách đầu là **Chuyển từ các ví khác**: lấy BNB từ Ví Binance thường, không phải chép địa chỉ. Cách hai là **Nhận token qua địa chỉ**. Cách ba là **Thanh toán bằng thẻ**, tức là mua bằng thẻ ngân hàng."))}
        {shot(9, t("Show your face if the app asks", "Quét mặt nếu app yêu cầu"), t("The app may check that it is really you. Tap **Verify with face recognition** (“Xác minh qua Nhận dạng khuôn mặt”) and follow what it says. Then keep following the screens until you see your .ai name.", "App có thể kiểm tra xem có đúng là bạn không. Bấm **Xác minh qua Nhận dạng khuôn mặt** rồi làm theo. Sau đó bạn làm tiếp theo màn hình, đến khi thấy tên .ai của mình là xong."))}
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
  const labels = [t("What is it?", "Nó là gì?"), t("Do I pay?", "Có tốn tiền không?"), t("Anything to install?", "Phải cài gì không?"), t("What do I use?", "Dùng trên máy nào?")];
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
    <P text={t("Good job, you now have a wallet and an Agent ID. But a wallet can't do anything by itself. It is like a wallet lying on a table: someone has to pick it up and use it. Here, that someone is **an AI**.", "Giỏi lắm, bạn đã có ví và Agent ID. Nhưng cái ví không tự làm được gì. Nó giống cái ví để trên bàn, phải có người cầm lên dùng. Ở đây, người đó là **một AI**.")} />
    <P text={t("So now you choose which AI will use your wallet. You tell that AI what you want, and it does it with the wallet.", "Vì vậy giờ bạn chọn xem AI nào sẽ dùng ví. Bạn nói với AI điều bạn muốn, AI dùng ví để làm.")} />
    <Fig><Flow items={[[User, t("You say what you want", "Bạn nói điều bạn muốn")], [Bot, t("An AI (you pick it below)", "Một AI (bạn chọn ở dưới)")], [Wallet, t("uses your Agentic Wallet", "dùng Ví Agentic của bạn")]]} /></Fig>
    <P text={t("There are 2 choices. After you choose, the next pages only show the steps for your choice.", "Có 2 lựa chọn. Bạn chọn xong thì các trang sau chỉ hiện cách làm cho lựa chọn đó.")} />
    <div className="setup-cards">
      {card("own", t("An AI you already have", "AI bạn đang có"), [
        t("A helper such as Claude Code, Codex or Gemini CLI that runs on your computer and can do things on it. The ordinary ChatGPT or Gemini chat on a website can't do this.", "Một trợ lý như Claude Code, Codex hoặc Gemini CLI, chạy trên máy tính của bạn và làm được việc trên máy. Khung chat ChatGPT hay Gemini bình thường trên web thì không làm được."),
        t("**Nothing extra.** You only pay for the AI plan you already use.", "**Không tốn thêm.** Bạn chỉ trả gói AI đang dùng như trước."),
        t("Yes. You add a small guide pack for the wallet. Your computer also needs a free program called Node.js (version 18 or newer). The AI can help you install both.", "Có. Bạn cài thêm một gói hướng dẫn dùng ví. Máy cũng cần một phần mềm miễn phí tên Node.js (bản 18 trở lên). AI có thể giúp bạn cài cả hai."),
        t("A computer.", "Máy tính."),
      ], t("Use the AI I have", "Dùng AI tôi đang có"))}
      {card("pro", "Binance AI Pro", [
        t("An AI made by Binance. You chat with it in the Binance App or on the Binance website. It is not available in every country yet.", "AI do Binance làm sẵn. Bạn chat với nó trong app Binance hoặc trên web Binance. Có nước chưa dùng được."),
        t("**Yes, it uses credits**, like phone credit: each question uses some up. Credits are not money you can trade. The free plan gives you 250,000 a month.", "**Có, nó tốn credit**, giống tiền điện thoại: hỏi thì tốn dần. Credit không phải tiền crypto để mua bán. Gói miễn phí cho bạn 250.000 credit mỗi tháng."),
        t("No, it is ready to use.", "Không, dùng được ngay."),
        t("A phone or a computer.", "Điện thoại hoặc máy tính."),
      ], t("Use Binance AI Pro", "Dùng Binance AI Pro"))}
    </div>
    <P text={t("**Not sure?** If you already use Claude Code, Codex or Gemini CLI, pick **the AI you have**. If you have never used any of them, pick **Binance AI Pro**.", "**Chưa biết chọn gì?** Bạn đang dùng Claude Code, Codex hoặc Gemini CLI thì chọn **AI bạn đang có**. Chưa dùng cái nào bao giờ thì chọn **Binance AI Pro**.")} />
    {picked && <p className="bk-status bk-recorded t-content" role="status"><Check size={16} aria-hidden /> {t("You chose. Now tap Next.", "Bạn chọn xong rồi. Bấm Tiếp.")}</p>}
  </>;
}

export function Page4({ track }: { track: Track }) {
  const t = useT();
  const pr = usePrompts();
  const notYet: [string, string] = [t("The app says I'm signed in, but the AI says it isn't connected", "App báo đăng nhập xong, nhưng AI bảo chưa kết nối"), t("Go by what the AI says. Tell it: “Sign in again”.", "Tin theo AI. Bạn nói với nó: “Đăng nhập lại”.")];
  const head = <>
    <Stages now={2} />
    <H2 text={t("Connect your AI to the wallet", "Kết nối AI với ví")} />
    <P text={t("You have a wallet and you picked an AI. They don't know each other yet. On this page you introduce them, so the AI is allowed to use your wallet. This is called **signing in**.", "Bạn có ví rồi, cũng chọn AI rồi, nhưng hai bên chưa biết nhau. Trang này giúp bạn nối chúng lại, để AI được phép dùng ví. Việc này gọi là **đăng nhập**.")} />
  </>;
  if (track === "own") return <>
    {head}
    <Need items={[
      ["pc", t("A computer", "Một máy tính")],
      ["ai", t("Claude Code, Codex or Gemini CLI, already working on that computer", "Claude Code, Codex hoặc Gemini CLI đã dùng được trên máy đó")],
      ["phone", t("Your phone with the Binance App, signed in", "Điện thoại có app Binance, đã đăng nhập")],
    ]}>
      <p className="t-content">{t("Don't have any of these AI helpers? The ordinary ChatGPT or Gemini web chat won't work. Go back to page 3 and pick Binance AI Pro.", "Chưa có mấy trợ lý AI này? Khung chat ChatGPT hay Gemini trên web không làm được. Bạn quay lại trang 3 và chọn Binance AI Pro.")}</p>
    </Need>
    <GuideLink page="install" pictures />
    <Steps>
      <Step on="pc" title={t("Teach your AI how to use the wallet", "Dạy AI cách dùng ví")} art={<Chat me={t("Install the wallet skill for me", "Cài skill ví giúp tôi")}><p className="art-ok t-content"><Check size={16} aria-hidden /> {t("Installed", "Cài xong")}</p></Chat>}>
        <p className="t-content">{t("Your AI doesn't know this wallet yet. You give it a **skill**: a pack of instructions about how to use the wallet. Tap the button below to copy, paste it into your AI's chat, and press Enter.", "AI của bạn chưa biết cái ví này. Bạn đưa cho nó một **skill**, tức là một gói hướng dẫn cách dùng ví. Bấm nút bên dưới để chép, dán vào khung chat với AI, rồi nhấn Enter.")}</p>
        <Code text={t("Install the Binance wallet skill for me.", "Cài skill ví Binance giúp tôi.")} copy={t(`Install the Binance wallet skill for me by running the command below. If my computer is missing something (like Node.js 18+), guide me one step at a time:\n${INSTALL}`, `Cài skill ví Binance giúp tôi bằng lệnh dưới đây. Máy thiếu gì (ví dụ Node.js 18+) thì hướng dẫn tôi từng bước một:\n${INSTALL}`)} />
        <p className="t-content">{t("What you copy also contains the install command, so it is longer than the sentence you see. If the AI asks to run that install command, say yes. If it asks for something else, stop and ask why. Wait until it tells you it is installed.", "Phần chép được có kèm cả lệnh cài, nên dài hơn câu bạn thấy. AI xin chạy đúng lệnh cài đó thì bạn đồng ý. Nó xin làm việc khác thì dừng lại và hỏi vì sao. Chờ đến khi nó báo cài xong.")}</p>
      </Step>
      <Step on="pc" title={t("Ask your AI to sign in", "Bảo AI đăng nhập")} art={<Chat me={pr.login}><p className="t-content">{t("Open this link and scan the QR code with the Binance App. Pairing code:", "Mở link này và quét mã QR bằng app Binance. Mã ghép cặp:")}</p><p className="art-status sw-label">654321</p><p className="t-content">{t("Confirm only if the app shows the same code.", "Chỉ xác nhận nếu app hiện đúng mã này.")}</p></Chat>}>
        <p className="t-content">{t("Copy this sentence and send it to your AI.", "Chép câu này rồi gửi cho AI.")}</p>
        <Code text={pr.login} />
        <p className="t-content">{t("The AI answers with a link and a short code of 6 characters. Keep that code where you can see it, because you will need to compare it.", "AI trả lời bằng một đường link và một mã ngắn 6 ký tự. Giữ mã đó trên màn hình, vì lát nữa bạn phải so nó.")}</p>
      </Step>
      <Step on="phone" title={t("Scan the QR code and compare the codes", "Quét mã QR và so hai mã")}>
        <p className="t-content">{t("On your computer, click the AI's link. A web page opens with a QR code, which is a square full of small black dots. On your phone, open the Binance App, tap the scan icon at the top right of the home screen, and point the camera at the square. The app then shows a code. It must be exactly the same as the code your AI gave you.", "Trên máy tính, bấm vào link AI đưa. Trang web mở ra có mã QR, là một ô vuông đầy chấm đen. Trên điện thoại, mở app Binance, bấm biểu tượng quét ở góc trên bên phải trang chủ, rồi đưa camera vào ô vuông đó. App sẽ hiện một mã. Mã này phải giống y hệt mã AI đưa.")}</p>
        <p className="art-stop t-content">{t("If the two codes differ, or you did not ask to sign in, or the app warns about an unknown location (IP), do not confirm.", "Nếu hai mã khác nhau, hoặc bạn không hề yêu cầu đăng nhập, hoặc app cảnh báo địa chỉ mạng (IP) lạ, thì đừng xác nhận.")}</p>
      </Step>
      <Step on="phone" title={t("Tick Secure Auto Sign, then confirm", "Tick ô Secure Auto Sign rồi xác nhận")}>
        <p className="t-content">{t("Under the code there is a box called Secure Auto Sign. Ticking it lets the AI do small jobs by itself, inside your limit, so it doesn't have to ask you every time. Tick it, then tap Confirm.", "Dưới mã có một ô tên là Secure Auto Sign. Tick ô này thì AI được tự làm việc nhỏ trong hạn mức, không phải hỏi bạn từng lần. Tick xong bấm nút xác nhận (bản tiếng Anh ghi Confirm).")}</p>
      </Step>
      <Step on="phone" title={t("Tick the 3 safety checks", "Tick 3 ô an toàn")}>
        <p className="t-content">{t("The app shows 3 safety reminders. Read each one, tick all 3, then tap Continue.", "App hiện 3 lời nhắc an toàn. Bạn đọc từng cái, tick đủ cả 3, rồi bấm nút tiếp tục (bản tiếng Anh ghi Continue).")}</p>
      </Step>
      <Step on="pc" title={t("Check that it worked", "Kiểm tra đã được chưa")} art={<Chat me={pr.connected}><Connected /></Chat>}>
        <p className="t-content">{t("Go back to your computer and ask the AI this question.", "Quay lại máy tính và hỏi AI câu này.")}</p>
        <Code text={pr.connected} />
        <p className="t-content">{t("If the AI answers CONNECTED, your AI and your wallet are now linked. You are done with this page.", "AI trả lời CONNECTED (nghĩa là đã kết nối) thì AI và ví đã nối với nhau. Bạn xong trang này.")}</p>
      </Step>
    </Steps>
    <Help items={[
      [t("The install shows an error", "Cài bị báo lỗi"), t("Copy the whole error message, send it to your AI and say: “Explain this simply and help me fix it”.", "Chép nguyên dòng lỗi, gửi cho AI và nói: “Giải thích đơn giản và giúp tôi sửa”.")],
      [t("The link or the code stopped working", "Link hoặc mã không dùng được nữa"), t("A code only lasts about 5 minutes. Tell your AI: “Sign in again”, then use the new link and the new code.", "Mã chỉ dùng được khoảng 5 phút. Bạn nói với AI: “Đăng nhập lại”, rồi dùng link và mã mới.")],
      notYet,
    ]} />
  </>;
  return <>
    {head}
    <Need items={[
      ["phone", t("Your phone with the Binance App, signed in", "Điện thoại có app Binance, đã đăng nhập")],
      ["ai", t("Binance AI Pro (not available in every country yet)", "Binance AI Pro (có nước chưa dùng được)")],
    ]} />
    <GuideLink page="ai-pro" pictures />
    <Steps>
      <Step on="any" title={t("Open Binance AI Pro", "Mở Binance AI Pro")}>
        <p className="t-content">{t("Open Binance AI Pro inside the app, or type ai.binance.com in your web browser. Then tap Activate to turn it on.", "Mở Binance AI Pro trong app, hoặc gõ ai.binance.com vào trình duyệt. Rồi bấm Activate để bật nó lên.")}</p>
      </Step>
      <Step on="any" title={t("Ask it to sign in", "Bảo AI đăng nhập")}>
        <p className="t-content">{t("Copy this sentence, paste it into the chat, and send it.", "Chép câu này, dán vào khung chat rồi gửi.")}</p>
        <Code text={pr.login} />
        <p className="t-content">{t("A sign-in card appears inside the chat. Do what the card asks.", "Trong khung chat sẽ hiện một thẻ đăng nhập. Bạn làm theo những gì thẻ đó yêu cầu.")}</p>
      </Step>
      <Step on="any" title={t("Check that it worked", "Kiểm tra đã được chưa")} art={<Chat me={pr.connected}><Connected /></Chat>}>
        <Code text={pr.connected} />
        <p className="t-content">{t("If the AI answers CONNECTED, your AI and your wallet are now linked.", "AI trả lời CONNECTED (nghĩa là đã kết nối) thì AI và ví đã nối với nhau.")}</p>
      </Step>
    </Steps>
    <Help items={[notYet]} />
  </>;
}

export function Page5({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("Wallet address and Agent ID", "Địa chỉ ví và Agent ID")} titleRef={titleRef} />
    <P text={t("If someone wants to send you money, they need to know where to send it. Your wallet has two “names” for that.", "Muốn gửi tiền cho bạn, người ta phải biết gửi vào đâu. Ví của bạn có hai cách “gọi tên” để làm việc đó.")} />
    <H2 text={t("The wallet address", "Địa chỉ ví")} />
    <P text={t("It is a long string of letters and numbers that starts with 0x on BNB Smart Chain. It works like a **bank account number**: you can share it so people can send money to you.", "Đó là một dãy chữ và số rất dài, trên BNB Smart Chain thì bắt đầu bằng 0x. Nó giống **số tài khoản ngân hàng**: bạn đưa cho người khác được, để họ gửi tiền vào.")} />
    <H2 text={t("The Agent ID", "Agent ID")} />
    <P text={t("A long address is hard to remember. The Agent ID is the short, easy name you chose, for example you.ai. At the end of the course you need it to get the certificate.", "Địa chỉ dài thì khó nhớ. Agent ID là cái tên ngắn, dễ nhớ mà bạn đã chọn, ví dụ you.ai. Cuối khóa, bạn cần nó để nhận chứng chỉ.")} />
    <Fig><div className="art-win art-body"><Rows rows={[[t("Short name (Agent ID)", "Tên ngắn (Agent ID)"), "you.ai"], [t("Long address", "Địa chỉ dài"), "0x12ab…9f3c"]]} /></div></Fig>
    <H2 text={t("Be careful with “networks”", "Cẩn thận chuyện “mạng”")} />
    <P text={t("There are many blockchains, and each one is called a **network**. BNB Smart Chain and Ethereum are two of them. It is like sending a parcel with different delivery companies: both sides must use the same one. **If someone sends on the wrong network, the money can be lost**, so always check the network before sending.", "Có nhiều blockchain khác nhau, mỗi cái gọi là một **mạng**, ví dụ BNB Smart Chain và Ethereum. Giống như gửi hàng qua các hãng khác nhau: hai bên phải dùng cùng một hãng. **Gửi nhầm mạng thì có thể mất tiền**, nên trước khi gửi luôn kiểm tra mạng.")} />
    <P text={t("On the next page you ask your AI for both names.", "Sang trang sau, bạn sẽ hỏi AI để xem cả hai tên này.")} />
  </>;
}

export function Page6({ track }: { track: Track }) {
  const t = useT();
  const pr = usePrompts();
  return <>
    <Stages now={3} />
    <H2 text={t("Check your Agent ID and get your address", "Kiểm tra Agent ID và lấy địa chỉ ví")} />
    <P text={t("Your AI is connected, so now you can start using the wallet. First, ask two easy questions. They only look, so nothing in your wallet changes.", "AI đã nối với ví, giờ bạn bắt đầu dùng được rồi. Đầu tiên hãy hỏi hai câu dễ. Hai câu này chỉ để xem, ví của bạn không thay đổi gì.")} />
    <Steps>
      <Ask title={t("Question 1: your Agent ID", "Câu 1: hỏi Agent ID")} why={t("This checks that the AI sees your name. Tap the button to copy the question, paste it into your AI's chat, and send it.", "Câu này để chắc là AI thấy được tên của bạn. Bấm nút để chép câu hỏi, dán vào khung chat với AI, rồi gửi.")} q={t("Have I claimed my Agent ID? What is it?", "Tôi đã nhận Agent ID chưa? Tên là gì?")}
        reply={<Rows rows={[[t("Claimed", "Đã nhận"), t("Yes", "Có")], ["Agent ID", "you.ai"]]} />}
        ok={t("The AI shows your .ai name. If it says you have none, do the steps on page 2. If you only just got it, wait a minute and ask again.", "AI hiện ra tên .ai của bạn. Nếu nó nói bạn chưa có, hãy làm các bước ở trang 2. Nếu bạn vừa mới nhận xong, chờ một phút rồi hỏi lại.")} />
      <Ask title={t("Question 2: your wallet address", "Câu 2: hỏi địa chỉ ví")} why={t("You will need the address on the next page.", "Trang sau bạn sẽ cần địa chỉ này.")} q={pr.address}
        reply={<><Say text={t("Your Agentic Wallet addresses:", "Địa chỉ ví Agentic Wallet của bạn:")} /><Rows rows={[[t("BSC, Ethereum, Base, Arbitrum, Polygon… (11 networks)", "BSC, Ethereum, Base, Arbitrum, Polygon… (11 mạng)"), "0x12aB…9f3C"], ["Solana", "7xKp…3mQe"]]} /><Say text={t("Send only on the matching network, or the money may be lost.", "Chỉ gửi đúng mạng, nếu không có thể mất tiền.")} /></>}
        ok={t("The AI lists your addresses. One address that starts with 0x is used by many networks, such as BNB Smart Chain and Ethereum. Solana has its own separate address.", "AI liệt kê địa chỉ của bạn. Một địa chỉ bắt đầu bằng 0x dùng chung cho nhiều mạng, như BNB Smart Chain và Ethereum. Riêng mạng Solana có địa chỉ khác.")} />
      <Step on="any" title={t("Copy the address that starts with 0x", "Chép địa chỉ bắt đầu bằng 0x")}>
        <p className="t-content">{t("Find the BNB Smart Chain line (it may say BSC) and copy that 0x address. If you can, check that it is the same as the address shown in your app.", "Tìm dòng BNB Smart Chain (có thể ghi là BSC) và chép địa chỉ 0x ở đó. Nếu được, so xem nó có giống địa chỉ trong app không.")}</p>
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
    <H1 text={t("Gas: the small fee", "Gas: khoản phí nhỏ")} titleRef={titleRef} />
    <P text={t("When you send a letter, you pay for a stamp. A blockchain is similar: each time you **write** something on it, you pay a small fee. That fee is called **gas**. On BNB Smart Chain you pay gas with BNB.", "Gửi thư thì phải mua tem. Blockchain cũng vậy: mỗi lần bạn **ghi** một việc gì lên đó, bạn trả một khoản phí nhỏ. Phí đó gọi là **gas**. Trên mạng BNB Smart Chain, gas trả bằng BNB.")} />
    <P text={t("Only asking to look at things, like the questions on the last page, costs no gas. At the end of this course you will write “I finished” on the blockchain to get your certificate, and that needs a little gas.", "Chỉ hỏi để xem, như mấy câu ở trang trước, thì không tốn gas. Cuối khóa, bạn sẽ ghi lên blockchain là “tôi học xong rồi” để nhận chứng chỉ, và việc ghi đó cần một chút gas.")} />
    <P text={t("**No BNB?** We give 0.00025 BNB (under 0.20 USD) to a wallet that has almost none. If it has an Agent ID, it must hold less than 0.0002 BNB. Gifts are limited.", "**Chưa có BNB?** Bọn mình tặng 0,00025 BNB (dưới 0,20 USD) cho ví gần như không còn BNB. Ví đã có Agent ID thì phải còn dưới 0,0002 BNB mới nhận được. Số lượt tặng có hạn.")} />
    <GasBox wallet={wallet} setWallet={setWallet}>
      <p className="t-content"><Rich text={t("**Do this now:** paste the 0x address from page 6 into the box, then tap Get free gas. Already got gas, or already have BNB? Enter your address anyway, so the course knows which wallet to save your progress for.", "**Làm ngay:** dán địa chỉ 0x ở trang 6 vào ô, rồi bấm Nhận gas. Bạn đã nhận gas rồi, hoặc ví có sẵn BNB, thì vẫn cứ nhập địa chỉ, để khóa học biết lưu tiến độ cho ví nào.")} /></p>
    </GasBox>
  </>;
}

export function Page8() {
  const t = useT();
  const pr = usePrompts();
  return <>
    <H2 text={t("Check your gas", "Kiểm tra gas")} />
    <P text={t("Before you go on, check that there is BNB in your wallet to pay for gas.", "Trước khi đi tiếp, hãy xem trong ví đã có BNB để trả gas chưa.")} />
    <Steps>
      <Ask title={t("Ask how much BNB you have", "Hỏi xem bạn có bao nhiêu BNB")} why={t("Copy this question and send it to your AI. It only looks, so it costs nothing.", "Chép câu hỏi này rồi gửi cho AI. Câu này chỉ để xem nên không tốn gì.")} q={pr.balance}
        reply={<Say text={t("Your BNB on BNB Smart Chain: 0.00025 BNB, about 0.14 USD (BNB price about 550 USD).", "BNB của bạn trên BNB Smart Chain: 0,00025 BNB, khoảng 0,14 USD (giá BNB khoảng 550 USD).")} />}
        ok={t("The AI tells you how much BNB you have and what it is worth in US dollars. If we sent you gas, you will see about 0.00025 BNB. The number in the picture is only an example.", "AI cho biết bạn có bao nhiêu BNB và đáng giá khoảng bao nhiêu đô. Nếu bạn nhận gas của bọn mình, bạn sẽ thấy khoảng 0,00025 BNB. Con số trong hình chỉ là ví dụ.")} />
    </Steps>
    <Help items={[[t("It says I have 0", "AI báo số dư bằng 0"), t("Go back to page 7 and tap Get free gas. Wait a minute, then ask again. If it is still 0, add a little BNB yourself on the BNB Smart Chain network.", "Quay lại trang 7, bấm Nhận gas. Chờ một phút rồi hỏi lại. Vẫn bằng 0 thì bạn tự nạp một ít BNB trên mạng BNB Smart Chain.")]]} />
  </>;
}

export function Page9({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("The wallet's rules", "Luật của ví")} titleRef={titleRef} />
    <P text={t("You would not let someone spend your money with no rules. Your wallet has rules too, and **you** are the one who sets them. The most important rule is the **daily limit**: the most the AI may use from your wallet in one day.", "Bạn đâu để ai tiêu tiền của mình mà không có luật gì. Ví này cũng có luật, và **bạn** là người đặt. Luật quan trọng nhất là **hạn mức mỗi ngày**: số tiền tối đa AI được dùng từ ví trong một ngày.")} />
    <H2 text={t("An example", "Một ví dụ")} />
    <P text={t("Say you lower the limit to 100 USD. Today the AI has used 40 USD. Then it can use only 60 USD more today, even if your wallet holds 1,000 USD. Tomorrow the count starts again.", "Giả sử bạn hạ hạn mức còn 100 USD. Hôm nay AI đã dùng 40 USD. Vậy hôm nay nó chỉ dùng thêm được 60 USD, dù trong ví có 1.000 USD. Sang ngày mới thì tính lại từ đầu.")} />
    <Fig><Meter limit={100} used={40} /></Fig>
    <List items={[
      t("**Inside the limit,** the AI usually does the job without asking you again.", "**Trong hạn mức,** AI thường làm luôn, không hỏi lại."),
      t("**Over the limit,** the job is refused, or you are asked again.", "**Vượt hạn mức,** việc đó bị từ chối, hoặc ví hỏi lại bạn."),
      t("**Different kinds of jobs have their own limits.** For normal transactions the starting limit is 50,000 USD a day.", "**Mỗi loại việc có hạn mức riêng.** Giao dịch thường có mức ban đầu là 50.000 USD mỗi ngày."),
      t("**Only you can change the rules,** in the Binance App. The AI can read them but can't change them.", "**Chỉ bạn đổi được luật,** trong app Binance. AI đọc được luật nhưng không sửa được."),
    ]} />
  </>;
}

export function Page10() {
  const t = useT();
  const pr = usePrompts();
  return <>
    <H2 text={t("See your own rules", "Xem luật ví của bạn")} />
    <P text={t("Now look at the limits your wallet really has.", "Giờ bạn xem thử ví của mình đang có những hạn mức nào.")} />
    <Steps>
      <Ask title={t("Ask about your daily limit", "Hỏi hạn mức mỗi ngày")} why={t("Copy this question and send it to your AI. It only looks.", "Chép câu hỏi này rồi gửi cho AI. Câu này chỉ để xem.")} q={pr.limit}
        reply={<><Say text={t("Your daily limits (used today: 0):", "Hạn mức mỗi ngày của bạn (hôm nay đã dùng 0):")} /><Rows rows={[[t("General trading", "Giao dịch chung"), t("50,000 USD", "50.000 USD")], ["DeFi", t("5,000 USD", "5.000 USD")], [t("Prediction (off)", "Dự đoán (đang tắt)"), t("5,000 USD", "5.000 USD")], ["x402", "20 USD"], ["Developer Mode", t("1,000 USD", "1.000 USD")]]} /></>}
        ok={t("The AI shows your general trading limit (50,000 USD a day if you haven't changed it), how much you used today, and a few other limits. Each one is for a different kind of job. You don't need to remember their names now; Course 2 explains them.", "AI hiện hạn mức giao dịch chung (50.000 USD mỗi ngày nếu bạn chưa đổi), hôm nay đã dùng bao nhiêu, và vài hạn mức khác. Mỗi cái dành cho một loại việc. Bạn chưa cần nhớ tên, Khóa học 2 sẽ giải thích.")} />
    </Steps>
    <P text={t("If a kind of job shows “off”, the AI can't do it yet. To turn it on or change a limit, open the Binance App, tap **More**, choose **Agentic Wallet**, then tap the settings icon at the top right.", "Loại việc nào AI ghi “tắt” thì AI chưa làm được. Muốn bật hoặc đổi hạn mức, bạn mở app Binance, bấm **Khác**, chọn **Agentic Wallet**, rồi bấm biểu tượng cài đặt ở góc trên bên phải.")} />
  </>;
}

export function Page11({ titleRef }: TitleRef) {
  const t = useT();
  return <>
    <H1 text={t("What does “signing” mean?", "“Ký” nghĩa là gì?")} titleRef={titleRef} />
    <P text={t("At school, when something needs a parent's agreement, a parent signs the paper. Without the signature, it doesn't count. A wallet works the same way.", "Ở trường, việc gì cần bố mẹ đồng ý thì bố mẹ phải ký vào giấy. Không có chữ ký thì không được tính. Ví cũng vậy.")} />
    <P text={t("**Signing means you give permission** for something to be written on the blockchain, such as sending money, swapping coins, or saving your progress.", "**Ký nghĩa là bạn cho phép** ghi một việc lên blockchain, ví dụ gửi tiền, đổi coin, hay lưu tiến độ học.")} />
    <H2 text={t("How you and your AI sign", "Bạn và AI ký như thế nào")} />
    <P text={t("To save your progress, the AI needs a special permission called **Developer Mode**, which you turn on in the app. It is like lending the AI a second bank card for a short time: it works for 7 days and has its own limit. You never give the AI the key to your wallet. Then it goes like this:", "Muốn lưu tiến độ học, AI cần thêm một quyền gọi là **Developer Mode**, do bạn bật trong app. Nó giống như cho AI mượn một thẻ phụ trong thời gian ngắn: dùng được 7 ngày và có hạn mức riêng. Bạn không hề đưa chìa khóa ví cho AI. Sau đó mọi việc diễn ra thế này:")} />
    <Fig><Flow items={[[Bot, t("The AI prepares a draft", "AI soạn bản nháp")], [Eye, t("You read it", "Bạn đọc")], [Keyboard, t("You type “confirm”", "Bạn gõ “xác nhận”")], [Link2, t("It is written on the blockchain", "Việc đó được ghi lên blockchain")]]} /></Fig>
    <H2 text={t("Read before you agree", "Đọc kỹ rồi mới đồng ý")} />
    <P text={t("Check whether the draft says that money will leave your wallet. **If you did not mean to send anything but the draft shows money leaving, do not confirm.**", "Xem trong bản nháp có dòng nào báo tiền bị chuyển khỏi ví không. **Bạn không định gửi gì mà thấy tiền bị chuyển đi thì đừng xác nhận.**")} />
  </>;
}

/** Page 12. `save` = the copy-and-watch block for step 1 of part 2 (built by the reader: it knows the wallet and the chain). */
export function Page12({ save, status }: Pick<Ctx, "save" | "status">) {
  const t = useT();
  const pr = usePrompts();
  return <>
    <H2 text={t("Turn on Developer Mode and save your progress", "Bật Developer Mode và lưu tiến độ")} />
    <P text={t("This is the last page. You will let the AI write “I finished this course” on the blockchain. After that, you get your certificate.", "Đây là trang cuối. Bạn sẽ để AI ghi lên blockchain là “tôi đã học xong khóa này”. Ghi xong là bạn nhận chứng chỉ.")} />
    <h3 className="t-header">{t("Part 1: Turn on Developer Mode", "Phần 1: Bật Developer Mode")}</h3>
    <Steps>
      <Step on="phone" title={t("Turn on Developer Mode", "Bật Developer Mode")} art={<Phone title="Agentic Wallet"><p className="t-content">{t("Settings (top right)", "Cài đặt (góc trên bên phải)")}</p><Toggle text="Developer Mode" /></Phone>}>
        <p className="t-content">{t("This is the special permission from page 11. In the Binance App: tap More in the row of menu buttons, choose Agentic Wallet, tap the settings icon at the top right, then turn on Developer Mode. Read the warning before you agree. It stays on for 7 days.", "Đây là quyền đặc biệt đã nói ở trang 11. Trong app Binance: bấm Khác ở hàng nút menu, chọn Agentic Wallet, bấm biểu tượng cài đặt ở góc trên bên phải, rồi bật Developer Mode. Đọc kỹ lời cảnh báo trước khi đồng ý. Bật một lần dùng được 7 ngày.")}</p>
      </Step>
      <Ask title={t("Check that it is on", "Kiểm tra đã bật chưa")} why={t("Ask your AI, to be sure it can see the new permission.", "Hỏi AI để chắc là nó đã thấy quyền mới này.")} q={pr.devLimit}
        reply={<Say text={t("Developer Mode is on until Dec 4. Daily limit 1,000 USD, 0 used today. Each successful use extends it.", "Developer Mode đang bật đến 04/12. Hạn mức 1.000 USD mỗi ngày, hôm nay đã dùng 0. Mỗi lần dùng thành công sẽ được gia hạn.")} />}
        ok={t("The AI says Developer Mode is on and tells you the date it ends.", "AI nói Developer Mode đang bật và cho biết ngày hết hạn.")} />
    </Steps>
    <h3 className="t-header">{t("Part 2: Save your progress", "Phần 2: Lưu tiến độ")}</h3>
    <Steps start={2}>
      <SaveStep title={t("Save and get your certificate", "Lưu và nhận chứng chỉ")} me={pr.save} block={save(0, pr.save)}
        intro={t("Tap the button below to copy, paste it into your AI's chat, and send it. What you copy is longer than the sentence you see, because it includes the technical details the AI needs. You don't need to understand them.", "Bấm nút bên dưới để chép, dán vào khung chat với AI rồi gửi. Phần chép được dài hơn câu bạn thấy, vì có kèm thông tin kỹ thuật cho AI. Bạn không cần hiểu phần đó.")} />
    </Steps>
    <Ok text={t("Your AI says it has saved. Your certificate then appears on this page.", "AI báo đã lưu xong. Sau đó chứng chỉ của bạn hiện ra ngay trên trang này.")} />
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
