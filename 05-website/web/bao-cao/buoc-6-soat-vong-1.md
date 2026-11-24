# Bước 6 — soát độc lập, vòng 1

Người soát: agent soát độc lập (chưa thấy quá trình làm). Ngày 24/11/2026. Không sửa mã, không commit.
Đã đọc `CHI-DAN-CHUNG.md`, `DAC-TA-WEBSITE.md` (mục 11, 12.1), `buoc-6.md`, các phiếu `buoc-1..5.md` và phiếu soát; xem `git diff HEAD` của `app/`, `kiem/`, `nuxt.config.ts`, `package.json`, `README.md` và các file mới (`kiem/kiem-buoc-6.mjs`, `kiem/tao-anh-doi-chieu.mjs`, `scripts/tao-logo-nhe.mjs`, `public/logo/`, favicon).
Ảnh của người soát: `bao-cao/anh-soat/buoc-6/`. Script tạm của người soát nằm ngoài dự án (scratchpad), không chép vào kho.

## Kết luận

**Chưa đạt, cần một vòng sửa.** Phần trang làm tốt: logo bản nhẹ giữ nguyên màu và tỉ lệ, file gốc không đổi; favicon chỉ thu nhỏ từ logo; nghiêng thật nạp đúng; bẫy focus, Esc, reflow 320px, forced-colors, prefers-contrast, một h1 mỗi trang đều đúng khi người soát tự thử. 42 mục cũ còn đủ, không mục nào bị bỏ. Song song hóa 8.1 không làm mất phép kiểm nào.

Có một lỗi chặn: **`npm run kiem` đầy đủ của người soát trả mã 1.** Mục "Lighthouse trang chủ" trượt vì `/en` có LCP 3,6 s ở cả hai lần đo (U1). Cách "đo lại một lần" không chữa được dao động, vì hai lần đo chạy trong cùng một phiên Chrome nên kết quả đi theo nhau.

Có ba lỗ hổng bộ kiểm do người soát cố ý làm hỏng mà không mục nào trượt:
- logo ngả tím (U2);
- mất bẫy focus ở bề rộng máy tính bảng (U3);
- chữ đậm/nghiêng giả trong SVG (U4).

Có một nhận định sai trong phiếu: máy chủ Nitro không nén gzip (U5). README ảnh đối chiếu ghi sai hai chỗ. Bảng lỗi tổng hợp có mục đã lỗi thời và còn sót vài mục (U7, U8).

## Danh sách lỗi

### U1 — chặn: bộ kiểm đầy đủ trượt; "đo lại một lần" không chống được dao động LCP

**Bằng chứng**

Người soát chạy `npm run kiem` (dựng lại từ đầu) lúc 05:50–06:19 ngày 24/11/2026. Kết quả: **mã thoát 1**, 51 đạt, 1 bỏ qua (Firefox), 1 trượt. Mục trượt là "Lighthouse trang chủ (hiệu năng, LCP)":
- `/en`: hiệu năng 89, LCP 3,6 s;
- phần tử LCP là `section.hero > div.khung > div.chu > p`;
- FCP 1,0 s;
- ngưỡng của mục này là 2,5 s.

Mục đã đo lại một lần theo sửa đổi của bước 6, và cả hai lần đều trượt. Người dựng cũng từng gặp đúng lỗi này (`/en` 3,6 s) ở lần chạy đầu của họ.

Người soát chạy lại Lighthouse riêng (cùng cấu hình, có lượt khởi động, mỗi trang 3 lần liền trong một phiên Chrome):

| Trang | LCP 3 lần liền (ms) | Điểm hiệu năng |
|---|---|---|
| `/en` | 2208 / 992 / 996 | 96 / 96 / 99 |
| `/lien-he` | 3243 / 3247 / 3246 | 91 / 91 / 93 |
| `/gioi-thieu` | 3089 / 3089 / 3088 | **89** / 94 / 93 |
| `/en/solutions/an-toan-thong-tin` | 906 / 907 / 906 | 100 / 100 / 100 |
| `/giai-phap/phan-mem` | 3242 / 907 / 906 | 92 / 100 / 99 |

Ở một phiên Chrome mới ngay sau đó, `/gioi-thieu` đo được 756 ms.

Bảng "mọi trang" của lần chạy đầy đủ cho thấy các trang chậm khác hẳn lần chạy của người dựng:
- `/gioi-thieu`: 757 ms (của người dựng 3017 ms);
- `/tin-tuc`: 3238 ms (của người dựng 770 ms);
- `/en/projects`: 3096 ms (của người dựng 757 ms).

Nhận xét:
- LCP giả lập có hai mức rõ rệt, khoảng 0,76–1,06 s và khoảng 2,9–3,6 s. Trang rơi vào mức nào là do lần chạy, không do trang.
- Trong cùng một phiên Chrome, các lần đo liền nhau thường cho cùng một mức. Vì vậy "đo lại một lần, lấy lần tốt hơn" gần như không có tác dụng.
- Phép đo lại cũng không che lỗi thật: lỗi thật làm mọi lần cùng trượt. Nó chỉ không chữa được dao động.
- Điểm hiệu năng 89 ở `/gioi-thieu` cho thấy ngưỡng hiệu năng ≥ 90 của mục "mọi trang" cũng dễ trượt ngẫu nhiên.

Ngưỡng của hai mục còn không khớp nhau. Mục cũ đặt LCP ≤ 2,5 s cho trang chủ, mục mới đặt ≤ 3,5 s cho mọi trang. Cùng `/en`, lần này mục mọi trang ghi 1048 ms, còn mục trang chủ ghi 3618 ms.

**Cách sửa** (chọn một hướng và ghi vào phiếu)
1. Sửa phép đo:
   - mỗi lần đo lại dùng một phiên Chrome mới (`chromeLauncher.launch` mới);
   - lấy trung vị của 3 lần thay cho "lần tốt hơn trong 2 lần";
   - áp dụng cho cả mục trang chủ, mục mọi trang và mục Lighthouse cũ.
2. Tìm và giảm nguồn của mức 3 s:
   - FCP vẫn 0,76–1,0 s, còn LCP nhảy lên 3,1–3,6 s. Nhiều khả năng đây là lúc vẽ lại sau khi đổi phông (`font-display: swap`) hoặc sau khi logo nạp xong.
   - Có thể thử `<link rel="preload">` cho hai file latin 400/500 dùng ở màn hình đầu, hoặc `font-display: optional` cho kiểu phụ. Nên đo theo cách ở điểm 1, vì người dựng đo bằng cách cũ và kết luận "không đổi".
3. Thống nhất ngưỡng LCP giữa hai mục và ghi lý do. Nếu giữ 3,5 s thì ghi rõ là vượt mục tiêu 2,5 s của Google.

Sau khi sửa, chạy lại đầy đủ ít nhất **hai lần liền** đều đạt.

### U2 — nên sửa: logo bản nhẹ đổi màu nhẹ (ngả tím) không mục nào bắt

**Bằng chứng**

Người soát đẩy kênh đỏ thêm 14/255 ở mọi điểm có hình của cả 8 file `public/logo/logo-dts-*.{png,webp}`, chép sang `.output/public/logo/`, rồi chạy `npm run kiem -- --khong-dung --chi=Logo`. Kết quả: **"Logo trên trang" ĐẠT, "Logo bản nhẹ" ĐẠT**. Số đo:
- file 112/448 so với gốc thu cùng cỡ: 0,92 / 0,91 (ngưỡng 1), dải dọc 1,08 / 1,05 (ngưỡng 2);
- trên trang so với file gốc: 4,59 / 4,75 (ngưỡng 7);
- "Logo trên trang" so với chính file đang dùng: 0,0.

Màu xanh của logo ngả tím thấy được khi đặt cạnh nhau (ảnh `bao-cao/anh-soat/buoc-6/sai-a-logo-goc-trai-sai-phai.jpg`: trái là bản thật, phải là bản làm sai). Chỗ này phạm luật "không màu ngả tím, logo nguyên vẹn". Phép thử offline cho thấy tăng độ sáng 6% (chênh 0,75) cũng lọt.

Nguyên nhân:
- Độ chênh được chia trung bình trên cả ảnh, mà 80% ảnh là lề trong suốt (độ phủ alpha khoảng 0,19). Vì vậy độ lệch màu trên phần có hình bị pha loãng khoảng 5 lần.
- "Logo trên trang" nay so với chính file đang dùng. Mục này chỉ còn bắt lỗi do CSS (cắt, che, phủ), không bắt lỗi trong file.

Các chỗ người soát thử thêm mà bộ kiểm **có** bắt:
- cắt mép phải 3% phần có hình (dải dọc 3,5–4,7 > 2);
- cắt đỉnh 6%;
- xoay sắc độ 12° (chênh 3,35).

Kết luận: cắt mép thì được bắt, đổi màu nhẹ thì không.

**Cách sửa**
- Ở mức file, tính chênh **chỉ trên điểm có hình** (alpha của tham chiếu > 0), không chia cho cả ảnh.
- Thêm phép so màu trung bình có trọng số alpha theo từng kênh, ngưỡng khoảng 1,5/255. Màu trung bình của bản nhẹ hiện lệch gốc ≤ 1,3 (đo: gốc 49,9/46,6/120,6; bản nhẹ 50,1–50,6 / 46,7–47,2 / 121,5–121,9).
- Có thể thêm phần trăm vị 99 của chênh từng điểm.
- Khi sửa xong, cố ý làm lại phép đẩy đỏ +14 để chứng minh mục trượt.

### U3 — nên sửa: bẫy focus chỉ được kiểm ở 390px; ở 768–980px mất bẫy mà không mục nào trượt

**Bằng chứng**

Menu điện thoại dùng cho mọi bề rộng < 981px. Mục "Bàn phím mọi trang" chỉ thử bẫy focus ở 390×844.

Người soát sửa điều kiện trong `ThanhMenu.vue` từ `!laMayTinh.value` thành `window.innerWidth < 600`, dựng lại, rồi chạy `--chi=Bàn phím,Phông,WebKit — WebKit`:
- "Bàn phím", "Bàn phím mọi trang", "WebKit" đều **ĐẠT**;
- trong khi đó, script của người soát đo ở 768px: Tab ra ngoài menu 13/25 lần, Shift+Tab 22/25 lần; ở 980px cũng vậy.

Bản thật (chưa làm sai) đúng ở cả 390 / 768 / 980:
- Tab và Shift+Tab không ra ngoài lần nào trong 25 lần;
- Esc đóng menu, trả focus về nút menu, `aria-expanded="false"`;
- Edge 158 ở 390px cũng đúng.

**Cách sửa:** chạy phần bẫy focus ở 390 và 768, thêm 980 nếu được. Tốn vài giây.

### U4 — ghi nhận (nên sửa nếu rẻ): mục "Phông … không nghiêng / đậm giả" bỏ qua chữ trong SVG

**Bằng chứng**

`kiemPhongCanDung` bỏ qua mọi chữ trong `svg`. Trong khi đó, hình ba tầng, sơ đồ giám sát và màn hình phần mềm là SVG nhúng dùng Be Vietnam Pro. Trên trang thật, các kiểu này đều đã có file phông:
- `normal 400/500/600/700`;
- `italic 400` ("Solutions", "Electricity meters").

Người soát thêm vào `goc.css` hai dòng:

```css
.hart svg text { font-synthesis: weight style; }
.hart svg text[font-style="italic"] { font-weight: 700; }
```

Kết quả: nhãn tầng "Solutions/Software/Hardware" thành nghiêng 700, không có file phông, trình duyệt tự tô đậm giả (đo được `font-synthesis: weight style`, kiểu `italic 700`). Mục "Phông: …" vẫn **ĐẠT**.

Chỗ này cần cố ý mới sai, nên chỉ ghi nhận. Tuy vậy, tên mục và phiếu đang hứa "không nghiêng / đậm giả" cho toàn trang.

**Cách sửa:** trong vòng duyệt chữ, đi thêm `svg text, svg tspan` (lấy `getComputedStyle`, đối chiếu với danh sách kiểu đã khai báo). Kiểm thêm `font-synthesis` tính được của chữ SVG.

### U5 — nên sửa: "Nitro và nginx đều nén" là sai với Nitro; ngưỡng 600 KiB đo trên máy chủ thử có nén

**Bằng chứng**

Phiếu (câu hỏi 12) và chú thích trong `kiem/may-chu-tinh.mjs` viết: nén gzip "như máy chủ thật (Nitro và nginx đều nén)".

Người soát chạy bản máy chủ của chính bộ kiểm (`.output-may-chu/server/index.mjs`, cổng 4179), gửi `Accept-Encoding: gzip, br`:
- `/`, `/gioi-thieu`, một file `/_nuxt/*.js` đều trả **không có `Content-Encoding`**;
- `/` dài 126 253 byte;
- `nuxt.config.ts` không đặt `nitro.compressPublicAssets`, `.output-may-chu/public/_nuxt/` không có file `.gz`.

Bước 5 và bước 7 chạy biểu mẫu bằng bản máy chủ Node. Nếu đặt thẳng Nitro, hoặc đặt sau nginx với cấu hình mặc định (Ubuntu chỉ nén `text/html`, phần `gzip_types` để chú thích), thì tổng tải thật là 710–1016 KiB. Số này lấy từ chính phiếu, lần đo chưa nén, và vượt ngưỡng 600 KiB.

**Cách sửa:**
- Đặt `nitro: { compressPublicAssets: true }` (sinh sẵn `.gz`/`.br`, Nitro trả khi trình duyệt nhận). Sau đó kiểm bằng một phép thử trên bản máy chủ (header `Content-Encoding`).
- Hoặc sửa câu chữ trong phiếu, `may-chu-tinh.mjs` và README thành "bước 7 phải bật nén (nginx `gzip_types` cho JS/CSS/JSON/SVG)", rồi thêm vào bảng lỗi còn lại.

### U6 — nên sửa: Edge có trên máy mà ghi "chưa thử riêng"

**Bằng chứng**

Mục 11 của DAC-TA liệt kê Edge. Edge 158 cài sẵn tại `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`. Người soát chạy Playwright với `executablePath` này trên 5 trang ở 390px:
- mỗi trang một h1, không tràn ngang, phông nạp, không lỗi script;
- bẫy focus đúng (0/20 lần ra ngoài), Esc đóng.

**Cách sửa:** thêm Edge vào mục trình duyệt (dùng lại các phép thử của WebKit), hoặc ít nhất ghi kết quả chạy một lần vào bảng trình duyệt thay cho "kiểm tay".

### U7 — nên sửa: `bao-cao/anh-doi-chieu/README.md` lệch với ảnh

Người soát đã xem bằng Read chín file ảnh: `home-1440`, `home-1920`, `home-390` (hai đoạn cắt), `lien-he-1440`, `lien-he-390`, `he-thong-nhung-1440`, `he-thong-nhung-390` (đoạn cắt), `nang-luong-1440`, `phan-mem-1440`, `du-an-1440`. Bố cục, màu, hình khớp v9; logo nguyên vẹn trên nền trắng ở menu và chân trang. Các chỗ README ghi sai hoặc thiếu:

1. **`he-thong-nhung-1440/390`:** README ghi "Khối 'Phạm vi cung cấp' nền xám — v9 nền trắng". Trên ảnh, cả hai bên đều **trắng**. Lỗi này đã sửa ở bước 3, vòng 2 (V2 trong `buoc-3-soat-vong-2.md`). Bộ kiểm cũng ghi Hệ thống nhúng "trắng/trắng/trắng/xám".
2. **`phan-mem-1440/390`:** README ghi "Khớp", nhưng ảnh cho thấy khối "Dịch vụ phần mềm theo yêu cầu" **trắng** ở bản mới, **xám** ở v9. Đây là khác biệt có chủ ý đã khai báo ở bước 3 (`NEN_KHAC_CO_CHU_Y`) nhưng README chưa ghi.
3. **`home-390`:** README ghi "đầu trang cao hơn ~21px". Ảnh và bộ kiểm cho thấy bằng nhau (390px: đầu trang 1433/1433px). Câu này đã cũ. Dòng "Khác biệt chung" (ở 390px đầu trang chủ cao hơn ~21px) cũng cần sửa.
4. **`nang-luong-1440`:** README ghi khối "Kiểm toán năng lượng" "dùng hình thay thế (tai-san không có hình riêng như v9)". Trên ảnh, hai bên dùng **cùng một hình**, không thấy khác. Nên ghi lại cho đúng: v9 cũng dùng hình này, hoặc chỉ rõ khác ở đâu.

Tổng dung lượng: 25 ảnh JPEG, 7,55 MB (`du` 7,5 MB), khớp với "khoảng 7,4 MB". Có thể chấp nhận cho báo cáo tổng; nếu muốn nhẹ hơn, giảm `quality` ảnh 390/768 cao nhất (`home-390` 0,87 MB, `home-768` 0,96 MB).

### U8 — nên sửa: bảng "Lỗi còn lại — tổng hợp sáu bước" có mục lỗi thời và còn sót

Đã đối chiếu với `buoc-1..5.md` và các phiếu soát.

**Lỗi thời (ghi [còn] nhưng đã sửa):**
- **#16** Hệ thống nhúng "Phạm vi cung cấp nền xám, Kết quả bàn giao chìm": đã sửa ở bước 3, vòng 2. Nên chuyển thành [đã sửa ở bước 3, vòng 2] và thay bằng khác biệt còn lại thật: Phần mềm, khối dịch vụ trắng so với v9 xám.
- **#17** "ở 390px đầu trang chủ +21px": nay 1433/1433. Chỉ còn đầu trang con +6px.

**Sót:**
- Bước 4, soát S6 (chuyển tiếp khi rê chuột không dùng transform/opacity, như v9) và S7 (lệch khoảng cách nhỏ do phông): ghi nhận, không sửa, không có trong bảng.
- Bước 6, mới: U1 (dao động Lighthouse, bộ kiểm trượt), U5 (bản máy chủ không nén), Edge chưa vào bộ kiểm (U6).
- Bước 6, mới: logo 112px có tỉ lệ 112×55 (chiều cao làm tròn từ 54,52), trình duyệt ép về 4201:2045 nên méo dọc 0,9% (khoảng nửa điểm ảnh ở 1x). Không thấy bằng mắt; ghi nhận, hoặc đổi bề rộng sang 113 (113×55, lệch 0,1%).

Các lỗi ghi nhận khác của phiếu soát bước 1–5 đều đã sửa trong phiếu duyệt tương ứng: N1–N5 của bước 1; T1–T12, M1, M6 của bước 5; L1–L8, V1–V3 của bước 3; S1–S5 của bước 4.

### U9 — ghi nhận: chú thích, ghi chú mục "Logo trên trang" nói "so với logo gốc" nhưng nay so với file đang dùng

`kiem/kiem-trang.mjs` dòng 287 vẫn viết: "Phần so điểm ảnh dưới đây vẫn so với file gốc 1,47 MB". Dòng 314 in "chênh với logo gốc 0.0/255", nên kết quả `ket-qua.md` cũng in câu đó. Thực tế mục này nay so với chính bản nhẹ đang dùng (câu hỏi 3 của phiếu). Ai đọc báo cáo sẽ hiểu nhầm là logo khớp file gốc tuyệt đối.

**Cách sửa:** đổi chú thích và ghi chú thành "chênh với file logo đang dùng (bản nhẹ)".

### U10 — ghi nhận: Firefox BỎ QUA — lý do có thật

Người soát tự chạy `firefox.launch()`: lỗi `spawn UNKNOWN`. Chạy thẳng `firefox.exe` từ `ms-playwright\firefox-1572` báo lỗi side-by-side. Nhật ký Application (SideBySide) ghi: "Dependent Assembly mozglue … could not be found". File `mozglue.dll` có trong thư mục, nên đây là lỗi nạp assembly của Windows bản 26300, không phải thiếu file. Máy không cài Firefox thường. Ghi BỎ QUA kèm lý do là đúng luật; vẫn cần kiểm tay Firefox thật như phiếu đã ghi.

WebKit được kiểm thật trên 28 trang × 2 bề rộng, menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, và có bắt lỗi (S11 của người dựng). Tuy vậy WebKit không thử bẫy focus (U3).

## Kết quả các phần soát khác (không lỗi)

**Logo bản nhẹ, file gốc**
- `public/logo-dts.png` có SHA-256 `920c5c19…`, đúng bằng bản ở HEAD.
- Tám file bản nhẹ:
  - phần có hình của mọi cỡ bắt đầu ở x = 0, kết thúc đúng chỗ tỉ lệ với gốc (gốc: x 0–3847, y 257–1994);
  - không cắt;
  - PNG và WebP trùng điểm ảnh;
  - không có hồ sơ màu ICC (gốc cũng không);
  - màu trung bình lệch gốc ≤ 1,3/255.
- Chênh với gốc thu cỡ khác bằng bộ lọc `mitchell`: 1,1–3,7 (vì khác bộ lọc). Đủ nét ở 1x/2x/3x, vì Chrome chọn bản ≥ bề rộng hiện × mật độ; mục kiểm có đo.

**Favicon**
- `scripts/tao-logo-nhe.mjs` chỉ `extract` phần có hình (3848 × 1738, đúng khung) rồi `resize` lên nền trắng, không vẽ gì mới.
- Màu trung bình của favicon gần trắng với các sọc xanh, đúng kỳ vọng của một bản thu nhỏ.

**Phông**
- Nạp nghiêng thật 400/500, latin và vietnamese, có `unicode-range`; `font-synthesis: none` ở `body` (kế thừa vào SVG).
- Mỗi trang chỉ tải thêm 22–43 KB phông nghiêng: `/` 43 KB (latin 400 + 500); `/gioi-thieu`, `/lien-he` 22 KB; `/en/news/mau-1` 34 KB. Không nặng quá mức.

**Trợ năng (Playwright, Chrome cài trên máy)**
- Bẫy focus và Esc ở 390, 768, 980px: đúng (xem U3).
- Reflow 320×256 trên `/`, `/lien-he`, `/giai-phap/nang-luong`, `/en/solutions/an-toan-thong-tin`, `/du-an/mau-1`:
  - không cuộn ngang, không phần tử nào thò ra ngoài;
  - menu mở cao 146px, có `overflow-y: auto`;
  - mọi mục Tab tới đều trong màn hình.
- Forced-colors tối và sáng:
  - tấm nền logo giữ trắng;
  - hình minh họa giữ màu gốc trên khung nền tối;
  - nút còn viền 2px màu hệ thống;
  - viền focus thẻ lĩnh vực 3px màu Highlight.
  - Ảnh: `forced-toi-nang-luong-dau.jpg`, `forced-sang-trang-chu-dau.jpg`, `forced-toi-390-menu.jpg`, `forced-focus-the-linh-vuc.jpg`.
  - Lưu ý: ảnh chụp cả trang (`fullPage`) của Playwright làm mất giả lập forced-colors, nên người soát chỉ dùng ảnh khung nhìn.
- prefers-contrast: nút chính hổ phách sáng, chữ trắng trên nền tối.
- Tiêu đề: 25 trang (gồm hai trang 404) đều có đúng một h1, không nhảy bậc.

**Bộ kiểm**
- 42 mục của HEAD còn đủ (bốn mục so khung đổi tên vì thêm bề rộng). Có 11 mục mới; tổng 53.
- Mục 8.1 chạy song song cho đúng số phép đo như tuần tự ở HEAD:
  - 1440px: 125 khối, 633 lần rê, 4996 lần so nền;
  - 390px: 125 khối, 684 lần rê, 5724 lần so nền.
- Các mục bị nới, có lý do trong phiếu:
  - "Logo trên trang": đổi chuẩn so sánh (xem U2, U9);
  - "Lighthouse trang chủ": thêm lần đo lại (xem U1);
  - bước 5: bỏ h2 của thẻ khỏi phép so tiêu đề (có chủ ý, hợp lý).

## Thao tác của người soát và hoàn trả

- Lần chạy đầy đủ, nhật ký tóm tắt ở trên. Chạy riêng:
  - sai A (logo đỏ +14), `--chi=Logo`;
  - sai B + C (bẫy focus < 600px; nghiêng/đậm giả trong SVG), dựng lại, `--chi=Bàn phím,Phông,WebKit — WebKit`.
- Hoàn trả:
  - 16 file logo (`public/logo/`, `.output/public/logo/`) chép lại từ bản sao, `sha256sum -c` khớp 16/16;
  - `ThanhMenu.vue` và `goc.css` chép lại, mã băm khớp, rồi `nuxt generate` lại;
  - mã băm 167 file của `app/ kiem/ scripts/ public/ nuxt.config.ts package.json` giống hệt trước khi soát;
  - `git status` (ngoài `bao-cao/`) giống trước.
- Máy chủ người soát tự mở (tĩnh 4177, Nitro 4179) đã dừng. Không đụng cổng 4185/4186.
- **Lưu ý cho phiên điều phối:** `bao-cao/kiem/` (`ket-qua.md`, `ket-qua.json`, ảnh) đã bị các lần chạy của người soát ghi đè. Lần ghi cuối là lần chạy riêng `--chi`, nên `ket-qua.md` hiện ghi BỎ QUA cho đa số mục. Cần chạy lại `npm run kiem` đầy đủ sau vòng sửa trước khi commit.
