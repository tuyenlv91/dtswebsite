# Đưa website DTS lên máy chủ ảo Ubuntu 26.04 — từng bước

Soạn ngày 20/12/2026 cho máy chủ chủ dự án đã thuê: **2 vCPU, 2 GB RAM, 50 GB HDD, Ubuntu 26.04**. File này là bản làm theo thứ tự,
cụ thể cho máy đó. Giải thích sâu từng phần (vì sao chọn cách này) vẫn ở `TRIEN-KHAI.md`; chỗ nào hai file khác nhau thì theo file này
(file này mới hơn và đã sửa hai lỗi của bản cũ, ghi ở mục 13).

Chỗ viết `<…>` là giá trị phải tự điền. Lệnh có `sudo` chạy trên máy chủ; lệnh ghi "trên máy Windows" chạy ở máy dựng hiện nay.

**Đưa bản thử lên máy chủ dùng chung: làm theo `LEN-MAY-CHU-THU.md`** (bản ngắn, chỉ các bước cần, cách ly với ứng dụng của
team kia). File này giữ làm tài liệu đầy đủ cho giai đoạn chạy thật.

**Máy chủ dùng chung (cập nhật 21/12/2026):** máy chủ đã chạy ứng dụng của team khác. Website DTS cài tách riêng: Node riêng ở
`/opt/node22`, cổng nội bộ `3100`, file nginx riêng, không xóa hay sửa gì của team kia (mục 3.0). Bật, tắt, chạy lại, cập nhật bằng
một lệnh gọn `dts` (mục 9.2).

**Chưa chạy thử trên Ubuntu 26.04 thật.** Các lệnh đã đối chiếu với mã của website và với cách chạy đã thử trên máy Windows (bản thử
cổng 3300, dev.dts-tech.vn). Phần riêng của Ubuntu 26.04 ghi ở mục 12; gặp lỗi thì xem mục 11 trước.

## Mục lục

| Mục | Việc | Ai làm | Thời gian |
|---|---|---|---|
| 0 | Chuẩn bị trước khi đụng máy chủ | Chủ dự án (+ Claude) | 30 phút |
| 1 | Vào máy chủ lần đầu, khóa SSH, tường lửa | Chủ dự án | 30 phút |
| 2 | Bộ nhớ đệm (swap), múi giờ, cập nhật tự động | Chủ dự án | 10 phút |
| 3 | Kiểm máy chủ dùng chung; cài Node 22 riêng, git, nginx, certbot | Chủ dự án | 15 phút |
| 4 | Người dùng riêng, thư mục, lấy mã từ GitHub | Chủ dự án | 15 phút |
| 5 | Điền `.env` | Chủ dự án | 20 phút |
| 6 | Dựng lần đầu | Chủ dự án | 10–20 phút |
| 7 | Chạy website như dịch vụ (systemd) | Chủ dự án | 10 phút |
| 8 | Tên miền, nginx, HTTPS | Chủ dự án | 30 phút |
| 9 | Tự cập nhật khi có commit mới; lệnh gọn `dts` (bật, tắt, chạy lại) | Chủ dự án | 20 phút |
| 10 | Kiểm sau khi lên | Chủ dự án | 20 phút |
| 11 | Sự cố thường gặp và cách xử lý | — | — |
| 12 | Điểm riêng của Ubuntu 26.04 và máy 2 GB | — | — |
| 13 | Việc hằng ngày: sửa, cập nhật, quay lại bản cũ | — | — |
| 14 | Khi nâng cấp máy chủ | — | — |

Tổng cộng khoảng nửa ngày cho lần đầu, nếu đã có đủ thông tin ở mục 0.

---

## Hai giai đoạn

Hiện phần lớn nội dung còn là bản nháp (12 file đã duyệt). Bản **chạy thật** (`DTS_CHE_DO=chay-that`) chỉ dựng trang đã duyệt và **dừng dựng** nếu trang đã
duyệt còn `[ngoặc vuông]` (hiện còn ở `cai-dat.yml`, `tai-lieu/ho-so-nang-luc.yml`, `trang/trang-chu.yml` — xem `npm run san-sang`).
Vì vậy đi hai giai đoạn trên cùng một máy chủ, cùng các lệnh:

| | Giai đoạn 1: bản thử trên máy chủ | Giai đoạn 2: chạy thật |
|---|---|---|
| `.env` | không có `DTS_CHE_DO` | `DTS_CHE_DO=chay-that` |
| Hiện gì | mọi trang, kể cả bản nháp, bôi vàng chỗ cần rà soát | chỉ trang đã duyệt, không bôi vàng |
| Ai xem được | ai có địa chỉ (không khóa mật khẩu, mục 8.4); không lên Google | mọi người, có trên Google |
| Google | chặn lập chỉ mục (robots.txt + header) | cho lập chỉ mục, có sitemap.xml |
| Chuyển sang | — | sửa `.env`, bỏ khóa mật khẩu, dựng lại (mục 13.5) |

Giai đoạn 1 thay được bản thử đang chạy trên máy Windows qua Cloudflare Tunnel (không cần bật máy cá nhân để cho người khác xem).

---

## 0. Chuẩn bị trước khi đụng máy chủ

### 0.1. Thông tin cần có trong tay

| Thông tin | Lấy ở đâu | Dùng ở mục |
|---|---|---|
| IP máy chủ, tài khoản đăng nhập ban đầu (thường `root` + mật khẩu, hoặc khóa SSH) | thư / trang quản lý của nhà cung cấp máy chủ | 1 |
| Trang quản lý máy chủ của nhà cung cấp (có **bảng điều khiển web / console** để vào máy khi SSH hỏng, và **tường lửa ngoài** nếu có) | nhà cung cấp | 1, 11 |
| Quyền sửa DNS của `dts-tech.vn` trên Cloudflare | tài khoản Cloudflare đang quản lý `dts-tech.vn` | 8 |
| Tên miền dùng cho giai đoạn 1 | tự chọn, xem 0.3 | 5, 8 |
| Hộp thư gửi của website + mật khẩu ứng dụng SMTP | dịch vụ email công ty (`QUAN-TRI.md`, mục "Biểu mẫu liên hệ") | 5 |
| Hộp thư nhận yêu cầu từ biểu mẫu | công ty | 5 |
| Tài khoản GitHub sở hữu kho `tuyenlv91/dtswebsite` | chủ dự án | 0.2, 4, 5 |

### 0.2. Đưa mã lên GitHub (trên máy Windows)

Máy chủ lấy mã từ GitHub. Hiện trên GitHub chỉ có `master` (23/11) và `web` (26/11); toàn bộ Phase 2 nằm ở nhánh `phase-2` **chỉ có
trên máy Windows** (42 commit chưa có trên `master`).

Chọn **một nhánh chạy** — nhánh máy chủ lấy về và Studio ghi vào. Đề xuất: `master`. Gộp `phase-2` vào `master` rồi đẩy lên:

```powershell
cd F:\DEV\DTS\website
git status                      # không còn file đã sửa chưa commit của website
git checkout master
git merge --ff-only phase-2     # master chưa có commit riêng nên tiến thẳng tới phase-2
git push origin master
git checkout phase-2
```

(Claude không tự đẩy mã lên GitHub; chủ dự án chạy `git push`, hoặc bảo Claude gộp nhánh rồi tự đẩy.)

Nếu chưa muốn gộp: dùng luôn `phase-2` làm nhánh chạy (`git push origin phase-2`) và thay `master` bằng `phase-2` ở mọi chỗ dưới đây.

Kiểm: trên trang GitHub của kho, nhánh chạy có thư mục `05-website/web/` với `TRIEN-KHAI-UBUNTU.md` này.

### 0.3. Chọn tên miền cho giai đoạn 1

Kiểm trước trên Cloudflare (DNS của `dts-tech.vn`): bản ghi `dts-tech.vn` và `www` đang trỏ đi đâu?

- **Chưa trỏ đi đâu / không có website cũ:** dùng luôn `dts-tech.vn` cho giai đoạn 1 (khóa mật khẩu), giai đoạn 2 chỉ đổi `.env`.
  Mã QR trên tem và catalogue trỏ `dts-tech.vn`, nên càng sớm chạy ở đây càng tốt.
- **Đang có website cũ của công ty:** giai đoạn 1 dùng tên con, ví dụ `moi.dts-tech.vn`; giai đoạn 2 mới đổi `dts-tech.vn` sang máy chủ
  mới. Dưới đây gọi chung là `<tên-miền>`.

Không đụng `dev.dts-tech.vn` (đường hầm của bản thử trên máy Windows) và các bản ghi thư (`MX`, `TXT` của SPF/DKIM) đang có.

### 0.4. Tạo khóa SSH trên máy Windows (nếu chưa có)

Đăng nhập máy chủ bằng khóa thay vì mật khẩu. Trong PowerShell trên máy Windows:

```powershell
ssh-keygen -t ed25519 -C "dts-may-chu"      # Enter để lưu ở C:\Users\ADMIN\.ssh\id_ed25519; đặt mật khẩu cho khóa
type $env:USERPROFILE\.ssh\id_ed25519.pub   # chuỗi "ssh-ed25519 AAAA… dts-may-chu": khóa công khai, dùng ở mục 1.2
```

Không gửi file `id_ed25519` (không có đuôi `.pub`) cho ai, kể cả Claude.

---

## 1. Vào máy chủ lần đầu, khóa SSH, tường lửa

### 1.1. Đăng nhập và cập nhật

```powershell
ssh root@<IP>
```

```bash
apt update && apt full-upgrade -y
reboot            # nếu có bản nhân mới; đợi 1 phút rồi ssh lại
```

### 1.2. Tạo người dùng quản trị (không làm việc bằng `root`)

```bash
adduser quantri                     # đặt mật khẩu mạnh, các câu hỏi khác Enter
usermod -aG sudo quantri
install -d -m 700 -o quantri -g quantri /home/quantri/.ssh
nano /home/quantri/.ssh/authorized_keys     # dán chuỗi ssh-ed25519 … ở mục 0.4, lưu (Ctrl+O, Enter, Ctrl+X)
chown quantri:quantri /home/quantri/.ssh/authorized_keys && chmod 600 /home/quantri/.ssh/authorized_keys
```

**Mở một cửa sổ PowerShell thứ hai** (giữ cửa sổ `root` đang mở) và thử: `ssh quantri@<IP>`, rồi `sudo whoami` → `root`. Chỉ khi vào được
mới làm 1.3.

### 1.3. Tắt đăng nhập bằng mật khẩu và đăng nhập `root`

```bash
sudo tee /etc/ssh/sshd_config.d/10-dts.conf >/dev/null <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
EOF
sudo sshd -t && sudo systemctl restart ssh
```

Thử lại `ssh quantri@<IP>` ở một cửa sổ mới **trước khi** đóng cửa sổ cũ. Vào không được thì sửa ở cửa sổ cũ, hoặc vào qua console web
của nhà cung cấp (mục 11, "Không vào được SSH").

Gõ cho nhanh: trên máy Windows tạo file `C:\Users\ADMIN\.ssh\config`:

```
Host dts
    HostName <IP>
    User quantri
```

Từ đó chỉ cần `ssh dts`.

### 1.4. Tường lửa

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status            # OpenSSH, 80, 443: ALLOW
sudo apt install -y fail2ban    # chặn IP dò mật khẩu SSH; cấu hình mặc định đủ dùng
```

Nếu nhà cung cấp có **tường lửa ngoài** (trên trang quản lý máy chủ), mở 22, 80, 443 ở đó nữa. Cổng 3100 của website **không** mở ra ngoài.

---

## 2. Bộ nhớ đệm (swap), múi giờ, cập nhật tự động

### 2.1. Swap 2 GB — bắt buộc với máy 2 GB RAM

Lúc dựng, Nuxt dùng khoảng 1–1,5 GB; website đang chạy dùng thêm 150–300 MB; hệ điều hành và nginx khoảng 300 MB. Không có swap, lần
dựng có thể bị hệ điều hành giết giữa chừng (mục 11, "Dựng bị Killed").

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/90-swap.conf && sudo sysctl --system >/dev/null
free -h                                    # dòng Swap: 2.0Gi
```

`swappiness=10`: chỉ dùng swap khi gần hết RAM (đĩa HDD chậm, không muốn website chạy trên swap).

### 2.2. Múi giờ

```bash
sudo timedatectl set-timezone Asia/Ho_Chi_Minh
timedatectl                                # Time zone: Asia/Ho_Chi_Minh (+07)
```

Giờ trong nhật ký, tên thư mục bản dựng và giờ cron theo giờ Việt Nam.

### 2.3. Cập nhật bảo mật tự động

Ubuntu cài sẵn `unattended-upgrades` (chỉ cài bản vá bảo mật, không tự khởi động lại máy). Kiểm:

```bash
systemctl status unattended-upgrades --no-pager | head -3      # active (running)
```

Thỉnh thoảng (mỗi tháng) vào máy chạy `sudo apt update && sudo apt full-upgrade -y`, rồi `sudo reboot` nếu thấy dòng
`*** System restart required ***` khi đăng nhập. Website tự chạy lại sau khi máy khởi động (mục 7).

---

## 3. Cài Node 22, git, nginx, certbot

### 3.0. Máy chủ đang chạy ứng dụng của team khác: kiểm trước

Website DTS cài **tách riêng**, không đụng phần của team kia:

| Phần | Website DTS dùng | Vì sao |
|---|---|---|
| Node | bản riêng ở `/opt/node22`; không thay `/usr/bin/node` | ứng dụng kia có thể cần bản Node khác |
| Cổng nội bộ | `3100` (không dùng 3000) | 3000 hay bị ứng dụng khác dùng |
| nginx | file riêng `sites-available/dts-web`, chỉ nhận tên miền của DTS; không xóa `default` hay file của team kia | không làm hỏng trang của họ |
| Người dùng, thư mục | `dts-web`, `/srv/dts`, `/srv/dts-ban`, `/var/lib/dts-web` | tách quyền, tách dữ liệu |

Các lệnh chỉ đọc, không đổi gì:

```bash
uname -m                                       # x86_64 (aarch64: ở 3.1 thay linux-x64 bằng linux-arm64)
which node && node -v                          # Node của team kia (nếu có) — giữ nguyên
sudo ss -ltnp | grep -E ':(80|443|3100)\b'     # 80, 443: nginx; KHÔNG được có dòng :3100
ls -l /etc/nginx/sites-enabled/                # file nginx đang bật (của team kia)
free -h; df -h /                               # RAM, swap, đĩa trống
```

- Có dòng `:3100`: chọn cổng khác (ví dụ 3200) và thay `3100` ở mọi chỗ trong file này.
- Cổng 80/443 không phải `nginx` giữ (team kia dùng Caddy, Traefik, Docker…), hay chưa cài nginx: **dừng lại, gửi kết quả cho Claude**
  — cách nối tên miền sẽ khác mục 8.
- `free -h` cột `used` đã quá 1 GB, hoặc chưa có dòng `Swap` 2 GB: gửi kết quả cho Claude trước khi dựng (mục 6 cần khoảng 1,5 GB).
- `df -h /` còn dưới 5 GB: dọn trước (mỗi bản dựng khoảng 150 MB, `node_modules` khoảng 600 MB).

### 3.1. Node 22 cho website

Website cần **Node 22, bản từ 22.13 trở lên** (dùng `node:sqlite` không cần cờ). Mọi lệnh, dịch vụ, script của website gọi Node qua
`/opt/node22/bin`.

**Máy chủ hiện có (kiểm 21/12/2026): `/usr/bin/node` v22.24.0, `npm` 10.9.9, người dùng khác chạy được → dùng luôn**, chỉ tạo đường
dẫn tắt:

```bash
sudo mkdir -p /opt/node22/bin
sudo ln -sf /usr/bin/node /opt/node22/bin/node
sudo ln -sf /usr/bin/npm  /opt/node22/bin/npm
/opt/node22/bin/node -v && /opt/node22/bin/npm -v     # v22.24.0, 10.9.9
```

Node này dùng chung với ứng dụng của team kia: báo họ website DTS cần giữ Node 22 (từ 22.13). Khi họ cần đổi bản Node, hoặc máy chưa
có Node phù hợp (`which node` trỏ vào thư mục nhà của ai đó, như `~/.nvm`; bản dưới 22.13): cài Node riêng vào `/opt/node22` như dưới
(xóa hai đường dẫn tắt trước: `sudo rm -rf /opt/node22`), rồi `dts chay-lai`. Không tạo liên kết vào `/usr/bin` để không đổi Node của
ứng dụng khác:

```bash
cd /tmp
BAN=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep -o 'node-v22[^ ]*-linux-x64.tar.xz' | head -1)
curl -fsSLO https://nodejs.org/dist/latest-v22.x/$BAN
curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep " $BAN\$" | sha256sum -c -     # phải ra: OK
sudo mkdir -p /opt/node22 && sudo tar -xJf $BAN -C /opt/node22 --strip-components=1
/opt/node22/bin/node -v          # v22.x (x ≥ 13)
```

Dịch vụ (mục 7) và script cập nhật (mục 9) đã ghi sẵn đường dẫn này. Khi gõ tay lệnh `npm` của website (mục 6), dán trước dòng này
một lần mỗi lần đăng nhập:

```bash
P=PATH=/opt/node22/bin:/usr/local/bin:/usr/bin:/bin
```

### 3.2. Các gói còn lại

```bash
sudo apt install -y git nginx certbot python3-certbot-nginx curl
nginx -v            # 1.25 trở lên (cấu hình dùng "http2 on;")
```

Gói nào team kia đã cài thì `apt` bỏ qua, không cài lại.

Không khóa mật khẩu cả website (quyết định 21/12/2026, mục 8.4) nên không cần gói `apache2-utils`.

---

## 4. Người dùng riêng, thư mục, lấy mã từ GitHub

### 4.1. Người dùng `dts-web` và thư mục

Website chạy bằng một người dùng riêng, không có quyền quản trị, để một lỗi ở website không đụng được phần còn lại của máy.

```bash
sudo useradd --system --create-home --home-dir /srv/dts --shell /usr/sbin/nologin dts-web
sudo install -d -o dts-web -g dts-web -m 750 /var/lib/dts-web      # trạng thái biểu mẫu (SQLite)
sudo install -d -o dts-web -g dts-web -m 755 /srv/dts-ban          # các bản dựng
```

| Thư mục | Chứa gì | Mất thì sao |
|---|---|---|
| `/srv/dts/kho` | mã lấy từ GitHub | lấy lại từ GitHub |
| `/srv/dts/kho/05-website/web/.env` | mật khẩu, khóa (ngoài git) | **phải sao lưu** (mục 13.7) |
| `/srv/dts/kho/05-website/web/.data/` | cơ sở dữ liệu nội dung do website tự tạo khi chạy | tự tạo lại |
| `/srv/dts-ban/<ngày-giờ>-<mã>` | mỗi lần dựng một thư mục; `hien-tai` trỏ tới bản đang chạy | dựng lại |
| `/var/lib/dts-web/lien-he.sqlite` | giới hạn số lần gửi biểu mẫu, phiếu đã dùng | không sao |
| `/srv/dts/cap-nhat.log` | nhật ký tự cập nhật | không sao |

### 4.2. Khóa chỉ đọc cho máy chủ (Deploy key)

```bash
sudo -u dts-web ssh-keygen -t ed25519 -N '' -f /srv/dts/.ssh/id_ed25519 -C "may-chu-website-dts"
sudo cat /srv/dts/.ssh/id_ed25519.pub
```

Trên GitHub: kho `tuyenlv91/dtswebsite` → Settings → Deploy keys → Add deploy key → Title `may-chu-website`, dán chuỗi vừa in,
**không** tick "Allow write access" → Add key.

### 4.3. Lấy mã

```bash
sudo -u dts-web ssh -o StrictHostKeyChecking=accept-new -T git@github.com    # "Hi tuyenlv91/dtswebsite! You've successfully authenticated…"
sudo -u dts-web git clone --branch master git@github.com:tuyenlv91/dtswebsite.git /srv/dts/kho
sudo -u dts-web git -C /srv/dts/kho log -1 --oneline     # đúng commit mới nhất đã đẩy ở mục 0.2
sudo -u dts-web install -d /srv/dts/kho/05-website/web/.data
```

Kho khoảng 250 MB; trên HDD mất vài phút.

---

## 5. Điền `.env`

```bash
cd /srv/dts/kho/05-website/web
sudo -u dts-web cp .env.example .env
sudo chmod 600 .env
/opt/node22/bin/node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"     # chạy 2 lần, lấy 2 chuỗi cho 2 dòng BI_MAT, SESSION_SECRET
sudo -u dts-web nano .env
```

Điền (giữ nguyên các dòng khác của `.env.example`):

```ini
# --- Địa chỉ, chế độ (đọc lúc DỰNG: đổi thì phải dựng lại, mục 13.4) ---
SITE_URL=https://<tên-miền>                  # không có / cuối
# DTS_CHE_DO=chay-that                       # giai đoạn 2 mới bỏ dấu # (mục 13.5)
STUDIO_REPO_OWNER=tuyenlv91
STUDIO_REPO_NAME=dtswebsite
STUDIO_REPO_BRANCH=master                    # trùng nhánh chạy

# --- Máy chủ (đọc lúc CHẠY: đổi thì chỉ cần khởi động lại) ---
HOST=127.0.0.1
PORT=3100                                    # cổng riêng của DTS (mục 3.0)
NUXT_LIEN_HE_TIN_PROXY=true
NUXT_LIEN_HE_SO_PROXY=1
NUXT_LIEN_HE_TEP_LUU=/var/lib/dts-web/lien-he.sqlite
NUXT_LIEN_HE_BI_MAT=<chuỗi ngẫu nhiên 1>

# --- Thư của biểu mẫu (QUAN-TRI.md, "Biểu mẫu liên hệ") ---
NUXT_LIEN_HE_SMTP_HOST=<smtp.gmail.com | smtp.office365.com | …>
NUXT_LIEN_HE_SMTP_PORT=587
NUXT_LIEN_HE_SMTP_SECURE=false
NUXT_LIEN_HE_SMTP_USER=<website@dts-tech.vn>
NUXT_LIEN_HE_SMTP_PASS=<mật khẩu ứng dụng>
NUXT_LIEN_HE_GUI_TU=Website DTS <website@dts-tech.vn>
NUXT_LIEN_HE_GUI_DEN=<hộp thư nhận>

# --- Trang quản trị tài liệu /quan-tri/tai-lieu (QUAN-TRI.md, "Trang quản trị tài liệu") ---
NUXT_QUAN_TRI_MAT_KHAU=<mật khẩu dài, khó đoán>
NUXT_QUAN_TRI_GITHUB_TOKEN=<github_pat_… : khóa Fine-grained, chỉ kho dtswebsite, Contents: Read and write>

# --- Trang quản trị Studio (QUAN-TRI.md, bước 2.1; điền sau cũng được) ---
STUDIO_GITHUB_CLIENT_ID=<Client ID>
STUDIO_GITHUB_CLIENT_SECRET=<Client secret>
STUDIO_GITHUB_MODERATORS=<email1>,<email2>   # dấu phẩy, KHÔNG có dấu cách
NUXT_STUDIO_AUTH_SESSION_SECRET=<chuỗi ngẫu nhiên 2>
```

- OAuth App của GitHub cho Studio: Homepage `https://<tên-miền>`, callback `https://<tên-miền>/__nuxt_studio/auth/github`. Đổi tên miền
  (giai đoạn 1 dùng tên con, giai đoạn 2 dùng `dts-tech.vn`) thì phải sửa callback của OAuth App.
- **Không** đặt biến `DEBUG`.
- Thử SMTP có ra được không: `nc -vz smtp.gmail.com 587` (thay bằng máy SMTP của mình) → `succeeded`. Nhiều nhà cung cấp máy chủ chặn
  cổng 25; cổng 587 thường mở.

---

## 6. Dựng lần đầu

```bash
cd /srv/dts/kho/05-website/web
P=PATH=/opt/node22/bin:/usr/local/bin:/usr/bin:/bin      # đã dán ở 3.1 thì bỏ qua
sudo -u dts-web env $P npm ci --no-audit --no-fund          # 3–10 phút trên HDD
BAN=/srv/dts-ban/$(date +%Y%m%d-%H%M%S)-$(git -C /srv/dts/kho rev-parse --short HEAD)
sudo -u dts-web env -u DEBUG $P NODE_OPTIONS=--max-old-space-size=1536 DTS_THU_MUC_RA="$BAN" npm run build
ls "$BAN/server/index.mjs" "$BAN/public/index.html" "$BAN/public/en/404.html"     # đủ 3 file
sudo -u dts-web ln -sfn "$BAN" /srv/dts-ban/hien-tai
```

Lệnh `npm run build` mất 2–6 phút trên máy này. Trong lúc chờ, mở cửa sổ SSH khác xem bộ nhớ: `free -h` (Swap được dùng vài trăm MB là
bình thường).

Thử chạy tay trước khi làm dịch vụ:

```bash
sudo -u dts-web bash -c 'cd /srv/dts/kho/05-website/web && /opt/node22/bin/node --env-file=.env /srv/dts-ban/hien-tai/server/index.mjs' &
sleep 5; curl -sI http://127.0.0.1:3100/ | head -1      # HTTP/1.1 200 OK
kill %1
```

---

## 7. Chạy website như dịch vụ (systemd)

```bash
sudo tee /etc/systemd/system/dts-web.service >/dev/null <<'EOF'
[Unit]
Description=Website DTS (Nuxt, Node)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=dts-web
Group=dts-web
WorkingDirectory=/srv/dts/kho/05-website/web
Environment=NODE_ENV=production
Environment=PATH=/opt/node22/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=/opt/node22/bin/node --env-file=/srv/dts/kho/05-website/web/.env /srv/dts-ban/hien-tai/server/index.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
# Chỉ ghi được hai chỗ: trạng thái biểu mẫu, và cơ sở dữ liệu nội dung (bản dựng ghi sẵn đường dẫn
# <thư mục web>/.data/content/contents.sqlite lúc dựng; thiếu dòng này website lỗi 500 khi đổi trang)
ReadWritePaths=/var/lib/dts-web /srv/dts/kho/05-website/web/.data
MemoryMax=768M

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now dts-web
systemctl status dts-web --no-pager | head -5         # active (running)
curl -sI http://127.0.0.1:3100/ | head -1             # HTTP/1.1 200 OK
curl -s http://127.0.0.1:3100/kien-thuc -o /dev/null -w '%{http_code}\n'     # 200
```

Cho `dts-web` khởi động lại đúng dịch vụ này mà không cần mật khẩu (dùng ở mục 9):

```bash
echo 'dts-web ALL=(root) NOPASSWD: /usr/bin/systemctl restart dts-web' | sudo tee /etc/sudoers.d/dts-web
sudo chmod 440 /etc/sudoers.d/dts-web
sudo visudo -c                                       # parsed OK
```

Xem nhật ký: `journalctl -u dts-web -f` (Ctrl+C để thoát). Chỉ dòng của biểu mẫu: `journalctl -u dts-web | grep "\[lien-he\]"`.

---

## 8. Tên miền, nginx, HTTPS

### 8.1. DNS trên Cloudflare

Cloudflare → `dts-tech.vn` → DNS → Records:

| Loại | Tên | Nội dung | Proxy |
|---|---|---|---|
| A | `<tên-miền>` (`@` nếu là `dts-tech.vn`, hoặc `moi`) | `<IP>` | **DNS only** (đám mây xám) |
| A | `www` (chỉ khi `<tên-miền>` là `dts-tech.vn`) | `<IP>` | **DNS only** |

Để **DNS only** (không qua proxy Cloudflare): đơn giản nhất, certbot xin chứng chỉ thẳng, nginx thấy IP thật của người xem. Muốn bật proxy
Cloudflare sau này: mục 12.5.

Kiểm (trên máy chủ, đợi 1–5 phút sau khi lưu): `getent hosts <tên-miền>` → ra `<IP>`.

### 8.2. Cấu hình nginx

Lấy cấu hình đầy đủ ở `TRIEN-KHAI.md`, mục 5b (đã có: chuyển http → https, `www` → tên chính, nén, chuyển tới Node, trang 404 theo ngôn
ngữ khi Node đang khởi động lại). Chép sang máy chủ và thay tên miền:

```bash
cd /srv/dts/kho/05-website/web
sudo awk '/^### 5b\./{f=1} f&&/^```nginx/{p=1;next} p&&/^```/{exit} p' TRIEN-KHAI.md | sudo tee /etc/nginx/sites-available/dts-web >/dev/null
sudo sed -i 's/<tên-miền>/dts-tech.vn/g' /etc/nginx/sites-available/dts-web      # thay dts-tech.vn bằng <tên-miền> đã chọn
sudo sed -i 's/127.0.0.1:3000/127.0.0.1:3100/' /etc/nginx/sites-available/dts-web  # cổng riêng của DTS (mục 3.0)
grep -n '3100\|server_name' /etc/nginx/sites-available/dts-web
```

File này chỉ trả lời các tên miền của DTS; trang của team kia (tên miền khác) nginx vẫn chuyển đúng chỗ cũ.

Nếu `<tên-miền>` là tên con (ví dụ `moi.dts-tech.vn`): mở file (`sudo nano /etc/nginx/sites-available/dts-web`), bỏ `www.moi.dts-tech.vn`
khỏi `server_name` đầu tiên và xóa nguyên khối `server { … server_name www.… }` thứ hai.

### 8.3. Xin chứng chỉ HTTPS

Khối 443 cần chứng chỉ đã có, nên lần đầu tạm chỉ bật khối 80, **chỉ cho tên miền của DTS** (không xóa `default` hay file của team
kia):

```bash
sudo tee /etc/nginx/sites-available/dts-tam >/dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name <tên-miền> www.<tên-miền>;
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { return 404; }
}
EOF
sudo sed -i 's/<tên-miền>/dts-tech.vn/g' /etc/nginx/sites-available/dts-tam       # thay như 8.2
sudo install -d /var/www/html/.well-known/acme-challenge
sudo ln -sf /etc/nginx/sites-available/dts-tam /etc/nginx/sites-enabled/dts-tam
sudo nginx -t && sudo systemctl reload nginx

sudo certbot certonly --webroot -w /var/www/html -d dts-tech.vn -d www.dts-tech.vn \
     -m <email-quản-trị> --agree-tos --no-eff-email          # tên con: chỉ một -d <tên-miền>
```

Cấu hình 5b dùng hai file `options-ssl-nginx.conf`, `ssl-dhparams.pem` mà certbot chỉ tạo khi xin bằng cách `--nginx`. Xin bằng cách
`--webroot` (như trên) thì thay hai dòng đó bằng cấu hình TLS viết thẳng (nếu team kia đã từng dùng `certbot --nginx` thì hai file đã
có, lệnh dưới không đổi gì):

```bash
ls /etc/letsencrypt/options-ssl-nginx.conf 2>/dev/null || sudo sed -i \
  -e 's|^\(\s*\)include /etc/letsencrypt/options-ssl-nginx.conf;.*|\1ssl_protocols TLSv1.2 TLSv1.3;\n\1ssl_prefer_server_ciphers off;\n\1ssl_session_cache shared:SSL:10m;|' \
  -e '/ssl_dhparam \/etc\/letsencrypt\/ssl-dhparams.pem;/d' \
  /etc/nginx/sites-available/dts-web
```

Bật cấu hình chính. Luôn chạy `nginx -t` trước `reload`: cấu hình lỗi thì `nginx -t` báo và không nạp gì, trang của team kia vẫn
chạy như cũ.

```bash
sudo rm -f /etc/nginx/sites-enabled/dts-tam
sudo ln -sf /etc/nginx/sites-available/dts-web /etc/nginx/sites-enabled/dts-web
sudo nginx -t && sudo systemctl reload nginx
curl -sI https://<tên-miền>/ | head -1                                       # HTTP/2 200
sudo certbot renew --dry-run                                                # tự gia hạn chạy được
```

Gia hạn chứng chỉ chạy tự động (timer `certbot.timer`). Để nginx nạp chứng chỉ mới sau gia hạn:

```bash
echo -e '#!/bin/sh\nsystemctl reload nginx' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/nap-lai-nginx.sh
sudo chmod 755 /etc/letsencrypt/renewal-hooks/deploy/nap-lai-nginx.sh
```

### 8.4. Giai đoạn 1: không khóa mật khẩu

Quyết định của chủ dự án (21/12/2026): bản thử trên máy chủ **không** đặt mật khẩu. Ai có địa chỉ đều xem được, kể cả trang nháp và
phần bôi vàng chờ rà soát. Google vẫn không lập chỉ mục: khi chưa đặt `DTS_CHE_DO=chay-that`, website trả `robots.txt` chặn toàn bộ
và header `X-Robots-Tag: noindex, nofollow` (kiểm ở mục 10).

Vì vậy chỉ gửi địa chỉ cho người cần xem; chưa in, chưa dán địa chỉ này lên tài liệu, mạng xã hội.

Khi cần khóa lại (ví dụ cho khách xem trước nội dung chưa duyệt):

```bash
sudo apt install -y apache2-utils                               # chỉ để có lệnh htpasswd
sudo htpasswd -c /etc/nginx/dts-mat-khau <tên-đăng-nhập>        # nhập mật khẩu 2 lần; thêm người: bỏ -c
sudo chown root:www-data /etc/nginx/dts-mat-khau && sudo chmod 640 /etc/nginx/dts-mat-khau
```

Trong `/etc/nginx/sites-available/dts-web`, khối `server` cuối (khối có `proxy_pass`), thêm ngay dưới dòng `server_name <tên-miền>;`
hai dòng sau, rồi `sudo nginx -t && sudo systemctl reload nginx`:

```nginx
    auth_basic "Website DTS - ban thu";
    auth_basic_user_file /etc/nginx/dts-mat-khau;
```

---

## 9. Tự cập nhật khi có commit mới

Script dưới đây sửa hai chỗ của bản trong `TRIEN-KHAI.md` mục 6: (1) dựng lỗi thì xóa thư mục dở dang và **không thử lại** commit đó
mỗi lần kiểm (máy 2 GB dựng liên tục sẽ chậm cả website); (2) không bao giờ xóa thư mục đang chạy khi dọn bản cũ.

```bash
sudo tee /srv/dts/cap-nhat.sh >/dev/null <<'EOF'
#!/usr/bin/env bash
# Cập nhật website DTS: kéo mã → dựng vào thư mục mới → chạy bản mới → thử → lỗi thì quay lại bản cũ.
# Chạy bằng người dùng dts-web. --ep: dựng lại dù không có commit mới (sau khi đổi .env phần đọc lúc dựng).
set -euo pipefail
export PATH=/opt/node22/bin:/usr/local/bin:/usr/bin:/bin      # Node riêng của website (mục 3.1)
# Đang tắt website hay tạm dừng tự cập nhật (dts tat, dts tam-dung): không làm gì, trừ khi gọi tay với --ep
[ -f /srv/dts/tam-dung-cap-nhat ] && [ "${1:-}" != "--ep" ] && exit 0
NHANH=master
KHO=/srv/dts/kho
WEB=$KHO/05-website/web
BANS=/srv/dts-ban
DA_CHAY=/srv/dts/da-chay.txt          # commit đang chạy
DA_LOI=/srv/dts/da-loi.txt            # commit dựng lỗi gần nhất (không thử lại cho tới commit mới)
NHAT_KY_DUNG=/srv/dts/dung-gan-nhat.log
ghi() { echo "$(date '+%F %T') $*"; }

exec 9>/srv/dts/cap-nhat.khoa
flock -n 9 || exit 0

cd "$KHO"
git fetch --quiet origin "$NHANH"
MOI=$(git rev-parse "origin/$NHANH")
if [ "${1:-}" != "--ep" ]; then
  [ "$MOI" = "$(cat "$DA_CHAY" 2>/dev/null || true)" ] && exit 0
  [ "$MOI" = "$(cat "$DA_LOI" 2>/dev/null || true)" ] && exit 0
fi

TRUOC=$(git rev-parse HEAD)
git merge --ff-only --quiet "origin/$NHANH"
MA=$(git rev-parse --short HEAD)
ghi "Bắt đầu dựng $MA"

cd "$WEB"
if [ ! -d node_modules ] || ! git diff --quiet "$TRUOC" HEAD -- package-lock.json; then
  npm ci --no-audit --no-fund >"$NHAT_KY_DUNG" 2>&1 || { echo "$MOI" >"$DA_LOI"; ghi "LỖI npm ci ($MA). Xem $NHAT_KY_DUNG"; exit 1; }
fi
BAN=$BANS/$(date +%Y%m%d-%H%M%S)-$MA
if ! env -u DEBUG NODE_OPTIONS=--max-old-space-size=1536 DTS_THU_MUC_RA="$BAN" npm run build >"$NHAT_KY_DUNG" 2>&1; then
  rm -rf "$BAN"; echo "$MOI" >"$DA_LOI"
  ghi "LỖI dựng $MA — website vẫn chạy bản cũ. Xem $NHAT_KY_DUNG"; exit 1
fi
for f in server/index.mjs public/index.html public/en/404.html; do
  [ -f "$BAN/$f" ] || { rm -rf "$BAN"; echo "$MOI" >"$DA_LOI"; ghi "LỖI bản dựng $MA thiếu $f"; exit 1; }
done

CU=$(readlink -f "$BANS/hien-tai" || true)
ln -sfn "$BAN" "$BANS/hien-tai"
sudo /usr/bin/systemctl restart dts-web
sleep 5
if ! curl -fsS -o /dev/null http://127.0.0.1:3100/ || ! curl -fsS -o /dev/null http://127.0.0.1:3100/en; then
  ghi "LỖI bản $MA không trả lời — quay lại $CU"
  [ -n "$CU" ] && ln -sfn "$CU" "$BANS/hien-tai" && sudo /usr/bin/systemctl restart dts-web
  echo "$MOI" >"$DA_LOI"; exit 1
fi
echo "$MOI" >"$DA_CHAY"; rm -f "$DA_LOI"
ghi "Đã chạy bản $MA ($BAN)"

# Giữ 5 bản gần nhất, không đụng bản đang chạy
HT=$(readlink -f "$BANS/hien-tai")
ls -1dt "$BANS"/20* | grep -vxF "$HT" | tail -n +5 | xargs -r rm -rf
EOF
sudo chown dts-web:dts-web /srv/dts/cap-nhat.sh && sudo chmod 750 /srv/dts/cap-nhat.sh
git -C /srv/dts/kho rev-parse HEAD | sudo -u dts-web tee /srv/dts/da-chay.txt   # bản dựng ở mục 6 là bản đang chạy
```

Nhánh chạy không phải `master` thì sửa dòng `NHANH=`.

Chạy tay thử: `sudo -u dts-web /srv/dts/cap-nhat.sh --ep` → dòng cuối `Đã chạy bản …`.

Tự chạy mỗi phút (không có commit mới thì script chỉ hỏi GitHub một lần rồi thoát, gần như không tốn tài nguyên; có commit thì website
đổi sau khoảng 3–5 phút):

```bash
echo '* * * * * /srv/dts/cap-nhat.sh >> /srv/dts/cap-nhat.log 2>&1' | sudo crontab -u dts-web -
sudo crontab -u dts-web -l
```

Xem: `tail -n 20 /srv/dts/cap-nhat.log`. Không có commit mới thì script thoát ngay, không ghi gì.

### 9.2. Lệnh gọn `dts`: bật, tắt, chạy lại, cập nhật, quay lại

Cài một lần. Sau đó việc hằng ngày trên máy chủ chỉ còn `dts <việc>` (máy hỏi mật khẩu `sudo` của `quantri`):

| Lệnh | Làm gì |
|---|---|
| `dts` | in danh sách lệnh |
| `dts trang-thai` | website đang bật hay tắt, chạy bản (commit) nào, tự cập nhật có bật không, trang chủ trả mã gì |
| `dts chay-lai` | khởi động lại website (sau khi sửa `.env`, khi website treo) |
| `dts tat` | **tắt website**: người xem thấy trang "tạm dừng" (mã 503), website không tự chạy lại khi khởi động máy, ngừng tự cập nhật |
| `dts bat` | bật lại website như cũ |
| `dts cap-nhat` | lấy mã mới nhất trên GitHub, dựng và chạy ngay (không chờ cron) |
| `dts tam-dung` / `dts tiep-tuc` | tạm dừng / bật lại tự cập nhật (website vẫn chạy bản hiện tại) |
| `dts quay-lai` | chạy bản dựng ngay trước bản đang chạy; gọi lần nữa thì lùi thêm một bản (giữ 5 bản) |
| `dts nhat-ky` / `dts nhat-ky-cap-nhat` | 50 dòng nhật ký website / nhật ký tự cập nhật và lần dựng gần nhất |

Chỉ `sudo systemctl stop dts-web` **không** tắt được website: nginx vẫn trả các trang dựng sẵn (phần dự phòng ở mục 8.2), chỉ biểu mẫu
và trang quản trị ngừng. Muốn tắt hẳn thì dùng `dts tat`.

**a) Trang "tạm dừng"** (nginx trả khi website tắt):

```bash
sudo install -d -m 755 /srv/dts-tam-dong
sudo tee /srv/dts-tam-dong/index.html >/dev/null <<'EOF'
<!doctype html>
<html lang="vi">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DTS – tạm dừng</title>
<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;color:#0B1B3F;line-height:1.5">
<h1 style="font-size:1.5rem">Website DTS đang tạm dừng để cập nhật</h1>
<p>Vui lòng quay lại sau. Hotline: 0985.858.079</p>
<p lang="en" style="color:#4A5266">The DTS website is temporarily unavailable. Please check back later.</p>
</body>
</html>
EOF
```

**b) Cấu hình nginx khi tắt** (cùng tên miền, cùng chứng chỉ với mục 8.2; mọi địa chỉ trả trang trên, mã 503):

```bash
sudo tee /etc/nginx/sites-available/dts-web-tat >/dev/null <<'EOF'
# Website DTS ĐANG TẮT (lệnh "dts tat"). "dts bat" đổi về sites-available/dts-web.
server {
    listen 80;
    listen [::]:80;
    server_name <tên-miền> www.<tên-miền>;
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { return 301 https://<tên-miền>$request_uri; }
}
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name <tên-miền> www.<tên-miền>;
    ssl_certificate     /etc/letsencrypt/live/<tên-miền>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<tên-miền>/privkey.pem;
    root /srv/dts-tam-dong;
    error_page 503 /index.html;
    location = /index.html {
        internal;
        add_header Retry-After 3600 always;
        add_header Cache-Control "no-store" always;
    }
    location / { return 503; }
}
EOF
sudo sed -i 's/<tên-miền>/dts-tech.vn/g' /etc/nginx/sites-available/dts-web-tat     # thay như 8.2
```

**c) Lệnh `dts`:**

```bash
sudo tee /usr/local/bin/dts >/dev/null <<'EOF'
#!/usr/bin/env bash
# Lệnh gọn quản lý website DTS trên máy chủ (TRIEN-KHAI-UBUNTU.md mục 9.2). Gõ "dts" để xem danh sách.
set -euo pipefail
CONG=3100
BANS=/srv/dts-ban
NG=/etc/nginx/sites
TAM_DUNG=/srv/dts/tam-dung-cap-nhat
[ "$(id -u)" = 0 ] || exec sudo "$0" "$@"

ma_trang_chu() { curl -s -o /dev/null -m 10 -w '%{http_code}' "http://127.0.0.1:$CONG/" || true; }

# Trỏ sites-enabled/dts-web tới cấu hình $1 (dts-web hoặc dts-web-tat); cấu hình lỗi thì trả lại như cũ
doi_nginx() {
  local cu; cu=$(readlink "$NG-enabled/dts-web" || true)
  ln -sfn "$NG-available/$1" "$NG-enabled/dts-web"
  if nginx -t 2>/dev/null; then
    systemctl reload nginx
  else
    nginx -t || true
    if [ -n "$cu" ]; then ln -sfn "$cu" "$NG-enabled/dts-web"; else rm -f "$NG-enabled/dts-web"; fi
    echo "Cấu hình nginx lỗi: giữ nguyên như cũ."; exit 1
  fi
}

case "${1:-}" in
  trang-thai)
    echo "Website (Node):  $(systemctl is-active dts-web || true); tự chạy khi khởi động máy: $(systemctl is-enabled dts-web 2>/dev/null || true)"
    case "$(readlink "$NG-enabled/dts-web" || true)" in
      *dts-web-tat) echo "Người xem:       thấy trang TẠM DỪNG (mở lại: dts bat)" ;;
      *dts-web)     echo "Người xem:       vào được website" ;;
      *)            echo "Người xem:       nginx chưa bật website DTS" ;;
    esac
    if [ -f "$TAM_DUNG" ]; then echo "Tự cập nhật:     TẠM DỪNG (bật lại: dts tiep-tuc)"; else echo "Tự cập nhật:     bật"; fi
    echo "Bản đang chạy:   $(basename "$(readlink -f "$BANS/hien-tai")")"
    echo "Trang chủ:       mã $(ma_trang_chu)"
    echo "--- nhật ký tự cập nhật (3 dòng cuối):"; tail -n 3 /srv/dts/cap-nhat.log 2>/dev/null || true ;;
  chay-lai)
    systemctl restart dts-web; sleep 5; echo "Đã khởi động lại. Trang chủ: mã $(ma_trang_chu)" ;;
  tat)
    doi_nginx dts-web-tat
    systemctl disable --now dts-web
    touch "$TAM_DUNG"
    echo "Đã TẮT website DTS: người xem thấy trang tạm dừng, không tự chạy lại khi khởi động máy, ngừng tự cập nhật. Mở lại: dts bat" ;;
  bat)
    rm -f "$TAM_DUNG"
    systemctl enable --now dts-web; sleep 5
    doi_nginx dts-web
    echo "Đã BẬT website DTS. Trang chủ: mã $(ma_trang_chu)" ;;
  cap-nhat)
    sudo -u dts-web /srv/dts/cap-nhat.sh --ep || true
    echo "(Không in dòng nào: đang có lần cập nhật khác chạy; xem: dts nhat-ky-cap-nhat)" ;;
  tam-dung)
    touch "$TAM_DUNG"; echo "Đã tạm dừng tự cập nhật: commit mới trên GitHub chưa lên website. Bật lại: dts tiep-tuc" ;;
  tiep-tuc)
    rm -f "$TAM_DUNG"; echo "Đã bật lại tự cập nhật: commit mới nhất sẽ lên website trong vài phút." ;;
  quay-lai)
    HT=$(readlink -f "$BANS/hien-tai")
    TRUOC=$(ls -1d "$BANS"/20* | sort | grep -B1 -xF "$HT" | head -1 || true)
    if [ -z "$TRUOC" ] || [ "$TRUOC" = "$HT" ]; then echo "Không còn bản nào cũ hơn $(basename "$HT")."; exit 1; fi
    ln -sfn "$TRUOC" "$BANS/hien-tai"; chown -h dts-web:dts-web "$BANS/hien-tai"
    systemctl restart dts-web; sleep 5
    echo "Đã quay lại bản $(basename "$TRUOC"). Trang chủ: mã $(ma_trang_chu)"
    echo "Bản này chạy tới khi có commit mới trên GitHub (sửa lỗi rồi đẩy lên là tự lên bản mới)." ;;
  nhat-ky)
    journalctl -u dts-web -n 50 --no-pager ;;
  nhat-ky-cap-nhat)
    tail -n 20 /srv/dts/cap-nhat.log 2>/dev/null || true
    echo "--- lần dựng gần nhất (20 dòng cuối):"; tail -n 20 /srv/dts/dung-gan-nhat.log 2>/dev/null || true ;;
  *)
    cat <<'HD'
Dùng: dts <việc>
  trang-thai        website bật hay tắt, bản nào, tự cập nhật
  chay-lai          khởi động lại website (sau khi sửa .env, khi website treo)
  tat               tắt website: người xem thấy trang tạm dừng
  bat               bật lại website
  cap-nhat          lấy mã mới nhất trên GitHub, dựng và chạy ngay
  tam-dung          tạm dừng tự cập nhật
  tiep-tuc          bật lại tự cập nhật
  quay-lai          chạy bản dựng trước bản đang chạy
  nhat-ky           50 dòng nhật ký website
  nhat-ky-cap-nhat  nhật ký tự cập nhật, lần dựng gần nhất
HD
    ;;
esac
EOF
sudo chmod 755 /usr/local/bin/dts
dts trang-thai
```

Thử một vòng: `dts tat` → mở trình duyệt thấy trang tạm dừng → `dts bat` → website như cũ.

---

## 10. Kiểm sau khi lên

Nếu đã khóa mật khẩu (mục 8.4) thì thêm `-u <tên>:<mật khẩu>` vào các lệnh `curl` gọi `https://`.

```bash
T=https://<tên-miền>
curl -sI http://<tên-miền>/ | grep -i location                         # https://<tên-miền>/
curl -sI $T/ | head -1                                                 # 200
curl -sI -H 'Accept-Encoding: br' $T/ | grep -i content-encoding       # br
curl -s -o /dev/null -w '%{http_code}\n' $T/khong-co-trang-nay         # 404
curl -s $T/en/no-such-page | grep -o '<html[^>]*lang="[^"]*"'          # lang="en"
curl -s $T/robots.txt | head -3                                        # giai đoạn 1: Disallow: /   — giai đoạn 2: Allow: /
curl -sI $T/_studio | head -1                                          # 302 (đã điền khóa Studio) hoặc 404 (chưa điền)
```

Trên trình duyệt:

1. Mở trang chủ, đổi ngôn ngữ, mở vài trang Giải pháp, Sản phẩm, Kiến thức, bấm qua lại giữa các trang (kiểm cơ sở dữ liệu nội dung chạy
   được — mục 11, "Lỗi 500 khi chuyển trang").
2. Gửi thử biểu mẫu Liên hệ → thư tới hộp nhận. Mở thư trên Gmail → "Show original": `SPF: PASS`, `DKIM: PASS` (`TRIEN-KHAI.md` mục 7).
3. Vào `/_studio`, đăng nhập GitHub, sửa một chữ, lưu → trên GitHub có commit mới → chờ 3–5 phút → website có chữ mới.
4. Vào `/quan-tri/tai-lieu`, đăng nhập, bấm **Thay file** ở một tài liệu với một file PDF nhỏ → báo "Đã thay file" → 3–5 phút sau
   trang Tài liệu có file mới (thử thêm một file 10–20 MB để kiểm giới hạn cỡ file của nginx).
5. Thử phần dự phòng: `sudo systemctl stop dts-web`, mở trang chủ → vẫn ra (nginx trả trang dựng sẵn), địa chỉ sai → 404 đúng ngôn ngữ;
   `sudo systemctl start dts-web`.
6. Khởi động lại cả máy (`sudo reboot`), đợi 1–2 phút → website tự lên lại.
7. Giai đoạn 2: quét mã QR trên tem DTS Gateway và bìa catalogue bằng điện thoại qua 4G (`TRIEN-KHAI.md` mục 8a).

---

## 11. Sự cố thường gặp và cách xử lý

| Dấu hiệu | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| **Không vào được SSH** sau mục 1.3 | khóa chưa đúng, sai quyền file `authorized_keys` | vào **console web** của nhà cung cấp, đăng nhập `quantri` bằng mật khẩu, kiểm `ls -la ~/.ssh` (thư mục 700, file 600, chủ `quantri`); tạm xóa `/etc/ssh/sshd_config.d/10-dts.conf` rồi `systemctl restart ssh` |
| `npm ci` hay `npm run build` dừng với **Killed** | hết RAM, hệ điều hành giết tiến trình | kiểm swap (`free -h`, mục 2.1); tạm dừng website khi dựng tay (`systemctl stop dts-web`); nâng RAM (mục 14) |
| Dựng báo **JavaScript heap out of memory** | Node hết bộ nhớ được cấp | đã đặt `NODE_OPTIONS=--max-old-space-size=1536`; vẫn lỗi thì tăng lên 2048 (cần swap) |
| Dựng **dừng vì ngoặc vuông / nhãn MẪU** (giai đoạn 2) | trang đã duyệt còn chỗ chờ | trên máy Windows `npm run san-sang` → điền nội dung hoặc chuyển trang đó về `nhap` → commit, đẩy lên. Website vẫn chạy bản cũ trong lúc đó |
| `No such built-in module: node:sqlite` | chạy nhầm Node của máy (của team kia), hoặc Node cũ hơn 22.13 | dịch vụ, script phải gọi `/opt/node22/bin/node` (mục 7, 9); `/opt/node22/bin/node -v` |
| **Lỗi 500 khi chuyển trang** (trang mở thẳng thì được), nhật ký có `SQLITE_CANTOPEN` / `EROFS` / `contents.sqlite` | website không ghi được `.data/content/contents.sqlite` | kiểm dòng `ReadWritePaths` (mục 7) và thư mục `.data` thuộc `dts-web` (`sudo chown -R dts-web: /srv/dts/kho/05-website/web/.data`) |
| **502 Bad Gateway** | website không chạy | `systemctl status dts-web`, `journalctl -u dts-web -n 50`. Lỗi `.env`: sửa rồi `systemctl restart dts-web` |
| certbot báo **Timeout / Connection refused** | DNS chưa trỏ đúng, cổng 80 đóng ở tường lửa ngoài, đang bật proxy Cloudflare | `getent hosts <tên-miền>` ra đúng IP; mở 80 ở trang nhà cung cấp; để DNS only (mục 8.1) |
| Trình duyệt báo **chứng chỉ không hợp lệ** cho `www` | chứng chỉ thiếu tên `www` | chạy lại certbot ở 8.3 có đủ hai `-d` |
| **Sửa bằng Studio mà website không đổi** | script cập nhật gặp lỗi | `tail -n 20 /srv/dts/cap-nhat.log`. Có `LỖI dựng`: xem `/srv/dts/dung-gan-nhat.log`; sửa xong commit mới thì tự dựng lại. `git merge --ff-only` lỗi: có người sửa file trực tiếp trên máy chủ → `sudo -u dts-web git -C /srv/dts/kho status`, bỏ sửa đó |
| Trang quản trị tài liệu báo **lỗi 413** khi tải file | nginx chặn file lớn (mặc định 1 MB) | cấu hình nginx phải có khối `location /api/quan-tri/` với `client_max_body_size 30m` (`TRIEN-KHAI.md` 5b), `sudo nginx -t && sudo systemctl reload nginx` |
| Trang quản trị tài liệu báo **Khóa GitHub sai, hết hạn…** | khóa `NUXT_QUAN_TRI_GITHUB_TOKEN` hết hạn hoặc thiếu quyền Contents | tạo khóa mới (QUAN-TRI.md), sửa `.env`, `sudo systemctl restart dts-web` |
| `/quan-tri/tai-lieu` báo **chưa bật** | chưa đặt `NUXT_QUAN_TRI_MAT_KHAU` | đặt trong `.env`, khởi động lại |
| Studio báo **redirect_uri mismatch** | callback của OAuth App khác tên miền đang chạy | sửa callback thành `https://<tên-miền>/__nuxt_studio/auth/github` |
| Studio từ chối một người | email trong `STUDIO_GITHUB_MODERATORS` có dấu cách, hoặc không phải email chính của tài khoản GitHub | sửa `.env`, `systemctl restart dts-web` |
| **`git push` trên máy Windows bị từ chối** (rejected, fetch first) | Studio vừa ghi commit lên cùng nhánh | `git pull --rebase origin master` rồi đẩy lại. Thói quen: luôn `git pull` trước khi sửa trên máy |
| Biểu mẫu báo **chưa gửi được** | thiếu biến SMTP, sai mật khẩu ứng dụng, cổng 587 bị chặn | `journalctl -u dts-web | grep "\[lien-he\]"`; `nc -vz <máy SMTP> 587` |
| Thư biểu mẫu vào **hộp thư rác** | thiếu SPF/DKIM/DMARC | `TRIEN-KHAI.md` mục 7 |
| **Đĩa đầy** | bản dựng, nhật ký, bộ đệm npm | `df -h`; `du -sh /srv/dts-ban/* /srv/dts/.npm`; `sudo journalctl --vacuum-size=200M`; `sudo -u dts-web npm cache clean --force` |
| Website **chậm bất thường** | đang dựng (mỗi lần có commit), hoặc đang dùng swap nhiều | `top` (tiến trình `node … nuxt build`); chậm 2–6 phút rồi hết là bình thường; thường xuyên thì nâng RAM |

Nhật ký cần nhớ: `journalctl -u dts-web` (website), `/srv/dts/cap-nhat.log` (tự cập nhật), `/srv/dts/dung-gan-nhat.log` (lần dựng gần
nhất), `/var/log/nginx/error.log` (nginx).

---

## 12. Điểm riêng của Ubuntu 26.04 và máy 2 GB

1. **Ubuntu 26.04 còn mới.** Phần mềm bên ngoài (NodeSource) có thể chưa hỗ trợ ngay → đã có cách 2 ở mục 3.1.
2. **`sudo` của Ubuntu 26.04 là `sudo-rs`** (viết lại bằng Rust, cùng cú pháp). File `/etc/sudoers.d/dts-web` dùng cú pháp chuẩn, chạy
   được; luôn kiểm bằng `sudo visudo -c` sau khi sửa. Nếu một lệnh `sudo` hành xử khác lạ, `sudo.ws` (bản cũ) vẫn có trong kho Ubuntu.
3. **Lệnh cơ bản (`ls`, `date`, …) là bản Rust (uutils).** Script ở mục 9 chỉ dùng tùy chọn thông dụng. Nếu `ls -1dt` hay `date` báo lỗi
   tùy chọn, báo Claude sửa script.
4. **Máy 2 GB + HDD:** mỗi lần có commit, máy dựng 2–6 phút; trong lúc đó website vẫn chạy bản cũ nhưng có thể chậm hơn. Không gộp nhiều
   lần sửa Studio thành nhiều commit liên tiếp quá nhanh — script có khóa (một lần dựng một lúc) và chỉ dựng commit mới nhất nên không bị dồn.
5. **Bật proxy Cloudflare (đám mây cam) sau này** (ẩn IP máy chủ, chống tấn công): SSL/TLS → **Full (strict)**; trong cấu hình nginx đổi
   `proxy_set_header X-Forwarded-For $remote_addr;` thành `$proxy_add_x_forwarded_for;`, thêm các dòng `set_real_ip_from <dải IP
   Cloudflare>;` + `real_ip_header CF-Connecting-IP;`; `.env` đặt `NUXT_LIEN_HE_SO_PROXY=2`. Rồi thử gửi biểu mẫu 6 lần liên tiếp: lần
   thứ 6 bị chặn là giới hạn theo IP chạy đúng. Gia hạn chứng chỉ vẫn chạy qua proxy (thử `certbot renew --dry-run`).

---

## 13. Việc hằng ngày: sửa, cập nhật, quay lại bản cũ

Bật, tắt, chạy lại, cập nhật ngay, quay lại bản trước: lệnh `dts` (mục 9.2).

### 13.1. Sửa chữ, thêm bài, dự án (không cần máy Windows)

Vào `https://<tên-miền>/_studio` → đăng nhập GitHub → sửa → lưu. Studio ghi commit lên GitHub; 3–5 phút sau website có nội dung mới.

Tài liệu tải về (PDF): vào `https://<tên-miền>/quan-tri/tai-lieu` → nhập mật khẩu → **Thay file** / **+ Thêm tài liệu**. Số trang, ngày
cập nhật tự lấy từ file; 3–5 phút sau website có tài liệu mới (QUAN-TRI.md, "Trang quản trị tài liệu").

### 13.2. Sửa giao diện, chức năng (trên máy Windows, cùng Claude)

```powershell
cd F:\DEV\DTS\website
git pull origin master          # lấy các sửa đổi Studio đã ghi
# … sửa, chạy bản thử, kiểm …
git push origin master          # 3–5 phút sau máy chủ tự dựng và chạy
```

Thay đổi lớn: chạy bộ kiểm (`npm run kiem`) trên máy Windows trước khi đẩy. Máy chủ không chạy bộ kiểm.

### 13.3. Xem đang chạy bản nào

```bash
readlink /srv/dts-ban/hien-tai                    # /srv/dts-ban/20261220-153000-8eceb9c → commit 8eceb9c
tail -n 5 /srv/dts/cap-nhat.log
```

### 13.4. Đổi `.env`

- Phần đọc lúc **chạy** (SMTP, Studio, biểu mẫu): `sudo -u dts-web nano /srv/dts/kho/05-website/web/.env` → `dts chay-lai`.
- Phần đọc lúc **dựng** (`SITE_URL`, `DTS_CHE_DO`, `STUDIO_REPO_*`): sửa `.env` → `dts cap-nhat`.

### 13.5. Chuyển từ giai đoạn 1 sang chạy thật

1. Trên máy Windows: `npm run san-sang` không còn dòng nào; các trang cần hiện đã `da-duyet`; xóa khối `::can-soat` của bài đã rà soát.
2. Nếu giai đoạn 1 dùng tên con: thêm bản ghi `A` cho `dts-tech.vn` và `www` (mục 8.1), chạy lại certbot cho hai tên đó, đổi
   `server_name`/đường dẫn chứng chỉ trong cấu hình nginx, sửa callback OAuth App.
3. `.env`: `SITE_URL=https://dts-tech.vn`, bỏ dấu `#` ở `DTS_CHE_DO=chay-that`.
4. `sudo -u dts-web /srv/dts/cap-nhat.sh --ep` → `Đã chạy bản …`. Nếu `LỖI dựng`: xem `/srv/dts/dung-gan-nhat.log` (thường là ngoặc vuông).
5. Nếu đã khóa mật khẩu: xóa hai dòng `auth_basic` (mục 8.4), `sudo nginx -t && sudo systemctl reload nginx`.
6. Kiểm mục 10, đặc biệt `robots.txt` có `Allow: /` và mã QR. Sau vài ngày ổn định: bật HSTS (dòng `Strict-Transport-Security` đang tắt
   trong cấu hình nginx).

### 13.6. Quay lại bản trước (khi bản mới chạy nhưng sai nội dung)

```bash
dts quay-lai          # lùi một bản; gọi lần nữa lùi thêm một bản
```

Đây là cách tạm. Lần có commit mới, máy chủ lại dựng bản mới nhất — nên sửa gốc trên GitHub (`git revert <commit>` trên máy Windows rồi
đẩy lên).

### 13.7. Sao lưu

Nội dung và mã nằm trên GitHub. Trên máy chủ chỉ cần giữ `.env` — chép về máy Windows sau mỗi lần sửa, cất nơi an toàn (có mật khẩu):

```bash
# trên máy chủ: chép tạm sang thư mục của quantri (file .env chỉ dts-web đọc được)
sudo install -m 600 -o quantri /srv/dts/kho/05-website/web/.env ~/dts-web.env
```

```powershell
scp dts:dts-web.env D:\sao-luu\dts-web.env     # trên máy Windows
ssh dts "rm ~/dts-web.env"                      # xóa bản tạm trên máy chủ
```

Nếu nhà cung cấp có **ảnh chụp máy chủ (snapshot)**: chụp một bản sau khi làm xong mục 10, để dựng lại nhanh khi hỏng nặng.

### 13.8. Cập nhật Node, hệ điều hành

- Node riêng của website: làm lại mục 3.1 (tải bản 22 mới nhất đè lên `/opt/node22`), rồi `dts chay-lai`. Không đụng Node của
  team kia.
- Lên Node 24 hay Ubuntu bản mới: thử trên máy Windows trước, báo Claude.

---

## 14. Khi nâng cấp máy chủ

| Nâng | Cần làm thêm |
|---|---|
| RAM lên 4 GB | không bắt buộc; có thể nâng `MemoryMax=1536M` trong dịch vụ (mục 7) và `NODE_OPTIONS` lên 2048 trong `cap-nhat.sh` |
| CPU | không cần làm gì; dựng nhanh hơn |
| HDD → SSD | không cần làm gì; `npm ci` và dựng nhanh hơn nhiều |
| Chuyển sang máy chủ khác | làm lại mục 1–9 trên máy mới, chép `.env`; hạ TTL bản ghi DNS xuống 300 giây trước một ngày, thử bằng file `hosts`, rồi đổi bản ghi `A` (`TRIEN-KHAI.md` mục 9) |
