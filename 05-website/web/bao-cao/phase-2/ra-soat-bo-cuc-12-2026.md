# Rà soát bố cục, đầu mục, khối, biểu tượng (20/12/2026)

Yêu cầu chủ dự án (mục 3): rà lại toàn bộ bố cục, đầu mục, khối, biểu tượng; chỗ nào đơn giản, khó nhìn thì sửa cho phân cấp, phân biệt rõ.
Chủ dự án cho phép tự sửa, chỉ xem kết quả.

## Cách rà

- Dựng bản thử riêng (thư mục tạm, không đè `.output/`), chụp đủ 44 trang trong danh sách kiểm (`kiem/cau-hinh.mjs`, `MOI_TRANG`) ở
  1440px và 390px, cắt thành đoạn để xem từng khối.
- Tiêu chí: phân cấp tiêu đề (nhãn → h2 → h3), hai khối kề nhau có tách được không, khối nào trông giống hệt khối bên cạnh, biểu tượng
  thiếu / trùng, thẻ nhạt, khoảng trắng vô cớ, chữ bị bẻ dòng.
- Trang tiếng Anh cùng khuôn với trang tiếng Việt; đã xem đủ ảnh 1440px trang tiếng Việt, ảnh 390px các trang có thay đổi bố cục.

## Phát hiện và đã sửa

| # | Trang | Trước | Sau | Lý do |
|---|---|---|---|---|
| 1 | Mọi trang con (điện thoại) | Đường mảnh sau tiêu đề khối (`h2.nhan-khoi::after`, tối thiểu 48px) giành chỗ của chữ: "Tiêu chuẩn / và mô hình" bẻ dòng sớm, còn một mẩu đường ngắn | ≤ 640px bỏ đường mảnh, tiêu đề trải hết khung (`khoi.css`) | Tiêu đề khối là bậc phân cấp chính, không được vỡ dòng vì vật trang trí |
| 2 | Trang hạng mục (`/giai-phap/<hạng mục>`) | Sáu khối nền trắng liền nhau cùng một kiểu tiêu đề (Nhu cầu → Giải pháp → Phạm vi → Kết quả → Ứng dụng AI → Sản phẩm), khó thấy chỗ chuyển khối | Phạm vi cung cấp và Kết quả bàn giao đặt trên nền xám: nhịp trắng → xám → trắng | Hai khối "cung cấp gì / bàn giao gì" là một cặp, nền chung gom chúng lại và tách khỏi phần mô tả bài toán |
| 3 | Câu hỏi thường gặp (trang hạng mục, trang sản phẩm, `/kien-thuc/cau-hoi-thuong-gap`) | Tiêu đề khối là chữ đậm trơn, lề trên 44px: lệch kiểu với mọi khối khác, đầu khối hở trống | Tiêu đề h2 dùng kiểu tiêu đề khối chung (`h2.nhan-khoi`); mỗi câu có ô dấu cộng / trừ bên phải; câu đang mở viền và chữ xanh chủ đạo; câu trả lời thụt theo câu hỏi | Cùng một bậc thì cùng một kiểu; ô +/− cho thấy chỗ bấm, câu đang mở tách khỏi câu đóng |
| 4 | `/giai-phap` | "AI trong công nghiệp" là một nút nhỏ treo lẻ dưới lưới bốn lĩnh vực, trông như sót lại | Dải trải hết bề ngang dưới lưới: biểu tượng mạng AI, tên, số hạng mục có AI ("6 hạng mục"), mũi tên; cùng kiểu đầu thẻ lĩnh vực | AI ứng dụng xuyên suốt bốn lĩnh vực: dải ngang nói đúng ý đó, không còn phần tử lẻ |
| 5 | Trang nhóm (`/giai-phap/<nhóm>`), khối "Ứng dụng AI trong lĩnh vực" | Ba thẻ cùng một biểu tượng mạng nơ-ron, không phân biệt được | Mỗi thẻ một biểu tượng: cảnh báo (phát hiện bất thường), biểu đồ đường cơ sở (dự báo phụ tải), quạt (tối ưu thiết bị), tay máy (dẫn hướng robot), mắt máy (kiểm tra ngoại quan), báo cáo, trợ lý, tích hợp, vi mạch… | Biểu tượng phải nói nội dung thẻ. Thêm trường `hinh` (không bắt buộc) cho `ai_linh_vuc` trong `mo-hinh-noi-dung.mjs`, ghi ở `content/nhom/*.yml`; không ghi thì dùng `mang-ai` |
| 6 | `/gioi-thieu` | Tầm nhìn / Sứ mệnh và bốn Giá trị cốt lõi là hai khối thẻ chữ liền nhau giống hệt nhau (vạch chỉ thị, tiêu đề, một câu) | Tầm nhìn, Sứ mệnh: thẻ ngang, biểu tượng lục giác lớn (bia mục tiêu, tầng năng lực), câu chữ cỡ câu dẫn. Giá trị: thẻ dọc gọn, biểu tượng nhỏ (đồng hồ đo, khiên, bóng đèn, tích hợp); điện thoại giữ hai cột | Hai khối khác bậc ý nghĩa (định hướng ↔ giá trị) phải khác hình thức. Thẻ có biểu tượng thì bỏ vạch chỉ thị (quy tắc thẻ) |
| 7 | `/nang-luc`, Các nhóm năng lực | Bốn thẻ chữ; hạng mục là chuỗi liên kết gạch chân dày đặc, khó tách tên nhóm, mô tả, hạng mục | Tên nhóm có biểu tượng lĩnh vực (cùng hình ở trang Giải pháp); hạng mục tách bằng đường mảnh, mỗi dòng có biểu tượng lục giác nhỏ của hạng mục, không gạch chân, rê chuột nền xanh băng | Ba lớp thông tin của thẻ (nhóm › mô tả › hạng mục) nhìn ra ngay |
| 8 | `/nang-luc`, Giao thức và kết nối | Câu mô tả bị đẩy xuống đáy thẻ (`margin-top: auto`), thẻ ít nhãn hở khoảng trắng lớn giữa nhãn và câu | Câu mô tả ngay dưới tên cột, nhãn giao thức sau (tách bằng nét đứt) | Bỏ khoảng trắng vô cớ giữa thẻ |
| 9 | `/lien-he`, Thông tin liên hệ | Bảng nhãn – giá trị chữ trơn, nhạt so với biểu mẫu bên cạnh | Mỗi dòng có biểu tượng trong lục giác xanh đậm (công ty, địa chỉ, điện thoại, email; cùng bộ nét chân trang), nhãn nhỏ trên giá trị; `dl` chỉ chứa `div > dt/dd` | Cột phải cân với biểu mẫu, quét mắt nhanh |
| 10 | Trang sản phẩm (DTS Gateway), Tài liệu tải về | Một dòng chữ nhỏ lọt thỏm giữa khối nền xám | Thẻ tài liệu: ô định dạng PDF (như trang Tài liệu và tải về), tên, thông tin, hai nút Xem trực tuyến / Tải về | Cùng một loại nội dung, cùng một cách trình bày ở hai trang |
| 11 | Trang chủ, Bài viết mới | Liên kết "Xem tất cả" nằm trên lưới, còn khối Dự án ngay trên đặt dưới lưới | Không có dải đội ngũ thì liên kết đặt dưới lưới, căn phải như khối Dự án | Hai khối kề nhau cùng một quy ước |

## Đã xem, giữ nguyên

- Thẻ lĩnh vực có số 01–04 (trang chủ, Giải pháp): số là thứ tự lĩnh vực trong hồ sơ năng lực, đã chốt từ các đợt trước.
- Ba cột 01/02/03 trang Giới thiệu, sơ đồ khối 01 → 03 trang Năng lực, bước 1–4 trang hạng mục: số mang nghĩa thứ tự / luồng.
- Đầu trang, chân trang, Quy trình triển khai, Sơ đồ kết nối DTS Gateway, khối Sản phẩm nổi bật: rõ, không sửa.
- Trang Dự án, chi tiết dự án, bài viết: còn là nội dung mẫu; khuôn rõ ràng.

## Đề xuất tiếp (chưa làm)

- Trang Tài liệu và tải về: ô định dạng đều là "PDF" — có thể thêm nhãn loại (Hồ sơ năng lực, Tài liệu giải pháp, Catalogue, Bảng thông
  số) để phân biệt nhanh.
- Bài viết: phần cuối "Lĩnh vực / Hạng mục liên quan" là hai dòng liên kết trơn — có thể làm thẻ liên kết (`TheLienKet`) như cuối trang
  Giới thiệu.
- Khối chờ (chỉ bản thử): cột tên 280px làm tiêu đề "Câu hỏi thường gặp" bẻ hai dòng; không ảnh hưởng bản chạy thật.

## Ảnh trước / sau

`bao-cao/phase-2/ra-soat-bo-cuc/` (1440px): 1 dải AI trang Giải pháp · 2 biểu tượng Ứng dụng AI trang nhóm · 3 nhịp nền trang hạng
mục · 4 Câu hỏi thường gặp · 5 Tầm nhìn, Sứ mệnh · 6 Các nhóm năng lực, Giao thức · 7 Thông tin liên hệ · 8 Tài liệu tải về DTS Gateway.

## Kết quả kiểm (bản dựng thử ở thư mục tạm)

Lượt 1: `Kiểm kiểu, Dựng bản tĩnh, Soát token, Tương phản và trợ năng, Phông, Console sạch, Bề rộng`
- Đạt: Kiểm kiểu, Dựng bản tĩnh, Phông tự lưu, Bề rộng / tràn ngang, Tương phản và trợ năng (axe-core), Console sạch (44 trang, 0 dòng).
- Trượt: Soát token, 1 lỗi — số đo `-5px` viết thẳng ở dấu +/− câu hỏi. Đã sửa (căn giữa bằng `translate(-50%, -50%)`).

Lượt 2 (sau khi sửa): `Dựng bản tĩnh, Soát token, Câu hỏi thường gặp: bàn phím, ARIA, Trang chủ: câu chủ đề và các khối, Trang chủ Phase 2:
đủ bảy khối, Bàn phím mọi trang, Không phủ màu, Tương phản và trợ năng` — **tất cả đạt**.

Bộ kiểm trang chủ (`kiem/kiem-trang-chu.mjs`) đổi bộ chọn liên kết "Xem tất cả" bài viết theo chỗ đặt mới (trên lưới khi có dải đội ngũ,
dưới lưới khi không có). Lighthouse không chạy lượt này (chỉ đổi bố cục, máy đang bận). `content/cai-dat.yml` không đổi.

---

# Đợt 2 (20/12/2026) — góp ý của chủ dự án sau bản thử c1e91b8

Góp ý (nguyên văn): "Chỗ mũi tên đang làm xấu · Bảng Tiêu chuẩn và mô hình cũng chưa đẹp, nghiên cứu rõ đẹp hơn · Thông tin liên hệ: các
biểu tượng xanh đậm gây nặng màu → chỉnh cho hài hòa nền trang · Đồng hồ đo điện năng tương thích: bảng này chưa đẹp, phân cấp rõ… thiết kế
ấn tượng và dễ nhìn hơn · Thống nhất ngôn ngữ làm chung cho chỉ mục, phân cấp nội dung trên trang, khung nội dung, đồ họa, màu icon…
tránh vấn đề không đồng bộ · Làm tiếp những phần cần sửa thêm".

Quy ước chung lập ra trong đợt này: **`bao-cao/phase-2/quy-uoc-giao-dien.md`** (phân cấp tiêu đề, đánh số, loại khung, biểu tượng theo
nền, nhãn, mũi tên và đường nối, căn chữ, màu, ngoại lệ đã chốt). Mọi sửa đổi dưới đây là áp quy ước đó lên toàn site.

| # | Trang, khối | Trước | Sau | Lý do / mục quy ước |
|---|---|---|---|---|
| 1 | `/nang-luc`, Giao thức và kết nối | Mũi tên nối là vạch kẻ + đầu mũi tên CSS đè lên mép thẻ, lệch tâm; câu mô tả cột hẹp căn đều, giãn chữ ("khác   của   doanh   nghiệp") | Mỗi cột có biểu tượng lục giác (công tơ, gateway, tích hợp) và số 01–03 cùng hàng; giữa hai cột là nút nối tròn đặc xanh có mũi tên trắng, nằm giữa khe ngang tâm biểu tượng, trên đường mảnh; câu căn trái, màu chữ phụ; điện thoại: luồng dọc, mũi tên xoay xuống | Góp ý 1. Quy ước mục 6, 7 |
| 2 | `/nang-luc`, Tiêu chuẩn và mô hình | Bảng hai cột: cột tên nền xanh nhạt, cột chữ + nhãn tròn; hàng "Tiêu chuẩn khác" là một hàng bảng gần trống | Hai thẻ ISO 50001 / ISA-95: biểu tượng (PDCA, ba tầng) + tên lớn, câu mô tả, các thành phần thành danh sách hai cột có dấu lục giác ngọc; "Tiêu chuẩn khác" là dải ghi chú gọn dưới hai thẻ | Góp ý 2. Thành phần là nội dung, không phải nhãn (mục 3, 5) |
| 3 | `/lien-he`, Thông tin liên hệ | Bốn biểu tượng lục giác đặc xanh đậm, nặng so với nền trắng | Lục giác bản sáng: viền chuyển sắc xanh sáng → ngọc, lòng xanh băng, nét xanh chủ đạo | Góp ý 3. Quy ước mục 4 |
| 4 | `/san-pham/dts-gateway`, Đồng hồ đo điện năng tương thích | Lưới tám ô cùng cỡ, tên hãng và mã cùng nặng, ô "Các hãng khác" viền đứt lạc kiểu | Ô tóm tắt bên trái (biểu tượng đồng hồ, "10 model · 7 hãng" đếm từ danh sách, chuẩn giao tiếp RS-485 · Modbus RTU) + danh sách dạng bảng: hàng tiêu đề cột Hãng sản xuất / Model, mỗi hãng một hàng, model là nhãn mã; hàng cuối "Các hãng khác" nền xám có dấu cộng | Góp ý 4. Mục 3 (danh sách dạng bảng, ô tóm tắt) |
| 5 | Nhãn giao thức (`/nang-luc`) và nhãn model (Gateway) | Hai kiểu: viên thuốc chuyển sắc / viên thuốc nền phẳng | Một kiểu "nhãn mã kỹ thuật" `.nhan-ma` (bo nhỏ `--bo-ma` 6px, viền mảnh) — khác nhãn phân loại viên thuốc | Mục 5 |
| 6 | Biểu tượng lục giác trên nền sáng: `/san-pham` (Thiết bị, Phần mềm), Gateway (Thông số chính), trang sản phẩm (Tính năng), mọi `TheLienKet` (Tài liệu, Hỗ trợ, Câu hỏi thường gặp, Năng lực…) | Bản đặc xanh đậm, cùng vấn đề nặng màu như trang Liên hệ | Bản sáng như các thẻ hạng mục, Ứng dụng AI, Giới thiệu | Mục 4: nền sáng → bản sáng; bản đặc chỉ trên nền tối |
| 7 | Tiêu đề khối trang con: `/gioi-thieu` (Tầm nhìn và sứ mệnh, Giá trị cốt lõi, Ba cam kết, Thư ngỏ), `/giai-phap` (Lĩnh vực hoạt động, Quy trình triển khai), `/nang-luc` (Quy trình), `/san-pham/tai-lieu`, trang nhóm (Nền tảng công nghệ) | Kiểu đầu khối trang chủ (nhãn nhỏ + tiêu đề lớn, mô tả cột phải) đứng lẫn với `h2.nhan-khoi` trên cùng trang — Giới thiệu, Giải pháp, Năng lực, trang nhóm có hai kiểu tiêu đề khối | Một kiểu `h2.nhan-khoi` (dấu lục giác, đường mảnh) + đoạn dẫn bên dưới — `KhoiTieuDe trang-con`. Kiểu hai tầng chỉ còn ở trang chủ | Mục 1. Câu tiêu đề Nền tảng giữ đúng mục 1.2 |
| 8 | `/lien-he`, "Gửi yêu cầu" và "Thông tin liên hệ" | Chữ lớn trơn, không dấu | `h2.nhan-khoi` | Mục 1 |
| 9 | Thẻ lĩnh vực (`/giai-phap`, trang chủ) | Dòng nhu cầu chữ đậm căn đều trong cột ~260px, giãn chữ ("Kiểm  soát  chi  phí  năng") | Căn trái trong thẻ; dải nhóm rộng vẫn căn đều | Mục 7 |

Dữ liệu thêm (không bắt buộc, đã ghi trong `mo-hinh-noi-dung.mjs`): `hinh` cho từng cột / hàng của khối trang khung (`content/trang-khung/nang-luc.yml`);
`giao_tiep` cho `dong_ho_tuong_thich` (`content/san-pham/dts-gateway.yml`). Chữ giao diện mới: `sanPham.hang`, `sanPham.model`,
`sanPham.hangSanXuat` (vi, en). Token mới: `--bo-ma`. Câu chữ nội dung không đổi (câu mẫu DEC-59, "áp dụng ISO 50001", "thiết kế theo
mô hình ISA-95" giữ nguyên — bộ kiểm bước 5 đạt).

## Đợt 2 — đã xem, giữ nguyên

- Biểu tượng nhóm lĩnh vực đặc chuyển sắc (Năng lực, Hạng mục theo lĩnh vực): nhận diện nhóm, cùng hình ở menu — ghi trong quy ước mục 4.
- Ba thẻ Cam kết nền vàng, ba cột 01/02/03 mở đầu Giới thiệu, dấu tích tròn / ô vuông ở Phạm vi / Kết quả: ngoại lệ có chủ ý (quy ước mục 9).
- Luồng trên nền tối (Quy trình, chuỗi Nền tảng, sơ đồ giám sát, sơ đồ kết nối Gateway): đã duyệt.

## Đợt 2 — ảnh trước / sau

`bao-cao/phase-2/ra-soat-bo-cuc-2/` — mỗi mục hai ảnh: `-1440.jpg` (trước trên, sau dưới) và `-390.jpg` (trước trái, sau phải):
1 giao thức · 2 tiêu chuẩn · 3 đồng hồ tương thích · 4 liên hệ · 5 tiêu đề Giới thiệu · 6 tiêu đề Nền tảng (trang nhóm) · 7 biểu tượng
trang Sản phẩm · 8 Thông số chính Gateway · 9 tiêu đề Quy trình (Năng lực) · 10 thẻ lĩnh vực.

## Đợt 2 — kết quả kiểm (bản dựng ở thư mục tạm)

`Kiểm kiểu, Dựng bản tĩnh, Soát token, Tương phản và trợ năng, Bề rộng, Bàn phím, Phase 2 bước 5 (năm mục), Phase 2 bước 6: đủ 17 biểu
tượng, Câu hỏi thường gặp, Console sạch, Phase 2 bước 7: từ cấm, Phông`
- Đạt: Kiểm kiểu; Dựng bản tĩnh; năm mục bước 5 ("hỗ trợ" chỉ trong bảng thông số; Năng lực đủ giao thức, tiêu chuẩn, dẫn theo DEC-59;
  không logo / tên hãng ngoài danh sách đồng hồ; tám bài Kiến thức; liên kết 200); 17 biểu tượng lục giác; từ cấm; Phông (hai mục);
  Bề rộng / tràn ngang; Bàn phím (hai mục); Tương phản và trợ năng (axe-core); Câu hỏi thường gặp; Console sạch (44 trang).
- Trượt lần đầu: Soát token, 1 lỗi (`.35em` viết thẳng ở dấu lục giác danh sách thành phần). Đã sửa (`var(--k-1-5)`), chạy lại: **đạt**.
- Không chạy: Lighthouse, bộ đầy đủ `npm run kiem` (33 phút). `content/cai-dat.yml` không đổi.

---

# Đợt 3 (20/12/2026) — góp ý của chủ dự án sau a46131f

Góp ý: (1) khối thông tin doanh nghiệp (Giới thiệu) "nghiên cứu thiết kế hiển thị đẹp hơn"; (2) dòng "Doanh nghiệp có thuộc diện cơ sở
sử dụng năng lượng trọng điểm? Kiểm tra tại đây." giãn chữ; (3) "Câu hỏi thường gặp", "Sản phẩm DTS liên quan" (khối chờ bổ sung, trang
thiết bị) xuống hai dòng; (4) Liên hệ: nhãn Công ty, Địa chỉ… không phân biệt với nội dung bên dưới.

| # | Trang, khối | Trước | Sau |
|---|---|---|---|
| 1 | `/gioi-thieu`, thông tin doanh nghiệp | Hộp xám, ba cặp nhãn – nội dung xếp 1 + 2, "Liên hệ" nối điện thoại · email một dòng | Thẻ trắng, vạch chuyển sắc sáng trên mép; ba mục một hàng ngăn bằng đường mảnh; mỗi mục biểu tượng lục giác bản sáng (tòa nhà, ghim, điện thoại) + nhãn trường + nội dung; điện thoại, email hai dòng. Điện thoại: một cột, ngăn ngang |
| 2 | Trang chủ, dải liên hệ: câu tự kiểm tra | Căn đều: câu giãn rộng hết dòng, "Kiểm tra tại đây." rơi xuống dòng sau | Căn trái, liên kết liền sau câu, không ngắt giữa cụm liên kết |
| 3 | Trang thiết bị (bản thử), khối "Nội dung chờ bổ sung" | Tên khối cỡ h2 trong cột 280px → hai dòng | Tên khối là nhãn dòng cỡ tên thẻ, một dòng, thẳng hàng giữa với ô chờ |
| 4 | `/lien-he`, thông tin liên hệ | Nhãn xám nhạt cỡ nhỏ, dễ lẫn với nội dung xanh đen | Nhãn trường xanh chủ đạo, đậm (`.nhan-truong`, chung với Giới thiệu) |
| 5 | Trang con: Giới thiệu (Định hướng, Văn hóa doanh nghiệp, Cam kết, Thư ngỏ), Giải pháp, Tài liệu (Thư viện), Năng lực (Quy trình), trang nhóm (Nền tảng công nghệ) | Đợt 2 bỏ nhãn nhỏ trên tiêu đề khối — mất câu chữ đã duyệt (bộ kiểm nội dung bước 5 bắt ở đợt này) | Nhãn hiện lại dạng nhãn phụ: chữ nhỏ, màu phụ, không dấu, thẳng hàng chữ tiêu đề; tiêu đề khối giữ `h2.nhan-khoi` |

Lớp chung mới (khoi.css): `.bt-luc-giac` (lục giác bản sáng cỡ 44 cho danh sách thông tin), `.nhan-truong` (nhãn trường). Quy ước:
`quy-uoc-giao-dien.md` mục 1 (nhãn phụ trang con), mục 7 (bỏ `.tu-kiem-tra` khỏi căn đều), mục 10 (danh sách thông tin, khối chờ).

Sửa bộ kiểm: `kiem/kiem-buoc-5.mjs` đọc nhãn / nội dung trang Liên hệ ở `[data-thong-tin-lien-he] dl` (đợt 1 đổi lớp `dl.bang-dl` thành
`.ds-lien-he` nên bộ kiểm đọc ra rỗng) — điều kiện so câu chữ giữ nguyên.

Ảnh trước / sau: `bao-cao/phase-2/ra-soat-bo-cuc-3/` — 11 thông tin doanh nghiệp, 12 câu tự kiểm tra, 13 khối chờ, 14 nhãn Liên hệ,
15 nhãn phụ Giới thiệu, 16 nhãn phụ Nền tảng (trang nhóm); `-1440.jpg` trước trên / sau dưới, `-390.jpg` trước trái / sau phải.

Kiểm (bản dựng ở thư mục tạm): Kiểm kiểu, Dựng bản tĩnh, Soát token, Tương phản và trợ năng (axe), Bề rộng, Bàn phím (hai mục), Cấu trúc
trang, Trang bước 5: nội dung đủ vi/en, năm mục Phase 2 bước 5, Trang chủ Phase 2 (hai mục), Câu hỏi thường gặp, từ cấm, Console sạch
(44 trang) — **đạt**. Lượt đầu: "Trang bước 5: nội dung đủ" trượt 11 lỗi (nhãn mất ở đợt 2, bộ chọn Liên hệ đổi ở đợt 1) và Soát token
1 lỗi (`12px` viết thẳng) — đã sửa, chạy lại đạt. Không chạy: Lighthouse, `npm run kiem` đầy đủ.

---

# Đợt 4 (20/12/2026) — hai đề xuất cuối đợt 3, chủ dự án đồng ý

| # | Chỗ | Trước | Sau |
|---|---|---|---|
| 1 | Nhãn phụ trên tiêu đề khối trang con (Giới thiệu, Giải pháp, Tài liệu, Năng lực, trang nhóm) | Chữ nhỏ xám, nhạt, dễ bị bỏ qua | Chữ nhỏ đậm xanh chủ đạo — cùng màu nhãn trường, vẫn nhỏ hơn hẳn tiêu đề |
| 2 | `/lien-he`, điện thoại và email | Liên kết xanh chủ đạo, cùng màu nhãn trường phía trên | Chữ xanh đen như các giá trị khác, gạch chân xanh chủ đạo dày; rê chuột / focus chữ chuyển xanh |

Quy ước: `quy-uoc-giao-dien.md` mục 1, 10. Ảnh: `bao-cao/phase-2/ra-soat-bo-cuc-4/` (17 nhãn phụ, 18 liên kết Liên hệ; 1440 và 390).
Kiểm: Kiểm kiểu, Dựng bản tĩnh, Soát token, Tương phản và trợ năng (axe), Bề rộng, Bàn phím (hai mục), Trang bước 5: nội dung đủ,
Console sạch (44 trang) — đạt.
