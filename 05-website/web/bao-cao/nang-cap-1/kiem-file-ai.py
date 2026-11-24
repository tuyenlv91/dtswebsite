# Nâng cấp 1, mục 3: kiểm xem 01-goc/Logo_DTS.ai còn dựng được logo vector không (chỉ đọc file).
# Chạy từ gốc kho: py 05-website/web/bao-cao/nang-cap-1/kiem-file-ai.py   (cần PyMuPDF: py -m pip install pymupdf)
import hashlib
import zlib
import pymupdf

DUONG_DAN = '01-goc/Logo_DTS.ai'
b = open(DUONG_DAN, 'rb').read()
print('Kích thước:', len(b), 'byte')
print('SHA-256:', hashlib.sha256(b).hexdigest())
thay = b.count(b'\xef\xbf\xbd')
print('Số chuỗi EF BF BD (ký tự thay thế U+FFFD của UTF-8):', thay)

d = pymupdf.open(DUONG_DAN)
trang = d[0]
print('Trang:', trang.rect, '| hình vẽ đọc được:', len(trang.get_drawings()), '| ảnh nhúng:', len(trang.get_images()))

dem_ok = dem_hong = 0
for x in range(1, d.xref_length()):
    try:
        if not d.xref_is_stream(x):
            continue
    except Exception:
        continue
    raw = d.xref_stream_raw(x)
    obj = d.xref_object(x)
    if '/FlateDecode' in obj and 'ASCII85' not in obj:
        try:
            zlib.decompress(raw)
            dem_ok += 1
        except Exception:
            dem_hong += 1
            print(f'  luồng {x}: FlateDecode {len(raw)} byte — giải nén lỗi; {raw.count(bytes([0xEF, 0xBF, 0xBD]))} chuỗi EF BF BD')
    elif raw.startswith(b'%AI24_ZStandard_Data'):
        print(f'  luồng {x}: dữ liệu riêng Illustrator (ZStandard) {len(raw)} byte; {raw.count(bytes([0xEF, 0xBF, 0xBD]))} chuỗi EF BF BD')
print('Luồng FlateDecode giải nén được:', dem_ok, '| hỏng:', dem_hong)
print('Kết luận: dữ liệu nhị phân đã bị chuyển qua văn bản UTF-8 (mỗi byte không hợp lệ thành EF BF BD), mất không khôi phục được.'
      if thay and dem_hong and not dem_ok else 'Kiểm lại: file có vẻ còn đọc được.')
