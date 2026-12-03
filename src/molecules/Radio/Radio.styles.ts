import type { RadioVariant } from './Radio.types.ts'

// Цвета невыбранной радиокнопки из макета, с наведением, — те же, что у Checkbox. У primary — тень shadow-field с её
// фоновым размытием (стиль эффекта blur); в фокусе тень убирается, остаётся только кольцо, как в макете. У secondary
// тени нет. Выбранная радиокнопка в обоих вариантах одинаковая (заливка accent, у ошибочной — danger), она задана в
// Radio.tsx по состоянию ошибки. Состояния круг берёт у input через варианты peer-*.
export const variants: Record<RadioVariant, string> = {
  primary:
    'tw:bg-field-background tw:shadow-field tw:backdrop-blur-blur tw:peer-hover:bg-field-background-hover tw:peer-focus-visible:shadow-none',
  secondary: 'tw:bg-default tw:peer-hover:bg-default-hover',
}
