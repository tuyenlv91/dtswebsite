# -*- coding: utf-8 -*-
"""Bản demo v9 = v8 + hiệu ứng nút, đầu trang con có chuyển động, chân trang rõ tiêu đề (gfx9).
Dùng: python build_v9.py index_v1.html Logo_DTS.png index.html
"""
import sys
import build_v8 as v8
import gfx9


def build(src, logo_png):
    t = v8.build(src, logo_png)
    t = t.replace('<title>DTS – Bản demo website v8</title>', '<title>DTS – Bản demo website v9</title>')
    return gfx9.apply(t)


if __name__ == '__main__':
    out = build(sys.argv[1], sys.argv[2])
    open(sys.argv[3], 'w', encoding='utf-8').write(out)
    print('ok', len(out))
