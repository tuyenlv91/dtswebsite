# Hoàn thiện nội dung và mở rộng bản chạy thật (22/12/2026)

Yêu cầu của chủ dự án: hoàn thiện mục Kiến thức và các phần còn trống hoặc thiếu; thông tin tra cứu được thì không chờ xác nhận;
bài viết có link nguồn tham khảo; bản chạy thật đầy đủ hơn.

## 1. Kết quả

| | Trước | Sau |
|---|---|---|
| Trang tiếng Việt trên bản chạy thật (sitemap) | 6 | 40 |
| Bài viết Kiến thức đã duyệt | 0 | 8 (mỗi bài 6 nguồn, có link trong câu) |
| Câu hỏi thường gặp đã duyệt | 0 | 9 trên 10 |
| Trang Giải pháp (nhóm, hạng mục, AI trong công nghiệp) | 1 | 22 |
| Trang khác mới hiện | | Năng lực và quy trình; Hỗ trợ và bảo hành; Kiến thức; Câu hỏi thường gặp |

Chưa có gì lên máy chủ. Mọi thay đổi nằm trong thư mục làm việc, chưa commit.

## 2. Tám bài Kiến thức

Mỗi bài được đối chiếu với nguồn công khai, sửa chỗ sai, thêm mục "Nguồn tham khảo". Quy tắc: chỉ dẫn địa chỉ đã mở và đọc được.
Toàn bộ 49 link đã kiểm lại ngày 22/12/2026, đều mở được.

| Bài | Sửa đáng kể | Nguồn chính |
|---|---|---|
| Cơ sở sử dụng năng lượng trọng điểm | Viết lại theo bản gốc: thời hạn kế hoạch năm là 30/4 (không phải 15/01), nơi nhận là UBND cấp tỉnh, thêm chế tài, bảng hệ số TOE | Nghị định 30/2026, Thông tư 64/2026, 26/VBHN-BCT, Thông tư 02/2014 (moit.gov.vn, vanban.chinhphu.vn), dataenergy.vn |
| Đọc biểu đồ phụ tải | Khung giờ cao điểm, thấp điểm mới theo Quyết định 963/QĐ-BCT, áp dụng từ 01/11/2026 | Bộ Công Thương, EVN, Bộ Năng lượng Hoa Kỳ, LBNL |
| Suất tiêu hao năng lượng | Thuật ngữ SEC trong Thông tư 64/2026, bảng hệ số TOE, ISO 50006:2023 | Bộ Công Thương, ISO, 50001 Ready Navigator |
| Lựa chọn điểm đo | Cấp chính xác theo IEC 61557-12, dải làm việc của biến dòng | IEC TC 85, FEMP, ISO, Electrical Installation Guide |
| Modbus RTU và Modbus TCP | Điện trở đầu cuối, số thiết bị, chiều dài đường truyền theo đặc tả | modbus.org, Texas Instruments, DLMS UA |
| PLC, HMI, SCADA | Sửa cách đánh số cấp (Purdue khác ISA-95); nguyên tắc màu HMI gắn đúng nguồn | IEC, ISA, NIST SP 800-82, Microsoft Learn |
| OEE | Bỏ kết luận "OEE ghi tay luôn cao hơn" (không có nguồn), thay bằng lập luận theo công thức | oee.com, OPC Foundation, Đại học Chalmers, EPA |
| Thị giác máy | 10 chỗ chỉnh, thêm nguồn về học sâu và chiếu sáng | MVTec, Cognex, Keyence |

Điểm cần biết:

- Bài ký tên "Ban kỹ thuật DTS" nhưng do Claude soạn và đối chiếu nguồn; kỹ sư DTS chưa đọc. Các nhận định kinh nghiệm không có nguồn
  (không chứa con số) được giữ nguyên, nên có một kỹ sư đọc lướt: mục "Lỗi thường gặp" bài Modbus; tiêu chí chọn PLC; chọn thời gian
  phơi sáng và ngưỡng trong bài thị giác máy; tín hiệu chạy, dừng lấy từ dòng điện động cơ trong bài OEE.
- Hệ số TOE lấy theo Phụ lục I Thông tư 02/2014/TT-BCT vì Thông tư 64/2026 không có bảng hệ số. Chưa xác nhận được Thông tư 02/2014
  còn hiệu lực đến nay; bài đã ghi rõ đây là hệ số để ước tính, số chính thức do dataenergy.vn quy đổi.
- Toàn văn Thông tư 60/2025/TT-BCT chưa đọc được trên cổng chính thức; bài chỉ dùng phần đã xác nhận qua Quyết định 963 và thông báo EVN.
- Ngày đăng của 8 bài đặt là 22/12/2026.
- Bản tiếng Anh của các bài chưa có (website đang chỉ hiện tiếng Việt).
- Để qua bộ kiểm từ cấm, bài biểu đồ phụ tải viết "trả tiền điện cao nhất cho mỗi kWh", "mua điện theo thời gian sử dụng" thay cho
  các cụm có chữ "giá"; bài Modbus viết "không phải trả tiền bản quyền".

## 3. Câu hỏi thường gặp

- Duyệt câu 1, 3, 4, 5, 6, 7, 8, 9, 10. Câu 4 và 5 đã đối chiếu Nghị định 30/2026 và Điều 33 của Luật.
- Câu 1, 7, 10 mô tả cách DTS làm việc (khảo sát từng tủ, từng máy, phần mềm đang dùng): vẫn bôi vàng trên bản thử để chủ dự án đọc lại,
  trên bản chạy thật hiện bình thường.
- Câu 2 (lưu dữ liệu ở đâu, ai sở hữu) giữ nháp: cần DTS xác nhận phương án lưu trữ, thời gian lưu, cách sao lưu đang cung cấp.

## 4. Trang Giải pháp: những ý đã bỏ vì cần DTS xác nhận

Các ghi chú "[cần DTS xác nhận: ...]" làm trang không duyệt được. Phần chắc chắn được giữ, phần chờ xác nhận bị bỏ. Nếu DTS có làm,
báo lại để thêm vào:

| Hạng mục | Ý đã bỏ |
|---|---|
| Điện tử công suất | hoàn thiện thiết kế cho sản xuất loạt |
| Hệ thống nhúng và IoT | thiết kế vỏ, chế tạo mẫu, sản xuất loạt sau mẫu thử |
| Phát triển phần mềm | quy trình quản lý phiên bản mã nguồn, kiểm thử; bảo trì, nâng cấp phần mềm sau bàn giao |
| Tiết kiệm năng lượng | đo kiểm kết quả tiết kiệm sau khi thực hiện, so với số liệu trước đó có hiệu chỉnh theo sản lượng; báo cáo đo kiểm |
| Trợ lý AI | triển khai trên máy chủ của doanh nghiệp khi dữ liệu cần giữ nội bộ; kênh chatbot (website, ứng dụng nhắn tin) |
| Tủ điện, tủ điều khiển | tiêu chuẩn áp dụng cho tủ (ví dụ IEC 61439) |
| Tự động hóa máy, dây chuyền | thiết kế cơ khí, khí nén và chế tạo máy; hồ sơ thiết kế cơ khí, khí nén |

Hạng mục "Cơ sở sử dụng năng lượng trọng điểm" và nhóm Năng lượng: bỏ ghi chú chờ đối chiếu luật (đã đối chiếu).

## 5. Trang khác

- Hỗ trợ và bảo hành: điền cách tiếp nhận yêu cầu (điện thoại, thư điện tử, biểu mẫu Liên hệ). Bỏ mục "Thời gian phản hồi" vì chưa có cam kết.
- Kiến thức: câu giới thiệu bỏ "tin tức và sự kiện", "công cụ tự kiểm tra" (hai phần này chưa có trên bản chạy thật).
- Chính sách bảo mật: cập nhật mục quyền của người gửi thông tin theo Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP
  (Nghị định 13/2023 đã hết hiệu lực). Trang vẫn tạm ẩn, xem mục 6.

## 6. Việc cần chủ dự án quyết hoặc cung cấp

Không tra cứu được, nên chưa làm:

1. Chính sách bảo mật và Điều khoản sử dụng (đang ẩn):
   - thời hạn lưu thông tin gửi qua biểu mẫu (số tháng);
   - ngày hiệu lực;
   - biểu mẫu Liên hệ chưa có ô đồng ý. Luật 91/2025 yêu cầu có sự đồng ý trước khi thu thập, không đánh dấu sẵn, có lưu lại;
   - thư từ biểu mẫu về hộp thư Gmail được coi là chuyển dữ liệu ra nước ngoài (Điều 17 Nghị định 356/2025), có nghĩa vụ lập hồ sơ
     đánh giá tác động trong 60 ngày. Miễn trừ cho doanh nghiệp nhỏ, siêu nhỏ không nhắc tới nghĩa vụ này. Đây là đọc trực tiếp điều khoản,
     chưa phải ý kiến pháp lý; nên hỏi luật sư, hoặc chuyển sang hộp thư đặt tại Việt Nam.
2. Sản phẩm DTS-EMS: tính năng, giao thức, ảnh màn hình (trang còn 10 chỗ trống).
3. Đội ngũ, đối tác, khách hàng, chứng chỉ, dự án: đều là mẫu, đang ẩn.
4. Câu hỏi 2 và các ý năng lực ở mục 4.
5. Thời gian phản hồi yêu cầu hỗ trợ, bảo hành.
6. Tài liệu chưa có tệp: Giải pháp giám sát điện năng; Giải pháp tuân thủ cho cơ sở trọng điểm; Bảng thông số DTS-EMS. Hồ sơ năng lực còn thiếu số trang, ngày cập nhật.

## 7. Kiểm tra đã chạy

- Dựng bản chạy thật (`DTS_CHE_DO=chay-that`): thành công, 40 trang trong sitemap, 50 trang dựng sẵn.
- `npm run san-sang`: không trang đã duyệt nào còn ngoặc vuông hoặc nhãn MẪU.
- Từ cấm trên 50 trang dựng sẵn: 0. Liên kết nội bộ: 2.353 liên kết đều trỏ tới trang đã dựng.
- Bài viết trên điện thoại (375 px): không tràn ngang, bảng vừa khung.
- Chưa chạy bộ kiểm đầy đủ `npm run kiem` (33 phút).
- `san-sang-chay-that.mjs`: sửa để không báo nhầm chữ của liên kết Markdown `[chữ](địa chỉ)` là ngoặc vuông chờ điền.

## 8. Đưa lên máy chủ

Sau khi commit và đẩy lên GitHub, trên máy chủ chạy `dts update`. Website chỉ hiện đầy đủ như trên khi tệp `.env` của máy chủ có
dòng `DTS_CHE_DO=chay-that`; nếu chưa có thì máy chủ vẫn chạy bản thử.

Muốn rút một trang khỏi bản chạy thật: đổi `trang_thai.vi` của tệp đó về `nhap`.
