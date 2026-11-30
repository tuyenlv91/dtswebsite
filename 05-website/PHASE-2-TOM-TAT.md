# Website DTS – Tóm tắt để brainstorm Phase 2 (30/11/2026)

File tự đủ ý, dùng để mang sang phiên brainstorm khác (Cowork). Chi tiết hơn ở `DE-XUAT-PHASE-2.md` và `THAM-KHAO-SES-ACIT.md`, cùng thư mục.

Đánh dấu: **[ĐÃ CHỐT]** chủ dự án đã quyết · **[ĐỀ XUẤT]** Claude đề xuất, chưa duyệt · **[MỞ]** còn phải bàn.

---

## A. Công ty

- **Tên:** Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam (DTS). Tiếng Anh: Vietnam Industrial Digital Transformation and Services Joint Stock Company.
- **Giai đoạn:** khởi nghiệp. **Chưa có sản phẩm thương mại, chưa có dự án thật** [ĐÃ CHỐT].
- **Mục tiêu website:** xây thương hiệu đủ tốt, thuyết phục khách hàng ngay từ đầu, học cách làm của doanh nghiệp thành công, lớn dần theo công ty [ĐÃ CHỐT].
- **Quy tắc nội dung:** không bịa (không số liệu, khách hàng, đối tác, chứng chỉ, ảnh giả). Chỗ chưa có nội dung thật thì để trong ngoặc vuông. Giọng văn trang trọng, chuyên môn (DEC-26).

## B. Phase 1 – những gì đã làm (website hiện tại)

**Kỹ thuật:** Nuxt 4, nội dung trong file (Nuxt Content), song ngữ Việt / Anh với địa chỉ riêng từng ngôn ngữ. Có trang quản trị Nuxt Studio để chủ dự án tự sửa nội dung; mỗi lần sửa được lưu lịch sử bằng git. Bản thử chạy tại https://dev.dts-tech.vn (máy Windows của chủ dự án, qua Cloudflare Tunnel, có lớp đăng nhập). Chưa đưa lên chạy thật.

**Sơ đồ trang hiện tại (14 trang × 2 ngôn ngữ):** Trang chủ · Giới thiệu · Giải pháp và sản phẩm (4 lĩnh vực, 13 hạng mục con; hạng mục nào bật thì có trang chi tiết) · Dự án (danh sách, trang chi tiết, thư viện ảnh) · Tài liệu · Tin tức và sự kiện (danh sách, bài viết) · Liên hệ (biểu mẫu gửi thư, bản đồ Google) · Chính sách bảo mật.

**Bốn lĩnh vực cũ (DEC-28):** Phần mềm và chuyển đổi số · Hệ thống nhúng và tự động hóa · An toàn thông tin · Giải pháp năng lượng. (Phase 2 thay bằng ba lĩnh vực mới, xem C.)

**Phong cách hình ảnh [ĐÃ CHỐT – duyệt ở góp ý 5]:**
- Màu ngả xanh lam (DEC-12): chủ đạo #1B3FA0, nền đậm #0B1B3F, xanh phụ #1668D6, xanh sáng #35C2F0, hổ phách #FFC21A; thêm xanh ngọc #2DD4BF, xanh lá #6EE7A8. Không dùng tím. Logo giữ nguyên màu gốc, đặt trên nền trắng.
- Phông Be Vietnam Pro.
- Đầu trang nền tối, phát sáng, chuyển sắc, kính mờ, lưới điểm sáng; vùng chữ nội dung nền trắng (DEC-23).
- Hình chủ đạo trang chủ: **ba tầng khối 3D** Phần cứng (bo mạch) → Phần mềm (giao diện, số liệu) → Giải pháp (nhà xưởng nối về nút trung tâm); xung sáng chạy từ dưới lên.
- Mỗi trang con có tiểu cảnh 3D riêng ở đầu trang, lưới hạt trôi, quầng sáng.
- Menu: dải nền tối kính mờ, logo trên ô trắng riêng; mục "Giải pháp" mở bảng lĩnh vực có biểu tượng; cờ Việt Nam / Anh ở nút đổi ngôn ngữ.
- Chuyển động: thẻ "nạp mạch" (nét sáng vẽ quanh viền khi rê chuột), nút "thở" (viền sáng nhịp nhẹ), dải lĩnh vực đầu trang có vệt sáng quay quanh viền; tất cả tắt khi người dùng bật chế độ giảm chuyển động.
- Các khối đặc trưng đang có: sơ đồ giám sát điện năng (Điểm đo → Gateway → Máy chủ → Người dùng), **quy trình 5 bước** (Khảo sát → Thiết kế → Triển khai → Nghiệm thu → Hỗ trợ vận hành) chạy tuần tự có mũi tên, thư viện ảnh dự án tự chuyển.

**Chất lượng:** bộ kiểm tự động khoảng 56 mục (giao diện so với bản mẫu, trợ năng, tốc độ, console sạch, biểu mẫu…); Lighthouse 28 trang: hiệu năng 91–100, trợ năng / SEO 100.

**Còn treo từ Phase 1:** toạ độ bản đồ; duyệt địa chỉ tiếng Anh; cách viết hoa tên công ty tiếng Anh (chủ dự án sẽ cung cấp); logo vector (file .ai gốc hỏng, đang dùng PNG).

## C. Phase 2 – điểm mới

### C1. Phạm vi [ĐÃ CHỐT]
Cấu trúc lại web và đổi lĩnh vực · SEO · trang chi tiết hạng mục con · đưa lên chạy thật · ba việc nội dung còn treo. Không làm Tuyển dụng. Giữ phong cách giao diện, chỉ sắp lại khối. Nội dung: Claude soạn nháp, chủ dự án duyệt.

### C2. Học từ hai website tham khảo
- **SES** (ses-tech.vn, giám sát lưới điện, gần DTS nhất): số liệu triển khai trên bản đồ ngay màn đầu; sản phẩm có tên riêng; trang sản phẩm rất đầy đủ (bài toán, sơ đồ hệ thống, phần cứng, phần mềm, thông số, tài liệu tải về); dự án ghi khách hàng, địa điểm, thời gian, quy mô. Điểm yếu: bị chèn bài rác, sót chữ mẫu.
- **ACIT** (acit.com.vn, tập đoàn 20 năm): chứng chỉ là mục riêng trên menu; công trình mang tên dự án lớn; nêu hãng đối tác; mục bảo hành – bảo trì; giới thiệu nhiều lớp. Điểm yếu: Google Dịch hàng chục ngôn ngữ, băng chuyền lặp.
- **Bài học:** web kỹ thuật B2B thuyết phục bằng **bằng chứng**. DTS chưa có bằng chứng kiểu đó → phải chứng minh năng lực theo cách khác.

### C3. Cách tạo uy tín khi chưa có dự án [ĐỀ XUẤT]
| Doanh nghiệp lâu năm dùng | DTS dùng thay |
|---|---|
| Dự án, số liệu | Hiểu sâu bài toán của khách: trang viết theo vấn đề khách gặp, số tham khảo có nguồn |
| Sản phẩm đã bán | Bản trình diễn: bảng điều khiển mẫu chạy dữ liệu mô phỏng, ghi rõ "mô phỏng" |
| Logo khách hàng | Đội ngũ thật: người sáng lập, kỹ sư chính |
| Chứng chỉ | Tiêu chuẩn làm theo, ghi "thiết kế theo…", không ghi "đạt chứng nhận" |
| Bề dày lịch sử | Bài viết kỹ thuật đều đặn (kiêm SEO) |
| Uy tín thương hiệu | Giảm rủi ro cho khách: khảo sát miễn phí, gói thí điểm nhỏ, dữ liệu và mã nguồn thuộc về khách |

Thêm: các khối Dự án, Khách hàng, Chứng chỉ, Số liệu **tự ẩn khi chưa có dữ liệu thật**, tự hiện khi nhập trên trang quản trị → website lớn dần mà không phải dựng lại.

### C4. Khách hàng ưu tiên [ĐÃ CHỐT]
1. Nhà máy sản xuất vừa và nhỏ trong khu công nghiệp.
2. Cơ sở tiêu thụ nhiều năng lượng thuộc diện **cơ sở sử dụng năng lượng trọng điểm**. Luật 77/2025/QH15 (hiệu lực 01/01/2026) bắt buộc nhóm này áp dụng mô hình quản lý năng lượng, đo đếm, kiểm toán năng lượng → nhu cầu thật, ít đối thủ viết tới (cần đối chiếu văn bản gốc trước khi đăng).

### C5. Việc DTS sẽ làm [ĐÃ CHỐT – chủ dự án nêu]
- Nghiên cứu, thiết kế giải pháp phần mềm, phần cứng cho: tự động hóa dây chuyền, quản lý hàng và kho bãi, AI, Vision, Robot, chatbot, nhà máy ảo (virtual factory), tối ưu vận hành nhà máy.
- Chuyển đổi số doanh nghiệp.
- Tự động hóa, tối ưu quản lý năng lượng.
- **Bỏ An toàn thông tin.**

### C6. Ba lĩnh vực mới [ĐỀ XUẤT]
Chia theo nơi khách gặp bài toán: xưởng và kho → quản trị văn phòng → điện năng. "Nghiên cứu, thiết kế phần cứng / phần mềm" là năng lực chung, kể ở trang Cách DTS làm việc và Về DTS.

**1. Nhà máy thông minh (Smart Factory)**
Tự động hóa dây chuyền · Robot · AI và thị giác máy (Vision) · Kho và quản lý hàng hóa · Giám sát, tối ưu vận hành · Nhà máy ảo · Thiết bị và phần mềm nhúng theo yêu cầu

**2. Chuyển đổi số doanh nghiệp (Digital Transformation)**
Tư vấn lộ trình chuyển đổi số · Phần mềm quản trị theo yêu cầu · Trợ lý AI và chatbot · Tích hợp hệ thống và báo cáo dữ liệu

**3. Năng lượng thông minh (Smart Energy)**
Giám sát và quản lý điện năng · Tự động hóa tiết kiệm năng lượng · Hỗ trợ cơ sở sử dụng năng lượng trọng điểm (đo đếm, mô hình quản lý năng lượng, số liệu phục vụ kiểm toán; **DTS không tự nhận làm kiểm toán** khi chưa có kiểm toán viên)

Câu chuyện chung: **Đo → Kết nối → Phân tích → Tối ưu**, chạy qua cả ba lĩnh vực.

### C7. Menu mới [ĐỀ XUẤT]
```
Trang chủ · Giải pháp ▾ · Cách DTS làm việc · Kiến thức · Về DTS     ☎  VI/EN  [Đặt lịch khảo sát]
```
- **Giải pháp:** bảng xổ ba cột (ba lĩnh vực, hạng mục bên dưới); trên điện thoại thành ba nhóm gập được.
- **Cách DTS làm việc** (mới): quy trình 5 bước, khảo sát miễn phí, gói thí điểm, hỗ trợ và bảo trì, cam kết dữ liệu / mã nguồn, tiêu chuẩn làm theo, năng lực nghiên cứu – thiết kế.
- **Kiến thức:** gộp Tin tức + Tài liệu.
- **Về DTS:** giới thiệu, tầm nhìn, đội ngũ; Dự án ẩn tới khi có dự án thật.
- **Nút "Đặt lịch khảo sát"** thay Liên hệ; biểu mẫu thêm loại yêu cầu, quy mô nhà máy.

So với hiện tại: 7 mục → 5 mục + 1 nút.

### C8. Trang chủ mới [ĐỀ XUẤT]
1. Câu định vị + hai nút: Đặt lịch khảo sát miễn phí · Xem bản trình diễn (giữ hình ba tầng, chuyển động)
2. "Doanh nghiệp của bạn có đang…": thẻ bài toán của khách
3. Chuỗi Đo → Kết nối → Phân tích → Tối ưu, trỏ về ba lĩnh vực
4. Bản trình diễn (bảng điều khiển mẫu, nhãn "dữ liệu mô phỏng")
5. Vì sao chọn DTS: một đầu mối phần cứng + phần mềm · bắt đầu nhỏ bằng thí điểm · dữ liệu, mã nguồn thuộc về khách · hỗ trợ tại chỗ
6. Quy trình 5 bước + gói thí điểm
7. Ba bài kiến thức mới
8. Lời mời đặt lịch khảo sát
(Khối Dự án / Khách hàng / Chứng chỉ tự chen vào khi có dữ liệu thật)

Câu chủ đề hiện tại (DEC-24): "Kiến tạo giải pháp số, tối ưu năng lượng cho công nghiệp Việt Nam." — có thể cần xem lại vì lĩnh vực đã mở rộng sang nhà máy thông minh, AI, robot.

### C9. Ảnh hưởng tới website đang có (ước lượng)
- 4 lĩnh vực → 3; bỏ trang An toàn thông tin; đổi địa chỉ lĩnh vực, chuyển hướng 301 từ địa chỉ cũ.
- 14 hạng mục con, 8 mục mới cần nội dung nháp.
- Vẽ lại hình thẻ và hình đầu trang cho Nhà máy thông minh, Chuyển đổi số; hình Năng lượng giữ.
- Trang mới: Cách DTS làm việc, Bản trình diễn, Đội ngũ, trang bài toán; mục Kiến thức.
- Menu, chân trang, trang chủ, bộ kiểm cập nhật theo.

## D. Câu hỏi còn mở để brainstorm [MỞ]
1. Duyệt ba lĩnh vực và tên gọi (Việt / Anh)? Thứ tự ưu tiên trên web: Nhà máy thông minh trước, hay Năng lượng trước (vì khớp nhóm khách cơ sở trọng điểm)?
2. Câu định vị / câu chủ đề mới cho phạm vi rộng hơn.
3. Bốn thẻ "bài toán của khách" ở trang chủ là những bài toán nào?
4. Đội ngũ: những ai được nêu tên, kinh nghiệm gì (đây là bằng chứng mạnh nhất của công ty mới)?
5. Gói thí điểm và khảo sát miễn phí: có làm không, phạm vi, thời gian, cam kết?
6. Kiểm toán năng lượng: DTS sẽ có kiểm toán viên, hay làm cùng đơn vị kiểm toán đối tác?
7. Bản trình diễn: chọn chủ đề nào (giám sát điện năng, giám sát vận hành máy, AI Vision…)?
8. Tiêu chuẩn, công nghệ muốn nêu (ISO 50001, Modbus, MQTT, OPC UA…), hãng thiết bị tương thích.
9. Ai viết bài Kiến thức, bao lâu một bài? Năm chủ đề đầu tiên.
10. Có cần hình đầu trang 3D mới cho Nhà máy thông minh, Chuyển đổi số không, hay dùng lại hình phần mềm / bo mạch hiện có?
