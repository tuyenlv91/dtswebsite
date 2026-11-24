# Website DTS (Nuxt 4)

Website song ngữ Việt – Anh của DTS. Nguồn chuẩn: `05-website/DAC-TA-WEBSITE.md`; mẫu hình ảnh: bản demo v9.

## Cài

Cần Node 22 và npm 10. Bộ kiểm dùng Google Chrome đã cài trên máy (`C:\Program Files\Google\Chrome\Application\chrome.exe`; đặt biến `CHROME_PATH` nếu ở chỗ khác).

```
cd 05-website/web
npm ci
```

## Chạy thử khi sửa

```
npm run dev
```

Mở http://localhost:3000 (tiếng Việt) và http://localhost:3000/en (tiếng Anh).

## Dựng bản tĩnh

```
npm run generate     # dựng sẵn mọi trang công khai vào .output/public
npm run preview      # phục vụ bản dựng tại http://localhost:4173
```

Chưa có tên miền: thẻ hreflang và canonical tạm trỏ về `http://localhost:4173`. Khi có tên miền, dựng bằng `SITE_URL=https://<ten-mien> npm run generate`.

Bản tĩnh không có trang quản trị và không gửi được biểu mẫu Liên hệ (bấm gửi thì báo "không kết nối được máy chủ"). Bản chạy máy chủ (cách đưa lên thật, DAC-TA mục 3): trang công khai vẫn dựng sẵn, thêm trang quản trị `/_studio`:

```
npm run build        # đọc .env (xem .env.example)
npm run may-chu      # node .output/server/index.mjs, cổng 3000 (trả HTML/JS/CSS nén gzip/brotli dựng sẵn)
```

Biểu mẫu Liên hệ (bước 5) gửi thư về email công ty qua SMTP ở bản máy chủ; điền các biến `NUXT_LIEN_HE_*` trong `.env` (xem `.env.example` và `QUAN-TRI.md`, mục "Biểu mẫu liên hệ"). Chưa điền thì biểu mẫu báo "chưa gửi được" và máy chủ ghi nhật ký `[lien-he] CHƯA GỬI ĐƯỢC …`.

## Đưa lên máy chủ

Cách đưa lên máy chủ thật (Node chạy bằng systemd hoặc pm2, nginx, HTTPS, cập nhật sau khi sửa bằng Studio, SPF/DKIM cho thư): `TRIEN-KHAI.md` (bước 7, soạn sẵn, chưa chạy).

## Nội dung và trang quản trị

- Nội dung: file YAML/Markdown trong `content/`, mô hình (trường, kiểu) ở `mo-hinh-noi-dung.mjs`, bộ sưu tập ở `content.config.ts`. Mọi trường chữ có `vi` và `en`; cờ `en_da_duyet` cho biết bản tiếng Anh đã được duyệt chưa.
- Nhập lại từ bảng câu chữ `05-website/noi-dung/noi-dung-website.csv`: `npm run nhap-csv` (`-- --thu` để xem trước).
- Trang quản trị Nuxt Studio: `npm run dev` rồi bấm nút góc dưới bên trái (sửa file trên máy), hoặc `/_studio` trên bản máy chủ (đăng nhập GitHub). Hướng dẫn điền khóa: `QUAN-TRI.md`.

## Bộ kiểm

```
npm run kiem                 # dựng lại rồi kiểm toàn bộ
npm run kiem -- --khong-dung # dùng bản dựng có sẵn (nhanh hơn, khi chỉ sửa bộ kiểm); bỏ qua mục quy tắc mở rộng
npm run kiem -- --khong-dung --mo-rong # như trên nhưng vẫn chạy mục quy tắc mở rộng (dựng lại 3 lần)
```

Lệnh in bảng tóm tắt, ghi `bao-cao/kiem/ket-qua.md`, ảnh đặt cạnh v9 trong `bao-cao/kiem/anh/`, và trả mã khác 0 khi có mục trượt. Danh sách mục kiểm và ngưỡng: `kiem/cau-hinh.mjs`, chi tiết trong phiếu `bao-cao/buoc-1.md`, `bao-cao/buoc-2.md`. Từ bước 2 bộ kiểm dựng thêm bản máy chủ vào `.output-may-chu/` để thử `/_studio` (thêm khoảng 1 phút). Từ bước 3 có mục "Quy tắc mở rộng": chép tạm hạng mục giả `kiem/mau-thu/` vào `content/`, dựng, kiểm, xóa, dựng lại (thêm khoảng 2 phút). Từ bước 4 có năm mục trang chủ (khung so với v9, nội dung vi/en, độ nặng chuyển động, dừng chuyển động, Lighthouse trang chủ); mục 8.1 rê chuột lên từng dòng chữ ở 1440 và 390px nên lâu hơn. Từ bước 5 có bảy mục: khung năm trang so với v9, nội dung vi/en, biểu mẫu ở trình duyệt (bản tĩnh), biểu mẫu ở bản máy chủ (kiểm dữ liệu, chống thư rác, giới hạn tần suất), chưa cấu hình / gửi lỗi, gửi thật tới một máy SMTP giả chạy cục bộ (`smtp-server`, cổng 2526, không gửi ra mạng), quy tắc mở rộng thêm dự án / bài tin / tài liệu bằng file (`kiem/mau-thu/`). Từ bước 6 có mười mục: logo bản nhẹ (so điểm ảnh với logo gốc ở 1x/2x/3x), biểu tượng trang tạm, phông (chỉ nạp kiểu cần dùng, không nghiêng giả), bàn phím mọi trang, cấu trúc trang (landmark, tiêu đề, ảnh có mô tả, ngôn ngữ), phóng to 200%/400%, tăng tương phản, màu cưỡng bức, Firefox, WebKit và Edge (vòng sửa 1), Lighthouse mọi trang vi/en (trượt thì đo lại 3 phiên Chrome mới, lấy trung vị); các mục so khung với v9 chạy ở đủ năm bề rộng 390/768/1280/1440/1920; mục 8.1 chạy 4 luồng song song (`KIEM_SONG_SONG=1` để chạy tuần tự). Firefox và WebKit cài một lần bằng `npx playwright install firefox webkit`. Chạy riêng vài mục: `npm run kiem -- --khong-dung --chi=Logo,Phông` (mục khác ghi BỎ QUA). Nếu bộ kiểm bị ngắt giữa chừng, xóa tay `content/hang-muc/*/zz-*.md`, `content/du-an/zz-*`, `content/tin-tuc/zz-*`, `content/tai-lieu/zz-*`, `public/tai-lieu/zz-*` nếu còn.

## Sắp xếp thư mục

| Chỗ | Nội dung |
|---|---|
| `app/assets/css/token.css` | Bảng thông số giao diện: file duy nhất được chứa mã màu, phông, cỡ chữ |
| `app/assets/css/phong-chu.css` | Phông Be Vietnam Pro tự lưu (vietnamese + latin, đứng 400–700, nghiêng 400–500) |
| `app/components/` | Thanh menu, chân trang, dải kêu gọi, nút đổi ngôn ngữ, logo; bước 5: biểu mẫu liên hệ (`BieuMauLienHe`), thẻ dự án (`TheDuAn`), ô chờ ảnh (`OChoAnh`), thân bài Markdown (`ThanBai`); bước 4: đầu trang chủ (`DauTrangChu`: lưới hạt, quầng theo con trỏ, câu chủ đề chuyển sắc, hình ba tầng, dải bốn lĩnh vực), giải pháp tiêu biểu (`KhoiGiaiPhapTieuBieu`), thẻ tin (`TheTin`); bước 3: đầu trang con (`DauTrangCon`), khối sản phẩm, dòng dịch vụ, quy trình triển khai, sơ đồ giám sát điện năng, câu hỏi thường gặp, thẻ lĩnh vực + dải "Yêu cầu khác" (`LuoiTheLinhVuc`), hình SVG nhúng (`HinhSvg`) |
| `app/assets/hinh/` | Hình SVG sinh từ `05-website/tai-san/hinh/` bằng `npm run chuyen-svg` (SMIL → CSS, đổi id); `hinh-v9/`: hai hình nền lấy từ v9 |
| `app/assets/css/khoi.css`, `chuyen-dong-hinh.css` | Kiểu khối nội dung dùng chung; lớp chuyển động trong hình (fl, pl, gz, trc, flow) và hiện dần khi cuộn |
| `app/pages/` | Trang theo địa chỉ tiếng Việt; địa chỉ tiếng Anh khai báo trong `nuxt.config.ts` |
| `i18n/locales/` | Chuỗi giao diện `vi.json`, `en.json`: nhãn menu, tiêu đề trang, nhãn nút, trang lỗi (tiếng Anh là bản nháp chờ duyệt) |
| `content/` | Nội dung: lĩnh vực, hạng mục con, dự án, bài viết, tài liệu, trang đơn, thông tin chung (`cai-dat.yml`) |
| `mo-hinh-noi-dung.mjs`, `content.config.ts` | Mô hình nội dung (DAC-TA mục 5) và bộ sưu tập Nuxt Content |
| `scripts/nhap-csv.mjs` | Nhập bảng câu chữ CSV vào `content/`; chứa bảng xếp từng dòng CSV và bản nháp tiếng Anh |
| `QUAN-TRI.md`, `.env.example` | Hướng dẫn trang quản trị, thêm dự án / bài viết / tài liệu, cấu hình gửi thư của biểu mẫu, biến môi trường |
| `server/api/lien-he/`, `server/utils/lien-he.ts`, `shared/lien-he.ts` | Bước 5: đường xử lý biểu mẫu Liên hệ phía máy chủ (gửi SMTP, ô bẫy, phiếu có ký, giới hạn theo IP); quy tắc kiểm dữ liệu dùng chung trình duyệt – máy chủ |
| `public/` | Logo gốc, 11 biểu tượng lục giác (chép nguyên từ tai-san); bước 6: `logo/` bản hiển thị nhẹ của logo và `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` (biểu tượng trang TẠM, chờ duyệt), sinh bằng `npm run tao-logo` (`scripts/tao-logo-nhe.mjs`) |
| `kiem/` | Bộ kiểm lớp 1; `kiem/mau-thu/`: hạng mục giả cho mục kiểm quy tắc mở rộng (không chép vào content/) |
| `bao-cao/` | Phiếu từng bước và kết quả bộ kiểm; `bao-cao/anh-doi-chieu/`: ảnh v9 đặt cạnh bản mới cho báo cáo tổng (`npm run anh-doi-chieu`, cần bản dựng) |
