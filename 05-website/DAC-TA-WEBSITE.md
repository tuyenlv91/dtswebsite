# Đặc tả dựng website DTS

Viết ngày 22/11/2026. Dành cho người (hoặc Claude Code) dựng website thật trên máy.
Đọc kèm: `00-so/QUYET-DINH.md` (các DEC được nhắc dưới đây), `00-so/TRANG-THAI.md`.

Trạng thái: **đề xuất của Claude, chờ chủ dự án duyệt**, trừ những mục ghi rõ mã DEC.

## 1. Mục tiêu và nguồn chuẩn

- Website doanh nghiệp song ngữ Việt – Anh cho Công ty CP Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam (DTS). Người đọc chính: cán bộ kỹ thuật của khách hàng (DEC-18).
- **Chuẩn hình ảnh là bản demo v9**: `05-website/demo/v9/index.html` (DEC-30). Mọi câu hỏi "trông thế nào" trả lời bằng cách mở file đó.
- **Không phát triển tiếp từ mã của bản demo.** File demo là một trang HTML sinh từ chuỗi script vá chồng; chỉ dùng để nhìn và để lấy số đo (màu, cỡ chữ, khoảng cách, thời lượng chuyển động).
- Hình minh họa và biểu tượng đã xuất sẵn thành file SVG: `05-website/tai-san/`.
- Câu chữ: `05-website/noi-dung/noi-dung-website.csv` (297 dòng, 49 dòng còn chờ nội dung thật).

## 2. Quyết định của chủ dự án về hạ tầng (DEC-31)

1. Chưa có tên miền. Trước mắt mua tên miền và thuê chỗ đặt; sau này chuyển về máy chủ đặt tại công ty.
2. Chủ dự án phụ trách nội dung chính, nhưng vẫn cần trang quản trị nội dung.
3. Ra mắt song ngữ Việt – Anh.

## 3. Kiến trúc đề xuất

| Thành phần | Đề xuất | Lý do |
|---|---|---|
| Khung | Nuxt, bản ổn định hiện hành (ngày 22/11/2026 là dòng 4.x; dòng 3.x đã hết hỗ trợ từ 31/07/2026) | Chủ dự án quen Vue (DEC-02) |
| Nội dung | Nuxt Content: file Markdown, YAML trong git, chia theo bộ sưu tập có kiểm tra kiểu dữ liệu | Thêm hạng mục là thêm file; có lịch sử sửa đổi |
| Trang quản trị | Nuxt Studio, mô-đun mã nguồn mở tự đặt, chạy cùng website, sửa xong thì ghi vào git | Không phụ thuộc dịch vụ ngoài; đúng yêu cầu "tự đặt máy chủ về sau" |
| Song ngữ | `@nuxtjs/i18n`; tiếng Việt là mặc định không tiền tố, tiếng Anh dưới `/en/` | Mỗi ngôn ngữ một địa chỉ, có thẻ hreflang |
| Hình ảnh | `@nuxt/image` cho ảnh chụp; SVG minh họa dùng trực tiếp | Ảnh thật sẽ có về sau |
| Chạy | Nuxt chạy bằng Node trên một máy chủ thuê; các trang công khai dựng sẵn (prerender), chỉ phần quản trị và biểu mẫu chạy động | Cùng một cách triển khai chuyển được nguyên về máy chủ công ty |

**Điểm phải kiểm lại khi bắt đầu dựng (Claude chưa tự thử):**
- Nuxt Studio cần website chạy ở chế độ có máy chủ hay chạy được trên bản tĩnh thuần; đăng nhập quản trị dùng tài khoản GitHub, GitLab hay cách khác. Nếu Studio không hợp, phương án dự phòng là một hệ quản trị nội dung riêng tự đặt (Directus hoặc Strapi), khi đó mục 5 giữ nguyên còn nơi lưu đổi từ file sang cơ sở dữ liệu.
- Phiên bản cụ thể của Nuxt Content, Nuxt Studio, `@nuxtjs/i18n` và mức tương thích giữa chúng: lấy theo tài liệu chính thức tại thời điểm dựng.

Nguồn đã tra ngày 22/11/2026: nuxt.com/changelog; content.nuxt.com/blog/studio-oss; content.nuxt.com/docs/studio/introduction; nuxt.com/modules/studio; i18n.nuxtjs.org.

## 4. Sơ đồ trang và địa chỉ

Menu giữ theo DEC-19, DEC-21, DEC-28.

| Trang | Địa chỉ tiếng Việt | Địa chỉ tiếng Anh |
|---|---|---|
| Trang chủ | `/` | `/en` |
| Giới thiệu | `/gioi-thieu` | `/en/about` |
| Giải pháp và sản phẩm | `/giai-phap` | `/en/solutions` |
| Lĩnh vực | `/giai-phap/<linh-vuc>` | `/en/solutions/<field>` |
| Hạng mục con | `/giai-phap/<linh-vuc>/<hang-muc>` | `/en/solutions/<field>/<item>` |
| Dự án, chi tiết dự án | `/du-an`, `/du-an/<ten>` | `/en/projects`, `/en/projects/<name>` |
| Tài liệu | `/tai-lieu` | `/en/literature` |
| Tin tức và sự kiện, bài viết | `/tin-tuc`, `/tin-tuc/<ten>` | `/en/news`, `/en/news/<name>` |
| Liên hệ | `/lien-he` | `/en/contact` |
| Quản trị | `/_studio` (mặc định của Nuxt Studio) | |

Bốn lĩnh vực (DEC-28) và mã: `phan-mem` (Phần mềm và chuyển đổi số), `he-thong-nhung` (Hệ thống nhúng và tự động hóa), `an-toan-thong-tin` (An toàn thông tin), `nang-luong` (Giải pháp năng lượng).

## 5. Mô hình nội dung

Mọi trường chữ có hai bản `vi` và `en`. Tên trường dưới đây là gợi ý.

**Lĩnh vực** (`content/linh-vuc/<ma>.yml`)
- `ma`, `thu_tu`, `ten`, `ten_phu` (tên tiếng kia hiện dưới tiêu đề), `tom_tat`, `tong_quan`
- `bieu_tuong` (tên file trong `tai-san/bieu-tuong/`), `hinh_the`, `hinh_dau_trang`
- `noi_bat`: ba dòng hiện trên thẻ ở trang chủ

**Hạng mục con** (`content/hang-muc/<linh-vuc>/<ma>.md`)
- `ma`, `linh_vuc`, `thu_tu`, `loai`: `san-pham` hoặc `dich-vu` hoặc `giai-phap`
- `ten`, `ten_phu`, `mo_ta`, `ket_qua_ban_giao` (danh sách), `bieu_tuong`
- `tieu_bieu` (có hiện trên thẻ trang chủ không), `co_trang_rieng` (bật trang chi tiết khi đủ nội dung)
- Thân bài Markdown: nội dung trang chi tiết; với sản phẩm có thêm `thong_so` (bảng), `hinh`

**Dự án** (`content/du-an/<ma>.md`): `ten`, `khach_hang` hoặc `loai_hinh`, `linh_vuc`, `pham_vi`, `ket_qua`, `nam`, `hinh`, thân bài.

**Bài viết** (`content/tin-tuc/<ma>.md`): `tieu_de`, `ngay`, `loai` (tin tức hoặc sự kiện), `tom_tat`, `hinh`, thân bài.

**Tài liệu** (`content/tai-lieu/<ma>.yml`): `ten`, `loai`, `so_trang`, `ngay_cap_nhat`, `tep` (đường dẫn file tải về), `ngon_ngu`.

**Trang đơn** (`content/trang/gioi-thieu.md`, `lien-he.md`, `trang-chu.yml`): các khối chữ riêng của trang.

**Thông tin chung** (`content/cai-dat.yml`): tên công ty hai ngôn ngữ, mã số thuế, địa chỉ, điện thoại, email, năm bước quy trình triển khai, câu kêu gọi cuối trang.

Quy tắc mở rộng:
- Thêm hạng mục con: thêm một file. Menu, thẻ, danh sách tự sinh.
- Hạng mục con dùng **bộ biểu tượng lục giác**, không vẽ cảnh 3D riêng. Cần biểu tượng mới thì vẽ thêm một nét vẽ 56×56 theo đúng kiểu đang có.
- Thêm lĩnh vực thứ năm: phải xếp lại lưới bốn cột ở trang chủ và bảng lĩnh vực trong menu. Không làm tự động.
- Một lĩnh vực quá sáu hạng mục: bảng lĩnh vực trong menu chuyển sang nhiều cột.

## 6. Bảng thông số giao diện

Lấy từ bản v9. Số đo chi tiết hơn thì đọc trong file demo.

**Màu** (DEC-12, DEC-23; không dùng màu ngả tím)

| Vai trò | Mã |
|---|---|
| Nền tối nhất, nền đậm | `#050D20`, `#0B1B3F` |
| Xanh chủ đạo, xanh phụ, xanh sáng | `#1B3FA0`, `#1668D6`, `#35C2F0` |
| Xanh ngọc, xanh lá (màu phụ chỉ dùng trên web) | `#2DD4BF`, `#6EE7A8` |
| Hổ phách (nút chính, điểm nhấn) | `#FFC21A` |
| Chữ chính, chữ phụ | `#1B2233`, `#4A5266` |
| Nền phụ, đường viền | `#F4F6F9`, `#E3E7EE` |
| Logo | giữ màu gốc, luôn trên nền trắng (DEC-01) |

**Chữ**: Be Vietnam Pro, các độ đậm 400, 500, 600, 700; tự lưu phông trên máy chủ, không gọi dịch vụ ngoài. Không viết hoa toàn bộ, không giãn chữ. Chữ nội dung 17px, giãn dòng 1,65.

**Hình khối**: bo góc 10px (nút), 14px (thẻ), 18px (thanh menu, bảng nổi). Điểm gãy bố cục: 640px, 980px, 1100px. Bề rộng nội dung tối đa khoảng 1140px.

**Dải chuyển sắc dùng chung**: `#1668D6 → #35C2F0 → #2DD4BF` (vạch, viền, gạch chân).

## 7. Thành phần giao diện cần dựng

| Thành phần | Mô tả ngắn | Ở đâu trong v9 |
|---|---|---|
| Thanh menu nổi | Nền trắng bo góc, bám đầu trang, vạch tiến độ cuộn, bảng bốn lĩnh vực, nút Liên hệ, nút đổi ngôn ngữ (chưa có trong demo) | đầu mọi trang |
| Đầu trang chủ | Nền tối, lưới hạt, hình ba tầng, câu chủ đề, hai nút, dải bốn lĩnh vực | trang chủ |
| Đầu trang con | Nền tối, lưới hạt, quầng sáng, hình riêng từng trang, đường dẫn, tiêu đề có vạch | mười trang con |
| Thẻ lĩnh vực | Hình, số thứ tự, tên hai ngôn ngữ, tóm tắt, ba dòng nổi bật | trang chủ, trang Giải pháp |
| Dải "Yêu cầu khác" | Dải nền tối dẫn sang Liên hệ | dưới các thẻ lĩnh vực |
| Khối sản phẩm | Hình bên này, chữ bên kia, danh sách tính năng, bảng thông số | Phần mềm, Hệ thống nhúng |
| Dòng dịch vụ | Biểu tượng lục giác, tên hai ngôn ngữ, mô tả, khung "Kết quả bàn giao" | bốn trang lĩnh vực |
| Sơ đồ giám sát điện năng | Bốn vật nối nhau, gói tin chạy | trang chủ, Giải pháp năng lượng |
| Ba lợi ích | Ba thẻ có biểu tượng | trang chủ |
| Quy trình triển khai | Năm nút lục giác nối bằng đường có mũi tên; trên điện thoại thành trục dọc | nhiều trang |
| Thẻ tin, thẻ dự án, dòng tài liệu | | Tin tức, Dự án, Tài liệu |
| Câu hỏi thường gặp | Khối mở ra, đóng vào | Giải pháp năng lượng |
| Biểu mẫu liên hệ | Xem mục 9 | Liên hệ |
| Dải kêu gọi, chân trang | | cuối mọi trang |

## 8. Chuyển động

Giữ đúng danh sách đang có trong v9; không thêm vật trang trí mới (bài học từ bản v5).

- Hình ba tầng: xung sáng chạy từ dưới lên, vòng đo quét, vi mạch nhấp sáng, dòng chạy trên đường mạch, ba tầng nhấp nhô nhẹ.
- Lưới hạt nối nhau ở nền các đầu trang; quầng sáng theo con trỏ **chỉ trên nền tối**.
- Sơ đồ: gói tin chạy theo chiều mũi tên. Quy trình: đường đứt chạy, các nút lần lượt nhấp sáng.
- Hiện dần khi cuộn; chữ đầu trang trồi lên; vạch chạy ra dưới tiêu đề.
- Rê chuột: nút nhấc lên có vòng sáng và mũi tên trượt; thẻ lĩnh vực nhấc lên có viền sáng; liên kết có gạch chân chạy ra.

Quy tắc bắt buộc khi viết lại:
1. **Không hiệu ứng nào được phủ màu hay làm nghiêng vùng có chữ trên nền trắng** (lỗi đã gặp ở v7).
2. Mọi chuyển động, kể cả phần trong file SVG, phải tắt khi máy đặt chế độ giảm chuyển động. Bản demo chưa làm được điều này với các chuyển động viết bằng thẻ `animate` trong SVG; khi dựng lại chuyển chúng sang CSS hoặc điều khiển bằng script.
3. Chuyển động nền dừng khi phần đó ra khỏi màn hình hoặc khi thẻ trình duyệt bị ẩn.
4. Các lớp `fl`, `pl`, `gz`, `trc`, `flow` trong file SVG đã xuất là chỗ gắn chuyển động; định nghĩa của chúng nằm trong CSS của bản demo.

## 9. Chức năng

- **Biểu mẫu liên hệ**: gửi về email công ty qua một đường xử lý phía máy chủ; có chống thư rác; báo rõ gửi được hay chưa. Thu thông tin cá nhân nên cần một trang chính sách bảo mật (nội dung do chủ dự án cung cấp).
- **Tải tài liệu**: file PDF đặt trong kho của website.
- **Tìm kiếm trên công cụ tìm kiếm**: mỗi trang có tiêu đề, mô tả, ảnh chia sẻ riêng theo ngôn ngữ; có sơ đồ trang và thẻ hreflang.
- **Đổi ngôn ngữ**: giữ nguyên trang đang xem.
- **Trang không tìm thấy** hai ngôn ngữ.
- Chưa quyết: có gắn công cụ đo lượt truy cập không.

## 10. Tài sản đã có

`05-website/tai-san/` (32 file SVG mở độc lập được):
- `hinh/ba-tang.svg`; `hinh/linh-vuc-<ma>.svg` (4); `hinh/dau-trang-<trang>.svg` (10); `hinh/so-do-giam-sat-dien-nang.svg`; `hinh/thiet-bi-gateway.svg`; `hinh/man-hinh-phan-mem.svg` (hình minh họa giao diện, không phải ảnh chụp sản phẩm thật).
- `bieu-tuong/luc-giac-<ten>.svg` (11): `soft`, `chip`, `shield`, `bolt`, `test`, `support`, `board`, `gear`, `alert`, `survey`, `design`.
- `bieu-tuong/loi-ich-<ten>.svg` (3).

Logo: dùng `01-goc/Logo_DTS.png`. Bản vector `03-nhan-dien/logo/dts-logo.svg` bị cắt đỉnh chữ, **không dùng**. Nên dựng lại bản vector từ `01-goc/Logo_DTS.ai`.

Chưa có: ảnh thật (thiết bị, màn hình phần mềm, công trình, con người), ảnh chia sẻ mạng xã hội, biểu tượng trang (favicon).

## 11. Tiêu chí nghiệm thu

- Đặt cạnh bản v9 ở các bề rộng 390, 768, 1280, 1440, 1920: bố cục, màu, hình khớp.
- Thử trên Chrome, Edge, Firefox, Safari máy tính, Safari iPhone, Chrome Android. (Bản demo mới được kiểm bằng Chrome không giao diện với phông thay thế.)
- Chữ trên mọi nền đạt tương phản tối thiểu 4,5 : 1; dùng được hết bằng bàn phím; ảnh có mô tả thay thế.
- Đo bằng Lighthouse trên điện thoại giả lập: đặt mục tiêu sau lần đo đầu, chưa có số nền.
- Thêm một hạng mục con, một bài tin, một dự án bằng trang quản trị mà không sửa mã.
- Mỗi trang có đủ hai ngôn ngữ; không còn chữ nào trong ngoặc vuông.
- Không có màu ngả tím; logo nguyên vẹn trên nền trắng.

## 12. Thứ tự dựng đề xuất

1. Khung dự án, bảng thông số giao diện, phông chữ, thanh menu, chân trang, đổi ngôn ngữ.
2. Mô hình nội dung và trang quản trị; nhập câu chữ từ file CSV.
3. Trang lĩnh vực và hạng mục con (khuôn dùng lại nhiều nhất).
4. Trang chủ với hình ba tầng và chuyển động.
5. Các trang còn lại; biểu mẫu liên hệ.
6. Rà tốc độ, trợ năng, các trình duyệt; đối chiếu với v9.
7. Mua tên miền, thuê máy chủ, đưa lên.

### 12.1. Cách làm và kiểm sau mỗi bước (DEC-33)

Chia phiên:
- Mỗi bước ở trên là một phiên Claude Code mới, trên một nhánh git riêng. Phiên chỉ dựa vào `00-so/` và bản đặc tả này, không dựa vào điều phiên trước còn nhớ.
- Mở đầu bằng phiếu mở phiên (mục tiêu, phạm vi, không làm, đầu ra, tiêu chí đạt kiểm được, câu hỏi), chờ chủ dự án trả lời OK. Kết thúc bằng phiếu duyệt rồi dừng; sau khi được duyệt mới commit, gộp nhánh và cập nhật `00-so/TRANG-THAI.md`.
- Bước 1 là phiên khuôn mẫu, duyệt kỹ. Bước 1–4 duyệt từng phiên; hết bước 4 là Cổng 3 (duyệt trên bản chạy thử). Bước 5 được chạy nối các trang, dừng khi bộ kiểm không đạt sau hai vòng sửa. Bước 7 là điểm dừng bắt buộc (tiêu tiền, đưa lên mạng).

Ba lớp kiểm trong mỗi phiên:

| Lớp | Ai làm | Kiểm gì |
|---|---|---|
| 1. Bộ kiểm bằng máy | Phiên đang làm | Chạy bằng một lệnh: build, kiểm kiểu; ảnh chụp ở 390, 768, 1440 so với v9 (đủ năm bề rộng của mục 11 ở bước 6); liên kết và bản dịch; Lighthouse; tương phản màu; soát token (không có màu, phông, khoảng cách ngoài mục 6); mã băm logo gốc; chuyển động tắt khi máy đặt giảm chuyển động. Bộ kiểm dựng ở bước 1, phải chứng minh bắt được lỗi (cố ý làm sai một chỗ rồi hoàn lại), lớn dần theo từng bước; mỗi phiên chạy lại toàn bộ. |
| 2. Soát độc lập | Một agent chưa thấy quá trình làm | Đọc bản đặc tả, tiêu chí của phiếu mở phiên và phần mã thay đổi, tìm chỗ lệch. Tối đa hai vòng sửa; lỗi còn lại ghi nguyên trong phiếu duyệt. |
| 3. Kiểm tay | Chủ dự án | Cái đẹp; phông Be Vietnam Pro trên trình duyệt thật và điện thoại; nội dung. |

Ở Cổng 3 thêm một lượt đối chiếu với v9 trong phiên trò chuyện của Project DTS_Brand.

**Lượt chạy tự động (DEC-34, thay phần duyệt từng phiên ở trên):** Claude chạy liền bước 1–6 không chờ duyệt giữa chừng; mỗi bước một agent mới, một agent khác soát độc lập, tối đa hai vòng sửa, lỗi còn lại ghi vào báo cáo. Phiếu duyệt của từng bước ghi thành file trong `05-website/web/bao-cao/`. Chạy bằng Claude Code trên máy ở chế độ auto (DEC-35), không hỏi lại chủ dự án. Nếu Nuxt Studio không dùng được thì không dừng: dựng xong với nội dung sửa bằng file và nêu phương án quản trị thay thế trong báo cáo. Bộ kiểm không đạt sau hai vòng sửa thì ghi lỗi còn lại vào báo cáo rồi làm tiếp bước sau, trừ khi lỗi làm bước sau không dựng được. Không làm bước 7. Kho mã và đăng nhập quản trị dùng GitHub; khóa đăng nhập do chủ dự án điền sau, Claude để lại hướng dẫn. Tiếng Anh do Claude soạn nháp, đánh dấu chờ duyệt.

Giới hạn: agent soát độc lập bắt tốt lỗi lệch đặc tả và lỗi kỹ thuật, bắt kém lỗi về gu. Ảnh chụp so với v9 chỉ so được khung và thành phần, vì nội dung thật dài ngắn khác bản demo.

## 13. Việc còn mở, cần chủ dự án

- Tên miền; nhà cung cấp máy chủ thuê.
- Nội dung thật cho 49 dòng chờ; bản tiếng Anh cho toàn bộ 297 dòng (Claude có thể soạn nháp sau khi bản tiếng Việt được chốt).
- Trang An toàn thông tin: phạm vi và điều kiện cung cấp dịch vụ.
- Tên tiếng Anh chính thức của công ty; tên sản phẩm.
- Danh sách hạng mục con dự kiến của từng lĩnh vực.
- Bản vector của logo.
