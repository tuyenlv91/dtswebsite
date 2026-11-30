# Phase 2 – Bước 1: Bảng duyệt hình

30/11/2026. Theo `KE-HOACH-PHASE-2.md` bước 1; bản quyết định mục 7 điểm 7, 14.1, 14.5.

## Đã làm

- `scripts/ve-hinh-phase-2.mjs` vẽ bốn hình lĩnh vực mới, mỗi hình hai cỡ, ra `app/assets/hinh-duyet/`:
  `p2-linh-vuc-<nhóm>.svg` (cỡ thẻ, 300 × 243, có nền) và `p2-dau-trang-<nhóm>.svg` (cỡ đầu trang, nền trong suốt).
  Nhóm: `nang-luong`, `tu-dong-hoa`, `phan-mem`, `thiet-ke-theo-yeu-cau`. Mỗi file 10–12 KB.
- Chuyển động viết bằng CSS trong từng hình (tắt được khi giảm chuyển động, dừng khi ra khỏi màn hình như các hình cũ).
  Khi không chạy chuyển động, hình đứng ở một khung có nghĩa: công tơ hiện số, kim ở vùng xanh, tay máy ở trên chỗ gắp,
  bo mạch ở thế tách lớp.
- Trang nội bộ `app/pages/noi-bo/duyet-hinh.vue` (`/noi-bo/duyet-hinh`, chỉ tiếng Việt): bốn thẻ lĩnh vực dùng đúng
  thành phần `TheLinhVuc`, bốn đầu trang dùng đúng `DauTrangCon`, ghi chú vật thể / chuyển động / giải thích điều gì,
  ba chế độ xem (chạy liên tục, một chu kỳ như khi rê chuột, đứng yên) và nút phát lại.
- Không vào menu, sơ đồ trang; thẻ `robots` và header `X-Robots-Tag: noindex, nofollow`; dựng với `DTS_CHE_DO=chay-that`
  thì trang không được dựng ra.
- `HinhSvg.vue` đọc thêm thư mục `hinh-duyet/`. `nuxt.config.ts`: địa chỉ trang, `routeRules`, `runtimeConfig.public.cheDo`,
  móc `pages:extend` bỏ trang nội bộ ở chế độ chạy thật.

## Đã kiểm

- Tự mở xem từng hình ở cỡ lớn, ở khung đứng yên và giữa chu kỳ; xem cả trang ở 1440 và 390 (máy chủ phát triển).
  Đã sửa sau lần xem đầu: chữ số công tơ tràn khung, màn hình phần mềm trên trụ cao giống biển quảng cáo, tay máy gập sát tủ.
- Bản máy chủ dựng được (`npm run build`). Chế độ bản thử: trang trả 200, có `X-Robots-Tag`; `/en/noi-bo/duyet-hinh` trả 404.
  Chế độ chạy thật: trang trả 404, trang chủ 200.
- Không chạy bộ kiểm đầy đủ (thay đổi nhỏ, không đụng trang công khai).

## Kết quả duyệt (30/11/2026)

- Chủ dự án: **bốn hình đạt**. Hình chép sang `app/assets/hinh/` và vào trang chính ở bước 4 (thẻ lĩnh vực trang chủ, trang Giải pháp) và bước 3 (đầu trang nhóm).
- Lưu ý của chủ dự án: chuyển động khi chọn vào thẻ lĩnh vực sẽ làm trải nghiệm tốt hơn. Đưa vào bước 6 (mục 14.3 điểm 4): thẻ phát chuyển động khi rê chuột, khi chọn bằng bàn phím và khi chạm trên điện thoại; xem trước trên Bảng duyệt hình.

## Làm thêm theo lưu ý của chủ dự án (30/11/2026)

- `app/composables/usePhatKhiChon.ts` và thuộc tính `phatKhiChon` của `TheLinhVuc.vue`: hình trên thẻ đứng yên, phát một
  chu kỳ (bằng chu kỳ dài nhất trong hình, khoảng 6–8 giây) khi chọn vào thẻ: rê chuột (máy có chuột), chọn bằng phím Tab,
  hoặc khi phần hình hiện gần trọn trên màn hình (điện thoại, vì chạm vào thẻ là mở trang; mỗi thẻ phát một lần).
  Máy đặt giảm chuyển động thì không phát. Thẻ không đặt thuộc tính này (các trang hiện tại) chạy như cũ.
- Bảng duyệt hình có chế độ mặc định "Như trang thật: thẻ phát khi chọn vào".
- Đã thử trên máy chủ phát triển: lúc đầu không thẻ nào có hoạt ảnh; rê chuột vào thẻ 2 thì chạy (11 hoạt ảnh), sau khoảng
  7 giây tự dừng về khung đứng yên; chọn bằng bàn phím cũng phát; ở cỡ điện thoại cả bốn thẻ phát khi cuộn tới.
- Bước 4 và 6 dùng lại cơ chế này cho thẻ lĩnh vực ở trang chủ và trang Giải pháp.

## Ba kiểu làm nổi bật thẻ khi chọn (góp ý của chủ dự án 30/11/2026)

Chủ dự án muốn thẻ được chọn nổi bật hơn, đẹp và ấn tượng hơn. Bảng duyệt hình có thêm hàng nút "Làm nổi bật thẻ khi chọn"
để so sánh (CSS nằm trong trang duyệt; kiểu được chọn sẽ chuyển vào `TheLinhVuc.vue` ở bước 4):

- Hiện tại (Phase 1): để đối chiếu.
- A. Bừng sáng: thẻ nhấc lên và lớn hơn, viền phát sáng xanh, vệt sáng quét qua hình, hình phóng lớn và chạy chuyển động,
  số thứ tự đổi hổ phách và tỏa vòng sáng; các thẻ khác lùi lại, nhạt màu.
- B. Mở rộng: như A, thêm thẻ được chọn giãn ngang chiếm thêm chỗ, các thẻ khác co lại (chỉ màn hình rộng).
- C. Nghiêng 3D: như A, thêm thẻ nghiêng theo con trỏ, hình trôi ngược chiều, ánh phản chiếu theo con trỏ (máy có chuột).

Điện thoại: cả ba kiểu dùng hiệu ứng A, bật khi thẻ cuộn tới và tắt sau một chu kỳ. Giảm chuyển động: chỉ đổi viền sáng.
Đã thử cả ba kiểu ở 1440 và kiểu A ở cỡ điện thoại.

## Chủ dự án chốt (30/11/2026, sau khi so ba kiểu)

- Chuyển động trong bốn hình lĩnh vực **chạy liên tục** (không dùng "phát khi chọn"; đã bỏ `usePhatKhiChon`).
- Khi chọn vào thẻ dùng kiểu **A. Bừng sáng**; **bỏ viền năng lượng** chạy quanh thẻ (chủ dự án cho chọn giữa tăng tốc hoặc bỏ;
  Claude chọn bỏ vì viền phát sáng của kiểu A đã làm nhiệm vụ viền, hai thứ cùng lúc rối mắt).
  Làm trong `TheLinhVuc.vue`, thuộc tính `phase2`; quy tắc "thẻ khác lùi lại" đang ở trang duyệt, bước 4 đưa vào `LuoiTheLinhVuc.vue`.
- Hình 03: số thứ tự che một phần cửa sổ mã. Đã dời cửa sổ mã sang phải và xuống (x 66–166, y 26–84 trong hình), kể cả khi
  thẻ được chọn và hình phóng lớn thì mép trên không bị cắt.

## Sửa sau góp ý (30/11/2026): bỏ phóng hình, đo hiệu năng

- Khi chọn thẻ, hình không còn phóng riêng (phóng làm khung thẻ cắt mất chi tiết); thẻ vẫn nhấc lên và lớn lên cả khối.
- Đo trên bản dựng chạy thật (máy chủ Node), Chromium không giao diện, Bảng duyệt hình, mỗi lần đo 6 giây, xen kẽ hai lần.
  "Luồng chính" là phần trăm thời gian luồng chính của trình duyệt bận; CPU chậm 4x giả lập máy yếu (điện thoại tầm trung, thấp).

| Máy | Trạng thái | Khung hình/giây | Luồng chính |
|---|---|---|---|
| Máy tính, 1440, CPU thường | bốn thẻ chạy liên tục | 59–60 | 19–21% |
| Máy tính, 1440, CPU thường | đứng yên | 60 | 8% |
| Máy tính, 1440, CPU chậm 4x | bốn thẻ chạy liên tục | 56–59 (có khung 33 ms) | 82–95% |
| Máy tính, 1440, CPU chậm 4x | đứng yên | 59–60 | 44–48% |
| Điện thoại, 375, CPU chậm 4x | thẻ trên màn hình chạy liên tục | 60 | 72–79% |
| Điện thoại, 375, CPU chậm 4x | đứng yên | 60 | 36% |

  Thẻ ra khỏi màn hình đã tự dừng (useDungKhiAn). Phần tốn nhất là các nét chạy (cáp, băng tải, đường mạch, luồng dữ liệu):
  bỏ riêng chúng giảm khoảng 5–20 điểm phần trăm; bỏ lọc mờ hầu như không đổi.
- Nhận định: máy tính thường ảnh hưởng nhỏ; máy yếu thì luồng chính bận gấp đôi, gần hết sức, vẫn giữ được khung hình nhưng
  ít dư cho cuộn, chạm và tốn pin. Chờ chủ dự án chọn cách xử lý.

## Chủ dự án chốt "kết hợp hai cách" (30/11/2026)

- Máy có chuột: hình trên thẻ lĩnh vực chạy liên tục (ảnh hưởng nhỏ theo số đo trên).
- Điện thoại, máy cảm ứng: hình đứng yên, chạy một chu kỳ mỗi khi phần hình cuộn vào màn hình, rồi dừng về khung đứng yên.
  `app/composables/usePhatKhiCuonToi.ts`, gọi trong `TheLinhVuc.vue` khi có thuộc tính `phase2`.
- Đã thử trên máy chủ phát triển: cỡ 1440 cả bốn thẻ chạy (8, 11, 13, 12 hoạt ảnh); cỡ điện thoại lúc mở trang không thẻ nào chạy,
  cuộn tới thẻ 2 thì thẻ 2 chạy (11 hoạt ảnh) rồi tự dừng sau một chu kỳ, các thẻ khác vẫn đứng yên.
