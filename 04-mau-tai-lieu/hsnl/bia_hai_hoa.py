"""Bìa hợp nhất, đợt làm lại cho hài hòa giữa nửa trên và nửa dưới.
Chạy: python bia_hai_hoa.py  ->  bia-hai-hoa.html, bia-hai-hoa.pdf, xem-truoc/bia-18..21.png"""
import math, random, pathlib, sys
import build as B
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
W, H = 794, 1123
IND, NAVY, ROYAL, CYAN, AMBER = B.IND, B.NAVY, B.ROYAL, B.CYAN, B.AMBER
DARK = dict(core_bg=NAVY, ring='#FFFFFF', ray=CYAN, key='#FFFFFF', thin=CYAN, node='#FFFFFF', node_bg=NAVY, fine=CYAN)
LIGHT = dict(core_bg='#FFFFFF', ring=IND, ray=ROYAL, key=IND, thin='#7FB2F0', node=IND, node_bg='#FFFFFF', fine='#7FB2F0')


def day_profile(t):
    d = t * 24
    return max(.06, .2 + .62 / (1 + math.exp(-(d - 6.5) * 1.5)) - .56 / (1 + math.exp(-(d - 21.5) * 1.4)) - .2 * math.exp(-((d - 12) ** 2) / .8))


def sun(cx, cy, c, nodes, flow_y, glow=True):
    """Mặt trời - con mắt - mặt đồng hồ 24 giờ, có dòng chảy đi vào và mạng nút đi ra."""
    r = random.Random(5); out = []
    P = lambda rr, a: (cx + rr * math.cos(math.radians(a)), cy + rr * math.sin(math.radians(a)))
    if glow:
        out.append(f'<defs><radialGradient id="sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{AMBER}" stop-opacity=".5"/><stop offset=".45" stop-color="{AMBER}" stop-opacity=".08"/><stop offset="1" stop-color="{AMBER}" stop-opacity="0"/></radialGradient></defs><circle cx="{cx}" cy="{cy}" r="250" fill="url(#sg)"/>')
    n = 13                                                   # dòng chảy: 5 vạch chính + 8 vạch mảnh
    for i in range(n):
        y0 = flow_y[0] + i * (flow_y[1] - flow_y[0]) / (n - 1)
        ex, ey = P(124, 246 - i * 3.8)
        key = i % 3 == 0
        out.append(f'<path d="M0,{y0:.1f} C{cx * .45:.0f},{y0:.1f} {ex - 120:.0f},{ey - 30:.1f} {ex:.1f},{ey:.1f}" fill="none" stroke="{c["key"] if key else c["thin"]}" stroke-width="{2 if key else 1}" opacity="{1 if key else .6}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="124" fill="none" stroke="{c["fine"]}" stroke-width="1.2" opacity=".9"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="246" fill="none" stroke="{c["fine"]}" stroke-width="1" opacity=".6" stroke-dasharray="2 7"/>')
    for k in range(0, 73):                                   # 24 giờ phụ tải thành tia
        t = k / 72; a = 180 + t * 180
        v = day_profile(t) + r.uniform(-.03, .03)
        x1, y1 = P(136, a); x2, y2 = P(136 + 12 + 84 * v, a)
        if a >= 250: out.append(f'<path d="M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}" stroke="{c["ray"]}" stroke-width="3.4" stroke-linecap="round" opacity="{.45 + .5 * v:.2f}"/>')
        if k % 18 == 0:
            x3, y3 = P(246, a); x4, y4 = P(264, a)
            out.append(f'<path d="M{x3:.1f},{y3:.1f} L{x4:.1f},{y4:.1f}" stroke="{c["key"]}" stroke-width="2.2"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="96" fill="{c["core_bg"]}" stroke="{c["ring"]}" stroke-width="2.4"/><circle cx="{cx}" cy="{cy}" r="60" fill="{AMBER}"/>')
    sx, sy = P(246, 304)
    pts = [(sx, sy)] + list(nodes)
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    out.append(f'<path d="{d}" fill="none" stroke="{c["node"]}" stroke-width="1.6"/>')
    out.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="4.5" fill="{c["node_bg"]}" stroke="{c["node"]}" stroke-width="2"/>')
    for (x, y) in nodes:
        out.append(f'<circle cx="{x}" cy="{y}" r="8" fill="{c["node_bg"]}" stroke="{c["node"]}" stroke-width="2.4"/><circle cx="{x}" cy="{y}" r="3" fill="{c["node"]}"/>')
    return ''.join(out)


def hills(c1, c2, c3):
    """Nửa dưới bằng ba lớp cung tròn, cùng họ hình với các vòng của mặt trời."""
    return (f'<circle cx="230" cy="1570" r="990" fill="{c1}"/>'
            f'<circle cx="560" cy="1650" r="1030" fill="{c2}"/>'
            f'<circle cx="380" cy="1990" r="1180" fill="{c3}"/>')


def dark_bg(gx=.5, gy=.45):
    return (f'<defs><linearGradient id="d1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061029"/><stop offset="1" stop-color="#0F2A68"/></linearGradient>'
            f'<radialGradient id="d2" cx="{gx}" cy="{gy}" r=".55"><stop offset="0" stop-color="{ROYAL}" stop-opacity=".45"/><stop offset="1" stop-color="{ROYAL}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#d1)"/><rect width="{W}" height="760" fill="url(#d2)"/>')


def cover18():      # cung tròn, nền tối, tiêu đề trắng
    svg = dark_bg() + sun(397, 590, DARK, ((604, 300), (676, 218), (722, 132)), (236, 452)) + hills('#1668D6', '#1B4DB8', '#163A9A')
    return svg, 'dk', 'w'


def cover19():      # mảng chữ V, mặt trời mọc đúng đỉnh
    v = (f'<polygon points="0,486 397,596 0,664" fill="#1668D6"/><polygon points="794,468 397,596 794,650" fill="#2A86E4"/>'
         f'<defs><linearGradient id="v1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B4DB8"/><stop offset="1" stop-color="#163A9A"/></linearGradient></defs>'
         f'<polygon points="0,664 397,596 794,650 794,{H} 0,{H}" fill="url(#v1)"/>'
         f'<path d="M0,486 L397,596 L794,468" fill="none" stroke="{CYAN}" stroke-width="2.4"/>'
         f'<polygon points="0,{H} 0,900 794,{H}" fill="{NAVY}" opacity=".3"/>')
    svg = dark_bg() + sun(397, 556, DARK, ((604, 280), (676, 198), (722, 112)), (210, 420)) + v
    return svg, 'dk', 'y'


def cover20():      # nền sáng, logo đặt thẳng trên nền trắng
    bg = (f'<defs><linearGradient id="l1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3EEFF"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#l1)"/>')
    svg = bg + sun(397, 590, LIGHT, ((604, 300), (676, 218), (722, 132)), (250, 456), glow=False) + hills('#2A86E4', '#1668D6', '#1B3FA0')
    return svg, 'lt', 'w'


def cover21():      # cung tròn, nền tối, mặt trời lệch trái, tiêu đề vàng
    svg = dark_bg(.4, .45) + sun(300, 596, DARK, ((500, 300), (590, 214), (668, 140)), (236, 456)) + hills('#1668D6', '#1B4DB8', '#163A9A')
    return svg, 'dk', 'y'


CSS = f'''
@page {{ size: 210mm 297mm; margin: 0 }}
* {{ box-sizing: border-box }} html, body {{ margin: 0; background: #777 }}
body {{ font-family: 'Fira Sans', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact }}
.page {{ width: 210mm; height: 297mm; position: relative; overflow: hidden; background: #fff; page-break-after: always; margin: 0 auto }}
.abs {{ position: absolute }} svg.abs {{ left: 0; top: 0 }}
.plate {{ left: 16mm; top: 14mm; background: #fff; padding: 4mm 6mm; border-radius: 2mm }}
.plate img, .bare img {{ height: 21mm; display: block }}
.bare {{ left: 16mm; top: 16mm }}
.yr {{ right: 16mm; top: 16mm; font: 600 12pt Montserrat; letter-spacing: 4px }}
.dk .yr {{ color: #fff }} .lt .yr {{ color: {IND} }}
.ct {{ left: 16mm; right: 16mm; top: 214mm }}
.t1 {{ font: 800 36pt/1.15 Montserrat }}
.w .t1 {{ color: #fff }} .y .t1 {{ color: {AMBER} }}
.t2 {{ font: 600 15pt Montserrat; letter-spacing: 5px; margin-top: 1.5mm }}
.w .t2 {{ color: {AMBER} }} .y .t2 {{ color: #fff }}
.rule {{ width: 20mm; height: 1mm; background: {AMBER}; margin: 6.5mm 0 5.5mm }}
.y .rule {{ background: #fff; opacity: .8 }}
.t3 {{ font: 500 10.5pt 'Fira Sans'; color: #fff }}
.t4 {{ font: italic 400 9.5pt 'Fira Sans'; color: #D3E8FF; margin-top: 1.2mm }}
.cf {{ left: 16mm; bottom: 10mm; font: 500 8.6pt 'Fira Sans'; color: #fff; opacity: .9 }}
'''


def page(fn):
    svg, tone, title = fn()
    logo = f'<div class="abs {"bare" if tone == "lt" else "plate"}"><img src="{B.LOGO}" alt="DTS Industrial Digital"></div>'
    return f'''<section class="page {tone} {title}"><svg class="abs" viewBox="0 0 {W} {H}" width="100%" height="100%" preserveAspectRatio="none">{svg}</svg>
{logo}<div class="abs yr">2026</div>
<div class="abs ct"><div class="t1">HỒ SƠ NĂNG LỰC</div><div class="t2">COMPANY PROFILE</div><div class="rule"></div>
<div class="t3">Sản phẩm và nền tảng số &nbsp;|&nbsp; Dịch vụ kỹ thuật &nbsp;|&nbsp; Giải pháp năng lượng</div>
<div class="t4">Products and Digital Platform &nbsp;|&nbsp; Engineering Services &nbsp;|&nbsp; Energy Solutions</div></div>
<div class="abs cf">Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</div></section>'''


ALL = [('18', cover18), ('19', cover19), ('20', cover20), ('21', cover21)]
html = f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>DTS – Bìa hài hòa</title><style>{CSS}</style></head><body>' + ''.join(page(f) for _, f in ALL) + '</body></html>'
(HERE / 'bia-hai-hoa.html').write_text(html, encoding='utf-8')
out = HERE / 'xem-truoc'; out.mkdir(exist_ok=True)
chrome = sys.argv[1] if len(sys.argv) > 1 else '/usr/bin/google-chrome'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1.5)
    pg.goto((HERE / 'bia-hai-hoa.html').as_uri()); pg.wait_for_timeout(600)
    pg.pdf(path=str(HERE / 'bia-hai-hoa.pdf'), width='210mm', height='297mm', print_background=True, prefer_css_page_size=True)
    for (n, _), el in zip(ALL, pg.query_selector_all('.page')):
        el.screenshot(path=str(out / f'bia-{n}.png'))
    b.close()
print('ok', len(ALL))
