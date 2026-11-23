# Bước 4: soát độc lập, vòng 1

Người soát: agent soát độc lập, 23/11/2026. Không sửa mã, không commit. Đã đọc `CHI-DAN-CHUNG.md`, `DAC-TA-WEBSITE.md` (mục 4–8, 11, 12.1), `buoc-4.md`, `buoc-3.md`, `buoc-3-soat-vong-2.md` (L6–L8), diff của 24 file đã sửa và 8 file mới.

## Kết luận

**Đạt, không có lỗi chặn.** Có 4 lỗi nên sửa (S1–S4). Ba trong số đó là lỗ hổng của bộ kiểm hoặc lệch nhỏ kế thừa từ bước 3. Còn 5 mục ghi nhận.

- Trang chủ khớp v9 ở 390, 768 và 1440px: cùng thứ tự 6 khối, cùng nền (tối / trắng / xám / trắng / xám / tối), cùng cỡ chữ, màu và vị trí đầu trang (lệch 0px ở 1440/768). Chỉ lệch chiều cao vài khối, đã giải thích ở S4.
- Danh sách chuyển động mục 8 đủ, không thêm vật trang trí. Mọi chuyển động tắt khi giảm chuyển động và dừng khi ra khỏi màn hình. Phần tử HTML chỉ chạy transform/opacity.
- L6, L7, L8 đã sửa thật.
- `npm run kiem`: 34/34 đạt, mã thoát 0.
- Thử làm hỏng 3 chỗ: bộ kiểm bắt được 1, bắt nhờ may 1, bỏ lọt 1 (S1, S2).

## Danh sách lỗi

### S1 — nên sửa (bộ kiểm): bỏ chặn giảm chuyển động ở quầng theo con trỏ mà không mục kiểm nào trượt

- **Bằng chứng:** đã thử bỏ `|| giamChuyenDong()` ở `DauTrangChu.vue:49` (`khiDiChuot`) rồi dựng lại. Khi máy đặt giảm chuyển động, quầng vẫn chạy theo con trỏ. Số đo bằng script riêng: sau khi rê chuột, `style.transform` của `[data-quang-con-tro]` là `translate(calc(-50% - 136.8px), calc(-50% + 155.6px))`; bản đúng thì rỗng.
- Cả bốn mục đều đạt: "Giảm chuyển động", "Chuyển động SVG, lưới hạt", "Trang chủ: chuyển động chỉ transform/opacity", "Trang chủ: dừng chuyển động". Lý do: `kiemGiamChuyenDong` chỉ đếm `document.getAnimations()` và thuộc tính transition/animation. Quầng dịch bằng style viết thẳng từ script, không phải hoạt ảnh.
- **Mã hiện tại đúng.** Lỗi nằm ở chỗ bộ kiểm không giữ được quy tắc mục 8.2 cho chuyển động điều khiển bằng script.
- **Cách sửa:** trong `kiemGiamChuyenDong` (hoặc mục dừng chuyển động của trang chủ), mở `/` và `/en` ở chế độ `reduce`, rê chuột qua vài điểm của `[data-dau-trang-chu]`. Ghi `transform` tính được của mọi phần tử trong đầu trang trước và sau khi rê, rồi báo lỗi nếu có phần tử đổi. Áp tương tự cho `.part` (dịch theo con trỏ) của `DauTrangCon`.

### S2 — nên sửa (bộ kiểm): đổi màu nút chính đầu trang không bị mục so khung hay soát token bắt

- **Bằng chứng:** đã thử thêm `.btns .nut-ho-phach { background: var(--mau-xanh-phu); color: var(--mau-trang) }` vào `DauTrangChu.vue`, tức nút hổ phách đổi sang xanh.
  - "Trang chủ: ảnh chụp và khung so với v9": **đạt**. Mục này chỉ đếm số nút.
  - "Soát token": đạt, vì màu vẫn lấy từ token.
  - axe: đạt.
  - Chỉ "Tương phản đo bằng điểm ảnh" trượt, ở đúng một chỗ: `390px /en quầng theo con trỏ ở đoạn mô tả: "Areas of expertise" 4.20:1`. Bắt được nhờ may: nếu đổi sang `--mau-xanh-chu-dao` (#1B3FA0, tương phản cao) thì mọi mục đều đạt.
- **Cách sửa:** trong `kiemKhungTrangChu`, so màu nền và màu chữ tính được của các nút với v9. Gồm hai nút đầu trang (`.hero .btns a`), nút giải pháp tiêu biểu, nút dải kêu gọi, "Liên hệ DTS →" của "Yêu cầu khác". Thêm màu nền của `.eyebrow`, `.caps` và màu của `h1 em`. Cho sai lệch ±4/255.

### S3 — nên sửa: chữ tiếng Việt trong hình SVG ở `/en` không gắn `lang="vi"`; mục kiểm vi/en bỏ qua cả hình

- **Bằng chứng** (`/en`, 1440px, duyệt mọi nút chữ không nằm trong `[lang="vi"]`):
  - Nhãn hình ba tầng là `<text>` "Giải pháp", "Phần mềm", "Phần cứng".
  - Nhãn sơ đồ giám sát là `<text>` "Công tơ điện", "Máy chủ web", "Người dùng".
  - `<svg aria-label="Sơ đồ: công tơ điện, gateway, máy chủ web, người dùng">` nằm trong `div.cuon role="img"` có nhãn tiếng Anh. Vì cha là `role="img"`, trình đọc màn hình không đọc nhãn con, nên ảnh hưởng nhỏ. Dù vậy, `/en` vẫn chứa thuộc tính tiếng Việt và có hai `role="img"` lồng nhau.
  - Cách trình bày hai ngôn ngữ (chữ Việt, dưới là tiếng Anh nghiêng) đúng như v9. Chỉ thiếu khai báo ngôn ngữ.
  - `kiem/kiem-trang-chu.mjs:146` xóa mọi `svg` trước khi tìm chữ Việt. Vì vậy câu "/en không còn chữ tiếng Việt ngoài tên phụ lang=vi" trong phiếu chưa đúng hẳn.
- **Cách sửa:**
  1. `scripts/chuyen-svg.mjs` (hoặc `HinhSvg`) gắn `lang="vi"` cho `<text>` tiếng Việt và `lang="en"` cho dòng tiếng Anh, theo cặp nhãn.
  2. `SoDoGiamSat`: thẻ `svg` bên trong đặt `aria-hidden="true"` và bỏ `role="img"`/`aria-label`, vì `div.cuon` đã mang tên theo ngôn ngữ.
  3. Mục kiểm vi/en chỉ bỏ `style`/`script`, giữ `svg` và soát cả `aria-label`, `alt`, `title`.

### S4 — nên sửa (kế thừa bước 3): khối "Lĩnh vực hoạt động" cao hơn v9 21 / 26 / 46px (1440 / 768 / 390)

- **Bằng chứng** (số đo DOM, `bao-cao/anh-soat/buoc-4/so-do-khoi.json`, ảnh `canh-nhau-1440.jpg`):

  | Khối | Mới | v9 | Chênh |
  |---|---|---|---|
  | Lĩnh vực hoạt động, 1440px | 1183 | 1162 | +21 |
  | Lĩnh vực hoạt động, 768px | 1916 | 1890 | +26 |
  | Lĩnh vực hoạt động, 390px | 3328 | 3282 | +46 |

  Thẻ lĩnh vực cao 720 so với 706px. Đo từng phần trong thẻ thứ nhất:
  - `.ten-phu-nho` cao 46px, v9 `.en` cao 36px. Mới `line-height: 23.1px` (`--gian-dong-noi-dung` 1,65, `app/assets/css/khoi.css:104`); v9 `line-height: normal`.
  - `.more` cao 35 so với 30px, `.gno` cao 35 so với 29px, cùng nguyên nhân.
  - Các khối khác chỉ lệch +4 đến +10px (Quy trình, Tin tức) do khác số đo phông.
- **Cách sửa:** `.ten-phu-nho`, `.gno`, `.lien-ket-them` đặt giãn dòng gọn (ví dụ `--gian-dong-gon`, khoảng 1,3) cho gần `normal` của v9. Việc này cũng làm thẻ ở `/giai-phap` khớp hơn. Mục kiểm khung trang chủ chưa so chiều cao từng khối, chỉ so đầu trang (±24px). Nên thêm so chiều cao khối ±12px như mục trang lĩnh vực.

### S5 — ghi nhận: số đo v9 trong phiếu không lặp lại được

- Phiếu ghi v9 ở 1440px, CPU chậm 4 lần: 239 khung/5 s, p95 33,4 ms, "v9 khoảng 48 khung/s". Lần chạy `npm run kiem` của tôi đo v9 cùng cách ra **301 khung/5 s, p95 16,8 ms** (`ket-qua.md`, mục "chuyển động chỉ transform/opacity").
- Như vậy câu "bản mới giữ 60 khung/s còn v9 khoảng 48" chưa đứng vững. Còn đúng là bản mới tốn ít việc luồng chính hơn: 2843 so với 4703 ms/5 s.
- **Đề xuất:** sửa đoạn đó trong phiếu, chỉ giữ so sánh việc luồng chính và ghi rằng số khung trên Chrome không giao diện dao động.

### S6 — ghi nhận: chuyển tiếp khi rê chuột không dùng transform/opacity

Gồm:
- `.caps a` (background)
- `.caps .hx` (filter drop-shadow)
- `.ncard` (box-shadow, border-color)
- `.nut-kinh:hover` (background)

Chỉ chạy khi rê chuột, giống v9, và mục kiểm đã ghi rõ là không tính chuyển tiếp khi rê. Chấp nhận được. Nếu muốn chặt hơn: ánh sáng của biểu tượng có thể làm bằng một lớp phát sáng đổi opacity.

### S7 — ghi nhận: lệch nhỏ về khoảng cách

- 768px: "Xem tất cả →" cách tiêu đề "Tin tức và sự kiện" xa hơn v9 khoảng 5px.
- Quy trình +4 đến 6px, Tin tức +6 đến 10px, do số đo phông Be Vietnam Pro (v9 không nạp phông).

Không cần sửa.

### S8 — ghi nhận: mẹo LCP `opacity: .01`

Chữ đầu trang trồi lên từ `opacity: .01` (`DauTrangChu.vue`, `@keyframes troi-len`) để Chrome tính LCP vào đoạn mô tả. Nhìn không khác, đã ghi trong phiếu. Đây là cách lách theo phép đo. Chỗ nặng thật vẫn là logo 1,47 MB: Lighthouse mục cũ đo `/` lần này được **78, LCP 4,0 s**. Việc làm nhẹ logo nên đưa vào bước 6.

### S9 — ghi nhận: mục "Chuẩn bị Cổng 3" đủ dùng, nên bổ sung ba điểm

Mục này đã đủ để duyệt: lệnh chạy thử, đường ảnh đặt cạnh nhau, 13 việc nhìn tay khớp với mục 8 và các quyết định chờ chủ dự án. Nên thêm:

1. Gom các "khác v9 có chủ ý" vào ngay danh sách nhìn tay, thay vì để ở "Lỗi còn lại" mục 2. Gồm:
   - cụm chuyển sắc hòa bằng opacity;
   - kính dải lĩnh vực có lót tối, tên phụ #CFE0FF;
   - ghi chú trang Phần mềm cách nút 44px;
   - đầu trang 390px cao hơn 21px;
   - S4 nếu chưa sửa.
2. Ghi rằng `bao-cao/kiem/anh/` bị xóa và chụp lại mỗi lần `npm run kiem` (thư mục ảnh của tôi cũng bị xóa trong lúc chạy). Chủ dự án nên xem ảnh sau lần chạy cuối, hoặc phiên điều phối chép ảnh duyệt ra chỗ cố định.
3. Việc 13 (đối chiếu trong Project DTS_Brand) nên nói rõ mang gì: ba ảnh `canh-nhau-*.jpg` và danh sách khác biệt có chủ ý.

## 1. Đối chiếu trang chủ với v9

Chụp toàn trang bằng Playwright và Chrome, bản tĩnh dựng từ mã hiện tại. Phục vụ bằng máy chủ tĩnh riêng. v9 bỏ dải "Bản demo" 36px (59px ở 390) khi ghép ảnh.

Ảnh đặt cạnh nhau (trái: mới, phải: v9) ở `bao-cao/anh-soat/buoc-4/canh-nhau-{1440,768,390}.jpg`. Số đo từng khối ở `so-do-khoi.json`.

Chiều cao khối (px, mới/v9):

| Khối | 1440 | 768 | 390 |
|---|---|---|---|
| Đầu trang (tối) | 820/820 | 1245/1245 | 1454/1433 (có chủ ý, câu hỏi 11) |
| Lĩnh vực hoạt động (trắng) | 1183/1162 | 1916/1890 | 3328/3282 (S4) |
| Giải pháp tiêu biểu (xám) | 1024/1024 | 1307/1301 | 1555/1549 |
| Quy trình (trắng) | 492/488 | 853/847 | 951/951 |
| Tin tức (xám) | 673/667 | 2159/2149 | 1450/1441 |

Đầu trang khớp từng số đo:

| Thành phần | Số đo (cả mới và v9) |
|---|---|
| h1 | 43px / 30px, giãn dòng 51,6 / 36px, khoảng chữ −1,075px, cùng rộng 575 / 540 / 334px |
| Đoạn mô tả | 18px, #CFE0FF, rộng 540px |
| Nhãn | 15px, #BDEBFF |
| Hai nút | hổ phách #FFC21A chữ #0B1B3F; kính trắng 7%; 16px, đệm 14/26px, bo 10px |
| Hình ba tầng | x = 338 / 304 / 218 |
| Dải lĩnh vực | cao 124 / 163px; ở 390px là 390 so với 368px |

Nhìn ảnh: bố cục, màu, thứ tự khối, cụm "tối ưu năng lượng" xanh ngọc, thẻ tin, quy trình (ngang ở 1440, trục dọc ở 768/390) đều trùng. Khác biệt chưa có trong phiếu chỉ là S4 và S7.

## 2. Luật mục 8 và danh sách chuyển động

Kiểm bằng `document.getAnimations()` trên `/` ở 1440px, chế độ bình thường và giảm chuyển động. Bộ kiểm cũng đo riêng.

| Mục 8 | Có | Ghi chú |
|---|---|---|
| Ba tầng: xung sáng từ dưới lên | Có | 14 cặp `cd-ba-tang-N-b/m` (transform + opacity) |
| Ba tầng: vòng đo quét | Có | `.gz`, stroke-dasharray như v9 |
| Ba tầng: vi mạch nhấp sáng | Có | `.pl`, opacity |
| Ba tầng: dòng chạy trên đường mạch | Có | `.trc`, `.flow`, stroke-dashoffset |
| Ba tầng: nhấp nhô | Có | `.fl f1–f3`, transform |
| Lưới hạt nối nhau | Có | Số đo khớp script v9 (18–64 hạt, /26000px², nối < 140px, tốc độ .28, màu .75/.26) |
| Quầng theo con trỏ chỉ trên nền tối | Có | `.hglow` nằm trong `section.hero`, overflow hidden |
| Sơ đồ: gói tin chạy | Có | |
| Quy trình: đường đứt, nút nhấp sáng | Có | Đã đổi sang transform |
| Hiện dần, chữ trồi lên, vạch dưới tiêu đề | Có | |
| Rê chuột (nút, thẻ, liên kết) | Có | |

- **Không SMIL:** không có `<animate>` trong `app/assets/hinh/*.svg` và bản dựng.
- **Giảm chuyển động:** 0 hoạt ảnh, 0 requestAnimationFrame trong 2 giây. Quầng đứng yên (style rỗng). Luật CSS chung ở `goc.css:105`.
- **Ra khỏi màn hình:** khi cuộn tới y = 2600, đầu trang dừng hết và lưới hạt 0 requestAnimationFrame/2 s. Chỉ còn chạy Quy trình (đang hiện) và ánh quét nút Liên hệ trên menu (bước 1, menu luôn hiện).
- **Chỉ transform/opacity trên HTML:** mọi keyframe HTML chạy chỉ dùng transform/opacity. Ba hiệu ứng background-position cũ đã đổi sang transform đúng quãng đường. Ngoại lệ là chuyển tiếp khi rê chuột (S6).
- **Không màu ngả tím:** soát token đạt (1894 mã màu). Màu mới có sắc độ lớn nhất là `--mau-chu-ngay` #5B5F7A, sắc độ 232°, ngoài dải 250–335°, cùng mã v9 `.ncard .date`.
- **Logo:** đạt, chênh 0,0/255 so với logo gốc, nền trắng.
- **Không phủ, không nghiêng chữ nền trắng:** mục 8.1 đạt ở 2 bề rộng với 7925 lần so nền. Thử nghiêng thẻ tin khi rê chuột thì bị bắt (xem phần thử làm hỏng).
- **Không vật trang trí ngoài v9:** lớp nền `.hero::before/::after`, `.hnet`, `.hglow`, `.scanl` đều có trong v9. Không thấy thêm gì.

## 3. Kiểm `/en`

- Không còn chữ tiếng Việt ngoài thanh menu/chân trang có `lang`. Riêng chữ trong SVG thì có (S3).
- Ngoặc vuông giữ ở cả hai ngôn ngữ (11 chỗ mỗi trang): `[Ngày đăng]` ↔ `[Publication date]`, `[Tiêu đề bài viết 1–3]` ↔ `[Article title 1–3]`, `[Điện thoại]` ↔ `[Phone]`, `[Email]`.
- So với CSV (`home-001` … `home-040`): tiếng Việt trùng từng câu. Tiếng Anh là bản dịch sát, không thêm ý. `nhan_manh` là đánh dấu cụm có sẵn trong câu, không phải câu mới. 38/38 file còn `en_da_duyet: false`.
- `title` và `description` ở `/en` đúng tiếng Anh, `lang="en"`.

## 4. L6, L7, L8

- **L6:** đã sửa. `nuxt.config.ts` đọc theo `THU_MUC_DU_AN = dirname(fileURLToPath(import.meta.url))`, duyệt đệ quy và lấy `d.linh_vuc`. Không còn `process.cwd()` (chỉ còn trong chú thích).
- **L7:** đã sửa. `kiem-linh-vuc.mjs` chạy `for (const be of [1440, 390])`, rê lên từng dòng: 466 + 491 lần rê, 7925 lần so nền. Ngưỡng 3/255 giữ nguyên như soát bước 3 đã chấp nhận.
- **L8:** đã sửa. `hien-dan.ts` kiểm `if (e.target !== el) return`, gỡ listener sau khi xong.

## 5. `npm run kiem`

Chạy lúc 22:10 23/11/2026, dựng lại từ đầu, khoảng 23 phút: **34/34 ĐẠT, mã thoát 0**.

| Mục | Kết quả |
|---|---|
| Kiểm kiểu; dựng (66 địa chỉ); khóa dịch; nội dung; vi/en; CSV; ngoặc vuông; token; logo; phông | ĐẠT |
| Liên kết (632 thẻ); bản dịch; logo trên trang; ảnh chụp; khung menu; bề rộng; bàn phím | ĐẠT |
| Tương phản axe (1935); tương phản điểm ảnh (3836 dòng, thấp nhất 4,75:1) | ĐẠT |
| Giảm chuyển động (0 hoạt ảnh / 22 trang); dừng chuyển động | ĐẠT |
| Trang lĩnh vực; chuyển động SVG; câu hỏi; SEO | ĐẠT |
| 8.1 không phủ / nghiêng (443 s) | ĐẠT |
| Trang chủ: khung (820/820, 1245/1245, 1454/1433) | ĐẠT |
| Trang chủ: nội dung vi/en | ĐẠT |
| Trang chủ: transform/opacity, khung hình (p95 16,8–16,9 ms, 0 long task) | ĐẠT |
| Trang chủ: dừng chuyển động (50 hoạt ảnh lặp) | ĐẠT |
| Lighthouse cũ (`/` 78, LCP 4,0 s; `/en/about` 100; năng lượng 100) | ĐẠT |
| Lighthouse trang chủ (`/` 96, LCP 1,4 s, TBT 217 ms; `/en` 99) | ĐẠT |
| Studio; quy tắc mở rộng | ĐẠT |

## 6. Thử làm hỏng (chỗ người dựng chưa thử)

Sao lưu `DauTrangChu.vue`, `TheTin.vue` và `bao-cao/kiem/`, sửa ba chỗ cùng lúc, `nuxt generate`. Sau đó chạy riêng `soatToken`, `kiemGiamChuyenDong`, `kiemChuyenDongHinh`, `kiemKhungTrangChu`, `kiemHieuNangChuyenDong`, `kiemTuongPhan`, `kiemTuongPhanDiemAnh`, `kiemKhongPhuChu` bằng script tạm ở thư mục nháp.

| Lỗi cố ý | Kết quả |
|---|---|
| T1: quầng theo con trỏ không tắt khi giảm chuyển động (bỏ `giamChuyenDong()` ở `khiDiChuot`) | **Bỏ lọt:** mọi mục đạt (S1) |
| T2: nút "Lĩnh vực hoạt động" đầu trang đổi từ hổ phách sang xanh `--mau-xanh-phu` | **Chỉ bắt nhờ may:** khung, token, axe đạt; tương phản điểm ảnh trượt 1 chỗ (4,20:1) (S2) |
| T3: thẻ tin khi rê chuột `skewX(-2deg)` | **Bắt được:** 8.1 trượt 6 lỗi ("chữ bị xoay/nghiêng", 1440 và 390) |

Hoàn lại bằng bản sao lưu:
- `sha256sum -c`: cả hai file OK.
- `bao-cao/kiem/` chép lại nguyên như sau lần chạy đầy đủ (`diff -rq` không khác).
- `git status --short` trùng với trước khi thử.
- Đã `nuxt generate` lại từ mã sạch.

Lưu ý: lần chạy `npm run kiem` của tôi đã ghi đè ảnh và `ket-qua.md` trong `bao-cao/kiem/` bằng kết quả mới nhất (34/34 đạt), như luật chỉ giữ lần chạy mới nhất.

## 7. Chuẩn bị Cổng 3

Đủ để chủ dự án duyệt. Đề xuất bổ sung ở S9.
