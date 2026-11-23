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

## Bộ kiểm

```
npm run kiem                 # dựng lại rồi kiểm toàn bộ
npm run kiem -- --khong-dung # dùng bản dựng có sẵn (nhanh hơn, khi chỉ sửa bộ kiểm)
```

Lệnh in bảng tóm tắt, ghi `bao-cao/kiem/ket-qua.md`, ảnh đặt cạnh v9 trong `bao-cao/kiem/anh/`, và trả mã khác 0 khi có mục trượt. Danh sách mục kiểm và ngưỡng: `kiem/cau-hinh.mjs`, chi tiết trong phiếu `bao-cao/buoc-1.md`.

## Sắp xếp thư mục

| Chỗ | Nội dung |
|---|---|
| `app/assets/css/token.css` | Bảng thông số giao diện: file duy nhất được chứa mã màu, phông, cỡ chữ |
| `app/assets/css/phong-chu.css` | Phông Be Vietnam Pro tự lưu (vietnamese + latin, 400–700) |
| `app/components/` | Thanh menu, chân trang, dải kêu gọi, nút đổi ngôn ngữ, logo, đầu trang tạm |
| `app/pages/` | Trang theo địa chỉ tiếng Việt; địa chỉ tiếng Anh khai báo trong `nuxt.config.ts` |
| `i18n/locales/` | Câu chữ giao diện `vi.json`, `en.json` (tiếng Anh là bản nháp chờ duyệt) |
| `public/` | Logo gốc, biểu tượng lục giác |
| `kiem/` | Bộ kiểm lớp 1 |
| `bao-cao/` | Phiếu từng bước và kết quả bộ kiểm |
