# Chỉ dẫn chung cho lượt chạy tự động (DEC-34, DEC-35)

Phiên điều phối viết file này ngày 23/11/2026. Mỗi subagent dựng hoặc soát đọc file này trước tiên.

## Bối cảnh

- Kho: `F:\DEV\DTS\website` (trước 29/11/2026 là `F:\DEV\DTS`, DEC-36), nhánh `web`. Dự án Nuxt đặt tại `05-website/web/`.
- Máy: Windows 11. Có Bash (Git Bash) và PowerShell. Node 22, npm 10. Python gọi bằng `py` (không phải `python`). Có Chrome tại `C:\Program Files\Google\Chrome\Application\chrome.exe` và Edge.
- Đọc trước: `00-so/TRANG-THAI.md`, `00-so/QUYET-DINH.md`, `05-website/DAC-TA-WEBSITE.md` (nguồn chuẩn), các phiếu bước trước trong `05-website/web/bao-cao/`.
- Chuẩn hình ảnh: `05-website/demo/v9/index.html` (khoảng 450 KB, một file, 11 trang chuyển bằng dấu `#`). Đừng đọc cả file vào ngữ cảnh: tìm bằng grep, hoặc mở bằng trình duyệt không giao diện để đo và chụp. Không phát triển tiếp từ mã demo; chỉ lấy số đo.
- Tài sản SVG: `05-website/tai-san/`. Câu chữ: `05-website/noi-dung/noi-dung-website.csv`. Logo: `01-goc/Logo_DTS.png` (không dùng `03-nhan-dien/logo/dts-logo.svg`).

## Luật

1. Không hỏi lại chủ dự án, không dùng công cụ hỏi lựa chọn. Gặp chỗ phải chọn thì chọn phương án hợp bản đặc tả nhất và ghi vào phiếu của bước.
2. Không commit, không đổi nhánh; phiên điều phối commit sau khi soát. Không đẩy mã lên mạng, không tạo tài khoản, không mua gì.
3. Không sửa `01-goc/`, `05-website/demo/`, `05-website/tai-san/`, `00-so/` (phiên điều phối cập nhật `00-so/TRANG-THAI.md`). Cần tài sản thì chép vào dự án.
4. Không bịa nội dung: dòng chờ nội dung thật giữ ngoặc vuông ở cả hai ngôn ngữ. Tiếng Anh do Claude soạn nháp, đánh dấu chờ duyệt.
5. Cài gói từ npm là được phép. Giữ phiên bản cố định trong `package-lock.json`.
6. Không thêm vật trang trí ngoài v9. Không màu ngả tím. Logo nguyên vẹn trên nền trắng. Không hiệu ứng phủ hay nghiêng vùng chữ trên nền trắng. Mọi chuyển động tắt khi giảm chuyển động.

## Bộ kiểm (lớp 1)

- Chạy bằng một lệnh trong `05-website/web/`: `npm run kiem`. Lệnh trả mã khác 0 khi có mục không đạt và in bảng tóm tắt từng mục.
- Kết quả, ảnh chụp ghi vào `05-website/web/bao-cao/kiem/` (ảnh chụp có thể nặng: chỉ giữ ảnh của lần chạy mới nhất).
- Bước sau chỉ thêm mục kiểm, không bỏ mục kiểm của bước trước. Mục nào chưa áp dụng được (ví dụ chưa có trang) thì báo "bỏ qua" kèm lý do, không báo "đạt".

## Phiếu của bước

File `05-website/web/bao-cao/buoc-N.md`, gồm:
- Phiếu mở phiên: mục tiêu, phạm vi, không làm, đầu ra, tiêu chí đạt kiểm được, câu hỏi (tự trả lời, ghi lựa chọn và lý do).
- Phiếu duyệt: đã làm gì, kết quả bộ kiểm (dán bảng tóm tắt), các quyết định đã tự chọn, lỗi còn lại, việc chủ dự án cần kiểm tay.
- Phần soát độc lập do phiên điều phối dán vào sau.
