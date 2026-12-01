# Cập nhật website từ hồ sơ năng lực (bản 10)

Ngày 01/12/2026. Nguồn: `05-website/CAP-NHAT-TU-HO-SO-NANG-LUC.md` (các mã DEC trong file đó thuộc sổ của Project).
Bảng CSV đóng băng: sửa thẳng các file trong `content/`, CSV và `scripts/nhap-csv.mjs` không đổi.

## A. Đã sửa (mục đã chốt hoặc chủ dự án cho dùng tạm)

| Mục | File | Cũ | Mới |
|---|---|---|---|
| 1 Điện thoại | `content/cai-dat.yml` `dien_thoai` (chân trang, menu ☎, Giới thiệu, Hỗ trợ và bảo hành, dữ liệu có cấu trúc `telephone` đều đọc từ đây) | (+84) 987.836.315 | VI: 0985.858.079 · EN: (+84) 985.858.079 |
| 1 Điện thoại | `content/trang/lien-he.yml` `thong_tin.cho_dien_thoai` | (+84) 987.836.315 | như trên |
| 1 Tên miền | không có chỗ trong `content/` | — | `dts-tech.vn` đặt qua `SITE_URL` khi dựng chạy thật (đã ghi trong BAO-CAO-PHASE-2.md) |
| 2, 3 Ba đoạn giới thiệu | `content/trang/gioi-thieu.yml` `mo_dau` (thêm `ten_mo_dau`) | Bốn đoạn: "…Ngành nghề kinh doanh chính: lập trình máy vi tính." / "Với định hướng Industrial Digital…" / "DTS cam kết… tận tâm…" / "DTS hướng tới trở thành đối tác công nghệ tin cậy…" | Ba đoạn có tên: Tổng quan, Năng lực triển khai, Cam kết (đúng mục 3, cả tiếng Anh) |
| 4 Tầm nhìn, sứ mệnh | `content/trang/gioi-thieu.yml` `dinh_huong` | `[cần bổ sung tầm nhìn…]`, `[cần bổ sung sứ mệnh…]` | Câu mục 4 (tiếng Việt); tiếng Anh giữ chỗ chờ |
| 4 Giá trị cốt lõi | `content/trang/gioi-thieu.yml` `van_hoa` | Ba ô `[Giá trị 1–3]`, đoạn mô tả chờ | Bốn giá trị: Chính xác, Trách nhiệm, Sáng tạo, Hợp tác (tên tiếng Anh theo file; mô tả tiếng Anh giữ chỗ chờ). Đoạn mô tả khối bỏ trống (file không có câu) |
| 5 Thư ngỏ | `content/trang/gioi-thieu.yml` `thu_ngo` | `[cần bổ sung thư ngỏ…]` | Nguyên văn mục 5, đổi "Hồ sơ năng lực này giới thiệu" thành "Website này giới thiệu"; ký tên: "GIÁM ĐỐC [cần bổ sung họ tên Giám đốc]" (không dùng tên giữ chỗ "Nguyễn Văn A") |
| 10 "thu thập dữ liệu" | `content/trang/trang-chu.yml` `dau_trang.mo_ta`; `content/trang-khung/nang-luc.yml` `doan` | "…hệ thống đo lường, giám sát, điều khiển và tự động hóa…" | "…hệ thống thu thập dữ liệu, giám sát, điều khiển và tự động hóa…" |
| 11 Câu mở Sản phẩm | `content/trang-khung/san-pham.yml` `mo_ta` | "Nền tảng DTS gồm thiết bị DTS Gateway và phần mềm DTS Monitor; tài liệu tải về, hỗ trợ và bảo hành." | "DTS nghiên cứu và phát triển các sản phẩm phần cứng, phần mềm của riêng mình. Thông số trong bảng thuộc phiên bản hiện hành; DTS phát triển tính năng mở rộng theo yêu cầu của khách hàng." |
| 12 Đoạn mở Lĩnh vực hoạt động | `content/trang/giai-phap.yml` `linh_vuc.mo_ta` (+ `seo` mới vì đoạn dài hơn giới hạn mô tả SEO) | "Doanh nghiệp chọn lĩnh vực quan tâm để xem phạm vi cung cấp và kết quả bàn giao." | Đoạn mục 12 ("Từ thiết bị tại hiện trường…"), kèm ghi chú "Danh mục giải pháp được xây dựng thành từng hạng mục độc lập…" |
| 12 Bỏ "doanh nghiệp công nghiệp" | `content/nhom/nang-luong.yml` `seo.tieu_de`; `content/nhom/phan-mem.yml` `seo.mo_ta` | "…cho doanh nghiệp công nghiệp" | "…cho doanh nghiệp" |
| 12 "nền tảng DTS" viết thường giữa câu | `content/san-pham/dts-gateway.yml` (2 câu) | "…của Nền tảng DTS…" | "…của nền tảng DTS…" |
| 12 Giao thức, kết nối | `content/trang-khung/nang-luc.yml` khối `giao-thuc` | "…OPC UA và MQTT." / "…qua RS-485, Ethernet, Wi-Fi và 4G." | "…OPC UA, MQTT và giao thức khác." / "…qua RS-232, RS-422, RS-485, Ethernet, Wi-Fi, 4G và kết nối khác." |
| 12 Tiêu chuẩn | `content/trang-khung/nang-luc.yml` khối `tieu-chuan` | (không có) | Thêm "DTS áp dụng các tiêu chuẩn khác theo yêu cầu của từng dự án." |
| 13 HTTPS/REST API | `content/trang-khung/nang-luc.yml`; `content/hang-muc/do-dem-giam-sat-nang-luong.md` | "…qua HTTPS/REST API." | "…qua HTTPS/REST API và giao diện khác." |
| 12 Bảo hành | `content/trang-khung/san-pham-ho-tro-bao-hanh.yml` `Phạm vi bảo hành` | `[cần bổ sung]` | Câu nháp mục 12, giữ `[thời hạn bảo hành]` trong ngoặc. Trang vẫn `nhap` |
| 12 Bỏ nhận xét khách hàng | trang Đối tác | — | Website không có khối nhận xét: không cần sửa |
| 13 Cụm chuẩn, "vòng đời" | toàn `content/` | — | Không có chỗ nào dùng cụm cũ: không cần sửa (ba đoạn mới đã dùng cụm chuẩn) |

Trạng thái: trang Giới thiệu và Giải pháp giữ `da-duyet` tiếng Việt (chủ dự án cho dùng tạm câu chữ ngày 01/12); các trang khác giữ trạng thái cũ.

## B. Chưa sửa, chờ chủ dự án quyết

1. **Ba cam kết** (mục 6): website chưa có khối nào để đặt. Đặt ở đâu (trang chủ dưới Quy trình? trang Giới thiệu?).
2. **Đoạn tổng quan giải pháp hai tầng** (mục 6): chưa có chỗ; đặt ở trang Giải pháp dưới đoạn mở hay ở trang Năng lực?
3. **Hình đầu trang Giải pháp** (mục 7): vẽ lại từ bốn hình lĩnh vực mới. Việc vẽ, chờ bạn đồng ý đưa vào lượt sửa giao diện.
4. **Nhãn AI trên thẻ hạng mục** (mục 7): bỏ nhãn trên từng thẻ, giữ một dải "Ứng dụng AI trong lĩnh vực" ở trang nhóm? (chưa có quyết định)
5. **AI trong từng lĩnh vực** (mục 8): sáu ý mới và toàn bộ câu mô tả cần kỹ sư DTS xác nhận.
6. **ISA-95** (mục 9): bỏ khỏi mô tả giải pháp, chỉ giữ ở trang Năng lực? (cân nhắc). Hiện trang Năng lực còn câu "thiết kế kiến trúc theo mô hình ISA-95: … (cấp 0–2), … (cấp 3–4)".
7. **Thời hạn bảo hành**: DTS quyết.
8. **Tên Giám đốc** ký thư ngỏ.
9. **Bản tiếng Anh** của tầm nhìn, sứ mệnh, mô tả giá trị cốt lõi, thư ngỏ.
10. **Hạng mục 4.2 và trang DTS Gateway**: danh sách kết nối ở các trang này vẫn là RS-485, Ethernet, Wi-Fi, 4G (trang DTS Gateway còn ngoặc chờ kỹ sư xác nhận). Thêm RS-232, RS-422 ở đây cần kỹ sư DTS xác nhận thiết bị có cổng đó.

## C. Quyết định của chủ dự án (02/12/2026) và việc đã làm

| Mục B | Quyết định | Đã làm |
|---|---|---|
| 1 Ba cam kết | Đặt ở trang Giới thiệu | Khối "Ba cam kết của DTS" (`gioi-thieu.yml` `cam_ket`), trước Thư ngỏ |
| 2 Đoạn hai tầng | Trang Giải pháp | `giai-phap.yml` `hai_tang`, đầu khối Hạng mục theo lĩnh vực |
| 3 Hình đầu trang Giải pháp | Vẽ lại cho đồng bộ | Bốn cảnh lĩnh vực trên bốn bệ (`scripts/ve-hinh-phase-2.mjs`), đã dùng ở trang Giải pháp và trang nhóm |
| 4 Nhãn AI | Giữ | Không đổi |
| 5 Ứng dụng AI | Tạm dùng; bỏ số hiệu; thẻ đồng bộ | `nhom/*.yml` `ai_linh_vuc` (3 thẻ mỗi nhóm, dẫn tới hạng mục) |
| 6 ISA-95 | Giữ | Không đổi |
| 7 Thời hạn bảo hành | Bỏ, cung cấp sau | Bỏ mọi ô `[cần bổ sung thời hạn bảo hành]` (15 hạng mục, khối 4 trang chủ, trang Hỗ trợ và bảo hành) |
| 8 Giám đốc | Nguyễn Văn A | Thư ngỏ ký "GIÁM ĐỐC / Nguyễn Văn A" |
| 9 Ngôn ngữ | Tạm chỉ tiếng Việt | `cai-dat.yml` `chi_tieng_viet: true` ẩn nút chọn ngôn ngữ |
| 10 RS-232, RS-422 | Thêm | DTS Gateway (trong ngoặc chờ kỹ sư xác nhận) và hạng mục 4.2 |

Trang chủ khối 3: bỏ ngoặc "[danh mục giao thức theo mục 12.2…]", "Đo" thành "Đo lường", bỏ màn hình giám sát minh họa.
