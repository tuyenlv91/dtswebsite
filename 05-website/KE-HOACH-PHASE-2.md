# Kế hoạch dựng Phase 2 – Website DTS

Lập 30/11/2026 theo `DTS-QUYET-DINH-PHASE-2.md` (mục 2, 3, 4, 6, 7, 12, 13, 14, 16) và DEC-39 đến DEC-67. Sửa lần 1 lúc 30/11 theo mười yêu cầu ở mục 18 của bản quyết định. **Bước 1 xong, bốn hình lĩnh vực đã được duyệt (30/11); bước 2–8 chờ chủ dự án duyệt bản sửa này.**

Quy ước chung cho mọi bước:
- Làm trên nhánh `phase-2` tách từ `web`; mỗi bước một commit, có phiếu trong `05-website/web/bao-cao/phase-2/`.
- Mục [CÒN MỞ] chỉ dựng khung; chỗ chưa có nội dung thật giữ ngoặc vuông ở cả hai ngôn ngữ. Không tự điền.
- Nội dung do Claude soạn (cột Phạm vi, câu chữ khối 2, bài Kiến thức) mang trạng thái `nhap`; tiếng Anh soạn sau khi tiếng Việt được duyệt (mục 7 điểm 8), trước đó giữ ngoặc vuông.
- Bảng CSV đóng băng (QUAN-TRI.md): sửa thẳng `content/`, không đụng CSV.
- Hình và chuyển động mới đi qua "Bảng duyệt hình" trước; chỉ hình đã duyệt mới vào trang chính.
- Bộ kiểm đầy đủ (`npm run kiem`, khoảng 33 phút) chạy ở cuối bước 4 và bước 7; các bước khác chạy mục kiểm liên quan. Bộ kiểm luôn phải xanh: mục nào chưa dùng được vì giao diện đang đổi thì đánh dấu tạm bỏ qua có ghi lý do (xem mục 3, điểm 12).
- Bảy phép thử ở mục 15.1 áp cho từng bước trước khi gửi duyệt.
- Đưa lên chạy thật không nằm trong kế hoạch này; đó là bước riêng theo mục 17.

## 1. Các bước

| Bước | Việc | Kết quả để chủ dự án xem |
|---|---|---|
| 1 | **Bảng duyệt hình** (mục 7 điểm 7, 14.1, 14.5). Trang nội bộ `/noi-bo/duyet-hinh` trên bản thử: không có trong menu, sơ đồ trang, chặn lập chỉ mục, không dựng ở chế độ chạy thật. Bày bốn hình lĩnh vực mới (Năng lượng vẽ mới, Tự động hóa vẽ mới, Phần mềm vẽ lại, bo mạch tách lớp) ở hai cỡ thật (thẻ lĩnh vực, đầu trang), có nút phát chuyển động, xem ở chế độ giảm chuyển động. Mỗi hình kèm dòng "vật thể / chuyển động / giải thích điều gì". Claude tự mở xem ở 1440 và 390 trước khi gửi | Đường dẫn trên dev.dts-tech.vn; duyệt từng hình đạt / sửa |
| 2 | **Mô hình nội dung, trạng thái và địa chỉ** (mục 2, 6, 7 điểm 1, 2, 4). Bộ `nhom` (4 nhóm) thay `linh-vuc`; 15 hạng mục (16 từ 02/12/2026: thêm 2.5 Tủ điện và tủ điều khiển, DEC-81, CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 14.2; bảng mục 2 của DTS-QUYET-DINH-PHASE-2.md chưa cập nhật vì file đang khóa sửa), trường `nhom`, `cong_nghe` (ai, iot, ban-sao-so), `lien_quan` (gồm ba cặp dễ nhầm ở mục 2.6). Mỗi nhóm, hạng mục, trang, sản phẩm, bài viết có **mã nội bộ** (tiếng Việt), **trường mã tiếng Anh** riêng và **trường `trang_thai` cho từng ngôn ngữ** (`nhap`, `da-duyet`; thay trường `en_da_duyet` của Phase 1). Bỏ danh sách mã lĩnh vực viết cứng. Trang `/giai-phap/<mã>` và `/en/solutions/<mã-en>` dùng chung cho nhóm và hạng mục; nút đổi ngôn ngữ nối hai địa chỉ qua mã nội bộ; bộ kiểm chặn trùng mã trong từng ngôn ngữ. Bộ sưu tập mới: san-pham, doi-tac, khach-hang, chung-chi, doi-ngu (có trường họ tên, ảnh để trống), cau-hoi. Xóa An toàn thông tin và hai hạng mục của nó. Bảng chuyển hướng 301 (mục 2.2 dưới đây) đặt trong một file, dùng chung cho máy chủ Node, máy chủ kiểm và bộ kiểm; đích chưa duyệt thì tự trỏ về trang cha. Hàm dùng chung "mục này có được hiện không" theo chế độ và trạng thái, để bước 3–5 chỉ việc gọi | Trang Giải pháp, 4 trang nhóm, 15 trang hạng mục dạng khung, cả hai địa chỉ |
| 3 | **Menu, chân trang, trang Giải pháp** (mục 2.5, 3.1, 7 điểm 3). Menu sáu mục và nút "Liên hệ"; bảng Giải pháp **bốn cột theo lĩnh vực**, co giãn 3–5 nhóm, **một liên kết "AI trong công nghiệp" ở chân bảng, không có dòng "Theo công nghệ"**; điện thoại thành nhóm gập. Chân trang theo mục 3.2. Lưới thẻ lĩnh vực co giãn 3–5. Trang "AI trong công nghiệp" tự gom hạng mục, bài viết mang nhãn `ai`; khuôn trang tổng hợp theo nhãn dựng một lần, tự bật khi nhãn có từ ba hạng mục nhưng không tự lên menu. Thẻ nhãn IoT công nghiệp dẫn về 4.2, Bản sao số dẫn về 3.3. Menu, bảng Giải pháp, lưới thẻ, chân trang đọc trạng thái: chế độ chạy thật bỏ mục chưa duyệt | Menu ở 1440 / 390 |
| 4 | **Trang chủ bảy khối** (mục 4, DEC-47, DEC-53, DEC-66). Câu chủ đề và dòng phụ mục 1.2; khối 2 bốn nhu cầu (mô tả nhóm Năng lượng ghi "năng lượng"); khối 3 chuỗi Đo → Kết nối → Phân tích → Tối ưu, câu "thu thập dữ liệu **từ các điểm đo**", danh mục giao thức giữ ngoặc vuông, sơ đồ giám sát đang có, màn hình giám sát minh họa dựng bằng mã, số liệu sinh tự động, nhãn "dữ liệu mô phỏng"; khối 4 câu chữ năm bước mới; khối 5 ba dự án mẫu nhãn MẪU, dải logo khách hàng / đối tác dạng khung; khối 6 đội ngũ ẩn danh theo nhóm, ba bài mới; khối 7 lời mời và liên kết công cụ tự kiểm tra (khung). Mỗi khối đọc trạng thái các mục bên trong; khối không còn mục nào ở chế độ chạy thật thì tự ẩn. Hình lĩnh vực mới chỉ vào khi bước 1 đã duyệt; chưa duyệt thì giữ hình cũ trừ hình Năng lượng cột đứng (để ô chờ) | Trang chủ vi; bộ kiểm đầy đủ lần 1 |
| 5 | **Sản phẩm, Về DTS, Kiến thức** (mục 3.2, 12, 13). Sản phẩm: trang tổng, DTS Gateway, DTS Monitor (bảng thông số chỉ khung `[cần kỹ sư DTS xác nhận]`, dòng "Mở rộng theo yêu cầu", bảng "Thiết bị đã kiểm thử kết nối" khung), Tài liệu và tải về, Hỗ trợ và bảo hành (khung). Về DTS: Giới thiệu, Năng lực và quy trình (danh sách giao thức, tiêu chuẩn mục 12.2, dẫn theo DEC-59), Đội ngũ (ẩn danh), Đối tác · Khách hàng · Chứng chỉ (dữ liệu mẫu nhãn MẪU). Kiến thức: **ba nhóm** (Bài viết kỹ thuật, Tin tức và sự kiện, Câu hỏi thường gặp) và Công cụ tự kiểm tra (khung); trang bài; **tạo đủ tám bài** mục 13, tác giả "Ban kỹ thuật DTS", trạng thái `nhap` ("chờ soát kỹ thuật"). Điều khoản sử dụng (khung), Sơ đồ trang | Từng trang vi |
| 6 | **Hình và chuyển động còn lại** (mục 14.2, 14.3), mỗi thứ qua Bảng duyệt hình trước: đầu trang Giải pháp (phiến tự động hóa thay khiên), đầu trang Sản phẩm (ghép gateway + màn hình phần mềm), lục giác cho đủ 15 hạng mục và một cho trang AI, sơ đồ kể chuyện theo cuộn, màn hình giám sát "sống", **khuôn sơ đồ kiến trúc động và sơ đồ cho bốn hạng mục năng lượng 1.1–1.4** (hạng mục khác chưa có sơ đồ, làm theo đợt nội dung), thẻ lĩnh vực: chuyển động trong hình chạy liên tục trên máy có chuột, trên điện thoại đứng yên và chạy một chu kỳ khi cuộn tới (đo hiệu năng ở bao-cao/phase-2/buoc-1.md), khi chọn vào thẻ dùng kiểu "Bừng sáng", bỏ viền năng lượng (chủ dự án chốt 30/11; đã làm sẵn trong `TheLinhVuc.vue`, thuộc tính `phase2`, bước 4 bật cho trang chủ và trang Giải pháp), lục giác tự vẽ nét. Bỏ hình An toàn thông tin, biểu tượng khiên | Bảng duyệt hình đợt 2, rồi trang thật |
| 7 | **Công tắc, chế độ, bộ kiểm, SEO kỹ thuật** (mục 6, 7 điểm 5, 6, 14.4, 16). `cai-dat.yml`: công tắc từng khối; chế độ `ban-thu` / `chay-that` (biến môi trường lúc dựng; trạng thái đã có từ bước 2). Bộ kiểm mới: ở chế độ chạy thật trang đã duyệt không còn MẪU và ngoặc vuông, trang nháp không được dựng và không có liên kết trỏ tới; trang chỉ có bản vi đã duyệt thì không dựng bản en và không có hreflang cho bản đó; soát từ cấm (mục 1.3, 1.4, DEC-51, mục 7 điểm 6); chữ "hỗ trợ" kèm tên giao thức chỉ có trong bảng thông số sản phẩm (DEC-59); mọi dòng 301 trả đúng mã và đích; không trùng mã. **Khung SEO:** dữ liệu có cấu trúc Organization, BreadcrumbList, Article, Product (không khai giá), FAQPage; `sitemap.xml`, canonical, hreflang chỉ gồm trang đã duyệt; bản thử chặn lập chỉ mục; liên kết nội bộ theo `lien_quan` và nhãn; ảnh chia sẻ cho trang chủ và từng nhóm. Bật lại các mục so ảnh đã tạm bỏ qua, với mốc mới chụp sau khi chủ dự án duyệt giao diện Phase 2. Bộ kiểm đầy đủ lần 2 và soát độc lập | Báo cáo Phase 2 |
| 8 | **Nội dung nháp** (mục 7 điểm 8, 13, 16). 4 trang nhóm, 15 trang hạng mục (16 từ 02/12/2026) theo quy tắc 1.3 và cột Phạm vi; con số, cam kết, điều luật để ngoặc vuông. **Kiến thức: soạn toàn văn bài 3, 2, 4; năm bài còn lại (1, 5, 6, 7, 8) có tiêu đề, tóm tắt, dàn ý;** bài 1 chờ đối chiếu Luật 77/2025/QH15. **Tiêu đề và mô tả SEO riêng cho từng trang** (trang hạng mục lấy tên hạng mục làm từ khóa chính). Mọi thứ ở trạng thái `nhap` | Nháp chờ duyệt |

Bước 1 độc lập với bước 2–8. Bước 2 là nền cho 3–5.

## 2. Địa chỉ và chuyển hướng 301

### 2.1. Địa chỉ mới

Mã tiếng Việt là mã nội bộ, duy nhất. Mã tiếng Anh lấy từ tên tiếng Anh ở mục 2 của bản quyết định (DEC-57); cột này là đề xuất, chủ dự án sửa được trước bước 2.

| Nhóm / hạng mục | Mã tiếng Việt | Mã tiếng Anh |
|---|---|---|
| Nhóm Quản lý và tối ưu năng lượng | `nang-luong` (giữ) | `energy-management` |
| 1.1 Đo đếm và giám sát năng lượng | `do-dem-giam-sat-nang-luong` | `energy-metering-monitoring` |
| 1.2 Hệ thống quản lý năng lượng theo ISO 50001 | `quan-ly-nang-luong-iso-50001` | `energy-management-system` |
| 1.3 Giải pháp tiết kiệm năng lượng | `tiet-kiem-nang-luong` | `energy-efficiency` |
| 1.4 Giải pháp tuân thủ cho cơ sở sử dụng năng lượng trọng điểm | `co-so-nang-luong-trong-diem` (trung tính, giữ được khi đổi tên thành "Kiểm toán năng lượng và tuân thủ quy định") | `key-energy-users-compliance` |
| Nhóm Tự động hóa công nghiệp | `tu-dong-hoa` | `industrial-automation` |
| 2.1 Hệ thống điều khiển và giám sát | `dieu-khien-giam-sat` | `control-scada-systems` |
| 2.2 Tự động hóa máy và dây chuyền | `tu-dong-hoa-may-day-chuyen` | `machine-line-automation` |
| 2.3 Thị giác máy và kiểm tra chất lượng | `thi-giac-may` | `machine-vision-inspection` |
| 2.4 Kho tự động và vận chuyển nội bộ | `kho-tu-dong` | `warehouse-automation` |
| Nhóm Phần mềm và chuyển đổi số | `phan-mem` (giữ) | `software-digital-transformation` |
| 3.1 Hệ thống điều hành sản xuất (MES) | `mes` | `manufacturing-execution-system` |
| 3.2 Tích hợp hệ thống và dữ liệu | `tich-hop-he-thong-du-lieu` | `system-data-integration` |
| 3.3 Nhà máy ảo và bản sao số | `nha-may-ao-ban-sao-so` | `virtual-factory-digital-twin` |
| 3.4 Trợ lý AI cho doanh nghiệp | `tro-ly-ai` | `enterprise-ai-assistant` |
| Nhóm Thiết kế và phát triển theo yêu cầu | `thiet-ke-theo-yeu-cau` | `custom-engineering` |
| 4.1 Phát triển phần mềm | `phat-trien-phan-mem` | `custom-software-development` |
| 4.2 Hệ thống nhúng và thiết bị IoT | `he-thong-nhung-iot` | `embedded-iot-devices` |
| 4.3 Điện tử công suất | `dien-tu-cong-suat` | `power-electronics` |
| Trang AI trong công nghiệp | `ai-trong-cong-nghiep` | `ai-in-industry` |

Mục mới khác: `/san-pham` (`/en/products`), `/san-pham/dts-gateway`, `/san-pham/dts-monitor` (tên sản phẩm giữ nguyên ở hai ngôn ngữ), `/san-pham/tai-lieu` (`downloads`), `/san-pham/ho-tro-bao-hanh` (`support`); `/kien-thuc` (`/en/knowledge`), `/kien-thuc/<bài>` (bài có mã tiếng Anh riêng như hạng mục), `/kien-thuc/cau-hoi-thuong-gap` (`faq`), `/kien-thuc/cong-cu-tu-kiem-tra` (`self-check`); `/gioi-thieu` (giữ), `/nang-luc` (`capabilities`), `/doi-ngu` (`team`), `/doi-tac` (`partners`, gồm Khách hàng, Chứng chỉ); `/dieu-khoan-su-dung` (`terms-of-use`), `/so-do-trang` (`sitemap`). `/du-an`, `/lien-he`, `/chinh-sach-bao-mat` giữ.

### 2.2. Danh sách chuyển hướng

Chỉ cho địa chỉ đã từng tồn tại ở Phase 1 (mục 7 điểm 2). Không lập chuyển hướng cho 13 hạng mục Phase 1: chưa hạng mục nào có trang riêng và website chưa từng chạy thật.

| # | Địa chỉ cũ | Chuyển tới | Ở chế độ chạy thật, nếu đích chưa duyệt |
|---|---|---|---|
| 1 | `/giai-phap/he-thong-nhung` | `/giai-phap/thiet-ke-theo-yeu-cau` | `/giai-phap` |
| 2 | `/giai-phap/an-toan-thong-tin` | `/giai-phap` | — |
| 3 | `/tin-tuc` | `/kien-thuc` | `/` |
| 4 | `/tin-tuc/<mã>` (sáu bài mẫu Phase 1) | `/kien-thuc` | `/` |
| 5 | `/tai-lieu` | `/san-pham/tai-lieu` | `/san-pham`, rồi `/` |
| 6 | `/en/solutions/nang-luong` | `/en/solutions/energy-management` | `/en/solutions` |
| 7 | `/en/solutions/phan-mem` | `/en/solutions/software-digital-transformation` | `/en/solutions` |
| 8 | `/en/solutions/he-thong-nhung` | `/en/solutions/custom-engineering` | `/en/solutions` |
| 9 | `/en/solutions/an-toan-thong-tin` | `/en/solutions` | — |
| 10 | `/en/news` | `/en/knowledge` | `/en` |
| 11 | `/en/news/<mã>` | `/en/knowledge` | `/en` |
| 12 | `/en/literature` | `/en/products/downloads` | `/en/products`, rồi `/en` |

Tổng 12 dòng (hai dòng có `<mã>` áp cho mọi bài). Khác bản trước:
- Bỏ 13 dòng hạng mục Phase 1 (dòng 3–15 cũ).
- Dòng 4 và 11 trỏ về trang Kiến thức chứ không về `/kien-thuc/<mã>`, vì sáu bài Phase 1 là bài mẫu, không chuyển sang Phase 2.
- Thêm ba dòng tiếng Anh cho trang nhóm (6, 7, 8), vì nhóm đổi sang mã tiếng Anh riêng. `/giai-phap/nang-luong` và `/giai-phap/phan-mem` giữ địa chỉ tiếng Việt nên không chuyển.

Cách làm: một file bảng chuyển hướng ghi đích mong muốn. Lúc dựng, mỗi dòng được giải đích theo chế độ: đích chưa duyệt thì lùi về trang cha đã duyệt gần nhất. Máy chủ Node trả 301 qua `routeRules` của Nitro (dev.dts-tech.vn và máy chủ thật đều chạy Node, TRIEN-KHAI.md); máy chủ tĩnh của bộ kiểm đọc cùng bảng; bộ kiểm gọi từng dòng, đòi mã 301 và đích đã duyệt.

## 3. Chỗ bản quyết định vênh với mã hiện có

| # | Bản quyết định | Mã / tài liệu hiện có | Xử lý |
|---|---|---|---|
| 1 | 7.1: `/giai-phap/<hang-muc>`, nhóm và hạng mục chung một tầng | Trang `giai-phap/[linhVuc]/[hangMuc].vue`; sổ quyết định còn đề xuất cũ `/giai-phap/<lĩnh-vực>/<hạng-mục>` | Gộp thành một trang `giai-phap/[ma].vue`; đề xuất cũ đã gạch trong sổ |
| 2 | DEC-57: địa chỉ tiếng Anh dùng mã tiếng Anh riêng | Quy ước Phase 1: mã giữ nguyên ở hai ngôn ngữ; i18n `customRoutes` chỉ dịch phần đầu địa chỉ | Trường mã tiếng Anh trong mô hình nội dung; trang `[ma].vue` tra theo mã của ngôn ngữ đang xem; nút đổi ngôn ngữ và hreflang nối qua mã nội bộ (bước 2) |
| 3 | 7 điểm 3: lưới, bảng menu co giãn 3–5 nhóm | `LuoiTheLinhVuc.vue` cố định 4 cột; mô hình viết cứng 4 mã lĩnh vực (`LINH_VUC` trong `mo-hinh-noi-dung.mjs`) | Lưới theo số nhóm; mã nhóm đọc từ `content/` |
| 4 | Mục 3.2, DEC-67: Kiến thức ba nhóm (Bài viết kỹ thuật, Tin tức và sự kiện, Câu hỏi thường gặp) | Bài viết có ba loại `tin-tuc`, `su-kien`, `kien-thuc` | Đổi danh sách loại thành `bai-viet-ky-thuat`, `tin-tuc-su-kien`; câu hỏi thường gặp là bộ riêng `cau-hoi`. Sáu bài mẫu Phase 1 bỏ |
| 5 | DEC-51: không nói chi phí | `cai-dat.yml` bước Thiết kế: "…phương án triển khai và **dự toán**" | Thay bằng câu chữ khối 4 mục 4 (năm bước mới, mỗi bước một câu) |
| 6 | Quy tắc 1: gọi khách là "doanh nghiệp" | "Quý khách" 11 chỗ (`vi.json` 8, `trang-chu.yml`, `giai-phap.yml`, `cai-dat.yml`) | Sửa hết; bộ kiểm từ cấm bắt lại |
| 7 | DEC-52: chưa viết DTS trực tiếp kiểm toán | Biểu mẫu Liên hệ có lựa chọn nhu cầu "Kiểm toán năng lượng", "An toàn thông tin"; hình `kiem-toan-nang-luong.svg` | Lựa chọn theo ba lĩnh vực + nhóm thiết kế; đổi tên hình theo hạng mục 1.4 |
| 8 | DEC-47: trang chủ bảy khối, không nêu riêng hạng mục nào | Trang chủ có khối "Giải pháp tiêu biểu" (giám sát điện năng, DEC-22) | Bỏ khối; sơ đồ giám sát chuyển vào khối 3 |
| 9 | 14.1: hình Năng lượng không dùng cột đứng | `linh-vuc-nang-luong.svg` là khối đo đếm có dãy cột thấp dần | Vẽ mới ở bước 1 |
| 10 | DEC-61: menu không có dòng "Theo công nghệ" | — | Đã sửa bước 3; không còn vênh |
| 11 | 9.4: sửa bảng `noi-dung-website.csv` | CSV đóng băng từ 25/11, `nhap-csv` từ chối ghi | Không sửa CSV; sửa `content/`. Sửa `DAC-TA-WEBSITE.md` theo Phase 2 ở cuối bước 7 |
| 12 | Phase 2 đổi bố cục trang chủ, trang nhóm, menu | Bộ kiểm có các mục "ảnh chụp và khung so với v9" (trang chủ, trang lĩnh vực, trang bước 5) và "console sạch 28 trang" đếm cứng | Từ bước 2, các mục này đánh dấu **tạm bỏ qua** trong bộ kiểm, kèm lý do và bước sẽ bật lại; bộ kiểm vẫn xanh nên lỗi thật không bị lẫn. Số trang của mục console đọc từ danh sách trang thay vì đếm cứng. Bật lại với mốc mới ở bước 7 |
| 13 | DEC-54: nêu đủ giao thức, tiêu chuẩn mục 12.2 | Mục 12.2 quy định chữ "hỗ trợ" chỉ dùng khi kỹ sư xác nhận đã chạy thật | Theo DEC-59: tiêu chuẩn dẫn bằng "áp dụng", "thiết kế theo"; giao thức dẫn bằng "thiết kế và tích hợp hệ thống sử dụng các giao thức…", "kết nối qua"; "hỗ trợ" chỉ trong bảng thông số sản phẩm; bộ kiểm soát |
| 14 | DEC-55: Claude soạn nháp tám bài | Bài 1 cần đối chiếu Luật 77/2025/QH15 | Theo DEC-60: toàn văn bài 3, 2, 4; năm bài còn lại dàn ý; bài 1 chờ đối chiếu luật |
| 15 | Mục 4 khối 6: "ba bài viết mới" | Chưa có bài đã duyệt | Bản thử hiện ba bài nháp; chế độ chạy thật tự ẩn khối con này cho tới khi có bài đã duyệt |
| 16 | Hồ sơ năng lực (`hsnl2.pdf`) | Theo bốn lĩnh vực DEC-28 | Ngoài phạm vi lượt này; ghi nhớ ở mục 9.4 của bản quyết định |
| 17 | DEC-62: trạng thái riêng từng ngôn ngữ | Phase 1 có trường `en_da_duyet` (đúng/sai) cho hạng mục | Thay bằng `trang_thai: { vi, en }` ở mọi bộ; chuyển giá trị cũ khi đổi mô hình |

## 4. Bốn câu hỏi lần trước: đã trả lời

| Câu hỏi | Trả lời | Đã đưa vào |
|---|---|---|
| 1. Địa chỉ tiếng Anh | Mã tiếng Anh riêng (DEC-57) | Bước 2, mục 2.1, 2.2 |
| 2. Dòng "Theo công nghệ" | Chỉ trang AI; nhãn IoT dẫn về 4.2, Bản sao số về 3.3; không có dòng trên menu (DEC-58, DEC-61) | Bước 3 |
| 3. Chữ dẫn giao thức, tiêu chuẩn | Tách hai loại (DEC-59) | Bước 5, 7; mục 3 điểm 13 |
| 4. Tám bài Kiến thức | Toàn văn bài 3, 2, 4; năm bài dàn ý (DEC-60) | Bước 5, 8 |

Một điểm mới cần chủ dự án xem: cột mã tiếng Anh ở mục 2.1, nhất là bốn mã nhóm. Sau khi chạy thật, đổi mã là phải thêm chuyển hướng.
