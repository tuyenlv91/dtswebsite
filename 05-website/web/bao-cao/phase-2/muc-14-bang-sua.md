# Mục 14: bảng sửa chờ duyệt

Ngày 02/12/2026. Nguồn: `05-website/CAP-NHAT-TU-HO-SO-NANG-LUC.md` mục 14 (DEC-81). Chưa sửa file nào trong bảng này.
Đường dẫn tính từ `05-website/web/`.

## 14.1. Không nêu thời gian thành lập

| # | File | Chỗ sửa | Cũ | Mới |
|---|---|---|---|---|
| 1 | `content/trang/gioi-thieu.yml` | `mo_dau[0].vi` | "…(DTS) được thành lập ngày 22/08/2025 tại Hà Nội. Lĩnh vực hoạt động chính: …" | "…(DTS) là doanh nghiệp công nghệ có trụ sở tại Hà Nội. Lĩnh vực hoạt động chính: phần mềm, tự động hóa, năng lượng và trí tuệ nhân tạo (AI)." |
| 2 | `content/trang/gioi-thieu.yml` | `mo_dau[0].en` | "…(DTS) was established on 22 August 2025 in Hanoi. Core fields: …" | "…(DTS) is a technology company headquartered in Hanoi. Core fields: software, automation, energy and artificial intelligence (AI)." |
| 3 | `app/pages/gioi-thieu.vue` dòng 85–86 | Khối thông tin công ty | Dòng "Ngày thành lập: 22/08/2025" | Bỏ dòng. `ngay_thanh_lap` trong `content/cai-dat.yml` và nhãn trong `gioi-thieu.yml` giữ lại làm dữ liệu, không hiển thị |
| 4 | `app/composables/useDuLieuCauTruc.ts` dòng 45 | JSON-LD Organization | `foundingDate: "2025-08-22"` | Bỏ trường `foundingDate` |
| 5 | `content/trang/gioi-thieu.yml` | `thu_ngo` đoạn 3 (vi) | "DTS được thành lập với mong muốn đồng hành cùng doanh nghiệp Việt Nam trên hành trình tự động hóa và chuyển đổi số. Chúng tôi lấy…" | "DTS mong muốn đồng hành cùng doanh nghiệp Việt Nam trên hành trình tự động hóa và chuyển đổi số. Chúng tôi lấy…" (phần sau giữ nguyên) |
| 6 | `kiem/kiem-buoc-5.mjs` dòng 84–85 | Mục kiểm thông tin công ty | Mong đợi có dòng Ngày thành lập | Mong đợi không có dòng đó; thêm kiểm: trang và JSON-LD không còn "thành lập", "established", "foundingDate" |

**Điểm 5: rà "thành lập", "established", "founded", "2025".**

- "thành lập", "established": chỉ còn ở các dòng 1, 2, 3, 5 trên. "founded": không có.
- "2025" gắn với công ty: chỉ có `cai-dat.yml` `ngay_thanh_lap` (giữ làm dữ liệu) và câu ở dòng 1. Các chỗ "2025" còn lại là số hiệu "Luật 77/2025/QH15" trong 5 file nội dung năng lượng; chúng không liên quan tới công ty nên giữ nguyên.
- Dòng bản quyền chân trang là "© 2026 DTS.". Nó không cho thấy năm thành lập, nên giữ nguyên.
- `scripts/nhap-csv.mjs` còn `ngay_thanh_lap: '2025-08-22'`. Bảng CSV và script nhập đang đóng băng nên không sửa; script này không chạy lại.

**Điểm 6: giọng văn.** Trang `da-duyet` chỉ liệt kê, không tự sửa.

| File | Trạng thái (vi) | Câu hiện tại | Lỗi | Đề xuất |
|---|---|---|---|---|
| `content/san-pham/dts-monitor.yml` `tom_tat` | nhap | "…theo dõi dữ liệu; ứng dụng đầu tiên là năng lượng." | "đầu tiên" cho sản phẩm | "…theo dõi dữ liệu, áp dụng cho quản lý năng lượng." (en: "…tracking data, applied to energy management.") |
| `content/trang/du-an.yml` `thong_bao_mau` | da-duyet | "Trang mẫu. Mỗi dự án thật sẽ được trình bày theo đúng khuôn dưới đây, kèm ảnh hiện trường." | Thì tương lai. Thông báo này chỉ hiện ở bản thử, chạy thật không hiện | "Trang mẫu. Mỗi dự án thật được trình bày theo khuôn dưới đây, kèm ảnh hiện trường." (chỉ liệt kê) |
| `content/trang/kien-thuc.yml` `thong_bao_mau` | nhap | "Trang mẫu. Bài viết thật sẽ thay cho các ô dưới đây." | Thì tương lai, chỉ hiện ở bản thử | "Trang mẫu. Các ô dưới đây là chỗ của bài viết thật." |
| `i18n/locales/vi.json` `daGui` (biểu mẫu Liên hệ) | (nhãn giao diện) | "Đã gửi yêu cầu. DTS sẽ liên hệ lại theo số điện thoại đã cung cấp." | "sẽ" ở đây là việc DTS làm sau khi nhận yêu cầu, không phải năng lực tương lai | Đề xuất giữ. Nếu muốn tuyệt đối: "Đã gửi yêu cầu. DTS liên hệ lại theo số điện thoại đã cung cấp." |
| `content/trang/gioi-thieu.yml` thư ngỏ đoạn 2 | da-duyet | "Lời đầu tiên, …" | Thành ngữ mở thư, không nói về sản phẩm | Giữ (chỉ liệt kê) |
| `content/trang/trang-chu.yml` dòng 83 | da-duyet | "Bài viết mới" | "mới" nói về bài viết, không nói về công ty | Giữ (chỉ liệt kê) |
| `content/hang-muc/dieu-khien-giam-sat.md`, `thi-giac-may.md`, `dien-tu-cong-suat.md` | nhap | "xây mới", "sản phẩm mới", "thiết bị đang phát triển" | Nói về nhà xưởng hoặc sản phẩm của khách hàng | Giữ |

Không còn chỗ nào dùng "trẻ", "khởi đầu", "bước đầu", "đang xây dựng", "đang hoàn thiện", "trong thời gian tới", "dự kiến triển khai", "nhiều năm kinh nghiệm", "hàng đầu" hay "uy tín".

**Điểm 7: khối chưa có nội dung thật ở chế độ chạy thật.**

- Đội ngũ, Đối tác · Khách hàng · Chứng chỉ: `trang-khung/doi-ngu.yml` và `doi-tac.yml` đang `nhap`. Chạy thật tự ẩn trang và mục menu.
- Dự án: `content/trang/du-an.yml` đang `da-duyet` (vi), còn ba dự án đều là `mau`. Chạy thật bỏ dự án mẫu. Cần kiểm trên bản dựng chạy thật xem trang Dự án, mục "Dự án" trên menu và liên kết "Dự án" ở chân trang có còn hiện khung trống không. Tôi dựng bản chạy thật và báo kết quả sau khi bạn duyệt bảng này. Nếu còn khung trống, tôi đề xuất bỏ Dự án khỏi menu và chân trang khi không có dự án thật nào; việc này sửa mã, không sửa nội dung.
- Nhận xét của khách hàng: website không có khối này.

**Liên quan: số điện thoại ở `lien-he.yml`.** Đã đổi thành 0985.858.079 ở đợt 01/12. Hiện không còn "987.836.315" trong `content/`, nên không cần sửa.

**Trạng thái trang Giới thiệu (cần bạn quyết).** Trang đang `da-duyet` (vi), còn quy tắc 3 yêu cầu nội dung mới vào ở trạng thái `nhap`. Trạng thái đặt theo cả trang, không theo từng đoạn. Hai cách:

- (a) Giữ `da-duyet`, vì các thay đổi chỉ là bỏ ngày thành lập theo đúng câu chữ mục 14.1 bạn đã duyệt.
- (b) Chuyển cả trang về `nhap`. Khi đó chạy thật sẽ ẩn trang Giới thiệu cho tới khi duyệt lại.

Tôi đề xuất (a).

## 14.2. Hạng mục 2.5 "Tủ điện và tủ điều khiển"

| # | File | Chỗ sửa | Cũ | Mới |
|---|---|---|---|---|
| 1 | `content/hang-muc/tu-dien-tu-dieu-khien.md` (mới) | Cả file | (không có) | Đúng nguyên văn mục 14.2: `ma`, `ma_en: electrical-and-control-panels`, `nhom: tu-dong-hoa`, `thu_tu: 5`, `so_hieu: "2.5"`, tên, phạm vi, 2 nhu cầu, 2 giải pháp (giữ ngoặc "[cần kỹ sư DTS xác nhận: tiêu chuẩn áp dụng cho tủ, ví dụ IEC 61439]"), 5 phạm vi cung cấp, 4 kết quả bàn giao, SEO vi; tiếng Anh "[English draft pending Vietnamese approval]" trừ tên, `ma_en`, SEO (SEO en tôi soạn nháp); `bieu_tuong: luc-giac-tu-dien.svg`; `trang_thai: nhap/nhap` |
| 2 | `app/assets/hinh-duyet/luc-giac/luc-giac-tu-dien.svg` (mới) + `scripts` vẽ lục giác + `bieu-tuong-hang-muc.mjs` | Biểu tượng | (không có) | Lục giác hình tủ điện hai cánh, cùng nét và màu với bộ `luc-giac-*`, kèm bản nền sáng cho thẻ |
| 3 | `content/hang-muc/dieu-khien-giam-sat.md` | `pham_vi.vi` | "PLC, HMI, SCADA, tủ điều khiển, truyền động." | "PLC, HMI, SCADA, truyền động." |
| 4 | như trên | `giai_phap[0].vi` vế cuối | "…lập trình, cung cấp và lắp đặt tủ điều khiển, truyền động như biến tần, động cơ servo." | "…lập trình, cung cấp và lắp đặt hệ truyền động như biến tần, động cơ servo. Tủ điều khiển của hệ thống do DTS thiết kế và lắp ráp (hạng mục 2.5)." |
| 5 | như trên | `pham_vi_cung_cap[2].vi` | "Cung cấp, lắp đặt tủ điều khiển và truyền động." | "Cung cấp, lắp đặt hệ truyền động." |
| 6 | như trên | `seo.mo_ta.vi` | "…: PLC, HMI, SCADA, tủ điều khiển, truyền động; nâng cấp…" | "…: PLC, HMI, SCADA, truyền động; nâng cấp…" (en: bỏ "control panels") |
| 7 | `content/nhom/tu-dong-hoa.yml` | `tom_tat.vi` | "Thiết kế, tích hợp hệ thống điều khiển PLC, HMI, SCADA; tự động hóa máy và dây chuyền; kiểm tra chất lượng bằng thị giác máy." | "…; kiểm tra chất lượng bằng thị giác máy; thiết kế, lắp ráp tủ điện và tủ điều khiển." |
| 8 | như trên | `tong_quan.vi` câu liệt kê | "…thị giác máy cho kiểm tra chất lượng, kho tự động và vận chuyển nội bộ." | "…thị giác máy cho kiểm tra chất lượng, kho tự động và vận chuyển nội bộ, tủ điện và tủ điều khiển." |
| 9 | như trên | `seo.mo_ta.vi` (vi 152 ký tự, giới hạn 160) | "…; kiểm tra chất lượng bằng thị giác máy; kho tự động." | "DTS thiết kế, tích hợp hệ thống PLC, HMI, SCADA; tự động hóa máy, dây chuyền, robot; thị giác máy; kho tự động; tủ điện và tủ điều khiển." (en thêm "electrical and control panels") |
| 10 | Trang chủ khối Lĩnh vực, bảng Giải pháp trên menu, trang Giải pháp, sơ đồ trang, chân trang | Hiển thị | 4 hạng mục Tự động hóa | Tự có hạng mục 2.5, vì các chỗ này đọc từ `content/hang-muc` và `tom_tat`. Không sửa mã |
| 11 | `kiem/kiem-buoc-6-p2.mjs` dòng 3, 48, 68; `kiem/chay-kiem.mjs` dòng 116; `kiem/cau-hinh.mjs` dòng 21 | Số hạng mục | "15 hạng mục", `!== 15` | "16 hạng mục", `!== 16`; 17 biểu tượng (16 hạng mục và trang AI) |
| 12 | `app/pages/noi-bo/duyet-hinh.vue` dòng 110 | Tên mục Bảng duyệt hình | "Biểu tượng lục giác: 15 hạng mục và trang AI…" | "…16 hạng mục và trang AI…" |
| 13 | `05-website/KE-HOACH-PHASE-2.md` dòng 20, 26 | Tài liệu | "15 hạng mục", "15 trang hạng mục" | "16 hạng mục (thêm 2.5 ngày 02/12/2026, DEC-81)" |
| 14 | `05-website/DTS-QUYET-DINH-PHASE-2.md` mục 2 (dòng 84 và bảng hạng mục) | Tài liệu | "15 hạng mục" | "16 hạng mục", thêm dòng 2.5. **File này đang trong danh sách không được sửa.** Bạn cho phép sửa riêng mục 2 không? Nếu không, tôi để nguyên và ghi chú ở KE-HOACH |
| 15 | Bảng duyệt hình | Biểu tượng mới | (không có) | Thêm `luc-giac-tu-dien` vào mục biểu tượng lục giác để bạn duyệt |

Địa chỉ trang: `/giai-phap/tu-dien-tu-dieu-khien`, tiếng Anh `/en/solutions/electrical-and-control-panels` (theo `ma_en`). Không đánh số lại hạng mục cũ, không sửa 4.3.

## Đã làm (02/12/2026, chủ dự án duyệt bảng: "Duyệt, làm theo đề xuất")

- 14.1 dòng 1–6: đã sửa đúng bảng. Trang Giới thiệu giữ `da-duyet` (phương án a). Mục kiểm mới: trang Giới thiệu (vi, en) và JSON-LD không còn "thành lập", "established", "founded", "foundingDate", ngày 22/08/2025.
- Giọng văn, trang `nhap`: đã sửa `dts-monitor.yml` `tom_tat` và `kien-thuc.yml` `thong_bao_mau` theo câu đề xuất. Giữ `daGui` ("DTS sẽ liên hệ lại"). Trang `da-duyet` (`du-an.yml` `thong_bao_mau`) chỉ liệt kê, chưa sửa: chờ chủ dự án.
- 14.2 dòng 1–13, 15: đã làm. Biểu tượng `luc-giac-tu-dien.svg` sinh từ `bieu-tuong-luc-giac.mjs` (vật thể `tu-dien`). Hạng mục mới không khai báo `bieu_tuong` (như 2.2–2.4; menu và thẻ lấy biểu tượng qua `bieu-tuong-hang-muc.mjs`), có `lien_quan` trỏ 2.1 nêu ranh giới.
- 14.2 dòng 14 (`DTS-QUYET-DINH-PHASE-2.md`): **chưa sửa**, vì file nằm trong danh sách không được sửa và câu trả lời "làm theo đề xuất" không nói rõ cho phép. Đã ghi chú ở `KE-HOACH-PHASE-2.md`. Nếu chủ dự án cho phép, chỉ sửa mục 2 của file đó.
