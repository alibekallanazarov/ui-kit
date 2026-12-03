import type { LinkSize } from './Link.types.ts'

// Стили Link base и Link sm из макета: Medium 16px/24px и 14px/20px. Иконка у base — 12px, 0,75 размера текста; у sm —
// 10px, как в макете (0,75 текста было бы 10,5px).
export const sizes: Record<LinkSize, string> = {
  base: 'tw:text-base/6 tw:[&>svg]:size-3',
  sm: 'tw:text-sm/5 tw:[&>svg]:size-2.5',
}
