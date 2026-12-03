import type { ChipColor, ChipSize, ChipVariant } from './Chip.types.ts'

// Размеры из макета: отступы, радиус, текст и иконка. Высота (28, 24 и 20px) складывается из межстрочного интервала
// 20px и отступов по вертикали. Текст md и sm — Body xs medium, lg — 14px Medium: в макете у него стиль Body sm medium
// с интервалом 24px, но высота метки задана 28px, и интервал 24px с отступами 4px её превышал бы, поэтому интервал
// 20px.
export const sizes: Record<ChipSize, string> = {
  lg: 'tw:rounded-2xl tw:px-3 tw:py-1 tw:text-sm/5 tw:[&>svg]:size-3.5',
  md: 'tw:rounded-xl tw:px-2 tw:py-0.5 tw:text-xs/5 tw:[&>svg]:size-3',
  sm: 'tw:rounded-xl tw:px-1 tw:text-xs/5 tw:[&>svg]:size-3',
}

// Цвета из макета: вариант и цвет зависят друг от друга, поэтому карта двухуровневая — вариант → цвет → классы. primary
// — заливка цветом и его foreground, secondary — подложка default и soft-foreground цвета, soft — soft-подложка цвета и
// его soft-foreground, tertiary — только soft-foreground.
export const variants: Record<ChipVariant, Record<ChipColor, string>> = {
  primary: {
    accent: 'tw:bg-accent tw:text-accent-foreground',
    danger: 'tw:bg-danger tw:text-danger-foreground',
    default: 'tw:bg-default tw:text-default-foreground',
    success: 'tw:bg-success tw:text-success-foreground',
    warning: 'tw:bg-warning tw:text-warning-foreground',
  },
  secondary: {
    accent: 'tw:bg-default tw:text-accent-soft-foreground',
    danger: 'tw:bg-default tw:text-danger-soft-foreground',
    default: 'tw:bg-default tw:text-default-soft-foreground',
    success: 'tw:bg-default tw:text-success-soft-foreground',
    warning: 'tw:bg-default tw:text-warning-soft-foreground',
  },
  soft: {
    accent: 'tw:bg-accent-soft tw:text-accent-soft-foreground',
    danger: 'tw:bg-danger-soft tw:text-danger-soft-foreground',
    default: 'tw:bg-default-soft tw:text-default-soft-foreground',
    success: 'tw:bg-success-soft tw:text-success-soft-foreground',
    warning: 'tw:bg-warning-soft tw:text-warning-soft-foreground',
  },
  tertiary: {
    accent: 'tw:text-accent-soft-foreground',
    danger: 'tw:text-danger-soft-foreground',
    default: 'tw:text-default-soft-foreground',
    success: 'tw:text-success-soft-foreground',
    warning: 'tw:text-warning-soft-foreground',
  },
}
