# Trạng thái dự án

Cập nhật 30/11/2026 (website Phase 2: ghi DEC-39 đến DEC-56, kế hoạch dựng sửa theo mục 18, xong bước 1 "Bảng duyệt hình").

> **30/11/2026 – Website Phase 2.** Chủ dự án đã cho triển khai bản `05-website/DTS-QUYET-DINH-PHASE-2.md`; mục 11 của file đó đã ghi vào sổ thành DEC-39 đến DEC-56. Thay đổi chính: ba lĩnh vực và nhóm Thiết kế theo yêu cầu, 15 hạng mục, bỏ An toàn thông tin (DEC-40, DEC-41); câu chủ đề mới (DEC-44); menu sáu mục và nút Liên hệ (DEC-46); trang chủ bảy khối (DEC-47); không nói chi phí (DEC-51); hình lĩnh vực vẽ mới, duyệt qua "Bảng duyệt hình" (DEC-56). Phạm vi dựng lượt này: mục 2, 3, 4, 7, 12, 13, 14 của bản quyết định; mục [CÒN MỞ] chỉ dựng khung, giữ ngoặc vuông.
>
> **Đang ở:** Kế hoạch `05-website/KE-HOACH-PHASE-2.md` đã sửa theo mười yêu cầu ở mục 18 của bản quyết định (DEC-57 đến DEC-67); **chờ chủ dự án duyệt bản sửa** trước bước 2. Bước 1 đã làm trên nhánh `phase-2` (chưa commit): trang nội bộ `/noi-bo/duyet-hinh` với bốn hình lĩnh vực mới (mục 14.1), chủ dự án đã duyệt cả bốn hình (30/11), và chốt kiểu thẻ lĩnh vực: hình chạy liên tục trên máy tính (điện thoại: chạy một chu kỳ khi cuộn tới, đỡ tốn cho máy yếu), khi chọn vào thẻ dùng hiệu ứng "Bừng sáng", bỏ viền năng lượng. Lên bản thử dev.dts-tech.vn khi bật lại `dev-bat.cmd`.
>
> Các mô tả bên dưới về bốn lĩnh vực (DEC-28), menu bảy mục, câu chủ đề DEC-24 là của Phase 1 và đã bị thay.

> **29/11/2026 (DEC-36):** kho chuyển từ `F:\DEV\DTS` sang `F:\DEV\DTS\website`. Các chỗ ghi `F:\DEV\DTS` ở phần lịch sử bên dưới nay hiểu là `F:\DEV\DTS\website`.

## Đang ở đâu

Chủ dự án chuyển sang làm **website trước** (DEC-17). Việc thiết kế bìa hồ sơ năng lực tạm dừng, chưa chốt bìa nào.

Hai luồng việc, mỗi luồng một phiên trò chuyện riêng trong cùng Project DTS_Brand:

| Luồng | Trạng thái | File để đọc trước |
|---|---|---|
| Website | **Phase 2 (30/11): xong bước 1 (Bảng duyệt hình), chờ duyệt hình và bản kế hoạch đã sửa; xem ghi chú đầu file.** Phase 1 đã xong tới góp ý 1–5, bản thử https://dev.dts-tech.vn, nội dung sửa bằng trang quản trị, bảng CSV đóng băng. Lịch sử Phase 1: bản demo **v9**: **giao diện và bố cục đã ổn (DEC-30)**, dùng làm mẫu hình ảnh chuẩn. Đang ở bước chuẩn bị dựng website thật. Đã có: bản đặc tả `05-website/DAC-TA-WEBSITE.md` (chờ duyệt), 32 file SVG trong `05-website/tai-san/`, bảng câu chữ `05-website/noi-dung/noi-dung-website.csv` (297 dòng, 49 dòng chờ nội dung thật, cột tiếng Anh còn trống). Hạ tầng đã quyết ở DEC-31. Trình tự hạ tầng ở DEC-32 (dựng trên máy cá nhân, mua tên miền sớm đứng tên công ty, thuê máy chủ sát ngày đưa lên). Cách dựng và kiểm ở DEC-33, ghi tại mục 12.1 của bản đặc tả: mỗi bước một phiên Claude Code trên nhánh riêng, ba lớp kiểm. DEC-34, DEC-35: Claude Code trên máy tự chạy liền bước 1–6 ở chế độ auto, xem mục "Lượt chạy tự động" bên dưới. Bước kế: chủ dự án mở Claude Code tại `F:\DEV\DTS` và dán lệnh khởi động; song song điền bảng câu chữ và mua tên miền. Nội dung v9: giữ bố cục, đồ họa, màu sắc của v6 (tạm thời ổn, DEC-27) và bốn lĩnh vực (DEC-28); v7 thêm logo gốc, menu nổi, lớp chuyển động theo DEC-29; v8 sửa thẻ lĩnh vực, sơ đồ giám sát điện năng, quy trình triển khai; v9 thêm hiệu ứng nút, chuyển động ở đầu các trang con, chân trang rõ tiêu đề. File trên máy: `05-website/demo/v9/index.html`; cũng đăng thành artifact "DTS – Bản demo website v9". Việc tiếp: chủ dự án cung cấp nội dung thật cho các chỗ ngoặc vuông; thêm hạng mục con cho từng lĩnh vực; thêm tiếng Anh; dựng bằng Vue/Nuxt (DEC-02) | `05-website/DTS-QUYET-DINH-PHASE-2.md`, `05-website/PHASE-2-TOM-TAT.md`; lịch sử: `00-so/BAN-GIAO-WEBSITE.md` |
| Bìa và hồ sơ năng lực | **Làm lại từ 30/11 (DEC-37, DEC-38).** Đã có mẫu bản 2, 9 trang: `04-mau-tai-lieu/hsnl/hsnl2.pdf` (mã `build2.py`, `render2.py`; ảnh từng trang trong `xem-truoc2/`). Gồm: bìa (hình ba tầng của v9, nửa dưới mảng xanh nhiều sắc có cạnh nghiêng cùng độ dốc với khối), trang mở phần, Giới thiệu, Lĩnh vực hoạt động (bốn lĩnh vực DEC-28), Giải pháp tiêu biểu, Quy trình và cam kết, Dự án, bìa sau, trang quy tắc trình bày. Hình lấy từ `05-website/tai-san/` (bản chép ở `03-nhan-dien/tai-san/`). Logo dùng `01-goc/Logo_DTS.png`. Chờ chủ dự án nhận xét; sau đó chủ dự án gửi nội dung thật để Claude dựng bản đầy đủ. 21 bìa cũ không dùng tiếp | `03-nhan-dien/TONG-KET-BIA.md`, `03-nhan-dien/BIA-DA-CHON.md` |

## Sau lượt chạy tự động (01/12/2026)

- Cập nhật nội dung từ hồ sơ năng lực bản 10 (`05-website/CAP-NHAT-TU-HO-SO-NANG-LUC.md`): bảng thay đổi và các mục chờ quyết ở `05-website/web/bao-cao/phase-2/cap-nhat-hsnl.md`. Số điện thoại mới 0985.858.079; trang Giới thiệu ba đoạn có tên, tầm nhìn, sứ mệnh, bốn giá trị, thư ngỏ (chờ tên Giám đốc).
- Sửa giao diện theo góp ý chủ dự án (9 mục): bảng xổ menu nền tối căn trái theo tên thẻ, Giải pháp gọn bốn nhóm xổ bảng con; chọn mục thì bảng đóng; chuỗi Đo → Tối ưu dựng lại nền tối có biểu tượng; viền năng lượng nhanh hơn (0,8 s) và bừng sáng khi vẽ xong; tiêu đề khối trong trang con to hơn; thẻ hạng mục đủ biểu tượng lục giác (dùng bộ 16 biểu tượng bước 6); chân trang thông tin công ty có biểu tượng từng dòng; nút Zalo và gọi điện nổi góc phải dưới (☎ bỏ khỏi thanh menu). Zalo theo số 0985.858.079, cần DTS xác nhận số này có tài khoản Zalo.

- 02/12/2026, sửa đợt 2 theo góp ý chủ dự án: bảng xổ menu đồng bộ (biểu tượng lục giác, không số hiệu, khung sáng bao cả tên và ▾), chuỗi "Đo lường" bỏ ngoặc giao thức và bỏ màn hình giám sát minh họa, viền năng lượng 0,55 s, thẻ chọn được cùng một kiểu (lục giác nền sáng, bỏ số hiệu), chân trang hai tầng; quyết định 10 mục chờ (ghi ở cap-nhat-hsnl.md mục C): ba cam kết ở Giới thiệu, đoạn hai tầng ở Giải pháp, hình đầu trang Giải pháp vẽ lại (bốn cảnh lĩnh vực, đã dùng trên trang), 12 ứng dụng AI theo lĩnh vực, bỏ thời hạn bảo hành, Giám đốc Nguyễn Văn A, tạm chỉ tiếng Việt (ẩn nút chọn ngôn ngữ), thêm RS-232/RS-422. Bộ kiểm đầy đủ: mọi mục đạt (5 mục so mốc ảnh vẫn chờ duyệt mốc).
- 02/12/2026, sửa đợt 3 theo góp ý chủ dự án: khoảng cách các mục menu chính đều nhau (mục có ▾ cùng lề với mục thường), vạch tiến độ cuộn rõ hơn (rãnh, vạch sáng 3px, đầu sáng); hạng mục 1.2 rút tên thành "Hệ thống quản lý năng lượng"; đầu trang Sản phẩm dùng hình riêng (DTS Gateway và DTS Monitor); đầu trang con thiết kế lại (cột chữ trái không lấn sang hình, sân hình bên phải có khung góc, lưới, vòng quỹ đạo, vạch ngăn; bỏ dải chéo v9); chân trang một lưới bốn cột. Mục 14 (DEC-81) đã làm sau khi chủ dự án duyệt bảng (`05-website/web/bao-cao/phase-2/muc-14-bang-sua.md`): bỏ ngày thành lập ở Giới thiệu, thư ngỏ, JSON-LD (Giới thiệu giữ da-duyet); sửa giọng văn hai trang nháp; thêm hạng mục 2.5 Tủ điện và tủ điều khiển (16 hạng mục, biểu tượng tủ điện mới), sửa ranh giới 2.1. Chạy thật: Dự án, Đội ngũ, Đối tác tự ẩn cả trang, menu, chân trang. `DTS-QUYET-DINH-PHASE-2.md` chưa cập nhật 16 hạng mục (file khóa sửa). Bộ kiểm đầy đủ: mọi mục đạt sau khi chạy lại hai mục (5 mục so mốc ảnh chờ duyệt mốc).
- 02/12/2026, sửa đợt 4 theo góp ý chủ dự án (14 mục, `05-website/web/bao-cao/phase-2/gop-y-dot-4.md`): menu chính đứng giữa logo và nút Liên hệ; đầu trang con bỏ bốn góc khung; viền năng lượng nhanh hơn (0,35 s; vòng dải lĩnh vực 1,6 s); chữ trải hết khung và căn đều (từ 641px), lưới thẻ đều theo số thẻ, hàng cuối căn giữa (`.luoi-deu`); khối tiêu đề có mô tả dài xếp một cột; hai khối trắng liền nhau không cộng đôi khoảng cách; Giới thiệu tắt Thư ngỏ (công tắc); "Kiểm tra tại đây" dẫn tới dataenergy.vn; bỏ trang Sơ đồ trang, tạm ẩn Đội ngũ và Đối tác (cờ `tam_an`, ẩn ở mọi chế độ); công tắc `hien_khoi_cho_bo_sung` cho các khối "Nội dung chờ bổ sung"; Giao thức và kết nối thành sơ đồ khối, Tiêu chuẩn và mô hình thành bảng; bản nháp Chính sách bảo mật và Điều khoản sử dụng (nhap, chờ DTS và luật sư soát).
- 02/12/2026, sửa đợt 5 theo góp ý chủ dự án (13 mục, `05-website/web/bao-cao/phase-2/gop-y-dot-5.md`): DTS Monitor đổi tên thành **DTS EMS**, sản phẩm gom theo loại (thiết bị / phần mềm); hotline luôn hiện trên thanh menu, cụm Gọi – Zalo – WhatsApp – Email (điện thoại: thanh ở đáy); chân trang bản quyền không năm, tạm ẩn Chính sách bảo mật, Điều khoản; bỏ công cụ tự kiểm tra; căn đều chỉ ở đoạn rộng; đệm khối 64px; bản đồ ghim đúng văn phòng; viền năng lượng 0,45 s; hình đầu trang không chui dưới menu; nút thử ẩn/hiện khối chờ ở bản thử. Chờ duyệt trong Bảng duyệt hình (Đợt 5): ba phương án favicon, bốn hình đầu trang (AI, Hỗ trợ và bảo hành, Kiến thức, Năng lực), hai biểu tượng menu. Cần DTS xác nhận số có WhatsApp; `DTS-QUYET-DINH-PHASE-2.md` và hồ sơ năng lực còn tên DTS Monitor.
- 02/12/2026, đợt 6 (`05-website/web/bao-cao/phase-2/gop-y-dot-6.md`): chủ dự án duyệt hết hình Đợt 5 — favicon phương án A (nguồn `public/favicon.svg`, `npm run tao-favicon`), bốn hình đầu trang và hai biểu tượng menu đã lên trang. Nút liên hệ góc phải làm lại: tai nghe + chữ "Liên hệ", màu hổ phách, thu gọn khi cuộn, hoạt ảnh giới thiệu các kênh dưới 5 s rồi dừng. Bảng xổ Sản phẩm ba cột nhóm (Thiết bị / Phần mềm / Tài liệu và hỗ trợ); trang Sản phẩm mỗi nhóm một khu.
- 02/12/2026, đợt 7 (`05-website/web/bao-cao/phase-2/gop-y-dot-7.md`): bảng Sản phẩm cùng kiểu Giải pháp (danh sách nhóm + bảng con); dòng AI trên bảng Giải pháp sáng khi rê; tên nhóm màu xanh sáng; nhãn AI cho 11 hạng mục liên quan AI; tiêu đề khối thành dải màu; lưới đều giãn hàng cuối; trang Giải pháp, nhóm, hạng mục ít chữ liền khối (thẻ ý, lưu đồ, lưới dấu tích); Kiến thức có khối "Tra cứu nhanh" tách nền.
- 02/12/2026, đợt 8 (`05-website/web/bao-cao/phase-2/gop-y-dot-8.md`): tiêu đề khối kiểu thước đo + dấu lục giác (thay dải chuyển sắc); bỏ nền chuyển sắc xanh đậm ở thẻ, đầu panel; ô cam kết nền vàng; chữ thẻ Quy trình căn trái; menu bỏ màu tên nhóm và nhãn AI (chỉ còn trong trang). Đợt 7 rút gọn câu chữ nháp 16 hạng mục, 4 nhóm.
- 03/12/2026, đợt 9 (`05-website/web/bao-cao/phase-2/gop-y-dot-9.md`): bỏ thước đo (tiêu đề khối: lục giác + đường mảnh); bỏ mọi vạch màu mép trái / đỉnh thẻ; ô cam kết nền vàng nhạt + lục giác hổ phách; tên thẻ không xuống dòng sớm (h3, h4 bỏ text-wrap balance); lưới bài viết, thẻ liên quan không còn ô trống. Đợt 9b: bỏ nhãn AI ở danh sách hạng mục; bỏ vạch chuyển sắc còn sót (Năng lực, Giới thiệu, Đội ngũ); thẻ ý bỏ số; khối "Tìm hiểu thêm về DTS" thành thẻ liên kết. Đợt 9c: thẻ chữ có vạch chỉ thị (phương án A); viền năng lượng vùng sáng màu xanh chủ đạo; nhóm sản phẩm thành file nội dung (Thiết bị, Phần mềm), khối "Danh mục sản phẩm" dạng dải; các lưới tự giãn khi thêm nội dung. `DTS-QUYET-DINH-PHASE-2.md` đã đồng bộ (03/12, chủ dự án cho phép): DTS EMS, 16 hạng mục, nhóm sản phẩm (mục 12.4 mới). Rà soát 03/12 (`05-website/web/bao-cao/phase-2/ra-soat-03-12.md`): header an toàn, chặn gửi biểu mẫu từ website khác, vá lỗ hổng thư viện (19 → 14, hết critical), trang danh sách chỉ tải trường thẻ cần, dọn token / khóa chữ thừa, cập nhật QUAN-TRI.md.

## Lượt chạy tự động Phase 2 (bước 2–8), XONG (01/12/2026)

Chủ dự án cho chạy tự động ngày 30/11/2026, có điều phối viên giám sát. Cách làm: `05-website/web/bao-cao/phase-2/DIEU-PHOI.md`. Mỗi bước một subagent dựng, một subagent soát độc lập, điều phối viên xem lại bằng trình duyệt, commit trên nhánh `phase-2`. Không đưa lên chạy thật.

Tiến độ Phase 2: bước 1 xong (Bảng duyệt hình, kiểu thẻ lĩnh vực đã chốt). Bước 2 xong (30/11: 4 nhóm, 15 hạng mục, mã tiếng Anh riêng, trạng thái từng ngôn ngữ, 12 dòng 301, chế độ chạy thật ẩn trang nháp; soát độc lập một vòng sửa; phiếu `bao-cao/phase-2/buoc-2.md`). Bước 3 xong (01/12: menu sáu mục và nút Liên hệ, bảng Giải pháp theo nhóm và một liên kết AI, chân trang mới, Điều khoản sử dụng, Sơ đồ trang, trang khung Sản phẩm, Năng lực, Đội ngũ, Đối tác; trang AI dùng khuôn trang nhãn chung; soát độc lập một vòng sửa; phiếu `bao-cao/phase-2/buoc-3.md`). Bước 4 xong (01/12: trang chủ bảy khối, màn hình giám sát minh họa dựng bằng mã, bản tĩnh ở trang chủ, bản sống chờ duyệt trên Bảng duyệt hình Đợt 2; bỏ khối Giải pháp tiêu biểu; bộ kiểm đầy đủ lần 1: 52 đạt, 5 trượt đã sửa và chạy lại đạt; phiếu `bao-cao/phase-2/buoc-4.md`). Bước 5 xong (01/12: Sản phẩm, DTS Gateway, DTS Monitor, Tài liệu, Hỗ trợ và bảo hành; Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác; Kiến thức ba nhóm, tám bài khung, Câu hỏi thường gặp; thông số chờ kỹ sư DTS; soát độc lập một vòng sửa; phiếu `bao-cao/phase-2/buoc-5.md`). Bước 6 xong (01/12: Bảng duyệt hình Đợt 3 chờ duyệt: đầu trang Giải pháp thay khiên bằng phiến tự động hóa, đầu trang Sản phẩm, 16 biểu tượng lục giác tự vẽ nét, sơ đồ kể chuyện theo cuộn, khuôn sơ đồ kiến trúc và bốn sơ đồ năng lượng; bỏ hình An toàn thông tin; soát độc lập một vòng sửa; phiếu `bao-cao/phase-2/buoc-6.md`). Bước 7 xong (01/12: công tắc 38 khối trong `cai-dat.yml`, chế độ chạy thật xóa câu chữ chưa duyệt, `npm run san-sang` liệt kê việc trước khi chạy thật, khung SEO robots/sitemap/canonical/hreflang/JSON-LD/ảnh chia sẻ, từ cấm trên mọi trang, ảnh ứng viên làm mốc chờ duyệt; sửa hiệu năng trang chủ; bộ kiểm đầy đủ lần 2: 77 đạt, 1 trượt do sai số vẽ ảnh đã sửa bộ kiểm, 5 tạm bỏ qua chờ duyệt mốc; phiếu `bao-cao/phase-2/buoc-7.md`). Bước 8 xong (01/12: nội dung nháp 4 nhóm, 15 hạng mục, toàn văn bài 3, 2, 4, dàn ý bài 1, 5–8, SEO riêng 28 trang, tất cả `nhap`; soát độc lập một vòng sửa; phiếu `bao-cao/phase-2/buoc-8.md`). Lượt chạy tự động XONG 01/12: báo cáo `05-website/web/bao-cao/phase-2/BAO-CAO-PHASE-2.md`; chờ chủ dự án duyệt (hình bước 6, mốc giao diện, nội dung nháp bước 8).

## Lượt chạy tự động dựng website (DEC-34, DEC-35), CHƯA BẮT ĐẦU

Chạy bằng Claude Code trên máy, mở tại `F:\DEV\DTS`, chế độ quyền auto. Không hỏi lại chủ dự án; gặp chỗ phải chọn thì tự chọn phương án hợp bản đặc tả nhất và ghi vào báo cáo.

1. Commit hiện trạng thư mục làm mốc, rồi tạo nhánh `web`.
2. Chạy bước 1–6 của mục 12 bản đặc tả theo mục 12.1, dự án đặt tại `05-website/web/`: mỗi bước giao cho một subagent mới, một subagent khác soát độc lập (tối đa hai vòng sửa), chạy lại toàn bộ bộ kiểm, rồi commit.
3. Sau mỗi bước cập nhật dòng "Tiến độ" bên dưới và ghi phiếu duyệt của bước vào `05-website/web/bao-cao/`.
4. Không làm bước 7; không đẩy mã lên mạng; không tạo tài khoản. Không bịa nội dung: 49 dòng chờ giữ ngoặc vuông. Tiếng Anh soạn nháp, đánh dấu chờ duyệt. Trang quản trị cấu hình theo GitHub, để lại hướng dẫn điền khóa.
5. Nếu Nuxt Studio không dùng được: không dừng; dựng xong website với nội dung sửa bằng file, ghi rõ trong báo cáo và nêu phương án quản trị thay thế để chủ dự án quyết.
6. Kết thúc: viết `05-website/web/bao-cao/BAO-CAO-TONG.md` gồm làm được gì, điểm nổi bật, hạn chế cần cải tiến, ảnh chụp đối chiếu với v9, cách chạy thử, việc chủ dự án cần kiểm tay.

Nếu lượt chạy đứt giữa chừng: mở lại Claude Code, gõ "tiếp tục"; phiên mới đọc dòng Tiến độ và làm tiếp từ bước dang dở.

Tiến độ: bước 1 xong (khung Nuxt 4, menu, chân trang, song ngữ, bộ kiểm). Bước 2 xong (23/11, Nuxt Content 14 bộ sưu tập, nhập CSV, Nuxt Studio cần máy chủ Node; bộ kiểm 23 mục). Phiếu trong `05-website/web/bao-cao/`. Bước 3 xong (bốn trang lĩnh vực, trang Giải pháp, khuôn hạng mục con, component dùng lại; bộ kiểm 29 mục). Bước 4 xong (trang chủ vi/en khớp v9, chuyển động 60 khung/s, Lighthouse trang chủ 98; bộ kiểm 35 mục). Bước 5 xong (24/11, Giới thiệu, Dự án, Tài liệu, Tin tức, Liên hệ, Chính sách bảo mật; biểu mẫu gửi SMTP qua máy chủ Node, chống thư rác; bộ kiểm 42 mục). Bước 6 xong (24/11, logo bản nhẹ, mỗi trang 346–471 KiB, Lighthouse 91–100, trợ năng, WebKit/Edge, đối chiếu v9 năm bề rộng; bộ kiểm 54 mục). Lượt chạy tự động xong; báo cáo `05-website/web/bao-cao/BAO-CAO-TONG.md`. Nâng cấp 1 xong (24/11, phiếu `05-website/web/bao-cao/nang-cap-1.md`): mục kiểm console sạch 28 trang (cờ debug bị bật do Lighthouse trong bộ kiểm ghi biến DEBUG, đã sửa); logo vector **không làm được** vì `01-goc/Logo_DTS.ai` hỏng dữ liệu nhị phân, cần xin lại file gốc; biểu mẫu lưu giới hạn tần suất và phiếu vào SQLite, không tiêu phiếu khi chưa gửi được; soạn sẵn `05-website/web/TRIEN-KHAI.md` cho bước 7; bộ kiểm 56 mục, 55 đạt, Firefox bỏ qua. Góp ý 1 xong (24/11, phiếu `05-website/web/bao-cao/gop-y-1.md`): viền năng lượng khi rê chuột, quy trình triển khai làm lại, bộ xem ảnh dự án, sơ đồ "Điểm đo" và hình Kiểm toán năng lượng mới, cờ ở nút VI/EN, thanh menu nền tối (chờ duyệt vì khác v9); bộ kiểm 56 mục, 55 đạt, Firefox bỏ qua. Góp ý 2–4 xong (25/11): thanh menu nền tối đã duyệt; viền "nạp mạch" cho thẻ, viền "thở" cho nút, vệt sáng quay cho dải lĩnh vực; quy trình chạy tuần tự có mũi tên; tên tiếng Anh, địa chỉ, điện thoại, email thật, bỏ mã số thuế, bản đồ trang Liên hệ (bảng câu chữ còn 46 dòng chờ); bộ kiểm 55/56 đạt. Bước kế: 7, chờ chủ dự án (kiểm tay, duyệt mục chờ, Cổng 3).

## Nhận xét của chủ dự án qua các bản demo web (để không lặp lỗi)

- v1: hình đường mạch rối, chưa bao hàm giá trị công ty; phông khó đọc; còn "AI".
- v2 (nền sáng, phẳng): đơn giản, thiếu màu sắc công nghệ hiện đại, tương lai.
- v3, v4 (nền tối phát sáng, hình ba tầng): "khá tốt", "tư duy bản v4 đã khá ổn nhưng chưa hoàn hảo"; mảng hình học chưa nhiều, chưa kết hợp tốt biểu tượng kỹ thuật trừu tượng.
- v5 (thêm lưới tam giác, vòng chia vạch, lục giác, dấu cộng, sóng): nhiều chi tiết thừa, trong khi chi tiết chính vẫn đơn giản, phổ biến.
- v6: bố cục, đồ họa, màu sắc tạm thời ổn. Đã sửa: biểu tượng chưa gắn với nội dung; đường nhấp nhô ở nhóm Giải pháp năng lượng "hơi nhạy cảm".
- v6 (xem lại ngày 22/11): logo bị che (thực ra bản vector bị cắt đỉnh chữ); menu chính đơn giản quá. Chủ dự án cho tự do thiết kế, muốn có chuyển động thể hiện công nghệ cao (DEC-29).
- v7: quầng sáng xanh đi theo con trỏ phủ lên chữ trên nền trắng ở các thẻ, làm mờ chữ. Đã sửa: hiệu ứng theo con trỏ chỉ đặt trên vùng nền tối, không nghiêng thẻ có chữ.
- Bài học: không thêm đồ trang trí rải rác quanh hình; đầu tư vào chính hình chủ đạo và giữ nền gọn; mỗi biểu tượng phải nói đúng nội dung đi kèm; tránh đường cong nhấp nhô.

## Bản demo v6

Đã chốt: DEC-22 (trang chủ nói năng lực chung), DEC-23 (hiệu ứng mạnh tay, màu tự do không tím), DEC-24 (câu chủ đề), DEC-25 và DEC-28 (bốn lĩnh vực), DEC-26 (ngôn từ trang trọng, chuyên môn), DEC-27 (bố cục, đồ họa, màu sắc tạm thời ổn).

Cấu trúc:
- Bốn lĩnh vực và mã trang: Phần mềm và chuyển đổi số (`phan-mem`); Hệ thống nhúng và tự động hóa (`he-thong-nhung`); An toàn thông tin (`an-toan-thong-tin`); Giải pháp năng lượng (`nang-luong`).
- Menu: Trang chủ; Giới thiệu; Giải pháp và sản phẩm (bốn lĩnh vực); Dự án; Tài liệu; Tin tức và sự kiện; Liên hệ. Tổng cộng 11 trang trong một file.
- Mỗi trang lĩnh vực cùng một khung: Tổng quan; Sản phẩm DTS (nếu có); Phạm vi cung cấp kèm Kết quả bàn giao; Quy trình triển khai; Liên hệ.
- Trang An toàn thông tin chỉ có khung, nội dung trong ngoặc vuông.
- Hạng mục con: hiện là các dòng trong khối "Phạm vi cung cấp" của trang lĩnh vực, chưa có trang chi tiết riêng. Chủ dự án định bổ sung thêm hạng mục con về sau.

Đồ họa:
- Nền: dải màu tối, lưới điểm mờ, vài mảng hình học lớn.
- Hình ba tầng, mỗi tầng một tiểu cảnh khối 3D: Phần cứng là bo mạch có vi mạch, linh kiện, đường dẫn; Phần mềm là khung giao diện, dòng lệnh, cột số liệu; Giải pháp là cụm khối nhà xưởng nối về một nút trung tâm có vòng đo màu xanh lá.
- Bốn thẻ lĩnh vực cùng ngôn ngữ khối 3D: giao diện phần mềm; bo mạch; khu vực có tường bao và khiên; khối đo đếm với dãy cột thấp dần từ xanh lam sang xanh lá.
- Biểu tượng lục giác: bốn lĩnh vực (mã lệnh, vi mạch, khiên, tia điện); tám dịch vụ mỗi cái một biểu tượng riêng.
- Phông Be Vietnam Pro; màu phụ xanh ngọc #2DD4BF, xanh lá #6EE7A8 thêm vào bảng DEC-12.

Bản v7 thêm so với v6 (đề xuất, chưa duyệt):
- Logo: dùng ảnh gốc `01-goc/Logo_DTS.png` nhúng vào trang, thay bản vector bị cắt đỉnh chữ.
- Menu: thanh nổi bo góc nền trắng, bám đầu trang khi cuộn, có vạch tiến độ cuộn; mục đang chọn có nền chuyển sắc nhạt, gạch chân chạy khi rê chuột; "Giải pháp và sản phẩm" mở bảng bốn lĩnh vực có biểu tượng; nút Liên hệ chuyển sắc có ánh quét. Trên điện thoại menu mở thành thẻ nổi.
- Chuyển động: xung sáng chạy từ tầng Phần cứng lên tầng Giải pháp; vòng đo quét; quầng vi mạch nhấp nháy; dòng chạy trên đường mạch; gói tin chạy trên sơ đồ giám sát điện năng; lưới hạt nối nhau và quầng sáng theo con trỏ ở đầu trang chủ; vạch quét dưới đầu mỗi trang; nội dung hiện dần khi cuộn; thẻ lĩnh vực nhấc nhẹ khi rê chuột, quầng sáng theo con trỏ chỉ nằm trên phần hình nền tối; chữ chủ đề chuyển sắc. Tất cả tắt khi máy đặt chế độ giảm chuyển động.
- Claude đã mở xem cả 11 trang ở màn hình 1440, trang chủ và trang Giải pháp năng lượng ở cỡ 390, menu điện thoại khi mở. Chuyển động chỉ kiểm bằng ảnh tĩnh và không có lỗi script; chưa xem được độ mượt thực tế.

Bản v8 thêm so với v7 (theo nhận xét ngày 22/11, chưa duyệt):
- Thẻ lĩnh vực khi rê chuột hoặc chọn: nhấc cao hơn, viền sáng xanh, vạch chuyển sắc chạy dưới đáy, số thứ tự đổi sang hổ phách, tên đổi màu, mũi tên "Xem chi tiết" trượt; hình của các thẻ còn lại tối đi, chữ của chúng giữ nguyên. Dải bốn lĩnh vực ở đầu trang và bảng lĩnh vực trong menu cũng có trạng thái nổi bật; lĩnh vực đang xem được đánh dấu trong menu.
- Sơ đồ giám sát điện năng: mỗi ô là một vật đúng nghĩa dựng khối 3D: công tơ (hộp đứng có màn hình số, cọc đấu dây), gateway (hộp có đèn, cổng mạng, hai ăng-ten, sóng), máy chủ (ba khối xếp chồng), người dùng (màn hình máy tính có biểu đồ và điện thoại). Trên điện thoại sơ đồ cuộn ngang được.
- Quy trình triển khai: sơ đồ năm nút lục giác có biểu tượng riêng (kính lúp, bút, bánh răng, bảng kiểm, tai nghe), nối bằng đường đứt chạy có mũi tên chỉ chiều; nhãn "Bước 01" đến "Bước 05". Trên điện thoại thành trục dọc có mũi tên xuống.
- Claude đã mở xem cả 11 trang ở màn hình 1440, trang chủ ở cỡ 390, thẻ khi rê chuột; không có lỗi script.

Bản v9 thêm so với v8 (theo nhận xét ngày 22/11, chưa duyệt):
- Nút: khi rê chuột nút nhấc lên, có vòng sáng và bóng theo màu nút, mũi tên trượt sang phải; khi bấm nút lún xuống; có viền rõ khi chọn bằng bàn phím. Liên kết chữ có gạch chân chạy ra; thẻ tin tức, dự án, câu hỏi thường gặp, ô nhập liệu, nút menu điện thoại cũng có trạng thái rê chuột.
- Đầu mười trang con: lưới hạt nối nhau trôi chậm, hai quầng sáng trôi, một tiểu cảnh khối 3D nổi riêng cho từng trang (Giới thiệu: tòa nhà trụ sở sáng đèn; Giải pháp và sản phẩm: bốn phiến lĩnh vực; bốn trang lĩnh vực: hình của lĩnh vực đó; Dự án: nhà xưởng mái răng cưa có ghim vị trí; Tài liệu: chồng hồ sơ có mũi tên tải về; Tin tức và sự kiện: tờ tin và tấm lịch; Liên hệ: phong thư, điện thoại, bong bóng trò chuyện). Lượt đầu Claude dùng lại hình có sẵn nên lệch nghĩa (trang Tin tức dùng hình "Người dùng"), chủ dự án yêu cầu vẽ lại đúng nghĩa từng trang, có chấm sáng bay lên và dịch nhẹ theo con trỏ; đường dẫn, tiêu đề, tên tiếng Anh hiện dần; vạch chuyển sắc chạy ra dưới tiêu đề.
- Chân trang: hai tiêu đề "Giải pháp và sản phẩm", "Công ty" to và đậm hơn, có dấu hình thoi phát sáng, vạch chuyển sắc và đường kẻ ngăn với các mục con; mục con thụt vào có mũi tên nhỏ, trượt nhẹ khi rê chuột.
- Claude đã mở xem đầu cả mười trang con ở màn hình 1440, một trang ở cỡ 390, chân trang và một nút khi rê chuột; không có lỗi script.

File trên máy (`05-website/demo/`):
- `index.html`, `build_demo.py`: bản v1, giữ nguyên không sửa.
- `v9/index.html`: bản v9. `v9/ma-dung/`: chạy `python build_v9.py index_v1.html ..\..\..\..\01-goc\Logo_DTS.png ..\index.html` (cần thư viện Pillow).
- `v8/`, `v7/`: các bản trước, cùng cách tổ chức.
- `v6/index.html`: bản v6.
- `v6/ma-dung/`: mã dựng v6. Chạy `python build_v6.py index_v1.html ..\index.html`. Chuỗi script biến đổi từ bản v1 (`build_v2.py`, `build_v3.py`, `build_v6.py`, `gfx5.py`, `gfx6.py`), chỉ để dựng lại bản demo. Khi chuyển sang Nuxt nên viết lại từ đầu, không giữ chuỗi script này.

Điểm yếu của bản demo khi xét làm nền cho website thật (Claude tự phản biện ngày 22/11):
- Một file HTML khoảng 450 KB sinh ra từ chuỗi chín lớp script vá chồng lên nhau; không bảo trì được, phải viết lại.
- Nội dung nằm cứng trong mã Python; chưa có tiếng Anh; mọi trang chung một địa chỉ (dùng dấu #) nên công cụ tìm kiếm chỉ thấy một trang.
- Hình minh họa do script Python vẽ ra; khi dựng thật cần xuất thành file SVG riêng. Hạng mục con thêm sau nên dùng bộ biểu tượng lục giác, không vẽ cảnh 3D riêng cho từng cái.
- Chưa đo tốc độ; logo PNG nhúng hai lần; nhiều chuyển động chạy liên tục. Các chuyển động viết bằng SMIL (xung sáng, chấm bay lên, hình nhấp nhô) chưa tắt theo chế độ giảm chuyển động.
- Mới kiểm bằng Chrome không giao diện với phông Inter; chưa thử Safari, iPhone, Firefox, phông Be Vietnam Pro thật.
- Biểu mẫu Liên hệ chưa gửi được đi đâu; chưa có trang chi tiết cho tin tức, dự án, hạng mục con.

Giới hạn:
- Không mở được trang masothue.com; cách chia chỉ dựa trên đoạn ngành nghề chính chủ dự án dán vào.
- Claude chưa mở các website kỹ thuật tham khảo; khung trang dựa trên hiểu biết sẵn có.
- Claude xem trước bằng phông Inter (máy dựng không có Be Vietnam Pro).
- Sau lần sửa cuối, Claude mới xem lại trang chủ và các phần bị đổi ở bốn trang lĩnh vực (màn hình 1440); chưa xem lại cỡ điện thoại.

## Đã có

- Logo vector dựng lại từ PNG: `03-nhan-dien/logo/`.
- Khảo sát 10 website công nghiệp: `02-khao-sat/KHAO-SAT.md`.
- Ba bản mẫu website đầu tiên, đã bị bác (DEC-07): `02-khao-sat/ba-huong/`. Giữ để biết cái cần tránh.
- Bản thử hồ sơ năng lực 4 trang, bảng màu ngả xanh lam, chữ Montserrat và Fira Sans: `04-mau-tai-lieu/hsnl/hsnl.pdf` (mã: `build.py`, `render.py`). Bìa trong file này là bản 3, chưa phải bìa được chọn.
- 21 phương án bìa qua sáu đợt; đang giữ làm ứng viên: 1, 2, 4, 7. Mã: `covers.py`, `bia_hai_hoa.py`.

## Giả định chờ xác nhận

- Tên tiếng Anh "Vietnam Industrial Services and Digital Transformation JSC".
- Toàn bộ câu chữ trong bản thử hồ sơ.
- Tên sản phẩm "DTS Gateway", "DTS Energy Monitor" (bản demo web ghi "[Tên sản phẩm]").
- Bản demo web: tính năng gateway, phần mềm, phạm vi cung cấp, kết quả bàn giao, đầu ra các bước, câu hỏi thường gặp là nội dung mẫu do Claude viết.
- Bản demo web mới chỉ có tiếng Việt; sơ đồ menu trong `Y-TUONG-WEBSITE.md` chưa sửa theo DEC-19, DEC-28.
- Bản thử hồ sơ 4 trang cũ (`hsnl.pdf`) vẫn theo ba nhóm của DEC-13; mẫu bản 2 đã theo bốn lĩnh vực DEC-28.
- Mẫu hồ sơ bản 2: câu chữ giới thiệu, các gạch đầu dòng của bốn lĩnh vực, ba cam kết, năm bước quy trình, bản tiếng Anh đều do Claude soạn, chờ duyệt. Số trên màn hình minh họa không phải số thật.

## Việc chưa làm được

- Thư mục `F:\DEV\DTS` đã có `.git`; các file v6 mới chép vào chưa được commit.
- Chưa có ảnh thật, số điện thoại, email, tên miền.
- Phản biện độc lập mới chạy một lần (ở Cổng 1 đầu tiên); các đợt bìa sau và các bản demo web chỉ do Claude tự xem lại.
- Trong `04-mau-tai-lieu/hsnl/xem-truoc/` trên máy còn ảnh của các bìa đã bỏ (3, 5, 6, 8, 9, 10).

## Quy trình

`QUY-TRINH.md` (4 giai đoạn, 4 cổng) được duyệt ngày 19/11 nhưng giai đoạn thiết kế đã đi khác: sau khi Cổng 1 không đạt, công việc chuyển thành các vòng làm thử ngắn và sửa theo phản hồi. Từ khi dựng website thật, luồng website theo DEC-33: dùng lại phần bộ kiểm, soát độc lập và Cổng 3, Cổng 4 của file đó; chi tiết ở mục 12.1 của `05-website/DAC-TA-WEBSITE.md`.
- 19/12/2026, mục 15–17 của `05-website/CAP-NHAT-TU-HO-SO-NANG-LUC.md` (`05-website/web/bao-cao/phase-2/muc-15-16-17.md`): đường dẫn QR tem `/D/<sn>` chuyển 302 tới trang DTS Gateway; trang DTS Gateway lấy câu chữ từ catalogue (vi đã duyệt, en chờ; danh sách đồng hồ tương thích giữ nháp); catalogue PDF lên mục tải về; TRIEN-KHAI.md mục 8a việc cần làm trước khi giao tem, catalogue. Chưa commit.
