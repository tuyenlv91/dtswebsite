# Đưa bản thử website DTS lên máy chủ dùng chung — bản ngắn

Soạn 21/12/2026. Dùng file này cho lần đưa bản thử lên máy chủ đang chạy ứng dụng của team khác. Các bước 0–2 của
`TRIEN-KHAI-UBUNTU.md` (SSH, tường lửa, swap, múi giờ) đã làm xong nên không nhắc lại ở đây. `TRIEN-KHAI-UBUNTU.md` vẫn giữ làm tài liệu
đầy đủ cho giai đoạn chạy thật.

Tên miền: **`dts-tech.vn`** (địa chỉ chính, khớp mã QR đã in); `www.dts-tech.vn` tự chuyển về đó. Website chạy ở chế độ **bản thử**:
hiện cả trang nháp và chỗ `[ngoặc vuông]`, chặn Google lập chỉ mục. Khi nội dung đã duyệt hết, chuyển sang chạy thật theo mục cuối.

Cách làm: mở SSH vào máy chủ, **chép từng khung lệnh, dán, Enter**, so kết quả với dòng "Đúng khi". Khác thì dừng, gửi kết quả cho Claude.

## ⚠ Chỗ bạn phải tự sửa trước khi dán

Chỉ có 3 chỗ. Mỗi chỗ trong bài đều có dòng **⚠ SỬA** ngay trên khung lệnh; dán nguyên văn mà chưa sửa thì lệnh sai hoặc lộ giá trị mẫu.

| Chỗ | Ở bước | Thay bằng |
|---|---|---|
| `<IP máy chủ>` | 0c (Cloudflare) | địa chỉ IPv4 của máy chủ, ví dụ `103.x.x.x` |
| `<mat-khau-trang-quan-tri>` | 4 (trong `nano`) | mật khẩu dài, khó đoán để vào `/quan-tri/tai-lieu` |
| `<email-quan-tri>` | 7c (certbot) | email nhận thư báo chứng chỉ HTTPS sắp hết hạn |

Mọi chỗ khác (tên miền, thư mục, khóa bí mật) đã điền sẵn hoặc tạo tự động.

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

**b) Tên miền:** `dts-tech.vn` và `www.dts-tech.vn` (đã chốt, không cần chọn).

**c) Trỏ tên miền về máy chủ:** Cloudflare → `dts-tech.vn` → DNS → Add record, thêm 2 bản ghi:

> **⚠ SỬA:** thay `<IP máy chủ>` bằng IPv4 của máy chủ (cả 2 dòng).

| Type | Name | IPv4 address | Proxy status |
|---|---|---|---|
| A | `@` | `<IP máy chủ>` | **DNS only** (đám mây xám) |
| A | `www` | `<IP máy chủ>` | **DNS only** (đám mây xám) |

Không sửa, không xóa các bản ghi khác (`MX`, `TXT`… của thư điện tử).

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

Dán nguyên khung. Hai khóa bí mật được tạo ngẫu nhiên tự động.

```bash
B1=$(openssl rand -hex 32); B2=$(openssl rand -hex 32)
sudo -u dts-website tee /srv/dts-website/repo/05-website/web/.env >/dev/null <<EOF
SITE_URL=https://dts-tech.vn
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

> **⚠ SỬA:** lệnh cuối mở `nano`. Sửa dòng `NUXT_QUAN_TRI_MAT_KHAU=<mat-khau-trang-quan-tri>`: thay cả `<mat-khau-trang-quan-tri>`
> (gồm hai dấu `<` `>`) bằng mật khẩu dài, khó đoán, dùng để vào `/quan-tri/tai-lieu`. Lưu: Ctrl+O, Enter; thoát: Ctrl+X.

Kiểm đã sửa (lệnh in `0` là đúng):

```bash
sudo grep -c '<mat-khau' /srv/dts-website/repo/05-website/web/.env
```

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
    # Cửa sổ SSH rớt giữa chừng thì lệnh vẫn chạy tiếp đến hết; khi đó xem kết quả bằng: dts status
    trap '' HUP PIPE
    bao() { echo "$@" 2>/dev/null || true; }
    bao "Đang lấy mã mới từ GitHub..."
    TRUOC=$(la_dts git -C "$KHO" rev-parse HEAD)
    la_dts git -C "$KHO" fetch --quiet origin "$NHANH"
    la_dts git -C "$KHO" merge --ff-only --quiet "origin/$NHANH"
    MA=$(la_dts git -C "$KHO" rev-parse --short HEAD)
    BAN=$BANS/$(date +%Y%m%d-%H%M%S)-$MA
    CAI=0
    if [ ! -d "$WEB/node_modules" ] || ! la_dts git -C "$KHO" diff --quiet "$TRUOC" HEAD -- 05-website/web/package-lock.json; then CAI=1; fi
    bao "Đang dựng bản $MA (5–15 phút, mỗi phút báo một dòng)..."
    # Mỗi phút in một dòng: biết lệnh còn chạy, và kết nối SSH không bị ngắt vì đứng im quá lâu
    BD=$SECONDS
    ( while sleep 60; do bao "  ... đang dựng, đã $(( (SECONDS - BD) / 60 )) phút"; done ) &
    NHAC=$!
    tat_nhac() { [ -n "$NHAC" ] || return 0; pkill -P "$NHAC" 2>/dev/null || true; kill "$NHAC" 2>/dev/null || true; wait "$NHAC" 2>/dev/null || true; NHAC=; }
    trap tat_nhac EXIT
    # Dựng trong vùng giới hạn: tối đa 1,8 GB bộ nhớ, nhường CPU và đĩa cho ứng dụng khác
    LOI=0
    systemd-run --quiet --scope -p MemoryMax=1800M -p CPUWeight=20 -p IOWeight=20 \
         runuser -u dts-website -- env HOME=/srv/dts-website CAI=$CAI BAN="$BAN" bash -c '
           cd /srv/dts-website/repo/05-website/web
           [ "$CAI" = 1 ] && { npm ci --no-audit --no-fund || exit 1; }
           env -u DEBUG NODE_OPTIONS=--max-old-space-size=1536 DTS_THU_MUC_RA="$BAN" timeout 45m nice -n 10 npm run build' \
         </dev/null >"$NHAT_KY_DUNG" 2>&1 || LOI=1
    tat_nhac
    if [ "$LOI" = 1 ] || [ ! -f "$BAN/server/index.mjs" ]; then
      rm -rf "$BAN"; bao "LỖI dựng: website vẫn chạy bản cũ. Xem: tail -n 40 $NHAT_KY_DUNG"; exit 1
    fi
    bao "Dựng xong sau $(( (SECONDS - BD) / 60 )) phút. Đang chuyển sang bản mới..."
    CU=$(readlink -f "$BANS/current" 2>/dev/null || true)
    ln -sfn "$BAN" "$BANS/current"
    timeout 120 systemctl restart dts-website || bao "Khởi động lại quá 2 phút, vẫn kiểm tiếp..."
    bao "Đang chờ website trả lời (tối đa 4 phút)..."
    if ! cho_chay; then
      bao "LỖI: bản $MA không chạy được."
      if [ -n "$CU" ] && [ -d "$CU" ]; then
        ln -sfn "$CU" "$BANS/current"; systemctl restart dts-website; bao "Đã quay lại bản cũ $(basename "$CU")."
      fi
      exit 1
    fi
    # Giữ bản đang chạy và 2 bản trước, xóa bản cũ hơn
    HT=$(readlink -f "$BANS/current")
    ls -1dt "$BANS"/20* | grep -vxF "$HT" | tail -n +3 | xargs -r rm -rf || true
    bao "XONG: đã chạy bản $MA." ;;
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
    BAN=$(basename "$(readlink -f "$BANS/current" 2>/dev/null || echo chua-co)")
    MA=$(la_dts git -C "$KHO" rev-parse --short HEAD 2>/dev/null || echo "?")
    echo "Bản đang chạy:  $BAN"
    if pgrep -f 'dts update' >/dev/null; then
      echo "Cập nhật:       ĐANG CHẠY dts update (xem tiến độ: tail -f $NHAT_KY_DUNG)"
    else
      case "$BAN" in
        *-"$MA") echo "Cập nhật:       xong, đang chạy đúng mã mới nhất đã lấy về ($MA)" ;;
        *)       echo "Cập nhật:       đang chạy bản cũ hơn mã đã lấy về ($MA): chưa update, update lỗi hoặc đã rollback" ;;
      esac
    fi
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

Lần đầu mất 10–20 phút (tải thư viện rồi dựng). Đúng khi: dòng cuối là `XONG: đã chạy bản …`. Trong lúc dựng, mỗi phút lệnh in một dòng `... đang dựng, đã N phút`.

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3100/
```

Đúng khi: in `200`. Lúc này website đã chạy trong máy, người ngoài chưa vào được.

Báo `LỖI dựng`: gửi Claude kết quả của `tail -n 40 /srv/dts-website/build.log`.

---

## Bước 7. Nối tên miền, HTTPS

**Đã làm bước 4 với tên miền khác** (ví dụ `beta.dts-tech.vn`)? Đổi sang `dts-tech.vn` rồi dựng lại (khoảng 10 phút); làm lần đầu theo
bài này thì bỏ qua khung này:

```bash
sudo sed -i 's|^SITE_URL=.*|SITE_URL=https://dts-tech.vn|' /srv/dts-website/repo/05-website/web/.env
sudo grep '^SITE_URL' /srv/dts-website/repo/05-website/web/.env
dts update
```

Đúng khi: in `SITE_URL=https://dts-tech.vn`, rồi `XONG: đã chạy bản …`.

**a) Kiểm tên miền đã trỏ về máy chủ:**

```bash
getent hosts dts-tech.vn; getent hosts www.dts-tech.vn
```

Đúng khi: cả hai dòng in IP máy chủ. Chưa ra thì đợi 5 phút, thử lại.

**b) Mở cổng 80 cho tên miền DTS để xin chứng chỉ:**

```bash
sudo install -d -m 755 /var/www/dts-website-acme
sudo tee /etc/nginx/sites-available/dts-website >/dev/null <<'EOF'
server {
    listen 80;
    server_name dts-tech.vn www.dts-tech.vn;
    location /.well-known/acme-challenge/ { root /var/www/dts-website-acme; }
    location / { return 404; }
}
EOF
sudo ln -sfn /etc/nginx/sites-available/dts-website /etc/nginx/sites-enabled/dts-website
sudo nginx -t && sudo systemctl reload nginx || { sudo rm -f /etc/nginx/sites-enabled/dts-website; echo "LOI: da go cau hinh DTS, nginx giu nhu cu"; }
```

Đúng khi: in `syntax is ok` và `test is successful`. In `LOI: …`: cấu hình DTS đã tự gỡ, nginx giữ như cũ; gửi kết quả cho Claude.

**c) Xin chứng chỉ HTTPS** (một chứng chỉ cho cả hai tên; tự gia hạn, gia hạn xong tự nạp lại nginx):

> **⚠ SỬA:** thay `<email-quan-tri>` bằng email của bạn (bỏ cả hai dấu `<` `>`), ví dụ `-m ten@dts-tech.vn`. Let's Encrypt gửi thư
> vào đây khi chứng chỉ sắp hết hạn mà chưa gia hạn được.

```bash
sudo certbot certonly --webroot -w /var/www/dts-website-acme -d dts-tech.vn -d www.dts-tech.vn \
     --deploy-hook "systemctl reload nginx" -m <email-quan-tri> --agree-tos --no-eff-email
```

Đúng khi: in `Successfully received certificate`. In `No such file or directory` hoặc `syntax error`: chưa thay `<email-quan-tri>`.

**d) Cấu hình đầy đủ: HTTPS, `www` và `http://` chuyển về `https://dts-tech.vn`, trang 404 khi website đang khởi động lại:**

```bash
sudo tee /etc/nginx/sites-available/dts-website >/dev/null <<'EOF'
# Website DTS (LEN-MAY-CHU-THU.md). Chỉ nhận dts-tech.vn và www.dts-tech.vn.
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
    server_name dts-tech.vn www.dts-tech.vn;
    location /.well-known/acme-challenge/ { root /var/www/dts-website-acme; }
    location / { return 301 https://dts-tech.vn$request_uri; }
}
server {
    listen 443 ssl;
    server_name www.dts-tech.vn;
    ssl_certificate     /etc/letsencrypt/live/dts-tech.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/dts-tech.vn/privkey.pem;
    return 301 https://dts-tech.vn$request_uri;
}
server {
    listen 443 ssl;
    server_name dts-tech.vn;
    ssl_certificate     /etc/letsencrypt/live/dts-tech.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/dts-tech.vn/privkey.pem;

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
sudo nginx -t && sudo systemctl reload nginx || { sudo rm -f /etc/nginx/sites-enabled/dts-website; echo "LOI: da go cau hinh DTS, nginx giu nhu cu"; }
```

Đúng khi: `syntax is ok`, `test is successful`. In `LOI: …`: cấu hình DTS đã tự gỡ (website DTS tạm chưa vào được từ ngoài, ứng dụng
của team kia không ảnh hưởng); gửi kết quả cho Claude.

**e) Trang "tạm dừng" dùng khi gõ `dts stop`:**

```bash
sudo tee /etc/nginx/sites-available/dts-website-off >/dev/null <<'EOF'
# Website DTS đang TẮT (dts stop). Bật lại: dts start
server {
    listen 80;
    server_name dts-tech.vn www.dts-tech.vn;
    location /.well-known/acme-challenge/ { root /var/www/dts-website-acme; }
    location / { return 301 https://dts-tech.vn$request_uri; }
}
server {
    listen 443 ssl;
    server_name dts-tech.vn www.dts-tech.vn;
    ssl_certificate     /etc/letsencrypt/live/dts-tech.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/dts-tech.vn/privkey.pem;
    default_type text/html;
    charset utf-8;
    location / {
        add_header Retry-After 3600 always;
        return 503 '<!doctype html><html lang="vi"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DTS</title><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;color:#0B1B3F"><h1 style="font-size:1.5rem">Website DTS đang tạm dừng để cập nhật</h1><p>Vui lòng quay lại sau. Hotline: 0985.858.079</p></body></html>';
    }
}
EOF
```

Trang tạm dừng ghi Hotline `0985.858.079`; số khác thì sửa trong khung trên trước khi dán.

---

## Bước 8. Kiểm

```bash
dts status
curl -s -o /dev/null -w '%{http_code}\n' https://dts-tech.vn/
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://www.dts-tech.vn/
curl -s https://dts-tech.vn/robots.txt
```

Đúng khi:

- `dts status` in `active`, `vào được website`, `mã 200`;
- `curl` thứ nhất in `200`; thứ hai in `301 https://dts-tech.vn/`;
- `robots.txt` có dòng `Disallow: /` (bản thử chưa lên Google).

Mở trình duyệt: `https://dts-tech.vn`. Thử một vòng tắt, bật: `dts stop` → tải lại trang, thấy "đang tạm dừng" → `dts start` → website
như cũ.

Kiểm ứng dụng của team kia vẫn chạy: mở trang của họ trên trình duyệt như mọi khi.

Bản thử không khóa mật khẩu: ai vào `dts-tech.vn` đều xem được, kể cả trang nháp và chỗ `[ngoặc vuông]`. Mã QR trên tem, catalogue
cũng trỏ về đây.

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

**Cửa sổ `dts update` đứng im, không in thêm dòng nào quá 2 phút:** kết nối SSH đã rớt, không phải lệnh treo. Lệnh vẫn chạy tiếp trên
máy chủ. Mở cửa sổ SSH mới, gõ `dts status` và đọc dòng `Cập nhật`:

- `ĐANG CHẠY dts update`: chưa xong, đợi vài phút rồi gõ lại;
- `xong, đang chạy đúng mã mới nhất đã lấy về`: bản mới đã lên;
- `đang chạy bản cũ hơn mã đã lấy về`: lần update vừa rồi lỗi, gửi Claude kết quả `tail -n 40 /srv/dts-website/build.log`.

**Khi tài liệu này sửa lệnh `dts`** (Claude sẽ báo), thay lệnh trên máy chủ bằng khung dưới; khung này chỉ thay file
`/usr/local/bin/dts`, không dựng lại và không đụng website đang chạy:

```bash
sudo -u dts-website -H git -C /srv/dts-website/repo fetch --quiet origin master
sudo -u dts-website git -C /srv/dts-website/repo show origin/master:05-website/web/LEN-MAY-CHU-THU.md | awk '/^sudo tee \/usr\/local\/bin\/dts/{f=1;next} f&&/^EOF$/{exit} f' > /tmp/dts.moi
bash -n /tmp/dts.moi && sudo install -m 755 /tmp/dts.moi /usr/local/bin/dts && echo "DA THAY LENH DTS"
rm -f /tmp/dts.moi
dts status
```

Đúng khi: in `DA THAY LENH DTS`, và `dts status` có dòng `Cập nhật`.

---

## Bước 9. Gỡ hẳn website DTS (chỉ khi cần)

Trả máy chủ về như trước khi cài, không đụng phần của team kia:

```bash
sudo rm -f /etc/nginx/sites-enabled/dts-website
sudo nginx -t && sudo systemctl reload nginx
sudo systemctl disable --now dts-website
sudo rm -f /etc/systemd/system/dts-website.service /usr/local/bin/dts /etc/nginx/sites-available/dts-website /etc/nginx/sites-available/dts-website-off
sudo systemctl daemon-reload
sudo certbot delete --cert-name dts-tech.vn
sudo userdel dts-website
sudo rm -rf /srv/dts-website /srv/dts-website/releases /var/lib/dts-website /var/www/dts-website-acme
```

Sau đó xóa 2 bản ghi `A` (`@`, `www`) trên Cloudflare và Deploy key `dts-website-server` trên GitHub.

---

## Chuyển sang chạy thật (khi nội dung đã duyệt hết)

Chạy thật: chỉ hiện trang đã duyệt, Google được lập chỉ mục, có `sitemap.xml`.

1. Trên máy Windows: `npm run san-sang` (thư mục `05-website/web`) không còn dòng nào; đẩy mã lên GitHub.
2. Trên máy chủ:

```bash
echo 'DTS_CHE_DO=chay-that' | sudo -u dts-website tee -a /srv/dts-website/repo/05-website/web/.env
dts update
curl -s https://dts-tech.vn/robots.txt
```

Đúng khi: `XONG: đã chạy bản …`; `robots.txt` có `Allow: /`. Báo `LỖI dựng`: trang đã duyệt còn `[ngoặc vuông]`; website vẫn chạy bản cũ,
gửi Claude kết quả `tail -n 40 /srv/dts-website/build.log`.
