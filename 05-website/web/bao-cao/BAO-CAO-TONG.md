# Báo cáo tổng: lượt chạy tự động dựng website DTS (bước 1–6)

Phiên điều phối viết ngày 24/11/2026, sau khi xong bước 6. Lượt chạy theo DEC-34, DEC-35 và mục 12.1 của `05-website/DAC-TA-WEBSITE.md`. Chưa làm bước 7: chưa mua tên miền, chưa thuê máy chủ, chưa đưa lên mạng, chưa đẩy mã, chưa tạo tài khoản nào.

Mã nằm ở `05-website/web/`, nhánh git `web`. Mỗi bước có một commit:

| Commit | Bước |
|---|---|
| `e3d60bd` | Mốc hiện trạng trước lượt chạy (tạo trên `master`, trước khi tách nhánh) |
| `c60e5ab` | 1. Khung Nuxt, token, phông, menu, chân trang, đổi ngôn ngữ, bộ kiểm |
| `d975239` | 2. Mô hình nội dung, nhập CSV, trang quản trị Nuxt Studio |
| `81cd419` | 3. Trang lĩnh vực, hạng mục con, thành phần dùng lại |
| `7dc27d4` | 4. Trang chủ, chuyển động |
| `9d6ebab` | 5. Các trang còn lại, biểu mẫu liên hệ, chính sách bảo mật |
| (commit cuối) | 6. Tốc độ, trợ năng, trình duyệt, đối chiếu v9; báo cáo này |

Mỗi bước làm theo một vòng: một agent mới dựng, một agent khác soát độc lập, sửa tối đa hai vòng, phiên điều phối chạy lại toàn bộ bộ kiểm rồi mới commit.
- Phiếu từng bước: `bao-cao/buoc-1.md` … `buoc-6.md`.
- Phiếu soát: `bao-cao/buoc-N-soat-vong-M.md`.
- Luật chung cho các agent: `bao-cao/CHI-DAN-CHUNG.md`.

## 1. Làm được gì

**Các trang, đủ hai ngôn ngữ.** Tiếng Việt không có tiền tố, tiếng Anh ở `/en/...`, địa chỉ đúng mục 4 của đặc tả:
- Trang chủ.
- Giới thiệu.
- Giải pháp và sản phẩm.
- Bốn trang lĩnh vực: Phần mềm, Hệ thống nhúng, An toàn thông tin, Năng lượng.
- Khuôn trang hạng mục con.
- Dự án và trang chi tiết dự án.
- Tài liệu.
- Tin tức và trang bài viết.
- Liên hệ.
- Chính sách bảo mật.
- Trang không tìm thấy (404).

Tổng cộng 28 trang công khai được dựng sẵn, có `hreflang`, tiêu đề, mô tả và thẻ chia sẻ (og) riêng cho từng ngôn ngữ.

**Nội dung.**
- Câu chữ nhập từ `05-website/noi-dung/noi-dung-website.csv` bằng `npm run nhap-csv` vào `content/` (Nuxt Content, 14 bộ sưu tập).
- Bản tiếng Anh do Claude soạn nháp và mang cờ chờ duyệt.
- 50 dòng chờ nội dung thật giữ ngoặc vuông ở cả hai ngôn ngữ. Ban đầu là 49 dòng; bước 5 thêm 4 dòng cho trang chính sách bảo mật, trong đó 1 dòng là dòng chờ.
- Không bịa dự án, bài tin, tài liệu, số liệu hay văn bản pháp lý nào.
- Thêm hạng mục con, dự án, bài tin hay tài liệu PDF chỉ cần thêm file, không phải sửa mã. Bộ kiểm có mục thử đúng việc này.

**Trang quản trị Nuxt Studio.**
- Khi chạy `npm run dev`: sửa trực tiếp file trên máy, không cần đăng nhập.
- Trên bản máy chủ Node: vào `/_studio`, đăng nhập bằng GitHub OAuth. Khóa chưa điền; hướng dẫn điền ở `QUAN-TRI.md`.

**Biểu mẫu liên hệ.**
- Gửi bằng SMTP qua route máy chủ `POST /api/lien-he`, chỉ chạy được ở bản máy chủ Node.
- Chống thư rác ba lớp: ô bẫy; phiếu có chữ ký HMAC, mỗi phiếu chỉ dùng một lần và bị chặn nếu gửi trong 3 giây đầu; giới hạn số lần gửi theo IP, IPv6 gom theo /64.
- Kiểm dữ liệu bằng cùng một hàm ở trình duyệt và máy chủ.
- Báo kết quả rõ ràng bằng hai ngôn ngữ. Khi chưa cấu hình thì báo lỗi, không bao giờ giả vờ đã gửi.

**Hình và chuyển động.**
- Hình ba tầng, lưới hạt, quầng sáng theo con trỏ, vạch quét, chữ chuyển sắc, sơ đồ giám sát điện năng có đường chạy, đường đứt quãng ở khối Quy trình, hiện dần khi cuộn.
- Phần tử HTML chỉ chạy transform và opacity.
- Mọi chuyển động tắt khi máy đặt giảm chuyển động, dừng khi ra khỏi màn hình hoặc khi thẻ trình duyệt bị ẩn.

**Bộ kiểm `npm run kiem`.** Một lệnh chạy 54 mục, mất khoảng 33 phút:
- dựng và kiểm kiểu;
- so khung với v9 ở 390, 768, 1280, 1440 và 1920px;
- liên kết, bản dịch, soát token (màu, phông, cỡ chữ);
- mã băm logo;
- tương phản đo theo từng điểm ảnh, axe;
- bàn phím, phóng to 400%, tăng tương phản, màu cưỡng bức;
- chuyển động;
- Lighthouse;
- WebKit và Edge;
- biểu mẫu, gồm một máy SMTP giả chạy cục bộ;
- quy tắc mở rộng.

Mỗi mục kiểm mới đều được chứng minh bắt được lỗi: cố ý làm sai, thấy mục trượt, rồi hoàn lại. Nhật ký ở `bao-cao/kiem/chung-minh-bat-loi-*.txt`.

## 2. Điểm nổi bật

- **Khớp v9.** Ở cả năm bề rộng, các khối giống v9 về thứ tự, nền, cỡ chữ, màu, số cột và chiều cao (lệch 0–6px, phần lớn do phông thật). Màu chữ và màu nền của các nút chính được so với v9, sai số tối đa ±4/255.
- **Nhanh hơn v9 và nhẹ hơn nhiều.**
  - Mỗi trang tải 346–471 KiB. Trước bước 6 là khoảng 2,3 MB, vì logo gốc nặng 1,47 MB.
  - Lighthouse trên điện thoại giả lập: hiệu năng 91–100 ở cả 28 trang (lần chạy cuối; lần trước 93–100); trợ năng, thực hành tốt và SEO đều 100.
  - Chuyển động trang chủ: 60 khung/giây, không có tác vụ dài, kể cả khi CPU chậm 4 lần. Cùng phép đo đó v9 chỉ được khoảng 47 khung/giây.
- **Tương phản tốt hơn v9.** Bộ kiểm phát hiện vài chỗ chữ trên nền chuyển sắc của v9 không đạt 4,5:1, ví dụ tên phụ ở dải lĩnh vực khi quầng sáng nằm dưới chữ. Các chỗ này đã sửa, mọi chữ nay đạt 4,5:1.
- **Trợ năng vượt v9.**
  - Có liên kết "bỏ qua tới nội dung".
  - Menu điện thoại giữ focus bên trong và đóng bằng Esc.
  - Viền focus thấy rõ.
  - Mỗi trang một h1.
  - Dùng tốt khi phóng to 400%, ở chế độ tăng tương phản và chế độ màu cưỡng bức.
  - Biểu mẫu đọc được bằng trình đọc màn hình.
- **Logo nguyên vẹn.** File gốc giữ nguyên mã băm. Bản hiển thị chỉ là logo thu nhỏ (PNG và WebP không mất dữ liệu, bốn cỡ cho màn hình 1x/2x/3x). Bộ kiểm so từng điểm ảnh trên vùng có hình.
- **Biểu mẫu an toàn.** Các lỗi do soát độc lập tìm ra đều đã sửa, mỗi lỗi có ca kiểm riêng:
  - lách giới hạn qua header `X-Forwarded-For`;
  - gửi lên dữ liệu không giới hạn kích thước;
  - dùng lại phiếu;
  - mất focus sau khi gửi.

## 3. Hạn chế cần cải tiến

Đầy đủ 44 dòng, kèm trạng thái từng dòng, ở bảng "Lỗi còn lại — tổng hợp sáu bước" trong `bao-cao/buoc-6.md`. Dưới đây là các điểm chính.

**Chờ chủ dự án quyết hoặc cung cấp**
1. **Mã băm logo gốc.** `01-goc/Logo_DTS.png` không khớp `SHA256SUMS.txt`, vì file bị chèn thêm khối C2PA (caBX) sau khi ghi mã băm; phần hình không đổi. Cần chọn một trong hai: thay bằng file không có khối này, hoặc ghi lại mã băm. Website đang dùng bản sạch, mã băm khớp `SHA256SUMS.txt`.
2. **Bốn màu ngoài bảng màu mục 6.** Đây là màu v9 làm đậm thêm để chữ đạt 4,5:1:
   - `#B3261E` cho chữ báo lỗi biểu mẫu;
   - `#0F7A8C`, `#1373C4`, `#0D7A8F` cho dải màu của nút Liên hệ trên menu.

   Cả bốn đã ghi trong danh sách ngoại lệ của bộ kiểm, chưa ghi vào `QUYET-DINH.md` và mục 6 của đặc tả. Nếu duyệt thì ghi vào hai nơi đó.
3. **Biểu tượng trang (favicon) là bản tạm** thu nhỏ từ logo. Ở 16px chỉ còn thấy các sọc xanh. Cần duyệt hoặc cung cấp biểu tượng riêng.
4. **Nội dung thật**: dự án, bài tin, file PDF tài liệu, điện thoại, email, bản đồ, giá trị cốt lõi, văn bản chính sách bảo mật, hình "Kiểm toán năng lượng". Đồng thời duyệt bản tiếng Anh nháp.
5. **Những chỗ khác v9 có chủ ý**, cần chủ dự án nhìn:
   - khối dịch vụ ở trang Phần mềm nền trắng, v9 nền xám;
   - ghi chú dưới nút ở trang Phần mềm cách nút 44px (v9 là 14px) để bóng nút không phủ lên chữ;
   - trang Năng lượng có thêm khối Quy trình theo CSV;
   - biểu mẫu Liên hệ có thêm dòng "ô có dấu * là bắt buộc" và liên kết chính sách, nên khối này cao hơn v9 86px;
   - nút đổi ngôn ngữ VI | EN trên menu.
6. **L5**: khối sản phẩm chưa có hình đang dùng biểu tượng lục giác thay thế.
7. **Turnstile hoặc reCAPTCHA** cho biểu mẫu: có thêm hay không.

**Kỹ thuật**
8. **Nuxt Studio chưa thử đăng nhập GitHub thật** và chưa thử commit từ `/_studio`. Việc này cần OAuth App và kho GitHub.
   - Studio ghi lại cả file mỗi lần lưu. Sau khi đã sửa bằng Studio thì không chạy `nhap-csv` nữa (đã ghi trong `QUAN-TRI.md`).
   - Sửa trên website thật chỉ hiện ra sau khi dựng lại; quy trình kéo mã, dựng, khởi động lại thuộc bước 7.
9. **Biểu mẫu chỉ gửi được ở bản máy chủ Node.** Bản tĩnh báo "không kết nối được máy chủ".
   - Chưa thử với máy SMTP thật. Tên miền cần SPF/DKIM để thư không vào hộp thư rác.
   - Giới hạn tần suất và danh sách phiếu đã dùng chỉ lưu trong bộ nhớ của một tiến trình.
   - Phiếu bị tiêu cả khi thư chưa gửi được; bấm gửi lại trong vòng 3 giây sẽ gặp câu "gửi quá nhanh".
10. **LCP giả lập của Lighthouse nhảy giữa hai mức**, khoảng 0,8 s và khoảng 3 s, do bộ mô phỏng sinh ra; LCP đo thật luôn bằng FCP. Bộ kiểm đo 3 phiên Chrome mới rồi lấy trung vị.
    - Riêng trang Liên hệ, phần tử LCP là logo, đo được 3,2 s. Con số này vượt mục tiêu 2,5 s của Google; ngưỡng cho ảnh logo đặt ở 3,5 s.
    - Có thể giảm tiếp bằng cách bớt file phông tải ở màn hình đầu hoặc tách JS.
11. **Chữ trong hình SVG không đổi theo ngôn ngữ.** Ở `/en`, chữ Việt trong hình đã gắn `lang="vi"`. Muốn dịch thật thì phải tách chữ ra khỏi hình.
12. **Trang 404 bản tĩnh cần JavaScript để hiện.** 404 riêng cho từng ngôn ngữ phải cấu hình ở máy chủ (bước 7).
13. **Nuxt Content không kiểm kiểu dữ liệu khi dựng.** Bộ kiểm bù phần này; chưa thử xem Studio có chặn dữ liệu sai không.
14. **Bộ kiểm chạy khoảng 33 phút.** Có tùy chọn `--chi=` để chạy riêng vài mục.
15. **Firefox của Playwright không khởi động được trên máy này** (lỗi Windows side-by-side "mozglue"), nên mục Firefox ghi BỎ QUA.
    - WebKit chỉ gần giống Safari.
    - Safari thật, iPhone, Android và Firefox thật cần kiểm tay.

## 4. Ảnh đối chiếu với v9

Thư mục `bao-cao/anh-doi-chieu/` có 25 ảnh JPEG, tổng 7,5 MB. Mỗi ảnh chụp cả trang, đặt cạnh nhau: bên trái là v9 (nhãn nền tối), bên phải là bản mới (nhãn nền vàng). Ảnh chụp ở chế độ giảm chuyển động. Danh sách ảnh và khác biệt thấy được ở `bao-cao/anh-doi-chieu/README.md`. Tạo lại bằng `npm run anh-doi-chieu`, cần có bản dựng trước.

- Trang chủ ở 1440, 390, 768, 1280 và 1920px.
- Giới thiệu, Giải pháp, bốn trang lĩnh vực, Dự án, Tài liệu, Tin tức, Liên hệ: mỗi trang ở 1440 và 390px.

Phiên điều phối đã tự xem các ảnh này. Trang chủ 1440px và Liên hệ 390px khớp v9 về bố cục, màu và hình. Khác biệt duy nhất thấy bằng mắt là các điểm có chủ ý đã liệt kê ở mục 3.5.

![Trang chủ 1440px: v9 bên trái, bản mới bên phải](anh-doi-chieu/home-1440.jpg)

![Liên hệ 390px: v9 bên trái, bản mới bên phải](anh-doi-chieu/lien-he-390.jpg)

Ảnh mà bộ kiểm chụp ở từng lần chạy nằm trong `bao-cao/kiem/anh/`. Thư mục này bị xóa và chụp lại mỗi lần chạy `npm run kiem`.

## 5. Cách chạy thử

Chạy trong `05-website/web/`, cần Node 22. Mở PowerShell:

```powershell
cd F:\DEV\DTS\website\05-website\web
```

```powershell
npm install
```

**Xem nhanh khi đang sửa** (có Nuxt Studio sửa file trên máy: nút ở góc dưới bên trái):

```powershell
npm run dev
```

Mở địa chỉ mà lệnh in ra, thường là http://localhost:3000.

**Bản tĩnh, giống bản sẽ đưa lên** (biểu mẫu không gửi được ở bản này):

```powershell
npm run generate
```

```powershell
npm run preview
```

Mở http://localhost:4173.

**Bản máy chủ Node** (biểu mẫu gửi thư được, có `/_studio`): chép `.env.example` thành `.env`, điền khóa theo `QUAN-TRI.md`, rồi chạy:

```powershell
npm run build
```

```powershell
npm run may-chu
```

Mở http://localhost:3000.

**Bộ kiểm** (khoảng 33 phút; kết quả ở `bao-cao/kiem/ket-qua.md`):

```powershell
npm run kiem
```

Để chạy WebKit, cài một lần bằng `npx playwright install webkit`.

**Nhập lại câu chữ từ CSV** (đừng chạy sau khi đã sửa nội dung bằng Studio):

```powershell
npm run nhap-csv
```

## 6. Việc chủ dự án cần kiểm tay

1. **Cái đẹp.** Mở bản tĩnh đặt cạnh v9 và các ảnh trong `bao-cao/anh-doi-chieu/`. Xem kỹ trang chủ, một trang lĩnh vực và trang Liên hệ, cùng các khác biệt có chủ ý ở mục 3.5.
2. **Phông Be Vietnam Pro trên trình duyệt thật.** Xem dấu tiếng Việt, chữ nghiêng (nay là kiểu nghiêng thật) và logo trên màn hình thường và màn hình nét cao.
3. **Trình duyệt và thiết bị**: Safari máy tính, Safari iPhone, Chrome Android, Firefox, Edge. Thử menu, đổi ngôn ngữ, biểu mẫu, chuyển động, và điện thoại đời thấp có bị giật không.
4. **Bàn phím và trình đọc màn hình** (NVDA hoặc VoiceOver) ở trang chủ, một trang lĩnh vực và trang Liên hệ. Trên Windows thử thêm chủ đề tương phản cao và phóng to 200–400%.
5. **Duyệt các mục chờ quyết ở mục 3**: mã băm logo, bốn màu ngoại lệ, favicon, Turnstile, bản tiếng Anh nháp, chỗ khác v9.
6. **Chuẩn bị cho bước 7**:
   - kho GitHub và OAuth App cho Studio;
   - tài khoản SMTP và email nhận thư;
   - tên miền, kèm SPF/DKIM;
   - máy chủ Node (nginx đứng trước, theo mục "Chạy sau nginx" trong `QUAN-TRI.md`).
7. **Gửi thử biểu mẫu thật** sau khi đã điền SMTP: thư có tới không, có vào hộp thư rác không.
8. **Đăng nhập `/_studio` bằng GitHub.** Thêm một hạng mục con, một bài tin, một dự án. Kiểm tra commit có lên kho, và trang có hiện sau khi dựng lại không (mục 11 của đặc tả).
9. **Cổng 3**: đối chiếu với v9 trong phiên trò chuyện của Project DTS_Brand, mang theo ảnh trong `bao-cao/anh-doi-chieu/` (xem mục "Chuẩn bị Cổng 3" trong `buoc-4.md`).

## 7. Các quyết định phiên điều phối tự chọn

Các quyết định này được ghi để chủ dự án xem lại. Quyết định nhỏ hơn của từng bước nằm trong phiếu bước đó.
- **Không mở vòng soát 2 ở bước 4, 5 và 6.** Mọi chỗ sửa của vòng 1 đều có mục kiểm riêng, đã chứng minh mục đó trượt khi cố ý làm sai, và bộ kiểm đầy đủ chạy lại đạt. Bước 1 và bước 3 có vòng soát 2.
- **Giữ bốn màu ngoại lệ** thay vì đổi màu nút của bước 1. Lý do: dùng đúng màu v9 thì chữ trắng không đạt 4,5:1.
- **Dùng logo bản sạch** (khớp `SHA256SUMS.txt`) thay vì file trong `01-goc/` đang chứa khối C2PA. Không sửa gì trong `01-goc/`.
- **Biểu mẫu chạy ở bản máy chủ Node**, cùng chỗ với Studio (mục 3 của đặc tả). Bản tĩnh báo rõ là không gửi được.
- **Ngưỡng Lighthouse đặt sau lần đo đầu** (mục 11):
  - hiệu năng ≥ 90; trợ năng, thực hành tốt, SEO đều 100;
  - LCP ≤ 2,5 s khi phần tử LCP là chữ, ≤ 3,5 s khi là ảnh logo;
  - tổng tải ≤ 600 KiB.
