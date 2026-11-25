# Vẽ các hình riêng của website (05-website/tai-san/ chỉ đọc nên hình mới / hình sửa đặt ở đây).
# Chạy từ thư mục 05-website/web:  py hinh-rieng/ve-hinh-rieng.py   rồi  npm run chuyen-svg
#   - so-do-giam-sat-diem-do.svg: sơ đồ giám sát điện năng, ô đầu "Điểm đo" (thay "Công tơ điện", góp ý của chủ dự án),
#     lấy nguyên các phần khác từ tai-san/hinh/so-do-giam-sat-dien-nang.svg.
#   - kiem-toan-nang-luong.svg: hình cho hạng mục Kiểm toán năng lượng (trước dùng chung hình thẻ lĩnh vực Năng lượng):
#     bản báo cáo có biểu đồ tiêu thụ giảm dần, danh mục đã kiểm, kính lúp — cùng nền, bục và bảng màu với hình lĩnh vực.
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

# ------------------------------------------------------------------ 2. Kiểm toán năng lượng
n = doc('linh-vuc-nang-luong.svg')
# Giữ nền, quầng sáng và bục (đến hết mặt trên của bục); bỏ các cột của hình lĩnh vực
bucket = 'fill="url(#g-sol)" stroke="#9FF5E6" stroke-width="1.4"/>'
nen = n[:n.index(bucket) + len(bucket)]

# Tấm báo cáo đứng trên bục: mặt trước theo cạnh bục (dốc 1/2), dày 8 về phía sau.
# Nội dung mặt trước vẽ trong hệ toạ độ phẳng (u ngang 0–90, v dọc 0–95) rồi ép bằng ma trận nghiêng.
bx, by, W, H, t = 84, 150, 90, 95, 8
mat = f'matrix(1 .5 0 1 {bx} {by - H})'
bao_cao = (
    f'<ellipse cx="{bx + 52}" cy="{by + 30}" rx="58" ry="17" fill="#0B1B3F" opacity=".22"/>'
    # mặt trên, mặt cạnh phải, mặt trước
    f'<polygon points="{bx},{by - H} {bx + W},{by - H + W / 2} {bx + W + t},{by - H + W / 2 - t / 2} {bx + t},{by - H - t / 2}" fill="#9FB8E6"/>'
    f'<polygon points="{bx + W},{by - H + W / 2} {bx + W},{by + W / 2} {bx + W + t},{by + W / 2 - t / 2} {bx + W + t},{by - H + W / 2 - t / 2}" fill="#5F7FBF"/>'
    f'<polygon points="{bx},{by - H} {bx + W},{by - H + W / 2} {bx + W},{by + W / 2} {bx},{by}" fill="#EAF2FF" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/>'
    f'<g transform="{mat}">'
    # kẹp giấy
    '<rect x="33" y="-5" width="24" height="9" rx="2" fill="#12307E"/>'
    # đầu báo cáo: thanh tiêu đề, tia điện
    '<rect x="8" y="9" width="48" height="6" rx="1.5" fill="#1B3FA0"/>'
    '<rect x="8" y="19" width="32" height="3" rx="1" fill="#9FB3D9"/>'
    '<path d="M74 7 L67 18 L72 18 L69 27 L78 14 L73 14 Z" fill="#FFC21A"/>'
    # biểu đồ tiêu thụ: cột giảm dần (tiết kiệm sau kiểm toán), đường nền
    '<rect x="10" y="32" width="9" height="30" rx="1" fill="#2B8AF0"/>'
    '<rect x="23" y="38" width="9" height="24" rx="1" fill="#35C2F0"/>'
    '<rect x="36" y="44" width="9" height="18" rx="1" fill="#2DD4BF"/>'
    '<rect x="49" y="50" width="9" height="12" rx="1" fill="#34D399"/>'
    '<path d="M8 62.5 L64 62.5" stroke="#5F7FBF" stroke-width="1"/>'
    '<path d="M12 30 L27 36 L40 42 L54 48" fill="none" stroke="#1B3FA0" stroke-width="1.4" stroke-dasharray="2 2.5"/>'
    # danh mục đã kiểm
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'
    '<rect x="8" y="69" width="6" height="6" rx="1" stroke="#1E9081" stroke-width="1.2"/><path d="M9.5 72 L11 73.6 L13.4 70.4" stroke="#1E9081" stroke-width="1.4"/>'
    '<rect x="8" y="79" width="6" height="6" rx="1" stroke="#1E9081" stroke-width="1.2"/><path d="M9.5 82 L11 83.6 L13.4 80.4" stroke="#1E9081" stroke-width="1.4"/>'
    '<rect x="8" y="89" width="6" height="4" rx="1" stroke="#1E9081" stroke-width="1.2"/>'
    '</g>'
    '<rect x="18" y="70.5" width="50" height="3" rx="1" fill="#9FB3D9"/>'
    '<rect x="18" y="80.5" width="40" height="3" rx="1" fill="#9FB3D9"/>'
    '</g>'
)
# Kính lúp nổi trước tấm báo cáo, soi vào biểu đồ
kinh_lup = (
    '<g class="fl">'
    '<path d="M148 139 L166 157" stroke="#0B1B3F" stroke-width="10" stroke-linecap="round" opacity=".4"/>'
    '<path d="M146 136 L164 154" stroke="#12307E" stroke-width="9" stroke-linecap="round"/>'
    '<path d="M148 138 L162 152" stroke="#2B8AF0" stroke-width="3" stroke-linecap="round"/>'
    '<circle cx="131" cy="119" r="21" fill="#9FF5E6" fill-opacity=".2" stroke="#35C2F0" stroke-width="5" filter="url(#glow-s)" opacity=".7"/>'
    '<circle cx="131" cy="119" r="21" fill="#9FF5E6" fill-opacity=".16" stroke="#D7E5FA" stroke-width="4.2"/>'
    '<path d="M119 111 A14 14 0 0 1 128 104" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>'
    '</g>'
)
k = nen + bao_cao + kinh_lup + '</svg>'
k = k.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 243"', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 243"', 1)
ghi('kiem-toan-nang-luong.svg', k)
print('Đã vẽ: so-do-giam-sat-diem-do.svg, kiem-toan-nang-luong.svg')
