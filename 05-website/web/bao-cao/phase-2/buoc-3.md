# Phase 2 – Bước 3: Menu, chân trang, trang Giải pháp

1/12/2026. Theo `KE-HOACH-PHASE-2.md` bước 3, mục 2.1, 3; bản quyết định mục 1.3, 1.4, 2.5, 3.1, 3.2, 5, 7 điểm 3, 14.2, 16; DEC-58, DEC-61.

## Phiếu mở

**Mục tiêu.** Menu sáu mục theo mục 3.1 (`[Logo] Trang chủ · Giải pháp ▾ · Sản phẩm ▾ · Dự án · Kiến thức · Về DTS ▾ ☎ VI/EN [Liên hệ]`),
bảng Giải pháp nhiều cột theo nhóm với một liên kết "AI trong công nghiệp" ở chân bảng, không có dòng "Theo công nghệ"; nhóm gập trên
điện thoại; chân trang mục 3.2; trang Giải pháp; trang AI tự gom theo nhãn; đường dẫn các trang con theo cấu trúc menu mới. Mọi mục
đọc trạng thái (chạy thật bỏ mục chưa duyệt). Không có liên kết hỏng: trang chưa có thì dựng trang khung ở địa chỉ đúng mục 2.1.

**Không làm.** Nội dung trang Sản phẩm, Về DTS, Kiến thức, Điều khoản (bước 5); trang chủ bảy khối (bước 4); vẽ lại hình đầu trang
Giải pháp, Sản phẩm (bước 6); không dựng bản en chưa duyệt, SEO khung (bước 7); mục Tuyển dụng.

**Tiêu chí đạt (kiểm được).**
1. Thanh menu đúng thứ tự mục 3.1 ở vi / en; nút kêu gọi "Liên hệ" / "Contact"; ☎ là liên kết `tel:` lấy từ `cai-dat.yml`.
2. Bảng Giải pháp: số cột = số nhóm đang hiện (đọc từ content, 3–5), đủ hạng mục, đúng một liên kết AI, không "Theo công nghệ".
3. Mọi liên kết menu / chân trang trả 200 ở cả hai ngôn ngữ; chạy thật: không trỏ trang chưa duyệt.
4. Điện thoại: nhóm gập là `button` có `aria-expanded`, Esc đóng menu và trả focus về nút ba gạch.
5. generate / build bản thử và build chạy thật thành công; typecheck đạt; các mục kiểm liên quan đạt.

## Phiếu duyệt

### Đã làm

**Cấu trúc menu một nguồn** — `app/composables/useCauTrucMenu.ts` (dùng chung cho `ThanhMenu`, `ChanTrang`, trang Sơ đồ trang):
- Giải pháp: một cột cho mỗi nhóm `loc(nhom)` (tên nhóm → trang nhóm, các hạng mục của nhóm), liên kết AI khi trang AI bật.
- Sản phẩm: DTS Gateway, DTS Monitor (content/san-pham), Tài liệu và tải về, Hỗ trợ và bảo hành.
- Về DTS: Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác · Khách hàng · Chứng chỉ.
- Liên hệ, dòng cuối chân trang (Tải hồ sơ năng lực · Chính sách bảo mật · Điều khoản sử dụng · Sơ đồ trang), số điện thoại → `tel:`.
- Mọi mục đọc trạng thái: nhóm / hạng mục / sản phẩm qua `useHienThi`; trang đơn qua `useTrangDon()` mới (trạng thái các trang
  Phase 1 từ `content/trang/*.yml`, trang khung từ `content/trang-khung/*.yml`, nạp một lần trong `taiNoiDungChung`; chạy thật bỏ trang
  khung chưa duyệt khỏi payload).

**Thanh menu** (`ThanhMenu.vue`): giữ nguyên phong cách thanh nổi nền tối đã duyệt (góp ý 2–4), chỉ đổi cấu trúc. Ba nhóm mở bảng dùng
chung một cơ chế bàn phím (Tab vào mục cha mở bảng, ↓ vào bảng, ↑/↓ đi giữa mục, Esc đóng và trả focus). Bảng Giải pháp rộng bằng thanh
menu, lưới `repeat(var(--so-cot))`. ☎ là nút biểu tượng (`aria-label` "Gọi DTS: (+84) 987.836.315", `title` là số). Điện thoại: mỗi nhóm
là `button` gập (`aria-expanded`, `aria-controls`), nhóm chứa trang đang xem mở sẵn, giữ bẫy focus và Esc của Phase 1. Giữ
`data-muc-giai-phap`, `data-bang-linh-vuc` cho bộ kiểm cũ. Token mới: `--co-chu-hang-muc-menu`, `--rong-bang-menu`.

**Chân trang** (`ChanTrang.vue`): Thông tin công ty (dữ liệu thật của `cai-dat.yml`; điện thoại thành liên kết `tel:`) · cột Giải pháp
(4 nhóm + AI) · Sản phẩm · Công ty (Về DTS, Dự án, Kiến thức, Liên hệ) · dòng cuối bốn liên kết mục 3.2. Lưới 4 cột → 2 cột (≤1100) →
1 cột (≤640).

**Trang khung** (đầu trang + `[cần bổ sung nội dung]`, địa chỉ đúng mục 2.1, cả en): `/san-pham` (`/en/products`),
`/san-pham/dts-gateway`, `/san-pham/dts-monitor` (`/en/products/<ma_en>`, trang `san-pham/[ma].vue` đọc content/san-pham, có tóm tắt),
`/san-pham/ho-tro-bao-hanh` (`/support`), `/nang-luc` (`/capabilities`), `/doi-ngu` (`/team`), `/doi-tac` (`/partners`),
`/dieu-khoan-su-dung` (`/terms-of-use`), `/so-do-trang` (`/sitemap`). Thành phần `TrangKhung.vue`; bộ nội dung mới `trang_khung`
(`content/trang-khung/<tên-trang-nuxt>.yml`: tiêu đề vi/en, `trang_thai` nhap). Chạy thật: trang khung / sản phẩm chưa duyệt → 404
(`useLaTrang404`, `KhongTimThay`). Sơ đồ trang tự liệt kê theo `useCauTrucMenu` + dự án + bài viết (lọc theo chế độ).

**Trang Giải pháp** (`giai-phap/index.vue`): hình đầu trang Giải pháp hiện có → lưới bốn thẻ Phase 2 (`LuoiTheLinhVuc`, không dải
"Yêu cầu khác") → khối "Hạng mục theo lĩnh vực" (mỗi nhóm: tên → trang nhóm; mỗi hạng mục: số hiệu, tên, phạm vi ngắn, liên kết) →
liên kết "AI trong công nghiệp" → Quy trình. Tiêu đề trang "Giải pháp" / "Solutions".

**Trang nhóm**: dùng `p2-dau-trang-<nhóm>.svg` (trường `hinh_dau_trang` đã có từ bước 2; kiểm lại: đúng cả bốn nhóm).

**Trang tổng hợp theo nhãn**: `nhan-cong-nghe.mjs` (một nguồn cho trang, `chi-muc-noi-dung.mjs`, bộ kiểm): `NGUONG_TRANG_NHAN = 3`,
`trangNhanBat` (bản ghi trang hiện được và nhãn có ≥ 3 hạng mục đang hiện), `DICH_NHAN` (IoT → 4.2, Bản sao số → 3.3). Khuôn dùng
chung `KhuonTrangNhan.vue` tự gom hạng mục và bài viết có nhãn (đọc dữ liệu, kèm tên nhóm); trang AI dùng khuôn này. Dưới ngưỡng: trang
không dựng sẵn (`diaChiChiTiet`) và là 404. Trang tự bật không lên menu (menu chỉ có liên kết AI). Thẻ nhãn ở trang hạng mục: kiểm lại,
AI → trang AI (khi bật), IoT → 4.2, Bản sao số → 3.3, không tự trỏ chính mình.

**Đường dẫn (breadcrumb)** theo menu: Giới thiệu, Năng lực, Đội ngũ, Đối tác: `Trang chủ / Về DTS / …` ("Về DTS" là chữ thường vì
không có trang tổng; `DauTrangCon` nay cho mục giữa không liên kết); Tài liệu, Hỗ trợ và bảo hành, sản phẩm: `Trang chủ / Sản phẩm / …`;
trang nhóm, hạng mục, AI: `Trang chủ / Giải pháp / [nhóm] / …`. Mục cha chỉ có liên kết khi trang đó đang hiện.

**Khác**: `nuxt.config.ts` thêm 8 tên trang i18n; `chi-muc-noi-dung.mjs` đọc trang khung, sản phẩm (dựng sẵn trang sản phẩm; trạng
thái địa chỉ cho Giới thiệu, Liên hệ, Chính sách, trang khung, sản phẩm); `useMucDangChon` có mục `ve-dts`, `san-pham`; `useHienThi`
khai kiểu `cheDo`. i18n: `menu.giaiPhap` "Giải pháp", `trang.giaiPhap` "Giải pháp"/"Solutions", khóa mới `menu.sanPham`, `veDts`,
`taiLieuTaiVe`, `tatCaGiaiPhap`, `tatCaSanPham`, `goiDien`, `chanTrang.*`, `khuonGiaiPhap.hangMucTheoNhom`, `soDoTrang.*`;
`scripts/nhap-csv.mjs` đánh dấu hai dòng CSV `chung-lap-lai-003`, `giai-phap-002` là cố ý khác CSV (`khac_csv`, không sửa CSV).
Móc ghi `chuyen-huong.json` trong `nuxt.config.ts`: khi có `DTS_THU_MUC_RA` chỉ ghi vào đúng thư mục đó (lần dựng đầu của bước 3 vẫn
ghi một file `.output/chuyen-huong.json` dù đã có chặn của bước 2; đã xóa file đó, không đụng file khác của `.output/`).

**Bộ kiểm** (không xóa mục; mục so ảnh v9 vẫn tạm bỏ qua):
- Mục mới **"Phase 2: menu, chân trang theo mục 3.1, 3.2 …"** (`kiemMenuChanTrang`, máy chủ tĩnh, vi/en, 1440 và 390): thứ tự mục cấp
  một (theo trạng thái của bản dựng), không "Theo công nghệ", nút kêu gọi, thứ tự ☎ · VI/EN · Liên hệ, `tel:` khớp `cai-dat.yml`,
  bảng Giải pháp: số cột phần tử và số cột lưới = số nhóm đang hiện, tên cột, đủ hạng mục, đúng một liên kết AI (0 khi trang AI tắt);
  Sản phẩm / Về DTS đủ bốn mục (bản thử); mọi liên kết menu + chân trang trả 200, đúng ngôn ngữ, có trang ở chế độ đó; điện thoại: nhóm
  gập là button đóng sẵn, bấm mở, liên kết mục cha của máy tính không lộ, Esc đóng và trả focus.
- Mục mới **"Phase 2: chạy thật — menu, chân trang không trỏ trang nháp"** (`kiemMenuChayThat`, đọc HTML dựng sẵn của bản chạy thật,
  bỏ nút đổi ngôn ngữ). Thử cố ý trên bản thử giả làm chạy thật: trượt với 40 lỗi (trỏ trang nhóm / hạng mục nháp).
- Sửa mục cũ theo cấu trúc mới: "Bản dịch hiện trên trang" (tên cột nhóm + danh sách hạng mục thay tên phụ ngôn ngữ kia), "Bàn phím"
  và `kiem-buoc-6` (chữ "Giải pháp"), "Tương phản đo bằng điểm ảnh" (rê chuột đúng nút Liên hệ đang hiện ở từng bề rộng),
  "Bàn phím mọi trang" (số lần Tab tối đa cộng thêm số liên kết trong các bảng menu đang ẩn — trước cố định +25, nay ba bảng có 28
  liên kết nên sót 3 phần tử cuối trang).

### Kết quả dựng và kiểm

Dựng vào thư mục tạm (không đụng `.output/` của bản thử ở cổng 3000):
- `npm run generate` (bản thử): thành công, 203 địa chỉ. `npm run build` (bản thử): thành công, 201. `DTS_CHE_DO=chay-that npm run build`:
  thành công, 99 địa chỉ.
- `nuxt typecheck`: đạt.
- Bản thử, chạy riêng (`--khong-dung --chi=…`), ĐẠT: Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu chữ CSV; Ngoặc vuông;
  Soát token; Phase 2: trùng mã; 301 máy chủ tĩnh; **menu, chân trang (mới)**; Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404; Bản dịch
  hiện trên trang; Bàn phím; Bề rộng, tràn ngang; SEO từng trang; Cấu trúc trang; Console sạch (36 trang); Tương phản và trợ năng (axe);
  Giảm chuyển động; Câu hỏi thường gặp; Trang chủ: câu chủ đề và các khối; Giảm chuyển động theo con trỏ; Trang bước 5: nội dung.
- Bản chạy thật, ĐẠT: chạy thật không lộ nháp (76 file); **chạy thật — menu, chân trang không trỏ trang nháp (mới; 42 trang, 320 liên
  kết)**; **menu, chân trang (mới)** (vi: Giải pháp là liên kết thường vì chưa nhóm nào duyệt; en: chỉ còn Trang chủ vì mọi trang en còn
  nháp); 301 máy chủ tĩnh; 301 bản máy chủ Node.
- **Còn trượt (có từ trước bước 3):** "Bàn phím mọi trang" — 19 lỗi ở `/lien-he`, `/en/contact`: Tab vào khung bản đồ Google nhúng
  (góp ý 5, 25/11) không có viền focus (focus nằm trong tài liệu của iframe, CSS `:focus` / `:focus-within` không khớp — đã thử). Không
  sửa ở bước này; cần JS đặt lớp khi iframe nhận focus, hoặc chấp nhận. Mục này chưa chạy ở bước 2.
- Không chạy cả bộ. Đã trả `bao-cao/kiem/ket-qua.*` về bản đã commit.
- Ảnh tự xem (thư mục tạm, chụp bằng Playwright, giảm chuyển động): bảng Giải pháp 1440 vi / en, 1024 en, menu điện thoại 390, chân trang,
  trang Giải pháp, AI, Sơ đồ trang, Giới thiệu, Năng lực, DTS Gateway, trang nhóm ở 1440 / 1024 / 390; console sạch.

### Quyết định tự chọn

1. **Bỏ dải "Yêu cầu khác" ở trang Giải pháp**: câu "Bài toán kỹ thuật chưa thuộc các lĩnh vực trên" trùng vai trò nhóm Thiết kế và
   phát triển theo yêu cầu. Trang chủ vẫn giữ dải (thuộc phần trang chủ bước 4 làm lại); `LuoiTheLinhVuc` có thuộc tính `yeuCauKhac`.
2. **Nút Liên hệ hai bản**: bản máy tính ở cụm phải sau VI/EN (đúng thứ tự mục 3.1), bản điện thoại cuối thẻ menu; mỗi bề rộng chỉ hiện
   một bản (cùng `data-nut-lien-he`).
3. **☎ chỉ là biểu tượng** (số trong `aria-label`, `title`): thanh menu 981–1100px không đủ chỗ cho cả số; điểm gãy chỉ được 640/980/1100.
4. **Mục cha "Về DTS" dẫn tới Giới thiệu** (mục 2.1 không có trang tổng Về DTS); trong sơ đồ trang và đường dẫn là chữ thường.
   Giải pháp, Sản phẩm dẫn tới trang tổng; trang tổng chưa hiện thì dẫn tới mục con đầu tiên. Trên điện thoại có thêm liên kết
   "Tất cả giải pháp" / "Tất cả sản phẩm" đầu nhóm (vì mục cha là nút gập).
5. **Nhóm không còn mục con**: còn trang tổng thì thành liên kết thường (không ▾), không còn thì ẩn (ví dụ chạy thật vi hiện nay: Giải
   pháp là liên kết thường vì chưa nhóm nào duyệt).
6. **Điện thoại: bảng Giải pháp chỉ có tên nhóm** và liên kết AI, không liệt kê 15 hạng mục (xem ở trang nhóm), để thẻ menu ngắn.
7. **Lọc trạng thái áp cho mọi mục menu trừ Trang chủ**, kể cả Liên hệ: chạy thật bản en hiện chỉ còn "Home" (mọi trang en còn `nhap`).
   Bước 7 sẽ không dựng bản en chưa duyệt.
8. **Tiêu đề trang khung là nháp** (`trang_thai: nhap`, kể cả Sơ đồ trang): theo luật "mục Claude soạn là nháp"; chạy thật các liên kết
   này ẩn cho tới khi duyệt.
9. **Tải hồ sơ năng lực** trỏ `…/san-pham/tai-lieu#tai-lieu-ho-so-nang-luc` (chưa có file PDF; dòng tài liệu hiện "Sắp có").
10. **Trang tổng hợp theo nhãn**: lượt này chỉ có bản ghi trang cho nhãn `ai`; nhãn khác muốn có trang thì thêm bản ghi nội dung (và mở
    rộng bộ `trang_ai`), khuôn và ngưỡng ba hạng mục dùng lại. Thẻ IoT / Bản sao số luôn dẫn về 4.2 / 3.3 theo mục 2.5, không đổi
    sang trang tổng hợp kể cả khi sau này bật.
11. Tiêu đề trang Tài liệu vẫn là "Tài liệu" (mục menu ghi "Tài liệu và tải về"); bước 5 đổi khi làm trang.

### Lỗi còn lại, việc dang dở

- "Bàn phím mọi trang": viền focus khung bản đồ Google ở trang Liên hệ (có từ góp ý 5, xem trên).
- Chưa chạy: Firefox / WebKit / Edge (menu), phóng to, tăng tương phản, màu cưỡng bức, Lighthouse, tương phản điểm ảnh, ảnh chụp
  phông với giao diện menu mới — để bộ kiểm đầy đủ cuối bước 4.
- `kiem/tao-anh-doi-chieu.mjs` và các mục so v9 còn theo menu Phase 1 (tạm bỏ qua tới bước 7).
- Khóa i18n `menu.tatCaLinhVuc`, `menu.moBangLinhVuc`, `menu.taiLieu`, `menu.tinTuc` không còn dùng (CSV còn trỏ tới; giữ).
- Trang khung chỉ có đầu trang và chỗ chờ; hình đầu trang Sản phẩm chưa có (bước 6).

### Việc chủ dự án cần kiểm tay

- Menu ở 1440 / 1024 / 390: bảng Giải pháp bốn cột, bảng Sản phẩm / Về DTS, nút ☎ chỉ biểu tượng, Liên hệ sau VI/EN.
- Chân trang mới; trang Giải pháp (bỏ dải "Yêu cầu khác", khối hạng mục theo lĩnh vực); trang AI; Sơ đồ trang.
- Tiêu đề tiếng Anh của trang khung và nhãn menu (nháp): "About DTS", "Documents and downloads", "Support and warranty",
  "Capabilities and process", "Partners · Clients · Certificates", "Terms of use".

## Vòng sửa 1 (theo soát độc lập, 1/12/2026)

### Đã sửa

1. **N1 — chạy thật dựng sẵn trang nháp (trả 200 với nội dung "Không tìm thấy").** `nuxt.config.ts`: `nitro.prerender.ignore` với
   hàm `boQuaKhiDungSan` — ở chế độ chạy thật, địa chỉ của một trang đã biết mà `hamCoTrang(chiMuc, 'chay-that')` trả false thì không
   dựng sẵn (cả `…/_payload.json`). Máy chủ tĩnh trả 404 vì không có file; máy chủ Node dựng động `KhongTimThay` với mã 404.
   `chi-muc-noi-dung.mjs`: bảng địa chỉ trang đơn / trang khung đưa ra cấp module, thêm `cacDiaChiDaBiet(chiMuc)`; `hamCoTrang` xét cả
   ngưỡng ba hạng mục của trang tổng hợp theo nhãn. Bản chạy thật nay 57 địa chỉ (trước 99): không còn /nang-luc, /doi-ngu, /doi-tac,
   /san-pham, /san-pham/ho-tro-bao-hanh, /san-pham/dts-*, /dieu-khoan-su-dung, /so-do-trang và mọi bản en có `en: nhap`.
   Gọi thử bản máy chủ Node chạy thật: `/`, `/gioi-thieu` 200; mọi trang khung, sản phẩm, trang AI, `/en/capabilities`, `/en/sitemap`,
   `/en/products` 404. Mục kiểm mới **"Phase 2: chạy thật — trang chưa duyệt không được dựng sẵn, gọi thử trả 404"**
   (`kiemKhongDungTrangNhap`): mọi địa chỉ đã biết chưa duyệt không có `index.html` và máy chủ trả 404; mọi địa chỉ đã duyệt có file.
   Hệ quả cần bước 7 xử lý: trang chỉ duyệt tiếng Việt (Giới thiệu, Liên hệ…) không còn bản en khi chạy thật nhưng nút đổi ngôn ngữ và
   hreflang của bản vi vẫn trỏ sang bản en (mục 7 điểm 5).
2. **N2.** `kiem-trang.mjs` và mọi chỗ trong `kiem/`: `#bang-linh-vuc` → `#bang-giai-phap`. "Tương phản đo bằng điểm ảnh" chạy riêng
   (kết quả bên dưới).
3. **S1 — menu theo mẫu "disclosure navigation" (WAI-ARIA APG, mục cha có liên kết).** Mục cha vẫn là liên kết tới trang tổng của nhóm;
   cạnh đó là nút ▾ (`button` 26 × 32px — axe target-size WCAG 2.5.8 —, `aria-expanded`, `aria-controls`, nhãn "Mở danh sách Giải pháp").
   Bảng mở thì `visibility` đổi ngay (không chuyển tiếp) để ↓ đưa focus vào mục đầu được ngay; đóng vẫn mờ dần. Focus không tự mở bảng; Enter / Space
   trên nút ▾ mở / đóng; ↓ trên liên kết hoặc nút ▾ mở và vào mục đầu; ↑ ở mục đầu trả về nút ▾; Esc đóng và trả focus về nút ▾. Bảng
   đóng thì các mục trong bảng không nhận focus: Tab từ nút ▾ sang thẳng mục cấp một kế tiếp. Rê chuột vẫn mở. Chọn nút ▾ riêng thay vì
   bắt Enter trên liên kết, vì Enter trên liên kết phải giữ nghĩa "đi tới trang" (mẫu APG). Mục "Bàn phím mọi trang" trả về kiểm chặt
   như trước (+25 lần Tab, bỏ phần nới của vòng đầu). "Bàn phím" (`kiem-trang.mjs`) và Firefox/WebKit/Edge (`kiem-buoc-6.mjs`) viết
   lại theo mẫu mới: focus không mở; Enter, Space mở; aria-expanded; ↓ vào bảng; Esc trả focus về nút ▾; bảng đóng thì Tab sang
   "Sản phẩm". axe "mở bảng lĩnh vực" mở bằng Enter trên nút ▾.
4. **S2 — viền focus bản đồ Liên hệ.** `BanDo.vue`: bọc iframe trong `.khung-ban-do`, luật `.khung-ban-do:focus-within iframe`
   (viền 3px `--mau-xanh-phu`, offset 2px như `:focus-visible` chung của `goc.css` trên nền sáng; dự án không dùng `--mau-xanh-sang`
   cho viền focus nền sáng), `scroll-margin-top` bằng chiều cao menu nổi. Thử trên Chrome: khi focus nằm trong tài liệu của iframe,
   `:focus-within` của khung bọc **không** khớp (và `:focus` của iframe cũng không), nên thêm lớp `dang-focus` đặt bằng JS: cửa sổ mất
   focus vào chính iframe này thì bật, focus quay lại trang thì tắt.
5. **S3 — khuôn trang tổng hợp theo nhãn dùng chung thật.** Bộ nội dung `trang_nhan` (`content/trang-nhan/<ma>.yml`, trường `nhan`
   trong ai / iot / ban-sao-so; file AI chuyển từ `content/trang/` sang, thêm `nhan: ai`). Chỉ mục, tra cứu, dựng sẵn duyệt danh sách
   trang nhãn (`trangNhan`; loại `trang-nhan`); `trangNhanBat` đọc `trang.nhan`; bỏ `NHAN_CUA_TRANG` viết cứng. Tiêu đề khối
   `t('khuonGiaiPhap.hangMucTheoNhan' / 'baiVietTheoNhan', { nhan: t('congNghe.<nhan>') })`. Liên kết menu chỉ cho nhãn trong
   `NHAN_TREN_MENU = ['ai']`. Vẫn chỉ có trang AI.
6. **S4.** `kiemMenuChanTrang` kiểm khối Thông tin công ty (tên, địa chỉ, điện thoại, email của `cai-dat.yml`) và đủ bốn liên kết dòng
   cuối mục 3.2 (tên, địa chỉ, thứ tự; chạy thật chỉ những trang đã duyệt). `kiemMenuChayThat` đọc thêm danh sách `[data-so-do-trang]`.
7. **S5 — mã chết.** Bỏ khóa `soDoTrang.duAnBaiViet`, `menu.moBangLinhVuc` (không có dòng CSV), `khuonGiaiPhap.hangMucAi`,
   `baiVietAi`; token `--rong-bang-linh-vuc`, `--co-chu-mo-ta-menu` và luật `.mm i`. Giữ `--mau-chu-mo-ta-menu` (còn dùng) và
   `menu.tatCaLinhVuc`, `menu.taiLieu`, `menu.tinTuc` (CSV còn trỏ tới).
8. **`.output/chuyen-huong.json`.** File lại xuất hiện lúc 00:42 (không phải từ lệnh dựng vào thư mục tạm nào của bước 3; nhiều khả năng
   từ một tiến trình Nuxt khác chạy trong thư mục dự án). Đã xóa (chỉ file này; không file nào khác trong `.output/` mới hơn bản thử
   30/11 09:41). Móc ghi nay chỉ chạy khi tiến trình là `nuxt build` / `nuxt generate` (`LA_LENH_DUNG`), và khi có `DTS_THU_MUC_RA` thì
   chỉ ghi vào đúng thư mục đó. Sau ba lần dựng của vòng này: `.output/chuyen-huong.json` không có.
9. **Cột lệch ở 990–1100px.** Bảng Giải pháp (menu) và khối "Hạng mục theo lĩnh vực": tên nhóm và danh sách là hai hàng `subgrid` chung,
   danh sách các cột bắt đầu cùng một đường dù tên nhóm xuống dòng.
10. **Viết hoa chân trang en:** "Download Company Profile · Privacy Policy · Terms of Use · Sitemap"; tiêu đề en của trang khung, nhãn
    menu theo Title Case ("Documents and Downloads", "Support and Warranty", "Capabilities and Process").

### Kết quả kiểm vòng sửa 1

- Dựng vào thư mục tạm: `generate` bản thử 203 địa chỉ; `build` bản thử 201; `DTS_CHE_DO=chay-that build` 57. `.output/` không có file mới.
- `nuxt typecheck`: đạt.
- Bản thử, chạy riêng, ĐẠT: Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu chữ CSV; Ngoặc vuông; Soát token; bảy mục
  Phase 2 (trùng mã; không lộ nháp và menu chạy thật — ghi "chỉ áp cho chạy thật"; 301 máy chủ tĩnh; menu, chân trang; trang chưa duyệt
  không dựng — ghi "chỉ áp cho chạy thật"; 301 bản máy chủ Node); Liên kết nội bộ, hreflang, 404; Bản dịch hiện trên trang; Bề rộng;
  **Bàn phím** (mẫu disclosure mới); **Bàn phím mọi trang** (kiểm chặt như trước, gồm bản đồ Liên hệ); **Tương phản và trợ năng
  (axe)**; **Tương phản đo bằng điểm ảnh**; Giảm chuyển động (hai mục); Câu hỏi thường gặp; SEO từng trang; Cấu trúc trang; Console
  sạch (36 trang); Trang chủ: câu chủ đề và các khối; Trang bước 5: nội dung.
- Bản chạy thật, ĐẠT: bảy mục Phase 2, trong đó "trang chưa duyệt không được dựng sẵn, gọi thử trả 404" (máy chủ tĩnh) và 301 bản máy
  chủ Node; gọi tay bản máy chủ Node: các trang khung, sản phẩm, trang AI, bản en khung đều 404.
- "Tương phản đo bằng điểm ảnh" có hai lần trượt trong vòng này:
  (a) 390px trang nhóm / hạng mục: tên phụ đầu trang đè lên hình `p2-dau-trang-*` (3,5–3,9:1; có từ bước 2). Đã sửa: ≤640px hình đầu
  trang con mờ hơn (opacity .5 → .3, `DauTrangCon.vue`).
  (b) 390px trang chủ, dải lĩnh vực khi quầng theo con trỏ chạy: 4,32:1 một lần, chạy lại thì đạt. Phép đo phụ thuộc vị trí hạt ngẫu
  nhiên; dải này thuộc trang chủ (bước 4 làm lại) — ghi lại để bước 4 xem.
- Đã trả `bao-cao/kiem/ket-qua.*` về bản đã commit. Không chạy cả bộ.
- Ảnh tự xem (1440 / 990 / 390, vi và en; menu Giải pháp mở, bảng Sản phẩm / Về DTS, menu điện thoại, chân trang, trang Giải pháp, AI,
  Sơ đồ trang): thư mục tạm `scratchpad/anh-v1`. Ở 990px cột hạng mục của bảng Giải pháp và khối "Hạng mục theo lĩnh vực" thẳng hàng.

### Còn lại sau vòng sửa 1

- Chạy thật: trang chỉ duyệt tiếng Việt không còn bản en nhưng nút đổi ngôn ngữ / hreflang bản vi vẫn trỏ sang (bước 7). Máy chủ Node
  vẫn dựng động bản en của trang đơn Phase 1 (Giới thiệu, Liên hệ…) với mã 200 nếu được gọi thẳng: các trang này chưa đọc trạng thái
  (chỉ trang khung, trang chi tiết đọc) — bước 7.
- Firefox / WebKit / Edge (mục b đã viết lại theo mẫu disclosure) chưa chạy.

## Soát độc lập (điều phối viên dán vào)

Một agent chưa thấy quá trình dựng đã soát: dựng hai chế độ, gọi thử 80 liên kết menu, chân trang, sơ đồ trang; thử bàn phím ở 390 và 1440; xem ảnh ở năm bề rộng.
- Nghiêm trọng (đã sửa ở vòng 1): chạy thật, trang khung nháp vẫn dựng sẵn và trả 200; mục kiểm tương phản trỏ id cũ `#bang-linh-vuc`.
- Nên sửa (đã sửa ở vòng 1): bảng menu tự mở khi focus (thêm 28 lần Tab mỗi trang), đổi sang mẫu disclosure của WAI; viền focus bản đồ Liên hệ;
  khuôn trang nhãn chưa thật sự dùng chung; hai chỗ hở của bộ kiểm chân trang và sơ đồ trang; mã chết; cột lệch ở 990–1100px; viết hoa chân trang en.
- Xác nhận đúng: menu đúng mục 3.1, bảng Giải pháp 4 cột, 15 hạng mục, một liên kết AI, không "Theo công nghệ", không Tuyển dụng; địa chỉ đúng mục 2.1;
  trợ năng menu điện thoại; bộ kiểm mới bắt được 7 lỗi cố ý; 11 quyết định tự chọn không trái bản quyết định.
- Điều phối viên: xem ảnh bảng Giải pháp ở 1440, 990, 390 sau vòng sửa; `.output/chuyen-huong.json` không còn.
- Chủ dự án nên xem: ở điện thoại, hình đầu trang nhóm và hạng mục mờ hơn (độ đậm .3) để chữ tên phụ đủ tương phản.
- Để bước 7: chạy thật, nút đổi ngôn ngữ và hreflang của trang chỉ duyệt tiếng Việt còn trỏ bản en (404); trang đơn Phase 1 bản en chưa đọc trạng thái.
