// KHUÔN SƠ ĐỒ KIẾN TRÚC ĐỘNG CHO TRANG HẠNG MỤC (Phase 2, bước 6; bản quyết định mục 14.3 điểm 3, 14.4).
// Một hàm thuần: dữ liệu sơ đồ (trường `so_do` của content/hang-muc/<ma>.md) → chuỗi SVG. Dùng chung cho mọi hạng mục:
// app/components/SoDoKienTruc.vue nhúng chuỗi này; bộ kiểm dùng để soát dữ liệu. Viết bằng JavaScript thuần, không đọc file.
//
// Dữ liệu:
//   nut:  [{ ma, nhan: { vi, en }, hinh (khóa trong bieu-tuong-luc-giac.mjs, HINH), cot, hang, suy_luan? }]
//   noi:  [{ tu, den, re? }]   re: 'doc' = đi dọc trước rồi ngang (mặc định: cùng hàng / cùng cột thì thẳng; khác cả hai thì
//                              đi ngang ra giữa hai cột, dọc tới hàng đích, rồi ngang vào nút đích)
//   duong_goi: [ma, ma, …]     đường của gói dữ liệu (các cặp liền nhau phải có trong `noi`)
// Hình: mỗi nút là một biểu tượng lục giác (cùng kiểu với biểu tượng hạng mục) trên bệ hình thoi phát sáng như sơ đồ giám sát,
// nhãn dưới nút; đường nối có mũi tên chỉ chiều dữ liệu. Chuyển động: MỘT gói dữ liệu chạy theo `duong_goi` (transform
// translate, hoạt ảnh CSS trong <style> của hình — tắt khi giảm chuyển động, dừng khi ra khỏi màn hình). Khung đứng yên:
// không có gói, mũi tên vẫn chỉ chiều.
// Hai bố cục: 'ngang' (cột theo `cot`) và 'doc' (cho màn hình hẹp): đổi cột thành hàng nếu như vậy ít cột hơn (sơ đồ dài
// theo chiều ngang thành dài theo chiều dọc); sơ đồ vốn đã ít cột (ví dụ 1.3: hai cột) thì giữ hướng, chỉ dùng ô hẹp hơn.
// `hang` được lẻ nửa ô (ví dụ 1.5: nút nằm giữa hai hàng).
import { HINH, LUC_GIAC_NGOAI, LUC_GIAC_TRONG } from './bieu-tuong-luc-giac.mjs'

const O_NGANG = { rong: 176, cao: 150, le: 24 }
const O_DOC = { rong: 168, cao: 158, le: 18 }
const R = 30 // nửa cỡ biểu tượng (60 × 60)
const DONG_CHU = 15
const so = (n) => Math.round(n * 10) / 10
const thoat = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Ngắt nhãn thành dòng (theo từ): số dòng ít nhất để mỗi dòng không quá `toiDa` ký tự, các dòng dài gần bằng nhau. */
export function ngatDong(chu, toiDa = 20) {
  const soDong = Math.ceil(String(chu).length / toiDa)
  return ngatThamLam(chu, Math.max(Math.ceil(String(chu).length / soDong) + 3, 8))
}

function ngatThamLam(chu, toiDa) {
  const dong = []
  let hien = ''
  for (const tu of String(chu).split(/\s+/)) {
    if (hien && (hien + ' ' + tu).length > toiDa) { dong.push(hien); hien = tu } else hien = hien ? `${hien} ${tu}` : tu
  }
  if (hien) dong.push(hien)
  return dong
}

/** Soát dữ liệu sơ đồ; trả danh sách lỗi (rỗng là đạt). */
export function soatSoDo(soDo) {
  const loi = []
  const ma = new Set()
  for (const n of soDo?.nut ?? []) {
    if (ma.has(n.ma)) loi.push(`nút trùng mã ${n.ma}`)
    ma.add(n.ma)
    if (!HINH[n.hinh]) loi.push(`nút ${n.ma}: không có biểu tượng "${n.hinh}"`)
  }
  const vi = new Set((soDo?.nut ?? []).map((n) => `${n.cot},${n.hang}`))
  if (vi.size !== (soDo?.nut ?? []).length) loi.push('hai nút cùng một ô')
  for (const e of soDo?.noi ?? []) for (const k of [e.tu, e.den]) if (!ma.has(k)) loi.push(`đường nối trỏ tới nút không có: ${k}`)
  const g = soDo?.duong_goi ?? []
  if (g.length < 2) loi.push('đường gói dữ liệu cần ít nhất hai nút')
  for (let i = 1; i < g.length; i++) if (!(soDo?.noi ?? []).some((e) => e.tu === g[i - 1] && e.den === g[i])) loi.push(`đường gói ${g[i - 1]} → ${g[i]} không có trong noi`)
  return loi
}

/**
 * Vẽ sơ đồ.
 * @param {{ nut: any[], noi: any[], duong_goi: string[] }} soDo
 * @param {{ ngonNgu?: 'vi' | 'en', tienTo?: string, boCuc?: 'ngang' | 'doc' }} [tuyChon]
 * @returns {{ svg: string, rong: number, cao: number }}
 */
export function veSoDoKienTruc(soDo, tuyChon = {}) {
  const ngonNgu = tuyChon.ngonNgu || 'vi'
  const tt = (tuyChon.tienTo || 'sdkt').replace(/[^a-zA-Z0-9-]/g, '')
  const hep = tuyChon.boCuc === 'doc'
  const soCotGoc = Math.max(...soDo.nut.map((n) => n.cot)) + 1
  const soHangGoc = Math.ceil(Math.max(...soDo.nut.map((n) => n.hang)) + 1)
  const doc = hep && soHangGoc < soCotGoc // đổi trục
  const O = hep ? O_DOC : O_NGANG
  const nut = soDo.nut.map((n) => ({ ...n, c: doc ? n.hang : n.cot, h: doc ? n.cot : n.hang, dong: ngatDong(n.nhan[ngonNgu] ?? n.nhan.vi, hep ? 19 : 20) }))
  const soCot = Math.ceil(Math.max(...nut.map((n) => n.c)) + 1)
  const soHang = Math.ceil(Math.max(...nut.map((n) => n.h)) + 1)
  const rong = soCot * O.rong + 2 * O.le
  const cao = soHang * O.cao + 2 * O.le - 8
  const tam = (n) => ({ x: O.le + n.c * O.rong + O.rong / 2, y: O.le + n.h * O.cao + 44 })
  const theoMa = Object.fromEntries(nut.map((n) => [n.ma, n]))
  // Điểm neo: trái/phải ở mép biểu tượng; trên ở đỉnh biểu tượng; dưới ở dưới dòng nhãn cuối (đường đi dọc không cắt chữ)
  const neo = (n, phia) => {
    const { x, y } = tam(n)
    if (phia === 'trai') return [x - R - 4, y]
    if (phia === 'phai') return [x + R + 4, y]
    if (phia === 'tren') return [x, y - R - 4]
    return [x, y + R + 26 + (n.dong.length - 1) * DONG_CHU + 9]
  }

  /** Đường gấp khúc của một đường nối, đã cắt hai đầu ở mép nút. Bố cục dọc là bố cục ngang đổi trục: "dọc trước" thành "ngang trước". */
  const duongNoi = (e) => {
    const a = theoMa[e.tu]
    const b = theoMa[e.den]
    const A = tam(a)
    const B = tam(b)
    const reDoc = e.re === 'doc'
    if (a.h === b.h) return a.c < b.c ? [neo(a, 'phai'), neo(b, 'trai')] : [neo(a, 'trai'), neo(b, 'phai')]
    if (a.c === b.c) return a.h < b.h ? [neo(a, 'duoi'), neo(b, 'tren')] : [neo(a, 'tren'), neo(b, 'duoi')]
    if (!doc && reDoc) {
      // dọc trước: ra từ dưới/trên nút nguồn, rẽ ngang vào cạnh nút đích
      const p = a.h < b.h ? neo(a, 'duoi') : neo(a, 'tren')
      const q = a.c < b.c ? neo(b, 'trai') : neo(b, 'phai')
      return [p, [p[0], B.y], q]
    }
    if (doc && reDoc) {
      // (bố cục dọc) ngang trước: ra từ cạnh nút nguồn, rẽ dọc vào trên/dưới nút đích
      const p = a.c < b.c ? neo(a, 'phai') : neo(a, 'trai')
      const q = a.h < b.h ? neo(b, 'tren') : neo(b, 'duoi')
      return [p, [q[0], A.y], q]
    }
    if (doc) {
      // (bố cục dọc) dọc ra khe ngay trước hàng đích, ngang tới cột đích, dọc vào nút đích
      const p = a.h < b.h ? neo(a, 'duoi') : neo(a, 'tren')
      const q = a.h < b.h ? neo(b, 'tren') : neo(b, 'duoi')
      const ym = so(a.h < b.h ? q[1] - 12 : q[1] + 12)
      return [p, [p[0], ym], [q[0], ym], q]
    }
    // ngang ra khe ngay trước cột đích, dọc tới hàng đích, ngang vào nút đích
    const p = a.c < b.c ? neo(a, 'phai') : neo(a, 'trai')
    const q = a.c < b.c ? neo(b, 'trai') : neo(b, 'phai')
    const xm = so(B.x + (a.c < b.c ? -O.rong / 2 : O.rong / 2))
    return [p, [xm, A.y], [xm, B.y], q]
  }

  const muiTen = (ds) => {
    const [x2, y2] = ds[ds.length - 1]
    const [x1, y1] = ds[ds.length - 2]
    const d = Math.hypot(x2 - x1, y2 - y1) || 1
    const ux = (x2 - x1) / d
    const uy = (y2 - y1) / d
    const p = (k, l) => `${so(x2 - ux * k - uy * l)},${so(y2 - uy * k + ux * l)}`
    return `<polygon points="${so(x2)},${so(y2)} ${p(10, 5.5)} ${p(10, -5.5)}" fill="#6EE7A8"/>`
  }

  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rong} ${cao}" font-family="'Be Vietnam Pro',Inter,system-ui,sans-serif" aria-hidden="true">`
  const css = []
  let defs = `<linearGradient id="${tt}--vien" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#35C2F0"/><stop offset=".5" stop-color="#2DD4BF"/><stop offset="1" stop-color="#6EE7A8"/></linearGradient>`
    + `<linearGradient id="${tt}--be" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2450C4"/><stop offset="1" stop-color="#12307E"/></linearGradient>`
    + `<radialGradient id="${tt}--quang"><stop offset="0" stop-color="#35C2F0" stop-opacity=".4"/><stop offset="1" stop-color="#35C2F0" stop-opacity="0"/></radialGradient>`
    + `<filter id="${tt}--mo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>`

  // Đường nối (vẽ trước, dưới nút)
  const duong = {}
  for (const e of soDo.noi) {
    const ds = duongNoi(e)
    duong[`${e.tu}>${e.den}`] = ds
    const d = ds.map((p, i) => `${i ? 'L' : 'M'}${so(p[0])} ${so(p[1])}`).join('')
    s += `<path d="${d}" fill="none" stroke="#2DD4BF" stroke-opacity=".75" stroke-width="2" stroke-linejoin="round" stroke-dasharray="2 6" stroke-linecap="round"/>`
    s += muiTen(ds)
  }

  // Nút: quầng, bệ hình thoi, lục giác, nhãn
  for (const n of nut) {
    const { x, y } = tam(n)
    s += `<ellipse cx="${x}" cy="${y + 20}" rx="62" ry="26" fill="url(#${tt}--quang)"/>`
    s += `<polygon points="${x},${y + 4} ${x + 44},${y + 24} ${x},${y + 44} ${x - 44},${y + 24}" fill="url(#${tt}--be)" stroke="#35C2F0" stroke-width="1.2" opacity=".9"/>`
    const k = (2 * R) / 56
    s += `<g transform="translate(${so(x - R)} ${so(y - R - 4)}) scale(${so(k * 100) / 100})">`
      + `<polygon points="${LUC_GIAC_NGOAI}" fill="#0B1B3F"/><polygon points="${LUC_GIAC_NGOAI}" fill="none" stroke="url(#${tt}--vien)" stroke-width="2"/>`
      + `<polygon points="${LUC_GIAC_TRONG}" fill="none" stroke="#fff" stroke-opacity=".14"/>`
      + `<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${HINH[n.hinh].net}</g></g>`
    n.dong.forEach((dong, i) => {
      s += `<text x="${x}" y="${y + R + 26 + i * DONG_CHU}" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="${i === 0 ? 600 : 500}" lang="${ngonNgu}">${thoat(dong)}</text>`
    })
  }

  // Gói dữ liệu: một chấm sáng chạy theo duong_goi với tốc độ đều, mờ dần ở hai đầu. Qua một nút thì "vào" ở cạnh này và
  // "ra" ở cạnh kia ngay lập tức (hai khung cùng mốc thời gian), không chạy chéo qua nhãn.
  const diem = [] // [x, y, nhay]
  const g = soDo.duong_goi
  for (let i = 1; i < g.length; i++) {
    duong[`${g[i - 1]}>${g[i]}`].forEach((p, j) => diem.push([p[0], p[1], i > 1 && j === 0]))
  }
  let tong = 0
  const doDai = [0]
  for (let i = 1; i < diem.length; i++) { if (!diem[i][2]) tong += Math.hypot(diem[i][0] - diem[i - 1][0], diem[i][1] - diem[i - 1][1]); doDai.push(tong) }
  const giay = so(Math.max(3.2, tong / 130))
  const lop = `${tt}-goi`
  const khung = diem.map((p, i) => {
    const pt = so((doDai[i] / tong) * 92) + (p[2] ? 0.01 : 0)
    return `${so(pt * 100) / 100}%{transform:translate(${so(p[0])}px,${so(p[1])}px)${i === 0 ? ';opacity:0' : ''}}`
  }).join('')
  css.push(`.${lop}{animation:${lop} ${giay}s linear infinite;opacity:0}`)
  css.push(`@keyframes ${lop}{${khung}4%{opacity:1}88%{opacity:1}92%,100%{opacity:0;transform:translate(${so(diem[diem.length - 1][0])}px,${so(diem[diem.length - 1][1])}px)}}`)
  s += `<g class="${lop}"><circle r="9" fill="#6EE7A8" opacity=".45" filter="url(#${tt}--mo)"/><circle r="4.6" fill="#E4FFF8"/></g>`

  s = s.replace(/^(<svg[^>]*>)/, `$1<defs><style>/* Sinh bởi so-do-kien-truc.mjs */\n${css.join('\n')}\n</style>${defs}</defs>`)
  return { svg: `${s}</svg>`, rong, cao }
}
