# Báo cáo Phase 2 — lượt chạy tự động bước 2–8

Ngày 01/12/2026. Nhánh `phase-2` (chưa gộp vào `master`, chưa đẩy lên mạng). Điều phối theo `bao-cao/phase-2/DIEU-PHOI.md`:
mỗi bước một subagent dựng, một subagent soát độc lập, tối đa hai vòng sửa; điều phối viên xem bằng trình duyệt, chạy bộ kiểm, commit.
Chi tiết từng bước nằm trong phiếu `bao-cao/phase-2/buoc-1.md` … `buoc-8.md`.

## 1. Làm được gì

| Bước | Commit | Nội dung |
|---|---|---|
| 1 | `45f7a2b`, `711762e` | Bảng duyệt hình `/noi-bo/duyet-hinh`; bốn hình lĩnh vực mới (đã duyệt); thẻ lĩnh vực "Bừng sáng", bỏ viền năng lượng; máy có chuột chạy liên tục, điện thoại chạy một chu kỳ khi cuộn tới |
| 2 | `76cfa25` | Mô hình nội dung: 4 nhóm, 15 hạng mục, mã tiếng Anh riêng, trạng thái `nhap` / `da-duyet` từng ngôn ngữ; 12 dòng chuyển hướng 301; chế độ `ban-thu` / `chay-that` |
| 3 | `338825e` | Menu sáu mục và nút Liên hệ; bảng Giải pháp theo nhóm, một liên kết "AI trong công nghiệp"; chân trang mới; Điều khoản sử dụng, Sơ đồ trang; trang AI |
| 4 | `4860277` | Trang chủ bảy khối; màn hình giám sát minh họa dựng bằng mã (số liệu mô phỏng); bộ kiểm đầy đủ lần 1 |
| 5 | `5931c14` | Sản phẩm (DTS Gateway, DTS Monitor, Tài liệu, Hỗ trợ và bảo hành); Về DTS (Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác); Kiến thức ba nhóm, tám bài khung, Câu hỏi thường gặp |
| 6 | `57dcf77` | Bảng duyệt hình Đợt 3: đầu trang Giải pháp và Sản phẩm, 16 biểu tượng lục giác, sơ đồ kể chuyện theo cuộn, khuôn sơ đồ kiến trúc và bốn sơ đồ năng lượng |
| 7 | `c5bb422` | 38 công tắc ẩn hiện khối (`content/cai-dat.yml`); chạy thật xóa câu chữ chưa duyệt; `npm run san-sang`; khung SEO (robots, sitemap, canonical, hreflang, JSON-LD, ảnh chia sẻ); từ cấm trên mọi trang; sửa hiệu năng trang chủ; bộ kiểm đầy đủ lần 2 |
| 8 | `f0bf0a2` | Nội dung nháp: 4 nhóm, 15 hạng mục; toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8; tiêu đề và mô tả SEO riêng 28 trang |

Bộ kiểm đầy đủ lần 2 (sau bước 7): 77 đạt, 1 trượt, 5 tạm bỏ qua. Mục trượt ("Logo bản nhẹ", chênh 16.40 so với ngưỡng 16) là sai số
vẽ ảnh của Chrome; chạy lại ra 10.41, đã sửa bộ kiểm cho vẽ lại tối đa ba lần. Năm mục tạm bỏ qua là so ảnh với mốc giao diện Phase 2,
chờ chủ dự án duyệt mốc. Lighthouse 48 trang: hiệu năng 89–100, trợ năng / thực hành tốt / SEO 100, TBT ≤ 372 ms; bản máy chủ Node
trang chủ 91 điểm, TBT 380 ms. Bước 8 chỉ đổi nội dung và một khối giao diện nên không chạy lại cả bộ; 53 lượt chạy riêng các mục
liên quan đều đạt.

## 2. Hạn chế

- Mọi nội dung mới ở trạng thái `nhap`. Ở chế độ chạy thật, website hiện chỉ gồm các trang Phase 1 đã duyệt; các trang Phase 2
  chỉ xem được trên bản thử.
- Tiếng Anh: tiêu đề, menu, nhãn, SEO soạn nháp; nội dung dài để `[English draft pending Vietnamese approval]`.
- Hình và chuyển động bước 6 chỉ nằm trên Bảng duyệt hình, chưa vào trang thật. Trang Giải pháp vẫn dùng hình khiên tới khi duyệt.
- Màn hình giám sát "sống" chỉ ở Bảng duyệt hình Đợt 2; trang chủ dùng bản tĩnh.
- Hiệu năng trang chủ sát ngưỡng (bản máy chủ Node 91 / TBT 380 ms, ngưỡng 90 / 400 ms). Thêm khối hay hình có hoạt ảnh trên trang chủ
  cần đo lại. Chưa đo trên máy chủ thật lúc triển khai.
- Chưa đo hiệu năng sơ đồ kiến trúc và đầu trang Sản phẩm trên máy yếu (đo khi duyệt xong, trước khi vào trang thật).
- Câu hỏi thường gặp của từng hạng mục chưa soạn.

## 3. Việc chủ dự án cần duyệt

1. **Bảng duyệt hình** `/noi-bo/duyet-hinh` trên bản thử (máy tính và điện thoại):
   - Đợt 2: màn hình giám sát "sống" và công thức sinh số liệu mô phỏng (`buoc-4.md`, mục "Màn hình giám sát: công thức sinh số liệu").
   - Đợt 3: đầu trang Giải pháp và Sản phẩm, 16 biểu tượng lục giác (xem dấu tích trên biểu tượng 1.4), sơ đồ kể chuyện, sơ đồ kiến trúc
     (soát các nút suy luận cùng kỹ sư DTS).
2. **Mốc giao diện**: xem 23 ảnh ứng viên trong `kiem/moc-phase-2/ung-vien/`, đạt thì chạy `npm run nhan-moc` để bật lại năm mục so ảnh.
3. **Nội dung nháp bước 8**: đọc 19 trang giải pháp, ba bài toàn văn (soát kỹ thuật), dàn ý năm bài còn lại, SEO 28 trang. Các chỗ
   `[cần DTS xác nhận: …]` là câu hàm ý năng lực vượt cột Phạm vi (liệt kê đủ trong `buoc-8.md`, "Vòng sửa 1"), ví dụ thiết kế vỏ,
   sản xuất loạt, thiết kế cơ khí, trợ lý AI chạy trên máy chủ của doanh nghiệp.
4. **Quyết định cần chủ dự án**:
   - Hạng mục 1.4: có đưa vế "kiểm toán năng lượng là một phần của gói dịch vụ trọn gói" (cột Phạm vi) không, xét DEC-52.
   - Giữ hay bỏ tiêu đề và mô tả SEO tiếng Anh nháp của 28 trang.
   - Bài 2: cách xếp cấp theo mô hình Purdue / ISA-95 (kỹ sư DTS soát).
   - Bài 1: đối chiếu Luật 77/2025/QH15 trước khi viết toàn văn.
   - Có duyệt bản tiếng Anh trang chủ không (chưa duyệt thì chạy thật chỉ có tiếng Việt, không có nút đổi ngôn ngữ).
   - Cột mã tiếng Anh (mục 2.1 bản kế hoạch): đổi được trước khi chạy thật mà không cần chuyển hướng.
   - Giới thiệu: hai câu "tận tâm", "đối tác công nghệ tin cậy".
   - Độ mờ ảnh đầu trang ở điện thoại (0,3).
5. **Ảnh chia sẻ** `public/chia-se/` (10 ảnh): bố cục, tên nhóm.

## 4. Chặn chạy thật (chưa thuộc lượt này, mục 17)

Lệnh dựng chạy thật sẽ dừng tới khi có:
- Trang chủ khối 3: danh mục giao thức theo mục 12.2, kỹ sư DTS xác nhận phiên bản hiện hành (`content/trang/trang-chu.yml`, `nen_tang.mo_ta`).
- Trang chủ khối 4: thời hạn bảo hành (`content/cai-dat.yml`, `quy_trinh.buoc[4].ket_qua`).
- Chính sách bảo mật: toàn văn do công ty cung cấp (`content/trang/chinh-sach-bao-mat.yml`).

Mọi hạng mục đều có ô `[cần bổ sung thời hạn bảo hành]`: muốn duyệt hạng mục nào lên chạy thật thì cần thời hạn bảo hành hoặc bỏ dòng đó.
Danh sách đầy đủ: chạy `npm run san-sang` (thư mục `05-website/web`). Khi dựng chạy thật phải đặt `SITE_URL=https://<tên miền thật>`.

## 5. Cách xem trên bản thử

Bản thử dev.dts-tech.vn đang chạy bản dựng cũ (trước Phase 2). Để xem bản mới:
1. Đóng cửa sổ dev-bat đang chạy.
2. Bấm đúp `05-website/web/dev-bat.cmd` (dựng bản mới nhất với `SITE_URL=https://dev.dts-tech.vn`, mở đường hầm).
3. Xem: trang chủ `/`, Giải pháp `/giai-phap` và các trang nhóm, hạng mục; Sản phẩm `/san-pham`; Kiến thức `/kien-thuc`;
   Bảng duyệt hình `/noi-bo/duyet-hinh` (không có trong menu, chặn lập chỉ mục).

Trên bản thử, ô chờ hiện khung đứt kèm ngoặc vuông, dữ liệu mẫu có nhãn MẪU; cả hai tự ẩn ở chế độ chạy thật.

## 6. Việc tiếp theo đề xuất

- Duyệt mục 3, bổ sung mục 4, rồi gộp nhánh `phase-2` vào `master` (chưa làm; cần chủ dự án đồng ý).
- Sau khi duyệt hình bước 6: đưa hình vào trang thật, đo hiệu năng lại trang chủ và trang Giải pháp.
- Sau khi duyệt tiếng Việt: soạn tiếng Anh nội dung dài; soạn câu hỏi thường gặp từng hạng mục.
