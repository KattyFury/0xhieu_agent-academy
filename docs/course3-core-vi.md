# Khóa 3 "Quản lý tài chính cá nhân": core

Mốc để đối chiếu khi sửa hoặc cải thiện (lưu 2026-12-10). Bản đang chạy trên web: `web/src/views/Pages3.tsx`.
Sửa core = chủ khóa chốt trước, rồi sửa file này và web cùng lúc.

## Core
Người mới đi làm, làm tự do hoặc chơi crypto đi từ chỗ chưa biết gì tới có nền tảng: nắm tiền của mình đi đâu, chuẩn bị cho khoản chi và biến cố, hiểu rủi ro trước khi đầu tư.

| Bài | Ý chính |
|---|---|
| 1. Dòng tiền | Giữ lại được bao nhiêu quan trọng; 50/30/20 chỉ để tham khảo; trả cho mình trước |
| 2. Nợ | Biết tổng chi phí vay; nợ lãi cao trước; giữ 1 tháng chi phí; không vay để đầu cơ |
| 3. Quỹ dự phòng | Việc gấp, khó đoán; 3-12 tháng tùy hoàn cảnh; chỗ rút được, ít biến động |
| 4. Che chắn | BHYT không miễn phí mọi thứ; đọc kỹ bảo hiểm thêm; quỹ riêng cho khoản biết trước |
| 5. Trước khi đầu tư | Đủ điều kiện mới đầu tư; lãi kép; chia tiền; lỗ 50% cần lời 100% |
| 6. Tự do tài chính | Thu nhập thụ động ròng so với chi phí; tỷ lệ rút chỉ là minh họa; lộ trình |

## Nguyên tắc
- Miễn phí, giải thích cho đứa 12 tuổi cũng hiểu; mỗi bài: đọc, nhìn hình, tự tính, trắc nghiệm.
- Không hứa lời, không bảo mua bán, mọi số tiền là ví dụ giả định.
- Không đặt ngưỡng lãi 10%/năm, không ép tỷ lệ chia theo tuổi.
- Giọng người nói chuyện, không giọng sách giáo khoa hay AI. Chữ bài học do chủ khóa soạn và duyệt.
- Nguồn BHYT (kiểm 2026-12-10) phải kiểm lại khi quy định đổi.

## Khác với bản gốc dưới đây
Bài 1 trên web dùng bản chủ khóa gửi sau (máy tính dòng tiền nằm trong trang học, câu chữ chỉnh lại). Bài 2-6 theo đúng bản gốc, web có thêm hình, máy tính và bản tiếng Anh. Web không ghi "MoonSafe". Chủ khóa 2026-12-11: bài 1 giải thích thu nhập gồm gì và "sở thích" là gì (thêm gợi ý dưới ô máy tính); hai hệ quy chiếu riêng: bản tiếng Việt tính VND theo mức sống Việt Nam, bản tiếng Anh tính USD theo mức sống Mỹ (không quy đổi). Bản tiếng Anh là bài học riêng cho người đọc ngoài Việt Nam: không có phần BHYT hay nội dung chỉ đúng ở Việt Nam. Bài 3 "Để quỹ ở đâu": quỹ phải xài được ngay; một phần stablecoin là ổn; gửi kỳ hạn 1 năm, vàng, kim cương là không ổn. Bài 4 viết lại giọng nói chuyện: khoản biết trước (quỹ riêng) trước, rồi BHYT, rồi bảo hiểm sức khỏe; chủ khóa chốt: **bảo hiểm sức khỏe là cần** (không có mà bị nặng là tán gia bại sản). Chữ đang chạy: `Pages3.tsx`. Bổ sung theo thông lệ chung: 3 bước quỹ riêng, mua bảo hiểm cho khoản quá lớn, 6 chữ trong hợp đồng, khai thật bệnh, bảo hiểm tử kỳ khi có người phụ thuộc. Số chi phí y tế Mỹ (bản Anh): HealthCare.gov, đọc 2026-12-11.

---

# Bản gốc

# 💸 Quản lý tài chính cá nhân
Dành cho anh em mới đi làm, làm tự do, kinh doanh hoặc đang tham gia crypto. Không cần biết trước kiến thức tài chính.

Khóa học gồm 6 bài, mỗi bài có một trang học và một trang bài tập. Tất cả số tiền, lãi suất và kịch bản tính toán trong ví dụ là giả định, không phải dự báo hoặc lời khuyên mua bán tài sản.

---

# Bài 01: Quản lý dòng tiền

## Trang học

Mình từng được học về tài chính cá nhân nhưng không nghe lời thầy nên 2025 thua ác. Bởi vậy mình muốn chia sẻ với anh em những kiến thức này để mọi người có thể xây dựng nền tảng tài chính vững chắc cho bản thân trước khi nghĩ đến chuyện đầu tư và làm giàu.

### Tiền của bạn đang đi đâu?

Dòng tiền (Cash Flow) đơn giản là tiền đi vào và đi ra khỏi túi bạn. Lấy thu nhập trừ các khoản chi, bạn sẽ biết mình còn dư hay đang thiếu tiền.

Một người kiếm 15 triệu, tiêu 10 triệu tích lũy được nhiều hơn người kiếm 50 triệu nhưng tiêu hết 48 triệu. Kiếm được bao nhiêu là một chuyện, giữ lại được bao nhiêu lại là chuyện khác.

> **Hình 1 — Thanh so sánh:** Thu nhập 15 triệu (100%); chi tiêu và trả nợ 12 triệu (80%); còn lại 3 triệu (20%). Hiển thị kết quả màu xanh. Nếu tiền ra lớn hơn tiền vào, hiển thị phần thiếu hụt màu đỏ.

### Nên chia tiền như thế nào?

Bạn có thể tham khảo phương pháp 50/30/20: chia thu nhập sau thuế thành ba phần.

- 50% cho nhu cầu thiết yếu: tiền nhà, ăn uống, điện nước, đi lại và trả nợ bắt buộc.
- 30% cho sở thích: cà phê, du lịch, giải trí, mua sắm không thiết yếu.
- 20% cho tích lũy: tiết kiệm, xây quỹ dự phòng hoặc trả thêm nợ.

> **Hình 2 — Thanh phân bổ:** Thu nhập 15 triệu; ba đoạn 50%, 30%, 20% tương ứng 7,5 triệu nhu cầu, 4,5 triệu sở thích và 3 triệu tích lũy.

Đây chỉ là tỷ lệ tham khảo, không phải ai cũng cần chia đúng như vậy. Nếu tiền nhà và chi phí thiết yếu đã chiếm 70% thu nhập thì bạn cần điều chỉnh các phần còn lại cho phù hợp.

### Tiết kiệm trước, chi tiêu sau

Thay vì đợi cuối tháng còn bao nhiêu mới tiết kiệm, bạn có thể dành sẵn một khoản ngay khi nhận tiền. Cách này gọi là Pay Yourself First (trả cho mình trước).

Ví dụ nhận 15 triệu, bạn dành 3 triệu để tích lũy và lên kế hoạch sử dụng 12 triệu còn lại. Nhớ đảm bảo số tiền còn lại đủ cho nhu cầu thiết yếu và các khoản nợ đến hạn nha.

> **Hình 3 — Ba bước:** 1. Nhận 15 triệu → 2. Dành 3 triệu để tích lũy → 3. Lên kế hoạch chi 12 triệu.

### Nếu thu nhập không đều thì sao?

Giả sử ba tháng gần đây bạn kiếm được 10, 30 và 5 triệu. Trung bình là 15 triệu/tháng, nhưng không có nghĩa tháng nào bạn cũng kiếm được 15 triệu.

Hãy xem thu nhập trong 6–12 tháng nếu có dữ liệu và chọn một mức thận trọng để lập ngân sách. Giữ lại phần dư trong tháng kiếm tốt để bù cho tháng kiếm ít, thay vì nâng mức sống ngay.

### Làm liền

- Ghi lại thu nhập sau thuế và toàn bộ khoản chi tháng vừa rồi.
- Tính tiền còn lại = thu nhập − chi phí thiết yếu − sở thích − khoản trả nợ (nếu chưa tính trong chi phí).
- Chọn một khoản tích lũy phù hợp cho tháng tới. Nếu đang thiếu tiền, ưu tiên xử lý thiếu hụt trước.

## Trang bài tập

1. Bạn kiếm 12 triệu và tiêu 9 triệu. Dòng tiền còn lại là bao nhiêu?
   - A. 3 triệu
   - B. Âm 3 triệu
   - C. 9 triệu
   - **Đáp án: A.** Lấy 12 triệu trừ 9 triệu, bạn còn 3 triệu.

2. Bạn mua điện thoại mới chỉ vì thích, dù máy cũ vẫn dùng tốt. Khoản này thuộc nhóm nào?
   - A. Nhu cầu thiết yếu
   - B. Sở thích
   - C. Tích lũy
   - **Đáp án: B.** Bạn muốn có chiếc máy mới nhưng chưa thực sự cần nó.

3. Theo phương pháp trả cho mình trước, bạn nên làm gì?
   - A. Chi thoải mái, cuối tháng tính sau
   - B. Đầu tư hết tiền vừa nhận
   - C. Dành trước khoản tích lũy phù hợp rồi lên kế hoạch chi tiêu
   - **Đáp án: C.** Bạn chủ động tích lũy mà vẫn bảo đảm các nghĩa vụ cần thiết.

4. Tháng này bạn nhận 50 triệu từ airdrop (phần thưởng token), nhưng thu nhập thường xuyên khoảng 10 triệu. Nên làm gì?
   - A. Nâng mức sống lên 50 triệu/tháng
   - B. Lập ngân sách theo mức thu nhập thận trọng
   - C. Coi khoản thưởng là thu nhập cố định
   - **Đáp án: B.** Khoản thu bất thường không nên tạo ra chi phí cố định lâu dài.

---

# Bài 02: Quản lý nợ cá nhân

## Trang học

Không phải cứ mắc nợ là quản lý tài chính kém. Vay để phục vụ công việc hay nhu cầu thiết yếu có thể hợp lý nếu bạn hiểu chi phí và đủ khả năng trả.

### Vay tiền thực sự tốn bao nhiêu?

Tiền gốc là số tiền bạn vay. Tiền lãi là chi phí sử dụng khoản vay.

Ví dụ vay 20 triệu với lãi suất 15%/năm. Nếu chưa trả bớt gốc trong năm và không có phí, tiền lãi là 20 triệu × 15% = 3 triệu.

> **Hình 1 — Thanh so sánh:** Tổng phải trả 23 triệu gồm 20 triệu tiền gốc và 3 triệu tiền lãi. Ghi chú: ví dụ lãi đơn, dư nợ không đổi, chưa tính phí.

Đừng chỉ hỏi mỗi tháng trả bao nhiêu. Hãy xem tổng tiền phải trả, phí trả chậm, phí trả trước hạn và cách tính lãi trên dư nợ.

### Nên tiết kiệm hay trả nợ trước?

Nợ lãi suất cao nên được ưu tiên giải quyết. Ví dụ bạn đang nợ 20 triệu với lãi suất 20%/năm, trong khi gửi tiết kiệm cùng số tiền chỉ nhận 5%/năm.

> **Hình 2 — Hai thanh so sánh:** Chi phí lãi vay 4 triệu/năm; lãi tiết kiệm 1 triệu/năm (thanh dài bằng 1/4 thanh đầu). Chênh lệch bất lợi 3 triệu, giả định dư nợ không đổi, chưa tính phí và thuế.

Không có một mức lãi suất cố định phù hợp với tất cả mọi người. Hãy so sánh chi phí thực tế của khoản vay, mức độ cấp bách và khả năng chi trả.

Trước khi dồn tiền trả thêm nợ, hãy thanh toán các khoản đến hạn và cố gắng giữ sẵn ít nhất một tháng chi phí thiết yếu, gồm cả tiền trả nợ bắt buộc. Nếu không có tiền dự phòng, một chuyện bất ngờ có thể khiến bạn phải đi vay tiếp.

### Có nhiều khoản nợ thì trả thế nào?

| Khoản | Dư nợ | Lãi suất/năm |
|---|---:|---:|
| A | 20 triệu | 24% |
| B | 10 triệu | 15% |
| C | 5 triệu | 12% |

Avalanche (lãi cao trước): dùng tiền dư trả thêm khoản A trước, rồi B, C. Cách này thường tiết kiệm lãi hơn nếu các điều kiện khác tương đương.

Snowball (khoản nhỏ trước): ưu tiên C, rồi B, A. Bạn sớm thấy kết quả nhưng có thể tốn nhiều lãi hơn.

> **Hình 3 — Hai hàng, mỗi hàng ba bước:** Avalanche: A 24% → B 15% → C 12%. Snowball: C 5 triệu → B 10 triệu → A 20 triệu.

Dù chọn cách nào, các khoản khác vẫn phải được trả đúng hạn. Nếu đang không đủ tiền thanh toán, liên hệ bên cho vay để trao đổi phương án thay vì vay mới để che khoản cũ.

### Đừng vay để đầu cơ

Bạn có 50 triệu, vay thêm 50 triệu để đầu tư. Nếu tài sản giảm một nửa, bạn chỉ còn 50 triệu, vừa đủ trả nợ gốc và chưa tính tiền lãi.

Thị trường có thể chưa phục hồi, nhưng nợ vẫn có ngày đến hạn.

### Làm liền

- Ghi lại dư nợ, lãi suất, phí và ngày trả của từng khoản.
- Kiểm tra khoản tiền dự phòng ngắn hạn.
- Chọn thứ tự trả thêm nợ dựa trên chi phí và khả năng duy trì kế hoạch.

## Trang bài tập

1. Vay 10 triệu, lãi 20%/năm, dư nợ không đổi và không có phí. Tiền lãi một năm?
   - A. 200 nghìn
   - B. 2 triệu
   - C. 12 triệu
   - **Đáp án: B.** 10 triệu × 20% = 2 triệu.

2. Ba khoản nợ lãi 12%, 18%, 25%, điều kiện khác giống nhau. Theo Avalanche, ưu tiên trả thêm khoản nào?
   - A. Khoản 25%
   - B. Khoản 12%
   - C. Khoản 18%
   - **Đáp án: A.** Khoản lãi cao nhất thường tốn nhiều chi phí nhất trên mỗi đồng dư nợ.

3. Snowball có lợi thế gì?
   - A. Luôn ít tốn lãi nhất
   - B. Không cần trả đúng hạn các khoản khác
   - C. Sớm trả hết những khoản nhỏ, tạo động lực
   - **Đáp án: C.** Nhìn thấy số khoản nợ giảm có thể giúp bạn duy trì kế hoạch.

4. Có 50 triệu, vay thêm 50 triệu đầu tư, tài sản giảm 50%. Sau khi trả nợ gốc còn bao nhiêu, chưa tính lãi?
   - A. 0 đồng
   - B. 25 triệu
   - C. 50 triệu
   - **Đáp án: A.** Tài sản còn 50 triệu, bằng đúng khoản nợ gốc.

---

# Bài 03: Quỹ dự phòng

## Trang học

Nếu ngày mai công việc không còn, bạn có thể sống được bao lâu mà không phải vay tiền hoặc bán tài sản lúc đang thua lỗ?

Đó là lý do mình cần một quỹ dự phòng (Emergency Fund).

### Quỹ này dùng làm gì?

Quỹ dự phòng dành cho những việc cần thiết, cấp bách và khó đoán trước: mất thu nhập, viện phí bất ngờ hoặc phương tiện đi làm bị hỏng đột ngột.

Đợt giảm giá crypto không phải tình huống cần sử dụng quỹ dự phòng. Một chiếc laptop đã có kế hoạch mua từ năm ngoái cũng không phải khoản bất ngờ.

### Cần để dành bao nhiêu?

Lấy chi phí thiết yếu mỗi tháng cộng tiền trả nợ bắt buộc hàng tháng (nếu chưa tính trong chi phí), rồi nhân số tháng dự phòng.

Ví dụ bạn cần 8 triệu sinh hoạt và 2 triệu trả nợ mỗi tháng, tổng cộng 10 triệu.

> **Hình 1 — Bốn thanh cùng thang đo:** 3 tháng: 30 triệu; 6 tháng: 60 triệu; 9 tháng: 90 triệu; 12 tháng: 120 triệu.

Ba đến sáu tháng có thể là điểm khởi đầu nếu công việc ổn định. Nếu thu nhập thất thường, khó tìm việc thay thế hoặc đang nuôi con và bố mẹ, bạn có thể cần 9–12 tháng hoặc hơn.

Đây là những mốc để bạn tự đánh giá, không phải ai cũng cần cùng số tiền. Chọn theo hoàn cảnh thực tế.

### Để quỹ ở đâu?

Ưu tiên nơi dễ tiếp cận khi cần, ít biến động và có thể chuyển thành tiền dùng được ngay. Tiền trong tài khoản ngân hàng dễ sử dụng cho chi phí bằng VNĐ; tiền gửi kỳ hạn cần xem điều kiện rút sớm.

Stablecoin là token được thiết kế để giữ giá tham chiếu một đồng tiền, chẳng hạn USD. Nó vẫn có thể mất mức giá tham chiếu (depeg), gặp rủi ro tỷ giá, nơi lưu giữ, hợp đồng thông minh hoặc khó chuyển sang VNĐ.

Không nên dành quỹ dự phòng cho tài sản có thể giảm giá mạnh đúng lúc bạn cần tiền.

### Bao lâu thì đủ quỹ?

Giả sử mục tiêu 60 triệu, đã để dành 20 triệu và mỗi tháng còn dư 4 triệu.

> **Hình 2 — Thanh tiến độ:** Đã có 20/60 triệu (33,3%); còn thiếu 40 triệu. Nếu góp đều 4 triệu/tháng: khoảng 10 tháng.

Công thức: số tháng cần thêm = số tiền còn thiếu ÷ số tiền góp mỗi tháng, làm tròn lên nếu tính theo kỳ góp tháng.

Nếu chưa có tiền dư hoặc dòng tiền âm, chưa thể ước tính ngày hoàn thành theo cách này. Quay lại bài 1 để điều chỉnh dòng tiền trước.

Sau khi dùng quỹ cho một biến cố, bạn có thể lập kế hoạch bổ sung lại.

### Làm liền

- Tính chi phí thiết yếu và khoản trả nợ mỗi tháng, không tính trùng.
- Chọn số tháng phù hợp với thu nhập và trách nhiệm gia đình.
- Ghi số tiền đang có, số còn thiếu và khả năng góp hàng tháng.

## Trang bài tập

1. Chi thiết yếu 8 triệu, trả nợ 2 triệu chưa tính trong đó, chọn 6 tháng dự phòng. Mục tiêu là?
   - A. 48 triệu
   - B. 60 triệu
   - C. 12 triệu
   - **Đáp án: B.** (8 + 2) × 6 = 60 triệu.

2. Tình huống nào phù hợp để dùng quỹ dự phòng?
   - A. Thấy giá crypto giảm mạnh
   - B. Mua điện thoại mới theo sở thích
   - C. Mất việc và cần trả tiền nhà
   - **Đáp án: C.** Đây là nhu cầu thiết yếu phát sinh do mất thu nhập.

3. Người thu nhập bấp bênh và có con nhỏ nên cân nhắc điều gì?
   - A. Có thể cần nhiều tháng dự phòng hơn
   - B. Chỉ cần đúng một tháng
   - C. Không cần dự phòng nếu có tài sản đầu tư
   - **Đáp án: A.** Thời gian phục hồi thu nhập và trách nhiệm gia đình ảnh hưởng tới mức dự phòng.

4. Quỹ còn thiếu 24 triệu, góp 3 triệu/tháng. Cần bao lâu nếu không có thay đổi?
   - A. 6 tháng
   - B. 8 tháng
   - C. 12 tháng
   - **Đáp án: B.** 24 ÷ 3 = 8 tháng.

---

# Bài 04: Che chắn rủi ro và chuẩn bị chi phí lớn

## Trang học

Có những khoản tiền mình biết trước sẽ phải chi. Cũng có những biến cố quá tốn kém để chỉ dựa vào tiền tiết kiệm.

Bảo hiểm và quỹ chi tiêu định trước giúp mình chuẩn bị cho hai nhóm này.

### Bảo hiểm y tế là gì?

Bảo hiểm y tế (BHYT) là chính sách do Nhà nước tổ chức, giúp người tham gia giảm gánh nặng chi phí khám chữa bệnh trong phạm vi và điều kiện được hưởng.

Đừng hiểu rằng có thẻ BHYT thì mọi hóa đơn bệnh viện đều miễn phí. Quyền lợi còn tùy nhóm tham gia, dịch vụ, cơ sở y tế và điều kiện khám chữa bệnh theo quy định.

Bạn hãy kiểm tra thẻ còn hiệu lực, nơi đăng ký khám chữa bệnh ban đầu và quyền lợi của mình. Nếu chưa rõ cách tham gia hoặc mức hưởng, tra cứu Bảo hiểm xã hội Việt Nam trước khi quyết định.

Nguồn chính thức, kiểm tra ngày 10/12/2026: [BHXH Việt Nam – Những điểm mới về chính sách BHYT có hiệu lực từ ngày 01/7/2026](https://baohiemxahoi.gov.vn/tintuc/Pages/linh-vuc-bao-hiem-y-te.aspx?CateID=169&ItemID=26727); [BHXH Việt Nam – Mở rộng quyền lợi, điều chỉnh mức hưởng BHYT](https://baohiemxahoi.gov.vn/tintuc/Pages/linh-vuc-bao-hiem-y-te.aspx?CateID=0&ItemID=26621&OtItem=date).

### Có cần bảo hiểm sức khỏe thêm không?

Bảo hiểm sức khỏe thương mại có thể bổ sung quyền lợi theo hợp đồng. Bạn đóng phí để được hỗ trợ những chi phí đủ điều kiện khi sự kiện bảo hiểm xảy ra.

Trước khi chọn, xem những bệnh hoặc dịch vụ không được chi trả, giới hạn chi trả, thời gian chờ và phần mình phải tự trả. Không phải gói đắt hơn luôn phù hợp hơn.

> **Hình 1 — Thanh so sánh minh họa hợp đồng giả định:** Hóa đơn 20 triệu; bảo hiểm thanh toán 12 triệu; tự trả 8 triệu. Đây không phải mức hưởng BHYT hay quyền lợi của một sản phẩm thực tế.

### Khoản chi biết trước thì chuẩn bị thế nào?

Giả sử bạn cần mua laptop 12 triệu sau một năm. Thay vì đợi đến ngày mua rồi lấy tiền dự phòng, bạn tạo riêng một Sinking Fund (quỹ chi tiêu định trước).

Mỗi tháng cần dành = (mục tiêu − số tiền đã có) ÷ số tháng còn lại. Nếu đã đủ mục tiêu thì không cần góp thêm; khi đến hạn mà chưa đủ, xem toàn bộ số tiền thiếu.

> **Hình 2 — Hai thanh tiến độ:** Laptop 0/12 triệu, còn 12 tháng → góp 1 triệu/tháng. Laptop 6/12 triệu, còn 4 tháng → góp 1,5 triệu/tháng.

Học phí, phí bảo hiểm hàng năm hay bảo dưỡng xe định kỳ cũng có thể lập quỹ như vậy. Khoản nào sắp dùng thì ưu tiên bảo toàn tiền và khả năng rút.

### Ba công cụ khác nhau

> **Hình 3 — Ba bước chuẩn bị:** 1. Quỹ dự phòng: biến cố bất ngờ. 2. Sinking Fund: khoản chi đã biết. 3. Bảo hiểm: chia sẻ tổn thất đủ điều kiện theo quy định hoặc hợp đồng.

Bạn có thể chuẩn bị song song theo mức độ cấp thiết. Đừng bỏ qua học phí hay nghĩa vụ đến hạn chỉ vì quỹ dự phòng chưa đầy.

### Làm liền

- Kiểm tra hiệu lực và quyền lợi BHYT của mình.
- Liệt kê ba khoản chi lớn sắp tới và hạn cần tiền.
- Tính số tiền cần góp mỗi tháng cho từng khoản.

## Trang bài tập

1. Có BHYT có nghĩa là gì?
   - A. Mọi hóa đơn đều miễn phí
   - B. Được hỗ trợ theo phạm vi, mức hưởng và điều kiện quy định
   - C. Không cần chuẩn bị tiền cho bất kỳ chi phí y tế nào
   - **Đáp án: B.** BHYT không mặc định thanh toán toàn bộ mọi chi phí.

2. Cần đóng học phí sau sáu tháng. Nên chuẩn bị bằng cách nào?
   - A. Lập quỹ chi tiêu định trước
   - B. Đợi đến hạn rồi dùng quỹ dự phòng
   - C. Coi đây là khoản không thể dự đoán
   - **Đáp án: A.** Học phí đã biết trước nên có quỹ riêng.

3. Mục tiêu 15 triệu, đã có 5 triệu, còn 5 tháng. Cần góp bao nhiêu?
   - A. 1 triệu/tháng
   - B. 3 triệu/tháng
   - C. 2 triệu/tháng
   - **Đáp án: C.** (15 − 5) ÷ 5 = 2 triệu/tháng.

4. Trước khi mua bảo hiểm sức khỏe, thông tin nào cần xem?
   - A. Chỉ giá phí
   - B. Quyền lợi, giới hạn, loại trừ và thời gian chờ
   - C. Chỉ hình ảnh quảng cáo
   - **Đáp án: B.** Những điều khoản này quyết định hợp đồng hỗ trợ bạn khi nào và bao nhiêu.

---

# Bài 05: Trước khi đầu tư

## Trang học

Mình nghĩ câu hỏi đầu tiên không phải là đầu tư cái gì để lời nhiều. Mà là nếu đầu tư thua lỗ, cuộc sống của mình có bị ảnh hưởng không?

### Bạn đã sẵn sàng chưa?

Trước khi dành tiền đầu tư, hãy kiểm tra mình đã có dòng tiền dương, đang kiểm soát nợ, có quỹ dự phòng phù hợp và đã chuẩn bị cho các khoản chi thiết yếu sắp tới hay chưa.

> **Hình 1 — Bậc thang bốn bậc:** 1. Kiểm soát dòng tiền và nợ. 2. Hoàn thành quỹ dự phòng. 3. Chuẩn bị khoản chi đã biết và xác định mục tiêu. 4. Xem xét đầu tư bằng tiền chưa cần dùng trong thời gian phù hợp.

Nếu còn cần khoản tiền ấy để đóng học phí vài tháng nữa, không nên đặt nó vào tài sản biến động mạnh. Thời gian tới lúc cần dùng tiền gọi là thời gian đầu tư (Time Horizon).

### Lãi kép hoạt động thế nào?

Lãi kép là khi phần lãi được giữ lại và tiếp tục sinh lãi. Giả sử 10 triệu sinh lãi cố định 5% mỗi năm, không rút ra, không góp thêm và chưa tính thuế, phí.

> **Hình 2 — Ba bậc tăng trưởng:** Ban đầu 10 triệu; năm 1: 10,5 triệu; năm 2: 11,025 triệu; năm 3: 11,57625 triệu.

Năm thứ hai, lãi được tính trên 10,5 triệu thay vì 10 triệu ban đầu. Nhưng khi đầu tư thực tế, lợi nhuận có thể âm và không đều như ví dụ.

Lạm phát cũng làm giảm sức mua. Tiền tăng về số lượng chưa chắc đã mua được nhiều hàng hóa hơn.

### Chia tiền vào nhiều loại tài sản

Tiền mặt và tiền gửi giúp đáp ứng nhu cầu chi trả; trái phiếu là khoản cho tổ chức phát hành vay; cổ phiếu là một phần quyền sở hữu doanh nghiệp. Vàng không tự tạo dòng tiền, còn crypto có thể biến động rất mạnh.

Phân bổ tài sản (Asset Allocation) là chia tiền giữa các nhóm tài sản theo mục tiêu và khả năng chịu rủi ro. Đa dạng hóa giúp giảm phụ thuộc vào một loại tài sản, nhưng không đảm bảo tránh thua lỗ.

Nắm nhiều token vẫn có thể là tập trung vào cùng thị trường crypto. Với anh em kiếm tiền từ Web3, thu nhập và danh mục còn có thể giảm cùng lúc.

Không có tỷ lệ phù hợp với tất cả. Tuổi, thời gian cần tiền, thu nhập, nghĩa vụ gia đình và khả năng chịu mất vốn đều quan trọng.

### Lỗ 50% phải lời bao nhiêu mới hòa?

> **Hình 3 — Ba thanh cùng thang đo:** Ban đầu 100 triệu; giảm 50% còn 50 triệu; tăng 100% từ 50 triệu mới trở về 100 triệu.

Càng lỗ sâu, mức tăng cần để hòa vốn càng lớn. Vì thế, đừng chỉ nghĩ tới khoản lời có thể kiếm được mà quên khoản tiền mình có thể mất.

### Làm liền

- Kiểm tra bốn điều kiện sẵn sàng ở đầu bài.
- Tách tiền cần dùng sớm khỏi vốn dài hạn.
- Thử giả định danh mục giảm một nửa và thu nhập giảm cùng lúc; ghi xem cuộc sống bị ảnh hưởng thế nào.

## Trang bài tập

1. Bạn cần dùng toàn bộ 30 triệu để đóng học phí sau ba tháng. Ưu tiên nào phù hợp?
   - A. Tăng trưởng cao nhất
   - B. Bảo toàn tiền và có thể sử dụng đúng hạn
   - C. Chấp nhận mất hết để tìm lợi nhuận
   - **Đáp án: B.** Mục tiêu gần và thiết yếu cần được bảo vệ khỏi biến động lớn.

2. 10 triệu tăng cố định 5%/năm trong hai năm, tái đầu tư toàn bộ lãi. Số tiền cuối kỳ là?
   - A. 11 triệu
   - B. 10,5 triệu
   - C. 11,025 triệu
   - **Đáp án: C.** 10 triệu × 1,05 × 1,05 = 11,025 triệu.

3. Sở hữu 20 token crypto có đảm bảo đã đa dạng hóa tốt không?
   - A. Không, vẫn có thể tập trung vào cùng nguồn rủi ro
   - B. Có, vì số lượng đủ lớn
   - C. Có, vì mọi token biến động ngược nhau
   - **Đáp án: A.** Số lượng khoản nắm giữ không tự loại bỏ rủi ro chung của thị trường.

4. Một tài sản giảm từ 100 triệu xuống 50 triệu. Cần tăng bao nhiêu từ mức 50 triệu để hòa vốn?
   - A. 50%
   - B. 100%
   - C. 150%
   - **Đáp án: B.** Tăng thêm 50 triệu trên số vốn còn lại 50 triệu tương đương 100%.

---

# Bài 06: Tự do tài chính

## Trang học

Tự do tài chính không nhất thiết là có nhà to hay xe đẹp. Một cách hiểu đơn giản là bạn không còn phải phụ thuộc hoàn toàn vào công việc hàng ngày để trang trải cuộc sống.

### Thu nhập thụ động là gì?

Thu nhập thụ động là khoản thu không đòi hỏi bạn làm việc trực tiếp liên tục để nhận tiền, ví dụ tiền lãi, cổ tức hoặc tiền cho thuê sau chi phí.

Không có nghĩa là những khoản thu này chắc chắn hoặc không cần công sức quản lý. Nhà có thể trống thuê, doanh nghiệp có thể giảm cổ tức và tài sản có thể mất giá.

### Bạn đang cách tự do tài chính bao xa?

Giả sử tổng chi phí hàng tháng của bạn là 15 triệu, gồm sinh hoạt, nghĩa vụ và phần dành cho các chi phí định kỳ. Thu nhập thụ động ròng sau chi phí và thuế là 3 triệu.

> **Hình 1 — Thanh tiến độ:** Chi phí 15 triệu = 100%; thu nhập thụ động ròng 3 triệu = 20%; khoảng thiếu 12 triệu = 80%.

Tỷ lệ bao phủ chi phí = thu nhập thụ động ròng ÷ tổng chi phí × 100%.

Ở ví dụ này, 20% chi phí đã được bao phủ. Khi đạt 100%, bạn đã chạm một mốc đáng quan tâm, nhưng cần kiểm tra dòng thu có bền vững không, chi phí tương lai có tăng không và mình có đủ dự phòng không.

### Cần bao nhiêu tài sản?

Nếu chi 15 triệu/tháng thì một năm bạn cần 180 triệu. Giả sử một danh mục có thể cung cấp 3% giá trị ban đầu mỗi năm để chi tiêu, con số tham chiếu là 180 triệu ÷ 3% = 6 tỷ đồng.

> **Hình 2 — Hai thanh so sánh:** Nhu cầu 180 triệu/năm; vốn tham chiếu 6 tỷ nếu giả định rút 3%/năm; 4,5 tỷ nếu giả định rút 4%/năm. Ghi rõ đây là phép tính minh họa, không phải mức sinh lời hoặc tỷ lệ rút tiền an toàn được bảo đảm.

Tỷ lệ rút tiền là phần tài sản bạn sử dụng mỗi năm, có thể gồm cả bán bớt tài sản chứ không chỉ tiền lãi. Thua lỗ, lạm phát, thuế, phí và tuổi thọ đều có thể khiến số vốn cần thiết thay đổi.

Nếu có lương hưu hoặc nguồn thu bền vững khác, chỉ cần tính phần chi phí chưa được các nguồn ấy đáp ứng khi làm phép tính tham khảo.

### Lộ trình của mình là gì?

> **Hình 3 — Bậc thang năm bước:** 1. Tiêu ít hơn thu nhập. 2. Kiểm soát nợ. 3. Có dự phòng và chuẩn bị rủi ro. 4. Tăng thu nhập, tích lũy và đầu tư phù hợp. 5. Xem xét khả năng tài trợ chi phí dài hạn, định kỳ cập nhật kế hoạch.

Bạn không cần đạt tự do tài chính ngay mới thấy kết quả. Mỗi tháng ít áp lực nợ hơn, có thêm khoản dự phòng và giảm phụ thuộc vào thu nhập bất thường cũng là tiến bộ.

### Làm liền

- Tính tổng chi phí bình quân tháng, kể cả khoản chi định kỳ.
- Tính thu nhập thụ động ròng và tỷ lệ bao phủ nếu có.
- Chọn một việc cụ thể trong 90 ngày tới: cải thiện dòng tiền, giảm nợ, bổ sung dự phòng hoặc phát triển kỹ năng kiếm tiền.

## Trang bài tập

1. Chi 15 triệu/tháng, thu nhập thụ động ròng 3 triệu. Tỷ lệ bao phủ là?
   - A. 15%
   - B. 20%
   - C. 80%
   - **Đáp án: B.** 3 ÷ 15 × 100% = 20%.

2. Chi 10 triệu/tháng, nguồn thu thụ động ròng 4 triệu. Còn thiếu bao nhiêu trên mỗi tháng?
   - A. 6 triệu
   - B. 4 triệu
   - C. 14 triệu
   - **Đáp án: A.** 10 − 4 = 6 triệu.

3. Chi 120 triệu/năm và giả định rút 3% giá trị vốn mỗi năm. Vốn tham chiếu ban đầu là?
   - A. 360 triệu
   - B. 1,2 tỷ
   - C. 4 tỷ
   - **Đáp án: C.** 120 triệu ÷ 0,03 = 4 tỷ, theo giả định minh họa.

4. Thu nhập thụ động vừa đủ chi tiêu tháng này có nghĩa là?
   - A. Chắc chắn không cần làm việc thêm suốt đời
   - B. Đã đạt một mốc nhưng cần kiểm tra tính bền vững và rủi ro
   - C. Không còn cần quỹ dự phòng
   - **Đáp án: B.** Chi phí và thu nhập tương lai đều có thể thay đổi.

---

## Lời cuối khóa học

Anh em không cần nhớ tất cả tỷ lệ hay công thức ngay. Quan trọng là biết tiền của mình đi đâu, chuẩn bị được cho những khoản chi và biến cố, hiểu rủi ro trước khi đầu tư.

Mỗi tháng hãy dành chút thời gian xem lại kế hoạch. Nếu hoàn cảnh thay đổi, kế hoạch tài chính cũng nên thay đổi theo.

