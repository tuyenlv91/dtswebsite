# -*- coding: utf-8 -*-
"""Lớp đồ họa v6: quay về nền gọn của v4, bỏ chi tiết trang trí; đầu tư vào hình chính.
Mỗi tầng là một tiểu cảnh khối 3D: bo mạch (phần cứng), giao diện và cột số liệu (phần mềm),
cụm khối nhà máy với đường phụ tải (giải pháp)."""
import re
import build_v2 as v2
import build_v3 as v3
from build_v2 import P, shade
from gfx5 import hexicon, GLYPH   # bộ biểu tượng lục giác cho dải lĩnh vực và danh sách dịch vụ

GLYPH.update({
    'test': '<rect x="19" y="17" width="18" height="23" rx="2"/><path d="M24 17v-3h8v3M23 29l3.5 3.5 6.5-7"/>',
    'support': '<path d="M18 30v-3a10 10 0 0 1 20 0v3M38 37c0 3-3 4.5-8 4.5"/><rect x="15.5" y="29" width="5" height="8" rx="2"/><rect x="35.5" y="29" width="5" height="8" rx="2"/>',
    'board': '<rect x="16" y="19" width="24" height="18" rx="2"/><circle cx="22" cy="25" r="2"/><circle cx="34" cy="25" r="2"/><circle cx="28" cy="32" r="2"/><path d="M24 25h8M23.3 26.5l3.4 4M32.7 26.5l-3.4 4"/>',
    'gear': '<circle cx="28" cy="28" r="8.5"/><circle cx="28" cy="28" r="3"/><path d="M28 15v4.5M28 36.5V41M15 28h4.5M36.5 28H41M18.8 18.8l3.2 3.2M34 34l3.2 3.2M37.2 18.8L34 22M22 34l-3.2 3.2"/>',
    'alert': '<path d="M28 15l12.5 22h-25zM28 23v7"/><circle cx="28" cy="33.5" r="1" fill="#fff"/>',
})
BI = {
    'Phân tách điện năng tiêu thụ': '<path d="M6 24h12M18 24l10-12h14M18 24h24M18 24l10 12h14"/>',
    'Cảnh báo vượt ngưỡng': '<path d="M12 34h24l-3-5v-8a9 9 0 0 0-18 0v8zM20 39a4 4 0 0 0 8 0"/>',
    'Báo cáo định kỳ': '<path d="M13 6h15l8 8v28H13zM28 6v8h8M19 24h11M19 31h11M19 17h4"/>',
}

FONT = v2.FONT
CY, TEAL, GREEN, AM = '#35C2F0', '#2DD4BF', '#6EE7A8', '#FFC21A'
N, B1, B2, B3 = v2.NAVY, '#0A1F52', '#0F2A6B', '#14378C'


def mk_iso(cx, cy, w, h):
    return lambda u, v, z=0: (cx + (u - v) * w / 2, cy + (u + v) * h / 2 - z)


def box(iso, u0, v0, u1, v1, z, col, z0=0, edge=True):
    top = [iso(u0, v0, z), iso(u1, v0, z), iso(u1, v1, z), iso(u0, v1, z)]
    left = [iso(u0, v1, z), iso(u1, v1, z), iso(u1, v1, z0), iso(u0, v1, z0)]
    right = [iso(u1, v0, z), iso(u1, v1, z), iso(u1, v1, z0), iso(u1, v0, z0)]
    e = 'stroke="#fff" stroke-opacity=".35" stroke-width=".8"' if edge else ''
    return P(left, shade(col, .68)) + P(right, shade(col, .48)) + P(top, col, e)


def rect(iso, u0, v0, u1, v1, fill, extra=''):
    return P([iso(u0, v0), iso(u1, v0), iso(u1, v1), iso(u0, v1)], fill, extra)


def line(iso, pts, col, wd, extra=''):
    return '<polyline points="%s" fill="none" stroke="%s" stroke-width="%.1f" stroke-linejoin="round" stroke-linecap="round" %s/>' % (
        ' '.join('%.1f,%.1f' % iso(*p) for p in pts), col, wd, extra)


def ribbon(iso, k, amp, s, f=None):
    """Đường phụ tải dựng đứng, chạy ngang màn hình theo đường u + v = k của phiến."""
    f = f or [.12, .16, .3, .72, .92, .84, .58, .86, .96, .78, .42, .2, .12]
    n = len(f) - 1
    u0, u1 = k - .84, .84
    v = None
    top = [iso(u0 + (u1 - u0) * i / n, k - (u0 + (u1 - u0) * i / n), f[i] * amp) for i in range(n + 1)]
    pl = ' '.join('%.1f,%.1f' % p for p in top)
    return (P(top + [iso(u1, k - u1), iso(u0, k - u0)], 'url(#g-area)')
            + '<polyline points="%s" fill="none" stroke="%s" stroke-width="%.1f" filter="url(#glow-s)"/>' % (pl, GREEN, max(3, 6 * s))
            + '<polyline points="%s" fill="none" stroke="#E4FFF0" stroke-width="%.1f" stroke-linejoin="round" stroke-linecap="round"/>' % (pl, max(1.5, 2.3 * s))
            + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (top[8][0], top[8][1], max(2.4, 4.2 * s), AM))


def scene(kind, cx, cy, w, h, t):
    iso = mk_iso(cx, cy, w, h)
    s = w / 185.0
    slab = {'hardware': 'hard', 'security': 'hard', 'software': 'soft', 'solution': 'sol', 'energy': 'sol'}[kind]
    o = [v3.tile3(cx, cy, w, h, t, slab, None)]
    if kind == 'hardware':
        tr = [[(-.62, -.57), (-.62, 0), (-.25, 0)], [(.25, -.1), (.65, -.1), (.65, -.55)], [(0, .25), (0, .62), (.45, .62)],
              [(-.25, .15), (-.68, .15), (-.68, .4)], [(.1, -.25), (.1, -.82)], [(.25, .12), (.84, .12)], [(-.12, -.25), (-.12, -.6), (-.5, -.6)]]
        for p in tr:
            o.append(line(iso, p, '#7FD8FF', max(1, 1.7 * s), 'stroke-opacity=".85"'))
            for q in (p[0], p[-1]):
                d = .035
                o.append(rect(iso, q[0] - d, q[1] - d, q[0] + d, q[1] + d, '#DDF6FF'))
        o.append(box(iso, -.78, -.72, -.52, -.46, 15 * s, '#3FA9F5'))
        o.append(box(iso, .5, -.78, .82, -.56, 8 * s, '#8FB2EA'))
        o.append(rect(iso, -.33, -.33, .33, .33, 'none', 'stroke="%s" stroke-width="%.1f" filter="url(#glow-s)"' % (TEAL, 4 * s)))
        o.append(box(iso, -.27, -.27, .27, .27, 10 * s, '#0B1B3F'))
        zi = mk_iso(cx, cy - 10 * s, w, h)
        o.append(rect(zi, -.14, -.14, .14, .14, TEAL))
        o.append(rect(zi, -.21, -.21, .21, .21, 'none', 'stroke="#9FF5E6" stroke-opacity=".6" stroke-width="1"'))
        o.append(box(iso, -.82, .42, -.56, .76, 7 * s, TEAL))
        o.append(box(iso, .46, .5, .82, .76, 13 * s, '#F0B81C'))
    elif kind == 'software':
        o.append(rect(iso, -.84, -.84, -.06, .06, '#fff', 'fill-opacity=".10" stroke="#fff" stroke-opacity=".6" stroke-width="1"'))
        o.append(rect(iso, -.84, -.84, -.06, -.68, '#fff', 'fill-opacity=".4"'))
        for k, (ue, col) in enumerate(((-.22, '#fff'), (-.4, AM), (-.3, '#fff'), (-.5, '#BDEBFF'))):
            vv = -.52 + k * .15
            o.append(line(iso, [(-.74, vv), (ue, vv)], col, max(1.6, 3.6 * s)))
        o.append(rect(iso, .06, -.84, .84, -.2, '#fff', 'fill-opacity=".08" stroke="#fff" stroke-opacity=".6" stroke-width="1"'))
        o.append(line(iso, [(.14, -.36), (.28, -.5), (.42, -.42), (.56, -.66), (.76, -.58)], TEAL, max(1.6, 2.6 * s)))
        for k, ind in enumerate((0, .1, .1, 0)):
            vv = .26 + k * .16
            o.append(line(iso, [(-.76 + ind, vv), (-.76 + ind + (.42, .3, .5, .24)[k], vv)], '#fff', max(1.4, 3 * s), 'stroke-opacity=".8"'))
        for k, (hh, col) in enumerate(((12, CY), (22, '#5AD0FF'), (34, TEAL), (20, CY))):
            u = .12 + k * .19
            o.append(box(iso, u, .34, u + .12, .58, hh * s, col))
    elif kind == 'solution':
        o.append(line(iso, [(-.55, -.47), (.12, .02)], '#fff', 1, 'stroke-opacity=".6" stroke-dasharray="2 4"'))
        o.append(line(iso, [(.5, -.5), (.12, .02)], '#fff', 1, 'stroke-opacity=".6" stroke-dasharray="2 4"'))
        o.append(line(iso, [(-.57, .12), (.12, .02)], '#fff', 1, 'stroke-opacity=".6" stroke-dasharray="2 4"'))
        o.append(box(iso, -.2, -.78, .1, -.44, 15 * s, '#35C2F0'))
        o.append(box(iso, -.78, -.72, -.34, -.24, 28 * s, '#2B8AF0'))
        o.append(box(iso, .3, -.72, .74, -.3, 40 * s, '#1E6FD9'))
        zi = mk_iso(cx, cy - 40 * s, w, h)
        o.append(rect(zi, .4, -.62, .64, -.4, '#9FF5E6', 'opacity=".9"'))
        o.append(box(iso, -.72, 0, -.44, .26, 11 * s, TEAL))
        hx, hy = iso(.12, .02)
        o.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" filter="url(#glow-s)"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#fff"/>' % (hx, hy, 8 * s, AM, hx, hy, 3.4 * s))
        gx, gy = iso(.3, .5)
        rx = 50 * s
        o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#0B1B3F" fill-opacity=".35" stroke="#fff" stroke-opacity=".5" stroke-width="%.1f"/>' % (gx, gy, rx, rx / 2, 5 * s))
        o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" pathLength="100" stroke-dasharray="68 100" filter="url(#glow-s)"/>' % (gx, gy, rx, rx / 2, GREEN, 5 * s))
        o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="#E4FFF0" stroke-width="%.1f" stroke-linecap="round" pathLength="100" stroke-dasharray="68 100"/>' % (gx, gy, rx, rx / 2, 2.4 * s))
        o.append(line(iso, [(.3, .5), (.12, .02)], '#fff', 1, 'stroke-opacity=".6" stroke-dasharray="2 4"'))
        o.append(box(iso, .22, .42, .38, .58, 9 * s, AM))
    elif kind == 'energy':
        o.append(box(iso, -.3, -.8, .2, -.42, 20 * s, '#1E6FD9'))
        zi = mk_iso(cx, cy - 20 * s, w, h)
        o.append(rect(zi, -.2, -.72, .1, -.5, '#9FF5E6', 'opacity=".9"'))
        cols = ['#1E6FD9', '#2B8AF0', '#35C2F0', TEAL, '#34D399']
        for k, hh in enumerate((58, 47, 37, 27, 17)):
            u = -.78 + k * .33
            o.append(box(iso, u, .12, u + .2, .5, hh * s, cols[k]))
    elif kind == 'security':
        o.append(box(iso, -.86, -.86, .86, -.76, 12 * s, '#3FA9F5'))
        o.append(box(iso, -.86, -.76, -.76, .86, 12 * s, '#3FA9F5'))
        o.append(rect(iso, -.36, -.36, .36, .36, 'none', 'stroke="%s" stroke-width="%.1f" filter="url(#glow-s)"' % (TEAL, 4 * s)))
        o.append(box(iso, -.28, -.28, .28, .28, 24 * s, '#1E6FD9'))
        o.append(box(iso, .76, -.76, .86, .86, 12 * s, '#3FA9F5'))
        o.append(box(iso, -.76, .76, .76, .86, 12 * s, '#3FA9F5'))
        x, y = cx, cy - 24 * s - 78 * s
        k = s * 1.15
        sh = 'M%.1f %.1f l%.1f %.1f v%.1f c0 %.1f %.1f %.1f %.1f %.1f c%.1f %.1f %.1f %.1f %.1f %.1f v%.1f z' % (
            x, y, 30 * k, 11 * k, 23 * k, 21 * k, -14 * k, 34 * k, -30 * k, 41 * k, -16 * k, -7 * k, -30 * k, -20 * k, -30 * k, -41 * k, -23 * k)
        o.append('<path d="%s" fill="none" stroke="#9FF5E6" stroke-width="%.1f" filter="url(#glow)" opacity=".8"/>' % (sh, 5 * k))
        o.append('<path d="%s" fill="#0B1B3F" fill-opacity=".75" stroke="#9FF5E6" stroke-width="%.1f"/>' % (sh, 1.8 * k))
        o.append('<polyline points="%.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" stroke-linejoin="round"/>'
                 % (x - 12 * k, y + 38 * k, x - 3 * k, y + 47 * k, x + 13 * k, y + 28 * k, GREEN, 3.4 * k))
    return ''.join(o)


def hero_art():
    cx, w, h, t = 450, 176, 88, 18
    ys = [176, 338, 500]
    o = ['<svg viewBox="0 0 760 650" width="100%%" role="img" aria-label="Ba tầng năng lực của DTS: phần cứng, phần mềm, giải pháp" font-family="%s">' % FONT,
         '<ellipse cx="%d" cy="%d" rx="300" ry="110" fill="url(#g-halo)"/>' % (cx, 560),
         '<ellipse cx="%d" cy="%d" rx="320" ry="190" fill="url(#g-halo2)" opacity=".55"/>' % (cx, 190)]
    o.append('<a href="#he-thong-nhung" aria-label="Phần cứng"><g class="fl f3">' + scene('hardware', cx, ys[2], w, h, t) + '</g></a>')
    o.append(v3.beam(cx, w, h, t, ys[1], ys[2]))
    o.append('<a href="#phan-mem" aria-label="Phần mềm"><g class="fl f2">' + scene('software', cx, ys[1], w, h, t) + '</g></a>')
    o.append(v3.beam(cx, w, h, t, ys[0], ys[1]))
    o.append('<a href="#giai-phap" aria-label="Giải pháp"><g class="fl f1">' + scene('solution', cx, ys[0], w, h, t) + '</g></a>')
    for (vi, en, col), y in zip([('Giải pháp', 'Solutions', TEAL), ('Phần mềm', 'Software', CY), ('Phần cứng', 'Hardware', '#7FA8FF')], ys):
        o.append('<line x1="186" y1="%d" x2="%d" y2="%d" stroke="#fff" stroke-opacity=".35"/>' % (y, cx - w - 8, y))
        o.append('<rect x="20" y="%d" width="166" height="46" rx="23" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".28"/>' % (y - 23))
        o.append('<circle cx="44" cy="%d" r="6" fill="%s"/><circle cx="44" cy="%d" r="11" fill="%s" opacity=".3"/>' % (y, col, y, col))
        o.append('<text x="64" y="%d" fill="#fff" font-size="15.5" font-weight="600">%s</text>' % (y - 1, vi))
        o.append('<text x="64" y="%d" fill="#B9D4FF" font-size="11.5" font-style="italic">%s</text>' % (y + 14, en))
    o.append('</svg>')
    return ''.join(o)


KIND = {'phan-mem': 'software', 'he-thong-nhung': 'hardware', 'an-toan-thong-tin': 'security', 'nang-luong': 'energy'}
BG = {'phan-mem': (N, B1, B2, B3, .6, .3), 'he-thong-nhung': (N, B2, B1, B3, .35, .3),
      'an-toan-thong-tin': (N, B1, B3, B2, .5, .35), 'nang-luong': (N, B2, B3, B1, .55, .3)}


def art6(fid, W=300, H=243):
    k = KIND[fid]
    cx, cy = W / 2, H / 2
    sc = W / 300.0
    w = 112 * sc
    dy = {'software': 34, 'hardware': 24, 'security': 52, 'energy': 44}[k] * sc
    return ('<svg viewBox="0 0 %d %d" width="100%%" height="100%%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' % (W, H)
            + v3.glow_bg(W, H, *BG[fid]) + scene(k, cx, cy + dy, w, w / 2, 12 * sc) + '</svg>')


CSS5 = """
/* ===== v6: gọn nền, đầu tư hình chính ===== */
.hero::after{background:linear-gradient(114deg,transparent 0 50%,rgba(22,104,214,.16) 50% 66%,rgba(53,194,240,.08) 66% 79%,rgba(27,63,160,.26) 79%),linear-gradient(66deg,transparent 0 81%,rgba(45,212,191,.09) 81% 88%,transparent 88%)}
.hart svg{max-width:700px}
.caps{grid-template-columns:repeat(4,1fr)}
.caps a{display:grid;grid-template-columns:auto 1fr;column-gap:14px;row-gap:2px;align-items:center;padding:18px 22px}
.caps a::before{display:none}
.caps a .hx{grid-row:1/3}
.caps a b{align-self:end;font-size:16px;line-height:1.3}.caps a span{align-self:start}
.gcards{grid-template-columns:repeat(4,1fr);gap:22px}
.gart{aspect-ratio:300/215}
.gask{grid-column:1/-1}
.gask .gtxt{display:grid;grid-template-columns:1.1fr 1.4fr auto;align-items:center;gap:36px;padding:30px 36px}
.gask .more{margin-top:0}
.sic{background:none;width:60px;height:60px}
@media(max-width:1100px){.gcards{grid-template-columns:1fr 1fr}}
@media(max-width:980px){.caps{grid-template-columns:1fr 1fr}.gask .gtxt{grid-template-columns:1fr;gap:14px}}
@media(max-width:640px){.gcards{grid-template-columns:1fr}.caps{grid-template-columns:1fr}.caps a,.caps a:nth-child(even){border-left:0}.caps a:nth-child(2){border-top:1px solid rgba(255,255,255,.14)}}
"""


def gfx_post(t):
    t, n = re.subn(r'<svg viewBox="0 0 760 650".*?</svg>', lambda m: hero_art(), t, count=1, flags=re.S)
    assert n == 1
    old = v3.card_art(4, 400, 250)
    assert old in t
    t = t.replace(old, art6('he-thong-nhung', 400, 250))
    old = v3.card_art(3)
    assert old in t
    t = t.replace(old, art6('nang-luong'))
    icons = {'Phát triển phần mềm theo yêu cầu': 'soft', 'Hiệu chỉnh và kiểm thử phần mềm': 'test', 'Hỗ trợ kỹ thuật và bảo trì': 'support',
             'Lập trình phần mềm nhúng': 'chip', 'Thiết kế và gia công thiết bị': 'board', 'Tự động hóa điện': 'gear',
             'Bảo vệ an toàn thông tin': 'shield', 'Khắc phục sự cố an toàn thông tin': 'alert'}
    for name, g in BI.items():
        t, n = re.subn(r'(<span class="bi"><svg[^>]*>)(?:(?!</svg>).)*(</svg></span><h3>%s)' % re.escape(name),
                       lambda mm: mm.group(1) + g + mm.group(2), t, flags=re.S)
        assert n == 1, (name, n)
    old = v3.tile3(605, 70, 46, 23, 8, 'sol', 'energy')
    assert old in t
    t = t.replace(old, v3.tile3(605, 70, 46, 23, 8, 'sol', 'solution'))
    for name, ic in icons.items():
        t, n = re.subn(r'<div class="sic"><svg(?:(?!</svg>).)*</svg></div>(<div><h3>%s</h3>)' % re.escape(name),
                       lambda mm: '<div class="sic">' + hexicon(ic, 60) + '</div>' + mm.group(1), t, flags=re.S)
        assert n == 1, (name, n)
    return t
