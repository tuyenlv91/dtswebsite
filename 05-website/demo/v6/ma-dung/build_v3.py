# -*- coding: utf-8 -*-
"""Bản demo v3 = v2 + lớp đồ họa công nghệ (nền tối, phát sáng, kính mờ, dải màu)
+ câu chữ giọng thương mại. Dùng: python build_v3.py index_v1.html index.html
"""
import re, sys, random
import build_v2 as v2
from build_v2 import P, shade, FONT

CY, TEAL, GREEN, AM = '#35C2F0', '#2DD4BF', '#6EE7A8', '#FFC21A'

DEFS = '''<defs>
<linearGradient id="g-hard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2450C4"/><stop offset="1" stop-color="#12307E"/></linearGradient>
<linearGradient id="g-soft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B8AF0"/><stop offset="1" stop-color="#1B3FA0"/></linearGradient>
<linearGradient id="g-sol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FD0F5"/><stop offset=".55" stop-color="#1E86E0"/><stop offset="1" stop-color="#16A6A0"/></linearGradient>
<linearGradient id="g-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35C2F0" stop-opacity=".32"/><stop offset="1" stop-color="#35C2F0" stop-opacity=".02"/></linearGradient>
<linearGradient id="g-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6EE7A8" stop-opacity=".55"/><stop offset="1" stop-color="#6EE7A8" stop-opacity="0"/></linearGradient>
<linearGradient id="g-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#35C2F0"/><stop offset=".5" stop-color="#2DD4BF"/><stop offset="1" stop-color="#6EE7A8"/></linearGradient>
<radialGradient id="g-halo"><stop offset="0" stop-color="#2DD4BF" stop-opacity=".55"/><stop offset="1" stop-color="#2DD4BF" stop-opacity="0"/></radialGradient>
<radialGradient id="g-halo2"><stop offset="0" stop-color="#35C2F0" stop-opacity=".45"/><stop offset="1" stop-color="#35C2F0" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="glow-s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs>'''

EDGE = {'hard': CY, 'soft': '#8FDCFF', 'sol': '#9FF5E6'}


def tile3(cx, cy, w, h, t, kind, detail=None):
    def iso(u, v, z=0):
        return (cx + (u - v) * w / 2, cy + (u + v) * h / 2 - z)
    s = w / 180.0
    top = [iso(-1, -1), iso(1, -1), iso(1, 1), iso(-1, 1)]
    base = {'hard': '#12307E', 'soft': '#1B3FA0', 'sol': '#1668D6'}[kind]
    e = EDGE[kind]
    o = [P([(cx - w, cy), (cx, cy + h), (cx, cy + h + t), (cx - w, cy + t)], shade(base, .7), 'opacity=".95"'),
         P([(cx, cy + h), (cx + w, cy), (cx + w, cy + t), (cx, cy + h + t)], shade(base, .5), 'opacity=".95"'),
         P(top, 'none', 'stroke="%s" stroke-width="%.1f" filter="url(#glow)" opacity=".9"' % (e, 5 * max(s, .5))),
         P(top, 'url(#g-%s)' % kind, 'stroke="%s" stroke-width="1.4"' % e)]
    if detail == 'device' or detail == 'meter':
        d = .05
        for i in range(5):
            for j in range(5):
                u, v = -.7 + i * .35, -.7 + j * .35
                if detail == 'device' and abs(u) < .4 and abs(v) < .4:
                    continue
                o.append(P([iso(u - d, v - d), iso(u + d, v - d), iso(u + d, v + d), iso(u - d, v + d)], '#9FE8FF'))
        if detail == 'device':
            for k in (-.3, .3):   # chân linh kiện
                for q in (-.18, 0, .18):
                    for a, b in (((k, q), (k * 1.6, q)), ((q, k), (q, k * 1.6))):
                        (x1, y1), (x2, y2) = iso(*a), iso(*b)
                        o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#9FE8FF" stroke-opacity=".7" stroke-width="%.1f"/>' % (x1, y1, x2, y2, max(1, 1.6 * s)))
            o.append(P([iso(-.3, -.3), iso(.3, -.3), iso(.3, .3), iso(-.3, .3)], '#0B1B3F', 'stroke="#9FE8FF" stroke-width="1.2"'))
            o.append(P([iso(-.1, -.1), iso(.1, -.1), iso(.1, .1), iso(-.1, .1)], TEAL))
    elif detail == 'software':
        ends = [.5, .1, .65, -.15, .35]
        cols = ['#fff', '#fff', '#BDEBFF', AM, '#fff']
        for k, en in enumerate(ends):
            v = -.6 + k * .3
            (x1, y1), (x2, y2) = iso(-.7 + (.15 if k in (1, 3) else 0), v), iso(en, v)
            o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%.1f" stroke-linecap="round"/>'
                     % (x1, y1, x2, y2, cols[k], max(2, 5 * s)))
    elif detail == 'solution':
        for u, v in ((-.5, -.5), (.5, .5), (0, 0), (.5, -.5), (-.5, .5)):
            x, y = iso(u, v)
            o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff" filter="url(#glow-s)"/>' % (x, y, 7 * s))
            o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff"/>' % (x, y, 3.6 * s))
        ring = [iso(-.5, -.5), iso(.5, -.5), iso(.5, .5), iso(-.5, .5)]
        o.append(P(ring, 'none', 'stroke="#fff" stroke-opacity=".55" stroke-width="1" stroke-dasharray="3 5"'))
    elif detail == 'energy':
        f = [.15, .18, .3, .7, .9, .85, .6, .88, .95, .8, .45, .22, .15]
        amp = 80 * s
        pts = [(cx - w * .8 + 1.6 * w * i / (len(f) - 1), cy - f[i] * amp) for i in range(len(f))]
        o.append(P(pts + [(cx + w * .8, cy), (cx - w * .8, cy)], 'url(#g-area)'))
        pl = ' '.join('%.1f,%.1f' % p for p in pts)
        o.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="%.1f" filter="url(#glow-s)"/>' % (pl, GREEN, max(3, 6 * s)))
        o.append('<polyline points="%s" fill="none" stroke="#D9FFE9" stroke-width="%.1f" stroke-linejoin="round" stroke-linecap="round"/>' % (pl, max(1.6, 2.4 * s)))
        px, py = pts[8]
        o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (px, py, max(2.5, 4.5 * s), AM))
    return ''.join(o)


def beam(cx, w, h, t, y_up, y_low):
    return (P([(cx - w, y_up + t), (cx, y_up + h + t), (cx, y_low + h), (cx - w, y_low)], 'url(#g-beam)')
            + P([(cx, y_up + h + t), (cx + w, y_up + t), (cx + w, y_low), (cx, y_low + h)], 'url(#g-beam)', 'opacity=".6"')
            + ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#9FE8FF" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 6" class="flow"/>'
                      % (x, ya, x, yb) for x, ya, yb in ((cx - w, y_up + t, y_low), (cx + w, y_up + t, y_low), (cx, y_up + h + t, y_low + h))))


def holo(x, y, kind):
    W, H = 96, 64
    o = ['<g class="fl %s">' % kind,
         '<rect x="%d" y="%d" width="%d" height="%d" rx="9" fill="#0B1B3F" fill-opacity=".55" stroke="#fff" stroke-opacity=".38"/>' % (x, y, W, H)]
    if kind == 'h-energy':
        f = [.2, .25, .6, .85, .55, .9, .7, .3, .2]
        pts = [(x + 12 + 72 * i / (len(f) - 1), y + 50 - 34 * f[i]) for i in range(len(f))]
        o.append(P(pts + [(x + 84, y + 52), (x + 12, y + 52)], 'url(#g-area)'))
        o.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' % (' '.join('%.1f,%.1f' % p for p in pts), GREEN))
    elif kind == 'h-auto':
        cxx, cyy = x + W / 2, y + H / 2 + 2
        o.append('<circle cx="%.1f" cy="%.1f" r="19" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5"/>' % (cxx, cyy))
        o.append('<circle cx="%.1f" cy="%.1f" r="19" fill="none" stroke="%s" stroke-width="5" stroke-linecap="round" stroke-dasharray="78 120" transform="rotate(-210 %.1f %.1f)"/>' % (cxx, cyy, AM, cxx, cyy))
        o.append('<circle cx="%.1f" cy="%.1f" r="4.5" fill="#fff"/>' % (cxx, cyy))
    else:
        for i, hh in enumerate((16, 28, 22, 36, 30)):
            o.append('<rect x="%d" y="%d" width="9" height="%d" rx="2" fill="%s"/>' % (x + 15 + i * 14, y + 52 - hh, hh, CY if i != 3 else TEAL))
    o.append('</g>')
    return ''.join(o)


def hero_art():
    cx, w, h, t = 440, 180, 90, 18
    ys = [262, 388, 514]
    random.seed(7)
    o = ['<svg viewBox="0 0 760 650" width="100%%" role="img" aria-label="Ba tầng năng lực của DTS: phần cứng, phần mềm, giải pháp" font-family="%s">' % FONT,
         '<ellipse cx="%d" cy="%d" rx="300" ry="120" fill="url(#g-halo)"/>' % (cx, 560),
         '<ellipse cx="%d" cy="%d" rx="330" ry="200" fill="url(#g-halo2)" opacity=".6"/>' % (cx, 230)]
    for _ in range(26):
        x, y, r = random.uniform(40, 740), random.uniform(20, 620), random.uniform(.8, 2.2)
        o.append('<circle cx="%.0f" cy="%.0f" r="%.1f" fill="%s" opacity="%.2f"/>' % (x, y, r, random.choice(['#fff', CY, TEAL]), random.uniform(.25, .8)))
    o.append('<a href="#dich-vu" aria-label="Phần cứng"><g class="fl f3">' + tile3(cx, ys[2], w, h, t, 'hard', 'device') + '</g></a>')
    o.append(beam(cx, w, h, t, ys[1], ys[2]))
    o.append('<a href="#dich-vu" aria-label="Phần mềm"><g class="fl f2">' + tile3(cx, ys[1], w, h, t, 'soft', 'software') + '</g></a>')
    o.append(beam(cx, w, h, t, ys[0], ys[1]))
    o.append('<a href="#giai-phap" aria-label="Giải pháp"><g class="fl f1">' + tile3(cx, ys[0], w, h, t, 'sol', 'solution') + '</g></a>')
    cards = [(cx - 168, 92, 'h-energy', (cx - 90, ys[0])), (cx - 48, 40, 'h-auto', (cx, ys[0] - 45)), (cx + 72, 92, 'h-data', (cx + 90, ys[0]))]
    for x, y, k, (nx, ny) in cards:
        o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#fff" stroke-opacity=".45" stroke-dasharray="2 5"/>' % (x + 48, y + 64, nx, ny))
    for x, y, k, _ in cards:
        o.append(holo(x, y, k))
    for (vi, en, col), y in zip([('Giải pháp', 'Solutions', TEAL), ('Phần mềm', 'Software', CY), ('Phần cứng', 'Hardware', '#7FA8FF')], ys):
        o.append('<line x1="186" y1="%d" x2="%d" y2="%d" stroke="#fff" stroke-opacity=".35"/>' % (y, cx - w - 8, y))
        o.append('<rect x="20" y="%d" width="166" height="46" rx="23" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".28"/>' % (y - 23))
        o.append('<circle cx="44" cy="%d" r="6" fill="%s"/><circle cx="44" cy="%d" r="11" fill="%s" opacity=".3"/>' % (y, col, y, col))
        o.append('<text x="64" y="%d" fill="#fff" font-size="15.5" font-weight="600">%s</text>' % (y - 1, vi))
        o.append('<text x="64" y="%d" fill="#B9D4FF" font-size="11.5" font-style="italic">%s</text>' % (y + 14, en))
    o.append('</svg>')
    return ''.join(o)


def glow_bg(W, H, base, a, b, c, gx=.72, gy=.35):
    return (v2.facets(W, H, base, a, b, c)
            + '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="url(#g-halo2)"/>' % (W * gx, H * gy, W * .55, H * .6)
            + '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="url(#g-halo)" opacity=".7"/>' % (W * .5, H * .86, W * .5, H * .3))


def card_art(kind, W=300, H=243):
    o = ['<svg viewBox="0 0 %d %d" width="100%%" height="100%%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' % (W, H)]
    cx, cy = W / 2, H / 2
    N, B1, B2, B3 = v2.NAVY, '#0A1F52', '#0F2A6B', '#14378C'
    if kind == 1:
        o.append(glow_bg(W, H, N, B1, B2, B3))
        w, h, t = 84, 42, 10
        o.append(tile3(cx, cy + 46, w, h, t, 'hard', 'device'))
        o.append(beam(cx, w, h, t, cy - 24, cy + 46))
        o.append(tile3(cx, cy - 24, w, h, t, 'soft', 'software'))
    elif kind == 2:
        o.append(glow_bg(W, H, N, B2, B1, B3, .3, .3))
        w, h, t = 52, 26, 8
        o.append(tile3(cx, cy - 36, w, h, t, 'soft', 'software'))
        o.append(tile3(cx - 58, cy + 4, w, h, t, 'hard', 'device'))
        o.append(tile3(cx + 58, cy + 4, w, h, t, 'sol', 'solution'))
        o.append(tile3(cx, cy + 44, w, h, t, 'hard', 'meter'))
    elif kind == 3:
        o.append(glow_bg(W, H, N, B1, B3, B2, .5, .3))
        o.append(tile3(cx, cy + 38, 104, 52, 11, 'sol', 'energy'))
    else:
        o.append(glow_bg(W, H, N, B1, B2, B3, .5, .4))
        o.append(tile3(cx, cy + 6, 124, 62, 15, 'hard', 'device'))
    o.append('</svg>')
    return ''.join(o)


def arch():
    W, H = 700, 186
    o = ['<svg viewBox="0 0 %d %d" width="100%%" role="img" aria-label="Sơ đồ: công tơ điện, gateway, máy chủ web, người dùng" font-family="%s">' % (W, H, FONT)]
    xs = [95, 265, 435, 605]
    spec = [('hard', 'meter', 'Công tơ điện', 'Electricity meters'), ('hard', 'device', 'Gateway', 'Data collection'),
            ('soft', 'software', 'Máy chủ web', 'Web server'), ('sol', 'energy', 'Người dùng', 'Web and mobile users')]
    y = 70
    for x in xs:
        o.append('<ellipse cx="%d" cy="%d" rx="70" ry="34" fill="url(#g-halo2)" opacity=".7"/>' % (x, y + 14))
    for i in range(3):
        x1, x2 = xs[i] + 58, xs[i + 1] - 58
        o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2.6" stroke-dasharray="2 8" stroke-linecap="round" class="flow"/>' % (x1, y + 4, x2 - 8, y + 4, TEAL))
        o.append(P([(x2 - 8, y - 2), (x2 + 2, y + 4), (x2 - 8, y + 10)], GREEN))
    for x, (kind, det, vi, en) in zip(xs, spec):
        o.append(tile3(x, y, 46, 23, 8, kind, det))
        o.append('<text x="%d" y="140" text-anchor="middle" fill="#fff" font-size="15.5" font-weight="600">%s</text>' % (x, vi))
        o.append('<text x="%d" y="160" text-anchor="middle" fill="#A9C4F5" font-size="12.5" font-style="italic">%s</text>' % (x, en))
    o.append('</svg>')
    return ''.join(o)


CAPS = ('<div class="wrap"><div class="caps">'
        + ''.join('<div><b>%s</b><span>%s</span></div>' % p for p in (
            ('Phần mềm', 'Software'), ('Lập trình nhúng', 'Embedded systems'),
            ('Tự động hóa điện', 'Electrical automation'), ('Năng lượng', 'Energy')))
        + '</div></div>')

# (cũ, mới, số lần xuất hiện mong đợi; 0 = thay hết, không kiểm số lần)
COPY = [
    ('Sản phẩm và nền tảng số', 'Thiết bị và phần mềm', 0),
    ('Products and Digital Platform', 'Devices and Software', 0),
    ('<h1>Phần cứng, phần mềm <em>và giải pháp số</em> cho công nghiệp.</h1>',
     '<h1>Kiến tạo giải pháp số, <em>tối ưu năng lượng</em> cho công nghiệp Việt Nam.</h1>', 1),
    ('<p>DTS thiết kế và chế tạo thiết bị, lập trình phần mềm nhúng, ứng dụng và web, triển khai giải pháp tại nhà máy. Nhận làm trọn gói hoặc từng phần.</p>',
     '<p>DTS đồng hành cùng nhà máy và doanh nghiệp bằng năng lực làm chủ trọn chuỗi công nghệ: thiết bị phần cứng, phần mềm và giải pháp năng lượng tổng thể. Linh hoạt theo từng hạng mục hoặc trọn gói.</p>', 1),
    ('<a class="btn amber" href="#giai-phap">Xem giải pháp và sản phẩm</a><a class="btn ghost" href="#lien-he">Liên hệ kỹ sư</a>',
     '<a class="btn amber" href="#giai-phap">Khám phá giải pháp</a><a class="btn ghost" href="#lien-he">Kết nối với kỹ sư DTS</a>', 1),
    ('Ba nhóm việc, một đội kỹ sư', 'Năng lực toàn diện, một đầu mối duy nhất', 2),
    ('<p>Mỗi nhóm nhận làm riêng được. Khi cần, cả ba ghép lại thành một giải pháp trọn vẹn do cùng một đội kỹ sư thực hiện.</p>',
     '<p>Từ một hạng mục đơn lẻ đến giải pháp trọn gói, DTS đáp ứng bằng cùng một đội ngũ kỹ sư xuyên suốt, để doanh nghiệp chỉ cần làm việc với một đầu mối.</p>', 1),
    ('Thiết bị và phần mềm do DTS phát triển, đưa dữ liệu điện năng từ công tơ lên web.',
     'Sản phẩm do DTS tự nghiên cứu và phát triển, đưa dữ liệu vận hành từ hiện trường lên nền tảng số.', 2),
    ('Báo cáo, cảnh báo cho người quản lý', 'Báo cáo và cảnh báo dành cho nhà quản lý', 2),
    ('Đội kỹ sư nhận phát triển phần mềm, thiết bị nhúng và hệ thống điều khiển theo yêu cầu.',
     'Đội ngũ kỹ sư DTS thiết kế, phát triển phần mềm, thiết bị nhúng và hệ thống điều khiển theo bài toán riêng của từng doanh nghiệp.', 2),
    ('Triển khai trọn vẹn từ đo kiểm đến hệ thống giám sát, để tiết kiệm năng lượng có số liệu chứng minh.',
     'Giải pháp trọn vẹn từ đo kiểm đến giám sát, giúp doanh nghiệp tiết kiệm năng lượng bằng những con số kiểm chứng được.', 2),
    ('Xem chi tiết →', 'Tìm hiểu thêm →', 0),
    ('<div class="kick">Giải pháp tiêu biểu: giám sát điện năng</div><h2>Từ công tơ đến màn hình</h2>',
     '<div class="kick">Giải pháp tiêu biểu</div><h2>Giám sát điện năng: từ công tơ đến màn hình quản lý</h2>', 1),
    ('<p>Gateway của DTS đọc dữ liệu từ công tơ đo đếm và gửi về máy chủ. Người vận hành xem điện năng của từng khu vực trên trình duyệt.</p>',
     '<p>Gateway của DTS thu thập dữ liệu từ công tơ đo đếm và truyền về máy chủ. Bức tranh điện năng của toàn nhà máy hiện lên trực quan ngay trên trình duyệt.</p>', 1),
    ('<h3>Biết nơi nào tiêu thụ</h3><p>Điện năng tách theo khu vực, dây chuyền, ca làm việc thay vì một con số tổng cuối tháng.</p>',
     '<h3>Minh bạch từng điểm tiêu thụ</h3><p>Điện năng được bóc tách theo khu vực, dây chuyền, ca làm việc, thay cho một con số tổng cuối tháng.</p>', 1),
    ('<h3>Cảnh báo kịp lúc</h3><p>Hệ thống báo khi công suất hoặc điện năng vượt ngưỡng đã đặt.</p>',
     '<h3>Chủ động trước bất thường</h3><p>Hệ thống tự động cảnh báo khi công suất hoặc điện năng vượt ngưỡng đã thiết lập.</p>', 1),
    ('<h3>Báo cáo sẵn sàng</h3><p>Số liệu theo ca, ngày, tháng phục vụ quản lý và kiểm toán năng lượng.</p>',
     '<h3>Báo cáo luôn sẵn sàng</h3><p>Số liệu theo ca, ngày, tháng phục vụ công tác quản lý và kiểm toán năng lượng.</p>', 1),
    ('>Tìm hiểu giải pháp</a>', '>Khám phá giải pháp giám sát điện năng</a>', 1),
    ('<div class="kick">Cách làm việc</div>', '<div class="kick">Quy trình hợp tác</div>', 0),
    ('Mỗi bước có đầu ra rõ ràng', 'Minh bạch từng bước, rõ ràng từng kết quả', 3),
    ('<p>Khách hàng biết trước mình nhận được gì ở từng giai đoạn.</p>', '<p>Ở mỗi giai đoạn, Quý khách hàng đều biết trước mình sẽ nhận được gì.</p>', 0),
    ('Biên bản hiện trạng, danh mục công tơ và thiết bị', 'Biên bản hiện trạng, danh mục thiết bị và yêu cầu kỹ thuật', 3),
    ('Sơ đồ hệ thống, phương án lắp đặt, dự toán', 'Sơ đồ hệ thống, phương án triển khai và dự toán', 3),
    ('Lắp đặt, cấu hình, đưa dữ liệu lên hệ thống', 'Lắp đặt, cấu hình và đưa hệ thống vào vận hành', 3),
    ('Biên bản thử nghiệm, hướng dẫn sử dụng', 'Biên bản thử nghiệm và tài liệu hướng dẫn sử dụng', 3),
    ('<b>Hỗ trợ</b><span>Bảo hành, cập nhật và hỗ trợ vận hành</span>', '<b>Đồng hành</b><span>Bảo hành, cập nhật và hỗ trợ vận hành lâu dài</span>', 3),
    ('<h2>Cập nhật từ DTS</h2>', '<h2>Tin tức và hoạt động nổi bật</h2>', 1),
    ('Gửi yêu cầu hoặc mô tả bài toán, chúng tôi bắt đầu từ đó.', 'Hãy chia sẻ bài toán của doanh nghiệp, DTS sẽ đề xuất giải pháp phù hợp.', 8),
    ('Gửi sơ đồ một sợi hoặc hóa đơn điện, chúng tôi bắt đầu từ đó.', 'Chỉ cần sơ đồ một sợi hoặc hóa đơn tiền điện, DTS sẵn sàng bắt đầu cùng doanh nghiệp.', 1),
    ('Kỹ sư DTS sẽ trao đổi trực tiếp về hiện trạng và phương án phù hợp với nhà máy của bạn.',
     'Đội ngũ kỹ sư DTS sẵn sàng trao đổi trực tiếp về hiện trạng và phương án tối ưu cho Quý khách hàng.', 9),
    ('<a class="btn amber" href="#lien-he">Liên hệ kỹ sư</a>', '<a class="btn amber" href="#lien-he">Liên hệ ngay</a>', 9),
    # Giới thiệu
    ('được thành lập ngày 22/08/2025 tại Hà Nội.', 'được thành lập ngày 22/08/2025 tại Hà Nội, với khát vọng đưa công nghệ số vào thực tiễn sản xuất công nghiệp.', 1),
    ('DTS lấy phần mềm và lập trình nhúng làm trọng tâm, đưa dữ liệu từ thiết bị hiện trường lên màn hình của người vận hành và người quản lý.',
     'DTS lấy phần mềm và lập trình nhúng làm nền tảng, kết nối dữ liệu từ thiết bị hiện trường đến màn hình của người vận hành và nhà quản lý.', 1),
    ('DTS cam kết: giải pháp đo được hiệu quả; sản phẩm ổn định, có tài liệu đầy đủ; hỗ trợ kỹ thuật tận tâm sau bàn giao.',
     'DTS cam kết mang đến giải pháp đo đếm được hiệu quả, sản phẩm vận hành ổn định với tài liệu đầy đủ, cùng dịch vụ hỗ trợ kỹ thuật tận tâm sau bàn giao.', 1),
    ('Chúng tôi mong muốn trở thành đối tác kỹ thuật tin cậy, đồng hành cùng nhà máy và doanh nghiệp trong hành trình số hóa và sử dụng năng lượng hiệu quả.',
     'DTS hướng tới trở thành đối tác công nghệ tin cậy, đồng hành cùng nhà máy và doanh nghiệp trên hành trình số hóa và sử dụng năng lượng hiệu quả.', 1),
    ('<h2>Cách chúng tôi làm việc</h2>', '<h2>Giá trị làm nên DTS</h2>', 1),
    ('Chọn một nhóm để xem chi tiết.', 'Mời Quý khách hàng chọn lĩnh vực quan tâm để tìm hiểu chi tiết.', 1),
    # Thiết bị và phần mềm
    ('Thiết bị thu thập dữ liệu do DTS thiết kế: đọc số liệu điện từ công tơ đo đếm và gửi về máy chủ.',
     'Thiết bị thu thập dữ liệu do DTS tự thiết kế và làm chủ công nghệ: đọc số liệu điện từ công tơ đo đếm và truyền về máy chủ.', 1),
    ('Tự lưu tạm dữ liệu khi mất kết nối, gửi bù khi có lại', 'Tự động lưu dữ liệu khi mất kết nối và gửi bù ngay khi có lại', 1),
    ('Phần mềm chạy trên trình duyệt để lưu trữ, giám sát và báo cáo dữ liệu điện năng của nhà máy.',
     'Nền tảng chạy ngay trên trình duyệt, giúp doanh nghiệp lưu trữ, giám sát và báo cáo dữ liệu điện năng của toàn nhà máy.', 1),
    ('Màn hình tổng quan điện năng, công suất theo thời gian', 'Bảng tổng quan điện năng và công suất theo thời gian', 1),
    ('<li>Cảnh báo khi vượt ngưỡng</li>', '<li>Cảnh báo tự động khi vượt ngưỡng</li>', 1),
    ('Phân quyền người dùng theo khu vực', 'Phân quyền người dùng theo từng khu vực', 1),
    ('>Yêu cầu xem thử</a>', '>Đăng ký trải nghiệm thử</a>', 1),
    # Dịch vụ kỹ thuật
    ('ứng dụng web, máy tính và di động cho nhà máy.', 'ứng dụng web, máy tính và di động được thiết kế riêng cho nhu cầu của từng nhà máy.', 1),
    ('bộ thu thập dữ liệu và cổng kết nối IoT công nghiệp.', 'bộ thu thập dữ liệu và cổng kết nối IoT công nghiệp. Nhận thiết kế và gia công theo đơn đặt hàng.', 1),
    ('cải tạo hệ thống điều khiển hiện có.', 'cải tạo, nâng cấp hệ thống điều khiển hiện hữu.', 1),
    ('<b>Bàn giao</b>', '<b>Quý khách hàng nhận được</b>', 3),
    # Giải pháp năng lượng
    ('Nhà máy thường chỉ biết tổng tiền điện cuối tháng. Hệ thống này cho biết từng khu vực, từng ca tiêu thụ bao nhiêu, ngay trong ngày.',
     'Phần lớn nhà máy chỉ biết tổng tiền điện vào cuối tháng. Với hệ thống của DTS, mức tiêu thụ của từng khu vực, từng ca làm việc hiện rõ ngay trong ngày.', 1),
    ('Gateway của DTS đọc dữ liệu công tơ tại tủ điện.', 'Gateway của DTS đọc dữ liệu công tơ ngay tại tủ điện.', 1),
    ('Nền tảng web lưu trữ, hiển thị và báo cáo.', 'Nền tảng web lưu trữ, hiển thị và lập báo cáo.', 1),
    ('Kỹ sư DTS khảo sát, lắp đặt, cấu hình và bàn giao.', 'Kỹ sư DTS trực tiếp khảo sát, lắp đặt, cấu hình và bàn giao.', 1),
    ('<p class="lead">Khảo sát, đo kiểm và lập báo cáo', '<p class="lead">DTS khảo sát, đo kiểm và lập báo cáo', 1),
    ('Không dừng ở báo cáo: DTS cùng nhà máy thực hiện giải pháp và theo dõi kết quả bằng số liệu đo.',
     'Không dừng lại ở báo cáo: DTS cùng doanh nghiệp triển khai giải pháp và theo dõi kết quả bằng số liệu đo thực tế.', 1),
    ('<h2>Tài liệu để đọc trước khi gặp</h2>', '<h2>Tài liệu dành cho Quý khách hàng</h2>', 1),
]

CSS3 = """
/* ===== v3: lớp công nghệ (nền tối, phát sáng, kính mờ, dải màu) ===== */
.hero{color:#fff;background:
 radial-gradient(760px 460px at 76% 40%,rgba(53,194,240,.26),transparent 66%),
 radial-gradient(560px 380px at 8% 100%,rgba(45,212,191,.16),transparent 70%),
 linear-gradient(118deg,#050D20 0%,#0B1B3F 46%,#11307A 100%)}
.hero::before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.16) 1px,transparent 1.6px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse 60% 80% at 74% 46%,#000 0,transparent 72%);mask-image:radial-gradient(ellipse 60% 80% at 74% 46%,#000 0,transparent 72%)}
.hero::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(114deg,transparent 0 50%,rgba(22,104,214,.13) 50% 66%,rgba(53,194,240,.07) 66% 79%,rgba(27,63,160,.22) 79%)}
.hero>*{position:relative;z-index:1}
.hgrid{grid-template-columns:1.08fr 1fr;gap:36px;padding-top:64px;padding-bottom:40px;min-height:0}
.hgrid>div:first-child{max-width:none}
.hart svg{display:block;height:auto;max-width:680px;margin-left:auto}
.eyebrow{color:#BDEBFF;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);padding:7px 16px 7px 14px;border-radius:99px;display:inline-flex}
.eyebrow::before{width:8px;height:8px;border-radius:50%;background:#2DD4BF;box-shadow:0 0 0 4px rgba(45,212,191,.25)}
.hero h1{color:#fff;font-size:clamp(30px,3.05vw,43px);line-height:1.2;margin:22px 0 20px}
.hero h1 em{background:linear-gradient(90deg,#35C2F0,#2DD4BF 55%,#9AF5C0);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero p{color:#CFE0FF;font-size:18px;max-width:540px}
.btn.amber{box-shadow:0 8px 26px rgba(255,194,26,.28)}
.hero .btn.ghost{border:1.5px solid rgba(255,255,255,.45);color:#fff;background:rgba(255,255,255,.07);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.hero .btn.ghost:hover{background:#fff;color:#0B1B3F}
.caps{display:grid;grid-template-columns:repeat(4,1fr);margin:6px 0 44px;border:1px solid rgba(255,255,255,.2);border-radius:14px;background:rgba(255,255,255,.07);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.caps>div{padding:18px 24px;display:flex;flex-direction:column;gap:2px;border-left:1px solid rgba(255,255,255,.14);position:relative}
.caps>div:first-child{border-left:0}
.caps>div::before{content:'';width:26px;height:3px;border-radius:2px;background:linear-gradient(90deg,#35C2F0,#2DD4BF);margin-bottom:8px}
.caps b{font-weight:600;font-size:17px;color:#fff}.caps span{font-size:13px;font-style:italic;color:#A9C4F5}
.fl{animation:fl 7s ease-in-out infinite}.f2{animation-delay:-2.3s}.f3{animation-delay:-4.6s}.h-auto{animation-delay:-1.2s}.h-data{animation-delay:-3.4s}
@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.flow{animation:flow 1.6s linear infinite}@keyframes flow{to{stroke-dashoffset:-20}}
.kick::before{background:linear-gradient(90deg,#1668D6,#35C2F0,#2DD4BF);height:3px;border-radius:2px}
.gcard{border-radius:14px;border-color:#E3E7EE;transition:box-shadow .2s,border-color .2s,transform .2s}
.gcard:hover{transform:translateY(-3px);border-color:#8FD3F4;box-shadow:0 18px 44px rgba(22,104,214,.18)}
.gno{background:rgba(11,27,63,.55);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:99px;left:14px;top:14px;padding:4px 14px;font-size:15px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.gtxt li::before{background:linear-gradient(90deg,#1668D6,#2DD4BF)}
.arch{background:radial-gradient(600px 240px at 50% 0%,rgba(53,194,240,.22),transparent 70%),linear-gradient(120deg,#060F24,#0B1B3F 50%,#11307A);border:1px solid #1D3A7A;border-radius:16px;padding:26px 10px 12px;box-shadow:0 24px 60px rgba(11,27,63,.25)}
.ben>div{border-top:0;border-radius:14px;border:1px solid #E3E7EE;position:relative;overflow:hidden;padding:26px 24px}
.ben>div::before{content:'';position:absolute;left:0;top:0;right:0;height:3px;background:linear-gradient(90deg,#1668D6,#35C2F0,#2DD4BF)}
.bi{width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,#E6F3FF,#DFFBF5);justify-content:center}
.step,.step:first-child{border-top:0;position:relative;padding-top:20px}
.step::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;border-radius:2px;background:linear-gradient(90deg,#1B3FA0,#35C2F0)}
.step.s3::before,.step.s4::before{background:linear-gradient(90deg,#1668D6,#2DD4BF)}
.sn{font-size:34px;background:linear-gradient(120deg,#1B3FA0,#1668D6 50%,#12A89A);-webkit-background-clip:text;background-clip:text;color:transparent}
.ncard,.pcard,.media,.outs,.form{border-radius:14px}
.media{box-shadow:0 20px 50px rgba(11,27,63,.2)}
.cta{position:relative;overflow:hidden;background:radial-gradient(520px 300px at 84% 30%,rgba(53,194,240,.3),transparent 70%),radial-gradient(420px 260px at 6% 110%,rgba(45,212,191,.2),transparent 70%),linear-gradient(112deg,#050D20 0 58%,#0A1F52 58% 74%,#0F2A6B 74% 90%,#14378C 90%)}
.phead{background:radial-gradient(520px 260px at 80% 20%,rgba(53,194,240,.28),transparent 70%),linear-gradient(118deg,#050D20,#0B1B3F 55%,#11307A)}
.phead .pbg{opacity:.55}
.sic{border-radius:14px;background:linear-gradient(135deg,#0B1B3F,#1668D6)}
.btn{border-radius:10px}.btn.blue,nav a.btn.blue{background:linear-gradient(120deg,#1B3FA0,#1668D6)}
.btn.blue:hover,nav a.btn.blue:hover{background:linear-gradient(120deg,#1668D6,#1FA7D8)}
.tag{border-radius:99px;background:linear-gradient(120deg,#E6F0FF,#DFFBF5)}
@media(max-width:980px){
 .hgrid{grid-template-columns:1fr;padding-top:44px;padding-bottom:20px}
 .hart svg{margin:0 auto}
 .caps{grid-template-columns:1fr 1fr}.caps>div:nth-child(3){border-left:0}.caps>div:nth-child(n+3){border-top:1px solid rgba(255,255,255,.14)}
}
@media(prefers-reduced-motion:reduce){.fl,.flow{animation:none}.gcard{transition:none}}
"""


def build(src):
    t = v2.build(src)
    for old, new, cnt in COPY:
        c = t.count(old)
        assert c >= 1, 'thiếu: ' + old[:60]
        assert cnt == 0 or c == cnt, 'số lần %d≠%d: %s' % (c, cnt, old[:60])
        t = t.replace(old, new)
    t = t.replace('<title>DTS – Bản demo website v2</title>', '<title>DTS – Bản demo website v3</title>')
    t = t.replace('</style>', CSS3 + '</style>', 1)
    # defs dùng chung đặt trong svg ẩn kích thước 0 ở đầu trang (không nằm trong trang con bị ẩn)
    t = t.replace('<svg width="0" height="0" style="position:absolute" aria-hidden="true">',
                  '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + DEFS, 1)
    # hero: bỏ mảng nền v2, đặt hình ba tầng vào cột phải, thêm dải năng lực
    t, n = re.subn(r'<svg class="pbg" width="100%" height="100%".*?</svg></svg>', '', t, count=1, flags=re.S)
    assert n == 1
    i = t.index('<div class="hero">')
    j = t.index('<div></div></div></div>', i)
    t = t[:j] + '<div class="hart">' + hero_art() + '</div></div>' + CAPS + '</div>' + t[j + len('<div></div></div></div>'):]
    # thay hình thẻ, sơ đồ bằng bản phát sáng
    a = [card_art(k) for k in (1, 2, 3)]
    olds = [v2.card_art(k) for k in (1, 2, 3)]
    for o_, n_ in zip(olds, a):
        assert o_ in t
        t = t.replace(o_, n_)
    o4 = v2.card_art(4, 400, 250)
    assert o4 in t
    t = t.replace(o4, card_art(4, 400, 250))
    assert v2.arch() in t
    t = t.replace(v2.arch(), arch())
    return t


if __name__ == '__main__':
    out = build(sys.argv[1])
    open(sys.argv[2], 'w', encoding='utf-8').write(out)
    print('ok', len(out))
