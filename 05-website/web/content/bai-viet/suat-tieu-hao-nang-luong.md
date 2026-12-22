---
# Phase 2, bước 5: bài 3 trong bảng mục 13 bản quyết định (thứ tự đăng 3; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
ma: suat-tieu-hao-nang-luong
ma_en: specific-energy-consumption
tieu_de:
  vi: "Suất tiêu hao năng lượng: cách tính và cách dùng để so sánh giữa các ca, các dây chuyền"
  en: "Specific energy consumption: how to calculate it and use it to compare shifts and lines"
ngay: "2026-12-22"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "Cách tính suất tiêu hao năng lượng theo sản lượng và cách dùng chỉ số này để so sánh hiệu quả sử dụng năng lượng giữa các ca, các dây chuyền."
  en: "How to calculate specific energy consumption per unit of output and use it to compare energy performance across shifts and lines."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 3
nhom: nang-luong
lien_quan:
  - do-dem-giam-sat-nang-luong
  - quan-ly-nang-luong-iso-50001
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "Suất tiêu hao năng lượng: cách tính và so sánh"
    en: "Specific Energy Consumption: Calculation and Comparison"
  mo_ta:
    vi: "Cách tính suất tiêu hao năng lượng theo sản lượng, cách chuẩn hóa số liệu và dùng chỉ số này để so sánh hiệu quả sử dụng năng lượng giữa các ca, các dây chuyền."
    en: "How to calculate specific energy consumption per unit of output, normalise the data and use it to compare energy performance across shifts and lines."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-suat-tieu-hao-nang-luong.svg
# 22/12/2026: duyệt bản tiếng Việt theo yêu cầu của chủ dự án (nội dung tra cứu được đã đối chiếu nguồn).
trang_thai:
  vi: da-duyet
  en: nhap
---

## Suất tiêu hao năng lượng là gì

Suất tiêu hao năng lượng (tiếng Anh: specific energy consumption, SEC) là lượng năng lượng tiêu thụ để tạo ra một đơn vị sản phẩm: số kWh điện cho một tấn sản phẩm, số mét khối khí nén cho một nghìn chi tiết, hoặc tổng năng lượng quy đổi cho một mét vuông vải. Khác với tổng tiêu thụ, chỉ số này tách ảnh hưởng của sản lượng ra khỏi số liệu năng lượng, nên dùng được để so sánh giữa các kỳ, các ca và các dây chuyền.

Trong hệ thống quản lý năng lượng theo ISO 50001, suất tiêu hao năng lượng là một dạng chỉ số hiệu quả năng lượng (EnPI) thường dùng, đi cùng với đường cơ sở năng lượng (EnB) để theo dõi mức cải thiện theo thời gian.

Trong các văn bản hiện hành của Bộ Công Thương, chỉ số này được gọi là mức sử dụng năng lượng (SEC). [Thông tư 64/2026/TT-BCT](https://moit.gov.vn/van-ban-phap-luat/van-ban-phap-quy/thong-tu-quy-dinh-ve-viec-lap-ke-hoach-bao-cao-thuc-hien-ke-hoach-su-dung-nang-luong-tiet-kiem-va-hieu-qua-ap-dung-mo-hi.html), có hiệu lực từ ngày 20/11/2026 và thay thế Thông tư 25/2020/TT-BCT, định nghĩa SEC là tổng mức năng lượng sử dụng để sản xuất một đơn vị sản phẩm. Thông tư yêu cầu cơ sở sử dụng năng lượng trọng điểm theo dõi SEC và thiết lập đường cơ sở năng lượng trong mô hình quản lý năng lượng. Một số ngành có thông tư riêng quy định định mức sử dụng năng lượng, ví dụ [sản xuất nhựa](https://luatvietnam.vn/cong-nghiep/van-ban-hop-nhat-13-vbhn-bct-2026-quy-dinh-dinh-muc-su-dung-nang-luong-nganh-nhua-429511-d5.html), sản xuất bia và đồ uống không cồn; mỗi thông tư nêu công thức tính và các hệ số quy đổi áp dụng cho ngành đó.

## Cách tính

Công thức cơ bản:

- Suất tiêu hao năng lượng = Năng lượng tiêu thụ trong kỳ / Sản lượng trong cùng kỳ.

Để kết quả dùng được, bốn điểm sau cần thống nhất trước khi tính:

1. **Ranh giới đo.** Năng lượng ở tử số phải là năng lượng của đúng phần sản xuất tạo ra sản lượng ở mẫu số: toàn nhà máy, một dây chuyền hay một công đoạn. Tiêu thụ chung như chiếu sáng nhà xưởng, máy nén khí cấp cho nhiều dây chuyền, văn phòng cần được quyết định là phân bổ theo một quy tắc cố định hay để riêng.
2. **Kỳ tính.** Năng lượng và sản lượng phải lấy trong cùng khoảng thời gian, chốt số ở cùng thời điểm. Khi tính theo ca, số đo năng lượng cần chốt đúng giờ đổi ca, không lấy theo ngày rồi chia đều.
3. **Đơn vị sản phẩm.** Nhà máy sản xuất nhiều mã hàng cần quy đổi sản lượng về một sản phẩm tiêu chuẩn, theo hệ số phản ánh mức tiêu thụ năng lượng của từng mã hàng. Hệ số này nên dựa trên số liệu đo, không dựa trên khối lượng hay giá trị sản phẩm.
4. **Quy đổi các dạng năng lượng.** Khi một quá trình dùng cả điện, nhiên liệu và hơi, tổng năng lượng được quy đổi về một đơn vị chung (kWh, GJ hoặc tấn dầu tương đương) theo hệ số quy đổi do cơ quan quản lý ban hành. Nên tính thêm suất tiêu hao riêng cho từng dạng năng lượng, vì mỗi dạng có giải pháp tiết kiệm khác nhau.

Khi quy đổi ra tấn dầu tương đương (TOE), có thể dùng [bảng hệ số chuyển đổi năng lượng áp dụng cho các cơ sở sử dụng năng lượng trọng điểm](https://tietkiemnangluong.com.vn/tin-tuc/tai-lieu/t25077/he-so-chuyen-doi-nang-luong-ap-dung-cho-cac-co-so-su-dung-nang-luong-trong-diem) do Bộ Công Thương công bố, ban hành kèm Công văn 3505/BCT-KHCN ngày 19/4/2011. Các hệ số này cũng được nêu tại Phụ lục I Thông tư 02/2014/TT-BCT ngày 16/01/2014. Một số hệ số chính:

| Dạng năng lượng | Đơn vị | Hệ số (TOE/đơn vị) |
|---|---|---|
| Điện | kWh | 0,0001543 |
| Than cốc | tấn | 0,70 đến 0,75 |
| Than cám loại 1, 2 | tấn | 0,70 |
| Than cám loại 3, 4 | tấn | 0,60 |
| Than cám loại 5, 6 | tấn | 0,50 |
| Dầu DO | tấn | 1,02 |
| Dầu DO | 1.000 lít | 0,88 |
| Dầu FO | tấn | 0,99 |
| Dầu FO | 1.000 lít | 0,94 |
| LPG | tấn | 1,09 |
| Khí tự nhiên | triệu m³ | 900 |

Theo bảng này, 1 triệu kWh điện tương đương 154,3 TOE. Với dạng năng lượng không có trong bảng, mẫu báo cáo của Thông tư 64/2026/TT-BCT yêu cầu ghi rõ loại năng lượng và nhiệt trị. Khi lập báo cáo gửi cơ quan quản lý, doanh nghiệp nên đối chiếu hệ số với hướng dẫn mới nhất của Bộ Công Thương.

## Vì sao không so sánh trực tiếp hai con số

Tiêu thụ năng lượng của một dây chuyền gồm hai phần:

- **Phần cố định (tiêu thụ nền):** chiếu sáng, thông gió, máy chạy không tải, hệ thống giữ nhiệt; gần như không đổi theo sản lượng.
- **Phần biến đổi:** tăng theo sản lượng, ví dụ năng lượng làm nóng, làm lạnh, gia công từng sản phẩm.

Vì có phần cố định, suất tiêu hao năng lượng tăng khi sản lượng thấp, dù cách vận hành không đổi. Một ca chạy ít hàng sẽ có suất tiêu hao cao hơn ca chạy đủ tải, và điều đó chưa nói lên ca nào vận hành kém hiệu quả hơn.

Cách xử lý thường dùng là lập mô hình quan hệ giữa năng lượng và sản lượng từ số liệu nhiều kỳ, dạng đường thẳng: Năng lượng = a + b × Sản lượng, trong đó a là tiêu thụ nền và b là năng lượng cho mỗi đơn vị sản phẩm. Khi có thêm biến ảnh hưởng rõ như nhiệt độ ngoài trời (với hệ thống lạnh) hay loại nguyên liệu, mô hình đưa thêm các biến đó vào. Mô hình này là một cách thường dùng để xác lập và chuẩn hóa đường cơ sở năng lượng. Hướng dẫn về cách thiết lập, sử dụng và duy trì chỉ số hiệu quả năng lượng và đường cơ sở năng lượng nêu ở [ISO 50006:2023](https://committee.iso.org/standard/79367.html).

## So sánh giữa các ca

1. Ghi số liệu năng lượng theo chu kỳ ngắn (15 phút hoặc 1 giờ) để chốt được đúng giờ đổi ca.
2. Lấy sản lượng từng ca từ hệ thống điều hành sản xuất hoặc báo cáo ca, cùng đơn vị sản phẩm tiêu chuẩn.
3. Tính suất tiêu hao năng lượng của từng ca.
4. So sánh mỗi ca với giá trị mô hình dự kiến ở cùng mức sản lượng. Chênh lệch giữa tiêu thụ thực tế và tiêu thụ dự kiến cho biết ca đó dùng nhiều hay ít năng lượng hơn mức thông thường.
5. Với các ca chênh lệch lớn, xem biểu đồ phụ tải của ca để tìm nguyên nhân: thời gian chạy không tải, khởi động lại sau dừng máy, thông số cài đặt khác nhau giữa các tổ vận hành.

## So sánh giữa các dây chuyền

Hai dây chuyền chỉ so sánh trực tiếp được khi cùng loại sản phẩm, cùng công nghệ và cùng ranh giới đo. Khi khác nhau, so sánh mỗi dây chuyền với chính mô hình của nó qua các kỳ, hoặc so sánh từng công đoạn tương đương thay vì cả dây chuyền. Phần tiêu thụ chung được phân bổ theo cùng một quy tắc cho mọi dây chuyền, để chênh lệch không đến từ cách phân bổ.

## Dùng chỉ số trong quản lý

- **Theo dõi định kỳ:** biểu đồ suất tiêu hao năng lượng theo ngày, tuần, tháng, kèm mức dự kiến từ mô hình, cho thấy xu hướng và các kỳ bất thường.
- **Cảnh báo:** đặt ngưỡng theo chênh lệch so với mức dự kiến, không theo giá trị tuyệt đối, để không báo nhầm khi sản lượng thấp.
- **Kiểm chứng giải pháp tiết kiệm:** so sánh tiêu thụ sau khi thực hiện giải pháp với tiêu thụ dự kiến theo mô hình trước khi thực hiện, ở cùng mức sản lượng.
- **Đặt mục tiêu:** mục tiêu cải thiện viết theo chỉ số đã chuẩn hóa, gắn với ranh giới đo và đơn vị sản phẩm đã thống nhất.

## Số liệu cần có

- Điểm đo năng lượng đặt tại ranh giới đã chọn: đầu vào của dây chuyền, công đoạn, các hệ thống phụ trợ dùng chung.
- Chu kỳ ghi số liệu đủ ngắn để chốt theo ca, đồng bộ thời gian giữa thiết bị đo và hệ thống ghi sản lượng.
- Sản lượng theo cùng chu kỳ, cùng đơn vị sản phẩm tiêu chuẩn.
- Ghi chú vận hành: dừng máy, đổi mã hàng, bảo trì, để giải thích các điểm bất thường trên biểu đồ.

## Nguồn tham khảo

1. [ISO 50001:2018, Energy management systems: Requirements with guidance for use](https://committee.iso.org/standard/69426.html), Tổ chức Tiêu chuẩn hóa Quốc tế (ISO).
2. [ISO 50006:2023, Energy management systems: Evaluating energy performance using energy performance indicators and energy baselines](https://committee.iso.org/standard/79367.html), Tổ chức Tiêu chuẩn hóa Quốc tế (ISO).
3. [Thông tư 64/2026/TT-BCT quy định về việc lập kế hoạch, báo cáo thực hiện kế hoạch sử dụng năng lượng tiết kiệm và hiệu quả; áp dụng mô hình quản lý năng lượng và thực hiện kiểm toán năng lượng](https://moit.gov.vn/van-ban-phap-luat/van-ban-phap-quy/thong-tu-quy-dinh-ve-viec-lap-ke-hoach-bao-cao-thuc-hien-ke-hoach-su-dung-nang-luong-tiet-kiem-va-hieu-qua-ap-dung-mo-hi.html), Bộ Công Thương.
4. [Hệ số chuyển đổi năng lượng áp dụng cho các cơ sở sử dụng năng lượng trọng điểm](https://tietkiemnangluong.com.vn/tin-tuc/tai-lieu/t25077/he-so-chuyen-doi-nang-luong-ap-dung-cho-cac-co-so-su-dung-nang-luong-trong-diem), Bộ Công Thương (Cổng thông tin Tiết kiệm năng lượng).
5. [Văn bản hợp nhất 13/VBHN-BCT năm 2026, Thông tư quy định định mức sử dụng năng lượng trong ngành công nghiệp sản xuất nhựa](https://luatvietnam.vn/cong-nghiep/van-ban-hop-nhat-13-vbhn-bct-2026-quy-dinh-dinh-muc-su-dung-nang-luong-nganh-nhua-429511-d5.html), Bộ Công Thương (bản đăng trên LuatVietnam).
6. [50001 Ready Navigator, Task 11: Energy Performance Indicators and Energy Baselines](https://navigator.lbl.gov/guidance/task/11), Bộ Năng lượng Hoa Kỳ (US DOE).
