# Đưa website DTS lên máy chủ (bước 7, soạn sẵn)

Soạn ngày 24/11/2026 trong lượt nâng cấp 1 (`bao-cao/nang-cap-1.md`). **Chưa chạy bước nào ở đây**: chưa có tên miền, chưa thuê máy chủ, kho mã chưa có trên GitHub (DEC-31, DEC-32). Khi chủ dự án có ba thứ đó, làm lần lượt từ mục 1. Chỗ ghi `<…>` là giá trị phải điền.

Cách chạy theo DAC-TA mục 3: một tiến trình Node (bản `npm run build`) chạy sau nginx. Trang công khai đã dựng sẵn trong bản dựng; chỉ trang quản trị Nuxt Studio (`/_studio`) và biểu mẫu liên hệ (`/api/lien-he`) chạy động. Cùng một cách làm chuyển nguyên được về máy chủ công ty sau này (DEC-32).

> **20/12/2026: đã thuê máy chủ ảo Ubuntu 26.04 (2 vCPU, 2 GB RAM).** Làm theo `TRIEN-KHAI-UBUNTU.md` (từng bước, sửa hai lỗi của
> mục 4 và mục 6 dưới đây); file này giữ phần giải thích và cấu hình nginx (mục 5b).
>
> **Bản thử hiện nay (25/11/2026, chủ dự án chọn):** chạy trên máy Windows của chủ dự án, ra Internet qua **Cloudflare Tunnel** tại `https://dev.dts-tech.vn`, người xem đăng nhập bằng email (Cloudflare Access). Xem mục 10 ở cuối file. Các mục 1–9 là phương án máy chủ Linux + nginx, giữ làm tham khảo.

| Mục | Nội dung |
|---|---|
| 1 | Chuẩn bị máy chủ |
| 2 | Lấy mã, điền `.env` |
| 3 | Dựng bản máy chủ Node |
| 4 | Chạy bằng systemd (khuyên dùng) hoặc pm2 |
| 5 | nginx: HTTPS, nén, `X-Forwarded-For`, 404 riêng từng ngôn ngữ |
| 6 | Cập nhật sau khi sửa nội dung bằng Studio: kéo mã → dựng → khởi động lại |
| 7 | Thư của biểu mẫu: SPF, DKIM, DMARC |
| 8 | Kiểm sau khi đưa lên |
| 9 | Chuyển về máy chủ công ty |

---

## 1. Chuẩn bị máy chủ

Đề xuất: máy chủ ảo Linux (Ubuntu 24.04 LTS hoặc Debian 12), 1–2 nhân, 2 GB RAM (lúc dựng Nuxt dùng khoảng 1–1,5 GB; thiếu thì thêm swap 2 GB), 20 GB đĩa. Cần: Node **22** (website dùng `node:sqlite` và `--env-file`, có từ Node 22; máy dựng hiện dùng 22.23), npm 10, git, nginx, certbot.

```bash
# Node 22 từ kho NodeSource (hoặc dùng nvm). Kiểm: node -v → v22.x
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx certbot python3-certbot-nginx

# Người dùng riêng chạy website, không có quyền sudo
sudo useradd --system --create-home --home-dir /srv/dts --shell /usr/sbin/nologin dts-web
# Nơi lưu trạng thái biểu mẫu (giới hạn tần suất, phiếu đã dùng) — ngoài thư mục mã để không mất khi dựng lại
sudo install -d -o dts-web -g dts-web -m 750 /var/lib/dts-web
# Các bản dựng (mỗi lần dựng một thư mục, liên kết "hien-tai" trỏ tới bản đang chạy — mục 6)
sudo install -d -o dts-web -g dts-web -m 755 /srv/dts-ban
```

Tường lửa: chỉ mở 22 (SSH), 80, 443. Cổng 3000 của Node chỉ nghe ở `127.0.0.1` (mục 4), không mở ra ngoài.

```bash
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
```

Tên miền: tạo bản ghi `A` (và `AAAA` nếu máy chủ có IPv6) cho `<tên-miền>` và `www.<tên-miền>` trỏ về IP máy chủ, trước khi xin chứng chỉ ở mục 5.

## 2. Lấy mã, điền `.env`

Kho mã là cả kho `DTS` (website nằm ở `05-website/web/`). Máy chủ chỉ cần quyền **đọc** kho: tạo một khóa SSH riêng cho máy chủ và thêm vào kho GitHub dưới dạng *Deploy key* (chỉ đọc), không dùng tài khoản cá nhân.

```bash
sudo -u dts-web ssh-keygen -t ed25519 -N '' -f /srv/dts/.ssh/id_ed25519 -C "may-chu-website-dts"
sudo cat /srv/dts/.ssh/id_ed25519.pub     # dán vào GitHub: kho → Settings → Deploy keys → Add (không tick "Allow write")
sudo -u dts-web git clone --branch <nhánh-chạy> git@github.com:<chủ-kho>/<tên-kho>.git /srv/dts/kho
cd /srv/dts/kho/05-website/web
sudo -u dts-web cp .env.example .env && sudo chmod 600 .env && sudo chown dts-web: .env
```

Điền `.env` theo `QUAN-TRI.md` (mục "Bước 2.2" cho trang quản trị, mục "Biểu mẫu liên hệ" cho thư). Thêm các dòng sau, riêng cho máy chủ thật:

```ini
SITE_URL=https://<tên-miền>
STUDIO_REPO_BRANCH=<nhánh-chạy>            # trùng nhánh vừa clone: Studio ghi vào đâu thì máy chủ kéo từ đó
HOST=127.0.0.1                             # chỉ nghe nội bộ; nginx đứng trước
PORT=3000
NUXT_LIEN_HE_TIN_PROXY=true                # chạy sau nginx (mục 5)
NUXT_LIEN_HE_SO_PROXY=1
NUXT_LIEN_HE_TEP_LUU=/var/lib/dts-web/lien-he.sqlite
NUXT_LIEN_HE_BI_MAT=<chuỗi ngẫu nhiên 64 ký tự>
```

- `NUXT_LIEN_HE_TEP_LUU`: file SQLite lưu giới hạn số lần gửi theo IP và danh sách phiếu đã dùng (nâng cấp 1, mục 4). Để trống thì là `.data/lien-he.sqlite` tính từ thư mục chạy. Đặt ngoài thư mục bản dựng để dựng lại không xóa.
- `NUXT_LIEN_HE_BI_MAT`: **nên đặt** trên máy chủ thật. Để trống thì mỗi lần khởi động máy chủ tự tạo khóa mới, nên người đang điền biểu mẫu đúng lúc khởi động lại (mỗi lần cập nhật nội dung, mục 6) sẽ bị báo "tải lại trang". Tạo khóa: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- Không đặt biến `DEBUG` trong `.env` hay môi trường dựng. Nuxt bật chế độ gỡ lỗi khi `DEBUG` khác rỗng; `nuxt.config.ts` đã đặt `debug: false` để chặn, nhưng đừng dựa vào đó (`bao-cao/nang-cap-1.md`, mục 2).

## 3. Dựng bản máy chủ Node

Dựng vào một thư mục mới cho mỗi lần (biến `DTS_THU_MUC_RA`, đã có trong `nuxt.config.ts`), không dựng đè lên bản đang chạy:

```bash
cd /srv/dts/kho/05-website/web
sudo -u dts-web npm ci                                    # đúng phiên bản trong package-lock.json
BAN=/srv/dts-ban/$(date +%Y%m%d-%H%M%S)
sudo -u dts-web env DTS_THU_MUC_RA="$BAN" npm run build   # Nuxt tự đọc .env lúc dựng (SITE_URL, STUDIO_REPO_*)
sudo -u dts-web ln -sfn "$BAN" /srv/dts-ban/hien-tai      # liên kết tới bản sẽ chạy
```

Kết quả: `$BAN/server/index.mjs` (máy chủ Node) và `$BAN/public/` (trang dựng sẵn, file nén `.gz`/`.br` sẵn, `404.html`, `en/404.html`). Dựng mất khoảng 1–2 phút. Bản dựng không cần `node_modules` khi chạy (Nitro gom sẵn).

**Chế độ chạy thật (Phase 2, bước 7).** Bản chính thức dựng với `DTS_CHE_DO=chay-that` và `SITE_URL=https://<tên miền>` (bắt buộc;
thiếu thì lệnh dừng): chỉ trang đã duyệt được dựng, robots.txt cho phép lập chỉ mục, sitemap.xml theo SITE_URL. Lệnh dựng **dừng** nếu
trang đã duyệt còn ngoặc vuông hoặc nhãn MẪU (danh sách việc: `npm run san-sang`). Luôn dựng vào thư mục mới (`DTS_THU_MUC_RA` như trên)
hoặc trên máy triển khai: lệnh bị chặn để lại thư mục ra dở dang — không chuyển liên kết `hien-tai` sang thư mục đó. Cờ
`DTS_BO_QUA_CHAN_NGOAC=1` chỉ để dựng thử nghiệm, không dùng cho bản chính thức. Bản thử (dev.dts-tech.vn) dựng không đặt `DTS_CHE_DO`
(chặn lập chỉ mục bằng robots.txt và header), nên đặt `SITE_URL=https://dev.dts-tech.vn`.

Không cần cài trình duyệt cho bộ kiểm trên máy chủ: bộ kiểm (`npm run kiem`) chạy trên máy dựng, không chạy trên máy chủ.

## 4. Chạy máy chủ Node

Chạy **một** tiến trình (không chạy chế độ cluster): giới hạn tần suất và phiếu đã dùng nằm chung một file SQLite; một tiến trình là đủ cho website giới thiệu công ty.

### 4a. systemd (khuyên dùng: có sẵn trên máy, tự chạy lại khi lỗi hay khởi động máy)

File `/etc/systemd/system/dts-web.service`:

```ini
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
ExecStart=/usr/bin/node --env-file=/srv/dts/kho/05-website/web/.env /srv/dts-ban/hien-tai/server/index.mjs
Restart=always
RestartSec=3
# Giới hạn quyền: chỉ ghi được nơi lưu trạng thái biểu mẫu và cơ sở dữ liệu nội dung (bản dựng ghi sẵn đường dẫn
# <thư mục web>/.data/content/contents.sqlite; thiếu thì lỗi 500 khi chuyển trang — sửa 20/12/2026)
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/dts-web /srv/dts/kho/05-website/web/.data
MemoryMax=768M

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now dts-web
systemctl status dts-web
curl -sI http://127.0.0.1:3000/ | head -1          # HTTP/1.1 200 OK
journalctl -u dts-web -f                            # nhật ký; lọc biểu mẫu: journalctl -u dts-web | grep "\[lien-he\]"
```

`/usr/bin/node` là đường dẫn khi cài từ NodeSource; cài bằng nvm thì thay bằng kết quả `which node`.

### 4b. pm2 (nếu quen dùng pm2)

```bash
sudo npm install -g pm2@latest
```

File `/srv/dts/kho/05-website/web/ecosystem.config.cjs` (tạo trên máy chủ, không cần đưa vào git):

```js
module.exports = {
  apps: [{
    name: 'dts-web',
    cwd: '/srv/dts/kho/05-website/web',
    script: '/srv/dts-ban/hien-tai/server/index.mjs',
    node_args: '--env-file=/srv/dts/kho/05-website/web/.env',
    exec_mode: 'fork',          // một tiến trình (không dùng cluster, xem đầu mục 4)
    instances: 1,
    max_memory_restart: '768M',
    env: { NODE_ENV: 'production' },
  }],
}
```

```bash
sudo -u dts-web pm2 start /srv/dts/kho/05-website/web/ecosystem.config.cjs
sudo -u dts-web pm2 save
sudo env PATH=$PATH pm2 startup systemd -u dts-web --hp /srv/dts   # in ra một lệnh: chạy lệnh đó để pm2 tự lên khi khởi động máy
sudo -u dts-web pm2 logs dts-web
```

Với pm2, thay `systemctl restart dts-web` ở mục 6 bằng `sudo -u dts-web pm2 restart dts-web`. pm2 đọc lại `script` qua liên kết `hien-tai` mỗi lần khởi động lại.

## 5. nginx

### 5a. Chứng chỉ HTTPS (Let's Encrypt)

Đặt file cấu hình ở 5b với khối `listen 80` trước (tạm bỏ khối 443), `sudo nginx -t && sudo systemctl reload nginx`, rồi:

```bash
sudo certbot certonly --nginx -d <tên-miền> -d www.<tên-miền> -m <email-quản-trị> --agree-tos --no-eff-email
sudo systemctl list-timers | grep certbot      # certbot tự gia hạn (timer có sẵn khi cài từ apt)
sudo certbot renew --dry-run
```

Sau đó bật lại khối 443 ở 5b.

### 5b. File `/etc/nginx/sites-available/dts-web`

```nginx
# Trang lỗi 404 theo ngôn ngữ, dùng khi nginx tự trả 404 hoặc khi Node không chạy (mục "Node không trả lời" bên dưới)
map $uri $dts_trang_404 {
    ~^/en(/|$)  /en/404.html;
    default     /404.html;
}

upstream dts_node {
    server 127.0.0.1:3000;
    keepalive 16;
}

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
    server_name www.<tên-miền>;
    ssl_certificate     /etc/letsencrypt/live/<tên-miền>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<tên-miền>/privkey.pem;
    return 301 https://<tên-miền>$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name <tên-miền>;

    ssl_certificate     /etc/letsencrypt/live/<tên-miền>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<tên-miền>/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;      # tạo bởi certbot: TLS 1.2/1.3, bộ mã an toàn
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Bật HSTS sau khi đã chạy HTTPS ổn định vài ngày (khó gỡ khi đã bật):
    # add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;

    # Thư mục trang dựng sẵn của bản đang chạy (để nginx trả 404 theo ngôn ngữ khi Node không trả lời)
    root /srv/dts-ban/hien-tai/public;

    # --- Nén ---
    # Trang dựng sẵn và JS/CSS: máy chủ Node đã tự trả file .br/.gz dựng sẵn theo Accept-Encoding
    # (nitro.compressPublicAssets, bộ kiểm "Trang quản trị Nuxt Studio" kiểm header). nginx nén thêm phần sinh động
    # (trang 404 do Node vẽ, JSON của /api, giao diện /_studio). Không nén lại cái đã nén: nginx bỏ qua phản hồi đã có
    # Content-Encoding.
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 5;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml application/xml text/xml;

    # --- Chuyển tới Node ---
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    # Ghi đè X-Forwarded-For bằng IP thật nginx thấy (không nối header do người gửi tự đặt). Website lấy IP người gửi
    # ở cuối header (NUXT_LIEN_HE_TIN_PROXY=true, NUXT_LIEN_HE_SO_PROXY=1) để giới hạn số lần gửi biểu mẫu.
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;

    location / {
        proxy_pass http://dts_node;
        # Node không trả lời (đang khởi động lại ở mục 6, hay lỗi): nginx tự trả trang dựng sẵn từ đĩa
        error_page 502 504 = @node_khong_tra_loi;
    }

    # File JS/CSS có mã băm trong tên: không bao giờ đổi nội dung, cho trình duyệt giữ lâu
    location /_nuxt/ {
        proxy_pass http://dts_node;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        error_page 502 504 = @node_khong_tra_loi;
    }

    # Biểu mẫu liên hệ: chặn thân lớn sớm (website tự chặn > 32 KB với mã 413). Không có đường dự phòng: Node không
    # trả lời thì biểu mẫu báo "chưa gửi được" (không giả vờ đã gửi).
    location = /api/lien-he {
        client_max_body_size 64k;
        proxy_pass http://dts_node;
    }

    # Trang quản trị tài liệu (QUAN-TRI.md): tải PDF tới 25 MB. Mặc định nginx chỉ nhận 1 MB.
    location /api/quan-tri/ {
        client_max_body_size 30m;
        proxy_read_timeout 120s;
        proxy_pass http://dts_node;
    }

    # Dự phòng khi Node không trả lời: trang có thật thì trả file dựng sẵn (mã 200), không có thì 404 đúng ngôn ngữ.
    # Phần động (/_studio, /api) không có file nên ra 404 trong lúc đó.
    location @node_khong_tra_loi {
        gzip_static on;                       # dùng file .gz dựng sẵn cạnh file gốc
        try_files $uri $uri/index.html =404;
    }

    # Hai trang 404 dựng sẵn (404.html, en/404.html — móc 'close' trong nuxt.config.ts chép từ trang "không tìm thấy"),
    # chỉ dùng nội bộ cho error_page; trả thẳng từ đĩa, không qua Node.
    location = /404.html    { internal; }
    location = /en/404.html { internal; }

    # Lỗi 404 do chính nginx trả (dự phòng ở trên, địa chỉ hỏng...): trang dựng sẵn đúng ngôn ngữ, giữ mã 404.
    # recursive_error_pages: để 404 sinh ra bên trong @node_khong_tra_loi (đã là một error_page) vẫn được thay trang.
    recursive_error_pages on;
    error_page 404 $dts_trang_404;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/dts-web /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

**404 riêng từng ngôn ngữ.** Địa chỉ không có trang đi tới Node; Node trả mã 404 với trang "không tìm thấy" đúng ngôn ngữ của địa chỉ (`/en/...` tiếng Anh, còn lại tiếng Việt) — xem kết quả thử trên bản máy chủ ở máy dựng trong `bao-cao/nang-cap-1.md`, mục 5. Khối `map` chỉ dùng khi chính nginx trả 404 (lúc Node không trả lời); khi đó khách vẫn thấy trang dựng sẵn đúng ngôn ngữ.

**Cấu hình nginx này chưa chạy thử** (máy dựng là Windows, không có nginx). Lần đầu đặt lên, chạy `sudo nginx -t`, rồi các lệnh ở mục 8, và thử dừng Node (`sudo systemctl stop dts-web`) để xem phần dự phòng: `/` và `/en/about` vẫn ra trang, `/khong-co` ra 404 tiếng Việt, `/en/khong-co` ra 404 tiếng Anh. Nếu sau này chuyển sang cho nginx tự trả file dựng sẵn (không qua Node), dùng chính khối `map` đó với `error_page 404 $dts_trang_404;` và `try_files $uri $uri/index.html =404;` — cùng cách máy chủ tĩnh của bộ kiểm (`kiem/may-chu-tinh.mjs`) đang làm.

**Cloudflare hay một proxy nữa đứng trước nginx:** đổi `proxy_set_header X-Forwarded-For $remote_addr;` thành `$proxy_add_x_forwarded_for`, đặt `NUXT_LIEN_HE_SO_PROXY=2` và cấu hình `set_real_ip_from` cho dải IP của proxy đó (xem `QUAN-TRI.md`, mục "Chạy sau nginx").

## 6. Cập nhật website sau khi sửa nội dung bằng Studio

Studio ghi commit lên GitHub (nhánh `STUDIO_REPO_BRANCH`); website thật chỉ đổi sau khi máy chủ kéo mã, dựng lại, khởi động lại (`QUAN-TRI.md`, Cách 2). Quy trình, cũng dùng cho mọi lần cập nhật mã:

1. Kéo mã mới (chỉ tiến nhanh, không gộp).
2. Cài gói nếu `package-lock.json` đổi.
3. Dựng vào thư mục mới. Dựng lỗi thì dừng: bản đang chạy không bị đụng tới.
4. Trỏ liên kết `hien-tai` sang bản mới, khởi động lại Node (mất khoảng 1–2 giây; nginx trả trang 404 dựng sẵn trong lúc đó — mục 5).
5. Thử trang chủ; lỗi thì trỏ lại bản cũ.
6. Giữ 5 bản gần nhất, xóa bản cũ hơn.

Script `/srv/dts/cap-nhat.sh` (chủ sở hữu `dts-web`, quyền 750):

```bash
#!/usr/bin/env bash
# Cập nhật website DTS: kéo mã → dựng → khởi động lại. Chạy bằng người dùng dts-web.
set -euo pipefail
KHO=/srv/dts/kho
WEB=$KHO/05-website/web
NHANH=<nhánh-chạy>
exec 9>/srv/dts/cap-nhat.khoa; flock -n 9 || { echo "Đang có một lần cập nhật khác"; exit 0; }

cd "$KHO"
git fetch --quiet origin "$NHANH"
if [ "$(git rev-parse HEAD)" = "$(git rev-parse "origin/$NHANH")" ] && [ "${1:-}" != "--ep" ]; then
  echo "Không có gì mới"; exit 0
fi
git merge --ff-only "origin/$NHANH"
MA=$(git rev-parse --short HEAD)

cd "$WEB"
if ! git diff --quiet HEAD@{1} HEAD -- package-lock.json 2>/dev/null; then npm ci; fi
BAN=/srv/dts-ban/$(date +%Y%m%d-%H%M%S)-$MA
env -u DEBUG DTS_THU_MUC_RA="$BAN" npm run build
test -f "$BAN/server/index.mjs" && test -f "$BAN/public/index.html" && test -f "$BAN/public/en/404.html"

CU=$(readlink -f /srv/dts-ban/hien-tai || true)
ln -sfn "$BAN" /srv/dts-ban/hien-tai
sudo /usr/bin/systemctl restart dts-web        # hoặc: pm2 restart dts-web
sleep 3
if ! curl -fsS -o /dev/null http://127.0.0.1:3000/ || ! curl -fsS -o /dev/null http://127.0.0.1:3000/en; then
  echo "Bản mới không chạy, trỏ lại bản cũ $CU"
  [ -n "$CU" ] && ln -sfn "$CU" /srv/dts-ban/hien-tai && sudo /usr/bin/systemctl restart dts-web
  exit 1
fi
echo "Đã chạy bản $MA ($BAN)"
ls -1dt /srv/dts-ban/20* | tail -n +6 | xargs -r rm -rf
```

Cho `dts-web` khởi động lại đúng một dịch vụ mà không cần mật khẩu (`sudo visudo -f /etc/sudoers.d/dts-web`):

```
dts-web ALL=(root) NOPASSWD: /usr/bin/systemctl restart dts-web
```

Chạy tay: `sudo -u dts-web /srv/dts/cap-nhat.sh` (thêm `--ep` để dựng lại dù không có commit mới, ví dụ sau khi đổi `.env` phần đọc lúc dựng).

Tự động, chọn một trong hai:

- **Định kỳ (đơn giản, khuyên dùng lúc đầu):** kiểm mỗi 5 phút; không có commit mới thì không làm gì. `sudo -u dts-web crontab -e`, thêm:
  ```
  */5 * * * * /srv/dts/cap-nhat.sh >> /srv/dts/cap-nhat.log 2>&1
  ```
  Người sửa bằng Studio chờ tối đa khoảng 5 phút + 2 phút dựng thì thấy nội dung mới trên website.
- **Ngay khi có commit (webhook GitHub):** cần thêm một chỗ nhận webhook có kiểm chữ ký (ví dụ gói `webhook` của Debian/Ubuntu với `trigger-rule` kiểm `X-Hub-Signature-256`), gọi cùng script trên. Làm sau, khi cách định kỳ thấy chậm.

Lưu ý: chỉ đổi `.env` phần đọc lúc chạy (SMTP, khóa Studio, giới hạn biểu mẫu) thì chỉ cần `sudo systemctl restart dts-web`, không cần dựng lại. Đổi `SITE_URL` hay `STUDIO_REPO_*` thì phải dựng lại (`cap-nhat.sh --ep`).

## 7. Thư của biểu mẫu: SPF, DKIM, DMARC

Biểu mẫu gửi thư qua SMTP của dịch vụ email công ty (`QUAN-TRI.md`, mục "Biểu mẫu liên hệ"), với địa chỉ gửi `NUXT_LIEN_HE_GUI_TU` thuộc tên miền công ty (ví dụ `website@<tên-miền>`). Để thư không vào hộp thư rác (Gmail, Outlook từ 2024 đòi SPF hoặc DKIM, và DMARC với người gửi nhiều), tên miền cần ba bản ghi DNS. Giá trị đúng lấy ở trang quản trị của dịch vụ email; dưới đây là mẫu:

| Bản ghi | Tên | Loại | Giá trị mẫu |
|---|---|---|---|
| SPF | `@` (chính tên miền) | TXT | Google Workspace: `v=spf1 include:_spf.google.com ~all`. Microsoft 365: `v=spf1 include:spf.protection.outlook.com ~all`. Dịch vụ khác: theo hướng dẫn của dịch vụ |
| DKIM | `<selector>._domainkey` (Google: `google._domainkey`; Microsoft 365: `selector1._domainkey`, `selector2._domainkey`) | TXT (Google) hoặc CNAME (Microsoft 365) | khóa công khai do dịch vụ tạo: Google Admin → Apps → Gmail → Authenticate email → Generate new record; Microsoft 365 Defender → Email authentication → DKIM |
| DMARC | `_dmarc` | TXT | lúc đầu chỉ theo dõi: `v=DMARC1; p=none; rua=mailto:<hộp-thư-nhận-báo-cáo>`; sau 2–4 tuần thấy SPF/DKIM đạt thì nâng lên `p=quarantine` |

Ghi nhớ:

- Mỗi tên miền chỉ có **một** bản ghi SPF; dùng thêm dịch vụ gửi thư khác thì gộp `include:` vào cùng bản ghi.
- Máy chủ website **không tự gửi thư trực tiếp** ra Internet (chỉ gửi qua SMTP của dịch vụ email có đăng nhập), nên không cần thêm IP máy chủ vào SPF, không cần mở cổng 25. Nhiều nhà cho thuê máy chủ chặn cổng 25 ra ngoài; cổng 587 (hay 465) tới dịch vụ email thường mở — thử bằng `nc -vz smtp.gmail.com 587` trên máy chủ.
- DKIM phải bật ký ở phía dịch vụ email (bước "Start authentication" của Google, "Enable" của Microsoft 365) sau khi bản ghi DNS đã có hiệu lực.
- Kiểm: gửi một yêu cầu thử từ `/lien-he` tới một hộp Gmail, mở thư → "Show original": `SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`. Hoặc dùng mail-tester.com (gửi tới địa chỉ nó cho bằng cách đặt tạm `NUXT_LIEN_HE_GUI_DEN`).

## 8. Kiểm sau khi đưa lên

Trên máy chủ (hoặc từ máy bất kỳ):

```bash
curl -sI https://<tên-miền>/ | head -1                                  # 200
curl -sI http://<tên-miền>/ | grep -i location                           # chuyển sang https
curl -sI -H 'Accept-Encoding: br' https://<tên-miền>/ | grep -i content-encoding     # br
curl -s -o /dev/null -w '%{http_code}\n' https://<tên-miền>/khong-co-trang-nay       # 404, trang tiếng Việt
curl -s https://<tên-miền>/en/no-such-page | grep -o '<html[^>]*lang="[^"]*"'        # lang="en"
curl -sI https://<tên-miền>/_studio | head -1                            # 302 sang GitHub (đã điền khóa Studio)
```

### 8a. Trước khi giao tem thiết bị hoặc gửi catalogue cho khách (19/12/2026, CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 15, 17)

Mã QR đã in lên tem DTS Gateway (`HTTPS://DTS-TECH.VN/D/<số sê-ri>`) và bìa sau catalogue (`HTTPS://DTS-TECH.VN`) không sửa được. Trước khi
phát ra ngoài, cả hai phải mở được trên điện thoại:

- Website chạy thật ở **`dts-tech.vn`** (không chỉ `dev.dts-tech.vn`), `SITE_URL=https://dts-tech.vn`. Địa chỉ chính là tên miền không
  `www` (khớp mã QR); cấu hình nginx ở 5b đã chuyển `www.dts-tech.vn` và `http://` về `https://dts-tech.vn` bằng 301. Chứng chỉ phải có
  cả hai tên (lệnh certbot ở 5a). Dùng Cloudflare thì bật "Always Use HTTPS" và đặt quy tắc chuyển
  `www` về tên miền gốc.
- Trang sản phẩm DTS Gateway tiếng Việt đã duyệt (bản chạy thật có `/san-pham/dts-gateway`), vì `/D/<số sê-ri>` chuyển hướng tới đó.
- Kiểm:

```bash
curl -sI http://dts-tech.vn/ | grep -i location                              # https://dts-tech.vn/
curl -sI https://www.dts-tech.vn/ | grep -i location                         # https://dts-tech.vn/
curl -sI https://dts-tech.vn/D/DTS-GW1-2612001 | grep -iE '^HTTP|location'   # 302, /san-pham/dts-gateway?sn=DTS-GW1-2612001
curl -s -o /dev/null -w '%{http_code}\n' https://dts-tech.vn/D/sai-dang       # 404
curl -s -o /dev/null -w '%{http_code}\n' https://dts-tech.vn/san-pham/dts-gateway   # 200
```

Rồi quét thật bằng điện thoại qua 4G (tắt Wi-Fi) cả hai mã: mã trên tem (`04-mau-tai-lieu/decal-gateway/`) và mã bìa sau catalogue
(`04-mau-tai-lieu/catalogue/bia-5/qr/`). Trang chủ, trang DTS Gateway phải mở nhanh, không lỗi bố cục.

Trên trình duyệt: mở vài trang hai ngôn ngữ, đổi ngôn ngữ, gửi thử biểu mẫu (mục 7), đăng nhập `/_studio`, sửa một chữ, chờ cập nhật (mục 6), thấy chữ mới trên website. Chạy Lighthouse trên địa chỉ thật (máy dựng đo trên máy cục bộ: 91–100 điểm, `bao-cao/buoc-6.md`).

Sao lưu: nội dung nằm trong git (GitHub); trên máy chủ chỉ cần giữ `.env` (ngoài git) và tùy chọn `/var/lib/dts-web/` (chỉ là giới hạn tần suất và phiếu tạm, mất cũng không sao).

## 9. Chuyển về máy chủ công ty (DEC-32)

Làm lại mục 1–5 trên máy chủ công ty (cùng lệnh), chép `.env`, thử bằng cách sửa file `hosts` trên một máy trỏ tên miền về IP mới, rồi đổi bản ghi `A`/`AAAA`. Hạ TTL của bản ghi xuống 300 giây trước một ngày để đổi nhanh. Chứng chỉ: chạy lại `certbot` trên máy mới sau khi tên miền đã trỏ về. Bản ghi SPF/DKIM/DMARC không đổi (thư vẫn gửi qua dịch vụ email công ty).

## 10. Phương án Windows + Cloudflare Tunnel (bản thử dev.dts-tech.vn; dùng được cho bản chính thức)

Chủ dự án chọn ngày 25/11/2026: không có máy chủ Linux; DNS của `dts-tech.vn` chuyển sang Cloudflare (tên miền vẫn đăng ký ở Mắt Bão); website chạy trên máy Windows; `cloudflared` mở đường hầm ra Cloudflare (không mở cổng modem, không cần IP tĩnh, HTTPS do Cloudflare lo); Cloudflare Access cho đăng nhập bằng mã gửi qua email, chỉ email trong danh sách được vào.

**Bản thử (máy cá nhân, bật / tắt tay):**
- Một lần: chuyển DNS sang Cloudflare (đối chiếu đủ bản ghi cũ, bản ghi `server.` của team khác để "DNS only"; tắt DNSSEC ở Mắt Bão trước khi đổi nameserver); `winget install --id Cloudflare.cloudflared`; Zero Trust → Networks → Tunnels → tạo tunnel `dts-dev`, Public hostname `dev.dts-tech.vn` → `http://localhost:3000`; dán token vào `05-website/web/.tunnel-token` (đã chặn khỏi git); Zero Trust → Access → Applications → Self-hosted `dev.dts-tech.vn`, policy Allow theo danh sách email, đăng nhập One-time PIN.
- Mỗi lần cho xem: bấm đúp `05-website/web/dev-bat.cmd` (dựng bản mới nhất với `SITE_URL=https://dev.dts-tech.vn`, chạy website ở `127.0.0.1:3000`, mở đường hầm). Đóng cửa sổ là tắt. Máy không được ngủ trong lúc cho xem.

**Khi lên bản chính thức trên máy chủ Windows của công ty** (cùng cách, đổi máy và cho chạy liên tục):
1. Máy chạy liên tục: Windows 10/11 Pro hoặc Windows Server, Node 22, có UPS và mạng ổn định; tắt chế độ ngủ; lên lịch cập nhật Windows ngoài giờ.
2. Website chạy như dịch vụ tự khởi động cùng máy, tự chạy lại khi lỗi (pm2 + `pm2-installer`, hoặc NSSM bọc `node --env-file=.env .output/server/index.mjs`), `HOST=127.0.0.1`.
3. Đường hầm chạy như dịch vụ: `cloudflared service install <token>` (tunnel riêng cho bản chính thức), Public hostname `dts-tech.vn` và `www.dts-tech.vn` → `http://localhost:3000`; bỏ Access (website công khai), có thể giữ Access riêng cho `/_studio`.
4. Cập nhật sau khi sửa bằng Studio: kho GitHub; Task Scheduler chạy định kỳ một script PowerShell tương đương `cap-nhat.sh` ở mục 6 (git pull → `npm ci` nếu đổi → dựng vào thư mục mới → đổi thư mục chạy → khởi động lại dịch vụ → thử trang chủ, lỗi thì quay lại bản cũ).
5. Thư của biểu mẫu: như mục 7 (SPF/DKIM/DMARC thêm ở DNS trên Cloudflare). Sau Cloudflare: `NUXT_LIEN_HE_TIN_PROXY=true`, Cloudflare gửi IP người xem trong `X-Forwarded-For` và `CF-Connecting-IP`; website đọc `X-Forwarded-For` — kiểm lại giới hạn tần suất của biểu mẫu chạy đúng IP khi lên chính thức (nếu không, đổi sang đọc `CF-Connecting-IP`).
