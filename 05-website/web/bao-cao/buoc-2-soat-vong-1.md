# Bước 2: soát độc lập, vòng 1

Người soát: agent lớp 2 (DAC-TA mục 12.1), chưa thấy quá trình làm. Ngày 23/11/2026. Không sửa mã; mọi chỗ cố ý làm sai đã được hoàn lại.

Đã đọc: `bao-cao/CHI-DAN-CHUNG.md`, DAC-TA mục 3, 4, 5, 9, 11, 12.1, DEC-26/31/34, phiếu `bao-cao/buoc-2.md`, `QUAN-TRI.md`, `.env.example`, `.gitignore`, `nuxt.config.ts`, `content.config.ts`, `mo-hinh-noi-dung.mjs`, `kiem/kiem-noi-dung.mjs`, `kiem/kiem-studio.mjs`, diff của `app/`, `kiem/`, mã `nuxt-studio` 1.8.2 (`studio-env.js`, `auth/github.get.js`).

## Kết luận ngắn

Bước 2 đạt tiêu chí của phiếu. `npm run kiem` chạy lại: **mã thoát 0, 23/23 mục đạt**. Nhập CSV đối chiếu độc lập đủ 297/297 dòng: 256 dòng vào `content/` và 41 dòng trong `DONG_KHAC`, không dòng nào sai câu. Tiếng Việt không có câu ngoài CSV. 49 dòng chờ giữ ngoặc vuông. Không có khóa thật trong kho, `.env` bị bỏ qua. Không có lỗi nặng. Có 3 lỗi mức vừa, nên sửa trước hoặc trong bước 3.

## Phát hiện

### V1 (vừa): bản tiếng Anh viết bằng tiếng Việt không bị bắt khi nội dung khác câu chữ chung
- Vị trí: `kiem/kiem-noi-dung.mjs`, hàm `kiemDuHaiNgonNgu`, dòng `if (k.vi === k.en && /[ăâđ…]/…)`.
- Bằng chứng: đổi `linh-vuc/nang-luong.yml` `tom_tat.en` thành "Giải pháp tổng thể, bản tiếng Anh bị ghi nhầm tiếng Việt." và đặt `NOI_DUNG_THEO_CSV = false` (trạng thái QUAN-TRI.md hướng dẫn sau khi bắt đầu dùng Studio). Kết quả: cả 4 mục nội dung đều **ĐẠT**. Khi `NOI_DUNG_THEO_CSV = true` thì chỉ phép so với bản sinh lại từ CSV bắt được.
- Đề xuất: báo lỗi khi `en` có dấu tiếng Việt, kể cả khi `en` khác `vi`. Nếu cần ngoại lệ thì dùng danh sách cho phép: hiện không câu `en` nào có dấu.

### V2 (vừa): chỗ chờ ở trường một ngôn ngữ hiện tiếng Việt trên trang tiếng Anh
- Vị trí: `content/tai-lieu/*.yml` (`so_trang: "[Số trang]"`, `ngay_cap_nhat: "[Ngày cập nhật]"`) và `content/tin-tuc/mau-*.md` (`ngay: "[Ngày đăng]"`). Mô hình `ngay` và `so_trang` ở `mo-hinh-noi-dung.mjs` là chuỗi trần, không phải khối `{vi, en}`.
- Bằng chứng: các trường này chỉ có một bản. Khi bước 5 dựng trang `/en/literature` và `/en/news`, trang sẽ hiện "[Số trang]" và "[Ngày đăng]" bằng tiếng Việt. Như vậy trái DEC-34 ("giữ ngoặc vuông ở cả hai ngôn ngữ") và mục 5 ("mọi trường chữ có hai bản"). Bộ kiểm không báo.
- Đề xuất: lưu chỗ chờ bằng giá trị trống hoặc `null` và để giao diện hiện nhãn chờ theo i18n. Cách khác là cho phép trường dạng `chu` khi còn là chỗ chờ. Thêm mục kiểm: không trường trần nào chứa chữ có dấu kèm ngoặc vuông.

### V3 (vừa): quy tắc mở rộng mới chạy ở tầng dữ liệu, chưa có menu, thẻ hay danh sách tự sinh
- Bằng chứng: thêm `content/hang-muc/phan-mem/zz-thu-gia-soat.md` (`co_trang_rieng: true`) rồi dựng. Kết quả:
  - 4 mục kiểm nội dung đạt.
  - Nuxt Content đọc 39 file, và bản ghi có trong `.output/public/__nuxt_content/hang_muc/sql_dump.txt`.
  - Không trang nào hiện hạng mục này. Không thành phần nào trong `app/` đọc bộ sưu tập `hang_muc`. `/giai-phap/phan-mem/<mã>` luôn ra 404 vì nằm trong `TRANG_CHI_TIET_CHUA_CO`.
  - Đã xóa file thử và dựng lại bản tĩnh sạch.
- Đánh giá: hợp phạm vi bước 2, vì khuôn lĩnh vực làm ở bước 3. Điểm tốt: thêm file không làm hỏng bộ kiểm (mục CSV không đòi file mới phải có trong CSV). Riêng bảng lĩnh vực trong menu đã tự sinh từ `content/linh-vuc/`.
- Đề xuất cho bước 3: thêm mục kiểm tự thêm một hạng mục giả rồi xác nhận nó hiện ở trang lĩnh vực (và ở trang chi tiết khi `co_trang_rieng: true`). Ghi rõ trong phiếu bước 2 là quy tắc này "chưa kiểm được".

### N1 (nhẹ): `STUDIO_GITHUB_MODERATORS` không được có dấu cách sau dấu phẩy
- `nuxt-studio` tách bằng `split(",")` mà không cắt khoảng trắng (`auth/github.get.js` dòng 103). Nếu ghi "a@x.vn, b@y.vn" thì người thứ hai bị từ chối.
- Đề xuất: ghi thêm "không có dấu cách" vào `QUAN-TRI.md` và `.env.example`.

### N2 (nhẹ): tiếng Anh nháp
- Đúng nghĩa, giọng trang trọng, đánh dấu chờ duyệt đủ: 38/38 file `en_da_duyet: false`, `en.json` `_enDaDuyet: false`.
- Vài chỗ nên sửa:
  - "Lĩnh vực hoạt động" → "Our fields" (`home-004`, `giai-phap-003`) nghe không tự nhiên. Đề xuất "Areas of expertise" hoặc "Fields of activity".
  - Viết hoa không thống nhất: tên lĩnh vực viết hoa từng chữ ("Energy Solutions"), còn hạng mục và lựa chọn "Nhu cầu" viết hoa chữ đầu câu ("Power monitoring system", "Energy audit").
  - Tên công ty tiếng Anh vẫn là giả định (phiếu đã ghi).

### N3 (nhẹ): độ sâu của một số mục kiểm
- "Bản dịch hiện trên trang" chỉ so tên lĩnh vực đầu tiên và vài mẫu ở chân trang. Mục có kiểm thật, nhưng hẹp.
- Dòng gộp có nhiều đích (`chung-chan-trang-002` → `dien_thoai`, `email`) chỉ đòi một đích còn ngoặc (`some`). Thực tế vẫn bị bắt nhờ các dòng `lien-he-013` và `lien-he-015` cùng trỏ đích đó (đã thử: bỏ ngoặc điện thoại thì bị bắt, kể cả khi `NOI_DUNG_THEO_CSV = false`). Nên đổi sang `every` cho chắc.

### N4 (nhẹ): chạy bộ kiểm ghi đè file báo cáo đang được git theo dõi
- `npm run kiem` ghi lại `bao-cao/kiem/ket-qua.*`, `lighthouse.json` và 7 ảnh chụp. Đây là cách làm theo CHI-DAN-CHUNG. Vì vậy sau lượt soát, `git diff` khác lúc đầu **chỉ ở các file đó** (kết quả của lần chạy mới, vẫn 23/23 đạt). Mã và nội dung giống hệt lúc đầu.

## Kết quả theo từng yêu cầu

1. **Mô hình nội dung:** đủ 14 bộ sưu tập theo mục 5, cộng `than_bai_en`. Mọi trường chữ là `{vi, en}` ở chế độ chặt. Cờ `en_da_duyet` bắt buộc. Các chỗ lệch mục 5 đều có lý do ghi ở phiếu: bỏ `ten_phu`, trang đơn dùng `.yml`, thêm loại "kiến thức" và các trường v9. Chấp nhận được. Quy tắc mở rộng: xem V3.
2. **Nhập CSV:** đối chiếu độc lập bằng script riêng, không dùng bộ kiểm của bước, trên cả 297 dòng (không chỉ 30 dòng mẫu):
   - 0 dòng sai câu tiếng Việt, 0 dòng mất.
   - 41 dòng không có trong `content/` đúng bằng `DONG_KHAC`.
   - 49/49 dòng chờ còn ngoặc ở cả hai bản. Các câu không mang mã đều là câu lặp của dòng CSV, hoặc phần tách ra từ dòng gộp (ví dụ `lien-he-007` "Nhu cầu…Hợp tác", `tai-lieu-008` "Company profile · …").
   - Không có câu tiếng Việt bịa thêm. Mã số thuế, ngày 22/08/2025 và địa chỉ đều có trong CSV.
3. **Studio:**
   - Tên biến khớp mã nguồn `studio-env.js`, đường gọi lại `/__nuxt_studio/auth/github` đúng.
   - `QUAN-TRI.md` đủ để chủ dự án tạo OAuth App và điền `.env` (thêm lưu ý N1).
   - Không có khóa hay token trong kho: đã tìm `ghp_`, `gho_`, `github_pat_`, `client_secret`. Chỉ có khóa giả trong `kiem-studio.mjs`.
   - `git check-ignore` xác nhận `.env`, `.env.*`, `.output-may-chu` và `.data` bị bỏ qua; `.env.example` vẫn được theo dõi.
4. **Bộ kiểm:** 23/23 đạt, mã thoát 0. Ngoài các chỗ phiếu đã thử, tôi cố ý làm sai thêm các chỗ dưới, và mỗi lần đều hoàn lại bằng bản sao (`cmp` khớp):

   | Lỗi cố ý | Bị bắt? |
   |---|---|
   | Thay "[Email]" bằng địa chỉ thật ở `cai-dat.yml` | Có: Ngoặc vuông (`lien-he-015`), CSV |
   | Thêm ngoặc vuông vào trường trần `ma_so_thue` | Có: Ngoặc vuông ("trường không phải chỗ chờ"), CSV |
   | Bỏ ngoặc điện thoại, `NOI_DUNG_THEO_CSV = false` | Có: Ngoặc vuông |
   | Xóa khóa `en` của `tom_tat` lĩnh vực Năng lượng | Có: Hợp kiểu, Đủ vi/en, CSV |
   | `ten.en` (câu tiếng Anh có sẵn trong CSV) đổi thành tiếng Việt | Có: CSV |
   | `tom_tat.en` (nháp) đổi thành tiếng Việt, `NOI_DUNG_THEO_CSV = false` | **Không** (V1) |
   | Thêm hạng mục giả | Không trượt, đúng như mong đợi (V3) |

5. **Hồi quy bước 1:** bộ kiểm đạt toàn bộ các mục giao diện. Kiểm thêm bằng tay qua Playwright trên bản tĩnh, ở `/giai-phap/nang-luong`, `/en/solutions/nang-luong`, `/lien-he`, `/en/news`:
   - Chân trang và bảng lĩnh vực đúng ngôn ngữ, đúng liên kết.
   - Bấm EN rồi VI thì vẫn giữ trang đang xem, `<html lang>` đổi theo.
   - Không có lỗi console.

## Chưa kiểm được

- Đăng nhập GitHub thật và ghi commit từ `/_studio` (cần OAuth App và kho thật).
- Giao diện Studio ở chế độ phát triển: chưa mở lại để xác nhận mã dòng CSV bị ẩn và Studio giữ khóa khi lưu. Chỉ dựa vào ảnh ở `bao-cao/anh-buoc-2/` và mã `anTrongStudio`.
- Studio có chặn lưu dữ liệu sai kiểu hay không.
- Hiển thị hạng mục, dự án, bài viết trên trang (bước 3–5).
- Duyệt toàn bộ 264 khối tiếng Anh: chỉ xem mẫu khoảng 70 khối.
