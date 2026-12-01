// Bộ sưu tập Nuxt Content (DAC-TA mục 5). Mô hình viết ở mo-hinh-noi-dung.mjs để bộ kiểm dùng chung.
import { defineCollection, defineContentConfig } from '@nuxt/content'
import { BO_SUU_TAP } from './mo-hinh-noi-dung.mjs'
import { tepKhongNapChayThat } from './chi-muc-noi-dung.mjs'
import { cheDoTuBien } from './trang-thai.mjs'

// Phase 2, bước 7 (bản quyết định mục 6; phiếu bước 2 "sql_dump lộ nháp"): khi dựng chạy thật (DTS_CHE_DO=chay-that), file nội dung
// chưa duyệt ở cả hai ngôn ngữ và dữ liệu mẫu KHÔNG được nạp vào cơ sở dữ liệu Nuxt Content. Nội dung nháp vì vậy không có trong HTML,
// _payload.json lẫn bản sao cơ sở dữ liệu gửi cho trình duyệt (__nuxt_content/<bộ>/sql_dump.txt) — chắc hơn lọc từng nơi dùng.
// Bản thử nạp tất cả.
const BO_CHAY_THAT = cheDoTuBien(process.env.DTS_CHE_DO) === 'chay-that' ? tepKhongNapChayThat() : []

const collections = Object.fromEntries(
  Object.entries(BO_SUU_TAP).map(([ten, bst]) => {
    const boQua = [...('exclude' in bst ? bst.exclude : []), ...BO_CHAY_THAT]
    return [
      ten,
      defineCollection({
        type: bst.type as 'data' | 'page',
        source: { include: bst.include, ...(boQua.length ? { exclude: boQua } : {}) },
        schema: bst.schema,
      }),
    ]
  }),
)

export default defineContentConfig({ collections })
