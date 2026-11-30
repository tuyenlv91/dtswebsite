// Các mục kiểm của lượt nâng cấp 1 (bao-cao/nang-cap-1.md).
import { GOC_URL, MOI_TRANG } from './cau-hinh.mjs'
import { chaySongSong } from './kiem-buoc-6.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })

// Mục 1: console trình duyệt sạch trên cả 28 trang của bản tĩnh. Bất kỳ dòng console nào (log, info, debug, warning,
// error…) hay lỗi script chưa bắt (pageerror) đều làm trượt. Lý do: bản dựng từng lọt ~300 dòng
// "[nuxt-app] link:prefetch …" mỗi trang vì nuxt.options.debug bị bật ngầm (nuxt.config.ts đặt debug: false).
// Mỗi trang: mở, chờ mạng rảnh, cuộn tới cuối (để liên kết ở chân trang vào màn hình, kích hoạt prefetch và
// chuyển động khi cuộn), cuộn về đầu, chờ thêm.
export async function kiemConsoleSach(trinhDuyet) {
  const loi = []
  let soDong = 0
  await chaySongSong(MOI_TRANG, 4, async (u) => {
    const ngu = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ngu.newPage()
    const dong = []
    // Phase 2 (bước 2): bỏ dòng console của khung nhúng bên thứ ba (bản đồ Google trên trang Liên hệ ghi "debug: Search endpoint
    // requested!" từ maps.gstatic.com) — không phải mã của website; dòng từ trang của website vẫn làm trượt như cũ.
    trang.on('console', (m) => { if (/^https:\/\/([a-z0-9-]+\.)*(google|gstatic)\.com\//.test(m.location()?.url || '')) return; dong.push(`${m.type()}: ${m.text().slice(0, 200)}`) })
    trang.on('pageerror', (e) => dong.push(`pageerror: ${String(e?.message || e).slice(0, 200)}`))
    try {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      await trang.evaluate(async () => {
        const buoc = Math.max(200, Math.floor(innerHeight * 0.8))
        for (let y = 0; y < document.documentElement.scrollHeight; y += buoc) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
        scrollTo(0, document.documentElement.scrollHeight)
      })
      await trang.waitForTimeout(800)
      await trang.evaluate(() => scrollTo(0, 0))
      await trang.waitForLoadState('networkidle')
      await trang.waitForTimeout(400)
    } catch (e) {
      dong.push(`không mở được trang: ${e?.message || e}`)
    }
    await ngu.close()
    soDong += dong.length
    if (dong.length) loi.push(`${u}: ${dong.length} dòng console — ${dong.slice(0, 3).join(' | ')}${dong.length > 3 ? ' | …' : ''}`)
  })
  return ketQua(loi, [`${MOI_TRANG.length} trang (Chrome 1440px, cuộn hết trang): ${soDong} dòng console / lỗi script`])
}

// Mục 4: biểu mẫu liên hệ — giới hạn tần suất và danh sách phiếu đã dùng lưu ra đĩa (NUXT_LIEN_HE_TEP_LUU, SQLite), còn
// nguyên sau khi máy chủ khởi động lại; phiếu không bị tiêu khi thư chưa gửi được (502 loi-gui, 503 chua-cau-hinh).
// Dùng NUXT_LIEN_HE_TIN_PROXY để mỗi bước giả một IP riêng qua X-Forwarded-For (giới hạn đếm theo IP).
// Khóa ký cố định (NUXT_LIEN_HE_BI_MAT) để phiếu còn hiệu lực qua các lần khởi động, như cấu hình đưa lên thật (TRIEN-KHAI.md).
export async function kiemLuuTrangThaiBieuMau() {
  const { coBanMayChu, BAN_MAY_CHU_THIEU, chayMayChu, moSmtpGia, guiThang, layPhieu, DU_LIEU_DUNG, SMTP_GIA, tepLuuMoi } = await import('./kiem-buoc-5.mjs')
  if (!coBanMayChu()) return BAN_MAY_CHU_THIEU
  const fs = await import('node:fs')
  const loi = []
  const cho = (ms) => new Promise((r) => setTimeout(r, ms))
  const tep = tepLuuMoi()
  const tepKhac = tepLuuMoi()
  const chung = { NUXT_LIEN_HE_BI_MAT: 'kiem-nang-cap-1-khoa-thu-khong-phai-khoa-that', NUXT_LIEN_HE_TIN_PROXY: 'true', NUXT_LIEN_HE_GIOI_HAN_SO_LAN: '2', NUXT_LIEN_HE_GIOI_HAN_PHUT: '10' }
  const smtpCauHinh = { NUXT_LIEN_HE_SMTP_HOST: '127.0.0.1', NUXT_LIEN_HE_SMTP_PORT: String(SMTP_GIA.cong), NUXT_LIEN_HE_GUI_TU: SMTP_GIA.tu, NUXT_LIEN_HE_GUI_DEN: SMTP_GIA.den }
  const ip = (n) => ({ 'x-forwarded-for': `198.51.100.${n}` })
  const xem = (r) => `${r.ma} ${JSON.stringify(r.d)?.slice(0, 120)}`
  const smtp = await moSmtpGia(SMTP_GIA.cong)
  let P, Q
  try {
    // A. SMTP cấu hình tới cổng đóng → 502. Phiếu P gửi hai lần đều 502 (không thành het-han); lần 3 cùng IP → 429.
    let mc = await chayMayChu(4210, { ...chung, ...smtpCauHinh, NUXT_LIEN_HE_SMTP_PORT: '2599', NUXT_LIEN_HE_TEP_LUU: tep })
    try {
      P = await layPhieu(mc.url)
      await cho(3300)
      const r1 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: P }, ip(1))
      const r2 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: P }, ip(1))
      if (r1.ma !== 502 || r1.d?.ma !== 'loi-gui') loi.push(`A, gửi lần 1 khi SMTP không trả lời: ${xem(r1)} (mong đợi 502 loi-gui)`)
      if (r2.ma !== 502 || r2.d?.ma !== 'loi-gui') loi.push(`A, gửi lại cùng phiếu sau lỗi gửi thư: ${xem(r2)} (mong đợi 502 loi-gui: phiếu không bị tiêu khi thư chưa gửi được)`)
      const r3 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: P }, ip(1))
      if (r3.ma !== 429) loi.push(`A, lần 3 cùng IP (giới hạn 2): ${xem(r3)} (mong đợi 429)`)
    } finally { mc.dung() }
    await cho(500)
    if (!fs.existsSync(tep)) loi.push(`không thấy file trạng thái ${tep} sau khi máy chủ nhận yêu cầu`)

    // D. File KHÁC (mới), chưa cấu hình gửi thư: cùng IP 1 không bị chặn (trạng thái nằm trong file, không ở nơi khác);
    //    phiếu Q gửi hai lần đều 503 chua-cau-hinh (không thành het-han).
    mc = await chayMayChu(4211, { ...chung, NUXT_LIEN_HE_TEP_LUU: tepKhac })
    try {
      Q = await layPhieu(mc.url)
      await cho(3300)
      const r1 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: Q }, ip(1))
      const r2 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: Q }, ip(1))
      if (r1.ma !== 503 || r1.d?.ma !== 'chua-cau-hinh') loi.push(`D (file mới), IP 1: ${xem(r1)} (mong đợi 503 chua-cau-hinh, không 429: file mới chưa có giới hạn nào)`)
      if (r2.ma !== 503 || r2.d?.ma !== 'chua-cau-hinh') loi.push(`D, gửi lại cùng phiếu khi chưa cấu hình: ${xem(r2)} (mong đợi 503 chua-cau-hinh: phiếu không bị tiêu)`)
    } finally { mc.dung() }

    // B. Khởi động lại với file của A, SMTP giả: IP 1 vẫn bị 429 (giới hạn còn sau khởi động lại);
    //    IP 2 gửi phiếu P (A trả lại sau lỗi) → 200, đúng 1 thư.
    mc = await chayMayChu(4212, { ...chung, ...smtpCauHinh, NUXT_LIEN_HE_TEP_LUU: tep })
    try {
      const r1 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: P }, ip(1))
      if (r1.ma !== 429 || r1.d?.ma !== 'qua-nhieu') loi.push(`B (khởi động lại, cùng file), IP 1: ${xem(r1)} (mong đợi 429 qua-nhieu: giới hạn tần suất phải còn sau khởi động lại)`)
      const truoc = smtp.thu.length
      const r2 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: P }, ip(2))
      await cho(300)
      if (r2.ma !== 200 || !r2.d?.ok || smtp.thu.length !== truoc + 1) loi.push(`B, IP 2 gửi phiếu P (đã gửi lỗi ở A): ${xem(r2)}, ${smtp.thu.length - truoc} thư (mong đợi 200 ok, 1 thư)`)
    } finally { mc.dung() }

    // C. Khởi động lại lần nữa, cùng file: phiếu P (đã gửi được ở B) → het-han, không thư; phiếu Q (chỉ gặp 503 ở D) → 200.
    mc = await chayMayChu(4213, { ...chung, ...smtpCauHinh, NUXT_LIEN_HE_TEP_LUU: tep })
    try {
      const truoc = smtp.thu.length
      const r1 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: P }, ip(3))
      await cho(300)
      if (r1.ma !== 400 || r1.d?.ma !== 'het-han' || smtp.thu.length !== truoc) loi.push(`C (khởi động lại), dùng lại phiếu P đã gửi được ở B: ${xem(r1)}, ${smtp.thu.length - truoc} thư (mong đợi 400 het-han, 0 thư: danh sách phiếu đã dùng phải còn sau khởi động lại)`)
      const r2 = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: Q }, ip(4))
      await cho(300)
      if (r2.ma !== 200 || !r2.d?.ok || smtp.thu.length !== truoc + 1) loi.push(`C, phiếu Q (chỉ gặp 503 ở D): ${xem(r2)}, ${smtp.thu.length - truoc} thư (mong đợi 200 ok, 1 thư)`)
      if (/LỖI LƯU TRẠNG THÁI/.test(mc.ra())) loi.push(`C: nhật ký có lỗi lưu trạng thái: ${mc.ra().split('\n').filter((d) => /LỖI LƯU/.test(d)).slice(0, 2).join(' | ')}`)
    } finally { mc.dung() }
  } finally {
    await smtp.dong()
    await cho(300)
    for (const f of [tep, tepKhac]) for (const d of ['', '-wal', '-shm']) { try { fs.rmSync(f + d, { force: true }) } catch { /* Windows còn giữ file */ } }
  }
  return ketQua(loi, ['bản máy chủ, NUXT_LIEN_HE_TEP_LUU (SQLite) + khóa ký cố định, giới hạn 2 lần/10 phút, IP giả qua X-Forwarded-For: SMTP không trả lời → 502 hai lần cùng phiếu (không het-han), lần 3 → 429; khởi động lại cùng file → IP đó vẫn 429, phiếu đó gửi được (1 thư); khởi động lại lần nữa → phiếu đã gửi được bị het-han (0 thư); file khác → không bị chặn, chưa cấu hình → 503 hai lần cùng phiếu, sau đó phiếu đó gửi được'])
}
