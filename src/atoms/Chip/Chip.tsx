import type { ReactElement } from 'react'

import { cn } from 'cn'

import { sizes, variants } from './Chip.styles.ts'
import type { ChipProps } from './Chip.types.ts'

/**
 * Метка (чип, бейдж): короткий статус, категория или счётчик рядом с объектом — «Зачислен», «Кешбэк 5%», «3 новых». Не
 * нажимается. Иконка (элемент `svg`) ставится в `children` перед текстом или после него и получает размер 12px (14px у
 * `lg`). Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `span`.
 *
 * - Текст — одно-два слова: метка не переносится на новую строку.
 * - Цвет выбирайте по смыслу (`danger`, `success`, `warning`), а не для украшения; смысл должен быть понятен и из
 *   текста, без цвета.
 * - В одном списке используйте один вариант, чтобы метки различались только цветом и текстом.
 *
 * Для действия используйте `Button`, для перехода — `Link`.
 *
 * @summary Метка статуса или категории в 4 вариантах, 5 цветах и 3 размерах
 */
export function Chip({
  className,
  color = 'default',
  ref,
  size = 'md',
  variant = 'secondary',
  ...props
}: ChipProps): ReactElement {
  return (
    <span
      className={cn(
        // Общее из макета: строка с промежутком 2px между иконкой и текстом, Medium, размытие фона (стиль эффекта
        // blur). Текст не переносится.
        'tw:inline-flex tw:shrink-0 tw:items-center tw:gap-0.5 tw:font-medium tw:whitespace-nowrap tw:backdrop-blur-blur tw:[&>svg]:shrink-0',
        sizes[size],
        variants[variant][color],
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}
