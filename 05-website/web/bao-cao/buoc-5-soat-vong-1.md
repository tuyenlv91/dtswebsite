# Bước 5: soát độc lập, vòng 1

Ngày 24/11/2026. Người soát chưa tham gia dựng bước 5. Đã đọc `CHI-DAN-CHUNG.md`, DAC-TA (mục 4, 5, 6, 7, 9, 11, 12.1), `buoc-5.md`, `git diff HEAD` và các file mới. Người soát không sửa mã và không commit.

## Kết luận

**Cần sửa.** Không có lỗi chặn. Có 5 lỗi nên sửa (T1–T5) và 7 lỗi ghi nhận (T6–T12).

Phần lớn bước 5 đạt:
- Năm trang khớp v9 về khung, màu và hình.
- Nội dung không bịa. CSV chỉ thêm 4 dòng ở cuối.
- `/en` không còn chữ Việt nào ngoài phần tử có `lang="vi"`.
- Biểu mẫu không giả vờ đã gửi và không lộ cấu hình.
- Thư gửi đi không bị chèn header.
- `npm run kiem` đạt 42/42.

Các lỗi cần sửa nằm ở ba chỗ:
- Giới hạn tần suất lách được khi chạy sau proxy, tức đúng cấu hình sẽ dùng khi đưa lên mạng.
- Máy chủ không giới hạn kích thước body.
- Con trỏ rơi về `<body>` sau khi bấm gửi.

Ngoài ra bộ kiểm bỏ lọt 2 trong 6 chỗ người soát cố ý làm hỏng.

## Danh sách lỗi

### T1 — Nên sửa: khi bật `NUXT_LIEN_HE_TIN_PROXY`, đổi `X-Forwarded-For` là thoát giới hạn tần suất

**Bằng chứng.**
- `server/utils/lien-he.ts` gọi `getRequestIP(event, { xForwardedFor: c.tinProxy })`.
- h3 lấy địa chỉ **đầu tiên** (trái nhất) trong `X-Forwarded-For` (`node_modules/h3/dist/index.mjs:353`, `split(",").shift()`). Địa chỉ này do người gửi tự đặt.
- nginx với cấu hình thường gặp (`proxy_add_x_forwarded_for`) nối IP thật vào **cuối** header, nên phần đầu vẫn do người gửi đặt.

Thử ở bản máy chủ cục bộ với `GIOI_HAN_SO_LAN=2` và `TIN_PROXY=true`. Gửi 6 lần, mỗi lần header có dạng `10.9.<i>.<i>, 203.0.113.50`: cùng IP thật nhưng phần đầu đổi.

| Lần | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Mã trả | 400 | 400 | 400 | 400 | 400 | 400 |

Không lần nào bị 429.

Theo `QUAN-TRI.md`, `TIN_PROXY=true` là cấu hình dùng khi chạy sau nginx hoặc Caddy (bước 7), nên lỗi sẽ có mặt khi chạy thật. Kết hợp với T4, máy gửi thư rác chỉ cần lấy phiếu một lần, đợi 3 giây, rồi gửi không giới hạn.

Mục kiểm "máy chủ" chỉ thử header có một IP, nên không thấy lỗi này.

**Cách sửa.**
- Khi tin proxy, lấy địa chỉ **cuối cùng** của `X-Forwarded-For`, tức địa chỉ do proxy của mình thêm vào. Có thể thêm biến số proxy tin cậy, mặc định 1.
- Nếu không đổi mã thì ghi rõ trong `QUAN-TRI.md` cấu hình nginx `proxy_set_header X-Forwarded-For $remote_addr;`.
- Thêm vào mục kiểm "máy chủ" một ca: header kiểu nginx `<giả>, <thật>`, đổi phần giả, lần thứ N+1 phải bị 429.

### T2 — Nên sửa: không giới hạn kích thước body của `POST /api/lien-he`

**Bằng chứng.** `readBody(event)` đọc và parse toàn bộ body. h3 không giới hạn kích thước.

| Thử ở cục bộ | Kết quả |
|---|---|
| JSON 1 MB | đọc hết, trả 400 `het-han` sau 57 ms |
| JSON 50 MB | đọc hết, trả 400 `het-han` sau 325 ms |

Máy chủ nhận cả 50 MB, giữ trong bộ nhớ và parse xong mới từ chối. Mỗi IP được 5 lần trong 10 phút, và vượt được giới hạn này qua T1. Bản máy chủ Node chạy chung tiến trình với Nuxt Studio, nên vài yêu cầu vài trăm MB đủ làm tiến trình hết bộ nhớ.

**Cách sửa.**
- Trước `readBody`, chặn `content-length` lớn hơn khoảng 32 KB (5000 ký tự nội dung cộng các ô khác, chữ Việt UTF-8) và trả 413.
- Yêu cầu không có `content-length` (chunked) thì đọc bằng luồng có ngưỡng.
- Thêm vào mục kiểm "máy chủ" một ca body 1 MB: phải trả 413 mà không đọc hết.

### T3 — Nên sửa (trợ năng): sau khi bấm gửi, con trỏ rơi về `<body>`

**Bằng chứng.** `BieuMauLienHe.vue` đặt `:disabled="dangGui"` trên nút đang giữ focus. Chrome bỏ focus khỏi phần tử vừa bị khóa.

Thử ở bản máy chủ cục bộ, dùng bàn phím: điền, Tab tới nút, bấm Enter.
- `document.activeElement` là `BODY` ngay khi đang gửi, và vẫn là `BODY` sau khi nhận kết quả. Đã thử với lỗi 503; đường gửi thành công cũng khóa nút y như vậy.
- Người dùng bàn phím mất vị trí: lần Tab kế tiếp bắt đầu lại từ đầu trang, phải đi qua menu.
- Các lỗi phía máy chủ khác `du-lieu` (bị chặn, quá nhanh, hết hạn, quá nhiều, chưa cấu hình, lỗi gửi) không đưa con trỏ đi đâu cả.

Mục kiểm "Biểu mẫu trình duyệt" và "Gửi SMTP giả (bàn phím)" không xem focus sau khi gửi.

DAC-TA mục 11 yêu cầu "dùng được hết bằng bàn phím". Biểu mẫu vẫn dùng được, nhưng lệch với cách xử lý focus đã ghi trong phiếu (mục 12).

**Cách sửa.**
- Thay `disabled` bằng `aria-disabled="true"`. Hàm `gui()` đã có `if (dangGui.value) return` để chặn gửi trùng.
- Hoặc, sau khi có kết quả, chuyển focus tới vùng thông báo (`tabindex="-1"`): vùng `role="status"` khi đã gửi, vùng `role="alert"` khi chưa gửi được.
- Thêm vào bộ kiểm một phép kiểm `activeElement` sau khi gửi bằng bàn phím: không được là `BODY`.

### T4 — Nên sửa (mức thấp): một phiếu biểu mẫu dùng lại được không giới hạn trong 24 giờ

**Bằng chứng.** Lấy một phiếu, đợi 3,2 giây, gửi 3 lần cùng phiếu đó. Cả 3 lần đều qua bước phiếu (503 `chua-cau-hinh`, vì chưa cấu hình gửi thư).

Lớp "thời gian điền" vì vậy chỉ làm chậm lần gửi đầu tiên. Sau đó chỉ còn giới hạn theo IP đứng chắn, mà giới hạn này lách được qua T1.

**Cách sửa.** Cho mỗi phiếu chỉ dùng một lần: nhớ chữ ký đã dùng trong bộ nhớ đến khi phiếu hết hạn. Phiếu đã dùng thì trả `het-han`. Biểu mẫu đã tự lấy phiếu mới sau mỗi lần gửi được, nên người dùng không bị ảnh hưởng.

### T5 — Nên sửa (bộ kiểm): 2 trong 6 chỗ cố ý làm hỏng không bị bắt

Xem phần "Thử làm hỏng" bên dưới.
- **M1. Bỏ lọc CRLF ở tiêu đề thư:** mọi mục vẫn đạt. Hiện chưa gây hại, vì nodemailer tự mã hóa tiêu đề. Người soát đã thử tiêu đề `…\r\nBcc: evil@x.com`: thư ra một dòng `Subject: =?UTF-8?Q?…Bcc=3A_evil…?=`, không có header Bcc. Nhưng lớp chặn của chính dự án không có phép kiểm nào giữ.
- **M6. Khóa ký phiếu mặc định cố định (`'dts'`):** mọi mục vẫn đạt. Với khóa đoán được, ai cũng tự ký được phiếu có thời điểm bất kỳ, nên lớp thời gian điền mất tác dụng.

**Cách sửa.** Thêm vào mục "Gửi SMTP giả" hoặc mục "máy chủ":
- (a) Gửi họ tên chứa `\r\nBcc: x@y.z`. Thư nhận được phải có tiêu đề một dòng, không có Bcc, và chỉ có đúng một người nhận.
- (b) Chạy hai lần máy chủ, cả hai không đặt `BI_MAT`. Phiếu của lần thứ nhất phải bị lần thứ hai từ chối (`het-han`). Điều này chứng minh khóa ngẫu nhiên mỗi lần khởi động. Thêm một ca: phiếu ký bằng khóa rỗng hoặc khóa phổ biến phải bị từ chối.

### T6 — Ghi nhận: màu mới `--mau-loi: #B3261E` cho chữ báo lỗi

**Bằng chứng.**

| Màu | Trên trắng | Trên `#F4F6F9` (nền biểu mẫu) | Trên `#EEF2FB` | Sắc độ |
|---|---|---|---|---|
| `#B3261E` (màu mới) | 6,54:1 | 6,04:1 | 5,83:1 | 3° (đỏ) |
| `#E0483A` (đỏ duy nhất trong v9) | 4,07:1 | 3,76:1 | 3,63:1 | 5° |

Nhận xét:
- **Tương phản:** `#B3261E` đạt. Viền ô sai `aria-invalid` cũng đạt mức 3:1 cho thành phần không phải chữ.
- **Màu tím:** không ngả tím. Ngưỡng tím của bộ kiểm là 250–335°.
- **Luật token:** "Soát token" đạt, vì màu chỉ khai ở `token.css` và không tím. Nhưng DAC-TA 12.1 ghi "không có màu… ngoài mục 6". Màu này không có trong mục 6 lẫn v9. `token.css` đã có nhiều màu ngoài mục 6, nhưng các màu đó đo từ v9. Đây là màu đầu tiên không lấy từ v9.
- **Bộ kiểm chưa kiểm luật nguồn màu.** "Soát token" không đối chiếu màu trong `token.css` với v9 hay mục 6, nên một màu mới như thế này lọt qua mà không bị báo.
- **Đỏ của v9:** `#E0483A` chỉ dùng trong hình SVG (đèn thiết bị). Màu này trượt 4,5:1, không dùng được cho chữ.

**Đề xuất.**
- Giữ `#B3261E`. Đây gần như là đỏ `#E0483A` của v9 làm đậm, cùng sắc độ, để đạt 4,5:1 trên nền biểu mẫu.
- Sửa chú thích trong `token.css` cho rõ nguồn gốc này.
- Phiên điều phối ghi một quyết định vào `00-so/QUYET-DINH.md` và thêm dòng "Báo lỗi (chỉ chữ báo lỗi biểu mẫu) `#B3261E`" vào bảng mục 6 của DAC-TA.
- Chủ dự án xem tay (phiếu đã ghi ở mục "Việc chủ dự án cần kiểm tay" số 2).
- Có thể làm "Soát token" chặt hơn: mỗi màu trong `token.css` phải có trong v9 hoặc mục 6, hoặc nằm trong một danh sách ngoại lệ ghi rõ lý do.
- Phương án khác là dùng màu chữ chính kèm biểu tượng, không dùng màu đỏ. Phương án này hợp v9 hơn nhưng yếu về quy ước báo lỗi, nên người soát không đề xuất.

### T7 — Ghi nhận: khác v9 chưa giải thích ở trang Liên hệ

Bảng thông tin hiện `[Điện thoại]` và `[Email]`. v9 và CSV (`lien-he-013`, `lien-he-015`) ghi `[Số điện thoại]` và `[Địa chỉ email]`. Ảnh: `lien-he-1440-canh-nhau.jpg`, `lien-he-390-canh-nhau.jpg`.

Nguyên nhân: từ bước 2, hai dòng này gộp vào `cai-dat.yml#dien_thoai/email`, dùng chung với chân trang (`chung-chan-trang-002`). Bộ kiểm CSV xếp hai dòng vào nhóm "gop", nên không báo lỗi. Đây không phải lỗi bịa nội dung, vì chỗ chờ vẫn có ngoặc vuông. Nhưng khác biệt này chưa có trong mục "Khác biệt có chủ ý so với v9" của phiếu bước 5.

**Cách sửa.**
- Ghi khác biệt này vào phiếu bước 5.
- Ghi trong `QUAN-TRI.md` rằng điền `lien-he-013/015` và `chung-chan-trang-002` là cùng một trường, nên điền cùng giá trị.

### T8 — Ghi nhận: ô bẫy bỏ qua giá trị không phải chuỗi

**Bằng chứng.** `trang_web: ["spam"]` và `trang_web: 1` đều qua được ô bẫy và đi tiếp tới bước gửi (503). Gửi dạng form-urlencoded có trùng khóa cũng ra mảng.

**Cách sửa.** Coi ô bẫy là "có điền" khi `vao[O_BAY] != null && String(vao[O_BAY]).trim() !== ''`.

### T9 — Ghi nhận: `nhu_cau` nhận chuỗi lẫn chữ

`nhu_cau: "1abc"` được hiểu thành 1, vì `parseInt` dễ dãi. Chưa gây hại, vì chỉ số vẫn bị kiểm trong khoảng hợp lệ.

**Cách sửa.** Chỉ nhận số nguyên, hoặc chuỗi khớp `/^\d+$/`.

### T10 — Ghi nhận (trợ năng): lỗi giống hệt lần trước có thể không được đọc lại

**Bằng chứng.** Bấm gửi hai lần liên tiếp khi còn cùng một lỗi ở trình duyệt. Lần thứ hai, vùng `role="alert"` không đổi DOM (MutationObserver đếm 0). Trình đọc màn hình có thể im lặng. Với lỗi từ máy chủ thì có đổi DOM, vì có `await` xen giữa lúc xóa và lúc đặt lại câu báo.

**Cách sửa.** Xóa câu báo, chờ `nextTick`, rồi mới đặt lại.

### T11 — Ghi nhận: giới hạn theo IP với IPv6 và bảng đếm

- Đếm theo nguyên địa chỉ IPv6. Một máy có cả dải /64 thì có vô số địa chỉ.
- Bảng `lanGui` chỉ dọn mục đã hết hạn khi có hơn 5000 mục. Trong một cửa sổ 10 phút, bảng vẫn có thể phình ra.

**Cách sửa.**
- Gom IPv6 theo /64.
- Đặt trần cho bảng, ví dụ 20 000 mục. Đầy thì bỏ mục cũ nhất.

### T12 — Ghi nhận: bản máy chủ ghi `[nitro-runtime] request: …` cho mọi yêu cầu

Một plugin Nitro gọi `createDebugger(nitro.hooks, { tag: "nitro-runtime" })` trong `.output-may-chu/server/chunks/_/nitro.mjs`. Vì vậy mỗi yêu cầu sinh vài dòng nhật ký thời gian. Không lộ thông tin, nhưng làm nhiễu nhật ký nơi đặt dòng `[lien-he] CHƯA GỬI ĐƯỢC`.

Người soát chưa xác định plugin này đến từ đâu. Có thể nó có từ bước 2, cùng Studio.

**Cách sửa.** Tìm nguồn plugin và tắt ở bản dựng thật. Hoặc ghi trong `QUAN-TRI.md` cách lọc nhật ký bằng `grep "\[lien-he\]"`.

## 1. Đối chiếu với v9

Người soát dựng lại bằng `nuxt generate` và phục vụ tĩnh cục bộ. Chụp bằng Playwright (Chrome) với giảm chuyển động bật và cuộn hết trang, ở 1440, 768 và 390, toàn trang.

- Ảnh đặt cạnh nhau (mới bên trái, v9 bên phải): `bao-cao/anh-soat/buoc-5/<trang>-<bề rộng>-canh-nhau.jpg`, 15 ảnh.
- Đã xem tận mắt: Giới thiệu 1440/390, Dự án 1440, Tài liệu 1440/390, Tin tức 1440, Liên hệ 1440/390.

**Khác biệt có chủ ý (đã ghi trong phiếu), xác nhận đúng như mô tả:**
- Biểu mẫu Liên hệ:
  - thêm dòng "Ô có dấu * là bắt buộc";
  - dấu `*` đỏ sau hai nhãn;
  - dòng liên kết Chính sách bảo mật trước nút gửi;
  - khối cao hơn v9 khoảng 86px ở 1440px (1003/917).
- Thẻ dự án và thẻ tin là liên kết.
- Đầu trang con cao hơn v9 6px.
- Chân trang không có "Bản demo giao diện" (từ bước 1).
- Có nút VI/EN (từ bước 1).

**Khác biệt chưa giải thích:**
- `[Điện thoại]` và `[Email]` thay cho `[Số điện thoại]` và `[Địa chỉ email]` ở bảng Liên hệ (T7).

**Lệch nhỏ (không cần sửa):** dưới ±6px, như khối Tài liệu và khối Giá trị cốt lõi; phiếu đã ghi.

Ngoài những điểm trên, bố cục, màu, hình đầu trang, nhãn số mũi nhọn, khối thông tin, dải "Trang mẫu", thẻ, dòng tài liệu, số cột và thứ tự xếp ở 390px đều khớp.

## 2. Màu `#B3261E`

Xem T6.

## 3. Không bịa nội dung

**CSV.** `git diff HEAD` của `noi-dung-website.csv`: `4 insertions(+)`, 0 dòng xóa, toàn bộ ở cuối file.
- 4 dòng mới là `chinh-sach-001` đến `chinh-sach-004`, đủ 8 cột.
- Không dòng cũ nào bị đổi.
- Đầu dòng nhất quán CRLF trong bản làm việc. Kho lưu LF; `autocrlf` bình thường.
- `chinh-sach-004` chỉ là chỗ chờ trong ngoặc vuông, có cột CẦN ĐIỀN và ghi chú "Claude không soạn". Không có văn bản pháp lý tự soạn.
- Bản tiếng Anh trong `content/trang/chinh-sach-bao-mat.yml` cũng trong ngoặc vuông, kèm `en_da_duyet: false`.

**`content/`.** Ngoài `chinh-sach-bao-mat.yml`, không file nào trong `content/` đổi. Dự án, bài tin, tài liệu và giá trị cốt lõi vẫn là chỗ chờ của CSV.

**Kết quả từ `npm run kiem`:**
- Ngoặc vuông: 50/50 dòng chờ có ngoặc ở cả hai ngôn ngữ.
- `/en`: không còn chữ Việt nào ngoài phần tử có `lang="vi"`. Phép kiểm này soát cả `aria-label`, `alt`, `title` và `placeholder`. M2 (bên dưới) xác nhận phép kiểm bắt được lỗi thật.

**Câu chữ giao diện mới của biểu mẫu.** Các câu này nằm ở `i18n` (`lienHe.*`), không ở CSV. Đây là câu giao diện, giống cách các bước trước làm. Câu "DTS sẽ liên hệ lại với Quý khách theo số điện thoại đã cung cấp" là một lời hứa thay công ty. Phiếu đã đưa câu này vào việc chủ dự án đọc lại (mục 4).

## 4. Bảo mật và độ đúng của biểu mẫu

Thử ở bản `.output-may-chu` chạy trên 127.0.0.1. Không gửi gì ra mạng.

| Vấn đề | Kết quả |
|---|---|
| Chèn header (CRLF) | **An toàn.** Thư có `from`/`to` lấy từ cấu hình. Tiêu đề qua `motDong` và nodemailer còn tự mã hóa: tiêu đề có `\r\nBcc:` ra một dòng `Subject` được mã hóa, không có Bcc. Họ tên, điện thoại và nội dung chỉ nằm ở thân thư `text/plain`. Bộ kiểm chưa giữ phần này (T5). |
| Lộ khóa hay cấu hình ra trình duyệt | **Không.** `runtimeConfig.lienHe` không nằm trong `public`. Không có `smtpHost`, `biMat` hay `lienHe` cấu hình nào trong `_nuxt/*.js` và HTML đã dựng. |
| So HMAC, khóa mặc định | **Đạt.** Dùng `timingSafeEqual` có kiểm độ dài trước. Phiếu phải khớp `^\d{10,16}\.[0-9a-f]{40}$`. Khóa mặc định là `randomBytes(32)` mỗi lần khởi động, không đoán được. Bộ kiểm không giữ phần này (T5, M6). Phiếu dùng lại được (T4). |
| Giới hạn tần suất qua `X-Forwarded-For` | Khi `TIN_PROXY=false`: đúng, không tin header. Khi `TIN_PROXY=true`: **lách được** (T1). Giới hạn được đếm trước khi đọc body. |
| Phản hồi lộ thông tin | **Không.** Chỉ trả mã ngắn (`du-lieu`, `bi-chan`…). Lỗi SMTP chỉ ghi ở nhật ký máy chủ. Nhật ký không có họ tên hay điện thoại, IP được rút gọn. JSON hỏng trả 400 `du-lieu`. `GET /api/lien-he` trả trang 404 bình thường. |
| Giả vờ gửi được | **Không.** Chưa cấu hình thì trả 503 và giao diện báo "Chưa gửi được". Lỗi SMTP trả 502. Bản tĩnh báo "không kết nối được máy chủ". Bộ kiểm đã giữ (người dựng làm hỏng thử và bị bắt). |
| XSS trong thư HTML | **Không có thư HTML.** Thư chỉ có phần `text`. `<script>` trong nội dung được giữ nguyên dạng chữ. |
| Kích thước body | **Không giới hạn** (T2). |
| Khác | Ô bẫy không chặn giá trị kiểu mảng hay số (T8). `nhu_cau` nhận chuỗi lẫn chữ (T9). Khóa `__proto__` không gây ô nhiễm prototype: trả `du-lieu`. Dạng form-urlencoded cũng được xử lý đúng. |

## 5. Trợ năng biểu mẫu

**Đạt:**
- Nhãn gắn ô (`label for`).
- `required`.
- `aria-invalid` và `aria-describedby` trỏ tới câu lỗi dưới ô.
- Tóm tắt lỗi ở `role="alert"`, trạng thái gửi ở `role="status"`.
- Gặp lỗi ở trình duyệt hoặc lỗi `du-lieu` từ máy chủ thì con trỏ về ô sai đầu tiên.
- Thứ tự Tab: năm ô, rồi liên kết chính sách, rồi nút gửi.
- Ô bẫy được ẩn (`aria-hidden`, `tabindex=-1`, thu về 1px).
- Viền focus.
- axe không báo lỗi.
- Lighthouse `/en/contact`: trợ năng 100.

**Chưa đạt hoặc ghi nhận:**
- Focus mất về `<body>` sau khi gửi (T3).
- Lỗi giống hệt lần trước không được đọc lại (T10).
- Dòng "Ô có dấu * là bắt buộc" nói tới dấu `*`, mà dấu này bị `aria-hidden`. Người dùng trình đọc màn hình vẫn nghe "bắt buộc" nhờ `required`, nên chấp nhận được.

## 6. `npm run kiem`

Người soát chạy lúc 01:13–01:41 ngày 24/11/2026, dựng lại từ đầu. Mã thoát 0, **42/42 mục đạt**.

| Mục (tóm tắt) | Kết quả |
|---|---|
| Kiểm kiểu, dựng bản tĩnh (107 địa chỉ) | ĐẠT |
| Khóa dịch; nội dung hợp kiểu (39 file); đủ vi/en; CSV (301 dòng, 50 chờ); ngoặc vuông 50/50 | ĐẠT |
| Soát token; mã băm logo (cảnh báo caBX cũ); phông tự lưu | ĐẠT |
| Liên kết, hreflang, 404 (28 trang, 812 thẻ liên kết); bản dịch; logo; ảnh chụp; khung menu; bề rộng; bàn phím | ĐẠT |
| axe (2500 lượt chữ); tương phản điểm ảnh (4944 dòng, thấp nhất 4,87:1) | ĐẠT |
| Giảm chuyển động; dừng khi ẩn; lĩnh vực; SVG và lưới hạt; câu hỏi; SEO (28 trang) | ĐẠT |
| 8.1 không phủ, không nghiêng chữ (12 trang, 615 s) | ĐẠT |
| Trang chủ: 5 mục | ĐẠT |
| Bước 5: khung so với v9; nội dung vi/en; biểu mẫu ở trình duyệt | ĐẠT |
| Lighthouse (`/en/contact` 99/100); Lighthouse trang chủ | ĐẠT |
| Studio; biểu mẫu ở máy chủ; chưa cấu hình / gửi lỗi; SMTP giả; mở rộng bước 3; mở rộng bước 5 | ĐẠT |

Bản đầy đủ: `bao-cao/kiem/ket-qua.md`, bản người soát vừa chạy.

## 7. Thử làm hỏng

Script tạm đặt ở thư mục scratchpad, ngoài dự án. Bản sao lưu cũng để ngoài dự án.

Hai nhóm làm hỏng, mỗi nhóm dựng lại một lần:
- nhóm trang tĩnh: dựng bằng `nuxt generate`;
- nhóm máy chủ: dựng bằng `nuxt build` ra `.output-may-chu`.

Mỗi nhóm chạy riêng các mục liên quan, rồi hoàn lại từ bản sao lưu.

| Chỗ làm hỏng | Mục bắt được |
|---|---|
| M2. `/en/projects` dùng nhầm câu Việt (nhãn thẻ dự án là `nhan.khach_hang.vi`) | **Bắt được.** Nội dung vi/en báo "còn chữ tiếng Việt ngoài phần tử lang="vi": …Khách hàng…" và "thiếu "Client"". |
| M3. Bỏ hẳn dòng liên kết Chính sách bảo mật khỏi biểu mẫu | **Bắt được.** Nội dung vi/en báo liên kết chính sách `[]` ở `/lien-he` và `/en/contact`. Biểu mẫu trình duyệt báo thứ tự Tab sai. |
| M5. Bỏ `aria-describedby` của ô Điện thoại | **Bắt được.** Biểu mẫu trình duyệt báo `moTa: null` (vi, en). axe vẫn đạt, nên chỉ mục riêng bắt được. |
| M4. Luôn tin `X-Forwarded-For` (bỏ qua `TIN_PROXY`) | **Bắt được.** Máy chủ báo "đổi X-Forwarded-For mà thoát giới hạn (400) khi chưa bật NUXT_LIEN_HE_TIN_PROXY". |
| M1. Bỏ lọc CRLF ở tiêu đề thư | **Không bắt được** (T5). Hiện vô hại nhờ nodemailer. |
| M6. Khóa ký phiếu mặc định cố định `'dts'` | **Không bắt được** (T5). |

**Hoàn lại.**
- Mã băm SHA-1 của 167 file nguồn (trừ `node_modules`, `.output*`, `.nuxt`, `bao-cao`) khớp hoàn toàn với lúc trước khi thử.
- Đã dựng lại sạch `.output` và `.output-may-chu`. Bản máy chủ không còn `xForwardedFor: true`, không còn khóa `'dts'`, và đã có lại dòng liên kết chính sách.
- `git status` (ngoài `bao-cao/`) như trước khi thử.

Lần chạy `npm run kiem` của người soát đã ghi đè các file trong `bao-cao/kiem/` (`ket-qua.*`, ảnh). Đây là đầu ra bình thường của bộ kiểm.
