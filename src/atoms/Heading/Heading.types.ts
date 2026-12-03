import type { HTMLAttributes, Ref } from 'react'

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * Тег заголовка — его уровень в структуре страницы. По умолчанию соответствует `size` (`size={2}` — `h2`). Задавайте,
   * когда уровень в структуре и визуальный размер расходятся: например, заголовок блока сразу под разделом — `h3`
   * размера 4.
   */
  as?: HeadingTag
  /** Ссылка на DOM-элемент заголовка. */
  ref?: Ref<HTMLHeadingElement>
  /**
   * Стиль Heading 1–6, от самого крупного (1) к самому мелкому (6): 1 — заголовок экрана, 2 — раздела, 3 — подраздела,
   * 4 — блока контента, 5 — плотного блока (панели, списка, формы), 6 — группы внутри него.
   */
  size: HeadingSize
}

export type HeadingSize = 1 | 2 | 3 | 4 | 5 | 6

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
