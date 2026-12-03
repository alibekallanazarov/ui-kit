import type { HTMLAttributes, Ref } from 'react'

import type { ButtonGroupOrientation, ButtonSize } from '~/atoms/Button/index.ts'

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Растянуть группу на ширину контейнера (ширина fill макета): в строке кнопки делят её поровну, в столбце каждая
   * растягивается на всю ширину. Без него группа шириной с кнопки (hug).
   */
  fullWidth?: boolean
  /** Направление: `horizontal` — кнопки в строку, `vertical` — в столбец одной ширины. */
  orientation?: ButtonGroupOrientation
  /** Ссылка на DOM-элемент группы. */
  ref?: Ref<HTMLDivElement>
  /**
   * Размер всех кнопок группы, как `size` у `Button`: `sm` (32px), `md` (36px) или `lg` (40px). Свой `size` кнопки его
   * перекрывает, но кнопки одной группы делайте одного размера.
   */
  size?: ButtonSize
}

export interface ButtonGroupSeparatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ссылка на DOM-элемент разделителя. */
  ref?: Ref<HTMLSpanElement>
}
