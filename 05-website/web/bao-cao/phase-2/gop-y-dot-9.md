# Góp ý đợt 9 (03/12/2026)

| # | Góp ý | Đã làm | File |
|---|---|---|---|
| 1 | Ba ô cam kết vàng đậm, biểu tượng nền đen, không theo phối màu nào | Nền vàng **nhạt** một màu (`--mau-nen-thong-bao`), viền mảnh vàng, bỏ đổ bóng. Phối đúng cặp màu của nút hành động chính "Liên hệ DTS": vàng hổ phách + xanh đậm. Biểu tượng nằm trong **lục giác vàng hổ phách**, nét xanh đậm (cùng hình bộ biểu tượng lục giác DTS), bỏ ô vuông nền đen | `gioi-thieu.vue` |
| 2 | Kiểu "thước đo" rối | Bỏ hẳn thước đo (vạch chia nhỏ, vạch chia lớn, mặt nạ mờ dần). Tiêu đề khối: dấu lục giác đặc nhỏ một màu xanh chủ đạo + chữ + **một đường mảnh màu viền** chạy hết khung. Đầu thẻ lĩnh vực, đầu khu sản phẩm: đáy là đường mảnh màu viền | `khoi.css`, `token.css`, `giai-phap/index.vue`, `san-pham/index.vue` |
| 3 | Khoảng hở: tên thẻ bài viết xuống dòng sớm; ô trống trong lưới | (a) Nguyên nhân tên thẻ xuống dòng sớm: `text-wrap: balance` áp cho mọi h1–h4, chia đều độ dài các dòng nên dòng đầu ngắn, hở lớn bên phải. Nay h3, h4 dùng `pretty` (chữ chạy hết ngang, chỉ tránh dòng cuối một chữ); `balance` chỉ còn ở h1, h2. (b) Lưới bài viết trang Kiến thức: hàng cuối thiếu thẻ thì thẻ giãn lấp đủ khung (lưới 6 phần). (c) Thẻ "Bài viết liên quan", "Hạng mục liên quan": một thẻ hoặc thẻ lẻ cuối giãn hết khung, không còn nửa khung trống | `goc.css`, `kien-thuc/index.vue`, `KhuonTrangNhan.vue`, `giai-phap/[ma].vue` |
| 4 | Vạch màu mép trái thẻ, vạch màu trên đỉnh khu: kiểu "AI làm" | Bỏ toàn bộ vạch màu trang trí ở mép thẻ trên site: thẻ bài viết / mục liên quan, thẻ ý, khu nhóm sản phẩm, cột luồng và ô tên hàng ở trang khung, khối thông tin doanh nghiệp, dải thông báo, nhãn "Chờ soát kỹ thuật". Nhãn loại bài viết bỏ nền chuyển sắc. Thẻ phân cấp bằng chữ (tên đậm, màu) và viền mảnh trung tính; rê chuột thì viền đổi xanh chủ đạo | các file trên, `TheTin.vue`, `TheDuAn.vue`, `du-an/[ten].vue`, `kien-thuc/[ten].vue`, `KhoiTrangKhung.vue` |

## Nguyên tắc trình bày từ đợt 9

- **Không dùng chi tiết trang trí mà mẫu dựng sẵn hay dùng:** vạch màu mép trái / trên đỉnh thẻ, dải nền chuyển sắc, gạch chuyển sắc, thước kẻ trang trí.
- **Thẻ phân cấp bằng chữ và khoảng trắng.** Viền mảnh trung tính, không đổ bóng nặng. Màu chỉ để chỉ trạng thái hoặc hành động.
- **Điểm nhấn để cho hình minh họa và bộ biểu tượng lục giác.** Tiêu đề khối giữ yên.
- **Tiêu đề thẻ không dùng `text-wrap: balance`.**
- **Lưới không để ô trống:** hàng cuối thiếu thẻ thì thẻ giãn ra.
- **Màu vàng dùng tông nhạt cho nền.** Vàng hổ phách đậm chỉ dùng cho nút hành động và điểm nhấn nhỏ, đi cặp với xanh đậm.

## Đợt 9b (03/12/2026): bỏ nhãn AI ở danh sách, rà soát một lượt

| # | Việc | Đã làm | File |
|---|---|---|---|
| 1 | Bỏ nhãn AI ở "Hạng mục theo lĩnh vực" | Bỏ. Lý do của chủ dự án: gắn cho hạng mục này mà không gắn cho hạng mục kia dễ bị hiểu là hạng mục kia không có AI; vào trang chi tiết người xem sẽ biết. Cùng lý do, bỏ luôn nhãn AI ở thẻ "Các hạng mục" trang nhóm. Ở khối "Ứng dụng AI trong lĩnh vực" nhãn trùng với tiêu đề khối, nên cũng bỏ. Thành phần `NhanAi` và hàm `useHangMucAi` không còn dùng, đã xóa | `giai-phap/index.vue`, `giai-phap/[ma].vue`, `useNoiDungChung.ts` |
| 2 | Vạch chuyển sắc còn sót | Bỏ vạch chuyển sắc tĩnh trên đỉnh thẻ: nhóm năng lực (trang Năng lực), Tầm nhìn / Sứ mệnh, Giá trị cốt lõi (trang Giới thiệu). Bỏ vạch chuyển sắc mép trái của thẻ đội ngũ. Giữ hiệu ứng rê chuột ở thẻ lĩnh vực trang chủ, vì đó là phản hồi thao tác, không phải trang trí tĩnh | `nang-luc.vue`, `gioi-thieu.vue`, `doi-ngu.vue`, `KhoiDoiNguKienThuc.vue` |
| 3 | Số 01, 02… trên thẻ ý | Các ý tổng quan, nhu cầu là ngang hàng, không phải trình tự, nên bỏ số. Đầu mỗi ý là dấu lục giác nhỏ. Số chỉ dùng cho nội dung có thứ tự (lưu đồ giải pháp, quy trình, chuỗi giao thức) | `giai-phap/[ma].vue` |
| 4 | Nhãn "MỤC TIÊU" in hoa | Viết thường "Mục tiêu", vì nhãn in hoa giãn chữ là kiểu mẫu dựng sẵn | `giai-phap/[ma].vue` |
| 5 | Khối "Tìm hiểu thêm về DTS" chỉ có một dòng liên kết nhỏ dưới tiêu đề lớn, trống cả khối | Thành thẻ liên kết giãn hết khung, cùng kiểu thẻ "Tài liệu và hỗ trợ" ở trang Sản phẩm | `gioi-thieu.vue` |

Đã soát và giữ nguyên:
- Nhãn số 01–03 có mũi tên ở đoạn mở đầu trang Giới thiệu: thiết kế gốc v9 đã duyệt.
- Khung "Nội dung chờ bổ sung": chỉ hiện ở bản thử, tự ẩn ở chạy thật.

## Đợt 9c (03/12/2026): điểm nhấn thẻ, viền năng lượng, nhóm sản phẩm, bố cục khi thêm nội dung

Chủ dự án làm rõ: không cấm vạch chuyển sắc, mà yêu cầu thiết kế lại cho chuyên nghiệp. Claude dựng ba phương án trên trang thật (`so-sanh-phuong-an-dot-9c.png`); chủ dự án chọn **A**.

| # | Việc | Đã làm | File |
|---|---|---|---|
| 1 | Điểm nhấn thẻ chữ: phương án A, **vạch chỉ thị** | Vạch ngắn 32px, dày 3px, màu xanh chủ đạo, nằm trên mép trên thẻ, lùi vào bằng lề trong. Thẻ bấm được: rê chuột / focus thì vạch chạy dài hết thẻ; thẻ tĩnh giữ vạch ngắn. Thẻ đã có viền năng lượng thì vạch đứng yên, không chồng hai hiệu ứng. Lớp dùng chung `.the-chi-thi`. Áp cho: Tầm nhìn / Sứ mệnh, Giá trị cốt lõi, Tìm hiểu thêm về DTS (Giới thiệu); nhóm năng lực; đội ngũ; thẻ ý (Tổng quan, Nhu cầu); thẻ dự án / bài viết / mục liên quan; thẻ Tra cứu nhanh (Kiến thức). Thẻ có ảnh hoặc biểu tượng lục giác không cần vạch | `khoi.css` và các trang trên |
| 2 | Viền năng lượng | Nét "nạp mạch" của thẻ (vùng nền sáng) đổi sang xanh chủ đạo; bỏ quầng sáng xanh ngọc; bóng khi rê chuột thành bóng trung tính. Nút trên nền tối và dải lĩnh vực đầu trang chủ giữ xanh ngọc | `token.css`, `vien-nang-luong.css` |
| 3 | Nhóm sản phẩm: mâu thuẫn "Nền tảng DTS" và "Phần mềm và nền tảng"; cần định hướng mở rộng | Khối đổi tên "Danh mục sản phẩm". Hai nhóm "Thiết bị", "Phần mềm". Nhóm thành file nội dung `content/nhom-san-pham/<ma>.yml` (tên, mô tả, biểu tượng, thứ tự); sản phẩm trỏ tới nhóm bằng `loai`. Thêm nhóm (Ứng dụng, Bộ điều khiển…) chỉ cần thêm file; menu, trang Sản phẩm, khối Sản phẩm DTS liên quan tự cập nhật. Bộ kiểm nội dung báo lỗi nếu sản phẩm trỏ tới nhóm không có file. Bố cục: mỗi nhóm một dải hết chiều ngang (đầu nhóm bên trái, lưới sản phẩm bên phải), nên nhóm nhiều / ít sản phẩm không làm lệch nhóm khác. Sửa luôn neo `#nhom-<ma>` của menu (trước trỏ tới chỗ không có) | `mo-hinh-noi-dung.mjs`, `chi-muc-noi-dung.mjs`, `useNoiDungChung.ts`, `useCauTrucMenu.ts`, `san-pham/index.vue`, `KhoiSanPhamLienQuan.vue`, `trang-khung/san-pham.yml`, `kiem-noi-dung.mjs` |
| 4 | Bố cục khi thêm nội dung | Lưới bài viết, dự án dùng `.luoi-deu` + `.luoi-the-anh`: 3 thẻ một hàng, hàng cuối giãn, ảnh cùng chiều cao. Trang chủ có 1–2 thẻ thì chia đều hết khung. Lĩnh vực ở trang Giải pháp dùng `soCotDeu` (5 → 3 + 2, 6 → 3 + 3). Đã thử bằng nhân bản thẻ: 1, 2, 4, 5 bài; 5, 6 nhóm; 3 sản phẩm một nhóm | `khoi.css`, `kien-thuc/index.vue`, `du-an/index.vue`, `KhoiDuAnTieuBieu.vue`, `KhoiDoiNguKienThuc.vue`, `giai-phap/index.vue` |

Cần đồng bộ, chờ chủ dự án:
- ~~`DTS-QUYET-DINH-PHASE-2.md` còn ghi cấu trúc menu Sản phẩm cũ.~~ **Đã đồng bộ 03/12/2026** (chủ dự án cho phép): mục 2, 2.2 (16 hạng mục, thêm 2.5), 3.1, 3.2, 12.1 (DTS EMS), 12.4 mới (nhóm sản phẩm), 17; dòng nhật ký 03/12/2026. Gộp luôn các điểm chờ đồng bộ của đợt 5, 6, 7. Riêng ghi chú "mục 10 chưa có favicon" của đợt 6: file không có câu nào về favicon, không cần sửa.
- Câu "thiết bị phần cứng của nền tảng DTS" trong `dts-gateway.yml` để nguyên: ở đây "nền tảng DTS" chỉ hệ thống Gateway + EMS (khối Nền tảng công nghệ ở trang chủ), không phải tên nhóm.
- Kiến thức trên khoảng 12 bài: thêm bộ lọc theo lĩnh vực và nút "Xem thêm" (làm khi có đủ bài).

### Bộ kiểm đầy đủ (đợt 9c)

Lượt chạy đầy đủ bắt được 2 lỗi có từ đợt 7 (nút liên hệ nhanh làm lại), đã sửa:
- **Hoạt ảnh không dừng khi thẻ trình duyệt bị ẩn.** Màn giới thiệu biểu tượng của nút vẫn chạy (hẹn giờ, sóng lan, đổi biểu tượng) khi thẻ bị ẩn. Nay thẻ ẩn thì dừng ngay; hiện lại thì về biểu tượng tai nghe.
- **Trang chủ tính lại bố cục 6 lần trong 2 giây (ngưỡng 2).** Đổi biểu tượng trước đây dùng `<Transition>` thay phần tử. Nay mọi biểu tượng xếp chồng sẵn, đổi bằng opacity / transform trên thẻ span có `will-change` (đo lại: 0 lần).

Lighthouse: mỗi lượt có 1–3 trang hiệu năng 84–89, dưới ngưỡng 90. Trang trượt đổi khác nhau giữa các lượt (mes, ai-in-industry, nang-luc; rồi gioi-thieu, downloads, một bài kiến thức; rồi mes bản en). Đây là dấu hiệu nhiễu đo do máy đang chạy cùng lúc dev-bat (cổng 3000) và máy thử: lượt chạy riêng đã đạt Lighthouse trang chủ và bản máy chủ Node. Nên chạy lại Lighthouse khi máy rảnh trước khi chốt.

## Đợt 9d (03/12/2026)

| # | Góp ý | Đã làm | File |
|---|---|---|---|
| 1 | "Tra cứu nhanh" (Kiến thức) vừa có vạch chỉ thị vừa có viền năng lượng, không cùng kiểu "Tài liệu và hỗ trợ" (Sản phẩm) | Thẻ dẫn sang trang khác dùng chung một thành phần `TheLienKet`: biểu tượng lục giác, tên, câu mô tả (không bắt buộc), mũi tên. Không vạch chỉ thị, không viền năng lượng; rê chuột thì thẻ nhấc nhẹ, viền xanh chủ đạo. Câu hỏi thường gặp dùng biểu tượng hộp thoại (`tro-ly`), công cụ tự kiểm tra dùng `ho-so` | `TheLienKet.vue`, `kien-thuc/index.vue`, `san-pham/index.vue` |
| 2 | "Tìm hiểu thêm về DTS" là chỗ duy nhất có thẻ vạch chạy ngang | Dùng `TheLienKet`, kèm câu mô tả của trang (Năng lực và quy trình: biểu tượng ba tầng) | `gioi-thieu.vue` |
| 3 | Không thấy nút Liên hệ chạy hoạt ảnh | Màn giới thiệu của nút liên hệ nổi vẫn chạy (khoảng 1,2 s sau khi tải trang: sóng lan, lần lượt biểu tượng các kênh, dưới 5 s rồi dừng; chạy lại một lần khi cuộn quá nửa trang). Kẽ hở đã sửa: trang mở khi thẻ trình duyệt đang ẩn, hoặc thẻ bị ẩn giữa chừng, thì màn giới thiệu bị hủy và không chạy lại. Nay thẻ hiện ra là chạy lại | `NutLienHeNhanh.vue` |

Quy tắc từ đợt 9d: **thẻ nội dung** (chữ, ý, bài liên quan) dùng vạch chỉ thị; **thẻ có ảnh / biểu tượng lớn** dùng viền năng lượng; **thẻ dẫn sang trang khác** dùng `TheLienKet`. Mỗi loại thẻ một kiểu, không trộn hai hiệu ứng trên một thẻ.
