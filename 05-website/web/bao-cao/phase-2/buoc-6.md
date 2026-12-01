# Phase 2 – Bước 6: Hình và chuyển động còn lại

01/12/2026. Theo `KE-HOACH-PHASE-2.md` bước 6; bản quyết định mục 14.2, 14.3, 14.4 (cùng 2.5, 12.3); `DIEU-PHOI.md`.

## Phiếu mở

**Mục tiêu.** Dựng các hình và chuyển động còn lại của mục 14.2, 14.3; bày trên Bảng duyệt hình "Đợt 3" để chủ dự án duyệt.

**Phạm vi.**
1. Đầu trang Giải pháp: thay phiến khiên bằng phiến tự động hóa (file mới, không sửa file đang dùng).
2. Đầu trang Sản phẩm: ghép từ hình gateway và hình màn hình phần mềm.
3. Đầu trang Kiến thức: ghi nhận; bỏ hình An toàn thông tin và biểu tượng khiên.
4. Biểu tượng lục giác cho 15 hạng mục và trang AI; thành phần tự vẽ nét một lần.
5. Sơ đồ kể chuyện theo thao tác cuộn (khối Nền tảng).
6. Khuôn sơ đồ kiến trúc động; sơ đồ cho bốn hạng mục năng lượng 1.1–1.4 (dữ liệu trong content, cờ hiển thị mặc định tắt).
7. Thẻ lĩnh vực: chỉ kiểm điểm 14.3.4 đã đáp ứng theo quyết định của chủ dự án.
8. Thứ tự Tab ba liên kết trong hình ba tầng (để lại từ bước 4).

**Không làm.** Không đưa hình, chuyển động mới vào trang thật; không sửa `tai-san/`; không làm sơ đồ cho hạng mục ngoài 1.1–1.4;
không làm lại thẻ lĩnh vực; không chạy cả bộ kiểm; không commit.

**Tiêu chí đạt kiểm được.** Bảng duyệt hình có đủ mục Đợt 3 có ghi chú và ô Duyệt trống; mọi SVG mới không SMIL, tắt khi giảm
chuyển động, dừng khi ra khỏi màn hình; trang thật không dùng hình chờ duyệt; đủ 16 biểu tượng; tám hình p2 cũ ra đúng byte;
typecheck, generate bản thử, build chạy thật được; trang duyệt 404 ở chạy thật.

## Đã làm

### Hình

- `scripts/ve-hinh-phase-2.mjs` (cùng lệnh `node scripts/ve-hinh-phase-2.mjs`; tám hình p2 cũ ra đúng byte cũ, đã so `git diff`):
  - `app/assets/hinh-duyet/p2-dau-trang-giai-phap.svg`: lấy `app/assets/hinh/dau-trang-giai-phap.svg` đang dùng, giữ ba phiến và
    các hạt dữ liệu bay lên; phiến phải giữ bệ, bỏ khung và khiên, đặt cảnh tay máy – băng tải – tủ điều khiển của hình p2 Tự động hóa
    (hàm `veTuDongHoa`), thu nhỏ theo tỉ lệ bệ 54/112. Cảnh tự động hóa đứng ở khung có nghĩa, không thêm điểm động.
  - `app/assets/hinh-duyet/p2-dau-trang-san-pham.svg`: bo mạch của `thiet-bi-gateway.svg` (bỏ nền, nét chạy và vòng sáng đứng yên)
    phía trước trái; màn hình của `man-hinh-phan-mem.svg` (bỏ chữ, ba con số thay bằng vạch đậm) chiếu lên mặt đứng đẳng cự, màn hình
    kiểu để bàn, chân đế trước mặt màn hình; cáp nối, một gói dữ liệu chạy gateway → màn hình (transform, 2,4 s).
  - `app/assets/hinh-duyet/luc-giac/luc-giac-<vật thể>.svg`: 16 biểu tượng (và 17 vật thể phụ dùng trong sơ đồ kiến trúc, sau vòng sửa 1).
- Đầu trang Kiến thức: đã dùng `dau-trang-tai-lieu.svg` từ bước 5 (trang Kiến thức, bài, Câu hỏi thường gặp, Công cụ tự kiểm tra) —
  đúng mục 14.2, không đề xuất thay.
- Bỏ (đã kiểm `import.meta.glob` của HinhSvg chỉ nạp khi trang gọi tên; `chuyen-svg` và mục "Chuyển động SVG" so theo danh sách sinh ra,
  không đòi ba file; không nội dung, trang, bộ kiểm nào dùng; `scripts/nhap-csv.mjs` chỉ còn tên file trong bản ghi Phase 1, không đọc file):
  `app/assets/hinh/dau-trang-an-toan-thong-tin.svg`, `app/assets/hinh/linh-vuc-an-toan-thong-tin.svg`,
  `public/bieu-tuong/luc-giac-shield.svg`. Bản gốc trong `tai-san/` giữ nguyên; `scripts/chuyen-svg.mjs` thêm danh sách `KHONG_CHEP`.
- File khác không còn trang nào dùng (chỉ liệt kê, không xóa vì mục 14.2 không yêu cầu): `dau-trang-tin-tuc.svg`,
  `so-do-giam-sat-dien-nang.svg`, `dau-trang-he-thong-nhung.svg`, `linh-vuc-he-thong-nhung.svg`, `man-hinh-phan-mem.svg` (nay là
  nguồn ghép của đầu trang Sản phẩm), `linh-vuc-nang-luong.svg`, `linh-vuc-phan-mem.svg`, `dau-trang-nang-luong.svg`,
  `dau-trang-phan-mem.svg` (bị hình p2 thay; tên chỉ còn trong `scripts/nhap-csv.mjs` và chú thích), biểu tượng `luc-giac-design.svg`.

### Biểu tượng lục giác (mục 14.2, 14.3 điểm 5)

- `bieu-tuong-luc-giac.mjs` (gốc dự án web, JavaScript thuần): một nguồn cho thành phần, file tĩnh và bộ kiểm. Kiểu nét đo từ các file
  `luc-giac-*.svg` đang có: khung 56; lục giác ngoài nền `#0B1B3F` .92, viền chuyển sắc `g-line` dày 2; lục giác trong viền trắng .14;
  hình bên trong nét trắng dày 2, đầu tròn, góc tròn, không chữ, gọn trong 13–43.
- 16 vật thể: 1.1 đồng hồ đo; 1.2 vòng hai mũi tên (PDCA) quanh tia điện; 1.3 tia điện và mũi tên giảm; 1.4 hồ sơ có dấu xác nhận;
  2.1 bộ điều khiển PLC; 2.2 tay máy; 2.3 mắt và khung lấy nét; 2.4 kệ kho có kiện; 3.1 nhà xưởng mái răng cưa; 3.2 ba hệ thống nối về
  trung tâm; 3.3 hai khối song song (thật / bản sao mờ) có mũi tên; 3.4 khung hội thoại có tia sáng; 4.1 cửa sổ chương trình `</>`;
  4.2 vi mạch có sóng không dây; 4.3 bộ biến đổi `~` sang `=`; AI: mạng nơ-ron ba lớp.
- `app/components/BieuTuongLucGiac.vue`: nhúng inline, mọi nét `pathLength="1"`; khi hiện ≥ 60% (IntersectionObserver) thì vẽ viền rồi
  hình bên trong bằng `stroke-dashoffset` 1 → 0 một lần (khoảng 1,2 s), rồi đứng yên. Không JS / giảm chuyển động / không có
  IntersectionObserver: hiện đủ nét ngay.

### Sơ đồ kể chuyện theo cuộn (mục 14.3 điểm 1)

- `app/components/SoDoKeChuyen.vue`: dựng trên `so-do-giam-sat-diem-do.svg` (như SoDoGiamSat). Vùng cuộn 260vh, sơ đồ dính
  (`position: sticky`); tiến độ cuộn đặt vị trí một gói dữ liệu mang số "842 kW" (thuộc tính transform) đi điểm đo → gateway → máy chủ
  → người dùng, nút đang kể sáng viền, bước đang kể đậm lên; tới cuối thì số hiện trên màn hình người dùng. Chuyển động sẵn có của sơ đồ
  tắt hẳn (một điểm động chính). IntersectionObserver bật/tắt bộ nghe cuộn; mỗi lần cuộn tính một lần trong requestAnimationFrame;
  không có vòng lặp tự chạy. Màn hình hẹp: sơ đồ giữ 640px và trượt ngang theo gói. Giảm chuyển động: không dính, đủ bốn bước, số đã hiện.
- Câu bốn bước: khóa i18n `keChuyen.buoc1–4` (vi, en nháp).

### Sơ đồ kiến trúc động (mục 14.3 điểm 3)

- Khuôn: `so-do-kien-truc.mjs` (hàm thuần dữ liệu → SVG; soát dữ liệu `soatSoDo`) và `app/components/SoDoKienTruc.vue`. Nút là biểu
  tượng lục giác trên bệ hình thoi phát sáng, nhãn dưới nút; đường nối nét chấm có mũi tên; một gói dữ liệu chạy theo `duong_goi`
  (keyframes transform trong `<style>` của hình; qua nút thì "nhảy" sang cạnh ra, không chạy chéo qua nhãn). Hai bố cục trong DOM:
  ngang, và dọc (dưới 640px, đổi trục); bản ẩn không chạy hoạt ảnh. Mỗi sơ đồ ở cỡ tự nhiên (1 đơn vị = 1px), chỉ thu nhỏ khi khung hẹp;
  bố cục dọc tối đa hai cột (vòng sửa 1). useDungKhiAn; giảm chuyển động: gói ẩn. Trình đọc màn hình:
  danh sách "A → B".
- Mô hình: `mo-hinh-noi-dung.mjs` thêm `hangMuc.so_do` { `da_duyet`, `nut` [ma, nhan {vi,en}, hinh, cot, hang, suy_luan?],
  `noi` [tu, den, re?], `duong_goi` }. Dữ liệu trong `content/hang-muc/` của 1.1–1.4; `da_duyet: false`.
- Trang hạng mục (`app/pages/giai-phap/[ma].vue`): khối "Giải pháp và sơ đồ kiến trúc" hiện SoDoKienTruc chỉ khi `so_do.da_duyet`;
  còn lại giữ khối chờ như cũ. Hiện chưa trang nào hiện sơ đồ.
- Nội dung bốn sơ đồ (bám phạm vi mục 2.1, không thêm thiết bị, hãng, số liệu):
  - 1.1: Điểm đo điện năng, chất lượng điện năng; Điểm đo nước, khí nén, hơi → **Thiết bị thu thập dữ liệu** → **Máy chủ: lưu trữ,
    phân bổ theo khu vực, phụ tải** → Màn hình giám sát; Cảnh báo.
  - 1.2: Chính sách năng lượng → Đường cơ sở năng lượng, chỉ số hiệu quả năng lượng → Mục tiêu, kế hoạch hành động → Phần mềm theo
    dõi suất tiêu hao, kết quả → (về) Đường cơ sở; **Số liệu đo đếm** → Phần mềm.
  - 1.3 (vòng sửa 1): **Số liệu đo đếm** → bốn biện pháp ngang hàng: Điều khiển phụ tải, quản lý công suất đỉnh; Biến tần cho bơm, quạt; Tối ưu khí nén, lạnh, chiếu sáng;
    Bù công suất phản kháng, lọc sóng hài.
  - 1.4: Hệ thống đo đếm → Số liệu năng lượng → Mô hình quản lý năng lượng → Hồ sơ báo cáo và kế hoạch.

**Nút là suy luận kỹ thuật (in đậm ở trên, `suy_luan: true`), chủ dự án và kỹ sư DTS soát:** thiết bị thu thập dữ liệu và máy chủ
(1.1 — phạm vi chỉ ghi "thu thập tại điểm đo"); "Số liệu đo đếm" làm đầu vào của 1.2 và 1.3. Ngoài nút, chiều các đường nối cũng là
suy luận: vòng "phần mềm → đường cơ sở" và "mục tiêu → phần mềm" (vòng cải tiến của ISO 50001) ở 1.2; thứ tự đo đếm → số liệu → mô
hình → hồ sơ ở 1.4. Không có nút "kiểm toán năng lượng" ở 1.4 (DEC-52).

### Bảng duyệt hình "Đợt 3" (`app/pages/noi-bo/duyet-hinh.vue`)

Bảy mục (`data-muc-dot-3`), mỗi mục có dòng Xử lý / Vật thể / Chuyển động / Giải thích điều gì / Duyệt (trống):
3.1 đầu trang Giải pháp (bản đang dùng cạnh bản mới, rồi cỡ thật trong DauTrangCon); 3.2 đầu trang Sản phẩm (hai hình nguồn, rồi cỡ
thật); 3.3 đầu trang Kiến thức và các file đã bỏ; 3.4 lưới 16 lục giác (96px và cỡ thật 44px, tên hạng mục, vật thể, nút "Vẽ lại");
3.5 sơ đồ kể chuyện trong vùng cuộn; 3.6 bốn sơ đồ kiến trúc kèm danh sách nút suy luận; 3.7 ghi nhận thẻ lĩnh vực và thứ tự Tab.

### Điểm 7, 8

- **Thẻ lĩnh vực (14.3 điểm 4):** không làm lại. Mục 14.3.4 ("phát một chu kỳ khi rê chuột, bình thường đứng yên") đã được chủ dự án
  thay bằng quyết định 30/11 (buoc-1.md): máy có chuột chạy liên tục, điện thoại đứng yên và chạy một chu kỳ khi cuộn tới, chọn vào
  thẻ dùng "Bừng sáng", bỏ viền năng lượng. Đang chạy ở trang chủ, trang Giải pháp (TheLinhVuc `phase2`, usePhatKhiCuonToi). Đáp ứng.
- **Thứ tự Tab hình ba tầng:** đã sửa, hình không đổi. `HinhSvg` thêm thuộc tính `oLienKet`: vùng liên kết trong suốt vẽ cuối hình theo
  thứ tự cần; `DauTrangChu` đặt ba vùng trên ba nhãn tầng (viên thuốc bên trái) theo thứ tự Giải pháp → Phần mềm → Phần cứng. Ba liên
  kết bọc tầng (phải vẽ dưới lên) vẫn bấm được bằng chuột nhưng `tabindex="-1"`, `aria-hidden` (không trùng liên kết với trình đọc
  màn hình). Nhãn tầng nay bấm được (trước đây chỉ phiến tầng bấm được).

### Bộ kiểm (`kiem/kiem-buoc-6-p2.mjs`, nối vào `chay-kiem.mjs`, nhóm `MUC_P2_BUOC_6`)

1. "Phase 2 bước 6: đủ 16 biểu tượng lục giác …": đủ 15 hạng mục theo `content/` + trang AI, không trùng vật thể, file tĩnh đúng bản sinh,
   đúng kiểu nét; đúng bốn hạng mục 1.1–1.4 có sơ đồ, dữ liệu hợp lệ, vẽ được hai bố cục, hai ngôn ngữ.
2. "Phase 2 bước 6: trang thật không dùng hình chờ duyệt …": nội dung, trang (trừ noi-bo), thành phần, layout và mọi trang dựng sẵn
   (trừ /noi-bo) không dùng file hinh-duyet ngoài tám hình p2 đã duyệt; không có sơ đồ kể chuyện, lục giác tự vẽ; sơ đồ kiến trúc chỉ
   của hạng mục `da_duyet`. Tám hình đã duyệt phải nằm trong `app/assets/hinh/`, hình chờ duyệt thì không.
3. "Phase 2 bước 6: Bảng duyệt hình đủ mục Đợt 3 …": đủ bảy mục, dòng ghi chú, ô Duyệt trống, 16 lục giác, 4 sơ đồ, 1 sơ đồ kể chuyện,
   các hình đầu trang; giảm chuyển động: 0 hoạt ảnh chạy, rAF không lặp, nét lục giác đủ, sơ đồ kể chuyện đứng yên; bình thường: lục giác
   vẽ một lần (không hoạt ảnh lặp), gói của sơ đồ kể chuyện đi theo vị trí cuộn và cuộn ngược về đúng chỗ, sơ đồ kiến trúc chạy khi thấy,
   dừng khi ra khỏi màn hình. Bản chạy thật: trang duyệt 404.
- Mục có sẵn "Chuyển động SVG, lưới hạt" (`kiem-linh-vuc.mjs`) nay soát cả `app/assets/hinh-duyet/` (kể cả `luc-giac/`): không SMIL,
  không script, hoạt ảnh chỉ trong `<style>` của hình.

## Kết quả kiểm

- `node scripts/ve-hinh-phase-2.mjs`: tám hình p2 cũ không đổi byte (`git diff` sạch); `sinhTatCa()` của chuyen-svg khớp `app/assets/hinh`
  và `public/bieu-tuong` (0 lệch) sau khi bỏ ba file.
- `npx nuxt typecheck`: đạt.
- `nuxt generate` bản thử vào thư mục tạm (`DTS_THU_MUC_RA`): đạt, 243 địa chỉ; `/noi-bo/duyet-hinh` có.
- `nuxt build` chạy thật (`DTS_CHE_DO=chay-that`) vào thư mục tạm, chạy máy chủ Node: `/` 200, `/giai-phap` 200, `/noi-bo/duyet-hinh` 404;
  trang chủ có ba vùng liên kết `data-o-lien-ket`.
- Chạy riêng (bản thử, `--khong-dung --chi=…`), tất cả ĐẠT: ba mục mới bước 6; Chuyển động SVG, lưới hạt (nay gồm hinh-duyet: 38 SVG,
  10 có chuyển động CSS, không SMIL); Giảm chuyển động (48 trang, 0 hoạt ảnh); Giảm chuyển động: chuyển động theo con trỏ; Bàn phím mọi
  trang (2114 lần dừng Tab đúng thứ tự DOM, có viền focus — gồm thứ tự mới của hình ba tầng); Tương phản và trợ năng (axe-core);
  Liên kết nội bộ, hreflang (48 trang, console sạch); Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Ngoặc vuông.
  Mục Đợt 3 ghi: lục giác 32/32 vẽ nét khi cuộn tới, 0 hoạt ảnh lặp; sơ đồ kể chuyện gói x 110 → 470 → 650 theo cuộn, bước 01 → 03 → 04,
  cuộn ngược về 470, 0 hoạt ảnh tự chạy; sơ đồ kiến trúc 1 hoạt ảnh khi thấy, 0 khi ra khỏi màn hình; giảm chuyển động 0 hoạt ảnh, 0 rAF.
- Lần chạy này ghi đè `bao-cao/kiem/ket-qua.md`, `ket-qua.json` (chưa trả về bản commit được: lệnh `git checkout` bị chặn — điều phối viên
  trả lại hoặc để bộ kiểm đầy đủ ghi đè).
- Tự xem bằng Playwright (máy chủ phát triển cổng 3200 của bước này, đã tắt): từng hình ở cỡ lớn (600px) và cỡ thật, khung đứng yên và giữa
  chu kỳ; Bảng duyệt hình ở 1440 và 390, bình thường và giảm chuyển động; console sạch. Đã sửa sau khi xem: biểu tượng tay máy, vi mạch IoT
  (sóng chạm viền), PLC và cửa sổ mã (nhòe ở 44px), bản sao số; màn hình đầu trang Sản phẩm (lần đầu trụ cao như biển quảng cáo, rồi màn
  hình lún xuống đế); sơ đồ kiến trúc (nhãn bị đường dọc và gói đi chéo cắt qua; sơ đồ ít cột bị phóng to; bố cục dọc của 1.3 chữ quá nhỏ);
  lưới lục giác lệch hàng.

## Quyết định tự chọn

1. **Phiến tự động hóa đứng yên** trong đầu trang Giải pháp: hình gốc đã có một điểm động (hạt dữ liệu bay lên); cho tay máy chạy sẽ
   thành hai điểm động. Cảnh đứng ở khung có nghĩa nên vẫn đọc được "tay máy gắp hàng trên băng tải".
2. **Bỏ chữ trong màn hình** của đầu trang Sản phẩm: ở cỡ đầu trang chữ cao dưới 2px, không đọc được, và là tiếng Việt cố định trong hình
   (lại có "[Tên sản phẩm]"). Thay bằng vạch. Màn hình kiểu để bàn, trụ ngắn (bài học bước 1: trụ cao giống biển quảng cáo).
3. **16 biểu tượng đều mới**, kể cả bốn hạng mục đang mượn biểu tượng nhóm (1.1, 2.1, 3.1, 4.2): mục 14.2 cần mỗi hạng mục "nói đúng"
   vật thể của nó, và trong danh sách hạng mục của một nhóm, biểu tượng trùng biểu tượng nhóm không giúp phân biệt. Biểu tượng nhóm giữ.
   Trường `bieu_tuong` của bốn hạng mục chưa đổi (đổi khi duyệt).
4. **File tĩnh biểu tượng đặt ở `app/assets/hinh-duyet/luc-giac/`**, không vào `public/bieu-tuong/`: chưa duyệt. Khi duyệt cần chọn một
   trong hai: chủ dự án chép vào `tai-san/bieu-tuong/` (bộ kiểm "Nội dung hợp kiểu" đòi `bieu_tuong` có trong tai-san), hoặc nới mục đó
   nhận thêm `hinh-rieng/` như hình. Đề xuất: dùng thẳng thành phần BieuTuongLucGiac (inline, có tự vẽ nét) ở danh sách hạng mục, khóa
   `bieu_tuong` đổi thành khóa vật thể.
5. **Theo dõi cuộn bằng IntersectionObserver + sự kiện cuộn trong requestAnimationFrame**, không dùng CSS scroll-timeline (Firefox,
   Safari chưa có bản ổn định; một đường mã cho mọi trình duyệt). Vẫn là transform, không vòng lặp tự chạy.
6. **Sơ đồ kể chuyện dựng sẵn ở dạng cuộn** (gói ở điểm đo); giảm chuyển động thì CSS chuyển sang khung đứng yên ngay từ lúc dựng sẵn
   (không nhảy bố cục), script đặt `data-tinh` sau.
7. **Cờ hiển thị sơ đồ đặt trong dữ liệu sơ đồ** (`so_do.da_duyet`), không trong `cai-dat.yml`: mỗi sơ đồ duyệt riêng.
8. **Số "842 kW"** trên gói dữ liệu: lấy đúng số "Công suất hiện tại" của hình màn hình phần mềm đang có (dữ liệu minh họa), không số mới.
9. **Thứ tự Tab ba tầng** sửa bằng vùng liên kết trên nhãn tầng thay vì đảo DOM (đảo DOM làm sai lớp đè; tabindex dương bị cấm).

## Lỗi còn lại, việc dang dở

- Chưa đo hiệu năng (khung hình, luồng chính) cho sơ đồ kiến trúc và đầu trang Sản phẩm trên máy yếu; cả hai chỉ dùng transform/opacity
  cho một chấm sáng, nhưng sơ đồ SVG nhúng vẫn bị vẽ lại mỗi khung (như mọi hình SVG có hoạt ảnh). Đo khi duyệt xong, trước khi vào trang thật.
- Sơ đồ kể chuyện chưa thay SoDoGiamSat ở khối 3 trang chủ (chờ duyệt). Khi thay: một điểm động chính với màn hình giám sát bản sống
  (Đợt 2) cần quyết — đề xuất màn hình giám sát đứng yên khi sơ đồ kể chuyện đang dính.
- Mục "Tương phản đo bằng điểm ảnh", "Lighthouse" chưa chạy lại với trang chủ sau khi thêm ba vùng liên kết trong suốt (không đổi điểm ảnh).

## Việc chủ dự án cần kiểm tay

1. Bảng duyệt hình `/noi-bo/duyet-hinh`, Đợt 3 (bản thử, máy tính và điện thoại): ghi đạt / sửa vào ô Duyệt của bảy mục.
2. Soát nội dung bốn sơ đồ kiến trúc và các nút suy luận ở trên (cùng kỹ sư DTS).
3. Trang chủ: thử phím Tab qua hình ba tầng (Giải pháp → Phần mềm → Phần cứng).

## Ảnh tự xem (thư mục tạm)

`C:\Users\ADMIN\AppData\Local\Temp\claude\8bc04e7bbfe6e5ff\7d18e8e3-62d0-4a41-9177-6e84459c3070\scratchpad\b6\`:
`lg-112.png`, `lg-44.png` (lục giác cỡ lớn, cỡ thật); `xem\p2-dau-trang-*.png`; `sodo-*-ngang-900-g.png`, `sodo-*-doc-360.png`;
`t1440-*.png`, `t390-*.png` (Bảng duyệt hình, kể cả `*-ke-chuyen-0…3.png` ở bốn vị trí cuộn); `g1440-*.png` (giảm chuyển động).

## Vòng sửa 1 (theo soát độc lập)

1. **Sơ đồ kể chuyện, số đè màn hình.** Số "842 kW" ở bước 4 thành nhãn chú thích phía trên nút Người dùng, vạch nối xuống mép trên
   màn hình; không che màn hình ở 1440 và 390. Nhãn số đi theo gói dữ liệu chuyển xuống dưới gói (không che vật thể của các nút).
2. **Sơ đồ 1.3.** "Số liệu đo đếm" dẫn thẳng tới bốn biện pháp ngang hàng của mục 2.1 (điều khiển phụ tải, quản lý công suất đỉnh;
   biến tần cho bơm, quạt; tối ưu khí nén, lạnh, chiếu sáng; bù công suất phản kháng, lọc sóng hài), dạng tỏa nhánh. Trường `hang`
   nhận nửa ô (nút giữa hai hàng).
3. **Bố cục dọc ở 390px.** `so-do-kien-truc.mjs` chỉ đổi trục khi như vậy ít cột hơn; sơ đồ vốn ít cột (1.3) giữ hướng. Cả bốn sơ đồ
   tối đa hai cột (rộng ≤ 372), vừa khung 390, không cuộn ngang (bỏ cuộn ngang của vòng trước). Bộ kiểm soát.
4. **Lục giác nhấp nháy khi tải.** Trạng thái chờ vẽ có ngay trong HTML dựng sẵn: lớp `co-js-luc-giac` trên `<html>` do một dòng script
   trong `<head>` gắn (chỉ trang có lục giác), CSS chờ vẽ chỉ áp dưới `@media (prefers-reduced-motion: no-preference)`. Không JS hoặc
   giảm chuyển động: đủ nét ngay. Script không còn ẩn biểu tượng sau khi gắn. Rủi ro còn lại: trang có JS nhưng script trang lỗi thì
   biểu tượng không hiện nét (chỉ nền) — chấp nhận ở trang duyệt; khi đưa vào trang thật nên thêm hẹn giờ dự phòng.
5. **Dừng khi ra khỏi màn hình.** Đo trên máy chủ phát triển: các hình so sánh trần trên Bảng duyệt hình (bản cũ/mới đầu trang Giải pháp,
   hai hình nguồn) có 28 hoạt ảnh chạy khi ra khỏi màn hình; đứng ở mục 3.3, CPU chậm 4 lần, luồng chính bận 87%. Sửa: bọc bằng
   `KhungDungKhiAn.vue` (mới, useDungKhiAn). Sau sửa: 0 hoạt ảnh chạy ngoài màn hình, luồng chính 0%. Thẻ lĩnh vực (TheLinhVuc,
   TheNhomDai) **có** dừng đúng (useDungKhiAn trên phần hình; goc.css `animation-play-state: paused !important` thắng `animation` trong
   `<style>` của SVG) — không phải lỗi chung; con số 89–100% của lần soát đến từ các hình trần. Trang chủ đứng ở khối Nền tảng: 55% (sơ đồ
   giám sát đang hiện, đúng thiết kế).
   Mục kiểm mới "Phase 2 bước 6: mọi hình có hoạt ảnh … dừng khi ra khỏi màn hình": trang chủ, /giai-phap, Bảng duyệt hình ở 1440 và 390,
   cuộn từng 450px, đếm hoạt ảnh lặp đang chạy mà vùng chứa (vùng có cơ chế dừng gần nhất, không có thì chính phần tử) nằm hẳn ngoài khung
   nhìn = 0; đo luồng chính trang duyệt đứng ở mục tĩnh, CPU 4x, ngưỡng 30%. Trên bản cũ (chưa bọc) mục này trượt (28 hoạt ảnh).
6. **Lục giác 2.1, 2.2, 4.3** vẽ lại: 2.1 mô-đun xử lý có màn hình nhỏ và hai mô-đun vào/ra trên thanh ray (bớt giống pin); 2.2 tay máy
   to, cân giữa (chân đế, hai khâu, kẹp); 4.3 ký hiệu ~ và = to.
7. **Nút sơ đồ không dùng biểu tượng hạng mục.** Thêm 5 vật thể phụ: công tơ, bảng số liệu, khóa đóng cắt phụ tải, mô hình tổ chức quản lý,
   báo cáo có biểu đồ (nay 17 vật thể phụ). Bộ kiểm chặn nút dùng một trong 16 biểu tượng hạng mục.
8. Ghi nhận khác:
   - Chữ nhãn tầng trong hình ba tầng `aria-hidden` khi có vùng liên kết (không đọc hai lần).
   - Viền focus vùng liên kết **không** bo theo viên thuốc: phần tử `<a>` trong SVG chỉ có viền hình chữ nhật, và mục kiểm "Bàn phím mọi
     trang" đòi `outline` ≥ 2px trên phần tử được focus; vẽ viền bo bằng nét SVG riêng sẽ phải đổi mục kiểm — để lại.
   - Ghi chú mục kiểm lục giác chỉ in "file tĩnh khớp nguồn" khi đạt.
   - Trang hạng mục nạp lười sơ đồ (`LazySoDoKienTruc`).
   - Đầu trang Giải pháp: kẹp tay máy hạ xuống ngay trên kiện (tư thế B), tủ điều khiển thấp 44 thay 64; `veTuDongHoa` nhận tùy chọn,
     mặc định giữ đúng byte hình p2 Tự động hóa đã duyệt.
   - Đầu trang Sản phẩm vẽ lại trên bệ chung của các đầu trang p2 (cùng cỡ): DTS Gateway thành hộp thiết bị có vỏ, hai ăng-ten, cổng và
     đèn ở mặt trước, ô kính trên nắp thấy vi mạch và đường mạch của hình gateway; màn hình để bàn trụ ngắn; gói dữ liệu chạy trên cáp.
   - Ghi lên Bảng duyệt hình và phiếu: chủ dự án xem dấu tích trên biểu tượng 1.4 có gợi "được chứng nhận" không; trang /giai-phap thật
     còn phiến khiên tới khi duyệt mục 3.1.

### Kết quả kiểm vòng sửa 1

- `node scripts/ve-hinh-phase-2.mjs` chạy hai lần: mọi file ra giống hệt (so md5); tám hình p2 đã duyệt không đổi byte (`git diff` sạch).
- `npx nuxt typecheck`: đạt. `nuxt generate` bản thử vào thư mục tạm: 243 địa chỉ; HTML trang duyệt có dòng script `co-js-luc-giac`,
  trang chủ không có. `nuxt build` chạy thật vào thư mục tạm, máy chủ Node: `/` 200 (3 vùng liên kết ba tầng), `/giai-phap` 200,
  `/noi-bo/duyet-hinh` 404.
- Chạy riêng (`--khong-dung --chi=…`, bản thử), tất cả ĐẠT: bốn mục bước 6 (gồm mục mới dừng ngoài màn hình: 0 lượt ở cả ba trang,
  1440 và 390; trang duyệt đứng ở mục tĩnh, CPU 4x: luồng chính 0%); Chuyển động SVG; Giảm chuyển động; Giảm chuyển động: con trỏ;
  Trang chủ: dừng chuyển động; Bàn phím mọi trang; Cấu trúc trang; axe-core; Khóa dịch; Nội dung hợp kiểu; Nội dung đủ vi và en; Ngoặc vuông.
- Lần chạy này lại ghi đè `bao-cao/kiem/ket-qua.md`, `ket-qua.json` — điều phối viên trả về bản commit.

### Ảnh vòng sửa 1

`C:\Users\ADMIN\AppData\Local\Temp\claude\8bc04e7bbfe6e5ff\7d18e8e3-62d0-4a41-9177-6e84459c3070\scratchpad\b6\`: `v1-lg-112.png`, `v1-lg-44.png`
(lục giác cỡ lớn, cỡ thật DPR 1); `v1\p2-dau-trang-giai-phap-600-dung.png`, `v1\p2-dau-trang-san-pham-600-giua1200.png`;
`sodo-*-ngang-900-g.png`, `sodo-*-doc-360-g.png`; `v1-1440-*.png`, `v1-390-*.png` (Bảng duyệt hình; `*-ke-chuyen-4.png` là bước 4 có số).

## Soát độc lập (điều phối viên dán vào)

Một agent chưa thấy quá trình dựng đã soát: chụp từng hình ở cỡ lớn và cỡ thật, thử giảm chuyển động, cuộn, bàn phím; đo luồng chính CPU 4x; cài lỗi thử ba mục kiểm mới.
- Không có lỗi nghiêm trọng.
- Nên sửa (đã sửa ở vòng 1): số của sơ đồ kể chuyện đè màn hình giám sát; sơ đồ 1.3 đặt bù công suất dưới điều khiển phụ tải (nay bốn biện pháp ngang hàng);
  sơ đồ dọc bị cắt ở 390; lục giác nhấp nháy khi tải; hình so sánh trên trang duyệt không dừng ngoài màn hình (thẻ lĩnh vực trang thật dừng đúng);
  lục giác 2.1, 2.2, 4.3 khó đọc ở 44px; nút sơ đồ dùng lại biểu tượng hạng mục khác.
- Xác nhận đúng: không hình Đợt 3 nào lọt vào trang thật; giảm chuyển động tắt hết; lục giác vẽ một lần; sơ đồ kể chuyện không chặn cuộn;
  thứ tự Tab hình ba tầng; bộ vẽ ra đúng byte; mục kiểm mới bắt đủ lỗi cài thử.
- Điều phối viên: xem lại đầu trang Sản phẩm sau vòng sửa (gateway có vỏ, màn hình để bàn).
- Chủ dự án cần xem khi duyệt Đợt 3: dấu tích trên biểu tượng 1.4 có gợi "được chứng nhận" không; /giai-phap thật còn phiến khiên tới khi duyệt hình đầu trang mới.
