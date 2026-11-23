// Bộ sưu tập Nuxt Content (DAC-TA mục 5). Mô hình viết ở mo-hinh-noi-dung.mjs để bộ kiểm dùng chung.
import { defineCollection, defineContentConfig } from '@nuxt/content'
import { BO_SUU_TAP } from './mo-hinh-noi-dung.mjs'

const collections = Object.fromEntries(
  Object.entries(BO_SUU_TAP).map(([ten, bst]) => [
    ten,
    defineCollection({
      type: bst.type as 'data' | 'page',
      source: { include: bst.include, ...('exclude' in bst ? { exclude: bst.exclude } : {}) },
      schema: bst.schema,
    }),
  ]),
)

export default defineContentConfig({ collections })
