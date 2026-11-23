# -*- coding: utf-8 -*-
"""Bản demo v8 = v7 + thẻ lĩnh vực nổi bật khi chọn, sơ đồ dùng hình đúng nghĩa,
quy trình triển khai dạng sơ đồ có chiều (gfx8).
Dùng: python build_v8.py index_v1.html Logo_DTS.png index.html
"""
import sys
import build_v7 as v7
import gfx8


def build(src, logo_png):
    t = v7.build(src, logo_png)
    t = t.replace('<title>DTS – Bản demo website v7</title>', '<title>DTS – Bản demo website v8</title>')
    return gfx8.apply(t)


if __name__ == '__main__':
    out = build(sys.argv[1], sys.argv[2])
    open(sys.argv[3], 'w', encoding='utf-8').write(out)
    print('ok', len(out))
