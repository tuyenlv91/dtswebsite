---
# Phase 2, bước 5: bài 7 trong bảng mục 13 bản quyết định (thứ tự đăng 7; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
# 20/12/2026: chủ dự án yêu cầu soạn toàn văn cả năm bài còn lại; thân bài theo dàn ý đã có, chờ soát kỹ thuật.
ma: doc-bieu-do-phu-tai
ma_en: reading-load-profiles
tieu_de:
  vi: "Đọc biểu đồ phụ tải: nhận diện công suất đỉnh và tiêu thụ nền"
  en: "Reading load profiles: identifying peak demand and base load"
ngay:
  vi: "[Ngày đăng]"
  en: "[Publication date]"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "Cách đọc biểu đồ phụ tải để nhận diện công suất đỉnh, tiêu thụ nền và các khoảng thời gian tiêu thụ bất thường."
  en: "How to read a load profile to identify peak demand, base load and periods of abnormal consumption."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 7
nhom: nang-luong
lien_quan:
  - do-dem-giam-sat-nang-luong
  - tiet-kiem-nang-luong
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "Đọc biểu đồ phụ tải: nhận diện công suất đỉnh, tiêu thụ nền"
    en: "Reading Load Profiles: Peak Demand and Base Load"
  mo_ta:
    vi: "Cách đọc biểu đồ phụ tải điện của nhà máy để nhận diện công suất đỉnh, tiêu thụ nền ngoài giờ sản xuất và các dấu hiệu cho thấy cơ hội tiết kiệm năng lượng."
    en: "How to read a factory electrical load profile to identify peak demand, base load outside production hours and signs of energy saving opportunities."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-doc-bieu-do-phu-tai.svg
trang_thai:
  vi: nhap
  en: nhap
---

## Biểu đồ phụ tải là gì

Biểu đồ phụ tải thể hiện công suất tiêu thụ theo thời gian, mỗi điểm là công suất trung bình trong một chu kỳ ghi cố định (thường 15 phút, chi tiết hơn là 1 phút). Biểu đồ của một điểm đo tổng cho biết cách cả nhà máy dùng điện; biểu đồ của một phụ tải cho biết cách một hệ thống vận hành.

Ba cách xem thường dùng:

- **Theo ngày:** 24 giờ, thấy rõ ca làm việc, giờ nghỉ, thời điểm khởi động.
- **Theo tuần:** so sánh ngày làm việc với ngày nghỉ, thấy tiêu thụ nền của những ngày không sản xuất.
- **Chồng nhiều ngày:** đặt các ngày cùng loại lên một trục thời gian để thấy dạng biểu đồ lặp lại và những ngày khác thường.

## Nhận diện công suất đỉnh

Công suất đỉnh là các giá trị cao nhất trên biểu đồ. Khi đọc, cần xem ba đặc điểm:

- **Thời điểm:** đỉnh xuất hiện lúc nào trong ngày, có trùng khung giờ cao điểm của lưới điện không.
- **Độ dài:** đỉnh nhọn kéo dài một, hai chu kỳ ghi hay một đỉnh rộng kéo dài nhiều giờ.
- **Mức lặp lại:** đỉnh xuất hiện hằng ngày vào cùng giờ hay chỉ một số ngày.

Nguyên nhân thường gặp:

- nhiều phụ tải lớn khởi động cùng lúc vào đầu ca: máy nén khí, hệ thống lạnh, lò gia nhiệt;
- thời điểm đổi ca, khi ca trước chưa dừng hẳn và ca sau đã chạy;
- chạy bù sản lượng, chạy thêm thiết bị dự phòng;
- quá trình gia nhiệt ban đầu của lò, khuôn, bồn chứa.

Công suất đỉnh quyết định dung lượng máy biến áp, tiết diện cáp, áp tô mát cần có. Đỉnh nằm trong khung giờ cao điểm còn làm tăng điện năng tiêu thụ ở khung giờ này.

::cho-noi-dung{chu="[cần dẫn văn bản hiện hành quy định khung giờ cao điểm, bình thường, thấp điểm của hệ thống điện]"}
::

## Nhận diện tiêu thụ nền

Tiêu thụ nền là công suất còn lại khi không sản xuất: ban đêm giữa hai ca, ngày nghỉ, thời gian dừng máy. Trên biểu đồ tuần, tiêu thụ nền là mức thấp nhất mà biểu đồ không xuống dưới được.

Nguồn tiêu thụ nền thường gặp:

- chiếu sáng nhà xưởng, kho bãi, khu vực ngoài trời;
- thông gió, điều hòa không khí chạy liên tục;
- máy nén khí chạy để bù rò rỉ trên đường ống khi không có thiết bị nào dùng khí;
- thiết bị ở chế độ chờ, máy chạy không tải, bộ gia nhiệt giữ nhiệt;
- máy biến áp không tải.

Một cách đánh giá nhanh: so sánh công suất nền với công suất trung bình khi sản xuất. Tỷ lệ này cao cho thấy một phần đáng kể điện năng không gắn với sản lượng; tiêu thụ nền tăng dần qua các tháng thường do rò rỉ khí nén hoặc thiết bị không được tắt.

## Các dạng biểu đồ thường gặp

- **Đỉnh nhọn ngắn:** nhiều phụ tải khởi động đồng thời hoặc phụ tải lớn chạy theo chu kỳ (máy ép, lò cảm ứng). Hướng xem xét: trình tự khởi động, thời điểm chạy.
- **Nền cao:** tiêu thụ ngoài giờ sản xuất lớn. Hướng xem xét: các nguồn tiêu thụ nền ở trên, đo riêng máy nén khí và hệ thống điều hòa.
- **Bậc thang theo ca:** mỗi ca một mức công suất. Chênh lệch giữa các ca cùng sản lượng gợi ý khác biệt trong cách vận hành giữa các tổ.
- **Dao động liên tục:** phụ tải đóng cắt liên tục, như máy nén khí điều khiển đóng cắt tải, hệ thống lạnh đóng cắt theo nhiệt độ. Hướng xem xét: chế độ điều khiển, dung lượng thiết bị so với nhu cầu.
- **Biểu đồ ngày nghỉ gần giống ngày làm việc:** thiết bị không được tắt theo lịch sản xuất.

## Từ biểu đồ đến giải pháp

- **Khởi động tuần tự:** sắp xếp thứ tự và khoảng cách khởi động các phụ tải lớn đầu ca để giảm đỉnh.
- **Dịch chuyển phụ tải:** chuyển các phụ tải có thể chạy lệch giờ (bơm cấp nước vào bể chứa, sạc xe nâng, gia nhiệt tích trữ) ra khỏi khung giờ cao điểm.
- **Tắt theo lịch:** tắt chiếu sáng, thông gió, thiết bị chờ ngoài giờ sản xuất; điều khiển theo lịch hoặc theo tín hiệu sản xuất.
- **Xử lý rò rỉ khí nén:** đo tiêu thụ của máy nén khí khi không sản xuất để ước lượng lưu lượng rò rỉ, khoanh vùng và sửa chữa.
- **Điều khiển công suất theo nhu cầu:** biến tần cho bơm, quạt, máy nén khí có tải thay đổi.

Sau mỗi giải pháp, so sánh biểu đồ trước và sau ở cùng loại ngày và cùng mức sản lượng để kiểm chứng kết quả; dùng thêm suất tiêu hao năng lượng khi sản lượng hai kỳ khác nhau.

## Số liệu cần có

- **Chu kỳ ghi:** 15 phút cho phân tích theo ngày, tuần; 1 phút khi cần thấy rõ các lần khởi động, đóng cắt.
- **Điểm đo:** điểm đo tổng của nhà máy và điểm đo các phụ tải lớn, để tách được phần nào của đỉnh hay của nền thuộc về hệ thống nào.
- **Thời gian đồng bộ** giữa các thiết bị đo, để chồng được biểu đồ các điểm đo lên nhau.
- **Ghi chú vận hành:** lịch sản xuất, ngày nghỉ, dừng máy, bảo trì, để giải thích được các điểm bất thường.
