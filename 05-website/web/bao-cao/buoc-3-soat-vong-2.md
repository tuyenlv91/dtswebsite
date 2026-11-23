# Bước 3 – Soát độc lập, vòng 2

Người soát: cùng agent lớp 2 của vòng 1. Ngày 23/11/2026. Không sửa mã. Đối chiếu với mục "Sửa sau soát vòng 1" trong `bao-cao/buoc-3.md`.
Ảnh mới: `bao-cao/kiem/soat-buoc-3/v2-*`.

## Kết luận

Cả 10 phát hiện của vòng 1 đã được xử lý: N1, N2, V1, V2, V3, L1–L4 sửa thật; L5 để chủ dự án xem, đúng như phiếu ghi. Hai thao tác làm sai của vòng 1 cho kết quả đúng: trang riêng được dựng, quầng trên chữ bị bắt. Không thấy lỗi mới mức nặng hay vừa. Còn 3 lỗi nhẹ (bên dưới).

## Xác minh từng phát hiện

| Mã | Cách xác minh | Kết quả |
|---|---|---|
| N1 | Làm lại đúng thao tác vòng 1: tạo tay `content/hang-muc/he-thong-nhung/soat-thu-bo-dieu-khien.md` (`loai: san-pham`, `diem_chinh`, `thong_so`, không hình, `thu_tu: 5`, `co_trang_rieng: true`) + `.en.md`, chạy `nuxt generate`, phục vụ bản tĩnh | **Đã sửa.** Khối sản phẩm ở trang lĩnh vực có "Xem chi tiết →" / "View details →" đúng địa chỉ hai ngôn ngữ. Có `.output/public/giai-phap/he-thong-nhung/soat-thu-bo-dieu-khien/` và `/en/solutions/...`, cả hai trả 200 với h1, title, mô tả, thân bài Markdown đúng ngôn ngữ, đủ hreflang, đường dẫn có trang lĩnh vực (`v2-thu-hang-muc-gia-vi-1440.png`, `-en-1440.png`, `v2-thu-hang-muc-gia-trang-linh-vuc-1440.png`). Xóa file rồi dựng lại thì sạch |
| N2 | Làm lại đúng thao tác vòng 1: chuyển `.gart::after` sang `.gtxt::after` trong `TheLinhVuc.vue`, `nuxt generate`, `npm run kiem -- --khong-dung` | **Đã sửa.** Mục mới "Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1)" TRƯỢT với 27 lỗi (nền dưới chữ thẻ đổi 6,9–12,2/255), mã thoát 1; 26 mục khác đạt. Đã hoàn lại, `sha1` trùng bản gốc `27adf242…` |
| V1 | Chụp đầu trang 390 `/en/solutions/nang-luong` khi chuyển động bình thường | **Đã sửa.** Dưới 980px lưới hạt chỉ còn ở góc dưới phải quanh hình, không còn sau đường dẫn (`v2-site-en-nang-luong-dau-trang-390.png`). Lần chạy `npm run kiem` của vòng này: thấp nhất 4,75:1 ở chữ trang chủ, đường dẫn đạt |
| V2 | So `v2-site-he-thong-nhung-{1440,768,390}.png` với v9 (`v9-he-thong-nhung-1440.png`, `v2-v9-he-thong-nhung-768.png`); đo nền từng `section` | **Đã sửa.** Hệ thống nhúng có nền trắng/trắng/trắng/xám như v9, khung "Kết quả bàn giao" nổi rõ ở cả ba bề rộng. Phần mềm: khối dịch vụ nay trắng còn v9 là xám (v9 tự có hai khối xám liền nhau); phiếu khai báo đây là chỗ khác có chủ ý. Ở 768 và 390, bố cục, thứ tự khối và hình của hai trang khớp v9 |
| V3 | Đọc `kiem/kiem-linh-vuc.mjs` | **Đã sửa.** Mục này so thêm dãy nền từng khối, loại hình và bên đặt hình; chỗ khác có chủ ý khai báo trong `NEN_KHAC_CO_CHU_Y` |
| L1–L4 | Đọc mã: `kiemSeo` so `<title>` trang Giải pháp; bỏ `svgNoi`; `SoDoGiamSat` bỏ `role="group"`; ô chờ ảnh bỏ `role="img"`; `v-hien-dan` dùng `data-hien` | **Đã sửa** |
| L5 | — | Không sửa, chờ chủ dự án (đúng phiếu) |

## Bộ kiểm

| Lần chạy | Kết quả |
|---|---|
| `npm run kiem` nguyên trạng sau sửa | **29/29 đạt**, mã thoát 0 |
| Lỗi cố ý quầng trên chữ (N2), `--khong-dung` | 26 đạt, **1 trượt (mục 8.1, 27 lỗi)**, 2 bỏ qua, mã thoát 1: bắt được |
| Sau khi hoàn lại, `npm run kiem` | **29/29 đạt**, mã thoát 0 (`bao-cao/kiem/ket-qua.*` là của lần này) |

Sau khi soát: ngoài `bao-cao/`, `git status --short` và mã băm của `git diff HEAD` trùng lúc bắt đầu vòng 2; `content/hang-muc/he-thong-nhung/` chỉ còn 4 file thật.

## Lỗi còn lại (nhẹ, mới hoặc còn sót)

- **L6** `nuxt.config.ts`, `trangHangMucRieng()`: đọc `content/` theo `process.cwd()`, lấy lĩnh vực theo tên thư mục chứ không theo trường `linh_vuc`. Nếu chạy dựng từ thư mục khác (ví dụ `npx nuxt generate 05-website/web` ở gốc kho), hàm im lặng trả danh sách rỗng. Hiện vẫn không hỏng vì đã có liên kết "Xem chi tiết" để bò theo, nhưng lớp bảo vệ thứ hai mất tác dụng. Nếu thư mục khác `linh_vuc`, địa chỉ khai báo sẽ dựng ra trang 404 (bộ dựng có `failOnError`). Đề xuất: lấy đường dẫn theo `rootDir` (hoặc `import.meta.dirname`) và dùng `d.linh_vuc`.
- **L7** Mục 8.1 chỉ đo ở 1440 và chỉ đưa chuột lên dòng chữ đầu của mỗi khối. Một quầng bán kính nhỏ, hoặc chỉ hiện ở bề rộng khác, có thể lọt. Ngưỡng 3/255 cũng có thể bỏ sót quầng rất nhạt. Chấp nhận được ở bước này.
- **L8** `v-hien-dan` gỡ `data-hien` ở sự kiện `transitionend` đầu tiên. Sự kiện này nổi lên từ phần tử con (ví dụ chuyển tiếp khi rê chuột lên con trong lúc khối đang hiện dần), nên có thể làm khối nhảy thẳng tới trạng thái cuối. Chỉ ảnh hưởng hình thức. Nên kiểm `e.target === el`.

## Chưa kiểm được

Như vòng 1: độ mượt chuyển động thật, Safari/Firefox, điện thoại thật, trình đọc màn hình thật. Ngoài ra chưa thử bản máy chủ Node với hạng mục thêm qua Studio (trang riêng không được dựng sẵn cho tới lần dựng sau).
