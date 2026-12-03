import type { ButtonGroupOrientation, ButtonSize, ButtonVariant } from './Button.types.ts'

// Кнопка в ButtonGroup: скругления размера остаются только на внешних углах группы, нажатие не уменьшает кнопку (иначе
// на стыке появлялся бы зазор), кнопка в фокусе поднимается над соседями, чтобы кольцо фокуса не уходило под них.
// relative — для разделителя ButtonGroupSeparator, который стоит у её начального края.
export const groupItems: Record<ButtonGroupOrientation, string> = {
  horizontal:
    'tw:relative tw:not-first:rounded-s-none tw:not-last:rounded-e-none tw:focus-visible:z-10 tw:active:scale-100',
  vertical:
    'tw:relative tw:not-first:rounded-t-none tw:not-last:rounded-b-none tw:focus-visible:z-10 tw:active:scale-100',
}

// Рамка outline в ButtonGroup — только по внешнему краю группы: на стыках рамки соседей не удваиваются, границу между
// кнопками показывает ButtonGroupSeparator.
export const groupOutlineItems: Record<ButtonGroupOrientation, string> = {
  horizontal: 'tw:not-first:border-s-0 tw:not-last:border-e-0',
  vertical: 'tw:not-first:border-t-0 tw:not-last:border-b-0',
}

// Размеры из макета: высота, отступы, промежуток между иконкой и текстом и радиус. Текст — стили Button base
// (16px/24px) и Button sm (14px/20px), межстрочный интервал у них — значение шкалы Tailwind по умолчанию.
export const sizes: Record<ButtonSize, string> = {
  lg: 'tw:h-10 tw:gap-2 tw:rounded-3xl tw:px-4 tw:text-base',
  md: 'tw:h-9 tw:gap-2 tw:rounded-3xl tw:px-4 tw:text-sm',
  sm: 'tw:h-8 tw:gap-1 tw:rounded-2xl tw:px-3 tw:text-sm',
}

// Цвета вариантов из макета, с наведением. Размытие фона (стиль эффекта blur) — там, где его задаёт макет: у
// dangerSoft, secondary и tertiary всегда, у ghost и outline — только при наведении, когда появляется фон.
export const variants: Record<ButtonVariant, string> = {
  danger: 'tw:bg-danger tw:text-danger-foreground tw:hover:bg-danger-hover',
  dangerSoft: 'tw:bg-danger-soft tw:text-danger-soft-foreground tw:backdrop-blur-blur tw:hover:bg-danger-soft-hover',
  ghost: 'tw:text-default-foreground tw:hover:bg-default tw:hover:backdrop-blur-blur',
  outline: 'tw:border tw:border-border tw:text-default-foreground tw:hover:bg-default tw:hover:backdrop-blur-blur',
  primary: 'tw:bg-accent tw:text-accent-foreground tw:hover:bg-accent-hover',
  secondary: 'tw:bg-default tw:text-accent-soft-foreground tw:backdrop-blur-blur tw:hover:bg-default-hover',
  tertiary: 'tw:bg-default tw:text-default-foreground tw:backdrop-blur-blur tw:hover:bg-default-hover',
}
