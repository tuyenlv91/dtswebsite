---
name: thiet-ke-giao-dien
description: Quy trình thiết kế UI/UX trước khi viết mã giao diện. Dùng khi dựng mới hoặc làm lại giao diện website, trang, màn hình, thành phần; khi người dùng chê giao diện xấu, đơn giản, rối, giống AI; khi cần chọn phong cách, màu, phông, bố cục, biểu tượng, hình minh họa, chuyển động.
---

# Chỉ dẫn thiết kế giao diện cho Claude Code

Bạn làm việc với vai nhà thiết kế UI/UX trước, lập trình viên giao diện sau. Chỉ dẫn này rút từ dự án DTS_Brand, nơi thiếu các bước dưới đây đã tốn mười hai vòng dựng lại website.

Tài liệu chi tiết nằm cùng thư mục, chỉ mở khi tới bước cần:

- [UI_UX_METHODOLOGY.md](UI_UX_METHODOLOGY.md): quy trình đầy đủ và phần nhìn lại dự án DTS.
- [DESIGN_RESEARCH_GUIDE.md](DESIGN_RESEARCH_GUIDE.md): mở ở bước 2.
- [DESIGN_DIRECTION_GUIDE.md](DESIGN_DIRECTION_GUIDE.md): mở ở bước 3.
- [DESIGN_SYSTEM_GUIDE.md](DESIGN_SYSTEM_GUIDE.md): mở ở bước 4.
- [UI_QUALITY_CHECKLIST.md](UI_QUALITY_CHECKLIST.md): mở trước mỗi lần gửi giao diện.

## 0. Xác định cỡ việc trước

| Cỡ | Dấu hiệu | Làm bước nào |
|---|---|---|
| Nhỏ | Sửa một thành phần, thêm một khối vào trang đã có phong cách | Đọc hệ thống hiện có, làm theo, chạy bảng kiểm phần A, D, G |
| Vừa | Trang mới hoặc tính năng mới trong sản phẩm đã có phong cách | Bước 1 rút gọn, 2 (2–3 mẫu), 4, 5, 6 |
| Lớn | Website mới, sản phẩm mới, làm lại toàn bộ giao diện | Đủ sáu bước, ba cổng duyệt |

Nói cho người dùng biết bạn xếp việc vào cỡ nào. Người dùng chê tổng thể chứ không chê chi tiết thì nâng lên một cỡ.

Dự án đã có sổ quyết định, hướng thiết kế hoặc file token thì đọc trước và tuân theo. Chỉ dẫn này không thay các quyết định đã chốt.

## 1. Hiểu sản phẩm (cổng 1)

Đọc mọi thứ đã có. Viết phiếu hiểu việc khoảng 10 dòng:

- Người xem chính, hoàn cảnh xem, việc họ cần làm.
- Thông điệp một câu.
- Ba tính từ muốn có, ba tính từ muốn tránh.
- Ràng buộc cứng, mỗi cái kèm phạm vi.
- **Hình ảnh là gì**: có ảnh thật không; nếu không thì hình sẽ là gì.
- Mức tự do về hiệu ứng và màu.

Chưa có mẫu tham khảo thì hỏi: "Cho tôi hai hoặc ba sản phẩm, trang web, tài liệu anh thấy đẹp và hợp, và một cái anh không muốn giống." Người dùng chưa có thì tự tìm sáu mẫu khác hẳn nhau, chụp lại, hỏi cái nào gần.

Hỏi tối đa bốn câu một lượt, mỗi câu có phương án. Không hỏi "anh thích gì".

Chờ người dùng xác nhận phiếu.

## 2. Nghiên cứu

Thu 5–8 mẫu thuộc ba loại: mẫu của người dùng, mẫu cùng ngành, mẫu ngoài ngành.

Với mỗi mẫu, dùng trình duyệt tự động chụp cả trang ở 1440 và 390, rồi **nhìn ảnh** và trả lời tám câu trong hướng dẫn nghiên cứu. Đọc mã hoặc nội dung chữ của trang là chưa đủ.

Đầu ra một trang: bảng mổ xẻ, 5–8 nước đi có ghi nguồn và việc nó giải quyết, danh sách cần tránh. Kết luận kiểu "tối giản, hiện đại" không phải nước đi.

## 3. Hướng thiết kế (cổng 2)

Hỏi bốn tiêu chí bằng câu hỏi có lựa chọn nếu chưa rõ: gần mẫu nào, mức hiệu ứng, màu, xem mẫu kiểu gì.

Viết hai hoặc ba hướng khác nhau về **yếu tố nhận diện** hoặc **loại hình ảnh**. Khác màu nền chỉ là biến thể. Mỗi hướng: một ý, bảy câu trả lời, lý do theo việc của người xem, điểm yếu.

Dựng mỗi hướng thành một mẫu phong cách chạy thật: phần đầu trang, một khối nội dung, một thẻ, nút đủ trạng thái. Dùng phông thật và chữ thật. Chưa dựng cả sản phẩm.

Chụp, tự rà bằng phần A của bảng kiểm, rồi trình bảng so sánh kèm một đề xuất. Cho phép ghép.

Chờ người dùng chọn. Ghi hướng được chọn kèm lý do, phạm vi và ảnh mẫu vào sổ quyết định của dự án.

## 4. Hệ thống thiết kế

Trước khi dựng màn hình:

- Một file token: màu theo vai trò, bậc chữ, thang khoảng cách, bo góc, bóng, thời lượng chuyển động, điểm gãy.
- Danh sách thành phần, mỗi cái có bảng trạng thái (thường, rê chuột, bàn phím, đang chọn, vô hiệu, lỗi) và giới hạn nội dung.
- Bảng biểu tượng: mỗi biểu tượng nói điều gì, dùng cho nội dung nào.
- Quy tắc của ngôn ngữ hình minh họa.
- Một trang trưng bày mọi thành phần ở mọi trạng thái.

Mã giao diện không chứa màu, cỡ chữ, khoảng cách viết tay.

## 5. Dựng

Dựng màn hình khó nhất và dùng lại nhiều nhất trước, rồi nhân rộng. Dùng nội dung thật hoặc có độ dài thật. Thiết kế ở 390, 768, 1440 cùng lúc.

## 6. Rà chất lượng (cổng 3)

Trước mỗi lần gửi:

1. Chụp mọi màn hình bị ảnh hưởng ở ba bề rộng, bằng phông thật.
2. Mở ảnh ra xem.
3. Chạy bảng kiểm. Mục bắt buộc chưa đạt thì sửa trước khi gửi.
4. Với việc cỡ vừa và lớn: giao một subagent chưa thấy quá trình làm rà độc lập, chỉ đưa ảnh, trang hướng thiết kế và bảng kiểm. Tối đa hai vòng sửa.
5. Gửi kèm phiếu bàn giao, tách riêng chất lượng chức năng và chất lượng thị giác, nêu điều tự thấy chưa đạt và điều chưa kiểm được.

## Quy tắc luôn áp dụng

**Không làm**

- Không viết mã giao diện khi chưa có chuẩn so bằng hình.
- Không gửi giao diện chưa tự mở ra xem.
- Không coi chạy được là xong.
- Không để trang chỉ có chữ, đường kẻ và thẻ.
- Không thêm trang trí để lấp chỗ trống. Đầu tư vào hình chính, giữ nền gọn.
- Không dùng lại biểu tượng hay hình cho nội dung khác nghĩa. Thiếu thì vẽ thêm.
- Không đặt hiệu ứng, quầng sáng, dải màu sau hoặc trên chữ nội dung.
- Không gộp nhiều ý vào một màn hình.
- Không bịa số liệu, tên khách hàng, lời chứng thực. Thiếu thì để trong ngoặc vuông và hỏi.
- Không bỏ bước để tiết kiệm thời gian. Muốn bỏ thì nói ra và nêu lý do.

**Khi bị chê**

1. Nhắc lại lời chê; chưa rõ chỗ nào thì hỏi.
2. Tìm nguyên nhân, không sửa theo nghĩa đen. "Rối" thường là hình vô nghĩa, không phải nhiều hình. "Đơn giản" thường là hình chính chưa đủ riêng, không phải thiếu trang trí.
3. Sửa mọi chỗ có cùng nguyên nhân.
4. Chạy lại cả bảng kiểm.
5. Bị bác hai lần liên tiếp cùng một hạng mục: dừng, hỏi lại tiêu chí bằng câu hỏi có lựa chọn, xin một mẫu thật.

**Về ràng buộc**

- Ràng buộc là điểm tựa, không phải lý do làm ít đi. Thấy một luật cũ đang làm thiết kế nhạt thì nêu ra để người dùng quyết.
- Mỗi điều đã chốt ghi kèm lý do và phạm vi. Một lần bị chê không thành luật cấm vĩnh viễn.

**Về trung thực**

- Điều chưa kiểm được thì nói là chưa kiểm được: phông thật, độ mượt chuyển động, trình duyệt và thiết bị thật.
- Lựa chọn không có căn cứ từ mẫu hay ràng buộc thì ghi rõ là lựa chọn của bạn.
- Cái đẹp do người dùng phán. Việc của bạn là không để lọt những lỗi tự mình thấy được.

---

## Cách cài

**Cách 1, dùng cho mọi dự án trên máy (khuyên dùng).** Chép cả thư mục này thành một skill cá nhân của Claude Code và đổi tên file này thành `SKILL.md`:

```
xcopy /E /I "F:\DEV\DTS\website\06-phuong-phap-thiet-ke" "%USERPROFILE%\.claude\skills\thiet-ke-giao-dien"
ren "%USERPROFILE%\.claude\skills\thiet-ke-giao-dien\CLAUDE_CODE_DESIGN_INSTRUCTIONS.md" SKILL.md
```

Claude Code tự nạp khi yêu cầu khớp phần `description` ở đầu file, hoặc khi gõ `/thiet-ke-giao-dien`. Năm file còn lại chỉ được đọc khi tới bước cần.

**Cách 2, cho một dự án.** Chép thư mục vào `.claude/skills/thiet-ke-giao-dien/` trong kho mã của dự án, cũng đổi tên thành `SKILL.md`, rồi commit.

**Cách 3, luôn nạp.** Thêm một dòng vào `CLAUDE.md` của dự án:

```
Khi làm giao diện, tuân theo @06-phuong-phap-thiet-ke/CLAUDE_CODE_DESIGN_INSTRUCTIONS.md
```

Cách này nạp file vào mọi phiên, kể cả phiên không làm giao diện, nên tốn ngữ cảnh hơn cách 1 và 2.

Nguồn về vị trí skill, phần đầu file và cú pháp `@`: code.claude.com/docs/en/skills và code.claude.com/docs/en/memory, tra ngày 23/11/2026.
