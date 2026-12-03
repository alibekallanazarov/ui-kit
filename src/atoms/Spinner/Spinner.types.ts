import type { Ref, SVGAttributes } from 'react'

export type SpinnerColor = 'accent' | 'current' | 'danger' | 'success' | 'warning'

export interface SpinnerProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'color'> {
  /**
   * Доступное имя индикатора: что загружается, если это неочевидно («Загрузка выписки»). Скринридер называет его вместе
   * с ролью `status`. По умолчанию «Загрузка».
   */
  'aria-label'?: string
  /**
   * Цвет дуги: `accent` — обычный индикатор загрузки, `current` — цвет текста вокруг (внутри `Button`, `Chip` и других
   * компонентов с цветом текста), `success`, `warning` и `danger` — загрузка, связанная с успехом, предупреждением или
   * ошибкой.
   */
  color?: SpinnerColor
  /** Ссылка на DOM-элемент спиннера. */
  ref?: Ref<SVGSVGElement>
}
