---
# Phase 2, bước 5: bài 7 trong bảng mục 13 bản quyết định (thứ tự đăng 7; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
# 20/12/2026: chủ dự án yêu cầu soạn toàn văn cả năm bài còn lại; thân bài theo dàn ý đã có, chờ soát kỹ thuật.
ma: doc-bieu-do-phu-tai
ma_en: reading-load-profiles
tieu_de:
  vi: "Đọc biểu đồ phụ tải: nhận diện công suất đỉnh và tiêu thụ nền"
  en: "Reading load profiles: identifying peak demand and base load"
ngay: "2026-12-22"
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
# 22/12/2026: duyệt bản tiếng Việt theo yêu cầu của chủ dự án (nội dung tra cứu được đã đối chiếu nguồn).
trang_thai:
  vi: da-duyet
  en: nhap
---

## Biểu đồ phụ tải là gì

Biểu đồ phụ tải thể hiện công suất tiêu thụ theo thời gian, mỗi điểm là công suất trung bình trong một chu kỳ ghi cố định (thường 15 hoặc 30 phút, chi tiết hơn là 1 phút). Biểu đồ của một điểm đo tổng cho biết cách cả nhà máy dùng điện; biểu đồ của một phụ tải cho biết cách một hệ thống vận hành. Trong quy định về quản lý nhu cầu điện (Thông tư số 07/2025/TT-BCT của Bộ Công Thương), đường phụ tải cơ sở của khách hàng sử dụng điện được xây dựng từ cơ sở dữ liệu đo đếm điện năng theo chu kỳ 30 phút.

Ba cách xem thường dùng:

- **Theo ngày:** 24 giờ, thấy rõ ca làm việc, giờ nghỉ, thời điểm khởi động.
- **Theo tuần:** so sánh ngày làm việc với ngày nghỉ, thấy tiêu thụ nền của những ngày không sản xuất.
- **Chồng nhiều ngày:** đặt các ngày cùng loại lên một trục thời gian để thấy dạng biểu đồ lặp lại và những ngày khác thường.

## Nhận diện công suất đỉnh

Công suất đỉnh là các giá trị cao nhất trên biểu đồ. Khi đọc, cần xem ba đặc điểm:

- **Thời điểm:** đỉnh xuất hiện lúc nào trong ngày, có trùng khung giờ cao điểm của hệ thống điện quốc gia không.
- **Độ dài:** đỉnh nhọn kéo dài một, hai chu kỳ ghi hay một đỉnh rộng kéo dài nhiều giờ.
- **Mức lặp lại:** đỉnh xuất hiện hằng ngày vào cùng giờ hay chỉ một số ngày.

Nguyên nhân thường gặp:

- nhiều phụ tải lớn khởi động cùng lúc vào đầu ca: máy nén khí, hệ thống lạnh, lò gia nhiệt;
- thời điểm đổi ca, khi ca trước chưa dừng hẳn và ca sau đã chạy;
- chạy bù sản lượng, chạy thêm thiết bị dự phòng;
- quá trình gia nhiệt ban đầu của lò, khuôn, bồn chứa.

Công suất đỉnh là căn cứ chính để chọn dung lượng máy biến áp, tiết diện cáp, áp tô mát. Đỉnh nằm trong khung giờ cao điểm còn làm tăng điện năng tiêu thụ ở khung giờ doanh nghiệp trả tiền điện cao nhất cho mỗi kWh, với khách hàng mua điện theo thời gian sử dụng trong ngày.

Khung giờ cao điểm, bình thường, thấp điểm của hệ thống điện quốc gia hiện được quy định tại [Quyết định số 963/QĐ-BCT ngày 22/4/2026 của Bộ Công Thương](https://moit.gov.vn/van-ban-phap-luat/quyet-dinh-ve-khung-gio-cao-diem-thap-diem-va-gio-binh-thuong-cua-he-thong-dien-quoc-gia.html), ban hành căn cứ Thông tư số 60/2025/TT-BCT ngày 02/12/2025. Theo [thông tin của Tập đoàn Điện lực Việt Nam](https://www.evn.com.vn/d/vi-VN/news/EVN-thong-tin-ve-viec-thuc-hien-chinh-sach-gia-dien-tu-ngay-1112026-60-134-510202), khung giờ này được áp dụng từ ngày 01/11/2026 cho khách hàng đủ điều kiện mua điện theo thời gian sử dụng trong ngày (ba khung giờ):

| Khung giờ | Thứ Hai đến thứ Bảy | Chủ nhật |
|---|---|---|
| Cao điểm | Từ 17h30 đến 22h30 (5 giờ/ngày) | Không có giờ cao điểm |
| Bình thường | Từ 06h00 đến 17h30 và từ 22h30 đến 24h00 (13 giờ/ngày) | Từ 06h00 đến 24h00 (18 giờ/ngày) |
| Thấp điểm | Từ 00h00 đến 06h00 (6 giờ/ngày) | Từ 00h00 đến 06h00 (6 giờ/ngày) |

Trước ngày 01/11/2026, khung giờ được áp dụng theo Thông tư số 16/2014/TT-BCT: cao điểm từ 09h30 đến 11h30 và từ 17h00 đến 20h00 các ngày từ thứ Hai đến thứ Bảy, thấp điểm từ 22h00 đến 04h00 sáng hôm sau. Khi đọc biểu đồ của các kỳ trước thời điểm này, doanh nghiệp cần đối chiếu với khung giờ cũ. Quyết định số 963/QĐ-BCT cũng giao Tập đoàn Điện lực Việt Nam rà soát, đề xuất khung giờ hằng năm hoặc khi biểu đồ phụ tải của hệ thống điện thay đổi, vì vậy doanh nghiệp nên đối chiếu với thông báo mới nhất của đơn vị bán điện.

## Nhận diện tiêu thụ nền

Tiêu thụ nền là công suất còn lại khi không sản xuất: ban đêm giữa hai ca, ngày nghỉ, thời gian dừng máy. Trên biểu đồ tuần, tiêu thụ nền là mức thấp nhất mà biểu đồ không xuống dưới được.

Nguồn tiêu thụ nền thường gặp:

- chiếu sáng nhà xưởng, kho bãi, khu vực ngoài trời;
- thông gió, điều hòa không khí chạy liên tục;
- máy nén khí chạy để bù rò rỉ trên đường ống khi không có thiết bị nào dùng khí;
- thiết bị ở chế độ chờ, máy chạy không tải, bộ gia nhiệt giữ nhiệt;
- tổn hao không tải của máy biến áp, khi điểm đo đặt ở phía sơ cấp.

Một cách đánh giá nhanh: so sánh công suất nền với công suất trung bình khi sản xuất. Tỷ lệ này cao cho thấy một phần đáng kể điện năng không gắn với sản lượng; tiêu thụ nền tăng dần qua các tháng thường do rò rỉ khí nén hoặc thiết bị không được tắt.

## Các dạng biểu đồ thường gặp

- **Đỉnh nhọn ngắn:** nhiều phụ tải khởi động đồng thời hoặc phụ tải lớn chạy theo chu kỳ (máy ép, lò cảm ứng). Hướng xem xét: trình tự khởi động, thời điểm chạy.
- **Nền cao:** tiêu thụ ngoài giờ sản xuất lớn. Hướng xem xét: các nguồn tiêu thụ nền ở trên, đo riêng máy nén khí và hệ thống điều hòa.
- **Bậc thang theo ca:** mỗi ca một mức công suất. Chênh lệch giữa các ca cùng sản lượng gợi ý khác biệt trong cách vận hành giữa các tổ.
- **Dao động liên tục:** phụ tải đóng cắt liên tục, như máy nén khí chạy chế độ có tải, không tải, hệ thống lạnh đóng cắt theo nhiệt độ. Hướng xem xét: chế độ điều khiển, dung lượng thiết bị so với nhu cầu.
- **Biểu đồ ngày nghỉ gần giống ngày làm việc:** thiết bị không được tắt theo lịch sản xuất.

## Từ biểu đồ đến giải pháp

- **Khởi động tuần tự:** sắp xếp thứ tự và khoảng cách khởi động các phụ tải lớn đầu ca để giảm đỉnh.
- **Dịch chuyển phụ tải:** chuyển các phụ tải có thể chạy lệch giờ (bơm cấp nước vào bể chứa, sạc xe nâng, gia nhiệt tích trữ) ra khỏi khung giờ cao điểm. Dịch chuyển phụ tải điện từ giờ cao điểm sang giờ thấp điểm cũng là một chương trình quản lý nhu cầu điện được quy định tại [Thông tư số 07/2025/TT-BCT](https://moit.gov.vn/tin-tuc/thong-bao/thong-tu-cua-bo-truong-bo-cong-thuong-quy-dinh-ve-thuc-hien-quan-ly-nhu-cau-dien.html).
- **Tắt theo lịch:** tắt chiếu sáng, thông gió, thiết bị chờ ngoài giờ sản xuất; điều khiển theo lịch hoặc theo tín hiệu sản xuất.
- **Xử lý rò rỉ khí nén:** đo tiêu thụ của máy nén khí khi không sản xuất để ước lượng lưu lượng rò rỉ, khoanh vùng và sửa chữa. [Sổ tay hệ thống khí nén của Bộ Năng lượng Hoa Kỳ](https://www.energy.gov/sites/prod/files/2016/03/f30/Improving%20Compressed%20Air%20Sourcebook%20version%203.pdf) mô tả cách ước lượng tỷ lệ rò rỉ từ thời gian máy nén chạy có tải và không tải khi không có thiết bị nào dùng khí.
- **Điều khiển công suất theo nhu cầu:** biến tần cho bơm, quạt, máy nén khí có tải thay đổi.

Sau mỗi giải pháp, so sánh biểu đồ trước và sau ở cùng loại ngày và cùng mức sản lượng để kiểm chứng kết quả; dùng thêm suất tiêu hao năng lượng khi sản lượng hai kỳ khác nhau.

## Số liệu cần có

- **Chu kỳ ghi:** 15 hoặc 30 phút cho phân tích theo ngày, tuần; 1 phút khi cần thấy rõ các lần khởi động, đóng cắt.
- **Điểm đo:** điểm đo tổng của nhà máy và điểm đo các phụ tải lớn, để tách được phần nào của đỉnh hay của nền thuộc về hệ thống nào.
- **Thời gian đồng bộ** giữa các thiết bị đo, để chồng được biểu đồ các điểm đo lên nhau.
- **Ghi chú vận hành:** lịch sản xuất, ngày nghỉ, dừng máy, bảo trì, để giải thích được các điểm bất thường.

## Nguồn tham khảo

1. [Quyết định số 963/QĐ-BCT ngày 22/4/2026 về khung giờ cao điểm, thấp điểm và giờ bình thường của hệ thống điện quốc gia](https://moit.gov.vn/van-ban-phap-luat/quyet-dinh-ve-khung-gio-cao-diem-thap-diem-va-gio-binh-thuong-cua-he-thong-dien-quoc-gia.html), Bộ Công Thương.
2. [Thông tư số 60/2025/TT-BCT ngày 02/12/2025](https://moit.gov.vn/van-ban-phap-luat/thong-tu-quy-dinh-ve-thuc-hien-gia-ban-dien2.html), Bộ Công Thương.
3. [Thông tin về khung giờ cao điểm, thấp điểm áp dụng từ ngày 01/11/2026](https://www.evn.com.vn/d/vi-VN/news/EVN-thong-tin-ve-viec-thuc-hien-chinh-sach-gia-dien-tu-ngay-1112026-60-134-510202), Tập đoàn Điện lực Việt Nam (EVN).
4. [Thông tư số 07/2025/TT-BCT ngày 01/02/2025 quy định về thực hiện quản lý nhu cầu điện](https://moit.gov.vn/tin-tuc/thong-bao/thong-tu-cua-bo-truong-bo-cong-thuong-quy-dinh-ve-thuc-hien-quan-ly-nhu-cau-dien.html), Bộ Công Thương.
5. [Improving Compressed Air System Performance: A Sourcebook for Industry, Third Edition](https://www.energy.gov/sites/prod/files/2016/03/f30/Improving%20Compressed%20Air%20Sourcebook%20version%203.pdf), Bộ Năng lượng Hoa Kỳ (U.S. Department of Energy).
6. [Quantifying Changes in Building Electricity Use, with Application to Demand Response (LBNL-4944E)](https://eta-publications.lbl.gov/sites/default/files/LBNL-4944E.pdf), Phòng thí nghiệm Quốc gia Lawrence Berkeley (LBNL).
