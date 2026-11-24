# Bước 6: tốc độ, trợ năng, trình duyệt; đối chiếu với v9

Chạy tự động ngày 24/11/2026 (DEC-34, DEC-35). Nhánh `web`, chưa commit.

## Phiếu mở phiên

**Mục tiêu.** DAC-TA mục 12 bước 6 và mục 11: rà tốc độ (Lighthouse điện thoại giả lập mọi trang vi/en, đặt ngưỡng sau lần đo đầu; logo nhẹ; phông), biểu tượng trang tạm, trợ năng (bàn phím, cấu trúc, phóng to, tăng tương phản, màu cưỡng bức), Firefox và WebKit, đối chiếu với v9 ở đủ năm bề rộng 390/768/1280/1440/1920; ảnh đối chiếu cho báo cáo tổng; sửa lỗi còn lại của bước 1–5 sửa được; rút ngắn bộ kiểm nếu không phải bỏ mục.

**Phạm vi.** `app/components/LogoDts.vue`, `ThanhMenu.vue`, `TheDuAn.vue`, `TheTin.vue`, `TheLinhVuc.vue`; `app/pages/du-an/index.vue`, `tin-tuc/index.vue`; `app/assets/css/phong-chu.css`, `goc.css`, `token.css`; `nuxt.config.ts` (biểu tượng trang); `public/logo/`, `public/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`; `scripts/tao-logo-nhe.mjs`; bộ kiểm (`kiem/kiem-buoc-6.mjs` mới, `kiem/tao-anh-doi-chieu.mjs` mới, sửa `chay-kiem.mjs`, `cau-hinh.mjs`, `kiem-trang.mjs`, `kiem-linh-vuc.mjs`, `kiem-buoc-5.mjs`, `may-chu-tinh.mjs`); `package.json` (`sharp` 0.34.5 cố định, hai lệnh `tao-logo`, `anh-doi-chieu`); `README.md`.

**Không làm.** Sửa `01-goc/`, `05-website/demo/`, `tai-san/`, `00-so/`; vẽ biểu tượng mới; dịch chữ trong hình SVG; đổi màu, bố cục ngoài v9; Safari thật, điện thoại thật (cần người); bước 7 (tên miền, máy chủ); commit.

**Đầu ra.** Các file trên; `bao-cao/anh-doi-chieu/` (25 ảnh + `README.md`); `bao-cao/kiem/chung-minh-bat-loi-buoc-6.txt`; `bao-cao/lighthouse-nen-buoc-6.json` (số nền), `lighthouse-moi-trang.json` (số sau); phiếu này.

**Tiêu chí đạt kiểm được.** `npm run kiem` mã 0, mọi mục cũ đạt (các mục so khung với v9 chạy ở năm bề rộng), mười mục mới đạt (riêng Firefox: BỎ QUA có lý do, xem dưới); mỗi mục mới trượt khi cố ý làm sai; Lighthouse mọi trang có ngưỡng; tổng tải mỗi trang giảm từ ~2,2 MB xuống dưới 0,6 MB; logo hiển thị không khác bản gốc ở 1x/2x/3x (đo điểm ảnh); mã băm logo gốc giữ nguyên.

**Câu hỏi (tự trả lời).**
1. *Bản logo nhẹ làm thế nào để "nguyên vẹn"?* **Chọn** thu nhỏ CẢ file gốc (giữ cả lề trong suốt, nên CSS lề âm cũ giữ nguyên), tỉ lệ 4201:2045, bộ lọc lanczos3 của `sharp`; xuất PNG RGBA và WebP **không mất dữ liệu** (không có sai số nén màu). Bốn bề rộng 112/224/336/448 đủ cho 1x/2x/3x ở menu (hiện rộng 106px) và chân trang (131px), chọn qua `<picture>` + `srcset`/`sizes`. Không làm AVIF: AVIF không mất dữ liệu nặng hơn WebP ở cỡ này; AVIF có mất dữ liệu thì đổi màu. File gốc `public/logo-dts.png` giữ nguyên, mục "Mã băm logo" giữ nguyên.
2. *Ngưỡng "nhìn không khác"?* Chrome thu nhỏ file 4201px và file ~224px khác nhau chút ít (độ nét các sọc chữ DTS): đo được 3–6/255 ở 1x, 2–4/255 ở 2x/3x, bất kể bộ lọc (thử lanczos3, mitchell, cubic, linear: như nhau); ảnh phóng to 4 lần không thấy khác. Logo bị cắt 1/4 cho trên 45/255. **Chọn** ngưỡng trên trang 7/255 (dải dọc 9/255); ở mức file so với gốc thu cùng cỡ ≤ 1/255.
3. *Mục "Logo trên trang" (bước 1) so với file gốc nay chênh ~5/255 (ngưỡng cũ 4).* Mục này để bắt logo bị cắt / che / phủ màu trên trang. **Chọn** cho nó so với chính file logo trang đang dùng (bản nhẹ) vẽ cùng chỗ, giữ nguyên ngưỡng 4/6; độ giống bản nhẹ – file gốc do mục mới kiểm. Kiểm "đúng file" đổi từ `/logo-dts.png` sang "là bản nhẹ `public/logo/…`, đúng tỉ lệ".
4. *Biểu tượng trang lấy phần nào của logo?* Logo không có phần biểu tượng tách riêng (chữ DTS kẻ sọc và "Industrial Digital" là một khối). **Chọn** theo đúng chỉ dẫn "chỉ thu nhỏ": thu nhỏ phần có hình của logo (bỏ lề trong suốt, không cắt phần nào có hình), đặt giữa ô vuông nền trắng (DEC-01). Ở 16px chỉ còn thấy các sọc xanh — **bản tạm chờ chủ dự án duyệt** (phương án khác: chỉ khối chữ DTS, hoặc biểu tượng vẽ riêng từ `Logo_DTS.ai`).
5. *Nghiêng giả: nạp nghiêng thật hay bỏ nghiêng?* v9 nạp nghiêng 400 và 500 từ Google Fonts (`ital,wght@…;1,400;1,500`) và dùng nghiêng cho tên phụ. **Chọn** nạp nghiêng thật 400/500 (vietnamese + latin, từ `@fontsource`, `unicode-range` nên chỉ tải khi có chữ nghiêng) và đặt `font-synthesis: none` cho body. Các độ đậm 400–700 đứng đều có chữ dùng (mục mới xác nhận), không bớt được.
6. *Bẫy focus trong menu điện thoại.* Menu mở là thẻ nổi che gần hết màn hình. **Chọn** giữ focus trong thanh menu khi mở (Tab ở nút menu quay về logo, Shift+Tab ngược lại), Esc đóng và trả focus như trước. Không đặt `aria-modal` (vẫn là điều hướng, không phải hộp thoại).
7. *Thứ tự tiêu đề ở trang Dự án và Tin tức.* Lighthouse báo `heading-order` (h1 → h3 tên thẻ). **Chọn** tên thẻ ở hai trang danh sách là h2 (thuộc tính `capTieuDe`), trang chủ giữ h3 (dưới h2 của khối). Kiểu chữ không đổi.
8. *Viền focus của thẻ lĩnh vực.* Thẻ chỉ nhấc lên và hiện vạch đáy khi focus (như rê chuột), không có viền; ở chế độ màu cưỡng bức mất hết. **Chọn** thêm viền focus 3px như mọi phần tử khác, chỉ khi dùng bàn phím (`:focus-visible`).
9. *`prefers-contrast: more` làm gì?* **Chọn** không thêm màu mới: chữ phụ / ghi chú / ngày trên nền sáng dùng màu chữ chính, chữ nhạt trên nền tối dùng trắng, xanh phụ và các điểm dải nút về xanh chủ đạo, hổ phách dùng hổ phách sáng (màu rê chuột của v9), chữ báo lỗi dùng màu chữ chính; viền đậm hơn. Mục kiểm đo bằng điểm ảnh, ngưỡng 7:1 (WCAG 1.4.6, AAA).
10. *Chế độ màu cưỡng bức.* **Chọn** để trình duyệt thay màu hệ thống, trừ: tấm nền logo giữ trắng (DEC-01), hình minh họa vẽ cho nền tối (ba tầng, đầu trang, sơ đồ, thẻ lĩnh vực) giữ màu gốc trên nền tối của nó (nếu không nhãn chữ trong hình mất), viền focus màu `Highlight`.
11. *Ngưỡng Lighthouse.* (Vòng sửa 1 đổi cách đo và ngưỡng LCP: xem mục "Vòng sửa 1" cuối phiếu.) Lần đo đầu (số nền) ghi dưới. **Chọn** sau khi sửa: hiệu năng ≥ 90, trợ năng 100, thực hành tốt 100, SEO 100, LCP ≤ 3,5 s, TBT ≤ 400 ms, CLS ≤ 0,1, tổng tải ≤ 600 KiB, mọi trang vi/en. LCP giả lập dao động giữa các lần chạy: lần đo đặt ngưỡng 26/28 trang 0,76–2,2 s, riêng /lien-he và /en/solutions/an-toan-thong-tin 3,25 s; lần chạy cuối 20/28 trang ≤ 2,2 s, 8 trang 2,9–3,25 s; chưa lần nào quá 3,25 s. Ở /lien-he phần tử LCP là logo trên menu (trang ít chữ), tải cùng lúc với JS và phông trên mạng 4G chậm giả lập (đo thật có giảm tốc CPU 4x và mạng 1,6 Mb/s: 2,2 s); ở các trang khác, khi số đo lên ~3 s là lúc Lighthouse lấy mốc vẽ muộn hơn (sau khi đổi phông). Thử `fetchpriority`, `decoding` đồng bộ, `<link rel="preload">` đều không đổi số giả lập; không đổi bố cục trang để lách. Một lượt khởi động không tính (trang đầu ở Chrome vừa mở đo chậm hơn thật — lý do điểm 77 của `/` ở mục Lighthouse chung các bước trước).
12. *Máy chủ thử có nén không?* Máy chủ tĩnh của bộ kiểm trước đây không nén gzip, Lighthouse đo JS/HTML nặng hơn thật. **Chọn** nén gzip chữ (HTML, JS, CSS, JSON, SVG) như máy chủ thật. *(Sửa ở vòng sửa 1, soát U5: câu cũ "Nitro và nginx đều nén" là sai — Nitro mặc định không nén. Vòng sửa 1 bật `nitro.compressPublicAssets` (gzip + brotli dựng sẵn) cho bản máy chủ Node, mục Studio kiểm header `Content-Encoding`; nginx đặt trước ở bước 7 phải bật `gzip_types` cho JS/CSS/JSON/SVG.)* Bảng trước/sau dưới ghi rõ cột nào đo có nén.
13. *Firefox không chạy.* Firefox của Playwright (159.0) không khởi động trên máy này (lỗi Windows side-by-side "mozglue … could not be found", Windows 11 bản 26300; cài lại không đổi). **Chọn** tách mục thành "— WebKit" (chạy, đạt) và "— Firefox" (BỎ QUA kèm lý do, tự chạy lại được khi máy chạy được Firefox). Không ghi ĐẠT cho Firefox.
14. *Rút ngắn bộ kiểm.* **Chọn** chạy song song bên trong các mục nặng, mỗi luồng một ngữ cảnh trình duyệt riêng: 8.1 (4 luồng, trước ~10 phút), các mục mới (phông, bàn phím, cấu trúc, phóng to: 4 luồng; tăng tương phản 3 luồng; màu cưỡng bức 4 luồng), Firefox và WebKit chạy cùng lúc. Không song song các mục đo thời gian (Lighthouse, độ giật khung). Không dựng chung bản tĩnh với bản máy chủ được: hai lệnh dùng chung thư mục `.nuxt`.
15. *`--chi=`* Thêm tùy chọn chạy riêng vài mục (`npm run kiem -- --khong-dung --chi=Logo,Phông`), mục khác ghi BỎ QUA; lệnh đầy đủ không dùng.

## Phiếu duyệt

### Đã làm gì

**Tốc độ**
- Logo bản nhẹ: `scripts/tao-logo-nhe.mjs` (`npm run tao-logo`, chạy lại ra đúng byte cũ) sinh `public/logo/logo-dts-{113,224,337,448}.{png,webp}` (vòng sửa 1: 112 → 113, 336 → 337 để chiều cao làm tròn đúng tỉ lệ) (8 file, tổng ~160 KB; WebP 5–26 KB). `LogoDts.vue` dùng `<picture>` (WebP, PNG dự phòng), `sizes` 107px (menu) / 131px (chân trang), `fetchpriority="high"` cho logo menu; `picture` đặt `display: contents` nên bố cục không đổi. File gốc 1,47 MB vẫn nằm trong `public/` (mã băm giữ nguyên), không trang nào tải nó.
- Phông: thêm nghiêng thật 400/500 (vietnamese + latin), `font-synthesis: none`. Các kiểu khác giữ nguyên (đều có chữ dùng).
- Máy chủ thử của bộ kiểm nén gzip như máy chủ thật.
- Trang Năng lượng: LCP 1,36 s ở số nền đầu bước 6 (lỗi 3,7 s của bước 3 không còn: đã hết sau khi bước 4–5 đổi chuyển động chữ đầu trang), sau sửa 1,06 s, hiệu năng 100.
- Tổng tải mỗi trang: 2,1–2,4 MB → 346–471 KiB (logo bản nhẹ: còn 710–1016 KiB khi chưa nén; nén gzip: còn 346–471 KiB).

**Biểu tượng trang (tạm)**: `public/favicon.ico` (16/32/48, PNG trong ICO), `favicon-32.png`, `apple-touch-icon.png` (180), sinh từ logo gốc bằng cùng script; khai báo trong `nuxt.config.ts` thay cho `data:,` trước đây. Ghi "bản tạm, chờ chủ dự án duyệt" trong mã và phiếu.

**Trợ năng**
- Menu điện thoại: bẫy focus khi mở (câu hỏi 6).
- Tiêu đề: tên thẻ ở trang Dự án, Tin tức là h2 (hết `heading-order`, trợ năng Lighthouse 98–99 → 100).
- Thẻ lĩnh vực có viền focus bàn phím.
- `prefers-contrast: more` (token), `forced-colors` (logo, hình minh họa, viền focus) — câu hỏi 9, 10.
- Rà không thấy lỗi: "Bỏ qua menu" là Tab đầu và đưa focus vào `<main>`; thứ tự Tab theo DOM, không tabindex dương; mọi phần tử có viền focus; không phần tử nào bị thanh menu nổi che khi focus; một h1 mỗi trang; landmark đủ; ảnh có alt; SVG ẩn hoặc có tên; chữ Việt ở trang /en (kể cả trong SVG và thuộc tính) đều có `lang="vi"` (việc "gắn lang cho SVG chưa song ngữ" đã làm ở bước 4, mục mới xác nhận trên 14 trang /en); phóng to 200%/400% (khung 640/320px) không cuộn ngang, không chữ tràn.

**Trình duyệt**: cài Playwright Firefox 159.0 và WebKit 27.2 (`npx playwright install firefox webkit`). WebKit chạy đủ phép kiểm; Firefox không khởi động trên máy (câu hỏi 13).

**Đối chiếu với v9**: `BE_RONG_ANH` = 390/768/1280/1440/1920: bốn mục so khung (khung chung, trang lĩnh vực, trang chủ, trang bước 5) chạy ở năm bề rộng, đạt không cần sửa trang. Ảnh cho báo cáo tổng: `bao-cao/anh-doi-chieu/` (11 trang × 1440/390 + trang chủ 1920/1280/768, 25 ảnh, ~7,4 MB, trái v9 phải bản mới, nhãn trên ảnh; `README.md` liệt kê từng ảnh và khác biệt).

### Mục kiểm mới và mở rộng (42 → 53 mục)

| Mục | Kiểm gì |
|---|---|
| Logo bản nhẹ: so điểm ảnh với logo gốc (1x/2x/3x), không tải file gốc — mới | 8 file: đủ cỡ, đúng tỉ lệ cả file gốc, ≤ 60 KB, giống file gốc thu cùng cỡ ≤ 1/255 (alpha ≤ 1); bản dựng trùng byte. Trên trang ở 1x/2x/3x × 1440/390px, menu và chân trang: Chrome chọn WebP, đủ nét (file ≥ bề rộng hiện × mật độ, không thừa quá 2,2 lần), bản chọn và file gốc vẽ cùng cỡ chênh ≤ 7/255 (dải dọc ≤ 9); 28 trang không tải file gốc |
| Biểu tượng trang (favicon tạm, thu nhỏ từ logo gốc) — mới | ICO có 16/32/48; mỗi cỡ, `favicon-32.png`, `apple-touch-icon.png` giống logo gốc thu nhỏ (dựng độc lập bằng bộ lọc khác) ≤ 4–12/255, góc nền trắng; 28 trang khai báo `rel="icon"`, `apple-touch-icon`; máy chủ trả đúng kiểu |
| Phông: chỉ nạp kiểu cần dùng, không nghiêng / đậm giả — mới | 28 trang × 1440/390 (bảng lĩnh vực / menu điện thoại mở): mọi chữ Be Vietnam Pro dùng kiểu (nghiêng/đứng, độ đậm) có `@font-face`; mọi kiểu khai báo có chữ dùng; không tải kiểu thừa; `font-synthesis: none` |
| Bàn phím mọi trang — mới | 28 trang 1440px: Tab đầu tới "Bỏ qua menu" và hiện ra, Enter đưa focus vào `<main>`; Tab hết trang đúng thứ tự DOM, không sót, viền focus ≥ 2px, trong màn hình, không bị phần tử khác che (WCAG 2.4.11); 390px: bẫy focus menu điện thoại, Shift+Tab/Tab vòng, Esc đóng và trả focus, menu đóng thì Tab không vào mục ẩn |
| Cấu trúc trang — mới | 28 trang: một main / banner / contentinfo, nav có tên, mọi chữ trong landmark; một h1, tiêu đề đầu là h1, không nhảy bậc; ảnh có alt, liên kết chỉ có ảnh có tên; SVG ẩn hoặc có tên; trang /en: chữ Việt (kể cả SVG, thuộc tính) trong `lang="vi"` |
| Phóng to 200% / 400% (reflow 320px) — mới | 28 trang × 320×256 và 640×512: không cuộn ngang, không chữ tràn khung, nút menu hiện; menu mở vừa hoặc cuộn được |
| Tăng tương phản (prefers-contrast: more) — mới | 28 trang 1440px + 6 trang 390px, đo bằng điểm ảnh: mọi chữ ≥ 7:1 (chữ lớn 4,5:1) |
| Chế độ màu cưỡng bức (forced-colors) — mới | bảng màu tối và sáng × 14 trang: chữ HTML ≥ 4,5:1 trên nền hệ thống, không chữ trong suốt; tấm nền logo trắng, logo không đổi so với thường; hình minh họa giữ màu gốc trên nền tối; nút còn viền; viền focus |
| Firefox và WebKit — WebKit — mới | 28 trang × 390/1440 (mở được, không lỗi script, không tràn ngang, phông nạp, một h1); menu máy tính (rê, bàn phím, Esc, bấm lĩnh vực); đổi ngôn ngữ giữ trang; menu điện thoại; biểu mẫu bản tĩnh vi/en; giảm chuyển động (không hoạt ảnh, không SMIL; chế độ thường có hoạt ảnh) |
| Firefox và WebKit — Firefox — mới | như trên; BỎ QUA có lý do khi Firefox không khởi động được trên máy |
| Lighthouse mọi trang vi/en (ngưỡng đặt sau lần đo đầu) — mới | 28 trang, ngưỡng câu hỏi 11; một lượt khởi động không tính; trượt ngưỡng thời gian thì đo lại một lần |
| (mở rộng) bốn mục so khung với v9 | thêm 1280 và 1920px (đủ năm bề rộng mục 11) |
| (mở rộng) Phông tự lưu | thêm 4 file nghiêng 400/500 vào danh sách bắt buộc |
| (sửa) Logo trên trang | đúng file: là bản nhẹ, đúng tỉ lệ; so điểm ảnh với file đang dùng (câu hỏi 3), ngưỡng 4/6 giữ nguyên |
| (sửa) Trang bước 5: khung, nội dung | tên thẻ dự án / tin đọc theo lớp `.ten-the` (h2 hoặc h3); h2 của thẻ không tính vào so tiêu đề khối với v9 |
| (song song) 8.1 | 4 luồng (`KIEM_SONG_SONG`), cách đo không đổi |
| (sửa) Lighthouse trang chủ | trượt ngưỡng thời gian thì đo lại một lần, lấy lần tốt hơn (cả hai lần trượt mới báo lỗi); ngưỡng giữ nguyên |
| (sửa) máy chủ thử `kiem/may-chu-tinh.mjs` | nén gzip chữ; thêm kiểu `.webp` |

Lần chạy đầy đủ đầu tiên (04:46–05:16) có **2 mục trượt do dao động số đo**, không phải lỗi trang: "Lighthouse trang chủ" (`/en` LCP 3,6 s một lần; đo lại 3 lần ngay sau: 0,93–0,98 s) và "Màu cưỡng bức" (logo menu chênh 7,2/255 với chế độ thường ở một lần chụp, các lần khác 0,00 — Chrome vẽ lại ảnh thu nhỏ bằng bộ lọc tốt sau một nhịp). Sửa bộ kiểm: Lighthouse trang chủ đo lại một lần khi trượt; so logo ở màu cưỡng bức chụp tới 3 lần lấy lần ít chênh nhất (như mục "Logo trên trang" vốn làm). Rồi chạy lại toàn bộ (bảng dưới).

### Kết quả bộ kiểm (lần chạy cuối)

Chạy `npm run kiem` từ 05:17:31 đến 05:46:59 ngày 24/11/2026 (dựng lại từ đầu), **29 phút**, mã thoát 0: **52 mục đạt, 1 bỏ qua, 0 trượt** trên 53 mục. Bản đầy đủ: `bao-cao/kiem/ket-qua.md`.

| Mục | Kết quả | Thời gian | Ghi chú (rút gọn) |
|---|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 12 s | vue-tsc, strict |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 19 s | dựng sẵn 107 địa chỉ (trang + dữ liệu) |
| Khóa dịch đủ vi và en | ĐẠT | 0 s | 78 khóa vi, 78 khóa en, 64 khóa tĩnh dùng trong mã |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT | 0 s | 39 file, 14 bộ sưu tập: cai_dat 1, du_an 3, hang_muc 13, linh_vuc 4, tai_lieu 4, bai_viet 6, chinh_sach_trang 1, du_an_trang 1, giai_phap_trang 1, gioi_thieu 1, lien_he_trang 1, tai_lieu_trang 1, tin_tuc_trang 1, trang_chu 1 |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT | 0 s | 282 khối chữ đủ vi và en |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT | 0 s | CSV 301 dòng, 50 dòng chờ |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT | 0 s | 50/50 dòng chờ còn ngoặc vuông ở cả hai ngôn ngữ; không chỗ nào khác có ngoặc vuông |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0 s | 54 file nguồn, 1905 mã màu đã soát sắc độ |
| Mã băm logo (SHA-256) | ĐẠT | 0 s | CẢNH BÁO: 01-goc/Logo_DTS.png có thêm khối caBX (C2PA) so với lúc ghi SHA256SUMS.txt; bỏ khối đó thì khớp, phần hình không đổi |
| Phông tự lưu | ĐẠT | 0 s | 12 file woff2 tự lưu |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT | 57 s | bắt cả lỗi console (mức error) trên mọi trang và trang 404 |
| Bản dịch hiện trên trang | ĐẠT | 25 s |  |
| Logo trên trang | ĐẠT | 11 s | 1440px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0 |
| Ảnh chụp so với v9 (390/768/1280/1440/1920) | ĐẠT | 28 s | 390px: chênh điểm ảnh vùng logo 7.8/255 |
| Khung menu so với v9 (±4px) | ĐẠT | 6 s | 1440px (mới/v9): mục menu (cao) 39/39; mục Giải pháp (cao) 39/39; nút Liên hệ (cao) 45/45; bảng lĩnh vực (rộng) 680/680; bảng lĩnh vực (cao) 232/232; mục lĩnh vực (rộng) 322/322; mục lĩnh vực (cao) 72/72; "Tất cả lĩnh vực" (cao) 4 |
| Bề rộng, tràn ngang | ĐẠT | 15 s | bề rộng 390, 768, 981, 1100, 1280, 1440, 1920 |
| Bàn phím | ĐẠT | 4 s |  |
| Tương phản và trợ năng (axe-core) | ĐẠT | 83 s | 2502 lượt chữ đạt tương phản ≥ 4.5:1 (axe-core, WCAG 2.2 AA, cả trang; bước 4: thêm trang chủ vi/en khi chuyển động bình thường) |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | 106 s | 4942 dòng chữ đo bằng điểm ảnh nền thật (22 trang × 2 bề rộng + bảng lĩnh vực, menu điện thoại, nút Liên hệ khi rê chuột; bước 4: đầu trang chủ khi chuyển động bình thường, quầng theo con trỏ dưới câu chủ đề / đoạn mô tả / dải lĩn |
| Giảm chuyển động | ĐẠT | 36 s | bình thường: 99 hoạt ảnh đang chạy, 162 phần tử có chuyển tiếp |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2 s | 23 hoạt ảnh; dải kêu gọi dừng khi ngoài màn hình, chạy lại khi vào; mọi hoạt ảnh dừng khi thẻ ẩn, kể cả sau khi cuộn làm Vue vá lại class |
| Trang lĩnh vực: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | ĐẠT | 99 s | /giai-phap/phan-mem: 4 khối (Tổng quan / Sản phẩm DTS / Dịch vụ phần mềm theo yêu cầu / Quy trình), nền trắng/trắng/trắng/xám, đầu trang 352/346px |
| Chuyển động SVG, lưới hạt: không SMIL, tắt khi giảm, dừng khi ẩn | ĐẠT | 108 s | 147 file trong bản dựng không có thẻ <animate>/<animateTransform>/<set>; app/assets/hinh khớp tai-san |
| Câu hỏi thường gặp: bàn phím, ARIA | ĐẠT | 2 s | 2 trang × 3 câu hỏi: nút trong tiêu đề, aria-expanded, aria-controls → role="region" + aria-labelledby, hidden khi đóng; Tab tới, Enter mở, Space đóng, có viền focus |
| SEO từng trang (tiêu đề, mô tả theo ngôn ngữ) | ĐẠT | 0 s | 28 trang (bước 3, trang chủ bước 4, các trang bước 5 kể cả chi tiết dự án, bài viết, chính sách bảo mật): <title>, mô tả, og:description (bước 5 thêm og:title) lấy từ content/ đúng ngôn ngữ |
| Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1) | ĐẠT | 162 s | 1440px: 125 khối có chữ trên 12 trang, 633 lần rê chuột (từng dòng chữ), 4996 lần so nền dưới dòng chữ nền sáng |
| Trang chủ: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | ĐẠT | 25 s | 390px: 6 khối, nền tối+hình / trắng+hình / xám+hình / trắng / xám+hình / tối; đầu trang 1433/1433px, các khối 3284/3282, 1555/1549, 951/951, 1450/1441, 361/361px (mới/v9) |
| Trang chủ: câu chủ đề và các khối đủ ở vi/en | ĐẠT | 2 s | / và /en: câu chủ đề (DEC-24) và cụm chuyển sắc, nhãn, mô tả năng lực chung (DEC-22), hai nút, dải bốn lĩnh vực (tên hai ngôn ngữ), bốn thẻ, "Yêu cầu khác", tiêu đề bốn khối, ba lợi ích, sơ đồ, năm bước, ba thẻ tin, "Xem tất cả",  |
| Trang chủ: chuyển động chỉ transform/opacity, không giật khung | ĐẠT | 43 s | 46 hoạt ảnh/chuyển tiếp (keyframe, hiện dần khi cuộn) khác nhau trên / và /en (cuộn hết trang; chuyển tiếp trạng thái khi rê chuột không tính): phần tử HTML chỉ transform/opacity; trong SVG thêm stroke-dashoffset/dasharray (.trc,  |
| Trang chủ: dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 4 s | đầu trang chủ: 50 hoạt ảnh lặp (trong đó hình ba tầng); chạy khi hiện, dừng khi cuộn ra khỏi màn hình, chạy lại khi cuộn về, dừng khi thẻ ẩn; lưới hạt dừng requestAnimationFrame |
| Giảm chuyển động: chuyển động theo con trỏ đứng yên | ĐẠT | 16 s | giảm chuyển động, 1440 và 390px: 5 vùng (đầu trang chủ vi/en, đầu trang con, lưới thẻ lĩnh vực và "Yêu cầu khác"), 50 điểm rê chuột; so style viết thẳng và transform tính được của 2118 phần tử trước/sau: không đổi |
| Trang bước 5: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | ĐẠT | 89 s | /gioi-thieu: 2 khối nền trắng/xám, cao 730/402 (v9 730/397), đầu trang 352/346px |
| Trang bước 5: nội dung đủ vi/en, đúng content/ | ĐẠT | 12 s | 2 ngôn ngữ × 8 trang (Giới thiệu, Dự án, chi tiết dự án mau-1, Tin tức, bài viết mau-1, Tài liệu, Liên hệ, Chính sách bảo mật): h1, đoạn văn, nhãn, thẻ (thứ tự, liên kết chi tiết đúng ngôn ngữ), dải "Trang mẫu" khi còn bản mẫu, th |
| Biểu mẫu liên hệ: trình duyệt chặn dữ liệu sai, bàn phím, trình đọc màn hình | ĐẠT | 5 s | /lien-he, /en/contact (bản tĩnh): ô gắn nhãn, required, vùng role="status"/"alert", ô bẫy ẩn (aria-hidden, tabindex −1, 1px); thứ tự Tab năm ô → liên kết Chính sách bảo mật → nút gửi; viền focus; để trống (bấm Enter) và điện thoại |
| Logo bản nhẹ: so điểm ảnh với logo gốc (1x/2x/3x), không tải file gốc | ĐẠT | 45 s | public/logo/logo-dts-112.png 8.1 KB: chênh với gốc thu cùng cỡ 0.00/255 (dải dọc lớn nhất 0.00, alpha 0.00) |
| Biểu tượng trang (favicon tạm, thu nhỏ từ logo gốc) | ĐẠT | 0 s | /favicon.ico 16px: chênh với logo gốc thu nhỏ 1.83/255 |
| Phông: chỉ nạp kiểu cần dùng, không nghiêng / đậm giả | ĐẠT | 24 s | khai báo: italic 400, italic 500, normal 400, normal 500, normal 600, normal 700; dùng: italic 400, italic 500, normal 400, normal 500, normal 600, normal 700 (28 trang × 1440/390px, bảng lĩnh vực / menu điện thoại mở) |
| Bàn phím mọi trang: bỏ qua menu, thứ tự Tab, viền focus, không bị che, bẫy focus menu điện thoại | ĐẠT | 23 s | 28 trang ở 1440px: "Bỏ qua menu" → <main>; 694 lần dừng Tab, đúng thứ tự DOM, không sót, có viền focus, không bị thanh menu che |
| Cấu trúc trang: landmark, một h1, thứ tự tiêu đề, ảnh có mô tả, ngôn ngữ | ĐẠT | 11 s | 28 trang: một main / banner / contentinfo, nav có tên, mọi chữ trong landmark; 256 tiêu đề (một h1, không nhảy bậc); 258 ảnh có alt; 238 SVG ẩn hoặc có tên; /en: chữ Việt (kể cả trong SVG, thuộc tính) đều trong lang="vi" |
| Phóng to 200% / 400% (reflow 320px) | ĐẠT | 20 s | 28 trang × 320×256 (400%) và 640×512 (200%): không cuộn ngang, không chữ tràn khung, nút menu hiện; menu mở vừa / cuộn được (/, /en/contact) |
| Tăng tương phản (prefers-contrast: more) | ĐẠT | 27 s | prefers-contrast: more, 34 lượt trang (28 trang 1440px + 6 trang 390px): 2839 dòng chữ đo bằng điểm ảnh, ngưỡng 7:1 (chữ lớn 4,5:1, WCAG 1.4.6 mức AAA); thấp nhất 5.27:1 — "02" (1440px /gioi-thieu) |
| Chế độ màu cưỡng bức (forced-colors) | ĐẠT | 14 s | logo menu ở màu cưỡng bức tối: chênh với chế độ thường 0.00/255 |
| Firefox và WebKit — Firefox: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | BỎ QUA | 0 s | Firefox của Playwright không khởi động được trên máy này: browserType.launch: spawn UNKNOWN |
| Firefox và WebKit — WebKit: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | ĐẠT | 100 s | WebKit 27.2: 28 trang × 390/1440px (mở được, không lỗi script, không tràn ngang, phông nạp, một h1), menu máy tính (rê, bàn phím, Esc), đổi ngôn ngữ giữ trang, menu điện thoại, biểu mẫu bản tĩnh (vi/en), giảm chuyển động |
| Lighthouse (điện thoại giả lập) | ĐẠT | 38 s | /: hiệu năng 92, trợ năng 100, thực hành tốt 100, SEO 100; LCP 2.3 s; Total size was 471 KiB |
| Lighthouse trang chủ (hiệu năng, LCP) | ĐẠT | 29 s | /: hiệu năng 99, trợ năng 100; LCP 1.0 s (phần tử: section.hero > div.khung > div.chu > p), FCP 1.0 s, TBT 147 ms, CLS 0.000; Total size was 471 KiB |
| Lighthouse mọi trang vi/en (ngưỡng đặt sau lần đo đầu) | ĐẠT | 239 s | 28 trang: hiệu năng 92–100, trợ năng 100–100, thực hành tốt 100–100, SEO 100–100; LCP 756–3247 ms; TBT ≤ 216 ms; CLS ≤ 0.051; tổng tải 346–471 KiB |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 45 s | dựng bản máy chủ: 105 địa chỉ dựng sẵn |
| Biểu mẫu liên hệ: máy chủ kiểm dữ liệu, bẫy thư rác, thời gian điền, giới hạn tần suất | ĐẠT | 7 s | máy chủ (đã cấu hình SMTP giả): 17 yêu cầu sai/thư rác bị chặn đúng mã (422 từng ô, 400 bi-chan / qua-nhanh / het-han; gồm ô bẫy kiểu mảng/số, nhu cầu "1abc", CRLF trong họ tên/đơn vị), thân 1 MB → 413 (có và không có content-leng |
| Biểu mẫu liên hệ: chưa cấu hình / gửi lỗi — báo lỗi, ghi nhật ký, không giả vờ đã gửi | ĐẠT | 23 s | bản máy chủ không có biến NUXT_LIEN_HE_*: POST trả 503 chua-cau-hinh, nhật ký ghi "CHƯA GỬI ĐƯỢC … thiếu biến môi trường …"; giao diện vi/en báo đúng câu "chưa gửi được", không báo đã gửi, giữ dữ liệu đã nhập |
| Biểu mẫu liên hệ: gửi tới máy SMTP giả cục bộ — đúng hộp thư, đúng nội dung | ĐẠT | 11 s | máy SMTP giả chạy cục bộ 127.0.0.1:2526 (smtp-server, không gửi ra mạng); bản máy chủ với NUXT_LIEN_HE_SMTP_HOST/PORT/GUI_TU/GUI_DEN; điền và gửi qua giao diện: /lien-he chỉ bằng bàn phím (gõ, Tab, mũi tên trong ô chọn, Enter trên |
| Quy tắc mở rộng: thêm hạng mục con, bật trang riêng | ĐẠT | 82 s | bảng lĩnh vực trong menu không liệt kê hạng mục (v9 chỉ liệt kê bốn lĩnh vực): bỏ qua phần kiểm menu |
| Quy tắc mở rộng bước 5: thêm dự án, bài tin, tài liệu bằng file | ĐẠT | 55 s | chép tạm từ kiem/mau-thu/: một dự án (ban_nhap: false, có .en.md), một bài viết (ngày 2099-12-31, có .en.md), một tài liệu có tep + file PDF trong public/tai-lieu/; dựng lại |


### Chứng minh bộ kiểm bắt được lỗi

Nhật ký: `bao-cao/kiem/chung-minh-bat-loi-buoc-6.txt`. Script tạm ngoài dự án làm sai **13 chỗ cùng lúc**, dựng lại, chạy riêng 15 mục (10 mục mới chạy được + 5 mục mở rộng/sửa): **cả 15 mục trượt**, mỗi chỗ sai bị bắt đúng chỗ; hoàn lại từ sao lưu, `git status` giống trước.

| Lỗi cố ý | Mục bắt được |
|---|---|
| Logo 224 WebP bị cắt 1/4 phải | Logo bản nhẹ (45/255), Logo trên trang (méo tỉ lệ) |
| Logo chân trang dùng lại file gốc 1,47 MB | Logo bản nhẹ (tải file gốc), Logo trên trang (không phải bản nhẹ), Lighthouse mọi trang (1866 KiB > 600) |
| favicon.ico là ô vuông xanh vẽ mới | Biểu tượng trang (sai cỡ, 155/255, góc không trắng) |
| Bỏ phông nghiêng 500, bỏ `font-synthesis: none` | Phông tự lưu (thiếu file), Phông cần dùng (nghiêng giả, thiếu font-synthesis) |
| Bỏ bẫy focus menu điện thoại | Bàn phím mọi trang (Tab ra ngoài 15/30 lần, Shift+Tab không vòng) |
| Thẻ tin mất viền focus | Bàn phím mọi trang |
| Tên dự án về h3 | Cấu trúc (h1 → h3, vi và en) |
| Khung nội dung tối thiểu 360px | Phóng to (cuộn ngang 40px ở 320px, chữ tràn) |
| Bỏ khối tăng tương phản | Tăng tương phản (6,29:1, 5,27:1 < 7:1) |
| Bỏ khối màu cưỡng bức | Màu cưỡng bức (tấm logo đen, hình mất màu gốc) |
| Esc không đóng menu điện thoại | WebKit (không bấm được mục menu phía dưới) |
| Thẻ dự án 2 cột chỉ khi ≥ 1101px | Trang bước 5 so với v9 ở 1280/1440/1920 (số cột, chiều cao khối) |
| `.ab:hover` phủ màu lên chữ | 8.1 (chạy 4 luồng song song vẫn bắt) |

### Bảng Lighthouse trước / sau

Điện thoại giả lập (cấu hình mặc định của Lighthouse 13.6: Moto G Power, 4G chậm, CPU chậm 4 lần), một lượt khởi động không tính. **Trước** = số nền đo đầu bước 6 trên bản đã commit (logo 1,47 MB, máy chủ thử chưa nén; `bao-cao/lighthouse-nen-buoc-6.json`). **Sau** = lần chạy bộ kiểm cuối (logo bản nhẹ, máy chủ thử nén gzip; `bao-cao/kiem/lighthouse-moi-trang.json`). Điểm: hiệu năng / trợ năng / thực hành tốt / SEO.

| Trang | Điểm trước | Điểm sau | LCP trước → sau (ms) | TBT sau (ms) | CLS sau | Tổng tải trước → sau (KiB) |
|---|---|---|---|---|---|---|
| `/` | 96/100/100/100 | 96/100/100/100 | 1528 → 2201 | 90 | 0 | 2384 → 471 |
| `/en` | 99/100/100/100 | 97/100/100/100 | 1440 → 999 | 201 | 0.028 | 2370 → 459 |
| `/gioi-thieu` | 99/100/100/100 | 93/100/100/100 | 1055 → 3017 | 144 | 0.01 | 2147 → 362 |
| `/en/about` | 97/100/100/100 | 95/100/100/100 | 1057 → 2942 | 56 | 0.006 | 2134 → 350 |
| `/giai-phap` | 98/100/100/100 | 92/100/100/100 | 1249 → 3246 | 120 | 0 | 2295 → 401 |
| `/en/solutions` | 99/100/100/100 | 92/100/100/100 | 1221 → 3176 | 140 | 0 | 2282 → 389 |
| `/giai-phap/phan-mem` | 99/100/100/100 | 96/100/100/100 | 1356 → 907 | 216 | 0.009 | 2261 → 427 |
| `/en/solutions/phan-mem` | 100/100/100/100 | 100/100/100/100 | 1357 → 907 | 30 | 0.009 | 2247 → 427 |
| `/giai-phap/he-thong-nhung` | 100/100/100/100 | 99/100/100/100 | 1356 → 1057 | 99 | 0 | 2269 → 398 |
| `/en/solutions/he-thong-nhung` | 100/100/100/100 | 100/100/100/100 | 1356 → 1057 | 32 | 0 | 2255 → 386 |
| `/giai-phap/an-toan-thong-tin` | 100/100/100/100 | 100/100/100/100 | 1356 → 907 | 46 | 0.051 | 2231 → 389 |
| `/en/solutions/an-toan-thong-tin` | 100/100/100/100 | 93/100/100/100 | 1356 → 3243 | 46 | 0.051 | 2218 → 377 |
| `/giai-phap/nang-luong` | 100/100/100/100 | 99/100/100/100 | 1356 → 1057 | 97 | 0.014 | 2287 → 455 |
| `/en/solutions/nang-luong` | 100/100/100/100 | 100/100/100/100 | 1356 → 1057 | 43 | 0 | 2262 → 431 |
| `/du-an` | 99/99/100/100 | 99/100/100/100 | 1055 → 758 | 132 | 0 | 2204 → 416 |
| `/en/projects` | 100/99/100/100 | 100/100/100/100 | 906 → 757 | 55 | 0 | 2179 → 392 |
| `/tai-lieu` | 99/100/100/100 | 100/100/100/100 | 906 → 763 | 51 | 0 | 2133 → 358 |
| `/en/literature` | 100/100/100/100 | 100/100/100/100 | 906 → 757 | 27 | 0.001 | 2121 → 346 |
| `/tin-tuc` | 100/98/100/100 | 100/100/100/100 | 1056 → 770 | 52 | 0 | 2208 → 415 |
| `/en/news` | 99/98/100/100 | 100/100/100/100 | 1055 → 767 | 43 | 0 | 2183 → 391 |
| `/lien-he` | 75/100/100/100 | 92/100/100/100 | 12015 → 3247 | 117 | 0 | 2157 → 396 |
| `/en/contact` | 100/100/100/100 | 99/100/100/100 | 1055 → 757 | 104 | 0 | 2132 → 372 |
| `/chinh-sach-bao-mat` | 99/100/100/100 | 97/100/100/100 | 906 → 757 | 196 | 0 | 2137 → 364 |
| `/en/privacy-policy` | 100/100/100/100 | 100/100/100/100 | 906 → 756 | 25 | 0.011 | 2125 → 352 |
| `/du-an/mau-1` | 100/100/100/100 | 100/100/100/100 | 1206 → 908 | 49 | 0 | 2200 → 416 |
| `/en/projects/mau-1` | 100/100/100/100 | 100/100/100/100 | 1205 → 907 | 29 | 0 | 2175 → 391 |
| `/tin-tuc/mau-1` | 100/100/100/100 | 100/100/100/100 | 1206 → 907 | 65 | 0.01 | 2199 → 414 |
| `/en/news/mau-1` | 100/100/100/100 | 93/100/100/100 | 1205 → 3185 | 61 | 0 | 2174 → 390 |

Trợ năng 98–99 trước sửa ở `/du-an`, `/en/projects`, `/tin-tuc`, `/en/news` là `heading-order` (đã sửa, câu hỏi 7). LCP 12 s của `/lien-he` trước sửa: phần tử LCP là logo 1,47 MB. Một lần đo trung gian (logo nhẹ, chưa nén): hiệu năng 82–100, tổng tải 710–1016 KiB.


### Bảng trình duyệt

| Trình duyệt | Phiên bản | Cách thử | Kết quả |
|---|---|---|---|
| Chrome (đã cài trên máy) | bản cài trên máy | toàn bộ bộ kiểm | ĐẠT |
| Edge (cài trên máy, kênh `msedge`) | 158 | mục "Firefox và WebKit — Edge" (vòng sửa 1, U6) | xem bảng vòng sửa 1 |
| WebKit (Playwright, xấp xỉ Safari) | 27.2 | mục "Firefox và WebKit — WebKit" | ĐẠT; ảnh `bao-cao/kiem/anh/trinh-duyet/webkit-*.jpg` |
| Firefox (Playwright) | 159.0 | mục "Firefox và WebKit — Firefox" | BỎ QUA: không khởi động trên máy (lỗi side-by-side mozglue, Windows 11 bản 26300) |
| Safari máy tính, Safari iPhone | — | — | chưa thử: cần máy Apple (WebKit của Playwright không có phông, bộ dựng chữ, cuộn của Safari thật) |
| Chrome Android | — | — | chưa thử: cần điện thoại thật |

### Các quyết định đã tự chọn

Xem 15 câu hỏi ở phiếu mở phiên. Tóm tắt: logo nhẹ = thu nhỏ cả file, PNG + WebP không mất dữ liệu, bốn cỡ; ngưỡng điểm ảnh 7/255 do khác biệt bộ thu nhỏ của Chrome; mục "Logo trên trang" so với file đang dùng; favicon = thu nhỏ phần có hình của logo lên nền trắng, bản tạm; nạp nghiêng thật 400/500 như v9; bẫy focus menu điện thoại; tên thẻ h2 ở trang danh sách; viền focus thẻ lĩnh vực; quy tắc tăng tương phản và màu cưỡng bức không thêm màu mới; ngưỡng Lighthouse đặt theo lần đo sau sửa (LCP 3,5 s vì logo là phần tử LCP ở trang Liên hệ); máy chủ thử nén gzip; Firefox BỎ QUA có lý do; chạy song song trong mục.

### Khác biệt có chủ ý so với v9 (thêm ở bước 6)

- Thẻ lĩnh vực có viền focus 3px khi dùng bàn phím (v9 chỉ nhấc thẻ).
- Tên dự án, tên bài ở trang Dự án, Tin tức là h2 (v9 h3) — nhìn không khác.
- Menu điện thoại giữ focus bên trong khi mở.
- Chế độ tăng tương phản và màu cưỡng bức (v9 không có) — chỉ hiện khi người dùng bật trong hệ điều hành.
- Logo hiện từ bản nhẹ (chênh 3–6/255 so với file gốc do bộ thu nhỏ của trình duyệt; mắt thường không thấy).
- Chữ nghiêng là kiểu nghiêng thật (như v9 khi có mạng; khác ảnh chụp v9 dùng phông thay thế).
- Các khác biệt của bước 1–5 giữ nguyên (`bao-cao/anh-doi-chieu/README.md` tổng hợp phần nhìn thấy được).

### Lỗi còn lại — tổng hợp sáu bước

Đánh dấu: **[đã sửa ở bước 6]**, [đã sửa ở bước trước], [còn].

| # | Bước | Lỗi | Trạng thái |
|---|---|---|---|
| 1 | 1 | `01-goc/Logo_DTS.png` lệch mã băm vì có khối caBX (C2PA) chèn sau; phần hình không đổi; bộ kiểm cảnh báo | [còn] chủ dự án quyết: thay file gốc không có caBX hoặc ghi lại mã băm |
| 2 | 1, 4 | Logo 1,47 MB, mỗi trang ~2,2 MB, `/` hiệu năng 77, LCP 4,0 s | **[đã sửa ở bước 6]**: bản nhẹ, tổng tải 346–471 KiB, `/` 96 (mục mọi trang) |
| 3 | 1 | Tương phản nền chuyển sắc, nút Liên hệ | [đã sửa ở bước 1, vòng 1]; ba màu nút và `#B3261E` vẫn chờ chủ dự án duyệt, chưa vào QUYET-DINH/DAC-TA |
| 4 | 1–3 | SEO 92: thiếu mô tả trang, favicon | **[đã sửa]** mô tả ở bước 2–5; favicon tạm ở bước 6 (chờ duyệt). SEO 100 mọi trang |
| 5 | 1 | Chữ nghiêng giả | **[đã sửa ở bước 6]**: nghiêng thật 400/500, `font-synthesis: none` |
| 6 | 1 | Menu điện thoại lệch v9 vài px | [đã sửa ở bước 1, vòng 1] |
| 7 | 1 | Trang 404 tĩnh là vỏ chạy JS, `/en/...` không JS hiện trống | [còn] cấu hình máy chủ ở bước 7 |
| 8 | 2 | Chưa thử đăng nhập GitHub thật, commit từ `/_studio` | [còn] cần OAuth App, kho GitHub (chủ dự án) |
| 9 | 2 | Sửa trên website thật chỉ hiện sau khi dựng lại; chưa có quy trình kéo mã – dựng – khởi động lại | [còn] bước 7 |
| 10 | 2 | Studio ghi lại cả file khi lưu (xếp khóa, bỏ chú thích): sau khi dùng Studio thì thôi chạy `nhap-csv` | [còn] ghi trong QUAN-TRI.md |
| 11 | 2 | Nuxt Content không kiểm kiểu khi dựng (bộ kiểm bù); chưa thử Studio có chặn dữ liệu sai | [còn] |
| 12 | 2 | Tên biến môi trường Studio lấy từ mã nguồn gói (tài liệu lỗi 500 lúc tra) | [còn] mục kiểm Studio sẽ báo nếu đổi |
| 13 | 2 | Thiếu hình "Kiểm toán năng lượng" trong tai-san (dùng hình thay thế) | [còn] cần xuất thêm hình |
| 14 | 2 | Trùng câu có chủ ý (tên hạng mục, lựa chọn nhu cầu, i18n) | [còn] không ảnh hưởng hiển thị |
| 15 | 2 | `sqlite3.wasm` 865 KB trong bản tĩnh (chỉ tải khi điều hướng tới trang thiếu payload) | [còn] Lighthouse không thấy tải ở 28 trang |
| 16 | 3 | Hệ thống nhúng: khối "Phạm vi cung cấp" nền xám, khung "Kết quả bàn giao" chìm vào nền | [đã sửa ở bước 3, vòng 2] (nền trắng như v9). Khác biệt còn lại thật: trang Phần mềm, khối "Dịch vụ phần mềm theo yêu cầu" nền trắng, v9 xám (có chủ ý, luật xen kẽ nền) — chờ chủ dự án nhìn |
| 17 | 3, 4 | Đầu trang con cao hơn v9 6px (phông thật); đầu trang chủ 390px +21px | [còn] +6px đầu trang con, trong ngưỡng. Đầu trang chủ 390px nay bằng v9 (1433/1433px) — [đã hết] |
| 18 | 3 | Năng lượng hiệu năng 81, LCP 3,7 s | **[đã hết]**: số nền bước 6 đã 100 / 1,36 s; sau sửa 100 / 1,06 s |
| 19 | 3 | Chữ trong hình SVG không đổi theo ngôn ngữ | [còn] cần tách chữ khỏi hình; chữ Việt ở /en đã có `lang="vi"` (bước 4), bước 6 thêm mục kiểm trên mọi trang /en |
| 20 | 3 | Trường `tieu_bieu` của hạng mục chưa dùng; Năng lượng không có khối Tổng quan | [còn] chờ nội dung |
| 21 | 3, 4 | Thẻ ẩn chỉ thử giả lập; chưa thử Safari, Firefox, điện thoại thật | **[một phần ở bước 6]**: WebKit chạy được; Firefox không khởi động trên máy; Safari thật, điện thoại thật: kiểm tay |
| 22 | 3 | L5: khối sản phẩm chưa có hình hiện biểu tượng lục giác | [còn] chờ chủ dự án |
| 23 | 4 | SVG nhúng vẽ lại mỗi khung; chưa thử điện thoại đời thấp | [còn] kiểm tay |
| 24 | 4 | Khác v9 có chủ ý ở trang chủ (cụm chuyển sắc, tên phụ dải lĩnh vực, ghi chú dưới nút 44px, chữ đầu trang opacity .01) | [còn] chờ chủ dự án nhìn |
| 25 | 4 | Đo khung hình bằng Chrome không giao diện, không GPU | [còn] chỉ so tương đối |
| 26 | 4, 5 | Bộ kiểm 22 → 27 phút | **[đã sửa một phần ở bước 6]**: 8.1 chạy 4 luồng 617 s → 162 s; thêm 11 mục mới (~10 phút, trong đó Lighthouse 28 trang 4 phút, WebKit gần 2 phút) mà tổng chỉ 27 → 29 phút. Muốn nhanh hơn nữa phải song song các mục đo hình (tương phản điểm ảnh, SVG) — chưa làm |
| 27 | 4 | Mục Lighthouse cũ đo `/` ở Chrome vừa mở (76–78) | [còn, có chủ ý không sửa mục cũ]; mục mới có lượt khởi động |
| 28 | 5 | Biểu mẫu chỉ gửi được ở bản máy chủ Node | [còn] đúng thiết kế; bước 7 chạy bản máy chủ |
| 29 | 5 | Chưa gửi thử SMTP thật; SPF/DKIM | [còn] bước 7, chủ dự án |
| 30 | 5 | Giới hạn theo IP và phiếu đã dùng chỉ trong bộ nhớ một tiến trình; trần 20 000 mục chưa có ca kiểm | [còn] |
| 31 | 5 | Không có Turnstile/reCAPTCHA | [còn] chủ dự án quyết |
| 32 | 5 | Chưa có nội dung thật (dự án, bài tin, PDF, giá trị cốt lõi, điện thoại, email, bản đồ, chính sách bảo mật); trang chính sách không có hình | [còn] chủ dự án |
| 33 | 5 | Thư gửi về dạng chữ thuần tiếng Việt; không có ô email khách | [còn] giữ đúng v9 |
| 34 | 5 | Phiếu bị tiêu cả khi chưa gửi được; bấm lại trong 3 s gặp "gửi quá nhanh" | [còn] |
| 35 | 5 | Cảnh báo dựng `cache-driver.mjs … external dependency` | [còn] không ảnh hưởng |
| 36 | 6 | **Mới**: LCP giả lập dao động 0,76–3,25 s; ở /lien-he phần tử LCP là logo (đo thật có giảm tốc 2,2 s); chưa đạt mục tiêu 2,5 s của Google ở mọi lần đo | [còn] ngưỡng bộ kiểm (vòng sửa 1): chữ 2,5 s, ảnh logo 3,5 s, trung vị 3 phiên Chrome mới; có thể giảm thêm bằng cách bớt file phông tải ở màn hình đầu hoặc tách JS — chưa làm |
| 37 | 6 | **Mới**: Firefox không chạy được trên máy này (Playwright Firefox 159, lỗi side-by-side) | [còn] thử lại trên máy khác hoặc khi cập nhật Windows/Playwright; kiểm tay Firefox thật |
| 38 | 6 | **Mới**: favicon là bản tạm; ở 16px chỉ thấy sọc xanh | [còn] chờ chủ dự án duyệt / cung cấp biểu tượng |
| 39a | 4 | Soát S6: chuyển tiếp khi rê chuột không chỉ dùng transform/opacity (như v9); S7: lệch khoảng cách nhỏ do phông | [còn] ghi nhận, không sửa (sót ở bảng bản đầu, bổ sung ở vòng sửa 1) |
| 40 | 6 | **Mới (soát U1)**: LCP giả lập của Lighthouse có hai mức; bộ kiểm từng trượt ngẫu nhiên | **[đã sửa ở vòng sửa 1]**: đo lại bằng 3 phiên Chrome mới, lấy trung vị; ngưỡng LCP thống nhất (chữ 2,5 s, ảnh logo 3,5 s). Mức ảnh logo 3,5 s vượt mục tiêu 2,5 s của Google — [còn] |
| 41 | 6 | **Mới (soát U5)**: bản máy chủ Nitro không nén | **[đã sửa ở vòng sửa 1]**: `nitro.compressPublicAssets` (gzip + brotli), có ca kiểm |
| 42 | 6 | **Mới (soát U6)**: Edge chưa vào bộ kiểm | **[đã sửa ở vòng sửa 1]**: mục "Firefox và WebKit — Edge" |
| 43 | 6 | **Mới (soát U8)**: logo bản nhẹ 112×55 méo dọc 0,9%, 336×164 méo 0,3% | **[đã sửa ở vòng sửa 1]**: bề rộng 113/224/337/448 (lệch ≤ 0,05%) |
| 39 | 6 | **Mới**: chế độ tăng tương phản và màu cưỡng bức chỉ thử bằng giả lập của Chrome (Windows "Tương phản cao" thật chưa thử) | [còn] kiểm tay |

### Việc chủ dự án cần kiểm tay

1. Mở `npm run generate` + `npm run preview`, so với ảnh `bao-cao/anh-doi-chieu/` và v9; logo ở menu và chân trang trên màn hình thường và màn hình nét cao (điện thoại, laptop 2x) — có thấy khác bản cũ không.
2. Duyệt biểu tượng trang tạm (`public/favicon.ico`, `apple-touch-icon.png`): giữ, đổi sang khối chữ DTS, hay cung cấp biểu tượng riêng.
3. Thử Safari máy tính, Safari iPhone, Chrome Android, Firefox, Edge thật: menu, đổi ngôn ngữ, biểu mẫu, chuyển động, phông Be Vietnam Pro.
4. Thử bằng bàn phím (Tab, Shift+Tab, Enter, Esc) và trình đọc màn hình (NVDA / VoiceOver) ở trang chủ, một trang lĩnh vực, Liên hệ.
5. Windows: Cài đặt → Trợ năng → Chủ đề tương phản (bật một chủ đề tối và một sáng), xem trang chủ, Năng lượng, Liên hệ; macOS/iOS: "Tăng tương phản".
6. Phóng to trình duyệt 200% và 400% ở trang chủ, Liên hệ.
7. Nhìn viền focus mới của thẻ lĩnh vực (Tab tới thẻ ở trang chủ / Giải pháp).
8. Các mục "[còn] chủ dự án" ở bảng lỗi còn lại (mã băm logo gốc, nội dung thật, màu ngoại lệ, Turnstile, Studio đăng nhập GitHub).

## Soát độc lập (phiên điều phối ghi)

- Vòng 1 (`buoc-6-soat-vong-1.md`): cần sửa; 1 lỗi chặn (U1: LCP giả lập dao động, mục Lighthouse trang chủ trượt ở `/en` 3,6 s), nên sửa U2 (logo đổi màu không bị bắt), U3 (bẫy focus chỉ kiểm ở 390px), U5 (bản máy chủ không nén), U6 (Edge chưa vào bộ kiểm), U7–U8 (README ảnh, bảng lỗi); ghi nhận U4, U9, U10 (Firefox bỏ qua có lý do thật). Đã sửa U1–U9, mỗi chỗ có chứng minh bắt lỗi (`kiem/chung-minh-bat-loi-buoc-6-vong-1.txt`).
- Không mở vòng soát 2: U1 sửa bằng cách đo trung vị 3 phiên Chrome mới, không nới ngưỡng (ngưỡng trang chữ chặt hơn trước); hai lần chạy đầy đủ liền nhau (người dựng 07:05, phiên điều phối sau đó) đều đạt.
- Phiên điều phối chạy lại `npm run kiem`: 53 đạt, 1 bỏ qua (Firefox), 0 trượt, mã thoát 0. Lighthouse 28 trang hiệu năng 91–100; trang chủ `/` và `/en` 96, LCP 2,2 s.


## Vòng sửa 1

Theo `bao-cao/buoc-6-soat-vong-1.md`: 1 lỗi chặn (U1), U2–U9 nên sửa / ghi nhận, U10 xác nhận lý do bỏ qua Firefox. Đã sửa U1–U9.

| Mã | Đã sửa | Ca kiểm / chứng minh |
|---|---|---|
| U1 (chặn) | **Nguyên nhân tìm được:** LCP quan sát thật (không giảm tốc) luôn bằng FCP và cùng một phần tử chữ (0,13–0,22 s; đo 5 lần mỗi trang). Danh sách yêu cầu mạng trước mốc LCP giống nhau ở lần "nhanh" và lần "chậm". Mức ~3 s là do bộ mô phỏng của Lighthouse (lantern) chứ không phải đổi phông hay logo; đo bằng phiên Chrome mới, mức chậm hiếm (1/10 lần ở trang có phần tử LCP là chữ), còn đo nối nhau trong một phiên thì hay dính cả loạt. Riêng `/lien-he` phần tử LCP là ảnh logo (ổn định 3,24 s giả lập, 2,2 s đo thật có giảm tốc). **Sửa phép đo** (`kiem/lighthouse-do.mjs` mới): mục "Lighthouse trang chủ" đo 3 lần mỗi trang, mỗi lần một phiên Chrome mới có lượt khởi động, lấy trung vị; mục "Lighthouse mọi trang" đo lượt 1 trong một phiên, trang nào trượt ngưỡng thời gian thì đo lại 3 phiên Chrome mới, lấy trung vị; mục "Lighthouse" cũ thêm lượt khởi động (chỉ có ngưỡng trợ năng). **Ngưỡng LCP thống nhất** cho hai mục: phần tử LCP là chữ ≤ 2,5 s (mức "tốt" của Google, giữ nguyên ngưỡng của mục trang chủ — không nới); là ảnh logo ≤ 3,5 s (vượt mục tiêu 2,5 s của Google, ghi ở lỗi còn lại #40). Mục "mọi trang" trước đây 3,5 s cho mọi trang nay chặt hơn: trang chữ về 2,5 s. Không thử thêm `preload` phông: FCP giả lập của trang chủ (2,2 s, cùng mức LCP) là trần, phông không phải nguyên nhân. | Làm sai: ẩn khối chữ đầu trang chủ 4 s → "Lighthouse trang chủ" TRƯỢT cả ba lần đo (LCP 4,1–4,6 s, phần tử thành logo). Chạy đầy đủ: bảng dưới |
| U2 | "Logo bản nhẹ": so **chỉ trên vùng có hình**, **từng kênh**: mức file (alpha tham chiếu > 0) chênh trung bình từng kênh ≤ 1, phân vị 99 ≤ 4, lệch màu trung bình có trọng số alpha ≤ 1,5; mức trang (bản nhẹ và file gốc do Chrome vẽ cùng cỡ, điểm không trắng) lệch màu trung bình ≤ 2,5 (đo được 0,9–1,6), chênh từng kênh ≤ 16 (đo được 8,5–10,4 do mép nét) | Đẩy kênh đỏ +14 ở 8 file: mức file 13,9/255, lệch màu 14,0 (cả 8 file); mức trang lệch màu 8,0–9,5 → TRƯỢT (trước vòng sửa: lọt) |
| U3 | Bẫy focus menu thu gọn thử ở 390, 768 và 980px (2 trang mỗi bề rộng) | Bẫy chỉ khi khung < 600px → TRƯỢT ở 768 và 980px (Tab ra ngoài 15/30 lần) |
| U4 | Mục phông soát cả chữ trong SVG nhúng (148 lượt chữ SVG: nhãn ba tầng, sơ đồ, màn hình phần mềm) và `font-synthesis` tính được của từng chữ | `.hart svg text` nghiêng 700 + `font-synthesis: weight style` → TRƯỢT ("italic 700 (nghiêng giả) … (trong SVG) Solutions") |
| U5 | `nitro.compressPublicAssets: { gzip, brotli }`: bản máy chủ Node trả file nén dựng sẵn. Mục "Trang quản trị Nuxt Studio (bản máy chủ)" thêm ca: `/`, `/gioi-thieu`, `/en/contact`, một file JS, một file CSS với `Accept-Encoding: br, gzip` và `gzip` phải có `Content-Encoding` (đạt: br/gzip). Sửa câu sai trong câu hỏi 12 và chú thích `kiem/may-chu-tinh.mjs`; README ghi bản máy chủ trả nén | `compressPublicAssets: false` → Studio TRƯỢT 10 lỗi (5 địa chỉ × 2) |
| U6 | Mục mới "Firefox và WebKit — Edge": Edge cài trên máy (kênh `msedge`), cùng phép kiểm như WebKit (28 trang × 390/1440, menu, đổi ngôn ngữ, menu điện thoại, biểu mẫu, giảm chuyển động) | Esc không đóng menu điện thoại → Edge TRƯỢT |
| U7 | `bao-cao/anh-doi-chieu/README.md`: Hệ thống nhúng khớp v9 (đã sửa bước 3); Phần mềm khối dịch vụ trắng / v9 xám (có chủ ý); đầu trang chủ 390px bằng v9; hình Kiểm toán năng lượng giống v9 | — |
| U8 | Bảng lỗi còn lại: #16, #17 cập nhật; thêm #39a (S6, S7 bước 4), #40–#43. Logo 112×55 (méo 0,9%) và 336×164 (0,3%) đổi sang **113 và 337** (113×55, 337×164 lệch ≤ 0,05%); mục kiểm đọc danh sách mới | "Logo bản nhẹ" và "Logo trên trang" đạt với bộ cỡ mới |
| U9 | Chú thích và ghi chú mục "Logo trên trang": "so với file logo đang dùng (bản nhẹ)", không còn "logo gốc" | — |

Nhật ký chứng minh: `bao-cao/kiem/chung-minh-bat-loi-buoc-6-vong-1.txt` (6 chỗ làm sai lượt 1 + 1 lượt riêng cho U1; hoàn lại, `sha256sum -c` logo 8/8, `git status` giống trước).

### Kết quả `npm run kiem` sau vòng sửa 1

Chạy đầy đủ (không `--chi`, dựng lại từ đầu) từ 07:05:17 đến 07:38:07 ngày 24/11/2026, **33 phút**, mã thoát 0: **53 mục đạt, 1 bỏ qua (Firefox, lý do như trên), 0 trượt** trên 54 mục (thêm mục Edge). Bản đầy đủ: `bao-cao/kiem/ket-qua.md`.

| Mục | Kết quả | Thời gian |
|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 12 s |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 23 s |
| Khóa dịch đủ vi và en | ĐẠT | 0 s |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT | 0 s |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT | 0 s |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT | 0 s |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT | 0 s |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0 s |
| Mã băm logo (SHA-256) | ĐẠT | 0 s |
| Phông tự lưu | ĐẠT | 0 s |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT | 56 s |
| Bản dịch hiện trên trang | ĐẠT | 25 s |
| Logo trên trang | ĐẠT | 11 s |
| Ảnh chụp so với v9 (390/768/1280/1440/1920) | ĐẠT | 28 s |
| Khung menu so với v9 (±4px) | ĐẠT | 6 s |
| Bề rộng, tràn ngang | ĐẠT | 15 s |
| Bàn phím | ĐẠT | 4 s |
| Tương phản và trợ năng (axe-core) | ĐẠT | 83 s |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | 106 s |
| Giảm chuyển động | ĐẠT | 36 s |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2 s |
| Trang lĩnh vực: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | ĐẠT | 101 s |
| Chuyển động SVG, lưới hạt: không SMIL, tắt khi giảm, dừng khi ẩn | ĐẠT | 108 s |
| Câu hỏi thường gặp: bàn phím, ARIA | ĐẠT | 2 s |
| SEO từng trang (tiêu đề, mô tả theo ngôn ngữ) | ĐẠT | 0 s |
| Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1) | ĐẠT | 162 s |
| Trang chủ: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | ĐẠT | 25 s |
| Trang chủ: câu chủ đề và các khối đủ ở vi/en | ĐẠT | 2 s |
| Trang chủ: chuyển động chỉ transform/opacity, không giật khung | ĐẠT | 43 s |
| Trang chủ: dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 4 s |
| Giảm chuyển động: chuyển động theo con trỏ đứng yên | ĐẠT | 16 s |
| Trang bước 5: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | ĐẠT | 88 s |
| Trang bước 5: nội dung đủ vi/en, đúng content/ | ĐẠT | 13 s |
| Biểu mẫu liên hệ: trình duyệt chặn dữ liệu sai, bàn phím, trình đọc màn hình | ĐẠT | 5 s |
| Logo bản nhẹ: so điểm ảnh với logo gốc (1x/2x/3x), không tải file gốc | ĐẠT | 51 s |
| Biểu tượng trang (favicon tạm, thu nhỏ từ logo gốc) | ĐẠT | 0 s |
| Phông: chỉ nạp kiểu cần dùng, không nghiêng / đậm giả | ĐẠT | 24 s |
| Bàn phím mọi trang: bỏ qua menu, thứ tự Tab, viền focus, không bị che, bẫy focus menu điện thoại | ĐẠT | 28 s |
| Cấu trúc trang: landmark, một h1, thứ tự tiêu đề, ảnh có mô tả, ngôn ngữ | ĐẠT | 11 s |
| Phóng to 200% / 400% (reflow 320px) | ĐẠT | 20 s |
| Tăng tương phản (prefers-contrast: more) | ĐẠT | 28 s |
| Chế độ màu cưỡng bức (forced-colors) | ĐẠT | 13 s |
| Firefox và WebKit — Firefox: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | BỎ QUA | 0 s |
| Firefox và WebKit — WebKit: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | ĐẠT | 100 s |
| Firefox và WebKit — Edge: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | ĐẠT | 80 s |
| Lighthouse (điện thoại giả lập) | ĐẠT | 44 s |
| Lighthouse trang chủ (hiệu năng, LCP) | ĐẠT | 108 s |
| Lighthouse mọi trang vi/en (ngưỡng đặt sau lần đo đầu) | ĐẠT | 235 s |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 54 s |
| Biểu mẫu liên hệ: máy chủ kiểm dữ liệu, bẫy thư rác, thời gian điền, giới hạn tần suất | ĐẠT | 7 s |
| Biểu mẫu liên hệ: chưa cấu hình / gửi lỗi — báo lỗi, ghi nhật ký, không giả vờ đã gửi | ĐẠT | 23 s |
| Biểu mẫu liên hệ: gửi tới máy SMTP giả cục bộ — đúng hộp thư, đúng nội dung | ĐẠT | 11 s |
| Quy tắc mở rộng: thêm hạng mục con, bật trang riêng | ĐẠT | 92 s |
| Quy tắc mở rộng bước 5: thêm dự án, bài tin, tài liệu bằng file | ĐẠT | 61 s |

Lighthouse trang chủ (trung vị 3 phiên Chrome mới): `/` hiệu năng 96, LCP 2148 ms (các lần 2190/96, 2148/96, 2141/96); `/en` hiệu năng 95, LCP 2210 ms (các lần 2235/95, 2210/95, 2180/96).

Lighthouse mọi trang: 28 trang: hiệu năng 93–100, trợ năng 100–100, thực hành tốt 100–100, SEO 100–100; LCP 756–3246 ms (phần tử LCP là logo ở: /lien-he); TBT ≤ 176 ms; CLS ≤ 0.051; tổng tải 346–471 KiB; không trang nào phải đo lại; ngưỡng (đặt sau lần đo đầu, DAC-TA mục 11): hiệu năng ≥ 90, trợ năng 100, thực hành tốt 100, SEO 100, LCP ≤ 2500 ms khi phần tử LCP là chữ, ≤ 3500 ms khi là ảnh logo (vượt mục tiêu 2,5 s của Google, xem kiem/lighthouse-do.mjs), TBT ≤ 400 ms, CLS ≤ 0.1, tổng tải ≤ 600 KiB; bảng từng trang: bao-cao/kiem/lighthouse-moi-trang.json

Bảng Lighthouse mọi trang sau vòng sửa 1 (hiệu năng / LCP ms / tổng tải KiB; * = đo lại 3 phiên mới, trung vị):

| Trang | Hiệu năng | LCP | Phần tử LCP | Tổng tải |
|---|---|---|---|---|
| `/` | 96 | 2210 | chữ | 471 |
| `/en` | 99 | 1015 | chữ | 459 |
| `/gioi-thieu` | 100 | 756 | chữ | 362 |
| `/en/about` | 100 | 756 | chữ | 350 |
| `/giai-phap` | 100 | 945 | chữ | 401 |
| `/en/solutions` | 100 | 913 | chữ | 389 |
| `/giai-phap/phan-mem` | 100 | 908 | chữ | 427 |
| `/en/solutions/phan-mem` | 100 | 907 | chữ | 427 |
| `/giai-phap/he-thong-nhung` | 99 | 1056 | chữ | 398 |
| `/en/solutions/he-thong-nhung` | 98 | 1057 | chữ | 386 |
| `/giai-phap/an-toan-thong-tin` | 99 | 907 | chữ | 389 |
| `/en/solutions/an-toan-thong-tin` | 99 | 906 | chữ | 377 |
| `/giai-phap/nang-luong` | 100 | 1057 | chữ | 455 |
| `/en/solutions/nang-luong` | 100 | 1057 | chữ | 431 |
| `/du-an` | 100 | 757 | chữ | 416 |
| `/en/projects` | 100 | 757 | chữ | 392 |
| `/tai-lieu` | 100 | 756 | chữ | 358 |
| `/en/literature` | 100 | 756 | chữ | 346 |
| `/tin-tuc` | 99 | 757 | chữ | 415 |
| `/en/news` | 99 | 757 | chữ | 391 |
| `/lien-he` | 93 | 3246 | logo | 396 |
| `/en/contact` | 99 | 759 | chữ | 372 |
| `/chinh-sach-bao-mat` | 98 | 756 | chữ | 364 |
| `/en/privacy-policy` | 100 | 758 | chữ | 352 |
| `/du-an/mau-1` | 100 | 907 | chữ | 416 |
| `/en/projects/mau-1` | 100 | 907 | chữ | 391 |
| `/tin-tuc/mau-1` | 100 | 907 | chữ | 414 |
| `/en/news/mau-1` | 100 | 906 | chữ | 390 |

Các mục đổi ở vòng này: **Logo bản nhẹ**: public/logo/logo-dts-113.png vùng có hình: chênh từng kênh ≤ 0.00, p99 0, lệch màu trung bình 0.00; public/logo/logo-dts-113.png 7.9 KB: chênh với gốc thu cùng cỡ 0.00/255 (dải dọc lớn nhất 0.00, alpha 0.00); public/logo/logo-dts-113.webp vùng có hình: chênh từng kênh ≤ 0.00, p99 0, lệch màu trung bình 0.00; public/logo/logo-dts-113.webp 5.3 KB: chênh với gốc thu cùng cỡ 0.00/255 (dải dọc lớn nhất

**Phông: chỉ**: khai báo: italic 400, italic 500, normal 400, normal 500, normal 600, normal 700; dùng: italic 400, italic 500, normal 400, normal 500, normal 600, normal 700 (28 trang × 1440/390px, bảng lĩnh vực / menu điện thoại mở; kể cả 148 lượt chữ trong SVG nhúng, font-synthesis của từng chữ); italic 400: /en 390px <text class=""> (trong SVG) "Solutions"; italic 500: /en 390px <i class=""> "Phần mềm và chuy

**Bàn phím mọi trang**: 28 trang ở 1440px: "Bỏ qua menu" → <main>; 694 lần dừng Tab, đúng thứ tự DOM, không sót, có viền focus, không bị thanh menu che; 390/768/980px: menu thu gọn mở giữ focus bên trong (30 lần Tab, Shift+Tab / Tab vòng giữa logo và nút menu), Esc đóng và trả focus về nút menu, menu đóng thì Tab không vào mục ẩn

**Trang quản trị Nuxt Studio**: dựng bản máy chủ: 105 địa chỉ dựng sẵn; không khóa: /_studio có, trả 404 "chưa cấu hình đăng nhập"; bản máy chủ trả có nén: /:br, /:gzip, gioi-thieu:br, gioi-thieu:gzip, contact:br, contact:gzip, CbHKBhD2.js:br, CbHKBhD2.js:gzip, entry.BZlE5xWf.css:br, entry.BZlE5xWf.css:gzip; có khóa thử: /_studio → GitHub OAuth (scope "user:email repo", callback /__nuxt_studio/auth/github)

**Firefox và WebKit — Edge**: Edge 158.0.4370.33: 28 trang × 390/1440px (mở được, không lỗi script, không tràn ngang, phông nạp, một h1), menu máy tính (rê, bàn phím, Esc), đổi ngôn ngữ giữ trang, menu điện thoại, biểu mẫu bản tĩnh (vi/en), giảm chuyển động; ảnh: bao-cao/kiem/anh/trinh-duyet/; WebKit của Playwright chỉ xấp xỉ Safari — Safari thật (macOS, iPhone) và Chrome Android thật cần kiểm tay

