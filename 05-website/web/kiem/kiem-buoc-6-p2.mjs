// Các mục kiểm của Phase 2, bước 6 (KE-HOACH-PHASE-2.md bước 6; bản quyết định mục 14.2, 14.3, 14.4; DIEU-PHOI.md: hình và
// chuyển động mới chỉ bày trên Bảng duyệt hình cho tới khi chủ dự án duyệt):
//   1. kiemLucGiac: đủ 17 biểu tượng lục giác (16 hạng mục theo content/hang-muc + trang AI), mỗi cái một vật thể riêng, file tĩnh
//      trong app/assets/hinh-duyet/luc-giac/ đúng bản sinh từ bieu-tuong-luc-giac.mjs, đúng kiểu nét (khung 56, viền chuyển sắc dày
//      2, nét trắng dày 2 đầu tròn); dữ liệu sơ đồ kiến trúc của bốn hạng mục năng lượng hợp lệ (so-do-kien-truc.mjs), đúng bốn
//      hạng mục 1.1–1.4 có sơ đồ.
//   2. kiemHinhDuyetTrangThat: trang thật không dùng hình nào trong app/assets/hinh-duyet/ ngoài tám hình p2 đã duyệt (đã chép
//      sang app/assets/hinh/): soát nội dung (content/), mã trang (app/pages trừ noi-bo, app/components, app/layouts) và mọi trang
//      dựng sẵn trừ /noi-bo (thuộc tính data-hinh); thành phần mới của bước 6 (sơ đồ kể chuyện, biểu tượng lục giác tự vẽ nét)
//      không có ở trang thật; sơ đồ kiến trúc chỉ có ở trang hạng mục khi so_do.da_duyet.
//   3. kiemDot3DuyetHinh: Bảng duyệt hình (bản thử) có đủ các mục Đợt 3 (ghi chú vật thể / chuyển động / giải thích / ô Duyệt),
//      17 biểu tượng, bốn sơ đồ kiến trúc, sơ đồ kể chuyện; giảm chuyển động: không hoạt ảnh nào chạy, không requestAnimationFrame
//      lặp, nét lục giác hiện đủ, sơ đồ kể chuyện ở khung đứng yên (không dính, số đã hiện, không có gói); bình thường: lục giác vẽ
//      nét một lần rồi dừng (không hoạt ảnh lặp), gói dữ liệu của sơ đồ kể chuyện đi theo vị trí cuộn, sơ đồ kiến trúc dừng khi ra
//      khỏi màn hình. Bản chạy thật: trang duyệt trả 404.
// Mục "Chuyển động SVG, lưới hạt" (kiem-linh-vuc.mjs) soát thêm mọi SVG trong app/assets/hinh-duyet/ (không SMIL, không script).
import fs from 'node:fs'
import path from 'node:path'
import { THU_MUC_WEB, THU_MUC_BAN_DUNG, GOC_URL } from './cau-hinh.mjs'
import { docNoiDung } from './kiem-noi-dung.mjs'
import { BIEU_TUONG_HANG_MUC, HINH, svgLucGiac, tenTepLucGiac } from '../bieu-tuong-luc-giac.mjs'
import { soatSoDo, veSoDoKienTruc } from '../so-do-kien-truc.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const HINH_DUYET = path.join(THU_MUC_WEB, 'app', 'assets', 'hinh-duyet')
// 02/12/2026: chủ dự án cho dùng hình đầu trang Giải pháp vẽ lại (bốn cảnh lĩnh vực) và bộ biểu tượng lục giác trên trang thật
const HINH_DA_DUYET = [...['nang-luong', 'tu-dong-hoa', 'phan-mem', 'thiet-ke-theo-yeu-cau'].flatMap((n) => [`p2-linh-vuc-${n}.svg`, `p2-dau-trang-${n}.svg`]), 'p2-dau-trang-giai-phap.svg', 'p2-dau-trang-san-pham.svg']
const MA_TRANG_AI = 'ai-trong-cong-nghiep'
const SO_HIEU_NANG_LUONG = ['1.1', '1.2', '1.3', '1.4']

const duyetTep = (d, loc, kq = []) => {
  if (!fs.existsSync(d)) return kq
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name)
    if (f.isDirectory()) duyetTep(p, loc, kq)
    else if (loc(f.name)) kq.push(p)
  }
  return kq
}

// ===== 1. Đủ 17 biểu tượng (16 hạng mục, trang AI) lục giác; dữ liệu sơ đồ kiến trúc =====
export function kiemLucGiac() {
  const loi = []
  const ghiChu = []
  const { ban } = docNoiDung()
  const hangMuc = ban.filter((b) => b.bst === 'hang_muc').map((b) => b.du_lieu)
  const maCanCo = [...hangMuc.map((h) => h.ma), MA_TRANG_AI]
  // 02/12/2026 (mục 14.2, DEC-81): thêm hạng mục 2.5 — 16 hạng mục, 17 biểu tượng
  if (hangMuc.length !== 16) loi.push(`content/hang-muc có ${hangMuc.length} hạng mục (mong đợi 16)`)
  if (BIEU_TUONG_HANG_MUC.length !== 17) loi.push(`BIEU_TUONG_HANG_MUC có ${BIEU_TUONG_HANG_MUC.length} biểu tượng (mong đợi 17)`)
  for (const ma of maCanCo) if (!BIEU_TUONG_HANG_MUC.some((b) => b.ma === ma)) loi.push(`thiếu biểu tượng lục giác cho ${ma}`)
  for (const b of BIEU_TUONG_HANG_MUC) {
    if (!maCanCo.includes(b.ma)) loi.push(`biểu tượng trỏ tới mã không có: ${b.ma}`)
    const h = hangMuc.find((x) => x.ma === b.ma)
    if (h && h.so_hieu !== b.so_hieu) loi.push(`${b.ma}: số hiệu ${b.so_hieu} khác nội dung (${h.so_hieu})`)
    if (!HINH[b.hinh]) { loi.push(`${b.ma}: không có hình "${b.hinh}"`); continue }
    const f = path.join(HINH_DUYET, 'luc-giac', tenTepLucGiac(b.hinh))
    if (!fs.existsSync(f)) loi.push(`thiếu file ${path.relative(THU_MUC_WEB, f)} (chạy node scripts/ve-hinh-phase-2.mjs)`)
    else if (fs.readFileSync(f, 'utf8') !== svgLucGiac(b.hinh) + '\n') loi.push(`${path.relative(THU_MUC_WEB, f)} khác bản sinh từ bieu-tuong-luc-giac.mjs`)
    // Kiểu nét: như các file luc-giac-*.svg đang có
    const s = svgLucGiac(b.hinh)
    if (!/viewBox="0 0 56 56"/.test(s) || !/stroke="url\(#[^)]+\)" stroke-width="2"/.test(s) || !/<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">/.test(s)) loi.push(`${b.hinh}: sai kiểu nét lục giác`)
    if (/<text\b/.test(s)) loi.push(`${b.hinh}: biểu tượng có chữ`)
  }
  const hinhDung = BIEU_TUONG_HANG_MUC.map((b) => b.hinh)
  const trung = hinhDung.filter((x, i) => hinhDung.indexOf(x) !== i)
  if (trung.length) loi.push(`hai hạng mục dùng chung một biểu tượng: ${[...new Set(trung)].join(', ')}`)
  const loiBieuTuong = loi.length
  ghiChu.push(`${BIEU_TUONG_HANG_MUC.length} biểu tượng (16 hạng mục + trang AI), ${new Set(hinhDung).size} vật thể khác nhau${loiBieuTuong ? '' : ', file tĩnh khớp nguồn, đúng kiểu nét'}`)

  // Sơ đồ kiến trúc: đúng bốn hạng mục năng lượng, dữ liệu hợp lệ, vẽ được hai bố cục; mặc định chưa duyệt
  const coSoDo = hangMuc.filter((h) => h.so_do)
  const soHieu = coSoDo.map((h) => h.so_hieu).sort()
  if (JSON.stringify(soHieu) !== JSON.stringify(SO_HIEU_NANG_LUONG)) loi.push(`hạng mục có sơ đồ kiến trúc: ${soHieu.join(', ') || 'không có'} (mong đợi đúng 1.1–1.4; hạng mục khác làm theo đợt nội dung)`)
  for (const h of coSoDo) {
    for (const l of soatSoDo(h.so_do)) loi.push(`${h.ma}: sơ đồ: ${l}`)
    for (const boCuc of ['ngang', 'doc']) {
      for (const nn of ['vi', 'en']) {
        try {
          const { svg, rong } = veSoDoKienTruc(h.so_do, { ngonNgu: nn, tienTo: h.ma, boCuc })
          // vòng sửa 1: bố cục dọc vừa khung 390px (tối đa hai cột, không cuộn ngang; 2 × 168 + 2 × 18 = 372)
          if (boCuc === 'doc' && rong > 372) loi.push(`${h.ma}: bố cục dọc rộng ${rong} (quá hai cột, không vừa khung 390px)`)
          if (/<(animate|animateTransform|set)\b/.test(svg)) loi.push(`${h.ma}: sơ đồ có SMIL`)
        } catch (e) { loi.push(`${h.ma}: không vẽ được sơ đồ ${boCuc} ${nn}: ${e.message}`) }
      }
    }
  }
  // vòng sửa 1: nút sơ đồ không dùng lại biểu tượng của một hạng mục (16 biểu tượng mục 14.2), chỉ vật thể phụ
  const cua16 = new Set(BIEU_TUONG_HANG_MUC.map((b) => b.hinh))
  for (const h of coSoDo) for (const n of h.so_do.nut) if (cua16.has(n.hinh)) loi.push(`${h.ma}: nút ${n.ma} dùng biểu tượng hạng mục "${n.hinh}" (phải dùng vật thể phụ)`)
  const daDuyet = coSoDo.filter((h) => h.so_do.da_duyet).map((h) => h.ma)
  ghiChu.push(`sơ đồ kiến trúc: ${coSoDo.length} hạng mục (${soHieu.join(', ')}), ${coSoDo.reduce((t, h) => t + h.so_do.nut.filter((n) => n.suy_luan).length, 0)} nút suy luận chờ soát; đã duyệt: ${daDuyet.join(', ') || 'chưa'}`)
  return ketQua(loi, ghiChu)
}

// ===== 2. Trang thật không dùng hình chờ duyệt =====
export function kiemHinhDuyetTrangThat() {
  const loi = []
  const ghiChu = []
  const daChep = new Set(fs.readdirSync(path.join(THU_MUC_WEB, 'app', 'assets', 'hinh')))
  const choDuyet = fs.readdirSync(HINH_DUYET).filter((f) => f.endsWith('.svg') && !HINH_DA_DUYET.includes(f))
  for (const f of HINH_DA_DUYET) if (!daChep.has(f)) loi.push(`hình đã duyệt ${f} chưa có trong app/assets/hinh/`)
  for (const f of choDuyet) if (daChep.has(f)) loi.push(`hình chờ duyệt ${f} đã nằm trong app/assets/hinh/ (chưa được duyệt)`)
  const tenChoDuyet = [...choDuyet]
  // (a) nội dung và mã trang
  const nguon = [
    ...duyetTep(path.join(THU_MUC_WEB, 'content'), (n) => /\.(md|ya?ml|json)$/.test(n)),
    ...duyetTep(path.join(THU_MUC_WEB, 'app', 'pages'), (n) => n.endsWith('.vue')).filter((p) => !p.includes(`${path.sep}noi-bo${path.sep}`)),
    ...duyetTep(path.join(THU_MUC_WEB, 'app', 'components'), (n) => n.endsWith('.vue')),
    ...duyetTep(path.join(THU_MUC_WEB, 'app', 'layouts'), (n) => n.endsWith('.vue')),
    path.join(THU_MUC_WEB, 'app', 'app.vue'),
  ]
  const THANH_PHAN_MOI = ['SoDoKeChuyen']
  for (const f of nguon) {
    const s = fs.readFileSync(f, 'utf8')
    const r = path.relative(THU_MUC_WEB, f)
    for (const t of tenChoDuyet) if (s.includes(t)) loi.push(`${r} dùng hình chờ duyệt ${t}`)
    if (!r.startsWith(`app${path.sep}components`)) {
      for (const tp of THANH_PHAN_MOI) if (new RegExp(`<${tp}\\b`).test(s)) loi.push(`${r} dùng thành phần chờ duyệt <${tp}>`)
    }
  }
  // (b) bản dựng: mọi trang trừ /noi-bo
  const { ban } = docNoiDung()
  const soDoDaDuyet = new Set(ban.filter((b) => b.bst === 'hang_muc' && b.du_lieu.so_do?.da_duyet).map((b) => b.du_lieu.ma))
  let soTrang = 0
  for (const f of duyetTep(THU_MUC_BAN_DUNG, (n) => n === 'index.html')) {
    const u = '/' + path.relative(THU_MUC_BAN_DUNG, path.dirname(f)).replace(/\\/g, '/')
    if (/^\/(en\/)?noi-bo/.test(u)) continue
    soTrang++
    const s = fs.readFileSync(f, 'utf8')
    for (const m of s.matchAll(/data-hinh="([^"]+)"/g)) if (tenChoDuyet.includes(m[1])) loi.push(`${u}: dùng hình chờ duyệt ${m[1]}`)
    if (/data-so-do-ke-chuyen/.test(s)) loi.push(`${u}: có sơ đồ kể chuyện (chờ duyệt)`)
    for (const m of s.matchAll(/data-so-do-kien-truc="([^"]+)"/g)) if (!soDoDaDuyet.has(m[1])) loi.push(`${u}: có sơ đồ kiến trúc của ${m[1]} chưa duyệt`)
  }
  if (!soTrang) loi.push(`không có trang dựng sẵn trong ${THU_MUC_BAN_DUNG}`)
  ghiChu.push(`${choDuyet.length} hình + ${tenChoDuyet.length - choDuyet.length} biểu tượng chờ duyệt; ${nguon.length} file nguồn, ${soTrang} trang dựng sẵn (trừ /noi-bo) không dùng; tám hình p2 đã duyệt nằm trong app/assets/hinh/`)
  return ketQua(loi, ghiChu)
}

// ===== 3. Bảng duyệt hình: Đợt 3 =====
const MUC_DOT_3 = ['dau-trang-giai-phap', 'dau-trang-san-pham', 'dau-trang-kien-thuc', 'luc-giac', 'ke-chuyen', 'so-do-kien-truc', 'ghi-nhan']
const MUC_CO_HINH = ['dau-trang-giai-phap', 'dau-trang-san-pham', 'luc-giac', 'ke-chuyen', 'so-do-kien-truc']
const DEM_RAF = '(() => { window.__soRaf = 0; const g = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.__soRaf++; return g(f) } })()'

export async function kiemDot3DuyetHinh(trinhDuyet, { cheDo = 'ban-thu', gocUrl = GOC_URL } = {}) {
  const loi = []
  const ghiChu = []
  const U = '/noi-bo/duyet-hinh'
  if (cheDo === 'chay-that') {
    const r = await fetch(gocUrl + U)
    if (r.status !== 404) loi.push(`bản chạy thật: ${U} trả ${r.status} (mong đợi 404)`)
    return ketQua(loi, [`bản chạy thật: ${U} trả ${r.status}`])
  }
  // (a) Đủ mục, ghi chú; giảm chuyển động
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    await ctx.addInitScript(DEM_RAF)
    const trang = await ctx.newPage()
    const r = await trang.goto(gocUrl + U, { waitUntil: 'networkidle' })
    if (r?.status() !== 200) loi.push(`${U} trả ${r?.status()}`)
    const tt = await trang.evaluate(({ MUC_DOT_3, MUC_CO_HINH }) => {
      const ra = {}
      for (const m of MUC_DOT_3) {
        const el = document.querySelector(`[data-muc-dot-3="${m}"]`)
        ra[m] = el ? { dt: [...el.querySelectorAll('dt')].map((d) => d.textContent.trim()), duyetRong: [...el.querySelectorAll('dt')].some((d) => d.textContent.trim() === 'Duyệt' && !d.nextElementSibling?.textContent.trim()) } : null
      }
      return {
        muc: ra,
        coHinh: MUC_CO_HINH,
        dot3: !!document.querySelector('[data-duyet-dot-3]'),
        lucGiac: document.querySelectorAll('[data-bieu-tuong-hang-muc]').length,
        soDo: document.querySelectorAll('[data-so-do-duyet] [data-so-do-kien-truc]').length,
        keChuyen: document.querySelectorAll('[data-so-do-ke-chuyen]').length,
        hinh: [...document.querySelectorAll('[data-hinh]')].map((h) => h.getAttribute('data-hinh')),
      }
    }, { MUC_DOT_3, MUC_CO_HINH })
    if (!tt.dot3) loi.push('không có khối Đợt 3 ([data-duyet-dot-3])')
    for (const m of MUC_DOT_3) {
      const x = tt.muc[m]
      if (!x) { loi.push(`Đợt 3 thiếu mục ${m}`); continue }
      const can = MUC_CO_HINH.includes(m) ? ['Vật thể', 'Chuyển động', 'Giải thích điều gì', 'Duyệt'] : ['Duyệt']
      for (const c of can) if (!x.dt.includes(c)) loi.push(`Đợt 3, mục ${m}: thiếu dòng "${c}"`)
      if (!x.duyetRong) loi.push(`Đợt 3, mục ${m}: ô Duyệt không để trống`)
    }
    if (tt.lucGiac !== 17) loi.push(`lưới lục giác có ${tt.lucGiac} biểu tượng (mong đợi 17)`)
    if (tt.soDo !== 4) loi.push(`có ${tt.soDo} sơ đồ kiến trúc (mong đợi 4)`)
    if (tt.keChuyen !== 1) loi.push(`có ${tt.keChuyen} sơ đồ kể chuyện (mong đợi 1)`)
    for (const h of ['dau-trang-giai-phap.svg', 'p2-dau-trang-giai-phap.svg', 'p2-dau-trang-san-pham.svg']) if (!tt.hinh.includes(h)) loi.push(`Đợt 3 không bày hình ${h}`)
    // giảm chuyển động: cuộn qua cả trang
    const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < cao; y += 700) { await trang.evaluate((y) => window.scrollTo(0, y), y); await trang.waitForTimeout(60) }
    await trang.waitForTimeout(300)
    const raf0 = await trang.evaluate(() => window.__soRaf)
    await trang.waitForTimeout(800)
    const gm = await trang.evaluate(() => {
      const kc = document.querySelector('[data-so-do-ke-chuyen]')
      return {
        raf: window.__soRaf,
        chay: document.getAnimations().filter((a) => a.playState === 'running').length,
        netAn: [...document.querySelectorAll('[data-luc-giac] .net')].filter((n) => parseFloat(getComputedStyle(n).strokeDashoffset) > 0.01 || getComputedStyle(n).strokeDasharray !== 'none').length,
        choVe: document.querySelectorAll('[data-luc-giac][data-cho-ve]').length,
        keChuyenTinh: kc?.hasAttribute('data-tinh'),
        keChuyenDinh: kc ? getComputedStyle(kc.querySelector('.dinh')).position : '',
        keChuyenGoi: kc?.querySelectorAll('.goi').length,
        keChuyenSo: kc ? getComputedStyle(kc.querySelector('.so-man-hinh')).opacity : '',
      }
    })
    if (gm.chay) loi.push(`giảm chuyển động: ${gm.chay} hoạt ảnh đang chạy trên Bảng duyệt hình`)
    if (gm.raf - raf0 > 2) loi.push(`giảm chuyển động: requestAnimationFrame vẫn chạy (${gm.raf - raf0} lần trong 0,8 s)`)
    if (gm.netAn || gm.choVe) loi.push(`giảm chuyển động: ${gm.netAn} nét lục giác chưa hiện đủ, ${gm.choVe} biểu tượng còn chờ vẽ`)
    if (!gm.keChuyenTinh || gm.keChuyenDinh !== 'static' || gm.keChuyenGoi || gm.keChuyenSo !== '1') loi.push(`giảm chuyển động: sơ đồ kể chuyện không ở khung đứng yên (data-tinh ${gm.keChuyenTinh}, position ${gm.keChuyenDinh}, gói ${gm.keChuyenGoi}, số hiện ${gm.keChuyenSo})`)
    ghiChu.push(`Đợt 3 đủ ${MUC_DOT_3.length} mục có ghi chú và ô Duyệt trống, ${tt.lucGiac} lục giác, ${tt.soDo} sơ đồ kiến trúc, ${tt.keChuyen} sơ đồ kể chuyện`)
    ghiChu.push(`giảm chuyển động: ${gm.chay} hoạt ảnh chạy, ${gm.raf - raf0} rAF/0,8 s, nét lục giác đủ, sơ đồ kể chuyện đứng yên (số đã hiện)`)
    await ctx.close()
  }
  // (b) Bình thường
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    await trang.goto(gocUrl + U, { waitUntil: 'networkidle' })
    // Lục giác: vẽ một lần khi cuộn tới, không lặp
    await trang.locator('[data-luoi-luc-giac]').scrollIntoViewIfNeeded()
    await trang.waitForTimeout(2200)
    const lg = await trang.evaluate(() => ({
      ve: document.querySelectorAll('[data-luoi-luc-giac] [data-luc-giac][data-ve]').length,
      tong: document.querySelectorAll('[data-luoi-luc-giac] [data-luc-giac]').length,
      lap: document.getAnimations().filter((a) => a.effect?.target?.closest?.('[data-luc-giac]') && a.effect.getComputedTiming().iterations === Infinity).length,
      chay: document.getAnimations().filter((a) => a.effect?.target?.closest?.('[data-luoi-luc-giac]') && a.playState === 'running').length,
    }))
    if (!lg.ve) loi.push('lục giác: cuộn tới mà không biểu tượng nào vẽ nét')
    if (lg.lap) loi.push(`lục giác: ${lg.lap} hoạt ảnh lặp vô hạn (phải vẽ một lần)`)
    if (lg.chay) loi.push(`lục giác: ${lg.chay} hoạt ảnh còn chạy 2,2 s sau khi vẽ`)
    ghiChu.push(`lục giác: ${lg.ve}/${lg.tong} đã vẽ nét khi cuộn tới, 0 hoạt ảnh lặp`)
    // Sơ đồ kể chuyện: gói dữ liệu đi theo vị trí cuộn
    const vi = await trang.evaluate(() => { const kc = document.querySelector('[data-so-do-ke-chuyen]'); return kc.getBoundingClientRect().top + window.scrollY })
    const caoKc = await trang.evaluate(() => document.querySelector('[data-so-do-ke-chuyen]').offsetHeight)
    const goiX = async (y) => {
      await trang.evaluate((y) => window.scrollTo(0, y), y)
      await trang.waitForTimeout(250)
      return trang.evaluate(() => {
        const g = document.querySelector('[data-so-do-ke-chuyen] .goi')
        const m = g?.getAttribute('transform')?.match(/translate\(([\d.]+)/)
        return { x: m ? Number(m[1]) : null, buoc: document.querySelector('[data-so-do-ke-chuyen] li[aria-current="step"] .so')?.textContent }
      })
    }
    const dau = await goiX(vi - 300)
    const giua = await goiX(vi + caoKc * 0.4)
    const cuoi = await goiX(vi + caoKc - 300)
    const lai = await goiX(vi + caoKc * 0.4)
    if (!(dau.x != null && giua.x != null && cuoi.x != null && dau.x < giua.x && giua.x < cuoi.x)) loi.push(`sơ đồ kể chuyện: gói không đi theo vị trí cuộn (x ${dau.x} → ${giua.x} → ${cuoi.x})`)
    if (lai.x !== giua.x) loi.push(`sơ đồ kể chuyện: cuộn ngược không về đúng vị trí (${giua.x} ≠ ${lai.x})`)
    if (dau.buoc !== '01' || cuoi.buoc !== '04') loi.push(`sơ đồ kể chuyện: bước đang kể ${dau.buoc} → ${cuoi.buoc} (mong đợi 01 → 04)`)
    const hoatAnhKc = await trang.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.effect?.target?.closest?.('[data-so-do-ke-chuyen]') && a.playState === 'running').length)
    if (hoatAnhKc) loi.push(`sơ đồ kể chuyện: ${hoatAnhKc} hoạt ảnh CSS tự chạy (chuyển động sẵn có của sơ đồ phải tắt; chỉ còn gói theo cuộn)`)
    ghiChu.push(`sơ đồ kể chuyện: gói x ${dau.x} → ${giua.x} → ${cuoi.x} theo cuộn, bước ${dau.buoc} → ${giua.buoc} → ${cuoi.buoc}; cuộn ngược về ${lai.x}; ${hoatAnhKc} hoạt ảnh tự chạy`)
    // Sơ đồ kiến trúc: chạy khi thấy, dừng khi ra khỏi màn hình
    const sd = trang.locator('[data-so-do-duyet] [data-so-do-kien-truc]').first()
    await sd.scrollIntoViewIfNeeded()
    await trang.waitForTimeout(300)
    const trangThai = () => trang.evaluate(() => { const el = document.querySelector('[data-so-do-duyet] [data-so-do-kien-truc]'); return document.getAnimations().filter((a) => el.contains(a.effect?.target)).map((a) => a.playState) })
    const vao = await trangThai()
    await trang.evaluate(() => window.scrollTo(0, 0))
    await trang.waitForTimeout(300)
    const ra = await trangThai()
    if (!vao.includes('running')) loi.push('sơ đồ kiến trúc: vào màn hình mà gói dữ liệu không chạy')
    if (ra.includes('running')) loi.push('sơ đồ kiến trúc: ra khỏi màn hình mà gói dữ liệu vẫn chạy')
    ghiChu.push(`sơ đồ kiến trúc: ${vao.filter((x) => x === 'running').length} hoạt ảnh chạy khi thấy (một gói), ${ra.filter((x) => x === 'running').length} khi ra khỏi màn hình`)
    await ctx.close()
  }
  return ketQua(loi, ghiChu)
}

// ===== 4. Vòng sửa 1: mọi hình có hoạt ảnh dừng khi ra khỏi màn hình =====
// Trang chủ, trang Giải pháp và Bảng duyệt hình (bản thử): cuộn từng đoạn qua cả trang; ở mỗi vị trí, đếm hoạt ảnh lặp vô hạn đang
// chạy mà vùng chứa nó nằm hẳn ngoài khung nhìn — phải bằng 0. Vùng chứa là vùng có cơ chế dừng gần nhất ([data-co-dung], đặt bởi
// useDungKhiAn; dừng theo cả vùng, ví dụ cả đầu trang), không có thì chính phần tử. Cuối cùng đo luồng chính (CPU chậm 4 lần) khi
// đứng ở một mục tĩnh của Bảng duyệt hình: ghi lại, ngưỡng 30%.
export async function kiemDungNgoaiManHinh(trinhDuyet, { cheDo = 'ban-thu', gocUrl = GOC_URL } = {}) {
  const loi = []
  const ghiChu = []
  const trangKiem = ['/', '/giai-phap', ...(cheDo === 'chay-that' ? [] : ['/noi-bo/duyet-hinh'])]
  for (const be of [1440, 390]) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 } })
    const trang = await ctx.newPage()
    for (const u of trangKiem) {
      await trang.goto(gocUrl + u, { waitUntil: 'networkidle' })
      const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
      const sai = new Map()
      let soViTri = 0
      for (let y = 0; y < cao; y += 450) {
        await trang.evaluate((y) => window.scrollTo(0, y), y)
        await trang.waitForTimeout(400)
        soViTri++
        const ds = await trang.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity).flatMap((a) => {
          const t = a.effect?.target
          const vung = t?.closest?.('[data-co-dung]') ?? t
          const r = vung?.getBoundingClientRect?.()
          if (!r || (!r.width && !r.height)) return []
          const ngoai = r.bottom < 0 || r.top > window.innerHeight
          return ngoai ? [t.closest('[data-hinh]')?.getAttribute('data-hinh') || t.closest('[data-so-do-kien-truc]')?.getAttribute('data-so-do-kien-truc') || a.animationName || t.tagName] : []
        }))
        for (const n of ds) sai.set(n, (sai.get(n) || 0) + 1)
      }
      if (sai.size) loi.push(`${u} (${be}px): hoạt ảnh vẫn chạy khi ra khỏi màn hình: ${[...sai].map(([k, v]) => `${k} ×${v}`).join(', ')}`)
      ghiChu.push(`${u} (${be}px): ${soViTri} vị trí cuộn, ${[...sai.values()].reduce((t, v) => t + v, 0)} lượt hoạt ảnh chạy ngoài màn hình`)
    }
    await ctx.close()
  }
  if (cheDo !== 'chay-that') {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    await trang.goto(gocUrl + '/noi-bo/duyet-hinh', { waitUntil: 'networkidle' })
    const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < cao; y += 700) { await trang.evaluate((y) => window.scrollTo(0, y), y); await trang.waitForTimeout(60) }
    await trang.locator('[data-muc-dot-3="dau-trang-kien-thuc"]').scrollIntoViewIfNeeded()
    await trang.waitForTimeout(800)
    const cdp = await ctx.newCDPSession(trang)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    const doc = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
    const a = await doc()
    await trang.waitForTimeout(4000)
    const b = await doc()
    const ban = (b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp)
    if (ban > 0.3) loi.push(`Bảng duyệt hình đứng ở mục tĩnh, CPU chậm 4 lần: luồng chính bận ${(ban * 100).toFixed(0)}% (> 30%)`)
    ghiChu.push(`Bảng duyệt hình đứng ở mục tĩnh (3.3), CPU chậm 4 lần: luồng chính bận ${(ban * 100).toFixed(0)}%`)
    await ctx.close()
  }
  return ketQua(loi, ghiChu)
}
