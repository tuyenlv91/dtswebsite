"""Dựng hồ sơ năng lực DTS (bản thử) thành HTML khổ A4. Chạy: python build.py  ->  hsnl.html
Sau đó: python render.py  ->  hsnl.pdf và ảnh xem trước từng trang."""
import math, random, pathlib

HERE = pathlib.Path(__file__).parent
LOGO = (HERE / '../../03-nhan-dien/logo/dts-logo.svg').resolve().as_uri()

IND, NAVY, ROYAL, CYAN, AMBER = '#1B3FA0', '#0B1B3F', '#1668D6', '#35C2F0', '#FFC21A'
INK, GREY, PALE = '#1A1C3A', '#5B5F7A', '#EEF2FB'


# ---------- đồ họa dùng chung ----------
def pcb(w, h, seed, bundles=10, color=CYAN, op=.35, g=14, sw=1.2):
    """Họa tiết đường mạch in: các bó đường song song gấp 45 độ, kết thúc bằng lỗ hàn."""
    r = random.Random(seed); out = []
    for _ in range(bundles):
        k = r.randint(2, 5); s = g * .6
        x0 = r.choice([0, 0, r.randint(0, int(w * .5) // g) * g]); y0 = r.randint(2, h // g - 3) * g
        a = r.randint(3, 12) * g; b = r.randint(2, 6) * g; c = r.randint(3, 14) * g; sg = r.choice([-1, 1])
        for i in range(k):
            y = y0 + i * s; x1 = x0 + a - sg * i * s; x2 = x1 + b; y2 = y + sg * b; x3 = x2 + c + r.randint(0, 3) * g
            out.append(f'<path d="M{x0:.1f},{y:.1f} H{x1:.1f} L{x2:.1f},{y2:.1f} H{x3:.1f}"/><circle cx="{x3 + 3:.1f}" cy="{y2:.1f}" r="3"/>')
    return f'<g opacity="{op}" fill="none" stroke="{color}" stroke-width="{sw}">' + ''.join(out) + '</g>'


def load_curve(x, y, w, h, n=48, seed=3):
    """Đường phụ tải một ngày của nhà máy hai ca (dạng minh họa)."""
    r = random.Random(seed); pts = []
    for i in range(n + 1):
        t = i / n * 24
        base = .28 + .55 / (1 + math.exp(-(t - 6.5) * 1.6)) - .5 / (1 + math.exp(-(t - 21.5) * 1.4))
        dip = -.16 * math.exp(-((t - 12) ** 2) / .7)
        v = max(.08, min(.98, base + dip + r.uniform(-.03, .03)))
        pts.append((x + i / n * w, y + h - v * h))
    return pts


def poly(pts):
    return ' '.join(f'{a:.1f},{b:.1f}' for a, b in pts)


def hud_chart(x, y, w, h, seed=1):
    pts = load_curve(x + 10, y + 26, w - 20, h - 38, 28, seed)
    return (f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#081633" fill-opacity=".55" stroke="{CYAN}" stroke-opacity=".7"/>'
            f'<rect x="{x + 10}" y="{y + 9}" width="{w * .34:.0f}" height="5" rx="2.5" fill="{CYAN}" opacity=".8"/>'
            f'<polygon points="{poly(pts)} {x + w - 10},{y + h - 12} {x + 10},{y + h - 12}" fill="{CYAN}" opacity=".18"/>'
            f'<polyline points="{poly(pts)}" fill="none" stroke="{CYAN}" stroke-width="2"/></g>')


def hud_bars(x, y, w, h, vals):
    n = len(vals); bw = (w - 20) / n * .62; out = ''
    for i, v in enumerate(vals):
        bx = x + 10 + i * (w - 20) / n; bh = (h - 36) * v
        out += f'<rect x="{bx:.1f}" y="{y + h - 12 - bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" fill="{AMBER if v == max(vals) else CYAN}" opacity=".9"/>'
    return (f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#081633" fill-opacity=".55" stroke="{CYAN}" stroke-opacity=".7"/>'
            f'<rect x="{x + 10}" y="{y + 9}" width="{w * .4:.0f}" height="5" rx="2.5" fill="{CYAN}" opacity=".8"/>{out}</g>')


def hud_code(x, y, w, h, seed=5):
    r = random.Random(seed); out = ''; yy = y + 26
    while yy < y + h - 10:
        ind = r.choice([0, 0, 12, 12, 24]); L = r.randint(20, int(w * .6))
        col = r.choice([CYAN, CYAN, '#FFFFFF', AMBER])
        out += f'<rect x="{x + 12 + ind}" y="{yy}" width="{min(L, w - 24 - ind)}" height="4" rx="2" fill="{col}" opacity=".75"/>'
        yy += 10
    dots = ''.join(f'<circle cx="{x + 12 + i * 9}" cy="{y + 11}" r="2.6" fill="{c}"/>' for i, c in enumerate([AMBER, CYAN, '#FFFFFF']))
    return f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#081633" fill-opacity=".6" stroke="{CYAN}" stroke-opacity=".7"/>{dots}{out}</g>'


def hud_gauge(cx, cy, r, frac=.68):
    a0, a1 = math.radians(150), math.radians(150 + 240 * frac)
    def pt(a, rr=r): return f'{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}'
    end = math.radians(390)
    return (f'<g fill="none" stroke-linecap="round"><path d="M{pt(a0)} A{r},{r} 0 1 1 {pt(end)}" stroke="{CYAN}" stroke-opacity=".3" stroke-width="7"/>'
            f'<path d="M{pt(a0)} A{r},{r} 0 {1 if 240 * frac > 180 else 0} 1 {pt(a1)}" stroke="{AMBER}" stroke-width="7"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r * .52:.0f}" stroke="{CYAN}" stroke-opacity=".6"/><circle cx="{cx}" cy="{cy}" r="3" fill="{CYAN}" stroke="none"/></g>')


def chip(cx, cy, s=92, label='MCU'):
    pins = ''
    n = 7
    for i in range(n):
        o = -s / 2 + s * (i + .5) / n
        for dx, dy, hx, hy in [(o, -s / 2 - 12, 4, 12), (o, s / 2, 4, 12), (-s / 2 - 12, o, 12, 4), (s / 2, o, 12, 4)]:
            pins += f'<rect x="{cx + dx - (2 if hx == 4 else 0):.1f}" y="{cy + dy - (2 if hy == 4 else 0):.1f}" width="{hx}" height="{hy}" fill="{CYAN}"/>'
    return (f'<g>{pins}<rect x="{cx - s / 2}" y="{cy - s / 2}" width="{s}" height="{s}" rx="6" fill="#081633" stroke="{CYAN}" stroke-width="2"/>'
            f'<rect x="{cx - s / 2 + 9}" y="{cy - s / 2 + 9}" width="{s - 18}" height="{s - 18}" rx="3" fill="none" stroke="{CYAN}" stroke-opacity=".5"/>'
            f'<circle cx="{cx - s / 2 + 17}" cy="{cy - s / 2 + 17}" r="3" fill="{AMBER}"/>'
            f'<text x="{cx}" y="{cy + 8}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="20" fill="#FFFFFF" letter-spacing="2">{label}</text></g>')


def stripes(x, y, w, n=5, gap=9, th=3.2, color='#FFFFFF', fade=True):
    """Năm vạch ngang lấy từ logo."""
    return ''.join(f'<rect x="{x}" y="{y + i * gap}" width="{w}" height="{th}" fill="{color}" opacity="{1 - i * .14 if fade else 1:.2f}"/>' for i in range(n))


ICON = {  # biểu tượng nét, khung 48x48
    'code': '<path d="M18 14 L8 24 L18 34 M30 14 L40 24 L30 34 M27 10 L21 38"/>',
    'chip': '<rect x="13" y="13" width="22" height="22" rx="2"/><rect x="19" y="19" width="10" height="10"/><path d="M18 13V7M24 13V7M30 13V7M18 41V35M24 41V35M30 41V35M13 18H7M13 24H7M13 30H7M41 18H35M41 24H35M41 30H35"/>',
    'plc': '<rect x="7" y="11" width="34" height="26" rx="2"/><path d="M7 19H41M15 11V19M23 11V19M31 11V19"/><circle cx="14" cy="28" r="2.5"/><circle cx="24" cy="28" r="2.5"/><circle cx="34" cy="28" r="2.5"/>',
    'energy': '<path d="M26 6 L12 27 H23 L21 42 L36 20 H25 Z"/>',
    'target': '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="1.5"/>',
    'shield': '<path d="M24 6 L39 12 V23 C39 32 33 39 24 42 C15 39 9 32 9 23 V12 Z"/><path d="M17 24 L22 29 L31 19"/>',
    'hands': '<path d="M6 22 L15 14 L24 20 L33 14 L42 22 M15 14 V30 L24 37 L33 30 V14 M24 20 V37"/>',
    'flag': '<path d="M12 42 V7 M12 9 H36 L31 17 L36 25 H12"/>',
}


def icon(name, size, color, sw=2.6):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 48 48" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{ICON[name]}</svg>'


# ---------- trang 1: bìa ----------
def cover():
    W, H = 794, 1123
    hero = (f'<svg class="abs" viewBox="0 0 {W} {H}" width="100%" height="100%" preserveAspectRatio="none">'
            f'<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#071229"/><stop offset=".55" stop-color="{NAVY}"/><stop offset="1" stop-color="{IND}"/></linearGradient>'
            f'<radialGradient id="glow" cx=".62" cy=".36" r=".5"><stop offset="0" stop-color="{CYAN}" stop-opacity=".42"/><stop offset="1" stop-color="{CYAN}" stop-opacity="0"/></radialGradient>'
            f'<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{ROYAL}"/><stop offset="1" stop-color="{IND}"/></linearGradient></defs>'
            f'<rect width="{W}" height="700" fill="url(#g1)"/><rect width="{W}" height="700" fill="url(#glow)"/>'
            + pcb(W, 640, 11, bundles=16, op=.34)
            + pcb(W, 640, 29, bundles=8, color='#FFFFFF', op=.13)
            # các đường mạch chính nối vào chip
            + f'<g fill="none" stroke="{CYAN}" stroke-width="2" opacity=".85">'
              f'<path d="M0,300 H250 L300,250 H438"/><path d="M0,318 H262 L306,274 H438"/><path d="M0,336 H274 L312,298 H438"/>'
              f'<path d="M562,250 H640 L690,200 H794"/><path d="M562,274 H652 L702,224 H794"/><path d="M562,298 H664 L714,248 H794"/>'
              f'<path d="M476,336 V400 L426,450 V520"/><path d="M500,336 V412 L500,520"/><path d="M524,336 V400 L574,450 V520"/>'
              f'<path d="M476,212 V150 L436,110 V40"/><path d="M524,212 V150 L564,110 V40"/></g>'
            + chip(500, 274, 124, 'DTS')
            + hud_chart(52, 70, 250, 138, 2)
            + hud_code(548, 96, 190, 112, 7)
            + hud_bars(604, 318, 160, 104, [.35, .55, .48, .8, .62, .95, .7])
            + hud_gauge(150, 440, 54, .66)
            + f'<g font-family="Montserrat" font-weight="700" font-size="11" fill="{CYAN}" letter-spacing="1.5" opacity=".9">'
              f'<text x="52" y="60">ENERGY MONITORING</text><text x="548" y="86">FIRMWARE</text><text x="604" y="308">PRODUCTION DATA</text><text x="96" y="520">POWER FACTOR</text></g>'
            # các mảng hình học chuyển xuống khối màu
            + f'<polygon points="0,640 0,540 300,600" fill="{CYAN}" opacity=".95"/>'
              f'<polygon points="300,600 0,540 0,470 430,575" fill="{CYAN}" opacity=".45"/>'
              f'<polygon points="794,480 794,436 500,560" fill="{ROYAL}" opacity=".9"/>'
              f'<polygon points="794,560 794,480 500,560 620,610" fill="{CYAN}" opacity=".7"/>'
              f'<polygon points="0,640 300,600 430,575 620,610 794,560 794,{H} 0,{H}" fill="url(#g2)"/>'
              f'<polygon points="0,{H} 0,860 794,{H}" fill="{NAVY}" opacity=".55"/>'
              f'<polygon points="794,{H} 794,930 420,{H}" fill="{CYAN}" opacity=".22"/>'
            + f'<g transform="translate(560,700)">{stripes(0, 0, 234, gap=11, th=4)}</g>'
            + '</svg>')
    return f'''<section class="page cover">{hero}
<div class="abs yr">2026</div>
<div class="abs plate"><img src="{LOGO}" alt="DTS Industrial Digital"></div>
<div class="abs ctitle"><div class="t1">HỒ SƠ NĂNG LỰC</div><div class="t2">COMPANY PROFILE</div>
<div class="t3">Phần mềm công nghiệp &nbsp;·&nbsp; Lập trình nhúng &nbsp;·&nbsp; Tự động hóa điện &nbsp;·&nbsp; Năng lượng</div>
<div class="t4">Industrial Software &nbsp;·&nbsp; Embedded Systems &nbsp;·&nbsp; Electrical Automation &nbsp;·&nbsp; Energy</div></div>
<div class="abs cfoot">CÔNG TY CỔ PHẦN DỊCH VỤ VÀ CHUYỂN ĐỔI SỐ CÔNG NGHIỆP VIỆT NAM</div>
</section>'''


# ---------- khung trang ruột ----------
def footer(n):
    return (f'<div class="abs foot"><span class="pg">Trang {n:02d}</span>'
            f'<svg width="120" height="30" viewBox="0 0 120 30">{stripes(0, 2, 120, gap=6, th=2.2, color=IND)}</svg>'
            f'<span class="ft">DTS · Hồ sơ năng lực / Company Profile 2026</span></div>')


def band(no, vi, en):
    svg = (f'<svg class="abs" viewBox="0 0 794 118" width="100%" height="100%" preserveAspectRatio="none"><defs><linearGradient id="b{no}" x1="0" x2="1"><stop offset="0" stop-color="{IND}"/><stop offset="1" stop-color="{ROYAL}"/></linearGradient></defs>'
           f'<rect width="794" height="118" fill="url(#b{no})"/>' + pcb(794, 118, 40 + int(no), bundles=7, op=.28, g=10, sw=1)
           + f'<polygon points="620,118 700,0 794,0 794,118" fill="{CYAN}" opacity=".28"/><polygon points="700,118 760,30 794,30 794,118" fill="{CYAN}" opacity=".5"/>'
           + f'<g transform="translate(676,40)">{stripes(0, 0, 118, gap=8, th=3)}</g></svg>')
    return (f'<div class="abs band">{svg}<div class="no">{no}</div><div class="bt"><div class="vi">{vi}</div><div class="en">{en}</div></div></div>')


# ---------- trang 2: giới thiệu ----------
def intro():
    top = (f'<svg class="abs" viewBox="0 0 794 420" width="100%" height="100%" preserveAspectRatio="none"><defs><linearGradient id="i1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{NAVY}"/><stop offset="1" stop-color="{ROYAL}"/></linearGradient></defs>'
           f'<rect width="794" height="420" fill="url(#i1)"/>' + pcb(794, 400, 5, bundles=14, op=.3) +
           f'<polygon points="0,420 0,330 260,420" fill="{CYAN}" opacity=".9"/><polygon points="794,420 794,300 480,420" fill="{CYAN}" opacity=".35"/>'
           f'<polygon points="794,420 794,350 620,420" fill="#FFFFFF"/><polygon points="0,420 0,380 120,420" fill="#FFFFFF"/>'
           f'<g transform="translate(0,150)">{stripes(0, 0, 150, gap=12, th=4.5)}</g></svg>')
    items = [
        ('01', 'flag', 'Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam (DTS) được thành lập ngày 22/08/2025 tại Hà Nội, hoạt động trong lĩnh vực phần mềm công nghiệp, lập trình nhúng, tự động hóa điện và năng lượng.',
         'Vietnam Industrial Services and Digital Transformation JSC (DTS) was established on 22 August 2025 in Hanoi, working in industrial software, embedded systems, electrical automation and energy.'),
        ('02', 'target', 'Với định hướng “Industrial Digital”, DTS lấy phần mềm và lập trình nhúng làm trọng tâm, đưa dữ liệu từ thiết bị hiện trường lên màn hình của người vận hành và người quản lý.',
         'Under the “Industrial Digital” direction, DTS puts software and embedded engineering first, bringing data from field devices to the screens of operators and managers.'),
        ('03', 'shield', 'DTS cam kết với khách hàng:<br>• Giải pháp đo được hiệu quả<br>• Sản phẩm ổn định, có tài liệu đầy đủ<br>• Hỗ trợ kỹ thuật tận tâm sau bàn giao',
         'DTS is committed to:<br>• Solutions with measurable results<br>• Stable, fully documented products<br>• Dedicated support after handover'),
        ('04', 'hands', 'Chúng tôi mong muốn trở thành đối tác kỹ thuật tin cậy, đồng hành cùng nhà máy và doanh nghiệp trong hành trình số hóa và sử dụng năng lượng hiệu quả.',
         'We aim to be a trusted engineering partner for factories and enterprises on their journey to digitalisation and efficient energy use.'),
    ]
    cells = ''.join(f'<div class="it"><div class="tag"><span>{n}</span>{icon(ic, 26, "#FFFFFF", 3)}</div><p class="vi">{vi}</p><p class="en">{en}</p></div>' for n, ic, vi, en in items)
    return f'''<section class="page intro"><div class="abs itop">{top}
<div class="abs iplate"><img src="{LOGO}" alt="DTS"></div>
<div class="abs ih"><div class="vi">GIỚI THIỆU</div><div class="en">INTRODUCTION</div></div></div>
<div class="abs igrid">{cells}</div>
<div class="abs facts"><div class="w"><b>Tên doanh nghiệp / Company name</b>Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</div><div><b>Mã số thuế / Tax code</b>0111191430</div><div><b>Ngày thành lập / Established</b>22/08/2025</div><div><b>Trụ sở / Head office</b>Phường Dương Nội, Hà Nội</div><div><b>Liên hệ / Contact</b>[Điện thoại] · [Email] · [Website]</div></div>{footer(2)}</section>'''


# ---------- trang 3: lĩnh vực ----------
def art(kind):
    """Hình minh họa nhỏ cho từng lĩnh vực, khung 300x170."""
    bg = f'<rect width="300" height="208" fill="{NAVY}"/>' + pcb(300, 208, hash(kind) % 97, bundles=5, op=.25, g=10, sw=1)
    if kind == 'sw':
        body = hud_chart(18, 18, 168, 96, 4) + hud_bars(196, 18, 88, 96, [.4, .7, .55, .9, .65]) + f'<rect x="18" y="124" width="266" height="30" rx="5" fill="#081633" fill-opacity=".6" stroke="{CYAN}" stroke-opacity=".7"/>' + ''.join(f'<rect x="{30 + i * 64}" y="136" width="46" height="6" rx="3" fill="{AMBER if i == 1 else CYAN}" opacity=".85"/>' for i in range(4))
    elif kind == 'emb':
        body = (f'<g fill="none" stroke="{CYAN}" stroke-width="1.6"><path d="M0,70 H80 L100,85 H112"/><path d="M0,85 H112"/><path d="M0,100 H80 L100,85"/><path d="M188,70 H230 L250,50 H300"/><path d="M188,85 H300"/><path d="M188,100 H230 L250,120 H300"/></g>'
                + chip(150, 85, 76, 'MCU') + hud_code(14, 126, 96, 40, 2))
    elif kind == 'auto':
        cols = ''.join(f'<rect x="{34 + i * 40}" y="30" width="32" height="72" rx="3" fill="#081633" stroke="{CYAN}" stroke-width="1.6"/><circle cx="{50 + i * 40}" cy="44" r="4" fill="{AMBER if i % 2 == 0 else CYAN}"/>' + ''.join(f'<rect x="{40 + i * 40}" y="{58 + j * 10}" width="20" height="4" fill="{CYAN}" opacity=".7"/>' for j in range(4)) for i in range(4))
        body = cols + f'<g fill="none" stroke="{CYAN}" stroke-width="1.6"><path d="M50,102 V128 H250 V112"/><path d="M90,102 V128 M130,102 V128 M170,102 V128"/></g>' + hud_gauge(236, 74, 30, .7) + f'<rect x="214" y="112" width="72" height="34" rx="4" fill="#081633" stroke="{CYAN}" stroke-width="1.6"/><path d="M236,118 L226,131 H235 L232,141 L246,126 H237 Z" fill="{AMBER}"/><rect x="254" y="124" width="24" height="5" fill="{CYAN}"/><rect x="254" y="133" width="16" height="5" fill="{CYAN}" opacity=".6"/>'
    else:
        pts = load_curve(20, 28, 196, 100, 30, 9)
        body = (f'<rect x="12" y="14" width="212" height="142" rx="6" fill="#081633" fill-opacity=".55" stroke="{CYAN}" stroke-opacity=".7"/>'
                + ''.join(f'<path d="M20,{40 + i * 28} H216" stroke="{CYAN}" stroke-opacity=".2"/>' for i in range(4))
                + f'<polygon points="{poly(pts)} 216,144 20,144" fill="{CYAN}" opacity=".2"/><polyline points="{poly(pts)}" fill="none" stroke="{CYAN}" stroke-width="2.2"/>'
                + f'<path d="M20,62 H216" stroke="{AMBER}" stroke-width="1.6" stroke-dasharray="6 5"/>' + hud_gauge(262, 62, 26, .58)
                + f'<path d="M264,104 L252,122 H262 L259,138 L274,117 H264 Z" fill="{AMBER}"/>')
    return f'<svg viewBox="0 0 300 208" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">{bg}<g transform="translate(0,19)">{body}</g></svg>'


def fields():
    rows = [
        ('01', 'code', 'sw', 'PHẦN MỀM CÔNG NGHIỆP', 'Industrial Software',
         ['Phần mềm giám sát, thu thập và phân tích dữ liệu sản xuất', 'Hệ thống quản lý năng lượng, bảo trì, chất lượng', 'Ứng dụng web, máy tính và di động cho nhà máy'],
         ['Monitoring, data acquisition and analytics software', 'Energy, maintenance and quality management systems', 'Web, desktop and mobile applications for factories']),
        ('02', 'chip', 'emb', 'LẬP TRÌNH NHÚNG', 'Embedded Systems',
         ['Thiết kế phần cứng và firmware cho thiết bị đo, điều khiển', 'Bộ thu thập dữ liệu, cổng kết nối IoT công nghiệp', 'Tích hợp giao thức truyền thông công nghiệp'],
         ['Hardware and firmware design for metering and control devices', 'Data loggers and industrial IoT gateways', 'Industrial communication protocol integration']),
        ('03', 'plc', 'auto', 'TỰ ĐỘNG HÓA ĐIỆN', 'Electrical Automation',
         ['Thiết kế, lập trình PLC, HMI, SCADA', 'Tủ điện điều khiển và phân phối', 'Cải tạo, nâng cấp hệ thống điều khiển hiện có'],
         ['PLC, HMI and SCADA design and programming', 'Control and distribution panels', 'Retrofit and upgrade of existing control systems']),
        ('04', 'energy', 'en', 'NĂNG LƯỢNG TRONG NHÀ MÁY', 'Industrial Energy Services',
         ['Kiểm toán năng lượng', 'Hệ thống giám sát và quản lý năng lượng', 'Tư vấn giải pháp sử dụng năng lượng hiệu quả'],
         ['Energy audits', 'Energy monitoring and management systems', 'Energy efficiency consulting']),
    ]
    out = ''
    for i, (no, ic, a, vi, en, lv, le) in enumerate(rows):
        lis = ''.join(f'<li>{x}<i>{y}</i></li>' for x, y in zip(lv, le))
        out += (f'<div class="row {"alt" if i % 2 else ""}"><div class="art">{art(a)}<div class="num">{no}</div></div>'
                f'<div class="txt"><div class="hd"><span class="ic">{icon(ic, 30, "#FFFFFF", 3)}</span><div><div class="vi">{vi}</div><div class="en">{en}</div></div></div><ul>{lis}</ul></div></div>')
    return f'<section class="page inner">{band("02", "LĨNH VỰC HOẠT ĐỘNG", "Business Fields")}<div class="abs rows">{out}</div>{footer(3)}</section>'


# ---------- trang 4: phần mềm ----------
def dashboard():
    W, H = 700, 400
    pts = load_curve(196, 150, 320, 150, 48, 6)
    kpi = ''
    for i, (lab, val, unit) in enumerate([('Điện năng hôm nay', '12 480', 'kWh'), ('Công suất hiện tại', '842', 'kW'), ('Hệ số công suất', '0,93', 'cos φ')]):
        x = 184 + i * 170
        kpi += (f'<rect x="{x}" y="54" width="158" height="66" rx="6" fill="#FFFFFF" stroke="#D9DEEE"/><rect x="{x}" y="54" width="5" height="66" fill="{[ROYAL, CYAN, AMBER][i]}"/>'
                f'<text x="{x + 16}" y="76" font-size="10.5" fill="{GREY}">{lab}</text><text x="{x + 16}" y="106" font-size="23" font-weight="700" fill="{INK}">{val}<tspan font-size="11" font-weight="500" fill="{GREY}" dx="5">{unit}</tspan></text>')
    side = ''.join(f'<rect x="20" y="{70 + i * 34}" width="{[92, 76, 100, 68, 84, 72][i]}" height="8" rx="4" fill="#FFFFFF" opacity="{.95 if i == 0 else .45}"/><rect x="0" y="{60 + i * 34}" width="4" height="28" fill="{AMBER if i == 0 else "none"}"/>' for i in range(6))
    grid = ''.join(f'<path d="M196,{150 + j * 37.5:.1f} H516" stroke="#E3E7F3"/>' for j in range(5))
    xl = ''.join(f'<text x="{196 + j * 80}" y="316" font-size="9" fill="{GREY}" text-anchor="middle">{j * 6:02d}:00</text>' for j in range(5))
    bars = ''.join(f'<rect x="{556 + j * 19}" y="{300 - v * 130:.0f}" width="12" height="{v * 130:.0f}" fill="{AMBER if j == 4 else ROYAL}"/>' for j, v in enumerate([.5, .62, .58, .8, .97, .7, .45]))
    return (f'<svg viewBox="0 0 {W} {H}" width="100%" font-family="Fira Sans"><rect width="{W}" height="{H}" rx="10" fill="#F4F6FC" stroke="#C9D0E6"/>'
            f'<path d="M0,10 Q0,0 10,0 H690 Q700,0 700,10 V34 H0 Z" fill="{NAVY}"/><circle cx="18" cy="17" r="4.5" fill="{AMBER}"/><circle cx="34" cy="17" r="4.5" fill="{CYAN}"/><circle cx="50" cy="17" r="4.5" fill="#FFFFFF"/>'
            f'<text x="350" y="22" font-size="11.5" fill="#FFFFFF" text-anchor="middle" font-weight="500">DTS Energy Monitor — Giao diện minh họa / Illustrative interface</text>'
            f'<path d="M0,34 H164 V400 H10 Q0,400 0,390 Z" fill="{IND}"/>{side}{kpi}'
            f'<rect x="184" y="132" width="344" height="196" rx="6" fill="#FFFFFF" stroke="#D9DEEE"/><text x="196" y="147" font-size="10.5" font-weight="600" fill="{INK}"></text>{grid}'
            f'<polygon points="{poly(pts)} 516,300 196,300" fill="{ROYAL}" opacity=".14"/><polyline points="{poly(pts)}" fill="none" stroke="{ROYAL}" stroke-width="2.4"/>'
            f'<path d="M196,190 H516" stroke="{AMBER}" stroke-width="1.5" stroke-dasharray="6 5"/>{xl}'
            f'<rect x="540" y="132" width="146" height="196" rx="6" fill="#FFFFFF" stroke="#D9DEEE"/>{bars}<path d="M552,300 H676" stroke="#C9D0E6"/>'
            f'<rect x="184" y="340" width="502" height="46" rx="6" fill="#FFFFFF" stroke="#D9DEEE"/>'
            + ''.join(f'<circle cx="{204 + j * 168}" cy="363" r="5" fill="{[CYAN, AMBER, ROYAL][j]}"/><rect x="{216 + j * 168}" y="358" width="{[96, 112, 84][j]}" height="6" rx="3" fill="#C9D0E6"/><rect x="{216 + j * 168}" y="368" width="{[60, 70, 50][j]}" height="4" rx="2" fill="#E3E7F3"/>' for j in range(3))
            + '</svg>')


def software():
    caps = [('Thu thập dữ liệu', 'Data acquisition', 'Kết nối công tơ, cảm biến, PLC qua các giao thức công nghiệp.', 'Connect meters, sensors and PLCs over industrial protocols.'),
            ('Giám sát thời gian thực', 'Real-time monitoring', 'Màn hình tổng quan, cảnh báo vượt ngưỡng, nhật ký sự kiện.', 'Overview dashboards, threshold alarms and event logs.'),
            ('Báo cáo và phân tích', 'Reporting and analytics', 'Báo cáo theo ca, ngày, tháng; so sánh với đường cơ sở.', 'Shift, daily and monthly reports; comparison against baselines.'),
            ('Tích hợp hệ thống', 'System integration', 'Trao đổi dữ liệu với phần mềm quản lý sẵn có của doanh nghiệp.', 'Data exchange with the enterprise software already in place.')]
    cc = ''.join(f'<div class="cap"><div class="cn">{i + 1:02d}</div><div><div class="vi">{a}</div><div class="en">{b}</div><p>{c}</p><p class="e">{d}</p></div></div>' for i, (a, b, c, d) in enumerate(caps))
    steps = [('Khảo sát', 'Survey'), ('Thiết kế', 'Design'), ('Lập trình', 'Development'), ('Kiểm thử', 'Testing'), ('Triển khai', 'Deployment'), ('Bảo trì', 'Maintenance')]
    st = ''.join(f'<div class="st s{i}"><b>{a}</b><i>{b}</i></div>' for i, (a, b) in enumerate(steps))
    return f'''<section class="page inner">{band("03", "PHẦN MỀM CÔNG NGHIỆP", "Industrial Software")}
<div class="abs lead"><p class="vi">DTS phát triển phần mềm cho nhà máy: từ thu thập dữ liệu tại thiết bị đến màn hình giám sát và báo cáo cho người quản lý.</p>
<p class="en">DTS builds software for factories: from data acquisition at the device to monitoring screens and management reports.</p></div>
<div class="abs dash">{dashboard()}</div>
<div class="abs caps">{cc}</div>
<div class="abs proc"><div class="ph"><b>QUY TRÌNH THỰC HIỆN</b> <i>/ Delivery process</i></div><div class="sts">{st}</div></div>{footer(4)}</section>'''


CSS = f'''
@page {{ size: 210mm 297mm; margin: 0 }}
* {{ box-sizing: border-box }}
html, body {{ margin: 0; background: #777 }}
body {{ font-family: 'Fira Sans', sans-serif; color: {INK}; -webkit-print-color-adjust: exact; print-color-adjust: exact }}
.page {{ width: 210mm; height: 297mm; position: relative; overflow: hidden; background: #fff; page-break-after: always; margin: 0 auto }}
.abs {{ position: absolute }}
svg.abs {{ left: 0; top: 0 }}
p {{ margin: 0 }}
/* bìa */
.cover .yr {{ right: 14mm; top: 11mm; font: 800 13pt Montserrat; letter-spacing: 3px; color: #fff; border: 1.2pt solid {CYAN}; padding: 1.6mm 4mm; border-radius: 1.5mm }}
.cover .plate {{ left: 0; top: 178mm; background: #fff; padding: 5mm 9mm 5mm 16mm; border-radius: 0 4mm 4mm 0; box-shadow: 0 2mm 6mm rgba(0,0,0,.25) }}
.cover .plate img {{ height: 25mm; display: block }}
.cover .ctitle {{ left: 16mm; top: 222mm; right: 14mm }}
.cover .t1 {{ font: 800 36.0pt Montserrat; color: {AMBER}; letter-spacing: 1px; line-height: 1.12; text-shadow: 0 1mm 0 rgba(0,0,0,.18) }}
.cover .t2 {{ font: 800 25pt Montserrat; color: #fff; letter-spacing: 1.5px; margin-top: 1mm }}
.cover .t3 {{ font: 600 10.5pt 'Fira Sans'; color: #fff; margin-top: 7mm }}
.cover .t4 {{ font: italic 400 9.5pt 'Fira Sans'; color: #CFE9FF; margin-top: 1.2mm }}
.cover .cfoot {{ left: 16mm; bottom: 9mm; font: 700 7.6pt Montserrat; letter-spacing: 1.2px; color: #fff; opacity: .92 }}
/* chân trang */
.foot {{ left: 14mm; right: 14mm; bottom: 8mm; display: flex; align-items: center; gap: 5mm; border-top: .6pt solid #C9D0E6; padding-top: 3mm }}
.foot .pg {{ font: italic 600 9pt 'Fira Sans'; color: {IND} }}
.foot .ft {{ margin-left: auto; font: 500 7.6pt Montserrat; color: {GREY}; letter-spacing: .6px }}
.foot svg {{ height: 5mm; width: 20mm }}
/* dải tiêu đề trang ruột */
.band {{ left: 0; top: 0; width: 100%; height: 31mm; display: flex; align-items: center; color: #fff }}
.band .no {{ position: relative; margin-left: 14mm; width: 17mm; height: 17mm; background: {AMBER}; color: {NAVY}; font: 800 18.0pt Montserrat; display: flex; align-items: center; justify-content: center; border-radius: 1.5mm }}
.band .bt {{ position: relative; margin-left: 5mm }}
.band .vi {{ font: 800 18.0pt Montserrat; letter-spacing: .6px; line-height: 1.15 }}
.band .en {{ font: italic 600 11pt Montserrat; color: #BFE9FF; margin-top: .6mm }}
/* giới thiệu */
.intro .itop {{ left: 0; top: 0; width: 100%; height: 98mm }}
.intro .iplate {{ left: 50%; top: 14mm; transform: translateX(-50%); background: #fff; padding: 5mm 9mm; border-radius: 3mm; box-shadow: 0 2mm 7mm rgba(0,0,0,.3) }}
.intro .iplate img {{ height: 27mm; display: block }}
.intro .ih {{ left: 0; right: 0; top: 60mm; text-align: center }}
.intro .ih .vi {{ font: 800 24.5pt Montserrat; color: #fff; letter-spacing: 1.5px }}
.intro .ih .en {{ font: italic 700 15pt Montserrat; color: {AMBER}; letter-spacing: 2px; margin-top: 1mm }}
.igrid {{ left: 16mm; right: 16mm; top: 107mm; display: grid; grid-template-columns: 1fr 1fr; gap: 8mm 12mm }}
.facts {{ left: 16mm; right: 16mm; top: 243mm; background: {PALE}; border-left: 1.6mm solid {AMBER}; padding: 4mm 6mm; display: grid; grid-template-columns: 1fr 1fr; gap: 2.2mm 10mm }}
.facts div {{ font: 400 9pt/1.35 'Fira Sans' }} .facts b {{ display: block; font: 700 7.4pt Montserrat; color: {IND}; letter-spacing: .5px; text-transform: uppercase }} .facts .w {{ grid-column: 1 / 3 }}
.it .tag {{ display: inline-flex; align-items: center; gap: 3mm; background: {IND}; color: #fff; padding: 1.6mm 9mm 1.6mm 4mm; clip-path: polygon(0 0, calc(100% - 5mm) 0, 100% 50%, calc(100% - 5mm) 100%, 0 100%); margin-bottom: 3.5mm }}
.it:nth-child(even) .tag {{ background: {ROYAL} }}
.it .tag span {{ font: 800 12.2pt Montserrat; letter-spacing: 1px }}
.it .tag svg {{ display: block }}
.it .vi {{ font: 400 10.3pt/1.5 'Fira Sans' }}
.it .en {{ font: italic 400 9pt/1.45 'Fira Sans'; color: {GREY}; margin-top: 2.5mm }}
/* lĩnh vực */
.rows {{ left: 14mm; right: 14mm; top: 40mm; display: flex; flex-direction: column; gap: 8mm }}
.row {{ display: flex; height: 73mm; background: {PALE}; border-radius: 2.5mm; overflow: hidden }}
.row.alt {{ flex-direction: row-reverse }}
.row .art {{ position: relative; width: 89mm; flex: none }}
.row .art svg {{ display: block }}
.row .num {{ position: absolute; left: 0; top: 0; background: {AMBER}; color: {NAVY}; font: 800 14.4pt Montserrat; padding: .5mm 4mm 1mm; border-radius: 0 0 2mm 0 }}
.row.alt .num {{ left: auto; right: 0; border-radius: 0 0 0 2mm }}
.row .txt {{ flex: 1; padding: 5mm 8mm; display: flex; flex-direction: column; justify-content: center }}
.row .hd {{ display: flex; align-items: center; gap: 4mm; margin-bottom: 3mm }}
.row .ic {{ width: 12.5mm; height: 12.5mm; background: {IND}; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none }}
.row .hd .vi {{ font: 800 11.2pt Montserrat; white-space: nowrap; color: {IND}; letter-spacing: .4px; line-height: 1.15 }}
.row .hd .en {{ font: italic 700 9.5pt Montserrat; color: {ROYAL} }}
.row ul {{ margin: 0; padding: 0; list-style: none }}
.row li {{ font: 400 9.8pt/1.35 'Fira Sans'; padding-left: 4.5mm; position: relative; margin-bottom: 2mm }}
.row li::before {{ content: ''; position: absolute; left: 0; top: 1.5mm; width: 2mm; height: 2mm; background: {AMBER} }}
.row li i {{ display: block; font-size: 8.3pt; color: {GREY} }}
/* phần mềm */
.lead {{ left: 14mm; right: 14mm; top: 38mm; border-left: 1.6mm solid {AMBER}; padding-left: 5mm }}
.lead .vi {{ font: 500 11.5pt/1.45 'Fira Sans' }}
.lead .en {{ font: italic 400 9.6pt/1.45 'Fira Sans'; color: {GREY}; margin-top: 1.5mm }}
.dash {{ left: 14mm; right: 14mm; top: 66mm; filter: drop-shadow(0 2mm 4mm rgba(18,21,74,.22)) }}
.caps {{ left: 14mm; right: 14mm; top: 175mm; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm 9mm }}
.cap {{ display: flex; gap: 4mm }}
.cap .cn {{ font: 800 15.8pt Montserrat; color: {CYAN}; line-height: 1; width: 11mm; flex: none; border-top: 1.2mm solid {IND}; padding-top: 1.5mm }}
.cap .vi {{ font: 700 11pt 'Fira Sans'; color: {IND} }}
.cap .en {{ font: italic 600 8.6pt Montserrat; color: {ROYAL}; margin-bottom: 1.2mm }}
.cap p {{ font: 400 9.3pt/1.4 'Fira Sans' }}
.cap p.e {{ font-style: italic; font-size: 8.3pt; color: {GREY} }}
.proc {{ left: 14mm; right: 14mm; top: 247mm }}
.proc .ph {{ font: 800 9.4pt Montserrat; color: {IND}; letter-spacing: .5px; margin-bottom: 3mm }}
.proc .ph i {{ font: italic 600 9pt Montserrat; color: {ROYAL}; letter-spacing: 0 }}
.sts {{ display: flex }}
.st {{ flex: 1; height: 15mm; margin-left: -3.2mm; padding-left: 5mm; display: flex; flex-direction: column; justify-content: center; align-items: center; color: #fff; clip-path: polygon(0 0, calc(100% - 4.5mm) 0, 100% 50%, calc(100% - 4.5mm) 100%, 0 100%, 4.5mm 50%) }}
.st:first-child {{ margin-left: 0; clip-path: polygon(0 0, calc(100% - 4.5mm) 0, 100% 50%, calc(100% - 4.5mm) 100%, 0 100%) }}
.st b {{ font: 700 9.6pt 'Fira Sans' }} .st i {{ font: italic 500 7.6pt Montserrat; opacity: .92 }}
.s0 {{ background: {NAVY} }} .s1 {{ background: {IND} }} .s2 {{ background: #1A52BC }} .s3 {{ background: {ROYAL} }} .s4 {{ background: #2E8FE6 }} .s5 {{ background: {CYAN}; color: {NAVY} }}
'''


# ---------- bản 2: ba nhóm lĩnh vực, trang giải pháp giám sát điện năng ----------
def meter(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="0" y="0" width="60" height="78" rx="5" fill="#081633" stroke="{CYAN}" stroke-width="2"/>'
            f'<rect x="9" y="10" width="42" height="20" rx="2" fill="{CYAN}" opacity=".25" stroke="{CYAN}"/><rect x="14" y="17" width="24" height="6" fill="#FFFFFF"/>'
            f'<circle cx="30" cy="46" r="8" fill="none" stroke="{AMBER}" stroke-width="2"/><path d="M30,46 L35,41" stroke="{AMBER}" stroke-width="2"/>'
            + ''.join(f'<rect x="{9 + i * 11}" y="64" width="7" height="8" fill="{CYAN}"/>' for i in range(4)) + '</g>')


def gateway(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><path d="M14,0 V-22 M66,0 V-16" stroke="{CYAN}" stroke-width="2.4"/><circle cx="14" cy="-24" r="3" fill="{AMBER}"/><circle cx="66" cy="-18" r="3" fill="{CYAN}"/>'
            f'<rect x="0" y="0" width="80" height="50" rx="5" fill="#081633" stroke="{CYAN}" stroke-width="2"/>'
            + ''.join(f'<circle cx="{14 + i * 11}" cy="14" r="3" fill="{AMBER if i == 0 else CYAN}"/>' for i in range(4))
            + f'<text x="40" y="38" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="11" fill="#FFFFFF" letter-spacing="1">GATEWAY</text></g>')


def server(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">' + ''.join(f'<rect x="0" y="{i * 24}" width="64" height="19" rx="3" fill="#081633" stroke="{CYAN}" stroke-width="2"/><circle cx="11" cy="{i * 24 + 9.5}" r="2.6" fill="{AMBER if i == 0 else CYAN}"/><rect x="22" y="{i * 24 + 7}" width="32" height="5" rx="2.5" fill="{CYAN}" opacity=".7"/>' for i in range(3)) + '</g>')


def screen(x, y, s=1.0):
    pts = load_curve(8, 10, 68, 30, 16, 4)
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="0" y="0" width="84" height="54" rx="4" fill="#081633" stroke="{CYAN}" stroke-width="2"/><polyline points="{poly(pts)}" fill="none" stroke="{AMBER}" stroke-width="2"/>'
            f'<path d="M30,54 V64 H54 V54 M20,66 H64" stroke="{CYAN}" stroke-width="2" fill="none"/></g>')


def arrow(x1, y, x2):
    return f'<path d="M{x1},{y} H{x2 - 7}" stroke="{AMBER}" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M{x2 - 9},{y - 6} L{x2},{y} L{x2 - 9},{y + 6} Z" fill="{AMBER}"/>'


def art(kind):
    """Hình minh họa cho từng nhóm, khung 300x243."""
    bg = f'<rect width="300" height="243" fill="{NAVY}"/>' + pcb(300, 243, {'prod': 21, 'svc': 8, 'en': 64}[kind], bundles=6, op=.22, g=10, sw=1)
    if kind == 'prod':
        body = (meter(20, 96, .95) + arrow(84, 132, 112) + gateway(114, 108, .95) + arrow(196, 132, 222) + screen(224, 104, .78)
                + f'<g font-family="Montserrat" font-weight="700" font-size="9" fill="{CYAN}" letter-spacing="1" text-anchor="middle"><text x="48" y="192">CÔNG TƠ</text><text x="152" y="192">GATEWAY</text><text x="257" y="192">WEB</text></g>'
                + hud_bars(196, 30, 84, 54, [.4, .7, .55, .9, .65]) + hud_chart(84, 30, 100, 54, 4))
    elif kind == 'svc':
        cols = ''.join(f'<rect x="{214 + i * 27}" y="150" width="21" height="58" rx="3" fill="#081633" stroke="{CYAN}" stroke-width="1.6"/><circle cx="{224.5 + i * 27}" cy="161" r="3.4" fill="{AMBER if i % 2 == 0 else CYAN}"/>' + ''.join(f'<rect x="{218.5 + i * 27}" y="{172 + j * 9}" width="12" height="4" fill="{CYAN}" opacity=".7"/>' for j in range(3)) for i in range(3))
        body = (f'<g fill="none" stroke="{CYAN}" stroke-width="1.6"><path d="M0,104 H70 L92,118 H104"/><path d="M0,120 H104"/><path d="M0,136 H70 L92,122"/><path d="M184,104 H230 L250,84 H300"/><path d="M184,120 H196"/></g>'
                + chip(144, 120, 78, 'MCU') + hud_code(14, 22, 96, 42, 2) + cols)
    else:
        pts = load_curve(26, 62, 190, 104, 30, 9)
        body = (f'<rect x="16" y="44" width="212" height="152" rx="6" fill="#081633" fill-opacity=".55" stroke="{CYAN}" stroke-opacity=".7"/>'
                + ''.join(f'<path d="M26,{74 + i * 30} H216" stroke="{CYAN}" stroke-opacity=".2"/>' for i in range(4))
                + f'<polygon points="{poly(pts)} 216,184 26,184" fill="{CYAN}" opacity=".2"/><polyline points="{poly(pts)}" fill="none" stroke="{CYAN}" stroke-width="2.2"/>'
                + f'<path d="M26,98 H216" stroke="{AMBER}" stroke-width="1.6" stroke-dasharray="6 5"/>' + hud_gauge(262, 104, 24, .58)
                + f'<path d="M264,146 L252,164 H262 L259,180 L274,159 H264 Z" fill="{AMBER}"/>')
    return f'<svg viewBox="0 0 300 243" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">{bg}{body}</svg>'


def fields():
    rows = [
        ('01', 'chip', 'prod', 'SẢN PHẨM VÀ NỀN TẢNG SỐ', 'Products and Digital Platform',
         ['Gateway thu thập dữ liệu công tơ điện', 'Nền tảng web quản lý dữ liệu điện năng', 'Báo cáo, cảnh báo cho người quản lý', 'Thiết bị và phần mềm thương hiệu DTS'],
         ['Gateways collecting data from electricity meters', 'Web platform for managing and monitoring power data', 'Reports, alarms and data sharing for managers', 'DTS-branded devices and software']),
        ('02', 'code', 'svc', 'DỊCH VỤ KỸ THUẬT', 'Engineering Services',
         ['Phần mềm công nghiệp theo yêu cầu', 'Lập trình nhúng, thiết kế mạch, firmware', 'Tự động hóa điện: PLC, HMI, SCADA', 'Tích hợp với hệ thống sẵn có của nhà máy'],
         ['Custom industrial software development', 'Embedded programming, circuit and firmware design', 'Electrical automation: PLC, HMI, SCADA', 'Integration with existing plant systems']),
        ('03', 'energy', 'en', 'GIẢI PHÁP NĂNG LƯỢNG', 'Energy Solutions',
         ['Kiểm toán năng lượng nhà máy, doanh nghiệp', 'Triển khai hệ thống giám sát năng lượng', 'Đo kiểm, phân tích, giải pháp tiết kiệm', 'Theo dõi hiệu quả sau triển khai'],
         ['Energy audits for factories and enterprises', 'Deployment of energy monitoring systems', 'Measurement, analysis and saving measures', 'Implementation and follow-up of results']),
    ]
    out = ''
    for i, (no, ic, a, vi, en, lv, le) in enumerate(rows):
        lis = ''.join(f'<li>{x}<i>{y}</i></li>' for x, y in zip(lv, le))
        out += (f'<div class="row {"alt" if i % 2 else ""}"><div class="art">{art(a)}<div class="num">{no}</div></div>'
                f'<div class="txt"><div class="hd"><span class="ic">{icon(ic, 30, "#FFFFFF", 3)}</span><div><div class="vi">{vi}</div><div class="en">{en}</div></div></div><ul>{lis}</ul></div></div>')
    return f'<section class="page inner">{band("02", "LĨNH VỰC HOẠT ĐỘNG", "Business Fields")}<div class="abs rows">{out}</div>{footer(3)}</section>'


def architecture():
    nodes = [(meter, 'Công tơ điện', 'Electricity meters', 46, 30), (gateway, 'DTS Gateway', 'Data collection', 208, 50), (server, 'Máy chủ web', 'Web server', 398, 36), (screen, 'Người dùng', 'Web and mobile users', 566, 40)]
    g = ''.join(fn(x, y) for fn, _, _, x, y in nodes)
    lab = ''.join(f'<text x="{cx}" y="136" text-anchor="middle" font-family="Fira Sans" font-weight="700" font-size="13" fill="#FFFFFF">{a}</text><text x="{cx}" y="152" text-anchor="middle" font-family="Montserrat" font-style="italic" font-weight="600" font-size="10" fill="#BFE9FF">{b}</text>'
                  for (_, a, b, _, _), cx in zip(nodes, [76, 248, 430, 608]))
    return (f'<svg viewBox="0 0 700 168" width="100%"><rect width="700" height="168" rx="8" fill="{NAVY}"/>' + pcb(700, 168, 77, bundles=8, op=.18, g=10, sw=1)
            + g + arrow(116, 70, 198) + arrow(298, 70, 388) + arrow(472, 70, 556) + lab + '</svg>')


def software():
    caps = [('Thu thập dữ liệu công tơ', 'Meter data acquisition', 'Gateway đọc dữ liệu điện từ công tơ đo đếm và gửi về máy chủ.', 'The gateway reads power data from meters and sends it to the server.'),
            ('Quản lý dữ liệu trên web', 'Web-based data management', 'Dữ liệu được lưu trữ tập trung, truy cập qua trình duyệt.', 'Data is stored centrally and accessed through a browser.'),
            ('Giám sát và cảnh báo', 'Monitoring and alarms', 'Theo dõi điện năng, công suất theo thời gian; cảnh báo khi vượt ngưỡng.', 'Track energy and power over time; alarms when thresholds are exceeded.'),
            ('Báo cáo điện năng', 'Energy reports', 'Báo cáo theo ca, ngày, tháng phục vụ quản lý và kiểm toán năng lượng.', 'Shift, daily and monthly reports for management and energy audits.')]
    cc = ''.join(f'<div class="cap"><div class="cn">{i + 1:02d}</div><div><div class="vi">{a}</div><div class="en">{b}</div><p>{c}</p><p class="e">{d}</p></div></div>' for i, (a, b, c, d) in enumerate(caps))
    head = band("03", "GIẢI PHÁP GIÁM SÁT ĐIỆN NĂNG", "Power Monitoring Solution")
    return (f'<section class="page inner">{head}'
            '<div class="abs lead"><p class="vi">DTS phát triển thiết bị gateway kết nối công tơ đo đếm và nền tảng web quản lý dữ liệu điện năng cho nhà máy, doanh nghiệp.</p>'
            '<p class="en">DTS develops a gateway that connects to electricity meters and a web platform that manages power data for factories and enterprises.</p></div>'
            f'<div class="abs arch">{architecture()}</div><div class="abs dash2">{dashboard()}</div><div class="abs caps caps2">{cc}</div>{footer(4)}</section>')


CSS += f"""
.arch {{ left: 14mm; right: 14mm; top: 64mm }}
.dash2 {{ left: 31mm; right: 31mm; top: 114mm; filter: drop-shadow(0 2mm 4mm rgba(11,27,63,.22)) }}
.caps2 {{ top: 206mm }}
"""



# ---------- bản 3: bìa trừu tượng "từ tín hiệu đến dữ liệu" ----------
def flow_lines(W=794, top=70, n=36):
    """Dải đường chảy: bên trái là các vạch thẳng (vạch của logo), giữa xoắn thành dòng dữ liệu,
    bên phải tan thành các điểm rời (số hóa)."""
    r = random.Random(12); out = []
    def ss(a, b, x):
        t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
    for i in range(n):
        k = i - (n - 1) / 2
        pts = []
        for x in range(-4, W + 5, 4):
            t = ss(90, 360, x)
            y_line = top + 150 + i * 8.6
            yc = top + 300 + 62 * math.sin((x - 260) / 168) - 46 * ss(430, 794, x)
            rad = 132 - 34 * math.sin((x - 120) / 240)
            y_rib = yc + rad * math.sin(x / 176 + k * 0.074 + 0.5)
            pts.append((x, y_line * (1 - t) + y_rib * t))
        cut = r.randint(520, 700)
        solid = [p for p in pts if p[0] <= cut]; dots = [p for p in pts if p[0] >= cut]
        key = i % 7 == 3                      # năm vạch chính, ứng với năm vạch của logo
        amber = i == 17
        col = AMBER if amber else ('#FFFFFF' if key else CYAN)
        sw = 2.2 if (key or amber) else 1
        op = 1 if (key or amber) else .55
        out.append(f'<polyline points="{poly(solid)}" fill="none" stroke="{col}" stroke-width="{sw}" opacity="{op}" stroke-linecap="round"/>')
        out.append(f'<polyline points="{poly(dots)}" fill="none" stroke="{col}" stroke-width="{sw + 1.2}" opacity="{op}" stroke-linecap="round" stroke-dasharray="0.1 {9 if key or amber else 11}"/>')
        if key or amber:
            out.append(f'<circle cx="{solid[-1][0]}" cy="{solid[-1][1]:.1f}" r="4.5" fill="{NAVY}" stroke="{col}" stroke-width="2"/>')
    return ''.join(out)


def dot_matrix(x0, y0, cols, rows, gap=15):
    out = ''
    for c in range(cols):
        for rr in range(rows):
            o = (c / cols) * (1 - rr / rows) * .55
            if o > .04: out += f'<circle cx="{x0 + c * gap}" cy="{y0 + rr * gap}" r="1.5" fill="{CYAN}" opacity="{o:.2f}"/>'
    return out


def cover():
    W, H = 794, 1123
    art = (f'<svg class="abs" viewBox="0 0 {W} {H}" width="100%" height="100%" preserveAspectRatio="none">'
           f'<defs><linearGradient id="c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050D24"/><stop offset=".6" stop-color="{NAVY}"/><stop offset="1" stop-color="#123A8C"/></linearGradient>'
           f'<radialGradient id="c2" cx=".58" cy=".38" r=".55"><stop offset="0" stop-color="{ROYAL}" stop-opacity=".55"/><stop offset="1" stop-color="{ROYAL}" stop-opacity="0"/></radialGradient>'
           f'<linearGradient id="c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{IND}"/><stop offset="1" stop-color="{ROYAL}"/></linearGradient></defs>'
           f'<rect width="{W}" height="{H}" fill="url(#c1)"/><rect width="{W}" height="760" fill="url(#c2)"/>'
           + dot_matrix(470, 40, 22, 9)
           + flow_lines()
           + f'<polygon points="0,742 {W},640 {W},{H} 0,{H}" fill="url(#c3)"/>'
           + f'<polygon points="0,742 {W},640 {W},648 0,750" fill="{CYAN}"/>'
           + '</svg>')
    return f'''<section class="page cover c3">{art}
<div class="abs plate"><img src="{LOGO}" alt="DTS Industrial Digital"></div>
<div class="abs ctitle"><div class="t0">2026</div><div class="t1">HỒ SƠ NĂNG LỰC</div><div class="t2">COMPANY PROFILE</div><div class="rule"></div>
<div class="t3">Sản phẩm và nền tảng số &nbsp;|&nbsp; Dịch vụ kỹ thuật &nbsp;|&nbsp; Giải pháp năng lượng</div>
<div class="t4">Products and Digital Platform &nbsp;|&nbsp; Engineering Services &nbsp;|&nbsp; Energy Solutions</div></div>
<div class="abs cfoot">Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</div>
</section>'''


CSS += f"""
.c3 .plate {{ left: 16mm; top: 14mm; background: #fff; padding: 4.5mm 7mm; border-radius: 2mm; box-shadow: none }}
.c3 .plate img {{ height: 21mm }}
.c3 .ctitle {{ left: 16mm; right: 16mm; top: 209mm }}
.c3 .t0 {{ font: 500 11pt Montserrat; letter-spacing: 4px; color: {CYAN} }}
.c3 .t1 {{ font: 800 37pt/1.2 Montserrat; color: #fff; letter-spacing: 0; text-shadow: none; margin-top: 2mm }}
.c3 .t2 {{ font: 500 15pt Montserrat; color: {AMBER}; letter-spacing: 5px; margin-top: 1.5mm }}
.c3 .rule {{ width: 22mm; height: 1.2mm; background: {AMBER}; margin: 7mm 0 6mm }}
.c3 .t3 {{ font: 500 10.5pt 'Fira Sans'; color: #fff; margin-top: 0 }}
.c3 .t4 {{ font: italic 400 9.5pt 'Fira Sans'; color: #C9E6FF; margin-top: 1.4mm }}
.c3 .cfoot {{ left: 16mm; bottom: 10mm; font: 500 8.6pt 'Fira Sans'; letter-spacing: .2px; color: #fff; opacity: .9; text-transform: none }}
"""


html = f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>DTS – Hồ sơ năng lực (bản thử)</title><style>{CSS}</style></head><body>{cover()}{intro()}{fields()}{software()}</body></html>'
(HERE / 'hsnl.html').write_text(html, encoding='utf-8')
print('wrote', HERE / 'hsnl.html', len(html))
