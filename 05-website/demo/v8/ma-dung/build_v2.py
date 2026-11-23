# -*- coding: utf-8 -*-
"""Dựng bản demo v2 từ bản v1: đổi phông, màu, và thay toàn bộ hình đường mạch
bằng mảng hình học + mô-típ "ba tầng" (thiết bị, phần mềm, năng lượng).
Dùng: python build_v2.py index_v1.html index.html
"""
import re, sys

NAVY, B1, B2, B3, B4, CY, AM = '#0B1B3F', '#0F2558', '#12307E', '#1B3FA0', '#1668D6', '#35C2F0', '#FFC21A'
FONT = "'Be Vietnam Pro',Inter,system-ui,sans-serif"


def P(pts, fill, extra=''):
    return '<polygon points="%s" fill="%s"%s/>' % (' '.join('%.1f,%.1f' % p for p in pts), fill, (' ' + extra) if extra else '')


def shade(hexc, k):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return '#%02X%02X%02X' % tuple(max(0, min(255, int(c * k))) for c in (r, g, b))


def tile(cx, cy, w, h, t, top, detail=None, edge=0.35):
    """Một phiến đẳng cự: mặt trên + hai mặt bên, kèm chi tiết trên mặt."""
    def iso(u, v, z=0):
        return (cx + (u - v) * w / 2, cy + (u + v) * h / 2 - z)
    o = [P([(cx - w, cy), (cx, cy + h), (cx, cy + h + t), (cx - w, cy + t)], shade(top, .72)),
         P([(cx, cy + h), (cx + w, cy), (cx + w, cy + t), (cx, cy + h + t)], shade(top, .55)),
         P([iso(-1, -1), iso(1, -1), iso(1, 1), iso(-1, 1)], top,
           'stroke="#fff" stroke-opacity="%s" stroke-width="1"' % edge)]
    s = w / 170.0
    if detail in ('device', 'meter'):
        d = .055
        for i in range(5):
            for j in range(5):
                u, v = -.7 + i * .35, -.7 + j * .35
                if detail == 'device' and abs(u) < .4 and abs(v) < .4:
                    continue
                o.append(P([iso(u - d, v - d), iso(u + d, v - d), iso(u + d, v + d), iso(u - d, v + d)], CY, 'opacity=".85"'))
        if detail == 'device':
            o.append(P([iso(-.3, -.3), iso(.3, -.3), iso(.3, .3), iso(-.3, .3)], '#fff', 'opacity=".92"'))
            o.append(P([iso(-.12, -.12), iso(.12, -.12), iso(.12, .12), iso(-.12, .12)], top))
    elif detail == 'software':
        ends = [.5, .1, .65, -.15, .35]
        for k, e in enumerate(ends):
            v = -.6 + k * .3
            (x1, y1), (x2, y2) = iso(-.7, v), iso(e, v)
            o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%.1f" stroke-linecap="round"/>'
                     % (x1, y1, x2, y2, AM if k == 3 else '#fff', max(2, 5 * s)))
    elif detail == 'solution':
        nodes = [(-.6, 0), (0, -.6), (.6, 0), (0, .6)]
        for u, v in nodes:
            (x1, y1), (x2, y2) = iso(0, 0), iso(u, v)
            o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#fff" stroke-opacity=".8" stroke-width="%.1f"/>' % (x1, y1, x2, y2, max(1.2, 2 * s)))
        ring = [iso(-.6, 0), iso(0, -.6), iso(.6, 0), iso(0, .6)]
        o.append(P(ring, 'none', 'stroke="#fff" stroke-opacity=".4" stroke-width="1" stroke-dasharray="3 5"'))
        d = .11
        for u, v in nodes:
            o.append(P([iso(u - d, v - d), iso(u + d, v - d), iso(u + d, v + d), iso(u - d, v + d)], '#fff'))
        d = .2
        o.append(P([iso(-d, -d), iso(d, -d), iso(d, d), iso(-d, d)], AM))
    elif detail == 'energy':
        f = [.15, .18, .3, .7, .9, .85, .6, .88, .95, .8, .45, .22, .15]
        amp = 78 * s
        top_pts = [iso(-.8 + 1.6 * i / (len(f) - 1), -(-.8 + 1.6 * i / (len(f) - 1)) * 0 + .0, f[i] * amp) for i in range(len(f))]
        # đường chạy dọc theo đường chéo trái-phải của phiến
        top_pts = [(cx - w * .8 + 1.6 * w * i / (len(f) - 1), cy - f[i] * amp) for i in range(len(f))]
        base = [(cx + w * .8, cy), (cx - w * .8, cy)]
        o.append(P(top_pts + base, AM, 'opacity=".2"'))
        o.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="%.1f" stroke-linejoin="round" stroke-linecap="round"/>'
                 % (' '.join('%.1f,%.1f' % p for p in top_pts), AM, max(2, 3 * s)))
        o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>'
                 % (cx - w * .8, cy, cx + w * .8, cy))
        px, py = top_pts[8]
        o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff"/>' % (px, py, max(2.5, 5 * s)))
    return ''.join(o)


def threads(cx, w, y_up, y_low, t, cx_low=None):
    """Hai sợi hổ phách nối góc trái, góc phải của hai phiến chồng nhau."""
    cx_low = cx if cx_low is None else cx_low
    o = ''
    for sg in (-1, 1):
        xa, xb = cx + sg * w, cx_low + sg * w
        o += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>' % (xa, y_up + t, xb, y_low, AM)
        o += '<circle cx="%.1f" cy="%.1f" r="3.2" fill="%s"/>' % ((xa + xb) / 2, (y_up + t + y_low) / 2, AM)
    return o


def hero_art():
    cx, w, h, t = 520, 170, 85, 20
    ys = [185, 312, 439]
    o = ['<svg class="pbg" width="100%%" height="100%%" role="img" aria-label="Ba phần việc của DTS: phần cứng, phần mềm, giải pháp" font-family="%s">' % FONT,
         '<svg viewBox="0 0 800 640" preserveAspectRatio="xMaxYMid slice" width="100%" height="100%">',
         P([(160, 0), (800, 0), (800, 640), (40, 640)], NAVY),
         P([(120, 0), (132, 0), (12, 640), (0, 640)], CY),
         P([(132, 0), (160, 0), (40, 640), (12, 640)], B4),
         P([(800, 0), (800, 640), (330, 640)], B1),
         P([(160, 0), (470, 0), (250, 330)], B2, 'opacity=".75"'),
         P([(800, 0), (610, 0), (800, 230)], B3),
         P([(800, 640), (800, 470), (600, 640)], B2),
         '</svg>',
         '<svg viewBox="185 70 550 505" preserveAspectRatio="xMidYMid meet" x="18%" y="4%" width="80%" height="92%">']
    # vẽ từ dưới lên; phiến giữa lệch sang phải để thấy ba phần tách rời được
    xs = [cx - 22, cx + 30, cx - 22]
    def link(href, label, body):
        return '<a href="%s" aria-label="%s">%s</a>' % (href, label, body)
    o.append(link('#dich-vu', 'Phần cứng', tile(xs[2], ys[2], w, h, t, B2, 'device')))
    o.append(threads(xs[1], w, ys[1], ys[2], t, xs[2]))
    o.append(link('#dich-vu', 'Phần mềm', tile(xs[1], ys[1], w, h, t, B3, 'software')))
    o.append(threads(xs[0], w, ys[0], ys[1], t, xs[1]))
    o.append(link('#giai-phap', 'Giải pháp', tile(xs[0], ys[0], w, h, t, B4, 'solution')))
    labels = [('Giải pháp', 'Solutions'), ('Phần mềm', 'Software'), ('Phần cứng', 'Hardware')]
    lx = cx - 22 - w - 38
    for (vi, en), y, x in zip(labels, ys, xs):
        o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#fff" stroke-opacity=".5"/>' % (x - w - 6, y, lx + 8, y))
        o.append('<text x="%d" y="%d" text-anchor="end" fill="#fff" font-size="16" font-weight="600">%s</text>' % (lx, y + 1, vi))
        o.append('<text x="%d" y="%d" text-anchor="end" fill="#C6DBFF" font-size="12.5" font-style="italic">%s</text>' % (lx, y + 18, en))
    o.append('</svg></svg>')
    return ''.join(o)


def facets(W, H, base, a, b, c):
    return (P([(0, 0), (W, 0), (W, H), (0, H)], base)
            + P([(W, 0), (W, H), (W * .42, H)], a)
            + P([(0, 0), (W * .5, 0), (0, H * .7)], b, 'opacity=".8"')
            + P([(W, 0), (W * .72, 0), (W, H * .45)], c))


def card_art(kind, W=300, H=243):
    o = ['<svg viewBox="0 0 %d %d" width="100%%" height="100%%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' % (W, H)]
    cx, cy = W / 2, H / 2
    if kind == 1:      # sản phẩm: thiết bị + phần mềm nối nhau
        o.append(facets(W, H, NAVY, B1, B2, B3))
        w, h, t = 84, 42, 11
        o.append(tile(cx, cy + 42, w, h, t, B3, 'device'))
        o.append(threads(cx, w, cy - 22, cy + 42, t))
        o.append(tile(cx, cy - 22, w, h, t, B4, 'software'))
    elif kind == 2:    # dịch vụ: ba khối ghép theo yêu cầu
        o.append(facets(W, H, B1, B2, NAVY, B3))
        w, h, t = 52, 26, 9
        o.append(tile(cx, cy - 34, w, h, t, B4, 'software'))
        o.append(tile(cx - 56, cy + 4, w, h, t, B3, 'device'))
        o.append(tile(cx + 56, cy + 4, w, h, t, shade(B4, 1.12), 'solution'))
        o.append(tile(cx, cy + 42, w, h, t, shade(B3, .8), None))
    elif kind == 3:    # năng lượng: một phiến rộng, đường phụ tải đứng trên
        o.append(facets(W, H, B2, B3, B1, B4))
        o.append(tile(cx, cy + 34, 104, 52, 12, shade(B4, 1.05), 'energy'))
    else:              # ảnh thiết bị (trang sản phẩm)
        o.append(facets(W, H, NAVY, B1, B2, B3))
        o.append(tile(cx, cy + 4, 120, 60, 16, B3, 'device'))
    o.append('</svg>')
    return ''.join(o)


def arch():
    W, H = 700, 176
    o = ['<svg viewBox="0 0 %d %d" width="100%%" role="img" aria-label="Sơ đồ: công tơ điện, gateway, máy chủ web, người dùng" font-family="%s">' % (W, H, FONT)]
    xs = [95, 265, 435, 605]
    spec = [(NAVY, 'meter', 'Công tơ điện', 'Electricity meters'), (B2, 'device', 'Gateway', 'Data collection'),
            (B3, 'software', 'Máy chủ web', 'Web server'), (B4, 'energy', 'Người dùng', 'Web and mobile users')]
    y = 62
    for i in range(3):
        x1, x2 = xs[i] + 56, xs[i + 1] - 56
        o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2.4" stroke-dasharray="1 7" stroke-linecap="round"/>' % (x1, y + 4, x2 - 8, y + 4, '#C99700'))
        o.append(P([(x2 - 8, y - 1), (x2 + 1, y + 4), (x2 - 8, y + 9)], '#C99700'))
    for x, (col, det, vi, en) in zip(xs, spec):
        o.append(tile(x, y, 46, 23, 9, col, det, edge=0))
        o.append('<text x="%d" y="132" text-anchor="middle" fill="#0B1B3F" font-size="15.5" font-weight="600">%s</text>' % (x, vi))
        o.append('<text x="%d" y="152" text-anchor="middle" fill="#55607A" font-size="12.5" font-style="italic">%s</text>' % (x, en))
    o.append('</svg>')
    return ''.join(o)


def ph_art():
    return ('<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
            + facets(400, 250, '#E6EBF3', '#DAE1EC', '#EEF1F6', '#CBD6E8') + '</svg>')


def phead_art():
    return ('<svg class="pbg" viewBox="0 0 1440 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">'
            + P([(900, 0), (1440, 0), (1440, 220), (1010, 220)], B1)
            + P([(1090, 0), (1440, 0), (1440, 220), (1200, 220)], B2)
            + P([(1280, 0), (1440, 0), (1440, 220), (1390, 220)], B3)
            + P([(1440, 0), (1380, 0), (1440, 120)], B4)
            + P([(880, 0), (886, 0), (996, 220), (990, 220)], CY)
            + '</svg>')


TEXT = [
    ('<h1>Để nhà máy <em>nhìn thấy điện năng</em> của chính mình.</h1>',
     '<h1>Phần cứng, phần mềm <em>và giải pháp số</em> cho công nghiệp.</h1>'),
    ('<p>DTS thiết kế thiết bị thu thập dữ liệu từ công tơ, phát triển phần mềm đưa dữ liệu lên web, và trực tiếp triển khai tại hiện trường.</p>',
     '<p>DTS thiết kế và chế tạo thiết bị, lập trình phần mềm nhúng, ứng dụng và web, triển khai giải pháp tại nhà máy. Nhận làm trọn gói hoặc từng phần.</p>'),
    ('<a class="btn amber" href="#nang-luong">Xem giải pháp giám sát điện năng</a>',
     '<a class="btn amber" href="#giai-phap">Xem giải pháp và sản phẩm</a>'),
    ('<p>Từ thiết bị đo đếm đến phần mềm quản lý và dịch vụ triển khai, DTS làm chủ cả chuỗi để dữ liệu của nhà máy đi một mạch từ hiện trường lên màn hình.</p>',
     '<p>Mỗi nhóm nhận làm riêng được. Khi cần, cả ba ghép lại thành một giải pháp trọn vẹn do cùng một đội kỹ sư thực hiện.</p>'),
    ('<div class="kick">Giải pháp nổi bật</div><h2>Từ công tơ đến màn hình</h2>',
     '<div class="kick">Giải pháp tiêu biểu: giám sát điện năng</div><h2>Từ công tơ đến màn hình</h2>'),
]

CSS_EXTRA = """
/* ===== v2: chữ, màu, hình ===== */
body{color:#1B2233;font-size:17px;line-height:1.65;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4{letter-spacing:-.015em;line-height:1.22}
a{color:#1B3FA0}
.demo{background:#F2F4F7;color:#4A5266}
.top{border-bottom:1px solid #E3E7EE}
nav a{font-weight:500;border-radius:0;padding:12px 11px}
nav a:hover,nav a.act{background:none;color:#1B3FA0;box-shadow:inset 0 -2px #1B3FA0}
nav a.btn,nav a.btn:hover{box-shadow:none}
.ddm{border-radius:4px;border-color:#E3E7EE}.ddm a:hover{box-shadow:none;background:#F4F6F9}
.btn{border-radius:4px;font-weight:600;font-size:16px}
.hero{background:#fff;color:#1B2233}
.hero .pbg{position:absolute;inset:0 0 0 auto;width:56%;height:100%}
.hgrid{grid-template-columns:1fr 1fr;padding-top:104px;padding-bottom:116px;min-height:600px}
.eyebrow{font-size:15px;font-weight:600;letter-spacing:0;text-transform:none;color:#1B3FA0;display:flex;align-items:center;gap:10px}
.eyebrow::before{content:'';width:28px;height:3px;background:#FFC21A}
.hero h1{font-weight:700;color:#0B1B3F;letter-spacing:-.025em;font-size:clamp(30px,3vw,42px);line-height:1.2}
.hero h1 em{color:#1B3FA0}
.hero p{color:#4A5266;font-size:18px;max-width:none}
.hgrid>div:first-child{max-width:min(480px,40vw)}
.hero .btn.ghost{border-color:#1B3FA0;color:#1B3FA0}.hero .btn.ghost:hover{background:#1B3FA0;color:#fff}
.sec.pale{background:#F4F6F9}
.kick{font-size:15px;font-weight:600;letter-spacing:0;text-transform:none;color:#1B3FA0;display:flex;align-items:center;gap:10px}
.kick::before{content:'';width:28px;height:3px;background:#FFC21A;flex:none}
.shead h2,.split h2,.form h2,.cinfo h2{font-weight:700}
.shead p,.nt p,details p{color:#4A5266}
.gcard{border-radius:6px;border-color:#E3E7EE}
.gcard:hover{transform:none;box-shadow:0 10px 28px rgba(11,27,63,.12)}
.gno{font-weight:700;font-size:18px;border-radius:0;padding:6px 14px}
.gtxt h3{color:#0B1B3F;font-weight:700}
.en{font-weight:500;color:#55607A}
.gtxt li::before{background:#1B3FA0;width:8px;height:2px;top:12px}
.more{font-weight:600}
.arch{border-radius:6px;box-shadow:none;background:#fff;border:1px solid #E3E7EE;padding:18px 8px 6px}
.ben>div{border:0;border-top:3px solid #1B3FA0;border-radius:0;padding:22px 22px 26px}
.ben h3{font-weight:600}.bi{background:none;width:auto;height:auto;justify-content:flex-start}
.steps{gap:22px}
.step,.step:first-child{clip-path:none;margin-left:0;background:none;color:#1B2233;padding:18px 0 0;min-height:0;border-top:3px solid #1B3FA0}
.step.s0{border-color:#0B1B3F}.step.s1{border-color:#12307E}.step.s2{border-color:#1B3FA0}.step.s3{border-color:#1957BE}.step.s4{border-color:#1668D6}
.step b{font-weight:600;font-size:19px;color:#0B1B3F}.step span{color:#4A5266;font-size:15px}
.sn{font-weight:700;font-size:28px;color:#1B3FA0;line-height:1}
.ncard,.pcard{border-radius:6px;border-color:#E3E7EE}
.nt h3,.pt h3{font-weight:600}
.tag{background:#EEF2FB;border-radius:3px;font-weight:600}
.ph{background:#E6EBF3}
.ph span{color:#3A4356;border:1.5px dashed #8C99B3;background:rgba(255,255,255,.85);border-radius:3px;font-weight:500}
.cta{background:linear-gradient(112deg,#0B1B3F 0 58%,#0F2558 58% 74%,#12307E 74% 90%,#1B3FA0 90%)}
.cta h2{font-weight:700}.cta p{color:#D5E2FA}
.phead{background:#0B1B3F}
.phead .pbg{position:absolute;inset:0;width:100%;height:100%}
.phead h1{font-weight:700;letter-spacing:-.02em}.phead .en{color:#C6DBFF}
.media{border-radius:6px;box-shadow:none}
.media.shot{border:1px solid #E3E7EE}
.spec th{background:#F4F6F9}
.sic{border-radius:6px;background:#0B1B3F}
.svc h3{color:#0B1B3F;font-weight:700}
.outs{background:#F4F6F9;border-radius:6px}
.outs b{letter-spacing:0;text-transform:none;font-size:15px;color:#1B3FA0}
.faqh{font-weight:700}
details{border-radius:4px;border-color:#E3E7EE}summary{font-weight:600}
.banner{border-radius:0}
.dic{border-radius:3px;font-weight:700}.dn b{font-weight:600}.dl{border-radius:3px;font-weight:600}
.tagx span{font-weight:700}
.facts{background:#F4F6F9;border-radius:0}.facts b{letter-spacing:0;text-transform:none;font-size:14px}
.form{background:#F4F6F9;border-radius:6px}
input,select,textarea{border-radius:4px;border-color:#B4BDCF}
.fplate{border-radius:4px}.foot h4{letter-spacing:0;font-weight:600}
@media(max-width:980px){
 .hero{display:flex;flex-direction:column}
 .hero .pbg{position:static;order:2;width:100%;height:320px}
 .hgrid{grid-template-columns:1fr;padding-top:48px;padding-bottom:44px;min-height:0}.hgrid>div:first-child{max-width:none}
 .steps{gap:18px}.step,.step:first-child{border-radius:0;padding:14px 0 0}
}
"""


def build(src):
    t = open(src, encoding='utf-8').read()
    t = re.sub(r'</?untrusted-document-[0-9a-f]+>', '', t)
    # phông chữ
    t = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>',
               '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap">', t)
    i, j = t.find('<style>'), t.find('</style>')
    css = t[i:j]
    css = css.replace("font-family:'Fira Sans',system-ui,sans-serif", 'font-family:' + FONT)
    css = css.replace('font-family:Montserrat,system-ui,sans-serif', 'font-family:' + FONT)
    css = re.sub(r'Montserrat,sans-serif', FONT, css)
    css = css.replace('font:800', 'font:700').replace('font-weight:800', 'font-weight:700')
    t = t[:i] + css + CSS_EXTRA + t[j:]
    t = t.replace('font-family="Fira Sans"', 'font-family="%s"' % FONT)
    t = t.replace('<title>DTS – Bản demo website</title>', '<title>DTS – Bản demo website v2</title>')
    # bỏ khung ảnh màn hình trong hero (hình ba tầng thay chỗ)
    t = re.sub(r'<div class="hshot"><svg.*?</svg></div>', '<div></div>', t, count=1, flags=re.S)
    for a, b in TEXT:
        assert a in t, a[:50]
        t = t.replace(a, b, 1)
    cta_old = 'Gửi sơ đồ một sợi hoặc hóa đơn điện, chúng tôi bắt đầu từ đó.'
    out, pos = [], 0
    for m in re.finditer(re.escape(cta_old), t):
        nxt = t[m.end():m.end() + 500]
        keep = 'id="du-an"' in nxt   # mục đứng ngay trước trang Dự án là trang Giải pháp năng lượng
        out.append(t[pos:m.start()] + (cta_old if keep else 'Gửi yêu cầu hoặc mô tả bài toán, chúng tôi bắt đầu từ đó.'))
        pos = m.end()
    t = ''.join(out) + t[pos:]
    n = [0]
    a1, a2, a3, a4 = card_art(1), card_art(2), card_art(3), card_art(4, 400, 250)

    def rep(m):
        n[0] += 1
        s = m.group(0)
        head = s[:160]
        if 'class="pbg"' in head and 'viewBox="0 0 1440 640"' in head:
            return hero_art()
        if 'class="pbg"' in head:
            return phead_art()
        if 'viewBox="0 0 700 168"' in head:
            return arch()
        if 'viewBox="0 0 300 243"' in head:
            k = rep.cards % 3 if rep.cards < 6 else 2
            rep.cards += 1
            return (a1, a2, a3)[k]
        if 'viewBox="0 0 400 250"' in head:
            return ph_art() if 'aria-hidden' in head else a4
        return s
    rep.cards = 0
    t = re.sub(r'<svg.*?</svg>', rep, t, flags=re.S)
    return t


if __name__ == '__main__':
    out = build(sys.argv[1])
    open(sys.argv[2], 'w', encoding='utf-8').write(out)
    print('ok', len(out))
