# -*- coding: utf-8 -*-
"""Bản demo v7 = v6 + logo gốc, menu nổi, lớp chuyển động (gfx7).
Dùng: python build_v7.py index_v1.html Logo_DTS.png index.html
"""
import sys
import build_v6 as v6
import gfx7
from gfx6 import hexicon


def build(src, logo_png):
    t = v6.build(src)
    t = t.replace('<title>DTS – Bản demo website v6</title>', '<title>DTS – Bản demo website v7</title>')
    return gfx7.apply(t, v6.FIELDS, hexicon, logo_png)


if __name__ == '__main__':
    out = build(sys.argv[1], sys.argv[2])
    open(sys.argv[3], 'w', encoding='utf-8').write(out)
    print('ok', len(out))
