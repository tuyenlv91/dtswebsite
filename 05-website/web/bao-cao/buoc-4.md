# Bước 4: trang chủ với hình ba tầng và chuyển động

Chạy tự động ngày 23/11/2026 (DEC-34, DEC-35). Nhánh `web`, chưa commit. Đây là điểm Cổng 3 của quy trình gốc (DAC-TA mục 12.1).

## Phiếu mở phiên

**Mục tiêu.** Dựng trang chủ `/`, `/en` từ `content/`, khớp trang chủ v9 (#home) ở 390/768/1440: đầu trang tối có lưới hạt, quầng theo con trỏ (chỉ trên nền tối), hình ba tầng, câu chủ đề (DEC-24) chữ chuyển sắc, hai nút, dải bốn lĩnh vực; năng lực chung (DEC-22); bốn thẻ lĩnh vực và "Yêu cầu khác"; giải pháp tiêu biểu giám sát điện năng có sơ đồ và ba lợi ích; quy trình; tin tức; dải kêu gọi. Chuyển động đúng danh sách mục 8, nhẹ (transform/opacity), tắt khi giảm chuyển động, dừng ngoài màn hình. Sửa ba lỗi nhẹ L6–L8 của bước 3. Bộ kiểm thêm mục trang chủ.

**Phạm vi.** `app/pages/index.vue`; component mới `DauTrangChu`, `KhoiGiaiPhapTieuBieu`, `TheTin`; sửa nhỏ `useLuoiHat` (tùy chọn số hạt), `KhoiTieuDe` (khe cột phải), `QuyTrinh`, `DaiKeuGoi`, `DauTrangCon` (chuyển động sang transform), `KhoiSanPham` (khoảng cách ghi chú dưới nút); trường nội dung `dau_trang.nhan_manh`; ba biểu tượng lợi ích; token; L6 (`nuxt.config.ts`), L7 (mục kiểm 8.1), L8 (`v-hien-dan`); bộ kiểm.

**Không làm.** Trang Giới thiệu, Dự án, Tài liệu, Tin tức (danh sách, chi tiết), Liên hệ (bước 5); nội dung thật cho ngoặc vuông; đổi logo (1,4 MB, bước 1 giữ đúng byte); commit.

**Đầu ra.** Các file trên, `kiem/kiem-trang-chu.mjs`, ảnh `bao-cao/kiem/anh/trang-chu/`, số đo `bao-cao/kiem/chuyen-dong-trang-chu.json`, `lighthouse-trang-chu.json`, phiếu này.

**Tiêu chí đạt kiểm được.** `npm run kiem` mã 0: 29 mục cũ (đã mở rộng sang trang chủ) và 5 mục mới đạt; mục mới trượt khi cố ý làm sai.

**Câu hỏi (tự trả lời).**
1. *"Năng lực chung (DEC-22)" có phải một khối riêng?* v9 #home không có khối riêng: năng lực chung nằm ở đoạn mô tả đầu trang (home-003: phần mềm, hệ thống nhúng, an toàn thông tin, năng lượng; từng hạng mục hoặc trọn gói) và câu dẫn khối "Lĩnh vực hoạt động" (home-005). **Chọn:** giữ đúng v9, không thêm khối (luật 6: không thêm ngoài v9). Giám sát điện năng nằm dưới, làm "giải pháp tiêu biểu".
2. *"Ba lợi ích" và "tin tức/dự án nếu v9 có".* v9: ba lợi ích là ba thẻ trong khối Giải pháp tiêu biểu; có khối "Tin tức và sự kiện" (ba thẻ), không có khối dự án. **Chọn:** đúng như vậy. Thứ tự và nền khối: tối / trắng / xám / trắng (Quy trình) / xám (Tin tức) / tối (kêu gọi) — như v9.
3. *Cụm chữ chuyển sắc của câu chủ đề lấy từ đâu?* CSV chỉ có cả câu. **Chọn:** thêm trường tùy chọn `dau_trang.nhan_manh` (vi "tối ưu năng lượng", en "optimising energy"), ghi bằng `scripts/nhap-csv.mjs`; component cắt câu quanh cụm này, không khớp thì cả câu một màu. Đây là đánh dấu, không phải câu mới; tiếng Anh vẫn là nháp.
4. *Chữ chuyển sắc mà chỉ dùng transform/opacity?* v9 chạy `background-position` (vẽ lại mỗi khung). **Chọn:** hai lớp cùng chữ: lớp dưới dải đầu, lớp trên (`::after`, `content: attr(data-chu) / ""` để trình đọc màn hình không đọc hai lần) dải cuối cùng ba màu; lớp trên hiện/mờ bằng opacity, 7 s, qua lại như v9.
5. *Các chuyển động cũ chạy bằng background-position* (vạch quét đầu trang, vệt quét dải kêu gọi, đường đứt quy trình) cũng có trên trang chủ. **Chọn:** đổi sang transform, cùng quãng đường (tính lại từ % của v9, ghi trong CSS); đường đứt quy trình: khung `.noi` cắt một dải vạch dài hơn một chu kỳ 18px, dải dịch bằng transform. Áp cho mọi trang (component dùng chung).
6. *Quầng theo con trỏ.* v9 đổi nền radial-gradient của cả đầu trang mỗi lần chuột di (vẽ lại). **Chọn:** một khối 840px (vòng 420px như v9) dịch bằng transform, chỉ trong đầu trang (nền tối); không có khi giảm chuyển động.
7. *Chuyển động trong SVG ba tầng.* Xung sáng (12 chấm), vòng đo lan (2) chạy transform/opacity; vi mạch nhấp sáng (.pl) opacity; ba tầng nhấp nhô (.fl) transform; dòng chạy trên đường mạch (.trc, .flow) và vòng đo quét (.gz) là nét đứt (stroke-dashoffset/dasharray) như v9. Hình SVG nhúng trong trang luôn được trình duyệt vẽ lại khi có hoạt ảnh bên trong, kể cả transform, nên không có cách "chỉ ghép lớp" cho phần này. **Chọn:** giữ nét đứt của v9 (không đổi hình trong tai-san), đo chi phí thật (mục kiểm "độ nặng") và ghi.
8. *LCP.* Lần đo đầu: Lighthouse trang chủ 65, LCP 13,5 s vì chữ đầu trang bắt đầu ở opacity 0 (hiệu ứng trồi lên) nên Chrome không tính chữ, LCP rơi vào ảnh logo 1,4 MB. **Chọn:** hiệu ứng trồi lên bắt đầu từ opacity .01 (nhìn không khác): LCP thành đoạn mô tả, khoảng 1,4–1,5 s.
9. *Ba thẻ tin* lấy ba bài mới nhất trong `content/tin-tuc/` (bài có ngày thật trước, bài còn "[Ngày đăng]" xếp theo mã); hiện cả bài `ban_nhap: true` vì v9 trình bày ba ô mẫu này. Thẻ trỏ về trang Tin tức (trang chi tiết là việc bước 5).
10. *Tiêu đề trang chủ:* `DTS – Kiến tạo giải pháp số, tối ưu năng lượng cho công nghiệp Việt Nam` (bỏ khuôn "… – DTS"); mô tả: đoạn năng lực chung.
11. *Chiều cao đầu trang ở 390px* hơn v9 21px: v9 không có phông Be Vietnam Pro nên vẽ bằng phông thay thế hẹp hơn, tên tiếng Anh "Embedded Systems and Automation" trong dải lĩnh vực xuống thêm một dòng. Không chỉnh; mục kiểm cho ±24px và ghi lý do.

## Phiếu duyệt

### Đã làm gì

- **Trang chủ** (`app/pages/index.vue`): sáu khối như v9, chữ từ `content/trang/trang-chu.yml`, `content/linh-vuc/`, `content/tin-tuc/`, `content/cai-dat.yml`; SEO (title, description, og) theo ngôn ngữ.
- **`DauTrangChu`**: nền tối có lưới điểm và mảng chéo (v9 `.hero::before/::after`), lưới hạt canvas (`useLuoiHat` với số đo riêng của v9 `.hnet`: 18–64 hạt, nối < 140px), quầng theo con trỏ (transform), vạch quét (transform), nhãn "Industrial Digital", câu chủ đề có cụm chuyển sắc, đoạn năng lực chung, nút "Lĩnh vực hoạt động" (hổ phách, ánh quét) và "Liên hệ DTS" (kính mờ), hình ba tầng (`ba-tang.svg` inline, tên đọc được theo ngôn ngữ `hinh.baTang`), dải bốn lĩnh vực (biểu tượng lục giác, tên hai ngôn ngữ, rê chuột: nền sáng, biểu tượng phóng to phát sáng, vạch chạy ra). Chữ trồi lên lần lượt, hình hiện ra. `useDungKhiAn` trên cả đầu trang: ra khỏi màn hình hoặc thẻ ẩn thì mọi hoạt ảnh (kể cả trong SVG) dừng, lưới hạt dừng `requestAnimationFrame`.
- **`KhoiGiaiPhapTieuBieu`**: đầu khối, `SoDoGiamSat` (dùng lại), ba thẻ lợi ích có biểu tượng (`public/bieu-tuong/loi-ich-*.svg`, chép nguyên byte từ tai-san bằng `npm run chuyen-svg`), nút sang Giải pháp năng lượng.
- **`TheTin`** (dùng lại ở bước 5): ô chờ ảnh như v9, loại bài, ngày, tiêu đề, tóm tắt; rê chuột nhấc lên, viền sáng (không phủ chữ).
- **Chuyển động dùng chung đổi sang transform** (câu hỏi 5): `.scanl` chuyển vào `chuyen-dong-hinh.css`; `DaiKeuGoi` vệt quét; `QuyTrinh` đường đứt.
- **Hình ba tầng có liên kết như v9**: `scripts/chuyen-svg.mjs` không còn đổi href sang trang thành neo hỏng (chỉ `app/assets/hinh/ba-tang.svg` đổi); `HinhSvg` thêm prop `lienKet`, `tenNhom`.
- **L6** `nuxt.config.ts`: đọc `content/hang-muc` theo thư mục của file cấu hình (`import.meta.url`), duyệt mọi thư mục con, lấy lĩnh vực theo trường `linh_vuc`.
- **L7** mục kiểm 8.1: chạy ở 1440 và 390px, rê lên từng dòng chữ của mỗi khối, sau mỗi lần rê so nền mọi dòng chữ nền sáng; thêm trang chủ và thẻ tin. Ngay lần chạy đầu bắt được một lỗi thật: bóng sáng của nút "Yêu cầu trình diễn sản phẩm" (trang Phần mềm) phủ lên dòng ghi chú ngay dưới (chênh 7–11/255). Sửa: ghi chú sau nút cách 44px thay vì 14px.
- **L8** `v-hien-dan`: chỉ gỡ trạng thái khi `transitionend` của chính phần tử (`e.target === el`).
- README, QUAN-TRI (cách sửa câu chủ đề và cụm chuyển sắc) cập nhật.

### Mục kiểm mới và mở rộng (29 → 34 mục)

| Mục | Kiểm gì |
|---|---|
| Trang chủ: ảnh chụp và khung so với v9 (390/768/1440) — mới | Ảnh cả trang đặt cạnh v9 `bao-cao/kiem/anh/trang-chu/trang-chu-{390,768,1440}.jpg`; số khối, nền từng khối (tối/trắng/xám), khối nào có hình lớn (SVG ≥ 200 hoặc canvas), nhãn khối theo thứ tự, câu chủ đề, cỡ chữ, cụm chuyển sắc và có dải chuyển sắc, nhãn, số nút đầu trang, có lưới hạt / quầng / vạch quét, viewBox hình ba tầng, chiều cao đầu trang (±24px), số ô và cột dải lĩnh vực, số thẻ, "Yêu cầu khác", lợi ích, bước, thẻ tin, sơ đồ, nút, số cột từng lưới, tràn ngang |
| Trang chủ: câu chủ đề và các khối đủ ở vi/en — mới | `/`, `/en` đúng câu trong `content/` theo ngôn ngữ: h1 (và tên trình đọc màn hình đọc, không lặp cụm chuyển sắc), cụm chuyển sắc (phải nằm trong câu), nhãn, mô tả năng lực chung, hai nút, dải lĩnh vực hai ngôn ngữ, bốn thẻ, "Yêu cầu khác", tiêu đề bốn khối, ba lợi ích, sơ đồ, năm bước, ba thẻ tin, "Xem tất cả", dải kêu gọi, title, description, og; /en không còn chữ tiếng Việt ngoài tên phụ `lang="vi"` |
| Trang chủ: chuyển động chỉ transform/opacity, không giật khung — mới | (a) cuộn hết `/`, `/en`, đưa chuột qua đầu trang: mọi hoạt ảnh keyframe, hiện dần khi cuộn, quầng theo con trỏ của phần tử HTML chỉ chạy transform/opacity; trong SVG thêm nét đứt của v9; (b) dừng riêng hoạt ảnh SVG: hoạt ảnh HTML không gây tính lại bố cục (≤ 2 lần/2 s); (c) đếm khung bằng requestAnimationFrame 5 s khi đầu trang hiện: 1440 CPU thường (p95 ≤ 20 ms, không khung > 50 ms), 1440 và 390 CPU chậm 4 lần (p95 ≤ 34 ms), không long task; ghi số đo v9 cùng cách để so |
| Trang chủ: dừng chuyển động khi ra khỏi màn hình / thẻ ẩn — mới | Đầu trang hiện: ≥ 10 hoạt ảnh hình ba tầng chạy, lưới hạt chạy; cuộn ra: mọi hoạt ảnh lặp của đầu trang dừng, lưới hạt dừng; cuộn về: chạy lại đủ; thẻ ẩn: dừng hết |
| Lighthouse trang chủ (hiệu năng, LCP) — mới | `/`, `/en`, điện thoại giả lập, một lượt khởi động bỏ kết quả: hiệu năng ≥ 70, LCP ≤ 2,5 s, TBT ≤ 400 ms, CLS ≤ 0,1, trợ năng ≥ 90; ghi phần tử LCP |
| (mở rộng) Chuyển động SVG, lưới hạt | Thêm `/`, `/en` vào nhóm trang kiểm kỹ (không requestAnimationFrame / hoạt ảnh khi giảm chuyển động; lưới hạt, sơ đồ, quy trình chạy/dừng theo màn hình và thẻ ẩn; không hoạt ảnh liên tục ngoài vùng có dừng) |
| (mở rộng) 8.1 không phủ / nghiêng chữ | L7 (xem trên); 6 trang, 2 bề rộng |
| (mở rộng) Tương phản đo bằng điểm ảnh | Chữ tô dải chuyển sắc (`background-clip: text`) đo từng màu của dải; đầu trang chủ khi chuyển động bình thường, con trỏ đặt dưới câu chủ đề / đoạn mô tả / dải lĩnh vực (quầng ngay dưới chữ, lưới hạt đang chạy), 1440 và 390, vi và en |
| (mở rộng) Tương phản và trợ năng (axe) | Thêm `/`, `/en` khi chuyển động bình thường, sau khi cuộn hết trang |
| (mở rộng) SEO từng trang | Thêm trang chủ: title, description, og theo ngôn ngữ |

Các mục chạy trên mọi trang (giảm chuyển động, liên kết, bản dịch, axe, tương phản) tự áp cho trang chủ mới vì `/`, `/en` có trong danh sách từ bước 1.

### Kết quả bộ kiểm (lần chạy cuối)

Chạy `npm run kiem` lúc 22:07 23/11/2026 (dựng lại từ đầu), mã thoát 0, **34/34 mục đạt** (29 mục cũ + 5 mục mới), khoảng 22 phút (mục 8.1 nay rê từng dòng ở hai bề rộng: khoảng 7,5 phút). Bản đầy đủ: `bao-cao/kiem/ket-qua.md`.

| Mục | Kết quả | Thời gian |
|---|---|---|
| Kiểm kiểu; dựng bản tĩnh (66 địa chỉ) | ĐẠT | 11 s; 18 s |
| Khóa dịch (53 khóa); nội dung hợp kiểu; đủ vi/en; CSV; ngoặc vuông | ĐẠT | < 1 s |
| Soát token; mã băm logo (cảnh báo caBX như bước 1); phông tự lưu | ĐẠT | < 1 s |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 (632 thẻ liên kết) | ĐẠT | 43 s |
| Bản dịch hiện trên trang; logo; ảnh chụp so với v9; khung menu; bề rộng; bàn phím | ĐẠT | 19; 13; 20; 6; 16; 4 s |
| Tương phản và trợ năng (axe; thêm trang chủ khi chuyển động bình thường) | ĐẠT (1935 lượt chữ) | 69 s |
| Tương phản đo bằng điểm ảnh (thêm chữ chuyển sắc, quầng dưới chữ đầu trang chủ) | ĐẠT (3836 dòng, thấp nhất 4,75:1) | 90 s |
| Giảm chuyển động; dừng chuyển động (bước 1) | ĐẠT | 29; 2 s |
| Trang lĩnh vực so với v9; chuyển động SVG (thêm /, /en); câu hỏi; SEO (thêm trang chủ) | ĐẠT | 61; 66; 2; 0 s |
| Không phủ màu, không nghiêng chữ (8.1: 1440 + 390, từng dòng, thêm trang chủ) | ĐẠT (91 khối, 957 lần rê, 7925 lần so nền) | 442 s |
| **Trang chủ: ảnh chụp và khung so với v9** | ĐẠT (đầu trang 820/820, 1245/1245, 1454/1433px) | 15 s |
| **Trang chủ: câu chủ đề và các khối đủ ở vi/en** | ĐẠT | 2 s |
| **Trang chủ: chuyển động chỉ transform/opacity, không giật khung** | ĐẠT | 43 s |
| **Trang chủ: dừng chuyển động khi ra khỏi màn hình / thẻ ẩn** | ĐẠT (50 hoạt ảnh lặp) | 4 s |
| Lighthouse (bước 1–3) | ĐẠT (`/` 76 vì đo ở lượt đầu Chrome mới mở, xem dưới) | 29 s |
| **Lighthouse trang chủ** | ĐẠT (`/` 98, `/en` 99) | 28 s |
| Studio (bản máy chủ); quy tắc mở rộng | ĐẠT | 41; 78 s |

### Số đo chuyển động và Lighthouse

**Độ nặng chuyển động** (`bao-cao/kiem/chuyen-dong-trang-chu.json`; đếm khung bằng requestAnimationFrame 5 giây khi đầu trang hiện, Chrome không giao diện):

| Trường hợp | Khung/5 s | p95 khoảng cách khung | Khung lớn nhất | Long task | Việc luồng chính |
|---|---|---|---|---|---|
| 1440px, CPU thường | 301 | 16,9 ms | 17,1 ms | 0 | 741 ms (15%) |
| 1440px, CPU chậm 4 lần | 301 | 16,8 ms | 19,0 ms | 0 | 2907 ms |
| 390px, CPU chậm 4 lần | 302 | 16,8 ms | 18,7 ms | 0 | 2795 ms |
| v9, 1440px, CPU chậm 4 lần | 239 | 33,4 ms | — | — | 5059 ms |

Ngưỡng: không long task; CPU thường p95 ≤ 20 ms, không khung > 50 ms; CPU chậm 4 lần p95 ≤ 34 ms (≥ 30 khung/s). Hoạt ảnh của phần tử HTML (khi dừng SVG) gây 0 lần tính lại bố cục trong 2 giây. Khi hình ba tầng chạy, Chrome tính lại bố cục phần SVG mỗi khung (rất nhẹ): đó là cách Chrome vẽ hoạt ảnh bên trong SVG nhúng, xảy ra với mọi thuộc tính kể cả transform (đã thử dừng riêng từng nhóm .trc/.flow/.gz, .fl, xung sáng: nhóm nào chạy cũng vậy). Bản mới tốn ít việc luồng chính hơn v9 (khoảng 2,8–2,9 s so với 4,7–5,1 s mỗi 5 giây khi CPU chậm 4 lần). Số khung của v9 không lặp lại được (lần của người dựng 239 khung/5 s, lần của người soát 301): số khung trên Chrome không giao diện dao động, chỉ so việc luồng chính (sửa theo soát S5).

**Lighthouse trang chủ** (điện thoại giả lập, một lượt khởi động bỏ kết quả): `/` hiệu năng 98, LCP 1,5 s (đoạn mô tả đầu trang), FCP 1,5 s, TBT 166 ms, CLS 0; `/en` 99, LCP 1,4 s, TBT 117 ms, CLS 0,028; trợ năng 100; tổng tải 2,35 MB (logo 1,47 MB). Trước khi sửa LCP (câu hỏi 8): 65, LCP 13,5 s. Mục Lighthouse cũ đo `/` ngay lượt đầu của Chrome vừa mở nên ra 76 (lượt đầu chậm 300–600 ms với mọi trang: đã thử đo `/giai-phap/nang-luong` trước thì trang đó tụt từ 99 xuống 79–81); mục mới có lượt khởi động.

### Chứng minh bộ kiểm bắt được lỗi

Nhật ký: `bao-cao/kiem/chung-minh-bat-loi-buoc-4.txt`. Cố ý làm sai bảy chỗ cùng lúc (script tạm, đã xóa), `nuxt generate`, `npm run kiem -- --khong-dung`: **9 mục trượt, mã thoát 1**; cả 5 mục mới trượt đúng lỗi của mình.

| Lỗi cố ý | Mục bắt được |
|---|---|
| Vạch quét `.scanl` chạy lại bằng background-position | Trang chủ: chỉ transform/opacity (`backgroundPositionX/Y`) |
| `DauTrangChu` bỏ `useDungKhiAn` | Trang chủ: dừng chuyển động (50/50 hoạt ảnh, lưới hạt vẫn chạy khi ra màn hình và khi thẻ ẩn); Chuyển động SVG (hoạt ảnh ngoài vùng có dừng) |
| Chữ đầu trang trồi lên từ opacity 0 | Lighthouse trang chủ: `/` 69, LCP 12,5 s rơi vào `img.logo` |
| Khối Giải pháp tiêu biểu nền trắng | Trang chủ: khung so với v9 (nền từng khối, cả ba bề rộng) |
| `nhan_manh.en` = "optimizing energy" (không nằm trong câu) | Trang chủ: nội dung vi/en; Bảng câu chữ CSV |
| Lớp quầng phủ vùng chữ thẻ tin khi rê | 8.1 (nền dưới chữ thẻ tin đổi) |
| Tên phụ dải lĩnh vực về màu v9 #A9C4F5 | Tương phản điểm ảnh (3,85–4,26:1 khi quầng dưới chữ) |

Hoàn lại sáu file từ bản sao lưu, chạy lại toàn bộ: 34/34 đạt (bảng trên).

Trước đó, lần chạy đầu với bộ kiểm mới đã bắt bốn lỗi thật, đã sửa:
1. Nhãn tầng trong hình ba tầng là liên kết (v9: Phần cứng → Hệ thống nhúng, Phần mềm → Phần mềm, Giải pháp → Giải pháp) nhưng `scripts/chuyen-svg.mjs` (bước 3) đổi `href="#phan-mem"` thành neo hỏng `#ba-tang--phan-mem` (mục Liên kết: 6 lỗi), và hình `role="img"` chứa liên kết (axe nested-interactive: 20 lỗi). Sửa: script chỉ đổi href trỏ tới id có trong hình; `HinhSvg` nhận `lienKet` (địa chỉ thật, tên theo ngôn ngữ) và `tenNhom` (role="group").
2. Tên phụ dải lĩnh vực 2,8–3,9:1 khi quầng theo con trỏ nằm dưới (lỗi có sẵn trong v9): lót lớp tối dưới kính, màu `#A9C4F5` → `#CFE0FF`.
3. Bóng nút "Yêu cầu trình diễn sản phẩm" (trang Phần mềm) phủ dòng ghi chú ngay dưới khi rê (8.1 rê từng dòng, L7): ghi chú cách 44px thay 14px.
4. LCP trang chủ 13,5 s (câu hỏi 8).
5. Tên trình đọc màn hình của h1: mục kiểm đọc sai định dạng ảnh chụp cây trợ năng (lỗi của bộ kiểm), đã sửa.

### Quyết định đã tự chọn

Xem 11 câu hỏi ở phiếu mở phiên. Thêm: nhãn tầng trong hình ba tầng giữ là liên kết như v9 (sửa neo hỏng, tên theo ngôn ngữ); `KhoiTieuDe` có khe `phai` cho "Xem tất cả →"; L6–L8 đã sửa như mục "Đã làm gì".

### Lỗi còn lại

1. **Chuyển động trong SVG vẫn được trình duyệt vẽ lại mỗi khung** (đặc tính của SVG nhúng); đo được nhẹ, nhưng chưa thử điện thoại thật đời thấp. Nếu cần nhẹ hơn: bớt xung sáng hoặc bộ lọc phát sáng trong hình (đổi tài sản, cần chủ dự án duyệt).
2. **Khác v9 có chủ ý:** cụm chuyển sắc hòa hai dải bằng opacity thay vì trượt dải; tên phụ dải lĩnh vực sáng hơn, kính có lót tối; ghi chú dưới nút trang Phần mềm cách 44px; chữ đầu trang bắt đầu từ opacity .01. Cần chủ dự án nhìn.
3. **Đầu trang ở 390px cao hơn v9 21px** (phông thật rộng hơn phông thay thế của v9).
4. **Logo 1,47 MB** vẫn là phần nặng nhất mọi trang (bước 1 giữ nguyên byte); tổng tải trang chủ 2,35 MB. Mẹo `opacity: .01` (câu hỏi 8) chỉ đưa LCP sang đoạn mô tả; cái nặng thật vẫn là logo: mục Lighthouse cũ đo `/` ở lượt đầu Chrome được 76 (lần người dựng) và 78, LCP 4,0 s (lần người soát, S8). Làm nhẹ logo nên đưa vào bước 6.
5. **Đo khung hình bằng Chrome không giao diện, không GPU**: chỉ để so tương đối.
6. **Bộ kiểm chạy khoảng 22 phút** (8.1 khoảng 7,5 phút). Có thể chỉ rê từng dòng ở một bề rộng nếu thấy quá lâu.
7. Mục Lighthouse cũ đo `/` ở lượt đầu Chrome nên điểm trang chủ ở đó (76) thấp hơn thật; không sửa mục cũ.
8. Thẻ tin trỏ về trang Tin tức (chưa có trang chi tiết, bước 5); ba thẻ là bài nháp chữ trong ngoặc vuông.
9. Các lỗi còn lại của bước 1–3 giữ nguyên (logo caBX, L5 bước 3, chưa thử Safari/Firefox/điện thoại thật, Studio chưa đăng nhập thật).

## Chuẩn bị Cổng 3 (duyệt trên bản chạy thử)

**Mở bản chạy thử** (trong `05-website/web/`):

```
npm ci                 # lần đầu
npm run generate       # dựng bản tĩnh (khoảng 20 giây)
npm run preview        # mở http://localhost:4173 (tiếng Việt), http://localhost:4173/en (tiếng Anh)
```

Hoặc `npm run dev` rồi mở http://localhost:3000 (sửa nội dung thấy ngay; chuyển động giống bản dựng). Đặt cạnh v9: mở `05-website/demo/v9/index.html` bằng trình duyệt (trang chủ là `#home`). Ảnh đặt cạnh nhau đã chụp: `bao-cao/kiem/anh/trang-chu/`, `anh/linh-vuc/`, `anh/`.

**Danh sách chủ dự án nhìn tay** (máy tính và điện thoại thật, Chrome/Edge, nếu được Safari/iPhone):

1. Đầu trang chủ: câu chủ đề, cụm "tối ưu năng lượng" chuyển sắc có dễ chịu không (v9 trượt dải màu, bản mới hòa hai dải bằng độ mờ); chữ trồi lên lúc mở trang; hình ba tầng hiện ra.
2. Hình ba tầng: xung sáng chạy từ tầng Phần cứng lên Giải pháp, vòng đo màu xanh lá quét, vi mạch nhấp sáng, dòng chạy trên đường mạch, ba tầng nhấp nhô. Có mượt trên máy yếu / điện thoại không; có thấy quá nhiều chuyển động không.
3. Lưới hạt nối nhau và quầng sáng theo con trỏ (chỉ trong vùng tối đầu trang): rê chuột khắp đầu trang.
4. Dải bốn lĩnh vực dưới đầu trang: rê chuột từng ô; bấm sang trang lĩnh vực.
5. Bốn thẻ lĩnh vực và dải "Yêu cầu khác": rê chuột (thẻ nhấc, viền sáng, hình thẻ khác tối đi), không có quầng nào phủ lên chữ nền trắng.
6. Giải pháp tiêu biểu: gói tin chạy trên sơ đồ; ba thẻ lợi ích; nút sang Giải pháp năng lượng.
7. Quy trình triển khai: đường đứt chạy, nút lần lượt nhấp sáng; trên điện thoại thành trục dọc.
8. Tin tức và sự kiện: ba ô mẫu (nội dung trong ngoặc vuông chờ bài thật).
9. Bật "giảm chuyển động" của hệ điều hành (Windows: Cài đặt › Trợ năng › Hiệu ứng hình ảnh › tắt Hiệu ứng hoạt ảnh; iPhone: Trợ năng › Chuyển động › Giảm chuyển động): mọi thứ đứng yên, nội dung vẫn hiện đủ.
10. Đổi VI/EN trên trang chủ; đọc bản tiếng Anh nháp của câu chủ đề "Building digital solutions and optimising energy for Vietnamese industry." và cụm nhấn mạnh "optimising energy".
11. Phông Be Vietnam Pro trên trình duyệt thật (bộ kiểm chạy bằng Chrome không giao diện).
12. Các quyết định chờ chủ dự án: câu hỏi 1 (không có khối "năng lực chung" riêng, như v9), câu hỏi 9 (hiện bài nháp ở trang chủ), khoảng cách ghi chú dưới nút trang Phần mềm (44px thay 14px), L5 của bước 3 (khối sản phẩm chưa có hình hiện biểu tượng lục giác).
13. Theo DAC-TA 12.1: thêm một lượt đối chiếu với v9 trong phiên trò chuyện của Project DTS_Brand. Mang theo: ba ảnh đặt cạnh nhau của trang chủ `bao-cao/anh-soat/buoc-4/canh-nhau-{1440,768,390}.jpg` (ảnh của người soát, chỗ cố định) hoặc `bao-cao/kiem/anh/trang-chu/trang-chu-{1440,768,390}.jpg` (lần chạy kiem mới nhất), ảnh trang lĩnh vực `bao-cao/kiem/anh/linh-vuc/*-1440.jpg`, và danh sách khác biệt có chủ ý dưới đây.

**Khác biệt có chủ ý so với v9** (chủ dự án nhìn và quyết):
- Cụm "tối ưu năng lượng" chuyển sắc bằng cách hòa hai dải màu (opacity), v9 trượt dải màu (background-position).
- Dải bốn lĩnh vực: kính có lót tối (v9 chỉ trắng 7%), tên phụ màu #CFE0FF (v9 #A9C4F5) để đạt 4,5:1 khi quầng sáng nằm dưới chữ.
- Trang Phần mềm: dòng ghi chú dưới nút "Yêu cầu trình diễn sản phẩm" cách nút 44px (v9 14px) để bóng sáng của nút không phủ lên chữ.
- Đầu trang chủ ở 390px cao hơn v9 21px (phông Be Vietnam Pro thật rộng hơn phông thay thế v9 dùng).
- Chữ đầu trang trồi lên từ độ mờ .01 (v9 từ 0) để đo LCP đúng; nhìn không khác.
- Vạch quét, vệt quét dải kêu gọi, đường đứt quy trình, quầng theo con trỏ chạy bằng transform thay cho vẽ lại nền; nhìn như v9.
- Nhãn tầng trong hình ba tầng vẫn là liên kết như v9, nhưng trỏ tới địa chỉ thật; nhãn và tên đọc theo ngôn ngữ trang.
- (Vòng sửa 1, S4) giãn dòng tên phụ, số thứ tự thẻ, "Xem chi tiết →" đã về như v9: không còn là khác biệt.

**Lưu ý về ảnh:** thư mục `bao-cao/kiem/anh/` bị xóa và chụp lại mỗi lần `npm run kiem` (luật chỉ giữ ảnh lần chạy mới nhất). Xem ảnh sau lần chạy cuối, hoặc dùng ảnh duyệt đã chép ra chỗ cố định `bao-cao/anh-soat/buoc-4/`.

## Soát độc lập (phiên điều phối ghi)

- Vòng 1 (`buoc-4-soat-vong-1.md`): đạt, không lỗi chặn. 4 nên sửa (S1 bộ kiểm không bắt quầng sáng chạy khi giảm chuyển động; S2 bộ kiểm không bắt đổi màu nút; S3 chữ Việt trong SVG ở /en thiếu lang; S4 khối Lĩnh vực cao hơn v9 21–46px do giãn dòng), 5 ghi nhận (S5–S9). Đã sửa S1–S4, S9; S5, S8 ghi lại số đo đúng.
- Không cần vòng soát 2: các sửa đều là mục kiểm mới có chứng minh bắt lỗi (`kiem/chung-minh-bat-loi-buoc-4-vong-1.txt`) và một chỉnh giãn dòng được mục so chiều cao khối xác nhận (+2 đến +6px so với v9).
- Phiên điều phối chạy lại `npm run kiem`: 35/35 đạt, mã thoát 0. Lighthouse `/`: 98 (mục trang chủ), 77 ở mục Lighthouse chung; phần nặng là logo 1,47 MB.

## Vòng sửa 1

Theo `bao-cao/buoc-4-soat-vong-1.md` (đạt, không lỗi chặn; S1–S4 nên sửa, S5–S9 ghi nhận). Ảnh của người soát chép sang `bao-cao/anh-soat/buoc-4/` (ngoài thư mục kiem xóa mỗi lần chạy), đường dẫn trong phiếu soát đã sửa.

| Mã | Đã sửa | Bộ kiểm |
|---|---|---|
| S1 | Mã vốn đúng; thêm mục kiểm mới **"Giảm chuyển động: chuyển động theo con trỏ đứng yên"** (`kiemConTroGiamChuyenDong`): chế độ giảm chuyển động, 1440 và 390px, 5 vùng (đầu trang chủ vi/en, đầu trang con `/giai-phap`, `/giai-phap/nang-luong` có `.part`, lưới thẻ lĩnh vực và "Yêu cầu khác"), rê chuột 50 điểm; so thuộc tính style và transform tính được của 2118 phần tử trước/sau | Bỏ `giamChuyenDong()` ở `khiDiChuot`: TRƯỢT 4 lỗi (`.quang` đổi transform, 1440/390, vi/en). Lượt thử đầu mục mới lại đạt vì ảnh "trước" chụp sau khi chuột đã vào đầu trang — đã sửa bộ kiểm rồi thử lại |
| S2 | Mục "Trang chủ: khung so với v9" so thêm màu chữ, màu nền, các màu của dải nền (±4/255) của: nút chính và nút phụ đầu trang, nút giải pháp tiêu biểu, nút dải kêu gọi, liên kết "Yêu cầu khác", nhãn đầu trang, cụm chuyển sắc. Dải lĩnh vực (kính có lót tối) không so vì là khác biệt có chủ ý | Nút chính đổi sang xanh đậm, chữ trắng: TRƯỢT 6 lỗi (màu nền và màu chữ, cả 3 bề rộng) |
| S3 | `scripts/chuyen-svg.mjs` gắn `lang` cho chữ trong hình (dòng nghiêng không dấu → `en`, dòng có dấu hoặc đứng trên dòng tiếng Anh như "Gateway" → `vi`; không dịch gì): đổi `ba-tang.svg`, `so-do-giam-sat-dien-nang.svg`, `man-hinh-phan-mem.svg`. `HinhSvg` ẩn `role="img"`+`aria-label` tiếng Việt viết sẵn trong file (`aria-hidden="true"`) vì phần tử bọc ngoài đã có tên theo ngôn ngữ (hết hai `role="img"` lồng nhau ở sơ đồ); hình ba tầng (có liên kết) là `role="group"` tên i18n, nhãn liên kết theo ngôn ngữ. Mục vi/en không bỏ qua SVG nữa: soát cả chữ trong hình và `aria-label`, `alt`, `title` không bị ẩn | Bỏ `lang="vi"` trong hình: mục vi/en TRƯỢT ("Giải pháp… Phần mềm… Phần cứng" ở /en) |
| S4 | `.ten-phu-nho`, `.lien-ket-them` (khoi.css), `.gno` (TheLinhVuc) giãn dòng `normal` như v9. Khối "Lĩnh vực hoạt động" nay 1168/1162 (1440), 1892/1890 (768), 3284/3282px (390); trước 1183/1916/3328 | Mục khung trang chủ so thêm chiều cao từng khối sau đầu trang ±12px (lệch lớn nhất hiện 10px, Tin tức 768px, do số đo phông) |
| S5 | Sửa đoạn số đo v9 trong phiếu: chỉ so việc luồng chính, ghi số khung dao động | — |
| S8 | Ghi số đo đúng vào "Lỗi còn lại" 4 (logo là phần nặng, Lighthouse cũ `/` 76–78, LCP 4,0 s) | — |
| S9 | "Chuẩn bị Cổng 3": thêm danh sách khác biệt có chủ ý, ghi `bao-cao/kiem/anh/` bị xóa mỗi lần chạy, việc 13 ghi rõ ảnh mang theo | — |
| S6, S7 | Ghi nhận, không sửa (chuyển tiếp khi rê như v9; lệch khoảng cách do phông) | — |

Nhật ký chứng minh: `bao-cao/kiem/chung-minh-bat-loi-buoc-4-vong-1.txt` (ba lỗi cố ý cùng lúc, `nuxt generate`, chạy riêng ba mục; hoàn lại hai file từ sao lưu).

**Kết quả `npm run kiem` sau vòng sửa 1** (dựng lại từ đầu, mã thoát 0): **35/35 mục đạt** (34 cũ + 1 mới), khoảng 23 phút. Bản đầy đủ `bao-cao/kiem/ket-qua.md`.

| Mục | Kết quả |
|---|---|
| Kiểm kiểu; dựng; khóa dịch; nội dung (4 mục); token; logo; phông | ĐẠT |
| Liên kết; bản dịch; logo trên trang; ảnh chụp; khung menu; bề rộng; bàn phím | ĐẠT |
| axe; tương phản điểm ảnh (3836 dòng, thấp nhất 4,75:1) | ĐẠT |
| Giảm chuyển động; dừng chuyển động | ĐẠT |
| Trang lĩnh vực so với v9; chuyển động SVG; câu hỏi; SEO; 8.1 (957 lần rê) | ĐẠT |
| Trang chủ: khung so với v9 (thêm màu nút, chiều cao khối) | ĐẠT |
| Trang chủ: nội dung vi/en (thêm chữ và nhãn trong SVG) | ĐẠT |
| Trang chủ: transform/opacity, khung hình; dừng chuyển động | ĐẠT |
| **Giảm chuyển động: chuyển động theo con trỏ đứng yên** (mới) | ĐẠT |
| Lighthouse cũ (`/` 77, LCP 4,0 s ở lượt đầu Chrome); Lighthouse trang chủ (`/` 96, `/en` 94, LCP 1,4 s) | ĐẠT |
| Studio; quy tắc mở rộng | ĐẠT |
