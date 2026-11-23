# Phương pháp thiết kế UI/UX khi làm việc với Claude

| Phiên bản | 1.0 | Ngày | 23/11/2026 | Rút từ | Dự án DTS_Brand (19–22/11/2026), đối chiếu với `Lam-giao-dien-voi-AI.md` của dự án BKI |
|---|---|---|---|---|---|

Tài liệu gốc của bộ sáu file. Phần A là nhìn lại dự án DTS: chuyện gì đã xảy ra, vì sao. Phần B là quy trình sáu giai đoạn rút ra từ đó. Phần C là cách co giãn quy trình theo cỡ việc.

Các file còn lại đi sâu từng mảng:

- `DESIGN_RESEARCH_GUIDE.md`: nghiên cứu và tìm mẫu tham khảo (giai đoạn 2).
- `DESIGN_DIRECTION_GUIDE.md`: chọn và viết hướng thiết kế (giai đoạn 3).
- `DESIGN_SYSTEM_GUIDE.md`: dựng hệ thống thiết kế (giai đoạn 4).
- `UI_QUALITY_CHECKLIST.md`: bảng tự kiểm trước khi bàn giao (giai đoạn 6).
- `CLAUDE_CODE_DESIGN_INSTRUCTIONS.md`: bản chỉ dẫn ngắn để Claude Code nạp ở dự án mới.

Quy ước trong cả bộ: **[DTS]** là điều đã xảy ra trong dự án, có nguồn; **[Nguyên tắc]** là kiến thức nghề chung, chưa được dự án này kiểm chứng.

---

## Phần A. Nhìn lại dự án DTS

### A1. Bằng chứng đã dùng và giới hạn

Đã đọc: sổ quyết định (DEC-01 đến DEC-35), sổ trạng thái (có mục "Nhận xét của chủ dự án qua các bản demo web"), bản bàn giao website, bản tổng kết bìa, bản khảo sát 10 website, toàn bộ lời nhắn của chủ dự án trong phiên website (v1 đến v9), và tài liệu `Lam-giao-dien-voi-AI.md` rút từ dự án BKI.

Giới hạn:
- Phiên website dài quá một ngữ cảnh nên phần đầu chỉ còn bản tóm tắt; lời nhắn của chủ dự án được giữ nguyên văn, còn lập luận của Claude ở từng vòng thì không.
- Các phiên làm bìa và ba hướng thẩm mỹ đầu tiên chỉ được biết qua tài liệu tổng kết, không qua bản ghi trò chuyện.
- Chưa mở lại mã của ba hướng bị bác (`02-khao-sat/ba-huong/`).

Vì vậy phần "chuyện gì xảy ra" là đã kiểm trên tài liệu; phần "vì sao" là suy luận từ các tài liệu đó.

### A2. Diễn biến

| Ngày | Đã làm | Phản hồi của chủ dự án | Nguồn |
|---|---|---|---|
| 19–20/11 | Khảo sát 10 website công nghiệp, dựng ba hướng thẩm mỹ A, B, C thành trang thật | Bác cả ba: phông, màu, bố cục, đồ họa "đều đơn giản và xấu", "nhìn là biết AI làm" | DEC-07, bản bàn giao |
| 20/11 | Chủ dự án đưa hồ sơ năng lực Mạch Việt làm chuẩn; chốt bảng màu ngả xanh lam | Lần đầu có chuẩn so bằng hình | DEC-09, DEC-12 |
| 20–21/11 | 21 phương án bìa qua sáu đợt | Giữ 4 làm ứng viên, chưa ưng bìa nào; bốn mẫu cuối "tất cả đều khó nhìn"; tạm dừng | Tổng kết bìa, DEC-17 |
| 21/11 | Web v1: họa tiết đường mạch | Rối, chưa bao hàm giá trị công ty; phông khó đọc; còn "AI" | Sổ trạng thái |
| 21/11 | Web v2: nền sáng, phẳng | Đơn giản, thiếu màu sắc công nghệ hiện đại | Sổ trạng thái |
| 21/11 | Hỏi lại bằng câu hỏi có lựa chọn; v3, v4: nền tối, phát sáng, hình ba tầng | "Khá tốt", "tư duy v4 khá ổn nhưng chưa hoàn hảo" | DEC-23 |
| 21/11 | v5: thêm lưới tam giác, vòng chia vạch, lục giác, sóng | Nhiều chi tiết thừa, chi tiết chính vẫn đơn giản, phổ biến | Sổ trạng thái |
| 21/11 | v6: bỏ trang trí, đầu tư hình chính | Bố cục, đồ họa, màu "tạm thời ổn"; biểu tượng chưa gắn nội dung; đường nhấp nhô "nhạy cảm" | DEC-27 |
| 22/11 | v7: logo gốc, menu nổi, chuyển động | Quầng sáng theo con trỏ làm mờ chữ trên nền trắng | Sổ trạng thái |
| 22/11 | v8: thẻ nổi bật, vật thể đúng nghĩa, sơ đồ có chiều | Thiếu hiệu ứng nút, đầu trang con, chân trang | Lời nhắn |
| 22/11 | v9: lượt đầu dùng lại hình có sẵn cho đầu trang | "Icon không phù hợp tên trang" (trang Tin tức dùng hình Người dùng); vẽ lại | Sổ trạng thái |
| 22/11 | v9 hoàn chỉnh | Giao diện và bố cục đã ổn | DEC-30 |

Tổng cộng: 3 hướng bị bác và 9 bản demo cho website; 21 phương án bìa chưa chốt.

### A3. Vì sao thiết kế ban đầu chưa tốt

Xếp theo mức ảnh hưởng, mỗi nguyên nhân kèm bằng chứng.

**N1. Bắt đầu vẽ khi chưa có chuẩn so bằng hình.** Chuẩn so duy nhất có giá trị (hồ sơ Mạch Việt) do chủ dự án đưa ra *sau* khi ba hướng đầu bị bác. Bản tổng kết bìa tự ghi: "mô tả bằng lời đã không đủ". Trước đó Claude chỉ có các tính từ.

**N2. Có khảo sát nhưng khảo sát nông và rút kết luận sai chiều.** Bản khảo sát xem 10 site ở bề rộng 800px, chỉ ghi "điều thấy trên màn hình đầu", rồi rút ra "một nền, một màu nhấn". Kết luận đó đúng nhưng chỉ nói về sự tiết chế; nó không trả lời vì sao các site ấy trông đắt tiền (chất lượng ảnh, minh họa, mật độ thông tin, nhịp bố cục). Từ một kết luận về tiết chế, ba hướng đi ra đều tối giản.

**N3. Không có chiến lược hình ảnh.** Công ty mới, chưa có ảnh thật. Ba hướng đầu "chỉ có chữ, đường kẻ và thẻ, không có hình". Câu hỏi "hình ảnh của website này là gì?" chỉ được trả lời ở v3–v4 bằng hình ba tầng khối 3D, và đó là lúc chủ dự án lần đầu nói "khá tốt".

**N4. Chọn lối an toàn và tự kiềm chế vì ràng buộc.** Các ràng buộc (logo giữ nguyên, bảng màu, không tím) được hiểu thành "làm ít đi". Bước ngoặt là khi chủ dự án nói rõ mức tự do: hiệu ứng "mạnh tay", màu "tự do, miễn không tím" (DEC-23), rồi "không giới hạn khả năng tìm hiểu, nghiên cứu, sáng tạo" (DEC-29). Dự án BKI ghi lại đúng hiện tượng này: luật "không hiệu ứng" ghi quá rộng làm các vòng sau nhạt.

**N5. Phản ứng kiểu con lắc với lời chê.** Bị chê rối (v1) thì làm phẳng hẳn (v2) và bị chê đơn giản. Bị chê thiếu chi tiết kỹ thuật (v4) thì rải trang trí (v5) và bị chê thừa. Cả hai lần Claude sửa theo nghĩa đen của lời chê thay vì tìm nguyên nhân: v1 rối vì họa tiết không có nghĩa, không phải vì có họa tiết.

**N6. Sửa từng điểm, không rà lại tổng thể.** Từ v7 đến v9, mỗi vòng chủ dự án phát hiện một thứ mà một lượt tự rà đầy đủ lẽ ra phải thấy: nút không có trạng thái rê chuột, đầu trang con trống, tiêu đề chân trang chìm, biểu tượng lệch nghĩa, hiệu ứng phủ lên chữ.

**N7. Kiểm không đúng thứ người dùng sẽ thấy.** Claude xem trước bằng phông Inter trong khi thiết kế dùng Be Vietnam Pro; chuyển động chỉ xem qua ảnh tĩnh. Bản vector logo được ghi "đặt hai bản cạnh nhau không thấy khác biệt bằng mắt" nhưng thực tế bị cắt đỉnh chữ, và chủ dự án là người phát hiện.

**N8. Không dừng lại khi bị bác nhiều lần.** Bìa đi sáu đợt liên tiếp, đợt hợp nhất còn gộp sáu ý vào một bìa. Bản tổng kết tự nhận: mỗi lần gộp thêm ý, bìa lại rối hơn; các bìa được giữ đều chỉ có một ý.

**N9. Câu chữ và định vị kéo cảm nhận thiết kế xuống.** Câu chủ đề bị chê "thô, thiếu thiện cảm"; tên nhóm "Sản phẩm và nền tảng số" bị chê lạ; bố cục trang chủ khiến người xem nghĩ công ty chỉ làm giám sát điện năng (DEC-22, DEC-24). Người xem đánh giá hình và chữ cùng lúc.

### A4. Điều gì đã giúp cải thiện

| # | Phương pháp | Bằng chứng | Ai khởi xướng |
|---|---|---|---|
| P1 | Chuẩn so bằng sản phẩm thật | Mạch Việt (DEC-09): từ đó có mảng hình học nhiều sắc xanh, tiêu đề vàng | Chủ dự án |
| P2 | Hỏi tiêu chí bằng câu hỏi có lựa chọn | Mức hiệu ứng, màu thêm, hướng câu chủ đề (DEC-23, DEC-24) | Claude, sau hai vòng bị chê |
| P3 | Nói rõ mức tự do | DEC-23, DEC-29 | Chủ dự án |
| P4 | Một hình chủ đạo có nghĩa, một ngôn ngữ hình dùng xuyên suốt | Ba tầng Phần cứng, Phần mềm, Giải pháp; cùng kiểu khối 3D cho thẻ, sơ đồ, đầu trang | Claude, dựa trên mô tả năng lực công ty của chủ dự án |
| P5 | Bỏ trang trí rải rác, đầu tư vào hình chính | v5 sang v6 | Chủ dự án chê, Claude sửa |
| P6 | Mỗi biểu tượng phải nói đúng nội dung đi kèm | Công tơ, gateway, máy chủ; hình riêng cho từng đầu trang | Chủ dự án |
| P7 | Tự mở xem ảnh chụp trước khi gửi | Quy định của Project | Chủ dự án |
| P8 | Lời chê cụ thể, chỉ đúng chỗ | Gần như mọi vòng từ v6 | Chủ dự án |
| P9 | Ghi quyết định kèm lý do và phạm vi | "Chỉ áp dụng cho website; logo và tài liệu in không đổi" (DEC-23) | Claude |

Nhận xét thẳng: phần lớn cải thiện đến từ phản hồi của chủ dự án, không đến từ việc Claude tự nghiên cứu. Khi được yêu cầu "tham khảo các website kỹ thuật nổi tiếng" (DEC-26), sổ trạng thái ghi Claude "chưa mở các website kỹ thuật tham khảo; khung trang dựa trên hiểu biết sẵn có". Quy trình ở Phần B nhằm đưa các việc P1 đến P8 lên đầu, do Claude chủ động làm.

### A5. Mười sai lầm trong đề bài: cái nào đã thật sự xảy ra

| Sai lầm | Ở DTS | Ghi chú |
|---|---|---|
| Quá đơn giản, dùng bố cục và thành phần mặc định | Đã xảy ra | Ba hướng đầu; v2 |
| Lạm dụng mẫu phổ biến, thiếu cá tính | Đã xảy ra | Khung banner, thẻ dịch vụ, năm bước, kêu gọi liên hệ; v5 "phổ biến" |
| Thiếu phân cấp thị giác | Xảy ra nhẹ | Lĩnh vực đang chọn chưa nổi (v8); tiêu đề chân trang chìm (v9) |
| Màu, chữ, khoảng cách thiếu nhất quán | Xảy ra một phần | Phông đổi qua các bản: Montserrat và Fira Sans ở hồ sơ, phông của web v1 bị chê khó đọc, rồi Be Vietnam Pro. Không có bằng chứng về khoảng cách |
| Khu vực không có điểm nhấn | Đã xảy ra | Đầu mười trang con, chân trang (v9) |
| Thiết kế từng thành phần, thiếu tư duy tổng thể | Đã xảy ra | Trang trí rải rác ở v5; dùng lại hình sai nghĩa ở v9 |
| Chỉ lo chạy được | Không rõ | Vấn đề ở DTS là làm đúng nghĩa đen yêu cầu, không phải bỏ qua thẩm mỹ |
| Tự chọn phong cách mà không nghiên cứu | Xảy ra một phần | Có khảo sát nhưng nông (N2); v2 và phần câu chữ không dựa trên mẫu nào |
| Bắt đầu code quá sớm | Xảy ra theo nghĩa hẹp | Dựng trang thật sớm là đúng. Sai ở chỗ dựng khi chưa có tiêu chí và chuẩn so |
| Sửa chi tiết mà không đánh giá lại tổng thể | Đã xảy ra | v7 đến v9 (N6) |
| Lỗi responsive, trợ năng | Chưa có bằng chứng | Chủ dự án chưa nêu; là rủi ro về nguyên tắc, chưa được kiểm trên thiết bị thật |

---

## Phần B. Quy trình sáu giai đoạn

Nguyên tắc chung: mỗi giai đoạn tạo ra một thứ **nhìn được hoặc kiểm được**, không tạo ra văn bản để lưu. Người dùng chỉ phải trả lời ở ba cổng: sau giai đoạn 1 (hiểu đúng chưa), sau giai đoạn 3 (chọn hướng), sau giai đoạn 6 (duyệt).

### Giai đoạn 1. Hiểu sản phẩm

| | |
|---|---|
| Mục tiêu | Biết thiết kế này phục vụ ai, để làm gì, và điều gì quyết định nó trông ra sao |
| Việc làm | Đọc mọi thứ đã có (tài liệu, sản phẩm cũ, nhận diện, sổ quyết định). Viết lại cách hiểu trong khoảng 10 dòng. Hỏi một lượt, tối đa bốn câu có phương án |
| Đầu ra | Phiếu hiểu việc: người xem chính và hoàn cảnh xem; việc họ cần làm trên trang; thông điệp một câu; ba tính từ muốn có và ba tính từ muốn tránh; ràng buộc cứng kèm phạm vi; **chiến lược hình ảnh** (có ảnh thật không, nếu không thì hình là gì); mức tự do |
| Tiêu chí xong | Người dùng xác nhận phiếu. Câu "hình ảnh của sản phẩm này là gì?" đã có câu trả lời |
| Lỗi cần tránh | Hỏi "anh thích gì?" (N1). Hiểu ràng buộc thành "làm ít đi" (N4). Bỏ qua định vị và câu chữ (N9) |

Câu hỏi bắt buộc khi người dùng chưa đưa mẫu: **"Cho tôi hai hoặc ba sản phẩm, trang web, tài liệu mà anh thấy đẹp và hợp, và một cái anh không muốn giống."** Ở DTS câu này lẽ ra tiết kiệm được ba hướng bị bác.

### Giai đoạn 2. Nghiên cứu và mẫu tham khảo

| | |
|---|---|
| Mục tiêu | Có chuẩn so bằng hình và hiểu *vì sao* chúng tốt |
| Việc làm | Chụp và mổ xẻ 5 đến 8 mẫu theo khung trong `DESIGN_RESEARCH_GUIDE.md` |
| Đầu ra | Bảng mổ xẻ mẫu; danh sách "nước đi" lấy được (mỗi nước đi ghi rõ từ mẫu nào, giải quyết việc gì); danh sách dấu hiệu cần tránh |
| Tiêu chí xong | Mỗi kết luận chỉ được vào một quyết định cụ thể ở giai đoạn 3. Kết luận không dẫn tới quyết định nào thì bỏ |
| Lỗi cần tránh | Chỉ nhìn màn hình đầu, một bề rộng (N2). Rút kết luận chung chung kiểu "tối giản, hiện đại". Sao chép bố cục của một mẫu |

### Giai đoạn 3. Hướng thiết kế

| | |
|---|---|
| Mục tiêu | Người dùng chọn một hướng dựa trên thứ nhìn thấy được |
| Việc làm | Viết hai hoặc ba hướng khác nhau về tư duy. Dựng mỗi hướng thành một **mẫu phong cách** chạy thật: phần đầu trang, một khối nội dung, một thẻ, một nút, với phông và nội dung thật. Tự rà, rồi trình |
| Đầu ra | Mỗi hướng một trang: tên, ý chính một câu, yếu tố nhận diện duy nhất, vai trò màu, chữ, hình ảnh, chuyển động, lý do theo việc của người dùng, điểm yếu. Kèm ảnh chụp ở 1440 và 390. Một đề xuất có lý do |
| Tiêu chí xong | Người dùng chọn hoặc ghép. Hướng được chọn ghi vào sổ quyết định kèm lý do và phạm vi |
| Lỗi cần tránh | Ba biến thể của một ý. Lý do "trông hiện đại". Gộp nhiều ý vào một hướng (N8). Đoán lần thứ ba sau hai lần bị bác |

Chi tiết: `DESIGN_DIRECTION_GUIDE.md`.

### Giai đoạn 4. Hệ thống thiết kế và kiến trúc giao diện

| | |
|---|---|
| Mục tiêu | Biến hướng đã chọn thành bộ quy tắc mà mọi màn hình dùng chung |
| Việc làm | Viết token; liệt kê thành phần kèm đủ trạng thái; quy tắc co giãn theo bề rộng; bảng nghĩa của biểu tượng và hình; cấu trúc điều hướng |
| Đầu ra | File token duy nhất; trang trưng bày thành phần chạy được; bảng "biểu tượng nào nói điều gì" |
| Tiêu chí xong | Dựng được một trang mới chỉ bằng thành phần và token có sẵn. Script soát token chạy được |
| Lỗi cần tránh | Viết token sau khi đã code xong. Thiếu trạng thái rê chuột, chọn, bàn phím (N6). Dùng lại hình cho nội dung khác nghĩa |

Chi tiết: `DESIGN_SYSTEM_GUIDE.md`.

### Giai đoạn 5. Thiết kế chi tiết và dựng

| | |
|---|---|
| Mục tiêu | Các màn hình chính hoàn chỉnh, nhất quán |
| Việc làm | Dựng theo thứ tự: màn hình khó nhất và dùng lại nhiều nhất trước (khuôn mẫu), rồi nhân rộng. Dùng nội dung thật hoặc gần thật, có độ dài thật |
| Đầu ra | Màn hình chạy được; ảnh chụp ở ba bề rộng |
| Tiêu chí xong | Qua bảng kiểm ở giai đoạn 6 |
| Lỗi cần tránh | Thêm trang trí để lấp chỗ trống (v5). Hiệu ứng đặt lên vùng có chữ (v7). Chữ mẫu ngắn đẹp hơn chữ thật |

### Giai đoạn 6. Rà chất lượng

| | |
|---|---|
| Mục tiêu | Tìm ra lỗi trước người dùng |
| Việc làm | Chụp toàn bộ, tự rà theo `UI_QUALITY_CHECKLIST.md` với vai một nhà thiết kế khó tính. Giao một agent chưa thấy quá trình làm rà độc lập. Sửa, tối đa hai vòng |
| Đầu ra | Phiếu bàn giao: điều đạt kèm ảnh, điều chưa đạt, điều chỉ người dùng kiểm được |
| Tiêu chí xong | Mọi mục bắt buộc trong bảng kiểm đạt; mục chưa đạt được nêu rõ, không giấu |
| Lỗi cần tránh | Kiểm bằng phông thay thế, bằng ảnh tĩnh, ở một bề rộng (N7). Chỉ rà phần vừa sửa (N6) |

**Khi nhận lời chê** (áp dụng ở mọi giai đoạn):
1. Nhắc lại lời chê và hỏi nếu chưa rõ chỗ nào.
2. Tìm nguyên nhân, không sửa theo nghĩa đen. "Rối" có thể là vô nghĩa, không phải là nhiều (N5).
3. Tìm mọi chỗ khác có cùng nguyên nhân và sửa cùng lúc.
4. Chạy lại toàn bộ bảng kiểm, không chỉ phần vừa sửa.
5. Hai lần liên tiếp bị bác cùng một hạng mục: dừng, hỏi lại tiêu chí bằng câu hỏi có lựa chọn, xin mẫu thật.

---

## Phần C. Co giãn theo cỡ việc

| Cỡ | Ví dụ | Làm gì | Bỏ được gì |
|---|---|---|---|
| Nhỏ | Sửa một thành phần, thêm một khối vào trang có sẵn | Đọc hệ thống hiện có, làm theo, chạy bảng kiểm phần A và D | Giai đoạn 2, 3. Không hỏi lại hướng |
| Vừa | Trang mới, tính năng mới trong sản phẩm đã có phong cách | Giai đoạn 1 rút gọn (5 dòng), xem 2–3 mẫu cho đúng loại trang, bổ sung thành phần vào hệ thống, bảng kiểm đầy đủ | Nhiều hướng: chỉ cần một, vì hướng đã có |
| Lớn | Website mới, sản phẩm mới, nhận diện mới | Đủ sáu giai đoạn, ba cổng duyệt | Không bỏ gì |

Dấu hiệu phải nâng cỡ giữa chừng: người dùng chê tổng thể chứ không chê chi tiết; hoặc cần một thành phần mà hệ thống hiện có không diễn đạt được.

Ước lượng công sức của ba giai đoạn đầu cho việc cỡ lớn: một phiên làm việc. Ở DTS, thiếu ba giai đoạn này đã tốn mười hai vòng dựng.

---

## Phần D. Năm cam kết chủ động

1. **Không vẽ khi chưa có chuẩn so bằng hình.** Người dùng không đưa thì tự tìm, trình ra, và xin xác nhận.
2. **Chạy được chưa phải là xong.** Chất lượng chức năng và chất lượng thị giác được báo cáo riêng.
3. **Luôn trả lời "hình là gì".** Không có ảnh thật thì đề xuất ngôn ngữ minh họa, không để trang chỉ có chữ và thẻ.
4. **Rà toàn bộ trước mỗi lần gửi**, kể cả khi chỉ sửa một chỗ.
5. **Nói thẳng điều chưa kiểm được** và điều tự thấy chưa đạt, không chờ người dùng phát hiện.
