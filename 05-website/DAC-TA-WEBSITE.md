# Đặc tả dựng website DTS

> **Cập nhật theo Phase 2 (01/12/2026, bước 7): mục 4, 5, 7, 10 viết lại theo cấu trúc Phase 2. Nguồn chuẩn là `05-website/DTS-QUYET-DINH-PHASE-2.md`** (và `KE-HOACH-PHASE-2.md`); chỗ nào file này khác bản quyết định thì theo bản quyết định. Các mục khác giữ như Phase 1 trừ phần Phase 2 đã thay.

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

Phase 2 (bản quyết định mục 2, 3, 7 điểm 1–2; KE-HOACH-PHASE-2.md mục 2.1; DEC-57, DEC-61). Menu sáu mục và nút "Liên hệ" (mục 3.1):
Trang chủ · Giải pháp ▾ · Sản phẩm ▾ · Dự án · Kiến thức · Về DTS ▾ · ☎ · VI/EN · Liên hệ.

| Trang | Địa chỉ tiếng Việt | Địa chỉ tiếng Anh |
|---|---|---|
| Trang chủ (bảy khối, mục 4) | `/` | `/en` |
| Giải pháp | `/giai-phap` | `/en/solutions` |
| Nhóm, hạng mục, trang tổng hợp theo nhãn (một tầng, mã không trùng) | `/giai-phap/<mã>` | `/en/solutions/<mã-en>` |
| Sản phẩm; DTS Gateway, DTS Monitor | `/san-pham`, `/san-pham/<mã>` | `/en/products`, `/en/products/<mã-en>` |
| Tài liệu và tải về; Hỗ trợ và bảo hành | `/san-pham/tai-lieu`, `/san-pham/ho-tro-bao-hanh` | `/en/products/downloads`, `/en/products/support` |
| Dự án, chi tiết dự án | `/du-an`, `/du-an/<mã>` | `/en/projects`, `/en/projects/<mã-en>` |
| Kiến thức, bài viết | `/kien-thuc`, `/kien-thuc/<mã>` | `/en/knowledge`, `/en/knowledge/<mã-en>` |
| Câu hỏi thường gặp; Công cụ tự kiểm tra | `/kien-thuc/cau-hoi-thuong-gap`, `/kien-thuc/cong-cu-tu-kiem-tra` | `/en/knowledge/faq`, `/en/knowledge/self-check` |
| Về DTS: Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác · Khách hàng · Chứng chỉ | `/gioi-thieu`, `/nang-luc`, `/doi-ngu`, `/doi-tac` | `/en/about`, `/en/capabilities`, `/en/team`, `/en/partners` |
| Liên hệ; Chính sách bảo mật; Điều khoản sử dụng; Sơ đồ trang | `/lien-he`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`, `/so-do-trang` | `/en/contact`, `/en/privacy-policy`, `/en/terms-of-use`, `/en/sitemap` |
| Bảng duyệt hình (nội bộ, chỉ bản thử, chặn lập chỉ mục) | `/noi-bo/duyet-hinh` | — |
| Quản trị | `/_studio` (Nuxt Studio, bản máy chủ Node) | |
| Máy tìm kiếm | `/robots.txt`, `/sitemap.xml` (sinh lúc dựng) | |

- Bốn nhóm (mục 2, mã tiếng Việt / tiếng Anh): `nang-luong` / `energy-management`, `tu-dong-hoa` / `industrial-automation`, `phan-mem` /
  `software-digital-transformation`, `thiet-ke-theo-yeu-cau` / `custom-engineering`; 15 hạng mục và trang "AI trong công nghiệp"
  (`ai-trong-cong-nghiep` / `ai-in-industry`) theo bảng mục 2.1 của bản kế hoạch. Số nhóm đọc từ `content/nhom/` (lưới, menu co giãn 3–5).
- Địa chỉ tiếng Anh dùng mã tiếng Anh riêng (`ma_en`); nút đổi ngôn ngữ và hreflang nối hai bản qua mã nội bộ. Mã tiếng Việt trên địa
  chỉ tiếng Anh (và ngược lại) là 404.
- Chuyển hướng 301 cho địa chỉ Phase 1 (12 dòng, bản kế hoạch mục 2.2): `chuyen-huong.mjs`, dùng chung cho máy chủ Node (routeRules),
  máy chủ tĩnh của bộ kiểm và bộ kiểm. Đích chưa có ở chế độ dựng thì lùi về trang cha, rồi trang chủ của ngôn ngữ, rồi `/`.
- Chế độ chạy thật (`DTS_CHE_DO=chay-that`) chỉ dựng trang đã duyệt ở từng ngôn ngữ (mục 6, 7 điểm 5); trang danh sách (Giải pháp, Dự
  án, Tài liệu) chỉ dựng khi còn ít nhất một mục đã duyệt; `/en` chỉ dựng khi trang chủ tiếng Anh đã duyệt (chưa thì nút đổi ngôn ngữ ẩn).

## 5. Mô hình nội dung

Một nguồn: `05-website/web/mo-hinh-noi-dung.mjs` (Nuxt Content, form của Nuxt Studio và bộ kiểm cùng đọc). Mọi trường chữ là khối
`{ vi, en }`; tên phụ dưới tiêu đề là tên ở ngôn ngữ kia. Bảng CSV đóng băng từ 25/11, nội dung sửa thẳng trong `content/`.

Trường chung (Phase 2, DEC-62): `trang_thai: { vi, en }` (`nhap` | `da-duyet`) ở mọi bộ; bộ có trang riêng có `ma` (mã nội bộ, tên file,
địa chỉ tiếng Việt) và `ma_en`; dữ liệu mẫu để bày khối có `mau: true` (nhãn MẪU; không bao giờ hiện ở chạy thật). Chỗ chờ nội dung thật
viết trong ngoặc vuông ở cả hai ngôn ngữ; bản tiếng Anh nội dung dài chờ tiếng Việt duyệt ghi `[English draft pending Vietnamese approval]`.

| Bộ | File | Trường chính |
|---|---|---|
| Nhóm | `content/nhom/<ma>.yml` | `thu_tu`, `ten`, `nhu_cau`, `tom_tat`, hình p2 (`hinh_the`, `hinh_dau_trang`), `lien_quan`, `dai_rieng` |
| Hạng mục | `content/hang-muc/<ma>.md` (một tầng) | `nhom`, `thu_tu`, `so_hieu`, `ten`, `pham_vi`, `cong_nghe` (`ai`, `iot`, `ban-sao-so`), `lien_quan` (`ma`, `khac_biet`), `bieu_tuong`, `cau_hoi`, `so_do` |
| Trang tổng hợp theo nhãn | `content/trang-nhan/<ma>.yml` | `nhan`, `ten`, `mo_ta` (tự bật khi nhãn có từ ba hạng mục) |
| Sản phẩm | `content/san-pham/<ma>.yml` | `loai`, `ten`, `tom_tat`, `tong_quan`, `tinh_nang`, `thong_so` (chữ "hỗ trợ" + giao thức chỉ ở đây, DEC-59), `mo_rong`, `thiet_bi_kiem_thu`, `so_do_dau_noi`, `tai_lieu` |
| Dự án | `content/du-an/<ma>.md` | `ten`, `nhom`, `khach_hang`, `bai_toan`, `pham_vi`, `ket_qua`, `nam`, `anh`, `mau` |
| Bài viết | `content/bai-viet/<ma>.md` (+ `<ma>.en.md`) | `tieu_de`, `ngay`, `loai` (`bai-viet-ky-thuat`, `tin-tuc-su-kien`), `tom_tat`, `tac_gia`, `thu_tu_dang`, `nhom`, `lien_quan`, `cong_nghe` |
| Câu hỏi thường gặp | `content/cau-hoi/<ma>.yml` | `hoi`, `dap`, `gan_voi` |
| Đối tác, khách hàng, chứng chỉ, đội ngũ | `content/doi-tac/`, `khach-hang/`, `chung-chi/`, `doi-ngu/` | tên, lĩnh vực / đơn vị cấp; đội ngũ ẩn danh theo nhóm chuyên môn (`ho_ten`, `anh` để trống) |
| Tài liệu | `content/tai-lieu/<ma>.yml` | `ten`, `loai`, `so_trang`, `ngay_cap_nhat`, `tep` (PDF trong `public/tai-lieu/`), `ngon_ngu` |
| Trang đơn | `content/trang/<ten>.yml` | khối chữ riêng (trang chủ bảy khối, Giới thiệu, Giải pháp, Dự án, Tài liệu, Kiến thức, Liên hệ, Chính sách) |
| Trang khung | `content/trang-khung/<ten-trang>.yml` | `ten`, `mo_ta`, `doan`, `khoi` (Sản phẩm, Năng lực, Đội ngũ, Đối tác, Điều khoản, Sơ đồ trang…) |
| Thông tin chung | `content/cai-dat.yml` | tên công ty, địa chỉ, điện thoại, email, quy trình năm bước, câu kêu gọi, nhãn dùng chung, **`cong_tac`** |

Công tắc khối (`cai-dat.yml` → `cong_tac`, bước 7; mục 6, 7 điểm 5): mỗi trang / khuôn một nhóm, mỗi khối một công tắc (tên như
`data-khoi` của khối); không ghi là bật, `false` là tắt. Bảng tên: `KHOI_CONG_TAC` trong `mo-hinh-noi-dung.mjs`; mã đọc bằng `useCongTac()`.

Quy tắc mở rộng:
- Thêm nhóm, hạng mục, sản phẩm, dự án, bài viết, tài liệu, câu hỏi: thêm một file. Menu, lưới, trang danh sách, sơ đồ trang, sitemap.xml
  tự sinh; trang hai ngôn ngữ dựng sẵn theo trạng thái. Bộ kiểm "Quy tắc mở rộng Phase 2" thử bằng file mẫu (`kiem/mau-thu/`).
- Mã không trùng trong từng ngôn ngữ, không trùng địa chỉ nguồn chuyển hướng (bộ kiểm chặn).
- Hạng mục dùng bộ biểu tượng lục giác (`bieu-tuong-luc-giac.mjs`); 3–5 nhóm thì lưới và bảng menu tự co giãn.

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

Phase 2 (bản quyết định mục 3, 4, 5, 12.3, 14). Thành phần nằm trong `05-website/web/app/components/`.

| Thành phần | Mô tả ngắn | Dùng ở |
|---|---|---|
| Thanh menu (`ThanhMenu`, `useCauTrucMenu`) | Sáu mục, bảng Giải pháp bốn cột theo nhóm (co giãn 3–5) và một liên kết AI, bảng Sản phẩm / Về DTS, ☎, đổi ngôn ngữ, nút Liên hệ; điện thoại: nhóm gập; mẫu disclosure WAI | mọi trang |
| Đổi ngôn ngữ (`DoiNgonNgu`) | Nối hai bản qua mã nội bộ; bản kia không có thì về trang chủ ngôn ngữ kia; trang chủ kia cũng không có thì ẩn | mọi trang |
| Đầu trang chủ (`DauTrangChu`) | Câu chủ đề, dòng phụ mục 1.2, một nút Liên hệ DTS, hình ba tầng có ba vùng liên kết | trang chủ khối 1 |
| Khối trang chủ | `KhoiLinhVucTrangChu` (+ `LuoiTheLinhVuc`, `TheLinhVuc` kiểu Phase 2, `TheNhomDai`), `KhoiNenTang` (chuỗi Đo → Kết nối → Phân tích → Tối ưu, `SoDoGiamSat`, `ManHinhGiamSatMinhHoa` nhãn "dữ liệu mô phỏng"), `QuyTrinh`, `KhoiDuAnTieuBieu`, `KhoiDoiNguKienThuc`, `KhoiLienHeTrangChu` | trang chủ khối 2–7 |
| Đầu trang con (`DauTrangCon`) | Nền tối, lưới hạt, hình riêng, đường dẫn (kèm dữ liệu có cấu trúc BreadcrumbList), tiêu đề, tên ở ngôn ngữ kia | mọi trang con |
| Khuôn nhóm / hạng mục (`pages/giai-phap/[ma].vue`) | Khuôn mục 5: tổng quan, hạng mục, nhu cầu, giải pháp và sơ đồ (`SoDoKienTruc` khi duyệt), phạm vi, kết quả, ứng dụng AI, sản phẩm, dự án / bài viết, câu hỏi, liên quan, nhãn công nghệ | 4 nhóm, 15 hạng mục |
| Trang tổng hợp theo nhãn (`KhuonTrangNhan`) | Gom hạng mục, bài viết theo nhãn | AI trong công nghiệp |
| Khuôn sản phẩm (`pages/san-pham/[ma].vue`) | Tổng quan, tính năng, bảng thông số (`data-bang-thong-so`), sơ đồ đấu nối, tài liệu, câu hỏi | DTS Gateway, DTS Monitor |
| Trang khung (`TrangKhung`, `KhoiTrangKhung`) | Đầu trang + khối chữ từ `content/trang-khung/`; khối toàn chỗ chờ tự ẩn ở chạy thật | Năng lực, Đội ngũ, Đối tác, Hỗ trợ… |
| Thẻ dự án, thẻ bài, dòng tài liệu, `NhanMau` | Nhãn MẪU trên dữ liệu mẫu (không hiện ở chạy thật) | Dự án, Kiến thức, Tài liệu, trang chủ |
| Câu hỏi thường gặp (`CauHoiThuongGap`) | Khối mở / đóng; trang riêng có dữ liệu có cấu trúc FAQPage (chỉ câu đã duyệt) | hạng mục, sản phẩm, Kiến thức |
| Biểu tượng lục giác (`BieuTuongLucGiac`) | Tự vẽ nét một lần (chờ duyệt) | Bảng duyệt hình |
| Biểu mẫu liên hệ, bản đồ (`BieuMauLienHe`, `BanDo`) | Mục 9 | Liên hệ |
| Dải kêu gọi (`DaiKeuGoi`), chân trang (`ChanTrang`) | Chân trang mục 3.2 (thông tin công ty, bốn liên kết pháp lý) | mọi trang |
| SEO chung (`app.vue`, `useDuLieuCauTruc`) | canonical, hreflang (chỉ bản đã dựng), og:image (ảnh chia sẻ), Organization | mọi trang |
| Bảng duyệt hình (`pages/noi-bo/duyet-hinh.vue`) | Hình và chuyển động chờ duyệt, chỉ bản thử | nội bộ |

Mỗi khối chính có công tắc trong `cai-dat.yml` (mục 5). Chuyển động theo bốn nguyên tắc mục 14.4 (tắt khi giảm chuyển động, dừng khi ra
khỏi màn hình).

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

- `05-website/tai-san/` (bản gốc SVG Phase 1, giữ nguyên) và `05-website/web/app/assets/hinh/`: hình ba tầng, hình đầu trang các trang con,
  sơ đồ giám sát điểm đo, hình thiết bị gateway; **tám hình lĩnh vực Phase 2 đã duyệt 30/11** (`p2-linh-vuc-<nhóm>.svg`,
  `p2-dau-trang-<nhóm>.svg`, sinh bằng `scripts/ve-hinh-phase-2.mjs`).
- Hình, chuyển động chờ duyệt (Đợt 2, 3 của Bảng duyệt hình): `app/assets/hinh-duyet/` — đầu trang Giải pháp, Sản phẩm, 16 biểu tượng lục
  giác, sơ đồ kể chuyện, sơ đồ kiến trúc 1.1–1.4, màn hình giám sát bản "sống". Chưa dùng ở trang thật.
- Biểu tượng lục giác đang dùng: `public/bieu-tuong/luc-giac-*.svg` (bộ Phase 1, trừ khiên đã bỏ).
- Logo: `public/logo-dts.png` đúng byte `01-goc/Logo_DTS.png` (mã SHA-256 trong `01-goc/SHA256SUMS.txt`); bản nhẹ `public/logo/`
  (`npm run tao-logo`). Bản vector `03-nhan-dien/logo/dts-logo.svg` bị cắt đỉnh chữ, **không dùng**.
- Biểu tượng trang (favicon) tạm thu nhỏ từ logo gốc, chờ duyệt.
- **Ảnh chia sẻ mạng xã hội** (bước 7, mục 16): `public/chia-se/<trang-chu|mã nhóm>-<vi|en>.png`, 1200 × 630, ghép từ hình đã duyệt + logo +
  tên công ty, tên nhóm (không chữ quảng cáo); tạo lại bằng `npm run tao-anh-chia-se`.
- Màn hình giám sát minh họa dựng bằng mã, số liệu mô phỏng (`app/utils/mo-phong-nang-luong.ts`).

Chưa có: ảnh thật (thiết bị DTS Gateway, màn hình phần mềm DTS Monitor, công trình, con người), file PDF hồ sơ năng lực, logo khách hàng /
đối tác (không trưng logo hãng khi chưa có quan hệ chính thức, mục 12.2).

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
