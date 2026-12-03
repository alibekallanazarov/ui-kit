import type { SpinnerColor } from './Spinner.types.ts'

// Цвет дуги из макета: дуга рисуется цветом текста (currentColor), current оставляет цвет текста вокруг.
export const colors: Record<SpinnerColor, string> = {
  accent: 'tw:text-accent',
  current: '',
  danger: 'tw:text-danger',
  success: 'tw:text-success',
  warning: 'tw:text-warning',
}

// Цвет дорожки. В макете он у всех цветов default-hover, но макет рисует спиннер на нейтральном фоне. Спиннер current
// стоит и на цветной подложке (кнопка primary), где светлая дорожка сливалась бы с дугой цвета текста, поэтому его
// дорожка — цвет текста с непрозрачностью 13%: на белом фоне foreground (#18181b) с ней даёт #e1e1e1 — почти
// default-hover (#e1e1e2).
export const tracks: Record<SpinnerColor, string> = {
  accent: 'tw:stroke-default-hover',
  current: 'tw:stroke-current/13',
  danger: 'tw:stroke-default-hover',
  success: 'tw:stroke-default-hover',
  warning: 'tw:stroke-default-hover',
}
