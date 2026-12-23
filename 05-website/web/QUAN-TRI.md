# Quản trị nội dung website DTS

Viết ngày 23/11/2026 (bước 2). Nội dung website là các file trong `content/`, lưu trong git (DAC-TA mục 3, 5). Có ba cách sửa, từ đơn giản đến đầy đủ.

> **Từ 25/11/2026 nội dung sửa bằng trang quản trị** (Cách 1 trên máy, Cách 2 khi đã đưa lên mạng). Bảng CSV `05-website/noi-dung/noi-dung-website.csv` **đóng băng**, chỉ để tra lịch sử: `npm run nhap-csv` từ chối ghi (ghi đè sẽ mất chỗ đã sửa; `--thu` để xem khác biệt, `--ep` để cố ý ghi đè). Bộ kiểm (`kiem/cau-hinh.mjs`: `NOI_DUNG_THEO_CSV = false`) không so nội dung với CSV; chỗ ngoặc vuông đã điền nội dung thật và dòng mẫu đã xóa được ghi chú, không báo lỗi.
>
> Khi **xóa hay đổi mã dự án mẫu `mau-1`, bài tin mẫu `mau-1`**: báo Claude cập nhật danh sách trang của bộ kiểm (`kiem/cau-hinh.mjs`, `CAP_TRANG` dùng hai trang này làm trang chi tiết tiêu biểu) và các mục so số thẻ với v9.

| Cách | Cần gì | Dùng khi |
|---|---|---|
| 1. Sửa bằng trang quản trị trên máy (Nuxt Studio, chế độ phát triển) | Node 22, mã nguồn trên máy | Ngay bây giờ, chưa có máy chủ |
| 2. Sửa bằng trang quản trị trên website thật (`/_studio`) | Máy chủ chạy Node, OAuth App của GitHub, kho GitHub | Sau khi đưa website lên (bước 7) |
| 3. Sửa thẳng file trong `content/` (bảng CSV đã đóng băng từ 25/11/2026) | Trình soạn thảo, git | Sửa hàng loạt |

## Đã kiểm thật được gì (23/11/2026, nuxt-studio 1.8.2, @nuxt/content 3.17.0)

- **Chế độ phát triển:** `npm run dev`, mở http://localhost:3000, góc dưới bên trái có nút Studio. Bấm vào thì hiện danh sách bộ sưu tập (Du an, Hang Muc, Linh Vuc, Tai Lieu, Tin Tuc, Trang, Cai Dat) và biểu mẫu sinh từ mô hình nội dung: mỗi trường chữ có hai ô Vi và En. Sửa một ô thì file trong `content/` đổi ngay ("Using local filesystem"), trang bên phải cập nhật. Không cần đăng nhập. Ảnh: `bao-cao/anh-buoc-2/`.
- **Bản máy chủ:** `npm run build` dựng trang công khai sẵn (prerender) và giữ phần máy chủ cho `/_studio`. Bộ kiểm (mục "Trang quản trị Nuxt Studio") chạy máy chủ và thử: chưa có khóa thì `/_studio` trả 404 "No authentication provider found"; có khóa (khóa giả để thử) thì `/_studio` chuyển sang GitHub OAuth với đúng `client_id` và địa chỉ gọi lại `/__nuxt_studio/auth/github`.
- **Chưa thử:** đăng nhập GitHub thật và ghi commit lên kho (cần OAuth App và kho thật; Claude không tạo tài khoản, không điền khóa).
- **Bản tĩnh** (`npm run generate`, dùng cho xem thử và bộ kiểm): không có máy chủ nên không có trang quản trị. Studio cần chế độ máy chủ; không chạy được trên bản tĩnh thuần.

## Cách 1. Trang quản trị trên máy

```
cd 05-website/web
npm ci
npm run dev
```

Mở http://localhost:3000, bấm nút nhỏ ở góc dưới bên trái. Chọn bộ sưu tập, chọn file, sửa ô Vi/En. Sửa xong: commit bằng git như thường (sửa nội dung nhỏ không cần chạy cả bộ kiểm).

Thêm ảnh dự án: chép ảnh vào `public/du-an/<mã-dự-án>/` (JPG/WebP rộng ~1600 px, < 300 KB), rồi trong bộ sưu tập Du An, mục `anh`, thêm từng ảnh: `tep` = `/du-an/<mã-dự-án>/<tên-file>`, `mo_ta` = chú thích (tuỳ chọn, hai ngôn ngữ). Dự án thật đặt `ban_nhap: false`.

## Cách 2. Trang quản trị trên website thật

Studio chạy cùng website trên máy chủ Node. Người sửa đăng nhập bằng tài khoản GitHub có quyền ghi vào kho; sửa xong, Studio tạo commit lên kho. Website thật chỉ đổi sau khi máy chủ dựng lại từ kho (cần một bước tự động kéo mã, `npm run build`, khởi động lại — làm ở bước 7).

### Bước 2.1. Tạo OAuth App trên GitHub (chủ dự án làm)

1. Đăng nhập GitHub bằng tài khoản sở hữu kho (hoặc tổ chức sở hữu kho).
2. Vào **Settings → Developer settings → OAuth Apps → New OAuth App** (với tổ chức: trang tổ chức → Settings → Developer settings → OAuth Apps).
3. Điền:
   - Application name: `DTS website – quản trị`
   - Homepage URL: `https://<tên-miền>`
   - Authorization callback URL: `https://<tên-miền>/__nuxt_studio/auth/github`
4. Bấm Register, ghi lại **Client ID**; bấm **Generate a new client secret**, ghi lại **Client secret** (chỉ hiện một lần).
5. Muốn thử trên máy trước: tạo thêm một OAuth App thứ hai với callback `http://localhost:3000/__nuxt_studio/auth/github` (mỗi OAuth App chỉ có một địa chỉ gọi lại).

Quyền Studio xin khi đăng nhập: `user:email` và `repo` (đọc ghi mọi kho riêng tư người đăng nhập được phép). Nếu kho công khai, đổi `private: false` trong `nuxt.config.ts` để chỉ xin `public_repo`.

### Bước 2.2. Điền biến môi trường

Chép `.env.example` thành `.env` (trong `05-website/web/` trên máy chủ), điền:

| Biến | Lúc nào đọc | Giá trị |
|---|---|---|
| `SITE_URL` | dựng | `https://<tên-miền>` |
| `STUDIO_REPO_OWNER`, `STUDIO_REPO_NAME`, `STUDIO_REPO_BRANCH` | dựng | chủ kho, tên kho, nhánh website chạy (mặc định `main`). Thư mục con `05-website/web` đặt sẵn trong `nuxt.config.ts` |
| `STUDIO_GITHUB_CLIENT_ID`, `STUDIO_GITHUB_CLIENT_SECRET` | chạy | Client ID, Client secret ở bước 2.1 |
| `STUDIO_GITHUB_MODERATORS` | chạy | email GitHub được phép vào quản trị, cách nhau bằng dấu phẩy **không có dấu cách** (`a@dts.vn,b@dts.vn`; Studio 1.8.2 tách bằng dấu phẩy mà không cắt khoảng trắng, nên `a@dts.vn, b@dts.vn` làm người thứ hai bị từ chối). Phải là email chính của tài khoản GitHub. Để trống thì ai đăng nhập GitHub được cũng mở được trang quản trị (nhưng chỉ ghi được nếu có quyền ghi kho) |
| `NUXT_STUDIO_AUTH_SESSION_SECRET` | chạy | chuỗi ngẫu nhiên ≥ 32 ký tự. Để trống thì Studio tự suy ra từ khóa OAuth |

Tên biến lấy từ mã nguồn của `nuxt-studio` 1.8.2 (`dist/module/runtime/server/middleware/studio-env.js`); cách viết tương đương theo chuẩn Nuxt: `NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID`, `NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET`, và tên kho lúc chạy `NUXT_PUBLIC_STUDIO_REPOSITORY_OWNER`, `..._REPO`, `..._BRANCH`. Trang tài liệu nuxt.studio báo lỗi 500 ngày 23/11/2026 nên chưa đối chiếu được với tài liệu trực tuyến.

### Bước 2.3. Dựng và chạy

```
npm ci
npm run build        # đọc .env lúc dựng; ra .output/ (server + public)
npm run may-chu      # node --env-file-if-exists=.env .output/server/index.mjs, cổng PORT (3000)
```

Mở `https://<tên-miền>/_studio` → chuyển sang GitHub → cho phép → quay lại website ở chế độ sửa. Trên máy Mac còn có phím tắt Cmd + `.` ở trang bất kỳ để mở trang đăng nhập (mã Studio chỉ bắt phím Cmd/Windows, không bắt Ctrl).

## Cách 3. Sửa file, hoặc sửa bảng CSV rồi nhập lại

- Mô hình nội dung (các trường, kiểu, bắt buộc): `mo-hinh-noi-dung.mjs`. Bộ sưu tập: `content.config.ts`.
- Thêm một hạng mục con: thêm file `content/hang-muc/<lĩnh-vực>/<mã>.md` theo mẫu file cùng thư mục; đặt `co_trang_rieng: false` khi chưa đủ nội dung. Hạng mục hiện ngay ở trang lĩnh vực, theo `thu_tu` (bước 3):
  - có `ket_qua_ban_giao` (không có `diem_chinh`): một dòng dịch vụ trong khối "Phạm vi cung cấp";
  - có `thanh_phan`: khối giải pháp có sơ đồ (`hinh`), thẻ thành phần và câu hỏi thường gặp (`cau_hoi`);
  - còn lại: khối sản phẩm/giải pháp (hình một bên, chữ một bên). Bên đặt hình xen kẽ tự động; muốn cố định thì ghi `hinh_ben: trai` hoặc `phai`.
  - `co_trang_rieng: true`: có trang riêng `/giai-phap/<lĩnh-vực>/<mã>` (và `/en/solutions/...`) với hình, bảng thông số, thân bài Markdown; dòng ở trang lĩnh vực có thêm "Xem chi tiết →". Khi bật, viết thân bài tiếng Việt dưới phần đầu file và bản tiếng Anh ở `<mã>.en.md`.
  - Hình (`hinh`): tên file trong `05-website/tai-san/hinh/`. Hình mới thì chép vào `tai-san/hinh/` rồi chạy `npm run chuyen-svg` (chuyển chuyển động SMIL sang CSS, đổi id) trước khi dựng.
- Trang chủ (bước 4): `content/trang/trang-chu.yml`. Câu chủ đề là `dau_trang.tieu_de`; cụm chữ tô chuyển sắc trong câu là `dau_trang.nhan_manh` (phải chép đúng một đoạn của câu, ở cả `vi` và `en`; không khớp thì cả câu hiện một màu, bộ kiểm báo lỗi). Bốn ô dưới đầu trang và bốn thẻ lấy từ `content/linh-vuc/`; ba thẻ "Tin tức và sự kiện" là ba bài mới nhất trong `content/tin-tuc/` (bài chưa có ngày thật xếp sau, theo mã).
- Thân bài Markdown của file `.md` là tiếng Việt; bản tiếng Anh đặt ở file `<mã>.en.md` cạnh đó (bộ kiểm báo thiếu nếu có thân bài tiếng Việt mà không có bản tiếng Anh).
- Mỗi file có `en_da_duyet`. Claude soạn nháp tiếng Anh nên hiện mọi file là `false`. Duyệt xong bản tiếng Anh của file nào thì đổi file đó thành `true`.
- Chỗ chờ nội dung thật viết trong ngoặc vuông ở cả hai ngôn ngữ, ví dụ `vi: "[Điện thoại]"`, `en: "[Phone]"`. Điền nội dung thật thì bỏ ngoặc ở cả hai bản.

### Nhập lại từ bảng CSV

Bảng `05-website/noi-dung/noi-dung-website.csv` là nguồn ban đầu. Sửa cột `sua_thanh` (câu tiếng Việt mới) hoặc `tieng_anh` (câu tiếng Anh đã duyệt), rồi:

```
npm run nhap-csv -- --thu   # xem file nào sẽ đổi, không ghi
npm run nhap-csv            # ghi
```

Script ghi lại toàn bộ phần dữ liệu của các file nó sinh (thân bài Markdown được giữ). **Khi đã bắt đầu sửa bằng trang quản trị thì không chạy lại lệnh ghi**, vì sẽ đè lên chỗ đã sửa. Lúc đó đặt `NOI_DUNG_THEO_CSV = false` trong `kiem/cau-hinh.mjs` để bộ kiểm không đòi nội dung khớp CSV nữa (các mục kiểm khác vẫn chạy: hợp kiểu, đủ hai ngôn ngữ, ngoặc vuông, đủ dòng CSV theo mã).

Lưu ý: Studio ghi lại cả file khi lưu: xếp khóa theo thứ tự chữ cái và bỏ dòng chú thích đầu file. Nội dung không mất (đã thử: mã dòng CSV ẩn khỏi biểu mẫu vẫn được giữ).

## Thêm dự án, bài viết, sản phẩm, tài liệu

Cập nhật 03/12/2026 theo mô hình nội dung Phase 2 (`mo-hinh-noi-dung.mjs` là nơi ghi đủ các trường). Không cần sửa mã: thêm file (bằng tay
hoặc bằng trang quản trị Studio), rồi dựng lại. Bộ kiểm nội dung (`npm run kiem`) báo lỗi nếu thiếu trường hay trỏ sai mã.

Trường chung của mọi file:
- `ma`: mã viết thường, không dấu, nối bằng gạch ngang (trùng tên file); `ma_en`: mã cho địa chỉ tiếng Anh.
- `trang_thai: { vi: nhap | da-duyet, en: nhap | da-duyet }`: bản chạy thật chỉ hiện ngôn ngữ đã duyệt. Tiếng Anh chỉ duyệt sau tiếng Việt.
- `mau: true`: dữ liệu mẫu (nhãn "MẪU"); bản chạy thật chặn dựng khi trang đã duyệt còn dữ liệu mẫu hoặc chữ trong ngoặc vuông.

- **Dự án:** `content/du-an/<mã>.md`. Trường thẻ: `ten`, `the` (nhãn nhóm giải pháp trên thẻ), `nhom` (mã nhóm, `content/nhom/`),
  `khach_hang`, `bai_toan`, `pham_vi`, `ket_qua`, `nam`, `anh` (danh sách ảnh). Thân bài tiếng Việt dưới phần đầu file, tiếng Anh ở
  `<mã>.en.md`. Có thẻ ở `/du-an`, trang `/du-an/<mã>`, `/en/projects/<ma_en>`, và ở trang nhóm có cùng `nhom`. Dự án thật đứng trước
  dự án mẫu, năm mới trước.
- **Bài viết:** `content/bai-viet/<mã>.md`. `tieu_de`, `loai` (`bai-viet-ky-thuat` hoặc `tin-tuc-su-kien`), `ngay` (`"2026-12-01"`),
  `tom_tat`, `tac_gia`, `nhom` (chủ đề), `lien_quan` (mã hạng mục liên quan, tạo liên kết hai chiều với trang giải pháp). Có thẻ ở
  `/kien-thuc`, trang `/kien-thuc/<mã>`; ba bài mới nhất lên trang chủ.
- **Sản phẩm:** `content/san-pham/<mã>.yml`. `ten`, `tom_tat`, `loai` (mã nhóm sản phẩm, xem dưới), `nhom` (mã nhóm hoặc hạng mục
  giải pháp dùng sản phẩm này: hiện ở "Sản phẩm DTS liên quan" của trang giải pháp), `thong_so`, `tai_lieu`... Tự vào menu Sản phẩm,
  trang `/san-pham` (đúng dải nhóm) và trang `/san-pham/<mã>`.
- **DTS Gateway:** câu chữ, thông số lấy từ catalogue (`04-mau-tai-lieu/catalogue/build_catalogue.py`, khối `SAN_PHAM`). Sửa catalogue,
  dựng lại PDF, rồi chạy `npm run dong-bo-catalogue`: cập nhật `content/san-pham/dts-gateway.yml` và file tải về. Không sửa tay các trường
  đó trong file nội dung (bộ kiểm báo lệch). Ảnh, trạng thái duyệt, hạng mục liên quan thì sửa trong file nội dung như thường.
- **Nhóm sản phẩm:** `content/nhom-san-pham/<mã>.yml`: `ten`, `mo_ta`, `hinh` (biểu tượng lục giác trong `bieu-tuong-luc-giac.mjs`),
  `bieu_tuong` (file `public/bieu-tuong/luc-giac-*.svg` cho dòng menu), `thu_tu`. Thêm nhóm mới (ví dụ Ứng dụng, Bộ điều khiển): thêm một
  file; nhóm chỉ hiện khi có ít nhất một sản phẩm đang hiện khai `loai` bằng mã nhóm.
- **Hạng mục giải pháp:** `content/hang-muc/<mã>.md` theo khuôn của một hạng mục có sẵn (ví dụ `dieu-khien-giam-sat.md`); `nhom`,
  `thu_tu`, `so_hieu`. Tự vào menu Giải pháp, trang nhóm, sơ đồ trang. Biểu tượng lục giác: thêm vào `bieu-tuong-hang-muc.mjs`.
- **Dải "Trang mẫu"** ở trang Dự án / Kiến thức hiện khi còn file `mau: true`. Khi có nội dung thật: xóa các file mẫu `mau-*.md`.
- **Tài liệu tải về:** dùng trang quản trị tài liệu `/quan-tri/tai-lieu` (mục dưới). Làm tay: đặt file PDF vào `public/tai-lieu/` (tên file viết thường, không dấu, đuôi `.pdf`), rồi ghi tên file vào trường `tep` của `content/tai-lieu/<mã>.yml` (ví dụ `tep: ho-so-nang-luc.pdf`). Dòng tài liệu đổi từ "Sắp có" sang nút "Tải về". Bộ kiểm báo lỗi nếu `tep` trỏ tới file không có. Hiện chưa có file PDF thật nào: cả bốn dòng hiện "Sắp có" như v9.
- **Chính sách bảo mật:** `content/trang/chinh-sach-bao-mat.yml`, trường `noi_dung` là danh sách đoạn văn (mỗi đoạn có `vi`, `en`). Hiện là một chỗ chờ trong ngoặc vuông (dòng CSV `chinh-sach-004`); văn bản do công ty cung cấp.

## Trang quản trị tài liệu (20/12/2026)

Tài liệu tải về (`/san-pham/tai-lieu`, các nút tải về ở trang sản phẩm) sửa ở **`/quan-tri/tai-lieu`** trên website, không cần máy tính có
mã nguồn. Studio 1.8.2 không nhận file PDF nên tài liệu có trang riêng. Trang chỉ có tiếng Việt, không có trong menu, không cho máy tìm
kiếm lập chỉ mục.

| Việc | Cách làm |
|---|---|
| Thay file một tài liệu | bấm **Thay file**, chọn PDF. Số trang, ngày cập nhật, tên file trên web tự đặt |
| Thêm tài liệu | **+ Thêm tài liệu** → chọn PDF, gõ tên (tiếng Anh không bắt buộc), loại → **Lưu**. Mã, tên file tự tạo từ tên tiếng Việt |
| Sửa tên, loại, ghi chú, ngôn ngữ | **Sửa** → **Lưu** |
| Hiện / ẩn trên website | **Ẩn** / **Hiện** (ẩn là trạng thái `nhap`; trang tiếng Anh chỉ hiện khi có tên tiếng Anh và trang tiếng Việt đang hiện) |
| Đổi thứ tự | ↑ ↓ |
| Xóa | **Xóa** (xóa cả file PDF). Tài liệu đang gắn ở trang sản phẩm thì không xóa được: ẩn thay vì xóa |

Mỗi lần bấm là **một commit lên GitHub** (nhánh chạy), gồm file PDF và `content/tai-lieu/<mã>.yml`; máy chủ thấy commit mới thì tự dựng
lại, website đổi sau khoảng 3–5 phút. Nội dung vẫn nằm trong git như mọi nội dung khác: trên máy Windows nhớ `git pull` trước khi sửa.

Giới hạn: chỉ file PDF, tối đa 25 MB. Catalogue DTS Gateway đồng bộ từ `04-mau-tai-lieu/catalogue/` (`npm run dong-bo-catalogue`): thay ở
trang quản trị được, nhưng lần đồng bộ catalogue sau sẽ ghi đè (trang có ghi cảnh báo ở dòng đó).

**Cài đặt (một lần, trên máy chủ, `.env`):**

| Biến | Giá trị |
|---|---|
| `NUXT_QUAN_TRI_MAT_KHAU` | mật khẩu vào trang (dài, khó đoán). Để trống thì trang tắt hẳn (trả 404) |
| `NUXT_QUAN_TRI_GITHUB_TOKEN` | khóa GitHub để ghi commit, tạo như dưới đây |
| `NUXT_QUAN_TRI_BI_MAT` | (không bắt buộc) chuỗi ngẫu nhiên ký phiên đăng nhập; trống thì suy ra từ mật khẩu — đổi mật khẩu là mọi phiên cũ phải đăng nhập lại |

Tên kho và nhánh lấy theo `STUDIO_REPO_OWNER`, `STUDIO_REPO_NAME`, `STUDIO_REPO_BRANCH` lúc dựng (đổi lúc chạy bằng `NUXT_QUAN_TRI_KHO_CHU`,
`NUXT_QUAN_TRI_KHO_TEN`, `NUXT_QUAN_TRI_KHO_NHANH`). Đổi `.env` xong: `sudo systemctl restart dts-web`.

Tạo khóa GitHub: github.com → ảnh đại diện → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate
new token. Token name `website-dts-tai-lieu`; Expiration: 1 năm (ghi lịch đổi khóa); Repository access: **Only select repositories** →
`tuyenlv91/dtswebsite`; Permissions → Repository permissions → **Contents: Read and write** (các quyền khác để No access) → Generate →
chép chuỗi `github_pat_…` vào `NUXT_QUAN_TRI_GITHUB_TOKEN`. Khóa hết hạn hay bị thu hồi thì trang báo "Khóa GitHub sai, hết hạn hoặc thiếu
quyền ghi": tạo khóa mới, thay trong `.env`, khởi động lại.

Bảo vệ: sai mật khẩu 5 lần trong 15 phút thì khóa địa chỉ IP đó 15 phút; phiên đăng nhập giữ 30 ngày (cookie chỉ gửi qua HTTPS khi website
chạy HTTPS); yêu cầu ghi phải có header riêng của trang (trang khác không gửi giả được); máy chủ chỉ ghi vào `content/tai-lieu/` và
`public/tai-lieu/`. Nhật ký: `journalctl -u dts-web | grep "\[quan-tri\]"`.

**Trên máy dựng (`npm run dev`):** không có khóa GitHub thì trang ghi thẳng vào `content/tai-lieu/`, `public/tai-lieu/` của thư mục đang chạy
(commit bằng git như thường). Vẫn cần `NUXT_QUAN_TRI_MAT_KHAU` (đặt trong `.env` hoặc biến môi trường).

## Biểu mẫu liên hệ (bước 5)

Biểu mẫu ở `/lien-he`, `/en/contact` gửi tới đường xử lý phía máy chủ `POST /api/lien-he` (`server/api/lien-he/`), máy chủ gửi thư về hộp thư công ty qua SMTP. Chống thư rác: ô bẫy ẩn, phiếu biểu mẫu có ký (gửi sớm hơn 3 giây sau khi mở trang bị chặn), giới hạn số lần gửi theo IP (mặc định 5 lần / 10 phút). Dữ liệu được kiểm cả ở trình duyệt và máy chủ (cùng quy tắc, `shared/lien-he.ts`).

**Biểu mẫu chỉ gửi được ở bản máy chủ Node** (`npm run build` → `npm run may-chu`), cùng chỗ với trang quản trị Studio — đúng cách chạy của DAC-TA mục 3 ("chỉ phần quản trị và biểu mẫu chạy động"). Bản tĩnh (`npm run generate`, `npm run preview`) không có máy chủ: bấm gửi thì biểu mẫu báo "Chưa gửi được: không kết nối được máy chủ" (không giả vờ đã gửi).

### Điền cấu hình gửi thư (chủ dự án làm)

1. Chọn hộp thư gửi. Nên dùng một tài khoản riêng cho website (ví dụ `website@<tên-miền>`) trên dịch vụ email công ty đang dùng. Lấy thông số SMTP của dịch vụ đó:
   - Google Workspace: máy `smtp.gmail.com`, cổng 587; bật xác minh hai bước cho tài khoản rồi tạo **mật khẩu ứng dụng** (App password) để điền vào `NUXT_LIEN_HE_SMTP_PASS`.
   - Microsoft 365: máy `smtp.office365.com`, cổng 587; quản trị viên phải bật "Authenticated SMTP" cho hộp thư đó.
   - Dịch vụ khác (Zoho, máy chủ thư đi kèm tên miền/hosting, dịch vụ gửi thư giao dịch): xem trang hướng dẫn SMTP của nhà cung cấp (máy, cổng, tên đăng nhập).
2. Trên máy chủ, trong `05-website/web/.env` (chép từ `.env.example`), điền:

| Biến | Giá trị |
|---|---|
| `NUXT_LIEN_HE_SMTP_HOST` | máy SMTP, ví dụ `smtp.gmail.com` |
| `NUXT_LIEN_HE_SMTP_PORT` | `587` (hoặc `465`) |
| `NUXT_LIEN_HE_SMTP_SECURE` | `false` với cổng 587; `true` với cổng 465 |
| `NUXT_LIEN_HE_SMTP_USER`, `NUXT_LIEN_HE_SMTP_PASS` | tài khoản và mật khẩu ứng dụng (để trống cả hai nếu máy SMTP không cần đăng nhập) |
| `NUXT_LIEN_HE_GUI_TU` | địa chỉ gửi, ví dụ `Website DTS <website@ten-mien.vn>` (phải là địa chỉ tài khoản được phép gửi) |
| `NUXT_LIEN_HE_GUI_DEN` | hộp thư nhận yêu cầu, nhiều địa chỉ cách nhau bằng dấu phẩy |
| `NUXT_LIEN_HE_GIOI_HAN_SO_LAN`, `NUXT_LIEN_HE_GIOI_HAN_PHUT` | giới hạn gửi theo IP (mặc định 5 lần / 10 phút) |
| `NUXT_LIEN_HE_TIN_PROXY` | `true` nếu máy chủ Node chạy sau nginx/Caddy (để lấy IP thật từ `X-Forwarded-For`); `false` nếu chạy trực tiếp |
| `NUXT_LIEN_HE_SO_PROXY` | số proxy tin cậy đứng trước máy chủ Node (mặc định `1`). IP người gửi là địa chỉ thứ N tính từ **cuối** `X-Forwarded-For` (địa chỉ do proxy của mình nối vào); phần đầu header do người gửi tự đặt được nên không tin |
| `NUXT_LIEN_HE_BI_MAT` | chuỗi ngẫu nhiên ≥ 32 ký tự (tạo bằng `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`); để trống thì tự tạo mỗi lần khởi động (phiếu của người đang điền dở mất hiệu lực khi máy chủ khởi động lại — trên máy chủ thật nên đặt) |
| `NUXT_LIEN_HE_TEP_LUU` | file SQLite lưu giới hạn số lần gửi và phiếu đã dùng (nâng cấp 1), để không mất khi khởi động lại. Để trống: `.data/lien-he.sqlite` tính từ thư mục chạy máy chủ. Máy chủ thật: `/var/lib/dts-web/lien-he.sqlite` (TRIEN-KHAI.md) |

3. Khởi động lại máy chủ (`npm run may-chu`; biến được đọc lúc chạy, không cần dựng lại). Mở `/lien-he`, gửi thử một yêu cầu: trang báo "Đã gửi yêu cầu…" và thư tới hộp thư nhận. Thư có tiêu đề "Yêu cầu từ website DTS: <họ tên>", gồm họ tên, đơn vị, điện thoại, nhu cầu, ngôn ngữ trang, thời điểm, nội dung.
4. Nếu chưa gửi được: xem nhật ký máy chủ (dòng bắt đầu bằng `[lien-he]`). "CHƯA GỬI ĐƯỢC: chưa cấu hình gửi thư, thiếu biến …" là thiếu biến; "CHƯA GỬI ĐƯỢC: lỗi gửi thư qua …" kèm thông báo của máy SMTP là sai máy/cổng/mật khẩu hoặc dịch vụ chặn. Nhật ký không ghi thông tin cá nhân của người gửi.

### Chạy sau nginx (bước 7)

Cấu hình đầy đủ cho máy chủ thật (systemd/pm2, nginx, HTTPS, cập nhật sau khi sửa bằng Studio, SPF/DKIM): `TRIEN-KHAI.md`.

Đặt `NUXT_LIEN_HE_TIN_PROXY=true` (và `NUXT_LIEN_HE_SO_PROXY=1` nếu chỉ có một nginx đứng trước). Trong khối `location` chuyển tới Node:

```
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    # Cách 1 (nên dùng): ghi đè, chỉ để lại IP thật mà nginx thấy
    proxy_set_header X-Forwarded-For $remote_addr;
    # Cách 2: nối IP thật vào cuối header người gửi gửi lên ("<giả>, <thật>") — website lấy địa chỉ cuối nên vẫn đúng
    # proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 64k;   # biểu mẫu tự chặn thân > 32 KB (413); nginx chặn sớm hơn càng tốt
}
```

Có thêm một lớp proxy nữa (ví dụ Cloudflare đứng trước nginx) thì đặt `NUXT_LIEN_HE_SO_PROXY=2` và dùng cách 2. Không bật `TIN_PROXY` khi Node nhận yêu cầu trực tiếp từ Internet (người gửi tự đặt được `X-Forwarded-For`).

### Nhật ký

Mọi dòng của biểu mẫu bắt đầu bằng `[lien-he]`; lọc bằng `npm run may-chu 2>&1 | grep "\[lien-he\]"` hoặc trong systemd `journalctl -u <dịch vụ> | grep "\[lien-he\]"`. Dòng `[nitro-runtime] request: …` cho mọi yêu cầu (có ở bản máy chủ trước vòng sửa 1 bước 5) đã tắt bằng `nitro.debug: false` trong `nuxt.config.ts`.

### Số điện thoại: thêm, bớt, đổi thứ tự

Mọi số điện thoại khai báo ở một chỗ: `content/cai-dat.yml` (Studio: mục cai-dat). Sửa ở đó thì thanh menu, nút liên hệ nhanh, chân trang, trang Liên hệ, Giới thiệu, Hỗ trợ và bảo hành đổi theo.

- `dien_thoai`: số chính. Đây là số hiện sẵn trên thanh menu máy tính và đứng đầu mọi danh sách.
- `dien_thoai_them`: các số khác, hiện theo thứ tự ghi trong file. Thêm số: chép một mục. Bớt số: xóa mục đó.
- `nhan` (không bắt buộc): bộ phận phụ trách, hiện cạnh số. Nhãn của số chính ghi ở `dien_thoai_nhan`. Nên ghi nhãn cho tất cả hoặc không ghi số nào.
- `kenh` (không bắt buộc): số đó dùng Zalo, WhatsApp thì ghi `[zalo, whatsapp]`, chỉ một kênh thì ghi một. Liên kết nhắn tin tự sinh từ số. Của số chính: `dien_thoai_kenh`.

```yaml
dien_thoai_them:
  - so:
      vi: 0867.525.740
      en: (+84) 867.525.740
    nhan:
      vi: Kỹ thuật
      en: Technical
    kenh: [zalo, whatsapp]
```

Hai chỗ không tự đổi theo: câu chữ có ghi số ở `content/trang-khung/dieu-khoan-su-dung.yml`, `content/trang/chinh-sach-bao-mat.yml`; trang tạm dừng trên máy chủ (`LEN-MAY-CHU-THU.md`).

### Điện thoại, email: hai chỗ chờ

Trang Liên hệ hiện chỗ chờ riêng của trang (`[Số điện thoại]`, `[Địa chỉ email]`, dòng CSV `lien-he-013`, `lien-he-015`, trong `content/trang/lien-he.yml`, `thong_tin.cho_dien_thoai`, `cho_email`) khi `content/cai-dat.yml` (`dien_thoai`, `email`, dòng CSV `chung-chan-trang-002`, dùng cho chân trang và trang Giới thiệu) còn chỗ chờ. Khi có số và email thật, chỉ cần điền `cai-dat.yml` (hoặc dòng `chung-chan-trang-002` của CSV); trang Liên hệ tự hiện giá trị thật (thành liên kết gọi / gửi thư). Nên điền `lien-he-013`, `lien-he-015` cùng giá trị cho CSV đồng nhất.

Lưu ý: giới hạn theo IP và danh sách phiếu đã dùng lưu trong file SQLite `NUXT_LIEN_HE_TEP_LUU` (nâng cấp 1; trước đó đếm trong bộ nhớ, khởi động lại thì mất). IPv6 gom theo khối /64; bảng có trần (100 000 lần gửi, 20 000 phiếu). Chạy một tiến trình Node như DAC-TA mục 3. Không mở được file (thư mục không ghi được) thì nhật ký ghi `LỖI LƯU TRẠNG THÁI` và tạm giữ trong bộ nhớ. Mỗi phiếu biểu mẫu chỉ gửi được một lần; thư chưa gửi được (chưa cấu hình, lỗi SMTP) thì phiếu không bị tiêu, người gửi bấm gửi lại được; thân yêu cầu lớn hơn 32 KB bị chặn (413). Chưa có Turnstile/reCAPTCHA (không gọi dịch vụ ngoài); nếu thư rác vẫn lọt nhiều, có thể thêm sau.

## Nếu không dùng Nuxt Studio: phương án thay thế

Studio chạy được (xem trên), nên đây chỉ là dự phòng để chủ dự án cân nhắc.

| Phương án | Nơi lưu nội dung | Ưu | Nhược |
|---|---|---|---|
| **Nuxt Studio** (đang dùng) | file trong git | Cùng mã nguồn, biểu mẫu sinh từ mô hình, xem trước ngay trên trang thật, sửa trên máy không cần đăng nhập | Cần máy chủ Node; trang quản trị tiếng Anh (chưa có tiếng Việt); mới ra (bản mã nguồn mở từ cuối 2025), thay đổi nhanh |
| **Sveltia CMS / Decap CMS** | file trong git | Một trang `/admin` tĩnh, chạy được cả trên bản tĩnh thuần; có sẵn chế độ đa ngôn ngữ | Phải khai báo lại mô hình trong `config.yml` (hai nơi định nghĩa); đăng nhập GitHub cần một dịch vụ trung gian OAuth (tự đặt hoặc Cloudflare Worker); không xem trước đúng giao diện Nuxt |
| **Directus** | cơ sở dữ liệu (PostgreSQL/SQLite) | Trang quản trị đầy đủ, phân quyền, tiếng Việt, kho ảnh | Thêm một máy chủ và cơ sở dữ liệu phải sao lưu; nội dung ra khỏi git; website phải gọi API khi dựng; mục 5 giữ nguyên nhưng phải viết lại lớp đọc dữ liệu |
| **Strapi** | cơ sở dữ liệu | Như Directus, cộng đồng lớn | Nặng hơn, nâng cấp phiên bản lớn hay vỡ; cùng nhược điểm về máy chủ và sao lưu |
