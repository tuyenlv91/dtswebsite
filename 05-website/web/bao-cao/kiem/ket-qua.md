# Kết quả bộ kiểm lớp 1

Chạy lúc 14:31:45 23/11/2026.

| Mục | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 16.8 s | vue-tsc, strict |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 27.5 s | dựng sẵn 66 địa chỉ (trang + dữ liệu); Nuxt Content: 15 bộ sưu tập, 38 file |
| Khóa dịch đủ vi và en | ĐẠT | 0.0 s | 45 khóa vi, 45 khóa en, 41 khóa tĩnh dùng trong mã |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT | 0.2 s | 38 file, 13 bộ sưu tập: cai_dat 1, du_an 3, hang_muc 13, linh_vuc 4, tai_lieu 4, bai_viet 6, du_an_trang 1, giai_phap_trang 1, gioi_thieu 1, lien_he_trang 1, tai_lieu_trang 1, tin_tuc_trang 1, trang_chu 1; soát chặt (không cho khóa lạ) theo mo-hinh-noi-dung.mjs |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT | 0.1 s | 278 khối chữ đủ vi và en; 38/38 file còn tiếng Anh nháp chờ duyệt (en_da_duyet: false); i18n/locales/en.json: _enDaDuyet = false |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT | 0.1 s | CSV 297 dòng, 49 dòng chờ; xếp: 256 noi-dung, 1 bo, 16 i18n, 14 gop, 10 dan-xuat = 297; chạy lại scripts/nhap-csv.mjs ra đúng 38 file đang có |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT | 0.1 s | 49/49 dòng chờ còn ngoặc vuông ở cả hai ngôn ngữ; không chỗ nào khác có ngoặc vuông |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0.1 s | 32 file nguồn, 194 mã màu đã soát sắc độ |
| Mã băm logo (SHA-256) | ĐẠT | 0.0 s | CẢNH BÁO: 01-goc/Logo_DTS.png có thêm khối caBX (C2PA) so với lúc ghi SHA256SUMS.txt; bỏ khối đó thì khớp, phần hình không đổi; public/logo-dts.png SHA-256 920c5c19c9565e6a… |
| Phông tự lưu | ĐẠT | 0.1 s | 8 file woff2 tự lưu |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT | 44.4 s | bắt cả lỗi console (mức error) trên mọi trang và trang 404; 22 trang, 578 thẻ liên kết, 22 địa chỉ khác nhau, 4 địa chỉ 404 |
| Bản dịch hiện trên trang | ĐẠT | 19.8 s |  |
| Logo trên trang | ĐẠT | 16.1 s | 1440px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 390px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 2 trang × 2 bề rộng × 2 logo; so điểm ảnh với logo gốc (toàn vùng ≤ 4, mỗi phần tư ngang ≤ 6); lưới 36 điểm chống che; soát clip-path, mask, filter, opacity, overflow của ảnh và mọi tổ tiên |
| Ảnh chụp so với v9 (390/768/1440) | ĐẠT | 21.9 s | 390px: chênh điểm ảnh vùng logo 6.1/255; 768px: chênh điểm ảnh vùng logo 6.9/255; 1440px: chênh điểm ảnh vùng logo 6.1/255; ảnh đặt cạnh nhau: bao-cao/kiem/anh/ (đầu trang, chân trang × 390, 768, 1440px; bảng lĩnh vực 1440; menu điện thoại 390); giới hạn: chỉ so khung và thành phần chung (menu, logo, chân trang); v9 ẩn dải "Bản demo"; v9 không có nút VI/EN nên vị trí các mục menu lệch sang trái |
| Khung menu so với v9 (±4px) | ĐẠT | 5.9 s | 1440px (mới/v9): mục menu (cao) 39/39; mục Giải pháp (cao) 39/39; nút Liên hệ (cao) 45/45; bảng lĩnh vực (rộng) 680/680; bảng lĩnh vực (cao) 232/232; mục lĩnh vực (rộng) 322/322; mục lĩnh vực (cao) 72/72; "Tất cả lĩnh vực" (cao) 40/40; 390px (mới/v9): mục menu điện thoại (cao) 43/43; mục lĩnh vực điện thoại (rộng) 284/284; menu điện thoại (cao) 608/607 |
| Bề rộng, tràn ngang | ĐẠT | 16.3 s | bề rộng 390, 768, 981, 1100, 1280, 1440, 1920 |
| Bàn phím | ĐẠT | 4.4 s |  |
| Tương phản và trợ năng (axe-core) | ĐẠT | 63.2 s | 427 lượt chữ đạt tương phản ≥ 4.5:1 (axe-core, WCAG 2.2 AA, cả trang); 86 chỗ axe không tự đo được (nền chuyển sắc/ảnh): đo ở mục "Tương phản đo bằng điểm ảnh" |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | 68.2 s | 1523 dòng chữ đo bằng điểm ảnh nền thật (22 trang × 2 bề rộng + bảng lĩnh vực, menu điện thoại, nút Liên hệ khi rê chuột); thấp nhất 4.75:1 — "Trang đang dựng. Nội dung sẽ có ở các bư" (390px /) |
| Giảm chuyển động | ĐẠT | 33.6 s | bình thường: 9 hoạt ảnh đang chạy, 32 phần tử có chuyển tiếp; giảm chuyển động (22 trang): 0 hoạt ảnh, 0 phần tử có chuyển tiếp |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2.5 s | 3 hoạt ảnh; dải kêu gọi dừng khi ngoài màn hình, chạy lại khi vào; mọi hoạt ảnh dừng khi thẻ ẩn, kể cả sau khi cuộn làm Vue vá lại class |
| Lighthouse (điện thoại giả lập) | ĐẠT | 23.5 s | /: hiệu năng 95, trợ năng 100, thực hành tốt 100, SEO 92; LCP 1.0 s; Total size was 2,022 KiB; /en/about: hiệu năng 97, trợ năng 100, thực hành tốt 100, SEO 92; LCP 1.0 s; Total size was 2,023 KiB; hiệu năng chưa đặt ngưỡng (DAC-TA mục 11); trợ năng ≥ 90 |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 68.2 s | dựng bản máy chủ: 64 địa chỉ dựng sẵn; không khóa: /_studio có, trả 404 "chưa cấu hình đăng nhập"; có khóa thử: /_studio → GitHub OAuth (scope "user:email repo", callback /__nuxt_studio/auth/github) |
