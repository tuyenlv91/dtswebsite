# Quy trình dự án DTS_Brand

Duyệt ngày 19/11/2026. Thay cho bản đề xuất 8 phiên trước đó.

## Mục tiêu

Sổ tay nhận diện thương hiệu v1.0, bộ mẫu tài liệu (Word, catalog, slide) và website song ngữ Việt – Anh cho Công ty CP Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam (DTS, MST 0111191430). Logo giữ nguyên.

## Bốn giai đoạn, bốn cổng duyệt

| Giai đoạn | Việc | Cổng duyệt |
|---|---|---|
| 1 Định hướng | Khảo sát, dựng lại logo vector, dựng 3 hướng thẩm mỹ thành trang thật, phản biện | Cổng 1: chọn hướng, xác nhận danh mục dịch vụ |
| 2 Nền tảng nhận diện | File token duy nhất, sổ tay v0.1, mẫu Word/catalog/slide; song song: sitemap và nội dung thật | Cổng 2: duyệt kỹ, đây là khuôn |
| 3 Website mẫu | Trang chủ, một trang dịch vụ, bộ thành phần, song ngữ | Cổng 3: duyệt trên bản chạy thử |
| 4 Nhân rộng và phát hành | Các trang còn lại chạy nối; dừng nếu bộ kiểm không đạt sau hai vòng sửa | Cổng 4: bấm phát hành; chốt sổ tay v1.0 |

Giữa các cổng Claude tự chạy. Mỗi giai đoạn bắt đầu ở ngữ cảnh mới và đọc `TRANG-THAI.md`, `QUYET-DINH.md` trước.

## Điểm dừng (luôn hỏi trước)

- Chọn hướng thẩm mỹ; mọi biến thể của logo.
- Nội dung giới thiệu, số liệu, tên khách hàng.
- Đưa website lên mạng; mua tên miền, font trả phí.
- Thao tác không lùi lại được.

## Bộ kiểm (lớn dần, mỗi giai đoạn chạy lại toàn bộ)

| Kiểm | Bắt lỗi gì | Có từ |
|---|---|---|
| Mã băm file logo gốc (`01-goc/SHA256SUMS.txt`) | Logo bị sửa ngoài ý muốn | GĐ1 |
| Tương phản màu WCAG AA (`kiem/kiem-tuong-phan.py`) | Chữ khó đọc | GĐ1 |
| Soát token | Màu, font, khoảng cách ngoài hệ thống | GĐ2 |
| Style trong file Word | Định dạng tay thay vì style có tên | GĐ2 |
| Số liệu một nguồn | Cùng một con số ghi hai giá trị | GĐ2 |
| Ảnh chụp ở 3 bề rộng so với bản đã duyệt | Vỡ bố cục | GĐ3 |
| Liên kết và bản dịch | Link hỏng, thiếu ngôn ngữ | GĐ3 |
| Lighthouse từ 90 | Chậm, kém truy cập, kém SEO | GĐ3 |

## Soát độc lập

Trước mỗi cổng, một agent chưa thấy quá trình làm sẽ phản biện kết quả. Tối đa hai vòng sửa; lỗi còn lại ghi nguyên trong phiếu cổng.

## Giới hạn

- Giai đoạn 3–4 cần cài gói npm, chạy bằng Claude Code trên máy.
- Màu in thực tế và cái đẹp chỉ chủ dự án phán được.
