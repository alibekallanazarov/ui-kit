import type { ButtonProps } from '~/atoms/Button/index.ts'

import type { ToastPlacement, ToastVariant } from './Toast.types.ts'

// Цвет кнопки действия по типу уведомления, как в макете: у success и warning — заливка своего цвета, которой нет среди
// вариантов Button, поэтому она перекрывает вариант primary (cn убирает его фон и цвет текста).
export const actionClassNames: Record<ToastVariant, string> = {
  accent: '',
  danger: '',
  default: '',
  success: 'tw:bg-success tw:text-success-foreground tw:hover:bg-success-hover',
  warning: 'tw:bg-warning tw:text-warning-foreground tw:hover:bg-warning-hover',
}

// Вариант Button для кнопки действия по типу уведомления: accent — primary, danger — danger, default — серая
// (tertiary), как в макете.
export const actionVariants: Record<ToastVariant, NonNullable<ButtonProps['variant']>> = {
  accent: 'primary',
  danger: 'danger',
  default: 'tertiary',
  success: 'primary',
  warning: 'primary',
}

// Положение области: 16px от края экрана; по центру — сдвигом на половину ширины, он одинаков в обеих направленностях
// текста. Новое уведомление (первое в разметке) — ближе всех к краю: у нижнего края столбец идёт снизу вверх.
export const regionPlacements: Record<ToastPlacement, string> = {
  bottom: 'tw:bottom-4 tw:left-1/2 tw:-translate-x-1/2 tw:flex-col-reverse',
  'bottom end': 'tw:inset-e-4 tw:bottom-4 tw:flex-col-reverse',
  'bottom start': 'tw:inset-s-4 tw:bottom-4 tw:flex-col-reverse',
  top: 'tw:top-4 tw:left-1/2 tw:-translate-x-1/2 tw:flex-col',
  'top end': 'tw:inset-e-4 tw:top-4 tw:flex-col',
  'top start': 'tw:inset-s-4 tw:top-4 tw:flex-col',
}

// Классы View Transitions уведомления (анимации — в src/styles.css): общий tw-toast и край, от которого оно выезжает.
export const transitionClassNames: Record<'bottom' | 'top', string> = {
  bottom: 'tw:[view-transition-class:tw-toast_tw-toast-bottom]',
  top: 'tw:[view-transition-class:tw-toast_tw-toast-top]',
}

// Цвет заголовка и иконки по типу, как в макете: default — foreground-overlay, остальные — soft-foreground своего
// цвета. Задаётся уведомлению: заголовок и иконка его наследуют, а у описания и кнопок цвет свой.
export const variants: Record<ToastVariant, string> = {
  accent: 'tw:text-accent-soft-foreground',
  danger: 'tw:text-danger-soft-foreground',
  default: 'tw:text-foreground-overlay',
  success: 'tw:text-success-soft-foreground',
  warning: 'tw:text-warning-soft-foreground',
}
