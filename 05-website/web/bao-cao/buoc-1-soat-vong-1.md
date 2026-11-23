# Bước 1: soát độc lập, vòng 1

Người soát: agent lớp 2 (DAC-TA mục 12.1), chưa thấy quá trình làm. Ngày 23/11/2026.
Tài liệu đã đọc: `CHI-DAN-CHUNG.md`, `DAC-TA-WEBSITE.md` (toàn văn), `00-so/QUYET-DINH.md`, `bao-cao/buoc-1.md`. Mã đã đọc: toàn bộ `05-website/web/` (trừ `node_modules`, `.nuxt`, `.output`).

## Tóm tắt

| Mức | Số | Mã |
|---|---|---|
| Nặng | 1 | K1 |
| Vừa | 5 | K2, K3, M1, M2, M3 |
| Nhẹ | 11 | K4–K8, M4–M9 |

K = lỗi của bộ kiểm; M = lỗi của mã website.

## Những gì đã làm

1. Chạy `npm run kiem` lần 1 trên mã nguyên trạng: 15/15 mục đạt, mã thoát 0. Khớp với phiếu (Lighthouse lần này cho hiệu năng 100 ở cả hai trang; chênh điểm ảnh vùng logo 6,9 thay vì 6,1).
2. Cố ý làm sai **hai chỗ khác với ba chỗ trong phiếu**, chạy `npm run kiem` (nhật ký: `kiem2.log` trong thư mục tạm của phiên soát):
   - (a) Cắt logo: thêm `clip-path: inset(0 45% 0 0);` vào `.logo` trong `app/components/LogoDts.vue`. Gần nửa phải logo (phần lớn chữ "TS" và "Digital") bị mất ở cả menu lẫn chân trang.
   - (b) Màu tím viết bằng `hsl()`: thêm `--mau-thu: hsl(275 70% 50%)` vào `token.css` và `box-shadow: 0 0 0 3px var(--mau-thu)` vào `.fplate` của chân trang.
   - Kết quả: chỉ **Soát token** trượt, vì (b) bị bắt trong CSS đã dựng (`#8e26d9`, 275°). **Lỗi (a) không bị mục nào bắt**: "Logo trên trang" ĐẠT; "Ảnh chụp so với v9" ĐẠT (chênh 19,1–19,7/255, ngưỡng 28); "Mã băm logo" ĐẠT (file không đổi). Xem K1.
   - Hoàn lại: chép lại ba file từ bản sao lưu, so SHA-256 toàn bộ cây nguồn với lúc trước khi sửa: mọi file nguồn trùng khớp, chỉ khác kết quả trong `bao-cao/kiem/`. Sau đó chạy lại `npm run kiem` lần 3 trên mã sạch: 15/15 đạt, mã thoát 0. `bao-cao/kiem/` hiện là kết quả của lần chạy sạch này. `git status`: chỉ có `?? 05-website/web/` như lúc đầu.
3. Viết một script Playwright riêng (không đặt trong dự án) để mở bản dựng tĩnh và v9 ở 1440 và 390. Script đo DOM của menu, bảng lĩnh vực, menu điện thoại, chân trang, và đọc lỗi console, hreflang/canonical, phần logo bị cắt, hoạt ảnh, thứ tự Tab, menu ở 981/1024/1100/1101.
4. Tính tay tương phản cho các cặp màu chính.

## Phát hiện về bộ kiểm

### K1 — NẶNG — Bộ kiểm không phát hiện logo bị cắt hay bị che một phần
- Vị trí: `kiem/kiem-trang.mjs:164-188` (`kiemLogoTrenTrang`), `kiem/cau-hinh.mjs:47` (`lechDiemAnh: 28`), `kiem/kiem-trang.mjs:395-401`.
- Bằng chứng: lần cố ý làm sai (a) ở trên. Logo bị cắt 45% mà ba mục liên quan vẫn ĐẠT. Nguyên nhân:
  - "Logo trên trang" chỉ thử `elementFromPoint` ở **tâm** ảnh, chỉ so `getBoundingClientRect` (không đổi khi có `clip-path`, `overflow`, `mask`), và chỉ đọc màu nền của `.bar`/`.fplate`.
  - Ngưỡng điểm ảnh 28/255 quá lỏng. Lúc đúng đo được 6–7; khi cắt gần nửa logo chỉ lên 19.
  - Luật 6 của CHI-DAN-CHUNG và DEC-29 ("logo không được bị che hay cắt") là ràng buộc cứng, nên mục này đang báo "đạt" cho điều nó không kiểm.
- Đề xuất:
  1. Kiểm `clip-path`, `mask`, `filter`, `opacity` của ảnh và mọi tổ tiên. Với tổ tiên có `overflow != visible`, so khung của phần có hình (x 0–3848, y 257–1995 của 4201×2045) với khung tổ tiên. Script soát đã làm được việc này, xem mục "Đã kiểm, đạt".
  2. Thử `elementFromPoint` ở lưới nhiều điểm trên phần có hình, không chỉ ở tâm.
  3. Hạ ngưỡng điểm ảnh xuống khoảng 10–12, hoặc so riêng từng nửa trái/phải.
  4. Thêm lỗi "cắt logo" vào nhật ký chứng minh bắt lỗi.

### K2 — VỪA — Mục "Tương phản" báo ĐẠT nhưng phần lớn chữ không được đo
- Vị trí: `kiem/kiem-trang.mjs:150-153`.
- Bằng chứng: ở lần chạy sạch, axe trả `incomplete` (không tự đo được) cho khoảng 100 bộ chọn, gồm gần hết chữ hiện ra:
  - mọi mục menu, nút đổi ngôn ngữ, nút Liên hệ;
  - h1, đường dẫn, tên phụ, dòng "Trang đang dựng";
  - toàn bộ tiêu đề và liên kết chân trang, các dòng thông tin công ty;
  - chữ trong bảng lĩnh vực (`.mm b`, `.mm i`).
  
  Mục này chỉ ghi các chỗ đó vào ghi chú mà vẫn ĐẠT. "425 lượt chữ đạt" là tổng qua 44 lượt trang (khoảng 10 chữ mỗi trang), nên không phải "cả trang". Tính tay: nút Liên hệ chữ trắng trên `#17A3B8` ở cuối dải là **3,01:1**. Lúc rê chuột, ở 60% dải (`#1FA7D8`) là **2,77:1**, ở cuối (`#2DD4BF`) là 1,86:1. Phiếu đã ghi điều này ở "lỗi còn lại 3", nhưng bảng tóm tắt vẫn ghi ĐẠT cho tiêu chí "tương phản ≥ 4,5:1".
- Đề xuất:
  1. Với mỗi nút `incomplete` của luật color-contrast, tự tính tương phản. Lấy màu chữ, dò các điểm màu của nền chuyển sắc (hoặc chụp vùng chữ rồi lấy điểm ảnh nền tối/sáng nhất), lấy giá trị thấp nhất.
  2. Hoặc ít nhất đổi mục này thành TRƯỢT hay "đạt có điều kiện" khi còn `incomplete`.
  3. Đo cả trạng thái rê chuột của nút Liên hệ.

### K3 — VỪA — Soát token không kiểm khoảng cách như DAC-TA mục 12.1 yêu cầu
- Vị trí: `kiem/soat-token.mjs:1-6, 94-127`.
- Bằng chứng: DAC-TA 12.1 ghi "soát token (không có màu, phông, **khoảng cách** ngoài mục 6)". Mục này không kiểm `padding`, `margin`, `gap` hay vị trí. Grep thấy **52 khai báo** khoảng cách viết thẳng bằng px trong `.vue`/`.css` ngoài token.css, ví dụ `ThanhMenu.vue:370` `padding: 11px 18px`, `ThanhMenu.vue:443` `padding: 10px 14px`, `DauTrangTam.vue:171` `padding: 140px 0 72px`, `nut.css:125` `padding: 14px 26px`. Tên mục đã nói thật ("màu, phông, cỡ chữ, điểm gãy, màu tím"), nhưng tiêu chí của phiếu gọi đó là "soát token" đầy đủ.
- Đề xuất: hoặc thêm kiểm khoảng cách (chỉ cho `var(--k-*)`, 0, `auto`, %, hoặc danh sách số đo v9 được phép ghi trong token.css), hoặc ghi rõ trong phiếu là chưa kiểm khoảng cách và báo mục con này "bỏ qua" kèm lý do.

### K4 — NHẸ — Soát màu tím trong nguồn chỉ đọc hex/rgb, danh sách tên màu thiếu
- Vị trí: `kiem/soat-token.mjs:75-80` (`timMau`), `:15-18` (`TEN_MAU`).
- Bằng chứng: lần làm sai (b) dùng `hsl(275 70% 50%)` trong token.css. Bộ kiểm bỏ qua dòng nguồn đó và chỉ bắt được vì trình nén CSS tự đổi sang `#8e26d9`. Danh sách tên màu không có `rebeccapurple`, `blueviolet`, `mediumpurple`, `darkviolet`, `slateblue`... Biểu thức `(^|[\s,(])purple(...)` cũng không khớp `rebeccapurple`. Ngoài token.css thì mọi hàm `hsl()` đều đã bị cấm, nên rủi ro chỉ nằm ở token.css và ở việc trình nén đổi cách viết.
- Đề xuất: `timMau` đọc thêm `hsl()`/`hwb()` và tên màu CSS đầy đủ (148 tên), hoặc cho trình duyệt tính màu của mọi giá trị trong token.css rồi soát sắc độ.

### K5 — NHẸ — Kiểm hreflang chỉ xem có thẻ, không xem có trỏ đúng trang tương ứng không
- Vị trí: `kiem/kiem-trang.mjs:45-50`.
- Bằng chứng: chỉ cần có `vi`/`en` và địa chỉ trả 200. Nếu mọi trang đều trỏ `en` về `/en` thì vẫn đạt. Canonical và x-default không được kiểm. Kết quả thực tế hiện vẫn đúng (xem "Đã kiểm, đạt").
- Đề xuất: so `href` của thẻ hreflang với cặp trong `CAP_TRANG`. Kiểm canonical bằng chính địa chỉ trang, x-default bằng bản tiếng Việt.

### K6 — NHẸ — Kiểm 404 không xem `lang`, kiểm liên kết bỏ qua lỗi console
- Vị trí: `kiem/kiem-trang.mjs:87-96`, `:29`.
- Bằng chứng: trang 404 tiếng Anh có `<html lang="vi">` mà mục vẫn đạt (xem M2). Chỉ bắt `pageerror`, không bắt console error. Thực tế có lỗi `[NUXT_E1005]` ở mọi trang 404 và lỗi tải `/favicon.ico` ở mọi trang.
- Đề xuất: kiểm `lang` trên trang 404. Thu `console` mức error và có danh sách lỗi được phép (nếu có).

### K7 — NHẸ — Ảnh bảng lĩnh vực và menu điện thoại chỉ được lưu, không được so; chiều cao mục menu không được so
- Vị trí: `kiem/kiem-trang.mjs:403-421`, `:296-313`.
- Bằng chứng: hai ảnh menu mở được ghép cạnh nhau nhưng không đo gì. `doKhung` không so chiều cao mục menu, nên lệch ở M1 (6px mỗi mục, 72px cả menu điện thoại) không bị bắt.
- Đề xuất: đo `.ddm` (bề rộng, cao, vị trí so với mục cha), kích thước `.mm`, chiều cao mục menu và chiều cao menu điện thoại, với ngưỡng ±4px.

### K8 — NHẸ — "Giảm chuyển động" chỉ đo trang chủ; không có mục nào cho luật "dừng khi ra khỏi màn hình hoặc thẻ ẩn"
- Vị trí: `kiem/kiem-trang.mjs:191-220`.
- Bằng chứng: chỉ đo `/`, chỉ đếm hoạt ảnh CSS/WAAPI (`getAnimations`). Bước 4 sẽ có SVG, canvas và rAF mà mục này không thấy. DAC-TA 8.3 không có mục kiểm nào. Ở bước 1 việc này chưa gây lỗi, nhưng nên dựng khung ngay vì bước sau "chỉ thêm, không bỏ".
- Đề xuất: đo mọi trang. Thêm mục cuộn dải kêu gọi ra khỏi màn hình và giả lập `visibilitychange`, rồi đòi `playState` là `paused` (xem M3).

## Phát hiện về mã website

### M1 — VỪA — Mục menu cao hơn v9 6px; menu điện thoại dài hơn v9 72px
- Vị trí: `ThanhMenu.vue:284-290, 442-447, 590-593, 366-376`. Mục menu thừa kế `line-height: 1.65` từ `body` (`goc.css:17`).
- Bằng chứng (đo DOM, 1440px, trang Giới thiệu):

  | Thành phần | Bản mới | v9 |
  |---|---|---|
  | Mục menu thường (Trang chủ, Giới thiệu, Dự án...) | cao 45px | 39px |
  | Mục "Giải pháp và sản phẩm" trong bản mới | 39px | — |
  | Nút Liên hệ | 51px | 45px |
  | "Tất cả lĩnh vực" | 46px | 40px |
  | Bảng lĩnh vực | 238px | 232px |

  Nền chuyển sắc của mục đang chọn ("Giới thiệu") vì thế cao hơn v9 và cao hơn mục "Giải pháp" ngay cạnh. Ở 390px, mỗi mục menu cao 49px (v9 43px); menu điện thoại cao **679px** (v9 607px). Mục lĩnh vực hẹp hơn (276 so với 284px), nên tên xuống dòng nhiều hơn (79/98px so với 70/73px). Phiếu ("lỗi còn lại 6": "hơi khác vài px") nói nhẹ hơn thực tế.
- Đề xuất: đặt `line-height` cho mục menu, nút Liên hệ và `.mmall` theo v9 (đo trong file demo), rồi đo lại bằng K7.

### M2 — VỪA — Trang 404 tiếng Anh có `<html lang="vi">`; nút đổi ngôn ngữ ở trang 404 tiếng Việt không có địa chỉ
- Vị trí: `app/app.vue:3-11` (`useLocaleHead` chỉ chạy trong app.vue, còn trang lỗi dựng `error.vue` thay cho app.vue), `nuxt.config.ts:28` (`lang: 'vi'` cố định), `DoiNgonNgu.vue:25-31`.
- Bằng chứng:
  - `/en/no-such-page` và `/en/solutions/phan-mem/abc`: h1 "Page not found", menu và chân trang tiếng Anh, nhưng `document.documentElement.lang === 'vi'`. Trình đọc màn hình sẽ đọc tiếng Anh bằng giọng Việt.
  - `/khong-co`: liên kết EN là `<a class="muc" hreflang="en" ...>` **không có `href`**, vì `switchLocalePath` trả rỗng khi không khớp trang nào. Liên kết không bấm được, không Tab tới được.
  - HTML tĩnh của `404.html` là bản tiếng Việt. Chỉ khi JS chạy thì `/en/...` mới đổi sang tiếng Anh, và console có lỗi `[NUXT_E1005] Error caught during app initialization`.
- Đề xuất: trong `error.vue` gọi `useLocaleHead` hoặc `useHead({ htmlAttrs: { lang } })` theo ngôn ngữ hiện tại. Ở trang 404, cho nút đổi ngôn ngữ trỏ về trang chủ ngôn ngữ kia khi `switchLocalePath` rỗng. Nếu muốn 404 tiếng Anh không cần JS, dựng thêm `/en/404.html` và cấu hình máy chủ phục vụ theo tiền tố (ghi vào bước 7).

### M3 — VỪA — Chuyển động chạy mãi không dừng khi ra khỏi màn hình hoặc thẻ bị ẩn (DAC-TA 8.3)
- Vị trí: `DaiKeuGoi.vue:214-222` (vệt quét nền dải kêu gọi, `infinite`), `nut.css:185-193` (ánh quét nút hổ phách), `ThanhMenu.vue:388-396` (ánh quét nút Liên hệ).
- Bằng chứng: trong `app/` không có `IntersectionObserver`, `visibilitychange` hay `animation-play-state` nào. Đo ở khung 1440×300, khi dải kêu gọi nằm dưới mép màn hình (top 399px): cả ba hoạt ảnh `playState: running`, `currentTime` vẫn tăng. Vệt quét của dải kêu gọi là chuyển động nền đúng nghĩa của luật 8.3. Ở trình duyệt thật, thẻ ẩn thường được giảm nhịp, nhưng mã không tự dừng như đặc tả đòi.
- Đề xuất: viết một composable dùng chung (bước 4 sẽ cần cho lưới hạt): `IntersectionObserver` + `visibilitychange` gắn lớp `dang-dung` → `animation-play-state: paused`. Áp ngay cho `.cta::after`. Hai ánh quét trên nút có thể giữ (nút nằm trong thanh menu luôn thấy), nhưng nút hổ phách trong dải kêu gọi nên dừng theo dải. Bổ sung mục kiểm (K8).

### M4 — NHẸ — Tên phụ trong bảng lĩnh vực không có thuộc tính `lang`, độ đậm khác v9
- Vị trí: `ThanhMenu.vue:173, 336-341`.
- Bằng chứng: trên trang tiếng Việt, `<i>Software and Digital Transformation</i>` không có `lang="en"`; trên trang tiếng Anh, tên tiếng Việt không có `lang="vi"`. `DauTrangTam` có làm việc này, menu thì không (WCAG 3.1.2). Độ đậm `.mm i` là 400, v9 là 500.
- Đề xuất: thêm `:lang="locale === 'vi' ? 'en' : 'vi'"`; đặt `font-weight: var(--do-dam-vua)`.

### M5 — NHẸ — Menu điện thoại không giữ focus: Tab ra khỏi menu mà menu vẫn mở
- Vị trí: `ThanhMenu.vue:91-98`.
- Bằng chứng: mở menu ở 390px, Tab 12 lần thì focus đi qua EN, nút ba gạch, rồi xuống "Trang chủ" (đường dẫn) và "Liên hệ DTS" trong nội dung, trong khi `nav.open` vẫn đúng và thẻ menu che nội dung. Esc và bấm mục thì đóng đúng (đã thử).
- Đề xuất: đóng menu khi focus ra ngoài cụm thanh menu, hoặc giữ vòng Tab trong menu khi đang mở.

### M6 — NHẸ — Lỗi console ở mọi trang: thiếu `/favicon.ico`
- Bằng chứng: `Failed to load resource: 404` cho `/favicon.ico` ở mọi trang; Lighthouse "thực hành tốt" 96. Favicon nằm ngoài phạm vi bước 1 theo phiếu, nhưng lỗi console thì có thể tránh ngay.
- Đề xuất: tạm thêm `<link rel="icon" href="data:,">` hoặc một favicon tạm cắt từ logo (ghi rõ là tạm).

### M7 — NHẸ — Ánh quét phủ lên chữ của nút Liên hệ nằm trên thanh menu trắng
- Vị trí: `ThanhMenu.vue:388-396`.
- Bằng chứng: `::before` là dải trắng 38% quét ngang qua chữ "Liên hệ". Chữ nằm trên nền chuyển sắc của nút, không phải nền trắng, nên theo câu chữ thì không phạm DAC-TA 8.1, và v9 cũng có. Ghi lại để chủ dự án biết: đây là hiệu ứng phủ duy nhất lên vùng có chữ trong khối nền trắng, và lúc quét qua nó làm tương phản của chữ thấp thêm (đã thấp sẵn, xem K2).
- Đề xuất: giữ như v9, hoặc đặt `z-index` để chữ nằm trên lớp quét.

### M8 — NHẸ — "Chờ duyệt" của tiếng Anh chỉ ghi trong JSON
- Vị trí: `i18n/locales/en.json:2` (`_ghiChu`).
- Bằng chứng: luật 4 yêu cầu đánh dấu chờ duyệt, và ghi chú có ở đầu file, đủ cho người sửa nội dung. Trên trang tiếng Anh không có gì cho thấy đó là bản nháp. Tên công ty tiếng Anh (giả định trong TRANG-THAI) hiện ở chân trang mọi trang `/en`.
- Đề xuất: chấp nhận được ở bước 1. Bước 2 nên có trường trạng thái (`da_duyet: false`) trong mô hình nội dung để bộ kiểm đếm được số dòng tiếng Anh chưa duyệt.

### M9 — NHẸ — `aria-expanded` sai nghĩa trên điện thoại
- Vị trí: `ThanhMenu.vue:156`.
- Bằng chứng: trên điện thoại, bảng lĩnh vực luôn hiện trong menu, nhưng `aria-expanded` của mục "Giải pháp" vẫn đổi `true`/`false` theo focus. Trình đọc màn hình sẽ báo "thu gọn" cho một danh sách đang hiện.
- Đề xuất: ở ≤ 980px bỏ `aria-expanded`/`aria-controls`, hoặc luôn đặt `true`.

## Đã kiểm, đạt (không có phát hiện)

- **Địa chỉ trang (mục 4):** 22 trang vi/en đúng bảng; lĩnh vực giữ mã tiếng Việt dưới `/en/solutions/` (đã ghi ở câu hỏi 1 của phiếu). Trang chi tiết trả 404.
- **Đổi ngôn ngữ giữ trang:** trên 10 trang thử, `href` đúng trang tương ứng. Bấm thật ở `/giai-phap/nang-luong` sang `/en/solutions/nang-luong`.
- **hreflang/canonical:** HTML tĩnh (không cần JS) có `x-default`, `vi`, `vi-VN`, `en` trỏ đúng cặp trang; canonical đúng địa chỉ từng trang; `og:locale` đúng. Địa chỉ gốc tạm là `localhost:4173` (đã ghi trong phiếu).
- **Token:** 13 màu mục 6 đúng mã. Các màu phụ khớp CSS của v9 ở những chỗ đã đối chiếu (`.mm i #55607A`, `.foot`, `.copy`, `.fgrid a`, `.cta`, bóng `.bar`, `.top.scr`). Không thấy màu ngả tím. Bo góc 10/14/18. Chữ 17px, giãn dòng 1,65. Không viết hoa toàn bộ, không giãn chữ (chỉ thu hẹp nhẹ như v9).
- **Phông:** 8 file woff2 tự lưu; không có địa chỉ Google Fonts trong bản dựng.
- **Logo:** không bị cắt ở bản nguyên trạng. Script đo phần có hình nằm gọn trong `.bar` và `.fplate`; không tổ tiên nào có `overflow`/`clip-path` cắt vào; nền trắng; kích thước phần có hình 97×44 ở menu, khớp v9 (97×44).
- **Không hiệu ứng nghiêng/phủ vùng chữ trên nền trắng:** chỉ có `translateX` (rê chuột) và M7.
- **Giảm chuyển động:** quy tắc chung ở `goc.css:105-113` tắt mọi `animation`/`transition`. Đo được 0 hoạt ảnh khi bật chế độ này.
- **Bàn phím (máy tính):** Tab vào "Giải pháp" là mở bảng; Tab tiếp đi qua 4 lĩnh vực và "Tất cả lĩnh vực" rồi sang "Dự án"; Shift+Tab quay lại đúng; Esc đóng và trả focus; có liên kết "Bỏ qua menu".
- **Chân trang:** khớp v9 từng px ở 1440 và 390 (khung cột, tiêu đề 18,5px, tấm logo 152×78). Chỉ khác dòng bản quyền đã bỏ chữ "Bản demo giao diện." theo phiếu.
- **Bảng lĩnh vực 1440:** bề rộng 680, mục 322×72, biểu tượng 48px khớp v9. Bảng lệch trái 106px theo mục cha, vì nút VI/EN đẩy menu sang trái (đã ghi trong phiếu). Cao hơn 6px (M1).
- **Menu ở 981, 1024, 1100, 1101px:** một hàng, cao 68px, không tràn.
- **Nội dung:** câu chữ trùng CSV (`chung-lap-lai-*`, `chung-chan-trang-001..003`); `[Điện thoại] · [Email]` giữ ngoặc vuông ở cả hai ngôn ngữ; không thấy thông tin công ty bịa thêm.
- **Lỗi kỹ thuật:** không có `pageerror` ở trang thường; dựng tĩnh 48 địa chỉ, `failOnError: true`; i18n `prefix_except_default`, `detectBrowserLanguage: false`, `customRoutes: 'config'` hợp mục 3, 4.

## Chưa kiểm được

- Cảnh báo hydrate chi tiết: bản dựng production của Vue không in chi tiết lệch hydrate. Chưa chạy `npm run dev` để xem. Ở bản dựng không thấy lỗi nào, trừ trang 404 (M2).
- Firefox, Safari, điện thoại thật, phông Be Vietnam Pro trên máy khác (lớp 3).
- Hành vi khi thẻ trình duyệt bị ẩn thật (chỉ kết luận từ mã và phép đo ra khỏi màn hình, M3).
- Độ dao động của Lighthouse giữa các lần chạy (mới chạy 3 lần).
- Chưa đối chiếu từng màu phụ trong token.css với v9 (chỉ các màu đã nêu ở trên).
- Chưa so ở 768px bằng script riêng (bộ kiểm có so khung ở 768).
