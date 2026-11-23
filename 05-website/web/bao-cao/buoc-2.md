# Bước 2: mô hình nội dung, trang quản trị, nhập câu chữ từ CSV

Chạy tự động ngày 23/11/2026 (DEC-34, DEC-35). Nhánh `web`, chưa commit.

## Phiếu mở phiên

**Mục tiêu.** Đưa câu chữ ra khỏi mã: nội dung lưu thành file trong git theo mô hình mục 5, có kiểm kiểu; nhập đủ 297 dòng của bảng câu chữ CSV; dựng trang quản trị Nuxt Studio; bộ kiểm có thêm mục cho nội dung.

**Phạm vi.**
- `@nuxt/content` 3.17.0, `nuxt-studio` 1.8.2, `zod` 4.6.7 (phiên bản cố định trong `package.json`, `package-lock.json`).
- Mô hình nội dung (`mo-hinh-noi-dung.mjs`) và 14 bộ sưu tập (`content.config.ts`): lĩnh vực, hạng mục con, dự án, bài viết, thân bài tiếng Anh, tài liệu, thông tin chung, bảy trang đơn.
- Script nhập CSV `scripts/nhap-csv.mjs` (chạy lại được), bản nháp tiếng Anh, cờ `en_da_duyet`.
- Thanh menu, chân trang, dải kêu gọi, trang lĩnh vực tạm, tiêu đề mặc định đọc từ `content/`.
- Nuxt Studio: chế độ phát triển (sửa file trên máy) và bản máy chủ (`/_studio`, đăng nhập GitHub); `.env.example`, `QUAN-TRI.md`.
- Bộ kiểm: 5 mục mới, 1 mục cũ mở rộng.

**Không làm.** Khuôn trang lĩnh vực, hạng mục con (bước 3); trang chủ (bước 4); các trang còn lại, biểu mẫu (bước 5); tạo OAuth App, điền khóa, đăng nhập GitHub thật; chép thêm biểu tượng, hình vào `public/` (bước 3 dùng đến thì chép); commit.

**Đầu ra.** `content/` (38 file), `mo-hinh-noi-dung.mjs`, `content.config.ts`, `scripts/nhap-csv.mjs`, `QUAN-TRI.md`, `.env.example`, `kiem/kiem-noi-dung.mjs`, `kiem/kiem-studio.mjs`, phiếu này, ảnh Studio trong `bao-cao/anh-buoc-2/`.

**Tiêu chí đạt kiểm được.** `npm run kiem` trả mã 0: 18 mục của bước 1 vẫn đạt; mục mới đạt: nội dung hợp kiểu; đủ vi và en; 297 dòng CSV mỗi dòng xếp đúng một chỗ, 49 dòng chờ; ngoặc vuông chỉ ở dòng chờ; `/_studio` có trong bản máy chủ. Các mục mới trượt khi cố ý làm sai.

**Câu hỏi (tự trả lời).**
1. *Chuỗi menu, chân trang để ở `i18n/locales/*.json` hay chuyển sang `cai-dat.yml`?* Chia theo loại, mỗi câu chỉ ở một nơi. **Giữ trong i18n:** chuỗi giao diện gắn với mã (nhãn menu, tiêu đề trang, tiêu đề cột chân trang "Công ty", "Tất cả lĩnh vực", dòng bản quyền, nhãn "MST", nhãn nút, trang lỗi). Lý do: đổi chúng thường đi kèm đổi mã (địa chỉ, cấu trúc menu), và `@nuxtjs/i18n` cần chúng đồng bộ khi dựng menu. **Chuyển sang `content/`:** thông tin công ty (tên, mã số thuế, địa chỉ, điện thoại, email: `cai-dat.yml`), tên bốn lĩnh vực (`linh-vuc/*.yml`), dải kêu gọi (`cai-dat.yml#keu_goi`). Lý do: chủ dự án cần sửa chúng trên trang quản trị (DEC-31), và DAC-TA mục 5 ghi rõ chúng thuộc thông tin chung, lĩnh vực. Đã xóa các khóa `chung.tenCongTy`, `linhVuc.*`, `keuGoi.*`, `chanTrang.thongTin`, `chanTrang.lienLac` khỏi i18n.
2. *Trường `ten_phu` (mục 5).* Không lưu. Tên phụ là tên ở ngôn ngữ kia (`ten.en` trên trang tiếng Việt, `ten.vi` trên trang tiếng Anh), nên lưu riêng sẽ thành một câu hai nơi. Composable `useChu()` có `chuKia()`.
3. *Trang đơn ghi `.md` (mục 5) hay `.yml`?* Dùng `.yml` cho cả bảy trang (`content/trang/*.yml`), mỗi trang một bộ sưu tập có mô hình riêng. Lý do: nội dung các trang này là khối chữ ngắn, cần hai ngôn ngữ cho từng khối; thân bài Markdown chỉ có một ngôn ngữ.
4. *Thân bài Markdown hai ngôn ngữ.* Thân bài của `<mã>.md` là tiếng Việt, bản tiếng Anh ở `<mã>.en.md` cạnh đó (bộ sưu tập `than_bai_en`). Hiện chưa có thân bài nào (mọi hạng mục `co_trang_rieng: false`). Bộ kiểm báo nếu có thân bài tiếng Việt mà thiếu bản tiếng Anh.
5. *Cờ chờ duyệt tiếng Anh (lỗi M8 của bước 1).* `en_da_duyet` bắt buộc ở mọi file nội dung. Script đặt `true` khi mọi câu tiếng Anh của file lấy từ CSV (cột `tieng_anh`, hoặc dòng `div.en`/`i` vốn là câu tiếng Anh), ngược lại `false`. Hiện 38/38 file là `false`. `en.json` có `_enDaDuyet: false`. Bộ kiểm in số file chờ duyệt (không trượt vì chờ duyệt là trạng thái hợp lệ).
6. *Truy vết dòng CSV.* Mỗi khối chữ sinh từ CSV mang `ma` (dòng nguồn), `ma_en` (dòng nguồn tiếng Anh), `ma_trung` (các dòng khác có đúng câu đó: CSV lặp câu giữa trang chủ và trang Giải pháp, ví dụ `home-006` và `giai-phap-005`). Các trường này ẩn khỏi biểu mẫu Studio (`$content.editor.hidden`), Studio vẫn giữ khi lưu.
7. *Dòng CSV không thành khối chữ* (41 dòng), bảng `DONG_KHAC` trong script, mỗi dòng có loại và lý do: 16 `i18n` (nhãn menu, tiêu đề trang tiếng Anh `div.en`, chân trang), 14 `gop` (dòng ghép phải tách: "MST … · địa chỉ", "[Điện thoại] · [Email]", "Company profile · [Số trang] · [Ngày cập nhật]", nhãn "Nhu cầu" dính sáu lựa chọn; ngày đăng; địa chỉ, điện thoại, email lặp ở trang Liên hệ), 10 `dan-xuat` (đường dẫn trang `div.crumb`), 1 `bo` (dải "Bản demo…", theo bước 1 câu hỏi 2). Dòng bản quyền `chung-chan-trang-004` cố ý khác CSV (bỏ "Bản demo giao diện.").
8. *Bài viết, dự án mẫu.* CSV có ô mẫu "[Tiêu đề bài viết 1…6]", "[Tên dự án 1…3]". Nhập thành bản ghi `tin-tuc/mau-1..6.md`, `du-an/mau-1..3.md` với `ban_nhap: true`, để bước 5 dựng khuôn thẻ; bước 5 ẩn bản nháp khỏi sơ đồ trang khi có bài thật. Loại bài thêm "kiến thức" (v9 có thẻ "Kiến thức"; mục 5 chỉ ghi tin tức, sự kiện).
9. *Hạng mục con.* 13 hạng mục từ "Phạm vi cung cấp" và khối sản phẩm, giải pháp của bốn trang lĩnh vực v9: Phần mềm 4 (1 sản phẩm, 3 dịch vụ), Hệ thống nhúng 4 (gateway, 3 dịch vụ), An toàn thông tin 2, Năng lượng 3 (giám sát điện năng, kiểm toán, đo kiểm và tiết kiệm). Biểu tượng theo bảng của v9 (`gfx6.py`); sản phẩm và giải pháp năng lượng chọn biểu tượng gần nghĩa (soft, chip, bolt, survey, gear). Mô hình thêm các trường v9 cần mà mục 5 chưa có: `nhan` ("Giải pháp 01"), `diem_chinh`, `thong_so`, `thanh_phan`, `cau_hoi`, `ghi_chu`, `nut`, `chu_thich_hinh`. Mọi hạng mục `co_trang_rieng: false`; `tieu_bieu: true` cho một hạng mục mỗi lĩnh vực.
10. *Mã lĩnh vực có danh sách cứng ở `app/utils/linh-vuc.ts`.* Bỏ danh sách; thanh menu, chân trang, nhận biết trang 404 của lĩnh vực đọc `content/linh-vuc/*.yml` qua `useLinhVuc()`. `app.vue` tải lĩnh vực và thông tin chung một lần (`taiNoiDungChung`), dữ liệu nằm trong payload dựng sẵn của từng trang.
11. *Studio cần chế độ máy chủ hay chạy được với prerender?* Đọc mã nguồn `nuxt-studio` 1.8.2 và thử thật: cần máy chủ (đường đăng nhập `/__nuxt_studio/auth/*`, `/_studio` là trình xử lý phía máy chủ). Dựng lai được: `nuxt build` vẫn dựng sẵn 64 địa chỉ công khai, chỉ phần quản trị chạy động. Bản tĩnh `nuxt generate` bỏ Studio (không có máy chủ thì `/_studio` vô dụng, và bỏ được 5,3 MB `_studio-app`).
12. *SQLite cho Nuxt Content.* Dùng `node:sqlite` có sẵn trong Node 22 (`experimental.sqliteConnector: 'native'`), không cài `better-sqlite3` (gói biên dịch riêng, phiền khi chuyển máy chủ).
13. *Trang tài liệu nuxt.studio báo lỗi 500 lúc tra.* Lấy cấu hình, tên biến môi trường từ README và mã nguồn của gói đã cài, và kiểm bằng máy chủ chạy thật.

## Phiếu duyệt

### Đã làm gì

- Cài `@nuxt/content` 3.17.0 (bản ổn định mới nhất, 17/11/2026, cần `@nuxt/kit` ^4.6.4 — khớp Nuxt 4.6.4), `nuxt-studio` 1.8.2, `zod` 4.6.7; `yaml` 2.9.1, `minimatch` 11.0.9 cho script và bộ kiểm. Thứ tự mô-đun: i18n, content, studio.
- Mô hình nội dung `mo-hinh-noi-dung.mjs` (zod), 14 bộ sưu tập ở `content.config.ts`. Kiểu sinh tự động (`LinhVucCollectionItem`…) dùng được trong mã, kiểm kiểu đạt.
- `scripts/nhap-csv.mjs` (`npm run nhap-csv`): đọc CSV, `sua_thanh` thắng `tieng_viet_hien_tai`, `tieng_anh` thắng bản nháp. Mọi dòng phải xếp đúng một chỗ, thiếu hay trùng là script dừng (đã bắt được một dòng sót, `nang-luong-007`, lúc viết). Chạy lại ra đúng byte cũ; giữ thân bài Markdown. Ghi luôn giá trị các khóa i18n có dòng trong CSV.
- Bản nháp tiếng Anh cho mọi dòng có nội dung thật, giọng trang trọng, chuyên môn (DEC-26); dòng chờ có bản tiếng Anh cũng trong ngoặc vuông ("[Product name] Gateway", "[Phone]").
- 38 file nội dung: `cai-dat.yml`; 4 lĩnh vực; 13 hạng mục con; 6 bài viết mẫu; 3 dự án mẫu; 4 tài liệu; 7 trang đơn.
- Thanh menu (bảng lĩnh vực), chân trang (tên công ty, MST, địa chỉ, điện thoại, email, danh sách lĩnh vực), dải kêu gọi, trang lĩnh vực tạm, tiêu đề mặc định của trang đọc từ `content/` (`app/composables/useNoiDungChung.ts`: `taiNoiDungChung`, `useLinhVuc`, `useCaiDat`, `useChu`). Giao diện không đổi (mọi mục so với v9 vẫn đạt).
- Nuxt Studio: thử thật chế độ phát triển (biểu mẫu sửa được, ghi file ngay, ảnh `bao-cao/anh-buoc-2/`) và bản máy chủ (`/_studio` → GitHub OAuth). Mã dòng CSV ẩn khỏi biểu mẫu. `.env.example`, `QUAN-TRI.md` (tạo OAuth App, biến cần điền, cách chạy, phương án thay thế). Lệnh mới `npm run may-chu`.
- README cập nhật (cách chạy bản máy chủ, nội dung, quản trị).

### Mục kiểm mới (bộ kiểm 18 → 23 mục)

| Mục | Kiểm gì |
|---|---|
| Nội dung hợp kiểu (mô hình mục 5) | Mỗi file trong `content/` thuộc đúng một bộ sưu tập; đọc YAML được; qua mô hình zod ở chế độ chặt (khóa lạ là lỗi); `ma` trùng tên file; hạng mục nằm đúng thư mục lĩnh vực và lĩnh vực có thật; biểu tượng, hình có trong `tai-san/`. Lý do cần riêng: Nuxt Content **không** dừng khi dữ liệu sai kiểu, nó lặng lẽ ghi vào cơ sở dữ liệu (lần thử 0: `thu_tu: "mot"` làm lĩnh vực Phần mềm biến khỏi website mà bản dựng vẫn "thành công") |
| Nội dung đủ vi và en, cờ chờ duyệt | Mọi khối chữ có `vi` và `en` không rỗng, bản `en` không phải tiếng Việt, số chỗ chờ `[..]` hai bản bằng nhau; mọi file có `en_da_duyet`; thân bài tiếng Việt phải có `<mã>.en.md`. In số file chờ duyệt |
| Bảng câu chữ CSV đã nhập đủ | CSV 297 dòng, 49 dòng chờ (so với hằng trong `kiem/cau-hinh.mjs`); mỗi dòng có mặt đúng một lần (khối chữ theo `ma`/`ma_en`/`ma_trung`, hoặc bảng `DONG_KHAC`); câu trong nội dung, khóa i18n bằng câu CSV; đích của dòng `gop` tồn tại; chạy lại script nhập ra đúng file đang có |
| Ngoặc vuông chỉ ở dòng chờ | 49 dòng chờ còn ngoặc vuông ở cả hai ngôn ngữ; không khối chữ, trường nào khác có ngoặc vuông; i18n không có chỗ chờ |
| Trang quản trị Nuxt Studio (bản máy chủ) | Dựng `nuxt build` vào `.output-may-chu/`, chạy máy chủ Node: không khóa thì `/_studio` trả 404 "No authentication provider found"; có khóa giả thì `/_studio` → `/__nuxt_studio/auth/github` → `https://github.com/login/oauth/authorize` đúng `client_id`, `redirect_uri`; trang công khai vẫn dựng sẵn; bản tĩnh không có `_studio-app` |
| (mở rộng) Dựng bản tĩnh | Trượt nếu Nuxt Content báo bỏ file vì đọc lỗi; in số bộ sưu tập, số file |
| (mở rộng) Bản dịch hiện trên trang | Chân trang và bảng lĩnh vực hiện nội dung từ `content/` đúng ngôn ngữ trên 22 trang |

### Kết quả bộ kiểm (lần chạy cuối)

Chạy `npm run kiem` lúc 14:01:40 23/11/2026, mã thoát 0, 23/23 mục đạt (bản đầy đủ: `bao-cao/kiem/ket-qua.md`).

| Mục | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 14.3 s | vue-tsc, strict |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 20.2 s | dựng sẵn 66 địa chỉ (trang + dữ liệu); Nuxt Content: 15 bộ sưu tập, 38 file |
| Khóa dịch đủ vi và en | ĐẠT | 0.0 s | 45 khóa vi, 45 khóa en, 41 khóa tĩnh dùng trong mã |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT | 0.2 s | 38 file, 13 bộ sưu tập: cai_dat 1, du_an 3, hang_muc 13, linh_vuc 4, tai_lieu 4, bai_viet 6, du_an_trang 1, giai_phap_trang 1, gioi_thieu 1, lien_he_trang 1, tai_lieu_trang 1, tin_tuc_trang 1, trang_chu 1; soát chặt (không cho khóa lạ) theo mo-hinh-noi-dung.mjs |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT | 0.1 s | 264 khối chữ đủ vi và en; 38/38 file còn tiếng Anh nháp chờ duyệt (en_da_duyet: false); i18n/locales/en.json: _enDaDuyet = false |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT | 0.2 s | CSV 297 dòng, 49 dòng chờ; xếp: 256 noi-dung, 1 bo, 16 i18n, 14 gop, 10 dan-xuat = 297; chạy lại scripts/nhap-csv.mjs ra đúng 38 file đang có |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT | 0.1 s | 49/49 dòng chờ còn ngoặc vuông ở cả hai ngôn ngữ; không chỗ nào khác có ngoặc vuông |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0.0 s | 32 file nguồn, 194 mã màu đã soát sắc độ |
| Mã băm logo (SHA-256) | ĐẠT | 0.0 s | CẢNH BÁO: 01-goc/Logo_DTS.png có thêm khối caBX (C2PA) so với lúc ghi SHA256SUMS.txt; bỏ khối đó thì khớp, phần hình không đổi; public/logo-dts.png SHA-256 920c5c19c9565e6a… |
| Phông tự lưu | ĐẠT | 0.1 s | 8 file woff2 tự lưu |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT | 39.5 s | bắt cả lỗi console (mức error) trên mọi trang và trang 404; 22 trang, 578 thẻ liên kết, 22 địa chỉ khác nhau, 4 địa chỉ 404 |
| Bản dịch hiện trên trang | ĐẠT | 17.8 s |  |
| Logo trên trang | ĐẠT | 13.9 s | 1440px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 390px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 2 trang × 2 bề rộng × 2 logo; so điểm ảnh với logo gốc (toàn vùng ≤ 4, mỗi phần tư ngang ≤ 6); lưới 36 điểm chống che; soát clip-path, mask, filter, opacity, overflow của ảnh và mọi tổ tiên |
| Ảnh chụp so với v9 (390/768/1440) | ĐẠT | 21.9 s | 390px: chênh điểm ảnh vùng logo 6.9/255; 768px: chênh điểm ảnh vùng logo 6.1/255; 1440px: chênh điểm ảnh vùng logo 6.9/255; ảnh đặt cạnh nhau: bao-cao/kiem/anh/ (đầu trang, chân trang × 390, 768, 1440px; bảng lĩnh vực 1440; menu điện thoại 390); giới hạn: chỉ so khung và thành phần chung (menu, logo, chân trang); v9 ẩn dải "Bản demo"; v9 không có nút VI/EN nên vị trí các mục menu lệch sang trái |
| Khung menu so với v9 (±4px) | ĐẠT | 5.9 s | 1440px (mới/v9): mục menu (cao) 39/39; mục Giải pháp (cao) 39/39; nút Liên hệ (cao) 45/45; bảng lĩnh vực (rộng) 680/680; bảng lĩnh vực (cao) 232/232; mục lĩnh vực (rộng) 322/322; mục lĩnh vực (cao) 72/72; "Tất cả lĩnh vực" (cao) 40/40; 390px (mới/v9): mục menu điện thoại (cao) 43/43; mục lĩnh vực điện thoại (rộng) 284/284; menu điện thoại (cao) 608/607 |
| Bề rộng, tràn ngang | ĐẠT | 18.5 s | bề rộng 390, 768, 981, 1100, 1280, 1440, 1920 |
| Bàn phím | ĐẠT | 5.0 s |  |
| Tương phản và trợ năng (axe-core) | ĐẠT | 70.8 s | 427 lượt chữ đạt tương phản ≥ 4.5:1 (axe-core, WCAG 2.2 AA, cả trang); 86 chỗ axe không tự đo được (nền chuyển sắc/ảnh): đo ở mục "Tương phản đo bằng điểm ảnh" |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | 77.7 s | 1523 dòng chữ đo bằng điểm ảnh nền thật (22 trang × 2 bề rộng + bảng lĩnh vực, menu điện thoại, nút Liên hệ khi rê chuột); thấp nhất 4.75:1 — "Trang đang dựng. Nội dung sẽ có ở các bư" (390px /) |
| Giảm chuyển động | ĐẠT | 34.7 s | bình thường: 9 hoạt ảnh đang chạy, 32 phần tử có chuyển tiếp; giảm chuyển động (22 trang): 0 hoạt ảnh, 0 phần tử có chuyển tiếp |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2.8 s | 3 hoạt ảnh; dải kêu gọi dừng khi ngoài màn hình, chạy lại khi vào; mọi hoạt ảnh dừng khi thẻ ẩn, kể cả sau khi cuộn làm Vue vá lại class |
| Lighthouse (điện thoại giả lập) | ĐẠT | 26.1 s | /: hiệu năng 94, trợ năng 100, thực hành tốt 100, SEO 92; LCP 1.0 s; Total size was 2,021 KiB; /en/about: hiệu năng 94, trợ năng 100, thực hành tốt 100, SEO 92; LCP 1.0 s; Total size was 2,023 KiB; hiệu năng chưa đặt ngưỡng (DAC-TA mục 11); trợ năng ≥ 90 |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 91.1 s | dựng bản máy chủ: 64 địa chỉ dựng sẵn; không khóa: /_studio có, trả 404 "chưa cấu hình đăng nhập"; có khóa thử: /_studio → GitHub OAuth (scope "user:email repo", callback /__nuxt_studio/auth/github) |

### Chứng minh bộ kiểm bắt được lỗi

Nhật ký: `bao-cao/kiem/chung-minh-bat-loi-buoc-2.txt`. Cố ý làm sai bảy chỗ cùng lúc, chạy `npm run kiem`: 5 mục trượt, mã thoát 1.

| Lỗi cố ý | Mục bắt được |
|---|---|
| `thu_tu: "bon"` và thêm khóa `ten_phu` ở một hạng mục | Hợp kiểu (sai kiểu; khóa lạ); CSV (khác bản sinh) |
| Xóa bản `en` của `mo_ta` sản phẩm Gateway | Hợp kiểu; Đủ vi và en ("thiếu bản en") |
| Xóa `ma: tai-lieu-009` | CSV ("dòng tai-lieu-009 xuất hiện 0 lần") |
| Bỏ ngoặc vuông bản en của điện thoại (`"[Phone]"` → `"Phone"`) | Đủ vi và en (số chỗ chờ lệch); Ngoặc vuông ("chỗ chờ phải giữ ngoặc vuông ở cả hai ngôn ngữ") |
| Thêm ngoặc vuông vào câu thường ở trang Giới thiệu | Ngoặc vuông ("không phải dòng chờ nhưng có ngoặc vuông"); Đủ vi và en; CSV (câu khác CSV) |
| Hỏng YAML `tin-tuc/mau-6.md` | Hợp kiểu, Đủ vi và en, CSV, Ngoặc vuông ("YAML lỗi"; dòng `tin-tuc-015` mất). Mục "Dựng bản tĩnh" **không** trượt: Nuxt Content không in cảnh báo bỏ file trong trường hợp này |
| `studio.route` đổi thành `/_quan-tri` | Trang quản trị Nuxt Studio (`/_studio` trả 404 không có thông báo, không chuyển sang GitHub) |

Lần thử 0 (chỉ sai `thu_tu` ở `linh-vuc/phan-mem.yml`): Hợp kiểu, CSV trượt; thêm 4 mục giao diện trượt (Liên kết: `/giai-phap/phan-mem` thành 404; Bản dịch: bảng lĩnh vực mất mục đầu; Khung menu: menu điện thoại thấp đi 69px; Studio: trang không được dựng sẵn) vì lĩnh vực bị Nuxt Content bỏ lặng lẽ. Hoàn lại bằng `npm run nhap-csv` và chép lại `nuxt.config.ts`, rồi chạy lại toàn bộ: kết quả ở bảng trên.

Thêm một lần thử tay với Studio (chế độ phát triển): sửa một ô tiếng Anh trên biểu mẫu → file đổi ngay, mục "Bảng câu chữ CSV đã nhập đủ" báo câu khác CSV; hoàn lại bằng script nhập.

### Quyết định đã tự chọn

Xem 13 câu hỏi ở phiếu mở phiên. Thêm:
- Bản tiếng Anh của tên công ty giữ giả định cũ "Vietnam Industrial Services and Digital Transformation JSC" (chờ xác nhận, TRANG-THAI).
- Dòng "Industrial Digital" (`home-001`) giữ nguyên ở cả hai ngôn ngữ (khẩu hiệu tiếng Anh). Loại tài liệu "Company profile", "Datasheet"… giữ tiếng Anh ở cả bản tiếng Việt như CSV.
- Câu chủ đề trang chủ (`home-002`): v9 tô đậm "tối ưu năng lượng" bằng `<em>`; CSV không giữ, nội dung lưu chữ trơn. Bước 4 quyết cách đánh dấu.
- Liên kết trong nội dung lưu bằng tên trang Nuxt và tham số (`ten_trang: giai-phap-linhVuc`, `tham_so.linhVuc`) để đổi theo ngôn ngữ.
- Giao diện Studio để tiếng Anh: Studio 1.8.2 chưa có tiếng Việt.
- `nuxt.config.ts`: Studio chỉ nạp khi không phải `nuxt generate`; biến `DTS_THU_MUC_RA` để bộ kiểm dựng bản máy chủ vào thư mục riêng (`.output-may-chu/`, đã thêm vào `.gitignore`).

### Lỗi còn lại

1. **Chưa thử đăng nhập GitHub thật và commit từ `/_studio`** (cần OAuth App, kho GitHub; luật không tạo tài khoản). Mới thử tới bước chuyển sang trang cho phép của GitHub.
2. **Sửa trên website thật chỉ hiện sau khi dựng lại.** Studio commit lên kho; máy chủ phải tự kéo mã, `npm run build`, khởi động lại. Chưa dựng quy trình này (bước 7).
3. **Studio ghi lại cả file khi lưu**: xếp khóa theo chữ cái, bỏ dòng chú thích đầu file. Sau khi chủ dự án bắt đầu sửa bằng Studio thì không chạy lại `npm run nhap-csv` và đặt `NOI_DUNG_THEO_CSV = false` (QUAN-TRI.md).
4. **Nuxt Content không kiểm kiểu khi dựng**: dữ liệu sai làm bản ghi biến mất lặng lẽ. Bộ kiểm bù bằng mục Hợp kiểu. Chưa thử Studio có chặn lưu dữ liệu sai kiểu hay không (biểu mẫu có ô số, ô chữ theo mô hình; chế độ sửa mã thì nhiều khả năng không chặn).
5. **Tài liệu nuxt.studio lỗi 500 lúc tra** (23/11/2026): tên biến môi trường lấy từ mã nguồn gói; nếu bản sau đổi tên biến thì `.env.example` phải sửa theo. Mục kiểm Studio sẽ báo nếu biến `STUDIO_GITHUB_CLIENT_ID` thôi có tác dụng.
6. **Thiếu hình "Kiểm toán năng lượng"**: v9 có một hình riêng ở khối Giải pháp 02 trang Năng lượng nhưng `tai-san/hinh/` không có file tương ứng; hạng mục `kiem-toan-nang-luong` để trống `hinh`. Bước 3 cần xuất thêm hoặc chọn hình khác.
7. Trùng câu có chủ ý, không mang mã: tên hạng mục lặp ở `noi_bat` của thẻ lĩnh vực (ví dụ "Phát triển phần mềm theo yêu cầu"), lựa chọn ô "Nhu cầu" trùng tên lĩnh vực; trong i18n `trang.*.tenPhu` của vi.json trùng `trang.*.tieuDe` của en.json (có từ bước 1). Bước 3–5 có thể thay bằng tham chiếu.
8. Bản tĩnh có kèm `sqlite3.wasm` (865 KB) của Nuxt Content; chỉ tải khi điều hướng tới trang không có payload dựng sẵn (hiện mọi trang đều có). Lighthouse không đổi đáng kể (tổng tải ~2,0 MB, chủ yếu là logo).
9. Bộ kiểm chạy lâu thêm khoảng 1 phút (dựng bản máy chủ), tổng khoảng 8 phút.
10. Các lỗi còn lại của bước 1 giữ nguyên (logo gốc lệch mã băm, logo nặng 1,47 MB, SEO 92, nghiêng giả).

### Việc chủ dự án cần kiểm tay

- Duyệt bản nháp tiếng Anh: 264 khối chữ trong `content/` (tìm `en:`), hoặc mở Studio (`npm run dev`) xem từng file; duyệt xong file nào đổi `en_da_duyet: true` file đó. Đặc biệt: tên công ty tiếng Anh, "Industrial Digital", tên sản phẩm.
- Xem danh sách 13 hạng mục con và cách chia (DAC-TA mục 13: "danh sách hạng mục con dự kiến").
- Thử `npm run dev`, bấm nút Studio góc dưới bên trái, sửa một câu, xem trang đổi; hoàn lại bằng git.
- Khi có kho GitHub và tên miền: tạo OAuth App, điền `.env` theo `QUAN-TRI.md`.
- Chọn giữ Nuxt Studio hay phương án thay thế (bảng trong `QUAN-TRI.md`).

## Sửa sau soát vòng 1

Theo `bao-cao/buoc-2-soat-vong-1.md` (0 nặng, 3 vừa, 4 nhẹ).

| Mã | Đã sửa | Bộ kiểm bắt được |
|---|---|---|
| V1 | Mục "Nội dung đủ vi và en" báo lỗi khi bản `en` có chữ có dấu tiếng Việt, kể cả khi `en` khác `vi` và khi `NOI_DUNG_THEO_CSV = false`. Có danh sách ngoại lệ `EN_CO_DAU` (hiện trống) cho tên riêng tiếng Việt. | Đặt `NOI_DUNG_THEO_CSV = false`, ghi `tom_tat.en` của Năng lượng bằng tiếng Việt: TRƯỢT ("bản en có chữ tiếng Việt"). |
| V2 | Trường một ngôn ngữ (`so_trang`, `ngay_cap_nhat`, `ngay` của bài viết) khi còn là chỗ chờ thì lưu bằng khối `{vi, en}`, cả hai trong ngoặc vuông ("[Số trang]"/"[Number of pages]", "[Ngày cập nhật]"/"[Last updated]", "[Ngày đăng]"/"[Publication date]"). Có giá trị thật thì ghi trần (`12`, `2026-01-15`). `useChu()` có thêm `ngay()` (vi: 22/08/2025; en: 22 August 2025) và `so()` để bước 5 định dạng theo ngôn ngữ. Mục "Ngoặc vuông" không còn cho chuỗi trần nào chứa ngoặc vuông. | Ghi lại `so_trang: "[Số trang]"`: TRƯỢT ở Hợp kiểu và Ngoặc vuông ("chỗ chờ ở trường một ngôn ngữ"). |
| V3 | Chuyển sang bước 3, xem bên dưới. | — |
| N1 | `QUAN-TRI.md` và `.env.example`: `STUDIO_GITHUB_MODERATORS` cách nhau bằng dấu phẩy, không có dấu cách, dùng email chính của tài khoản GitHub. | — |
| N2 | Sửa "Our fields" thành "Areas of expertise" (`home-004`, `giai-phap-003`, tiêu đề khối lĩnh vực trang chủ). Trong `en.json`, "All fields" đổi thành "All areas of expertise". **Quy tắc viết hoa tiếng Anh (chọn một, áp cho mọi bản nháp):** Title Case chỉ cho tên riêng (công ty, sản phẩm), tên bốn lĩnh vực và tên trang hay mục menu (giữ như các dòng tiếng Anh chủ dự án đã ghi trong CSV: "Energy Solutions", "News and Events"); mọi chỗ khác viết hoa chữ đầu câu (sentence case): hạng mục con ("Custom software development", như CSV), tiêu đề khối, nhãn, nút, lựa chọn. Đã rà toàn bộ bản `en` trong `content/` theo quy tắc này. | — |
| N3 | Mục "Bản dịch hiện trên trang" đọc nội dung mong đợi thẳng từ `content/` và so trên 22 trang: đủ bốn tên lĩnh vực và tên phụ ở bảng lĩnh vực (đúng thứ tự), bốn lĩnh vực ở chân trang, tên công ty, địa chỉ, điện thoại, email, MST ở chân trang, ba câu của dải kêu gọi. Phần đổi `some` thành `every` cho dòng gộp **không làm**: dòng `tai-lieu-008` gộp vào cả trường `loai` vốn không phải chỗ chờ ("Company profile"), nên `every` sẽ báo nhầm. Thay vào đó, mỗi dòng chờ ở đích riêng (`lien-he-013`, `lien-he-015`) đã giữ cho từng trường điện thoại, email phải còn ngoặc. | — |
| N4 | Không sửa: ghi đè `bao-cao/kiem/` sau mỗi lần chạy là cách làm theo CHI-DAN-CHUNG. | — |

Nhật ký chứng minh V1, V2: cuối file `bao-cao/kiem/chung-minh-bat-loi-buoc-2.txt`. Hoàn lại bằng `npm run nhap-csv` và chép lại `kiem/cau-hinh.mjs`.

### Việc chuyển sang bước 3 (V3)

Quy tắc mở rộng "thêm một file là có menu, thẻ, danh sách" mới đúng ở tầng dữ liệu. Bảng lĩnh vực trong menu và chân trang đã tự sinh từ `content/linh-vuc/`, còn hạng mục con chưa có thành phần nào đọc. `/giai-phap/<lĩnh-vực>/<mã>` vẫn luôn ra 404, vì `TRANG_CHI_TIET_CHUA_CO` trong `useLaTrang404.ts` đang chặn mọi trang chi tiết. **Chưa kiểm được ở bước 2.** Bước 3 cần:
- dựng danh sách hạng mục ở trang lĩnh vực từ `hang_muc`;
- bật trang chi tiết theo `co_trang_rieng`;
- bỏ `giai-phap-linhVuc-hangMuc` khỏi `TRANG_CHI_TIET_CHUA_CO`;
- thêm mục kiểm: tự thêm một hạng mục giả, dựng, xác nhận hạng mục hiện ở trang lĩnh vực (và trang chi tiết khi `co_trang_rieng: true`), rồi xóa.

### Kết quả bộ kiểm sau sửa

Chạy `npm run kiem` lúc 14:24:06 23/11/2026, mã thoát 0, 23/23 mục đạt.

| Mục | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| Kiểm kiểu (nuxi typecheck) | ĐẠT | 19.4 s | vue-tsc, strict |
| Dựng bản tĩnh (nuxt generate) | ĐẠT | 28.2 s | dựng sẵn 66 địa chỉ (trang + dữ liệu); Nuxt Content: 15 bộ sưu tập, 38 file |
| Khóa dịch đủ vi và en | ĐẠT | 0.0 s | 45 khóa vi, 45 khóa en, 41 khóa tĩnh dùng trong mã |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT | 0.3 s | 38 file, 13 bộ sưu tập: cai_dat 1, du_an 3, hang_muc 13, linh_vuc 4, tai_lieu 4, bai_viet 6, du_an_trang 1, giai_phap_trang 1, gioi_thieu 1, lien_he_trang 1, tai_lieu_trang 1, tin_tuc_trang 1, trang_chu 1; soát chặt (không cho khóa lạ) theo mo-hinh-noi-dung.mjs |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT | 0.1 s | 278 khối chữ đủ vi và en; 38/38 file còn tiếng Anh nháp chờ duyệt (en_da_duyet: false); i18n/locales/en.json: _enDaDuyet = false |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT | 0.2 s | CSV 297 dòng, 49 dòng chờ; xếp: 256 noi-dung, 1 bo, 16 i18n, 14 gop, 10 dan-xuat = 297; chạy lại scripts/nhap-csv.mjs ra đúng 38 file đang có |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT | 0.1 s | 49/49 dòng chờ còn ngoặc vuông ở cả hai ngôn ngữ; không chỗ nào khác có ngoặc vuông |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT | 0.1 s | 32 file nguồn, 194 mã màu đã soát sắc độ |
| Mã băm logo (SHA-256) | ĐẠT | 0.0 s | CẢNH BÁO: 01-goc/Logo_DTS.png có thêm khối caBX (C2PA) so với lúc ghi SHA256SUMS.txt; bỏ khối đó thì khớp, phần hình không đổi; public/logo-dts.png SHA-256 920c5c19c9565e6a… |
| Phông tự lưu | ĐẠT | 0.1 s | 8 file woff2 tự lưu |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT | 44.0 s | bắt cả lỗi console (mức error) trên mọi trang và trang 404; 22 trang, 578 thẻ liên kết, 22 địa chỉ khác nhau, 4 địa chỉ 404 |
| Bản dịch hiện trên trang | ĐẠT | 20.3 s |  |
| Logo trên trang | ĐẠT | 16.9 s | 1440px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 390px logo menu: chênh với logo gốc 0.0/255, phần tư lớn nhất 0.0; 2 trang × 2 bề rộng × 2 logo; so điểm ảnh với logo gốc (toàn vùng ≤ 4, mỗi phần tư ngang ≤ 6); lưới 36 điểm chống che; soát clip-path, mask, filter, opacity, overflow của ảnh và mọi tổ tiên |
| Ảnh chụp so với v9 (390/768/1440) | ĐẠT | 21.4 s | 390px: chênh điểm ảnh vùng logo 6.9/255; 768px: chênh điểm ảnh vùng logo 6.1/255; 1440px: chênh điểm ảnh vùng logo 6.9/255; ảnh đặt cạnh nhau: bao-cao/kiem/anh/ (đầu trang, chân trang × 390, 768, 1440px; bảng lĩnh vực 1440; menu điện thoại 390); giới hạn: chỉ so khung và thành phần chung (menu, logo, chân trang); v9 ẩn dải "Bản demo"; v9 không có nút VI/EN nên vị trí các mục menu lệch sang trái |
| Khung menu so với v9 (±4px) | ĐẠT | 5.7 s | 1440px (mới/v9): mục menu (cao) 39/39; mục Giải pháp (cao) 39/39; nút Liên hệ (cao) 45/45; bảng lĩnh vực (rộng) 680/680; bảng lĩnh vực (cao) 232/232; mục lĩnh vực (rộng) 322/322; mục lĩnh vực (cao) 72/72; "Tất cả lĩnh vực" (cao) 40/40; 390px (mới/v9): mục menu điện thoại (cao) 43/43; mục lĩnh vực điện thoại (rộng) 284/284; menu điện thoại (cao) 608/607 |
| Bề rộng, tràn ngang | ĐẠT | 16.5 s | bề rộng 390, 768, 981, 1100, 1280, 1440, 1920 |
| Bàn phím | ĐẠT | 4.2 s |  |
| Tương phản và trợ năng (axe-core) | ĐẠT | 68.2 s | 427 lượt chữ đạt tương phản ≥ 4.5:1 (axe-core, WCAG 2.2 AA, cả trang); 86 chỗ axe không tự đo được (nền chuyển sắc/ảnh): đo ở mục "Tương phản đo bằng điểm ảnh" |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT | 70.3 s | 1523 dòng chữ đo bằng điểm ảnh nền thật (22 trang × 2 bề rộng + bảng lĩnh vực, menu điện thoại, nút Liên hệ khi rê chuột); thấp nhất 4.75:1 — "Trang đang dựng. Nội dung sẽ có ở các bư" (390px /) |
| Giảm chuyển động | ĐẠT | 31.5 s | bình thường: 9 hoạt ảnh đang chạy, 32 phần tử có chuyển tiếp; giảm chuyển động (22 trang): 0 hoạt ảnh, 0 phần tử có chuyển tiếp |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT | 2.5 s | 3 hoạt ảnh; dải kêu gọi dừng khi ngoài màn hình, chạy lại khi vào; mọi hoạt ảnh dừng khi thẻ ẩn, kể cả sau khi cuộn làm Vue vá lại class |
| Lighthouse (điện thoại giả lập) | ĐẠT | 22.1 s | /: hiệu năng 98, trợ năng 100, thực hành tốt 100, SEO 92; LCP 1.0 s; Total size was 2,022 KiB; /en/about: hiệu năng 99, trợ năng 100, thực hành tốt 100, SEO 92; LCP 0.9 s; Total size was 2,023 KiB; hiệu năng chưa đặt ngưỡng (DAC-TA mục 11); trợ năng ≥ 90 |
| Trang quản trị Nuxt Studio (bản máy chủ) | ĐẠT | 57.5 s | dựng bản máy chủ: 64 địa chỉ dựng sẵn; không khóa: /_studio có, trả 404 "chưa cấu hình đăng nhập"; có khóa thử: /_studio → GitHub OAuth (scope "user:email repo", callback /__nuxt_studio/auth/github) |

## Soát độc lập (phiên điều phối ghi)

- Vòng 1 (`buoc-2-soat-vong-1.md`): 0 nặng, 3 vừa, 4 nhẹ. Đã sửa V1, V2, N1, N2, N3; V3 (thêm hạng mục con thì thẻ/menu tự hiện) chuyển sang bước 3 vì chưa có thành phần hiện hạng mục.
- Không chạy soát vòng 2 (không còn lỗi nặng; các sửa đã có chứng minh bắt lỗi).
- Phiên điều phối chạy lại `npm run kiem` sau sửa: 23/23 đạt, mã thoát 0.
