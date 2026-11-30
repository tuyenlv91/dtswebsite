# Điều phối lượt chạy tự động Phase 2 (bước 2–8)

Phiên điều phối viết file này ngày 30/11/2026, theo đề nghị của chủ dự án: "có điều phối viên giám sát và hướng dẫn thực hiện;
đã chốt thiết kế thì thực hiện tự động toàn bộ quá trình". Cách làm giống lượt chạy tự động Phase 1 (DEC-33, DEC-34;
`05-website/DAC-TA-WEBSITE.md` mục 12.1; `bao-cao/CHI-DAN-CHUNG.md`).

Mỗi subagent dựng hoặc soát đọc file này trước tiên.

## Vai trò

| Vai | Ai | Việc |
|---|---|---|
| Điều phối viên | Phiên Claude Code chính | Giao việc từng bước, đọc phiếu, soát kết quả bằng mắt (trình duyệt), chạy bộ kiểm, commit, cập nhật `00-so/TRANG-THAI.md`, quyết chỗ phải chọn |
| Người dựng | Mỗi bước một subagent mới | Làm đúng một bước của `05-website/KE-HOACH-PHASE-2.md`, viết phiếu `bao-cao/phase-2/buoc-N.md` |
| Người soát | Mỗi bước một subagent khác, chưa thấy quá trình dựng | Đối chiếu bản quyết định, bản kế hoạch và phần mã thay đổi; liệt kê chỗ lệch có bằng chứng. Tối đa hai vòng sửa |
| Chủ dự án | Người | Kiểm tay cái đẹp, nội dung; duyệt hình mới; duyệt nội dung nháp; quyết đưa lên chạy thật (mục 17, không nằm trong lượt này) |

## Nguồn chuẩn (theo thứ tự ưu tiên)

1. `05-website/DTS-QUYET-DINH-PHASE-2.md` (bản quyết định; đọc Nhật ký thay đổi trước). Mục [ĐÃ CHỐT] làm đúng; [CÒN MỞ] chỉ dựng khung.
2. `05-website/KE-HOACH-PHASE-2.md` (bản kế hoạch đã sửa theo mục 18): các bước, địa chỉ, chuyển hướng, chỗ vênh.
3. `00-so/QUYET-DINH.md`, `00-so/TRANG-THAI.md`; phiếu bước trước trong `bao-cao/phase-2/`.
4. `05-website/DAC-TA-WEBSITE.md` và mã Phase 1: chỉ phần chưa bị Phase 2 thay.

## Các điểm đã chốt dùng trong lượt này

- Bản kế hoạch đã sửa được coi là duyệt (chủ dự án cho chạy tự động 30/11). Cột mã tiếng Anh ở mục 2.1 của bản kế hoạch dùng như đề xuất;
  đổi được trước khi chạy thật mà không cần chuyển hướng.
- Bốn hình lĩnh vực Phase 2 đã duyệt (`app/assets/hinh-duyet/p2-*`): được chép sang `app/assets/hinh/` và dùng ở trang thật.
- Thẻ lĩnh vực dùng `TheLinhVuc` với `phase2`: hiệu ứng "Bừng sáng", không viền năng lượng; máy có chuột chạy liên tục,
  điện thoại chạy một chu kỳ khi cuộn tới. Quy tắc "thẻ khác lùi lại" chuyển vào lưới thẻ.
- Hình và chuyển động mới khác (bước 6) chỉ bày trên Bảng duyệt hình; **không** đưa vào trang thật cho tới khi chủ dự án duyệt.
- Mốc ảnh chụp mới cho bộ kiểm (bước 7) cần chủ dự án duyệt giao diện: trong lượt này các mục so ảnh với v9 để "tạm bỏ qua" có lý do,
  chụp sẵn bộ ảnh ứng viên làm mốc, ghi vào việc chủ dự án cần làm.

## Luật cho mọi subagent

1. Không hỏi lại chủ dự án, không dùng công cụ hỏi lựa chọn. Gặp chỗ phải chọn: chọn phương án hợp bản quyết định nhất, ghi vào phiếu.
2. Không commit, không đổi nhánh (nhánh `phase-2`). Không đẩy mã lên mạng, không tạo tài khoản, không mua gì.
   Không tắt, không khởi động lại bản thử dev.dts-tech.vn (tiến trình ở cổng 3000 của chủ dự án).
3. Không sửa `01-goc/`, `05-website/demo/`, `05-website/tai-san/`, `00-so/`, `05-website/DTS-QUYET-DINH-PHASE-2.md`.
   Không sửa bảng CSV (đóng băng). Sửa nội dung thẳng trong `05-website/web/content/`.
4. Không bịa: số liệu, khách hàng, đối tác, chứng chỉ, nhân sự, thời hạn bảo hành, thông số sản phẩm, điều luật đều giữ ngoặc vuông
   `[cần bổ sung …]`. Dữ liệu mẫu để bày khối mang nhãn "MẪU" trên từng thẻ và trạng thái `nhap`.
5. Quy tắc viết: mục 1.3, 1.4 của bản quyết định (gọi khách là "doanh nghiệp"; không "đầu mối", "hàng đầu", "toàn diện",
   "thiết kế thiết bị"; "màn hình giám sát" cho phần mềm; không nói chi phí, giá, báo giá, dự toán, miễn phí; không viết DTS
   trực tiếp kiểm toán năng lượng; tiêu chuẩn dẫn bằng "áp dụng", "thiết kế theo"; giao thức dẫn bằng "thiết kế và tích hợp hệ thống
   sử dụng…", "kết nối qua"; "hỗ trợ" + giao thức chỉ trong bảng thông số sản phẩm). Không dùng chữ "tư vấn" (DEC-13).
6. Phong cách hình ảnh giữ như Phase 1 (PHASE-2-TOM-TAT.md mục B): token màu, phông Be Vietnam Pro, không màu ngả tím,
   không vật trang trí thừa, không hiệu ứng phủ hay nghiêng vùng chữ nền trắng, mọi chuyển động tắt khi giảm chuyển động
   và dừng khi ra khỏi màn hình.
7. Tiếng Anh: tiêu đề, menu, nhãn giao diện soạn nháp; nội dung dài để ngoặc vuông `[English draft pending Vietnamese approval]`
   cho tới khi tiếng Việt được duyệt (mục 7 điểm 8). Mọi trang có đủ hai địa chỉ.
8. Bộ kiểm: không chạy cả bộ `npm run kiem` (khoảng 33 phút) trừ khi phiếu giao việc yêu cầu; chạy mục liên quan hoặc
   `npm run build` / `npm run generate` để chắc dựng được. Bước sau chỉ thêm mục kiểm, không bỏ; mục tạm bỏ qua phải ghi lý do.
   Dựng thử vào thư mục riêng (`DTS_THU_MUC_RA=<thư mục tạm>`), không ghi đè `.output/` đang phục vụ bản thử.
9. Máy: Windows 11, Git Bash và PowerShell, Node 22, Python gọi bằng `py`. Máy chủ phát triển của điều phối viên có thể đang chạy ở
   cổng 3100 (`npm run dev -- --port 3100`); dùng được để xem, không tắt.

## Phiếu của bước

`bao-cao/phase-2/buoc-N.md`: phiếu mở (mục tiêu, phạm vi, không làm, tiêu chí đạt kiểm được), phiếu duyệt (đã làm, kết quả kiểm,
quyết định tự chọn kèm lý do, lỗi còn lại, việc chủ dự án cần kiểm tay). Điều phối viên dán phần soát độc lập vào sau.

## Điểm dừng

Lượt chạy dừng và báo chủ dự án khi: bộ kiểm không đạt sau hai vòng sửa **và** lỗi làm bước sau không dựng được; hoặc cần quyết định
mà bản quyết định không trả lời được và chọn sai sẽ phải làm lại nhiều. Ngoài ra chạy liền bước 2–8, cuối cùng viết
`bao-cao/phase-2/BAO-CAO-PHASE-2.md` (làm được gì, hạn chế, việc chủ dự án cần kiểm tay và duyệt, cách xem trên bản thử).

## Tiến độ

Xem dòng "Tiến độ Phase 2" trong `00-so/TRANG-THAI.md`. Nếu lượt chạy đứt giữa chừng: mở lại Claude Code tại `F:\DEV\DTS\website`,
gõ "tiếp tục lượt chạy Phase 2"; phiên mới đọc file này và dòng tiến độ rồi làm tiếp từ bước dang dở.
