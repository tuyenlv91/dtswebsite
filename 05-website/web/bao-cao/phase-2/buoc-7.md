# Phase 2 – Bước 7: Công tắc, chế độ chạy thật, bộ kiểm, SEO kỹ thuật

01/12/2026. Theo `KE-HOACH-PHASE-2.md` bước 7 (mục 3 điểm 11, 12); bản quyết định mục 1.3, 1.4, 6, 7 điểm 5–6, 12.2, 14.4, 15.2, 16, 17;
`DIEU-PHOI.md`; các việc "để bước 7" trong phiếu bước 2–6.

## Phiếu mở

**Mục tiêu.** Công tắc ẩn hiện từng khối; hoàn tất chế độ chạy thật (chỉ dựng mục đã duyệt ở từng ngôn ngữ, không lộ nháp ở bất kỳ file nào
gửi cho trình duyệt, bảng 301 và bản dựng cùng một luật); bộ kiểm mới (từ cấm, sẵn sàng chạy thật, hreflang theo cặp, SEO); khung SEO
(JSON-LD, sitemap.xml, robots.txt, canonical, hreflang, ảnh chia sẻ, SITE_URL bắt buộc khi chạy thật); viết lại các mục kiểm còn theo
Phase 1; mốc ảnh Phase 2 ứng viên; cập nhật `DAC-TA-WEBSITE.md` mục 4, 5, 7, 10.

**Không làm.** Không xóa ngoặc vuông, không tự điền nội dung trên trang đã duyệt (danh sách việc cho chủ dự án ở cuối phiếu); không tự coi
mốc ảnh ứng viên là đã duyệt; không sửa CSV, bản quyết định, `00-so/`; không chạy cả bộ kiểm; không commit; không đụng `.output/`.

**Tiêu chí đạt (kiểm được).** generate / build bản thử và build chạy thật (SITE_URL giả, cờ bỏ qua chặn) thành công vào thư mục tạm; dựng
chạy thật thiếu SITE_URL dừng với thông báo rõ; dựng chạy thật không cờ bỏ qua dừng với danh sách chỗ chặn; typecheck đạt; các mục kiểm
mới và mục đã sửa đạt khi chạy riêng.

## Đã làm

### 1. Công tắc từng khối (mục 6, 7 điểm 5)

- `content/cai-dat.yml` → `cong_tac`: mỗi trang / khuôn một nhóm, mỗi khối một công tắc (tên như `data-khoi`, gạch nối đổi thành gạch dưới).
  Không ghi hoặc `true` là bật (mặc định); `false` là tắt — khối không được dựng ở cả hai chế độ. Công tắc chồng lên luật trạng thái (khối
  bật mà không còn mục đã duyệt vẫn tự ẩn ở chạy thật).
- Bảng tên ở `mo-hinh-noi-dung.mjs` (`KHOI_CONG_TAC`, lược đồ `congTac` chặt: gõ sai tên khối là trượt "Nội dung hợp kiểu"); mã đọc bằng
  `app/composables/useCongTac.ts` (`bat(trang, khoi)`).
- 38 công tắc: trang chủ bảy khối (`trang_chu`); khuôn nhóm / hạng mục 12 khối (`khuon_giai_phap`); khuôn sản phẩm 6 khối (`san_pham`);
  Giới thiệu 4; Kiến thức 3; Đối tác · Khách hàng · Chứng chỉ 4; Liên hệ (bản đồ); dải kêu gọi chung (`chung.dai_keu_goi`).

### 2. Chế độ chạy thật (mục 6, 7 điểm 5)

- **Không nạp nội dung nháp vào Nuxt Content khi dựng chạy thật** (`content.config.ts` + `chi-muc-noi-dung.mjs` `tepKhongNapChayThat`):
  file chưa duyệt ở cả hai ngôn ngữ và dữ liệu mẫu bị loại khỏi nguồn → không có trong HTML, `_payload.json` lẫn
  `__nuxt_content/<bộ>/sql_dump.txt` (chỗ hở bước 2). Hiện loại 63 file (4 nhóm, 15 hạng mục, trang AI, dự án mẫu, 8 bài + bản en,
  sản phẩm, dữ liệu mẫu, câu hỏi, 4 dòng tài liệu nháp, trang Kiến thức, 9 trang khung).
- **Trang chủ tiếng Anh theo trạng thái**: `/en` chỉ có khi `trang-chu` `en: da-duyet` (chỉ mục, `useTrangDon`, `useLaTrang404`, dựng sẵn).
  Hiện `en: nhap` nên chạy thật không có bản tiếng Anh nào; trang 404 tiếng Anh dựng sẵn cũng bỏ (máy chủ tĩnh trả 404 tiếng Việt).
- **Nút đổi ngôn ngữ**: bản kia không có → về trang chủ ngôn ngữ kia (bước 5); trang chủ kia cũng không có → ẩn cả cụm VI/EN. Logo, mục
  "Trang chủ", đường dẫn, trang lỗi dùng trang chủ có thật (`useDuongTrangChu`).
- **Mọi trang đơn Phase 1 đọc trạng thái** (Liên hệ, Chính sách bảo mật, Dự án, Giải pháp, trang chủ): chạy thật bản chưa duyệt là 404 cả khi
  máy chủ Node dựng động (trước: `/en/contact` trả 200).
- **Trang danh sách rỗng không dựng** (mục 6 "khối không còn mục nào thì tự ẩn"): Giải pháp cần một nhóm đã duyệt, Dự án cần một dự án thật
  đã duyệt (cùng hàm `trangThaiCoMuc` như trang Tài liệu bước 5). Hình ba tầng trang chủ: tầng không có trang đích thì không thành liên kết.
- **Bảng 301 cùng luật với bản dựng**: chỗ lùi cuối là trang chủ ngôn ngữ, rồi `/` (dòng tiếng Anh lùi về `/` khi `/en` không dựng);
  `hamTrangThaiDiaChi` tra thêm `/du-an/<mã>`, `/kien-thuc/<mã>` (trước chỉ có trong danh sách dựng sẵn).
- Kết quả chạy thật hiện tại (SITE_URL giả): 5 trang dựng — `/`, `/gioi-thieu`, `/lien-he`, `/chinh-sach-bao-mat`, `/san-pham/tai-lieu`;
  `/en` và mọi bản en 404; 12 dòng 301 lùi đúng (dòng 5 → `/san-pham/tai-lieu`, còn lại → `/`).

### 3. Chặn chạy thật và danh sách việc (mục 6, 7 điểm 6; 15.2 điểm 1)

- `san-sang-chay-that.mjs`: soát chữ hiện ra của từng trang (chữ, `<title>`, mô tả, alt, nhãn trợ năng; bỏ script / style) tìm ngoặc vuông và
  nhãn MẪU; soát thêm nội dung nguồn (bản ghi đã duyệt, trường của ngôn ngữ đã duyệt) để chỉ ra file / trường cần sửa.
- **Lệnh dựng chạy thật bị chặn** (`nuxt.config.ts`, móc `prerender:route` / `prerender:done`): còn chỗ chặn trong trang đã dựng thì lệnh dừng
  với danh sách. Cờ bỏ qua tường minh `DTS_BO_QUA_CHAN_NGOAC=1` chỉ để thử nghiệm: in CẢNH BÁO, ghi `boQuaChanNgoac: true` vào
  `chuyen-huong.json` của bản dựng; bộ kiểm nêu "bản dựng thử nghiệm, không dùng để chạy thật".
- Mục kiểm **"sẵn sàng chạy thật"** là mục báo tin (không trượt ở bản thử), in danh sách việc. Lệnh `npm run san-sang [<public của bản chạy
  thật>]` in cùng danh sách.
- `SITE_URL` bắt buộc khi dựng chạy thật (thiếu, localhost, hoặc có đường dẫn → dừng với thông báo nêu cách đặt).

### 4. Khung SEO (mục 16)

- `robots.txt`, `sitemap.xml`: tính lúc dựng (`nuxt.config.ts` → `runtimeConfig.seo`), phục vụ bằng `server/routes/`, dựng sẵn thành file
  tĩnh. Bản thử: `Disallow: /` + header `X-Robots-Tag: noindex, nofollow` mọi trang (routeRules; máy chủ tĩnh của bộ kiểm cũng gửi). Chạy thật:
  `Allow: /`, chặn `/_studio`, `/api/`, `Sitemap: <SITE_URL>/sitemap.xml`. Sơ đồ trang XML chỉ gồm trang có ở chế độ dựng (`dongSoDoTrang`),
  kèm `xhtml:link` hreflang khi đủ hai bản, x-default là bản vi.
- JSON-LD (`app/composables/useDuLieuCauTruc.ts`): **Organization** mọi trang (tên, tên ngắn, địa chỉ, điện thoại, email, ngày thành lập của
  `cai-dat.yml`, logo; không `sameAs`); **BreadcrumbList** mọi trang con (`DauTrangCon`, theo đường dẫn đang hiện; trang mẫu có tiêu đề ngoặc
  vuông thì không đặt); **Article** (bài viết: địa chỉ, nhà xuất bản, ngày đăng chỉ khi có ngày thật); **Product** (không offers / giá / thông
  số / ảnh); **FAQPage** chỉ câu đã duyệt ở ngôn ngữ đang xem, không còn ngoặc vuông (hiện chưa câu nào nên chưa đặt). Mọi địa chỉ tuyệt đối
  theo SITE_URL; không trường nào còn ngoặc vuông.
- Ảnh chia sẻ: `scripts/tao-anh-chia-se.mjs` (`npm run tao-anh-chia-se`) chụp bằng Playwright 10 ảnh PNG 1200 × 630 vào `public/chia-se/`
  (trang chủ + bốn nhóm × vi/en): hình đã duyệt (ba tầng; hình đầu trang p2 của nhóm), logo, tên công ty, tên nhóm — không chữ quảng cáo.
  `og:image` mặc định ảnh trang chủ; trang nhóm và hạng mục dùng ảnh của nhóm; kèm og:url, og:locale, og:site_name, twitter:card.
- Liên kết nội bộ theo `lien_quan`, nhãn công nghệ, bài viết ↔ hạng mục: kiểm lại bằng mục mới, đạt (108 liên kết mong đợi ở bản thử).

### 5. Bộ kiểm

Mục mới (`kiem/kiem-buoc-7.mjs`, `kiem/kiem-mo-rong-p2.mjs`, `kiem/kiem-moc.mjs`; bảng `MUC_P2_BUOC_7` trong `chay-kiem.mjs`):
1. Từ cấm trên MỌI trang dựng sẵn (kể cả trang nội bộ) của bản đang kiểm và bản chạy thật: đầu mối, bảng điều khiển, thiết kế thiết bị, hàng
   đầu, toàn diện, tư vấn, Quý khách, miễn phí, không thu phí, báo giá, dự toán, "giá" đứng riêng (trừ đánh giá, giá trị, giá đỡ, giá kệ, giá
   treo; không bắt "chi phí"); tiếng Anh consult*, free of charge / for free / complimentary, quote / quotation, price / pricing, leading,
   comprehensive, dear customer. Ranh giới chữ theo `\p{L}` (không bắt "giám"). "Hỗ trợ" + giao thức: mục bước 5 đã soát mọi trang.
2. Sẵn sàng chạy thật (báo tin, danh sách việc).
3. Chạy thật: trang đã dựng không còn MẪU / ngoặc vuông (trừ bản dựng có cờ bỏ qua: ghi rõ); mọi `<a href>` nội bộ trên mọi trang chỉ trỏ
   trang đã dựng, file có thật hoặc nguồn 301.
4. SEO kỹ thuật: robots.txt theo chế độ; sitemap.xml đúng khung, địa chỉ tuyệt đối, đúng tập trang có ở chế độ dựng, hreflang trong sitemap
   trỏ trang có thật; mỗi trang một canonical tuyệt đối đúng chính nó; hreflang tuyệt đối, chỉ trỏ trang đã dựng; og:image tuyệt đối, có file,
   đúng ảnh nhóm; JSON-LD đọc được, `@context`, đủ @type theo loại trang, địa chỉ tuyệt đối theo SITE_URL trỏ trang có thật, không ngoặc
   vuông, Organization khớp `cai-dat.yml` và không `sameAs`, Product không khai giá / thông số, FAQPage đúng số câu đã duyệt; ảnh chia sẻ đủ,
   PNG 1200 × 630.
5. Hreflang theo cặp: trang có ở cả hai ngôn ngữ thì đủ hai bản, nối hai chiều; trang một ngôn ngữ không có hreflang sang bản kia.
6. Liên kết nội bộ theo `lien_quan`, nhãn, bài viết ↔ hạng mục, nhóm ↔ hạng mục.
7. Công tắc: mọi lời gọi `bat(...)` trong mã khớp bảng và mọi công tắc có chỗ dùng; dựng thử với 8 công tắc tắt → khối biến mất, trang còn
   một h1, menu, chân trang, khối trang chủ còn lại giữ thứ tự, console sạch.

Mục viết lại:
- Hai mục "Quy tắc mở rộng" (Phase 1: hạng mục lồng / co_trang_rieng, tin-tuc) → "Quy tắc mở rộng Phase 2" (hạng mục; dự án, bài viết,
  sản phẩm, tài liệu). Mẫu thử `kiem/mau-thu/` viết lại theo mô hình Phase 2 (bỏ `tin-tuc-thu`, `san-pham-thu.md`; thêm `bai-viet-thu`,
  `san-pham-thu.yml`). Một lần dựng thử chung cho hai mục và mục công tắc, vào thư mục tạm; `content/`, `public/` trả lại ngay (đã kiểm:
  sau lần chạy không còn file `zz-*`, `cai-dat.yml` đúng như trước).
- Năm mục so v9 → so với **mốc Phase 2** (`kiem/kiem-moc.mjs`): "Khung menu, logo, chân trang so với mốc Phase 2" (thay "Ảnh chụp so với v9"
  và "Khung menu so với v9"), "Trang chủ / Trang Giải pháp, nhóm, hạng mục / Sản phẩm, Kiến thức, Liên hệ: ảnh chụp và khung so với mốc
  Phase 2" (thay ba mục so v9). So khung ±4px, chiều cao trang, danh sách khối, điểm ảnh khác ≤ 2%. Chừng nào chưa có mốc đã duyệt, bốn mục
  **TẠM BỎ QUA** với lý do "chờ chủ dự án duyệt mốc giao diện Phase 2". Bỏ mã so v9 đã chết (`kiemKhungTrangChu`, `kiemKhungLinhVuc`,
  `kiemKhungBuoc5`, `kiemAnhChup`, `kiemKhungMenu`, `kiemMoRong`, `kiemMoRongBuoc5` và hàm phụ). Phép đo tham khảo v9 trong mục chuyển động
  trang chủ (không chấm) giữ nguyên.
- `kiem/tao-anh-doi-chieu.mjs` (`npm run tao-moc`, giữ tên `anh-doi-chieu`): chụp ảnh **ứng viên** vào `kiem/moc-phase-2/ung-vien/`
  (7 trang × 390/768/1440, JPEG cả trang, `khung.json`, README "chờ chủ dự án duyệt giao diện Phase 2"). Đã chụp: 21 ảnh, 8,4 MB.
- `npm run nhan-moc` (`kiem/nhan-moc.mjs`): lệnh một bước để chủ dự án chấp nhận mốc (chép sang `kiem/moc-phase-2/da-duyet/`, ghi
  `DA-DUYET.json` ngày duyệt). Đã thử rồi xóa: so bản thử với mốc vừa nhận → 4 mục đạt (ổn định giữa hai lần chụp); so bản chạy thật với mốc
  bản thử → trượt đúng (15 lỗi trang chủ). Thư mục `da-duyet/` hiện KHÔNG có.
- "Không lộ nháp" thêm `sql_dump.txt` (giải base64 + gzip) và mọi bản ghi nháp / mẫu (không chỉ nhóm, hạng mục); câu cũng có trong bản ghi đã
  duyệt không tính. Thử trên bản sao `__nuxt_content` của bản thử giả làm chạy thật: bắt 10 file.
- Lighthouse (`kiem/lighthouse-do.mjs`): bản thử cố ý chặn lập chỉ mục nên audit `is-crawlable` trượt; điểm SEO bản thử tính lại không có
  audit này (ghi `seoGoc`). Bản chạy thật giữ điểm gốc. Ngưỡng giữ như Phase 1 (hiệu năng ≥ 90, trợ năng / thực hành tốt / SEO 100, tổng tải
  ≤ 600 KiB…).
- Mục menu / chân trang: cụm phải không đòi VI/EN khi trang chủ kia không dựng; bỏ qua ngôn ngữ không có trang chủ.
- `chay-kiem.mjs`: `DTS_THU_MUC_KET_QUA=<thư mục>` ghi `ket-qua.*` ra chỗ khác (chạy riêng không đè `bao-cao/kiem/`).

### 6. `DAC-TA-WEBSITE.md`

Dòng đầu "cập nhật theo Phase 2, nguồn chuẩn là DTS-QUYET-DINH-PHASE-2.md"; viết lại mục 4 (sơ đồ trang, địa chỉ hai ngôn ngữ, 301, chạy
thật), 5 (mô hình nội dung Phase 2, trạng thái, công tắc, quy tắc mở rộng), 7 (thành phần Phase 2), 10 (tài sản: hình p2, hình chờ duyệt, ảnh
chia sẻ). Mục khác không đổi. CSV không đụng.

## Kết quả dựng và kiểm

Dựng vào thư mục tạm (scratchpad `b7/`), `.output/` không có file mới (không có `.output/chuyen-huong.json`):
- `npm run generate` bản thử: thành công, 245 địa chỉ (bước 6: 243 + robots.txt, sitemap.xml). `npm run build` bản thử: thành công, 243 địa chỉ; gọi thử bản máy chủ Node: header `X-Robots-Tag: noindex, nofollow` trên `/`, `/en/contact`, robots.txt `Disallow: /`.
- `DTS_CHE_DO=chay-that npm run build` **không SITE_URL**: dừng — "[DTS] Dựng chạy thật … cần biến môi trường SITE_URL …".
- `SITE_URL=https://example.invalid DTS_CHE_DO=chay-that npm run build` (không cờ): **dừng** — "Không dựng chạy thật: 2 trang đã duyệt còn
  ngoặc vuông…" kèm danh sách (xem cuối phiếu).
- Cùng lệnh với `DTS_BO_QUA_CHAN_NGOAC=1`: thành công (45 địa chỉ, có CẢNH BÁO); `generate` chạy thật cùng cờ: thành công (47).
- Gọi thử bản máy chủ Node chạy thật: `/`, `/gioi-thieu`, `/lien-he`, `/robots.txt`, `/sitemap.xml` 200; `/en`, `/en/contact`, `/en/about`,
  `/giai-phap`, `/du-an`, `/giai-phap/nang-luong` 404; `/tin-tuc`, `/en/news`, `/en/solutions/nang-luong` 301 → `/`; `/tai-lieu` 301 →
  `/san-pham/tai-lieu`; trang chủ không có hreflang, không có cụm VI/EN.
- `nuxt typecheck`: đạt (hai lần, lần cuối sau mọi sửa mã).
- Chạy riêng `node kiem/chay-kiem.mjs --khong-dung --mo-rong --chi=…` trên bản thử, `DTS_THU_MUC_CHAY_THAT` = bản chạy thật, kết quả ghi vào
  thư mục tạm (`DTS_THU_MUC_KET_QUA`): **38 mục ĐẠT** gồm bảy mục bước 7, hai mục quy tắc mở rộng Phase 2, mọi mục "Phase 2:" (trùng mã; không
  lộ nháp — có sql_dump; menu, chân trang; chạy thật menu; trang nháp không dựng / 404; 301 tĩnh và Node), "Phase 2 bước 5/6", trang chủ Phase
  2, Liên kết nội bộ / hreflang / 404, Bản dịch, SEO từng trang, Cấu trúc trang, Trang bước 5, Console sạch (48 trang), Khóa dịch, Nội dung hợp
  kiểu, đủ vi/en, Ngoặc vuông. Bốn mục so mốc: TẠM BỎ QUA (chờ duyệt mốc).
  - Mục SEO kỹ thuật trượt lần đầu (6 trang dự án MẪU thiếu BreadcrumbList — cố ý không đặt vì tiêu đề là ngoặc vuông); sửa mục kiểm, chạy lại
    trên cả hai bản dựng: đạt.
  - **"Soát token"** (theo yêu cầu điều phối viên trước khi soát): lần đầu trượt 28 lỗi có từ bước 6, đã sửa — `SoDoKeChuyen.vue` màu, phông trong lớp phủ SVG chuyển sang lớp CSS dùng token (`--mau-nen-dam`, `--mau-xanh-la`, `--mau-dien-loi`, `--phong-chu`), thêm token `--mau-vien-sang-ke-chuyen` (#9FF5E6, màu v9) và `--dinh-ke-chuyen`; `HinhSvg.vue` vùng liên kết trong suốt dùng `fill="currentColor"` (fill-opacity 0, vẫn bấm được). Không nới mục kiểm. Chạy lại riêng: Soát token ĐẠT; typecheck đạt; generate bản thử 245.
- Lighthouse thử từng trang (một lần đo, không phải mục bộ kiểm): bản thử `/` hiệu năng 92, trợ năng 100, thực hành tốt 100, SEO 100 (gốc 69 do
  `is-crawlable`), 511 KiB; `/giai-phap/nang-luong` 98 / 100 / 100 / 100, 444 KiB. Chạy thật (generate) `/` 96 / 100 / 100 / 100, 384 KiB;
  `/lien-he` 93 / 100 / 100 / 100, 369 KiB. Bản chạy thật dựng bằng `nuxt build` (máy chủ Node, có mô-đun Nuxt Studio) đo qua máy chủ tĩnh: 610–625
  KiB, `/lien-he` 84 — bộ kiểm đo bản generate như Phase 1; ghi lại để bước triển khai xem.
- Chứng minh bắt lỗi: từ cấm (10 câu thử, bắt đúng, không bắt "giám sát", "đánh giá", "giá trị", "chi phí"); chặn ngoặc (lệnh dựng dừng thật);
  so mốc (bản khác → trượt); không lộ nháp (bản sao dump bản thử → 10 lỗi); công tắc (8 khối tắt biến mất).
- `bao-cao/kiem/ket-qua.*` KHÔNG bị ghi đè (mọi lần chạy riêng ghi vào thư mục tạm; Lighthouse thử không ghi file).

## Quyết định tự chọn

1. **Chống lộ nháp ở nguồn**: loại file nháp khỏi Nuxt Content khi dựng chạy thật, thay vì lọc từng nơi hoặc tắt nạp dữ liệu phía trình duyệt
   (máy chủ Node vẫn cần cơ sở dữ liệu cho trang dựng động, ví dụ trang 404). Bản ghi đã duyệt một ngôn ngữ vẫn nạp đủ hai ngôn ngữ (cần nối
   mã). Hệ quả: các trường tiếng Anh nháp của bản ghi đã duyệt tiếng Việt (ví dụ tên tiếng Anh hiện làm tên phụ dưới tiêu đề trang vi) vẫn có
   trong dữ liệu — xem "Việc chủ dự án".
2. **`/en` theo trạng thái trang chủ tiếng Anh**; khi không có, ẩn cả cụm VI/EN (phiếu giao việc cho chọn) và bỏ trang 404 tiếng Anh dựng sẵn.
3. **Trang Giải pháp, Dự án áp luật "cần một mục đã duyệt"** như trang Tài liệu (phép thử Ngày ra mắt: trang danh sách rỗng không có giá trị).
4. **Mục sẵn sàng chạy thật báo tin, chặn nằm ở lệnh dựng**; mục "chạy thật không còn ngoặc" coi bản dựng có cờ bỏ qua là bản thử nghiệm (đạt,
   ghi rõ) để bộ kiểm của điều phối viên không trượt khi dùng bản chạy thật thử nghiệm; bản chạy thật không cờ mà còn chỗ chặn thì không dựng
   được nên mục không bao giờ gặp.
5. **Soát chỗ chặn trên HTML đã dựng** (chính xác, tính đến khối tự ẩn) và nguồn (chỉ đường sửa); trang chủ khối 6 và dòng công cụ tự kiểm tra
   tự ẩn ở chạy thật nên không chặn, nhưng vẫn liệt kê ở phần nguồn.
6. **Ảnh chia sẻ hai bản ngôn ngữ**, nền trắng bên trái (logo luôn trên nền trắng, DEC-01), hình trên nền đậm token bên phải; hạng mục dùng ảnh
   nhóm; trang khác dùng ảnh trang chủ.
7. **Mốc ảnh JPEG chất lượng 85** (8,4 MB thay vì ~25 MB PNG), ngưỡng điểm ảnh chừa nén (kênh > 40, ≤ 2%); bốn mục so mốc thay năm mục so v9
   (hai mục chung gộp thành một mục khung menu / logo / chân trang trên 7 trang).
8. **Một lần dựng thử chung** cho hai mục quy tắc mở rộng và mục công tắc (Phase 1: năm lần dựng lại), vào thư mục tạm, không đè bản đang kiểm.
9. **Robots trên bản thử bằng header + robots.txt, không thêm thẻ meta**; Lighthouse bản thử tính SEO không có `is-crawlable`.
10. Ngày thành lập đưa vào Organization (dữ liệu thật của `cai-dat.yml`, đã duyệt Phase 1); không `sameAs`, không mã số thuế (chưa có trong
    `cai-dat.yml`).

## Lỗi còn lại, việc dang dở

- Chưa chạy các mục trình duyệt nặng trên giao diện sau bước 7 (axe, tương phản điểm ảnh, bàn phím mọi trang, phóng to, Firefox / WebKit / Edge,
  Lighthouse mọi trang): thay đổi giao diện của bước 7 chỉ là ẩn / hiện khối và thẻ `<head>`; để bộ kiểm đầy đủ lần 2 của điều phối viên.
- Mốc ảnh chưa duyệt → bốn mục so mốc tạm bỏ qua.
- Bản dựng máy chủ Node nặng hơn bản generate (610–625 KiB khi đo qua máy chủ tĩnh): cần đo lại trên máy chủ thật lúc triển khai.
- `.output/` của bản thử ở cổng 3000 vẫn là bản cũ (không có robots.txt, header noindex): sau khi commit, dựng lại bản thử (khuyên đặt
  `SITE_URL=https://dev.dts-tech.vn` để canonical, sitemap, ảnh chia sẻ đúng tên miền bản thử).
- (Đã sửa ở vòng sửa 1, N2) Tên phụ tiếng Anh nháp dưới tiêu đề trang tiếng Việt.

## Việc chủ dự án phải làm trước khi chạy thật

Sinh từ mục "sẵn sàng chạy thật" (bản chạy thật dựng với SITE_URL giả, 01/12/2026). Lệnh dựng chạy thật sẽ DỪNG cho tới khi hai trang sau hết
chỗ chặn (hoặc khối / trang được đưa về nháp, hoặc khối được tắt bằng công tắc):

1. **Trang chủ `/`** (đang `vi: da-duyet`):
   - Khối 3 Nền tảng: `[danh mục giao thức theo mục 12.2, sau khi kỹ sư DTS xác nhận phiên bản hiện hành]` — `content/trang/trang-chu.yml`
     `nen_tang.mo_ta` (kỹ sư DTS xác nhận danh mục giao thức của phiên bản hiện hành).
   - Khối 4 Quy trình: `[cần bổ sung thời hạn bảo hành]` — `content/cai-dat.yml` `quy_trinh.buoc[4].ket_qua`.
2. **Chính sách bảo mật `/chinh-sach-bao-mat`** (`vi: da-duyet`): toàn văn chính sách do công ty cung cấp — `content/trang/chinh-sach-bao-mat.yml`
   `noi_dung` (biểu mẫu Liên hệ thu thông tin cá nhân nên trang này cần có trước khi chạy thật).

Chỗ ngoặc vuông khác trong bản ghi đã duyệt (hiện tự ẩn ở chạy thật nên không chặn; điền khi muốn khối đó hiện):
- `content/trang/trang-chu.yml`: `du_an.mo_ta` (khi có dự án thật), `doi_ngu.mo_ta` ([số năm], [các lĩnh vực], thông tin nhân sự),
  `lien_he.tu_kiem_tra.ghi_chu` (đối chiếu luật trước khi làm công cụ tự kiểm tra).
- `content/trang/gioi-thieu.yml`: văn hóa và ba giá trị cốt lõi, tầm nhìn, sứ mệnh, thư ngỏ.
- `content/tai-lieu/ho-so-nang-luc.yml`: số trang, ngày cập nhật (và file PDF hồ sơ năng lực).
- `content/cai-dat.yml` `nhan.cho_noi_dung` (nhãn chỗ chờ, chỉ hiện ở bản thử).

Việc khác trước khi chạy thật:
- Duyệt giao diện Phase 2 qua bộ ảnh `kiem/moc-phase-2/ung-vien/`, rồi chạy `npm run nhan-moc` (một lệnh).
- Quyết định có duyệt bản tiếng Anh trang chủ không (`trang-chu.yml` `en`): chưa duyệt thì website chạy thật chỉ có tiếng Việt, không có nút
  đổi ngôn ngữ.
- Xem tên phụ tiếng Anh dưới tiêu đề các trang tiếng Việt đã duyệt (đang là bản nháp): duyệt tên tiếng Anh, hoặc yêu cầu ẩn tên phụ khi bản
  tiếng Anh chưa duyệt.
- Đặt `SITE_URL=https://<tên miền thật>` khi dựng chạy thật (bắt buộc).
- Xem 10 ảnh chia sẻ `public/chia-se/` (bố cục, tên nhóm).
- Cân nhắc dùng công tắc trong `cai-dat.yml` cho khối chưa muốn hiện khi ra mắt.

## Việc chủ dự án cần kiểm tay

- Ảnh chia sẻ (`public/chia-se/*.png`); bộ ảnh mốc ứng viên.
- Bật / tắt thử một công tắc trong `cai-dat.yml` bằng trang quản trị và xem bản thử.
- Danh sách "việc phải làm trước khi chạy thật" ở trên.

## Vòng sửa 1 (theo soát độc lập, 01/12/2026)

### Đã sửa

- **N1 — chạy thật còn giá trị ngôn ngữ chưa duyệt trong dữ liệu.** Móc `content:file:afterParse` (`nuxt.config.ts`, hàm `xoaNgonNguChuaDuyet`
  trong `trang-thai.mjs`): khi dựng chạy thật, bản ghi đã duyệt một ngôn ngữ bị xóa giá trị của ngôn ngữ chưa duyệt trong mọi khối `{ vi, en }`
  (thành chuỗi rỗng; không đụng `trang_thai`) trước khi vào cơ sở dữ liệu → HTML, `_payload.json`, `sql_dump` không còn bản tiếng Anh nháp,
  câu giữ chỗ tiếng Anh, câu chủ đề tiếng Anh. Thân bài `<mã>.en.md` của bản ghi chưa duyệt tiếng Anh không nạp (`tepKhongNapChayThat`).
  `kiemKhongLoNhap` soát thêm mọi giá trị ngôn ngữ chưa duyệt (62 chuỗi; thử trên dữ liệu bản thử giả làm chạy thật: bắt đúng, ví dụ tên công
  ty tiếng Anh trong `_payload.json`, `cai_dat/sql_dump`).
  **Không làm** phần "bỏ dữ liệu của khối toàn chỗ chờ đã tự ẩn": xóa chỗ chờ khỏi dữ liệu thì một chỗ chờ đang HIỆN (ví dụ toàn văn chính sách
  bảo mật) sẽ thành chữ rỗng và lệnh dựng chạy thật không còn chặn được — phá luật chặn. Mục kiểm chỉ ghi chú số chỗ chờ còn trong dữ liệu
  (17, gồm "[số năm]" của khối 6 tự ẩn); chúng là chỗ chờ, không phải nội dung nháp.
- **N2 — tên phụ tiếng Anh nháp dưới h1 trang vi.** `DauTrangCon` (một chỗ cho mọi nguồn tên phụ: i18n, bản ghi): chạy thật chỉ hiện tên ở
  ngôn ngữ kia khi trang có bản ngôn ngữ đó (`useCoBanNgonNgu`); bản thử như cũ. Phần tử mang `data-ten-phu`; mục "chạy thật — không MẪU,
  ngoặc vuông…" soát thêm: trang có `data-ten-phu` thì bản ngôn ngữ kia phải được dựng (chạy thật hiện: 0 trang có tên phụ).
- **N3 — tắt màn đầu mất h1.** `index.vue`: tắt `man_dau` thì dựng `<h1 class="an-cho-trinh-doc" data-h1-an>` mang câu chủ đề. Mục công tắc:
  lần dựng thử 1 tắt thêm `man_dau` (kiểm h1 ẩn), lần dựng thử 2 tắt bốn khối trang chủ còn lại → cả bảy khối trang chủ đều được thử tắt.
- **N4 — bản `nuxt build` nặng vì Nuxt Studio.** Móc `build:manifest`: chunk chỉ dùng cho Studio (đạt tới từ mã `nuxt-studio`, không chunk nào
  của website nhập tĩnh — tính theo đồ thị manifest, không vào điểm vào của website) bỏ `prefetch`/`preload` và bị bỏ khỏi `dynamicImports`
  (chỉ là gợi ý nạp trước; mã Studio vẫn nạp khi cần). Bản build: 20 chunk, trang công khai không còn `<link rel="prefetch">` nào (trước: 6,
  gồm chunk 761 KB và các bộ ngữ pháp shiki); `modulepreload` của website giữ nguyên. Mục mới **"Lighthouse bản máy chủ Node"** (`kiemLighthouseMayChuNode`:
  `/`, `/lien-he`, `/giai-phap/do-dem-giam-sat-nang-luong` qua máy chủ Node `.output-may-chu`, trung vị 3 phiên, ngưỡng như "Lighthouse mọi trang");
  `lighthouse-do.mjs` nhận `gocUrl`. Mục "Trang quản trị Nuxt Studio (bản máy chủ)" vẫn đạt (`/_studio` hoạt động).
- **N5 — từ cấm.** Thêm "vượt trội", "hệ thống thực thi sản xuất", "firmware" đứng một mình (cho phép trong "phần mềm nhúng (firmware)" /
  "embedded software (firmware)"), "không tính phí"; en: estimate / cost estimate, outstanding, superior, dashboard, no charge. Danh sách ngoại
  lệ có lý do `NGOAI_LE_TU_CAM` (tên từ, địa chỉ trang, đoạn, lý do — cho "bảng điều khiển" là thiết bị vật lý, "dashboard"…; hiện trống). "báo
  giá" chỉ còn một lỗi (bỏ "giá" sau "báo").
- **N6 — mục chạy thật.** `kiemSeoKyThuat`, `kiemHreflangCap`, `kiemLienKetNoiBo` chạy trên bản đang kiểm và thêm một lần trên
  `DTS_THU_MUC_CHAY_THAT`. Mọi mục "chỉ áp cho bản chạy thật" (không lộ nháp, menu chạy thật, trang nháp không dựng, trang chủ không MẪU, không
  MẪU / ngoặc vuông) khi không có bản chạy thật ghi **BỎ QUA** có lý do (hàm chung `chiChayThat`), không ghi ĐẠT. `npm run kiem` (cả bộ) có mục
  mới **"Dựng bản chạy thật thử nghiệm"**: `nuxt generate` chạy thật vào `.output-chay-that` (SITE_URL giả `https://example.invalid`, cờ bỏ qua
  chặn ngoặc; thêm vào `.gitignore`) rồi đặt `DTS_THU_MUC_CHAY_THAT`; chạy với `--khong-dung` thì dùng biến có sẵn. Mục "trang chưa duyệt không
  dựng" soát bản chạy thật này.
- **G1.** Trang chủ tiếng Việt một dạng địa chỉ có `/` cuối ở canonical, hreflang (app.vue chuẩn hóa), sitemap, og:url, JSON-LD; mục SEO so
  canonical chặt (`<SITE_URL>/` cho `/`).
- **G4.** `TRIEN-KHAI.md` mục 3: dựng chạy thật bắt buộc SITE_URL, bị chặn khi còn ngoặc, luôn dựng vào thư mục mới (`DTS_THU_MUC_RA`) hoặc trên
  máy triển khai — lệnh bị chặn để lại thư mục ra dở dang, không chuyển `hien-tai` sang đó; cờ bỏ qua chỉ để thử nghiệm.
- **G5.** Dựng thử của mục mở rộng / công tắc ghi tạm vào `content/cai-dat.yml`, `content/<bộ>/zz-*`, `public/tai-lieu/` và luôn trả lại trong
  `finally` (kể cả khi dựng lỗi). Máy chủ phát triển đang chạy (cổng 3100) sẽ nạp lại `content/` hai lần trong lúc mục chạy (lúc ghi tạm và lúc
  trả lại) — không ảnh hưởng bản thử ở cổng 3000 (chạy từ `.output/`).
- **G7.** FAQPage bỏ cả bản ghi `mau: true` (bộ câu hỏi hiện chưa có trường này; phòng khi thêm).
- **Không làm G2** (ảnh chia sẻ của nhóm chưa duyệt, tin nhắn giao diện tiếng Anh vẫn có trong bản chạy thật): ảnh chỉ chứa logo, tên công ty,
  tên nhóm; xóa file khỏi bản máy chủ Node sau khi dựng làm lệch danh sách tài sản tĩnh của Nitro. Ghi lại cho bước triển khai.

### Kết quả kiểm vòng sửa 1

- Dựng vào thư mục tạm, đều thành công: `generate` bản thử, `build` bản thử (bỏ gợi ý nạp trước 20 chunk Studio), `generate` và `build` chạy thật
  (SITE_URL giả, cờ bỏ qua chặn; CẢNH BÁO 2 trang như trước). `nuxt typecheck`: đạt. `.output/` và `bao-cao/kiem/` không đổi.
- Chạy riêng (`--khong-dung --mo-rong --chi=…`; `DTS_THU_MUC_RA` bản thử, `DTS_THU_MUC_CHAY_THAT` bản chạy thật generate, `DTS_THU_MUC_MAY_CHU`
  bản build thử, kết quả ra thư mục tạm): **38 mục ĐẠT** — mọi mục "Phase 2:" và bước 5, 6, 7 (SEO / hreflang / liên kết nội bộ chạy trên cả
  hai bản; không lộ nháp: 62 giá trị ngôn ngữ chưa duyệt, 181 câu nháp, không file nào chứa), công tắc (hai lần dựng, đủ bảy khối trang chủ, h1
  ẩn), hai mục quy tắc mở rộng, Trang quản trị Nuxt Studio, 301 bản Node, Soát token, Cấu trúc trang, Console sạch 48 trang. Trên bản `build`
  chạy thật (Node): không lộ nháp, SEO, không MẪU / ngoặc (bản thử nghiệm) đạt; không còn `<link rel="prefetch">`.
- **"Lighthouse bản máy chủ Node" TRƯỢT ở `/`**: hiệu năng 87 (< 90), TBT 510 ms (> 400). `/lien-he` 92, `/giai-phap/do-dem-giam-sat-nang-luong`
  98; tổng tải 398–489 KiB (trước sửa N4: 610–625). Đo lại `/` cùng cách trên bản **tĩnh** generate: hiệu năng 87, TBT 505 ms — cùng mức, nên
  không do máy chủ Node / Studio mà do chính trang chủ (bước 4 ghi TBT 265–291 ms; các khối, hình bước 4–6 đã thêm). Mục "Lighthouse mọi
  trang" của bộ kiểm đầy đủ nhiều khả năng cũng trượt ở `/`. Chưa sửa (ngoài phạm vi vòng này; cần xem luồng chính trang chủ: lưới hạt, hình ba
  tầng, màn hình giám sát).

## Vòng sửa 2 (hiệu năng trang chủ, 01/12/2026)

### Nguyên nhân

Đo trang chủ bằng Lighthouse (điện thoại giả lập, trung vị 3 phiên Chrome mới, như bộ kiểm) trên bản generate của ba thời điểm (git worktree tạm,
đã xóa): bước 4 (`4860277`) hiệu năng 91, TBT 356 ms; bước 6 (`57dcf77`) 83 / 687 ms; bước 7 trước vòng này 89 / 443 ms (bản Node 87 / 510 ms).
Trang chủ dao động quanh ngưỡng từ bước 4; bước 4–6 thêm khối, hình. Bảng thời gian luồng chính: kiểu và bố cục ~1,5 s, "khác" ~1,4 s, chạy
mã ~0,65 s (CPU giả lập chậm 4 lần); tác vụ dài nhất là kiểu / bố cục lần đầu (~360–390 ms) và lúc hydrate. Hai việc thừa lúc nạp:
1. Cả bảy khối hydrate ngay khi nạp, kể cả sáu khối dưới màn đầu (lưới thẻ lĩnh vực, sơ đồ, màn hình giám sát tính mô phỏng, thẻ dự án…).
2. 118 hoạt ảnh CSS trong các hình SVG chạy từ lần vẽ đầu (cơ chế dừng khi ra khỏi màn hình chỉ gắn sau khi khối hydrate).
JSON-LD, công tắc, xóa ngôn ngữ chưa duyệt không đáng kể (chạy lúc dựng hoặc vài chục byte).

### Đã sửa

- `app/pages/index.vue`: sáu khối dưới màn đầu dùng **hydrate khi gần vào khung nhìn** (`<LazyKhoi… :hydrate-on-visible="{ rootMargin: '300px 0px' }">`, Nuxt): HTML dựng sẵn giữ
  nguyên, mã của khối chỉ chạy khi người xem cuộn tới. Màn đầu (hình ba tầng, lưới hạt) hydrate như cũ.
- Trước khi khối hydrate, mọi hoạt ảnh CSS trong khối **tạm dừng** (`data-cho-hydrate`, luật trong `goc.css` cùng chỗ với `data-dang-dung`);
  khối hydrate xong (sự kiện `@hydrated`) thì bỏ cờ, cơ chế dừng khi ra khỏi màn hình của khối quyết định như trước. Không bỏ chuyển động đã
  duyệt; khối chưa tới chưa chạy ngầm.
- Đã thử và **bỏ**: `content-visibility: auto` cho khối dưới màn đầu (95 / 250 ms) — ảnh `loading="lazy"` trong vùng bị bỏ qua không bao giờ
  `decode()` xong, làm treo các mục chụp ảnh của bộ kiểm (đã gặp: treo khi chụp mốc).

### Số đo trước / sau (trang chủ `/`, trung vị 3 phiên)

| Bản / lần đo | Hiệu năng | TBT |
|---|---|---|
| Bước 4 (`4860277`), generate | 91 | 356 ms |
| Bước 6 (`57dcf77`), generate | 83 | 687 ms |
| Bước 7 trước vòng 2, generate | 89 | 443 ms |
| Bước 7 trước vòng 2, máy chủ Node (mục kiểm) | 87 | 510 ms |
| **Sau**, generate (đo riêng) | **97** | **185 ms** |
| **Sau**, mục "Lighthouse trang chủ" (generate) | **95** (`/en` 96) | **263 ms** (`/en` 213) |
| **Sau**, mục "Lighthouse bản máy chủ Node" | **92** | **354 ms** |

Tổng tải trang chủ 487–512 KiB; LCP ~1,1 s.

### Đã sửa thêm trong lúc kiểm

- Hydrate muộn làm lộ một chỗ chờ của cơ chế dừng: `useDungKhiAn` chỉ dừng hoạt ảnh sau lần báo đầu của IntersectionObserver, nên khối hydrate khi
  đang ngoài màn hình chạy hoạt ảnh vài trăm ms (mục "mọi hình có hoạt ảnh … dừng khi ra khỏi màn hình" trượt ở sơ đồ giám sát, có lần cả hình ba
  tầng). Sửa: `useDungKhiAn` đo vị trí ngay lúc gắn (`getBoundingClientRect`), ngoài màn hình thì dừng luôn. Khối hydrate sớm 300px trước khi vào
  khung nhìn (`rootMargin`). Luật tạm dừng `data-cho-hydrate` áp cả cho chính phần tử gốc của khối và giả phần tử của nó (dải kêu gọi khối 7 chạy
  hoạt ảnh trên phần tử gốc). Chạy lại mục đó ba lần liền: đạt cả ba.

### Kết quả kiểm vòng sửa 2

- Dựng vào thư mục tạm: `generate` và `build` bản thử thành công; `nuxt typecheck` đạt.
- Chạy riêng (`--khong-dung --chi=…`, bản generate, `DTS_THU_MUC_MAY_CHU` = bản build, kết quả ra thư mục tạm): **24 mục ĐẠT, không mục nào
  trượt** — Lighthouse (điện thoại giả lập), Lighthouse trang chủ, Lighthouse mọi trang (48 trang, hiệu năng 88–100 — 88 là trang có ảnh dự án,
  ngưỡng 85 —, TBT ≤ 394 ms, không trang nào phải đo lại), Lighthouse bản máy chủ Node; các mục trang chủ (câu chữ, bảy khối, chuyển động
  transform/opacity, dừng chuyển động, con trỏ khi giảm chuyển động, bộ đếm màn hình giám sát); Chuyển động SVG; Giảm chuyển động; Dừng chuyển
  động khi ra khỏi màn hình; bốn mục bước 6; Tương phản (axe, điểm ảnh); Bàn phím mọi trang; Bề rộng; Cấu trúc trang; Bản dịch; Console sạch.
- Worktree tạm (`F:\DEV\DTS\_tam-buoc7`, cùng ổ với kho vì Nuxt không chịu đường dẫn khác ổ) đã gỡ và xóa; `node_modules` của kho nguyên vẹn.
- Ghi chú: các mục Lighthouse và "chuyển động trang chủ" tự ghi `bao-cao/kiem/lighthouse.json`, `bao-cao/kiem/chuyen-dong-trang-chu.json` (không theo `DTS_THU_MUC_KET_QUA`) — hai file này đã bị ghi đè trong lượt kiểm này, cần điều phối viên trả về bản commit (hoặc để lần chạy cả bộ ghi lại).

## Soát độc lập và bộ kiểm đầy đủ lần 2 (điều phối viên, 01/12/2026)

- Soát độc lập (subagent riêng, chưa thấy quá trình dựng) tìm các chỗ lệch đã sửa ở "Vòng sửa 1": lộ câu chữ tiếng Anh chưa duyệt
  ở chế độ chạy thật, mất h1 khi tắt khối màn đầu, Studio làm nặng bản máy chủ, thiếu từ cấm, các mục SEO/liên kết chưa chạy trên
  bản chạy thật. Hai điểm để lại có lý do (chỗ chờ của khối tự ẩn vẫn ở dữ liệu; ảnh chia sẻ nhóm chưa duyệt đi kèm bản chạy thật).
- Điều phối viên đo lại trang chủ thấy hiệu năng 87 / TBT 510 ms (bản máy chủ Node) nên giao "Vòng sửa 2"; sau sửa đạt ngưỡng.
- Bộ kiểm đầy đủ lần 2 (`npm run kiem`, dựng vào thư mục tạm): **77 đạt, 1 trượt, 5 tạm bỏ qua** (bốn mục so mốc ảnh Phase 2
  chờ chủ dự án duyệt mốc, một mục so khung cũng chờ mốc). Lighthouse 48 trang: hiệu năng 89–100, TBT ≤ 372 ms; bản máy chủ Node
  trang chủ 91 / 380 ms.
- Mục trượt "Logo bản nhẹ": 1x 390px logo menu chênh kênh 16.40 (ngưỡng 16). Chạy lại riêng hai lần ra 10.41 (đạt) — Chrome thu nhỏ
  file gốc 4201 px bằng bộ lọc nhanh ở lần vẽ đầu, lý do mục này đã ghi cho phép so "dải dọc". Sửa bộ kiểm: phép so trên vùng có hình
  cũng vẽ gốc tới 3 lần, lấy lần ít lệch nhất (`kiem/kiem-buoc-6.mjs`); chạy lại mục: ĐẠT. `bao-cao/kiem/ket-qua.*` giữ nguyên bản
  của lần chạy đầy đủ (ghi đúng lần trượt đó).
