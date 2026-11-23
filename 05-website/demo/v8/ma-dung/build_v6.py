# -*- coding: utf-8 -*-
"""Bản demo v6 = v3 + bốn lĩnh vực (gộp sản phẩm và dịch vụ phần mềm) + lớp mảng hình học
và biểu tượng kỹ thuật (gfx6). Dùng: python build_v6.py index_v1.html index.html
"""
import re, sys
import build_v2 as v2
import build_v3 as v3
from build_v3 import tile3, holo, beam
from gfx6 import hexicon, gfx_post, CSS5, art6
glow_bg = v3.glow_bg

N, B1, B2, B3 = v2.NAVY, '#0A1F52', '#0F2A6B', '#14378C'

FIELDS = [
    dict(id='phan-mem', ic='soft', vi='Phần mềm và chuyển đổi số', en='Software and Digital Transformation',
         p='Sản phẩm phần mềm do DTS phát triển và dịch vụ phần mềm theo yêu cầu sử dụng riêng của từng khách hàng.',
         li=['Nền tảng quản lý dữ liệu điện năng', 'Phát triển phần mềm theo yêu cầu', 'Hiệu chỉnh, kiểm thử, hỗ trợ kỹ thuật']),
    dict(id='he-thong-nhung', ic='chip', vi='Hệ thống nhúng và tự động hóa', en='Embedded Systems and Automation',
         p='Thiết kế thiết bị, lập trình phần mềm nhúng và hệ thống điều khiển phục vụ đo lường, giám sát, tự động hóa.',
         li=['Lập trình phần mềm nhúng (firmware)', 'Thiết kế, gia công thiết bị, gateway', 'Tự động hóa điện: PLC, HMI, SCADA']),
    dict(id='an-toan-thong-tin', ic='shield', vi='An toàn thông tin', en='Information Security',
         p='Dịch vụ bảo vệ an toàn thông tin và khắc phục sự cố, thực hiện theo quy định của pháp luật về công nghệ thông tin.',
         li=['Bảo vệ an toàn thông tin', 'Khắc phục sự cố an toàn thông tin']),
    dict(id='nang-luong', ic='bolt', vi='Giải pháp năng lượng', en='Energy Solutions',
         p='Giải pháp tổng thể từ đo kiểm, giám sát đến thực hiện tiết kiệm năng lượng, đánh giá bằng số liệu đo.',
         li=['Hệ thống giám sát điện năng', 'Kiểm toán năng lượng', 'Đo kiểm, phân tích, giải pháp tiết kiệm']),
]


def art(kind, W=300, H=243):
    if kind == 'he-thong-nhung':
        return v3.card_art(1)
    if kind == 'dich-vu-phan-mem':
        return v3.card_art(2)
    if kind == 'nang-luong':
        return v3.card_art(3)
    cx, cy = W / 2, H / 2
    o = ['<svg viewBox="0 0 %d %d" width="100%%" height="100%%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' % (W, H)]
    if kind == 'phan-mem':
        o.append(glow_bg(W, H, N, B1, B2, B3, .6, .3))
        o.append(tile3(cx, cy + 44, 98, 49, 11, 'soft', 'software'))
        o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#fff" stroke-opacity=".45" stroke-dasharray="2 5"/>' % (cx, cy - 12, cx, cy + 30))
        o.append(holo(int(cx - 48), int(cy - 78), 'h-data'))
    else:  # an-toan-thong-tin
        o.append(glow_bg(W, H, N, B2, B1, B3, .5, .35))
        o.append(tile3(cx, cy + 50, 96, 48, 11, 'hard', 'meter'))
        y = cy - 82
        sh = 'M%.0f %.0f l36 13 v28 c0 26 -17 41 -36 50 c-19 -9 -36 -24 -36 -50 v-28 z' % (cx, y)
        o.append('<path d="%s" fill="none" stroke="#9FF5E6" stroke-width="6" filter="url(#glow)" opacity=".8"/>' % sh)
        o.append('<path d="%s" fill="#0B1B3F" fill-opacity=".7" stroke="#9FF5E6" stroke-width="2"/>' % sh)
        o.append('<polyline points="%.0f,%.0f %.0f,%.0f %.0f,%.0f" fill="none" stroke="#6EE7A8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
                 % (cx - 14, y + 46, cx - 3, y + 57, cx + 16, y + 34))
    o.append('</svg>')
    return ''.join(o)


def cards():
    o = ['<div class="gcards">']
    for k, f in enumerate(FIELDS):
        o.append('<a class="gcard" href="#%s"><div class="gart">%s<span class="gno">%02d</span></div><div class="gtxt"><h3>%s</h3><div class="en">%s</div><p>%s</p><ul>%s</ul><span class="more">Xem chi tiết →</span></div></a>'
                 % (f['id'], art6(f['id']), k + 1, f['vi'], f['en'], f['p'], ''.join('<li>%s</li>' % x for x in f['li'])))
    o.append('<a class="gcard gask" href="#lien-he"><div class="gtxt"><div><div class="kick">Yêu cầu khác</div><h3>Bài toán kỹ thuật chưa thuộc các lĩnh vực trên</h3></div>'
             '<p>Đội ngũ kỹ sư DTS tiếp nhận yêu cầu, đánh giá tính khả thi và phản hồi phương án thực hiện.</p><span class="more">Liên hệ DTS →</span></div></a>')
    o.append('</div>')
    return ''.join(o)


STEPS = ('<div class="sec pale"><div class="wrap"><div class="shead"><div><div class="kick">Quy trình</div><h2>Quy trình triển khai</h2></div>'
         '<p>Mỗi giai đoạn có kết quả bàn giao xác định, được thống nhất với Quý khách hàng trước khi thực hiện.</p></div><div class="steps">'
         + ''.join('<div class="step s%d"><div class="sn">%02d</div><b>%s</b><span>%s</span></div>' % (i, i + 1, a, b) for i, (a, b) in enumerate([
             ('Khảo sát', 'Biên bản hiện trạng, danh mục thiết bị và yêu cầu kỹ thuật'),
             ('Thiết kế', 'Hồ sơ thiết kế, phương án triển khai và dự toán'),
             ('Triển khai', 'Xây dựng, lắp đặt, cấu hình và đưa hệ thống vào vận hành'),
             ('Nghiệm thu', 'Biên bản thử nghiệm và tài liệu hướng dẫn sử dụng'),
             ('Hỗ trợ vận hành', 'Bảo hành, cập nhật và hỗ trợ kỹ thuật')]))
         + '</div></div></div>')

CTA_H = 'Trao đổi yêu cầu kỹ thuật với DTS'
CTA_P = 'Đội ngũ kỹ sư DTS tiếp nhận yêu cầu, khảo sát hiện trạng và đề xuất phương án kỹ thuật phù hợp.'
CTA = ('<div class="cta"><div class="wrap ctag"><div><h2>%s</h2><p>%s</p></div><a class="btn amber" href="#lien-he">Liên hệ DTS</a></div></div>' % (CTA_H, CTA_P))


def svc(icon, vi, en, p, outs):
    return ('<div class="svc"><div class="sic">%s</div><div><h3>%s</h3><div class="en">%s</div><p>%s</p></div>'
            '<div class="outs"><b>Kết quả bàn giao</b><ul class="ticks">%s</ul></div></div>'
            % (icon, vi, en, p, ''.join('<li>%s</li>' % x for x in outs)))


def page(f, phead_svg, lead, body):
    return ('<section class="view" id="%s"><div class="phead">%s<div class="wrap"><div class="crumb"><a href="#home">Trang chủ</a> / '
            '<a href="#giai-phap">Giải pháp và sản phẩm</a> / %s</div><h1>%s</h1><div class="en">%s</div></div></div>\n'
            '<div class="sec ov"><div class="wrap"><div class="kick">Tổng quan</div><p class="lead ovl">%s</p></div></div>\n'
            '%s%s%s</section>' % (f['id'], phead_svg, f['vi'], f['vi'], f['en'], lead, body, STEPS, CTA))


# câu chữ trang trọng: (cũ, mới) thay hết
FORMAL = [
    ('<p>DTS đồng hành cùng nhà máy và doanh nghiệp bằng năng lực làm chủ trọn chuỗi công nghệ: thiết bị phần cứng, phần mềm và giải pháp năng lượng tổng thể. Linh hoạt theo từng hạng mục hoặc trọn gói.</p>',
     '<p>DTS cung cấp sản phẩm và dịch vụ phần mềm, hệ thống nhúng, an toàn thông tin và giải pháp năng lượng cho nhà máy, doanh nghiệp công nghiệp. Phạm vi thực hiện theo từng hạng mục hoặc trọn gói.</p>'),
    ('<a class="btn amber" href="#giai-phap">Khám phá giải pháp</a><a class="btn ghost" href="#lien-he">Kết nối với kỹ sư DTS</a>',
     '<a class="btn amber" href="#giai-phap">Lĩnh vực hoạt động</a><a class="btn ghost" href="#lien-he">Liên hệ DTS</a>'),
    ('<div class="kick">Giải pháp và sản phẩm</div><h2>Năng lực toàn diện, một đầu mối duy nhất</h2></div><p>Từ một hạng mục đơn lẻ đến giải pháp trọn gói, DTS đáp ứng bằng cùng một đội ngũ kỹ sư xuyên suốt, để doanh nghiệp chỉ cần làm việc với một đầu mối.</p>',
     '<div class="kick">Giải pháp và sản phẩm</div><h2>Lĩnh vực hoạt động</h2></div><p>Bốn lĩnh vực chuyên môn do cùng một đội ngũ kỹ sư thực hiện. Quý khách hàng có thể lựa chọn từng hạng mục riêng lẻ hoặc giải pháp tích hợp.</p>'),
    ('<div class="kick">Tổng quan</div><h2>Năng lực toàn diện, một đầu mối duy nhất</h2></div><p>Mời Quý khách hàng chọn lĩnh vực quan tâm để tìm hiểu chi tiết.</p>',
     '<div class="kick">Tổng quan</div><h2>Lĩnh vực hoạt động</h2></div><p>Quý khách hàng vui lòng chọn lĩnh vực quan tâm để xem phạm vi cung cấp và kết quả bàn giao.</p>'),
    ('<h2>Giám sát điện năng: từ công tơ đến màn hình quản lý</h2>', '<h2>Hệ thống giám sát điện năng</h2>'),
    ('<p>Gateway của DTS thu thập dữ liệu từ công tơ đo đếm và truyền về máy chủ. Bức tranh điện năng của toàn nhà máy hiện lên trực quan ngay trên trình duyệt.</p>',
     '<p>Gateway do DTS thiết kế thu thập dữ liệu từ công tơ đo đếm và truyền về máy chủ. Số liệu điện năng của từng khu vực được hiển thị, lưu trữ và lập báo cáo trên nền web.</p>'),
    ('<h3>Minh bạch từng điểm tiêu thụ</h3><p>Điện năng được bóc tách theo khu vực, dây chuyền, ca làm việc, thay cho một con số tổng cuối tháng.</p>',
     '<h3>Phân tách điện năng tiêu thụ</h3><p>Số liệu được phân tách theo khu vực, dây chuyền và ca làm việc, thay cho một chỉ số tổng cuối tháng.</p>'),
    ('<h3>Chủ động trước bất thường</h3>', '<h3>Cảnh báo vượt ngưỡng</h3>'),
    ('<h3>Báo cáo luôn sẵn sàng</h3>', '<h3>Báo cáo định kỳ</h3>'),
    ('>Khám phá giải pháp giám sát điện năng</a>', '>Xem giải pháp giám sát điện năng</a>'),
    ('<h2>Tin tức và hoạt động nổi bật</h2>', '<h2>Tin tức và sự kiện</h2>'),
    ('<div class="kick">Tin tức và sự kiện</div><h2>Tin tức và sự kiện</h2>', '<div class="kick">Cập nhật</div><h2>Tin tức và sự kiện</h2>'),
    ('Hãy chia sẻ bài toán của doanh nghiệp, DTS sẽ đề xuất giải pháp phù hợp.', CTA_H),
    ('Chỉ cần sơ đồ một sợi hoặc hóa đơn tiền điện, DTS sẵn sàng bắt đầu cùng doanh nghiệp.', 'Yêu cầu khảo sát hiện trạng sử dụng năng lượng'),
    ('Đội ngũ kỹ sư DTS sẵn sàng trao đổi trực tiếp về hiện trạng và phương án tối ưu cho Quý khách hàng.', CTA_P),
    ('<a class="btn amber" href="#lien-he">Liên hệ ngay</a>', '<a class="btn amber" href="#lien-he">Liên hệ DTS</a>'),
    ('Tìm hiểu thêm →', 'Xem chi tiết →'),
    ('<h2>Giá trị làm nên DTS</h2>', '<h2>Giá trị cốt lõi</h2>'),
    ('được thành lập ngày 22/08/2025 tại Hà Nội, với khát vọng đưa công nghệ số vào thực tiễn sản xuất công nghiệp.',
     'được thành lập ngày 22/08/2025 tại Hà Nội. Ngành nghề kinh doanh chính: lập trình máy vi tính.'),
    ('Với định hướng “Industrial Digital”, DTS lấy phần mềm và lập trình nhúng làm nền tảng, kết nối dữ liệu từ thiết bị hiện trường đến màn hình của người vận hành và nhà quản lý.',
     'Với định hướng “Industrial Digital”, DTS lấy phần mềm và lập trình nhúng làm nền tảng, kết nối dữ liệu từ thiết bị hiện trường đến hệ thống quản lý của doanh nghiệp.'),
    ('<div class="kick">Quy trình hợp tác</div><h2>Minh bạch từng bước, rõ ràng từng kết quả</h2></div><p>Ở mỗi giai đoạn, Quý khách hàng đều biết trước mình sẽ nhận được gì.</p>',
     '<div class="kick">Quy trình</div><h2>Quy trình triển khai</h2></div><p>Mỗi giai đoạn có kết quả bàn giao xác định, được thống nhất với Quý khách hàng trước khi thực hiện.</p>'),
    ('<div class="kick">Quy trình hợp tác</div><h2>Minh bạch từng bước, rõ ràng từng kết quả</h2></div><p></p>',
     '<div class="kick">Quy trình</div><h2>Quy trình triển khai</h2></div><p>Mỗi giai đoạn có kết quả bàn giao xác định, được thống nhất với Quý khách hàng trước khi thực hiện.</p>'),
    ('<b>Đồng hành</b><span>Bảo hành, cập nhật và hỗ trợ vận hành lâu dài</span>', '<b>Hỗ trợ vận hành</b><span>Bảo hành, cập nhật và hỗ trợ kỹ thuật</span>'),
    ('Sơ đồ hệ thống, phương án triển khai và dự toán', 'Hồ sơ thiết kế, phương án triển khai và dự toán'),
    ('Lắp đặt, cấu hình và đưa hệ thống vào vận hành', 'Xây dựng, lắp đặt, cấu hình và đưa hệ thống vào vận hành'),
    ('Phần lớn nhà máy chỉ biết tổng tiền điện vào cuối tháng. Với hệ thống của DTS, mức tiêu thụ của từng khu vực, từng ca làm việc hiện rõ ngay trong ngày.',
     'Hệ thống cung cấp số liệu tiêu thụ điện của từng khu vực, từng ca làm việc ngay trong ngày, thay cho một chỉ số tổng trên hóa đơn cuối tháng.'),
    ('Không dừng lại ở báo cáo: DTS cùng doanh nghiệp triển khai giải pháp và theo dõi kết quả bằng số liệu đo thực tế.',
     'Sau báo cáo, DTS phối hợp với doanh nghiệp triển khai giải pháp đã lựa chọn và đánh giá kết quả bằng số liệu đo thực tế.'),
    ('<h2>Tài liệu dành cho Quý khách hàng</h2>', '<h2>Tài liệu kỹ thuật</h2>'),
]

CSS4 = """
/* ===== v4: năm lĩnh vực ===== */
.caps{grid-template-columns:repeat(5,1fr)}
.caps a{padding:18px 20px;display:flex;flex-direction:column;gap:2px;border-left:1px solid rgba(255,255,255,.14);text-decoration:none;transition:background .2s}
.caps a:first-child{border-left:0}.caps a:hover{background:rgba(255,255,255,.08)}
.caps a::before{content:'';width:26px;height:3px;border-radius:2px;background:linear-gradient(90deg,#35C2F0,#2DD4BF);margin-bottom:8px}
.caps b{font-size:16px;line-height:1.3}
.gask{justify-content:center;color:#fff;border:0;background:radial-gradient(360px 240px at 80% 10%,rgba(53,194,240,.32),transparent 70%),linear-gradient(135deg,#050D20,#0B1B3F 55%,#11307A)}
.gask:hover{color:#fff}.gask .gtxt{flex:0 0 auto;padding:30px;gap:12px}.gask h3{color:#fff;font-size:22px}.gask p{color:#CFE0FF}
.gask .kick{color:#BDEBFF}.gask .more{color:#FFC21A;margin-top:6px}
.sec.ov{padding-bottom:0}.ovl{max-width:860px;font-size:21px;line-height:1.55;color:#1B2233;margin:14px 0 0}
.sec.ov+.sec{padding-top:48px}
.klabel{margin-bottom:6px}
.ddm{min-width:300px}
@media(max-width:980px){.caps{grid-template-columns:1fr 1fr}.caps a{border-left:0;border-top:1px solid rgba(255,255,255,.14)}.caps a:nth-child(-n+2){border-top:0}.caps a:nth-child(even){border-left:1px solid rgba(255,255,255,.14)}}
"""


def build(src):
    t = v3.build(src)
    for old, new in FORMAL:
        assert old in t, 'thiếu: ' + old[:70]
        t = t.replace(old, new)
    t = t.replace('<title>DTS – Bản demo website v3</title>', '<title>DTS – Bản demo website v6</title>')
    t = t.replace('</style>', CSS4 + CSS5 + '</style>', 1)

    def sec(i):
        a = t.index('<section class="view" id="%s"' % i)
        return a, t.index('</section>', a) + len('</section>')
    a, b = sec('san-pham'); sp = t[a:b]
    a, b = sec('dich-vu'); dv = t[a:b]
    phead_svg = re.search(r'<div class="phead">(<svg.*?</svg>)', sp, re.S).group(1)
    shot = re.search(r'<div class="media shot">(<svg.*?</svg>)</div>', sp, re.S).group(1)
    ic = re.findall(r'<div class="sic">(<svg.*?</svg>)</div>', dv, re.S)
    assert len(ic) == 3
    gw = re.search(r'<div class="sec"><div class="wrap split"><div class="media">.*?</div></div></div>\n', sp, re.S).group(0)
    gw = gw.replace('<div class="kick">Thiết bị</div>', '<div class="kick">Sản phẩm DTS</div>')
    F = {f['id']: f for f in FIELDS}
    klabel = '<div class="sec"><div class="wrap"><div class="kick klabel">Phạm vi cung cấp</div>%s</div></div>\n'

    p1 = page(F['phan-mem'], phead_svg,
              'DTS phát triển sản phẩm phần mềm của riêng mình và cung cấp dịch vụ viết, sửa đổi, thử nghiệm, trợ giúp phần mềm theo yêu cầu sử dụng riêng của từng khách hàng.',
              '<div class="sec"><div class="wrap split rev"><div class="media shot">%s</div><div><div class="kick">Sản phẩm DTS</div><h2>[Tên sản phẩm] Nền tảng quản lý dữ liệu điện năng</h2>\n'
              '<p class="lead">Nền tảng vận hành trên trình duyệt, phục vụ lưu trữ, giám sát và lập báo cáo dữ liệu điện năng của nhà máy.</p>\n'
              '<ul class="ticks"><li>Bảng tổng quan điện năng và công suất theo thời gian</li><li>Cảnh báo tự động khi vượt ngưỡng</li><li>Báo cáo theo ca, ngày, tháng</li><li>Phân quyền người dùng theo khu vực</li></ul>\n'
              '<a class="btn blue" href="#lien-he">Yêu cầu trình diễn sản phẩm</a><p class="note" style="margin-top:14px">Tính năng nêu trên là nội dung mẫu, chờ thông tin chính thức của sản phẩm.</p></div></div></div>\n' % shot
              + '<div class="sec pale"><div class="wrap"><div class="kick klabel">Dịch vụ phần mềm theo yêu cầu</div>%s</div></div>\n'
              % (svc(ic[0], 'Phát triển phần mềm theo yêu cầu', 'Custom software development',
                     'Phân tích yêu cầu, thiết kế và xây dựng phần mềm giám sát, thu thập, phân tích dữ liệu; ứng dụng web, máy tính và di động.',
                     ['Tài liệu yêu cầu và thiết kế', 'Mã nguồn và hướng dẫn cài đặt', 'Đào tạo người sử dụng'])
                 + svc(ic[0], 'Hiệu chỉnh và kiểm thử phần mềm', 'Software modification and testing',
                       'Rà soát, sửa đổi, nâng cấp và kiểm thử phần mềm hiện có theo yêu cầu nghiệp vụ mới của khách hàng.',
                       ['Kế hoạch và kết quả kiểm thử', 'Phiên bản phần mềm đã hiệu chỉnh', 'Tài liệu kỹ thuật cập nhật'])
                 + svc(ic[0], 'Hỗ trợ kỹ thuật và bảo trì', 'Support and maintenance',
                       'Trợ giúp kỹ thuật, bảo trì và cập nhật phần mềm trong quá trình vận hành.',
                       ['[Cam kết mức dịch vụ]', 'Nhật ký tiếp nhận và xử lý yêu cầu', 'Bản cập nhật định kỳ'])))
    p3 = page(F['he-thong-nhung'], phead_svg,
              'DTS thiết kế thiết bị, lập trình phần mềm nhúng và hệ thống điều khiển phục vụ đo lường, giám sát và tự động hóa trong công nghiệp.',
              gw + klabel % (svc(ic[1], 'Lập trình phần mềm nhúng', 'Embedded software',
                                 'Phát triển firmware cho thiết bị đo lường, điều khiển; bộ thu thập dữ liệu và cổng kết nối IoT công nghiệp.',
                                 ['Firmware và tài liệu giao thức', 'Tài liệu thiết kế phần mềm nhúng', 'Biên bản thử nghiệm'])
                             + svc(ic[1], 'Thiết kế và gia công thiết bị', 'Hardware design and manufacturing',
                                   'Thiết kế mạch điện tử, chế tạo mẫu thử và gia công thiết bị theo đơn đặt hàng.',
                                   ['Sơ đồ nguyên lý và bản vẽ mạch', 'Mẫu thử và biên bản thử nghiệm', 'Hồ sơ sản xuất'])
                             + svc(ic[2], 'Tự động hóa điện', 'Electrical automation',
                                   'Thiết kế, lập trình PLC, HMI, SCADA; tủ điện điều khiển; cải tạo, nâng cấp hệ thống điều khiển hiện hữu.',
                                   ['Bản vẽ thiết kế và thi công', 'Chương trình điều khiển', 'Biên bản nghiệm thu, hướng dẫn vận hành'])))
    p4 = page(F['an-toan-thong-tin'], phead_svg,
              'DTS cung cấp dịch vụ bảo vệ an toàn thông tin và khắc phục sự cố an toàn thông tin, thực hiện theo quy định của pháp luật về công nghệ thông tin.',
              '<div class="sec"><div class="wrap"><div class="banner">Nội dung trang này chờ DTS xác nhận phạm vi và điều kiện cung cấp dịch vụ.</div><div class="kick klabel">Phạm vi cung cấp</div>%s</div></div>\n'
              % (svc(ic[0], 'Bảo vệ an toàn thông tin', 'Information security protection',
                     '[Phạm vi dịch vụ do DTS xác nhận.]', ['[Kết quả bàn giao]'])
                 + svc(ic[0], 'Khắc phục sự cố an toàn thông tin', 'Incident response',
                       '[Phạm vi dịch vụ do DTS xác nhận.]', ['[Kết quả bàn giao]'])))
    a, b = sec('san-pham'); t = t[:a] + p1 + t[b:]
    a, b = sec('dich-vu'); t = t[:a] + p3 + p4 + t[b:]

    # thẻ lĩnh vực ở trang chủ và trang tổng quan
    t, n = re.subn(r'<div class="gcards">.*?</a></div>', lambda m: cards(), t, flags=re.S)
    assert n == 2, n
    # menu, chân trang, dải năng lực, liên kết
    dd = ''.join('<a href="#%s">%s</a>' % (f['id'], f['vi']) for f in FIELDS)
    t, n = re.subn(r'(<div class="ddm">).*?(</div>)', lambda m: m.group(1) + dd + m.group(2), t, count=1, flags=re.S)
    assert n == 1
    old_f = '<a href="#san-pham">Thiết bị và phần mềm</a><a href="#dich-vu">Dịch vụ kỹ thuật</a><a href="#nang-luong">Giải pháp năng lượng</a>'
    assert old_f in t
    t = t.replace(old_f, dd)
    t, n = re.subn(r'<div class="caps">.*?</div></div></div>', lambda m: '<div class="caps">' + ''.join(
        '<a href="#%s">%s<b>%s</b><span>%s</span></a>' % (f['id'], hexicon(f['ic'], 44), f['vi'], f['en']) for f in FIELDS) + '</div></div>', t, count=1, flags=re.S)
    assert n == 1
    old_js = "var parent={'san-pham':'giai-phap','dich-vu':'giai-phap','nang-luong':'giai-phap'};"
    assert old_js in t
    t = t.replace(old_js, 'var parent={%s};' % ','.join("'%s':'giai-phap'" % f['id'] for f in FIELDS))
    t = t.replace('<a href="#dich-vu" aria-label="Phần cứng">', '<a href="#he-thong-nhung" aria-label="Phần cứng">')
    t = t.replace('<a href="#dich-vu" aria-label="Phần mềm">', '<a href="#phan-mem" aria-label="Phần mềm">')
    t, n = re.subn(r'<a([^>]*) href="#san-pham"([^>]*)>Xem sản phẩm →</a>(</div><div><h3>Phần mềm</h3>)', r'<a\1 href="#he-thong-nhung"\2>Xem sản phẩm →</a>\3', t)
    assert n == 1, n
    t = re.sub(r'<a([^>]*) href="#san-pham"([^>]*)>Xem sản phẩm →</a>', r'<a\1 href="#phan-mem"\2>Xem sản phẩm →</a>', t)
    t = re.sub(r'<option>Báo giá dịch vụ kỹ thuật(</option>)?', '<option>Phần mềm và chuyển đổi số</option><option>Hệ thống nhúng và tự động hóa</option><option>An toàn thông tin</option>', t)
    t = gfx_post(t)
    left = re.findall(r'href="#(san-pham|dich-vu)"', t)
    assert not left, left
    return t


if __name__ == '__main__':
    out = build(sys.argv[1])
    open(sys.argv[2], 'w', encoding='utf-8').write(out)
    print('ok', len(out))
