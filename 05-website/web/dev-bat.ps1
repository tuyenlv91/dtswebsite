# BẬT BẢN THỬ https://dev.dts-tech.vn TRÊN MÁY NÀY (bấm đúp dev-bat.cmd; đóng cửa sổ hoặc Ctrl+C là tắt).
# 1. Dựng bản máy chủ mới nhất (npm run build) với địa chỉ website https://dev.dts-tech.vn.
# 2. Chạy website ở 127.0.0.1:3000 — chỉ nhận kết nối từ chính máy này; người ngoài chỉ vào được qua Cloudflare Tunnel,
#    sau lớp đăng nhập email Cloudflare Access.
# 3. Mở đường hầm Cloudflare (cloudflared) bằng token trong file .tunnel-token (không đưa lên git).
# Biểu mẫu Liên hệ chỉ gửi thư được khi file .env có cấu hình SMTP (xem .env.example, QUAN-TRI.md); không có vẫn chạy.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$Host.UI.RawUI.WindowTitle = 'DTS - ban thu dev.dts-tech.vn (dong cua so de tat)'

function Dung-Lai([string]$thongBao) {
  Write-Host ''
  Write-Host $thongBao -ForegroundColor Red
  Read-Host 'Nhan Enter de dong'
  exit 1
}

# --- Kiểm tra trước ---
$fileToken = Join-Path $PSScriptRoot '.tunnel-token'
if (-not (Test-Path $fileToken)) { Dung-Lai "Chua co file .tunnel-token. Tao file nay trong $PSScriptRoot va dan token cua Cloudflare Tunnel vao (mot dong duy nhat)." }
$token = (Get-Content $fileToken -Raw).Trim()
if (-not $token) { Dung-Lai 'File .tunnel-token dang trong: dan token cua Cloudflare Tunnel vao.' }

$cloudflared = (Get-Command cloudflared -ErrorAction SilentlyContinue).Source
if (-not $cloudflared) {
  foreach ($p in @("${env:ProgramFiles(x86)}\cloudflared\cloudflared.exe", "$env:ProgramFiles\cloudflared\cloudflared.exe")) { if (Test-Path $p) { $cloudflared = $p; break } }
}
if (-not $cloudflared) { Dung-Lai 'Chua cai cloudflared. Chay trong PowerShell: winget install --id Cloudflare.cloudflared  (roi mo lai cua so nay).' }

# Cổng 3000 đang bận (bản cũ còn chạy?) thì báo
if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { Dung-Lai 'Cong 3000 dang co chuong trinh khac chay (co the la ban thu cu chua tat). Tat no roi chay lai.' }

# --- 1. Dựng ---
Write-Host '[1/3] Dung ban moi nhat (1-2 phut)...' -ForegroundColor Cyan
$env:SITE_URL = 'https://dev.dts-tech.vn'
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { Dung-Lai 'Dung loi (xem thong bao o tren).' }

# --- 2. Chạy website ---
Write-Host '[2/3] Chay website tai 127.0.0.1:3000...' -ForegroundColor Cyan
$env:HOST = '127.0.0.1'
$env:PORT = '3000'
$web = Start-Process -FilePath 'node' -ArgumentList '--env-file-if-exists=.env', '.output/server/index.mjs' -NoNewWindow -PassThru

# --- 3. Đường hầm ---
Write-Host '[3/3] Mo duong ham Cloudflare. Website: https://dev.dts-tech.vn  (dong cua so nay de tat)' -ForegroundColor Green
$env:TUNNEL_TOKEN = $token
try {
  & $cloudflared tunnel --no-autoupdate run
} finally {
  if ($web -and -not $web.HasExited) { Stop-Process -Id $web.Id -Force -ErrorAction SilentlyContinue }
  Write-Host 'Da tat ban thu.' -ForegroundColor Yellow
}
