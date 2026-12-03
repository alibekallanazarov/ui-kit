import type { HeadingSize } from './Heading.types.ts'

// Стили Heading 1–6 из макета: размер и межстрочный интервал — шкала Tailwind (text-4xl — 36px/40px и т. д.).
// Начертание у всех Semi Bold, оно задаётся общим классом.
export const sizes: Record<HeadingSize, string> = {
  1: 'tw:text-4xl',
  2: 'tw:text-3xl',
  3: 'tw:text-2xl',
  4: 'tw:text-xl',
  5: 'tw:text-lg',
  6: 'tw:text-base',
}
