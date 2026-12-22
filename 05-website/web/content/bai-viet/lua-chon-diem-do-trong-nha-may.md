---
# Phase 2, bước 5: bài 5 trong bảng mục 13 bản quyết định (thứ tự đăng 5; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
# 20/12/2026: chủ dự án yêu cầu soạn toàn văn cả năm bài còn lại; thân bài theo dàn ý đã có, chờ soát kỹ thuật.
ma: lua-chon-diem-do-trong-nha-may
ma_en: choosing-metering-points
tieu_de:
  vi: "Lựa chọn điểm đo trong nhà máy: nên đo ở đâu trước"
  en: "Choosing metering points in a plant: where to measure first"
ngay: "2026-12-22"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "Các căn cứ để chọn và sắp thứ tự điểm đo khi bắt đầu đo đếm năng lượng trong nhà máy."
  en: "How to select and prioritise metering points when starting energy metering in a plant."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 5
nhom: nang-luong
lien_quan:
  - do-dem-giam-sat-nang-luong
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "Lựa chọn điểm đo năng lượng trong nhà máy: đo ở đâu trước"
    en: "Choosing Energy Metering Points in a Factory"
  mo_ta:
    vi: "Cách lựa chọn điểm đo năng lượng trong nhà máy: bắt đầu từ đâu, ưu tiên phụ tải nào, mức chi tiết cần thiết và cách mở rộng hệ thống đo đếm theo từng giai đoạn."
    en: "How to choose energy metering points in a factory: where to start, which loads to prioritise, the level of detail needed and how to extend metering in stages."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-lua-chon-diem-do-trong-nha-may.svg
# 22/12/2026: duyệt bản tiếng Việt theo yêu cầu của chủ dự án (nội dung tra cứu được đã đối chiếu nguồn).
trang_thai:
  vi: da-duyet
  en: nhap
---

## Mục tiêu đo quyết định điểm đo

Danh sách điểm đo được chọn từ câu hỏi doanh nghiệp cần trả lời bằng số liệu, không từ sơ đồ điện. ISO 50001 cũng tiếp cận theo hướng này khi yêu cầu tổ chức lập kế hoạch thu thập dữ liệu năng lượng. Bốn mục tiêu thường gặp, mỗi mục tiêu cần một kiểu điểm đo khác nhau:

- **Phân bổ tiêu thụ** cho khu vực, phân xưởng, bộ phận: cần điểm đo tại đầu vào của từng khu vực.
- **Tính suất tiêu hao năng lượng (SEC)** theo dây chuyền, sản phẩm: cần điểm đo bao trọn đúng ranh giới dây chuyền tạo ra sản lượng. ISO 50006 hướng dẫn cách thiết lập chỉ số hiệu quả năng lượng và đường cơ sở năng lượng từ các số liệu này.
- **Phát hiện tiêu thụ bất thường:** cần điểm đo tại các phụ tải lớn, ghi theo chu kỳ ngắn để thấy được thay đổi trong ngày.
- **Số liệu cho kế hoạch, báo cáo năng lượng theo quy định** (với cơ sở sử dụng năng lượng trọng điểm): cần tổng tiêu thụ từng dạng năng lượng của cơ sở và số liệu kiểm chứng kết quả các giải pháp tiết kiệm. [Thông tư 64/2026/TT-BCT](https://moit.gov.vn/van-ban-phap-luat/van-ban-phap-quy/thong-tu-quy-dinh-ve-viec-lap-ke-hoach-bao-cao-thuc-hien-ke-hoach-su-dung-nang-luong-tiet-kiem-va-hieu-qua-ap-dung-mo-hi.html) của Bộ Công Thương còn yêu cầu cơ sở duy trì hệ thống đo đếm để thống kê tiêu thụ các dạng năng lượng hằng tháng, tính SEC, thiết lập đường cơ sở năng lượng và lập bảng cân bằng năng lượng.

Khi mục tiêu đã rõ, mỗi điểm đo trong danh sách phải trả lời được một câu hỏi cụ thể. Điểm đo không phục vụ mục tiêu nào thì để sang giai đoạn sau.

## Bắt đầu từ đâu

### Điểm đo tổng

Điểm đo đầu tiên là đầu vào của từng dạng năng lượng: điện tại phía hạ áp hoặc trung áp của trạm biến áp, nước cấp, nhiên liệu cho lò hơi, lò nung, hơi mua ngoài. Số liệu điểm đo tổng được đối chiếu với hóa đơn để kiểm tra độ tin cậy của cả hệ thống đo.

### Phụ tải tiêu thụ lớn

Trong phần lớn nhà máy, một số ít hệ thống chiếm phần lớn tổng tiêu thụ. Trong ISO 50001, các hạng mục tiêu thụ nhiều năng lượng hoặc có tiềm năng cải thiện lớn được gọi là sử dụng năng lượng đáng kể (SEU); [hướng dẫn 50001 Ready của Bộ Năng lượng Hoa Kỳ](https://navigator.lbl.gov/guidance/task/9) cho biết phần lớn tổ chức xác định SEU từ các hệ thống, thiết bị tiêu thụ nhiều năng lượng nhất. Các hệ thống thường đứng đầu:

- máy nén khí;
- hệ thống lạnh, điều hòa không khí, tháp giải nhiệt;
- lò hơi, lò nung, lò sấy;
- bơm và quạt công suất lớn;
- máy ép, máy đùn, máy gia công có động cơ công suất lớn.

Cách chọn nhanh: liệt kê phụ tải theo công suất đặt, hệ số mang tải và số giờ chạy, ước tính điện năng mỗi phụ tải trong năm, sắp xếp giảm dần và đo trước các phụ tải chiếm phần lớn tổng tiêu thụ.

### Cân bằng năng lượng

Tổng số liệu các điểm đo nhánh được so với điểm đo tổng. Phần chênh lệch là tiêu thụ chưa được đo, gồm cả tổn thất trên đường dây, máy biến áp. Phần này còn lớn thì số liệu phân bổ chưa đủ tin cậy, và vị trí điểm đo tiếp theo nên đặt vào nhánh có phần chưa đo lớn nhất.

## Mức chi tiết cần thiết

### Theo khu vực, dây chuyền hay từng máy

- **Theo khu vực:** đủ cho phân bổ tiêu thụ và theo dõi xu hướng chung.
- **Theo dây chuyền:** cần khi tính suất tiêu hao năng lượng theo sản phẩm, so sánh giữa các dây chuyền.
- **Theo từng máy:** cần khi máy có tiêu thụ lớn, khi so sánh các máy cùng loại, hoặc khi cần kiểm chứng kết quả một giải pháp tiết kiệm trên máy đó (thay biến tần, thay động cơ, thay đổi chế độ vận hành).

### Đại lượng cần đo

- **Điện:** điện năng tác dụng và công suất tác dụng là tối thiểu. Đo thêm công suất phản kháng, hệ số công suất, điện áp, dòng điện khi cần đánh giá bù công suất phản kháng. Đo chất lượng điện năng (sóng hài, mất cân bằng pha, sụt áp ngắn hạn) tại điểm đo tổng, tại phụ tải có biến tần, lò cảm ứng, máy hàn, và khi có hiện tượng thiết bị lỗi hoặc máy biến áp, tụ bù phát nhiệt bất thường.
- **Khí nén:** lưu lượng và áp suất tại đầu ra trạm máy nén; kết hợp với điện năng của máy nén để tính suất tiêu hao điện cho mỗi mét khối khí.
- **Hơi:** lưu lượng, áp suất, nhiệt độ để tính được nhiệt lượng.
- **Nước, nhiên liệu:** lưu lượng hoặc khối lượng tích lũy.

## Yêu cầu kỹ thuật tại điểm đo

- **Cấp chính xác.** Thiết bị đo và giám sát điện năng được phân cấp chính xác theo IEC 61557-12, công tơ điện theo IEC 62053; cấp đo điện năng tác dụng của hai tiêu chuẩn tương đương nhau. Cấp chính xác áp dụng cho cả dải đo: theo [tài liệu giới thiệu IEC 61557-12 của IEC](https://assets.iec.ch/public/tc85/IEC%2061557-12%20in%2010%20key%20questionsV1.pdf), thiết bị cấp 0,5 dùng cảm biến dòng ngoài phải đo điện năng tác dụng với sai số không quá 0,5% trong khoảng 5% đến 120% dòng danh định và không quá 1% trong khoảng 1% đến 5%. Điểm đo dùng để phân bổ, đối chiếu với hóa đơn nên chọn cấp chính xác cao hơn điểm đo chỉ theo dõi xu hướng. Sai số của cả mạch đo gồm sai số thiết bị đo và sai số biến dòng.
- **Biến dòng phù hợp dải tải thực tế.** Biến dòng chọn theo dòng làm việc thường xuyên, không chỉ theo dòng định mức của áp tô mát. Biến dòng quá lớn so với tải làm sai số tăng khi tải nhỏ: theo [hướng dẫn đo đếm của Chương trình Quản lý Năng lượng Liên bang Hoa Kỳ (FEMP)](https://www.osti.gov/biblio/1178500), biến dòng thông dụng giữ độ chính xác cao trong khoảng 10% đến 110% dòng định mức, loại tốt hơn từ 1% đến 120%. Biến dòng kiểu kẹp (lõi mở) lắp được mà không phải tháo dây dẫn.
- **Chu kỳ ghi số liệu.** Chu kỳ 15 phút là mức thường dùng cho phân tích phụ tải và tính theo ca; phụ tải cần theo dõi chi tiết có thể ghi 1 phút. Thiết bị đo và hệ thống ghi cần đồng bộ thời gian để chốt số đúng giờ đổi ca, đúng khung giờ cao điểm, bình thường, thấp điểm.
- **Đường truyền dữ liệu.** Tủ điện gần nhau nối qua đường RS-485; khu vực xa hoặc đã có mạng nội bộ dùng Ethernet; vị trí khó đi dây dùng truyền không dây. Mỗi đường truyền cần tính số thiết bị, chiều dài và chu kỳ đọc.
- **Vị trí và thi công.** Thiết bị đo đặt trong tủ có đủ không gian, có nguồn cấp, dễ tiếp cận khi bảo trì. Việc đấu nối mạch áp và lắp biến dòng được lên kế hoạch theo lịch dừng máy hoặc dùng biến dòng kẹp để giảm thời gian cắt điện.

## Mở rộng theo giai đoạn

1. **Giai đoạn đầu:** điểm đo tổng các dạng năng lượng và các phụ tải lớn. Số liệu giai đoạn này cho biết cơ cấu tiêu thụ và phần chưa đo.
2. **Giai đoạn sau:** điểm đo theo khu vực, dây chuyền, từng máy, theo nhu cầu phân tích phát sinh từ số liệu giai đoạn đầu.
3. **Dự phòng:** bộ thu thập dữ liệu, đường truyền và máy chủ có dư cổng kết nối và dung lượng lưu trữ cho các giai đoạn sau; danh sách điểm đo dùng một quy tắc đặt tên thống nhất ngay từ đầu.

## Danh mục kiểm tra trước khi chốt danh sách điểm đo

- Mỗi điểm đo phục vụ mục tiêu nào, trả lời câu hỏi gì?
- Các điểm đo nhánh cộng lại chiếm bao nhiêu phần trăm điểm đo tổng?
- Ranh giới đo của từng dây chuyền có khớp với cách ghi sản lượng không?
- Biến dòng, thiết bị đo có cấp chính xác và dải đo phù hợp tải thực tế không?
- Chu kỳ ghi, đồng bộ thời gian đáp ứng việc tính theo ca, theo khung giờ không?
- Vị trí lắp đặt có đủ không gian, nguồn cấp, đường truyền; cần dừng máy ở đâu, bao lâu?
- Hệ thống còn dư cổng kết nối và dung lượng cho giai đoạn sau không?

## Nguồn tham khảo

1. [Thông tư số 64/2026/TT-BCT quy định về việc lập kế hoạch, báo cáo thực hiện kế hoạch sử dụng năng lượng tiết kiệm và hiệu quả; áp dụng mô hình quản lý năng lượng và thực hiện kiểm toán năng lượng](https://moit.gov.vn/van-ban-phap-luat/van-ban-phap-quy/thong-tu-quy-dinh-ve-viec-lap-ke-hoach-bao-cao-thuc-hien-ke-hoach-su-dung-nang-luong-tiet-kiem-va-hieu-qua-ap-dung-mo-hi.html), Bộ Công Thương.
2. [ISO 50006:2023, Energy management systems: Evaluating energy performance using energy performance indicators and energy baselines](https://committee.iso.org/standard/79367.html), Tổ chức Tiêu chuẩn hóa Quốc tế (ISO).
3. [50001 Ready Navigator, Task 9: Significant Energy Uses (SEUs)](https://navigator.lbl.gov/guidance/task/9), Bộ Năng lượng Hoa Kỳ và Phòng thí nghiệm Quốc gia Lawrence Berkeley.
4. [IEC 61557-12: The 10 key questions](https://assets.iec.ch/public/tc85/IEC%2061557-12%20in%2010%20key%20questionsV1.pdf), Ban kỹ thuật TC 85, Ủy ban Kỹ thuật Điện Quốc tế (IEC).
5. [Metering Best Practices: A Guide to Achieving Utility Resource Efficiency, Release 3.0](https://www.osti.gov/biblio/1178500), Phòng thí nghiệm Quốc gia Tây Bắc Thái Bình Dương (PNNL), soạn cho Chương trình Quản lý Năng lượng Liên bang (FEMP), Bộ Năng lượng Hoa Kỳ.
6. [Electrical Installation Guide: Diagnosis through electrical measurement](https://www.electrical-installation.org/enwiki/Diagnosis_through_electrical_measurement), Schneider Electric.
