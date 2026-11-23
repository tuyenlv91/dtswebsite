"""Xuất hsnl.html thành hsnl.pdf (A4) và ảnh xem trước từng trang. Cần playwright + Chrome.
Chạy: python render.py [đường dẫn chrome]"""
import pathlib, sys
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
chrome = sys.argv[1] if len(sys.argv) > 1 else '/usr/bin/google-chrome'
out = HERE / 'xem-truoc'; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 794, 'height': 1123}, device_scale_factor=1.5)
    pg.goto((HERE / 'hsnl.html').as_uri()); pg.wait_for_timeout(600)
    pg.pdf(path=str(HERE / 'hsnl.pdf'), width='210mm', height='297mm', print_background=True, prefer_css_page_size=True)
    for i, el in enumerate(pg.query_selector_all('.page'), 1):
        el.screenshot(path=str(out / f'trang-{i:02d}.png'))
    print('pages', i); b.close()
