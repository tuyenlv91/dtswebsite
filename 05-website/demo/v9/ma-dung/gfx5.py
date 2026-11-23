# -*- coding: utf-8 -*-
"""Lớp đồ họa v5: lưới mảng tam giác nhiều sắc xanh, vòng HUD, lục giác, thước chia vạch,
biểu tượng kỹ thuật trong khung lục giác."""
import math, random, re

FONT = "'Be Vietnam Pro',Inter,system-ui,sans-serif"
CY, TEAL, GREEN, AM = '#35C2F0', '#2DD4BF', '#6EE7A8', '#FFC21A'


def _rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def _mix(a, b, k):
    a, b = _rgb(a), _rgb(b)
    return '#%02X%02X%02X' % tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


RAMP = ['#050D20', '#0A1B45', '#0F2A6B', '#14378C', '#1B4DB4', '#1E6FD9']


def _ramp(v):
    v = max(0.0, min(.999, v)) * (len(RAMP) - 1)
    i = int(v)
    return _mix(RAMP[i], RAMP[i + 1], v - i)


def mesh(W, H, nx, ny, seed, focus=(.75, .35), gain=1.0, accents=.07):
    """Lưới tam giác: sáng dần về phía tiêu điểm, vài mảng nhấn xanh ngọc."""
    rnd = random.Random(seed)
    dx, dy = W / nx, H / ny
    pts = [[(i * dx + (rnd.uniform(-.34, .34) * dx if 0 < i < nx else 0),
             j * dy + (rnd.uniform(-.34, .34) * dy if 0 < j < ny else 0)) for i in range(nx + 1)] for j in range(ny + 1)]
    o = []
    diag = math.hypot(W, H)
    for j in range(ny):
        for i in range(nx):
            a, b, c, d = pts[j][i], pts[j][i + 1], pts[j + 1][i + 1], pts[j + 1][i]
            tris = ((a, b, c), (a, c, d)) if (i + j) % 2 else ((a, b, d), (b, c, d))
            for tr in tris:
                gx = sum(p[0] for p in tr) / 3
                gy = sum(p[1] for p in tr) / 3
                dist = math.hypot(gx - focus[0] * W, gy - focus[1] * H) / diag
                v = (1 - min(1, dist * 1.9)) ** 1.4 * .82 * gain + rnd.uniform(-.09, .11)
                col = _ramp(v)
                r = rnd.random()
                if r < accents:
                    col = _mix(col, TEAL if r < accents / 2 else CY, .38)
                o.append('<polygon points="%s" fill="%s"/>' % (' '.join('%.0f,%.0f' % p for p in tr), col))
    return '<g stroke="#fff" stroke-opacity=".05" stroke-width="1">%s</g>' % ''.join(o)


def glow_bg(W, H, base=None, a=None, b=None, c=None, gx=.72, gy=.35):
    seed = int(gx * 100) * 7 + int(gy * 100) * 3 + W
    return (mesh(W, H, 7, 6, seed, (gx, gy), 1.05)
            + '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="url(#g-halo2)"/>' % (W * gx, H * gy, W * .5, H * .55)
            + '<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="url(#g-halo)" opacity=".7"/>' % (W * .5, H * .86, W * .5, H * .3)
            + hexa(W * .12, H * .2, 16, 'stroke="#9FE8FF" stroke-opacity=".5" fill="none"')
            + hexa(W * .9, H * .78, 11, 'stroke="#9FF5E6" stroke-opacity=".5" fill="none"')
            + plus(W * .86, H * .16) + plus(W * .1, H * .82))


def hexa(cx, cy, r, attrs):
    pts = ' '.join('%.1f,%.1f' % (cx + r * math.cos(math.radians(60 * k - 30)), cy + r * math.sin(math.radians(60 * k - 30))) for k in range(6))
    return '<polygon points="%s" %s/>' % (pts, attrs)


def plus(x, y, s=5, op=.6):
    return '<path d="M%.0f %.0fh%d M%.0f %.0fv%d" stroke="#fff" stroke-opacity="%s" stroke-width="1.2"/>' % (x - s, y, 2 * s, x, y - s, 2 * s, op)


GLYPH = {
    'soft': '<path d="M22 21l-7 7 7 7M34 21l7 7-7 7M31 17l-6 22"/>',
    'chip': '<rect x="20" y="20" width="16" height="16" rx="2"/><path d="M24 14v6M28 14v6M32 14v6M24 36v6M28 36v6M32 36v6M14 24h6M14 28h6M14 32h6M36 24h6M36 28h6M36 32h6"/><rect x="25.5" y="25.5" width="5" height="5" fill="#fff" stroke="none"/>',
    'shield': '<path d="M28 14l11 4v9c0 8-5 13-11 16-6-3-11-8-11-16v-9z"/><path d="M23 28l4 4 7-8"/>',
    'bolt': '<path d="M31 13l-11 17h8l-3 13 11-17h-8z"/>',
}


def hexicon(kind, size=56):
    return ('<svg class="hx" viewBox="0 0 56 56" width="%d" height="%d" aria-hidden="true">' % (size, size)
            + hexa(28, 28, 26, 'fill="#0B1B3F" fill-opacity=".92" stroke="url(#g-line)" stroke-width="2"')
            + hexa(28, 28, 21, 'fill="none" stroke="#fff" stroke-opacity=".14"')
            + '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">%s</g></svg>' % GLYPH[kind])


def hero_mesh():
    return ('<svg class="hmesh" viewBox="0 0 1440 780" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">'
            '<defs><linearGradient id="hm-g" x1="0" y1="0" x2="1" y2="0"><stop offset=".12" stop-color="#fff" stop-opacity="0"/>'
            '<stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff"/></linearGradient>'
            '<mask id="hm-m"><rect width="1440" height="780" fill="url(#hm-g)"/></mask></defs>'
            '<g mask="url(#hm-m)">' + mesh(1440, 780, 17, 9, 11, (.76, .42), 1.0, .08)
            # dải hình bình hành kiểu Mạch Việt ở góc phải
            + '<polygon points="1440,0 1200,0 1440,330" fill="#1E6FD9" opacity=".35"/>'
              '<polygon points="1440,780 1440,560 1130,780" fill="#17A3B8" opacity=".22"/>'
              '<polygon points="560,780 640,780 980,0 900,0" fill="#35C2F0" opacity=".05"/>'
              '<polygon points="640,780 668,780 1008,0 980,0" fill="#2DD4BF" opacity=".10"/>'
            + ''.join(hexa(x, y, r, 'fill="none" stroke="#9FE8FF" stroke-opacity="%s" stroke-width="1.2"' % op)
                      for x, y, r, op in ((1330, 120, 46, .35), (1372, 190, 22, .3), (780, 660, 30, .25), (1260, 690, 58, .22), (880, 96, 18, .3)))
            + ''.join(plus(x, y, 6, .45) for x, y in ((720, 140), (1010, 70), (1400, 420), (690, 520), (1120, 730)))
            + '</g></svg>')


def hud(cx=440, cy=390):
    """Vòng HUD, thước chia vạch, dạng sóng: đặt sau hình ba tầng."""
    o = ['<g fill="none">',
         '<circle cx="%d" cy="%d" r="262" stroke="#fff" stroke-opacity=".16" stroke-dasharray="2 9"/>' % (cx, cy),
         '<circle class="rot" cx="%d" cy="%d" r="292" stroke="url(#g-line)" stroke-opacity=".7" stroke-width="2" stroke-dasharray="150 70 24 70 260 90" stroke-linecap="round"/>' % (cx, cy),
         '<circle class="rot r2" cx="%d" cy="%d" r="318" stroke="#fff" stroke-opacity=".28" stroke-width="7" stroke-dasharray="1.2 13"/>' % (cx, cy),
         '<path d="M%d %d a348 348 0 0 1 150 -246" stroke="%s" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>' % (cx - 348, cy - 30, TEAL),
         '<path d="M%d %d a348 348 0 0 1 -120 250" stroke="%s" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>' % (cx + 348, cy + 40, CY)]
    # thước chia vạch bên phải, ba vạch dài ứng với ba tầng
    x = 668
    o.append('<path d="M%d 226V566" stroke="#fff" stroke-opacity=".35"/>' % x)
    for k in range(0, 22):
        y = 226 + k * 16
        o.append('<path d="M%d %dh%d" stroke="#fff" stroke-opacity=".4"/>' % (x, y, 6))
    o.append('</g>')
    for lab, y in (('03', 262), ('02', 388), ('01', 514)):
        o.append('<path d="M%d %dh16" stroke="%s" stroke-width="2"/>' % (x, y, AM))
        o.append('<text x="%d" y="%d" fill="#fff" fill-opacity=".8" font-size="12" font-weight="600" letter-spacing="1">%s</text>' % (x + 22, y + 4, lab))
    # dạng sóng dưới chân
    w = ' '.join('%.0f,%.1f' % (xx, 626 + 9 * math.sin(xx / 17.0) * (1 if 250 < xx < 640 else .35)) for xx in range(150, 741, 6))
    o.append('<polyline points="%s" fill="none" stroke="url(#g-line)" stroke-opacity=".75" stroke-width="1.6"/>' % w)
    o.append(hexa(118, 150, 30, 'fill="#35C2F0" fill-opacity=".07" stroke="#9FE8FF" stroke-opacity=".55"'))
    o.append(hexa(150, 205, 14, 'fill="none" stroke="#9FF5E6" stroke-opacity=".5"'))
    o.append(hexa(706, 150, 20, 'fill="none" stroke="#9FE8FF" stroke-opacity=".5"'))
    for px, py in ((250, 90), (640, 60), (720, 600), (90, 600)):
        o.append(plus(px, py, 6, .55))
    return ''.join(o)


def phead_art(seed=5):
    return ('<svg class="pbg" viewBox="0 0 1440 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">'
            '<defs><linearGradient id="ph-g" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#fff"/></linearGradient>'
            '<mask id="ph-m"><rect width="1440" height="220" fill="url(#ph-g)"/></mask></defs><g mask="url(#ph-m)">'
            + mesh(1440, 220, 20, 3, seed, (.85, .4), 1.1, .09)
            + '<polygon points="900,220 930,220 1040,0 1010,0" fill="#2DD4BF" opacity=".16"/>'
            + hexa(1300, 80, 44, 'fill="none" stroke="#9FE8FF" stroke-opacity=".4" stroke-width="1.2"')
            + hexa(1352, 150, 20, 'fill="none" stroke="#9FF5E6" stroke-opacity=".4"')
            + '<circle cx="1120" cy="110" r="70" fill="none" stroke="#fff" stroke-opacity=".2" stroke-dasharray="2 8"/>'
            + plus(1180, 40) + plus(1010, 170) + '</g></svg>')


CSS5 = """
/* ===== v5: mảng hình học + biểu tượng kỹ thuật ===== */
.hero::after{background:none}
.hero>.hmesh{position:absolute;inset:0;width:100%;height:100%;z-index:0;opacity:.9}
.hart svg{overflow:visible}
.rot{transform-box:fill-box;transform-origin:center;animation:rot 90s linear infinite}.rot.r2{animation-duration:140s;animation-direction:reverse}
@keyframes rot{to{transform:rotate(360deg)}}
.caps{grid-template-columns:repeat(4,1fr)}
.caps a{display:grid;grid-template-columns:auto 1fr;column-gap:14px;row-gap:2px;align-items:center;padding:18px 22px}
.caps a::before{display:none}
.caps a .hx{grid-row:1/3}
.caps a b{align-self:end;font-size:16px;line-height:1.3}.caps a span{align-self:start}
.gcards{grid-template-columns:repeat(4,1fr);gap:22px}
.gcard{position:relative}
.gbadge{position:absolute;right:16px;top:calc((100% - 0px) * 0 + 0px);transform:translateY(-50%);z-index:2;filter:drop-shadow(0 6px 14px rgba(11,27,63,.35))}
.gart{aspect-ratio:300/210}
.gcard .gbadge{top:0;margin-top:calc(70% - 2px)}
.gcard:not(.gask) .gtxt{padding-top:34px}
.gask{grid-column:1/-1}
.gask .gtxt{display:grid;grid-template-columns:1.1fr 1.4fr auto;align-items:center;gap:36px;padding:30px 36px}
.gask h3{padding-right:0}.gask .more{margin-top:0}
.sec.pale{background:linear-gradient(116deg,transparent 0 64%,rgba(22,104,214,.055) 64% 76%,rgba(45,212,191,.06) 76% 86%,rgba(27,63,160,.07) 86%),linear-gradient(64deg,rgba(22,104,214,.045) 0 9%,transparent 9%),#F4F6F9}
.cta{background:repeating-radial-gradient(circle at 86% 50%,rgba(255,255,255,.08) 0 1px,transparent 1px 38px),radial-gradient(520px 300px at 84% 30%,rgba(53,194,240,.3),transparent 70%),radial-gradient(420px 260px at 6% 110%,rgba(45,212,191,.2),transparent 70%),linear-gradient(112deg,#050D20 0 58%,#0A1F52 58% 74%,#0F2A6B 74% 90%,#14378C 90%)}
.arch{background:repeating-radial-gradient(circle at 50% 120%,rgba(255,255,255,.07) 0 1px,transparent 1px 46px),radial-gradient(600px 240px at 50% 0%,rgba(53,194,240,.22),transparent 70%),linear-gradient(120deg,#060F24,#0B1B3F 50%,#11307A)}
.phead .pbg{opacity:.95}
.sic{background:none;width:60px;height:60px}
.foot{background-image:linear-gradient(118deg,transparent 0 72%,rgba(22,104,214,.14) 72% 84%,rgba(45,212,191,.08) 84% 92%,rgba(27,63,160,.2) 92%)}
@media(max-width:1100px){.gcards{grid-template-columns:1fr 1fr}}
@media(max-width:980px){.caps{grid-template-columns:1fr 1fr}.gask .gtxt{grid-template-columns:1fr;gap:14px}}
@media(max-width:640px){.gcards{grid-template-columns:1fr}.caps{grid-template-columns:1fr}.caps a,.caps a:nth-child(even){border-left:0}.caps a:nth-child(2){border-top:1px solid rgba(255,255,255,.14)}}
@media(prefers-reduced-motion:reduce){.rot{animation:none}}
"""


def gfx_post(t):
    # nền mảng tam giác cho đầu trang chủ
    assert '<div class="hero">' in t
    t = t.replace('<div class="hero">', '<div class="hero">' + hero_mesh(), 1)
    # vòng HUD đặt sau hình ba tầng
    m = re.search(r'<svg viewBox="0 0 760 650"[^>]*>', t)
    assert m
    t = t[:m.end()] + hud() + t[m.end():]
    # đầu các trang con
    k = [0]

    def rep(mm):
        k[0] += 1
        return phead_art(5)
    t = re.sub(r'<svg class="pbg" viewBox="0 0 1440 220".*?</svg>', rep, t, flags=re.S)
    assert k[0] >= 8, k[0]
    # biểu tượng dịch vụ: khung lục giác
    icons = {'Phát triển phần mềm theo yêu cầu': 'soft', 'Hiệu chỉnh và kiểm thử phần mềm': 'soft', 'Hỗ trợ kỹ thuật và bảo trì': 'soft',
             'Lập trình phần mềm nhúng': 'chip', 'Thiết kế và gia công thiết bị': 'chip', 'Tự động hóa điện': 'chip',
             'Bảo vệ an toàn thông tin': 'shield', 'Khắc phục sự cố an toàn thông tin': 'shield'}
    for name, ic in icons.items():
        t, n = re.subn(r'<div class="sic"><svg(?:(?!</svg>).)*</svg></div>(<div><h3>%s</h3>)' % re.escape(name),
                       lambda mm: '<div class="sic">' + hexicon(ic, 60) + '</div>' + mm.group(1), t, flags=re.S)
        assert n == 1, (name, n)
    return t
