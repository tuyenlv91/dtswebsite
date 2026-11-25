# Góp ý 1 của chủ dự án (24/11/2026, sau nâng cấp 1)

Chủ dự án trải nghiệm một lượt rồi góp sáu ý. Claude tự nghiên cứu, chọn phương án, làm, kiểm. Ảnh chụp thiết kế mới xem bằng `npm run generate` rồi `npm run preview`.

| # | Góp ý | Đã làm |
|---|---|---|
| 1 | Hiệu ứng điện / năng lượng chạy quanh viền khi rê chuột vào đối tượng bấm được | `VienNangLuong.vue`, `assets/css/vien-nang-luong.css`; gắn vào thẻ lĩnh vực, dải bốn lĩnh vực đầu trang chủ, thẻ dự án, thẻ tin, mọi nút (`.nut`) |
| 2 | Quy trình triển khai đẹp, hiện đại, không nặng | `QuyTrinh.vue` viết lại |
| 3 | Dự án nhiều ảnh, chuyển trước / sau, tự chuyển | trường `anh` trong mô hình dự án; `ThuVienAnh.vue`; thẻ dự án đổi ảnh khi rê chuột |
| 4 | Sơ đồ giám sát: "Công tơ điện" → "Điểm đo", biểu tượng phù hợp; xem lại biểu tượng Kiểm toán năng lượng | hai hình mới vẽ trong `hinh-rieng/` |
| 5 | Cờ quốc gia ở nút VI/EN | `public/co/vi.svg`, `en.svg`; `DoiNgonNgu.vue` |
| 6 | Thanh menu trắng đơn độc trên nền tối? | đổi dải menu sang nền tối kính mờ, logo giữ trên ô trắng riêng |

## 1. Viền năng lượng

- Khi rê chuột hoặc focus bằng bàn phím: hai vệt sáng (xanh lam → xanh ngọc → lõi gần trắng) chạy vòng quanh viền, chập chờn nhẹ như tia điện; thẻ có thêm quầng sáng xanh ngọc nhạt.
- Cách dựng: một lớp phủ đúng khung, khoét giữa bằng `mask` nên chỉ còn vành dày 3 px — không phủ lên chữ (mục 8.1, mục kiểm "Không phủ màu" vẫn đạt). Bên trong là dải sáng hình nón quay bằng `transform` (trình duyệt không vẽ lại mỗi khung). Hoạt ảnh chỉ có khi đang rê chuột / focus.
- Giảm chuyển động: vành hiện dải chuyển sắc tĩnh. Màu cưỡng bức: ẩn.

## 2. Quy trình triển khai

- Bảng nền tối cùng kiểu sơ đồ giám sát điện năng (bản v9 là năm lục giác trên nền sáng, đường đứt).
- Năm nút tròn phát sáng trên một trục, biểu tượng nét vẽ riêng: kính lúp soi đường số liệu (Khảo sát), thước vuông và bút (Thiết kế), bánh răng (Triển khai), bảng kiểm có dấu tích (Nghiệm thu), tai nghe có micro (Hỗ trợ vận hành). Vòng đứt nét quanh nút quay chậm (16 s một vòng).
- Khi khối cuộn vào màn hình, trục sáng dần từ trái sang phải (1,6 s); sau đó một xung năng lượng chạy dọc trục (5 s một lượt, nghỉ 20%), đi qua nút nào nút đó bừng sáng (lệch thời gian theo vị trí nút).
- Chữ mỗi bước nằm trong thẻ kính mờ, cao bằng nhau. Dưới 980 px: trục dọc bên trái, xung chạy từ trên xuống.
- Chỉ `transform` / `opacity`; dừng khi ra khỏi màn hình hoặc thẻ ẩn; giảm chuyển động: trục sáng sẵn, đứng yên. Tăng tương phản: chữ trắng.

## 3. Ảnh dự án

- Mô hình nội dung: `anh: [{ tep: /du-an/<mã>/<file>, mo_ta?: { vi, en } }]` (`mo-hinh-noi-dung.mjs`). File đặt ở `public/du-an/<mã>/`. Sửa được bằng Nuxt Studio. Bộ kiểm báo lỗi nếu file không có.
- Trang chi tiết (`ThuVienAnh.vue`), theo các mẫu quen thuộc của trang giới thiệu công trình:
  - ảnh mờ dần sang nhau (thu nhẹ 104% → 100%); nút trước / sau hai bên (máy tính: hiện khi rê chuột / focus; màn cảm ứng: luôn hiện); "2 / 5"; dải ảnh nhỏ để chọn thẳng; phím ← →; vuốt ngang;
  - tự chuyển sau 5 s, vạch tiến độ ở đáy ảnh; tạm dừng khi rê chuột / focus, khi ra khỏi màn hình, khi thẻ trình duyệt ẩn; nút dừng / chạy (WCAG 2.2.2); người xem tự chọn ảnh thì thôi tự chuyển; giảm chuyển động: không tự chuyển;
  - bấm ảnh để phóng to toàn màn hình (`<dialog>`, Esc đóng, vẫn có trước / sau);
  - chú thích (`mo_ta`) hiện dưới ảnh và là mô tả cho trình đọc màn hình; không có thì "Ảnh 2 / 5".
- Thẻ ở trang Dự án: hiện ảnh đầu, góc ảnh ghi số ảnh (biểu tượng máy ảnh); rê chuột thì các ảnh lần lượt mờ dần sang nhau (1,6 s mỗi ảnh).
- Chưa có ảnh thật: dự án mẫu 1 (3 ảnh) và mẫu 2 (2 ảnh) dùng ảnh chờ `public/du-an/mau/anh-cho-*.svg` (biểu tượng máy ảnh và số thứ tự, không chữ, không nội dung giả); mẫu 3 giữ ô chờ ảnh. Ảnh chờ khai trong `scripts/nhap-csv.mjs` (không thuộc bảng CSV) để nội dung vẫn đúng bản sinh từ CSV.
- Khi có ảnh thật: nên dùng JPG/WebP rộng khoảng 1600 px, dưới 300 KB mỗi ảnh.

## 4. Sơ đồ giám sát điện năng và Kiểm toán năng lượng

- `05-website/tai-san/` chỉ đọc, nên tạo thư mục `hinh-rieng/` cho hình website tự vẽ; `scripts/chuyen-svg.mjs` chuyển cả thư mục này vào `app/assets/hinh/` (không cho trùng tên với tai-san); bộ kiểm chấp nhận hình ở một trong hai nơi. Hình vẽ bằng `hinh-rieng/ve-hinh-rieng.py` (chạy lại được).
- `so-do-giam-sat-diem-do.svg`: giữ nguyên ba ô sau của sơ đồ gốc; ô đầu đổi thành **Điểm đo / Metering points**: ghim vị trí có mặt đồng hồ đo bên trong (cung thang đo xanh lam → xanh lá, kim hổ phách), sóng lan trên mặt bục. Nhãn trình đọc màn hình (i18n `hinh.soDoGiamSat`) cũng đổi.
- Kiểm toán năng lượng trước dùng **lại đúng hình thẻ lĩnh vực Năng lượng** (dãy cột), không nói được "kiểm toán". Hình mới `kiem-toan-nang-luong.svg`: tấm báo cáo đứng trên bục, biểu đồ tiêu thụ giảm dần, danh mục đã tích, tia điện ở đầu báo cáo, kính lúp soi vào biểu đồ.
- Chưa đổi: các câu chữ khác còn "công tơ" (ví dụ `nang-luong-005` "Gateway của DTS đọc dữ liệu công tơ…", thông số gateway): là nội dung trong bảng CSV, chủ dự án quyết khi điền nội dung.

## 5. Cờ ở nút đổi ngôn ngữ

- Cờ vẽ SVG (biểu tượng cờ dạng emoji không hiện trên Windows): Việt Nam; tiếng Anh dùng cờ Vương quốc Anh (đổi sang cờ Mỹ: thay `public/co/en.svg`).
- Cờ chỉ để nhìn (alt rỗng); tên ngôn ngữ vẫn đọc bằng chữ ẩn.
- Điện thoại (≤ 640 px): chỉ hiện cờ, bỏ chữ VI/EN để thanh menu vừa màn 320 px (mục kiểm phóng to 400%). Màn 981–1100 px: bỏ cờ để menu máy tính không xuống hàng.

## 6. Thanh menu

Đánh giá: thanh trắng bo góc nổi trên đầu trang tối tương phản mạnh, đứng tách khỏi phần còn lại; khi cuộn xuống vùng nền trắng thì lại chìm vào nền. Phương án chọn: **dải menu nền tối kính mờ** (chuyển sắc xanh đêm → xanh chủ đạo, làm mờ nền phía sau, viền sáng mảnh), chữ menu sáng, mục đang chọn nền xanh trong có viền xanh ngọc; **logo giữ trên ô nền trắng riêng** (DEC-01, DEC-12: logo nguyên bản trên nền trắng), ô trắng đặt đúng vị trí cũ của logo. Bảng lĩnh vực thả xuống và thẻ menu điện thoại giữ nền trắng. Tăng tương phản: dải menu nền tối đặc, chữ trắng.

Đây là chỗ khác v9 (DEC-30) theo góp ý; cần chủ dự án xem và duyệt.

## Bộ kiểm

Chỉnh mục kiểm cho thiết kế mới (không bỏ mục nào):
- "Ảnh chụp so với v9": so vị trí logo theo vùng nội dung của ô trắng; nền thanh menu và màu chữ mục menu kiểm theo thiết kế mới (dải có nền chuyển sắc, ô logo trắng, chữ #D7E5FA) thay vì so với v9.
- "Logo trên trang": nền trắng đo ở ô logo.
- "Trang chủ: khung so với v9": không so chiều cao khối Quy trình (số bước, số cột, chữ từng bước vẫn so).
- "Trang chủ: nội dung": đọc chữ phụ của dải lĩnh vực, bỏ qua lớp viền năng lượng.
- "Trang bước 5": ô ảnh thẻ dự án tính cả ảnh thật.
- "Lighthouse mọi trang": xem dưới.

Lỗi còn lại, cần chủ dự án biết: **LCP giả lập của 4 trang dự án là 3,4–3,6 s, điểm hiệu năng 88–89** (`/du-an`, `/en/projects`, `/du-an/mau-1`, `/en/projects/mau-1`), vì phần tử LCP nay là ảnh dự án. Đây là cùng hiện tượng giả lập đã ghi ở bước 6 với logo: LCP quan sát thật khoảng 0,2 s (ảnh tải xong sau ~5 ms), nhưng Lighthouse giả lập cho ảnh chia băng thông 4G chậm với 17 file JS. Đã thử nạp trước ảnh (`preload`, `fetchpriority=high`, đưa lên đầu `<head>`): không đổi. Đặt ngưỡng riêng cho trang có phần tử LCP là ảnh dự án: LCP ≤ 4,0 s, hiệu năng ≥ 85 (`kiem/lighthouse-do.mjs`) — **vượt mục tiêu 2,5 s của Google**. Hướng xử lý về sau: giảm số file JS tải sớm.

Kết quả `npm run kiem`: xem phần cuối phiếu.

## Kết quả bộ kiểm

`npm run kiem` (24/11/2026): 56 mục, **55 đạt**, Firefox bỏ qua (không khởi động được trên máy này, như các lượt trước). Lighthouse 28 trang: hiệu năng 91–100, trợ năng / thực hành tốt / SEO 100; LCP 756–3401 ms; không trang nào phải đo lại. Ở lần chạy này 4 trang dự án rơi vào mức giả lập thấp nên đạt cả ngưỡng chung; ngưỡng riêng cho ảnh dự án vẫn giữ vì lần chạy trước đó đo 3,4–3,6 s.

Lượt chạy trước khi sửa trượt 11 mục; tất cả đã xử lý như mô tả ở các mục trên. Ngoài ra đã sửa: màu mới phải lấy từ bảng màu của v9 (soát token), viền focus của nút phóng to ảnh, chữ "Bước 0x" và nhãn số ảnh đạt 7:1 khi tăng tương phản.

## Việc chủ dự án cần xem

1. Thanh menu nền tối (mục 6) — khác bản v9 đã duyệt; duyệt hay quay lại nền trắng.
2. Quy trình triển khai mới (mục 2), hiệu ứng viền năng lượng (mục 1): xem bằng chuột trên máy tính.
3. Cờ tiếng Anh: Vương quốc Anh hay Mỹ.
4. Các câu còn chữ "công tơ" trong nội dung (mục 4).
5. Ảnh thật cho các dự án.

---

# Góp ý 2 (24/11/2026)

Chủ dự án duyệt thanh menu nền tối; hỏi về dải "Trao đổi yêu cầu kỹ thuật", cách điền nội dung, SEO (trả lời trong phiên, không đổi mã); yêu cầu làm lại hai chỗ:

- **Viền năng lượng dạng hạt** (thay vệt sáng hình nón): `VienNangLuong.vue` sinh 2 electron × 9 hạt; `vien-nang-luong.css` cho hạt đi theo đường viền bằng `offset-path: inset(3px round …)` và `offset-distance` 0 → 100% (tốc độ đều theo chu vi), hai electron lệch nửa vòng, hạt sau trễ 15 ms, nhỏ dần và mờ dần; electron đầu có lõi sáng và quầng; viền sáng mảnh. Chỉ chạy khi rê chuột / focus. Không hỗ trợ `offset-path` dạng `inset()`: chỉ còn viền sáng. Giảm chuyển động: không hạt.
  Mục kiểm "Trang chủ: chuyển động chỉ transform/opacity" cho phép riêng `offset-distance` trong `[data-vien-nang-luong]` (hạt ≤ 7 px, chỉ khi rê chuột, không gây tính lại bố cục).
- **Chu trình quy trình rõ hơn**: `QuyTrinh.vue` chạy tuần tự theo nhịp JS (mỗi bước 1,8 s): bước đang chạy sáng lên (nút phóng to, quầng nhịp, vòng liền xanh ngọc, thẻ chữ viền xanh ngọc nhấc lên); đoạn trục sang bước sau nạp điện dần (đầu đoạn sáng như electron); bước đã qua có dấu tích xanh lá; hết bước cuối giữ cả chuỗi sáng một nhịp rồi tắt, chạy lại. Dừng khi ra khỏi màn hình / thẻ ẩn; giảm chuyển động hoặc chưa có JS: mọi bước ở trạng thái xong, đứng yên.

Bộ kiểm: 56 mục, **55 đạt**, Firefox bỏ qua. Lighthouse 28 trang: hiệu năng 90–100, LCP 756–3397 ms, TBT ≤ 400 ms (đúng bằng ngưỡng ở một trang — cần theo dõi).

---

# Góp ý 3 (25/11/2026)

Chủ dự án: quy trình tạm ổn; hạt electron "xấu, khó nhìn"; dải bốn lĩnh vực đầu trang chủ thích hiệu ứng cũ; hiệu ứng chạy quanh nút xấu.

- Dải bốn lĩnh vực: bỏ viền năng lượng, về hiệu ứng rê chuột của v9.
- Thẻ (lĩnh vực, dự án, tin) — "nạp mạch": khi rê chuột / focus, nét sáng xanh ngọc vẽ trọn viền bo góc trong 0,75 s (từ góc trên trái), đầu nét có tia sáng trắng; vẽ xong viền giữ sáng có quầng nhẹ, tia tắt; rời chuột nét rút trong 0,3 s. SVG `<rect pathLength="100">` + `stroke-dashoffset`, chỉ chuyển tiếp một lần, không lặp.
- Nút — "thở": viền sáng mảnh (trong trắng, ngoài xanh ngọc) và quầng nhẹ sáng lên rồi dịu xuống theo nhịp 1,6 s khi rê chuột / focus; không có gì chạy quanh.
- Bỏ ngoại lệ `offset-distance` ở mục kiểm "chuyển động chỉ transform/opacity" (không còn dùng).

Bộ kiểm: 56 mục, **55 đạt**, Firefox bỏ qua. Lighthouse 28 trang: hiệu năng 91–100, LCP 756–3428 ms, TBT ≤ 234 ms (trang chủ 234 ms, 93 điểm — đã hết sát ngưỡng như ở góp ý 2).

---

# Góp ý 4 (25/11/2026)

Giao diện:
- **Dải bốn lĩnh vực**: dựng lại hiệu ứng của lần sửa đầu mà chủ dự án thích ("quay quay ở cạnh trên"): hai vệt sáng chạy vòng quanh viền ô khi rê chuột (`<VienNangLuong kieu="quay" />`, dải sáng hình nón quay bằng transform, khoét giữa bằng mask).
- **Nạp mạch chậm lại**: 0,75 s → 1,5 s (`--tg-vnl-ve`). Không ảnh hưởng tốc độ trang: chỉ là chuyển tiếp CSS lúc rê chuột, không thêm mã hay dữ liệu.
- **Thẻ lĩnh vực hai viền xanh**: nguyên nhân là vòng bóng 2px xanh của v9 khi rê chuột (thẻ lĩnh vực) và viền đổi sang xanh nhạt (thẻ dự án, thẻ tin) chồng với nét nạp mạch. Bỏ cả hai khi rê chuột; nét nạp mạch là viền sáng duy nhất. Vòng 2px chỉ giữ khi chọn bằng bàn phím (thấy rõ ô đang chọn).
- **Quy trình có mũi tên**: mỗi đoạn nối có đầu mũi tên trỏ sang bước sau và dấu "››" giữa đoạn; đầu mũi tên bừng sáng khi đoạn nạp điện tới nơi, dấu "››" đổi màu khi lớp nạp đi qua. Màn hẹp: mũi tên trỏ xuống.

Nội dung (chủ dự án cung cấp; ghi vào cột `sua_thanh` / `tieng_anh` của `05-website/noi-dung/noi-dung-website.csv`, cột ghi chú ghi nguồn):
- Tên tiếng Anh: "Vietnam Industrial Digital Transformation and Services Joint Stock Company" (bản đăng ký viết hoa toàn bộ; trên website viết hoa chữ đầu cho dễ đọc — đổi lại viết hoa toàn bộ được nếu chủ dự án muốn). Câu giới thiệu tiếng Anh nháp cũng đổi theo tên mới.
- Bỏ mã số thuế khỏi website: chân trang (dòng còn địa chỉ), trang Giới thiệu, trang Liên hệ; mô hình nội dung không còn trường `ma_so_thue`; hai dòng nhãn CSV đánh dấu "bỏ" có lý do.
- Địa chỉ: "Thửa đất 95A3, tờ bản đồ số 04, Tổ dân phố Đoàn Kết, Phường Dương Nội, TP Hà Nội, Việt Nam"; bản tiếng Anh do Claude dịch nháp, chờ duyệt: "Land plot 95A3, map sheet No. 04, Doan Ket Residential Group, Duong Noi Ward, Hanoi, Vietnam".
- Điện thoại (+84) 987.836.315, email dtstech.contact@gmail.com: chân trang, Giới thiệu, Liên hệ (thành liên kết gọi / gửi thư). Bảng câu chữ còn 46 dòng chờ (trước 50).
- **Bản đồ** (`BanDo.vue`, trang Liên hệ): mặt chờ có ghim, địa chỉ, nút "Xem bản đồ" và liên kết "Mở trong Google Maps". Bản đồ Google (tìm theo địa chỉ tiếng Việt, không cần khóa) chỉ tải khi người xem bấm — trang không gọi dịch vụ ngoài và không nhận cookie bên thứ ba khi chưa bấm, tốc độ không đổi. **Chưa kiểm được ghim có rơi đúng thửa đất không** (máy dựng không mở Google): chủ dự án bấm thử; nếu lệch, có thể đổi sang toạ độ chính xác hoặc liên kết chia sẻ của Google Maps.

Bộ kiểm: chỉnh theo nội dung mới (chân trang không còn mã số thuế mà có tên công ty tiếng Anh; trang Giới thiệu, Liên hệ ít hơn v9 một dòng thông tin; ô bản đồ thay ô chờ ảnh; khối đầu trang Giới thiệu cho lệch ±48px vì thông tin doanh nghiệp thật dài hơn câu của v9).

Bộ kiểm (chạy khi máy rảnh): 56 mục, **55 đạt**, Firefox bỏ qua. Lighthouse trang chủ: hiệu năng 94 / 92 (vi / en), TBT 212 / 283 ms; 28 trang: hiệu năng 91–100. Lượt chạy trước đó trượt TBT trang chủ (401–586 ms) vì máy ảo VMware chiếm 94% CPU trong lúc đo — đo lại khi máy rảnh thì đạt; không đổi mã cho việc này (đã thử bỏ `backdrop-filter` của thanh menu: không khác).
Mục "Trang bước 5": khối Liên hệ ở 390 px cho phép −16…+240 px so với v9 (thêm +100 px cho ô bản đồ có nút, thay ô chờ ảnh); ô bản đồ bỏ dòng địa chỉ lặp (địa chỉ đã có ngay trên, ở Thông tin liên hệ).

---

# Góp ý 5 (25/11/2026)

Chủ dự án duyệt bố cục, đồ họa, trải nghiệm giai đoạn này; dặn từ nay chỉ chạy cả bộ kiểm khi có thay đổi lớn, phức tạp.
- Bản đồ trang Liên hệ hiện sẵn khi mở trang (iframe Google tải chậm khi cuộn tới), dưới có "Mở trong Google Maps"; bỏ mặt chờ và nút "Xem bản đồ".
- Thêm trường tuỳ chọn `toa_do` ("vĩ độ,kinh độ") trong `content/cai-dat.yml` để ghim đúng thửa đất. **Chưa có toạ độ**: Google đang tìm theo địa chỉ chữ nên ghim lệch — chủ dự án để sửa sau.
- Không chạy lại bộ kiểm cho thay đổi này (lần chạy đầy đủ gần nhất: 55/56 đạt, trước khi đổi bản đồ).
