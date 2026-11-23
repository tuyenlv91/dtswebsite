"""Năm phương án bìa hồ sơ năng lực DTS. Chạy: python covers.py  ->  bia-phuong-an.html, .pdf, ảnh từng bìa."""
import math, random, pathlib, sys
import build as B
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
W, H = 794, 1123
IND, NAVY, ROYAL, CYAN, AMBER = B.IND, B.NAVY, B.ROYAL, B.CYAN, B.AMBER


def bg(gx=.6, gy=.3):
    return (f'<defs><linearGradient id="k1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050D24"/><stop offset=".6" stop-color="{NAVY}"/><stop offset="1" stop-color="#123A8C"/></linearGradient>'
            f'<radialGradient id="k2" cx="{gx}" cy="{gy}" r=".5"><stop offset="0" stop-color="{ROYAL}" stop-opacity=".6"/><stop offset="1" stop-color="{ROYAL}" stop-opacity="0"/></radialGradient>'
            f'<linearGradient id="k3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{ROYAL}"/><stop offset="1" stop-color="{IND}"/></linearGradient></defs>'
            f'<rect width="{W}" height="720" fill="url(#k1)"/><rect width="{W}" height="720" fill="url(#k2)"/>')


def lower():
    """Nửa dưới theo bản 2: các mảng hình học nhiều sắc xanh."""
    return (f'<polygon points="0,640 0,540 300,600" fill="{CYAN}" opacity=".95"/>'
            f'<polygon points="300,600 0,540 0,470 430,575" fill="{CYAN}" opacity=".45"/>'
            f'<polygon points="794,480 794,436 430,575" fill="{ROYAL}" opacity=".9"/>'
            f'<polygon points="794,560 794,480 430,575 620,610" fill="{CYAN}" opacity=".7"/>'
            f'<polygon points="0,640 300,600 430,575 620,610 794,560 794,{H} 0,{H}" fill="url(#k3)"/>'
            f'<polygon points="0,{H} 0,860 794,{H}" fill="{NAVY}" opacity=".55"/>'
            f'<polygon points="794,{H} 794,930 420,{H}" fill="{CYAN}" opacity=".22"/>'
            f'<g transform="translate(560,700)">{B.stripes(0, 0, 234, gap=11, th=4)}</g>')


# ---------- 1. Dòng chảy ----------
def art_flow():
    return B.dot_matrix(470, 30, 22, 8) + f'<g transform="translate(0,-60)">{B.flow_lines()}</g>'


# ---------- 2. Mạng kết nối ----------
def art_network():
    r = random.Random(7); pts = []
    for gx in range(-1, 13):
        for gy in range(0, 9):
            pts.append((gx * 70 + r.uniform(-26, 26) + (35 if gy % 2 else 0), 30 + gy * 62 + r.uniform(-22, 22)))
    out = []
    for i, (x1, y1) in enumerate(pts):
        for x2, y2 in pts[i + 1:]:
            d = math.hypot(x1 - x2, y1 - y2)
            if d < 96: out.append(f'<path d="M{x1:.0f},{y1:.0f} L{x2:.0f},{y2:.0f}" stroke="{CYAN}" stroke-width="1" opacity="{.5 - d / 300:.2f}"/>')
    for x, y in pts:
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="2.6" fill="{CYAN}" opacity=".8"/>')
    hubs = [(96, 250), (262, 150), (410, 300), (560, 190), (706, 300)]
    path = 'M' + ' L'.join(f'{x},{y}' for x, y in hubs)
    out.append(f'<path d="{path}" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>')
    for i, (x, y) in enumerate(hubs):
        c = AMBER if i == 2 else '#FFFFFF'
        out.append(f'<circle cx="{x}" cy="{y}" r="22" fill="none" stroke="{c}" stroke-width="1.2" opacity=".5"/><circle cx="{x}" cy="{y}" r="12" fill="{NAVY}" stroke="{c}" stroke-width="2.6"/><circle cx="{x}" cy="{y}" r="4.5" fill="{c}"/>')
    return ''.join(out)


# ---------- 3. Sóng điện ba pha ----------
def art_waves():
    out = [f'<path d="M0,290 H{W}" stroke="{CYAN}" stroke-width="1" opacity=".35"/>']
    cols = ['#FFFFFF', CYAN, AMBER]
    for ph in range(3):
        for k in range(7):
            pts = [(x, 290 + (128 - k * 9) * math.sin(x / 78 + ph * 2 * math.pi / 3) * (0.55 + 0.45 * math.sin(x / 520 + .6))) for x in range(-4, W + 5, 4)]
            out.append(f'<polyline points="{B.poly(pts)}" fill="none" stroke="{cols[ph]}" stroke-width="{2.6 if k == 0 else 1}" opacity="{1 if k == 0 else .34 - k * .04:.2f}"/>')
    # lấy mẫu: các vạch đứng và điểm trên pha trắng, nửa bên phải
    for x in range(420, W, 22):
        y = 290 + 128 * math.sin(x / 78) * (0.55 + 0.45 * math.sin(x / 520 + .6))
        out.append(f'<path d="M{x},290 V{y:.1f}" stroke="#FFFFFF" stroke-width="1.2" opacity=".55"/><circle cx="{x}" cy="{y:.1f}" r="4" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2"/>')
    return ''.join(out)


# ---------- 4. Vòng đo lường ----------
def art_rings():
    cx, cy = 520, 300; out = []
    for i, rr in enumerate(range(50, 430, 38)):
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="none" stroke="{CYAN}" stroke-width="1" opacity="{.6 - i * .045:.2f}" {"stroke-dasharray=\'3 7\'" if i % 3 == 1 else ""}/>')
    def arc(rr, a0, a1, col, sw):
        p = lambda a: f'{cx + rr * math.cos(math.radians(a)):.1f},{cy + rr * math.sin(math.radians(a)):.1f}'
        return f'<path d="M{p(a0)} A{rr},{rr} 0 {1 if a1 - a0 > 180 else 0} 1 {p(a1)}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>'
    out += [arc(126, 150, 320, '#FFFFFF', 5), arc(164, 200, 300, AMBER, 7), arc(202, 120, 250, CYAN, 5), arc(240, 170, 215, '#FFFFFF', 3), arc(88, -40, 120, CYAN, 4)]
    for a in range(0, 360, 5):
        r0, r1 = 278, (296 if a % 30 == 0 else 286)
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        out.append(f'<path d="M{cx + r0 * ca:.1f},{cy + r0 * sa:.1f} L{cx + r1 * ca:.1f},{cy + r1 * sa:.1f}" stroke="{CYAN}" stroke-width="{2 if a % 30 == 0 else 1}" opacity=".8"/>')
    out.append(f'<path d="M{cx - 470},{cy} H{cx + 300} M{cx},{cy - 320} V{cy + 330}" stroke="{CYAN}" stroke-width="1" opacity=".35"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="16" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.6"/><circle cx="{cx}" cy="{cy}" r="5" fill="{AMBER}"/>')
    a = math.radians(248); out.append(f'<path d="M{cx},{cy} L{cx + 262 * math.cos(a):.1f},{cy + 262 * math.sin(a):.1f}" stroke="{AMBER}" stroke-width="2.4"/>')
    return ''.join(out)


# ---------- 5. Mạch tích hợp ----------
def art_circuit():
    cx, cy = 430, 270; out = [B.pcb(W, 620, 11, bundles=14, op=.26)]
    tr = []
    for i in range(-3, 4):
        o = i * 16; L = 150 + abs(i) * 14
        tr.append(f'M{cx + 70},{cy + o} H{cx + L} L{cx + L + 60},{cy + o + (60 if i >= 0 else -60)} H{W}')
        tr.append(f'M{cx - 70},{cy + o} H{cx - L} L{cx - L - 60},{cy + o + (60 if i >= 0 else -60)} H0')
        tr.append(f'M{cx + o},{cy - 70} V{cy - L + 30} L{cx + o + (50 if i >= 0 else -50)},{cy - L - 20} V0')
        tr.append(f'M{cx + o},{cy + 70} V{cy + L - 20} L{cx + o + (50 if i >= 0 else -50)},{cy + L + 30} V640')
    out.append(f'<path d="{" ".join(tr)}" fill="none" stroke="{CYAN}" stroke-width="1.8" opacity=".9"/>')
    for i in (-3, 0, 3):
        o = i * 16; L = 150 + abs(i) * 14
        out.append(f'<circle cx="{cx + L}" cy="{cy + o}" r="5" fill="{NAVY}" stroke="{AMBER if i == 0 else "#FFFFFF"}" stroke-width="2.2"/><circle cx="{cx - L}" cy="{cy + o}" r="5" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.2"/>')
    for k, s in enumerate((140, 104, 64)):
        out.append(f'<rect x="{cx - s / 2}" y="{cy - s / 2}" width="{s}" height="{s}" rx="{8 - k * 2}" fill="{["#081633", "#0D2A66", ROYAL][k]}" stroke="{[CYAN, CYAN, "#FFFFFF"][k]}" stroke-width="{2.4 if k != 1 else 1}"/>')
    out.append(f'<rect x="{cx - 14}" y="{cy - 14}" width="28" height="28" fill="{AMBER}"/>')
    return ''.join(out)



# ---------- 6. Quỹ đạo ----------
def art_orbits():
    cx, cy, th = 430, 285, math.radians(-18); out = []
    def pt(rx, ry, a):
        a = math.radians(a); x, y = rx * math.cos(a), ry * math.sin(a)
        return cx + x * math.cos(th) - y * math.sin(th), cy + x * math.sin(th) + y * math.cos(th)
    for k in range(7):
        rx, ry = 95 + k * 62, 34 + k * 24
        out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate(-18 {cx} {cy})" fill="none" stroke="{CYAN}" stroke-width="{1.6 if k % 2 == 0 else 1}" opacity="{.85 - k * .09:.2f}" {"stroke-dasharray=\'2 7\'" if k % 2 else ""}/>')
    nodes = [(0, 200, '#FFFFFF'), (2, 320, '#FFFFFF'), (2, 150, AMBER), (4, 25, '#FFFFFF'), (4, 215, '#FFFFFF'), (6, 285, '#FFFFFF')]
    for k, a, c in nodes:
        x, y = pt(95 + k * 62, 34 + k * 24, a)
        out.append(f'<path d="M{cx},{cy} L{x:.1f},{y:.1f}" stroke="{c}" stroke-width="1" opacity=".35"/><circle cx="{x:.1f}" cy="{y:.1f}" r="18" fill="none" stroke="{c}" stroke-width="1" opacity=".5"/><circle cx="{x:.1f}" cy="{y:.1f}" r="9" fill="{NAVY}" stroke="{c}" stroke-width="2.6"/><circle cx="{x:.1f}" cy="{y:.1f}" r="3.4" fill="{c}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="46" fill="{ROYAL}" opacity=".35"/><circle cx="{cx}" cy="{cy}" r="28" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.6"/><circle cx="{cx}" cy="{cy}" r="12" fill="{CYAN}"/>')
    return ''.join(out)


# ---------- 7. Địa hình dữ liệu ----------
def art_terrain():
    def hgt(u, v):
        return (.95 * math.exp(-((u + .28) ** 2 + (v - .42) ** 2) / .045) + .62 * math.exp(-((u - .46) ** 2 + (v - .62) ** 2) / .035)
                + .3 * math.exp(-((u + .75) ** 2 + (v - .7) ** 2) / .03) + .05 * math.sin(7 * u + 5 * v))
    def proj(u, v):
        s = .42 + .8 * v
        return 397 + u * 560 * s, 190 + (v ** 1.5) * 400 - hgt(u, v) * 150 * s
    out = []; NU, NV = 44, 22
    for j in range(NV + 1):
        v = j / NV
        pts = [proj(-1 + 2 * i / NU, v) for i in range(NU + 1)]
        out.append(f'<polyline points="{B.poly(pts)}" fill="none" stroke="{CYAN}" stroke-width="1" opacity="{.18 + .6 * v:.2f}"/>')
    for i in range(0, NU + 1, 2):
        u = -1 + 2 * i / NU
        pts = [proj(u, j / NV) for j in range(NV + 1)]
        out.append(f'<polyline points="{B.poly(pts)}" fill="none" stroke="{CYAN}" stroke-width="1" opacity=".3"/>')
    ridge = [proj(-1 + 2 * i / NU, .42) for i in range(NU + 1)]
    out.append(f'<polyline points="{B.poly(ridge)}" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>')
    for (u, v, c) in [(-.28, .42, AMBER), (.46, .62, '#FFFFFF'), (-.75, .7, '#FFFFFF')]:
        x, y = proj(u, v)
        out.append(f'<path d="M{x:.1f},{y:.1f} V{y - 70:.1f}" stroke="{c}" stroke-width="1.6"/><circle cx="{x:.1f}" cy="{y - 70:.1f}" r="5" fill="{c}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="{NAVY}" stroke="{c}" stroke-width="2.6"/>')
    return ''.join(out)


# ---------- 8. Hội tụ ----------
def art_converge():
    fx, fy = 470, 285; out = []
    n = 41
    for i in range(n):
        y = 30 + i * 13.2
        key = i % 9 == 2
        col = '#FFFFFF' if key else CYAN
        out.append(f'<path d="M0,{y:.1f} C230,{y:.1f} 320,{fy} {fx},{fy}" fill="none" stroke="{col}" stroke-width="{2.2 if key else 1}" opacity="{1 if key else .5}"/>')
        if key: out.append(f'<circle cx="46" cy="{y:.1f}" r="5" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.2"/>')
    for k in range(-3, 4):
        if k == 0: continue
        out.append(f'<path d="M{fx},{fy} C{fx + 120},{fy} {fx + 200},{fy - 60 + k * 9} {W},{fy - 110 + k * 16}" fill="none" stroke="{CYAN}" stroke-width="1" opacity=".5"/>')
    out.append(f'<path d="M{fx},{fy} C{fx + 120},{fy} {fx + 200},{fy - 60} {W},{fy - 110}" fill="none" stroke="{AMBER}" stroke-width="3.4"/>')
    out.append(f'<circle cx="{fx}" cy="{fy}" r="34" fill="none" stroke="{AMBER}" stroke-width="1.2" opacity=".6"/><circle cx="{fx}" cy="{fy}" r="18" fill="{NAVY}" stroke="{AMBER}" stroke-width="3"/><circle cx="{fx}" cy="{fy}" r="6.5" fill="{AMBER}"/>')
    return ''.join(out)


# ---------- 9. Tổ ong mô-đun ----------
def art_hex():
    R = 38; out = []; r = random.Random(4); cells = {}
    dx, dy = R * math.sqrt(3), R * 1.5
    def hexpts(cx, cy, rr):
        return ' '.join(f'{cx + rr * math.cos(math.radians(60 * k - 90)):.1f},{cy + rr * math.sin(math.radians(60 * k - 90)):.1f}' for k in range(6))
    for row in range(-1, 12):
        for col in range(-1, 14):
            cx = col * dx + (dx / 2 if row % 2 else 0); cy = row * dy + 10
            cells[(row, col)] = (cx, cy)
            d = math.hypot(cx - 470, cy - 270) / 520
            op = max(.08, .75 - d)
            fill = 'none'
            q = r.random()
            if q < .1: fill = ROYAL
            elif q < .16: fill = CYAN
            out.append(f'<polygon points="{hexpts(cx, cy, R - 3)}" fill="{fill}" fill-opacity="{.35 if fill != "none" else 0}" stroke="{CYAN}" stroke-width="1" opacity="{op:.2f}"/>')
    chain = [(3, 2), (3, 3), (4, 4), (4, 5), (3, 5), (3, 6), (4, 7)]
    pts = [cells[c] for c in chain]
    out.append(f'<polyline points="{B.poly(pts)}" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>')
    for i, (cx, cy) in enumerate(pts):
        c = AMBER if i == 3 else '#FFFFFF'
        out.append(f'<polygon points="{hexpts(cx, cy, R - 3)}" fill="{AMBER if i == 3 else NAVY}" fill-opacity="{.95 if i == 3 else .7}" stroke="{c}" stroke-width="2.4"/><circle cx="{cx:.1f}" cy="{cy:.1f}" r="5" fill="{NAVY if i == 3 else "#FFFFFF"}"/>')
    return ''.join(out)


# ---------- 10. Quả cầu số ----------
def art_sphere():
    cx, cy, R = 470, 285, 232; out = [f'<g transform="rotate(-16 {cx} {cy})">']
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{ROYAL}" opacity=".16"/><circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{CYAN}" stroke-width="1.6"/>')
    for lat in range(-75, 76, 15):
        a = math.radians(lat); rx = R * math.cos(a)
        out.append(f'<ellipse cx="{cx}" cy="{cy + R * math.sin(a) * .97:.1f}" rx="{rx:.1f}" ry="{rx * .26:.1f}" fill="none" stroke="{CYAN}" stroke-width="1" opacity=".6"/>')
    for lon in range(0, 180, 15):
        rx = R * abs(math.cos(math.radians(lon)))
        out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx:.1f}" ry="{R}" fill="none" stroke="{CYAN}" stroke-width="1" opacity=".42"/>')
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{R + 96}" ry="62" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".8" stroke-dasharray="3 8"/>')
    nodes = [(-150, -60), (-60, 70), (30, -110), (120, 20), (60, 150)]
    path = ' '.join(f'{"M" if i == 0 else "L"}{cx + x},{cy + y}' for i, (x, y) in enumerate(nodes))
    out.append(f'<path d="{path}" fill="none" stroke="#FFFFFF" stroke-width="2.2"/>')
    for i, (x, y) in enumerate(nodes):
        c = AMBER if i == 2 else '#FFFFFF'
        out.append(f'<circle cx="{cx + x}" cy="{cy + y}" r="16" fill="none" stroke="{c}" stroke-width="1" opacity=".5"/><circle cx="{cx + x}" cy="{cy + y}" r="8" fill="{NAVY}" stroke="{c}" stroke-width="2.6"/><circle cx="{cx + x}" cy="{cy + y}" r="3" fill="{c}"/>')
    out.append('</g>')
    return ''.join(out)



# ---------- 11. Con mắt dữ liệu ----------
def art_iris():
    cx, cy = 430, 285; r = random.Random(3); out = []
    out.append(f'<circle cx="{cx}" cy="{cy}" r="262" fill="none" stroke="{CYAN}" stroke-width="1" opacity=".4" stroke-dasharray="2 8"/>')
    for a in range(0, 360, 2):
        t = math.radians(a)
        L = 150 + 46 * math.sin(a * .21) + 30 * math.sin(a * .53 + 1) + r.uniform(-14, 14)
        ca, sa = math.cos(t), math.sin(t)
        out.append(f'<path d="M{cx + 74 * ca:.1f},{cy + 74 * sa:.1f} L{cx + L * ca:.1f},{cy + L * sa:.1f}" stroke="{CYAN}" stroke-width="1.4" opacity="{.45 + .4 * r.random():.2f}"/>')
        if a % 6 == 0:
            L2 = L + 30 + r.uniform(0, 50)
            out.append(f'<path d="M{cx + (L + 10) * ca:.1f},{cy + (L + 10) * sa:.1f} L{cx + L2 * ca:.1f},{cy + L2 * sa:.1f}" stroke="{CYAN}" stroke-width="1" opacity=".3"/>')
    for i, a in enumerate((200, 252, 304, 356, 48)):
        t = math.radians(a); ca, sa = math.cos(t), math.sin(t); c = AMBER if i == 2 else '#FFFFFF'
        out.append(f'<path d="M{cx + 74 * ca:.1f},{cy + 74 * sa:.1f} L{cx + 300 * ca:.1f},{cy + 300 * sa:.1f}" stroke="{c}" stroke-width="2.4"/><circle cx="{cx + 300 * ca:.1f}" cy="{cy + 300 * sa:.1f}" r="7" fill="{NAVY}" stroke="{c}" stroke-width="2.6"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="74" fill="#050D24" stroke="#FFFFFF" stroke-width="2.6"/><circle cx="{cx}" cy="{cy}" r="50" fill="none" stroke="{CYAN}" stroke-width="1.2"/><circle cx="{cx}" cy="{cy}" r="26" fill="{ROYAL}"/><circle cx="{cx - 9}" cy="{cy - 9}" r="7" fill="#FFFFFF"/>')
    return ''.join(out)


# ---------- 12. Vân tay năng lượng ----------
def art_fingerprint():
    cx, cy = 420, 300; r = random.Random(9); out = [f'<g transform="rotate(-14 {cx} {cy})">']
    for k in range(3, 34):
        pts = []
        for a in range(0, 361, 3):
            t = math.radians(a)
            rr = k * 10.5 * (1 + .1 * math.sin(3 * t + k * .21) + .07 * math.sin(5 * t - k * .33) + .04 * math.sin(2 * t + 1))
            pts.append((cx + rr * math.cos(t), cy + rr * 1.18 * math.sin(t)))
        key = k % 6 == 2
        col = AMBER if k == 14 else ('#FFFFFF' if key else CYAN)
        dash = f'{r.randint(70, 300)} {r.randint(8, 26)} {r.randint(40, 180)} {r.randint(8, 20)}'
        out.append(f'<polyline points="{B.poly(pts)}" fill="none" stroke="{col}" stroke-width="{2.6 if key else 1.3}" opacity="{1 if key else max(.2, .75 - k * .014):.2f}" stroke-dasharray="{dash}" stroke-dashoffset="{r.randint(0, 200)}" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="9" fill="{AMBER}"/></g>')
    return ''.join(out)


# ---------- 13. Bình minh số ----------
def art_sunrise():
    cx, cy = 397, 610; out = []
    out.append(f'<defs><radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{AMBER}" stop-opacity=".9"/><stop offset=".35" stop-color="{AMBER}" stop-opacity=".25"/><stop offset="1" stop-color="{AMBER}" stop-opacity="0"/></radialGradient></defs>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="330" fill="url(#sun)"/>')
    for a in range(180, 361, 4):
        t = math.radians(a); ca, sa = math.cos(t), math.sin(t)
        r1 = 560 if a % 12 == 0 else 470
        out.append(f'<path d="M{cx + 120 * ca:.1f},{cy + 120 * sa:.1f} L{cx + r1 * ca:.1f},{cy + r1 * sa:.1f}" stroke="{CYAN}" stroke-width="1" opacity="{.5 if a % 12 == 0 else .25}"/>')
    for i, rr in enumerate(range(150, 560, 34)):
        key = i % 3 == 1 and i < 14
        seg = 26 + i * 9
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="none" stroke="{"#FFFFFF" if key else CYAN}" stroke-width="{3 if key else 1.2}" opacity="{1 if key else .6}" stroke-dasharray="{seg} {10 + i}" transform="rotate({i * 17} {cx} {cy})"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="112" fill="{AMBER}"/><circle cx="{cx}" cy="{cy}" r="126" fill="none" stroke="{AMBER}" stroke-width="2" opacity=".7"/>')
    return ''.join(out)


# ---------- 14. Xoáy hạt ----------
def art_spiral():
    cx, cy = 440, 290; out = []
    ga = math.radians(137.508)
    for n in range(1, 900):
        a = n * ga; rr = 9.6 * math.sqrt(n)
        x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{1.1 + n / 900 * 3.6:.2f}" fill="{CYAN}" opacity="{.95 - n / 900 * .6:.2f}"/>')
    for i, n in enumerate((70, 205, 330, 540, 770)):
        a = n * ga; rr = 9.6 * math.sqrt(n); x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
        c = AMBER if i == 2 else '#FFFFFF'
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="20" fill="none" stroke="{c}" stroke-width="1" opacity=".55"/><circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="{NAVY}" stroke="{c}" stroke-width="2.6"/><circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="{c}"/>')
    return ''.join(out)


# ---------- 15. Nhịp phụ tải ----------
def art_pulse():
    cy = 285; r = random.Random(21); out = [f'<path d="M0,{cy} H{W}" stroke="{CYAN}" stroke-width="1" opacity=".4"/>']
    hs = []
    xs = list(range(24, W - 16, 10))
    for i, x in enumerate(xs):
        t = i / len(xs) * 48                       # hai ngày liên tiếp
        d = t % 24
        base = .22 + .6 / (1 + math.exp(-(d - 6.5) * 1.5)) - .56 / (1 + math.exp(-(d - 21.5) * 1.4)) - .18 * math.exp(-((d - 12) ** 2) / .8)
        hs.append(max(.08, base + r.uniform(-.07, .07)))
    top = sorted(range(len(hs)), key=lambda i: -hs[i])
    peak = top[0]; keys = set()
    for i in top[1:]:
        if all(abs(i - j) > 9 for j in keys | {peak}): keys.add(i)
        if len(keys) == 4: break
    for i, (x, h) in enumerate(zip(xs, hs)):
        hh = h * 230
        col = AMBER if i == peak else ('#FFFFFF' if i in keys else CYAN)
        op = 1 if (i == peak or i in keys) else .35 + h * .6
        out.append(f'<rect x="{x - 2.6}" y="{cy - hh:.1f}" width="5.2" height="{2 * hh:.1f}" rx="2.6" fill="{col}" opacity="{op:.2f}"/>')
        if i == peak or i in keys:
            out.append(f'<circle cx="{x}" cy="{cy - hh - 16:.1f}" r="5" fill="{NAVY}" stroke="{col}" stroke-width="2.4"/>')
    return ''.join(out)



# ---------- 16, 17. Hợp nhất: dòng chảy + vòng đo + nhịp phụ tải + con mắt + bình minh + mạng kết nối ----------
def day_profile(t):
    """Phụ tải một ngày, t từ 0 đến 1 (0 giờ đến 24 giờ)."""
    d = t * 24
    return max(.06, .2 + .62 / (1 + math.exp(-(d - 6.5) * 1.5)) - .56 / (1 + math.exp(-(d - 21.5) * 1.4)) - .2 * math.exp(-((d - 12) ** 2) / .8))


def art_synth(cx=420, cy=525, nodes=((612, 252), (690, 168), (744, 282), (640, 84)), flow_y=(170, 420)):
    r = random.Random(5); out = []
    P = lambda rr, a: (cx + rr * math.cos(math.radians(a)), cy + rr * math.sin(math.radians(a)))
    # bình minh: quầng sáng và lõi
    out.append(f'<defs><radialGradient id="sy" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{AMBER}" stop-opacity=".85"/><stop offset=".3" stop-color="{AMBER}" stop-opacity=".14"/><stop offset="1" stop-color="{AMBER}" stop-opacity="0"/></radialGradient></defs>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="300" fill="url(#sy)"/>')
    # dòng chảy: các vạch của logo đi vào vòng đo từ bên trái
    n = 19
    for i in range(n):
        y0 = flow_y[0] + i * (flow_y[1] - flow_y[0]) / (n - 1)
        a = 250 - i * 2.9
        ex, ey = P(134, a)
        key = i % 4 == 1 and i < 18
        out.append(f'<path d="M0,{y0:.1f} C{cx * .42:.0f},{y0:.1f} {ex - 130:.0f},{ey - 34:.1f} {ex:.1f},{ey:.1f}" fill="none" stroke="{"#FFFFFF" if key else CYAN}" stroke-width="{2.2 if key else 1}" opacity="{1 if key else .5}"/>')
    # vòng đo lường
    for rr, sw, op, dash in ((134, 1.4, .9, ''), (262, 1, .55, '2 7'), (300, 1, .3, '')):
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="none" stroke="{CYAN}" stroke-width="{sw}" opacity="{op}" stroke-dasharray="{dash}"/>')
    # nhịp phụ tải thành các tia quanh vòng: nửa vòng trên là 24 giờ
    for k in range(0, 97):
        t = k / 96; a = 180 + t * 180
        v = day_profile(t) + r.uniform(-.03, .03)
        x1, y1 = P(146, a); x2, y2 = P(146 + 14 + 92 * v, a)
        hour6 = k % 24 == 0
        out.append(f'<path d="M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}" stroke="{CYAN}" stroke-width="3" stroke-linecap="round" opacity="{.4 + .55 * v:.2f}"/>')
        if hour6:
            x3, y3 = P(262, a); x4, y4 = P(282, a)
            out.append(f'<path d="M{x3:.1f},{y3:.1f} L{x4:.1f},{y4:.1f}" stroke="#FFFFFF" stroke-width="2.4"/>')
    # con mắt / mặt trời
    out.append(f'<circle cx="{cx}" cy="{cy}" r="104" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.4"/><circle cx="{cx}" cy="{cy}" r="66" fill="{AMBER}"/><circle cx="{cx}" cy="{cy}" r="82" fill="none" stroke="{AMBER}" stroke-width="1.4" opacity=".7"/>')
    # mạng kết nối: từ vòng đo tỏa ra các nút
    sx, sy_ = P(262, 300)
    pts = [(sx, sy_)] + list(nodes)
    out.append(f'<path d="M{pts[0][0]:.1f},{pts[0][1]:.1f} L{pts[1][0]},{pts[1][1]} L{pts[2][0]},{pts[2][1]} L{pts[3][0]},{pts[3][1]} M{pts[2][0]},{pts[2][1]} L{pts[4][0]},{pts[4][1]} M{pts[1][0]},{pts[1][1]} L{pts[3][0]},{pts[3][1]}" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".9"/>')
    for (x, y) in nodes:
        for _ in range(2):
            dx, dy = r.uniform(-90, 90), r.uniform(-80, 60)
            out.append(f'<path d="M{x},{y} L{x + dx:.0f},{y + dy:.0f}" stroke="{CYAN}" stroke-width="1" opacity=".4"/><circle cx="{x + dx:.0f}" cy="{y + dy:.0f}" r="2.6" fill="{CYAN}" opacity=".8"/>')
    out.append(f'<circle cx="{sx:.1f}" cy="{sy_:.1f}" r="5" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.2"/>')
    for (x, y) in nodes:
        out.append(f'<circle cx="{x}" cy="{y}" r="17" fill="none" stroke="#FFFFFF" stroke-width="1" opacity=".5"/><circle cx="{x}" cy="{y}" r="8.5" fill="{NAVY}" stroke="#FFFFFF" stroke-width="2.6"/><circle cx="{x}" cy="{y}" r="3.2" fill="#FFFFFF"/>')
    return ''.join(out)


def art_synth_b():
    return art_synth(cx=330, cy=512, nodes=((522, 250), (608, 160), (700, 262), (560, 76)), flow_y=(180, 420))


COVERS = [   # 1, 2, 4, 7: đã được giữ lại (DEC-15, DEC-16); 11-15: đợt ba
    ('1', 'Dòng chảy', art_flow, (.6, .35)),
    ('2', 'Mạng kết nối', art_network, (.5, .3)),
    ('4', 'Vòng đo lường', art_rings, (.66, .42)),
    ('7', 'Địa hình dữ liệu', art_terrain, (.5, .45)),
    ('11', 'Con mắt dữ liệu', art_iris, (.54, .4)),
    ('12', 'Vân tay năng lượng', art_fingerprint, (.52, .42)),
    ('13', 'Bình minh số', art_sunrise, (.5, .7)),
    ('14', 'Xoáy hạt', art_spiral, (.55, .42)),
    ('15', 'Nhịp phụ tải', art_pulse, (.5, .4)),
    ('16', 'Hợp nhất A', art_synth, (.52, .6)),
    ('17', 'Hợp nhất B', art_synth_b, (.4, .6)),
]

CSS = f'''
@page {{ size: 210mm 297mm; margin: 0 }}
* {{ box-sizing: border-box }} html, body {{ margin: 0; background: #777 }}
body {{ font-family: 'Fira Sans', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact }}
.page {{ width: 210mm; height: 297mm; position: relative; overflow: hidden; background: {NAVY}; page-break-after: always; margin: 0 auto }}
.abs {{ position: absolute }} svg.abs {{ left: 0; top: 0 }}
.plate {{ left: 0; top: 178mm; background: #fff; padding: 5mm 9mm 5mm 16mm; border-radius: 0 4mm 4mm 0; box-shadow: 0 2mm 6mm rgba(0,0,0,.25) }}
.plate img {{ height: 25mm; display: block }}
.ct {{ left: 16mm; top: 223mm; right: 14mm }}
.t1 {{ font: 800 37pt/1.15 Montserrat; color: {AMBER} }}
.t2 {{ font: 700 19pt Montserrat; color: #fff; letter-spacing: 3px; margin-top: 1.5mm }}
.t3 {{ font: 500 10.5pt 'Fira Sans'; color: #fff; margin-top: 8mm }}
.t4 {{ font: italic 400 9.5pt 'Fira Sans'; color: #CFE9FF; margin-top: 1.2mm }}
.cf {{ left: 16mm; bottom: 9mm; font: 500 8.6pt 'Fira Sans'; color: #fff; opacity: .92 }}
.yr {{ right: 14mm; top: 12mm; font: 600 12pt Montserrat; letter-spacing: 4px; color: #fff; opacity: .9 }}
'''


def page(art, glow):
    svg = f'<svg class="abs" viewBox="0 0 {W} {H}" width="100%" height="100%" preserveAspectRatio="none">{bg(*glow)}{art()}{lower()}</svg>'
    return f'''<section class="page">{svg}<div class="abs yr">2026</div>
<div class="abs plate"><img src="{B.LOGO}" alt="DTS Industrial Digital"></div>
<div class="abs ct"><div class="t1">HỒ SƠ NĂNG LỰC</div><div class="t2">COMPANY PROFILE</div>
<div class="t3">Sản phẩm và nền tảng số &nbsp;|&nbsp; Dịch vụ kỹ thuật &nbsp;|&nbsp; Giải pháp năng lượng</div>
<div class="t4">Products and Digital Platform &nbsp;|&nbsp; Engineering Services &nbsp;|&nbsp; Energy Solutions</div></div>
<div class="abs cf">Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</div></section>'''


html = f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>DTS – Phương án bìa</title><style>{CSS}</style></head><body>' + ''.join(page(a, g) for _, _, a, g in COVERS) + '</body></html>'
(HERE / 'bia-phuong-an.html').write_text(html, encoding='utf-8')
out = HERE / 'xem-truoc'; out.mkdir(exist_ok=True)
chrome = sys.argv[1] if len(sys.argv) > 1 else '/usr/bin/google-chrome'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1.5)
    pg.goto((HERE / 'bia-phuong-an.html').as_uri()); pg.wait_for_timeout(600)
    pg.pdf(path=str(HERE / 'bia-phuong-an.pdf'), width='210mm', height='297mm', print_background=True, prefer_css_page_size=True)
    for (n, name, _, _), el in zip(COVERS, pg.query_selector_all('.page')):
        el.screenshot(path=str(out / f'bia-{n}.png'))
    b.close()
print('ok', len(COVERS))
