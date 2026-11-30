# Đề xuất định hướng website DTS cho giai đoạn khởi nghiệp (bản bàn thảo, 30/11/2026)

Bối cảnh: DTS chưa có sản phẩm thương mại, chưa có dự án thật. Chủ dự án cần website đủ tốt, thuyết phục khách hàng, kế thừa cách làm của doanh nghiệp thành công, và lớn dần theo công ty. Tham khảo: `THAM-KHAO-SES-ACIT.md`, các trang viết về lòng tin trên website B2B, các trang giải pháp IoT năng lượng, văn bản pháp luật mới (nguồn ở cuối).

Trạng thái: **đề xuất của Claude, chưa duyệt.** Không có nội dung nào ở đây là sự thật về DTS; mọi số liệu, tên người, chứng chỉ phải do chủ dự án cung cấp.

## 1. Nguyên tắc

Web của SES, ACIT thuyết phục bằng số liệu, dự án, chứng chỉ. DTS chưa có những thứ đó, nên **chứng minh năng lực bằng cách khác, và tuyệt đối không giả**:

| Doanh nghiệp lâu năm dùng | DTS dùng thay (thật, làm được ngay) |
|---|---|
| Số liệu triển khai, dự án | **Hiểu bài toán của khách** sâu và cụ thể hơn đối thủ: trang theo bài toán, có con số tham khảo ghi nguồn |
| Sản phẩm đã bán | **Bản trình diễn**: bảng điều khiển mẫu chạy dữ liệu mô phỏng (ghi rõ "dữ liệu mô phỏng"), sơ đồ kiến trúc tham chiếu |
| Logo khách hàng | **Đội ngũ thật**: tên, ảnh, chuyên môn, kinh nghiệm của người sáng lập và kỹ sư chính |
| Chứng chỉ | **Tiêu chuẩn làm theo** (viết đúng: "thiết kế theo hướng dẫn của…", không ghi "đạt chứng nhận"): ISO 50001, IEC 62443, Modbus / MQTT / OPC UA… |
| Bề dày lịch sử | **Bài viết kỹ thuật** đều đặn (cũng là SEO): giải thích luật, hướng dẫn tự đánh giá, so sánh công nghệ |
| Uy tín thương hiệu | **Giảm rủi ro cho khách**: khảo sát miễn phí, gói thí điểm nhỏ có phạm vi rõ, dữ liệu thuộc về khách, bàn giao mã nguồn, không khóa nhà cung cấp |

Không được làm: số liệu tự đặt, logo "khách hàng" hay "đối tác" chưa ký, ảnh mạng giả làm ảnh nhà máy của DTS, lời chứng thực giả, "X năm kinh nghiệm" của công ty khi công ty mới thành lập.

## 2. Định vị: bốn lĩnh vực thành một chuỗi giá trị

Bốn lĩnh vực hiện tại chia theo ngành nghề đăng ký (DEC-28), khách đọc thấy rời nhau. Đề xuất **giữ đủ bốn năng lực nhưng kể thành một chuỗi**, đúng với hình ba tầng Phần cứng → Phần mềm → Giải pháp đã có:

```
  ĐO              KẾT NỐI           PHÂN TÍCH            BẢO VỆ
  thiết bị nhúng → gateway, truyền → phần mềm, dữ liệu → an toàn thông tin
  (Hệ thống nhúng)                   (Phần mềm, Năng lượng) (An toàn thông tin)
```

Câu định vị (nháp, chờ duyệt): *DTS làm chủ trọn chuỗi dữ liệu vận hành của nhà máy, từ cảm biến đến báo cáo, để doanh nghiệp tiết kiệm năng lượng và vận hành an toàn.*

Lợi thế nêu được một cách trung thực: một đầu mối cho cả phần cứng lẫn phần mềm (SES cũng nhấn điều này); linh hoạt, làm theo yêu cầu, giá hợp với doanh nghiệp vừa và nhỏ hơn các hãng lớn; người Việt, hỗ trợ tại chỗ.

## 3. Viết theo bài toán của khách, không theo danh mục dịch vụ

Khách không tìm "lập trình phần mềm nhúng"; khách tìm cách giải việc đang làm họ đau đầu. Đề xuất mục **Giải pháp** gồm các trang bài toán, mỗi trang dẫn tới các năng lực DTS dùng để giải:

| Trang bài toán (nháp) | Vì sao khách quan tâm |
|---|---|
| Quản lý năng lượng nhà máy | Hóa đơn điện cao, không biết điện tiêu hao ở đâu, theo ca, theo dây chuyền |
| Tuân thủ Luật sử dụng năng lượng tiết kiệm và hiệu quả (sửa đổi 2025) | Luật 77/2025/QH15, hiệu lực 01/01/2026: cơ sở sử dụng năng lượng trọng điểm **bắt buộc** áp dụng mô hình quản lý năng lượng, hệ thống đo đếm, kiểm toán năng lượng (cần đối chiếu văn bản gốc trước khi đăng) |
| Số hóa máy móc cũ, giám sát vận hành từ xa | Máy không có cổng dữ liệu, ghi sổ tay, phát hiện sự cố muộn |
| An toàn cho hệ thống điều khiển và dữ liệu | Kết nối máy vào mạng làm tăng rủi ro; Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 hiệu lực 01/01/2026 |
| Phần mềm theo nghiệp vụ riêng | Doanh nghiệp cần công cụ riêng, phần mềm đóng gói không vừa |

Khuôn mỗi trang: bài toán (vì sao đau, con số tham khảo có nguồn) → cách DTS giải (sơ đồ chuỗi Đo → Kết nối → Phân tích → Bảo vệ) → khách nhận được gì → các bước làm, thời gian ước tính → câu hỏi thường gặp → đặt lịch khảo sát.

## 4. Sơ đồ trang đề xuất (phương án chính)

```
Trang chủ · Giải pháp ▾ · Năng lực ▾ · Cách DTS làm việc · Kiến thức · Về DTS · [Đặt lịch khảo sát]   ☎   VI/EN
             │             │                                  │            └ Giới thiệu, Đội ngũ, Tầm nhìn
             │             │                                  └ Bài viết, Tài liệu tải về (gộp Tin tức + Tài liệu)
             │             └ 4 lĩnh vực hiện tại (Phần mềm, Nhúng, ATTT, Năng lượng) + hạng mục con
             └ 4–5 trang bài toán (mục 3)
```

- **Dự án**: ẩn khỏi menu cho đến khi có dự án thật đầu tiên. Khung trang đã có; thêm dự án là tự hiện (kể cả khối "Dự án" ở trang chủ).
- **Sản phẩm**: chưa tách mục riêng. Khi gateway / nền tảng giám sát có tên và bán được, thêm mục Sản phẩm (theo mẫu trang sản phẩm của SES).
- **Năng lực, chứng chỉ, khách hàng, đối tác**: các khối tự ẩn khi chưa có dữ liệu thật, tự hiện khi chủ dự án nhập trên trang quản trị. Website "lớn lên" cùng công ty mà không phải dựng lại.

## 5. Trang chủ (phác thảo thứ tự khối)

```
1. Đầu trang   Câu định vị · [Đặt lịch khảo sát miễn phí] [Xem bản trình diễn]   (giữ hình ba tầng + chuyển động hiện có)
2. Bài toán    "Doanh nghiệp của bạn có đang…"  4 thẻ → trang bài toán
3. Chuỗi giá trị  Đo → Kết nối → Phân tích → Bảo vệ, mỗi chặng trỏ về một lĩnh vực
4. Trình diễn   Ảnh / khung bảng điều khiển mẫu, nhãn "dữ liệu mô phỏng" → trang trình diễn
5. Vì sao DTS   Một đầu mối phần cứng + phần mềm · Bắt đầu nhỏ bằng thí điểm · Dữ liệu và mã nguồn thuộc về khách · Hỗ trợ tại chỗ
6. Cách làm việc  Quy trình 5 bước (giữ khối hiện có) + gói thí điểm
7. Kiến thức    3 bài mới nhất
8. Kêu gọi     Đặt lịch khảo sát · điện thoại · email
(Khối Dự án / Khách hàng / Chứng chỉ tự chen vào khi có dữ liệu thật)
```

Giữ phong cách, màu, chuyển động đã duyệt (góp ý 5); chỉ sắp lại khối và thêm khuôn mới.

## 6. Việc mới cần dựng (ước lượng sơ bộ)

- Khuôn trang **bài toán** (mới) và mục Giải pháp mới; đổi tên mục cũ thành Năng lực.
- Trang **Cách DTS làm việc**: quy trình, gói thí điểm, cam kết (bảo hành, dữ liệu, mã nguồn), tiêu chuẩn làm theo.
- Trang **Trình diễn**: bảng điều khiển mẫu bằng dữ liệu mô phỏng, chạy ngay trên web (không cần máy chủ riêng).
- Mục **Kiến thức** gộp Tin tức + Tài liệu; 3–5 bài nháp đầu tiên (Claude soạn, chủ dự án duyệt).
- Trang **Đội ngũ** (cần dữ liệu thật của chủ dự án).
- **Khối tự ẩn khi trống** cho Dự án, Khách hàng, Chứng chỉ, Đối tác, Số liệu.
- Biểu mẫu Liên hệ thêm lựa chọn "Đặt lịch khảo sát" (loại yêu cầu, quy mô nhà máy).
- Chuyển hướng (301) từ địa chỉ cũ nếu đổi đường dẫn.

## Nguồn tham khảo

- SES: https://ses-tech.vn/ ; ACIT: https://acit.com.vn/vi (xem `THAM-KHAO-SES-ACIT.md`)
- Lòng tin trên website B2B: https://www.articulatemarketing.com/blog/7-things-the-most-trusted-b2b-websites-do-differently ; https://www.lowcode.agency/blog/b2b-website-trust-signals ; https://kota.co.uk/blog/the-science-of-trust-how-tech-startups-can-win-over-skeptical-buyers ; https://www.lowcode.agency/blog/b2b-website-development-for-industrial-companies
- Trang giải pháp IoT năng lượng, mô hình thí điểm: https://lhpes.com/indiana-energy-insights-program ; https://ubidots.com/solutions/turn-energy-data-into-cost-savings-in-real-time ; https://www.iotusecase.com/en/use-cases/energy-monitoring-iot-based-energy-management-system
- Bối cảnh Việt Nam: https://vneconomy.vn/techconnect/70-du-an-iot-that-bai-khong-the-trien-khai-dien-rong-thach-thuc-cua-doanh-nghiep-viet.htm
- Luật 77/2025/QH15: https://luatvietnam.vn/cong-nghiep/luat-su-dung-nang-luong-tiet-kiem-va-hieu-qua-sua-doi-2025-so-77-2025-qh15-404895-d1.html ; https://moit.gov.vn/tin-tuc/su-dung-nang-luong-tiet-kiem-va-hieu-qua/kiem-toan-nang-luong-chia-khoa-giup-doanh-nghiep-phat-trien-ben-vung.html
- Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15: https://kpmg.com/vn/vi/home/phan-tich-chuyen-sau/2025/06/vietnam-new-personal-data-protection-law.html

---

# Cập nhật 30/11/2026: menu và lĩnh vực theo khách hàng ưu tiên

Chủ dự án chốt **khách hàng ưu tiên**: nhà máy sản xuất vừa và nhỏ trong khu công nghiệp; cơ sở tiêu thụ nhiều năng lượng thuộc diện trọng điểm theo luật. Phần dưới thay mục 2–4 ở trên (đề xuất của Claude, chờ duyệt).

## Ba lĩnh vực chính (thay bốn lĩnh vực của DEC-28)

Khách là chủ nhà máy, phòng cơ điện: họ nghĩ theo việc cần giải, không theo "hệ thống nhúng" hay "phần mềm". Gom bốn lĩnh vực cũ thành ba, xếp theo thứ tự ưu tiên; 13 hạng mục con hiện có giữ nguyên, chỉ chuyển chỗ.

| # | Lĩnh vực | Khách nhận được | Hạng mục con (đang có) |
|---|---|---|---|
| 1 | **Năng lượng** – Quản lý và tiết kiệm năng lượng | Biết điện tiêu hao ở đâu; giảm chi phí; đáp ứng nghĩa vụ của cơ sở trọng điểm | Hệ thống giám sát điện năng · Nền tảng quản lý dữ liệu điện năng · Kiểm toán năng lượng (*cần xác nhận tư cách, xem dưới*) · Đo kiểm và thực hiện giải pháp tiết kiệm |
| 2 | **Chuyển đổi số nhà máy** – Số hóa thiết bị, giám sát vận hành | Máy cũ có dữ liệu; theo dõi từ xa; phần mềm đúng nghiệp vụ | Gateway · Thiết kế và gia công thiết bị · Lập trình phần mềm nhúng · Tự động hóa điện · Phát triển phần mềm theo yêu cầu · Hiệu chỉnh và kiểm thử phần mềm |
| 3 | **An toàn thông tin công nghiệp** – Bảo vệ hệ thống điều khiển và dữ liệu | Kết nối máy móc mà không mở cửa cho rủi ro | Bảo vệ an toàn thông tin · Khắc phục sự cố an toàn thông tin |

"Hỗ trợ kỹ thuật và bảo trì" chuyển sang trang Cách DTS làm việc (là cam kết sau triển khai, áp dụng cho cả ba lĩnh vực).

Chuỗi Đo → Kết nối → Phân tích → Bảo vệ vẫn là câu chuyện chung: lĩnh vực 2 lo Đo và Kết nối, lĩnh vực 1 dùng dữ liệu để Phân tích năng lượng, lĩnh vực 3 Bảo vệ cả chuỗi.

## Menu

```
Trang chủ · Giải pháp ▾ · Cách DTS làm việc · Kiến thức · Về DTS        ☎ hotline   VI/EN   [Đặt lịch khảo sát]
             │
             ├ ★ Nghĩa vụ của cơ sở sử dụng năng lượng trọng điểm (trang bài toán nổi bật)
             ├ Năng lượng ▸ 4 hạng mục
             ├ Chuyển đổi số nhà máy ▸ 6 hạng mục
             └ An toàn thông tin công nghiệp ▸ 2 hạng mục
```

| Mục | Nội dung | So với hiện tại |
|---|---|---|
| Trang chủ | Như mục 5, bốn thẻ lĩnh vực thành ba | Sắp lại khối |
| Giải pháp | Trang tổng; trang bài toán "cơ sở trọng điểm"; 3 trang lĩnh vực; trang hạng mục con | Đổi tên từ "Giải pháp và sản phẩm"; 4 → 3 lĩnh vực; thêm trang bài toán |
| Cách DTS làm việc | Quy trình 5 bước, khảo sát miễn phí, gói thí điểm, hỗ trợ và bảo trì, cam kết dữ liệu / mã nguồn, tiêu chuẩn làm theo | Mới |
| Kiến thức | Bài viết kỹ thuật, giải thích luật, tài liệu tải về | Gộp Tin tức + Tài liệu |
| Về DTS | Giới thiệu, tầm nhìn, đội ngũ; Dự án (ẩn tới khi có) | Đổi tên từ Giới thiệu; thêm đội ngũ |
| Đặt lịch khảo sát (nút) | Trang Liên hệ, biểu mẫu thêm loại yêu cầu, quy mô nhà máy | Nút Liên hệ đổi chữ |

Năm mục chữ + một nút: gọn hơn menu hiện tại (bảy mục), hợp công ty mới chưa có nhiều nội dung.

## Cần chủ dự án xác nhận

- **Kiểm toán năng lượng:** theo Luật 77/2025/QH15 và Thông tư 53/2025/TT-BCT, kiểm toán năng lượng cho cơ sở trọng điểm do kiểm toán viên năng lượng có chứng chỉ thực hiện. DTS có (hoặc sẽ có) kiểm toán viên, hay làm cùng đơn vị kiểm toán đối tác và DTS lo đo đạc, hệ thống giám sát, giải pháp tiết kiệm? Câu chữ trên web khác hẳn giữa hai trường hợp.

---

# Cập nhật 30/11/2026 (lần 2): lĩnh vực theo việc DTS sẽ làm

Chủ dự án nêu việc DTS tập trung: (1) nghiên cứu, thiết kế giải pháp phần mềm, phần cứng cho tự động hóa dây chuyền, quản lý hàng và kho bãi, AI, Vision, Robot, chatbot, nhà máy ảo, tối ưu vận hành nhà máy; (2) chuyển đổi số doanh nghiệp; (3) tự động hóa, tối ưu quản lý năng lượng. **Bỏ An toàn thông tin.** Phần dưới thay bảng "Ba lĩnh vực chính" và menu ở lần cập nhật trước (đề xuất của Claude, chờ duyệt).

## Ba lĩnh vực

Chia theo **nơi khách gặp bài toán**: xưởng và kho → văn phòng, quản trị → điện năng. Mỗi việc chủ dự án nêu nằm đúng một chỗ; "nghiên cứu, thiết kế phần cứng, phần mềm" là năng lực dùng chung, kể ở trang Cách DTS làm việc và Về DTS, không thành lĩnh vực riêng.

### 1. Nhà máy thông minh (Smart Factory)
Tự động hóa và tối ưu những gì diễn ra trong xưởng và kho.

| Hạng mục (nháp) | Gồm | Từ hạng mục cũ |
|---|---|---|
| Tự động hóa dây chuyền | Điều khiển, tủ điện, PLC, cải tạo dây chuyền | Tự động hóa điện |
| Robot | Robot, tay máy, xe tự hành trong xưởng | mới |
| AI và thị giác máy (Vision) | Kiểm tra lỗi sản phẩm, đếm, đọc mã bằng camera | mới |
| Kho và quản lý hàng hóa | Mã vạch / RFID, phần mềm kho, theo dõi vật tư, thành phẩm | mới |
| Giám sát và tối ưu vận hành | Thu thập dữ liệu máy (gateway), hiệu suất thiết bị, dừng máy, cảnh báo | Gateway |
| Nhà máy ảo (Virtual factory) | Mô hình số của dây chuyền để mô phỏng, đào tạo, thử trước khi thay đổi | mới |
| Thiết bị và phần mềm nhúng theo yêu cầu | Thiết kế mạch, gia công thiết bị, lập trình nhúng | Thiết kế và gia công thiết bị; Lập trình phần mềm nhúng |

### 2. Chuyển đổi số doanh nghiệp (Digital Transformation)
Số hóa quản trị, quy trình, dữ liệu ngoài xưởng.

| Hạng mục (nháp) | Gồm | Từ hạng mục cũ |
|---|---|---|
| Tư vấn lộ trình chuyển đổi số | Khảo sát hiện trạng, chọn việc làm trước, ước tính chi phí | mới |
| Phần mềm quản trị theo yêu cầu | Phần mềm nghiệp vụ riêng, sửa, nâng cấp, kiểm thử phần mềm sẵn có | Phát triển phần mềm theo yêu cầu; Hiệu chỉnh và kiểm thử phần mềm |
| Trợ lý AI và chatbot | Chatbot chăm sóc khách hàng, trợ lý tra cứu tài liệu nội bộ | mới |
| Tích hợp hệ thống và báo cáo dữ liệu | Nối phần mềm sẵn có (kế toán, ERP…), bảng điều khiển, báo cáo tự động | mới |

### 3. Năng lượng thông minh (Smart Energy)
Tự động hóa, tối ưu quản lý năng lượng; đáp ứng nghĩa vụ của cơ sở trọng điểm.

| Hạng mục (nháp) | Gồm | Từ hạng mục cũ |
|---|---|---|
| Giám sát và quản lý điện năng | Điểm đo, gateway, nền tảng dữ liệu, cảnh báo, báo cáo theo ca / dây chuyền | Hệ thống giám sát điện năng; Nền tảng quản lý dữ liệu điện năng |
| Tự động hóa tiết kiệm năng lượng | Điều khiển phụ tải, khí nén, chiếu sáng, điều hòa theo số liệu đo; đo kiểm trước / sau | Đo kiểm và thực hiện giải pháp tiết kiệm |
| Hỗ trợ cơ sở sử dụng năng lượng trọng điểm | Hệ thống đo đếm, mô hình quản lý năng lượng, số liệu và báo cáo phục vụ kiểm toán | Kiểm toán năng lượng (viết lại: DTS không tự nhận làm kiểm toán khi chưa có kiểm toán viên) |

Bỏ: An toàn thông tin (2 hạng mục), Hỗ trợ kỹ thuật và bảo trì (chuyển thành cam kết ở trang Cách DTS làm việc). Địa chỉ cũ chuyển hướng 301 về trang mới gần nhất.

Câu chuyện chung (thay chuỗi có "Bảo vệ"): **Đo → Kết nối → Phân tích → Tối ưu**, chạy qua cả ba lĩnh vực.

## Menu

```
Trang chủ · Giải pháp ▾ · Cách DTS làm việc · Kiến thức · Về DTS        ☎  VI/EN  [Đặt lịch khảo sát]

Giải pháp ▾ (bảng xổ ba cột)
┌ Nhà máy thông minh ────────┬ Chuyển đổi số doanh nghiệp ─┬ Năng lượng thông minh ──────────┐
│ Tự động hóa dây chuyền     │ Tư vấn lộ trình             │ Giám sát và quản lý điện năng   │
│ Robot                      │ Phần mềm quản trị           │ Tự động hóa tiết kiệm năng lượng│
│ AI và thị giác máy         │ Trợ lý AI và chatbot        │ Hỗ trợ cơ sở trọng điểm  ★      │
│ Kho và quản lý hàng hóa    │ Tích hợp và báo cáo dữ liệu │                                 │
│ Giám sát, tối ưu vận hành  │                             │                                 │
│ Nhà máy ảo                 │                             │                                 │
│ Thiết bị, phần mềm nhúng   │                             │                                 │
└────────────────────────────┴─────────────────────────────┴─────────────────────────────────┘
```

Năm mục chữ, một nút. Liên hệ nằm ở nút "Đặt lịch khảo sát" và chân trang. Trên điện thoại, Giải pháp mở thành ba nhóm gập được.

## Hệ quả với website hiện có (để ước lượng việc)

- 4 trang lĩnh vực → 3; bỏ trang An toàn thông tin; đổi mã và địa chỉ lĩnh vực (`nha-may-thong-minh`, `chuyen-doi-so`, `nang-luong`), có chuyển hướng 301.
- 13 hạng mục → 14, trong đó 8 mới cần nội dung nháp (Claude soạn, chủ dự án duyệt).
- Hình: thẻ lĩnh vực, hình đầu trang của từng lĩnh vực cần vẽ lại cho Nhà máy thông minh và Chuyển đổi số; hình Năng lượng giữ.
- Menu, chân trang, trang chủ (ba thẻ lĩnh vực thay bốn), bộ kiểm cập nhật theo.
