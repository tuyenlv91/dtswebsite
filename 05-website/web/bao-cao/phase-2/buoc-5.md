# Phase 2 – Bước 5: Sản phẩm, Về DTS, Kiến thức

1/12/2026. Theo `KE-HOACH-PHASE-2.md` bước 5, mục 2.1, mục 3 điểm 4, 7, 13, 14; bản quyết định mục 1.2, 1.3, 1.4, 3.2, 5, 6, 9.2, 9.3,
12, 13, 16; DEC-52, DEC-54, DEC-59, DEC-60, DEC-67.

## Phiếu mở

**Mục tiêu.** Làm đủ các trang Sản phẩm (trang tổng, DTS Gateway, DTS Monitor, Tài liệu và tải về, Hỗ trợ và bảo hành), Về DTS
(Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác · Khách hàng · Chứng chỉ), Kiến thức (ba nhóm, Công cụ tự kiểm tra, trang bài, trang
Câu hỏi thường gặp) theo khuôn mục 5; tạo đủ tám bài mục 13; liên kết nội bộ hạng mục ↔ bài (mục 16); tiêu đề, mô tả SEO từng trang;
khung dữ liệu có cấu trúc. Mục [CÒN MỞ] chỉ dựng khung; không bịa.

**Không làm.** Thân bài tám bài (bước 8: toàn văn bài 3, 2, 4; dàn ý năm bài còn lại); nội dung Điều khoản sử dụng, công cụ tự kiểm tra
(chờ văn bản, đối chiếu Luật 77/2025/QH15); hình đầu trang Sản phẩm ghép mới (bước 6); SEO khung đầy đủ, bỏ bản en chưa duyệt khi chạy
thật (bước 7); không sửa CSV, bản quyết định, `00-so/`; không chạy cả bộ kiểm.

**Tiêu chí đạt (kiểm được).**
1. Có đủ địa chỉ mục 2.1 ở hai ngôn ngữ: `/san-pham`, `/san-pham/dts-gateway`, `/san-pham/dts-monitor`, `/san-pham/tai-lieu`,
   `/san-pham/ho-tro-bao-hanh`, `/gioi-thieu`, `/nang-luc`, `/doi-ngu`, `/doi-tac`, `/kien-thuc`, `/kien-thuc/<bài>` (8),
   `/kien-thuc/cau-hoi-thuong-gap`, `/kien-thuc/cong-cu-tu-kiem-tra`; mọi liên kết trên các trang này trả 200.
2. Tám bài đúng thứ tự đăng, tiêu đề nguyên văn, nhóm, nhãn ai (bài 4) của bảng mục 13; tác giả "Ban kỹ thuật DTS"; nhãn "chờ soát
   kỹ thuật"; bài 1 có `[cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]`; hạng mục liên quan dẫn về bài và ngược lại.
3. "Hỗ trợ" kèm tên giao thức chỉ trong bảng thông số và ở dạng chờ xác nhận; trang Năng lực đủ danh sách mục 12.2, dẫn theo DEC-59;
   không logo hãng.
4. generate / build bản thử, build chạy thật thành công; typecheck đạt; các mục kiểm liên quan đạt.

## Phiếu duyệt

### Đã làm

**Mô hình nội dung** (`mo-hinh-noi-dung.mjs`; mọi trường mới là tùy chọn, sửa được bằng Nuxt Studio):
- `trang_khung`: `mo_ta` (thẻ description), `doan` (đoạn mở đầu), `khoi` (khối: `ma`, `tieu_de`, `mo_ta` các đoạn, `muc` danh sách
  tên – mô tả). Trang khung bước 3 nay chứa câu chữ của trang (Sản phẩm, Hỗ trợ và bảo hành, Năng lực, Đội ngũ, Đối tác, Câu hỏi thường
  gặp); tiêu đề và trạng thái vẫn ở đây nên menu, chân trang, sơ đồ trang không đổi cách đọc.
- `san_pham`: `tong_quan`, `tinh_nang`, `anh` (chữ ô chờ ảnh thật), `mo_rong` (giá trị dòng "Mở rộng theo yêu cầu"),
  `thiet_bi_kiem_thu`, `so_do_dau_noi`, `tai_lieu` (mã tài liệu tải về).
- `bai_viet`: `thu_tu_dang` (mục 13), `nhom` (cột "Nhóm" mục 13); `lien_quan` là mã hạng mục / nhóm cùng chủ đề.
- `gioi_thieu`: `cau_chu_de`, `dinh_huong` (tầm nhìn, sứ mệnh), `thu_ngo`, `ve_dts`. `kien_thuc_trang`: `mo_ta`, `cho_tin_tuc`.
  `tai_lieu`: `ghi_chu`.

**Sản phẩm.**
- `/san-pham`: khối "Nền tảng DTS" (câu tên gọi chung mục 12.1) với hai thẻ DTS Gateway — Thiết bị, DTS Monitor — Phần mềm, câu tóm tắt
  nguyên văn cột "Là gì" mục 12.1, không thông số; khối liên kết Tài liệu và tải về, Hỗ trợ và bảo hành.
- `/san-pham/<mã>` theo khuôn mục 5: Tổng quan (câu 12.1, đoạn nháp, `[cần kỹ sư DTS xác nhận …]`, "Dùng trong giải pháp" → hạng mục
  1.1, 4.2 / 1.1, 1.2; ô ảnh thật) → Tính năng → Thông số kỹ thuật (bảng, dòng cuối "Mở rộng theo yêu cầu") → Sơ đồ đấu nối (Gateway) /
  Sơ đồ kết nối (Monitor) → Tài liệu tải về → Câu hỏi thường gặp. Bảng thông số: tên dòng có chữ "hỗ trợ" (ví dụ "Giao thức thu thập dữ
  liệu hỗ trợ"), giá trị là `[cần kỹ sư DTS xác nhận: Modbus RTU, Modbus TCP, DLMS/COSEM — chỉ ghi giao thức phiên bản hiện hành đã chạy
  thật]`; các dòng khác `[cần kỹ sư DTS xác nhận]`. DTS Gateway: bảng "Thiết bị đã kiểm thử kết nối" một dòng `[cần bổ sung]`, ô ảnh
  "[cần bổ sung: ảnh thật của thiết bị DTS Gateway, chụp trên nền sạch]". DTS Monitor: ô "[cần bổ sung: ảnh chụp phần mềm DTS Monitor thật
  trên tài khoản dữ liệu mô phỏng]" kèm nhãn "Dữ liệu mô phỏng"; không dùng màn hình giám sát dựng bằng mã. Không logo hãng. Khung
  dữ liệu có cấu trúc Product (không giá).
- **Tài liệu và tải về** (`/san-pham/tai-lieu`): tiêu đề "Tài liệu và tải về" / "Documents and Downloads" (mục 3.2; i18n, CSV đánh dấu
  `khac_csv`). Năm dòng: Hồ sơ năng lực DTS (ghi chú `[cần bổ sung: file PDF hồ sơ năng lực theo cấu trúc giải pháp Phase 2]`), Tài liệu
  giải pháp đo đếm và giám sát năng lượng (đổi tên theo 1.1), Tài liệu giải pháp tuân thủ cho cơ sở sử dụng năng lượng trọng điểm (thay
  "Mẫu báo cáo kiểm toán năng lượng", xem quyết định 3), Bảng thông số DTS Gateway (điền tên sản phẩm vào chỗ chờ `[Tên sản phẩm]`), Bảng
  thông số DTS Monitor (mới). Chưa có file: "Sắp có". Trang và từng dòng đọc trạng thái.
- **Hỗ trợ và bảo hành** [CÒN MỞ]: khung hai khối — Bảo hành (Thời hạn bảo hành `[cần bổ sung thời hạn bảo hành]`, Phạm vi `[cần bổ
  sung]`), Hỗ trợ kỹ thuật (câu bước 5 khối 4 mục 4; cách tiếp nhận, thời gian phản hồi `[cần bổ sung]`; điện thoại, email thật của
  `cai-dat.yml`; liên kết Liên hệ).

**Về DTS.**
- **Giới thiệu**: câu chủ đề mục 1.2 đầu trang; giữ bốn đoạn mở đầu và thông tin công ty thật; khối Tầm nhìn và sứ mệnh (`[cần bổ sung …
  do DTS cung cấp]`), Giá trị cốt lõi (giữ chỗ chờ Phase 1), Thư ngỏ (`[cần bổ sung thư ngỏ do DTS cung cấp]`), khối liên kết sang Năng
  lực, Đội ngũ, Đối tác. Trang đọc trạng thái.
- **Năng lực và quy trình**: đoạn mở đầu là dòng phụ mục 1.2; "Bốn nhóm năng lực" đọc `content/nhom/` (tên, mô tả, hạng mục; co theo
  số nhóm); "Giao thức và kết nối": câu mẫu DEC-59 nguyên văn, "Thiết bị tại hiện trường kết nối qua RS-485, Ethernet, Wi-Fi và 4G.",
  "Hệ thống của DTS kết nối với phần mềm khác của doanh nghiệp qua HTTPS/REST API.", ba ô: Giao thức truyền thông · Đường truyền kết nối ·
  Giao diện tích hợp phần mềm (HTTPS/REST API); "Tiêu chuẩn và mô hình": "DTS áp dụng ISO 50001 khi xây dựng hệ thống quản lý năng
  lượng…", "DTS thiết kế kiến trúc hệ thống theo mô hình ISA-95…"; Quy trình năm bước (`QuyTrinh`). Không "hỗ trợ", không "đạt chứng nhận".
- **Đội ngũ**: câu khối 6 (`[số năm]`, `[các lĩnh vực]`), chỗ chờ nhân sự; thẻ ẩn danh theo nhóm chuyên môn (vai trò, kinh nghiệm), nhãn
  MẪU; không tên, không ảnh.
- **Đối tác · Khách hàng · Chứng chỉ**: ba khối đọc ba bộ dữ liệu mẫu (ô tên khung nét đứt, nhãn MẪU, không logo); khối "Hợp tác cùng
  DTS" [CÒN MỞ]: câu chờ và nút "Gửi đề nghị hợp tác" → `/lien-he?nhu-cau=hop-tac` (`BieuMauLienHe` chọn sẵn lựa chọn "Hợp tác" theo
  tham số, đọc ở trình duyệt).

**Kiến thức.**
- `/kien-thuc`: câu giới thiệu; Bài viết kỹ thuật (tám thẻ theo thứ tự đăng, nhãn "Chờ soát kỹ thuật"); Tin tức và sự kiện (chỗ chờ);
  thẻ Câu hỏi thường gặp (số câu hỏi) và Công cụ tự kiểm tra. Hình đầu trang dùng hình trang Tài liệu (mục 14.2).
- **Tám bài** (`content/bai-viet/<mã>.md` + `.en.md`), đúng thứ tự, tiêu đề nguyên văn mục 13, nhóm, nhãn `ai` cho bài 4:

  | # | Mã vi | Mã en | Nhóm | Hạng mục liên quan |
  |---|---|---|---|---|
  | 1 | co-so-su-dung-nang-luong-trong-diem | key-energy-users-criteria-obligations | nang-luong | 1.4 |
  | 2 | plc-hmi-scada-vai-tro-va-lua-chon | plc-hmi-scada-roles-and-selection | tu-dong-hoa | 2.1 |
  | 3 | suat-tieu-hao-nang-luong | specific-energy-consumption | nang-luong | 1.1, 1.2 |
  | 4 | thi-giac-may-kiem-tra-ngoai-quan | machine-vision-visual-inspection | tu-dong-hoa (+ ai) | 2.3 |
  | 5 | lua-chon-diem-do-trong-nha-may | choosing-metering-points | nang-luong | 1.1 |
  | 6 | oee-cach-tinh-va-sai-lech | oee-calculation-and-errors | phan-mem | 3.1 |
  | 7 | doc-bieu-do-phu-tai | reading-load-profiles | nang-luong | 1.1, 1.3 |
  | 8 | modbus-rtu-modbus-tcp-thu-thap-du-lieu | modbus-rtu-tcp-data-acquisition | thiet-ke-theo-yeu-cau | 4.2, 1.1 |

  Mỗi bài: tóm tắt một câu (nháp), ngày `[Ngày đăng]`, tác giả "Ban kỹ thuật DTS" / "DTS Engineering Team", `trang_thai` nhap cả hai
  ngôn ngữ, thân bài `[thân bài soạn ở bước 8]` (bài 1: kèm "cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn…"; tóm tắt bài 1 có
  `[cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]`), bản en `[English draft pending Vietnamese approval]`.
- **Trang bài**: loại, ngày, tác giả, nhãn "Chờ soát kỹ thuật" (bản thử, bài chưa duyệt); câu dẫn; ô ảnh; thân bài; cuối bài: Lĩnh
  vực (trang nhóm), Hạng mục liên quan, Công nghệ (AI → trang AI). Khung dữ liệu có cấu trúc Article.
- **Câu hỏi thường gặp** (`/kien-thuc/cau-hoi-thuong-gap`, `/en/knowledge/faq`, trang mới; địa chỉ thêm vào `nuxt.config.ts`,
  `chi-muc-noi-dung.mjs`, `useLaTrang404`): gom bộ `cau-hoi`, xếp theo nhóm giải pháp của `gan_voi`, dòng "Liên quan" về hạng mục;
  câu hỏi không gắn nhóm vào "Câu hỏi chung". Khung FAQPage.
- **Liên kết nội bộ (mục 16)**: trang hạng mục có khối "Bài viết liên quan" (bài có mã hạng mục trong `lien_quan`); trang nhóm, khối "Dự
  án và bài viết liên quan" hiện dự án của nhóm và bài cùng nhóm; trang AI tự hiện bài 4 (nhãn ai, khuôn bước 3); khối 6 trang chủ hiện
  ba bài đầu (bài 1, 2, 3) ở bản thử. Sơ đồ trang thêm Câu hỏi thường gặp, Công cụ tự kiểm tra dưới Kiến thức.

**Trạng thái và SEO.** Mọi trang mới đọc trạng thái (`TrangKhung` / `useTrangDon` / `useHienThi`); Giới thiệu, Kiến thức, Tài liệu và
tải về nay cũng 404 ở chạy thật khi chưa duyệt (thêm vào `useLaTrang404`). Trang tiêu đề trong `trang-khung` giữ nhap. Tiêu đề và mô tả
riêng mỗi ngôn ngữ: trang khung đọc `mo_ta` (trước dùng tiêu đề làm mô tả), sản phẩm đọc `tom_tat`, bài đọc `tom_tat`, Kiến thức đọc
`mo_ta`. Khung JSON-LD Product, Article, FAQPage (Organization, BreadcrumbList để bước 7).

**Thành phần dùng chung mới.** `KhoiTrangKhung.vue` (một khối của trang khung: tiêu đề, đoạn, danh sách mục; câu nằm trọn trong ngoặc
vuông hiện khung nét đứt); lớp chung `.cho-noi-dung`, `.doan-tong-quan` (`khoi.css`). `TrangKhung` có slot `noi-dung` nhận bản ghi đầy
đủ. `TheTin` có nhãn "Chờ soát kỹ thuật". `soSanhBaiViet` xếp bài chưa có ngày theo `thu_tu_dang`.

**Bộ kiểm** (không bỏ mục nào):
- Mới `kiem/kiem-buoc-5-p2.mjs`, năm mục: (1) đủ tám bài đúng mục 13 — **đọc thẳng bảng mục 13 của `DTS-QUYET-DINH-PHASE-2.md`**, kèm
  trang bài vi/en, liên kết hai chiều, trang AI, ba bài ở trang chủ; (2) "hỗ trợ"/"support" kèm tên giao thức chỉ trong
  `[data-bang-thong-so]` và ở dạng ngoặc vuông, khuôn sáu khối mục 5 đúng thứ tự, bảng kiểm thử (Gateway), nhãn mô phỏng và không màn
  hình dựng bằng mã (Monitor); (3) trang Năng lực đủ danh sách — **đọc thẳng dòng danh sách mục 12.2** — câu mẫu DEC-59, "kết nối qua",
  "áp dụng ISO 50001", "thiết kế theo … ISA-95", không "đạt chứng nhận"; không câu nào trên mọi trang có "áp dụng"/"apply" đứng trước tên
  giao thức; (4) không logo hãng: ảnh trên mọi trang chỉ từ các thư mục ảnh của website, không tên hãng trên Sản phẩm, Đối tác, dữ liệu
  mẫu không có logo; (5) mọi liên kết trên 44 trang bước 5 (vi/en) trả 200, không chuyển hướng, liên kết nội dung đúng ngôn ngữ.
- Sửa: "Trang bước 5: nội dung" (Giới thiệu: câu chủ đề, khối Tầm nhìn và sứ mệnh, Thư ngỏ, Về DTS; Tài liệu với tiêu đề mới);
  `kiemKhungBuoc5` (so v9, đang tạm bỏ qua) dùng địa chỉ mới (`/san-pham/tai-lieu`, `/kien-thuc`); "SEO từng trang" thêm trang khung
  (tiêu đề `ten`, mô tả `mo_ta`), trang sản phẩm, mô tả Kiến thức; "không trùng mã" thêm không gian `/san-pham/<mã>` và chặn mã trùng
  trang tĩnh (`cau-hoi-thuong-gap`, `faq`, `tai-lieu`…); danh sách trang của bộ kiểm (`cau-hinh.mjs`) thêm 10 trang (Sản phẩm, một trang
  sản phẩm, Năng lực, Đối tác, Câu hỏi thường gặp × 2 ngôn ngữ): 48 trang. Lý do tạm bỏ qua "Quy tắc mở rộng bước 5" ghi lại (bước 7).
- `scripts/nhap-csv.mjs`: đường dẫn đích của dòng `tai-lieu-006/013/015` theo tên file mới; `tai-lieu-002` đánh dấu `khac_csv`.

### Kết quả dựng và kiểm

Dựng vào thư mục tạm (scratchpad `b5/`), không đụng `.output/` của bản thử ở cổng 3000 (không có `.output/chuyen-huong.json` mới):
- `npm run generate` (bản thử): thành công, 243 địa chỉ (bước 4: 207). `npm run build` (bản thử): thành công, 241.
  `DTS_CHE_DO=chay-that npm run build`: thành công, 53 (bước 4: 57 — Giới thiệu, Kiến thức trở về nháp nên không dựng).
- Gọi thử bản máy chủ Node chạy thật: `/` 200; `/gioi-thieu`, `/san-pham`, `/san-pham/dts-gateway`, `/nang-luc`, `/doi-tac`, `/kien-thuc`,
  `/kien-thuc/suat-tieu-hao-nang-luong`, `/kien-thuc/cau-hoi-thuong-gap`, `/en/knowledge/faq` 404; `/san-pham/tai-lieu` 200 (không dòng
  tài liệu nào vì đều nháp); `/tin-tuc` 301 → `/`.
- `nuxt typecheck`: đạt.
- Bản thử, chạy riêng (`--khong-dung --chi=…`), ĐẠT: năm mục mới bước 5; Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu
  chữ CSV; Ngoặc vuông; Soát token; không trùng mã; SEO từng trang (48 trang); Trang bước 5: nội dung; Liên kết nội bộ, hreflang, 404
  (48 trang, 100 địa chỉ); menu, chân trang; Bản dịch hiện trên trang; Bề rộng; Tương phản và trợ năng (axe); Tương phản đo bằng điểm
  ảnh; Câu hỏi thường gặp; Trang chủ (câu chữ, bảy khối); Bàn phím mọi trang; Cấu trúc trang; Phóng to 200/400%; WebKit; Edge; Console
  sạch (48 trang).
- Bản chạy thật (`DTS_THU_MUC_RA` = `DTS_THU_MUC_CHAY_THAT` = bản chạy thật), ĐẠT: chạy thật không lộ nháp; không nhãn MẪU; menu, chân
  trang không trỏ trang nháp; trang chưa duyệt không dựng sẵn, gọi thử 404; 301 máy chủ tĩnh và máy chủ Node; năm mục bước 5 (phần trang
  dựng ghi "chỉ áp cho bản thử").
- Lần chạy đầu trượt và đã sửa: axe `scrollable-region-focusable` (vùng cuộn bảng thông số / bảng kiểm thử trên điện thoại → `tabindex="0"`,
  `role="region"`, nhãn, viền focus); Phóng to 400% `/san-pham` cuộn ngang 8px (thẻ sản phẩm `minmax(300px…)` → `minmax(min(300px, 100%)…)`);
  mục "không logo hãng" lần đầu báo nhầm logo DTS và cờ ngôn ngữ (danh sách thư mục ảnh hợp lệ thiếu `/logo/`, `/co/`).
- Mục kiểm mới chứng minh bắt lỗi: chèn vào bản dựng `/san-pham` câu "DTS hỗ trợ Modbus RTU…", "Hệ thống áp dụng giao thức MQTT." và ảnh
  `/logo-hang/siemens.png` → ba mục trượt đúng chỗ; trả lại thì đạt.
- Không chạy cả bộ. Đã trả `bao-cao/kiem/` về bản đã commit.
- Ảnh tự xem (Playwright, giảm chuyển động, 1440 và 390; console sạch, không tràn ngang): thư mục tạm `scratchpad/b5/anh-cuoi/` — Sản phẩm,
  DTS Gateway, DTS Monitor, Năng lực, Đối tác, Đội ngũ, Giới thiệu, Kiến thức, bài 3, Câu hỏi thường gặp, hạng mục 1.1, `/en/products/dts-gateway`.

### Quyết định tự chọn

1. **Câu chữ trang khung đặt trong `content/trang-khung/`** (trường `doan`, `khoi` dùng chung) thay vì một bộ sưu tập riêng mỗi trang:
   tiêu đề, trạng thái đã ở đây từ bước 3; một khuôn khối dùng cho năm trang; Studio sửa được.
2. **Bảng thông số**: chữ "hỗ trợ" chỉ nằm ở tên dòng của bảng ("Giao thức … hỗ trợ"), giá trị là ngoặc vuông liệt kê giao thức ứng viên
   (chỉ lấy trong danh sách mục 12.2) để kỹ sư biết cần xác nhận gì. Các dòng khác chỉ là tên thông số thường gặp của datasheet, giá trị
   `[cần kỹ sư DTS xác nhận]` — không ghi số nào. DTS Monitor dòng "Nền tảng: Phần mềm trên nền web" lấy từ mục 12.1.
3. **DEC-52, tài liệu "Mẫu báo cáo kiểm toán năng lượng": đổi, không bỏ** — thành "Tài liệu giải pháp tuân thủ cho cơ sở sử dụng năng
   lượng trọng điểm" (khung, `[cần đối chiếu Luật 77/2025/QH15 …]`, nhap). Lý do: mục 3.2 có "tài liệu kỹ thuật"; tài liệu gắn đúng hạng
   mục 1.4 (những việc DTS trực tiếp làm); không còn chữ "kiểm toán" trên trang Tài liệu. File đổi tên `giai-phap-tuan-thu-co-so-trong-diem.yml`.
4. **Tính năng sản phẩm**: chỉ những dòng suy ra thẳng từ mục 12.1 (Gateway) và chủ đề màn hình mục 12.3 (Monitor), thêm dòng
   `[cần kỹ sư DTS xác nhận …]`. Đoạn tổng quan Monitor dùng câu khối 3 mục 4 (đã chốt) về lưu trữ tập trung, biểu đồ, cảnh báo, báo cáo.
5. **Trạng thái** *(sửa ở vòng sửa 1, xem dưới)*: Kiến thức trở về nhap (đổi khuôn); ba dòng tài liệu đổi tên trở về nhap. Giới thiệu và
   dòng Hồ sơ năng lực giữ `vi: da-duyet` như Phase 1; khối toàn chỗ chờ tự ẩn ở chạy thật.
6. **Tóm tắt một câu bằng tiếng Anh** (bài viết, sản phẩm) và mô tả SEO tiếng Anh của trang khung soạn nháp luôn (như nhãn), để thẻ mô tả
   bản en không là ngoặc vuông; đoạn dài vẫn `[English draft pending Vietnamese approval]` (luật 7). Tất cả nhap.
7. **Ba bài ở khối 6 trang chủ khi chưa bài nào có ngày**: theo thứ tự đăng (bài 1, 2, 3 — bài đăng trước đứng trước); có ngày thật thì
   mới nhất trước như cũ.
8. **Hạng mục liên quan của bài**: mỗi bài gắn hạng mục đúng chủ đề (bảng trên); bài 8 gắn 4.2 và 1.1 (thu thập dữ liệu đo đếm). Chỉ bài
   4 có nhãn `ai` (đúng mục 13); không gắn thêm nhãn khác.
9. **"Thư ngỏ", "Tầm nhìn", "Sứ mệnh"** là khối riêng trên trang Giới thiệu (mục 3.2), giữ ba thẻ giá trị Phase 1; câu chủ đề hiện đầu
   khối mở đầu (cỡ tiêu đề khối).
10. **Năng lực — phân loại**: Giao thức truyền thông (Modbus RTU, Modbus TCP, DLMS/COSEM, OPC UA, MQTT), Đường truyền kết nối (RS-485,
    Ethernet, Wi-Fi, 4G), Giao diện tích hợp phần mềm (HTTPS/REST API), Tiêu chuẩn và mô hình (ISO 50001, ISA-95).
11. **Câu hỏi thường gặp**: trang riêng gom theo nhóm giải pháp; liên kết "Liên quan" gộp theo khối (không lặp từng câu).
12. **Hợp tác cùng DTS**: nút tới `/lien-he?nhu-cau=hop-tac`; biểu mẫu chọn sẵn lựa chọn có tên không dấu trùng tham số (không thêm
    trường mới vào nội dung Liên hệ).
13. **Mục "Quy tắc mở rộng bước 5"** (dựng lại hai lần với mẫu thử Phase 1) chưa viết lại ở bước này; mục mới "đủ tám bài" kiểm bài theo
    file. Ghi lý do tạm bỏ qua: bước 7.

### Lỗi còn lại, việc dang dở

- Thân tám bài: bước 8. Điều khoản sử dụng, công cụ tự kiểm tra: vẫn trang khung chỗ chờ.
- Ảnh thật DTS Gateway, ảnh phần mềm DTS Monitor, sơ đồ đấu nối, thông số, bảng thiết bị đã kiểm thử: chờ chủ dự án / kỹ sư DTS.
- Hình đầu trang Sản phẩm (ghép gateway + màn hình): bước 6; tạm dùng hình trang Tài liệu.
- Organization, BreadcrumbList, sitemap.xml, canonical / hreflang chỉ gồm trang đã duyệt: bước 7.
- Chạy thật: trang chỉ duyệt tiếng Việt vẫn trỏ hreflang sang bản en (đã ghi ở bước 3, bước 7 xử lý).
- `kiem/mau-thu/*` và mục "Quy tắc mở rộng bước 5" còn theo mô hình Phase 1.

### Việc chủ dự án cần kiểm tay

- Trang Sản phẩm, DTS Gateway, DTS Monitor: tên dòng bảng thông số, danh sách giao thức ứng viên trong ngoặc vuông, hai đoạn tổng quan
  và các dòng tính năng (kỹ sư DTS xác nhận).
- Quyết định 3 (đổi tài liệu mẫu báo cáo kiểm toán) và tên năm dòng tài liệu.
- Trang Năng lực: ba câu giao thức / kết nối, hai câu tiêu chuẩn.
- Tám bài: mã tiếng Anh, tóm tắt (nháp), hạng mục liên quan của từng bài.
- Giới thiệu: vị trí câu chủ đề, thứ tự khối; cung cấp tầm nhìn, sứ mệnh, thư ngỏ, thời hạn bảo hành.

## Vòng sửa 1 (theo soát độc lập, 1/12/2026)

### Đã sửa

1. **N1 — ngoặc vuông trong thân bài Markdown bị mất** (MDC coi `[chữ]` là span). Thành phần MDC mới `app/components/content/ChoNoiDung.vue`:
   `::cho-noi-dung{chu="[…]"}` hiện khung nét đứt (`.cho-noi-dung`) và giữ nguyên ngoặc. Áp cho 16 file thân bài (`content/bai-viet/*.md`,
   `*.en.md`); grep mọi file `.md` khác trong `content/` (hạng mục, dự án): không còn chỗ chờ trong thân bài. Mục "đủ tám bài" thêm: chỗ chờ trong
   thân bài nguồn phải hiện nguyên ngoặc trên trang vi/en; bài còn thân khung phải `nhap` cả hai ngôn ngữ; trang Kiến thức đủ ba nhóm và Công
   cụ tự kiểm tra theo thứ tự mục 3.2; không trang nào có "Tình huống ứng dụng" (DEC-67).
2. **N2 — chạy thật, trang Tài liệu rỗng, neo hồ sơ năng lực hỏng, đổi ngôn ngữ / hreflang trỏ 404.**
   - `ho-so-nang-luc.yml` trả về đúng bản Phase 1 (`vi: da-duyet`, bỏ `ghi_chu`).
   - `trang-thai.mjs` thêm `trangThaiCoMuc`: trang Tài liệu và tải về chỉ "đã duyệt" ở một ngôn ngữ khi có ít nhất một dòng tài liệu (không
     MẪU) đã duyệt ở ngôn ngữ đó; dùng chung ở `chi-muc-noi-dung.mjs` (dựng sẵn, chuyển hướng) và `useTrangDon` (menu, chân trang, trang).
     Không còn dòng nào → không dựng (404), menu / chân trang tự bỏ.
   - "Tải hồ sơ năng lực" ở chân trang chỉ hiện khi dòng `ho-so-nang-luc` hiện (mục trạng thái riêng `tai-lieu-ho-so-nang-luc`).
   - Cơ chế chung (làm luôn, không đợi bước 7): `useCoBanNgonNgu()` (`useLaTrang404.ts`) cho biết trang đang xem có bản ở ngôn ngữ kia
     không (trang chi tiết nối qua mã nội bộ, trang đơn / trang khung theo trạng thái). `app.vue` bỏ thẻ hreflang của bản không có;
     `DoiNgonNgu` dẫn về trang chủ ngôn ngữ kia khi không có bản. Áp cho mọi trang, kể cả trang Phase 1 chỉ duyệt tiếng Việt.
   - Mục "chạy thật — menu, chân trang không trỏ trang nháp" nay soát cả nút đổi ngôn ngữ, neo `#…` (trang đích phải có `id`) và thẻ
     hreflang. Thử cố ý (đổi neo thành `#tai-lieu-khong-co`, thêm hreflang tới `/en/products/downloads`): trượt đúng hai lỗi.
3. **S1 — DTS Monitor**: chỉ câu mục 12.1 là câu khẳng định; đoạn tổng quan (nhận dữ liệu từ DTS Gateway…) và bốn tính năng từ 12.3 gộp vào
   ngoặc `[cần kỹ sư DTS xác nhận: …]`. DTS Gateway: đoạn tổng quan rút về đúng câu 12.1 (bỏ vế suy luận về DTS Monitor).
4. **S2 — Giới thiệu** trở lại `vi: da-duyet`. Khối toàn chỗ chờ (Tầm nhìn và sứ mệnh, Giá trị cốt lõi, Thư ngỏ) tự ẩn ở chạy thật
   (`useHienThi().hienKhoiCho`, `laChuCho`). Kiến thức giữ nhap; nhóm Tin tức và sự kiện chưa có tin thì tự ẩn ở chạy thật.
   Chạy thật hiện: `/gioi-thieu` dựng (câu chủ đề, bốn đoạn, thông tin công ty, liên kết Về DTS đang hiện), menu "Về DTS" còn Giới thiệu.
5. **S3 — bảng "Thiết bị đã kiểm thử kết nối"**: chỉ có dòng chờ thì một dòng chờ trải hết bề ngang; có dữ liệu thì bảng, dưới 640px (điểm
   gãy cho phép gần 600px nhất) mỗi dòng thành thẻ dọc có nhãn cột. 390px vi / en: không cuộn ngang.
6. **S4 — chỗ chờ gọn hơn (bản thử)**: lớp chung `.sec.chi-cho` (`khoi.css`) — khối chỉ có một ô chờ thành một dòng "tên khối – nội dung cần
   có"; các khối như vậy liền nhau trình bày như một khối có nhãn "Nội dung chờ bổ sung" (nhãn chỉ ở khối đầu chuỗi); thứ tự, tiêu đề khối
   (khuôn mục 5) giữ nguyên; chạy thật các khối này không dựng. Áp cho trang sản phẩm (Tính năng khi toàn chỗ chờ, Sơ đồ, Tài liệu, Câu hỏi
   thường gặp khi trống) và trang nhóm, hạng mục (Sản phẩm DTS liên quan, Dự án và bài viết khi trống, Giải pháp và sơ đồ, Kết quả bàn giao,
   Ứng dụng AI, Câu hỏi thường gặp khi trống). Trường meta còn ngoặc (ngày, số trang) không hiện trên thẻ bài, trang bài, dòng tài liệu
   (trang Tài liệu và trang sản phẩm). Đối tác · Khách hàng · Chứng chỉ: khi chưa có dữ liệu thật, ba nhóm chung một lưới ba cột (mỗi cột:
   thẻ MẪU và câu chờ); chạy thật lưới tự ẩn, khối Hợp tác chỉ còn tiêu đề và nút.
7. **S5 — Năng lực**: bỏ các ô liệt kê lặp lại câu; giữ ba câu giao thức / kết nối theo DEC-59 và hai câu tiêu chuẩn. **G3**: "Bốn nhóm năng
   lực" → "Các nhóm năng lực" (cả mô tả SEO).
8. **G5**: `kiem-toan-nang-luong.svg` không trang nào dùng → xóa `hinh-rieng/kiem-toan-nang-luong.svg`, `app/assets/hinh/kiem-toan-nang-luong.svg`
   và đoạn vẽ trong `hinh-rieng/ve-hinh-rieng.py` (chạy lại script: `so-do-giam-sat-diem-do.svg` không đổi). `scripts/chuyen-svg.mjs` đọc
   thư mục nên không cần sửa; mục "Chuyển động SVG" (gồm soát bản trong `app/assets/hinh` đúng bản sinh) đạt. `scripts/nhap-csv.mjs` (đã khóa
   ghi) còn nhắc tên hình trong khuôn Phase 1 — không dùng.
9. **G7**: lưới thẻ sản phẩm `auto-fit` — hai thẻ trải đủ bề ngang, không cột trống.

### Ghi cho chủ dự án (G2, không tự sửa câu đã duyệt)

Hai đoạn mở đầu Phase 1 trên trang Giới thiệu có chữ tự khen trái quy tắc 9 mục 1.3: "dịch vụ hỗ trợ kỹ thuật **tận tâm** sau bàn giao"
(đoạn 3) và "trở thành **đối tác công nghệ tin cậy**, **đồng hành** cùng nhà máy…" (đoạn 4). Đề nghị chủ dự án xem lại khi duyệt Giới thiệu.

### Kết quả kiểm vòng sửa 1

- `nuxt typecheck`: đạt. Dựng vào thư mục tạm: generate bản thử 243, build bản thử 241, build chạy thật 55 (thêm `/gioi-thieu` vi).
  `.output/` không có file mới.
- Bản chạy thật: `/san-pham/tai-lieu` dựng với một dòng (Hồ sơ năng lực), không có thẻ hreflang `en`, nút đổi ngôn ngữ dẫn về `/en`; trang chủ
  có liên kết `…/san-pham/tai-lieu#tai-lieu-ho-so-nang-luc` và trang đích có `id` đó.
- Chạy riêng, ĐẠT (bản thử): năm mục bước 5 (mục "đủ tám bài" có thêm phần N1); Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu
  chữ CSV; Ngoặc vuông; Soát token; trùng mã; SEO từng trang; Trang bước 5: nội dung; Liên kết nội bộ, hreflang, 404; menu, chân trang; Bản
  dịch hiện trên trang; Bề rộng; axe; Tương phản đo bằng điểm ảnh; Chuyển động SVG; Câu hỏi thường gặp; Trang chủ (câu chữ, bảy khối, bộ
  đếm); Biểu mẫu liên hệ (trình duyệt); Bàn phím mọi trang; Cấu trúc trang; Phóng to 200/400%; Console sạch (48 trang); 301 tĩnh và Node.
- Chạy riêng, ĐẠT (bản chạy thật): không lộ nháp; không nhãn MẪU; menu / chân trang / đổi ngôn ngữ / neo / hreflang (mới); trang chưa duyệt
  không dựng, 404; 301.
- Đã trả `bao-cao/kiem/` về bản đã commit. Không chạy cả bộ.
- Ảnh tự xem: `scratchpad/b5/anh-vs1/` (1440 / 390): Sản phẩm, DTS Gateway, DTS Monitor, Năng lực, Đối tác, Giới thiệu, Kiến thức, bài 3,
  hạng mục 1.1, nhóm Năng lượng, `/en/products/dts-gateway`, Tài liệu và tải về. Console sạch, không tràn ngang.

### Còn lại

- Bản en trang sản phẩm: các dòng tính năng tiếng Việt có thật nhưng bản en là câu giữ chỗ, nên ở en khối Tính năng hiện thành một dòng chờ
  gộp (đúng quy tắc, đọc hơi dài).
- Nhãn "Nội dung chờ bổ sung" lặp lại khi các khối chờ bị khối có nội dung xen giữa (giữ thứ tự khuôn mục 5).

## Soát độc lập (điều phối viên dán vào)

Một agent chưa thấy quá trình dựng đã soát: dựng hai chế độ, gọi thử 42 trang mới, chụp 19 trang ở 1440/390 vi và en, cài lỗi thử cho ba mục kiểm mới.
- Nghiêm trọng (đã sửa ở vòng 1): ngoặc vuông trong thân bài .md bị MDC nuốt mất; chạy thật trang Tài liệu rỗng mà menu, chân trang vẫn dẫn tới, nút đổi ngôn ngữ trỏ 404.
- Nên sửa (đã sửa ở vòng 1): tính năng DTS Monitor khẳng định vượt mục 12.1; đưa Giới thiệu về nháp làm mất trang công ty thật khi chạy thật;
  bảng thiết bị đã kiểm thử vỡ ở 390px; quá nhiều khối chỉ một ô chờ; trang Năng lực lặp ý.
- Xác nhận đúng: không bịa; DEC-59 và mục 12.2; tám bài mục 13; DEC-52; liên kết, hreflang bản thử; chạy thật trang nháp 404.
- Chủ dự án cần xem: hai câu Phase 1 ở Giới thiệu ("tận tâm", "đối tác công nghệ tin cậy") trái quy tắc không tự khen; chưa sửa vì là câu đã duyệt.
- Điều phối viên: xem lại trang DTS Monitor sau vòng sửa (tổng quan chỉ còn câu mục 12.1, các khối chờ gom gọn).
