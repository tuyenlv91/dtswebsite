# Bàn giao cho phiên làm website

Viết ngày 21/11/2026 từ phiên làm nhận diện và bìa. Phiên website đọc file này trước, rồi `DTS-QUYET-DINH.md` và `DTS-TRANG-THAI.md`.

## Việc cần làm

Website doanh nghiệp cho DTS. Chủ dự án muốn bắt đầu bằng một phiên trao đổi ý tưởng (brainstorm), chưa dựng ngay.

## Công ty (đã kiểm)

- Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam, gọi tắt DTS. Dòng chữ trong logo: "Industrial Digital".
- MST 0111191430, hoạt động từ 22/08/2025, trụ sở phường Dương Nội, Hà Nội.
- Công ty mới, chưa có ảnh dự án, chưa có hồ sơ năng lực, chưa có website cũ.
- Chưa biết: số điện thoại, email, tên miền, tên tiếng Anh chính thức.

## Định hướng kinh doanh (chủ dự án đã nói)

- Thứ tự ưu tiên ngành: phần mềm, lập trình nhúng, tự động hóa điện, năng lượng trong nhà máy và doanh nghiệp.
- Việc trước mắt: thiết bị gateway nối với công tơ đo đếm để lấy dữ liệu điện, quản lý dữ liệu trên web server.
- Công ty đa ngành, vừa làm sản phẩm vừa làm dịch vụ; không ngành nào quá lớn.
- Lĩnh vực trình bày thành ba nhóm: Sản phẩm và nền tảng số; Dịch vụ kỹ thuật; Giải pháp năng lượng. Không dùng chữ "tư vấn", vì công ty đã triển khai thực tế các việc về năng lượng.

## Nhận diện đã chốt

- Logo giữ nguyên, hai màu gốc: chàm `#2E3192` và nâu `#3C2415`; luôn đặt trên nền trắng. File: `03-nhan-dien/logo/dts-logo.svg` (dựng lại từ PNG) và `01-goc/`.
- Bảng màu: chủ đạo `#1B3FA0`, nền đậm `#0B1B3F`, xanh phụ `#1668D6`, xanh sáng `#35C2F0`, hổ phách `#FFC21A`. Không dùng màu ngả tím.
- Chữ: Montserrat cho tiêu đề, Fira Sans cho nội dung. Đã dùng trong bản thử hồ sơ, chủ dự án không phản đối sau khi bỏ kiểu chữ nén.
- Song ngữ Việt – Anh.
- Công nghệ website đã thống nhất từ đầu: Vue/Nuxt, vì chủ dự án quen C# và Vue.

## Gu của chủ dự án (rất quan trọng, đã trả giá bằng nhiều vòng làm lại)

- Ba bản mẫu website đầu tiên bị bác thẳng: "xấu, nhìn là biết AI làm". Chúng chỉ có chữ, đường kẻ và thẻ, không có hình; bố cục khung sẵn kiểu banner, thẻ dịch vụ, năm bước, kêu gọi liên hệ. Mã nguồn còn trong `02-khao-sat/ba-huong/` để biết cái cần tránh.
- Thích hồ sơ năng lực Mạch Việt: nhiều hình, mảng màu xanh nhiều sắc, tiêu đề đậm màu vàng, đánh số mục, song ngữ cùng trang.
- Không thích: đơn sắc, đơn giản quá mức, phông chữ khó đọc, màu tím, hình rối nhiều lớp.
- Muốn: chuyên nghiệp, hơi trừu tượng, cảm giác kỹ thuật và công nghệ tương lai, hài hòa, dễ nhìn.
- Phản hồi tốt nhất khi được xem hình thật rồi chọn, kém khi chỉ đọc mô tả. Nên đưa ít phương án, mỗi phương án một ý rõ, và tự mở xem trước khi gửi.
- Website ATS (ats.com.vn) chỉ là tham khảo về cấu trúc nội dung ngành kỹ thuật, không phải chuẩn thẩm mỹ.

## Thứ đã có, dùng lại được

- Khảo sát 10 website công nghiệp: `02-khao-sat/KHAO-SAT.md`.
- Bản thử hồ sơ năng lực 4 trang (giới thiệu, ba nhóm lĩnh vực, giải pháp giám sát điện năng): `04-mau-tai-lieu/hsnl/hsnl.pdf`. Câu chữ trong đó do Claude soạn, chưa được chủ dự án duyệt.
- Bìa hồ sơ: tạm dừng, chưa chốt. Xem `03-nhan-dien/TONG-KET-BIA.md`. Phiên website không làm bìa.

## Câu hỏi còn mở cho phiên website

1. Mục tiêu chính của website: giới thiệu năng lực, bán sản phẩm gateway và nền tảng web, hay cả hai?
2. Sản phẩm đã có tên chưa? "DTS Gateway" và "DTS Energy Monitor" là tên Claude tạm đặt.
3. Nội dung thật nào đã sẵn: mô tả sản phẩm, ảnh thiết bị, ảnh màn hình phần mềm?
4. Tên miền, nơi đặt máy chủ, ai cập nhật nội dung sau này.

## Giới hạn kỹ thuật đã gặp

- Phiên trò chuyện không cài được gói npm; dựng Nuxt nên làm bằng Claude Code trên máy.
- Thư mục `F:\DEV\DTS` chưa chạy `git init`.
