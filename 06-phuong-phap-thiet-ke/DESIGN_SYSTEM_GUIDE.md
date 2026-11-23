# Nguyên tắc xây dựng hệ thống thiết kế

| Phiên bản | 1.0 | Ngày | 23/11/2026 | Thuộc | Giai đoạn 4 trong `UI_UX_METHODOLOGY.md` |
|---|---|---|---|---|---|

Mục đích: biến hướng đã chọn thành bộ quy tắc chung, để màn hình thứ mười nhất quán với màn hình đầu mà không cần ai nhớ.

Quy ước: **[DTS]** là bài học có bằng chứng trong dự án; **[Nguyên tắc]** là kiến thức nghề chung.

---

## 1. Vì sao làm trước khi dựng

Bản demo DTS không có hệ thống thiết kế tách riêng. Giao diện sinh ra từ chuỗi chín script vá chồng lên nhau, token nằm rải trong mã. Hệ quả **[DTS]**:
- Mỗi vòng sửa thêm một lớp vá; đến v9 không bảo trì được, phải viết lại khi dựng thật.
- Trạng thái của thành phần bị thiếu và chỉ lộ khi người dùng nhắc: nút không có rê chuột (v9), lĩnh vực đang chọn không nổi (v8).
- Hình bị dùng lại sai nghĩa vì không có bảng nào ghi hình nào nói điều gì (v9).
- Bảng thông số chỉ được viết ra sau cùng, khi làm bản đặc tả.

Hệ thống thiết kế không cần lớn. Cho một website doanh nghiệp, nó gồm một file token, một trang trưng bày thành phần và hai bảng nghĩa.

---

## 2. Token

Một file duy nhất (biến CSS hoặc file cấu hình). Mã giao diện không được chứa giá trị màu, cỡ chữ, khoảng cách viết tay.

### 2.1. Màu: đặt tên theo vai trò

| Lớp | Ví dụ | Quy tắc |
|---|---|---|
| Màu gốc | `xanh-600: #1B3FA0` | Chỉ khai báo, không dùng trực tiếp trong thành phần |
| Màu theo vai trò | `nen-toi`, `nen-doc`, `chu-chinh`, `chu-phu`, `vien`, `nhan-chinh`, `nhan-phu` | Thành phần chỉ dùng lớp này |

Mỗi vai trò ghi kèm **dùng ở đâu và không dùng ở đâu**. Ví dụ ở DTS: hổ phách `#FFC21A` là `nhan-chinh`, chỉ cho nút chính và điểm nhấn; không dùng làm nền khối.

Kiểm tương phản từng cặp chữ và nền ngay khi khai báo: tối thiểu 4,5 : 1 cho chữ thường, 3 : 1 cho chữ lớn **[Nguyên tắc, WCAG]**.

### 2.2. Chữ

- Một họ phông cho giao diện, tối đa hai. Phông phải có đủ dấu tiếng Việt ở mọi độ đậm sẽ dùng; kiểm bằng chuỗi "Ưu đãi Ặ ễ ỡ ự" trước khi chốt.
- Bậc cỡ chữ theo tỉ lệ, 5–7 bậc. Ví dụ bậc 1,25: 14, 17, 21, 27, 34, 42, 53. Mỗi bậc kèm giãn dòng và độ đậm.
- Chữ nội dung tiếng Việt: giãn dòng 1,6–1,7 vì dấu chiếm chiều cao. Ở DTS là 17px, giãn dòng 1,65 **[DTS]**.
- Không viết hoa toàn bộ với tiếng Việt; không giãn chữ **[DTS, BKI]**.
- Phông lưu trong dự án, không gọi dịch vụ ngoài.

### 2.3. Khoảng cách

- Một thang, bội số của 4: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Ba khoảng cách có tên: trong thành phần, giữa các thành phần, giữa các khối trang. Khoảng cách giữa các khối trang lớn hơn rõ rệt (từ 96 trở lên trên máy tính).

### 2.4. Hình khối, bóng, chuyển động

| Nhóm | Số mức | Ví dụ (bo góc, điểm gãy, dải chuyển sắc lấy từ DTS; còn lại là gợi ý) |
|---|---|---|
| Bo góc | 3 | 10 (nút), 14 (thẻ), 18 (thanh menu, bảng nổi) |
| Bóng | 2–3 | Thường, nổi (khi rê chuột), phủ (menu, hộp thoại) |
| Thời lượng | 3 | Nhanh 150ms (rê chuột), vừa 300ms (mở, đóng), chậm 600ms trở lên (hiện dần khi cuộn) |
| Đường cong chuyển động | 1–2 | Một cho vào, một cho ra |
| Điểm gãy bố cục | 3 | 640, 980, 1100 |
| Dải chuyển sắc | 1 dùng chung | `#1668D6 → #35C2F0 → #2DD4BF` cho vạch, viền, gạch chân |

---

## 3. Thành phần

### 3.1. Liệt kê trước khi dựng

Đi qua từng màn hình của mẫu phong cách và sơ đồ trang, ghi mọi thành phần lặp lại. Ở DTS bản đặc tả liệt kê được 14 thành phần; lẽ ra danh sách này phải có trước v1.

### 3.2. Bảng trạng thái

Mỗi thành phần tương tác được phải có đủ các trạng thái dưới đây trước khi coi là xong. Đây là chỗ DTS thiếu nhiều nhất **[DTS]**.

| Trạng thái | Nút | Thẻ bấm được | Mục menu | Ô nhập |
|---|---|---|---|---|
| Thường | ✓ | ✓ | ✓ | ✓ |
| Rê chuột | ✓ | ✓ | ✓ | ✓ |
| Chọn bằng bàn phím (viền rõ) | ✓ | ✓ | ✓ | ✓ |
| Đang bấm | ✓ | | | |
| Đang được chọn, đang ở trang này | | ✓ | ✓ | |
| Vô hiệu | ✓ | | | ✓ |
| Lỗi, hợp lệ | | | | ✓ |
| Đang tải, trống | khi có gọi dữ liệu | ✓ | | |

Quy tắc: trạng thái "đang được chọn" phải khác trạng thái "rê chuột", và cả hai phải thấy được khi nheo mắt.

### 3.3. Mỗi thành phần ghi gì

Ví dụ minh họa cách ghi; các số đo trong ví dụ là giả định, không phải số đo của DTS.

```
Tên: Thẻ lĩnh vực
Dùng khi: giới thiệu một trong các lĩnh vực hoạt động, luôn đi theo nhóm
Gồm: hình (tỉ lệ 4:3), số thứ tự, tên hai ngôn ngữ, tóm tắt (tối đa 2 dòng), 3 dòng nổi bật
Trạng thái: thường, rê chuột (nhấc 6px, viền sáng, vạch chạy dưới đáy), đang chọn
Co giãn: 4 cột từ 1100; 2 cột từ 640; 1 cột dưới 640
Giới hạn nội dung: tên tối đa 40 ký tự; quá thì xuống dòng, không cắt
Không dùng cho: hạng mục con (dùng dòng dịch vụ)
```

Dòng "giới hạn nội dung" bắt buộc. Thành phần đẹp với chữ mẫu ngắn thường vỡ với chữ thật.

### 3.4. Trang trưng bày

Một trang trong dự án hiện mọi thành phần ở mọi trạng thái, trên cả nền sáng và nền tối nếu có. Dùng để:
- Người dùng duyệt nhanh cả bộ.
- Chụp ảnh đối chiếu sau mỗi lần sửa.
- Agent rà độc lập có một chỗ để xem.

---

## 4. Hai bảng nghĩa

### 4.1. Bảng biểu tượng

Mỗi biểu tượng một dòng: tên file, nghĩa, dùng cho nội dung nào.

| Biểu tượng | Nghĩa | Dùng cho | Không dùng cho |
|---|---|---|---|
| `luc-giac-chip` | Vi mạch, phần cứng | Lĩnh vực Hệ thống nhúng | Phần mềm |
| `luc-giac-shield` | Bảo vệ | An toàn thông tin | |

Quy tắc **[DTS]**:
- Nội dung mới chưa có biểu tượng đúng nghĩa thì vẽ thêm, không lấy tạm cái gần giống. Ở v9, trang Tin tức dùng hình "Người dùng" và bị bác ngay.
- Với mỗi cặp biểu tượng và nhãn, tự hỏi: che nhãn đi, người xem có đoán được nội dung không?
- Một bộ biểu tượng một kiểu nét, một độ dày, một khung.

### 4.2. Bảng ngôn ngữ hình

Ghi các quy tắc của hình minh họa để hình mới vẽ sau vẫn cùng một nhà:

| Mục | Ví dụ từ DTS |
|---|---|
| Kiểu | Khối 3D góc nhìn chéo, cùng một phép chiếu |
| Màu | Mặt trên sáng, hai mặt bên tối dần; điểm nhấn xanh sáng và xanh ngọc |
| Mức chi tiết | Hình chính nhiều chi tiết có nghĩa (vi mạch, khung giao diện, cụm nhà xưởng); nền gọn |
| Cấm | Trang trí rải rác quanh hình (v5); đường cong nhấp nhô (DEC-27); màu ngả tím |
| Mỗi hình nói gì | Ba tầng: phần cứng, phần mềm, giải pháp. Mỗi đầu trang: một vật gắn với tên trang |

---

## 5. Co giãn theo bề rộng

- Thiết kế ở ba bề rộng ngay từ đầu: 390, 768, 1440. Không làm máy tính trước rồi "ép" xuống.
- Mỗi thành phần ghi rõ nó đổi gì ở mỗi điểm gãy: số cột, thứ tự, ẩn hiện.
- Sơ đồ và bảng rộng: quyết trước sẽ cuộn ngang hay đổi dạng. Ở DTS: sơ đồ cuộn ngang, quy trình năm bước chuyển thành trục dọc.
- Vùng chạm trên điện thoại tối thiểu 44px **[Nguyên tắc]**.

---

## 6. Chuyển động

Mỗi chuyển động trả lời được "nó giúp người xem hiểu điều gì". Ba quy tắc cứng rút từ DTS **[DTS]**:

1. **Không hiệu ứng nào được phủ màu hay làm nghiêng vùng có chữ trên nền sáng.** Lỗi v7: quầng sáng theo con trỏ làm mờ chữ trong thẻ.
2. **Mọi chuyển động tắt được** khi máy đặt chế độ giảm chuyển động, kể cả chuyển động trong file SVG.
3. Chuyển động nền dừng khi ra khỏi màn hình.

---

## 7. Kiểm bằng máy

Những thứ sau kiểm được bằng script và nên có từ ngày đầu:

| Kiểm | Bắt lỗi gì |
|---|---|
| Soát token: tìm mã màu, cỡ chữ, khoảng cách viết tay ngoài file token | Lệch hệ thống |
| Tương phản từng cặp chữ và nền | Chữ khó đọc |
| Ảnh chụp trang trưng bày và các màn hình chính ở ba bề rộng, so với bản đã duyệt | Vỡ bố cục, đổi ngoài ý muốn |
| Mã băm file logo gốc | Logo bị sửa |
| Mọi thành phần tương tác có kiểu cho `:hover` và `:focus-visible` | Thiếu trạng thái |
| Tràn ngang ở 390 | Vỡ trên điện thoại |

Bài học về kiểm tài sản **[DTS]**: bản vector logo được ghi "lệch 0,84% điểm ảnh, đặt cạnh nhau không thấy khác" nhưng bị cắt đỉnh chữ. Một con số tổng không thay được việc phóng to xem từng mép.

---

## 8. Co giãn theo cỡ việc

| Cỡ | Hệ thống thiết kế |
|---|---|
| Nhỏ | Dùng hệ thống hiện có. Cần giá trị mới thì thêm vào file token, không viết tay |
| Vừa | Bổ sung thành phần mới kèm bảng trạng thái và giới hạn nội dung |
| Lớn | Đủ: file token, danh sách thành phần, trang trưng bày, hai bảng nghĩa, script kiểm |

Dấu hiệu hệ thống đang quá nặng: có token không thành phần nào dùng; có thành phần chỉ xuất hiện một lần. Xóa bớt.
