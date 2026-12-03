import type { ButtonGroupOrientation, ButtonSize } from '~/atoms/Button/index.ts'

// Положение разделителя у начального края кнопки: линия 1px на стыке с предыдущей кнопкой. Длина — по макету: в строке
// на 8px короче высоты кнопки с каждой стороны (16, 20 и 24px у sm, md и lg), в столбце — separatorWidths.
export const separatorOrientations: Record<ButtonGroupOrientation, string> = {
  horizontal: 'tw:inset-y-2 tw:-inset-s-px tw:w-px',
  vertical: 'tw:inset-x-0 tw:-top-px tw:mx-auto tw:h-px',
}

// Длина разделителя в столбце — по макету, половина высоты кнопки.
export const separatorWidths: Record<ButtonSize, string> = {
  lg: 'tw:w-5',
  md: 'tw:w-4.5',
  sm: 'tw:w-4',
}
