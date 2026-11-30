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

## Chờ chủ dự án

- Duyệt từng hình: đạt / sửa. Hình đạt mới chép sang `app/assets/hinh/` và vào trang chính (bước 4, 6).
