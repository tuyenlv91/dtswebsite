---
# Phase 2, bước 5: bài 6 trong bảng mục 13 bản quyết định (thứ tự đăng 6; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
# 20/12/2026: chủ dự án yêu cầu soạn toàn văn cả năm bài còn lại; thân bài theo dàn ý đã có, chờ soát kỹ thuật.
ma: oee-cach-tinh-va-sai-lech
ma_en: oee-calculation-and-errors
tieu_de:
  vi: "OEE: cách tính và các sai lệch thường gặp khi thu thập số liệu thủ công"
  en: "OEE: how to calculate it and common errors in manual data collection"
ngay: "2026-12-22"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "Cách tính hiệu suất thiết bị tổng thể (OEE) từ ba thành phần và các sai lệch thường gặp khi số liệu được ghi chép thủ công."
  en: "How to calculate overall equipment effectiveness (OEE) from its three components, and common errors when data is recorded manually."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 6
nhom: phan-mem
lien_quan:
  - mes
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "OEE: cách tính và sai lệch khi thu thập số liệu thủ công"
    en: "OEE: Calculation and Common Errors in Manual Data"
  mo_ta:
    vi: "Cách tính hiệu suất thiết bị tổng thể (OEE) từ ba thành phần khả dụng, hiệu suất, chất lượng và các sai lệch thường gặp khi số liệu được ghi chép thủ công."
    en: "How to calculate overall equipment effectiveness (OEE) from availability, performance and quality, and common errors when data is recorded by hand."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-oee-cach-tinh-va-sai-lech.svg
# 22/12/2026: duyệt bản tiếng Việt theo yêu cầu của chủ dự án (nội dung tra cứu được đã đối chiếu nguồn).
trang_thai:
  vi: da-duyet
  en: nhap
---

## OEE là gì

Hiệu suất thiết bị tổng thể (tiếng Anh: overall equipment effectiveness, OEE) đo mức một máy hoặc một dây chuyền tạo ra sản phẩm đạt so với khả năng tối đa trong thời gian sản xuất theo kế hoạch. Chỉ số này được Seiichi Nakajima giới thiệu cùng phương pháp bảo trì TPM (total productive maintenance) và là tích của ba thành phần:

- OEE = Khả dụng × Hiệu suất × Chất lượng.

Mỗi thành phần tương ứng một nhóm tổn thất: dừng máy, chạy chậm, sản phẩm lỗi. Vì vậy, giá trị của OEE nằm ở việc tách tổn thất ra theo nhóm để biết cần cải tiến ở đâu, hơn là ở bản thân con số tổng.

OEE phù hợp để theo dõi một máy, một dây chuyền qua thời gian và chọn hướng cải tiến. OEE không phù hợp để xếp hạng người vận hành hoặc so sánh trực tiếp các máy có công nghệ, sản phẩm khác nhau.

## Ba thành phần và cách tính

**Khả dụng** = Thời gian chạy / Thời gian sản xuất theo kế hoạch.

- Thời gian sản xuất theo kế hoạch là thời gian ca trừ các khoảng không lên kế hoạch sản xuất (nghỉ giữa ca, bảo trì theo kế hoạch nếu doanh nghiệp quy ước như vậy).
- Thời gian chạy là thời gian sản xuất theo kế hoạch trừ các lần dừng: hỏng máy, chờ vật tư, chuyển đổi mã hàng, điều chỉnh.

**Hiệu suất** = (Chu kỳ chuẩn × Tổng số sản phẩm) / Thời gian chạy.

- Chu kỳ chuẩn là thời gian lý tưởng để làm ra một sản phẩm trên máy đó.
- Thành phần này phản ánh chạy chậm hơn chu kỳ chuẩn và các lần dừng ngắn không được ghi thành dừng máy.

**Chất lượng** = Số sản phẩm đạt / Tổng số sản phẩm.

- Sản phẩm đạt là sản phẩm đạt ngay lần đầu, không qua làm lại.

Bộ đặc tả [OPC 40501-1](https://reference.opcfoundation.org/specs/OPC-40501-1/c-2) của OPC Foundation, dẫn theo định nghĩa trong tiêu chuẩn ISO 22400-2, cũng tính OEE là tích của ba thành phần cùng cấu trúc, với tên gọi khả dụng (availability), hiệu quả (effectiveness) và tỷ lệ chất lượng (quality rate).

Ví dụ: ca 8 giờ, nghỉ giữa ca 30 phút, thời gian sản xuất theo kế hoạch 450 phút. Máy dừng tổng cộng 60 phút, thời gian chạy 390 phút, khả dụng 390/450 = 86,7%. Chu kỳ chuẩn 1 phút, máy làm ra 340 sản phẩm, hiệu suất 340/390 = 87,2%. Có 323 sản phẩm đạt, chất lượng 323/340 = 95,0%. OEE = 86,7% × 87,2% × 95,0% ≈ 71,8%. Theo [cách tính rút gọn](https://www.oee.com/calculating-oee/), OEE cũng bằng (Số sản phẩm đạt × Chu kỳ chuẩn) / Thời gian sản xuất theo kế hoạch = 323/450 ≈ 71,8%.

Trước khi tính, doanh nghiệp cần thống nhất bằng văn bản ba định nghĩa: những khoảng nào không tính vào thời gian kế hoạch, chu kỳ chuẩn của từng mã hàng trên từng máy, và thế nào là sản phẩm đạt. Định nghĩa khác nhau làm OEE của hai phân xưởng không so sánh được với nhau.

## Sai lệch thường gặp khi thu thập số liệu thủ công

- **Dừng ngắn không được ghi.** Các [lần dừng ngắn](https://www.oee.com/oee-six-big-losses/), thường chỉ một vài phút và do người vận hành tự xử lý (kẹt phôi, cấp phôi lỗi, cảm biến bị che hoặc lệch), ít khi được ghi tay. Tổn thất này không mất đi mà bị tính sang thành phần hiệu suất, làm khả dụng có vẻ cao và che mất nguyên nhân thật.
- **Lý do dừng ghi chung chung hoặc ghi sau ca.** Các lý do như "khác", "sự cố" hoặc ghi lại theo trí nhớ cuối ca làm phân tích nguyên nhân không dùng được; thời gian dừng thường bị làm tròn.
- **Chu kỳ chuẩn không đúng.** Lấy chu kỳ theo thông số thiết kế khi máy đã được cải tạo, hoặc lấy theo số liệu cũ đã chậm hơn khả năng thực, làm hiệu suất bị tính cao hơn thực tế, có khi vượt 100%.
- **Phế phẩm không trừ đúng máy.** Sản phẩm lỗi phát hiện ở công đoạn sau, sản phẩm làm lại, không được trả về đúng máy và đúng ca gây ra.
- **Thời gian không đồng bộ.** Đồng hồ giữa các trạm, giữa sổ ghi và hệ thống điều khiển lệch nhau; thời gian ghi tay thường được làm tròn.

Không phải sai lệch nào cũng làm đổi con số tổng. Theo cách tính rút gọn, OEE chỉ phụ thuộc số sản phẩm đạt, chu kỳ chuẩn và thời gian sản xuất theo kế hoạch. Vì vậy, chu kỳ chuẩn đặt dài hơn khả năng thực và phế phẩm không được trừ đủ làm OEE cao hơn thực tế. Dừng ngắn không ghi và lý do dừng chung chung không làm đổi con số tổng, nhưng làm sai cơ cấu tổn thất, là phần cần cho việc cải tiến.

## Thu thập số liệu tự động

- **Tín hiệu chạy, dừng** lấy từ bộ điều khiển lập trình (PLC) của máy hoặc từ cảm biến dòng điện động cơ chính; mọi lần dừng được ghi với thời điểm bắt đầu và kết thúc.
- **Bộ đếm sản phẩm** lấy từ PLC hoặc cảm biến đếm tại đầu ra; số sản phẩm lỗi lấy từ trạm kiểm tra hoặc do người vận hành nhập.
- **Lý do dừng** do người vận hành chọn trên màn hình tại trạm, từ danh sách lý do thống nhất, ngay khi máy dừng. Hệ thống có thể gán sẵn lý do khi PLC báo mã lỗi.
- **Chu kỳ chuẩn và kế hoạch sản xuất** lấy từ hệ thống điều hành sản xuất (MES) theo mã hàng đang chạy.

Với số liệu tự động, OEE tính được theo ca, theo giờ và theo từng lần chuyển đổi mã hàng, và các lần dừng ngắn hiện ra thành một nhóm tổn thất riêng. Số liệu tự động vẫn cần định nghĩa và danh mục lý do dừng rõ ràng: [một nghiên cứu của Đại học Công nghệ Chalmers](https://research.chalmers.se/en/publication/246913) trên số liệu đo tự động của 884 máy tại 23 doanh nghiệp cho thấy gần một nửa tổn thất được ghi nhận không phân loại được, do thiếu nhóm lý do hoặc mô tả không rõ.

## Dùng OEE đúng cách

- **So sánh cùng một máy qua thời gian** là cách dùng đáng tin cậy nhất. So sánh giữa các máy khác nhau chỉ có ý nghĩa khi định nghĩa thống nhất và máy cùng loại.
- **Xem ba thành phần, không chỉ con số tổng.** Hai máy cùng OEE 70% có thể có hướng cải tiến hoàn toàn khác nhau.
- **Phân tích tổn thất theo nhóm nguyên nhân** (biểu đồ Pareto theo thời gian mất) để chọn việc cải tiến có tác động lớn nhất.
- **Không đặt chỉ tiêu OEE cho người vận hành** khi số liệu còn ghi tay; chỉ tiêu dễ làm số liệu bị điều chỉnh thay vì phản ánh thực tế.

## Nguồn tham khảo

1. [OEE Calculation: Definitions, Formulas, and Examples](https://www.oee.com/calculating-oee/), Vorne Industries (OEE.com).
2. [Six Big Losses in Manufacturing](https://www.oee.com/oee-six-big-losses/), Vorne Industries (OEE.com).
3. [OEE FAQ: Frequently Asked Questions](https://www.oee.com/faq/), Vorne Industries (OEE.com).
4. [OPC UA for Machine Tools, Part 1: Machine Monitoring and Job Management (OPC 40501-1), Annex C.2: KPI Calculation](https://reference.opcfoundation.org/specs/OPC-40501-1/c-2), OPC Foundation.
5. [Analysis of Critical Factors for Automatic Measurement of OEE (Procedia CIRP, tập 57, 2016)](https://research.chalmers.se/en/publication/246913), Đại học Công nghệ Chalmers.
6. [Lean Thinking and Methods: TPM](https://www.epa.gov/lean/lean-thinking-and-methods-tpm), Cơ quan Bảo vệ Môi trường Hoa Kỳ (US EPA).
