// Book #2 "Explore what Binance Agentic Wallet can do", 12 pages (owner's spec 2026-11-24; reworked for beginners 2026-11-28 with drawn pictures).
// No track, no gas page. Saves at pages 4, 8, 12 (cumulative masks 0x00F, 0x0FF, 0xFFF); the last one issues the certificate.
import type { ReactNode } from "react";
import { ArrowLeftRight, Bot, Clock, Coins, FileCheck, Landmark, Store, Target, Wallet } from "lucide-react";
import { useT } from "../i18n";
import { PhoneCheck, Ask, H1, H2, List, Ok, P, Rich, SaveHelp, SaveStep, Say, Steps, type BookContent, type Ctx, type TitleRef } from "./Pages";
import { Fig, Flow, Rows } from "./Art";

const H3 = ({ text }: { text: string }) => <h3 className="t-header">{text}</h3>;
const Read = ({ text }: { text: string }) => <p className="t-content bk-read"><Rich text={text} /></p>;

function useNames() {
  const t = useT();
  return [
    t("Receive and send", "Nhận và gửi"),
    t("See your wallet", "Xem ví của bạn"),
    t("Swaps and limit orders", "Mua bán và lệnh limit"),
    t("Quotes, orders and save 1", "Báo giá, xem lệnh và ký lần 1"),
    t("What is DeFi?", "DeFi là gì?"),
    t("See DeFi in your wallet", "Xem DeFi trong ví"),
    t("Prediction and x402", "Dự đoán và x402"),
    t("See your limits and save 2", "Xem hạn mức và ký lần 2"),
    t("Approvals and pending transactions", "Cấp quyền và giao dịch đang chờ"),
    t("See approvals and pending transactions", "Xem quyền đã cấp và giao dịch đang chờ"),
    t("Your wallet map", "Bản đồ ví của bạn"),
    t("Safety check and save 3", "Kiểm tra an toàn và ký lần 3"),
  ];
}

const useSaveIntro = () => {
  const t = useT();
  return t("Now save what you have learned so far. Tap the button below to copy, paste it into your AI's chat, and send it. Developer Mode must be on. If it has run out, turn it on again the way you did in Course 1, page 12.", "Giờ bạn lưu lại phần đã học. Bấm nút bên dưới để chép, dán vào khung chat với AI rồi gửi. Developer Mode phải đang bật. Nếu đã hết hạn, bạn bật lại như đã làm ở Khóa học 1, trang 12.");
};

function Page1({ titleRef, ready, setReady, wallet, setWallet }: TitleRef & Pick<Ctx, "ready" | "setReady" | "wallet" | "setWallet">) {
  const t = useT();
  const n = useNames();
  return <>
    <H1 text={n[0]} titleRef={titleRef} />
    <P text={t("In this course you find out what else your AI can do with the wallet. We start with the two most basic things: getting money and sending money. For the practice pages, connect your AI to the wallet first (Course 1, pages 3 and 4).", "Ở khóa này, bạn tìm hiểu xem AI còn làm được gì với ví. Mình bắt đầu từ hai việc cơ bản nhất: nhận tiền và gửi tiền. Muốn làm được phần thực hành, bạn nối AI với ví trước (Khóa học 1, trang 3 và 4).")} />
    <H3 text={t("Before you start", "Trước khi học")} />
    <PhoneCheck ready={ready} setReady={setReady} wallet={wallet} setWallet={setWallet} />
    <H3 text={t("Getting money", "Nhận tiền")} />
    <P text={t("You give your wallet address to the person who is sending. It is like giving your bank account number. You also tell them which **network** to use. For example, if you expect USDT on BNB Smart Chain, they must send it on BNB Smart Chain. **On the wrong network, the money can be lost.**", "Bạn đưa địa chỉ ví cho người gửi, giống như đưa số tài khoản ngân hàng. Bạn cũng dặn họ gửi qua **mạng** nào. Ví dụ bạn muốn nhận USDT trên BNB Smart Chain thì họ phải gửi đúng mạng BNB Smart Chain. **Gửi nhầm mạng thì có thể mất tiền.**")} />
    <H3 text={t("Sending money", "Gửi tiền")} />
    <P text={t("To send, you tell your AI 4 things: who gets it, what kind of money (this is called a **token**), how much, and on which network.", "Muốn gửi, bạn nói với AI 4 điều: gửi cho ai, gửi loại tiền nào (gọi là **token**), gửi bao nhiêu, và qua mạng nào.")} />
    <Fig>
      <div className="art-win art-body">
        <Rows rows={[[t("1 · Who gets it", "1 · Địa chỉ nhận"), "0x12ab…9f3c"], [t("2 · Kind of money", "2 · Loại tiền"), "USDT"], [t("3 · How much", "3 · Số lượng"), "5"], [t("4 · Network", "4 · Mạng"), "BNB Smart Chain"]]} />
      </div>
    </Fig>
    <P text={t("Sending also costs a little gas, the small fee you met in Course 1. It is paid with the network's own coin: BNB on BNB Smart Chain, ETH on Ethereum, SOL on Solana.", "Gửi tiền còn tốn một chút gas, khoản phí nhỏ bạn đã biết ở Khóa học 1. Gas trả bằng đồng tiền riêng của mạng đó: BNB Smart Chain trả bằng BNB, Ethereum trả bằng ETH, Solana trả bằng SOL.")} />
    <P text={t("**Money you have sent can't be taken back.** One wrong character in the address can lose the money. The wallet only sends to addresses saved in your **Address Book** (Binance App → Wallet → Settings), so save the address there first. Inside your daily limit, the AI may send without asking you again. So check carefully **before** you give the order.", "**Tiền gửi đi rồi thì không lấy lại được.** Sai một ký tự trong địa chỉ là có thể mất tiền. Ví chỉ gửi tới địa chỉ đã lưu trong **sổ địa chỉ** (app Binance → Wallet → Settings → Address Book), nên bạn lưu địa chỉ người nhận vào đó trước. Số tiền nằm trong hạn mức thì AI có thể gửi luôn mà không hỏi lại. Vì vậy hãy kiểm tra kỹ **trước khi** ra lệnh.")} />
  </>;
}

function Page2() {
  const t = useT();
  const n = useNames();
  return <>
    <H2 text={n[1]} />
    <P text={t("It is like opening your piggy bank to count what is inside. You ask two questions. They only look, so no money is sent or traded.", "Giống như mở heo đất ra xem trong đó có gì. Bạn hỏi hai câu. Hai câu này chỉ để xem, không gửi và không mua bán gì.")} />
    <Steps>
      <Ask title={t("What is in my wallet?", "Trong ví có gì?")} why={t("Copy the question, send it to your AI, and read the answer.", "Chép câu hỏi, gửi cho AI rồi đọc câu trả lời.")} q={t("Which tokens are in my wallet?", "Ví của tôi đang có những token nào?")}
        reply={<><Say text={t("Your wallet has (BNB Smart Chain):", "Ví của bạn có (BNB Smart Chain):")} /><Rows rows={[["BNB", t("0.00024 · ≈ 0.13 USD", "0,00024 · ≈ 0,13 USD")], [t("Total", "Tổng"), t("≈ 0.13 USD", "≈ 0,13 USD")]]} /></>}
        ok={t("The AI lists each kind of money in your wallet, how much of it you have, what it is worth in US dollars, and the total. Very small amounts (under 0.01 USD) are hidden by default.", "AI liệt kê từng loại tiền trong ví, mỗi loại có bao nhiêu, đáng giá bao nhiêu đô, và tổng cộng. Khoản quá nhỏ (dưới 0,01 USD) được ẩn đi.")} />
      <Ask title={t("What happened recently?", "Gần đây ví đã làm gì?")} why={t("This list is like the history in a banking app.", "Danh sách này giống phần lịch sử trong app ngân hàng.")} q={t("What is my recent transaction history?", "Lịch sử giao dịch gần đây của tôi là gì?")}
        reply={<><Say text={t("Recent transactions on BSC:", "Giao dịch gần đây trên BSC:")} /><Rows rows={[[t("27/11 07:57 · contract call", "27/11 07:57 · gọi hợp đồng"), t("confirmed · fee 0.0000125 BNB", "đã xong · phí 0,0000125 BNB"), true]]} /></>}
        ok={t("The AI lists your recent transactions with the time, the status and the fee. When you saved your progress in Course 1, it also shows here, as a “contract call”. A contract is a small program on the blockchain.", "AI liệt kê các giao dịch gần đây, có giờ, trạng thái và phí. Lần bạn lưu tiến độ ở Khóa học 1 cũng nằm ở đây, ghi là “contract call”, nghĩa là gọi một hợp đồng. Hợp đồng là một chương trình nhỏ chạy trên blockchain.")}>
        <Read text={t("“Confirmed” means it is finished and written on the blockchain.", "Chữ “confirmed” nghĩa là việc đó đã xong và đã được ghi lên blockchain.")} />
      </Ask>
    </Steps>
  </>;
}

function Page3({ titleRef }: TitleRef) {
  const t = useT();
  const n = useNames();
  return <>
    <H1 text={n[2]} titleRef={titleRef} />
    <P text={t("Besides sending and getting money, your wallet can **change one kind of money into another**. This page shows two ways to do it.", "Ngoài gửi và nhận, ví còn **đổi được loại tiền này sang loại khác**. Trang này giới thiệu hai cách đổi.")} />
    <H3 text={t("Way 1: swap right now", "Cách 1: đổi ngay (swap)")} />
    <P text={t("It is like a money exchange counter: you give one kind and get another at today's price. For example, you give BNB and get USDT.", "Giống như ra quầy đổi tiền: bạn đưa một loại, nhận lại loại khác theo giá lúc đó. Ví dụ bạn đưa BNB, nhận USDT.")} />
    <Fig><Flow items={[[Coins, t("You give BNB", "Bạn đưa BNB")], [ArrowLeftRight, t("swapped at today's price", "đổi theo giá lúc này")], [Coins, t("You get USDT", "Bạn nhận USDT")]]} /></Fig>
    <List items={[
      t("**First the AI gives a quote,** which is the expected amount. The real amount can be a little different, because prices keep moving.", "**AI báo giá trước,** tức là số tiền dự tính bạn nhận được. Số thật có thể lệch một chút, vì giá thay đổi liên tục."),
      t("The difference you accept is called **slippage**. The wallet picks this level for you.", "Mức lệch bạn chấp nhận được gọi là **slippage**. Ví tự chọn mức này cho bạn."),
      t("If you swap a very small amount, the fees eat most of it.", "Đổi số tiền quá nhỏ thì phí ăn mất phần lớn."),
    ]} />
    <H3 text={t("Way 2: wait for your price (limit order)", "Cách 2: chờ đúng giá (lệnh limit)")} />
    <P text={t("You say: “Only swap when the price reaches this number.” The order waits. When the price gets there, the wallet swaps by itself. Sometimes it still fails, for example if you no longer have enough tokens.", "Bạn dặn: “Giá tới mức này mới đổi.” Lệnh sẽ nằm chờ. Khi giá chạm mức đó, ví tự đổi. Đôi khi vẫn không đổi được, ví dụ khi ví không còn đủ tiền.")} />
    <Fig><Flow items={[[Target, t("You pick a price", "Bạn chọn giá")], [Clock, t("The order waits", "Lệnh nằm chờ")], [Wallet, t("The price arrives and the wallet swaps", "Giá tới thì ví tự đổi")]]} /></Fig>
    <P text={t("Both ways count toward your daily trading limit.", "Cả hai cách đều tính vào hạn mức giao dịch mỗi ngày.")} />
    <P text={t("**Be careful:** prices go up and down, so swapping can lose you money.", "**Cẩn thận:** giá lên xuống liên tục, đổi tiền có thể bị lỗ.")} />
  </>;
}

function Page4({ save }: Pick<Ctx, "save">) {
  const t = useT();
  const n = useNames();
  const me = t("Save my learning progress on Agent Academy: finished reading pages 1 to 4 of course 2.", "Lưu tiến độ học bài của tôi trên Agent Academy: đã đọc xong trang 1 đến 4 của khóa học 2.");
  return <>
    <H2 text={n[3]} />
    <P text={t("First you try asking for a price without swapping anything. Then you save your progress for the first time. Steps 1 and 2 only look.", "Trước tiên bạn thử hỏi giá mà không đổi gì cả. Sau đó bạn lưu tiến độ lần đầu. Bước 1 và 2 chỉ để xem.")} />
    <Steps>
      <Ask title={t("Ask for a price, without swapping", "Hỏi giá, không đổi")} why={t("It is like asking “how much is it?” in a shop without buying.", "Giống như vào tiệm hỏi “cái này bao nhiêu” mà chưa mua.")} q={t("Quote swapping 0.0001 BNB to USDT. Just show me, don't do it.", "Báo giá đổi 0,0001 BNB sang USDT. Chỉ xem, đừng thực hiện.")}
        reply={<Say text={t("0.0001 BNB ≈ 0.0551 USDT, slippage 0.5%. This is only a quote; no order was placed.", "0,0001 BNB ≈ 0,0551 USDT, slippage 0,5%. Đây chỉ là báo giá, chưa đặt lệnh nào.")} />}
        ok={t("The AI tells you about how much USDT you would get, and the slippage (for example 0.5%). The numbers change with the market. Nothing has been swapped.", "AI cho biết bạn sẽ nhận khoảng bao nhiêu USDT, và slippage (ví dụ 0,5%). Các con số này thay đổi theo thị trường. Chưa có gì bị đổi.")}>
        <Read text={t("The words “Just show me, don't do it” are what keep the AI from really swapping. Keep them in the question. If it tries to swap for real or asks you to approve, stop and say no.", "Chính câu “Chỉ xem, đừng thực hiện” giúp AI không đổi thật. Bạn nhớ giữ câu đó. Nếu AI định đổi thật hoặc hỏi bạn xác nhận đổi thì trả lời không.")} />
      </Ask>
      <Ask title={t("Are any orders waiting?", "Có lệnh nào đang chờ không?")} q={t("Do I have any open limit orders?", "Tôi đang có lệnh limit nào chưa khớp?")}
        reply={<Say text={t("No limit orders waiting.", "Không có lệnh limit nào đang chờ.")} />}
        ok={t("The AI says no limit order is waiting. That is normal for a new wallet, because you haven't made any.", "AI báo không có lệnh limit nào đang chờ. Ví mới thì như vậy là đúng, vì bạn chưa đặt lệnh nào.")} />
      <SaveStep title={t("Save your progress (1 of 3)", "Lưu tiến độ (lần 1 trong 3)")} me={me} block={save(0, me)} intro={useSaveIntro()} />
    </Steps>
    <SaveHelp />
  </>;
}

function Page5({ titleRef }: TitleRef) {
  const t = useT();
  const n = useNames();
  return <>
    <H1 text={n[4]} titleRef={titleRef} />
    <P text={t("At a bank, people look after your money and run the services. **DeFi** offers similar money services, but they are run by **programs on the blockchain** instead of by a bank. Those programs are called contracts.", "Ở ngân hàng, có người giữ tiền và làm dịch vụ cho bạn. **DeFi** cũng là các dịch vụ về tiền, nhưng do **chương trình trên blockchain** tự chạy, không qua ngân hàng. Những chương trình đó gọi là hợp đồng.")} />
    <Fig><Flow items={[[Landmark, t("A bank: people run it", "Ngân hàng: con người vận hành")], [FileCheck, t("DeFi: a program runs it", "DeFi: chương trình tự chạy")]]} /></Fig>
    <H3 text={t("What can you do there?", "Làm được gì ở đó?")} />
    <List items={[
      t("**Put money in to earn interest.** You deposit tokens and get something back over time. You may see the word **APY**: it is a guess of the interest over one year. It changes, and nobody promises it.", "**Gửi tiền vào để nhận lãi.** Bạn gửi token vào và được trả thêm theo thời gian. Bạn có thể gặp chữ **APY**: đó là mức lãi ước tính trong một năm. Nó thay đổi, và không ai đảm bảo."),
      t("**Add liquidity (LP).** You put 2 kinds of tokens into a shared box so that other people can swap between them. In return you get a part of the fees they pay.", "**Góp thanh khoản (LP).** Bạn bỏ 2 loại token vào một cái hộp chung, để người khác đổi qua lại. Đổi lại bạn được chia một phần phí họ trả."),
      t("**Take money out and collect rewards.**", "**Rút tiền ra và nhận thưởng.**"),
    ]} />
    <P text={t("**This can be risky.** A program can have mistakes, and token prices can fall. You can lose some or all of the money you put in. That is why DeFi has its own daily limit; only deposits and adding liquidity count toward it.", "**Việc này có rủi ro.** Chương trình có thể bị lỗi, giá token có thể giảm. Bạn có thể mất một phần hoặc toàn bộ tiền đã gửi. Vì vậy DeFi có hạn mức riêng, chỉ việc gửi vào và góp thanh khoản mới tính vào hạn mức đó.")} />
  </>;
}

function Page6() {
  const t = useT();
  const n = useNames();
  return <>
    <H2 text={n[5]} />
    <P text={t("You just read what DeFi is. Now ask two questions. They only look, so you don't put money anywhere.", "Bạn vừa đọc DeFi là gì. Giờ hỏi thử hai câu. Chỉ để xem, bạn không gửi tiền đi đâu cả.")} />
    <Steps>
      <Ask title={t("Do I have money in DeFi?", "Tôi có tiền trong DeFi không?")} q={t("What DeFi positions do I have?", "Vị thế DeFi của tôi hiện có gì?")}
        reply={<Say text={t("No DeFi positions yet. Total 0 USD.", "Chưa có vị thế DeFi nào. Tổng 0 USD.")} />}
        ok={t("The AI says you have nothing in DeFi yet, with a total of 0 USD.", "AI báo bạn chưa có gì trong DeFi, tổng là 0 USD.")}>
        <Read text={t("A “position” is money you have put into DeFi.", "“Vị thế” nghĩa là tiền bạn đang gửi trong DeFi.")} />
      </Ask>
      <Ask title={t("What DeFi jobs can the wallet do?", "Ví làm được những việc DeFi nào?")} q={t("What DeFi tasks can this wallet do?", "Ví này làm được những việc DeFi nào?")}
        reply={<><Say text={t("Two groups of DeFi tasks:", "Hai nhóm việc DeFi:")} /><Rows rows={[[t("View", "Xem"), t("protocols, opportunities, positions, previews", "giao thức, cơ hội, vị thế, xem trước")], [t("Act", "Thao tác"), t("deposit, withdraw, add/remove liquidity, claim", "gửi, rút, thêm/rút thanh khoản, nhận thưởng")], [t("DeFi limit", "Hạn mức DeFi"), t("5,000 USD a day", "5.000 USD mỗi ngày")]]} /></>}
        ok={t("The AI sorts them into two groups. One group is for looking, such as seeing which services exist and what you have there. The other group does things, such as putting money in or taking it out. It also tells you the DeFi daily limit, which starts at 5,000 USD.", "AI chia thành hai nhóm. Một nhóm để xem, như xem có những dịch vụ nào và bạn đang có gì ở đó. Nhóm kia để làm, như gửi tiền vào hoặc rút ra. AI cũng cho biết hạn mức DeFi mỗi ngày, mức ban đầu là 5.000 USD.")} />
    </Steps>
    <Read text={t("This course does not ask you to use DeFi for real. If you have money in the wallet you may try it yourself, but remember that you can lose it.", "Khóa học không yêu cầu bạn dùng DeFi thật. Ví có tiền thì bạn có thể tự thử, nhưng nhớ là có thể mất tiền.")} />
  </>;
}

function Page7({ titleRef }: TitleRef) {
  const t = useT();
  const n = useNames();
  return <>
    <H1 text={n[6]} titleRef={titleRef} />
    <P text={t("Here are two more things the wallet can do. On this page you only read; there is nothing to try.", "Đây là hai việc nữa mà ví làm được. Trang này chỉ đọc, không cần làm gì.")} />
    <H3 text={t("Prediction market", "Dự đoán (prediction market)")} />
    <P text={t("It is like guessing what will happen, and paying to join. You choose something that hasn't happened yet and buy the result you think will come true. If you are right, you get paid. If you are wrong, you lose what you paid.", "Giống như đoán xem chuyện gì sẽ xảy ra, và phải bỏ tiền để đoán. Bạn chọn một việc chưa xảy ra, rồi mua kết quả bạn nghĩ sẽ đúng. Đoán đúng thì được trả tiền, đoán sai thì mất số tiền đã mua.")} />
    <P text={t("This is **off by default** and has its own limit. **Some countries ban or restrict it.** Check the law where you live before using it.", "Tính năng này **tắt sẵn** và có hạn mức riêng. **Một số nước cấm hoặc hạn chế.** Bạn phải tự kiểm tra luật nơi mình sống trước khi dùng.")} />
    <H3 text="x402" />
    <P text={t("Some services on the internet charge a small fee each time you use them. **x402** lets your AI pay that small fee by itself, for example to get some data. It has its own limit, 20 USD a day by default. There is no on or off switch, only the limit.", "Có những dịch vụ trên mạng thu một khoản nhỏ mỗi lần dùng. **x402** cho phép AI tự trả khoản nhỏ đó, ví dụ để lấy dữ liệu. Nó có hạn mức riêng, ban đầu là 20 USD mỗi ngày. Không có công tắc bật tắt, chỉ có hạn mức.")} />
    <Fig><Flow items={[[Bot, t("The AI needs data that costs money", "AI cần dữ liệu phải trả phí")], [Coins, t("It pays a small fee", "AI tự trả khoản nhỏ")], [Store, t("It gets the data", "AI nhận được dữ liệu")]]} /></Fig>
  </>;
}

function Page8({ save }: Pick<Ctx, "save">) {
  const t = useT();
  const n = useNames();
  const me = t("Save my learning progress on Agent Academy: finished reading pages 1 to 8 of course 2.", "Lưu tiến độ học bài của tôi trên Agent Academy: đã đọc xong trang 1 đến 8 của khóa học 2.");
  return <>
    <H2 text={n[7]} />
    <P text={t("Check the limits for the two things you just read about, then save your progress for the second time.", "Bạn xem hạn mức của hai việc vừa đọc, rồi lưu tiến độ lần thứ hai.")} />
    <Steps>
      <Ask title={t("Ask about these two limits", "Hỏi hai hạn mức này")} q={t("What are my Prediction and x402 limits?", "Hạn mức Dự đoán và x402 của tôi là bao nhiêu?")}
        reply={<Say text={t("Prediction: 5,000 USD a day, currently off. x402: 20 USD a day. 0 used. Both are separate from the general trading limit.", "Dự đoán: 5.000 USD mỗi ngày, đang tắt. x402: 20 USD mỗi ngày. Đã dùng 0. Cả hai tính riêng, không trừ vào hạn mức giao dịch chung.")} />}
        ok={t("The AI gives you both daily limits. If you haven't changed them, Prediction is 5,000 USD and is off, so it can't be used, and x402 is 20 USD.", "AI cho biết hai hạn mức mỗi ngày. Nếu bạn chưa đổi gì: Dự đoán là 5.000 USD và đang tắt nên chưa dùng được, x402 là 20 USD.")}>
        <Read text={t("These two limits are separate. Using them up does not take anything from your general trading limit.", "Hai hạn mức này tính riêng. Dùng hết chúng cũng không trừ vào hạn mức giao dịch chung.")} />
      </Ask>
      <SaveStep title={t("Save your progress (2 of 3)", "Lưu tiến độ (lần 2 trong 3)")} me={me} block={save(1, me)} intro={useSaveIntro()} />
    </Steps>
    <SaveHelp />
  </>;
}

function Page9({ titleRef }: TitleRef) {
  const t = useT();
  const n = useNames();
  return <>
    <H1 text={n[8]} titleRef={titleRef} />
    <P text={t("This page is about staying safe. It explains two words you may see: **approval** and **pending**.", "Trang này nói về an toàn. Bạn sẽ hiểu hai thứ hay gặp: **cấp quyền** và **đang chờ**.")} />
    <H3 text={t("Approval: letting an app take your money", "Cấp quyền: cho ứng dụng lấy tiền của bạn")} />
    <P text={t("Before an app can use your tokens (for example an app that swaps one kind for another), you must allow it. This is called an **approval**. It is like letting a shop take money from your bank card by itself.", "Một ứng dụng muốn dùng token của bạn (ví dụ ứng dụng đổi loại này sang loại khác) thì bạn phải cho phép trước. Việc đó gọi là **cấp quyền**. Nó giống như bạn cho một cửa hàng được tự trừ tiền trong thẻ.")} />
    <List items={[
      t("The permission can be for a set amount, or with **no limit at all**.", "Quyền có thể chỉ cho dùng một số tiền nhất định, hoặc **không giới hạn**."),
      t("**If you leave it open after you are done, that app can still take your tokens.** So cancel the permissions you no longer use. This is called **revoking**.", "**Dùng xong mà để quyền còn mở thì ứng dụng vẫn lấy được token.** Vì vậy quyền nào không dùng nữa thì nên hủy đi, gọi là **thu hồi**."),
      t("The AI only revokes when you confirm.", "AI chỉ thu hồi khi bạn xác nhận."),
    ]} />
    <Fig><Flow items={[[Wallet, t("Your wallet", "Ví của bạn")], [FileCheck, t("gives permission", "cấp quyền")], [Store, t("the app can take tokens", "ứng dụng lấy được token")]]} /></Fig>
    <H3 text={t("Pending: not finished yet", "Đang chờ: việc chưa xong")} />
    <P text={t("When you send something to the blockchain, it takes a moment to finish. During that time it is **pending**, like a parcel that is still on the way. A request can also be waiting for you to approve it in the Binance App. If your wallet says **UNLOCKED**, nothing is waiting on that network and you can do something new.", "Gửi một việc lên blockchain thì cần một lúc mới xong. Trong lúc đó nó đang **chờ**, giống gói hàng còn trên đường. Cũng có khi một yêu cầu đang chờ bạn duyệt trong app Binance. Khi ví báo **UNLOCKED** nghĩa là trên mạng đó không có gì đang chờ, bạn làm việc mới được.")} />
  </>;
}

function Page10() {
  const t = useT();
  const n = useNames();
  return <>
    <H2 text={n[9]} />
    <P text={t("Now check your own wallet for the two things on the last page. These questions change nothing.", "Giờ bạn kiểm tra ví của mình về hai điều ở trang trước. Hai câu này không thay đổi gì.")} />
    <Steps>
      <Ask title={t("Who did I give permission to?", "Tôi đã cho ai quyền?")} q={t("Which contracts has my wallet given approvals to?", "Ví của tôi đã cấp quyền cho những hợp đồng nào?")}
        reply={<Say text={t("No approvals.", "Chưa cấp quyền nào.")} />}
        ok={t("For a new wallet, the AI says you have not given any permission to any contract.", "Với ví mới, AI báo bạn chưa cấp quyền nào cho hợp đồng nào.")}>
        <Read text={t("If you give permissions later, the AI can show you each one, and cancel it after you confirm.", "Sau này nếu có cấp quyền, AI cho bạn xem từng cái, và thu hồi sau khi bạn xác nhận.")} />
      </Ask>
      <Ask title={t("Is anything stuck?", "Có việc nào bị kẹt không?")} q={t("Which of my transactions are pending or stuck?", "Giao dịch nào của tôi đang chờ hoặc bị kẹt?")}
        reply={<><p className="art-status sw-label">UNLOCKED</p><Say text={t("Nothing pending.", "Không có gì đang chờ.")} /></>}
        ok={t("The AI says nothing is waiting or stuck, and the wallet shows UNLOCKED. That means it is ready for a new transaction.", "AI báo không có gì đang chờ hay bị kẹt, ví ghi UNLOCKED. Nghĩa là ví sẵn sàng cho giao dịch mới.")} />
    </Steps>
  </>;
}

function Page11({ titleRef }: TitleRef) {
  const t = useT();
  const n = useNames();
  const rows: [string, string, string][] = [
    [t("General trading", "Giao dịch chung"), t("Send, swap tokens, place limit orders", "Gửi, đổi token (swap), đặt lệnh limit"), "50.000 USD"],
    ["DeFi", t("Deposit, withdraw, add liquidity, claim rewards", "Gửi vào, rút, thêm thanh khoản, nhận thưởng"), "5.000 USD"],
    [t("Prediction", "Dự đoán"), t("Buy the outcome of an event (off by default)", "Mua kết quả của sự kiện (mặc định tắt)"), "5.000 USD"],
    ["x402", t("Pay small amounts to use paid services", "Tự trả khoản nhỏ để dùng dịch vụ có phí"), "20 USD"],
    ["Developer Mode", t("Sign special jobs on contracts, like saving your progress", "Ký những việc đặc biệt với hợp đồng, như lưu tiến độ học bài"), "1.000 USD"],
  ];
  const money = (s: string) => t(s.replace(".", ","), s); // EN: 50,000 USD
  return <>
    <H1 text={n[10]} titleRef={titleRef} />
    <P text={t("You have now seen many things your AI can do. This page puts them all in one table, like a map. Each kind of job has its own daily limit. The numbers are the starting limits; you can change them.", "Bạn đã biết AI làm được nhiều việc. Trang này gom tất cả vào một bảng, giống như tấm bản đồ. Mỗi loại việc có hạn mức mỗi ngày riêng. Các con số là mức ban đầu, bạn đổi được.")} />
    <table className="bk-table t-content">
      <thead><tr><th>{t("Kind of job", "Loại việc")}</th><th>{t("What it can do", "Làm được gì")}</th><th>{t("Daily limit", "Hạn mức mỗi ngày")}</th></tr></thead>
      <tbody>{rows.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td className="bk-num">{money(c)}</td></tr>)}</tbody>
    </table>
    <P text={t("Here is how the wallet helps keep your money safe. These lower the risk, but they can't remove it completely.", "Ví giúp giữ tiền an toàn bằng mấy cách sau. Các cách này giảm rủi ro, nhưng không loại bỏ được hết.")} />
    <List items={[
      t("If a transaction looks unusual, the wallet refuses it by itself.", "Giao dịch nào trông bất thường thì ví tự từ chối."),
      t("The AI can only trade the kinds of tokens that are on the allowed list.", "AI chỉ được mua bán những loại token nằm trong danh sách cho phép."),
      t("The AI does not keep the key to your wallet.", "AI không giữ chìa khóa ví của bạn."),
      t("Only you can change the rules, and you do it in the Binance App.", "Chỉ có bạn đổi được luật, và bạn đổi trong app Binance."),
    ]} />
  </>;
}

function Page12({ save, status }: Pick<Ctx, "save" | "status">) {
  const t = useT();
  const n = useNames();
  const me = t("Save my learning progress on Agent Academy: finished reading pages 1 to 12 of course 2.", "Lưu tiến độ học bài của tôi trên Agent Academy: đã đọc xong trang 1 đến 12 của khóa học 2.");
  return <>
    <H2 text={n[11]} />
    <P text={t("This is the last page. First the AI looks over your wallet to see whether anything is unusual. Then you save your progress one last time and get your certificate.", "Đây là trang cuối. Đầu tiên AI rà lại ví xem có gì bất thường không. Sau đó bạn lưu tiến độ lần cuối và nhận chứng chỉ.")} />
    <Steps>
      <Ask title={t("Check that the wallet is safe", "Kiểm tra ví có an toàn không")} q={t("Run a safety check on my wallet.", "Kiểm tra an toàn ví của tôi.")}
        reply={<><Rows rows={[[t("Connection", "Kết nối"), "CONNECTED", true], [t("Approvals", "Cấp quyền"), t("None", "Không có"), true], [t("Pending", "Đang chờ"), "UNLOCKED", true], [t("Limits", "Hạn mức"), t("0 used", "Đã dùng 0"), true]]} /><Say text={t("Nothing unusual. Developer Mode is on: turn it off in the app when you're done.", "Không thấy gì bất thường. Developer Mode đang bật: học xong thì tắt trong app.")} /></>}
        ok={t("The AI looks at the connection, permissions, waiting transactions, money, limits and Developer Mode, and then tells you what it found.", "AI xem kết nối, quyền đã cấp, giao dịch đang chờ, số dư, hạn mức và Developer Mode, rồi báo lại những gì nó thấy.")}>
        <Read text={t("The AI can only report what it was able to check, so this is not a promise that everything is safe. It may suggest turning off Developer Mode or lowering high limits. You change those in the Binance App.", "AI chỉ báo được những gì nó kiểm tra được, nên đây không phải lời đảm bảo là mọi thứ an toàn. Nó có thể khuyên bạn tắt Developer Mode hoặc hạ hạn mức cao. Bạn đổi những thứ đó trong app Binance.")} />
      </Ask>
      <SaveStep title={t("Save and get your certificate (3 of 3)", "Lưu và nhận chứng chỉ (lần 3 trong 3)")} me={me} block={save(2, me)} intro={useSaveIntro()} />
    </Steps>
    <Ok text={t("Your AI says it has saved. Your certificate then appears.", "AI báo đã lưu xong. Sau đó chứng chỉ của bạn hiện ra.")} />
    {status as ReactNode}
    <P text={t("All done! If you won't use Developer Mode for now, turn it off in the Binance App.", "Xong hết rồi! Nếu chưa cần dùng Developer Mode nữa, bạn tắt nó trong app Binance.")} />
    <SaveHelp />
  </>;
}

export const book2: BookContent = {
  gate: 1,
  saves: [0x00fn, 0x0ffn, 0xfffn], // pages 4, 8, 12 (the contract keeps bits already saved)
  usePageNames: () => useNames(),
  page: (p, which, c) => {
    switch (`${p}${which[0]}`) {
      case "0l": return <Page1 titleRef={c.titleRef} ready={c.ready} setReady={c.setReady} wallet={c.wallet} setWallet={c.setWallet} />;
      case "0p": return <Page2 />;
      case "1l": return <Page3 titleRef={c.titleRef} />;
      case "1p": return <Page4 save={c.save} />;
      case "2l": return <Page5 titleRef={c.titleRef} />;
      case "2p": return <Page6 />;
      case "3l": return <Page7 titleRef={c.titleRef} />;
      case "3p": return <Page8 save={c.save} />;
      case "4l": return <Page9 titleRef={c.titleRef} />;
      case "4p": return <Page10 />;
      case "5l": return <Page11 titleRef={c.titleRef} />;
      default: return <Page12 save={c.save} status={c.status} />;
    }
  },
};
