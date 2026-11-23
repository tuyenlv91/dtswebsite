# Hướng dẫn nghiên cứu thiết kế và tìm mẫu tham khảo

| Phiên bản | 1.0 | Ngày | 23/11/2026 | Thuộc | Giai đoạn 2 trong `UI_UX_METHODOLOGY.md` |
|---|---|---|---|---|---|

Mục đích: có chuẩn so bằng hình, và hiểu vì sao chuẩn đó tốt, trước khi vẽ bất cứ thứ gì.

Quy ước: **[DTS]** là bài học có bằng chứng trong dự án; **[Nguyên tắc]** là kiến thức nghề chung.

---

## 1. Bài học từ lần khảo sát ở DTS

Bản khảo sát ngày 19/11 xem 10 website công nghiệp. Nó có thật, có nguồn, có phân mức tin cậy, nhưng ba hướng dựng từ nó vẫn bị bác. Bốn lý do **[DTS]**:

| Đã làm | Hệ quả | Lần sau |
|---|---|---|
| Xem ở một bề rộng 800px | Không thấy bố cục máy tính lẫn điện thoại | Chụp ở 1440 và 390 |
| Chỉ ghi "điều thấy trên màn hình đầu" | Không biết trang kể chuyện thế nào bên dưới | Chụp cả trang, cuộn hết |
| Ghi bề mặt: "nền tối, nút cam, chữ in hoa" | Biết nó trông ra sao, không biết vì sao nó tốt | Mổ xẻ theo khung ở mục 4 |
| Rút kết luận về sự tiết chế: "một nền, một màu nhấn" | Ba hướng đều tối giản, không hình | Mỗi mẫu phải rút ra ít nhất một nước đi về hình ảnh |

Thêm một điều: mẫu có giá trị nhất của cả dự án (hồ sơ Mạch Việt) không nằm trong khảo sát. Nó do chủ dự án đưa. **Mẫu người dùng tự chọn nặng ký hơn mọi mẫu Claude tìm.**

---

## 2. Ba loại mẫu cần có

| Loại | Trả lời câu hỏi | Số lượng | Tìm ở đâu |
|---|---|---|---|
| **Mẫu của người dùng** | Gu của người duyệt là gì | 2–3 thích, 1 không thích | Hỏi thẳng ở giai đoạn 1 |
| **Mẫu cùng ngành** | Khách hàng của họ quen thấy gì; chuẩn tối thiểu của ngành | 3–4 | Đối thủ trực tiếp, công ty đầu ngành trong và ngoài nước |
| **Mẫu ngoài ngành** | Lấy cá tính từ đâu để không giống cả ngành | 2–3 | Sản phẩm có cùng cảm giác mong muốn nhưng khác lĩnh vực |

Nếu người dùng nói "tôi chưa có ý tưởng" **[DTS]**: đừng hỏi thêm bằng lời. Tìm 6 mẫu khác hẳn nhau, chụp lại, xếp thành một trang, và hỏi "cái nào gần, cái nào xa". Người dùng phản hồi tốt khi xem hình, kém khi đọc mô tả.

Mẫu không nhất thiết là website. Ở DTS mẫu tốt nhất là một tài liệu in.

---

## 3. Nguồn tìm mẫu

Các nguồn dưới đây Claude biết sẵn; chưa mở kiểm lại trong phiên viết tài liệu này. Khi dùng, kiểm xem nguồn còn hoạt động.

| Nhóm | Nguồn | Dùng để |
|---|---|---|
| Website thật được tuyển chọn | Awwwards, Godly, Land-book, Lapa Ninja, SiteInspire | Xem trang hoàn chỉnh, lọc theo ngành và kiểu |
| Màn hình ứng dụng thật | Mobbin, Page Flows | Luồng thao tác, bảng điều khiển, biểu mẫu |
| Hệ thống thiết kế công khai | Material Design, Apple Human Interface Guidelines, Carbon (IBM), Polaris (Shopify), Atlassian Design | Cách đặt token, trạng thái thành phần |
| Kiến thức nền | Nielsen Norman Group, Laws of UX, Refactoring UI, WCAG 2.2 | Lý do đằng sau quy tắc; tiêu chí trợ năng |
| Chữ | Google Fonts, Fontshare | Phông hỗ trợ đủ dấu tiếng Việt |
| Ý tưởng hình | Dribbble, Behance | Chỉ để lấy ý về minh họa. Nhiều bài là hình trình diễn, không phải sản phẩm chạy thật |

Ưu tiên theo thứ tự: sản phẩm thật đang chạy, rồi mới đến bộ sưu tập, cuối cùng là hình trình diễn.

---

## 4. Cách mổ xẻ một mẫu

### 4.1. Thu thập (Claude Code làm được)

Với mỗi mẫu, dùng trình duyệt tự động (Playwright) để:
1. Chụp cả trang ở 1440 và 390.
2. Chụp riêng màn hình đầu, một khối nội dung giữa trang, chân trang.
3. Lấy số đo thật bằng script: phông và cỡ của tiêu đề lớn, tiêu đề mục, chữ nội dung; bề rộng nội dung; khoảng cách dọc giữa các khối; bảng màu đang dùng.
4. Rê chuột vào nút và thẻ, chụp lại trạng thái.

Chỉ đọc mã nguồn hoặc nội dung chữ của trang là không đủ. Phải nhìn ảnh.

### 4.2. Khung mổ xẻ

Mỗi mẫu trả lời tám câu, mỗi câu một dòng:

| # | Câu hỏi | Ví dụ câu trả lời đạt | Ví dụ câu trả lời không đạt |
|---|---|---|---|
| 1 | Trong 5 giây đầu, tôi hiểu công ty này làm gì nhờ đâu? | "Hình nhà máy cắt lớp có chú thích số liệu" | "Giao diện rõ ràng" |
| 2 | **Hình ảnh là gì?** Ảnh chụp, minh họa, sơ đồ, dữ liệu, hay chỉ chữ? | "Minh họa khối 3D tự vẽ, cùng một góc nhìn ở mọi trang" | "Có hình đẹp" |
| 3 | Yếu tố nào chỉ riêng trang này có? | "Bộ đếm số liệu chạy thật với nhãn chữ mono" | "Phong cách hiện đại" |
| 4 | Thứ tự mắt đi trên màn hình đầu? | "Tiêu đề, hình, nút vàng, rồi hàng logo" | "Bố cục cân đối" |
| 5 | Chữ: mấy cỡ, tỉ lệ giữa tiêu đề lớn và nội dung? | "Ba cỡ: 64, 28, 17; tỉ lệ khoảng 3,8" | "Chữ to rõ" |
| 6 | Màu: nền gì, mấy màu nhấn, màu nhấn dùng ở đâu? | "Nền chàm tối; cam chỉ dùng cho nút chính" | "Màu hài hòa" |
| 7 | Nhịp trang: các khối khác nhau thế nào để không đều đều? | "Xen kẽ nền tối và sáng; khối 3 phá lưới bằng hình tràn lề" | "Bố cục đa dạng" |
| 8 | Chuyển động: có gì, phục vụ gì? | "Gói tin chạy trên sơ đồ để chỉ chiều dữ liệu" | "Hiệu ứng mượt" |

Câu 2 và câu 3 quan trọng nhất. Ở DTS, thiếu câu 2 dẫn tới ba hướng không có hình **[DTS]**.

### 4.3. Rút nước đi

Từ bảng mổ xẻ, viết danh sách **nước đi**: mỗi nước đi là một kỹ thuật cụ thể có thể mang sang, kèm lý do.

Mẫu ghi (ví dụ minh họa, dựa trên mẫu hình số 2 của bản khảo sát DTS):

```
Nước đi: lấy dữ liệu làm hình ảnh chính (bộ đếm, sơ đồ có số liệu)
Từ: Tulip, Cognite
Giải quyết việc gì: công ty chưa có ảnh dự án thật nhưng cần trông có thực lực kỹ thuật
Dùng cho: phần đầu trang chủ, sơ đồ giải pháp
Không dùng cho: trang Giới thiệu (cần con người)
```

Một kết luận không viết được thành mẫu trên thì là nhận xét, chưa phải nước đi. "Một nền, một màu nhấn" **[DTS]** là nhận xét.

### 4.4. Ghi dấu hiệu cần tránh

Song song, ghi lại thứ làm một mẫu trông rẻ hoặc trông giống mọi trang khác. Danh sách khởi đầu ở `UI_QUALITY_CHECKLIST.md` mục E.

---

## 5. Tiêu chí chọn mẫu

Giữ một mẫu khi nó đạt ít nhất hai trong bốn điều:
- Cùng loại người xem với sản phẩm đang làm.
- Có cảm giác người dùng mô tả (đối chiếu ba tính từ ở giai đoạn 1).
- Giải quyết cùng một ràng buộc (ví dụ: không có ảnh thật, nội dung song ngữ, nhiều số liệu).
- Là sản phẩm thật đang chạy, không phải hình trình diễn.

Loại một mẫu khi: chỉ đẹp ở màn hình đầu; đẹp nhờ ảnh chụp đắt tiền mà dự án không có; hoặc người dùng đã nói không thích kiểu đó.

---

## 6. Từ nghiên cứu sang quyết định

Mỗi quyết định ở giai đoạn 3 phải chỉ ngược về được một trong ba thứ: mẫu của người dùng, một nước đi đã rút, hoặc một ràng buộc ở giai đoạn 1.

| Quyết định ở DTS | Căn cứ |
|---|---|
| Mảng hình học nhiều sắc xanh, tiêu đề vàng | Mẫu của người dùng (Mạch Việt) |
| Thanh menu nổi nền trắng | Ràng buộc logo luôn trên nền trắng; yêu cầu menu hiện đại hơn (DEC-29) |
| Hình ba tầng khối 3D thay cho ảnh | Ràng buộc: công ty mới, chưa có ảnh thật; thông điệp: làm cả phần cứng, phần mềm, giải pháp |
| Không dùng đường nhấp nhô cho năng lượng | Lời người dùng: "hơi nhạy cảm" |

Quyết định không có căn cứ thì ghi rõ "lựa chọn của Claude, chưa có căn cứ" để người dùng biết chỗ nào cần xem kỹ.

---

## 7. Không sao chép

- Lấy nước đi, không lấy bố cục. Hai nước đi từ hai mẫu khác nhau ghép lại sẽ ra thứ thứ ba.
- Không dùng lại hình, biểu tượng, câu chữ, tên riêng của mẫu.
- Mỗi hướng thiết kế có một yếu tố nhận diện tự nghĩ ra từ chính sản phẩm (ở DTS: ba tầng năng lực của công ty).

---

## 8. Co giãn

| Cỡ việc | Nghiên cứu |
|---|---|
| Nhỏ | Không tìm mẫu ngoài. Mẫu là chính các màn hình hiện có của sản phẩm |
| Vừa | 2–3 mẫu cho đúng loại trang đang làm (ví dụ trang giá, trang danh sách), mổ xẻ câu 2, 4, 7 |
| Lớn | Đủ ba loại mẫu, 6–10 mẫu, mổ xẻ đủ tám câu |

Đầu ra của giai đoạn này gói trong một trang: bảng mổ xẻ, 5–8 nước đi, danh sách tránh. Dài hơn một trang thì người dùng không đọc.
