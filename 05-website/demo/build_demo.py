"""Dựng bản demo website DTS thành một file HTML (index.html). Chạy: python build_demo.py
Dùng lại hình vẽ của bản thử hồ sơ năng lực (04-mau-tai-lieu/hsnl/build.py)."""
import pathlib, re, sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str((HERE / '../../04-mau-tai-lieu/hsnl').resolve()))
import build as B

IND, NAVY, ROYAL, CYAN, AMBER, INK, GREY, PALE = B.IND, B.NAVY, B.ROYAL, B.CYAN, B.AMBER, B.INK, B.GREY, B.PALE
logo_svg = (HERE / '../../03-nhan-dien/logo/dts-logo.svg').read_text(encoding='utf-8')
vb = re.search(r'viewBox="([^"]+)"', logo_svg).group(1)
logo_inner = re.search(r'<svg[^>]*>(.*)</svg>', logo_svg, re.S).group(1)
LOGO_DEF = f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="dts-logo" viewBox="{vb}">{logo_inner}</symbol></svg>'


def logo(h):
    return f'<svg class="logo" style="height:{h}px" viewBox="{vb}" role="img" aria-label="DTS Industrial Digital"><use href="#dts-logo"/></svg>'


def ic(name, size=28, color='#fff'):
    return B.icon(name, size, color, 3)


def head(vi, en, crumb):
    pat = B.pcb(1440, 220, 51, bundles=12, op=.22, g=12, sw=1)
    return (f'<div class="phead"><svg class="pbg" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{pat}'
            f'<polygon points="1100,220 1260,0 1440,0 1440,220" fill="{CYAN}" opacity=".22"/><polygon points="1250,220 1360,60 1440,60 1440,220" fill="{CYAN}" opacity=".4"/></svg>'
            f'<div class="wrap"><div class="crumb"><a href="#home">Trang chủ</a> / {crumb}</div><h1>{vi}</h1><div class="en">{en}</div></div></div>')


def ph(label, ratio='16/10'):
    """Khung ảnh chờ: nền họa tiết, ghi rõ là chỗ đặt ảnh thật."""
    return (f'<div class="ph" style="aspect-ratio:{ratio}"><svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="250" fill="{NAVY}"/>'
            + B.pcb(400, 250, 33, bundles=7, op=.25, g=11, sw=1) + f'</svg><span>{label}</span></div>')


CHEV = [('Khảo sát', 'Biên bản hiện trạng, danh mục công tơ và thiết bị'), ('Thiết kế', 'Sơ đồ hệ thống, phương án lắp đặt, dự toán'),
        ('Triển khai', 'Lắp đặt, cấu hình, đưa dữ liệu lên hệ thống'), ('Nghiệm thu', 'Biên bản thử nghiệm, hướng dẫn sử dụng'), ('Hỗ trợ', 'Bảo hành, cập nhật và hỗ trợ vận hành')]


def steps():
    return '<div class="steps">' + ''.join(f'<div class="step s{i}"><div class="sn">{i + 1:02d}</div><b>{a}</b><span>{b}</span></div>' for i, (a, b) in enumerate(CHEV)) + '</div>'


GROUPS = [
    ('san-pham', '01', 'chip', 'prod', 'Sản phẩm và nền tảng số', 'Products and Digital Platform',
     'Thiết bị và phần mềm do DTS phát triển, đưa dữ liệu điện năng từ công tơ lên web.',
     ['Gateway thu thập dữ liệu công tơ điện', 'Nền tảng web quản lý dữ liệu điện năng', 'Báo cáo, cảnh báo cho người quản lý']),
    ('dich-vu', '02', 'code', 'svc', 'Dịch vụ kỹ thuật', 'Engineering Services',
     'Đội kỹ sư nhận phát triển phần mềm, thiết bị nhúng và hệ thống điều khiển theo yêu cầu.',
     ['Phần mềm công nghiệp theo yêu cầu', 'Lập trình nhúng, thiết kế mạch, firmware', 'Tự động hóa điện: PLC, HMI, SCADA']),
    ('nang-luong', '03', 'energy', 'en', 'Giải pháp năng lượng', 'Energy Solutions',
     'Triển khai trọn vẹn từ đo kiểm đến hệ thống giám sát, để tiết kiệm năng lượng có số liệu chứng minh.',
     ['Hệ thống giám sát điện năng', 'Kiểm toán năng lượng', 'Đo kiểm, phân tích, giải pháp tiết kiệm']),
]


def group_cards():
    out = ''
    for hid, no, icon_, art, vi, en, desc, items in GROUPS:
        lis = ''.join(f'<li>{x}</li>' for x in items)
        out += (f'<a class="gcard" href="#{hid}"><div class="gart">{B.art(art)}<span class="gno">{no}</span></div><div class="gtxt"><h3>{vi}</h3><div class="en">{en}</div><p>{desc}</p><ul>{lis}</ul><span class="more">Xem chi tiết →</span></div></a>')
    return f'<div class="gcards">{out}</div>'


def home():
    hero_bg = B.pcb(1440, 640, 11, bundles=18, op=.2, g=14, sw=1.1)
    return f'''<section class="view" id="home">
<div class="hero"><svg class="pbg" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{hero_bg}
<polygon points="0,640 0,520 520,640" fill="{CYAN}" opacity=".9"/><polygon points="0,520 0,450 760,640 520,640" fill="{CYAN}" opacity=".35"/>
<polygon points="1440,640 1440,470 900,640" fill="{ROYAL}" opacity=".85"/><polygon points="1440,640 1440,560 1150,640" fill="{CYAN}" opacity=".6"/></svg>
<div class="wrap hgrid"><div><div class="eyebrow">Industrial Digital</div>
<h1>Để nhà máy <em>nhìn thấy điện năng</em> của chính mình.</h1>
<p>DTS thiết kế thiết bị thu thập dữ liệu từ công tơ, phát triển phần mềm đưa dữ liệu lên web, và trực tiếp triển khai tại hiện trường.</p>
<div class="btns"><a class="btn amber" href="#nang-luong">Xem giải pháp giám sát điện năng</a><a class="btn ghost" href="#lien-he">Liên hệ kỹ sư</a></div></div>
<div class="hshot">{B.dashboard()}</div></div></div>

<div class="sec"><div class="wrap"><div class="shead"><div><div class="kick">Giải pháp và sản phẩm</div><h2>Ba nhóm việc, một đội kỹ sư</h2></div><p>Từ thiết bị đo đếm đến phần mềm quản lý và dịch vụ triển khai, DTS làm chủ cả chuỗi để dữ liệu của nhà máy đi một mạch từ hiện trường lên màn hình.</p></div>{group_cards()}</div></div>

<div class="sec pale"><div class="wrap"><div class="shead"><div><div class="kick">Giải pháp nổi bật</div><h2>Từ công tơ đến màn hình</h2></div><p>Gateway của DTS đọc dữ liệu từ công tơ đo đếm và gửi về máy chủ. Người vận hành xem điện năng của từng khu vực trên trình duyệt.</p></div>
<div class="arch">{B.architecture()}</div>
<div class="ben"><div><span class="bi">{ic("target", 26, IND)}</span><h3>Biết nơi nào tiêu thụ</h3><p>Điện năng tách theo khu vực, dây chuyền, ca làm việc thay vì một con số tổng cuối tháng.</p></div>
<div><span class="bi">{ic("shield", 26, IND)}</span><h3>Cảnh báo kịp lúc</h3><p>Hệ thống báo khi công suất hoặc điện năng vượt ngưỡng đã đặt.</p></div>
<div><span class="bi">{ic("flag", 26, IND)}</span><h3>Báo cáo sẵn sàng</h3><p>Số liệu theo ca, ngày, tháng phục vụ quản lý và kiểm toán năng lượng.</p></div></div>
<div class="center"><a class="btn blue" href="#nang-luong">Tìm hiểu giải pháp</a></div></div></div>

<div class="sec"><div class="wrap"><div class="shead"><div><div class="kick">Cách làm việc</div><h2>Mỗi bước có đầu ra rõ ràng</h2></div><p>Khách hàng biết trước mình nhận được gì ở từng giai đoạn.</p></div>{steps()}</div></div>

<div class="sec pale"><div class="wrap"><div class="shead"><div><div class="kick">Tin tức và sự kiện</div><h2>Cập nhật từ DTS</h2></div><p><a class="more" href="#tin-tuc">Xem tất cả →</a></p></div>{news_cards(3)}</div></div>
{cta()}</section>'''


def news_cards(n):
    tags = ['Tin tức', 'Sự kiện', 'Kiến thức', 'Tin tức', 'Sự kiện', 'Kiến thức']
    return '<div class="ncards">' + ''.join(f'<a class="ncard" href="#tin-tuc">{ph("Ảnh bài viết")}<div class="nt"><span class="tag">{tags[i]}</span><span class="date">[Ngày đăng]</span><h3>[Tiêu đề bài viết {i + 1}]</h3><p>[Tóm tắt hai dòng về nội dung bài viết.]</p></div></a>' for i in range(n)) + '</div>'


def cta():
    return f'''<div class="cta"><div class="wrap ctag"><div><h2>Gửi sơ đồ một sợi hoặc hóa đơn điện, chúng tôi bắt đầu từ đó.</h2><p>Kỹ sư DTS sẽ trao đổi trực tiếp về hiện trạng và phương án phù hợp với nhà máy của bạn.</p></div><a class="btn amber" href="#lien-he">Liên hệ kỹ sư</a></div></div>'''


def about():
    items = [('01', 'flag', 'Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam (DTS) được thành lập ngày 22/08/2025 tại Hà Nội.'),
             ('02', 'target', 'Với định hướng “Industrial Digital”, DTS lấy phần mềm và lập trình nhúng làm trọng tâm, đưa dữ liệu từ thiết bị hiện trường lên màn hình của người vận hành và người quản lý.'),
             ('03', 'shield', 'DTS cam kết: giải pháp đo được hiệu quả; sản phẩm ổn định, có tài liệu đầy đủ; hỗ trợ kỹ thuật tận tâm sau bàn giao.'),
             ('04', 'hands', 'Chúng tôi mong muốn trở thành đối tác kỹ thuật tin cậy, đồng hành cùng nhà máy và doanh nghiệp trong hành trình số hóa và sử dụng năng lượng hiệu quả.')]
    cells = ''.join(f'<div class="ab"><div class="tagx"><span>{n}</span>{ic(i, 22)}</div><p>{t}</p></div>' for n, i, t in items)
    return f'''<section class="view" id="gioi-thieu">{head("Giới thiệu", "About DTS", "Giới thiệu")}
<div class="sec"><div class="wrap"><div class="abgrid">{cells}</div>
<div class="facts"><div class="w"><b>Tên doanh nghiệp</b>Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</div><div><b>Mã số thuế</b>0111191430</div><div><b>Ngày thành lập</b>22/08/2025</div><div><b>Trụ sở</b>Phường Dương Nội, Hà Nội</div><div><b>Liên hệ</b>[Điện thoại] · [Email]</div></div></div></div>
<div class="sec pale"><div class="wrap"><div class="shead"><div><div class="kick">Văn hóa doanh nghiệp</div><h2>Cách chúng tôi làm việc</h2></div><p>[Nội dung về văn hóa, giá trị và con người DTS do công ty cung cấp.]</p></div>
<div class="ben"><div><h3>[Giá trị 1]</h3><p>[Mô tả ngắn.]</p></div><div><h3>[Giá trị 2]</h3><p>[Mô tả ngắn.]</p></div><div><h3>[Giá trị 3]</h3><p>[Mô tả ngắn.]</p></div></div></div></div>{cta()}</section>'''


def solutions():
    return f'''<section class="view" id="giai-phap">{head("Giải pháp và sản phẩm", "Solutions and Products", "Giải pháp và sản phẩm")}
<div class="sec"><div class="wrap"><div class="shead"><div><div class="kick">Tổng quan</div><h2>Ba nhóm việc, một đội kỹ sư</h2></div><p>Chọn một nhóm để xem chi tiết.</p></div>{group_cards()}</div></div>
<div class="sec pale"><div class="wrap"><div class="shead"><div><div class="kick">Cách làm việc</div><h2>Mỗi bước có đầu ra rõ ràng</h2></div><p></p></div>{steps()}</div></div>{cta()}</section>'''


def products():
    gw = (f'<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice"><rect width="400" height="250" fill="{NAVY}"/>' + B.pcb(400, 250, 5, bundles=7, op=.22, g=11, sw=1)
          + B.meter(40, 96, 1.1) + B.arrow(112, 138, 150) + B.gateway(156, 100, 1.5) + B.arrow(282, 138, 322) + B.server(326, 104, 1) + '</svg>')
    spec = [('Kết nối với công tơ', '[Chuẩn kết nối, loại công tơ hỗ trợ]'), ('Truyền dữ liệu về máy chủ', '[Ethernet / Wi-Fi / 4G …]'), ('Số công tơ trên một gateway', '[Số lượng]'), ('Nguồn cấp', '[Thông số]'), ('Lắp đặt', '[Kiểu lắp, kích thước]')]
    rows = ''.join(f'<tr><th>{a}</th><td>{b}</td></tr>' for a, b in spec)
    return f'''<section class="view" id="san-pham">{head("Sản phẩm và nền tảng số", "Products and Digital Platform", '<a href="#giai-phap">Giải pháp và sản phẩm</a> / Sản phẩm và nền tảng số')}
<div class="sec"><div class="wrap split"><div class="media">{gw}</div><div><div class="kick">Thiết bị</div><h2>[Tên sản phẩm] Gateway</h2>
<p class="lead">Thiết bị thu thập dữ liệu do DTS thiết kế: đọc số liệu điện từ công tơ đo đếm và gửi về máy chủ.</p>
<ul class="ticks"><li>Kết nối trực tiếp với công tơ đo đếm tại tủ điện</li><li>Tự lưu tạm dữ liệu khi mất kết nối, gửi bù khi có lại</li><li>Cấu hình và giám sát từ xa</li></ul>
<table class="spec">{rows}</table><p class="note">Các tính năng và thông số trên là nội dung mẫu, chờ thông tin thật của sản phẩm.</p></div></div></div>
<div class="sec pale"><div class="wrap split rev"><div class="media shot">{B.dashboard()}</div><div><div class="kick">Phần mềm</div><h2>[Tên sản phẩm] Nền tảng web</h2>
<p class="lead">Phần mềm chạy trên trình duyệt để lưu trữ, giám sát và báo cáo dữ liệu điện năng của nhà máy.</p>
<ul class="ticks"><li>Màn hình tổng quan điện năng, công suất theo thời gian</li><li>Cảnh báo khi vượt ngưỡng</li><li>Báo cáo theo ca, ngày, tháng</li><li>Phân quyền người dùng theo khu vực</li></ul>
<a class="btn blue" href="#lien-he">Yêu cầu xem thử</a></div></div></div>{cta()}</section>'''


def services():
    data = [('code', 'Phần mềm công nghiệp theo yêu cầu', 'Custom industrial software', 'Phần mềm giám sát, thu thập và phân tích dữ liệu; ứng dụng web, máy tính và di động cho nhà máy.', ['Tài liệu yêu cầu và thiết kế', 'Mã nguồn và hướng dẫn cài đặt', 'Đào tạo người dùng']),
            ('chip', 'Lập trình nhúng, thiết kế mạch', 'Embedded systems', 'Thiết kế phần cứng và firmware cho thiết bị đo, điều khiển; bộ thu thập dữ liệu và cổng kết nối IoT công nghiệp.', ['Sơ đồ nguyên lý và bản vẽ mạch', 'Firmware và tài liệu giao thức', 'Mẫu thử và biên bản thử nghiệm']),
            ('plc', 'Tự động hóa điện', 'Electrical automation', 'Thiết kế, lập trình PLC, HMI, SCADA; tủ điện điều khiển; cải tạo hệ thống điều khiển hiện có.', ['Bản vẽ thiết kế và thi công', 'Chương trình điều khiển', 'Biên bản nghiệm thu, hướng dẫn vận hành'])]
    out = ''
    for i, (icn, vi, en, desc, outs) in enumerate(data):
        lis = ''.join(f'<li>{x}</li>' for x in outs)
        out += f'<div class="svc"><div class="sic">{ic(icn, 34)}</div><div><h3>{vi}</h3><div class="en">{en}</div><p>{desc}</p></div><div class="outs"><b>Bàn giao</b><ul class="ticks">{lis}</ul></div></div>'
    return f'''<section class="view" id="dich-vu">{head("Dịch vụ kỹ thuật", "Engineering Services", '<a href="#giai-phap">Giải pháp và sản phẩm</a> / Dịch vụ kỹ thuật')}
<div class="sec"><div class="wrap">{out}</div></div>
<div class="sec pale"><div class="wrap"><div class="shead"><div><div class="kick">Cách làm việc</div><h2>Mỗi bước có đầu ra rõ ràng</h2></div><p></p></div>{steps()}</div></div>{cta()}</section>'''


def energy():
    return f'''<section class="view" id="nang-luong">{head("Giải pháp năng lượng", "Energy Solutions", '<a href="#giai-phap">Giải pháp và sản phẩm</a> / Giải pháp năng lượng')}
<div class="sec"><div class="wrap"><div class="shead"><div><div class="kick">Giải pháp 01</div><h2>Hệ thống giám sát điện năng</h2></div><p>Nhà máy thường chỉ biết tổng tiền điện cuối tháng. Hệ thống này cho biết từng khu vực, từng ca tiêu thụ bao nhiêu, ngay trong ngày.</p></div>
<div class="arch">{B.architecture()}</div>
<div class="ben"><div><h3>Thiết bị</h3><p>Gateway của DTS đọc dữ liệu công tơ tại tủ điện.</p><a class="more" href="#san-pham">Xem sản phẩm →</a></div><div><h3>Phần mềm</h3><p>Nền tảng web lưu trữ, hiển thị và báo cáo.</p><a class="more" href="#san-pham">Xem sản phẩm →</a></div><div><h3>Triển khai</h3><p>Kỹ sư DTS khảo sát, lắp đặt, cấu hình và bàn giao.</p><a class="more" href="#lien-he">Yêu cầu khảo sát →</a></div></div>
<h3 class="faqh">Câu hỏi thường gặp</h3>
<details><summary>Lắp đặt có phải dừng máy không?</summary><p>[Câu trả lời theo phương án kỹ thuật thật của DTS.]</p></details>
<details><summary>Có dùng được công tơ sẵn có của nhà máy không?</summary><p>[Câu trả lời: các loại công tơ được hỗ trợ.]</p></details>
<details><summary>Dữ liệu được lưu ở đâu?</summary><p>[Câu trả lời: máy chủ đặt tại đâu, ai truy cập được.]</p></details></div></div>
<div class="sec pale"><div class="wrap split"><div class="media">{B.art("en")}</div><div><div class="kick">Giải pháp 02</div><h2>Kiểm toán năng lượng</h2><p class="lead">Khảo sát, đo kiểm và lập báo cáo kiểm toán năng lượng cho nhà máy, doanh nghiệp.</p>
<ul class="ticks"><li>Khảo sát hiện trạng sử dụng năng lượng</li><li>Đo kiểm các hệ thống tiêu thụ chính</li><li>Báo cáo kèm danh mục giải pháp và tính toán hiệu quả</li></ul><p class="note">[Căn cứ pháp lý và phạm vi áp dụng do DTS cung cấp.]</p></div></div></div>
<div class="sec"><div class="wrap split rev"><div class="media">{ph("Ảnh đo kiểm tại hiện trường", "16/10")}</div><div><div class="kick">Giải pháp 03</div><h2>Đo kiểm và thực hiện giải pháp tiết kiệm</h2><p class="lead">Không dừng ở báo cáo: DTS cùng nhà máy thực hiện giải pháp và theo dõi kết quả bằng số liệu đo.</p>
<ul class="ticks"><li>Đo kiểm, phân tích chuyên sâu từng hệ thống</li><li>Thực hiện giải pháp đã chọn</li><li>Theo dõi hiệu quả sau triển khai</li></ul></div></div></div>{cta()}</section>'''


def projects():
    cards = ''.join(f'<div class="pcard">{ph("Ảnh dự án")}<div class="pt"><span class="tag">[Nhóm giải pháp]</span><h3>[Tên dự án {i}]</h3><dl><dt>Khách hàng</dt><dd>[Tên hoặc loại hình nhà máy]</dd><dt>Bài toán</dt><dd>[Mô tả ngắn]</dd><dt>DTS thực hiện</dt><dd>[Phạm vi công việc]</dd><dt>Kết quả</dt><dd>[Kết quả có số liệu]</dd></dl></div></div>' for i in (1, 2, 3))
    return f'''<section class="view" id="du-an">{head("Dự án", "Projects", "Dự án")}
<div class="sec"><div class="wrap"><p class="banner">Trang mẫu. Mỗi dự án thật sẽ được trình bày theo đúng khuôn dưới đây, kèm ảnh hiện trường.</p><div class="pcards">{cards}</div></div></div>{cta()}</section>'''


def docs():
    rows = [('Hồ sơ năng lực DTS', 'Company profile'), ('Tài liệu giải pháp giám sát điện năng', 'Solution brief'), ('Bảng thông số [Tên sản phẩm] Gateway', 'Datasheet'), ('Mẫu báo cáo kiểm toán năng lượng', 'Sample report')]
    out = ''.join(f'<div class="drow"><div class="dic">PDF</div><div class="dn"><b>{a}</b><span>{b} · [Số trang] · [Ngày cập nhật]</span></div><span class="dl">Sắp có</span></div>' for a, b in rows)
    return f'''<section class="view" id="tai-lieu">{head("Tài liệu", "Literature", "Tài liệu")}
<div class="sec"><div class="wrap narrow"><div class="shead"><div><div class="kick">Thư viện</div><h2>Tài liệu để đọc trước khi gặp</h2></div><p>Hồ sơ năng lực, tài liệu giải pháp và bảng thông số sản phẩm.</p></div>{out}</div></div>{cta()}</section>'''


def news():
    return f'''<section class="view" id="tin-tuc">{head("Tin tức và sự kiện", "News and Events", "Tin tức và sự kiện")}
<div class="sec"><div class="wrap"><p class="banner">Trang mẫu. Bài viết thật sẽ thay cho các ô dưới đây.</p>{news_cards(6)}</div></div>{cta()}</section>'''


def contact():
    return f'''<section class="view" id="lien-he">{head("Liên hệ", "Contact", "Liên hệ")}
<div class="sec"><div class="wrap split atop"><form id="cf" class="form" novalidate><h2>Gửi yêu cầu</h2>
<label>Họ và tên<input name="ten" autocomplete="name" required></label>
<label>Đơn vị<input name="donvi" autocomplete="organization"></label>
<label>Điện thoại<input name="dt" type="tel" autocomplete="tel" required></label>
<label>Nhu cầu<select name="nhucau"><option>Xem thử giải pháp giám sát điện năng</option><option>Báo giá dịch vụ kỹ thuật</option><option>Kiểm toán năng lượng</option><option>Hợp tác</option></select></label>
<label>Nội dung<textarea name="nd" rows="4"></textarea></label>
<button class="btn blue" type="submit">Gửi yêu cầu</button><p id="cfm" class="note" role="status"></p></form>
<div class="cinfo"><h2>Thông tin liên hệ</h2><dl><dt>Công ty</dt><dd>Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</dd><dt>Địa chỉ</dt><dd>Phường Dương Nội, Hà Nội</dd><dt>Điện thoại</dt><dd>[Số điện thoại]</dd><dt>Email</dt><dd>[Địa chỉ email]</dd><dt>Mã số thuế</dt><dd>0111191430</dd></dl>{ph("Bản đồ vị trí văn phòng", "16/9")}</div></div></div></section>'''


NAV = [('home', 'Trang chủ'), ('gioi-thieu', 'Giới thiệu'), ('giai-phap', 'Giải pháp và sản phẩm'), ('du-an', 'Dự án'), ('tai-lieu', 'Tài liệu'), ('tin-tuc', 'Tin tức và sự kiện')]
SUB = [('san-pham', 'Sản phẩm và nền tảng số'), ('dich-vu', 'Dịch vụ kỹ thuật'), ('nang-luong', 'Giải pháp năng lượng')]


def header():
    links = ''
    for hid, name in NAV:
        if hid == 'giai-phap':
            sub = ''.join(f'<a href="#{h}">{n}</a>' for h, n in SUB)
            links += f'<div class="dd"><a href="#giai-phap" data-nav="giai-phap">{name} <span aria-hidden="true">▾</span></a><div class="ddm">{sub}</div></div>'
        else:
            links += f'<a href="#{hid}" data-nav="{hid}">{name}</a>'
    return (f'<div class="demo">Bản demo. Nội dung trong ngoặc vuông là chỗ chờ thông tin thật của DTS.</div>'
            f'<header class="top"><div class="wrap bar"><a href="#home" class="lg" aria-label="DTS, về trang chủ">{logo(46)}</a>'
            f'<button class="burger" id="burger" aria-label="Mở menu" aria-expanded="false"><span></span><span></span><span></span></button>'
            f'<nav id="nav">{links}<a class="btn blue sm" href="#lien-he" data-nav="lien-he">Liên hệ</a></nav></div></header>')


def footer():
    cols = ''.join(f'<a href="#{h}">{n}</a>' for h, n in SUB)
    cols2 = ''.join(f'<a href="#{h}">{n}</a>' for h, n in [('gioi-thieu', 'Giới thiệu'), ('du-an', 'Dự án'), ('tai-lieu', 'Tài liệu'), ('tin-tuc', 'Tin tức và sự kiện'), ('lien-he', 'Liên hệ')])
    return (f'<footer class="foot"><div class="wrap fgrid"><div><div class="fplate">{logo(54)}</div><p>Công ty Cổ phần Dịch vụ và Chuyển đổi số Công nghiệp Việt Nam</p><p>MST 0111191430 · Phường Dương Nội, Hà Nội</p><p>[Điện thoại] · [Email]</p></div>'
            f'<div><h4>Giải pháp và sản phẩm</h4>{cols}</div><div><h4>Công ty</h4>{cols2}</div></div><div class="wrap copy">© 2026 DTS. Bản demo giao diện.</div></footer>')


CSS = f'''
*{{box-sizing:border-box}}
body{{margin:0;font-family:'Fira Sans',system-ui,sans-serif;color:{INK};font-size:17px;line-height:1.6;background:#fff}}
h1,h2,h3,h4{{font-family:Montserrat,system-ui,sans-serif;margin:0;line-height:1.2;text-wrap:balance}}
.view{{scroll-margin-top:200px}}.split>*,.hgrid>*,.shead>*{{min-width:0}}input,select,textarea{{width:100%}}
p{{margin:0}}a{{color:{IND}}}a:hover{{color:{ROYAL}}}
.wrap{{max-width:1200px;margin:0 auto;padding:0 28px}}.narrow{{max-width:900px}}
.view{{display:none}}.view.on{{display:block}}
.demo{{background:{NAVY};color:#fff;font-size:13.5px;text-align:center;padding:7px 16px}}
.top{{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid #DCE3F2}}
.bar{{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:76px}}
.logo{{display:block;width:auto}}.lg{{display:flex;align-items:center;padding:6px 0}}
nav{{display:flex;align-items:center;gap:6px;flex-wrap:wrap}}
nav a{{font:600 15px Montserrat,sans-serif;color:{INK};text-decoration:none;padding:12px 12px;border-radius:6px}}
nav a:hover,nav a.act{{color:{IND};background:{PALE}}}
.dd{{position:relative}}.ddm{{display:none;position:absolute;left:0;top:100%;background:#fff;border:1px solid #DCE3F2;border-radius:8px;padding:8px;min-width:270px;box-shadow:0 12px 30px rgba(11,27,63,.14)}}
.dd:hover .ddm,.dd:focus-within .ddm{{display:block}}.ddm a{{display:block}}
.burger{{display:none;width:46px;height:46px;border:1px solid #DCE3F2;background:#fff;border-radius:8px;flex-direction:column;gap:5px;align-items:center;justify-content:center;cursor:pointer}}
.burger span{{width:22px;height:2.5px;background:{IND};display:block}}
.btn{{display:inline-flex;align-items:center;justify-content:center;font:700 16px Montserrat,sans-serif;text-decoration:none;padding:14px 26px;border-radius:8px;border:2px solid transparent;cursor:pointer;min-height:48px}}
.btn.sm{{padding:10px 20px;font-size:15px;min-height:44px}}
.btn.amber{{background:{AMBER};color:{NAVY}}}.btn.amber:hover{{background:#FFD34F;color:{NAVY}}}
.btn.blue,nav a.btn.blue{{background:{IND};color:#fff}}.btn.blue:hover,nav a.btn.blue:hover{{background:{ROYAL};color:#fff}}
.btn.ghost{{border-color:#fff;color:#fff}}.btn.ghost:hover{{background:#fff;color:{IND}}}
.hero{{position:relative;overflow:hidden;background:linear-gradient(120deg,#071229 0%,{NAVY} 38%,{IND} 100%);color:#fff}}
.pbg{{position:absolute;inset:0;width:100%;height:100%}}
.hgrid{{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:56px;align-items:center;padding-top:76px;padding-bottom:150px}}
.eyebrow{{font:700 14px Montserrat,sans-serif;letter-spacing:4px;text-transform:uppercase;color:{CYAN}}}
.hero h1{{font-weight:800;font-size:clamp(34px,4.3vw,56px);line-height:1.12;margin:16px 0 20px}}.hero h1 em{{font-style:normal;color:{AMBER};display:block}}.hero h1{{text-wrap:wrap}}@media(min-width:981px){{.hero h1 em{{white-space:nowrap}}}}
.hero p{{font-size:19px;color:#DCE9FF;max-width:560px}}
.btns{{display:flex;flex-wrap:wrap;gap:14px;margin-top:30px}}
.hshot{{background:#fff;border-radius:14px;padding:8px;box-shadow:0 24px 60px rgba(0,0,0,.35)}}.hshot svg{{display:block;height:auto}}
.sec{{padding:84px 0}}.sec.pale{{background:{PALE}}}
.shead{{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:end;margin-bottom:40px}}
.kick{{font:700 13px Montserrat,sans-serif;letter-spacing:3px;text-transform:uppercase;color:{ROYAL};margin-bottom:10px}}
.shead h2,.split h2,.form h2,.cinfo h2{{font-weight:800;font-size:clamp(26px,3vw,38px);color:{NAVY}}}
.shead p{{color:#3B4160}}
.gcards{{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}}
.gcard{{display:flex;flex-direction:column;background:#fff;border:1px solid #DCE3F2;border-radius:12px;overflow:hidden;text-decoration:none;color:{INK};transition:transform .15s,box-shadow .15s}}
.gcard:hover{{transform:translateY(-4px);box-shadow:0 18px 40px rgba(11,27,63,.16);color:{INK}}}
.gart{{position:relative;aspect-ratio:300/200;overflow:hidden}}.gart svg{{display:block;width:100%;height:100%}}
.gno{{position:absolute;left:0;top:0;background:{AMBER};color:{NAVY};font:800 20px Montserrat,sans-serif;padding:6px 16px;border-radius:0 0 10px 0}}
.gtxt{{padding:24px;display:flex;flex-direction:column;gap:8px;flex:1}}.gtxt h3{{font-weight:800;font-size:21px;color:{IND}}}
.en{{font:italic 600 14px Montserrat,sans-serif;color:{ROYAL}}}
.gtxt ul{{margin:6px 0 0;padding:0;list-style:none}}.gtxt li{{padding-left:18px;position:relative;font-size:15.5px;margin-bottom:5px}}
.gtxt li::before{{content:'';position:absolute;left:0;top:9px;width:8px;height:8px;background:{AMBER}}}
.more{{font:700 15px Montserrat,sans-serif;color:{IND};text-decoration:none;margin-top:auto;padding-top:10px;display:inline-block}}
.arch{{border-radius:12px;overflow:hidden;box-shadow:0 14px 34px rgba(11,27,63,.18)}}.arch svg{{display:block;height:auto}}
.ben{{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-top:34px}}
.ben>div{{background:#fff;border-radius:12px;padding:26px;border:1px solid #DCE3F2;display:flex;flex-direction:column;gap:8px}}
.ben h3{{font-weight:700;font-size:19px;color:{NAVY}}}.bi{{width:52px;height:52px;border-radius:12px;background:{PALE};display:flex;align-items:center;justify-content:center}}
.center{{text-align:center;margin-top:34px}}
.steps{{display:grid;grid-template-columns:repeat(5,1fr);gap:0}}
.step{{color:#fff;padding:26px 22px 26px 34px;display:flex;flex-direction:column;gap:6px;clip-path:polygon(0 0,calc(100% - 22px) 0,100% 50%,calc(100% - 22px) 100%,0 100%,22px 50%);margin-left:-14px;min-height:170px}}
.step:first-child{{margin-left:0;clip-path:polygon(0 0,calc(100% - 22px) 0,100% 50%,calc(100% - 22px) 100%,0 100%)}}
.step b{{font:700 19px Montserrat,sans-serif}}.step span{{font-size:14.5px;line-height:1.45;color:#E8F1FF}}.sn{{font:800 15px Montserrat,sans-serif;color:{AMBER}}}
.s0{{background:{NAVY}}}.s1{{background:#12307E}}.s2{{background:{IND}}}.s3{{background:#1957BE}}.s4{{background:{ROYAL}}}
.ncards,.pcards{{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}}
.ncard,.pcard{{background:#fff;border:1px solid #DCE3F2;border-radius:12px;overflow:hidden;text-decoration:none;color:{INK};display:block}}
.nt,.pt{{padding:20px;display:flex;flex-direction:column;gap:8px}}.nt h3,.pt h3{{font-weight:700;font-size:18px;color:{NAVY}}}.nt p{{font-size:15px;color:#3B4160}}
.tag{{align-self:flex-start;background:{PALE};color:{IND};font:700 12px Montserrat,sans-serif;padding:4px 10px;border-radius:20px}}.date{{font-size:13px;color:{GREY}}}
.ph{{position:relative;overflow:hidden;background:{NAVY};display:flex;align-items:center;justify-content:center}}.ph svg{{position:absolute;inset:0;width:100%;height:100%}}
.ph span{{position:relative;color:#fff;font:600 14px Montserrat,sans-serif;border:1.5px dashed #9CC8FF;padding:8px 14px;border-radius:6px;background:rgba(11,27,63,.6)}}
.cta{{background:linear-gradient(120deg,{NAVY},{IND});color:#fff;padding:64px 0}}
.ctag{{display:flex;flex-wrap:wrap;gap:28px;align-items:center;justify-content:space-between}}.cta h2{{font-weight:800;font-size:clamp(24px,2.8vw,34px);max-width:720px}}.cta p{{color:#DCE9FF;margin-top:10px;max-width:640px}}
.phead{{position:relative;overflow:hidden;background:linear-gradient(110deg,{NAVY},{IND} 70%,{ROYAL});color:#fff;padding:54px 0 58px}}.phead .wrap{{position:relative}}
.phead h1{{font-weight:800;font-size:clamp(30px,4vw,48px);margin-top:10px}}.phead .en{{color:{AMBER};font-size:17px;margin-top:6px}}
.crumb{{font-size:14px;color:#C6DBFF}}.crumb a{{color:#fff}}
.split{{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}}.split.atop{{align-items:start}}.split.rev .media{{order:2}}
.media{{border-radius:12px;overflow:hidden;box-shadow:0 14px 34px rgba(11,27,63,.18);aspect-ratio:16/10;background:{NAVY}}}.media svg{{display:block;width:100%;height:100%}}
.media.shot{{aspect-ratio:auto;background:#fff;padding:8px}}.media.shot svg{{height:auto}}.media .ph{{height:100%}}
.lead{{font-size:19px;color:#2B3154;margin:14px 0 16px}}
.ticks{{list-style:none;margin:0 0 18px;padding:0}}.ticks li{{position:relative;padding-left:30px;margin-bottom:9px}}
.ticks li::before{{content:'';position:absolute;left:0;top:5px;width:18px;height:18px;border-radius:50%;background:{IND}}}
.ticks li::after{{content:'';position:absolute;left:6px;top:9px;width:5px;height:8px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}}
.spec{{width:100%;border-collapse:collapse;margin:8px 0 12px;font-size:15.5px}}.spec th,.spec td{{text-align:left;padding:10px 12px;border-bottom:1px solid #DCE3F2;vertical-align:top}}.spec th{{width:46%;color:{NAVY};font-weight:600;background:{PALE}}}
.note{{font-size:14px;color:{GREY}}}
.svc{{display:grid;grid-template-columns:76px 1.3fr 1fr;gap:26px;align-items:start;padding:30px 0;border-bottom:1px solid #DCE3F2}}.svc:last-child{{border-bottom:0}}
.sic{{width:76px;height:76px;border-radius:16px;background:linear-gradient(135deg,{IND},{ROYAL});display:flex;align-items:center;justify-content:center}}
.svc h3{{font-weight:800;font-size:22px;color:{IND}}}.svc p{{margin-top:10px}}.outs{{background:{PALE};border-radius:12px;padding:20px}}.outs b{{font:700 13px Montserrat,sans-serif;letter-spacing:2px;text-transform:uppercase;color:{ROYAL};display:block;margin-bottom:12px}}.outs .ticks{{margin:0}}
.faqh{{font-weight:800;font-size:22px;color:{NAVY};margin:44px 0 14px}}
details{{border:1px solid #DCE3F2;border-radius:10px;padding:0 20px;margin-bottom:10px;background:#fff}}summary{{cursor:pointer;font:600 17px Montserrat,sans-serif;padding:16px 0;color:{NAVY}}}details p{{padding:0 0 18px;color:#3B4160}}
.banner{{background:#FFF6D9;border-left:5px solid {AMBER};padding:14px 18px;border-radius:6px;margin-bottom:30px;font-size:15.5px}}
dl{{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:15px}}dt{{color:{GREY}}}dd{{margin:0}}
.drow{{display:flex;align-items:center;gap:18px;padding:18px 0;border-bottom:1px solid #DCE3F2}}.dic{{width:54px;height:64px;border-radius:6px;background:{IND};color:#fff;font:800 13px Montserrat,sans-serif;display:flex;align-items:center;justify-content:center;flex:none}}
.dn{{flex:1;display:flex;flex-direction:column}}.dn b{{font:700 18px Montserrat,sans-serif;color:{NAVY}}}.dn span{{font-size:14px;color:{GREY}}}.dl{{font:700 13px Montserrat,sans-serif;color:{GREY};border:1.5px solid #C9D3EA;padding:8px 14px;border-radius:20px}}
.abgrid{{display:grid;grid-template-columns:1fr 1fr;gap:34px 44px}}.tagx{{display:inline-flex;align-items:center;gap:10px;background:{IND};color:#fff;padding:7px 34px 7px 16px;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,0 100%);margin-bottom:14px}}
.ab:nth-child(even) .tagx{{background:{ROYAL}}}.tagx span{{font:800 20px Montserrat,sans-serif}}.tagx svg{{display:block}}
.facts{{margin-top:44px;background:{PALE};border-left:6px solid {AMBER};padding:22px 26px;display:grid;grid-template-columns:1fr 1fr;gap:14px 40px;border-radius:0 10px 10px 0}}.facts .w{{grid-column:1/-1}}.facts b{{display:block;font:700 12px Montserrat,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:{IND}}}
.form{{display:flex;flex-direction:column;gap:16px;background:{PALE};padding:30px;border-radius:14px}}label{{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:15px}}
input,select,textarea{{font:inherit;font-weight:400;padding:12px 14px;border:1.5px solid #B9C5E2;border-radius:8px;background:#fff;color:{INK};min-height:48px}}input:focus,select:focus,textarea:focus{{outline:3px solid {CYAN};border-color:{IND}}}
.cinfo{{display:flex;flex-direction:column;gap:20px}}.cinfo dl{{font-size:16px;gap:10px 18px}}.cinfo .ph{{border-radius:12px}}
.foot{{background:{NAVY};color:#D5E2FA;padding:56px 0 0;font-size:15px}}.fgrid{{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:40px}}
.fplate{{background:#fff;display:inline-block;padding:12px 16px;border-radius:8px;margin-bottom:16px}}.foot h4{{color:#fff;font-size:15px;letter-spacing:1px;margin-bottom:12px}}.foot a{{display:block;color:#D5E2FA;text-decoration:none;padding:5px 0}}.foot a:hover{{color:{AMBER}}}
.copy{{margin-top:40px;padding-top:18px;padding-bottom:22px;border-top:1px solid #23386B;font-size:13.5px;color:#9FB4DA}}
a:focus-visible,button:focus-visible,summary:focus-visible{{outline:3px solid {AMBER};outline-offset:2px}}
@media(max-width:980px){{
 .burger{{display:flex}}nav{{display:none;position:absolute;left:0;right:0;top:100%;background:#fff;border-bottom:1px solid #DCE3F2;flex-direction:column;align-items:stretch;padding:12px 20px 20px}}nav.open{{display:flex;flex-wrap:nowrap;z-index:30;box-shadow:0 14px 30px rgba(11,27,63,.18)}}
 .ddm{{display:block;position:static;border:0;box-shadow:none;padding:0 0 0 16px;min-width:0}}
 .hgrid,.shead,.split,.fgrid,.abgrid,.facts{{grid-template-columns:1fr}}.split.rev .media{{order:0}}.hgrid{{padding-top:52px;padding-bottom:120px;gap:34px}}
 .gcards,.ben,.ncards,.pcards{{grid-template-columns:1fr}}.sec{{padding:60px 0}}
 .steps{{grid-template-columns:1fr;gap:10px}}.step,.step:first-child{{clip-path:none;margin-left:0;min-height:0;border-radius:10px;padding:20px}}
 .svc{{grid-template-columns:1fr}}.top{{position:relative}}
}}
@media(prefers-reduced-motion:reduce){{.gcard{{transition:none}}}}
'''

JS = '''
(function(){
 var views=[].slice.call(document.querySelectorAll('.view')),nav=document.getElementById('nav'),burger=document.getElementById('burger');
 var parent={'san-pham':'giai-phap','dich-vu':'giai-phap','nang-luong':'giai-phap'};
 function show(){
  var id=(location.hash||'#home').slice(1); if(!document.getElementById(id)||!document.getElementById(id).classList.contains('view')) id='home';
  views.forEach(function(v){v.classList.toggle('on',v.id===id)});
  [].forEach.call(nav.querySelectorAll('[data-nav]'),function(a){a.classList.toggle('act',a.getAttribute('data-nav')===id||a.getAttribute('data-nav')===parent[id])});
  nav.classList.remove('open'); burger.setAttribute('aria-expanded','false'); window.scrollTo(0,0); setTimeout(function(){window.scrollTo(0,0)},0);
 }
 window.addEventListener('hashchange',show); show();
 burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o?'true':'false')});
 var f=document.getElementById('cf'); f.addEventListener('submit',function(e){e.preventDefault();document.getElementById('cfm').textContent='Đây là bản demo: biểu mẫu chưa được nối với hộp thư nào nên yêu cầu chưa được gửi đi.'});
})();
'''

body = header() + '<main>' + home() + about() + solutions() + products() + services() + energy() + projects() + docs() + news() + contact() + '</main>' + footer()
html = ('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DTS – Bản demo website</title>'
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;1,600&family=Fira+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap">'
        f'<style>{CSS}</style></head><body>{LOGO_DEF}{body}<script>{JS}</script></body></html>')
html = html.replace('DTS Energy Monitor', '[Tên sản phẩm]')
(HERE / 'index.html').write_text(html, encoding='utf-8')
print('wrote', len(html))
