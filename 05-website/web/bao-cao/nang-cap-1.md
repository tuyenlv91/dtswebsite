# Nâng cấp 1 (24/11/2026)

Phiên Claude Code tách từ phiên điều phối, nhánh `web`, sau lượt chạy tự động bước 1–6 (commit `fe77d50`). Năm mục theo thứ tự giao việc. Không đẩy mã lên mạng, không tạo tài khoản, không mua gì; không sửa `01-goc/`, `05-website/demo/`, `05-website/tai-san/`; không bịa nội dung.

| Mục | Kết quả | Commit |
|---|---|---|
| 1. Mục kiểm console sạch trên 28 trang, giữ `debug: false` | Xong | `8993bff` (chung với mục 2) |
| 2. Vì sao `nuxt.options.debug` bị bật | Xong: Lighthouse trong tiến trình bộ kiểm ghi `process.env.DEBUG`; đã sửa ở gốc | `8993bff` |
| 3. Logo vector từ `Logo_DTS.ai` | **Không làm được**: file `.ai` hỏng dữ liệu nhị phân, không khôi phục được. Giữ bản PNG, giữ favicon tạm | `e1a9807` (chỉ báo cáo, script kiểm) |
| 4. Biểu mẫu: lưu trạng thái ra đĩa, sửa lỗi tiêu phiếu | Xong (SQLite `node:sqlite`) | `3bab8fd` |
| 5. `TRIEN-KHAI.md` cho bước 7 | Xong (soạn, chưa chạy gì) | commit cuối của lượt |

Bộ kiểm (`npm run kiem` đầy đủ, chạy nền): sau mục 1–2: 55 mục, 54 đạt, Firefox bỏ qua (như bước 6: không khởi động được trên máy này). Sau mục 4: 56 mục, 55 đạt, Firefox bỏ qua. Mục 3 và 5 chỉ thêm tài liệu, không đổi mã, nên dùng kết quả của lần chạy ngay trước. Bảng chi tiết: `bao-cao/kiem/ket-qua.md`.

## Mục 1. Console sạch trên 28 trang bản tĩnh

**Đã làm.** Mục kiểm mới `Console sạch trên 28 trang bản tĩnh (không log, cảnh báo, lỗi)` (`kiem/kiem-nang-cap-1.mjs`, hàm `kiemConsoleSach`): mở từng trang trong `MOI_TRANG` (14 cặp vi/en = 28 trang) bằng Chrome 1440 px, chờ mạng rảnh, cuộn từng đoạn tới cuối trang (để các liên kết ở thân và chân trang vào màn hình — chỗ `NuxtLink` gọi `link:prefetch` — và chạy các chuyển động hiện dần khi cuộn), cuộn về đầu, chờ thêm. Mọi dòng console (`log`, `info`, `debug`, `warning`, `error`, `startGroupCollapsed`…) và lỗi script chưa bắt (`pageerror`) đều làm trượt.

Mục này chạy **cuối cùng** trong `npm run kiem`, trên bản tĩnh còn lại trong `.output/public` sau khi các mục "Quy tắc mở rộng" dựng lại — tức bản người dùng sẽ nhận — chứ không trên bản dựng đầu lượt. Lý do ở mục 2: bản dựng đầu lượt sạch, chỉ các bản dựng sau Lighthouse mới bị bật gỡ lỗi.

`nuxt.config.ts` giữ `debug: false` (thay đổi chưa commit lúc nhận việc), kèm chú thích.

**Chứng minh mục kiểm bắt được lỗi.** Bỏ dòng `debug: false`, dựng bản tĩnh với `DEBUG='-LH:*, LH:*:error'` (đúng chuỗi Lighthouse để lại, mục 2), chạy `node kiem/chay-kiem.mjs --khong-dung --chi=Console`:

```
Console sạch trên 28 trang bản tĩnh (không log, cảnh báo, lỗi)   TRƯỢT   24.7 s
  · 28 trang (Chrome 1440px, cuộn hết trang): 3560 dòng console / lỗi script
  ✗ /en/about: 119 dòng console — startGroupCollapsed: i18n:beforeLocaleSwitch | log: [nuxt-app] i18n:beforeLocaleSwitch: 0.33 ms [Object] | endGroup: console.groupEnd | …
  ✗ /gioi-thieu: 116 dòng console — …
  ✗ /: 172 dòng console — …
```

Lệnh trả mã 1. Bản ghi đầy đủ: `bao-cao/nang-cap-1/chung-minh-muc-console-truot.txt`. Hoàn lại `debug: false` (đã kiểm: dòng còn đúng một lần trong file), dựng lại với cùng biến `DEBUG`: mục kiểm ĐẠT, 0 dòng. Như vậy `debug: false` một mình đủ chặn, dù môi trường dựng có `DEBUG`.

Ghi chú khi đo: bỏ `debug: false` mà dựng trong môi trường sạch (không có `DEBUG`) thì bản dựng vẫn sạch (đã thử bằng Bash và bằng PowerShell + `npm.cmd run generate`): đó là manh mối dẫn tới mục 2.

## Mục 2. Vì sao `nuxt.options.debug` bị bật

**Nguyên nhân.** Không phải biến môi trường của máy hay của phiên: `DEBUG` không đặt ở Bash, PowerShell, biến người dùng hay biến máy, không có `.env`. Chính **bộ kiểm** đặt nó, giữa lượt chạy:

1. `@nuxt/schema` (Nuxt 4.6.4) lấy mặc định của `debug` từ `std-env`: `debug: { $resolve: (val) => { val ?? (val = isDebug) … } }`, mà `std-env` 4.3.0 định nghĩa `isDebug = !!process.env.DEBUG`. Biến `DEBUG` có giá trị gì (kể cả `-LH:*`, nghĩa là "tắt") cũng bật toàn bộ chế độ gỡ lỗi: `hooks.client` (log `[nuxt-app] link:prefetch`, `i18n:beforeLocaleSwitch`… ở trình duyệt), `nitro` (log `[nitro-runtime] request` ở máy chủ — lỗi T12 của bước 5 cùng gốc), `hydration`…
2. Bộ kiểm chạy Lighthouse **trong cùng tiến trình** (`kiem/kiem-lighthouse.mjs`, `lighthouse-do.mjs`, `kiem-buoc-6.mjs`, đều truyền `logLevel: 'error'`). Lighthouse gọi `lighthouse-logger.setLevel('error')` → `debug.enable('-LH:*, LH:*:error')`, và gói `debug` (`node_modules/debug/src/node.js`, hàm `save`) ghi thẳng chuỗi đó vào `process.env.DEBUG`. Thử lại riêng:
   ```
   node --input-type=module -e "import log from 'lighthouse-logger'; log.setLevel('error'); console.log(process.env.DEBUG)"
   → -LH:*, LH:*:error
   ```
3. Các bước dựng con chạy **sau** Lighthouse thừa hưởng `process.env` của bộ kiểm (`spawnSync(..., { env: { ...process.env, ... } })`): bản máy chủ của mục Studio (`nuxt build`), rồi hai mục "Quy tắc mở rộng" (`kiem-linh-vuc.mjs`, `kiem-buoc-5.mjs`) dựng lại bản tĩnh ba và hai lần — lần dựng cuối "trả về như cũ" để lại trong `.output/public` một bản có gỡ lỗi. Bản dựng đầu lượt (trước Lighthouse) thì sạch, nên các mục kiểm trình duyệt chạy trên nó không thấy gì.

**Đã sửa ở gốc**, ngoài `debug: false`: `kiem/chay-kiem.mjs` nhớ `process.env.DEBUG` lúc khởi động và trả lại giá trị đó sau mỗi mục kiểm (`traDebug()` trong `finally` của `chayMuc`), nên Lighthouse không làm bẩn môi trường của mục sau. `TRIEN-KHAI.md` dặn không đặt `DEBUG` trên máy chủ và script cập nhật dựng bằng `env -u DEBUG`.

## Mục 3. Logo vector từ `01-goc/Logo_DTS.ai`

**Không làm được; giữ bản PNG, giữ favicon tạm của bước 6.**

`01-goc/Logo_DTS.ai` (2 064 844 byte, Illustrator 24, lưu dạng PDF 1.5 kèm dữ liệu riêng) đã hỏng toàn bộ phần nhị phân: mọi byte không phải ký tự UTF-8 hợp lệ đã bị thay bằng chuỗi `EF BF BD` (ký tự thay thế U+FFFD) — dấu hiệu file từng bị đọc như văn bản rồi ghi lại. Có 453 707 chuỗi như vậy. Mã SHA-256 của file vẫn khớp `01-goc/SHA256SUMS.txt`, tức file đã hỏng từ trước khi ghi mã (không phải do lượt chạy này). Kiểm bằng PyMuPDF (chỉ đọc), script `bao-cao/nang-cap-1/kiem-file-ai.py`, kết quả `bao-cao/nang-cap-1/kiem-file-ai.txt`:

- Trang có `ArtBox` (110,3 202,0 1118,3 692,5 điểm) nhưng 0 hình vẽ đọc được, 0 ảnh: luồng nội dung trang (luồng 34, FlateDecode 513 byte) có 121 chuỗi `EF BF BD`, giải nén lỗi.
- Cả bốn luồng FlateDecode nhị phân (nội dung trang, hai phông nhúng, hồ sơ màu) giải nén lỗi; 11 luồng dữ liệu riêng Illustrator (`%AI24_ZStandard_Data`, khoảng 1,2 MB) cũng đầy `EF BF BD`.
- Mỗi byte bị thay mang theo 7–8 bit thông tin đã mất; nhiều byte khác nhau thành cùng một chuỗi, nên không có cách đảo ngược.
- Phần văn bản còn đọc được cho biết: logo dùng chữ thật (không phải đường nét) với phông Times New Roman Bold (chữ D, S, T) và Times New Roman Italic, nhúng một phần. Dựng lại bằng tay từ thông tin này không bảo đảm khớp điểm ảnh với `Logo_DTS.png`, nên không làm (yêu cầu: không khớp thì giữ PNG).

Hệ quả: menu và chân trang vẫn dùng logo bản nhẹ thu nhỏ từ PNG gốc (bước 6); LCP 3,2 s ở `/lien-he` chưa giảm theo hướng này; favicon tạm của bước 6 giữ nguyên. **Việc cho chủ dự án:** xin lại người thiết kế (file ghi tác giả "Tran Dai") bản `.ai` hoặc `.svg`/`.pdf` xuất từ Illustrator với chữ đã chuyển thành đường nét (Create Outlines), gửi dưới dạng tệp nén `.zip` hoặc qua ổ đĩa chung — không dán, không gửi qua kênh chuyển văn bản. Có file lành thì làm lại mục này (so điểm ảnh bằng mục kiểm "Logo bản nhẹ" sẵn có).

## Mục 4. Biểu mẫu: lưu trạng thái ra đĩa, sửa lỗi tiêu phiếu

**Đã làm.**

- `server/utils/lien-he.ts`: giới hạn số lần gửi theo IP (`ghiLanGui`) và danh sách phiếu đã dùng (`dungPhieu`) chuyển từ `Map` trong bộ nhớ sang một file SQLite qua `node:sqlite` có sẵn trong Node 22 (cùng cách Nuxt Content đang dùng, không thêm gói, không cần biên dịch). Hai bảng `lan_gui (ip, luc)` và `phieu_da_dung (phieu, het_han)`, có chỉ mục; dòng hết hạn xóa ngay ở lần gọi sau; giữ trần như trước (100 000 lần gửi, 20 000 phiếu). WAL + `busy_timeout` 3 s. File mở khi có yêu cầu biểu mẫu đầu tiên (máy chủ không nhận biểu mẫu thì không tạo file). Không mở / không ghi được file: nhật ký ghi `[lien-he] … LỖI LƯU TRẠNG THÁI: …`, tạm giữ trong bộ nhớ, biểu mẫu vẫn chạy (không chặn khách vì lỗi đĩa; ô bẫy, phiếu, thời gian điền vẫn hiệu lực).
- Biến mới `NUXT_LIEN_HE_TEP_LUU` (`runtimeConfig.lienHe.tepLuu`, `.env.example`, `QUAN-TRI.md`). Trống: `.data/lien-he.sqlite` tính từ thư mục chạy (`.data` đã có trong `.gitignore`). Máy chủ thật: `/var/lib/dts-web/lien-he.sqlite` (`TRIEN-KHAI.md`).
- **Lỗi tiêu phiếu khi thư chưa gửi được** (`server/api/lien-he/index.post.ts`): trước đây phiếu được ghi "đã dùng" (bước 4b) trước khi kiểm cấu hình gửi thư và trước khi gửi, nên khi máy chủ trả 503 (chưa cấu hình) hay 502 (lỗi SMTP), bấm gửi lại bị báo "biểu mẫu hết hạn, tải lại trang". Nay: kiểm cấu hình trước (503 không đụng tới phiếu) → giữ phiếu ngay trước khi gửi (hai yêu cầu cùng phiếu đến cùng lúc chỉ một cái gửi, nhờ `INSERT OR IGNORE` trên khóa chính) → gửi lỗi thì `traPhieu()` trả phiếu lại.
- Không lưu khóa ký tự tạo ra đĩa: mục kiểm M6 của bước 5 đòi khóa mặc định đổi mỗi lần khởi động. Vì vậy danh sách phiếu đã dùng còn sau khởi động lại chỉ có tác dụng khi đặt `NUXT_LIEN_HE_BI_MAT`; `TRIEN-KHAI.md` dặn đặt biến này trên máy chủ thật.
- Bộ kiểm: `kiem/kiem-buoc-5.mjs` cho mỗi lần khởi động máy chủ một file trạng thái mới trong thư mục tạm (`tepLuuMoi()`), để lần chạy trước hay máy chủ khác không lẫn vào các mục cũ (ví dụ mục giới hạn 3 lần / 10 phút).

**Mục kiểm mới** `Biểu mẫu liên hệ: giới hạn tần suất, phiếu đã dùng còn sau khởi động lại; phiếu không mất khi chưa gửi được` (`kiem/kiem-nang-cap-1.mjs`, `kiemLuuTrangThaiBieuMau`): bản máy chủ, khóa ký cố định, giới hạn 2 lần / 10 phút, `TIN_PROXY` bật để giả IP bằng `X-Forwarded-For`, máy SMTP giả cục bộ.

| Bước | Máy chủ | Mong đợi |
|---|---|---|
| A | file F, SMTP tới cổng đóng | phiếu P gửi hai lần: 502 cả hai (không `het-han`); lần 3 cùng IP: 429; file F có trên đĩa |
| D | file khác F2, chưa cấu hình gửi thư | cùng IP không bị chặn (trạng thái nằm trong file); phiếu Q gửi hai lần: 503 cả hai |
| B | khởi động lại với F, SMTP giả | IP của A vẫn 429; IP khác gửi P: 200, đúng 1 thư |
| C | khởi động lại lần nữa với F | P (đã gửi được ở B): 400 `het-han`, 0 thư; Q (chỉ gặp 503): 200, 1 thư |

**Chứng minh mục kiểm bắt được lỗi.** Dựng bản máy chủ bằng mã biểu mẫu của commit trước (`git show HEAD:…` chép tạm đè `server/utils/lien-he.ts`, `server/api/lien-he/index.post.ts`), chạy riêng mục mới: TRƯỢT 7 lỗi, mã ra 1 (`bao-cao/nang-cap-1/chung-minh-muc-bieu-mau-truot.txt`):

```
✗ A, gửi lại cùng phiếu sau lỗi gửi thư: 400 {"ok":false,"ma":"het-han"} (mong đợi 502 loi-gui: phiếu không bị tiêu khi thư chưa gửi được)
✗ không thấy file trạng thái …\dts-kiem-lien-he-….sqlite sau khi máy chủ nhận yêu cầu
✗ D, gửi lại cùng phiếu khi chưa cấu hình: 400 {"ok":false,"ma":"het-han"} (mong đợi 503 chua-cau-hinh: phiếu không bị tiêu)
✗ B (khởi động lại, cùng file), IP 1: 200 {"ok":true} (mong đợi 429 qua-nhieu: giới hạn tần suất phải còn sau khởi động lại)
✗ B, IP 2 gửi phiếu P (đã gửi lỗi ở A): 400 {"ok":false,"ma":"het-han"}, 0 thư (mong đợi 200 ok, 1 thư)
✗ C (khởi động lại), dùng lại phiếu P đã gửi được ở B: 200 {"ok":true}, 1 thư (mong đợi 400 het-han, 0 thư: …)
✗ C, phiếu Q (chỉ gặp 503 ở D): 200 {"ok":true}, 2 thư (mong đợi 200 ok, 1 thư)
```

Chép lại mã mới, dựng lại: mục mới và bốn mục biểu mẫu cũ đều ĐẠT.

## Mục 5. `TRIEN-KHAI.md`

**Đã soạn, chưa chạy gì** (chưa có tên miền, máy chủ, kho GitHub). Nội dung: chuẩn bị máy chủ Ubuntu/Debian với Node 22 và người dùng riêng `dts-web`; lấy mã bằng Deploy key chỉ đọc, `.env` cho máy thật (`HOST=127.0.0.1`, `TIN_PROXY`, `TEP_LUU` ngoài thư mục bản dựng, `BI_MAT` cố định, không đặt `DEBUG`); dựng bản máy chủ vào thư mục mới mỗi lần (`DTS_THU_MUC_RA`) và trỏ liên kết `hien-tai`; chạy một tiến trình bằng systemd (có giới hạn quyền) hoặc pm2 (chế độ fork); nginx với HTTPS Let's Encrypt, chuyển `http`/`www`, gzip cho phần sinh động (Node tự trả `.br`/`.gz` dựng sẵn), ghi đè `X-Forwarded-For` bằng `$remote_addr`, giữ lâu `/_nuxt/`, chặn thân lớn ở `/api/lien-he`, dự phòng khi Node không trả lời (trả file dựng sẵn, 404 theo ngôn ngữ bằng `map`); script `cap-nhat.sh` kéo mã → dựng → khởi động lại → thử → tự trỏ lại bản cũ nếu lỗi, chạy định kỳ 5 phút bằng cron (webhook để sau); SPF, DKIM, DMARC cho tên miền gửi thư; lệnh kiểm sau khi đưa lên; chuyển về máy chủ công ty.

Đã thử trên máy dựng những điều tài liệu dựa vào: bản máy chủ chạy bằng `node --env-file=<file> .output-may-chu/server/index.mjs` nghe đúng `HOST=127.0.0.1`, `PORT` trong file; trả `Content-Encoding: br`; địa chỉ không có trang trả **404 với trang đúng ngôn ngữ** (`/khong-co-trang-nay`, `/giai-phap/khong-co` → `lang="vi-VN"`, "Không tìm thấy trang – DTS"; `/en/no-such-page`, `/en/solutions/phan-mem/khong-co` → `lang="en"`, "Page not found – DTS"); bản máy chủ có sẵn `public/404.html`, `public/en/404.html` cho phần dự phòng của nginx. **Chưa thử**: cấu hình nginx, systemd, pm2, certbot, script cập nhật (máy dựng là Windows, không có các thứ này); tài liệu ghi rõ điều đó và cách thử lần đầu.

## Quyết định tự chọn

- Mục 1: chạy mục console ở cuối lượt kiểm, trên bản dựng sau cùng, vì lỗi chỉ hiện ở các bản dựng sau Lighthouse; trượt khi có bất kỳ dòng console nào kể cả `info`/`debug` (đúng yêu cầu "bất kỳ").
- Mục 2: sửa cả gốc (trả `DEBUG` sau mỗi mục) chứ không chỉ dựa vào `debug: false`.
- Mục 3: không dựng tay lại logo từ thông tin phông còn đọc được: không bảo đảm khớp điểm ảnh.
- Mục 4: SQLite qua `node:sqlite` thay vì file JSON: ghi từng dòng, không phải ghi lại cả bảng mỗi yêu cầu; không thêm gói. Lỗi đĩa không chặn khách. Không lưu khóa ký tự tạo (giữ mục kiểm M6).
- Mục 5: khuyên systemd hơn pm2 (có sẵn, ít phụ thuộc); cập nhật định kỳ bằng cron trước, webhook sau.

## Ghi chú về máy dựng

- Lúc bắt đầu, cổng 4173 của bộ kiểm bị chiếm bởi máy chủ xem thử `web-tinh` (`.claude/launch.json`, mở lúc 11:44). Phiên này đã dừng tiến trình đó để chạy bộ kiểm; mở lại bằng khung Browser nếu cần.
- Có một tiến trình `npm run generate` (PID 29116, mở 11:50 từ một PowerShell có từ 23/11) đứng yên suốt phiên, không phải của phiên này; phiên này không đụng tới. Nếu không ai dùng, có thể dừng.

## Việc chủ dự án cần làm / kiểm tay

1. Xin lại file logo gốc lành (mục 3), rồi giao làm lại mục 3.
2. Khi có tên miền, máy chủ, kho GitHub: làm theo `TRIEN-KHAI.md`; các bước đó có tạo tài khoản, chứng chỉ, bản ghi DNS nên chủ dự án làm hoặc duyệt từng bước.
3. Trên máy chủ thật đặt `NUXT_LIEN_HE_BI_MAT` và `NUXT_LIEN_HE_TEP_LUU`.
