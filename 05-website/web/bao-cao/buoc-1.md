# Bước 1: khung dự án, thông số giao diện, phông chữ, thanh menu, chân trang, đổi ngôn ngữ

Phiên khuôn mẫu, chạy tự động ngày 23/11/2026 (DEC-34, DEC-35). Nhánh `web`, chưa commit.

## Phiếu mở phiên

**Mục tiêu.** Dựng nền dự án Nuxt mà các bước 2–6 dựng tiếp lên: bảng thông số giao diện (token), phông tự lưu, thanh menu nổi, chân trang, dải kêu gọi, đổi ngôn ngữ VI/EN, đủ địa chỉ trang theo DAC-TA mục 4, và bộ kiểm lớp 1 chạy bằng một lệnh.

**Phạm vi.**
- Nuxt 4.6.4 + TypeScript (strict), `@nuxtjs/i18n` 10.6.0 (vi mặc định không tiền tố, en dưới `/en/`, `prefix_except_default`, hreflang, canonical), dựng tĩnh bằng `nuxt generate`.
- `app/assets/css/token.css`: màu, phông, cỡ chữ, bo góc, bề rộng, khoảng cách, bóng, chuyển sắc, thời lượng chuyển động (số đo từ CSS của v9).
- Be Vietnam Pro 400/500/600/700, chỉ vietnamese + latin, woff2 lấy từ `@fontsource/be-vietnam-pro`.
- Thành phần: `ThanhMenu`, `DoiNgonNgu`, `ChanTrang`, `DaiKeuGoi`, `LogoDts`, `MuiTen`, `DauTrangTam`; trang lỗi `error.vue`.
- 11 trang tiếng Việt + 11 trang tiếng Anh chỉ có đầu trang tạm; địa chỉ chi tiết (hạng mục con, dự án, bài viết) đã khai báo, hiện trả 404.
- Bộ kiểm `npm run kiem` (thư mục `kiem/`).

**Không làm.** Nội dung trang (bước 2–5); Nuxt Content, Nuxt Studio, `@nuxt/image` (chỉ để chỗ trong `nuxt.config.ts`); đầu trang có lưới hạt, quầng sáng, hình riêng (bước 3–5); biểu mẫu; favicon; commit.

**Đầu ra.** Dự án tại `05-website/web/`; `README.md`; bộ kiểm `kiem/`; kết quả trong `bao-cao/kiem/` (ket-qua.md, ket-qua.json, lighthouse.json, ảnh đặt cạnh v9 trong `anh/`, nhật ký chứng minh bắt lỗi `chung-minh-bat-loi.txt`).

**Tiêu chí đạt kiểm được.** `npm run kiem` trả mã 0 với mọi mục 12.1 lớp 1 áp dụng được ở bước này: kiểm kiểu, dựng, liên kết nội bộ, khóa dịch, ảnh chụp 390/768/1440 so khung với v9, Lighthouse (trợ năng ≥ 90), tương phản ≥ 4,5:1, soát token, mã băm logo, giảm chuyển động. Bộ kiểm trượt khi cố ý làm sai ba chỗ khác loại.

**Câu hỏi (tự trả lời).**
1. *Địa chỉ tiếng Anh của lĩnh vực dịch hay giữ mã?* Giữ mã tiếng Việt (`/en/solutions/phan-mem`). Lý do: mô hình nội dung ở mục 5 chỉ có một trường `ma`; dịch mã cần thêm trường và ánh xạ. Bước 2 có thể thêm `ma_en` và `setI18nParams` nếu chủ dự án muốn.
2. *Dải "Bản demo..." (CSV chung-dau-trang-001) có giữ không?* Bỏ: đó là ghi chú của bản demo, không phải thành phần website. Dòng bản quyền bỏ chữ "Bản demo giao diện." (CSV chung-chan-trang-004), còn "© 2026 DTS.".
3. *Dải kêu gọi có thuộc khung chung không?* Có: v9 đặt ở 10/11 trang, trừ Liên hệ. Đặt trong layout, ẩn ở trang Liên hệ.
4. *Đặt nút VI/EN ở đâu (v9 không có)?* Bên phải nút Liên hệ trên máy tính; cạnh nút ba gạch trên điện thoại (luôn thấy, không cần mở menu). Kiểu chữ, màu, nền mục chọn lấy theo mục menu của v9.
5. *Màn hình 981–1100px chật vì thêm nút VI/EN?* Dùng điểm gãy 1100 có sẵn: thu khoảng cách mục, bỏ mũi tên của nút Liên hệ ở khoảng này.
6. *Logo: file gốc có lề trong suốt rộng, v9 cắt lề khi nhúng.* Không cắt file; dùng lề âm để khung bao đúng phần có hình (kích thước hiện ra khớp v9, đo tự động lệch ≤ 3px).
7. *Logo gốc không khớp SHA256SUMS.txt* (xem "Lỗi còn lại" mục 1). Bản trong `public/` là đúng byte có mã băm ghi trong SHA256SUMS.txt (bỏ khối caBX C2PA chèn sau, phần hình giữ nguyên).
8. *Viền focus:* v9 dùng hổ phách / xanh sáng, tương phản thấp trên nền trắng. Nền sáng dùng xanh phụ `#1668D6`, nền tối giữ hổ phách; nút giữ viền xanh sáng như v9.
9. *Tiêu đề chân trang:* v9 dùng `h4`; ở đây dùng `h2` cùng cỡ chữ để không nhảy bậc tiêu đề (trợ năng).
10. *Mở bảng lĩnh vực bằng phím:* Tab vào "Giải pháp và sản phẩm" là mở (giống `:focus-within` của v9), mũi tên xuống đi vào bảng, mũi tên lên/xuống chuyển mục, Esc đóng và trả focus. Có `aria-expanded`, `aria-controls`. Menu điện thoại: mở thì focus vào mục đầu, Esc đóng và trả focus về nút ba gạch.
11. *Địa chỉ gốc cho hreflang khi chưa có tên miền:* tạm `http://localhost:4173`, đổi bằng biến `SITE_URL` lúc dựng.
12. *Câu chữ chưa có trong CSV* (nhãn nút, liên kết bỏ qua menu, trang 404, "trang đang dựng"): Claude viết, là câu chữ giao diện, không phải thông tin công ty.

## Phiếu duyệt

### Đã làm gì

- Khởi tạo Nuxt 4.6.4, Vue 3.5, `@nuxtjs/i18n` 10.6.0, TypeScript 6, vue-tsc 3.3; phiên bản cố định trong `package.json` và `package-lock.json`.
- `token.css`: 13 màu của mục 6 cùng các màu phụ đo từ v9 (ghi lớp CSS nguồn bên cạnh), dải chuyển sắc `#1668D6 → #35C2F0 → #2DD4BF` và các biến thể, bóng, cỡ chữ, bo góc 10/14/18, bề rộng 1144px + lề 28px, thang khoảng cách, thời lượng chuyển động. Điểm gãy 640/980/1100 ghi ở đầu file (CSS không cho dùng biến trong `@media`; bộ kiểm chặn số khác).
- Phông: 8 file woff2 tự lưu, `font-display: swap`, có `unicode-range`; không gọi Google Fonts.
- Thanh menu theo v9: nổi, bo 18, bóng hai lớp, đổi bóng khi cuộn quá 40px, vạch tiến độ cuộn chuyển sắc ở đáy; mục đang chọn nền chuyển sắc nhạt, gạch chân chạy khi rê chuột; bảng bốn lĩnh vực 680px hai cột với biểu tượng lục giác (chép từ `tai-san/bieu-tuong/`), đánh dấu lĩnh vực đang xem, "Tất cả lĩnh vực"; nút Liên hệ chuyển sắc có ánh quét; điện thoại: thẻ nổi bo 16.
- Đổi ngôn ngữ giữ nguyên trang (`useSwitchLocalePath`), có `hreflang`, `lang`, tên đầy đủ cho trình đọc màn hình.
- Chân trang theo v9: vạch chuyển sắc trên đỉnh, tấm logo trắng, hai tiêu đề có hình thoi phát sáng + vạch chuyển sắc + đường kẻ, mục con có mũi tên nhỏ trượt khi rê chuột. Dải kêu gọi theo v9 (nền bốn mảng chéo, quầng sáng, vệt quét, nút hổ phách có ánh quét).
- Nút dùng chung `.nut` theo v9: nhấc 3px, vòng sáng + bóng theo màu, mũi tên trượt, lún khi bấm.
- Giảm chuyển động: một quy tắc chung tắt mọi `animation` và `transition`.
- 22 trang + trang 404 hai ngôn ngữ (có menu, chân trang). Liên kết "Bỏ qua menu".
- Bộ kiểm 15 mục (bảng dưới), máy chủ tĩnh tự viết (`kiem/may-chu-tinh.mjs`), ảnh đặt cạnh v9.

### Kết quả bộ kiểm (lần chạy cuối)

Chạy `npm run kiem` lúc 13:01:45 23/11/2026 (sau sửa vòng 2), mã thoát 0, 18/18 mục đạt (bản đầy đủ: `bao-cao/kiem/ket-qua.md`).

| Mục | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 10.4 s | vue-tsc, strict |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 15.0 s | dựng sẵn 52 địa chỉ (trang + dữ liệu) |
| Khóa dịch đủ vi và en | ĐẠT | 0.0 s | 58 khóa vi, 58 khóa en, 46 khóa tĩnh dùng trong mã |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0.0 s | 31 file nguồn, 194 mã màu đã soát sắc độ |
| Mã băm logo (SHA-256) | ĐẠT | 0.0 s | CẢNH BÁO: 01-goc/Logo_DTS.png có thêm khối caBX (C2PA) so với lúc ghi SHA256SUMS.txt; bỏ khối đó thì khớp, phần hình không đổi; public/logo-dts.png SHA-256 920c5c19c9565e6a… |
| Phông tự lưu | ĐẠT | 0.0 s | 8 file woff2 tự lưu |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT | 37.8 s | bắt cả lỗi console (mức error) trên mọi trang và trang 404; 22 trang, 578 thẻ liên kết, 22 địa chỉ khác nhau, 4 địa chỉ 404 |
| Bản dịch hiện trên trang | ĐẠT | 16.7 s |  |
| Logo trên trang | ĐẠT | 12.6 s | 1440px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 390px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 2 trang × 2 bề rộng × 2 logo; so điểm ảnh với logo gốc (toàn vùng ≤ 4, mỗi phần tư ngang ≤ 6); lưới 36 điểm chống che; soát c… |
| Ảnh chụp so với v9 (390/768/1440) | ĐẠT | 19.7 s | 390px: chênh điểm ảnh vùng logo 6.9/255; 768px: chênh điểm ảnh vùng logo 6.9/255; 1440px: chênh điểm ảnh vùng logo 6.1/255; ảnh đặt cạnh nhau: bao-cao/kiem/anh/ (đầu trang, chân trang × 390, 768, 1440px; bảng lĩnh vực 1440; menu điện thoại 390); giới hạn: chỉ … |
| Khung menu so với v9 (±4px) | ĐẠT | 5.4 s | 1440px (mới/v9): mục menu (cao) 39/39; mục Giải pháp (cao) 39/39; nút Liên hệ (cao) 45/45; bảng lĩnh vực (rộng) 680/680; bảng lĩnh vực (cao) 232/232; mục lĩnh vực (rộng) 322/322; mục lĩnh vực (cao) 72/72; "Tất cả lĩnh vực" (cao) 40/40; 390px (mới/v9): mục menu… |
| Bề rộng, tràn ngang | ĐẠT | 14.1 s | bề rộng 390, 768, 981, 1100, 1280, 1440, 1920 |
| Bàn phím | ĐẠT | 3.6 s |  |
| Tương phản và trợ năng (axe-core) | ĐẠT | 57.9 s | 427 lượt chữ đạt tương phản ≥ 4.5:1 (axe-core, WCAG 2.2 AA, cả trang); 86 chỗ axe không tự đo được (nền chuyển sắc/ảnh): đo ở mục "Tương phản đo bằng điểm ảnh" |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | 61.6 s | 1523 dòng chữ đo bằng điểm ảnh nền thật (22 trang × 2 bề rộng + bảng lĩnh vực, menu điện thoại, nút Liên hệ khi rê chuột); thấp nhất 4.75:1 — "Trang đang dựng. Nội dung sẽ có ở các bư" (390px /) |
| Giảm chuyển động | ĐẠT | 28.4 s | bình thường: 9 hoạt ảnh đang chạy, 32 phần tử có chuyển tiếp; giảm chuyển động (22 trang): 0 hoạt ảnh, 0 phần tử có chuyển tiếp |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2.3 s | 3 hoạt ảnh; dải kêu gọi dừng khi ngoài màn hình, chạy lại khi vào; mọi hoạt ảnh dừng khi thẻ ẩn, kể cả sau khi cuộn làm Vue vá lại class |
| Lighthouse (điện thoại giả lập) | ĐẠT | 19.3 s | /: hiệu năng 100, trợ năng 100, thực hành tốt 100, SEO 92; LCP 0.9 s; Total size was 1,958 KiB; /en/about: hiệu năng 99, trợ năng 100, thực hành tốt 100, SEO 92; LCP 0.9 s; Total size was 1,947 KiB; hiệu năng chưa đặt ngưỡng (DAC-TA mục 11); trợ năng ≥ 90 |

### Chứng minh bộ kiểm bắt được lỗi

Cố ý làm sai ba chỗ khác loại cùng lúc, chạy `npm run kiem` (nhật ký đầy đủ: `bao-cao/kiem/chung-minh-bat-loi.txt`):

| Lỗi cố ý | Mục bắt được |
|---|---|
| Đổi một byte gần cuối `public/logo-dts.png` | Mã băm logo: TRƯỢT (3 lỗi: lệch SHA256SUMS, lệch 01-goc, lệch bản dựng) |
| Xóa khóa `menu.duAn` trong `en.json` | Khóa dịch: TRƯỢT (en thiếu khóa; mã dùng khóa không có); Bản dịch hiện trên trang: TRƯỢT (11 trang tiếng Anh hiện chữ thô `menu.duAn`) |
| Thêm `color: #8B2FC9` (tím) vào chân trang | Soát token: TRƯỢT (mã màu ngoài token.css; màu ngả tím 276° trong CSS đã dựng); Tương phản: TRƯỢT (2,69:1 trên nền tối, 48 chỗ) |

Kết quả: 5 mục trượt, mã thoát 1. Hoàn lại ba file, chạy lại: tất cả đạt (bảng trên).

### Quyết định đã tự chọn

Xem "Câu hỏi" ở phiếu mở phiên (12 mục). Thêm:
- Chưa cài `@nuxt/content`, `@nuxt/image`: bước 2 cài cùng Nuxt Studio để chọn phiên bản tương thích một lần.
- Tiêu đề chân trang và tên lĩnh vực ở menu lấy từ `i18n/locales/*.json`; bước 2 chuyển tên lĩnh vực sang `content/linh-vuc/*.yml` (`app/utils/linh-vuc.ts` là chỗ cần thay).
- Đầu trang tạm (`DauTrangTam`) theo số đo `.phead` của v9 nhưng tĩnh, không hình; thêm một dòng "Trang đang dựng".
- Bộ kiểm so ảnh: ẩn dải "Bản demo" của v9 trước khi chụp; so khung bằng số đo DOM (cao/rộng/vị trí thanh menu ±4px; vị trí, cỡ vùng logo ±3px; màu nền, bo góc, cỡ chữ và độ đậm mục menu, tiêu đề chân trang, số cột chân trang phải bằng nhau) và so điểm ảnh vùng logo (chênh trung bình ≤ 28/255, đo được 6–7).
- Tương phản đo bằng axe-core trên mọi trang, hai bề rộng, cả lúc mở bảng lĩnh vực / menu điện thoại; áp toàn bộ luật WCAG 2.2 AA của axe, không chỉ tương phản.

### Lỗi còn lại

1. **Logo gốc lệch mã băm.** `01-goc/Logo_DTS.png` (đã có trong commit mốc) có SHA-256 `8cfcfed0…`, khác dòng ghi trong `01-goc/SHA256SUMS.txt` (`920c5c19…`). Nguyên nhân: file có thêm khối `caBX` 5 758 byte (bản kê nguồn gốc C2PA, nội dung ghi "Claude provided this file…"), chèn sau khi ghi mã băm; bỏ khối đó thì khớp đúng `920c5c19…`, phần hình không đổi. Không sửa `01-goc/` (luật 3). Website dùng bản đúng `920c5c19…`. Bộ kiểm in CẢNH BÁO, chỉ trượt nếu phần hình đổi. **Chủ dự án quyết**: thay `01-goc/Logo_DTS.png` bằng bản gốc không có khối caBX, hoặc ghi lại mã băm.
2. **Logo nặng 1,47 MB** (PNG 4201 × 2045 hiện ở cao 44px), chiếm phần lớn tổng tải ~1,9 MB mỗi trang. Lighthouse vẫn 100 điểm hiệu năng vì trang rỗng, nhưng sẽ là gánh nặng trên điện thoại. Đề xuất ở bước 6: tạo bản thu nhỏ (hoặc bản vector dựng lại từ `Logo_DTS.ai`) và ghi mã băm riêng, cần chủ dự án đồng ý vì khác file gốc.
3. **Tương phản trên nền chuyển sắc** axe không tự đo được (nút Liên hệ chuyển sắc, chữ trên đầu trang, dải kêu gọi, chân trang có lớp phủ): danh sách in trong ghi chú mục "Tương phản". Ước tính tay: chữ trắng trên nút Liên hệ khoảng 4,4–5,3:1 tùy vị trí, phần cuối dải chuyển sắc (`#17A3B8`) và trạng thái rê chuột (`#2DD4BF`) thấp hơn 4,5:1. Giữ như v9; bước 6 xem lại.
4. Lighthouse: hiệu năng 93–100 (dao động giữa các lần đo), thực hành tốt 96, SEO 92 (chưa có mô tả trang, ảnh chia sẻ, favicon — thuộc bước 2–5).
5. Chữ nghiêng của tên phụ (menu, đầu trang) là nghiêng giả do trình duyệt tạo, vì chỉ tải kiểu đứng theo yêu cầu (v9 tải thêm nghiêng 400/500 từ Google).
6. Trên điện thoại, mục "Giải pháp và sản phẩm" trong menu chưa có khoảng cách và chữ y hệt v9 (thụt lề bảng lĩnh vực hơi khác vài px); xem ảnh `bao-cao/kiem/anh/menu-dien-thoai-390.png`.
7. Bộ kiểm chạy khoảng 4 phút (axe trên 22 trang × 2 bề rộng chiếm gần 1 phút).

### Việc chủ dự án cần kiểm tay

- Mở `npm run dev`, xem thanh menu, bảng lĩnh vực, chân trang trên Chrome, Edge, Firefox, Safari, điện thoại thật; phông Be Vietnam Pro hiện đúng dấu tiếng Việt.
- So ảnh trong `bao-cao/kiem/anh/` với cảm nhận về v9.
- Duyệt bản nháp tiếng Anh (`i18n/locales/en.json`, khóa `_ghiChu`), đặc biệt tên công ty tiếng Anh.
- Quyết định về logo gốc (lỗi còn lại 1, 2) và địa chỉ tiếng Anh của lĩnh vực (câu hỏi 1).
- Điện thoại, email, địa chỉ chi tiết vẫn trong ngoặc vuông.

## Sửa sau soát vòng 1

Theo `bao-cao/buoc-1-soat-vong-1.md` (1 nặng, 5 vừa, 11 nhẹ). Bảng kết quả ở "Kết quả bộ kiểm (lần chạy cuối)" phía trên đã thay bằng lần chạy sau khi sửa.

### Mức nặng và vừa

| Mã | Đã sửa |
|---|---|
| K1 | "Logo trên trang" viết lại. Mục này đo 2 trang × 2 bề rộng × 2 logo. (1) So điểm ảnh phần có hình với chính logo gốc vẽ trên nền trắng, cùng kích thước và vị trí. Ngưỡng: toàn vùng ≤ 4/255, mỗi phần tư theo chiều ngang ≤ 6/255; lúc đúng đo được 0,0. (2) Thử lưới 36 điểm `elementFromPoint` trên phần có hình. (3) Soát `clip-path`, `mask`, `filter`, `opacity`, `visibility`, `mix-blend-mode` của ảnh và mọi tổ tiên; tổ tiên có overflow ẩn thì không được cắt vào phần có hình. Ngưỡng so với v9 hạ từ 28 xuống 12. |
| K2 | Thêm mục "Tương phản đo bằng điểm ảnh (mọi chữ)". Mục lấy khung từng dòng chữ và màu chữ, làm chữ trong suốt rồi chụp trang, lấy mẫu nền thật dưới mỗi dòng theo lưới 2px, rồi lấy bách phân vị 3. Ngưỡng 4,5:1, chữ lớn 3:1. Phạm vi: 22 trang × 2 bề rộng, thêm bảng lĩnh vực mở, menu điện thoại mở, nút Liên hệ khi rê chuột, tổng khoảng 1 375 dòng. Mục axe giữ nguyên và ghi số chỗ axe không đo được, chuyển sang mục mới. |
| K2 (nút Liên hệ) | Kết quả đo thật: lúc thường, chữ không chạm tới phần cuối dải. Bản v9 (`#17A3B8`) vẫn đạt; thấp nhất là chữ trắng trên dải, khoảng 4,8:1. Chỗ trượt là lúc rê chuột: 2,80–3,75:1 với `#1FA7D8 → #2DD4BF` của v9. **Lựa chọn:** giữ dải lam → ngọc và hiệu ứng (nhấc, vòng sáng, ánh quét), chỉ hạ độ sáng phần ngọc. Cuối dải thường `#0F7A8C` (5,0:1), phòng chữ dài hơn ở ngôn ngữ khác. Rê chuột `#1668D6 → #1373C4 → #0D7A8F` (4,9–5,3:1). Nút xanh trên điện thoại dùng cùng màu rê chuột. Ghi trong `token.css`. |
| K3 | Soát token kiểm thêm khoảng cách: `padding`, `margin`, `gap`, `top/right/bottom/left/inset`. Chỉ cho dùng biến token, 0, `auto`, %, hoặc 1–3px. Lý do cho 1–3px: đường kẻ mảnh và độ lệch tinh của gạch chân, vạch như v9. Thang `--k-*` thêm các bậc lẻ đúng số đo v9 (2, 5, 6, 7, 9, 10, 11, 13, 14, 18, 22, 26, 72px; mỗi bậc ghi lớp nguồn). Thêm `--dem-tren-dau-trang`, `--rong-bang-linh-vuc`. 52 chỗ viết thẳng đã đổi sang biến. |
| M1 | v9 dùng thuộc tính rút gọn `font:` cho `nav a` và `.btn`, nên giãn dòng về `normal`. Thêm token `--gian-dong-gon: normal` cho mục menu, nút, bảng lĩnh vực. Menu điện thoại: khoảng cách giữa mục 6px, mục "Giải pháp" là phần tử nội dòng, bảng `min-width: 300px` như v9. Số đo bằng v9 (mới/v9): mục 39/39, nút Liên hệ 45/45, bảng 232/232, mục lĩnh vực 322×72; điện thoại: mục 43/43, mục lĩnh vực 284/284, vị trí từng mục trùng v9. Thêm mục kiểm "Khung menu so với v9 (±4px)" (K7). |
| M2 | Địa chỉ lạ đi qua trang `[...duongDan].vue`, hiện `KhongTimThay` đúng ngôn ngữ và đúng `lang`, không ném lỗi nữa, nên hết lỗi `NUXT_E1005`. Các địa chỉ chi tiết chưa có nội dung cũng dùng thành phần này. Nút đổi ngôn ngữ về trang chủ ngôn ngữ kia khi không có trang tương ứng. `error.vue` tự đặt `lang`. Mục kiểm 404 xem thêm `lang`, `href` của nút đổi ngôn ngữ, và lỗi console. |
| M3 | Composable `useDungKhiAn` dùng `IntersectionObserver` và `visibilitychange`, gắn lớp `dang-dung`, làm `animation-play-state: paused`. Đã áp cho dải kêu gọi và thanh menu; bước 4 dùng lại cho lưới hạt. Mục kiểm mới "Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn": dải kêu gọi ngoài màn hình thì dừng, vào lại thì chạy. Giả lập thẻ ẩn thì mọi hoạt ảnh dừng; hoạt ảnh nằm ngoài vùng có cơ chế dừng thì báo lỗi. |

### Mức nhẹ

| Mã | Xử lý |
|---|---|
| K4 | Soát màu tím đọc thêm `hsl()` và 19 tên màu ngả tím; danh sách tên màu cấm có thêm các tên dài. |
| K5 | hreflang so đúng cặp trang, x-default là bản tiếng Việt, canonical là chính trang. |
| K6 | Kiểm `lang` của trang 404. Bắt lỗi console mức error trên mọi trang. Chỉ cho phép thông báo chính trang 404 trả mã 404. |
| K7 | Mục "Khung menu so với v9": đo chiều cao mục, nút Liên hệ, bảng lĩnh vực, mục lĩnh vực, "Tất cả lĩnh vực", mục và cả menu điện thoại. |
| K8 | Giảm chuyển động đo trên cả 22 trang; thêm mục dừng khi ẩn (M3). Phần SVG, canvas, rAF của bước 4 chưa có nên chưa đo. Bước 4 dùng `dangDung` của composable và thêm mục kiểm. |
| M4 | Tên phụ trong bảng lĩnh vực có `lang`, độ đậm 500 như v9. |
| M5 | Menu điện thoại đóng khi focus rời thanh menu. Mục "Bàn phím" có thêm phép thử Tab 25 lần. |
| M6 | Biểu tượng trang tạm `data:,`, nên trình duyệt không gọi `/favicon.ico`. Lighthouse "thực hành tốt" lên 100. |
| M7 | Nhãn và mũi tên của nút nằm trên lớp ánh quét (`z-index`), nên ánh quét không còn phủ lên chữ. |
| M8 | Không sửa ở bước 1: ghi chú chờ duyệt có trong `en.json`. Đề xuất cho bước 2: thêm trường `da_duyet` vào mô hình nội dung để bộ kiểm đếm số dòng chưa duyệt. |
| M9 | Trên điện thoại (≤ 980px) bỏ `aria-expanded`/`aria-controls` của mục "Giải pháp", vì bảng luôn hiện. |

### Chứng minh lại

Lần chạy đầy đủ, cố ý làm sai bốn chỗ cùng lúc (nhật ký `bao-cao/kiem/chung-minh-bat-loi-vong-1.txt`):

| Lỗi cố ý | Mục bắt được |
|---|---|
| `clip-path: inset(0 45% 0 0)` trên `.logo` (đúng thao tác của người soát) | Logo trên trang: TRƯỢT, 24 lỗi (clip-path; 16/36 điểm bị che; chênh 19,9–20,6/255, phần tư lớn nhất 45–47 so với ngưỡng 4/6). Ảnh chụp so với v9: TRƯỢT (19,7 so với ngưỡng 12). |
| `padding: 5px` viết thẳng trong `DoiNgonNgu.vue` | Soát token: TRƯỢT |
| Bỏ `useDungKhiAn` ở dải kêu gọi | Dừng chuyển động: TRƯỢT (ngoài màn hình và khi thẻ ẩn vẫn chạy) |
| Cuối dải nút Liên hệ về `#17A3B8` của v9 | Không mục nào trượt, và đúng là không có lỗi: chữ không chạm phần cuối dải (xem K2). |

Lần chạy đó còn trượt "Khung menu" vì menu điện thoại thấp hơn v9 12px. Đây là lỗi thật, sau đó đã sửa (M1). Chứng minh riêng cho K2 (nhật ký `bao-cao/kiem/chung-minh-tuong-phan-vong-1.txt`): đưa màu rê chuột về v9 (`#1FA7D8`, `#2DD4BF`) thì mục tương phản điểm ảnh TRƯỢT, 4 lỗi, 2,80–3,75:1. Hoàn lại mọi file rồi chạy lại toàn bộ: kết quả ở bảng trên.

### Lỗi còn lại sau vòng 1

- Mục 1, 2, 4–7 của "Lỗi còn lại" ở trên vẫn giữ. Mục 3 (tương phản nền chuyển sắc) đã đo và đã sửa. Mục 6 (menu điện thoại lệch) đã sửa. Lighthouse SEO 92 (thiếu mô tả trang). Bộ kiểm chạy khoảng 6 phút.
- Trang 404 tĩnh (`404.html`) là vỏ chạy bằng JS. Không có JS thì `/en/...` hiện trống, chưa có bản tiếng Anh dựng sẵn; ghi lại để bước 7 cấu hình máy chủ.

## Sửa sau soát vòng 2

Theo `bao-cao/buoc-1-soat-vong-2.md`: không còn lỗi nặng hay vừa, còn 5 lỗi nhẹ. Đây là vòng sửa cuối (2/2). Bảng "Kết quả bộ kiểm (lần chạy cuối)" phía trên đã thay bằng lần chạy sau khi sửa.

| Mã | Đã sửa | Bộ kiểm bắt được |
|---|---|---|
| N1 | `useDungKhiAn` không gắn lớp nữa mà gắn thuộc tính `data-dang-dung` (`toggleAttribute`), vì Vue chỉ vá `class` khi `:class` đổi. `goc.css` dừng hoạt ảnh theo `[data-dang-dung]`. Composable trả `dangDung` để bước 4 dừng `requestAnimationFrame`. | Mục "Dừng chuyển động" có thêm bước cuộn khi thẻ đang ẩn (Vue vá lớp `scr` của thanh menu). Thử lại cách cũ (`classList`): TRƯỢT, ánh quét nút Liên hệ chạy lại. |
| N2 | Dựng sẵn `/khong-tim-thay` và `/en/khong-tim-thay` qua trang bắt mọi địa chỉ. Móc `close` của Nitro chép chúng thành `404.html` và `en/404.html` (khi dựng sẵn thì không đặt mã 404, vì trình dựng coi mã lỗi là hỏng). Máy chủ thử phục vụ `en/404.html` cho địa chỉ `/en/...`. | Mục 404 đọc HTML máy chủ trả về (không JS): phải có tiêu đề đúng ngôn ngữ và đúng `lang`. |
| N3 | Đo tương phản điểm ảnh: độ mờ của phần tử và tổ tiên nhân vào alpha của màu chữ; chữ `aria-hidden` vẫn nhìn thấy thì vẫn đo. | Thử `opacity: .45` ở dòng bản quyền: TRƯỢT, 2,68:1 (axe cũng bắt). |
| N4 | Soát khoảng cách khớp tên thuộc tính nhiều đoạn (`padding-inline-start`, `margin-block-end`, `inset-inline-start`, `scroll-margin-*`, `scroll-padding-*`). | Thử `padding-inline-start: 17px`: TRƯỢT. |
| N5 | Trang không tìm thấy được nhận ra từ địa chỉ (`useLaTrang404`), không từ trạng thái do trang đặt, vì thanh menu dựng trước nội dung trang. Ở trang đó không có hreflang/canonical, và nút đổi ngôn ngữ về trang chủ ngôn ngữ kia (`/en` hoặc `/`), đúng như phiếu ghi. | Mục 404 kiểm `href` của nút đổi ngôn ngữ và không còn thẻ hreflang/canonical. Lần chạy chứng minh đã bắt được lỗi thật: cách dùng `useState` cũ cho `href` sai (`/en/khong-tim-thay`), vì Vue bản dựng không vá thuộc tính khi hydrate lệch. |

Lần chạy cố ý làm sai N1, N3, N4 cùng lúc (nhật ký `bao-cao/kiem/chung-minh-bat-loi-vong-2.txt`): trượt Soát token, Tương phản (axe và điểm ảnh), Dừng chuyển động. Lần đó còn bắt hai lỗi thật, đã sửa: lỗi kiểu trong móc `close` của `nuxt.config.ts`, và `href` nút đổi ngôn ngữ ở 404 (N5). Hoàn lại các file cố ý làm sai rồi chạy lại toàn bộ: kết quả ở bảng trên.

Thêm trong vòng này: (1) mục "Dừng chuyển động" chỉ xét hoạt ảnh chạy liên tục (CSSAnimation). Chuyển tiếp một lần do cuộn (bóng thanh menu) thì bỏ qua; trước khi sửa, chuyển tiếp này làm mục trượt nhầm. (2) Mục "Logo trên trang" có một lần trượt nhầm (6,8/255 ở 1440px), vì Chrome vẽ ảnh lớn thu nhỏ bằng bộ lọc nhanh trước. Mục giờ chụp lại tới 4 lần và lấy lần chênh ít nhất; lỗi cắt hay che vẫn chênh ở mọi lần. Ngưỡng giữ nguyên.

### Còn lại sau vòng 2 (không sửa thêm)

- Logo gốc trong `01-goc/` lệch mã băm do khối caBX: chờ chủ dự án quyết.
- Logo nặng 1,47 MB: để bước 6, cần chủ dự án đồng ý dùng bản thu nhỏ.
- Lighthouse SEO 92: chưa có mô tả trang, ảnh chia sẻ (bước 2–5).
- Chữ nghiêng là nghiêng giả, vì chỉ tải kiểu đứng.
- Tiếng Anh chờ duyệt chỉ ghi trong `en.json` (M8): đề xuất trường `da_duyet` ở bước 2.
- `404.html`, `en/404.html` theo tiền tố cần cấu hình trên máy chủ thật ở bước 7. Có thêm trang `/khong-tim-thay` (`noindex`, không có liên kết nào trỏ tới) làm nguồn dựng 404.
- Bộ kiểm chạy khoảng 6–7 phút.
- Chưa thử thẻ trình duyệt ẩn thật (chỉ giả lập), Firefox, Safari, điện thoại thật: thuộc lớp 3.

## Soát độc lập

(Phiên điều phối dán vào sau.)

## Soát độc lập (phiên điều phối ghi)

- Vòng 1 (`buoc-1-soat-vong-1.md`): 1 nặng, 5 vừa, 11 nhẹ. Đã sửa hết nặng, vừa và 10/11 nhẹ.
- Vòng 2 (`buoc-1-soat-vong-2.md`): xác minh các sửa của vòng 1 là thật; còn 5 nhẹ mới (N1–N5), đã sửa ở vòng sửa 2.
- Sau vòng sửa 2, phiên điều phối chạy lại `npm run kiem`: 18/18 đạt, mã thoát 0. Vòng sửa 2 không được soát lại (đã hết hai vòng theo DEC-34).
- Còn chờ chủ dự án: mã băm `01-goc/Logo_DTS.png` lệch `SHA256SUMS.txt` (khối C2PA chèn sau); logo PNG nặng 1,47 MB.
