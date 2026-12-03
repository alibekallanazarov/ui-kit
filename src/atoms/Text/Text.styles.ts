import type { TextSize, TextWeight } from './Text.types.ts'

// Стили Body из макета: размер шкалы Tailwind с межстрочным интервалом макета (text-base/7 — 16px/28px).
export const sizes: Record<TextSize, string> = {
  base: 'tw:text-base/7',
  sm: 'tw:text-sm/6',
  xs: 'tw:text-xs/5',
}

// Начертание задано явно и для Regular: стиль не наследует его от родителя (например, от strong).
export const weights: Record<TextWeight, string> = {
  medium: 'tw:font-medium',
  normal: 'tw:font-normal',
}
