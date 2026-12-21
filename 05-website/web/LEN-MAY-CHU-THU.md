# Đưa bản thử website DTS lên máy chủ dùng chung — bản ngắn

Soạn 21/12/2026. Dùng file này cho lần đưa bản thử lên máy chủ đang chạy ứng dụng của team khác. Các bước 0–2 của
`TRIEN-KHAI-UBUNTU.md` (SSH, tường lửa, swap, múi giờ) đã làm xong nên không nhắc lại ở đây. `TRIEN-KHAI-UBUNTU.md` vẫn giữ làm tài liệu
đầy đủ cho giai đoạn chạy thật.

Cách làm: mở SSH vào máy chủ, **chép từng khung lệnh, dán, Enter**, so kết quả với dòng "Đúng khi". Khác thì dừng, gửi kết quả cho Claude.
Chỗ viết `<…>` là giá trị phải tự điền.

## Không đụng gì của team kia

| Website DTS chỉ dùng | Không đụng |
|---|---|
| người dùng riêng `dts-website`; thư mục `/srv/dts-website`, `/srv/dts-website/releases`, `/var/lib/dts-website`, `/var/www/dts-website-acme` | thư mục, người dùng của team kia |
| cổng nội bộ `3100`, chỉ nghe trong máy (`127.0.0.1`) | cổng của team kia; tường lửa giữ nguyên |
| Node, nginx đang có trên máy, **không cài lại, không nâng cấp** | không `apt upgrade`, không cài Node khác |
| một file nginx riêng `dts-website`, chỉ nhận tên miền của DTS | không sửa, không xóa `default` hay file nginx của team kia |
| nạp lại nginx bằng `reload` sau khi `nginx -t` báo đúng | không `restart` nginx; cấu hình lỗi thì không nạp gì |
| chứng chỉ HTTPS riêng cho tên miền DTS | không sửa chứng chỉ của team kia |
| giới hạn bộ nhớ: website tối đa 768 MB, lúc dựng tối đa 1,8 GB và nhường CPU | dựng có quá tải thì chỉ việc dựng bị dừng, ứng dụng kia không bị ảnh hưởng |

Website **không tự cập nhật**: chỉ dựng bản mới khi bạn gõ `dts update`. Việc dựng tốn bộ nhớ, nên để bạn chọn lúc máy rảnh.

Muốn gỡ hẳn website DTS khỏi máy: bước 9, máy trở lại như trước.

---

## Bước 0. Chuẩn bị (trên máy Windows và Cloudflare)

**a) Đẩy mã lên GitHub** (PowerShell trên máy Windows):

```powershell
git -C F:\DEV\DTS\website push origin master
```

**b) Chọn tên miền cho bản thử**, ví dụ `beta.dts-tech.vn` (không dùng `dts-tech.vn` khi đang có website cũ, không dùng `dev.dts-tech.vn`).

**c) Trỏ tên miền về máy chủ:** Cloudflare → `dts-tech.vn` → DNS → Add record:

| Type | Name | IPv4 address | Proxy status |
|---|---|---|---|
| A | `beta` | `<IP máy chủ>` | **DNS only** (đám mây xám) |

---

## Bước 1. Xem máy chủ (chỉ xem, không đổi gì)

```bash
sudo ss -ltnp | grep -E ':(80|443|3100) '
node -v; npm -v; nginx -v
grep -n 'sites-enabled' /etc/nginx/nginx.conf
free -h; df -h /
```

Đúng khi:

- Dòng `:80` và `:443` có chữ `nginx`; **không có** dòng `:3100`.
- Lệnh `grep` in một dòng `include /etc/nginx/sites-enabled/*;`.
- `node -v` ra `v22.` với số sau từ 13 trở lên (máy hiện có `v22.24.0`); `npm -v` ra số.
- `free -h`: cột `available` của dòng `Mem` cộng cột `free` của dòng `Swap` từ 2 GB trở lên.
- `df -h /`: cột `Avail` từ 5 GB trở lên.

Có dòng `:3100`, cổng 80/443 không phải nginx, hay thiếu bộ nhớ: dừng, gửi kết quả cho Claude.

---

## Bước 2. Cài phần còn thiếu (không nâng cấp gì đang có)

```bash
sudo apt install --no-upgrade -y git certbot curl
```

`--no-upgrade`: gói nào đã có thì giữ nguyên bản đang chạy, chỉ cài gói chưa có.

Đúng khi: không có dòng `E:`.

---

## Bước 3. Người dùng riêng, lấy mã

**a) Tạo người dùng và thư mục:**

```bash
sudo useradd --system --create-home --home-dir /srv/dts-website --shell /usr/sbin/nologin dts-website
sudo chmod 755 /srv/dts-website            # nginx cần đọc trang dựng sẵn trong releases/
sudo install -d -o dts-website -g dts-website -m 755 /srv/dts-website/releases
sudo install -d -o dts-website -g dts-website -m 750 /var/lib/dts-website
sudo install -d -o dts-website -g dts-website -m 700 /srv/dts-website/.ssh
```

**b) Tạo khóa để máy chủ đọc kho GitHub:**

```bash
sudo -u dts-website -H ssh-keygen -t ed25519 -N '' -f /srv/dts-website/.ssh/id_ed25519 -C dts-website-server
sudo cat /srv/dts-website/.ssh/id_ed25519.pub
```

Chép dòng `ssh-ed25519 …` vừa in. Trên GitHub: kho `tuyenlv91/dtswebsite` → Settings → Deploy keys → Add deploy key → Title
`dts-website-server`, Key: dán dòng đó, **không** tick "Allow write access" → Add key.

**c) Lấy mã:**

```bash
sudo -u dts-website -H ssh -o StrictHostKeyChecking=accept-new -T git@github.com
sudo -u dts-website -H git clone --branch master git@github.com:tuyenlv91/dtswebsite.git /srv/dts-website/repo
sudo -u dts-website mkdir -p /srv/dts-website/repo/05-website/web/.data
sudo -u dts-website git -C /srv/dts-website/repo log -1 --oneline
```

Đúng khi: lệnh đầu in `Hi tuyenlv91/dtswebsite! You've successfully authenticated`; lệnh cuối in đúng commit mới nhất đã đẩy ở bước 0.

---

## Bước 4. File cấu hình `.env`

Thay `beta.dts-tech.vn` ở dòng đầu bằng tên miền đã chọn, rồi dán cả khung. Hai khóa bí mật được tạo ngẫu nhiên tự động.

```bash
TEN=beta.dts-tech.vn
B1=$(openssl rand -hex 32); B2=$(openssl rand -hex 32)
sudo -u dts-website tee /srv/dts-website/repo/05-website/web/.env >/dev/null <<EOF
SITE_URL=https://$TEN
STUDIO_REPO_OWNER=tuyenlv91
STUDIO_REPO_NAME=dtswebsite
STUDIO_REPO_BRANCH=master
HOST=127.0.0.1
PORT=3100
NUXT_LIEN_HE_TIN_PROXY=true
NUXT_LIEN_HE_SO_PROXY=1
NUXT_LIEN_HE_TEP_LUU=/var/lib/dts-website/lien-he.sqlite
NUXT_LIEN_HE_BI_MAT=$B1
NUXT_STUDIO_AUTH_SESSION_SECRET=$B2
NUXT_QUAN_TRI_MAT_KHAU=<mat-khau-trang-quan-tri>
EOF
sudo chmod 600 /srv/dts-website/repo/05-website/web/.env
sudo -u dts-website -H nano /srv/dts-website/repo/05-website/web/.env
```

Trong `nano`: sửa `<mat-khau-trang-quan-tri>` thành mật khẩu dài, khó đoán (dùng để vào `/quan-tri/tai-lieu`). Lưu: Ctrl+O, Enter;
thoát: Ctrl+X.

Thư của biểu mẫu liên hệ (`NUXT_LIEN_HE_SMTP_…`) và khóa GitHub của trang quản trị chưa cần cho bản thử; thêm sau theo `QUAN-TRI.md`
rồi gõ `dts restart`.

---

## Bước 5. Dịch vụ website và lệnh `dts`

**a) Dịch vụ** (website tự chạy khi khởi động máy, tự chạy lại khi lỗi; tối đa 768 MB bộ nhớ, chỉ ghi được vào thư mục của mình):

```bash
sudo tee /etc/systemd/system/dts-website.service >/dev/null <<'EOF'
[Unit]
Description=Website DTS
After=network-online.target
Wants=network-online.target

[Service]
User=dts-website
Group=dts-website
WorkingDirectory=/srv/dts-website/repo/05-website/web
Environment=NODE_ENV=production
ExecStart=/usr/bin/node --env-file=/srv/dts-website/repo/05-website/web/.env /srv/dts-website/releases/current/server/index.mjs
Restart=always
RestartSec=3
MemoryMax=768M
CPUWeight=50
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/dts-website /srv/dts-website/repo/05-website/web/.data

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable dts-website
```

**b) Lệnh `dts`** (dán nguyên khung, dài nhưng chỉ dán một lần):

```bash
sudo tee /usr/local/bin/dts >/dev/null <<'EOF'
#!/usr/bin/env bash
# Quản lý website DTS (LEN-MAY-CHU-THU.md). Gõ "dts" để xem danh sách lệnh.
set -euo pipefail
[ "$(id -u)" = 0 ] || exec sudo "$0" "$@"
CONG=3100
NHANH=master
KHO=/srv/dts-website/repo
WEB=$KHO/05-website/web
BANS=/srv/dts-website/releases
NG=/etc/nginx/sites
NHAT_KY_DUNG=/srv/dts-website/build.log
cd /srv/dts-website

la_dts() { runuser -u dts-website -- env HOME=/srv/dts-website "$@"; }
ma_trang_chu() { curl -s -o /dev/null -m 10 -w '%{http_code}' "http://127.0.0.1:$CONG/" || true; }
cho_chay() { for _ in $(seq 20); do [ "$(ma_trang_chu)" = 200 ] && return 0; sleep 2; done; return 1; }

# Trỏ sites-enabled/dts-website tới cấu hình $1 (dts-website hoặc dts-website-off). Cấu hình lỗi: trả lại như cũ, không nạp gì.
doi_nginx() {
  local cu; cu=$(readlink "$NG-enabled/dts-website" || true)
  ln -sfn "$NG-available/$1" "$NG-enabled/dts-website"
  if nginx -t 2>/dev/null; then
    systemctl reload nginx
  else
    if [ -n "$cu" ]; then ln -sfn "$cu" "$NG-enabled/dts-website"; else rm -f "$NG-enabled/dts-website"; fi
    echo "Cấu hình nginx lỗi, đã trả lại như cũ:"; nginx -t || true; exit 1
  fi
}

case "${1:-}" in
  update)
    TRUOC=$(la_dts git -C "$KHO" rev-parse HEAD)
    la_dts git -C "$KHO" fetch --quiet origin "$NHANH"
    la_dts git -C "$KHO" merge --ff-only --quiet "origin/$NHANH"
    MA=$(la_dts git -C "$KHO" rev-parse --short HEAD)
    BAN=$BANS/$(date +%Y%m%d-%H%M%S)-$MA
    CAI=0
    if [ ! -d "$WEB/node_modules" ] || ! la_dts git -C "$KHO" diff --quiet "$TRUOC" HEAD -- 05-website/web/package-lock.json; then CAI=1; fi
    echo "Đang dựng bản $MA (5–15 phút; xem tiến độ ở cửa sổ khác: tail -f $NHAT_KY_DUNG)..."
    # Dựng trong vùng giới hạn: tối đa 1,8 GB bộ nhớ, nhường CPU và đĩa cho ứng dụng khác
    if ! systemd-run --quiet --scope -p MemoryMax=1800M -p CPUWeight=20 -p IOWeight=20 \
         runuser -u dts-website -- env HOME=/srv/dts-website CAI=$CAI BAN="$BAN" bash -c '
           cd /srv/dts-website/repo/05-website/web
           [ "$CAI" = 1 ] && { npm ci --no-audit --no-fund || exit 1; }
           env -u DEBUG NODE_OPTIONS=--max-old-space-size=1536 DTS_THU_MUC_RA="$BAN" nice -n 10 npm run build' >"$NHAT_KY_DUNG" 2>&1 \
       || [ ! -f "$BAN/server/index.mjs" ]; then
      rm -rf "$BAN"; echo "LỖI dựng: website vẫn chạy bản cũ. Xem: tail -n 40 $NHAT_KY_DUNG"; exit 1
    fi
    CU=$(readlink -f "$BANS/current" 2>/dev/null || true)
    ln -sfn "$BAN" "$BANS/current"
    systemctl restart dts-website
    if ! cho_chay; then
      echo "LỖI: bản $MA không chạy được."
      if [ -n "$CU" ] && [ -d "$CU" ]; then
        ln -sfn "$CU" "$BANS/current"; systemctl restart dts-website; echo "Đã quay lại bản cũ $(basename "$CU")."
      fi
      exit 1
    fi
    # Giữ bản đang chạy và 2 bản trước, xóa bản cũ hơn
    HT=$(readlink -f "$BANS/current")
    ls -1dt "$BANS"/20* | grep -vxF "$HT" | tail -n +3 | xargs -r rm -rf || true
    echo "Đã chạy bản $MA." ;;
  restart)
    systemctl restart dts-website
    if cho_chay; then echo "Đã khởi động lại, website chạy bình thường."; else echo "Website chưa trả lời. Xem: dts logs"; fi ;;
  stop)
    doi_nginx dts-website-off
    systemctl disable --now dts-website
    echo "Đã TẮT website DTS: người xem thấy trang tạm dừng. Bật lại: dts start" ;;
  start)
    systemctl enable --now dts-website
    cho_chay || { echo "Website chưa trả lời, chưa mở cho người xem. Xem: dts logs"; exit 1; }
    doi_nginx dts-website
    echo "Đã BẬT website DTS." ;;
  rollback)
    HT=$(readlink -f "$BANS/current")
    TRUOC=$(ls -1d "$BANS"/20* | sort | grep -B1 -xF "$HT" | head -1 || true)
    if [ -z "$TRUOC" ] || [ "$TRUOC" = "$HT" ]; then echo "Không còn bản nào cũ hơn $(basename "$HT")."; exit 1; fi
    ln -sfn "$TRUOC" "$BANS/current"
    systemctl restart dts-website
    cho_chay || true
    echo "Đã quay lại bản $(basename "$TRUOC")." ;;
  status)
    echo "Website:        $(systemctl is-active dts-website || true)"
    case "$(readlink "$NG-enabled/dts-website" || true)" in
      *dts-website-off) echo "Người xem:      thấy trang TẠM DỪNG (mở lại: dts start)" ;;
      *dts-website)     echo "Người xem:      vào được website" ;;
      *)            echo "Người xem:      nginx chưa bật website DTS" ;;
    esac
    echo "Bản đang chạy:  $(basename "$(readlink -f "$BANS/current" 2>/dev/null || echo chua-co)")"
    echo "Trang chủ:      mã $(ma_trang_chu) (200 là bình thường)" ;;
  logs)
    journalctl -u dts-website -n 50 --no-pager ;;
  *)
    cat <<'HD'
Dùng: dts <việc>
  status       website bật hay tắt, đang chạy bản nào
  update       lấy mã mới nhất trên GitHub, dựng và chạy (lỗi thì giữ bản cũ)
  restart      khởi động lại website (sau khi sửa .env, khi website treo)
  stop         tắt website: người xem thấy trang tạm dừng
  start        bật lại website
  rollback     chạy bản dựng trước bản đang chạy
  logs         50 dòng nhật ký gần nhất của website
HD
    ;;
esac
EOF
sudo chmod 755 /usr/local/bin/dts
dts
```

Đúng khi: dòng cuối in danh sách lệnh `Dùng: dts <việc>`.

---

## Bước 6. Dựng và chạy lần đầu

```bash
dts update
```

Lần đầu mất 10–20 phút (tải thư viện rồi dựng). Đúng khi: dòng cuối là `Đã chạy bản …`.

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3100/
```

Đúng khi: in `200`. Lúc này website đã chạy trong máy, người ngoài chưa vào được.

Báo `LỖI dựng`: gửi Claude kết quả của `tail -n 40 /srv/dts-website/build.log`.

---

## Bước 7. Nối tên miền, HTTPS

Mọi khung lệnh bước này bắt đầu bằng dòng `TEN=…`: thay bằng tên miền đã chọn ở bước 0.

**a) Kiểm tên miền đã trỏ về máy chủ:**

```bash
TEN=beta.dts-tech.vn
getent hosts $TEN
```

Đúng khi: in IP máy chủ. Chưa ra thì đợi 5 phút, thử lại.

**b) Mở cổng 80 cho tên miền DTS để xin chứng chỉ:**

```bash
TEN=beta.dts-tech.vn
sudo install -d -m 755 /var/www/dts-website-acme
sudo tee /etc/nginx/sites-available/dts-website >/dev/null <<'EOF'
server {
    listen 80;
    server_name TEN_MIEN;
    location /.well-known/acme-challenge/ { root /var/www/dts-website-acme; }
    location / { return 404; }
}
EOF
sudo sed -i "s/TEN_MIEN/$TEN/g" /etc/nginx/sites-available/dts-website
sudo ln -sfn /etc/nginx/sites-available/dts-website /etc/nginx/sites-enabled/dts-website
sudo nginx -t && sudo systemctl reload nginx || { sudo rm -f /etc/nginx/sites-enabled/dts-website; echo "LOI: da go cau hinh DTS, nginx giu nhu cu"; }
```

Đúng khi: in `syntax is ok` và `test is successful`. In `LOI: …`: cấu hình DTS đã tự gỡ, nginx giữ như cũ; gửi kết quả cho Claude.

**c) Xin chứng chỉ HTTPS** (chỉ cho tên miền DTS; tự gia hạn, gia hạn xong tự nạp lại nginx):

```bash
TEN=beta.dts-tech.vn
sudo certbot certonly --webroot -w /var/www/dts-website-acme -d $TEN \
     --deploy-hook "systemctl reload nginx" -m <email-quan-tri> --agree-tos --no-eff-email
```

Đúng khi: in `Successfully received certificate`.

**d) Cấu hình đầy đủ: HTTPS, chuyển tới website, trang 404 khi website đang khởi động lại:**

```bash
TEN=beta.dts-tech.vn
sudo tee /etc/nginx/sites-available/dts-website >/dev/null <<'EOF'
# Website DTS (LEN-MAY-CHU-THU.md). Chỉ nhận tên miền TEN_MIEN.
map $uri $dts_trang_404 {
    ~^/en(/|$)  /en/404.html;
    default     /404.html;
}
upstream dts_node {
    server 127.0.0.1:3100;
    keepalive 16;
}
server {
    listen 80;
    server_name TEN_MIEN;
    location /.well-known/acme-challenge/ { root /var/www/dts-website-acme; }
    location / { return 301 https://TEN_MIEN$request_uri; }
}
server {
    listen 443 ssl;
    server_name TEN_MIEN;
    ssl_certificate     /etc/letsencrypt/live/TEN_MIEN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/TEN_MIEN/privkey.pem;

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    root /srv/dts-website/releases/current/public;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml application/xml text/xml;

    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;

    location / {
        proxy_pass http://dts_node;
        error_page 502 504 = @node_khong_tra_loi;
    }
    location /_nuxt/ {
        proxy_pass http://dts_node;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        error_page 502 504 = @node_khong_tra_loi;
    }
    location = /api/lien-he {
        client_max_body_size 64k;
        proxy_pass http://dts_node;
    }
    location /api/quan-tri/ {
        client_max_body_size 30m;
        proxy_read_timeout 120s;
        proxy_pass http://dts_node;
    }
    # Website đang khởi động lại: trả trang dựng sẵn từ đĩa, không có thì trang 404 đúng ngôn ngữ
    location @node_khong_tra_loi {
        gzip_static on;
        try_files $uri $uri/index.html =404;
    }
    location = /404.html    { internal; }
    location = /en/404.html { internal; }
    recursive_error_pages on;
    error_page 404 $dts_trang_404;
}
EOF
sudo sed -i "s/TEN_MIEN/$TEN/g" /etc/nginx/sites-available/dts-website
sudo nginx -t && sudo systemctl reload nginx || { sudo rm -f /etc/nginx/sites-enabled/dts-website; echo "LOI: da go cau hinh DTS, nginx giu nhu cu"; }
```

Đúng khi: `syntax is ok`, `test is successful`. In `LOI: …`: cấu hình DTS đã tự gỡ (website DTS tạm chưa vào được từ ngoài, ứng dụng
của team kia không ảnh hưởng); gửi kết quả cho Claude.

**e) Trang "tạm dừng" dùng khi gõ `dts stop`:**

```bash
TEN=beta.dts-tech.vn
sudo tee /etc/nginx/sites-available/dts-website-off >/dev/null <<'EOF'
# Website DTS đang TẮT (dts stop). Bật lại: dts start
server {
    listen 80;
    server_name TEN_MIEN;
    location /.well-known/acme-challenge/ { root /var/www/dts-website-acme; }
    location / { return 301 https://TEN_MIEN$request_uri; }
}
server {
    listen 443 ssl;
    server_name TEN_MIEN;
    ssl_certificate     /etc/letsencrypt/live/TEN_MIEN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/TEN_MIEN/privkey.pem;
    default_type text/html;
    charset utf-8;
    location / {
        add_header Retry-After 3600 always;
        return 503 '<!doctype html><html lang="vi"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DTS</title><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;color:#0B1B3F"><h1 style="font-size:1.5rem">Website DTS đang tạm dừng để cập nhật</h1><p>Vui lòng quay lại sau. Hotline: 0985.858.079</p></body></html>';
    }
}
EOF
sudo sed -i "s/TEN_MIEN/$TEN/g" /etc/nginx/sites-available/dts-website-off
```

---

## Bước 8. Kiểm

```bash
TEN=beta.dts-tech.vn
dts status
curl -s -o /dev/null -w '%{http_code}\n' https://$TEN/
curl -s https://$TEN/robots.txt
```

Đúng khi: `dts status` in `active`, `vào được website`, `mã 200`; lệnh `curl` thứ nhất in `200`; `robots.txt` có dòng
`Disallow: /` (bản thử không lên Google).

Mở trình duyệt: `https://beta.dts-tech.vn` (tên miền đã chọn). Thử một vòng tắt, bật: `dts stop` → tải lại trang, thấy "đang tạm dừng" →
`dts start` → website như cũ.

Kiểm ứng dụng của team kia vẫn chạy: mở trang của họ trên trình duyệt như mọi khi.

Bản thử không khóa mật khẩu: ai có địa chỉ đều xem được, kể cả bản nháp. Chỉ gửi địa chỉ cho người cần xem.

---

## Dùng hằng ngày

| Muốn | Gõ trên máy chủ |
|---|---|
| Xem website đang thế nào | `dts status` |
| Đưa bản mới lên (sau khi đã đẩy mã lên GitHub từ máy Windows) | `dts update` |
| Bản mới bị sai, về bản trước | `dts rollback` |
| Tắt website (người xem thấy trang tạm dừng) | `dts stop` |
| Bật lại | `dts start` |
| Khởi động lại (sau khi sửa `.env`, khi website treo) | `dts restart` |
| Xem lỗi | `dts logs` |

`dts update` dựng lỗi thì website vẫn chạy bản cũ; bản mới dựng xong mà không chạy được thì tự quay lại bản cũ.

---

## Bước 9. Gỡ hẳn website DTS (chỉ khi cần)

Trả máy chủ về như trước khi cài, không đụng phần của team kia:

```bash
TEN=beta.dts-tech.vn
sudo rm -f /etc/nginx/sites-enabled/dts-website
sudo nginx -t && sudo systemctl reload nginx
sudo systemctl disable --now dts-website
sudo rm -f /etc/systemd/system/dts-website.service /usr/local/bin/dts /etc/nginx/sites-available/dts-website /etc/nginx/sites-available/dts-website-off
sudo systemctl daemon-reload
sudo certbot delete --cert-name $TEN
sudo userdel dts-website
sudo rm -rf /srv/dts-website /srv/dts-website/releases /var/lib/dts-website /var/www/dts-website-acme
```

Sau đó xóa bản ghi `beta` trên Cloudflare và Deploy key `dts-website-server` trên GitHub.
