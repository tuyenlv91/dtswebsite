# Rà soát toàn diện (03/12/2026)

Chủ dự án yêu cầu: sau khi commit đợt 6–9, rà lại bảo mật, an toàn, tốc độ, hiệu năng, trải nghiệm, khả năng bảo trì và mở rộng; có vấn đề thì sửa luôn.

## 1. Bảo mật, an toàn

| # | Vấn đề | Mức | Đã làm |
|---|---|---|---|
| B1 | Website không tự gửi header an toàn. Bản thử chạy qua Cloudflare Tunnel, không có nginx, nên không có `X-Content-Type-Options`, chống nhúng khung, `Referrer-Policy` (các header này chỉ ghi trong mẫu nginx ở TRIEN-KHAI.md) | Trung bình | Thêm `HEADER_AN_TOAN` cho mọi trang trong `nuxt.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (tắt máy ảnh, micro, vị trí, thanh toán, USB), `Content-Security-Policy` hẹp (`base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'`). Bộ kiểm biểu mẫu máy chủ có thêm phép kiểm các header này |
| B2 | Biểu mẫu liên hệ nhận yêu cầu do trang của website khác gửi (một trang lạ có thể mượn trình duyệt, IP của người xem để gửi thư rác qua biểu mẫu) | Thấp–trung bình | Từ chối (403 `bi-chan`) khi trình duyệt báo `Sec-Fetch-Site: cross-site` (header trang web không sửa được). Thêm phép kiểm vào bộ kiểm |
| B3 | Thư viện phụ thuộc: 19 lỗ hổng (1 critical, 9 high) | Cao (critical) | `npm audit fix` (không đổi phiên bản lớn): vá `cross-spawn` (critical), `node-forge`, `tar`/`@nuxt/vite-*` một phần; ghim `ws` 8.23.1 cho `engine.io-client` (`overrides` trong package.json). Còn **14** (8 moderate, 6 high), xem dưới |

**14 lỗ hổng còn lại: chưa vá được an toàn**, vì npm chỉ đề xuất đổi phiên bản lớn (hạ `@nuxt/content` 3 → 2, hạ `nuxt`, gỡ `nuxt-studio`, `sharp` 0.35), sẽ phá website. Đánh giá mức ảnh hưởng thực tế:

- `tar` 7.x (qua `@mapbox/node-pre-gyp` của bộ dựng): chỉ chạy lúc dựng, với dữ liệu tin cậy. Không có ở máy chủ khi chạy.
- `ipx`, `sharp`, `minimatch` (qua `nuxt-studio`): đường xử lý ảnh `/__nuxt_studio/ipx/**` **đòi đăng nhập Studio** (`requireStudioAuth`) trước khi xử lý. Người ngoài không chạm tới.
- `zod` 3.x, `socket.io-client` (qua `@nuxt/content`): `zod` kiểm nội dung lúc dựng; `socket.io-client` dùng cho xem trước khi soạn.
- `nuxt`, `nitropack`, `archiver` (moderate): nằm ở bộ dựng / máy chủ phát triển.

Việc cần làm: **khi `@nuxt/content`, `nuxt-studio`, `nuxt` ra bản vá trong cùng phiên bản lớn thì cập nhật** (`npm audit` sẽ báo "fix available" không kèm "breaking change").

Đã soát và không thấy vấn đề:
- Biểu mẫu liên hệ:
  - giới hạn kích thước thân (32 KB, đọc theo luồng);
  - ô bẫy; phiếu ký HMAC, so chữ ký thời gian hằng;
  - thời gian điền tối thiểu;
  - giới hạn tần suất theo IP (IPv6 gom /64; IP sau proxy lấy từ cuối `X-Forwarded-For`);
  - mỗi phiếu gửi một lần;
  - chặn chèn đầu thư (ký tự điều khiển);
  - nhật ký không ghi thông tin cá nhân.
- Không có khóa bí mật trong kho git. `.env`, `.tunnel-token` nằm trong `.gitignore`.
- `v-html` chỉ dùng cho SVG viết sẵn trong mã hoặc sinh từ dữ liệu đã thoát ký tự. Không chèn chữ người dùng nhập.
- Bản thử chặn lập chỉ mục (`robots.txt` + `X-Robots-Tag`). Bản chạy thật không dựng bản nháp, trang nội bộ.

Để chủ dự án / người vận hành làm (không sửa trong mã):
- **Bật HSTS khi HTTPS đã ổn định.** Ở Cloudflare: SSL/TLS → Edge Certificates → HSTS. Ở nginx: dòng `Strict-Transport-Security` đã soạn sẵn trong TRIEN-KHAI.md.
- **Đặt `NUXT_LIEN_HE_BI_MAT` trên máy chạy thật.** Nếu không đặt, khóa ký phiếu đổi mỗi lần khởi động lại, người đang điền biểu mẫu sẽ phải tải lại trang.

## 2. Tốc độ, hiệu năng

| # | Vấn đề | Đã làm |
|---|---|---|
| T1 | Trang chủ, Kiến thức, Dự án tải **toàn bộ** bài viết / dự án, kể cả thân bài, SEO, các khối chi tiết, vào HTML và `_payload.json`. Thẻ chỉ cần tiêu đề, tóm tắt, ngày… Trang càng nhiều bài càng nặng: `_payload.json` trang chủ 94 KB, Kiến thức 85 KB | Chỉ lấy đúng các trường thẻ cần (`TRUONG_THE_TIN`, `TRUONG_THE_DU_AN`, `TRUONG_THE_HANG_MUC` trong `useNoiDungChung.ts`). Thêm trường cho thẻ: thêm vào danh sách đó |
| T2 | Trang nhóm giải pháp đưa **mọi** câu hỏi thường gặp của site vào payload rồi mới lọc; trang sản phẩm đưa mọi tài liệu | Lọc theo trang ngay khi tải |
| T3 | Dữ liệu có cấu trúc (logo cho máy tìm kiếm) trỏ tới file logo gốc 1,47 MB | Trỏ tới bản 448px (46 KB) |

Đã đo, ổn, không sửa:
- JS + CSS trang chủ khoảng 173 KB sau nén, gồm Vue, i18n, Nuxt và mã trang. Studio không bị nạp trước.
- Ảnh đầu trang là SVG nội dòng. Phông chỉ nạp các kiểu dùng tới. Bản đồ Google chỉ nạp khi cuộn tới.
- Chuyển động dừng khi ra khỏi màn hình và khi thẻ trình duyệt bị ẩn.

Còn theo dõi:
- Lighthouse có 1–3 trang dưới ngưỡng 90. Mỗi lượt đo trượt ở trang khác nhau nên nhiều khả năng do máy bận. Cần đo lại trên máy rảnh.
- Bộ biểu tượng lục giác (khoảng 68 KB chưa nén, khoảng 12 KB nén) nằm trong mã chung mọi trang. Tách theo trang chỉ đáng làm khi bộ biểu tượng lớn thêm nhiều.

## 3. Trải nghiệm người dùng

Đã soát qua các đợt 7–9d bằng ảnh chụp 1440 và 390 và bằng bộ kiểm:
- bàn phím mọi trang;
- tương phản AAA;
- màu cưỡng bức;
- phóng to 400%;
- giảm chuyển động;
- trang 404 theo ngôn ngữ;
- thông báo lỗi biểu mẫu.

Lượt này không thấy lỗi mới. Trang Sản phẩm dạng dải hiển thị đúng ở 390px.

## 4. Bảo trì, mở rộng

| # | Vấn đề | Đã làm |
|---|---|---|
| M1 | 26 token CSS không còn nơi nào dùng (sót lại từ các kiểu đã bỏ: thước đo, vạch quy trình cũ, chuyển sắc thẻ tin…) | Xóa. Giữ các bậc của thang khoảng cách (`--k-14`, `--k-15`, `--k-21`) |
| M2 | 4 khóa chữ giao diện không còn dùng (`menu.goiDien`, `trang.trangChu`, `chung.thongSo`, `hinh.minhHoa`) | Xóa. Các khóa có trong bảng nhập CSV (`scripts/nhap-csv.mjs` đòi phải có) giữ nguyên dù mã không dùng |
| M3 | QUAN-TRI.md mục "Thêm dự án, bài viết" còn ghi thư mục, tên trường của Phase 1 (`tin-tuc/`, `ban_nhap`, `en_da_duyet`, `linh_vuc`). Người làm theo sẽ tạo file sai | Viết lại theo mô hình Phase 2. Thêm cách thêm sản phẩm, nhóm sản phẩm, hạng mục giải pháp |

Đã có từ trước, đủ cho mở rộng:
- Mô hình nội dung kiểm chặt (zod). Bộ kiểm nội dung báo lỗi khi mã trỏ sai.
- Nhóm giải pháp, nhóm sản phẩm, hạng mục, bài viết, dự án đều là file nội dung.
- Lưới tự giãn khi thêm thẻ. Có bộ kiểm "Quy tắc mở rộng" (thêm file → có trang, menu, sơ đồ trang).

## 5. Kết quả bộ kiểm

**Lượt đầy đủ: 76 mục đạt, 2 mục trượt.** Cả hai mục trượt phụ thuộc tốc độ máy:
- **Lighthouse bản máy chủ Node, trang /lien-he:** hiệu năng 89 (ngưỡng 90). Chạy lại thì đạt.
- **Trang chủ "không giật khung":** 1–2 long task khi giả lập CPU chậm 4 lần (ngưỡng 0). Mỗi tác vụ chỉ 50–58 ms, sát ngưỡng 50 ms. Đo 5 lần trên bản dựng hiện tại và 5 lần trên bản dựng trước lượt rà soát (lượt đó đạt mục này): cả hai đều ra 0–11 tác vụ mỗi lần, lần có lần không. Đây là nhiễu đo do máy đang chạy dev-bat, không phải lỗi mới. Nên đo lại khi máy rảnh.

Các mục mới thêm (header an toàn, chặn gửi biểu mẫu từ website khác) đều đạt.
