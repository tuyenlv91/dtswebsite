# Góp ý đợt 5 (02/12/2026): 13 mục

Chủ dự án chốt phương án ngày 02/12/2026. Ghi lại để đồng bộ với các tài liệu khác (xem cuối file).

## Đã làm

| # | Góp ý | Quyết định / đã làm | File chính |
|---|---|---|---|
| 1 | Biểu tượng tab trình duyệt khó nhìn | Ba phương án (A chữ DTS trên ô xanh, B chữ D sọc của logo, C lục giác có chữ D) đưa vào Bảng duyệt hình, mục 5.1. Favicon đang dùng giữ nguyên tới khi chọn | `app/assets/hinh-duyet/bieu-tuong-tab-{a,b,c}.svg`, `app/pages/noi-bo/duyet-hinh.vue` |
| 2 | Viền năng lượng | 0,45 s (giữa 0,35 và 0,55 s theo yêu cầu) | `app/assets/css/token.css` |
| 3 | Chân trang | Bản quyền "© Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam. All rights reserved." (không năm), đặt bên trái, "Tải hồ sơ năng lực" bên phải. Chính sách bảo mật, Điều khoản sử dụng tạm ẩn (`tam_an`). Dưới biểu mẫu Liên hệ thay liên kết chính sách bằng câu "Thông tin quý doanh nghiệp gửi qua biểu mẫu chỉ dùng để DTS liên hệ lại và trao đổi về yêu cầu kỹ thuật." (biểu mẫu thu họ tên, số điện thoại nên vẫn nói rõ mục đích) | `i18n/locales/*.json`, `content/trang/chinh-sach-bao-mat.yml`, `content/trang-khung/dieu-khoan-su-dung.yml`, `BieuMauLienHe.vue` |
| 4 | Tên sản phẩm, nhóm sản phẩm | DTS Monitor → **DTS EMS** (mã `dts-ems`, địa chỉ `/san-pham/dts-ems`), câu tóm tắt viết lại. Nhóm theo **loại**: "Thiết bị thu thập và kết nối" (DTS Gateway), "Phần mềm và nền tảng" (DTS EMS); trang Sản phẩm hai cột nhóm, bảng xổ menu có dòng nhỏ tên nhóm. Không chia theo lĩnh vực: một sản phẩm dùng cho nhiều lĩnh vực (Gateway: năng lượng, tự động hóa, IoT) nên sẽ lặp; liên kết sản phẩm ↔ lĩnh vực đã có ở "Dùng trong giải pháp" và "Sản phẩm DTS liên quan" | `content/san-pham/dts-ems.yml`, `content/tai-lieu/bang-thong-so-dts-ems.yml`, `app/utils/nhom-san-pham.ts`, `san-pham/index.vue`, `useCauTrucMenu.ts` |
| 5 | Công cụ tự kiểm tra | Bỏ (`tam_an`); trang chủ dẫn thẳng tới dataenergy.vn | `content/trang-khung/kien-thuc-cong-cu-tu-kiem-tra.yml` |
| 6 | Căn đều làm giãn chữ | Chỉ căn đều đoạn văn rộng (đoạn tổng quan, đoạn của trang hạng mục, mô tả dài dưới tiêu đề, văn bản pháp lý, thân bài viết, danh sách phạm vi); thẻ, cột hẹp, chú thích căn trái. Ngoại lệ: ba cột 01/02/03 ở Giới thiệu vẫn căn đều | `app/assets/css/khoi.css` |
| 7 | Khoảng trống lớn giữa các khối | Không phải lỗi (đệm 84px của v9). Giảm đồng bộ: 64px máy tính, 48px ≤ 980px, 40px điện thoại | `khoi.css` |
| 8 | Địa chỉ bản đồ | Ghim bản đồ theo link chủ dự án gửi (20.9356333, 105.7259706); địa chỉ chữ giữ "Phường Dương Nội" (địa giới mới) | `content/cai-dat.yml` (`toa_do`) |
| 9 | Hotline, email, các kênh | Hotline luôn hiện trên thanh menu máy tính (981–1100px chỉ biểu tượng); menu vẫn đứng giữa logo và cụm phải, hai khoảng trống bằng nhau. Góc phải dưới: một nút mở cụm Gọi, Zalo, WhatsApp, Email (có nhãn). Điện thoại: thanh bốn kênh cố định ở đáy. Kênh khai báo trong `cai-dat.yml lien_he_nhanh`; sẵn biểu tượng Messenger, Telegram, Viber. **Cần DTS xác nhận số 0985.858.079 có WhatsApp** | `NutLienHeNhanh.vue`, `ThanhMenu.vue`, `content/cai-dat.yml` |
| 10 | Thử ẩn/hiện khối chờ ở bản thử | Nút "Bản thử: đang hiện/ẩn khối chờ bổ sung" góc trái dưới, chỉ ở bản thử, đổi ngay trên trang, trình duyệt nhớ | `NutKhoiCho.vue`, `useHienThi.ts` |
| 11 | Biểu tượng AI | "Biểu tượng cũ" là hình đầu trang AI trong công nghiệp (mượn hình Giải pháp Phase 1, còn phiến khiên). Vẽ hình mới: vi xử lý và mạng nơ-ron. Chờ duyệt, Bảng duyệt hình mục Đợt 5 | `scripts/ve-hinh-phase-2.mjs`, `app/assets/hinh-duyet/p2-dau-trang-ai.svg` |
| 12 | Hình sát thanh menu | Hình đầu trang con 290px neo đáy chui lên dưới thanh menu (bắt đầu ở 62px, menu kết thúc ở 80px). Nay 230px, căn giữa trong sân hình (bắt đầu ở 122px) | `DauTrangCon.vue`, `token.css` |
| 13 | Biểu tượng thiếu / sai | Vẽ mới, chờ duyệt: đầu trang Hỗ trợ và bảo hành (khiên có dấu tích, hộp dụng cụ, cờ lê), Kiến thức (sách mở, bóng đèn), Năng lực và quy trình (ba tầng như ISA-95); biểu tượng menu Hỗ trợ và bảo hành (khiên + cờ lê), Năng lực (ba tầng) | `scripts/ve-hinh-phase-2.mjs`, `bieu-tuong-luc-giac.mjs` |

## Cần đồng bộ ở tài liệu khác (Claude chưa sửa)

- `DTS-QUYET-DINH-PHASE-2.md` (khóa sửa): mục 12 ghi "DTS Monitor" → nay là DTS EMS; mục 2 vẫn 15 hạng mục (đã thành 16 ở đợt trước).
- Hồ sơ năng lực (`04-mau-tai-lieu/hsnl/`, chưa theo dõi trong git): tên sản phẩm DTS Monitor → DTS EMS; nếu hồ sơ có địa chỉ bản đồ / kênh liên hệ thì thêm WhatsApp sau khi DTS xác nhận.
- Khi duyệt hình Đợt 5: chuyển hình đạt từ `app/assets/hinh-duyet/` sang `app/assets/hinh/`, gắn vào trang, xuất favicon.
