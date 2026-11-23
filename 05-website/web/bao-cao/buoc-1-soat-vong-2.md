# Bước 1: soát độc lập, vòng 2

Người soát: agent lớp 2, cùng người soát vòng 1. Ngày 23/11/2026.
Đầu vào: `bao-cao/buoc-1-soat-vong-1.md`, mục "Sửa sau soát vòng 1" trong `bao-cao/buoc-1.md`, mã hiện tại trong `05-website/web/`. Không sửa mã; chỉ cố ý làm sai rồi hoàn lại.

## Tóm tắt

- **Nặng: 0. Vừa: 0.** Phát hiện nặng (K1) và năm phát hiện vừa (K2, K3, M1, M2, M3) của vòng 1 đã sửa thật; mỗi cái đã thử lại.
- **Nhẹ: 5 phát hiện mới hoặc còn lại** (N1–N5 bên dưới), cộng M8 giữ nguyên có lý do (chấp nhận).
- `npm run kiem` trên mã sạch: 18/18 mục ĐẠT, mã thoát 0. Đã chạy hai lần: trước khi cố ý làm sai, và sau khi hoàn lại.

## Cố ý làm sai, vòng 2

Năm lỗi cùng lúc, chạy `npm run kiem` một lần (mã thoát 1, 5 mục trượt):

| Lỗi cố ý | Kết quả |
|---|---|
| `clip-path: inset(0 45% 0 0)` trên `.logo` (đúng thao tác vòng 1) | **Bắt được.** "Logo trên trang" TRƯỢT, 24 lỗi (clip-path; 16/36 điểm bị che; khác logo gốc 19,9–20,6/255, phần tư 45–47). "Ảnh chụp so với v9" TRƯỢT (19,1–19,7 so với ngưỡng 12). |
| `--mau-thu: rebeccapurple` trong token.css, dùng cho bóng `.fplate` (tên màu, khác hsl của vòng 1) | **Bắt được.** Soát token trượt ở cả nguồn (`token.css:52`, 270°) lẫn CSS đã dựng (`#639`). |
| `animation: anh-quet 3s infinite` trên hình thoi tiêu đề chân trang (ngoài vùng có cơ chế dừng) | **Bắt được.** "Dừng chuyển động" TRƯỢT: "hoạt ảnh nằm ngoài vùng có cơ chế dừng". |
| `opacity: .45` trên dòng bản quyền (chữ còn 2,68:1) | **Chỉ axe bắt** (48 lỗi). Mục mới "Tương phản đo bằng điểm ảnh (mọi chữ)" vẫn ĐẠT, vì nó bỏ qua chữ có độ mờ (N3). |
| `padding-inline-start: 17px` trong `.copy` | **Không mục nào bắt** (N4). |

Hoàn lại: chép ba file từ bản sao lưu. So SHA-256 toàn bộ cây nguồn với lúc trước khi sửa: chỉ khác kết quả trong `bao-cao/kiem/`. Chạy lại `npm run kiem` trên mã sạch: 18/18 đạt, mã thoát 0; `bao-cao/kiem/` là kết quả của lần này. `git status`: `?? 05-website/web/` như lúc đầu.

## Xác minh từng phát hiện vòng 1

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| K1 (nặng) | Đã sửa | Bắt được clip-path ở ba tầng (thuộc tính, lưới điểm, điểm ảnh so với logo gốc); xem bảng trên. |
| K2 (vừa) | Đã sửa, còn kẽ hở nhẹ (N3) | Có mục tương phản đo bằng điểm ảnh. Màu nút Liên hệ mới: chữ trắng trên `#0F7A8C` là 5,0:1, trên `#1373C4` là 4,9:1, tính tay khớp phiếu. Đây là chỗ cố ý khác v9, có ghi trong phiếu và token.css. |
| K3 (vừa) | Đã sửa, còn kẽ hở nhẹ (N4) | Soát khoảng cách đã có. Theo phiếu, lần chứng minh của bên dựng bắt được `padding: 5px`. |
| M1 (vừa) | Đã sửa | Đo lại bằng script riêng ở 1440, 768 và 390: mục menu 39 (v9 39); nút Liên hệ 45 (v9 45; điện thoại 45 so với 44); bảng lĩnh vực 680×232 (v9 680×232); mục lĩnh vực 322×72; "Tất cả lĩnh vực" 40; menu điện thoại 608 (v9 607) ở 390px và 572 (v9 571) ở 768px. Vị trí từng mục trùng v9. Trên máy tính, mọi thứ chỉ dời trái 106px do nút VI/EN, như đã ghi trong phiếu. |
| M2 (vừa) | Đã sửa (có JS) | Thử `/khong-co`, `/en/no-such`, `/giai-phap/xyz`, `/en/solutions/phan-mem/abc`, `/du-an/abc`, `/en/news/abc`: mã 404, `lang` đúng (`vi-VN`/`en`), h1 đúng ngôn ngữ, `noindex`, nút đổi ngôn ngữ có `href`, không còn `NUXT_E1005` (lỗi console duy nhất là chính trang 404 trả 404). Phần không có JS xem N2. |
| M3 (vừa) | Đã sửa, còn chỗ dễ vỡ (N1) | Thẻ ẩn: cả 3 hoạt ảnh `paused`. Dải kêu gọi ngoài màn hình: dừng; vào màn hình: chạy lại. |
| K4 | Đã sửa | rebeccapurple bị bắt ở nguồn. |
| K5 | Đã sửa | Bộ kiểm so cặp. Thực tế: hreflang/canonical đúng ở các trang đã thử. |
| K6 | Đã sửa | Đã đọc mã; bộ kiểm đạt với `lang` đúng. |
| K7 | Đã sửa | Có mục "Khung menu so với v9"; số đo của nó khớp phép đo riêng ở trên. |
| K8 | Đã sửa trong phạm vi bước 1 | Phần SVG, canvas, rAF để bước 4 (phiếu đã ghi). |
| M4 | Đã sửa | Đã đọc mã: tên phụ có `lang`, độ đậm 500. |
| M5 | Đã sửa | Ở 390px, Tab từ menu mở: qua EN, nút ba gạch, rồi ra nội dung thì menu đóng. Bấm nút ba gạch mở/đóng/mở/đóng đúng. Shift+Tab từ nút ba gạch về EN, menu vẫn mở (đúng). |
| M6 | Đã sửa | Không còn yêu cầu `/favicon.ico` (trang `/`, `/en/about` không có lỗi console). |
| M7 | Đã sửa | Nhãn nút nằm trong `.nut-nhan`, đặt trên lớp quét (theo phiếu; đã đọc mã). |
| M8 | Giữ nguyên, chấp nhận | Lý do hợp lý; để bước 2. |
| M9 | Đã sửa | Đã đọc mã. Trên máy tính, `aria-expanded` vẫn đổi đúng khi Tab vào và ra khỏi bảng. |

Bàn phím trên máy tính (Tab, nghỉ 120ms): bỏ qua menu → logo → Trang chủ → Giới thiệu → Giải pháp (mở bảng, `aria-expanded=true`) → 4 lĩnh vực → Tất cả lĩnh vực → Dự án (bảng đóng). Đúng.

## Phát hiện mới / còn lại (đều mức nhẹ)

### N1 — NHẸ — `useDungKhiAn` gắn lớp bằng `classList` trên phần tử có `:class` của Vue: Vue ghi đè, mất trạng thái dừng
- Vị trí: `app/composables/useDungKhiAn.ts:14, 25` (`classList.toggle('dang-dung')`); `app/components/ThanhMenu.vue:31` (`useDungKhiAn(thanhMenu)`) cùng `:139-141` (`ref="thanhMenu"` đặt trên `<header>` có `:class="{ scr: daCuon }"`).
- Bằng chứng: giả lập thẻ ẩn thì header có lớp `top dang-dung`, ba hoạt ảnh `paused`. Sau đó cuộn 200px (lớp `scr` đổi) thì Vue đặt lại `className = "top scr"`: lớp `dang-dung` mất và ánh quét nút Liên hệ quay lại `running` dù thẻ vẫn ẩn. Thực tế người dùng khó cuộn khi thẻ ẩn, nhưng đây là mẫu sẽ được dùng lại cho lưới hạt ở bước 4 (nhiều phần tử có `:class`), và mọi lần Vue vá lớp đều làm mất trạng thái. Bộ kiểm không thấy, vì nó giả lập thẻ ẩn mà không cuộn.
- Đề xuất: trả `dangDung` ra để component tự gắn `:class="{ 'dang-dung': dangDung }"`; hoặc đặt `ref` lên phần tử con không có `:class`; hoặc dùng thuộc tính `data-dang-dung` (Vue không ghi đè). Thêm bước "cuộn khi thẻ ẩn" vào mục kiểm.

### N2 — NHẸ — Trang 404 không có JS giờ là vỏ rỗng (lùi so với vòng 1)
- Vị trí: trang `app/pages/[...duongDan].vue`; `404.html` dựng sẵn.
- Bằng chứng: tắt JS, mở `/en/no-such` hay `/giai-phap/xyz`: mã 404, `lang="vi"`, **không có h1, chữ trên trang dài 0 ký tự** (không menu, không chân trang). Ở vòng 1, cùng thao tác đó còn hiện trang 404 tiếng Việt đầy đủ. Phiếu đã ghi ("vỏ chạy bằng JS"), nhưng chưa nói đây là bước lùi.
- Đề xuất: dựng sẵn `404.html` có nội dung tiếng Việt (prerender một địa chỉ của trang bắt mọi địa chỉ, ví dụ `/404`, rồi đổi tên). Bước 7 thêm `/en/404.html` và cấu hình máy chủ theo tiền tố.

### N3 — NHẸ — Mục "Tương phản đo bằng điểm ảnh (mọi chữ)" bỏ qua chữ có độ mờ và chữ `aria-hidden`
- Vị trí: `kiem/kiem-trang.mjs:554` (`if (mo < 0.99) continue`), `:549` (bỏ `[aria-hidden="true"]`).
- Bằng chứng: lần cố ý `opacity: .45` ở dòng bản quyền (2,68:1) thì mục này vẫn ĐẠT; chỉ axe bắt, vì riêng chỗ đó axe đo được. Trên nền chuyển sắc (chỗ axe không đo được), chữ mờ sẽ lọt cả hai mục. Chữ "VI/EN" nhìn thấy là `aria-hidden`, nên cũng không được đo (màu hiện tại đạt: `#4A5266` trên trắng 7,8:1).
- Đề xuất: nhân độ mờ vào alpha của màu chữ thay vì bỏ qua. Chỉ bỏ chữ thật sự không hiện (`visibility`, kích thước 0), không bỏ chữ `aria-hidden` vẫn nhìn thấy.

### N4 — NHẸ — Soát khoảng cách bỏ sót thuộc tính logic nhiều đoạn
- Vị trí: `kiem/soat-token.mjs:139`. Biểu thức `(padding|margin|…|inset)(?:-[a-z]+)?` chỉ khớp một đoạn sau tên.
- Bằng chứng: `padding-inline-start: 17px` không bị bắt. Tương tự với `margin-block-end`, `inset-inline-start`, `scroll-margin-top`...
- Đề xuất: đổi thành `(?:-[a-z]+)*`, hoặc tách theo tên thuộc tính rồi so với một danh sách.

### N5 — NHẸ — Trang 404 có hreflang trỏ tới địa chỉ 404 kia; nút đổi ngôn ngữ ở 404 không về trang chủ như phiếu nói
- Bằng chứng: ở `/khong-co`, hreflang `en` là `/en/khong-co`, canonical là `/khong-co`, nút EN cũng trỏ `/en/khong-co` (cũng 404). Phiếu ghi "về trang chủ ngôn ngữ kia khi không có trang tương ứng". Trên thực tế, chuyện đó chỉ xảy ra khi `switchLocalePath` trả rỗng, mà trang bắt mọi địa chỉ luôn có trang tương ứng (cũng là 404). Có `noindex` nên không hại SEO; chỉ là câu trong phiếu không khớp hành vi.
- Đề xuất: ở `KhongTimThay`, bỏ hreflang/canonical (`useLocaleHead` không bật seo cho trang này) và cho nút đổi ngôn ngữ trỏ về trang chủ ngôn ngữ kia; hoặc sửa câu trong phiếu cho khớp.

## Chưa kiểm được

- Thẻ trình duyệt ẩn thật (chỉ giả lập `visibilitychange`).
- Firefox, Safari, điện thoại thật.
- Chưa đọc lại từng dòng mọi thay đổi trong `token.css` (thang `--k-*` mới) so với số đo v9; chỉ đo kết quả hiển thị của menu, bảng lĩnh vực, menu điện thoại và để bộ kiểm so chân trang.
- Lighthouse chỉ xem qua bảng tóm tắt của bộ kiểm (đạt).
