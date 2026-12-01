# Phase 2 – Bước 8: Nội dung nháp

01/12/2026. Theo `KE-HOACH-PHASE-2.md` bước 8; bản quyết định mục 1.3, 1.4, 2 (cột Phạm vi), 2.5, 2.6, 5, 7 điểm 8, 12.2, 13, 16;
DEC-52, DEC-54, DEC-59, DEC-60, DEC-65; `DIEU-PHOI.md` luật 1–8.

## Phiếu mở

**Mục tiêu.** Soạn nội dung tiếng Việt nháp cho 4 trang nhóm và 15 trang hạng mục theo khuôn mục 5 và cột Phạm vi; toàn văn bài Kiến thức
3, 2, 4; tiêu đề, tóm tắt, dàn ý bài 1, 5, 6, 7, 8; tiêu đề và mô tả SEO riêng cho từng trang nhóm, hạng mục, bài viết, trang AI. Mọi thứ
trạng thái `nhap`.

**Phạm vi.** `content/nhom/`, `content/hang-muc/`, `content/bai-viet/`, `content/trang-nhan/`; mô hình nội dung và trang
`/giai-phap/<mã>`, `/kien-thuc/<mã>` chỉ ở mức để trường nội dung mới hiện ra; bộ kiểm SEO và liên kết nội bộ.

**Không làm.** Không đổi mã nội bộ, mã tiếng Anh, `lien_quan`, nhãn, liên kết bài ↔ hạng mục, trạng thái. Không soạn tiếng Anh nội dung dài
(luật 7). Không điền con số, cam kết, điều luật, thời hạn, khách hàng, chứng chỉ. Không sửa CSV, bản quyết định, `00-so/`, `01-goc/`,
`demo/`, `tai-san/`. Không chạy cả bộ kiểm, không commit.

**Tiêu chí đạt (kiểm được).**
1. 15 hạng mục có đủ khối Nhu cầu, Giải pháp, Phạm vi cung cấp, Kết quả bàn giao (và Ứng dụng AI cho sáu hạng mục nhãn `ai`); 4 nhóm có
   Tổng quan; mọi tiêu đề khối đúng khuôn mục 5.
2. Tám bài: bài 3, 2, 4 toàn văn; bài 1, 5–8 dàn ý; bài 1 giữ chỗ chờ đối chiếu Luật 77/2025/QH15; tiêu đề nguyên văn mục 13 không đổi.
3. Mọi nhóm, hạng mục, bài viết, trang AI có `seo` riêng hai ngôn ngữ; tiêu đề hạng mục chứa tên hạng mục; mô tả tiếng Việt 120–170 ký tự.
4. Từ cấm, "hỗ trợ"/"áp dụng" + giao thức, ngoặc vuông, đủ vi/en, chạy thật không lộ nháp: đạt khi chạy riêng.
5. `nuxt generate` bản thử và bản chạy thật thử nghiệm thành công vào thư mục tạm; typecheck đạt.

## Phiếu duyệt

### Đã làm — mô hình và giao diện (lý do: trường nội dung mới cần hiện ra)

Trang hạng mục ở bước 2–7 chỉ có trường `pham_vi`; các khối Nhu cầu, Giải pháp, Kết quả bàn giao, Ứng dụng AI, Sản phẩm DTS liên quan là
ô chờ cố định trong mã. Để nội dung hiện ra, thêm trường **tùy chọn** (không đổi trường cũ; Studio sửa được):

- `mo-hinh-noi-dung.mjs`: khối `seo` (`tieu_de`, `mo_ta`, mỗi trường { vi, en }) cho `nhom`, `hang_muc`, `trang_nhan`, `bai_viet`;
  `nhom.tong_quan_chi_tiet` (các đoạn sau `tong_quan`); `hang_muc.nhu_cau`, `giai_phap`, `pham_vi_cung_cap`, `ket_qua_ban_giao`,
  `ung_dung_ai` (danh sách khối chữ).
- `app/pages/giai-phap/[ma].vue`: mỗi khối hiện nội dung khi có, chưa có thì giữ ô chờ như trước (chạy thật tự ẩn như trước). Khối Giải
  pháp hiện chữ; sơ đồ kiến trúc vẫn chỉ hiện khi `so_do.da_duyet`. Bản tiếng Anh mọi đoạn là cùng câu giữ chỗ thì hiện một lần.
  Tiêu đề, mô tả, og:title đọc `seo` nếu có.
- `app/components/KhoiSanPhamLienQuan.vue` (mới): khối "Sản phẩm DTS liên quan" của trang nhóm và hạng mục đọc trường `nhom` sẵn có
  của sản phẩm (cùng trường trang sản phẩm dùng cho "Dùng trong giải pháp"), nên liên kết hai chiều không phải ghi hai lần. Hiện:
  1.1 → DTS Gateway, DTS Monitor; 1.2 → DTS Monitor; 4.2 → DTS Gateway; nhóm Năng lượng, nhóm Thiết kế theo yêu cầu.
- `app/pages/kien-thuc/[ten].vue`: tiêu đề, mô tả SEO đọc `seo` nếu có.

### Đã làm — nội dung (mọi bản ghi giữ `nhap` cả hai ngôn ngữ; bản en nội dung dài là `[English draft pending Vietnamese approval]`)

Khối nội dung chèn giữa hai dòng chú thích `# --- Bước 8: …` / `# --- hết nội dung bước 8 ---` trong từng file.

**Bốn nhóm** (`tong_quan` + `tong_quan_chi_tiet`, viết cho người quyết định; không lặp câu khối 2 đã duyệt đang hiện ngay trên):
- Năng lượng: chu trình Đo → Quản lý → Tiết kiệm → Tuân thủ; số liệu cho người quản lý; nghĩa vụ cơ sở trọng điểm (ngoặc vuông luật);
  quy mô triển khai linh hoạt (câu khối 4 đã duyệt).
- Tự động hóa: thiết kế theo ISA-95 cấp 0–2; lợi ích cho quản lý sản xuất; cải tạo dây chuyền theo lịch sản xuất; nối lên tầng phần mềm.
- Phần mềm: ISA-95 cấp 3–4; số liệu về một nơi; nhập một lần, dùng chung.
- Thiết kế theo yêu cầu: ba chuyên ngành; các giai đoạn và nghiệm thu từng giai đoạn; Nền tảng DTS do DTS thiết kế / phát triển (mục 12.1).

**15 hạng mục** — mỗi hạng mục: Nhu cầu (1–2 đoạn, mở bằng nhu cầu, không tả điểm yếu), Giải pháp (2–3 đoạn), Phạm vi cung cấp (4–6
dòng, bám cột Phạm vi mục 2), Kết quả bàn giao (4–5 dòng, dựa trên câu chữ Quy trình khối 4 đã duyệt: hồ sơ thiết kế, nghiệm thu theo
tiêu chí đã thống nhất, tài liệu và đào tạo, bảo hành `[cần bổ sung thời hạn bảo hành]`), Ứng dụng AI cho 1.1, 1.2, 2.3, 3.1, 3.4, 4.1
đúng danh sách mục 2.5 (dự báo phụ tải, phát hiện tiêu thụ bất thường; kiểm tra ngoại quan; bảo trì dự đoán; trợ lý AI; mô hình AI theo
đặt hàng). Điểm riêng:
- 1.2: "áp dụng ISO 50001"; không một chữ nào về chứng nhận (DEC-65).
- 1.4: ba chỗ `[cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]` (nghĩa vụ, biểu mẫu hồ sơ, danh mục hồ sơ cần lập); không có chữ
  "kiểm toán" (DEC-52).
- Giao thức (DEC-59, DEC-54): 1.1 và 4.2 nêu đủ danh sách mục 12.2 bằng câu mẫu "DTS thiết kế và tích hợp hệ thống sử dụng các giao thức…"
  và "kết nối qua RS-485, Ethernet, Wi-Fi…", "qua HTTPS/REST API"; 2.1 (Modbus RTU/TCP, OPC UA), 3.2 và 4.1 ("kết nối qua …") nêu phần
  liên quan. Không câu nào có "hỗ trợ" hay "áp dụng" kèm giao thức.
- Viết tắt có tên tiếng Việt ở lần đầu trong trang: PLC, HMI, SCADA, MES, OEE, ERP, RFID, API, IoT, RAG; "phần mềm nhúng (firmware)".

**Trang AI trong công nghiệp:** `seo` riêng.

**Kiến thức** (tiêu đề nguyên văn mục 13, tóm tắt bước 5 giữ nguyên; thân bài đặt sau front matter; bản en giữ nguyên câu giữ chỗ):
- Bài 3 (toàn văn, ~4.900 ký tự): định nghĩa, công thức, bốn điểm thống nhất trước khi tính (ranh giới đo, kỳ tính, sản phẩm tiêu chuẩn,
  quy đổi năng lượng), tiêu thụ nền và mô hình năng lượng – sản lượng (cũng là cách lập đường cơ sở ISO 50001), so sánh giữa ca, giữa
  dây chuyền, dùng trong quản lý, số liệu cần có.
- Bài 2 (toàn văn, ~4.700 ký tự): ba tầng và vị trí trong ISA-95, chia chức năng, an toàn (ISO 13849 / IEC 62061), tiêu chí chọn PLC,
  HMI (tham khảo ISA-101), khi nào cần SCADA, một cách tổ chức cho dây chuyền quy mô vừa.
- Bài 4 (toàn văn, ~4.400 ký tự): xử lý ảnh truyền thống và học sâu (phù hợp với gì, đặc điểm), khi nào dùng cách nào, kết hợp trên một
  trạm, chiếu sáng – quang học, đánh giá trước khi đưa vào dây chuyền.
- Bài 1, 5, 6, 7, 8: dàn ý (5–7 mục, mỗi mục các ý chính) mở đầu bằng ô chờ "[dàn ý — toàn văn soạn sau khi dàn ý được duyệt …]".
  Bài 1: mọi khái niệm, ngưỡng, nghĩa vụ, thời hạn có bốn ô chờ: một ô mở đầu ghi rõ chờ đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn, và ba ô `[cần đối chiếu …]` trong dàn ý (văn bản, tiêu chí, nghĩa vụ).
- `seo` riêng cho cả tám bài (tiêu đề rút gọn ≤ 70 ký tự kể cả " – DTS"; mô tả 135–165 ký tự).

### Bộ kiểm

- `kiem/kiem-linh-vuc.mjs` "SEO từng trang": nhóm, hạng mục, trang AI, bài viết có `seo` thì so tiêu đề / mô tả / og:title với `seo`
  (trước so với tên và tóm tắt — mục kiểm cũ sẽ chặn nội dung hợp lệ mới). Thêm phần soát nội dung cho **mọi** nhóm, hạng mục, bài, trang
  nhãn (không chỉ trang trong danh sách của bộ kiểm): đủ `seo`, không ngoặc vuông, tiêu đề ≤ 70 ký tự kể cả " – DTS", tiêu đề hạng mục
  chứa tên hạng mục (vi và en), mô tả vi 120–170, en ≤ 170, không trùng giữa các trang cùng ngôn ngữ.
- `kiem/kiem-buoc-7.mjs` "liên kết nội bộ theo lien_quan…": thêm liên kết hạng mục / nhóm → trang sản phẩm theo trường `nhom` của sản phẩm.
- Không bỏ, không nới mục nào.

### Kết quả kiểm

Dựng vào thư mục tạm (scratchpad `b8/`), `.output/` không đổi (file trong đó có từ 08:26, trước bước này):
- `nuxt generate` bản thử: thành công, 245 địa chỉ; Nuxt Content 72 file, không file nào bị bỏ.
- `nuxt generate` chạy thật thử nghiệm (`SITE_URL=https://example.invalid`, `DTS_BO_QUA_CHAN_NGOAC=1`): thành công, 47 địa chỉ; CẢNH BÁO
  2 trang đã duyệt còn ngoặc vuông — y như bước 7 (trang chủ, chính sách bảo mật; không do bước này).

Chạy riêng `node kiem/chay-kiem.mjs --khong-dung --chi=…` (`DTS_THU_MUC_RA` bản thử tạm, `DTS_THU_MUC_CHAY_THAT` bản chạy thật tạm,
`DTS_THU_MUC_KET_QUA` thư mục tạm): **35 mục ĐẠT, không mục nào trượt** — Kiểm kiểu (typecheck); Khóa dịch; Nội dung hợp kiểu; Nội dung đủ
vi và en; Ngoặc vuông chỉ ở dòng chờ; không trùng mã; 301 máy chủ tĩnh; chạy thật không lộ nội dung nháp; menu, chân trang (bản thử và chạy
thật); trang chưa duyệt không dựng / 404; năm mục bước 5 (tám bài Kiến thức; "hỗ trợ" + giao thức; Năng lực, không "áp dụng" trước giao
thức; không logo hãng; liên kết trang bước 5); bước 6 hình chờ duyệt / sơ đồ kiến trúc chỉ khi đã duyệt; bước 7: từ cấm (hai bản), sẵn sàng
chạy thật, chạy thật không MẪU / ngoặc, SEO kỹ thuật, hreflang theo cặp, liên kết nội bộ (130 liên kết; chạy lại sau khi thêm phần sản phẩm:
144, đạt); SEO từng trang (28 file có `seo` riêng, đạt mọi ràng buộc mới); Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404; Bản dịch hiện trên
trang; Câu hỏi thường gặp (ARIA, bàn phím); Bề rộng, tràn ngang; Tương phản và trợ năng (axe); Bàn phím mọi trang; Cấu trúc trang; WebKit;
Edge; Trang bước 5: nội dung; Console sạch (48 trang). Không chạy Lighthouse, mục chuyển động (không ghi `lighthouse.json`,
`chuyen-dong-trang-chu.json`). Mục WebKit / Edge tự ghi sáu ảnh vào `bao-cao/kiem/anh/trinh-duyet/` — đã trả về bản commit;
`bao-cao/kiem/ket-qua.*` không đổi.

Soát thêm bằng script trên toàn bộ nội dung nguồn đã sửa (front matter và thân bài, bỏ chú thích): `timTuCam` của bộ kiểm bước 7 (gồm
`NGOAI_LE_TU_CAM`, đang trống) — 0 chỗ; câu có "hỗ trợ"/"support" hoặc "áp dụng"/"apply" cùng tên giao thức — 0 câu.

Tự xem (Playwright, Chrome, giảm chuyển động, 1440 và 390; ảnh ở scratchpad `b8/anh/`): nhóm Năng lượng, hạng mục 1.1, 2.3, 1.4, bài 3,
bài 1, `/en/solutions/energy-metering-monitoring`. Không tràn ngang, console sạch, `<title>` và mô tả đúng `seo`. Trang hạng mục đọc
liền mạch theo khuôn mục 5; bài 3 ở 390 không tràn, danh sách đánh số và in đậm hiện đúng.

### Quyết định tự chọn

1. **Trường có cấu trúc thay vì thân bài Markdown** cho hạng mục: khuôn trang mục 5 là các khối cố định có tiêu đề, công tắc riêng; trường
   từng khối giữ được thứ tự, ô chờ, chạy thật tự ẩn, và sửa từng khối được trong Studio.
2. **Không tự thêm ánh xạ sản phẩm ↔ hạng mục** (giữ trường `nhom` của sản phẩm như bước 5): 1.3, 1.4 và các nhóm khác chưa có sản phẩm
   liên quan → khối giữ ô chờ ở bản thử. Gắn thêm (ví dụ DTS Monitor cho 1.4) là việc chủ dự án quyết.
3. **Giao thức ở trang hạng mục**: nêu đủ danh sách mục 12.2 ở 1.1 và 4.2 (hai hạng mục về thu thập dữ liệu); các hạng mục khác chỉ nêu
   phần liên quan. Đọc DEC-54 là "các trang hạng mục và trang Năng lực cùng nêu đủ", không phải mỗi trang lặp lại cả danh sách.
4. **Không ví dụ số** trong bài 3 (mô hình viết bằng biến a, b) — tránh số liệu không có nguồn (quy tắc 6). Riêng chu kỳ ghi "15 phút hoặc
   1 giờ" (bài 3) là thông lệ ghi số liệu, không phải số đo của DTS; kỹ sư soát.
5. **Không có liên kết Markdown, bảng** trong thân bài: bộ kiểm đọc mọi `[…]` trong thân bài là chỗ chờ; khuôn thân bài chưa có kiểu cho
   bảng (bảng trong bài 4 đổi thành hai danh sách). Liên kết bài ↔ hạng mục đã có ở cuối bài.
6. **Kết quả bàn giao** chỉ dùng những gì Quy trình khối 4 đã duyệt nói (hồ sơ thiết kế, nghiệm thu theo tiêu chí, tài liệu, đào tạo, bảo
   hành chờ thời hạn). Chuyển giao mã nguồn, hồ sơ thiết kế mạch (4.1, 4.2, 4.3) ghi "theo thỏa thuận chuyển giao trong hợp đồng" — không
   cam kết.
7. **SEO tiếng Anh soạn nháp** (tiêu đề và mô tả, như tóm tắt tiếng Anh ở bước 5, quyết định 6): thẻ mô tả bản en không là ngoặc vuông;
   tiêu đề en của hạng mục chứa tên tiếng Anh. Tất cả `nhap`.
8. **Mô tả SEO tiếng Việt 135–165 ký tự** (đích "khoảng 140–160"); vài mô tả 161–165 ký tự để đủ từ khóa phạm vi.
9. Nhóm Năng lượng mô tả số hạng mục bằng chu trình, không viết số "bốn" (cùng lý do "Các nhóm năng lực" ở bước 5: số nhóm, hạng mục co giãn).

### Chỗ để ngoặc vuông chờ DTS bổ sung

- Thời hạn bảo hành `[cần bổ sung thời hạn bảo hành]`: dòng cuối Kết quả bàn giao của 15 hạng mục.
- `[cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]`: nhóm Năng lượng (một đoạn), hạng mục 1.4 (nhu cầu, giải pháp, phạm vi, kết
  quả bàn giao; và trong `pham_vi` cũ), bài 1 (tóm tắt; một ô mở đầu và ba ô trong dàn ý).
- Bài 1, 5, 6, 7, 8: toàn văn chờ duyệt dàn ý.
- Mọi bản tiếng Anh nội dung dài: `[English draft pending Vietnamese approval]`.
- Câu hỏi thường gặp của hạng mục: chưa soạn (câu trả lời cần phương án kỹ thuật thật của DTS); khối giữ ô chờ như trước.

### Việc chủ dự án cần duyệt

- Đọc 4 trang nhóm, 15 trang hạng mục trên bản thử (`/giai-phap/<mã>`), nhất là: câu giao thức ở 1.1, 2.1, 3.2, 4.1, 4.2 (kỹ sư DTS xác
  nhận DTS làm được hết, DEC-54); 1.4 (không vượt quá việc DTS trực tiếp làm); phần Ứng dụng AI (mô tả năng lực, chưa phải sản phẩm).
- Các câu có hàm ý năng lực cần kỹ sư xác nhận: robot cộng tác và đánh giá rủi ro (2.2), học sâu cho lỗi bề mặt (2.3), xe tự hành (2.4),
  triển khai trợ lý AI trên máy chủ của doanh nghiệp (3.4), bộ biến đổi AC/DC, DC/DC, DC/AC (4.3), mô hình 3D và mô phỏng (3.3).
- Kết quả bàn giao "theo thỏa thuận chuyển giao trong hợp đồng" (4.1, 4.2, 4.3) — có muốn nêu cụ thể không.
- Ba bài toàn văn 3, 2, 4 (người có chuyên môn của DTS soát kỹ thuật, DEC-55); dàn ý năm bài còn lại.
- Tiêu đề, mô tả SEO (vi, en) của 28 trang; gắn thêm sản phẩm cho 1.3, 1.4 nếu muốn (quyết định 2).
- Khi duyệt một trang: đổi `trang_thai.vi` thành `da-duyet`, thay ngoặc vuông của trang đó (bộ kiểm chặn chạy thật nếu còn).

## Vòng sửa 1 (theo soát độc lập, 01/12/2026)

Soát độc lập không có lỗi "phải sửa"; sửa toàn bộ mục "nên sửa". Nội dung hạng mục, nhóm, SEO vẫn sinh từ script chèn giữa hai dòng chú thích
`# --- Bước 8 …` (chạy lại được); mọi bản ghi vẫn `nhap`.

### Đã sửa

1. **Bài 3, hệ số quy đổi:** thêm ô chờ `[cần dẫn văn bản quy định hệ số quy đổi]` (thành phần `::cho-noi-dung`, vì MDC nuốt ngoặc vuông
   trong dòng) ngay sau mục 4 của danh sách.
2. **Bài 3, đường cơ sở:** "Mô hình này là một cách thường dùng để xác lập và chuẩn hóa đường cơ sở năng lượng (hướng dẫn ở ISO 50006)."
3. **Bài 2:** "Tiêu chuẩn ANSI/ISA-101.01 về giao diện người – máy…"; câu phân cấp viết "Theo mô hình phân cấp thông dụng (mô hình Purdue,
   được ISA-95 dùng làm khung), PLC thuộc cấp 1…". **Kỹ sư DTS cần soát** cách xếp PLC cấp 1, HMI / SCADA cấp 2 (các tài liệu xếp khác
   nhau ở HMI đặt tại máy).
4. **Viết tắt có tên tiếng Việt ở lần đầu (quy tắc 10):** 3.2 (ERP, MES, SCADA; API), 3.3 (MES), 4.2 (IoT – Internet vạn vật; API), 1.1 (API),
   4.1 (AI ở dòng phạm vi), 4.3 (AC/DC, DC/DC, DC/AC), 3.4 (AI), nhóm Phần mềm (AI). Rà lại 19 trang và 3 bài: PLC, HMI, SCADA, MES, OEE, ERP,
   RFID, RAG, SEC đã có tên ở lần đầu; ISO 50001, ISA-95, IEC, Modbus, OPC UA, MQTT, DLMS/COSEM là tên tiêu chuẩn / giao thức, không giải
   nghĩa. Câu khối 2 đã duyệt (tóm tắt nhóm Tự động hóa "PLC, HMI, SCADA") không sửa.
5. **Dòng bảo hành** 1.2, 1.4, 3.1, 3.2, 3.3, 3.4 thống nhất "Bảo hành và hỗ trợ kỹ thuật sau bàn giao [cần bổ sung thời hạn bảo hành]." —
   cả 15 hạng mục cùng một câu.
6. **Cụm gần "thiết kế thiết bị":** SEO 4.2 và nhóm Thiết kế theo yêu cầu dùng "phát triển"; tổng quan nhóm Thiết kế "DTS phát triển theo đặc tả…";
   tổng quan nhóm Tự động hóa, Phần mềm tách câu (không còn "DTS thiết kế … tầng thiết bị"); 4.2 "thử nghiệm sản phẩm"; 2.1 "kết nối cảm biến,
   biến tần, bộ điều khiển tại hiện trường". Rà toàn bộ: còn lại "Hồ sơ thiết kế gồm … danh mục thiết bị" (1.1, 2.1, 2.2, 2.4 — cụm của câu
   khối 4 đã duyệt, "thiết kế" là danh từ của hồ sơ) và câu mẫu DEC-59 ở 4.2 "…; thiết bị kết nối qua RS-485…" (sau dấu chấm phẩy) — giữ.
7. **SEO 1.4:** "DTS triển khai hệ thống đo đếm, mô hình quản lý năng lượng, phục vụ hồ sơ báo cáo và kế hoạch sử dụng năng lượng của cơ sở
   sử dụng năng lượng trọng điểm." (en tương ứng) — không còn khẳng định đáp ứng nghĩa vụ.
8. **Đoạn AI, DTS là chủ thể:** 1.2 "DTS xây dựng mô hình học máy trong phần mềm công cụ để…"; 2.3 "…DTS dùng xử lý ảnh truyền thống";
   3.4 "DTS xây dựng trợ lý trên mô hình ngôn ngữ lớn…". 1.1, 3.1, 4.1 đã đúng.
9. **`[ma].vue` `cacDoan`:** (a) chỉ gộp câu giữ chỗ trùng (`laChuCho`), không gộp đoạn có nội dung; (b) trang nhóm gộp `tong_quan` và
   `tong_quan_chi_tiet` thành một chuỗi đoạn (`doanTongQuan`), bỏ cả câu giữ chỗ trùng với `tom_tat` hiện ngay trên — bản en hiện câu giữ chỗ một lần; (c) đoạn nào là câu giữ chỗ (kể cả đoạn
   `.ovl` đầu) nhận lớp `cho-noi-dung` — áp cho tổng quan nhóm và các khối Nhu cầu, Giải pháp, Ứng dụng AI của hạng mục.
10. **SEO:** mọi mô tả vi 125–160, en ≤ 160 ký tự; mọi tiêu đề ≤ 65 ký tự kể cả " – DTS" (rút: nhóm Phần mềm "Phần mềm và chuyển đổi số: MES,
    tích hợp dữ liệu", 4.3 "Điện tử công suất: nguồn, bộ biến đổi, điều khiển động cơ", bài 3 "Suất tiêu hao năng lượng: cách tính và so sánh",
    và các mô tả quá dài). Bộ kiểm "SEO từng trang" siết theo: vi 120–160, en ≤ 160, tiêu đề ≤ 65.
11. **Câu hàm ý năng lực vượt cột Phạm vi** — làm nhẹ hoặc đổi thành ô chờ `[cần DTS xác nhận: …]` (bản en giữ câu giữ chỗ):
    - 4.2: "thiết kế vỏ, chế tạo mẫu, sản xuất loạt sau mẫu thử" (giải pháp), dòng phạm vi "thiết kế vỏ, chế tạo mẫu".
    - 4.3: "hoàn thiện thiết kế cho sản xuất loạt".
    - 2.2: giải pháp "DTS cung cấp máy chuyên dụng …, gồm lập trình điều khiển, lắp đặt và chạy thử" + `[… thiết kế cơ khí, khí nén và chế tạo
      máy]`; phạm vi "Máy chuyên dụng [… thiết kế cơ khí, chế tạo]"; kết quả "Hồ sơ thiết kế điện, điều khiển … [… hồ sơ thiết kế cơ khí, khí
      nén]"; SEO "DTS cung cấp máy chuyên dụng" / "supplies".
    - 2.1: "chế tạo tủ điều khiển" → "cung cấp và lắp đặt tủ điều khiển, truyền động" (giải pháp và phạm vi).
    - 4.1: "kiểm thử tự động, quản lý phiên bản" → `[… quy trình quản lý phiên bản mã nguồn, kiểm thử]`; dòng "Bảo trì, nâng cấp phần mềm
      sau bàn giao" → `[… bảo trì, nâng cấp phần mềm sau bàn giao]`.
    - 3.4: kênh chatbot `[… kênh triển khai: website, ứng dụng nhắn tin]`; triển khai trên máy chủ của doanh nghiệp `[…]`.
    - 3.2: "ứng dụng web và di động" → "ứng dụng có luồng phê duyệt".
    - 1.3 (thêm, cùng nguyên tắc): đo kiểm và báo cáo kết quả tiết kiệm (giải pháp, phạm vi, kết quả bàn giao) → `[cần DTS xác nhận: …]`.
    - Nhóm Phần mềm: bỏ "cập nhật theo thời gian thực".
    - Giữ (thuộc cột Phạm vi, mục 2.5, 12.2 hoặc câu đã duyệt): giao thức / đường truyền theo DEC-54, 59; Ứng dụng AI theo mục 2.5; kết quả bàn
      giao theo khối 4; "giám sát chất lượng điện năng (điện áp, dòng điện, hệ số công suất, sóng hài)" là giải nghĩa phạm vi 1.1; "robot cộng
      tác … theo đánh giá rủi ro" (2.2), học sâu (2.3), xe tự hành (2.4), mô hình 3D, mô phỏng (3.3) nằm trong cột Phạm vi — vẫn trong danh sách
      kỹ sư DTS xác nhận.
12. **Hạng mục 1.4:** không thêm vế "kiểm toán năng lượng là một phần của gói dịch vụ trọn gói" của cột Phạm vi mục 2.1. **Việc chủ dự án
    quyết** (DEC-52: chỉ viết DTS kiểm toán khi pháp nhân đủ điều kiện).
13. Phiếu: sửa chỗ tự mâu thuẫn về ô chờ bài 1 (một ô mở đầu + ba ô trong dàn ý).

### Kết quả kiểm vòng sửa 1

- `nuxt generate` bản thử (thư mục tạm): thành công, 245 địa chỉ; chạy thật thử nghiệm (SITE_URL giả, cờ bỏ qua chặn): thành công, 47 địa
  chỉ, cùng CẢNH BÁO 2 trang như bước 7. `.output/` không đổi.
- Chạy riêng (`DTS_THU_MUC_KET_QUA` thư mục tạm), **18 mục ĐẠT**: Kiểm kiểu; Khóa dịch; Nội dung hợp kiểu; đủ vi và en; Ngoặc vuông; không
  trùng mã; "hỗ trợ" + giao thức; chạy thật không lộ nháp; từ cấm (hai bản); đủ tám bài; SEO từng trang (ngưỡng mới); SEO kỹ thuật; hreflang
  theo cặp; liên kết nội bộ theo lien_quan / sản phẩm; Liên kết nội bộ, hreflang, 404; Bản dịch; Cấu trúc trang; Console sạch (48 trang).
  Sau lần sửa cuối của `[ma].vue` (gộp câu giữ chỗ trùng với `tom_tat` trên trang nhóm), dựng lại và chạy lại Kiểm kiểu, SEO từng trang, SEO
  kỹ thuật, hreflang, Liên kết nội bộ, Bản dịch, Cấu trúc trang, Console sạch: đều ĐẠT. Không mục nào ghi vào `bao-cao/kiem/`.
- Script soát nội dung nguồn: 0 từ cấm, 0 câu "hỗ trợ"/"áp dụng" + giao thức; script chèn: mọi mô tả, tiêu đề SEO trong ngưỡng.
- Tự xem 1440 / 390: trang nhóm Năng lượng vi (tổng quan đủ đoạn) và en (câu giữ chỗ chỉ một lần, khung nét đứt), hạng mục 2.2 (ô
  `[cần DTS xác nhận …]` hiện trong dòng), 1.1, 1.4, 2.3, bài 3, bài 1: không tràn ngang, console sạch.

## Soát độc lập (điều phối viên, 01/12/2026)

- Người soát độc lập (subagent riêng) đọc toàn bộ phần thêm của 4 nhóm, 15 hạng mục, trang AI, 8 bài và phần mã: **không có lỗi phải sửa**
  (không số liệu, khách hàng, chứng chỉ, điều luật bịa ngoài ngoặc vuông; không từ cấm; không lộ nháp). 13 điểm "nên sửa" đã sửa ở
  "Vòng sửa 1" (dẫn nguồn bài 2, 3; viết tắt; dòng bảo hành; cụm gần "thiết kế thiết bị"; SEO 1.4; DTS làm chủ thể đoạn AI; `cacDoan`
  trong `[ma].vue`; độ dài SEO; câu hàm ý năng lực vượt cột Phạm vi chuyển thành `[cần DTS xác nhận: …]`).
- Để chủ dự án quyết: vế "kiểm toán năng lượng là một phần của gói trọn gói" ở 1.4 (DEC-52); giữ hay bỏ tiêu đề/mô tả SEO tiếng Anh nháp;
  cách xếp cấp mô hình Purdue/ISA-95 ở bài 2 (kỹ sư DTS soát).
- Điều phối viên xem trên máy chủ phát triển (cổng 3100) trang hạng mục 1.1: đủ khối Nhu cầu, Giải pháp, Phạm vi, Kết quả bàn giao,
  Ứng dụng AI, Sản phẩm DTS liên quan; tiêu đề và mô tả SEO riêng.
- Không chạy lại cả bộ kiểm (bước 8 chỉ đổi nội dung và một khối giao diện; 35 + 18 mục liên quan chạy riêng đều đạt).
