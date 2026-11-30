# Phase 2 – Bước 4: Trang chủ bảy khối

1/12/2026. Theo `KE-HOACH-PHASE-2.md` bước 4, mục 3 điểm 5, 6, 8, 15; bản quyết định mục 1.2, 1.3, 1.4, 4 (câu chữ từng khối), 6,
12.2, 12.3, 14.3 điểm 2, 14.4; DEC-44, DEC-47, DEC-53, DEC-66.

## Phiếu mở

**Mục tiêu.** Trang chủ `/` và `/en` đủ bảy khối theo mục 4: (1) màn đầu — câu chủ đề, dòng phụ mục 1.2, một nút kêu gọi, hình ba
tầng; (2) lĩnh vực hoạt động — ba thẻ lĩnh vực Phase 2 và dải nhóm Thiết kế và phát triển theo yêu cầu, mở bằng nhu cầu; (3) nền
tảng công nghệ — tiêu đề "Tối ưu bắt đầu từ đo lường chính xác", câu khối 3 (DEC-66), chuỗi Đo → Kết nối → Phân tích → Tối ưu, sơ
đồ giám sát, màn hình giám sát minh họa dựng bằng mã có nhãn "dữ liệu mô phỏng"; (4) quy trình năm bước; (5) ba dự án mẫu nhãn MẪU,
dải logo khách hàng / đối tác dạng khung, câu `[cần bổ sung khi có dự án thật]`; (6) câu đội ngũ, dải đội ngũ ẩn danh, ba bài viết
mới (tự ẩn khi chưa có bài); (7) lời mời và liên kết công cụ tự kiểm tra (khung). Bỏ khối "Giải pháp tiêu biểu", chữ "kiểm toán
năng lượng" và dải "Yêu cầu khác". Mỗi khối đọc trạng thái; chạy thật khối không còn mục thì ẩn; dữ liệu MẪU không hiện khi chạy thật.

**Không làm.** Công tắc từng khối trong `cai-dat.yml` (bước 7); bài viết Kiến thức (bước 5); nội dung công cụ tự kiểm tra (chờ đối
chiếu Luật 77/2025/QH15); sơ đồ kể chuyện theo cuộn (14.3 điểm 1, bước 6); mốc ảnh so v9 mới (bước 7); không chạy cả bộ kiểm.

**Tiêu chí đạt (kiểm được).**
1. Bản thử: `[data-trang-chu]` có đúng bảy khối theo thứ tự `man-dau → linh-vuc → nen-tang → quy-trinh → du-an → doi-ngu → lien-he`
   ở vi/en, 1440 và 390px.
2. Khối 3 có chữ "dữ liệu mô phỏng" / "simulated data" và nhãn trên màn hình giám sát; trang chủ không có "Giải pháp tiêu biểu",
   "kiểm toán năng lượng" / "energy audit" (kể cả `<title>`, mô tả).
3. Câu chữ từng khối đúng `content/` (mục kiểm "Trang chủ: câu chủ đề và các khối đủ ở vi/en", viết lại cho bảy khối).
4. Bản chạy thật: HTML và `_payload.json` trang chủ không có nhãn MẪU, không có câu của dữ liệu mẫu.
5. Màn hình giám sát: chỉ chạy khi đang thấy, dừng khi ra khỏi màn hình / thẻ ẩn, đứng yên khi giảm chuyển động; console sạch.
6. generate / build bản thử, build chạy thật thành công; typecheck đạt; các mục kiểm liên quan đạt (gồm "Tương phản đo bằng điểm ảnh").

## Phiếu duyệt

### Đã làm

**Nội dung** (`content/`, sửa thẳng, CSV không đụng):
- `trang/trang-chu.yml` viết lại theo bảy khối: `dau_trang` (câu chủ đề mục 1.2 "…tối ưu vận hành và năng lượng…", cụm chuyển sắc
  "tối ưu vận hành và năng lượng", dòng phụ đã có từ bước 2; bỏ `nut_linh_vuc`), `linh_vuc` (giữ), `nen_tang` (nhãn, tiêu đề mục 1.2,
  câu khối 3 nguyên văn với ngoặc vuông danh mục giao thức, chuỗi bốn bước, chú thích màn hình), `du_an` (tiêu đề, câu chờ, liên kết,
  nhãn dải logo), `doi_ngu` (câu khối 6 nguyên văn với ngoặc vuông, câu bài viết khối 6, tiêu đề "Bài viết mới"), `lien_he` (câu khối 7,
  dòng công cụ tự kiểm tra + `[cần đối chiếu luật trước khi làm công cụ]`). Bỏ `giai_phap_tieu_bieu`, `cap_nhat`. Tiếng Anh: tiêu đề,
  nhãn soạn nháp; câu dài là `[English draft pending Vietnamese approval]`; câu chủ đề tiếng Anh dùng bản nháp ghi ở mục 1.2.
- `nhom/thiet-ke-theo-yeu-cau.yml`: trường mới `dai_rieng: true` (trang chủ trình bày thành dải).
- `cai-dat.yml`: bỏ khối `yeu_cau_khac`. Quy trình năm bước (khối 4): kiểm lại, đúng nguyên văn mục 4 từ bước 2.
- `trang-khung/kien-thuc-cong-cu-tu-kiem-tra.yml` (mới, nhap): trang khung công cụ tự kiểm tra.
- Mô hình (`mo-hinh-noi-dung.mjs`): `trangChu` theo bảy khối; `nhom.dai_rieng`; bỏ `caiDat.yeu_cau_khac`.

**Mã:**
- `app/pages/index.vue`: bảy thành phần, mỗi khối một dòng (bước 7 chỉ cần thêm một `v-if` mỗi dòng cho công tắc). Một lần tải dữ liệu
  dự án, khách hàng, đối tác, đội ngũ, bài viết (lọc `locDuLieu` ngay khi tải).
- Khối 1 `DauTrangChu.vue`: một nút "Liên hệ DTS" → Liên hệ; bỏ nút "Lĩnh vực hoạt động" và dải bốn lĩnh vực `.caps`; bỏ
  `white-space: nowrap` của cụm chuyển sắc (cụm mới dài hơn cột chữ ở 1440, tràn sang hình); đệm đáy bù chỗ dải cũ.
- Khối 2 `KhoiLinhVucTrangChu.vue` + `LuoiTheLinhVuc.vue` (thuộc tính `dai-rieng`; lưới co theo số thẻ 1–5 cột, ba thẻ giữ ba cột tới
  981px, 641–980px thẻ lẻ nằm giữa) + `TheNhomDai.vue` (mới: dải ngang, hình p2 Thiết kế theo yêu cầu bên trái, cùng hiệu ứng "Bừng
  sáng", không viền năng lượng, máy có chuột chạy liên tục / điện thoại một chu kỳ khi cuộn tới, quầng con trỏ chỉ trên hình). Bỏ
  dải "Yêu cầu khác" khỏi `LuoiTheLinhVuc` (trang Giải pháp đã bỏ từ bước 3).
- Khối 3 `KhoiNenTang.vue`: đầu khối, chuỗi bốn bước (ô tĩnh, mũi tên CSS), `SoDoGiamSat`, `ManHinhGiamSatMinhHoa` (mới) và chú thích.
  `SoDoGiamSat` thêm `tamDung` (`data-tam-dung`, `goc.css`): khi màn hình giám sát đang chạy thì sơ đồ tạm dừng — một điểm động chính.
- Màn hình giám sát `ManHinhGiamSatMinhHoa.vue` + mô hình `app/utils/mo-phong-nang-luong.ts` (xem mục riêng dưới). Bản "sống" (14.3
  điểm 2; vòng sửa 1: chỉ ở Bảng duyệt hình, trang chủ dùng bản tĩnh): đồng hồ mô phỏng +5 phút mỗi 2 s, số và biểu đồ cập nhật, biểu đồ vẽ dần một lần khi cuộn tới, cảnh báo bật lên
  (TransitionGroup, transform/opacity) rồi chuyển "Đã xử lý". Chỉ chạy khi ≥ 35% màn hình đang thấy và thẻ hiện; dừng khi ra khỏi
  (useDungKhiAn); giảm chuyển động: đứng yên ở ảnh chụp 14:30 (trùng bản dựng sẵn). SVG + CSS, không thư viện. Nhãn "Dữ liệu mô phỏng"
  đầu màn hình (`data-nhan-mo-phong`), chú thích dưới màn hình. Không tên hãng; khu vực đặt tên chung (xưởng gia công, dây chuyền lắp
  ráp, trạm khí nén, hệ thống lạnh, chiếu sáng – văn phòng).
- Khối 4 `QuyTrinh` (giữ).
- Khối 5 `KhoiDuAnTieuBieu.vue`: ba thẻ `TheDuAn` (thêm nhãn MẪU trên thẻ dữ liệu mẫu — áp cả trang Dự án), câu chờ, "Xem tất cả dự
  án →" (khi trang Dự án hiện), dải logo "Khách hàng và đối tác": ô chờ khung đứt có tên trong ngoặc vuông, nhãn MẪU.
- Khối 6 `KhoiDoiNguKienThuc.vue`: câu khối 6 cạnh tiêu đề, dải đội ngũ (nhóm chuyên môn, vai trò, kinh nghiệm; không tên, không
  ảnh; nhãn MẪU), khối con "Bài viết mới" (ba bài, `data-khoi-cap-nhat` giữ cho bộ kiểm cũ) tự ẩn khi chưa có bài.
- Khối 7 `KhoiLienHeTrangChu.vue` dùng `DaiKeuGoi` (thêm `moTa`, slot): lời mời khối 7, dòng công cụ tự kiểm tra (ẩn khi trang khung
  chưa hiện). `layouts/default.vue` không đặt dải kêu gọi chung ở trang chủ (khỏi hai dải).
- `NhanMau.vue` (mới): nhãn MẪU / SAMPLE; không hiện ở chạy thật.
- `trang-thai.mjs` `coHien`: chạy thật luôn bỏ bản ghi `mau: true` (kể cả lỡ đặt da-duyet) — áp mọi nơi dùng `coHien` / `locDuLieu`.
- Trang khung `/kien-thuc/cong-cu-tu-kiem-tra` (`/en/knowledge/self-check`): `pages/kien-thuc/cong-cu-tu-kiem-tra.vue`,
  `nuxt.config.ts` (i18n pages), `chi-muc-noi-dung.mjs` (KHUNG), `useLaTrang404.ts`.
- Bỏ `KhoiGiaiPhapTieuBieu.vue`. i18n: thêm `chung.mau`, `chung.mauNhan`, `trangChu.*` (chuỗi, đội ngũ, logo, `manHinh.*`); bỏ
  `trangChu.linhVuc` ("Bốn lĩnh vực…"). Token mới (không màu mới): nền màn hình, cỡ chữ màn hình, nhịp, thời gian vẽ, nhãn MẪU.

### Màn hình giám sát: công thức sinh số liệu (để chủ dự án soát)

Nhà máy giả định: cơ khí – lắp ráp quy mô vừa, hai ca 06:00–22:00. Mỗi khu vực tại phút m:
`P = nền × (1 + 2 % nhiễu) + phần theo tải × hệ số tải(giờ) × (1 + 4 % nhiễu) × hệ số sự cố`.

| Khu vực | Nền (kW) | Theo tải (kW) | Kiểu tải | Ngưỡng cảnh báo (kW) |
|---|---|---|---|---|
| Xưởng gia công | 38 | 250 | ca | 320 |
| Dây chuyền lắp ráp | 14 | 118 | ca | 160 |
| Trạm khí nén | 62 (rò rỉ, chạy không tải) | 148 | ca | 225 |
| Hệ thống lạnh | 48 | 105 | (0,35 + 0,65 × tải ca) × (0,6 + 0,4 × nhiệt độ ngày) | 190 |
| Chiếu sáng, văn phòng | 12 | 42 | hành chính 07:30–17:00, tối 0,3 | 70 |

- Hệ số tải ca (0…1): đêm 0; khởi động 05:30–06:30; nghỉ trưa 11:48–12:24 còn 0,72; giao ca 13:48–14:18 còn 0,85; nghỉ giữa ca 2
  18:12–18:42 còn 0,78; giảm 21:30–22:30. Nhiệt độ ngày: hình sin, thấp nhất 03:00, cao nhất 15:00.
- Nhiễu: số giả ngẫu nhiên tất định theo (khu vực, mốc 15 phút), nội suy tuyến tính → đường mềm; máy chủ và trình duyệt ra cùng số.
- Kết quả (đã chạy thử): nền ban đêm ≈ 195–200 kW, đỉnh ban ngày ≈ 820–880 kW (lớn nhất 895 kW trong 3 ngày), dưới ngưỡng toàn nhà
  máy 900 kW vẽ trên biểu đồ. Điện năng một ngày ≈ 13 400 kWh; tới 14:30 ≈ 8 000 kWh.
- Sự cố có lịch: trạm khí nén mỗi 4 giờ (lệch 95 phút, 25 phút, phần theo tải × 1,2 → ≈ 234–240 kW > 225); xưởng gia công mỗi 7 giờ
  (lệch 200 phút, 20 phút, × 1,18 → ≈ 324–342 kW > 320). Ban đêm sự cố không vượt ngưỡng nên không thành cảnh báo. Cảnh báo "Mới"
  tới 15 phút sau khi hết sự cố, sau đó "Đã xử lý"; hiện tối đa 3 cảnh báo bắt đầu trong 6 giờ gần nhất.
- Sản lượng 300 sản phẩm/giờ × hệ số tải ca. Suất tiêu hao năng lượng = điện năng 24 giờ gần nhất / sản lượng 24 giờ gần nhất ≈
  3,09 kWh/sản phẩm (dao động nhỏ vì cửa sổ 24 giờ); đường cơ sở 3,25 kWh/sản phẩm (giả định "trước khi tối ưu").
- Biểu đồ: công suất toàn nhà máy 24 giờ gần nhất, một điểm mỗi 15 phút; trục 0–1000 kW. Ảnh chụp ban đầu (bản dựng sẵn, giảm chuyển
  động) là 14:30: 878 kW, 7 984 kWh từ 00:00, một cảnh báo mới (xưởng gia công 14:20, 331 kW) và hai cảnh báo đã xử lý.

### Kết quả dựng và kiểm

Dựng vào thư mục tạm (scratchpad `b4/`), không đụng `.output/` của bản thử ở cổng 3000 (không có `.output/chuyen-huong.json` mới):
- `npm run generate` (bản thử): thành công, 207 địa chỉ. `npm run build` (bản thử): thành công, 205. `DTS_CHE_DO=chay-that npm run
  build`: thành công, 57 (trang khung công cụ tự kiểm tra nháp không dựng).
- `nuxt typecheck`: đạt.
- Chạy riêng (`--khong-dung --chi=…`, bản thử + `DTS_THU_MUC_CHAY_THAT`), ĐẠT: Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en;
  Bảng câu chữ CSV; Ngoặc vuông; Soát token; trùng mã; chạy thật không lộ nháp; chạy thật menu / chân trang; trang chưa duyệt không
  dựng sẵn; Liên kết nội bộ, hreflang, 404; menu, chân trang; Bản dịch hiện trên trang; Bề rộng; Bàn phím; Bàn phím mọi trang; Tương
  phản và trợ năng (axe); **Tương phản đo bằng điểm ảnh**; Giảm chuyển động; Dừng chuyển động; Chuyển động SVG; **Trang chủ: câu chủ đề
  và các khối (viết lại cho bảy khối)**; Trang chủ: chuyển động chỉ transform/opacity, không giật khung; Trang chủ: dừng chuyển động;
  Giảm chuyển động theo con trỏ (thêm dải nhóm); **Trang chủ Phase 2: đủ bảy khối… (mới)**; **Trang chủ Phase 2: chạy thật — không
  nhãn MẪU (mới)**; Trang bước 5: nội dung; Cấu trúc trang; Tăng tương phản; Màu cưỡng bức; WebKit, Edge; Console sạch (36 trang);
  Lighthouse trang chủ: `/` hiệu năng 93, `/en` 95, trợ năng 100, LCP 1,1 s, CLS ≤ 0,033, TBT 265–291 ms (Phase 1: 98–99; giảm do
  trang dài hơn, nhiều khối và mã màn hình giám sát; vẫn trên ngưỡng 70, LCP ≤ 2,5 s).
- Lần chạy đầu trượt và đã sửa: "Bản dịch hiện trên trang" (mục kiểm đòi câu mô tả dải kêu gọi chung ở trang chủ → trang chủ đòi lời
  mời khối 7); "Tương phản đo bằng điểm ảnh" (chú thích màn hình giám sát màu ghi chú 4,21:1 trên nền xám → màu chữ phụ); "Tăng tương
  phản" 390px (quầng theo con trỏ rơi dưới dòng phụ vì màn đầu thấp hơn: 6,8:1 → bỏ quầng khi tăng tương phản); "Bàn phím mọi trang"
  một lần trượt ở `/en/contact` (khung bản đồ Google, đã có từ trước, phiếu bước 3), lần sau đạt.
- Mục kiểm mới chứng minh bắt lỗi: chạy `kiemKhongMauChayThat` trên bản thử giả làm chạy thật → trượt (nhãn MẪU, câu dữ liệu mẫu).
- Không chạy cả bộ. Đã trả `bao-cao/kiem/` về bản đã commit.
- Ảnh tự xem (Playwright, thư mục tạm `scratchpad/b4/anh-cuoi/`): trang chủ 1440 / 768 / 390, vi và en, có và không giảm chuyển động;
  màn hình giám sát đang chạy (1440, 768, 390). Console sạch; không tràn ngang.

### Quyết định tự chọn

1. **Bỏ dải bốn lĩnh vực ở màn đầu.** Khối 1 mục 4 chỉ có câu chủ đề, dòng phụ, một nút, hình ba tầng; dải này trùng khối 2 ngay dưới
   (phép thử 2). Đây cũng là chỗ phép đo tương phản chập chờn ở 390px (4,32:1, phiếu bước 3): bỏ dải thì hết nguồn chập chờn. Mục
   "Tương phản đo bằng điểm ảnh" đổi điểm đặt con trỏ thứ ba từ dải sang nút kêu gọi (chữ đậm trên nền hổ phách đặc).
2. **Nút kêu gọi duy nhất là "Liên hệ DTS" → Liên hệ** (chữ `cai-dat.yml keu_goi.nut`, như dải kêu gọi), không phải "Lĩnh vực hoạt
   động": "nút kêu gọi" là lời mời liên hệ; khối 2 nằm ngay dưới màn đầu.
3. **Khối 7 là dải kêu gọi chung với câu riêng**, đặt trong trang chủ; layout không thêm dải thứ hai. Tiêu đề, nút giữ của dải chung
   ("Trao đổi yêu cầu kỹ thuật với DTS", "Liên hệ DTS") vì mục 4 khối 7 không ghi tiêu đề.
4. **Nhóm dải riêng đọc từ dữ liệu** (`dai_rieng: true`), không viết cứng mã nhóm; trang Giải pháp vẫn bốn thẻ.
5. **Bỏ khối `yeu_cau_khac` khỏi nội dung và mô hình** (không còn trang nào dùng). Kéo theo: 4 dòng CSV `home-017…020` chỉ còn ghi chú
   trong mục "Bảng câu chữ CSV" (NOI_DUNG_THEO_CSV = false). `scripts/nhap-csv.mjs` (đã khóa ghi) vẫn còn khuôn cũ.
6. **Màn hình giám sát: bản "sống" dựng sẵn nhưng trang chủ dùng bản tĩnh** (sửa ở vòng sửa 1 theo soát: chuyển động mới phải qua Bảng
   duyệt hình trước). Thuộc tính `song` (mặc định false): trang chủ là khung 14:30, không bộ đếm giờ; bản sống bày ở
   `/noi-bo/duyet-hinh` (Đợt 2), duyệt xong thì thêm `song` ở `KhoiNenTang.vue`. Khi bản sống chạy, sơ đồ tạm dừng.
   Bắt đầu ở 14:30 để ảnh tĩnh có đủ hai ca và một cảnh báo mới. Suất tiêu hao tính trên 24 giờ gần nhất (tính từ 00:00 sẽ rất cao
   buổi sáng vì điện năng ban đêm không có sản lượng). Màu: chỉ màu đã có (hổ phách cho cảnh báo, xanh lá cho đã xử lý), chữ nhỏ trên
   nền tối đều màu, không dùng chữ xanh sáng / xanh ngọc (không đạt 7:1 ở chế độ tăng tương phản).
7. **Dữ liệu mẫu bị bỏ ở chạy thật ngay trong `coHien`** (một nguồn), không chỉ ở trang chủ.
8. **Trang khung công cụ tự kiểm tra dựng luôn ở bước 4** (địa chỉ mục 2.1) để liên kết khối 7 không hỏng; trạng thái nhap nên chạy thật
   dòng liên kết ẩn và trang là 404.
9. **Dải logo**: một nhóm "Khách hàng", một nhóm "Đối tác", mỗi ô một mục dữ liệu (hiện có một mẫu mỗi bộ), không thêm ô trống giả.
10. **Câu khối 6**: cạnh tiêu đề là câu đội ngũ khi có dải đội ngũ; câu "Các bài viết kỹ thuật…" nằm ở khối con bài viết (khi chưa có
    đội ngũ thì lên cạnh tiêu đề).
11. **Cụm chuyển sắc của câu chủ đề** xuống dòng chia đều (`text-wrap: balance`, bỏ `nowrap`): ở 1440 thành "tối ưu vận hành / và
    năng lượng"; tăng tương phản bỏ quầng theo con trỏ.
12. **Khối "Cập nhật" bỏ**: ba bài mới nằm trong khối 6 (mục 4); khóa nội dung `cap_nhat.lien_ket` chuyển thành `doi_ngu.lien_ket`.

### Lỗi còn lại, việc dang dở

- Khối 3 có ngoặc vuông danh mục giao thức (đã chốt giữ) trong trang chủ `vi: da-duyet`: mục kiểm bước 7 "trang đã duyệt không còn
  ngoặc vuông" sẽ chặn — cần kỹ sư DTS xác nhận danh mục, hoặc tách trạng thái riêng cho câu này. Tương tự câu khối 6 (khối tự ẩn ở
  chạy thật vì đội ngũ đều là mẫu) và dòng công cụ tự kiểm tra (ẩn ở chạy thật).
- Mục so ảnh v9 trang chủ vẫn tạm bỏ qua; `kiemKhungTrangChu` (so v9) còn bộ chọn Phase 1 — bước 7 viết lại với mốc mới.
- "Bàn phím mọi trang" có lúc trượt ở `/en/contact` (khung bản đồ Google; có từ trước).
- Token cũ của dải `.caps` (`--nen-dai-linh-vuc`, `--co-chu-ten-dai`…) và `content` `yeu_cau_khac` trong `scripts/nhap-csv.mjs` còn
  nhưng không dùng; biểu tượng `public/bieu-tuong/loi-ich-*.svg` không còn trang nào dùng.
- Ở 641–980px thẻ dự án xếp một cột (ảnh lớn); có thể chỉnh khi duyệt giao diện.
- Sơ đồ kể chuyện theo cuộn (14.3 điểm 1) và nối sơ đồ với màn hình giám sát: bước 6.

### Việc chủ dự án cần kiểm tay

- Số liệu mô phỏng (bảng trên): mức công suất, ngưỡng, suất tiêu hao, đường cơ sở có hợp lý với loại nhà máy DTS muốn minh họa không.
- Dải nhóm Thiết kế và phát triển theo yêu cầu (ngang, hình trái) so với ba thẻ; câu chủ đề mới xuống dòng ở cụm chuyển sắc.
- Một nút kêu gọi "Liên hệ DTS" ở màn đầu; bỏ dải bốn lĩnh vực ở đáy màn đầu.
- Hai câu khối 2 của Tự động hóa và Phần mềm (mục 4, ghi chú cuối bảng khối 2) — vẫn chờ chủ dự án đọc lại.
- Bản tiếng Anh câu chủ đề (mục 1.2, còn mở).

## Vòng sửa 1 (theo soát độc lập, 1/12/2026)

### Đã sửa

1. **(Nghiêm trọng) Màn hình giám sát bản "sống" chưa qua Bảng duyệt hình.** `ManHinhGiamSatMinhHoa` có thuộc tính `song` (mặc định
   false; `data-ban="tinh" | "song"`): bản tĩnh là khung 14:30 như khi giảm chuyển động, không IntersectionObserver, không setInterval,
   không vẽ dần. Trang chủ dùng bản tĩnh. `/noi-bo/duyet-hinh` thêm mục **"Đợt 2: màn hình giám sát minh họa"**: bản sống cùng sơ đồ
   giám sát (giữ cơ chế sơ đồ tạm dừng khi bản sống chạy — đã thấy `data-tam-dung` bật ở 1440 và 390), bản tĩnh để so, ghi chú vật
   thể / chuyển động / giải thích điều gì, ô Duyệt để trống. Quyết định tự chọn 6 sửa theo.
2. **Mục "chạy thật — không nhãn MẪU" dò payload bằng devalue**: `demBanGhiMau` giải mã `_payload.json` và `__NUXT_DATA__` nhúng trong
   HTML bằng `devalue.parse` (kèm bộ giải kiểu Nuxt) rồi đếm bản ghi `mau === true`. Thử cố ý trên bản thử giả làm chạy thật: bắt
   8 bản ghi mẫu mỗi payload vi/en; bản chạy thật: 0.
3. **Mục kiểm mới "màn hình giám sát — bộ đếm giờ"** (`kiemBoDemManHinh`, chèn mã đếm setInterval / clearInterval trước khi trang
   chạy): trang chủ bản tĩnh 0 lần setInterval, đồng hồ 14:30; trang duyệt, bản sống đang thấy 1 bộ đếm, đồng hồ chạy (14:30 → 14:40
   trong 4,5 s); cuộn ra khỏi màn hình 0 bộ đếm, đồng hồ đứng; thẻ ẩn 0 bộ đếm, đồng hồ đứng; giảm chuyển động 0 lần setInterval.
   Bản chạy thật chỉ kiểm phần trang chủ (không có trang duyệt).
4. **`kiemNoiDungTrangChu`**: thêm so liên kết "Xem tất cả" của khối con bài viết (`tc.doi_ngu.lien_ket`, khi có bài; khi chưa có bài
   phải không có), so năm câu khối 4 với `cai-dat.yml` và với nguyên văn mục 4 bản quyết định (vi).
5. **Mã chết**: xóa token `--nen-dai-linh-vuc`, `--co-chu-ten-dai`, `--co-chu-ten-phu-dai`, `--gian-dong-ten-dai`,
   `--mau-chu-ten-phu-dai` (cả dòng trong khối tăng tương phản), `--loc-bieu-tuong-dai-re`, `--nen-the-yeu-cau-khac`,
   `--chuyen-sac-bieu-tuong-loi-ich`, `--bo-bieu-tuong-loi-ich` (đã soát không còn nơi dùng); xóa `public/bieu-tuong/loi-ich-*.svg`;
   `scripts/chuyen-svg.mjs` chỉ chép `luc-giac-*.svg` (không chép lại biểu tượng lợi ích; mục "bản trong app/assets/hinh đúng bản sinh"
   chỉ so hình, không đòi biểu tượng lợi ích). `scripts/nhap-csv.mjs`: bỏ khối `yeu_cau_khac`; tám dòng CSV `home-017…020`,
   `giai-phap-016…019` xếp loại `bo` có lý do (để `--thu` chạy được; mục "Bảng câu chữ CSV" vẫn đạt).
6. **Đơn vị, khoảng trắng**: "Đường cơ sở 3,25 kWh/sản phẩm" / "Baseline 3.25 kWh/unit"; "(24 giờ)" / "(24 h)" dùng khoảng trắng
   không ngắt.
7. **Khối 7**: "Kiểm tra tại đây." có dấu chấm như nguyên văn (en "Check here.").

**Không sửa — thứ tự Tab ba liên kết trong hình ba tầng** (đang Phần cứng → Phần mềm → Giải pháp, tức từ dưới lên): ba liên kết là
ba thẻ `<a>` bọc trọn ba tầng của hình SVG; thứ tự DOM cũng là thứ tự vẽ (tầng trên vẽ sau để đè lên tầng dưới, SVG không có z-index).
Đảo DOM sẽ làm tầng dưới vẽ đè tầng trên; tabindex dương bị cấm; làm ba liên kết HTML riêng thì trùng liên kết. Đề xuất xử lý khi vẽ
lại hình (bước 6): tách nhãn liên kết thành lớp riêng vẽ cuối theo thứ tự trên → dưới.

### Kết quả kiểm vòng sửa 1

- `nuxt typecheck`: đạt. `generate` bản thử 207 địa chỉ; `build` bản thử 205; `build` chạy thật 57 (thư mục tạm `scratchpad/b4/`).
- Chạy riêng, ĐẠT tất cả: Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Bảng câu chữ CSV; Ngoặc vuông; Soát token; trùng mã;
  chạy thật không lộ nháp; **chạy thật không nhãn MẪU (devalue)**; chạy thật menu / chân trang; Liên kết nội bộ, hreflang, 404; trang
  chưa duyệt không dựng sẵn; Bản dịch hiện trên trang; Bề rộng; axe; Tương phản đo bằng điểm ảnh; Giảm chuyển động; Dừng chuyển động;
  Chuyển động SVG; Trang chủ (câu chữ bảy khối, chuyển động transform/opacity, dừng khi ẩn, con trỏ khi giảm chuyển động, bảy khối);
  **bộ đếm giờ màn hình giám sát (mới)**; Cấu trúc trang; Tăng tương phản; Console sạch (36 trang). Đã trả `bao-cao/kiem/` về bản commit.
- Ảnh: `scratchpad/b4/anh-vs1/` — trang chủ 1440 / 768 / 390 vi, en, giảm chuyển động; Bảng duyệt hình Đợt 2 ở 1440 và 390
  (`duyet-hinh-dot-2-*.png`, bản sống chạy tới 14:45 cạnh bản tĩnh 14:30). Console sạch.

## Vòng sửa 2 (theo bộ kiểm đầy đủ lần 1 của điều phối viên, 1/12/2026)

### Bảng tóm tắt bộ kiểm đầy đủ lần 1 (điều phối viên chạy lúc 03:28 1/12/2026; 52 ĐẠT, 5 TRƯỢT, 8 BỎ QUA)

| Mục | Kết quả |
|---|---|
| Dựng bản tĩnh (nuxt generate) | ĐẠT |
| Khóa dịch đủ vi và en | ĐẠT |
| Nội dung hợp kiểu (mô hình mục 5) | ĐẠT |
| Nội dung đủ vi và en, cờ chờ duyệt | ĐẠT |
| Bảng câu chữ CSV đã nhập đủ | ĐẠT |
| Ngoặc vuông chỉ ở dòng chờ | ĐẠT |
| Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím) | ĐẠT |
| Mã băm logo (SHA-256) | ĐẠT |
| Phase 2: không trùng mã trong từng ngôn ngữ (nhóm, hạng mục, trang AI; bài viết; dự án) | ĐẠT |
| Phase 2: chạy thật không lộ nội dung nháp (HTML, _payload.json) | ĐẠT |
| Trang chủ Phase 2: chạy thật — không có nhãn MẪU, không có dữ liệu mẫu | ĐẠT |
| Phase 2: chạy thật — menu, chân trang không trỏ trang nháp | ĐẠT |
| Phông tự lưu | ĐẠT |
| Phase 2: 12 dòng chuyển hướng 301 — máy chủ tĩnh (mã và đích) | ĐẠT |
| Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 | ĐẠT |
| Phase 2: menu, chân trang theo mục 3.1, 3.2 — không "Theo công nghệ", số cột bảng Giải pháp = số nhóm, một liên kết AI, liên kết có thật vi/en, nhóm gập trên điện thoại | ĐẠT |
| Phase 2: chạy thật — trang chưa duyệt không được dựng sẵn, gọi thử trả 404 | ĐẠT |
| Bản dịch hiện trên trang | ĐẠT |
| Logo trên trang | ĐẠT |
| Ảnh chụp so với v9 (390/768/1280/1440/1920) | BỎ QUA |
| Khung menu so với v9 (±4px) | BỎ QUA |
| Bề rộng, tràn ngang | ĐẠT |
| Bàn phím | ĐẠT |
| Tương phản và trợ năng (axe-core) | ĐẠT |
| Tương phản đo bằng điểm ảnh (mọi chữ) | ĐẠT |
| Giảm chuyển động | ĐẠT |
| Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT |
| Trang lĩnh vực: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | BỎ QUA |
| Chuyển động SVG, lưới hạt: không SMIL, tắt khi giảm, dừng khi ẩn | ĐẠT |
| Câu hỏi thường gặp: bàn phím, ARIA | ĐẠT |
| SEO từng trang (tiêu đề, mô tả theo ngôn ngữ) | ĐẠT |
| Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1) | TRƯỢT |
| Trang chủ: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | BỎ QUA |
| Trang chủ: câu chủ đề và các khối đủ ở vi/en | ĐẠT |
| Trang chủ: chuyển động chỉ transform/opacity, không giật khung | ĐẠT |
| Trang chủ: dừng chuyển động khi ra khỏi màn hình / thẻ ẩn | ĐẠT |
| Giảm chuyển động: chuyển động theo con trỏ đứng yên | ĐẠT |
| Trang chủ Phase 2: đủ bảy khối theo thứ tự, khối 3 có nhãn "dữ liệu mô phỏng", không còn khối Giải pháp tiêu biểu, không có chữ "kiểm toán năng lượng" | ĐẠT |
| Trang chủ Phase 2: màn hình giám sát — trang chủ bản tĩnh không bộ đếm; bản sống ≤ 1 bộ đếm khi thấy, 0 khi ra khỏi màn hình / thẻ ẩn, không gọi khi giảm chuyển động | ĐẠT |
| Trang bước 5: ảnh chụp và khung so với v9 (390/768/1280/1440/1920) | BỎ QUA |
| Trang bước 5: nội dung đủ vi/en, đúng content/ | ĐẠT |
| Biểu mẫu liên hệ: trình duyệt chặn dữ liệu sai, bàn phím, trình đọc màn hình | ĐẠT |
| Logo bản nhẹ: so điểm ảnh với logo gốc (1x/2x/3x), không tải file gốc | ĐẠT |
| Biểu tượng trang (favicon tạm, thu nhỏ từ logo gốc) | ĐẠT |
| Phông: chỉ nạp kiểu cần dùng, không nghiêng / đậm giả | ĐẠT |
| Bàn phím mọi trang: bỏ qua menu, thứ tự Tab, viền focus, không bị che, bẫy focus menu điện thoại | ĐẠT |
| Cấu trúc trang: landmark, một h1, thứ tự tiêu đề, ảnh có mô tả, ngôn ngữ | ĐẠT |
| Phóng to 200% / 400% (reflow 320px) | TRƯỢT |
| Tăng tương phản (prefers-contrast: more) | ĐẠT |
| Chế độ màu cưỡng bức (forced-colors) | ĐẠT |
| Firefox và WebKit — Firefox: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | BỎ QUA |
| Firefox và WebKit — WebKit: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | ĐẠT |
| Firefox và WebKit — Edge: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang | ĐẠT |
| Lighthouse (điện thoại giả lập) | ĐẠT |
| Lighthouse trang chủ (hiệu năng, LCP) | ĐẠT |
| Lighthouse mọi trang vi/en (ngưỡng đặt sau lần đo đầu) | TRƯỢT |
| Trang quản trị Nuxt Studio (bản máy chủ) | TRƯỢT |
| Phase 2: 12 dòng chuyển hướng 301 — bản máy chủ Node, routeRules (mã và đích) | ĐẠT |
| Biểu mẫu liên hệ: máy chủ kiểm dữ liệu, bẫy thư rác, thời gian điền, giới hạn tần suất | TRƯỢT |
| Biểu mẫu liên hệ: chưa cấu hình / gửi lỗi — báo lỗi, ghi nhật ký, không giả vờ đã gửi | ĐẠT |
| Biểu mẫu liên hệ: gửi tới máy SMTP giả cục bộ — đúng hộp thư, đúng nội dung | ĐẠT |
| Biểu mẫu liên hệ: giới hạn tần suất, phiếu đã dùng còn sau khởi động lại; phiếu không mất khi chưa gửi được | ĐẠT |
| Quy tắc mở rộng: thêm hạng mục con, bật trang riêng | BỎ QUA |
| Quy tắc mở rộng bước 5: thêm dự án, bài tin, tài liệu bằng file | BỎ QUA |
| Console sạch trên mọi trang bản tĩnh (36 trang, theo danh sách trang; không log, cảnh báo, lỗi) | ĐẠT |

### Từng mục trượt: nguyên nhân và cách sửa

1. **"Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột"** — *mục kiểm lạc hậu.* Lỗi báo `<g> matrix(1, 0.5, 0, 1, …)`
   là phép chiếu đẳng cự của nhóm bên trong hình SVG p2 (`.gart`, aria-hidden, nền tối), không phải chữ trên nền trắng: hình p2 có
   chữ trong SVG mà phép đo nghiêng lại duyệt mọi nút chữ (phép đo nền thì đã bỏ chữ trong `svg`). Sửa: tách phép đo thành
   `DO_NGHIENG` (`kiem/kiem-linh-vuc.mjs`), bỏ qua chữ nằm trong `svg` hoặc vùng `aria-hidden="true"`; chữ của `.gtxt` và mọi tổ tiên
   (kể cả chính thẻ) vẫn soát. Thử cố ý: trang chủ, rê thẻ đầu → `[]`; chèn `.gcard .gtxt{transform:skewX(8deg)}` → bắt được
   `<div class="gtxt"> matrix(1, 0, 0.140541, 1, 0, 0)`.
2. **"Phóng to 200% / 400%"** — *lỗi thật.* (a) Thanh menu Phase 2 (logo, ☎, VI/EN, nút ba gạch) rộng hơn 320px 25px. Bảng điểm gãy
   chỉ cho 640/980/1100 nên thêm trong `@media (max-width: 640px)` của `ThanhMenu.vue` các kích thước co theo bề rộng bằng `clamp()`:
   từ 360px trở lên giữ nguyên; 320px logo cao ≈ 32,6px (thay 44), ☎ ≈ 33px, nút ba gạch ≈ 39px — 320px: thanh 14–306, nút ba gạch
   267–306, không cuộn ngang. (b) Lần chạy lại còn `/en` cuộn ngang 21px: chuỗi "02 Connect", "04 Optimize" (khối 3) tràn ô hai cột;
   sửa lưới `minmax(0, 1fr)`, ≤640px thu đệm, cho xuống dòng.
3. **Lighthouse mọi trang** — (a) */lien-he, /en/contact 849/832 KiB*: *lỗi thật, có từ góp ý 5 (bản đồ Google nhúng, 27afe7b)*;
   `loading="lazy"` của Chrome nạp iframe từ xa mép màn hình 1250–2500px nên Lighthouse vẫn tải bản đồ (~450 KiB). Các lần bộ kiểm
   trước ghi tổng tải ≤ 471 KiB (có lẽ lúc đó yêu cầu tới Google bị chặn / được đệm — không kiểm lại được). Sửa `BanDo.vue`: iframe
   chỉ được gán địa chỉ khi khung cách mép dưới màn hình < 300px (IntersectionObserver); khung, tên khung, liên kết "Mở trong Google
   Maps" có từ đầu nên giao diện không đổi; không JS thì dùng liên kết. Chạy lại: tổng tải mọi trang 383–491 KiB.
   (b) */en/solutions/control-scada-systems LCP 3249 ms (phần tử: đường dẫn)*: *lỗi thật, không phải nhiễu* (3 phiên 3249 / 2950 /
   3251 ms). Đầu trang con chạy hoạt ảnh `troi-len` từ opacity 0; Chrome không tính chữ opacity 0 lúc vẽ đầu là LCP — trang này tiêu
   đề ngắn nên đường dẫn là phần tử lớn nhất và chỉ được tính khi hoạt ảnh xong. Sửa như đầu trang chủ bước 4 Phase 1: bắt đầu từ
   opacity .01 (`DauTrangCon.vue`). Chạy lại: LCP trang này 1058–1075 ms; mục ĐẠT.
4. **"Trang quản trị Nuxt Studio (bản máy chủ)"** — *mục kiểm lạc hậu.* Còn đòi `/en/solutions/nang-luong` có "Energy Solutions"; nay
   đọc `content/nhom/nang-luong.yml`: `/en/solutions/energy-management` có "Energy Management and Optimization".
5. **"Biểu mẫu liên hệ: máy chủ…" thân 1 MB chunked → ECONNRESET** — *lỗi thật về thời điểm của máy chủ, chập chờn* (các lần bộ kiểm
   trước, cả 3bab8fd và 27afe7b, mục này ĐẠT). Máy chủ trả 413 kèm `Connection: close` ngay khi vượt ngưỡng trong lúc người gửi còn đang
   gửi phần sau; Node đóng kết nối sau khi trả lời nên phía gửi có lúc nhận ECONNRESET trước khi đọc được 413. Sửa
   `server/api/lien-he/index.post.ts`: vượt ngưỡng thì bỏ phần đã nhận, đọc tiếp và bỏ phần còn lại tới hết thân rồi mới trả 413
   (giới hạn 16 MB / 10 giây đọc bỏ, quá thì ngắt). Phép thử giữ nguyên (đòi 413). Không dùng git worktree: lịch sử kết quả đủ để kết luận.

### Kết quả chạy lại

- `nuxt typecheck` đạt. Dựng lại vào thư mục tạm: generate bản thử 207 địa chỉ; bản máy chủ (mục Studio tự dựng) 205.
- Chạy riêng (bản dựng mới, `DTS_THU_MUC_RA`, `DTS_THU_MUC_MAY_CHU` thư mục tạm), ĐẠT: **Không phủ màu…**, **Phóng to 200% / 400%**,
  **Lighthouse mọi trang** (LCP 757–3391 ms, phần tử logo ≤ 3,5 s; tổng tải 383–491 KiB), **Trang quản trị Nuxt Studio**, **Biểu mẫu
  liên hệ: máy chủ…** và ba mục biểu mẫu còn lại, Dựng bản tĩnh, Liên kết nội bộ, menu / chân trang, chạy thật menu / nhãn MẪU, Bề
  rộng, Tương phản đo bằng điểm ảnh, Tăng tương phản, Soát token, mọi mục Trang chủ, Bàn phím mọi trang, Cấu trúc trang, WebKit,
  Edge, Console sạch (36 trang). Đã trả `bao-cao/kiem/` về bản commit.

## Soát độc lập (điều phối viên dán vào)

Một agent chưa thấy quá trình dựng đã soát: dựng hai chế độ, chụp 1440/1024/768/390 vi và en, thử bàn phím, đếm bộ đếm giờ màn hình giám sát, Lighthouse.
- Nghiêm trọng (đã sửa ở vòng 1): màn hình giám sát bản sống vào thẳng trang chủ, chưa qua Bảng duyệt hình. Nay trang chủ dùng bản tĩnh; bản sống ở Bảng duyệt hình, Đợt 2.
- Nên sửa (đã sửa ở vòng 1): mục kiểm nhãn MẪU không giải mã payload; thiếu mục kiểm bộ đếm giờ; mục kiểm nội dung mất ý "Xem tất cả" và chưa so câu khối 4; mã chết; đơn vị "Đường cơ sở"; "24 h" gãy dòng.
- Xác nhận đúng: bảy khối đúng thứ tự và câu chữ nguyên văn; số liệu mô phỏng hợp lý cho nhà máy hai ca; chạy thật không lộ dữ liệu mẫu, khối rỗng tự ẩn.
- Không sửa: thứ tự Tab ba liên kết trong hình ba tầng (đảo DOM làm sai lớp đè); để bước 6 khi vẽ lại hình.

## Bộ kiểm đầy đủ lần 1 (điều phối viên chạy, 01/12)

52 đạt, 5 trượt, 8 bỏ qua có lý do. Năm mục trượt đã sửa ở vòng 2 và chạy lại đạt (chi tiết ở mục "Vòng sửa 2").
Chủ dự án cần biết: ở chế độ chạy thật trang chủ chỉ còn 4 khối cho tới khi duyệt nội dung bốn nhóm, dự án, đội ngũ.
