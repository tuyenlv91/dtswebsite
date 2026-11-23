# Bước 3: trang lĩnh vực, hạng mục con, các thành phần dùng lại

Chạy tự động ngày 23/11/2026 (DEC-34, DEC-35). Nhánh `web`, chưa commit.

## Phiếu mở phiên

**Mục tiêu.** Dựng khuôn dùng lại nhiều nhất của website (DAC-TA mục 12, bước 3): bốn trang lĩnh vực và trang hạng mục con sinh hoàn toàn từ `content/`, giống v9; các thành phần của mục 7 viết thành component riêng để bước 4–5 dùng lại; chuyển động trong hình SVG tắt được khi giảm chuyển động và dừng khi ra khỏi màn hình; bộ kiểm có thêm mục cho các trang mới và cho quy tắc mở rộng (việc V3 chuyển từ bước 2).

**Phạm vi.**
- Trang `/giai-phap/<linh-vuc>`, `/en/solutions/<field>` cho bốn lĩnh vực. Khung chung (TRANG-THAI, "Cấu trúc"): Tổng quan; Sản phẩm DTS (nếu có); Phạm vi cung cấp kèm Kết quả bàn giao; Quy trình triển khai; Liên hệ. Trang Năng lượng có sơ đồ giám sát điện năng và câu hỏi thường gặp. Trang An toàn thông tin chỉ có khung, chữ trong ngoặc vuông.
- Trang hạng mục con `/giai-phap/<linh-vuc>/<hang-muc>`: chỉ có khi `co_trang_rieng: true` (hiện mọi hạng mục là `false` nên đều 404). Khuôn có hình, bảng thông số, thân bài Markdown hai ngôn ngữ.
- Trang `/giai-phap`: bốn thẻ lĩnh vực, dải "Yêu cầu khác", quy trình.
- Thành phần (mục 7): `DauTrangCon`, `KhoiSanPham`, `DongDichVu`, `QuyTrinh`, `SoDoGiamSat`, `KhoiGiaiPhapSoDo`, `CauHoiThuongGap`, `TheLinhVuc`, `LuoiTheLinhVuc` (gồm dải "Yêu cầu khác"), `KhoiTieuDe`, `HinhSvg`; composable `useLuoiHat`; directive `v-hien-dan`.
- SVG: `scripts/chuyen-svg.mjs` chép `tai-san/hinh/*.svg` vào `app/assets/hinh/`, đổi SMIL sang CSS, đổi id; chép 11 biểu tượng lục giác vào `public/bieu-tuong/`.
- SEO từng trang mới: tiêu đề, mô tả, og theo ngôn ngữ, lấy từ `content/`.
- Bộ kiểm: 5 mục mới, 4 mục cũ mở rộng.

**Không làm.** Trang chủ, hình ba tầng (bước 4); các trang Giới thiệu, Dự án, Tài liệu, Tin tức, Liên hệ (bước 5, vẫn dùng `DauTrangTam`); viết nội dung thật cho chỗ ngoặc vuông; dịch chữ nằm trong hình SVG; commit.

**Đầu ra.** Các file trong `app/components/`, `app/pages/giai-phap/`, `app/assets/hinh/`, `app/assets/hinh-v9/`, `app/assets/css/khoi.css`, `chuyen-dong-hinh.css`, token mới trong `token.css`, `scripts/chuyen-svg.mjs`, `kiem/kiem-linh-vuc.mjs`, `kiem/mau-thu/`, phiếu này, ảnh đặt cạnh v9 trong `bao-cao/kiem/anh/linh-vuc/`.

**Tiêu chí đạt kiểm được.** `npm run kiem` trả mã 0: 23 mục cũ vẫn đạt (đã mở rộng sang trang mới); 5 mục mới đạt: khung bốn trang lĩnh vực và trang Giải pháp khớp v9 ở 390/768/1440; không còn SMIL, lưới hạt và hoạt ảnh tắt khi giảm chuyển động, dừng khi ra khỏi màn hình/thẻ ẩn; câu hỏi thường gặp dùng được bằng bàn phím, đúng ARIA; tiêu đề và mô tả đúng ngôn ngữ; thêm một file hạng mục con là hiện ở trang lĩnh vực, bật `co_trang_rieng` là có trang riêng, xóa file là sạch. Các mục mới trượt khi cố ý làm sai.

**Câu hỏi (tự trả lời).**
1. *Trang Năng lượng có khối Quy trình không?* v9 không có, nhưng khung chung ở TRANG-THAI có. **Chọn: có** (khuôn dùng chung, mọi trang lĩnh vực cùng khung). Mục kiểm so khung ghi rõ đây là chỗ khác v9 có chủ ý (bảng `NHAN_THEM_CO_CHU_Y`).
2. *Chọn khối hiển thị cho từng hạng mục theo gì?* Theo dữ liệu, không theo tên: có `ket_qua_ban_giao` mà không có `diem_chinh` → dòng dịch vụ (các dòng liền nhau gom một khối "Phạm vi cung cấp", nhãn lấy `nhan_pham_vi` của lĩnh vực nếu có); có `thanh_phan` → khối giải pháp có sơ đồ + thẻ thành phần + câu hỏi thường gặp; còn lại → khối sản phẩm/giải pháp. Ra đúng thứ tự và loại khối của cả bốn trang v9.
3. *Nền trắng/xám của các khối.* v9 không theo một luật (Phần mềm: dịch vụ nền xám; Hệ thống nhúng: dịch vụ nền trắng). **Chọn:** các khối sau Tổng quan xen kẽ trắng/xám bắt đầu bằng trắng, Quy trình luôn xám. Khớp v9 ở Phần mềm, An toàn thông tin, Năng lượng; Hệ thống nhúng khác ở khối dịch vụ (xám thay vì trắng).
4. *Bên đặt hình của khối sản phẩm.* v9 không theo một luật (Phần mềm: hình bên phải; Hệ thống nhúng: bên trái; Năng lượng 02 trái, 03 phải). **Chọn:** xen kẽ theo thứ tự khối có hình (trái, phải, …) và thêm trường tùy chọn `hinh_ben: trai|phai` vào mô hình nội dung; chỉ sản phẩm Phần mềm ghi `hinh_ben: phai` (qua `scripts/nhap-csv.mjs`).
5. *Hình "Kiểm toán năng lượng" thiếu (bước 2, lỗi còn lại 6).* Đo trong v9: khối Giải pháp 02 dùng đúng hình thẻ lĩnh vực Năng lượng (cùng SVG 300×243 với thẻ 04). **Chọn:** `hinh: linh-vuc-nang-luong.svg` (sửa trong `scripts/nhap-csv.mjs`, chạy lại nhập CSV).
6. *Chuyển SMIL sang CSS hay điều khiển bằng script?* **CSS**, sinh tự động bằng `scripts/chuyen-svg.mjs` (mục 8.2): `cx`, `cy`, `animateTransform translate` → `transform: translate` (đơn vị của viewBox); `r`, `rx`, `ry` → `scale` quanh tâm (thêm `vector-effect: non-scaling-stroke`); `opacity` → `opacity`; nội suy tuyến tính, `begin` → `animation-delay`. Nhờ vậy quy tắc chung của bước 1 (`animation: none !important` khi giảm chuyển động; `[data-dang-dung]` dừng) áp luôn cho hình. Script chạy lại ra đúng byte; bộ kiểm so `app/assets/hinh/` với bản sinh từ `tai-san/`.
7. *Nhúng SVG vào trang thế nào?* `HinhSvg` nhúng inline (cần để CSS trang điều khiển chuyển động), mỗi hình một đoạn mã tải khi cần (`import.meta.glob` lười); khi dựng sẵn, hình nằm sẵn trong HTML. Id trong hình đổi thành `<tên-file>--<id>` để nhiều hình trên một trang không trùng. Bỏ khối `<metadata>` C2PA ở bản nhúng (không hiện, chỉ làm nặng). Biểu tượng lục giác (tĩnh) dùng `<img>` như bước 1, chép nguyên byte.
8. *Hai hình v9 không có trong tai-san* (bốn mảng chéo nền đầu trang `.pbg`, ô chờ ảnh thật `.ph`). Chép nguyên từ v9 vào `app/assets/hinh-v9/`, ghi nguồn trong file; không phải trang trí mới.
9. *Quầng sáng theo con trỏ.* Theo v9: thẻ lĩnh vực (chỉ trên phần hình nền tối) và dải "Yêu cầu khác" (nền tối). Đầu trang con trong v9 không có quầng theo con trỏ mà có hình dịch nhẹ theo con trỏ: làm đúng như vậy, không thêm.
10. *Câu hỏi thường gặp:* v9 dùng `details/summary`. Yêu cầu "đúng ARIA": dựng theo mẫu accordion của WAI-ARIA (nút trong tiêu đề, `aria-expanded`, `aria-controls` → `role="region"` + `aria-labelledby`, `hidden` khi đóng). Hình thức giữ như v9 (tam giác trước câu hỏi, viền mảnh).
11. *Menu có liệt kê hạng mục con không?* v9 chỉ liệt kê bốn lĩnh vực. Giữ nguyên; mục kiểm mở rộng ghi "bỏ qua phần menu" kèm lý do.
12. *Thẻ lĩnh vực hiện dòng nào?* `noi_bat` của lĩnh vực (câu đã duyệt trong CSV, có dòng gộp hai hạng mục). `tieu_bieu` của hạng mục để bước 4 (trang chủ) quyết.
13. *Trang hạng mục: hình đầu trang?* Dùng hình đầu trang của lĩnh vực (DAC-TA mục 5: hạng mục không vẽ cảnh 3D riêng). Khối chính dùng `KhoiSanPham`; không có `hinh` thì hiện biểu tượng lục giác lớn trên nền tối; có `chu_thich_hinh` thì hiện ô chờ ảnh thật như v9.
14. *Hạng mục giả cho bộ kiểm.* Đặt ở `kiem/mau-thu/hang-muc-thu.md` (+ `.en.md`), mục kiểm chép tạm vào `content/hang-muc/phan-mem/`, dựng, kiểm, rồi xóa và dựng lại; `content/` thật không có hạng mục giả.
15. *Sơ đồ cuộn ngang trên điện thoại:* v9 cuộn ở ≤ 700px; bảng thông số chỉ cho điểm gãy 640/980/1100, nên cuộn ở ≤ 640px. Khung cuộn được có `tabindex="0"` và tên (trợ năng).
16. *Hiện dần khi cuộn:* làm theo v9 (lớp `.rv/.in`) nhưng chỉ gắn cho phần tử đang nằm dưới màn hình lúc mở trang, không gắn khi giảm chuyển động; không có JS thì mọi thứ vẫn hiện.

## Phiếu duyệt

### Đã làm gì

- **Bốn trang lĩnh vực** (`app/pages/giai-phap/[linhVuc]/index.vue`), một khuôn duy nhất, mọi khối sinh từ `content/linh-vuc/<ma>.yml` và `content/hang-muc/<ma>/*.md` (theo `thu_tu`; cách chọn khối ở câu hỏi 2). An toàn thông tin hiện dải thông báo và hai dòng dịch vụ còn ngoặc vuông; Năng lượng có sơ đồ giám sát điện năng, ba thẻ thành phần, ba câu hỏi thường gặp, khối Giải pháp 02 (hình thẻ lĩnh vực), Giải pháp 03 (ô chờ ảnh thật) và dải kêu gọi riêng ("Yêu cầu khảo sát hiện trạng…"; `DaiKeuGoi` tự lấy `keu_goi_tieu_de` của lĩnh vực theo địa chỉ).
- **Trang hạng mục con** (`[hangMuc].vue`): 404 khi `co_trang_rieng: false` (`useLaTrang404` tra danh sách hạng mục có trang riêng, tải cùng nội dung chung); khi `true`: đầu trang con, khối sản phẩm (hình, mô tả, tính năng, bảng thông số, kết quả bàn giao, nút), thân bài Markdown hai ngôn ngữ, quy trình. Dòng ở trang lĩnh vực có thêm "Xem chi tiết →". Đã thử bằng hạng mục giả trong `kiem/mau-thu/`.
- **Trang `/giai-phap`**: bốn thẻ lĩnh vực + dải "Yêu cầu khác" + quy trình (giống v9 `#giai-phap`).
- **Thành phần dùng lại** (`app/components/`): `DauTrangCon` (nền tối, lưới hạt canvas, hai quầng trôi, hình riêng nổi và dịch theo con trỏ, bốn mảng chéo, vạch quét, đường dẫn, tiêu đề có vạch chạy ra, tên ngôn ngữ kia; chữ trồi lên), `KhoiSanPham`, `DongDichVu`, `QuyTrinh` (năm nút lục giác, đường đứt chạy, mũi tên, nút lần lượt nhấp sáng; dọc dưới 980px), `SoDoGiamSat`, `KhoiGiaiPhapSoDo`, `CauHoiThuongGap` (accordion WAI-ARIA), `TheLinhVuc`, `LuoiTheLinhVuc` (thẻ + "Yêu cầu khác", trạng thái rê chuột của v8), `KhoiTieuDe`, `HinhSvg`. Kiểu khối chung ở `app/assets/css/khoi.css`; khoảng 80 token mới (màu, nền, bóng, cỡ chữ, khoảng cách, thời lượng đo từ CSS cuối của v9) trong `token.css`.
- **SVG**: `scripts/chuyen-svg.mjs` (`npm run chuyen-svg`) sinh 18 hình vào `app/assets/hinh/` (SMIL → CSS, đổi id, bỏ metadata) và chép 11 biểu tượng lục giác vào `public/bieu-tuong/`. Lớp `fl, pl, gz, trc, flow` định nghĩa ở `chuyen-dong-hinh.css` theo v9. Mọi chuyển động nền nằm trong vùng `useDungKhiAn` (thêm thuộc tính đánh dấu `data-co-dung`); lưới hạt (`useLuoiHat`) dừng `requestAnimationFrame` khi ra khỏi màn hình/thẻ ẩn và chỉ vẽ một khung tĩnh khi giảm chuyển động. Hiện dần khi cuộn: directive `v-hien-dan` (`app/plugins/hien-dan.ts`).
- **SEO**: trang lĩnh vực, trang hạng mục, `/giai-phap` có `title`, `description`, `og:title`, `og:description` theo ngôn ngữ, lấy từ `content/` (`tom_tat`, `mo_ta`, `giai-phap.yml`).
- **Sửa lỗi của bước 2 phát hiện ở bước này**: bộ sưu tập `than_bai_en` dùng mẫu `{hang-muc,du-an,tin-tuc}/**/*.en.md`; Nuxt Content 3.17 tính sai thư mục và bỏ mọi file `.en.md` (thân bài tiếng Anh không bao giờ được đọc). Đổi thành `**/*.en.md`.
- Mô hình nội dung thêm trường tùy chọn `hinh_ben`; nhập CSV ghi `hinh_ben: phai` cho sản phẩm Phần mềm và `hinh: linh-vuc-nang-luong.svg` cho Kiểm toán năng lượng. i18n thêm 3 khóa (`chung.thongSo`, `hinh.minhHoa`, `hinh.soDoGiamSat`; tiếng Anh nháp).
- README, QUAN-TRI (cách thêm hạng mục, khối nào hiện ra, `co_trang_rieng`, hình mới) cập nhật.

### Mục kiểm mới và mở rộng (bộ kiểm 23 → 28 mục)

| Mục | Kiểm gì |
|---|---|
| Trang lĩnh vực: ảnh chụp và khung so với v9 (390/768/1440) | 4 trang lĩnh vực + `/giai-phap`, chụp cả trang đặt cạnh v9 (`bao-cao/kiem/anh/linh-vuc/*.jpg`, 15 ảnh); so bằng số đo DOM: tiêu đề và cỡ chữ h1, đầu trang (hình riêng, lưới hạt, hai quầng, vạch quét, chiều cao ±12px), dãy nhãn khối (khung trang), số dòng dịch vụ / khối sản phẩm / dòng có dấu tích / dòng bảng thông số / bước quy trình / sơ đồ / câu hỏi / thẻ thành phần / thẻ lĩnh vực / dải thông báo, số cột từng khối ở mỗi bề rộng, cỡ chữ tên dịch vụ và nhãn khối, tiêu đề dải kêu gọi, tràn ngang. Chỗ khác v9 có chủ ý khai báo trong `NHAN_THEM_CO_CHU_Y` |
| Chuyển động SVG, lưới hạt: không SMIL, tắt khi giảm, dừng khi ẩn | Không thẻ `<animate>/<animateTransform>/<set>` trong mọi file bản dựng và trong DOM của 22 trang; `app/assets/hinh` khớp bản sinh từ tai-san; giảm chuyển động: không `requestAnimationFrame` lặp, không hoạt ảnh (6 trang mới); bình thường: lưới hạt chạy khi đầu trang hiện, dừng khi ra khỏi màn hình và khi thẻ ẩn; sơ đồ và quy trình chạy khi vào, dừng khi ra màn hình; không hoạt ảnh lặp vô hạn nào ngoài vùng `[data-co-dung]` |
| Câu hỏi thường gặp: bàn phím, ARIA | Nút nằm trong tiêu đề, `aria-expanded`, `aria-controls` → `role="region"` + `aria-labelledby`, `hidden` khi đóng; Tab tới, Enter mở, Space đóng, viền focus |
| SEO từng trang | `<title>`, `description`, `og:description` của 5 trang bước 3 × 2 ngôn ngữ đúng câu trong `content/`; tiếng Anh không có chữ tiếng Việt; liệt kê trang chưa có mô tả (bước 4–5) |
| Quy tắc mở rộng: thêm hạng mục con, bật trang riêng (việc V3 của bước 2) | Chép hạng mục giả `kiem/mau-thu/hang-muc-thu.md` (+ `.en.md`) vào `content/hang-muc/phan-mem/`, kiểm hợp kiểu, dựng → dòng mới ở cuối trang lĩnh vực hai ngôn ngữ, không liên kết, trang riêng 404; bật `co_trang_rieng`, dựng → liên kết "Xem chi tiết", trang riêng hai ngôn ngữ có h1, bảng thông số, hình, thân bài Markdown, hreflang, đường dẫn; xóa file, dựng lại → biến mất, 404, `git status` sạch (dọn trong `finally`). Menu không liệt kê hạng mục (giống v9): ghi "bỏ qua phần menu" |
| (mở rộng) Soát token | Biến `var(--x)` dùng mà không khai báo là lỗi (đã bắt hai lỗi thật lúc dựng: `--qt-*`, `--lech-quang-*`); soát màu tím cả SVG trong `app/assets/hinh*` |
| (mở rộng) Liên kết, 404 | Thêm 2 địa chỉ 404: hạng mục có thật nhưng `co_trang_rieng: false` |
| (mở rộng) Bản dịch hiện trên trang | Dải kêu gọi so với tiêu đề riêng của lĩnh vực (`keu_goi_tieu_de`) |
| (mở rộng) Dừng chuyển động | Vùng hợp lệ là mọi phần tử `[data-co-dung]`, không chỉ menu và dải kêu gọi |
| (mở rộng) Tương phản đo bằng điểm ảnh | Bỏ chữ nằm trong hình SVG minh họa (nhãn sơ đồ, màn hình minh họa): WCAG 1.4.3 miễn chữ thuộc ảnh; màu chữ SVG là `fill` nên cách đo này không áp được |
| (mở rộng) Lighthouse | Thêm `/giai-phap/nang-luong` |

Các mục cũ chạy trên `MOI_TRANG` (giảm chuyển động, axe, tương phản, liên kết, bản dịch) tự áp sang 5 trang mới vì các trang này đã nằm trong danh sách từ bước 1.

### Kết quả bộ kiểm (lần chạy cuối)

Chạy `npm run kiem` lúc 15:29:50 23/11/2026, mã thoát 0, **28/28 mục đạt** (bản đầy đủ: `bao-cao/kiem/ket-qua.md`), khoảng 10 phút.

| Mục | Kết quả | Thời gian |
|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 13.0 s |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 19.8 s |
| Khóa dịch đủ vi và en | ĐẠT | 0.0 s |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT | 0.2 s |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT | 0.1 s |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT | 0.1 s |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT | 0.0 s |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0.1 s |
| Mã băm logo (SHA-256) | ĐẠT (cảnh báo caBX như bước 1) | 0.0 s |
| Phông tự lưu | ĐẠT | 0.1 s |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT (596 thẻ liên kết, 6 địa chỉ 404) | 43.4 s |
| Bản dịch hiện trên trang | ĐẠT | 18.7 s |
| Logo trên trang | ĐẠT | 12.3 s |
| Ảnh chụp so với v9 (390/768/1440) | ĐẠT | 19.8 s |
| Khung menu so với v9 (±4px) | ĐẠT | 5.2 s |
| Bề rộng, tràn ngang | ĐẠT | 14.6 s |
| Bàn phím | ĐẠT | 3.7 s |
| Tương phản và trợ năng (axe-core) | ĐẠT (1275 lượt chữ) | 59.0 s |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT (2996 dòng, thấp nhất 4,75:1) | 66.5 s |
| Giảm chuyển động | ĐẠT | 28.3 s |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2.3 s |
| Trang lĩnh vực: ảnh chụp và khung so với v9 | ĐẠT (đầu trang 352/346px) | 58.5 s |
| Chuyển động SVG, lưới hạt | ĐẠT (114 file bản dựng không SMIL) | 52.5 s |
| Câu hỏi thường gặp: bàn phím, ARIA | ĐẠT | 2.1 s |
| SEO từng trang | ĐẠT | 0.1 s |
| Lighthouse (điện thoại giả lập) | ĐẠT (`/giai-phap/nang-luong`: hiệu năng 81, trợ năng 100, SEO 100, LCP 3,7 s, 2 239 KiB) | 25.9 s |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 44.1 s |
| Quy tắc mở rộng: thêm hạng mục con, bật trang riêng | ĐẠT | 70.5 s |

### Chứng minh bộ kiểm bắt được lỗi

Nhật ký: `bao-cao/kiem/chung-minh-bat-loi-buoc-3.txt`. Cố ý làm sai năm chỗ cùng lúc, chạy `npm run kiem`: 5 mục mới trượt, mã thoát 1; 23 mục cũ vẫn đạt.

| Lỗi cố ý | Mục bắt được |
|---|---|
| Chèn một thẻ `<animate>` vào `app/assets/hinh/dau-trang-phan-mem.svg` | Chuyển động SVG: bản dựng còn SMIL (2 HTML + 1 JS), hình khác bản sinh từ tai-san, DOM còn SMIL khi giảm chuyển động. Mục "Giảm chuyển động" cũ không bắt được vì chỉ đếm hoạt ảnh CSS — đúng là lý do cần mục mới |
| Bỏ `useDungKhiAn` ở `SoDoGiamSat.vue` | Chuyển động SVG: `flow`, `pl`, gói tin nằm ngoài vùng dừng; sơ đồ ra khỏi màn hình vẫn chạy; 9 hoạt ảnh chạy khi thẻ ẩn |
| Trang lĩnh vực bỏ hạng mục cuối (`.slice(0, -1)`) | Khung so với v9 (27 lỗi: thiếu dòng dịch vụ, dấu tích, khối Giải pháp 03); Quy tắc mở rộng (hạng mục mới không hiện) |
| Câu hỏi thường gặp bỏ `aria-controls`, đổi `hidden` thành `v-show` | Câu hỏi thường gặp (4 lỗi) |
| Trang lĩnh vực bỏ `description` | SEO (8 lỗi, 4 trang × 2 ngôn ngữ) |

Lần chạy đó mục Quy tắc mở rộng vẫn dọn sạch file thử. Hoàn lại năm file, chạy lại toàn bộ: 28/28 đạt (bảng trên). Trước đó, lần chạy đầu của bộ kiểm mới đã lộ hai lỗi của chính bộ kiểm (so mảng bằng `!==`; phép thử "ra khỏi màn hình" cuộn về đầu trang trong khi sơ đồ năng lượng nằm ngay màn hình đầu) — đã sửa.

### Quyết định đã tự chọn

Xem 16 câu hỏi ở phiếu mở phiên. Thêm:
- Danh sách khối trang lĩnh vực đọc thẳng `content/hang-muc/<ma>/` (không có danh sách cứng trong mã); thêm lĩnh vực thứ năm vẫn phải xếp lại lưới thẻ (DAC-TA mục 5).
- Thân bài Markdown của hạng mục render bằng `ContentRenderer`; tiêu đề trong thân bài có neo của Nuxt Content, giữ kiểu tiêu đề (không gạch chân).
- Đầu trang con dùng nền `.phead` bản v3 của v9 (lớp cuối cùng có hiệu lực), khác `DauTrangTam` của bước 1 (dùng lớp v1). Các trang bước 5 nên chuyển sang `DauTrangCon`.
- Khung cuộn của sơ đồ có `tabindex="0"`, `role="group"` và tên; hình bên trong `role="img"`, mô tả lấy từ nhãn trong hình (i18n `hinh.soDoGiamSat`).

### Lỗi còn lại

1. **Hệ thống nhúng: khối "Phạm vi cung cấp" nền xám thay vì trắng như v9** (theo luật xen kẽ, câu hỏi 3), nên khung "Kết quả bàn giao" (nền xám) chìm vào nền khối — giống tình trạng của chính v9 ở trang Phần mềm. Nếu muốn khung nổi rõ: đổi khung sang nền trắng khi nằm trên khối xám (một quy tắc CSS) hoặc cho ghi nền từng khối trong nội dung.
2. **Đầu trang con cao hơn v9 6px** (352/346 ở 1440): trong ngưỡng ±12; chưa tìm ra nguồn (có thể do giãn dòng tên phụ).
3. **Hiệu năng `/giai-phap/nang-luong` 81** (LCP 3,7 s, 2,2 MB, trong đó logo 1,47 MB như bước 1): trang có canvas lưới hạt, 4 hình SVG nhúng. Để bước 6 đo và đặt ngưỡng.
4. **Chữ trong hình SVG không đổi theo ngôn ngữ** (nhãn sơ đồ hai thứ tiếng; màn hình phần mềm minh họa có "[Tên sản phẩm]") — giống v9; muốn dịch phải tách chữ khỏi hình. Bộ kiểm tương phản không đo chữ trong SVG (lý do ở bảng mục kiểm).
5. **Trường `tieu_bieu` của hạng mục chưa dùng**: thẻ lĩnh vực hiện `noi_bat`. Bước 4 quyết.
6. Trang Năng lượng không có khối Tổng quan (CSV và v9 đều không có câu tổng quan); thêm `tong_quan` vào `content/linh-vuc/nang-luong.yml` là hiện.
7. Phép thử thẻ ẩn vẫn là giả lập (`document.hidden`); chưa thử Safari, Firefox, điện thoại thật.
8. Bộ kiểm chạy khoảng 10 phút (mục mở rộng dựng lại 3 lần, khoảng 70 s). Nếu bị ngắt giữa mục này, xóa tay `content/hang-muc/phan-mem/zz-hang-muc-thu-kiem*.md`.
9. Các lỗi còn lại của bước 1–2 giữ nguyên (logo gốc lệch mã băm do khối caBX, logo nặng, SEO 92 ở trang chưa dựng, nghiêng giả, Studio chưa thử đăng nhập thật).

### Việc chủ dự án cần kiểm tay

- `npm run dev`, mở bốn trang lĩnh vực và `/giai-phap` ở máy tính và điện thoại: chuyển động đầu trang (lưới hạt, quầng trôi, hình nổi và dịch theo chuột), sơ đồ năng lượng (gói tin chạy), quy trình (đường đứt chạy, nút nhấp sáng), thẻ lĩnh vực khi rê chuột, hiện dần khi cuộn; bật "giảm chuyển động" của hệ điều hành và xem mọi thứ đứng yên.
- So ảnh `bao-cao/kiem/anh/linh-vuc/*.jpg` (bản mới bên trái, v9 bên phải).
- Quyết lỗi còn lại 1 (nền khối dịch vụ Hệ thống nhúng) và câu hỏi 1 (trang Năng lượng có Quy trình).
- Duyệt 3 câu tiếng Anh mới trong `i18n/locales/en.json` (`chung.thongSo`, `hinh.*`).
- Thử thêm một hạng mục con thật theo `QUAN-TRI.md` (ví dụ bằng Studio), xem nó hiện ở trang lĩnh vực.

## Sửa sau soát vòng 1

Theo `bao-cao/buoc-3-soat-vong-1.md` (2 nặng, 3 vừa, 5 nhẹ). Vòng sửa 1/2.

| Mã | Đã sửa | Bộ kiểm bắt được |
|---|---|---|
| N1 | (1) `KhoiSanPham` và `KhoiGiaiPhapSoDo` có liên kết "Xem chi tiết →" (`data-xem-chi-tiet`) khi hạng mục bật `co_trang_rieng` (mọi loại, không chỉ dịch vụ). (2) `nuxt.config.ts` đọc `content/hang-muc/**/*.md` lúc dựng và khai báo `/giai-phap/<lv>/<ma>` + `/en/solutions/<lv>/<ma>` cho mọi hạng mục `co_trang_rieng: true` vào `nitro.prerender.routes`: trang riêng được dựng sẵn từ dữ liệu, không nhờ bò theo liên kết. Gói `yaml` chuyển từ devDependencies sang dependencies vì cấu hình dựng dùng đến. | Mục "Quy tắc mở rộng" thử hai hạng mục giả: dịch vụ (`kiem/mau-thu/hang-muc-thu.md` → Phần mềm) và **sản phẩm** (`kiem/mau-thu/san-pham-thu.md` → Hệ thống nhúng, có `diem_chinh`, `thong_so`, không hình → hiện biểu tượng lục giác). Lượt 2 kiểm thêm: file `index.html` của trang riêng có trong bản dựng (cả hai ngôn ngữ), liên kết "Xem chi tiết" của khối sản phẩm đúng địa chỉ. |
| N2 | Thêm mục kiểm "Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1)" (`kiemKhongPhuChu`): 5 trang mới, 1440px, chuyển động bình thường, 66 khối có chữ (thẻ lĩnh vực, dòng dịch vụ, thẻ thành phần, câu hỏi, khối sản phẩm, bước quy trình, đầu khối, Tổng quan, dải thông báo, liên kết). Với từng khối: làm chữ trong suốt, chụp khi chuột ở xa; đưa chuột lên giữa dòng chữ đầu; chụp lại; mỗi dòng chữ có nền sáng (328 dòng) phải giữ nguyên nền (chênh trung bình ≤ 3/255, p95 ≤ 16); chữ và tổ tiên không được xoay/nghiêng/phối cảnh. | Đúng thao tác của người soát (quầng từ `.gart::after` sang `.gtxt::after` trong `TheLinhVuc.vue`) cộng thêm `skewX(-6deg)` khi rê dòng dịch vụ: TRƯỢT, 35 lỗi (nền dưới chữ thẻ đổi 3,2–12,7/255; `<h3> matrix(1, 0, -0.105, 1, 0, 0)`). Nhật ký `bao-cao/kiem/chung-minh-bat-loi-buoc-3-vong-1.txt`. Hoàn lại thì đạt. |
| V1 | (1) Lưới hạt dùng số ngẫu nhiên có hạt giống cố định (mulberry32): cùng cỡ màn hình thì vị trí hạt ban đầu như nhau, phép đo lặp lại được. (2) Dưới 980px mặt nạ của lưới hạt chỉ để hạt ở góc dưới phải quanh hình, không đi sau đường dẫn và tiêu đề (chữ trải hết bề ngang). Không đổi màu chữ. | Mục "Tương phản đo bằng điểm ảnh" chạy hai lần `npm run kiem` liền nhau đều đạt (bảng dưới). |
| V2 | Luật nền: xen kẽ trắng/xám bắt đầu bằng trắng, nhưng khối ngay trước Quy trình (xám) luôn trắng → không bao giờ có hai khối xám liền nhau. Hệ thống nhúng giờ khớp v9 (khối dịch vụ trắng, khung "Kết quả bàn giao" xám nổi rõ). Phần mềm khác v9 ở khối dịch vụ (trắng; v9 xám dính liền Quy trình xám), khai báo là chỗ khác có chủ ý. | Mục so khung với v9 so nền từng khối (V3). |
| V3 | Mục "Trang lĩnh vực: … so với v9" so thêm: dãy nền từng khối (trắng/xám), loại hình của từng khối sản phẩm (hình / ảnh màn hình / ô chờ ảnh) và bên đặt hình (trái/phải, ở > 980px). Chỗ khác có chủ ý khai báo trong `NEN_KHAC_CO_CHU_Y` (Phần mềm: khối dịch vụ trắng; Năng lượng: thêm Quy trình xám). | Nền hiện ra ở 1440: Phần mềm trắng/trắng/trắng/xám, Hệ thống nhúng trắng/trắng/trắng/xám (bằng v9), An toàn thông tin trắng/trắng/xám, Năng lượng trắng/xám/trắng/xám. Bản cũ (dịch vụ Hệ thống nhúng xám) sẽ trượt "nền từng khối". |
| L1 | `kiemSeo` so cả `<title>` của `/giai-phap`, `/en/solutions` (lấy từ i18n); bỏ biến chết `svgNoi`. | — |
| L2 | Khung cuộn của sơ đồ bỏ `role="group"` và nhãn, chỉ còn `tabindex="0"`; tên chỉ ở hình bên trong (`role="img"`), không đọc hai lần. | axe (đạt) |
| L3 | Ô chờ ảnh thật không còn `role="img"`/nhãn: chữ "Ảnh đo kiểm tại hiện trường" đọc được. | — |
| L4 | `v-hien-dan` dùng thuộc tính `data-hien="an"/"hien"` thay cho lớp `.rv/.in` (Vue không xóa thuộc tính khi vá `:class`). | Giảm chuyển động, axe, tương phản (đạt) |
| L5 | Không sửa: khối sản phẩm chưa có hình hiện ô tối có biểu tượng lục giác (câu hỏi 13). Chủ dự án xem. | — |

### Kết quả bộ kiểm sau sửa vòng 1

Hai lần `npm run kiem` liền nhau (V1): lần 1 lúc 16:29:26 23/11/2026, lần 2 lúc 16:40:35 23/11/2026; cả hai mã thoát 0, **29/29 mục đạt** (23 mục cũ + 6 mục bước 3), khoảng 12 phút mỗi lần. Tương phản điểm ảnh thấp nhất 4,75:1 ở cả hai lần (chữ "Trang đang dựng" trang chủ, không phải đường dẫn). Bản đầy đủ lần 2: `bao-cao/kiem/ket-qua.md`.

| Mục mới / đổi ở vòng này | Lần 1 | Lần 2 |
|---|---|---|
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | ĐẠT |
| Trang lĩnh vực: ảnh chụp và khung so với v9 (thêm nền, hình) | ĐẠT | ĐẠT |
| SEO từng trang (thêm <title> trang Giải pháp) | ĐẠT | ĐẠT |
| Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1) — mới | ĐẠT | ĐẠT |
| Quy tắc mở rộng (thêm hạng mục sản phẩm, kiểm trang dựng sẵn từ dữ liệu) | ĐẠT | ĐẠT |

Còn lại sau vòng 1: lỗi còn lại 2–9 ở phiếu duyệt giữ nguyên; lỗi còn lại 1 (nền khối dịch vụ Hệ thống nhúng) đã sửa (V2); L5 chờ chủ dự án xem.

## Soát độc lập

(Phiên điều phối dán vào sau.)

## Soát độc lập (phiên điều phối ghi)

- Vòng 1 (`buoc-3-soat-vong-1.md`): 2 nặng (trang riêng của hạng mục loại sản phẩm trả 404; không có mục kiểm quy tắc 8.1), 3 vừa, 5 nhẹ. Đã sửa hết trừ L5 (chờ chủ dự án).
- Vòng 2 (`buoc-3-soat-vong-2.md`): xác minh đã sửa thật; còn 3 nhẹ L6–L8, chuyển sang bước 4.
- Phiên điều phối chạy lại `npm run kiem`: 29/29 đạt, mã thoát 0.
