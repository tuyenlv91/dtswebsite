# Vẽ các hình riêng của website (05-website/tai-san/ chỉ đọc nên hình mới / hình sửa đặt ở đây).
# Chạy từ thư mục 05-website/web:  py hinh-rieng/ve-hinh-rieng.py   rồi  npm run chuyen-svg
#   - so-do-giam-sat-diem-do.svg: sơ đồ giám sát điện năng, ô đầu "Điểm đo" (thay "Công tơ điện", góp ý của chủ dự án),
#     lấy nguyên các phần khác từ tai-san/hinh/so-do-giam-sat-dien-nang.svg.
#   - (Phase 2, vòng sửa 1 bước 5, soát G5) bỏ hình kiem-toan-nang-luong.svg của hạng mục "Kiểm toán năng lượng" Phase 1: không trang nào
#     dùng, và DEC-52 chưa cho viết DTS trực tiếp kiểm toán; hạng mục 1.4 sẽ có hình riêng ở bước 6 nếu cần.
import os
import re

GOC = os.path.dirname(os.path.abspath(__file__))
TAI_SAN = os.path.join(GOC, '..', '..', 'tai-san', 'hinh')


def doc(ten):
    s = open(os.path.join(TAI_SAN, ten), encoding='utf8').read()
    s = re.sub(r'<metadata>.*?</metadata>', '', s, flags=re.S)
    return s.replace(' xmlns:c2pa="http://c2pa.org/manifest"', '')


def ghi(ten, s):
    with open(os.path.join(GOC, ten), 'w', encoding='utf8', newline='\n') as f:
        f.write(s)


# ------------------------------------------------------------------ 1. Sơ đồ: Điểm đo
s = doc('so-do-giam-sat-dien-nang.svg')
dau = 'fill="url(#g-hard)" stroke="#35C2F0" stroke-width="1.4"/>'
i = s.index(dau) + len(dau)          # hết bục của ô đầu
j = s.index('<polygon points="228.0,122.0')  # bục của gateway
k = s.index('<text x="110" y="196"')
diem_do = (
    # vòng sóng lan trên mặt bục quanh chân ghim (nhấp sáng)
    '<ellipse cx="110" cy="122" rx="44" ry="22" fill="none" stroke="#2DD4BF" stroke-width="1.6" opacity=".55" class="pl"/>'
    '<ellipse cx="110" cy="122" rx="28" ry="14" fill="none" stroke="#6EE7A8" stroke-width="1.8" class="pl f2"/>'
    '<ellipse cx="110" cy="121" rx="10" ry="5" fill="#0B1B3F" opacity=".55"/>'
    '<g class="fl">'
    # ghim vị trí: bóng khối phía sau tạo độ dày, thân ghim, mặt đồng hồ đo
    '<path d="M114 119 C102 104 88 93 88 75 A26 26 0 1 1 140 75 C140 93 126 104 114 119 Z" fill="#12307E"/>'
    '<path d="M110 118 C98 103 84 92 84 74 A26 26 0 1 1 136 74 C136 92 122 103 110 118 Z" fill="url(#g-soft)" stroke="#9FE8FF" stroke-width="1.3"/>'
    '<path d="M110 118 C98 103 84 92 84 74 A26 26 0 1 1 136 74 C136 92 122 103 110 118 Z" fill="none" stroke="#35C2F0" stroke-width="2.4" filter="url(#glow-s)" opacity=".8"/>'
    '<circle cx="110" cy="74" r="17.5" fill="#0B1B3F" stroke="#9FE8FF" stroke-width="1"/>'
    # cung thang đo (xanh lam → xanh ngọc → xanh lá) và vạch chia
    '<path d="M97.3 83.3 A14 14 0 1 1 122.7 83.3" fill="none" stroke="url(#g-line)" stroke-width="3" stroke-linecap="round"/>'
    '<path d="M110 62.5 L110 65.5 M100.1 67.4 L102.2 69.5 M119.9 67.4 L117.8 69.5 M98.5 74 L101.5 74 M121.5 74 L118.5 74" stroke="#D7E5FA" stroke-width="1.2" stroke-linecap="round"/>'
    # kim đo và trục
    '<path d="M110 74 L118.5 65.5" stroke="#FFC21A" stroke-width="2.2" stroke-linecap="round"/>'
    '<circle cx="110" cy="74" r="2.6" fill="#FFC21A"/>'
    '<rect x="104" y="82" width="12" height="4" rx="1" fill="#2DD4BF" opacity=".9"/>'
    '</g>'
)
s = s[:i] + diem_do + s[k:]   # phần ô đầu nằm từ hết bục tới nhãn chữ
s = s.replace('>Công tơ điện</text>', '>Điểm đo</text>').replace('>Electricity meters</text>', '>Metering points</text>')
s = s.replace('aria-label="Sơ đồ: công tơ điện,', 'aria-label="Sơ đồ: điểm đo,')
assert 'Điểm đo' in s and 'Metering points' in s
ghi('so-do-giam-sat-diem-do.svg', s)

print('Đã vẽ: so-do-giam-sat-diem-do.svg')
