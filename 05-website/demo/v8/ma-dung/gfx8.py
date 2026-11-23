# -*- coding: utf-8 -*-
"""Lớp v8: thẻ lĩnh vực nổi bật hơn khi chọn; sơ đồ giám sát điện năng dùng hình đúng nghĩa
(công tơ, gateway, máy chủ, thiết bị người dùng); quy trình triển khai thành sơ đồ có chiều."""
import re
import build_v2 as v2
import build_v3 as v3
from build_v2 import P, shade
from gfx5 import hexicon, GLYPH
from gfx6 import mk_iso, box

FONT = v2.FONT
CY, TEAL, GREEN, AM = '#35C2F0', '#2DD4BF', '#6EE7A8', '#FFC21A'

GLYPH.update({
    'survey': '<circle cx="26" cy="26" r="8"/><path d="M32 32l8.5 8.5M22.5 26h7M26 22.5v7"/>',
    'design': '<path d="M17.5 38.5l2.6-8.4L34.6 15.6l5.8 5.8L25.9 35.9zM31.2 19l5.8 5.8M20.1 30.1l5.8 5.8"/>',
})


def face_l(iso, v, u0, z0, u1, z1, fill, extra=''):
    """Hình chữ nhật trên mặt trước-trái (mặt v = hằng số)."""
    return P([iso(u0, v, z1), iso(u1, v, z1), iso(u1, v, z0), iso(u0, v, z0)], fill, extra)


def obj(kind, cx, cy, w, h):
    iso = mk_iso(cx, cy, w, h)
    o = []
    if kind == 'meter':          # công tơ điện: hộp đứng, màn hình số, đĩa quay, hàng cọc đấu dây
        o.append(box(iso, -.44, -.3, .44, .3, 66, '#D7E5FA'))
        v = .3
        o.append(face_l(iso, v, -.34, 40, .34, 58, '#0B1B3F', 'stroke="#9FE8FF" stroke-width="1"'))
        for k in range(5):
            u = -.27 + k * .12
            o.append(face_l(iso, v, u, 44, u + .08, 54, TEAL if k < 4 else AM))
        o.append(face_l(iso, v, -.34, 30, .34, 34, '#1B3FA0'))
        o.append(face_l(iso, v, -.05, 30, .12, 34, '#E0483A'))
        o.append(face_l(iso, v, -.44, 2, .44, 18, '#8EA6CC'))
        for k in range(4):
            u = -.33 + k * .2
            o.append(face_l(iso, v, u, 6, u + .08, 14, '#0B1B3F'))
    elif kind == 'gateway':      # gateway: hộp dẹt, đèn trạng thái, cổng mạng, hai ăng-ten, sóng
        for u in (-.48, .48):
            (x0, y0), (x1, y1) = iso(u, -.28, 16), iso(u, -.28, 66)
            o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#D7E5FA" stroke-width="3.4" stroke-linecap="round"/>' % (x0, y0, x1, y1))
            o.append('<circle cx="%.1f" cy="%.1f" r="3.4" fill="%s"/>' % (x1, y1, TEAL))
        o.append(box(iso, -.66, -.44, .66, .44, 17, '#2B8AF0'))
        v = .44
        for k, col in enumerate((GREEN, GREEN, AM, CY)):
            u = -.54 + k * .16
            o.append(face_l(iso, v, u, 7, u + .07, 12, col))
        for u in (.2, .42):
            o.append(face_l(iso, v, u, 4, u + .16, 13, '#0B1B3F', 'stroke="#9FE8FF" stroke-width=".8"'))
        ax, ay = iso(0, -.28, 60)
        for r in (9, 17, 25):
            o.append('<path class="pl" d="M%.1f %.1f A%d %d 0 0 1 %.1f %.1f" fill="none" stroke="%s" stroke-width="2.4" stroke-linecap="round"/>'
                     % (ax - r * .72, ay - r * .72, r, r, ax + r * .72, ay - r * .72, TEAL))
        o.append('<circle cx="%.1f" cy="%.1f" r="2.6" fill="%s"/>' % (ax, ay, TEAL))
    elif kind == 'server':       # máy chủ: ba khối xếp chồng, đèn và khe thông gió
        for k, col in enumerate(('#14378C', '#1B4DB4', '#2B8AF0')):
            z0 = k * 20
            o.append(box(iso, -.52, -.42, .52, .42, z0 + 15, col, z0=z0))
            v = .42
            o.append(face_l(iso, v, -.42, z0 + 5, -.34, z0 + 10, GREEN))
            o.append(face_l(iso, v, -.28, z0 + 5, -.2, z0 + 10, AM if k == 1 else CY))
            for j in range(3):
                u = -.06 + j * .16
                o.append(face_l(iso, v, u, z0 + 4, u + .1, z0 + 11, '#0B1B3F'))
    elif kind == 'users':        # người dùng: màn hình máy tính có biểu đồ và điện thoại
        o.append(box(iso, -.34, -.2, .34, .2, 3, '#8EA6CC'))
        o.append(box(iso, -.1, -.06, .1, .06, 18, '#B9CBEA', z0=3))
        o.append(box(iso, -.66, -.04, .66, .04, 66, '#0B1B3F', z0=18))
        v = .04
        o.append(face_l(iso, v, -.6, 23, .6, 61, '#123E9C', 'stroke="#9FE8FF" stroke-width="1"'))
        for k, (hh, col) in enumerate(((10, CY), (18, CY), (26, TEAL), (15, CY), (22, GREEN))):
            u = -.5 + k * .2
            o.append(face_l(iso, v, u, 27, u + .12, 27 + hh, col))
        o.append(box(iso, .5, .4, .78, .47, 44, '#0B1B3F'))
        o.append(face_l(iso, .47, .54, 5, .74, 39, CY, 'stroke="#E4FFF8" stroke-width=".8"'))
        o.append(face_l(iso, .47, .58, 26, .7, 34, '#E4FFF8'))
    return ''.join(o)


def arch():
    W, H = 760, 236
    o = ['<svg viewBox="0 0 %d %d" width="100%%" role="img" aria-label="Sơ đồ: công tơ điện, gateway, máy chủ web, người dùng" font-family="%s">' % (W, H, FONT)]
    xs = [110, 290, 470, 650]
    spec = [('hard', 'meter', 'Công tơ điện', 'Electricity meters'), ('hard', 'gateway', 'Gateway', 'Data collection'),
            ('soft', 'server', 'Máy chủ web', 'Web server'), ('sol', 'users', 'Người dùng', 'Web and mobile users')]
    y, w, h = 122, 62, 31
    for x in xs:
        o.append('<ellipse cx="%d" cy="%d" rx="92" ry="44" fill="url(#g-halo2)" opacity=".7"/>' % (x, y + 14))
    for i in range(3):
        x1, x2 = xs[i] + 74, xs[i + 1] - 74
        o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2.8" stroke-dasharray="2 8" stroke-linecap="round" class="flow"/>' % (x1, y + 4, x2 - 9, y + 4, TEAL))
        o.append(P([(x2 - 10, y - 3), (x2 + 2, y + 4), (x2 - 10, y + 11)], GREEN))
        o.append('<circle cy="%d" r="4.4" fill="#E4FFF8" filter="url(#glow-s)"><animate attributeName="cx" values="%d;%d" dur="1.8s" begin="%.1fs" repeatCount="indefinite"/></circle>' % (y + 4, x1, x2 - 10, i * .6))
    for x, (kind, ob, vi, en) in zip(xs, spec):
        o.append(v3.tile3(x, y, w, h, 9, kind, None))
        o.append(obj(ob, x, y, w, h))
        o.append('<text x="%d" y="196" text-anchor="middle" fill="#fff" font-size="16" font-weight="600">%s</text>' % (x, vi))
        o.append('<text x="%d" y="217" text-anchor="middle" fill="#A9C4F5" font-size="12.5" font-style="italic">%s</text>' % (x, en))
    o.append('</svg>')
    return ''.join(o)


STEP_ICONS = ['survey', 'design', 'gear', 'test', 'support']

CSS8 = """
/* ===== v8 ===== */
/* 1. thẻ lĩnh vực nổi bật khi chọn */
.js .gcard.rv.in{transition:transform .28s cubic-bezier(.2,.7,.2,1),box-shadow .28s,border-color .28s,opacity .3s;transition-delay:0s}
.gart{transition:filter .3s}
.gcards:hover .gcard:not(:hover):not(.gask) .gart{filter:saturate(.5) brightness(.78)}
.gcard:not(.gask):hover,.gcard:not(.gask):focus-visible,.js .gcard.rv.in:not(.gask):hover{transform:translateY(-10px);border-color:transparent;box-shadow:0 0 0 2px #35C2F0,0 30px 64px rgba(22,104,214,.34);outline:0}
.gcard:not(.gask):active,.js .gcard.rv.in:not(.gask):active{transform:translateY(-5px) scale(.99)}
.gcard:not(.gask)::before{content:'';position:absolute;left:0;right:0;bottom:0;height:4px;z-index:2;background:linear-gradient(90deg,#1668D6,#35C2F0,#2DD4BF);transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.gcard:not(.gask):hover::before,.gcard:not(.gask):focus-visible::before{transform:scaleX(1)}
.gno{transition:background .25s,color .25s,border-color .25s}
.gcard:hover .gno{background:#FFC21A;color:#0B1B3F;border-color:#FFC21A}
.gtxt h3{transition:color .25s}.gcard:not(.gask):hover h3{color:#1B3FA0}
.more{transition:transform .25s}.gcard:hover .more{transform:translateX(6px)}
.caps a{position:relative;transition:background .25s}
.caps a:hover{background:rgba(255,255,255,.14)}
.caps a .hx{transition:transform .3s,filter .3s}
.caps a:hover .hx{transform:scale(1.14);filter:drop-shadow(0 0 10px rgba(53,194,240,.9))}
.caps a::after{content:'';position:absolute;left:22px;right:22px;bottom:0;height:3px;border-radius:2px;background:linear-gradient(90deg,#35C2F0,#2DD4BF);transform:scaleX(0);transform-origin:left;transition:transform .3s}
.caps a:hover::after{transform:scaleX(1)}
.ddm a.mm.act{background:linear-gradient(120deg,#EEF4FF,#E4FBF5);box-shadow:inset 3px 0 #1668D6}
/* 3. quy trình triển khai: sơ đồ có chiều */
.steps{grid-template-columns:repeat(5,1fr);gap:0}
.step,.step:first-child{position:relative;padding:0 14px;border:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
.step.s0{--k:0}.step.s1{--k:1}.step.s2{--k:2}.step.s3{--k:3}.step.s4{--k:4}
.snode{position:relative;width:72px;height:72px;margin-bottom:10px;display:grid;place-items:center}
.snode .hx{position:relative;z-index:1;width:72px;height:72px;transition:transform .3s}
.step:hover .snode .hx{transform:scale(1.1)}
.snode::before{content:'';position:absolute;inset:-8px;border-radius:50%;background:radial-gradient(circle,rgba(53,194,240,.5),transparent 66%);opacity:0;animation:npulse 5s ease-in-out infinite;animation-delay:calc(var(--k,0)*1s)}
@keyframes npulse{0%,34%,100%{opacity:0;transform:scale(.7)}10%{opacity:1;transform:scale(1.15)}30%{opacity:0;transform:scale(1.55)}}
.step::before,.step.s3::before,.step.s4::before{content:'';position:absolute;left:calc(50% + 44px);right:auto;width:calc(100% - 88px);top:34px;height:3px;border-radius:2px;background:repeating-linear-gradient(90deg,#1668D6 0 10px,transparent 10px 18px);animation:sdash .9s linear infinite}
@keyframes sdash{to{background-position:18px 0}}
.step::after{content:'';position:absolute;top:27px;left:calc(150% - 47px);border-left:13px solid #17A3B8;border-top:8.5px solid transparent;border-bottom:8.5px solid transparent}
.step.s4::before,.step.s4::after{display:none}
.sn{font-size:13px;font-weight:600;line-height:1.4;color:#1668D6;background:none;-webkit-background-clip:border-box;background-clip:border-box;-webkit-text-fill-color:#1668D6}
.step b{font-size:18px}.step span{font-size:14.5px;max-width:210px}
@media(max-width:980px){
 .steps{grid-template-columns:1fr;gap:0}
 .step,.step:first-child{display:grid;grid-template-columns:72px 1fr;column-gap:18px;row-gap:2px;align-items:start;justify-items:start;text-align:left;padding:0 0 34px}
 .snode{grid-row:1/4;margin:0}.step span{max-width:none}
 .step::before,.step.s3::before,.step.s4::before{left:34px;top:80px;width:3px;height:calc(100% - 100px);background:repeating-linear-gradient(180deg,#1668D6 0 10px,transparent 10px 18px);animation:none}
 .step::after{left:27px;top:auto;bottom:6px;border-left:8.5px solid transparent;border-right:8.5px solid transparent;border-top:13px solid #17A3B8;border-bottom:0}
 .js .step.rv::before{transform:scaleY(0);transform-origin:top}.js .step.rv.in::before{transform:scaleY(1)}
}
@media(prefers-reduced-motion:reduce){.snode::before,.step::before{animation:none}}
@media(max-width:700px){.arch{overflow-x:auto;-webkit-overflow-scrolling:touch}.arch svg{min-width:600px}}
"""

JS8 = r"""<script>
(function(){var d=document;function mark(){var id=(location.hash||'#home').slice(1);[].forEach.call(d.querySelectorAll('.ddm a.mm'),function(a){a.classList.toggle('act',a.getAttribute('href')==='#'+id)})}
addEventListener('hashchange',mark);mark()})();
</script>"""


def apply(t):
    # 2. sơ đồ giám sát điện năng
    new, k = arch(), [0]

    def rep(m):
        k[0] += 1
        return new
    t = re.sub(r'<svg viewBox="0 0 700 186"(?:(?!</svg>).)*</svg>', rep, t, flags=re.S)
    assert k[0] == 2, k[0]
    # 3. quy trình: nút lục giác có biểu tượng, nhãn "Bước 0x"
    n = [0]

    def step(m):
        n[0] += 1
        i = int(m.group(1))
        return '<div class="step s%d"><div class="snode">%s</div><div class="sn">Bước %s</div>' % (i, hexicon(STEP_ICONS[i], 72), m.group(2))
    t = re.sub(r'<div class="step s(\d)"><div class="sn">(\d\d)</div>', step, t)
    assert n[0] == 25, n[0]
    t = t.replace('</style>', CSS8 + '</style>', 1)
    assert t.count('</body>') == 1
    return t.replace('</body>', JS8 + '</body>')
