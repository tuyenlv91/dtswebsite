# -*- coding: utf-8 -*-
"""Xuất hình minh họa, biểu tượng của bản demo v9 thành các file SVG độc lập
và xuất toàn bộ câu chữ thành bảng CSV để điền nội dung thật.
Dùng: python xuat_tai_san.py index_v9.html thu-muc-ra
"""
import re, sys, os, csv
from html.parser import HTMLParser
import build_v3 as v3
import gfx5, gfx6, gfx7, gfx8, gfx9   # nạp đủ để GLYPH có mọi biểu tượng

src, out = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf-8').read()
XMLNS = 'xmlns="http://www.w3.org/2000/svg"'


def alone(svg):
    """Thêm xmlns và bộ dải màu, bộ lọc dùng chung để file mở độc lập được."""
    m = re.match(r'<svg\b([^>]*)>', svg)
    head = m.group(1)
    head = re.sub(r'\s(class|width|height|style)="[^"]*"', '', head)
    body = svg[m.end():]
    need = 'url(#' in body
    return '<svg %s%s>%s%s' % (XMLNS, head, v3.DEFS if need else '', body)


def save(rel, svg):
    p = os.path.join(out, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(alone(svg) + '\n')
    made.append(rel)


made = []
SVG = r'(<svg\b(?:(?!</svg>).)*</svg>)'


def view(i):
    a = t.index('<section class="view" id="%s"' % i)
    return t[a:t.index('</section>', a)]


home = view('home')
save('hinh/ba-tang.svg', re.search(r'<div class="hart">' + SVG, home, re.S).group(1))
save('hinh/so-do-giam-sat-dien-nang.svg', re.search(r'<div class="arch">' + SVG, home, re.S).group(1))
for fid, svg in re.findall(r'<a class="gcard" href="#([a-z-]+)"><div class="gart">' + SVG, home, re.S):
    save('hinh/linh-vuc-%s.svg' % fid, svg)
save('hinh/thiet-bi-gateway.svg', re.search(r'<div class="media">' + SVG, view('he-thong-nhung'), re.S).group(1))
save('hinh/man-hinh-phan-mem.svg', re.search(r'<div class="media shot">' + SVG, view('phan-mem'), re.S).group(1))
for pid, svg in re.findall(r'<section class="view" id="([a-z-]+)">(?:(?!</section>).)*?<div class="part">' + SVG, t, re.S):
    save('hinh/dau-trang-%s.svg' % pid, svg)
for k in sorted(gfx5.GLYPH):
    save('bieu-tuong/luc-giac-%s.svg' % k, gfx5.hexicon(k, 56))
for k, (name, g) in enumerate(gfx6.BI.items()):
    slug = ['phan-tach', 'canh-bao', 'bao-cao'][k]
    save('bieu-tuong/loi-ich-%s.svg' % slug, '<svg viewBox="0 0 48 48" fill="none" stroke="#1B3FA0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">%s</svg>' % g)
print(len(made), 'file SVG')


# ---------- bảng câu chữ ----------
class Text(HTMLParser):
    SKIP = {'svg', 'script', 'style', 'canvas'}
    VOID = {'img', 'br', 'input', 'meta', 'link', 'hr'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.skip, self.block, self.buf, self.rows, self.page = [], 0, None, [], [], 'chung-dau-trang'

    def handle_starttag(self, tag, attrs):
        if tag in self.VOID:
            return
        a = dict(attrs)
        if tag == 'section' and 'view' in (a.get('class') or ''):
            self.page = a.get('id')
        if tag == 'footer':
            self.page = 'chung-chan-trang'
        if tag in self.SKIP:
            self.skip += 1
        self.stack.append((tag, a.get('class') or ''))

    def handle_endtag(self, tag):
        if tag in self.VOID or not self.stack:
            return
        while self.stack and self.stack[-1][0] != tag:
            self._pop()
        if self.stack:
            self._pop()

    def _pop(self):
        tag, cls = self.stack.pop()
        if tag in self.SKIP:
            self.skip -= 1
        if self.block is not None and len(self.stack) < self.block[0]:
            txt = re.sub(r'\s+', ' ', ''.join(self.buf)).strip()
            if txt:
                self.rows.append((self.page, self.block[1], txt))
            self.block, self.buf = None, []

    def handle_data(self, d):
        if self.skip or not self.stack:
            return
        if self.block is None:
            if not d.strip():
                return
            tag, cls = self.stack[-1]
            self.block = (len(self.stack), tag + ('.' + cls.split()[0] if cls else ''))
        self.buf.append(d)


p = Text()
body = t[t.index('<body'):]
p.feed(body)
rows = [r for r in p.rows if not re.fullmatch(r'[\d\s/·.→←-]*', r[2])]
count = {}
for pg, kind, txt in rows:
    count.setdefault(txt, set()).add(pg)
seen, final = set(), []
for pg, kind, txt in rows:
    shared = len(count[txt]) >= 3
    key = (('chung' if shared else pg), txt)
    if key in seen:
        continue
    seen.add(key)
    final.append(('chung-lap-lai' if shared else pg, kind, txt))
order = ['chung-dau-trang', 'chung-lap-lai', 'chung-chan-trang', 'home', 'gioi-thieu', 'giai-phap', 'phan-mem', 'he-thong-nhung',
         'an-toan-thong-tin', 'nang-luong', 'du-an', 'tai-lieu', 'tin-tuc', 'lien-he']
final.sort(key=lambda r: order.index(r[0]) if r[0] in order else 99)
path = os.path.join(out, 'noi-dung-website.csv')
with open(path, 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['ma', 'trang', 'loai', 'tieng_viet_hien_tai', 'can_dien', 'sua_thanh', 'tieng_anh', 'ghi_chu'])
    n = {}
    for pg, kind, txt in final:
        n[pg] = n.get(pg, 0) + 1
        w.writerow(['%s-%03d' % (pg, n[pg]), pg, kind, txt, 'CẦN ĐIỀN' if '[' in txt else '', '', '', ''])
print(len(final), 'dòng câu chữ;', sum(1 for r in final if '[' in r[2]), 'dòng cần điền')
for pg in order:
    print(' ', pg, n.get(pg, 0))
