# Bước 3 – Soát độc lập, vòng 1

Người soát: agent lớp 2 (DAC-TA mục 12.1), chưa thấy quá trình làm. Ngày 23/11/2026. Không sửa mã.
Ảnh chụp của người soát: `bao-cao/kiem/soat-buoc-3/` (`v9-*` là bản demo, `site-*` là bản dựng tĩnh, cả trang, 1440 và 390, chế độ giảm chuyển động để mọi phần đã hiện).

## Tóm tắt

Bốn trang lĩnh vực và `/giai-phap` khớp v9 rất sát ở 1440 và 390 (bố cục, màu, hình, đầu trang, quy trình, sơ đồ, câu hỏi thường gặp, dải kêu gọi). Mã sạch: không chữ viết cứng ngoài i18n, không SMIL, chuyển động có cơ chế dừng. Có **2 lỗi nặng** (một trong sản phẩm, một trong bộ kiểm), 3 lỗi vừa (V1 làm `npm run kiem` trượt 2/3 lần chạy), vài lỗi nhẹ.

## Phát hiện

### N1 (nặng) – Hạng mục kiểu sản phẩm/giải pháp bật `co_trang_rieng: true` vẫn không có trang riêng (404) và không có liên kết

- **Vị trí:** `app/components/KhoiSanPham.vue` (không có liên kết "Xem chi tiết"; chỉ `DongDichVu.vue` có), `nuxt.config.ts` (`prerender.crawlLinks: true`, `routes` không liệt kê trang hạng mục).
- **Bằng chứng (thử tay, khác cách bộ kiểm):** tạo `content/hang-muc/he-thong-nhung/soat-thu-bo-dieu-khien.md` (`loai: san-pham`, có `diem_chinh`, `thong_so`, `thu_tu: 5`, `co_trang_rieng: true`) và `.en.md`, chạy `nuxt generate`:
  - Trang lĩnh vực hiện đúng khối sản phẩm mới, hai ngôn ngữ, hình bên phải theo luật xen kẽ, chưa có hình thì hiện lục giác lớn: `soat-buoc-3/thu-hang-muc-gia-trang-linh-vuc-1440.png`. Đạt.
  - Nhưng khối đó **không có liên kết** tới trang riêng, nên bộ dựng sẵn (chỉ đi theo liên kết) **không sinh** `/giai-phap/he-thong-nhung/soat-thu-bo-dieu-khien`: cả `/giai-phap/...` và `/en/solutions/...` trả **404** (`thu-hang-muc-gia-vi-1440.png`, `thu-hang-muc-gia-en-1440.png`); `.output/public/giai-phap/he-thong-nhung/` chỉ có `index.html`.
  - Bộ kiểm không thấy vì hạng mục giả của nó là `dich-vu` (thành dòng dịch vụ, có liên kết, nên được dò thấy).
- **Ảnh hưởng:** đúng loại hạng mục cần trang riêng nhất (sản phẩm có bảng thông số) thì bật cờ không ra trang. Vi phạm tiêu chí "bật `co_trang_rieng` là có trang riêng" và DAC-TA mục 5.
- **Đề xuất:** (1) `KhoiSanPham` thêm liên kết "Xem chi tiết" khi `co_trang_rieng` (trên trang lĩnh vực, không áp khi `anTen`); (2) không dựa vào dò liên kết: thêm móc `prerender:routes` sinh danh sách trang hạng mục có `co_trang_rieng` từ `content/` (cả hai ngôn ngữ); (3) mục kiểm "Quy tắc mở rộng" thử thêm một hạng mục kiểu sản phẩm (có `diem_chinh`), không chỉ dịch vụ.

### N2 (nặng, bộ kiểm) – Quy tắc bắt buộc số 1 của mục 8 không có mục kiểm nào

- **Bằng chứng:** cố ý làm sai ở `TheLinhVuc.vue`: chuyển quầng theo con trỏ từ `.gart::after` (phần hình nền tối) sang `.gtxt::after` (vùng chữ nền trắng). Rê chuột thấy quầng xanh phủ lên chữ đúng như lỗi v7: `soat-buoc-3/pha-thu-quang-tren-chu-1440.png`. Chạy `nuxt generate` rồi `npm run kiem -- --khong-dung`: **26 mục đạt, 2 bỏ qua (dựng, mở rộng), mã thoát 0**. Không mục nào bắt được. (Phiếu bước 3 chưa thử chỗ này.)
- **Đề xuất:** thêm mục kiểm: với mọi phần tử có `pointermove`/quầng (`.gart::after`, `.gask::after`, `[data-dau-trang]`), khi rê chuột, giả lập vị trí con trỏ lên từng vùng chữ nền sáng và so màu điểm ảnh của chữ trước/sau (hoặc kiểm hộp của mọi `::before/::after` có `radial-gradient` nằm trong tổ tiên có nền tối `.nen-toi`/`--mau-nen-dam`). Kiểm thêm không có `transform: rotate/skew/perspective` trên phần tử chứa chữ khi rê.
- Đã hoàn lại (`sha1` trùng bản gốc `27adf242…`), chạy lại toàn bộ bộ kiểm (kết quả ở cuối).

### V1 (vừa, gần nặng) – Dấu "/" của đường dẫn ở đầu trang dưới 4,5:1 trên điện thoại; bộ kiểm trượt 2/3 lần

- **Bằng chứng:** lần chạy `npm run kiem` đầy đủ đầu tiên của người soát: **27/28, mã thoát 1**: `390px /giai-phap/nang-luong: "/" 3.90:1 < 4.5:1` (dấu "/" của đường dẫn). Phiếu báo 28/28 (thấp nhất 4,75:1); lần chạy với lỗi cố ý lại đạt. Nguyên nhân: lưới hạt canvas (vị trí ngẫu nhiên) và quầng trôi nằm sau đường dẫn; ở 390 đường dẫn xuống hai dòng, dấu "/" rơi vào vùng lưới hạt hiện rõ (`soat-buoc-3/site-nang-luong-dau-trang-390.png`).
- **Đề xuất:** đo tương phản đầu trang trên nền xấu nhất có thể (tắt lưới hạt khi đo nhưng cộng thêm màu sáng nhất của hạt/đường, hoặc đo nhiều lần lấy thấp nhất), cố định hạt giống ngẫu nhiên trong bộ kiểm; về thiết kế, cân nhắc nâng mặt nạ `.pnet` ở ≤ 640px (lưới hạt mờ ở nửa trái và dưới đường dẫn) hoặc làm sáng màu chữ đường dẫn.

### V2 (vừa) – Trang Hệ thống nhúng: hai khối xám liền nhau, khung "Kết quả bàn giao" chìm

- **Vị trí:** luật xen kẽ nền trong `pages/giai-phap/[linhVuc]/index.vue`; `QuyTrinh` luôn xám.
- **Bằng chứng:** `site-he-thong-nhung-1440.png` so `v9-he-thong-nhung-1440.png`: v9 khối "Phạm vi cung cấp" nền trắng, khung "Kết quả bàn giao" xám nổi rõ; bản mới khối đó xám, ngay sau là Quy trình cũng xám, thành một mảng xám dài khoảng 1 300px không có ranh giới, ba khung "Kết quả bàn giao" gần như vô hình. Phiếu đã ghi phần "nền khung" (lỗi còn lại 1) nhưng chưa nêu việc hai khối xám dính nhau. Hiện tượng sẽ lặp với mọi lĩnh vực có số khối chẵn sau Tổng quan.
- **Đề xuất:** luật nền tính ngược từ Quy trình (khối ngay trước Quy trình luôn trắng), hoặc Quy trình đổi nền theo khối trước; và khung "Kết quả bàn giao" nền trắng (có viền) khi nằm trên khối xám.

### V3 (vừa, bộ kiểm) – Mục kiểm khung so với v9 không so màu nền khối, không so hình

- `kiem/kiem-linh-vuc.mjs` `doTrang`: đếm số phần tử, số cột, cỡ chữ, nhãn; không đo `background` của từng `section`, không đo bên đặt hình, không so tên hình. Vì vậy V2 và mọi lệch nền/hình/bên hình đều "đạt". Ảnh đặt cạnh v9 được sinh ra nhưng không ai so tự động.
- **Đề xuất:** thêm dãy màu nền khối (trắng/xám) và bên hình (trái/phải) vào số đo so với v9, khai báo chỗ khác có chủ ý như `NHAN_THEM_CO_CHU_Y`.

### Nhẹ

- **L1** `kiemSeo`: trang `/giai-phap`, `/en/solutions` chỉ so mô tả, không so `<title>` (`mong.tieuDe` không đặt). Trong `kiemChuyenDongHinh` biến `svgNoi` tính ra nhưng không dùng (mã chết).
- **L2** `SoDoGiamSat.vue`: hình bên trong còn `aria-label` tiếng Việt cố định trong SVG ("Sơ đồ: công tơ điện…"); hiện bị che bởi `role="img"` cha nên không lộ cho trình đọc màn hình, nhưng `role="group"` + `role="img"` lồng cùng một nhãn (đọc hai lần trên một số trình đọc). Đề xuất bỏ `aria-label` của `.arch`, chỉ giữ `.cuon`. Chữ trong hình không đổi theo ngôn ngữ (đã ghi ở phiếu).
- **L3** `KhoiSanPham.vue`: ô chờ ảnh thật (`.cho`) có `role="img"` với nhãn "Hình minh họa: …" nên chữ "Ảnh đo kiểm tại hiện trường" trên ô bị che với trình đọc màn hình. Nhỏ.
- **L4** `v-hien-dan` thêm lớp `rv/in` bằng tay lên phần tử có `:class` động (`.muc` của câu hỏi thường gặp): Vue vá lại `class` khi mở/đóng có thể xóa lớp giữa chừng (cùng loại lỗi N1 vòng 2 bước 1 ở `useDungKhiAn`). Không gây lỗi thấy được trong thử của người soát vì lớp được gỡ sau khi hiện; nên dùng thuộc tính `data-*` cho thống nhất.
- **L5** Khối sản phẩm chưa có hình hiện ô tối lớn có lục giác (câu hỏi 13). Không có trong v9; hợp mục 5 (dùng bộ lục giác) nhưng là một kiểu trình bày mới, chủ dự án nên xem.

## Đã kiểm và đạt

- **Đối chiếu v9 (1440, 390):** Phần mềm, Hệ thống nhúng, An toàn thông tin, Năng lượng, `/giai-phap`: đầu trang con (hình riêng, mảng chéo, vạch, tên tiếng kia), khối sản phẩm (hình phải ở Phần mềm, trái ở Hệ thống nhúng, bảng thông số), dòng dịch vụ + kết quả bàn giao, quy trình năm nút lục giác (dọc ở 390), sơ đồ giám sát (cuộn ngang ở 390), ba thẻ thành phần, câu hỏi thường gặp, dải kêu gọi riêng của Năng lượng, bốn thẻ lĩnh vực + "Yêu cầu khác": khớp. Lệch: V2; trang Năng lượng thêm Quy trình (chủ ý, phiếu câu 1); đầu trang cao hơn 6px.
- **Mục 8:** không màu tím (các màu mới ngả xanh xám `#2B3154`, `#5B5F7A`… đều lấy từ v9); không đường nhấp nhô (hình Năng lượng là cột thấp dần); quầng theo con trỏ chỉ ở `.gart` và `.gask` (nền tối), đầu trang chỉ dịch hình; thẻ nhấc lên, không nghiêng. Giảm chuyển động: 0 hoạt ảnh, không còn `.rv` ở 3 trang × 390 sau khi rê chuột và cuộn. Ra khỏi màn hình: ở cuối `/giai-phap` và `/giai-phap/nang-luong` mọi hoạt ảnh đầu trang, hình thẻ, sơ đồ đều dừng, chỉ còn quy trình, dải kêu gọi, menu (đang trên màn hình). Không SMIL trong bản dựng.
- **Dữ liệu:** không chữ viết cứng trong component (chỉ có tên file biểu tượng quy trình); ngoặc vuông còn ở chỗ chờ (3/7/4/1 chỗ ở bốn trang); `/en/...` hiện tiếng Anh (chữ Việt còn lại chỉ là tên phụ `lang="vi"` và nhãn trong hình sơ đồ); An toàn thông tin chỉ khung, có dải thông báo; hạng mục `co_trang_rieng: false` trả 404 (bộ kiểm có 2 địa chỉ). Hạng mục giả: hiện đúng, hợp kiểu (bộ kiểm nội dung còn bắt được `thu_tu: 0` và khóa lạ `title` trong `.en.md`), xóa xong dựng lại sạch, `git status` của `content/` như trước.
- **Trợ năng:** thứ tự tiêu đề không nhảy bậc ở 7 trang; không trùng `id`; mọi `<img>` có `alt` (trang trí `alt=""`); hình SVG nhúng đều `aria-hidden` hoặc nằm trong `role="img"` có tên; câu hỏi thường gặp theo mẫu accordion WAI-ARIA, thử tay bằng Space ở `/en/solutions/nang-luong` 390: `[expanded]`, vùng `region` có tên (`site-en-cau-hoi-mo-390.png`); khung sơ đồ nhận focus, viền 3px (`site-nang-luong-so-do-focus-1440.png`).

## Bộ kiểm

| Lần chạy | Kết quả |
|---|---|
| 1. `npm run kiem` nguyên trạng | 27/28, **trượt** "Tương phản đo bằng điểm ảnh" (V1), mã thoát 1 |
| 2. Lỗi cố ý quầng trên chữ trắng, `--khong-dung` | 26 đạt, 2 bỏ qua, mã thoát 0: **không bắt được** (N2) |
| 3. Sau khi hoàn lại (`TheLinhVuc.vue` trùng `sha1`, hạng mục giả đã xóa), `npm run kiem` | 27/28, **trượt lại** "Tương phản đo bằng điểm ảnh": `"/" 4.30:1` ở 390px `/en/solutions/nang-luong`, mã thoát 1 |

Như vậy 2/3 lần chạy đầy đủ của người soát trượt V1: phiếu báo 28/28 là chưa lặp lại được. `git status` ngoài `bao-cao/` giống lúc bắt đầu soát.

Mục "đạt" mà không thật sự kiểm: quy tắc mục 8.1 (N2); nền khối và hình so với v9 (V3); trang riêng của hạng mục không phải dịch vụ (N1); `<title>` trang Giải pháp (L1).

## Chưa kiểm được

- Xem chuyển động thật (độ mượt, rê chuột trên điện thoại, Safari/Firefox, điện thoại thật); thẻ ẩn thật (chỉ thấy bộ kiểm giả lập `document.hidden`).
- Trang hạng mục con khi bật đúng (không tự dựng được vì N1 với kiểu sản phẩm; kiểu dịch vụ do bộ kiểm thử); bản máy chủ Node (`npm run build`) có phục vụ trang hạng mục không được dựng sẵn hay không.
- Ảnh 390 chỉ so kỹ trang Năng lượng; ba trang lĩnh vực còn lại ở 390 và cả 768 dựa vào ảnh của bộ kiểm (`bao-cao/kiem/anh/linh-vuc/`), chưa nhìn từng ảnh.
- Trình đọc màn hình thật (NVDA/VoiceOver).
