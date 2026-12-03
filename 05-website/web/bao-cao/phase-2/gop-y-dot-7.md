# Góp ý đợt 7 (02/12/2026)

Chủ dự án góp 10 mục và yêu cầu rà soát cả các chỗ tương tự. Bảng dưới ghi từng mục: đã làm gì, phản biện (nếu có), file nào.

| # | Góp ý | Đã làm | File |
|---|---|---|---|
| 1 | Hoạt ảnh nút liên hệ chạy thế nào? | Trả lời, không sửa (xem đợt 6, mục 2) | |
| 2 | Bảng xổ Sản phẩm phải cùng kiểu Giải pháp | Bảng Sản phẩm thành danh sách nhóm (Thiết bị thu thập và kết nối · Phần mềm và nền tảng · Tài liệu và hỗ trợ). Rê, focus hoặc bấm → vào nhóm thì bảng con xổ sang phải. Tên nhóm dẫn tới khu của nhóm trên trang Sản phẩm (`#nhom-<loai>`). Trên điện thoại, mục con hiện luôn dưới tên nhóm. Bỏ kiểu ba cột của đợt 6 | `useCauTrucMenu.ts`, `ThanhMenu.vue`, `token.css` (bỏ `--rong-cot-bang-sp`) |
| 3 | Tên lĩnh vực / mục chính trong panel dùng màu khác | Bảng xổ: tên nhóm màu xanh sáng, mục con màu trắng xám. Trang Giải pháp: đầu thẻ lĩnh vực nền xanh đậm, tên chữ trắng | `ThanhMenu.vue`, `giai-phap/index.vue` |
| 4 | Rê vào "AI trong công nghiệp" thì dòng này phải sáng, nhóm khác thôi chọn | Dòng AI cùng kiểu dòng nhóm (có biểu tượng mạng AI). Rê hoặc focus vào thì dòng sáng lên và bảng con đang mở đóng lại | `ThanhMenu.vue` |
| 5 | Nhãn AI cho hạng mục liên quan AI | Thành phần `NhanAi`. Hiện ở: thẻ hạng mục trang nhóm, danh sách trang Giải pháp, bảng con của menu | `NhanAi.vue`, `useNoiDungChung.ts` (`useHangMucAi`) |
| 6 | Trang Kiến thức: tách phần Câu hỏi thường gặp với bài viết | Khối có tiêu đề hiện "Tra cứu nhanh" (trước chỉ cho trình đọc màn hình), nền luôn khác khối ngay trên. Một thẻ thì trải hết khung | `kien-thuc/index.vue`, i18n `kienThuc.cacNhom` |
| 7 | Hai hạng mục dưới của Tự động hóa: rộng ra, thấp xuống | Lưới đều (`.luoi-deu`): hàng cuối thiếu thẻ thì thẻ giãn rộng lấp đủ khung, thay cho căn giữa. Áp cho mọi lưới đều trên trang | `khoi.css` |
| 8 | Trang Giải pháp nhiều chữ: rút gọn, hoặc trình bày dạng bảng, sơ đồ, lưu đồ | Trang nhóm: mục tiêu thành nhãn "Mục tiêu"; đoạn tổng quan thành thẻ ý đánh số. Trang hạng mục: nhu cầu thành thẻ ý; giải pháp thành lưu đồ dọc theo bước; phạm vi cung cấp và kết quả bàn giao thành lưới ô có dấu tích; ứng dụng AI thành thẻ có biểu tượng. Nhãn công nghệ chuyển lên ngay dưới tiêu đề | `giai-phap/[ma].vue` |
| 9 | Tiêu đề khối (ví dụ "Sản phẩm DTS liên quan") thành thẻ có màu, dễ tách với khối trên | Mọi tiêu đề khối h2 ở trang con: dải nền xanh nhạt, vạch chuyển sắc mép trái, viền dưới mảnh. Rà thêm: "Sản phẩm DTS liên quan" thành thẻ (biểu tượng, nhóm, tên, tóm tắt). Dự án, bài viết, mục liên quan thành thẻ hai cột. Trang AI: thẻ hạng mục có biểu tượng, bài viết thành thẻ | `khoi.css`, `KhoiSanPhamLienQuan.vue`, `giai-phap/[ma].vue`, `KhuonTrangNhan.vue` |
| 10 | "Hạng mục theo lĩnh vực" nhiều chữ quá | Bỏ câu phạm vi của từng hạng mục. Mỗi lĩnh vực một thẻ: đầu thẻ tên và số hạng mục; thân thẻ là danh sách gọn (biểu tượng, tên, nhãn AI) | `giai-phap/index.vue` |

## Phản biện, lưu ý

- **Mục 2.** Hiện mỗi nhóm sản phẩm chỉ có 1 sản phẩm, nên bảng con chỉ có một dòng. Kiểu này vẫn hợp lý: thống nhất với Giải pháp, và có sẵn chỗ khi thêm sản phẩm. Đã phân tích ở đợt 6: thêm một tầng là thêm một lần rê chuột. Chủ dự án chọn thống nhất, nên làm theo.
- **Mục 5: thế nào là "liên quan AI".** Hạng mục có nhãn công nghệ `ai` (6 hạng mục), **hoặc** được nhóm nêu trong "Ứng dụng AI trong lĩnh vực" (thêm 5). Tổng 11/16 hạng mục có nhãn.
  - Ưu điểm: thẻ "Ứng dụng AI" trên trang nhóm và nhãn AI của hạng mục khớp nhau.
  - Nhược điểm: nhãn ít còn tác dụng làm nổi bật khi phần lớn hạng mục đều có.
  - Muốn ít nhãn hơn: bỏ hạng mục khỏi `ai_linh_vuc` hoặc khỏi `cong_nghe`. Một nơi sửa là đủ (`useHangMucAi`).
  - Trang "AI trong công nghiệp" vẫn chỉ gom 6 hạng mục có nhãn `ai`.
- **Mục 8: đã rút gọn câu chữ** (chủ dự án đồng ý, 02/12/2026). Áp cho nháp của 16 hạng mục (`content/hang-muc/*.md`: nhu cầu, giải pháp, phạm vi cung cấp, kết quả bàn giao, ứng dụng AI) và phần tổng quan của 4 nhóm (`content/nhom/*.yml`: `tong_quan`, `tong_quan_chi_tiet`).
  - Luật: mỗi ý dưới 25 từ, mỗi khối tối đa 4 ý. Ý trùng hoặc nhỏ được gộp; bỏ các cụm lặp như "theo các tiêu chí đã thống nhất".
  - Giữ nguyên mọi chỗ chờ "[cần … xác nhận / đối chiếu …]", cách dẫn "thiết kế theo mô hình ISA-95", "áp dụng ISO 50001" (DEC-59) và tên giao thức.
  - Bản tiếng Anh vẫn là chỗ chờ.
  - Tổng số chữ của các khối này giảm khoảng một nửa.
  - Kỹ sư DTS vẫn cần soát nội dung kỹ thuật như trước.
- **Mục 10.** Đoạn "hai tầng" (`content/trang/giai-phap.yml`, sinh từ CSV) giữ nguyên vì không sửa CSV.
- **Lưới bài viết trang Kiến thức** (3 cột, hàng cuối 2 thẻ) chưa áp kiểu giãn rộng. Thẻ có ảnh, giãn rộng thì ảnh cao gấp rưỡi, các thẻ lệch chiều cao.

## Cần đồng bộ (Claude chưa sửa)

- `DTS-QUYET-DINH-PHASE-2.md` (đang khóa), mục 3.2: bảng Sản phẩm nay theo kiểu danh sách nhóm và bảng con, như Giải pháp.
