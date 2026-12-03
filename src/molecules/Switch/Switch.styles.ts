import type { SwitchSize } from './Switch.types.ts'

// Ячейка переключателя высотой в строку подписи (lg — 28px, md — 24px, sm — 20px): переключатель стоит по центру её
// первой строки. Ширина поля — ширина дорожки, высота — 24px, минимальная область нажатия WCAG 2.5.8 (как у Checkbox);
// у sm ячейка ниже поля, и отрицательный отступ оставляет поле в её высоте.
export const cells: Record<SwitchSize, string> = {
  lg: 'tw:h-7',
  md: 'tw:h-6',
  sm: 'tw:h-5',
}

export const inputs: Record<SwitchSize, string> = {
  lg: 'tw:h-6 tw:w-12',
  md: 'tw:h-6 tw:w-10',
  sm: 'tw:-my-0.5 tw:h-6 tw:w-8',
}

// Дорожка макета: lg — 48×24px и md — 40×20px со скруглением 24px, sm — 32×16px со скруглением 16px.
export const tracks: Record<SwitchSize, string> = {
  lg: 'tw:h-6 tw:w-12 tw:rounded-3xl',
  md: 'tw:h-5 tw:w-10 tw:rounded-3xl',
  sm: 'tw:h-4 tw:w-8 tw:rounded-2xl',
}

// Бегунок макета: lg — 28×20px со скруглением 12px, md — 20×16px и sm — 16×12px со скруглением 8px; иконка в нём — 10px
// у lg и md и 8px у sm. Включённый бегунок сдвигается к концу дорожки: на её ширину без своей ширины и отступов 2px с
// обеих сторон (lg и md — 16px, sm — 12px).
export const thumbs: Record<SwitchSize, string> = {
  lg: 'tw:h-5 tw:w-7 tw:rounded-xl tw:peer-checked:inset-s-4 tw:[&>svg]:size-2.5',
  md: 'tw:h-4 tw:w-5 tw:rounded-lg tw:peer-checked:inset-s-4 tw:[&>svg]:size-2.5',
  sm: 'tw:h-3 tw:w-4 tw:rounded-lg tw:peer-checked:inset-s-3 tw:[&>svg]:size-2',
}

// Подпись по размеру, как в макете: lg — Body base medium (16px/28px), md — Body sm medium (14px/24px, стиль самого
// Label, поэтому без классов), sm — Body xs medium (12px/20px).
export const labels: Record<SwitchSize, string> = {
  lg: 'tw:text-base/7',
  md: '',
  sm: 'tw:text-xs/5',
}
