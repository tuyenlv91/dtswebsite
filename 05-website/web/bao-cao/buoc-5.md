# Bước 5: các trang còn lại và biểu mẫu liên hệ

Chạy tự động ngày 23–24/11/2026 (DEC-34, DEC-35). Nhánh `web`, chưa commit.

## Phiếu mở phiên

**Mục tiêu.** Dựng các trang còn lại theo DAC-TA mục 4, khớp v9 (`#gioi-thieu`, `#du-an`, `#tai-lieu`, `#tin-tuc`, `#lien-he`), đủ hai ngôn ngữ, lấy nội dung từ `content/`: Giới thiệu (`/gioi-thieu`, `/en/about`); Dự án và chi tiết (`/du-an`, `/du-an/<ma>`, `/en/projects`, `/en/projects/<ma>`); Tài liệu (`/tai-lieu`, `/en/literature`) có tải PDF từ kho; Tin tức và bài viết (`/tin-tuc`, `/tin-tuc/<ma>`, `/en/news`, `/en/news/<ma>`); Liên hệ (`/lien-he`, `/en/contact`) với biểu mẫu gửi thật (mục 9); trang Chính sách bảo mật. Bộ kiểm thêm mục cho các trang và biểu mẫu.

**Phạm vi.** Trang `app/pages/{gioi-thieu,lien-he,tai-lieu,chinh-sach-bao-mat}.vue`, `du-an/{index,[ten]}.vue`, `tin-tuc/{index,[ten]}.vue`; component `BieuMauLienHe`, `TheDuAn`, `OChoAnh`, `ThanBai`; đường xử lý máy chủ `server/api/lien-he/{index.post,phieu.get}.ts`, `server/utils/lien-he.ts`; quy tắc kiểm dùng chung `shared/lien-he.ts`; mô hình nội dung (bộ sưu tập `chinh_sach_trang`, trường `tep` của tài liệu); bốn dòng CSV mới cho trang chính sách; `nuxt.config.ts` (địa chỉ trang chính sách, khai báo trang chi tiết từ `content/`, `runtimeConfig.lienHe`); token; i18n; `.env.example`, `QUAN-TRI.md`, `README.md`; bộ kiểm.

**Không làm.** Văn bản chính sách bảo mật (do chủ dự án cung cấp); nội dung thật cho dự án, bài tin, tài liệu (giữ mục chờ có ngoặc vuông như v9/CSV); file PDF thật; tạo tài khoản dịch vụ gửi thư hay điền khóa thật; Turnstile/reCAPTCHA; tối ưu logo, đối chiếu năm bề rộng, Safari/Firefox (bước 6); commit.

**Đầu ra.** Các file trên; `kiem/kiem-buoc-5.mjs`, `kiem/mau-thu/{du-an,tin-tuc}-thu{,.en}.md`, `tai-lieu-thu.{yml,pdf}`; ảnh `bao-cao/kiem/anh/buoc-5/`; `bao-cao/kiem/chung-minh-bat-loi-buoc-5.txt`; phiếu này.

**Tiêu chí đạt kiểm được.** `npm run kiem` mã 0: 35 mục cũ (mở rộng sang trang bước 5) và 7 mục mới đạt; các mục cũ trước đây ghi "chưa có mô tả" cho trang bước 5 nay kiểm thật; mục mới trượt khi cố ý làm sai (≥ 5 chỗ).

**Câu hỏi (tự trả lời).**
1. *Địa chỉ trang chính sách bảo mật?* Mục 4 chưa ghi. **Chọn** `/chinh-sach-bao-mat` và `/en/privacy-policy`, theo cách đặt tên của mục 4 (tiếng Việt không dấu, tiếng Anh dịch nghĩa).
2. *Nội dung trang chính sách lấy từ đâu khi CSV chưa có dòng nào?* Bộ kiểm cũ chỉ cho ngoặc vuông ở câu của dòng chờ CSV. **Chọn** thêm bốn dòng cuối CSV (`chinh-sach-001` đường dẫn, `-002` tiêu đề, `-003` tên tiếng Anh, `-004` chỗ chờ văn bản, CẦN ĐIỀN, ghi chú "Văn bản pháp lý do chủ dự án cung cấp; Claude không soạn"), nhập bằng `npm run nhap-csv`. CSV thành 301 dòng, 50 dòng chờ; `SO_DONG_CSV`, `SO_DONG_CHO` trong `kiem/cau-hinh.mjs` cập nhật. Chỉ thêm dòng cuối, không sửa dòng cũ (chủ dự án đang điền CSV song song).
3. *Dự án, bài viết mẫu (`ban_nhap: true`) có trang chi tiết không?* **Chọn có**: mỗi file trong `content/du-an/`, `content/tin-tuc/` là một trang (thêm file = thêm trang, đúng quy tắc mở rộng); trang của bản mẫu hiện dải "Trang mẫu" như trang danh sách v9. Nhờ vậy khuôn chi tiết được mọi mục kiểm chung (liên kết, axe, tương phản, 8.1, giảm chuyển động) kiểm thật trên `/du-an/mau-1`, `/tin-tuc/mau-1`. Thẻ dự án, thẻ tin (cả ba thẻ ở trang chủ) trỏ sang trang chi tiết.
4. *Thứ tự.* Dự án: dự án thật trước bản mẫu, năm mới trước, rồi theo mã. Bài viết: như trang chủ bước 4 (ngày thật mới trước, bài chờ ngày sau). Dải "Trang mẫu" hiện khi còn ít nhất một file `ban_nhap: true`.
5. *Tải tài liệu khi chưa có file PDF thật?* Mục 9: "file PDF đặt trong kho của website". **Chọn** trường `tep` = tên file trong `public/tai-lieu/` (chỉ `.pdf`, chữ thường không dấu); có `tep` thì dòng có nút "Tải về" (`download`), không có thì "Sắp có" như v9. Hiện cả bốn tài liệu chưa có file: hiện "Sắp có". Mục "Nội dung hợp kiểu" báo lỗi nếu `tep` trỏ tới file không có. Mục quy tắc mở rộng thử với một PDF giả.
6. *Biểu mẫu chạy ở đâu khi website là bản tĩnh?* DAC-TA mục 3: "các trang công khai dựng sẵn, chỉ phần quản trị và biểu mẫu chạy động", chạy bằng Node. **Chọn** route server của Nitro (`POST /api/lien-he`), chạy ở bản máy chủ Node (`npm run build` → `npm run may-chu`) cùng chỗ với Studio. Bản tĩnh (`npm run generate`) không có máy chủ: biểu mẫu vẫn kiểm dữ liệu ở trình duyệt, bấm gửi thì báo "Chưa gửi được: không kết nối được máy chủ…" (không giả vờ đã gửi). Không chọn dịch vụ biểu mẫu bên ngoài (Formspree…) vì phải tạo tài khoản và đưa dữ liệu khách ra dịch vụ ngoài.
7. *Gửi thư bằng gì?* **SMTP qua `nodemailer`** (10.6.1, gói phổ biến, không phụ thuộc nhà cung cấp): dùng được với hộp thư công ty bất kỳ (Google Workspace, Microsoft 365, máy chủ thư của hosting). Cấu hình bằng biến môi trường `NUXT_LIEN_HE_*` lúc chạy (`runtimeConfig.lienHe`), để trống trong `.env.example`.
8. *Chống thư rác.* Ba lớp theo yêu cầu: ô bẫy ẩn (`trang_web`, ẩn bằng cắt 1px + `aria-hidden`, `tabindex=-1`); kiểm thời gian điền bằng **phiếu có ký HMAC** do máy chủ cấp (`GET /api/lien-he/phieu`, lấy khi ô đầu tiên nhận focus; gửi sớm hơn 3 giây → `qua-nhanh`; phiếu giả/sửa/thiếu → `het-han`; quá 24 giờ → `het-han`); giới hạn 5 lần / 10 phút mỗi IP (đếm trong bộ nhớ tiến trình, đổi được bằng biến; lần bị chặn không kéo dài thời gian chờ; chỉ tin `X-Forwarded-For` khi bật `NUXT_LIEN_HE_TIN_PROXY`). Không thêm Turnstile (sẽ gọi dịch vụ ngoài, cần tài khoản Cloudflare): ghi ở "Lỗi còn lại".
9. *Ô bẫy chặn thì trả gì?* Có thể giả vờ thành công để đánh lừa máy gửi thư rác, nhưng như vậy người thật điền nhầm (trình tự động điền) sẽ tưởng đã gửi. **Chọn** trả thật (400 `bi-chan`, giao diện báo "bị chặn vì có dấu hiệu thư rác, vui lòng liên hệ qua điện thoại/email").
10. *Kiểm dữ liệu.* Cùng một hàm `kiemDuLieuLienHe` (`shared/lien-he.ts`) ở trình duyệt và máy chủ: Họ và tên bắt buộc ≤ 120; Điện thoại bắt buộc, 8–15 chữ số, cho phép `+ . - ( )` và dấu cách; Đơn vị ≤ 200; Nội dung ≤ 5000; Nhu cầu phải là một lựa chọn trong `content/trang/lien-he.yml` (máy chủ đọc bằng `queryCollection`). Trình duyệt dùng `novalidate` (như v9) để câu báo đúng ngôn ngữ trang thay vì câu của trình duyệt.
11. *Trường của biểu mẫu.* Giữ đúng năm ô của v9 (không thêm ô email). Thư gửi về công ty viết tiếng Việt; nhu cầu ghi theo bản tiếng Việt kể cả khi khách gửi từ trang tiếng Anh, kèm dòng "Ngôn ngữ trang".
12. *Trợ năng biểu mẫu.* Nhãn gắn ô (`label for`), `required`, dấu `*` ẩn với trình đọc màn hình kèm dòng "Ô có dấu * là bắt buộc"; lỗi từng ô nối bằng `aria-invalid` + `aria-describedby`; tóm tắt lỗi ở vùng `role="alert"`, kết quả "đang gửi / đã gửi" ở vùng `role="status"`; sai thì đưa con trỏ về ô sai đầu tiên; nút gửi khóa khi đang gửi. Câu chữ giao diện của biểu mẫu là chuỗi i18n (không phải nội dung công ty), tiếng Anh là nháp.
13. *Liên kết chính sách bảo mật.* Đặt ngay trên biểu mẫu, trước nút gửi: "Cách DTS xử lý thông tin Quý khách gửi qua biểu mẫu: xem Chính sách bảo mật." Câu trung tính, không cam kết pháp lý thay công ty. Không thêm vào chân trang (v9 không có).
14. *Trang chính sách và trang chi tiết không có trong v9.* Dựng bằng thành phần sẵn có của v9 (đầu trang con, dải "Trang mẫu", khối hai cột, bảng nhãn – giá trị, nhãn loại bài, ô chờ ảnh). Trang chi tiết dùng hình đầu trang của trang mẹ; trang chính sách không có hình riêng (tai-san chưa có hình, không tự vẽ thêm).
15. *Mục kiểm cũ chạy trên trang mới.* Thêm vào `CAP_TRANG` ba cặp (chính sách, `/du-an/mau-1`, `/tin-tuc/mau-1`) nên mọi mục chạy trên mọi trang (liên kết/hreflang/đổi ngôn ngữ, bản dịch, axe, tương phản điểm ảnh, giảm chuyển động, bề rộng, SEO) tự áp; thêm hai địa chỉ 404 (mã dự án / bài viết không có); thêm trang bước 5 vào nhóm kiểm kỹ của "Chuyển động SVG, lưới hạt" và mục 8.1 (kèm khối mới: `.ab`, `.facts`, `.pcard`, `.drow`, `.form .o`, `.cinfo`); thêm `/en/contact` vào Lighthouse. Mục SEO nay báo **lỗi** (không còn "chưa có mô tả") nếu trang nào thiếu mô tả, và kiểm thêm `og:title` của trang bước 5.

## Phiếu duyệt

### Đã làm gì

- **Giới thiệu**: đầu trang (tòa nhà trụ sở), bốn đoạn mở đầu có nhãn số mũi nhọn và biểu tượng nét trắng như v9 (`.tagx`), khối thông tin doanh nghiệp (`.facts`, từ `cai-dat.yml`, ngày theo ngôn ngữ), khối "Văn hóa doanh nghiệp / Giá trị cốt lõi" nền xám với ba thẻ (chỗ chờ ngoặc vuông), dải kêu gọi.
- **Dự án**: dải "Trang mẫu", ba thẻ (`TheDuAn`: ô chờ ảnh, nhóm giải pháp, tên, bốn dòng nhãn – giá trị), cả thẻ là liên kết sang chi tiết; rê chuột nhấc thẻ như v9. **Chi tiết dự án**: đầu trang có đường dẫn về Dự án, dải "Trang mẫu" (bản mẫu), hai cột ô chờ ảnh – bảng thông tin (thêm Lĩnh vực có liên kết, Năm khi có), thân bài Markdown (`<ma>.md` / `<ma>.en.md`).
- **Tin tức**: dải "Trang mẫu", sáu thẻ tin (`TheTin` bước 4) trỏ sang trang bài. **Bài viết**: đường dẫn, nhãn loại bài, ngày (`<time>`), tóm tắt làm câu dẫn, ô chờ ảnh, thân bài Markdown.
- **Tài liệu**: khung hẹp 900px, đầu khối "Thư viện / Tài liệu kỹ thuật", bốn dòng (ô PDF, tên, "loại · số trang · ngày cập nhật", "Sắp có" hoặc nút "Tải về").
- **Liên hệ**: hai cột như v9: biểu mẫu "Gửi yêu cầu" (`BieuMauLienHe`) và "Thông tin liên hệ" (bảng nhãn – giá trị từ `cai-dat.yml`, điện thoại/email thành liên kết `tel:`/`mailto:` khi có số thật, ô chờ bản đồ 16:9); không có dải kêu gọi (như v9).
- **Chính sách bảo mật**: đầu trang, một khối chữ khung hẹp hiện các đoạn `noi_dung` (hiện một chỗ chờ ngoặc vuông hai ngôn ngữ).
- **Đường xử lý máy chủ**: `GET /api/lien-he/phieu`, `POST /api/lien-he` (thứ tự: giới hạn IP → ô bẫy → phiếu/thời gian → kiểm dữ liệu → cấu hình → gửi SMTP). Mã trả: 200 `ok`; 422 `du-lieu` kèm lỗi từng ô; 400 `bi-chan`/`qua-nhanh`/`het-han`; 429 `qua-nhieu` + `Retry-After`; 503 `chua-cau-hinh`; 502 `loi-gui`. Nhật ký `[lien-he] …` ghi mọi lần chặn, lỗi cấu hình ("CHƯA GỬI ĐƯỢC: chưa cấu hình gửi thư, thiếu biến môi trường …"), lỗi gửi, gửi được; không ghi họ tên, số điện thoại; IP rút gọn.
- **Nội dung, mô hình**: bộ sưu tập `chinh_sach_trang`; `tep` của tài liệu chỉ nhận tên file `.pdf`; bộ kiểm nội dung soát `tep` có file trong `public/tai-lieu/` và `linh_vuc` của dự án có thật. Trang chi tiết dự án, bài viết khai báo cho bộ dựng sẵn từ `content/` (`trangChiTiet()` trong `nuxt.config.ts`), địa chỉ chi tiết không có file trả 404 đúng ngôn ngữ (`useLaTrang404`). Bỏ `DauTrangTam` (không còn trang tạm) và khóa i18n `trang.tam`.
- **Token** thêm (đo từ v9): màu viền ô nhập, chữ ô nhập, viền nút "Sắp có", cỡ chữ dl/tagx/facts/dòng tài liệu/nhãn ô, kích thước ô PDF, bo góc; một màu **không có trong v9**: `--mau-loi #B3261E` cho chữ báo lỗi: đỏ v9 #E0483A làm đậm để đạt tương phản chữ, chờ chủ dự án duyệt, chưa vào QUYET-DINH/DAC-TA (6,5:1 trên trắng). `.banner` chuyển từ trang lĩnh vực sang `khoi.css` dùng chung; thêm `.bang-dl`, `.khung.hep`.
- **Tài liệu hướng dẫn**: `.env.example` (khối `NUXT_LIEN_HE_*`), `QUAN-TRI.md` (thêm dự án / bài viết / tài liệu / chính sách; cấu hình gửi thư từng bước), `README.md`.
- **Gói mới** (phiên bản cố định trong `package-lock.json`): `nodemailer` 10.6.1; dev: `smtp-server` 3.21.7, `mailparser` 3.15.0, `@types/nodemailer` 8.0.2.

### Mục kiểm mới và mở rộng (35 → 42 mục)

| Mục | Kiểm gì |
|---|---|
| Trang bước 5: ảnh chụp và khung so với v9 (390/768/1440) — mới | 5 trang × 3 bề rộng, ảnh đặt cạnh v9 `bao-cao/kiem/anh/buoc-5/`; h1, h2 (chữ, cỡ), đầu trang (hình, lưới hạt, quầng, vạch quét, cao ±12px), nhãn khối, nền và chiều cao từng khối ±16px (Liên hệ −16…+140px, xem khác biệt có chủ ý), số đoạn mở đầu / thông tin / giá trị / thẻ dự án / thẻ tin / dòng tài liệu / dải thông báo / ô nhập / ô chờ ảnh / dòng liên hệ, nhãn ô nhập, chữ và màu nút gửi (±4/255), số cột từng lưới, cỡ chữ tên tài liệu, dải kêu gọi (vắng ở Liên hệ), tràn ngang |
| Trang bước 5: nội dung đủ vi/en, đúng content/ — mới | 8 trang × 2 ngôn ngữ (gồm `/du-an/mau-1`, `/tin-tuc/mau-1`, chính sách): h1, đoạn, nhãn, thẻ đúng thứ tự và liên kết chi tiết đúng ngôn ngữ, dải "Trang mẫu", thông tin công ty, ngày theo ngôn ngữ, nhãn ô và lựa chọn, liên kết chính sách; `/en` không còn chữ Việt ngoài `lang="vi"` (cả aria-label, alt, title, placeholder) |
| Biểu mẫu liên hệ: trình duyệt chặn dữ liệu sai, bàn phím, trình đọc màn hình — mới | bản tĩnh, vi/en: nhãn gắn ô, required, vùng status/alert, ô bẫy ẩn; thứ tự Tab; viền focus; để trống (Enter) và điện thoại sai: không có yêu cầu POST nào, lỗi từng ô + tóm tắt, con trỏ về ô sai; dữ liệu đúng trên bản tĩnh: báo "không kết nối được máy chủ", không báo đã gửi |
| Biểu mẫu liên hệ: máy chủ kiểm dữ liệu, bẫy thư rác, thời gian điền, giới hạn tần suất — mới | bản máy chủ Node đã nối SMTP giả: 12 yêu cầu sai (thiếu/sai/quá dài từng ô, nhu cầu ngoài danh sách, ô bẫy, gửi < 3 s, không phiếu, phiếu giả, phiếu sửa thời điểm, thân không phải đối tượng) bị chặn đúng mã, không lọt thư; đối chứng dữ liệu đúng ra đúng 1 thư; nhật ký có dòng chặn, không có họ tên/điện thoại; giới hạn 3 lần → lần 4 bị 429 + Retry-After; đổi X-Forwarded-For không thoát khi chưa bật proxy; bật thì đếm riêng từng IP |
| Biểu mẫu liên hệ: chưa cấu hình / gửi lỗi — mới | không có biến: 503 `chua-cau-hinh`, nhật ký ghi rõ thiếu biến nào; giao diện vi/en báo đúng câu, không báo đã gửi, giữ dữ liệu; SMTP không trả lời: 502 `loi-gui`, nhật ký, giao diện báo |
| Biểu mẫu liên hệ: gửi tới máy SMTP giả cục bộ — mới | `smtp-server` ở 127.0.0.1:2526 (không ra mạng); gửi qua giao diện `/lien-he` chỉ bằng bàn phím và `/en/contact` bằng chuột: đúng 1 thư mỗi lần, tới đúng hộp nhận, người gửi, tiêu đề, đủ năm trường, nhu cầu tiếng Việt, ngôn ngữ trang; giao diện báo "đã gửi", xóa dữ liệu |
| Quy tắc mở rộng bước 5: thêm dự án, bài tin, tài liệu bằng file — mới | chép tạm `kiem/mau-thu/` vào `content/` và `public/tai-lieu/`, dựng: trang chi tiết có trong bản dựng, thẻ mới đứng đầu danh sách vi/en và trỏ đúng, chi tiết có h1, thân bài đúng ngôn ngữ, hreflang, không có dải "Trang mẫu"; bài mới lên đầu trang chủ; nút "Tải về" + PDF tải được; xóa PDF thì "Nội dung hợp kiểu" báo lỗi; dọn, dựng lại, 404, git status sạch |
| (mở rộng) Mọi mục chạy trên mọi trang | +3 cặp trang (chính sách, chi tiết dự án, bài viết), +2 địa chỉ 404 |
| (mở rộng) SEO từng trang | 28 trang đều có mong đợi từ content/; thiếu mô tả là lỗi; thêm og:title cho trang bước 5 |
| (mở rộng) Chuyển động SVG, lưới hạt; 8.1 | thêm 8 trang bước 5 vào nhóm kiểm kỹ; 8.1 thêm 6 trang và 6 loại khối |
| (mở rộng) Nội dung hợp kiểu | `tep` phải có file trong `public/tai-lieu/`; `linh_vuc` của dự án có thật |
| (mở rộng) Bảng câu chữ CSV | 301 dòng, 50 dòng chờ |
| (mở rộng) Lighthouse | thêm `/en/contact` |

### Kết quả bộ kiểm (lần chạy cuối)

Chạy `npm run kiem` lúc 01:20 ngày 24/11/2026 (dựng lại từ đầu), mã thoát 0, **42/42 mục đạt** (35 mục cũ, đã mở rộng sang trang bước 5, + 7 mục mới), khoảng 27 phút. Bản đầy đủ: `bao-cao/kiem/ket-qua.md`.

| Mục | Kết quả | Thời gian |
|---|---|---|
| Kiểm kiểu; dựng bản tĩnh (107 địa chỉ) | ĐẠT | 12 s; 19 s |
| Khóa dịch; nội dung hợp kiểu (39 file, 14 bộ sưu tập); đủ vi/en; CSV (301 dòng, 50 chờ); ngoặc vuông (50/50) | ĐẠT | < 1 s |
| Soát token; mã băm logo (cảnh báo caBX như bước 1); phông tự lưu | ĐẠT | < 1 s |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 (28 trang, 812 thẻ liên kết, 8 địa chỉ 404; bắt lỗi console) | ĐẠT | 56 s |
| Bản dịch trên trang; logo; ảnh chụp so với v9; khung menu; bề rộng; bàn phím | ĐẠT | 25; 13; 20; 6; 15; 4 s |
| Tương phản và trợ năng (axe, 2500 lượt chữ) | ĐẠT | 82 s |
| Tương phản đo bằng điểm ảnh (4944 dòng, thấp nhất 4,87:1) | ĐẠT | 106 s |
| Giảm chuyển động (28 trang: 0 hoạt ảnh); dừng chuyển động | ĐẠT | 36; 2 s |
| Trang lĩnh vực so với v9; chuyển động SVG, lưới hạt (thêm 8 trang bước 5); câu hỏi; SEO (28 trang, thêm og:title) | ĐẠT | 59; 108; 2; 0 s |
| 8.1 không phủ / nghiêng chữ (12 trang, 125 khối, 1317 lần rê, 10720 lần so nền) | ĐẠT | 616 s |
| Trang chủ: khung; nội dung vi/en; transform/opacity; dừng chuyển động; con trỏ khi giảm chuyển động | ĐẠT | 14; 2; 43; 4; 16 s |
| **Trang bước 5: ảnh chụp và khung so với v9 (390/768/1440)** | ĐẠT | 52 s |
| **Trang bước 5: nội dung đủ vi/en, đúng content/** | ĐẠT | 13 s |
| **Biểu mẫu liên hệ: trình duyệt chặn dữ liệu sai, bàn phím, trình đọc màn hình** | ĐẠT | 4 s |
| Lighthouse (`/` 78, `/en/about` 100, `/giai-phap/nang-luong` 100, `/en/contact` 99; trợ năng 100); Lighthouse trang chủ | ĐẠT | 36; 28 s |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 43 s |
| **Biểu mẫu liên hệ: máy chủ kiểm dữ liệu, bẫy thư rác, thời gian điền, giới hạn tần suất** | ĐẠT | 6 s |
| **Biểu mẫu liên hệ: chưa cấu hình / gửi lỗi — báo lỗi, ghi nhật ký, không giả vờ đã gửi** | ĐẠT | 22 s |
| **Biểu mẫu liên hệ: gửi tới máy SMTP giả cục bộ — đúng hộp thư, đúng nội dung** | ĐẠT | 11 s |
| Quy tắc mở rộng: hạng mục con (bước 3) | ĐẠT | 78 s |
| **Quy tắc mở rộng bước 5: thêm dự án, bài tin, tài liệu bằng file** (dọn xong git status sạch) | ĐẠT | 53 s |

Lần chạy đầy đủ trước đó (00:41) có **mục 8.1 trượt 3 lỗi** ở `/gioi-thieu` và `/du-an/mau-1` (1440px). Nguyên nhân là lỗi của bộ kiểm, không phải của trang: khi khối có chữ được cuộn tới sát mép trên, nó nằm dưới thanh menu nổi bám đầu trang; chuột "rê lên dòng chữ" thực ra rê lên mục menu, nền mục menu đổi nên ảnh so khác. Sửa bộ kiểm (`kiem/kiem-linh-vuc.mjs`): cuộn để khối bắt đầu dưới thanh menu (≥ 110px) rồi mới rê. Mục chạy riêng lại đạt, rồi chạy lại toàn bộ (bảng trên).

### Sửa bộ kiểm cũ

- Mục 8.1: cuộn khối xuống dưới thanh menu nổi trước khi rê chuột (xem trên). Chỉ làm mục kiểm chặt và đúng hơn, không bỏ phép kiểm nào.
- Mục SEO: trang thiếu mô tả nay là lỗi (trước chỉ ghi "chưa có mô tả" cho trang bước 4–5).

### Chứng minh bộ kiểm bắt được lỗi

Nhật ký: `bao-cao/kiem/chung-minh-bat-loi-buoc-5.txt`. Script tạm ngoài dự án làm sai **8 chỗ cùng lúc**, dựng lại bản tĩnh và bản máy chủ, chạy riêng 6 mục mới: **cả 6 mục trượt**, mỗi lỗi bị bắt đúng chỗ. Hoàn lại từ bản sao lưu (lần thử đầu đặt bản sao lưu `.saoluu` trong `server/utils/` nên Nitro đọc nhầm và dựng lỗi; đã chuyển sao lưu ra ngoài dự án, chạy lại).

| Lỗi cố ý | Mục bắt được |
|---|---|
| Biểu mẫu bỏ kiểm ở trình duyệt | Trình duyệt: "để trống mà trình duyệt vẫn gửi lên máy chủ", tóm tắt lỗi sai, con trỏ không về ô sai (vi, en) |
| Máy chủ bỏ kiểm ô bẫy | Máy chủ: ô bẫy trả 200 ok, lọt 1 thư, đối chứng ra 2 thư, nhật ký thiếu dòng chặn |
| Tắt giới hạn số lần theo IP | Máy chủ: lần 4 không bị 429, X-Forwarded-For, sau proxy, nhật ký |
| Chưa cấu hình mà giả vờ đã gửi (200 ok) | Chưa cấu hình: POST 200, giao diện vi/en báo đã gửi, xóa dữ liệu |
| Thư gửi tới địa chỉ From thay vì hộp nhận | Gửi SMTP giả: người nhận và đầu thư To sai (vi, en) |
| Ba giá trị cốt lõi thành 2 cột | Khung so với v9: số cột `.ben`, chiều cao khối 2 (1440px) |
| Đảo thứ tự bài tin | Nội dung vi/en: thứ tự tiêu đề và liên kết thẻ tin (vi, en) |
| Liên kết Chính sách bảo mật trỏ sai | Nội dung vi/en (liên kết), Trình duyệt (thứ tự Tab tới sai địa chỉ) |

Lần chạy đầu của các mục chung trên trang mới bắt được một lỗi thật: trang Liên hệ bản tĩnh có lỗi console 404 vì biểu mẫu lấy phiếu ngay lúc mở trang (bản tĩnh không có `/api`). Sửa: chỉ lấy phiếu khi ô đầu tiên nhận focus (thời gian điền cũng tính đúng từ lúc bắt đầu điền).

### Khác biệt có chủ ý so với v9

- **Biểu mẫu Liên hệ**: thêm dòng "Ô có dấu * là bắt buộc" và dấu `*` đỏ sau nhãn Họ và tên, Điện thoại; thêm dòng liên kết Chính sách bảo mật trước nút gửi (mục 9); báo lỗi dưới từng ô bằng chữ đỏ `#B3261E` (đỏ v9 #E0483A làm đậm để đạt tương phản chữ, chờ chủ dự án duyệt, chưa vào QUYET-DINH/DAC-TA) và hai dòng báo kết quả dưới nút (v9 chỉ có một dòng `#cfm`). Khối Liên hệ cao hơn v9 khoảng 86px ở 1440px.
- **Thẻ dự án là liên kết** sang trang chi tiết (v9 không bấm được vì chưa có trang chi tiết); thẻ tin (trang Tin tức và trang chủ) trỏ sang trang bài thay vì trang Tin tức.
- **Trang mới không có trong v9**: chi tiết dự án, bài viết, chính sách bảo mật (dựng từ thành phần v9).
- **Tài liệu**: khi có file, nút "Tải về" cùng khung với "Sắp có", chữ và viền xanh chủ đạo, rê chuột nền xanh chữ trắng (v9 chỉ có "Sắp có").
- **Liên hệ**: điện thoại, email thành liên kết gọi / gửi thư khi đã có giá trị thật (hiện còn chỗ chờ nên chưa thấy).
- Đầu trang con cao hơn v9 6px (352/346px) như các bước trước (phông thật); khối "Giá trị cốt lõi" +5px, khối Tài liệu +6px.

### Lỗi còn lại

1. **Biểu mẫu chỉ gửi được ở bản máy chủ Node.** Bản tĩnh (`npm run preview`, cũng là bản chủ dự án hay mở xem thử) báo "không kết nối được máy chủ". Đúng thiết kế (DAC-TA mục 3) nhưng khi đưa lên (bước 7) phải chạy bản máy chủ.
2. **Chưa gửi thử với máy SMTP thật** (chỉ thử máy SMTP giả cục bộ). Chưa thử STARTTLS/SSL, đăng nhập, giới hạn gửi của nhà cung cấp; thư từ website có thể vào hộp thư rác nếu tên miền chưa có SPF/DKIM (việc của bước 7).
3. **Giới hạn theo IP đếm trong bộ nhớ** một tiến trình: khởi động lại thì đếm lại; chạy nhiều tiến trình thì mỗi tiến trình đếm riêng. Phiếu biểu mẫu dùng khóa tự tạo nếu không đặt `NUXT_LIEN_HE_BI_MAT`: khởi động lại máy chủ thì phiếu đang mở hết hạn (người gửi bấm gửi lại là được, biểu mẫu tự lấy phiếu mới).
4. **Không có Turnstile/reCAPTCHA** (không gọi dịch vụ ngoài, không tạo tài khoản). Nếu thư rác lọt nhiều sau khi chạy thật, cân nhắc thêm.
5. **Chưa có nội dung thật**: dự án, bài tin, tài liệu (PDF), giá trị cốt lõi, điện thoại, email, bản đồ, văn bản chính sách bảo mật — đều còn chỗ chờ ngoặc vuông ở cả hai ngôn ngữ. Trang chính sách bảo mật không có hình đầu trang (tai-san chưa có).
6. **Thư gửi về chỉ dạng chữ thuần, tiếng Việt**; không có ô email của khách (giữ đúng v9), DTS liên hệ lại qua điện thoại.
7. **Bộ kiểm lâu hơn**: khoảng 27 phút (8.1 khoảng 10 phút vì thêm 6 trang; thêm hai lượt dựng của quy tắc mở rộng bước 5 và năm lần chạy máy chủ Node).
8. Cảnh báo dựng có sẵn từ trước (`cache-driver.mjs … treating it as an external dependency`) không ảnh hưởng chạy.
9. Các lỗi còn lại của bước 1–4 giữ nguyên (logo 1,47 MB, logo caBX, chưa thử Safari/Firefox/điện thoại thật, Studio chưa đăng nhập thật).

### Việc chủ dự án cần kiểm tay

1. Mở `npm run generate` + `npm run preview` (hoặc `npm run dev`), xem năm trang cạnh v9 (`05-website/demo/v9/index.html#gioi-thieu` …) và ảnh `bao-cao/kiem/anh/buoc-5/`; ở 390px trên điện thoại thật.
2. Trang Liên hệ: dòng "Ô có dấu * là bắt buộc", dấu `*` đỏ, câu liên kết chính sách, chữ báo lỗi đỏ — có hợp mắt không (khác v9).
3. Gửi thử biểu mẫu thật: dựng bản máy chủ, điền `.env` theo hướng dẫn dưới, gửi một yêu cầu tiếng Việt và một tiếng Anh, kiểm thư tới hộp nhận (kể cả thư mục thư rác); thử để trống, điện thoại sai, dùng chỉ bàn phím, dùng trình đọc màn hình (NVDA/VoiceOver) nghe câu báo.
4. Đọc câu chữ giao diện mới (tiếng Việt và bản nháp tiếng Anh) của biểu mẫu: `i18n/locales/vi.json`, `en.json`, khối `lienHe`.
5. Cung cấp văn bản chính sách bảo mật (điền dòng `chinh-sach-004` trong CSV, hoặc sửa `content/trang/chinh-sach-bao-mat.yml`; có thể chia nhiều đoạn).
6. Khi có PDF thật: chép vào `public/tai-lieu/`, ghi `tep` cho tài liệu tương ứng (xem `QUAN-TRI.md`).
7. Quyết: có thêm Turnstile không; có thêm ô email vào biểu mẫu không; có đặt liên kết Chính sách bảo mật ở chân trang không.

### Hướng dẫn cấu hình gửi thư

Biểu mẫu gửi thư ở **bản máy chủ Node**. Trên máy chủ, trong `05-website/web/`:

1. Chọn hộp thư gửi (nên tạo riêng, ví dụ `website@<tên-miền>`) trên dịch vụ email công ty; lấy thông số SMTP. Google Workspace: `smtp.gmail.com`, cổng 587, bật xác minh hai bước rồi tạo **mật khẩu ứng dụng**. Microsoft 365: `smtp.office365.com`, cổng 587, bật "Authenticated SMTP" cho hộp thư. Dịch vụ khác: xem hướng dẫn SMTP của nhà cung cấp.
2. Chép `.env.example` thành `.env`, điền:
   ```
   NUXT_LIEN_HE_SMTP_HOST=smtp.<nha-cung-cap>
   NUXT_LIEN_HE_SMTP_PORT=587          # 465 thì đặt thêm NUXT_LIEN_HE_SMTP_SECURE=true
   NUXT_LIEN_HE_SMTP_SECURE=false
   NUXT_LIEN_HE_SMTP_USER=website@<ten-mien>
   NUXT_LIEN_HE_SMTP_PASS=<mật khẩu ứng dụng>
   NUXT_LIEN_HE_GUI_TU=Website DTS <website@<ten-mien>>
   NUXT_LIEN_HE_GUI_DEN=<hộp thư nhận yêu cầu>[,<hộp thư thứ hai>]
   NUXT_LIEN_HE_TIN_PROXY=false        # true nếu chạy sau nginx/Caddy
   NUXT_LIEN_HE_BI_MAT=<chuỗi ngẫu nhiên ≥ 32 ký tự>
   ```
   (giới hạn gửi: `NUXT_LIEN_HE_GIOI_HAN_SO_LAN=5`, `NUXT_LIEN_HE_GIOI_HAN_PHUT=10`).
3. `npm ci && npm run build && npm run may-chu` (biến được đọc lúc chạy: đổi `.env` chỉ cần khởi động lại `npm run may-chu`).
4. Gửi thử ở `/lien-he`. Thư có tiêu đề "Yêu cầu từ website DTS: <họ tên>". Chưa gửi được thì xem nhật ký máy chủ, dòng `[lien-he] CHƯA GỬI ĐƯỢC: …` (thiếu biến nào, hoặc lỗi của máy SMTP).

Chi tiết: `QUAN-TRI.md`, mục "Biểu mẫu liên hệ".

## Soát độc lập (phiên điều phối ghi)

- Vòng 1 (`buoc-5-soat-vong-1.md`): cần sửa, không lỗi chặn. 5 nên sửa (T1 lách giới hạn tần suất qua `X-Forwarded-For`; T2 body không giới hạn; T3 mất focus sau khi gửi; T4 phiếu dùng lại được; T5 bộ kiểm không bắt bỏ lọc CRLF và khóa mặc định cố định), 7 ghi nhận (T6–T12). Đã sửa T1–T12; mỗi chỗ có ca kiểm và chứng minh bắt lỗi (`kiem/chung-minh-bat-loi-buoc-5-vong-1.txt`).
- Quyết định của phiên điều phối: giữ 4 màu ngoại lệ (`#B3261E` chữ báo lỗi; `#0F7A8C`, `#1373C4`, `#0D7A8F` dải nút Liên hệ từ bước 1), đều là màu v9 làm đậm để đạt 4,5:1. Ghi là chờ chủ dự án duyệt; chưa ghi vào QUYET-DINH và mục 6 DAC-TA.
- Không mở vòng soát 2: mọi sửa có ca kiểm riêng đã chứng minh trượt khi làm sai.
- Còn hở (chấp nhận, ghi vào báo cáo tổng): phiếu bị tiêu cả khi chưa gửi được thư; bấm lại trong 3 giây gặp "gửi quá nhanh". Giới hạn tần suất chỉ trong bộ nhớ một tiến trình.
- Phiên điều phối chạy lại `npm run kiem`: 42/42 đạt, mã thoát 0.

## Vòng sửa 1

Theo `bao-cao/buoc-5-soat-vong-1.md` (không lỗi chặn; T1–T5 nên sửa, T6–T12 ghi nhận). Đã sửa cả T1–T12; T6 giữ màu và làm chặt bộ kiểm.

| Mã | Đã sửa | Ca kiểm (mục) |
|---|---|---|
| T1 | Sau proxy (`NUXT_LIEN_HE_TIN_PROXY=true`) IP người gửi là địa chỉ thứ N tính từ **cuối** `X-Forwarded-For` (biến mới `NUXT_LIEN_HE_SO_PROXY`, mặc định 1), không dùng `getRequestIP(…xForwardedFor)` của h3 (lấy địa chỉ đầu). `QUAN-TRI.md` thêm mục "Chạy sau nginx" (`proxy_set_header X-Forwarded-For $remote_addr;` hoặc `$proxy_add_x_forwarded_for`, `client_max_body_size 64k`), `.env.example` thêm biến | Máy chủ: header kiểu nginx `10.9.i.i, 203.0.113.50` đổi phần giả, lần 3 phải 429 |
| T2 | Đọc thân có ngưỡng 32 KB (`KICH_THUOC_TOI_DA`): khai `content-length` lớn hơn thì trả 413 `qua-lon` không đọc; không khai (chunked) thì đọc luồng, vượt ngưỡng thì bỏ phần đã nhận, phần còn lại đọc rồi bỏ, trả 413. Đọc cả JSON và form-urlencoded | Máy chủ: thân 1 MB có và không có `content-length` → 413 |
| T3 | Nút gửi dùng `aria-disabled` thay `disabled` (trình duyệt không còn bỏ focus về `<body>`); có kết quả thì đưa con trỏ tới vùng báo (`tabindex="-1"`): "đã gửi" → vùng `role="status"`, lỗi khác `du-lieu` → vùng `role="alert"`, lỗi `du-lieu` → ô sai đầu tiên | Trình duyệt (bản tĩnh), Chưa cấu hình (vi, en), SMTP giả (vi bằng bàn phím, en bằng chuột): `activeElement` là vùng báo, không là `BODY` |
| T4 | Mỗi phiếu chỉ qua bước gửi một lần: chữ ký đã dùng nhớ trong bộ nhớ tới khi hết hạn (bảng có trần 20 000). Phiếu bị tiêu khi dữ liệu đã hợp lệ (dữ liệu sai không tiêu phiếu, người gửi sửa rồi gửi lại được); giao diện lấy phiếu mới sau mọi kết quả khác "dữ liệu sai" | Máy chủ: gửi được rồi gửi lại cùng phiếu → 400 `het-han`, vẫn 1 thư |
| T5/M1 | Kiểm dữ liệu (dùng chung trình duyệt – máy chủ) chặn ký tự điều khiển (CR, LF…) ở Họ và tên, Đơn vị (`sai`), ở Nội dung chỉ cho xuống dòng và tab; tiêu đề thư vẫn qua `motDong` (thay mọi ký tự điều khiển) | Máy chủ: họ tên `…\r\nBcc: …`, đơn vị `…\r\nSubject: …` → 422, không lọt thư |
| T5/M6 | (mã vốn đúng: khóa ngẫu nhiên mỗi lần khởi động) thêm ca kiểm | Máy chủ: phiếu tự ký bằng khóa `""`, `dts`, `secret`, `lien-he` → `het-han`; phiếu của lần khởi động thứ nhất dùng ở máy chủ thứ hai (đều không đặt `BI_MAT`) → `het-han` |
| T6 | Giữ `#B3261E`. Ghi trong phiếu và `token.css`: "đỏ v9 #E0483A làm đậm để đạt tương phản chữ, chờ chủ dự án duyệt, chưa vào QUYET-DINH/DAC-TA". **Soát token chặt hơn:** mọi màu trong `token.css` (CSS ngoài `token.css` vốn đã bị cấm màu) phải có trong v9 hoặc bảng mục 6 của DAC-TA (so theo ba kênh RGB, bỏ độ trong suốt), hoặc nằm trong `MAU_NGOAI_LE` (`kiem/soat-token.mjs`) có ghi lý do; ngoại lệ không còn dùng cũng báo lỗi | Soát token: thêm `--mau-thu-la: #123456` → trượt |
| T7 | Trang Liên hệ hiện đúng câu v9/CSV `[Số điện thoại]`, `[Địa chỉ email]` (vi) / `[Phone number]`, `[Email address]` (en): dòng `lien-he-013`, `lien-he-015` không còn gộp vào `cai-dat.yml` mà thành trường `thong_tin.cho_dien_thoai`, `cho_email` của `content/trang/lien-he.yml` (nhập bằng `npm run nhap-csv`), hiện khi `cai-dat.yml` còn chỗ chờ; có giá trị thật thì hiện giá trị thật. Ghi trong `QUAN-TRI.md` | Nội dung vi/en: bảng thông tin liên hệ đúng câu CSV ở cả hai ngôn ngữ |
| T8 | Ô bẫy "có điền" khi giá trị khác rỗng bất kể kiểu (`oBayCoDien`) | Máy chủ: `trang_web: ["spam"]`, `trang_web: 1` → 400 `bi-chan` |
| T9 | Nhu cầu chỉ nhận số nguyên hoặc chuỗi toàn chữ số | Máy chủ: `nhu_cau: "1abc"` → 422 `nhu_cau: sai` |
| T10 | Xóa câu báo, chờ DOM cập nhật (`nextTick`) rồi mới đặt câu mới | Trình duyệt: bấm gửi lại với lỗi y hệt, MutationObserver trên vùng `role="alert"` phải thấy đổi DOM |
| T11 | IPv6 gom theo khối /64 (`khoaIp`, IPv4 và `::ffff:a.b.c.d` giữ nguyên); bảng đếm có trần 20 000, đầy thì bỏ mục cũ nhất | Máy chủ: `2001:db8:1:2::1`, `2001:db8:1:2:ffff::9`, `2001:0db8:0001:0002::abcd` đếm chung (lần 3 bị 429), `2001:db8:1:3::1` đếm riêng. Trần bảng: chưa có ca kiểm (cần hơn 20 000 IP) |
| T12 | Nguồn: plugin `internal/debug` của Nitro, nạp khi `nitro.options.debug` (lấy từ `nuxt.options.debug`). Đặt `nitro.debug: false` trong `nuxt.config.ts`: bản máy chủ không còn dòng `[nitro-runtime] request: …` | Chưa cấu hình: nhật ký máy chủ không có `[nitro-runtime]` |

Câu chữ mới (i18n, tiếng Anh nháp): `lienHe.loi.kyTuSai` ("Ô này có ký tự không hợp lệ…"), `lienHe.loi.quaLon` ("Chưa gửi được: dữ liệu gửi lên quá lớn…").

**Ghi chú về T6:** ngoài `#B3261E`, `MAU_NGOAI_LE` còn ba màu không có trong v9 từ bước 1 (soát K2): `#0F7A8C`, `#1373C4`, `#0D7A8F` — dải nút Liên hệ trên menu, v9 `#17A3B8`, `#1FA7D8`, `#2DD4BF` hạ sáng để chữ trắng đạt 4,5:1. Đã có trong `token.css` từ bước 1 nên mục soát chặt mới bắt buộc phải liệt kê, mỗi màu ghi lý do. Các màu khác của `token.css` đều có trong v9 (kể cả `#78D7FF` = `rgba(120,215,255,…)` và lớp lót `rgba(5,13,32,.45)` = `#050D20` của v9).

### Chứng minh bộ kiểm bắt lỗi (vòng sửa 1)

Nhật ký: `bao-cao/kiem/chung-minh-bat-loi-buoc-5-vong-1.txt`. Script tạm ngoài dự án làm sai **13 chỗ cùng lúc** (T1, T2, T3, T4, M1, M6, T6, T7, T8, T9, T10, T11, T12), sao lưu ra ngoài dự án, dựng lại bản tĩnh và bản máy chủ, chạy riêng 6 mục: **cả 6 mục trượt, mỗi chỗ làm sai đều bị bắt**. Hoàn lại từ sao lưu.

| Lỗi cố ý | Mục bắt được |
|---|---|
| T1: IP sau proxy lấy địa chỉ đầu của `X-Forwarded-For` | Máy chủ: header kiểu nginx `[400,400,400]`, không 429 |
| T2: ngưỡng thân 64 MB | Máy chủ: thân 1 MB (có / không `content-length`) trả 422 thay 413 |
| T3: nút `disabled`, bỏ chuyển focus | Trình duyệt, Chưa cấu hình (vi, en), SMTP giả (vi bàn phím, en): con trỏ ở `BODY` |
| T4: phiếu dùng lại được | Máy chủ: dùng lại phiếu → 200, thêm thư |
| M1: bỏ chặn CRLF ở Họ và tên, Đơn vị | Máy chủ: hai ca CRLF trả 200, lọt thư |
| M6: khóa mặc định `dts` | Máy chủ: phiếu tự ký bằng `dts` trả 200; phiếu lần khởi động này dùng được ở lần kia |
| T6: thêm màu `#123456` vào `token.css` | Soát token: "màu #123456 không có trong v9 hay DAC-TA mục 6, cũng không nằm trong danh sách ngoại lệ" |
| T7: Liên hệ hiện `[Điện thoại]` chung | Nội dung vi/en: `/lien-he` và `/en/contact` sai câu chỗ chờ |
| T8: ô bẫy chỉ xét chuỗi | Máy chủ: ô bẫy mảng / số trả 200 |
| T9: nhu cầu đọc bằng `parseInt` | Máy chủ: `"1abc"` trả 200 |
| T10: bỏ `nextTick` giữa xóa và đặt câu báo | Trình duyệt (vi, en): vùng `role="alert"` không đổi DOM |
| T11: IPv6 đếm nguyên địa chỉ | Máy chủ: cùng /64 `[400,400,400]`, không 429 |
| T12: `nitro.debug: true` | Chưa cấu hình: nhật ký còn `[nitro-runtime]` |

### Kết quả `npm run kiem` sau vòng sửa 1

Chạy lúc 02:39 ngày 24/11/2026 (dựng lại từ đầu), mã thoát 0, **42/42 mục đạt**, khoảng 27 phút. Bản đầy đủ `bao-cao/kiem/ket-qua.md`.

| Mục | Kết quả |
|---|---|
| Kiểm kiểu; dựng bản tĩnh; khóa dịch; nội dung (4 mục: hợp kiểu, vi/en, CSV 301 dòng / 50 chờ, ngoặc vuông) | ĐẠT |
| **Soát token** (thêm đối chiếu nguồn: 107 màu `token.css` có trong v9 / DAC-TA mục 6, ngoại lệ 4 màu có lý do) | ĐẠT |
| Mã băm logo; phông; liên kết, hreflang, 404; bản dịch; logo; ảnh chụp; khung menu; bề rộng; bàn phím | ĐẠT |
| axe; tương phản điểm ảnh (4944 dòng, thấp nhất 4,87:1) | ĐẠT |
| Giảm chuyển động; dừng chuyển động; lĩnh vực; SVG, lưới hạt; câu hỏi; SEO | ĐẠT |
| 8.1 (12 trang, 1317 lần rê) | ĐẠT |
| Trang chủ (6 mục) | ĐẠT |
| Trang bước 5: khung so với v9; **nội dung vi/en (T7)**; **biểu mẫu trình duyệt (T3, T10)** | ĐẠT |
| Lighthouse (`/en/contact` 99, trợ năng 100); Lighthouse trang chủ | ĐẠT |
| Studio | ĐẠT |
| **Biểu mẫu máy chủ** (T1, T2, T4, T8, T9, T11, M1, M6) | ĐẠT |
| **Chưa cấu hình / gửi lỗi** (T3, T12) | ĐẠT |
| **SMTP giả** (T3) | ĐẠT |
| Quy tắc mở rộng bước 3; bước 5 (dọn xong git status sạch) | ĐẠT |

### Lỗi còn lại sau vòng sửa 1

- Trần bảng đếm IP / phiếu đã dùng (20 000 mục) chưa có ca kiểm riêng.
- Phiếu bị tiêu khi dữ liệu hợp lệ, kể cả khi sau đó chưa gửi được (chưa cấu hình, lỗi SMTP): giao diện tự lấy phiếu mới; nếu người gửi bấm lại trong vòng 3 giây sẽ gặp "gửi quá nhanh".
- `#B3261E` và ba màu nút Liên hệ của bước 1 vẫn chờ chủ dự án duyệt, chưa vào `00-so/QUYET-DINH.md` hay bảng mục 6 của DAC-TA (phiên điều phối ghi nếu duyệt).
