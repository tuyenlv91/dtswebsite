# Phase 2 – Bước 2: Mô hình nội dung, trạng thái và địa chỉ

30/11/2026. Theo `KE-HOACH-PHASE-2.md` bước 2, mục 2, 3; bản quyết định mục 2, 5, 6, 7 (điểm 1–5), 12.2, 13, 16; DEC-57, DEC-62.

## Phiếu mở

**Mục tiêu.** Đổi mô hình nội dung sang Phase 2 (nhóm, 15 hạng mục, mã tiếng Anh riêng, trạng thái từng ngôn ngữ, các bộ mới),
một trang phẳng `/giai-phap/<mã>` cho nhóm, hạng mục, trang AI; bảng chuyển hướng 301 dùng chung; hàm "mục này có hiện không"
cho bước 3–5. Website vẫn dựng được ở cả hai chế độ.

**Phạm vi.** `mo-hinh-noi-dung.mjs`, `content/`, trang và thành phần đang đọc lĩnh vực / hạng mục cũ, `nuxt.config.ts`,
máy chủ tĩnh và bộ kiểm.

**Không làm.** Menu sáu mục, chân trang mục 3.2, trang AI đầy đủ (bước 3); trang chủ bảy khối (bước 4); trang Sản phẩm, Về DTS,
Kiến thức, tám bài (bước 5); hình, biểu tượng lục giác mới, xóa hình An toàn thông tin (bước 6); bộ kiểm chạy thật, SEO khung (bước 7);
nội dung trang nhóm, hạng mục (bước 8). Không sửa CSV, `tai-san/`, bản quyết định.

**Tiêu chí đạt (kiểm được).**
1. `npm run generate` và `npm run build` (thư mục ra riêng) thành công ở chế độ bản thử; một lần chế độ chạy thật thành công.
2. Có 4 trang nhóm, 15 trang hạng mục, trang AI ở cả `/giai-phap/<mã>` và `/en/solutions/<mã-en>`; nút đổi ngôn ngữ, hreflang
   nối đúng cặp; mã tiếng Việt trên địa chỉ tiếng Anh (và ngược lại) là 404.
3. Không trang nào trỏ tới An toàn thông tin, trang lồng cũ, `/tin-tuc`, `/tai-lieu`.
4. 12 dòng chuyển hướng trả 301 đúng đích trên máy chủ tĩnh và bản máy chủ Node.
5. Chạy thật: trang nhóm / hạng mục nháp không được dựng, trả 404, không có liên kết trỏ tới.
6. Mục kiểm thêm và mục kiểm đã sửa đều đạt.

## Phiếu duyệt

### Đã làm

**Mô hình nội dung** (`mo-hinh-noi-dung.mjs`, `content.config.ts` đọc chung):
- Bỏ `LINH_VUC`, `LOAI_HANG_MUC`, `en_da_duyet`. Mọi bộ có `trang_thai: { vi, en }` (`nhap` | `da-duyet`). Bộ có trang riêng
  (nhóm, hạng mục, trang AI, dự án, bài viết, sản phẩm) có `ma` (mã nội bộ = tên file, địa chỉ tiếng Việt) và `ma_en`.
- `nhom` (`content/nhom/*.yml`): `nhu_cau`, `tom_tat` (câu khối 2 mục 4), hình p2, `lien_quan`. Số nhóm đọc từ content (3–5).
- `hang_muc` (`content/hang-muc/<ma>.md`, một tầng): `nhom`, `thu_tu`, `so_hieu`, `pham_vi` (nháp mục 2), `cong_nghe`
  (`ai` | `iot` | `ban-sao-so`), `lien_quan` (`ma` + câu `khac_biet`), `bieu_tuong` (chưa đủ 15, bước 6), `cau_hoi`.
- `trang_ai` (`content/trang/ai-trong-cong-nghiep.yml`, `ai-in-industry`): giữ chỗ trong không gian `/giai-phap/<mã>`.
- Bộ mới: `san_pham` (DTS Gateway, DTS Monitor; thông số `[cần kỹ sư DTS xác nhận]`), `doi_tac`, `khach_hang`, `chung_chi`,
  `doi_ngu` (`ho_ten`, `anh` để trống; ẩn danh theo nhóm chuyên môn), `cau_hoi`. Dữ liệu mẫu có `mau: true`, chữ trong ngoặc vuông.
  Không có bộ `tinh_huong`.
- `bai_viet` → `content/bai-viet/`, loại `bai-viet-ky-thuat` | `tin-tuc-su-kien`; sáu bài mẫu Phase 1 đã xóa. Trang Tin tức
  thành `kien_thuc_trang`. `du_an`: `linh_vuc` → `nhom`, `ban_nhap` → `mau`, thêm `ma_en`.
- Bản tiếng Anh nội dung dài: đúng câu `CHO_BAN_EN` = `[English draft pending Vietnamese approval]`.

**Nội dung:** 4 nhóm, 15 hạng mục đúng thứ tự mục 2.1–2.4 (tên 1.2 "Hệ thống quản lý năng lượng theo ISO 50001"), nhãn
`cong_nghe` (ai: 1.1, 1.2, 2.3, 3.1, 3.4, 4.1; iot: 1.1, 4.2; ban-sao-so: 3.3), ba cặp `lien_quan` mục 2.6 ở cả hai phía
(1.2 ↔ 1.4; nhóm Phần mềm ↔ 4.1; 2.4 ↔ 3.2). Mọi mục Claude soạn: `nhap`. Xóa lĩnh vực An toàn thông tin, mọi hạng mục cũ.

**Trạng thái và chế độ:** `trang-thai.mjs` (thuần JS: `coHien`, `cheDoTuBien`), `app/composables/useHienThi.ts`
(`coHien(muc)`, `loc(ds)` theo ngôn ngữ đang xem — hàm dùng chung cho bước 3–5), `chi-muc-noi-dung.mjs` (Node: đọc content/
để lập danh sách dựng sẵn và trạng thái của một địa chỉ).

**Trang phẳng** `app/pages/giai-phap/[ma].vue` (tên trang `giai-phap-ma`): tra theo mã của ngôn ngữ đang xem; khung mục 5
(nhóm: Tổng quan → Các hạng mục → Sản phẩm → Dự án, bài viết → Liên quan; hạng mục: Nhu cầu → Giải pháp và sơ đồ → Phạm vi →
Kết quả bàn giao → Ứng dụng AI (nếu nhãn ai) → Sản phẩm → Câu hỏi thường gặp → Liên quan; liên hệ là dải kêu gọi chung). Khối
chưa có nội dung hiện `[cần bổ sung nội dung]` (cai-dat.yml `nhan.cho_noi_dung`). Nhãn công nghệ: AI → trang AI, IoT → 4.2,
Bản sao số → 3.3. Bỏ hai trang lồng cũ và ba thành phần chỉ trang cũ dùng (`KhoiSanPham`, `DongDichVu`, `KhoiGiaiPhapSoDo`).
`app.vue` đặt tham số hai ngôn ngữ bằng `useSetI18nParams` (từ `useThamSoNgonNgu`) trước khi dựng menu và head → nút đổi ngôn
ngữ và hreflang đúng ngay trong HTML dựng sẵn. Cùng cơ chế cho `/kien-thuc/<mã>` và `/du-an/<mã>`.

**Địa chỉ khác:** `/tin-tuc` → trang `/kien-thuc` (`/en/knowledge`, khuôn tạm của trang Tin tức), `/tai-lieu` →
`/san-pham/tai-lieu` (`/en/products/downloads`).

**Chuyển hướng 301:** `chuyen-huong.mjs` (12 dòng mục 2.2, đích giải theo chế độ, lùi về trang cha; trang chủ là chỗ lùi
cuối). Dùng ở `nuxt.config.ts` (routeRules), `kiem/may-chu-tinh.mjs` (trả 301 trước khi tìm file), bộ kiểm. Lúc dựng,
bảng đã giải ghi ra `<thư mục ra>/chuyen-huong.json` (cạnh `public/`, không phục vụ ra ngoài).

**Lưới, menu, trang chủ, chân trang:** `LuoiTheLinhVuc` dùng nhóm (lọc theo `useHienThi`), `TheLinhVuc` kiểu `phase2`, lưới
`repeat(var(--so-cot))` với số cột = số nhóm (3–5), quy tắc "thẻ khác lùi lại" chuyển từ Bảng duyệt hình vào lưới. Hình
`p2-linh-vuc-*`, `p2-dau-trang-*` chép sang `app/assets/hinh/` (giữ bản ở `hinh-duyet/`). Bảng lĩnh vực trên menu, dải lĩnh vực
đầu trang chủ, chân trang, liên kết trong hình ba tầng, nút "giải pháp tiêu biểu" đọc nhóm và bỏ nhóm chưa hiện. Menu: "Tài liệu"
→ `/san-pham/tai-lieu`, "Kiến thức" thay "Tin tức và sự kiện" (menu sáu mục: bước 3). Màu của hiệu ứng "Bừng sáng" chuyển vào
`token.css` (soát token trước đó trượt vì `rgba()` trong `TheLinhVuc.vue`).

**Bộ kiểm:**
- Thêm `kiem/kiem-phase-2.mjs` và ba mục: trùng mã trong từng ngôn ngữ (cả trùng với địa chỉ nguồn chuyển hướng, nhóm 3–5,
  tham chiếu `nhom`, `lien_quan`); 12 dòng 301 trên máy chủ tĩnh; 12 dòng 301 trên bản máy chủ Node (routeRules).
- Tạm bỏ qua có lý do (`TAM_BO_QUA` trong `chay-kiem.mjs`): năm mục so với v9 (ảnh chụp chung, khung menu, trang lĩnh vực,
  trang chủ, trang bước 5) ("Trang bước 5: nội dung" bật lại ở vòng sửa 1); hai mục "Quy tắc mở rộng" (khuôn co_trang_rieng và mẫu
  thử tin-tuc của Phase 1; bước 5, 7 viết lại).
- Mục console: số trang đọc từ danh sách trang (`MOI_TRANG`); bỏ dòng console của khung bản đồ Google nhúng (bên thứ ba).
- Sửa theo mô hình mới: `cau-hinh.mjs` (danh sách trang đọc từ content: 4 nhóm, hạng mục đầu mỗi nhóm, trang AI; 404 mới gồm
  mã tiếng Việt trên địa chỉ tiếng Anh và ngược lại; `THU_MUC_RA` theo `DTS_THU_MUC_RA`), `kiem-noi-dung.mjs` (trang_thai,
  nhóm, chỗ chờ Phase 2, đích CSV đã mất chỉ ghi chú, bỏ `title` Studio tự thêm), `kiem-trang.mjs`, `kiem-linh-vuc.mjs`
  (SEO, câu hỏi thường gặp, danh sách trang), `kiem-trang-chu.mjs`, `kiem-buoc-6.mjs`, `kiem-studio.mjs`
  (`DTS_THU_MUC_MAY_CHU`).

### Kết quả kiểm

Dựng thử vào thư mục tạm ngoài `.output/` (không đụng bản thử ở cổng 3000):
- `npm run generate` (bản thử): thành công, dựng sẵn 166 địa chỉ; có 4 nhóm, 15 hạng mục, trang AI ở cả hai địa chỉ.
- `npm run build` (bản thử): thành công, 164 địa chỉ.
- `DTS_CHE_DO=chay-that npm run build`: thành công, 70 địa chỉ; không trang nhóm / hạng mục / trang AI / dự án nào được dựng
  (đều `nhap`), máy chủ Node trả 404 cho `/giai-phap/nang-luong`, `/en/solutions/energy-management`, `/giai-phap/mes`,
  `/giai-phap/ai-trong-cong-nghiep`, `/du-an/mau-1`, `/noi-bo/duyet-hinh`; `/`, `/en`, `/giai-phap` trả 200 và không có liên
  kết nào tới trang chi tiết; 12 dòng 301 đúng đích đã lùi (dòng 1 → `/giai-phap`; dòng 6–12 → `/en` vì mọi bản tiếng Anh còn nháp).
- `nuxt typecheck`: đạt. HTML dựng sẵn: hreflang, canonical, nút đổi ngôn ngữ nối đúng `/giai-phap/<ma>` ↔ `/en/solutions/<ma_en>`,
  không lặp thẻ; trang 404 không có hreflang / canonical.

Chạy riêng (`node kiem/chay-kiem.mjs --khong-dung --chi=…` trên bản dựng tạm, `DTS_THU_MUC_RA`, `DTS_THU_MUC_MAY_CHU`), đều ĐẠT:
Kiểm kiểu; Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu chữ CSV; Ngoặc vuông; Soát token; ba mục Phase 2
(trùng mã; 301 máy chủ tĩnh; 301 bản máy chủ Node); Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404; Bản dịch hiện trên trang;
Câu hỏi thường gặp; SEO từng trang; Trang chủ: câu chủ đề và các khối; Cấu trúc trang; Console sạch (36 trang).
Các mục tạm bỏ qua ghi BỎ QUA kèm lý do. Không chạy cả bộ `npm run kiem` (theo phiếu giao việc). Sau khi chạy, đã trả
`bao-cao/kiem/ket-qua.*` về bản đã commit (lượt chạy riêng ghi đè file này).

Xem bằng mắt trên máy chủ phát triển (cổng 3100): trang Giải pháp 1440 (bốn cột, thẻ Phase 2), trang nhóm Phần mềm,
hạng mục 1.2 (đủ khối, liên quan 1.4), trang AI (sáu hạng mục nhãn ai), `/en/solutions/energy-management`.

### Quyết định tự chọn

1. **Phạm vi 1.4:** bỏ cụm "kiểm toán năng lượng là một phần của gói dịch vụ trọn gói" trong cột Phạm vi của bản quyết định,
   vì dễ đọc thành DTS trực tiếp kiểm toán (DEC-52, phiếu giao việc). Câu còn lại: "Hệ thống đo đếm, số liệu, mô hình quản lý năng
   lượng, hồ sơ báo cáo và kế hoạch phục vụ nghĩa vụ của cơ sở sử dụng năng lượng trọng điểm [cần đối chiếu Luật 77/2025/QH15…]".
2. **Trạng thái nội dung Phase 1 còn giữ** (trang Giới thiệu, Liên hệ, Chính sách, trang chủ, Giải pháp, Dự án, Tài liệu,
   cai-dat, bốn tài liệu): `vi: da-duyet` (câu tiếng Việt đã duyệt qua CSV ở Phase 1), `en: nhap` (từ `en_da_duyet: false`).
   Dự án mẫu: `nhap` cả hai. Ở bước 2 các trang đơn này vẫn luôn được dựng; bỏ bản en chưa duyệt khi chạy thật là việc bước 7.
3. **Chế độ chạy thật ở bước 2** áp cho trang chi tiết (nhóm, hạng mục, trang AI, bài viết, dự án) và mọi nơi liệt kê chúng
   (lưới, menu, chân trang, dải đầu trang chủ, danh sách dự án / bài viết). Liên kết cố định tới nhóm (hình ba tầng, nút giải pháp
   tiêu biểu) lùi về `/giai-phap` khi nhóm chưa hiện.
4. **Chuyển hướng:** trang chủ của ngôn ngữ luôn là chỗ lùi cuối; `/san-pham` chưa có ở bước 2 nên dòng 5, 12 ở chạy thật lùi
   tới `/san-pham/tai-lieu` hoặc trang chủ theo trạng thái. Trang "meta refresh" Nitro tự dựng cho dòng chuyển hướng (bản tĩnh) để
   nguyên; máy chủ tĩnh của bộ kiểm trả 301 trước khi tìm file.
5. **`ma_en` của dự án mẫu** = mã tiếng Việt (`mau-1`…); `ma_en` sản phẩm giữ nguyên tên (mục 2.1 bản kế hoạch).
6. **Trường MẪU** đặt tên `mau` cho mọi bộ (đổi `ban_nhap` của dự án) để bước 7 soát chung "trang đã duyệt không còn MẪU".
7. **Câu hỏi thường gặp mẫu:** hai câu hỏi của hạng mục Giám sát điện năng Phase 1 (câu hỏi đã duyệt, câu trả lời còn chờ) chuyển
   vào bộ `cau_hoi`, gắn với 1.1. Không bịa câu mới.
8. **Danh sách trang của bộ kiểm:** 4 nhóm + hạng mục đầu của mỗi nhóm + trang AI (không đủ 15 hạng mục) để mục chạy từng trang
   (axe, Lighthouse, bàn phím…) không kéo dài bộ kiểm; 15 hạng mục cùng một khuôn. Bộ kiểm có 36 trang (trước 28).
10. **Nhãn `iot` cho 1.1** (ngoài 4.2 bản quyết định nêu): 1.1 thu thập dữ liệu tại điểm đo qua gateway (thiết bị IoT công nghiệp,
   DTS Gateway), nên gắn thêm `iot` là "nơi hợp lý" theo phiếu giao việc. Nhãn chỉ để gom; ở trang 1.1 nhãn IoT dẫn về 4.2.
9. Giữ khóa i18n `menu.tinTuc`, `trang.tinTuc` (CSV còn trỏ tới), thêm `menu.kienThuc`, `trang.kienThuc`, `khuonGiaiPhap.*`,
   `congNghe.*`.

### Lỗi còn lại, việc dang dở

- Chưa chạy các mục kiểm trình duyệt nặng (axe, tương phản điểm ảnh, bàn phím mọi trang, phóng to, Firefox/WebKit/Edge,
  Lighthouse, chuyển động) trên giao diện mới; đã sửa danh sách trang và đường dẫn cứng của chúng nhưng chưa chạy. Bộ kiểm đầy đủ
  chạy ở cuối bước 4 theo bản kế hoạch. Danh sách trang tăng từ 28 lên 36 nên bộ kiểm đầy đủ sẽ lâu hơn.
- `kiem/mau-thu/*` (mẫu thử của hai mục "Quy tắc mở rộng") vẫn theo mô hình Phase 1; hai mục đang tạm bỏ qua.
- `kiem/tao-anh-doi-chieu.mjs` (công cụ tạo ảnh so v9, không phải mục kiểm) còn địa chỉ Phase 1; bước 7 thay mốc.
- Hình An toàn thông tin, `kiem-toan-nang-luong.svg`, hình lĩnh vực Phase 1 còn trong `app/assets/hinh/` nhưng không trang nào
  dùng (bước 6 xóa). Tài liệu "Mẫu báo cáo kiểm toán" (`content/tai-lieu/`) còn nguyên: bước 5 xét lại theo DEC-52.
- Trang chủ còn khối "Giải pháp tiêu biểu" và dải lĩnh vực Phase 1 (bước 4); khối Cập nhật ẩn vì chưa có bài viết (bước 5).
- Trang `/kien-thuc` hiện trống (không có bài); `/san-pham` chưa có (bước 5).
- Ở chế độ chạy thật, các trang đơn (trang chủ, Giới thiệu, Liên hệ…) vẫn dựng cả bản tiếng Anh dù `en: nhap`; bỏ bản en
  chưa duyệt và hreflang của nó là việc bước 7 (mục 7 điểm 5). Nút đổi ngôn ngữ trên trang chi tiết đã duyệt ở một ngôn ngữ
  cũng để bước 7 xử lý.
- Mục console bỏ dòng log của khung bản đồ Google nhúng (`maps.gstatic.com`, "Search endpoint requested!") — dòng này do Google
  ghi, có từ trước bước 2.

### Việc chủ dự án cần kiểm tay

- Trang Giải pháp ở 1440 / 390: lưới bốn thẻ Phase 2, hiệu ứng "Bừng sáng" và "thẻ khác lùi lại".
- Một trang nhóm, một trang hạng mục (khung): thứ tự khối theo mục 5, chỗ chờ ngoặc vuông, cặp liên quan 1.2 ↔ 1.4.
- Cột mã tiếng Anh (bảng 2.1 bản kế hoạch) — sau chạy thật đổi mã phải thêm chuyển hướng.
- Câu phạm vi 1.4 (quyết định tự chọn 1).

## Vòng sửa 1 (theo soát độc lập, 30/11/2026)

### Đã sửa

1. **Còn "An toàn thông tin", "Kiểm toán năng lượng" trên trang thật.** `trang/trang-chu.yml` mô tả màn đầu (home-003, cũng là
   meta description): thay bằng dòng phụ mục 1.2 bản quyết định (đã chốt); bản en là câu giữ chỗ. `trang/lien-he.yml` lựa chọn nhu
   cầu: bốn nhóm Phase 2 + "Hợp tác" (en tương ứng). Grep bản generate: không còn "an toàn thông tin" / "information security";
   "kiểm toán năng lượng" / "energy audit" chỉ còn ở khối "Giải pháp tiêu biểu" của trang chủ (lợi ích thứ ba; bước 4 bỏ cả khối,
   DEC-47) và tài liệu "Mẫu báo cáo kiểm toán năng lượng" (bước 5 xét lại theo DEC-52).
2. **File thừa `.output/chuyen-huong.json`.** Không phải do máy chủ phát triển mà do phiên Nitro phụ dựng sẵn trang (preset
   `nitro-prerender`, thư mục ra mặc định `.output/`) trong lúc `npm run build` / `generate` vào thư mục tạm. Móc `close` nay bỏ qua cả
   `nitro.options.dev` và preset `nitro-prerender`; đã xóa file thừa (không đụng file khác trong `.output/`). Dựng lại ba lần: không
   còn file trong `.output/`, ba thư mục tạm đều có `chuyen-huong.json`.
3. **Chạy thật lộ dữ liệu nháp trong `_payload.json`.** `trang-thai.mjs` thêm `locDuLieu` (chạy thật: bỏ bản ghi chưa duyệt ở cả hai
   ngôn ngữ; giữ bản ghi đã duyệt ít nhất một ngôn ngữ để nối mã), `useHienThi().locDuLieu`; gọi ngay trong hàm tải của
   `taiNoiDungChung` (nhóm, chỉ mục hạng mục, trang AI, mã dự án / bài viết), danh sách dự án, bài viết (trang chủ, Kiến thức), hạng mục
   của nhóm và câu hỏi thường gặp ở `[ma].vue`. Chưa bỏ trường của ngôn ngữ chưa duyệt trong bản ghi đã duyệt một ngôn ngữ (hiện không
   có bản ghi nào như vậy; bước 7). Mục kiểm mới **"Phase 2: chạy thật không lộ nội dung nháp (HTML, _payload.json)"**
   (`kiemKhongLoNhap`): trên bản dựng chạy thật, không file HTML / `_payload.json` nào chứa tên, phạm vi hạng mục, mô tả / nhu cầu
   nhóm, mô tả trang AI còn nháp (không xét tên nhóm vì đó cũng là lựa chọn của biểu mẫu Liên hệ). Thư mục bản chạy thật:
   `DTS_THU_MUC_CHAY_THAT`, hoặc bản đang kiểm nếu dựng với `DTS_CHE_DO=chay-that`; bản thử thì mục ghi "chỉ áp cho chạy thật".
   **Còn lại (bước 7):** `__nuxt_content/*/sql_dump` (bản sao cơ sở dữ liệu Nuxt Content cho trình duyệt) vẫn chứa mọi nội dung,
   kể cả nháp; mục kiểm chưa xét thư mục này.
4. **Ghi nhận (không sửa mã):** ở chế độ chạy thật, bảng chuyển hướng coi các trang đơn tiếng Anh (`/en/solutions`, `/en/knowledge`,
   `/en/products/downloads` — `en: nhap`) là chưa duyệt nên dòng 6–12 lùi về `/en`, trong khi bản dựng vẫn dựng các trang đó. Bước 7
   sửa hai phía cùng lúc (không dựng bản en chưa duyệt, mục 7 điểm 5).
5. **Mục "Trang bước 5: nội dung đủ vi/en" bật lại** (bỏ khỏi `TAM_BO_QUA`): Tài liệu ở `/san-pham/tai-lieu`,
   `/en/products/downloads`; bỏ phần Tin tức và bài viết; dự án dùng `mau`, `ma_en`. Sửa thêm một chỗ lệch có từ góp ý 5 (25/11):
   câu `ban_do` nay là tên (title) của khung bản đồ Google, không còn là chữ trên ô chờ — mục so tên khung.
6. **Mục kiểm 301 so với bảng cố định** `MONG_DOI_2_2` chép từ KE-HOACH-PHASE-2.md mục 2.2 (12 cặp nguồn → đích), cho cả
   `chuyen-huong.mjs` lẫn bảng trong bản dựng. Thử cố ý đổi đích dòng 7 thành `/en/solutions/enterprise-ai-assistant`: mục trượt với
   3 lỗi (thiếu dòng đúng, có dòng lạ, bảng bản dựng khác bảng giải lại); đã hoàn lại.
7. **"Quý khách", "dự toán".** `cai-dat.yml` (mô tả quy trình), `trang/giai-phap.yml`, `trang/trang-chu.yml` (mô tả khối lĩnh vực;
   bỏ luôn "Bốn lĩnh vực"), `vi.json` 8 chỗ (trang lỗi, biểu mẫu Liên hệ): viết lại với "doanh nghiệp" hoặc bỏ chủ ngữ cho tự nhiên.
   Năm bước Quy trình (`cai-dat.yml`, `quy_trinh.buoc[].ket_qua`) thay bằng câu chữ khối 4 mục 4 (đã chốt), bước Hỗ trợ vận hành có
   `[cần bổ sung thời hạn bảo hành]`; bản en là câu giữ chỗ. Các khối chữ đã viết lại bỏ mã dòng CSV.
8. **Chú thích cũ:** `chuyen-huong.mjs` (tên file kiểm), `en.json` `_ghiChu` (trang_thai thay en_da_duyet), `kiem-linh-vuc.mjs`
   (bỏ danh sách bốn lĩnh vực Phase 1; `LINH_VUC` nay lấy từ nhóm). Quyết định nhãn `iot` cho 1.1: mục "Quyết định tự chọn" điểm 10.

### Kết quả kiểm vòng sửa 1

- Dựng lại vào thư mục tạm: `npm run generate` (166 địa chỉ), `npm run build` (164), `DTS_CHE_DO=chay-that npm run build` (70): đều
  thành công; `.output/` không có file mới.
- `nuxt typecheck`: đạt.
- Chạy riêng, đều ĐẠT: Kiểm kiểu; Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu chữ CSV; Ngoặc vuông; Soát token;
  bốn mục Phase 2 (trùng mã; chạy thật không lộ nháp — 48 file, 58 câu nháp, không file nào chứa; 301 máy chủ tĩnh; 301 bản máy chủ
  Node); Liên kết nội bộ, hreflang, 404; Bản dịch hiện trên trang; Câu hỏi thường gặp; SEO từng trang; Trang chủ: câu chủ đề và các
  khối; **Trang bước 5: nội dung** (đã bật lại); Biểu mẫu liên hệ: trình duyệt; Biểu mẫu liên hệ: gửi tới máy SMTP giả (lựa chọn mới);
  Cấu trúc trang; Console sạch (36 trang). Đã trả `bao-cao/kiem/ket-qua.*` về bản đã commit.

## Soát độc lập (điều phối viên dán vào)

Một agent chưa thấy quá trình dựng đã soát, dựng lại cả ba chế độ trong thư mục tạm và gọi thử từng địa chỉ.
- Nghiêm trọng (đã sửa ở vòng 1): còn "An toàn thông tin" ở màn đầu trang chủ và biểu mẫu Liên hệ; biểu mẫu còn "Kiểm toán năng lượng".
- Nên sửa (đã sửa ở vòng 1): móc ghi `chuyen-huong.json` vào `.output/`; payload chạy thật lộ dữ liệu nháp; mục kiểm bước 5 bị bỏ qua quá rộng;
  mục kiểm 301 chưa đối chiếu bản kế hoạch. Lệch chuyển hướng / bản dựng tiếng Anh ở chế độ chạy thật: ghi lại cho bước 7.
- Xác nhận đúng: 15 hạng mục, 20 mã tiếng Anh, nhãn công nghệ, ba cặp `lien_quan`, 12 dòng 301 ở cả hai chế độ, trang nháp 404 khi chạy thật,
  liên kết nội bộ, hreflang, typecheck; mục kiểm trùng mã bắt được cả ba lỗi cố ý.
- Điều phối viên kiểm lại sau vòng 1: grep nội dung và i18n không còn "Quý khách", "an toàn thông tin", "dự toán" hay từ cấm (chỉ còn trong chú thích);
  `.output/` không còn file thừa; xem trang Giải pháp và một trang hạng mục trên máy chủ phát triển.
- Còn hở cho bước 7: `__nuxt_content/*/sql_dump` vẫn chứa nội dung nháp ở chế độ chạy thật.
