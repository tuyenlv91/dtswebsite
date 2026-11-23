"""Kiểm tương phản WCAG 2.2 cho các cặp màu chữ/nền của từng hướng. Chạy: python kiem-tuong-phan.py"""
def lum(h):
    h = h.lstrip('#'); r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def cr(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True); return (x + 0.05) / (y + 0.05)
PAIRS = {
 'A': [('#14163A','#F8F8F5','chữ chính'),('#33355A','#F8F8F5','đoạn văn'),('#5A5C73','#F8F8F5','nhãn phụ'),('#3C2415','#F8F8F5','mã mục nâu'),('#2E3192','#F8F8F5','liên kết'),('#FFFFFF','#2E3192','nút'),('#F8F8F5','#14163A','chữ trên nền tối'),('#D5D6EA','#14163A','đoạn văn nền tối'),('#B9BCE6','#14163A','số bước')],
 'B': [('#ECEDF8','#0D0F2B','chữ chính'),('#C9CCE8','#0D0F2B','đoạn văn'),('#A9ADD0','#0D0F2B','nhãn phụ'),('#F2B544','#0D0F2B','điểm nhấn'),('#0D0F2B','#F2B544','nút'),('#C9CCE8','#161A45','đoạn văn trên thẻ'),('#A9ADD0','#161A45','nhãn trên thẻ'),('#F2B544','#161A45','mã trên thẻ')],
 'C': [('#111226','#FFFFFF','chữ chính'),('#2E3192','#FFFFFF','tiêu đề chàm'),('#3A3C55','#FFFFFF','đoạn văn'),('#55576E','#FFFFFF','nhãn phụ'),('#FFFFFF','#2E3192','chữ trên chàm'),('#E3E4F6','#2E3192','đoạn văn trên chàm'),('#FFFFFF','#3C2415','chữ trên nâu'),('#EFE6DF','#3C2415','đoạn văn trên nâu'),('#FFFFFF','#111226','chữ trên đen')],
}
fail = 0
for k, ps in PAIRS.items():
    for fg, bg, name in ps:
        r = cr(fg, bg); ok = r >= 4.5; fail += not ok
        print(f'{k}  {fg} trên {bg}  {r:5.2f}:1  {"ĐẠT" if ok else "KHÔNG ĐẠT"}  {name}')
print('Số cặp không đạt AA (4.5:1):', fail)
