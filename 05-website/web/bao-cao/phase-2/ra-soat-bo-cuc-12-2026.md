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
