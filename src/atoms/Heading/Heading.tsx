import type { ReactElement } from 'react'

import { cn } from 'cn'

import { sizes } from './Heading.styles.ts'
import type { HeadingProps, HeadingTag } from './Heading.types.ts'

/**
 * Заголовок: стиль Heading 1–6 на элементе `h1`–`h6`. Визуальный размер (`size`) не зависит от уровня в структуре
 * страницы (`as`), поэтому уровни идут по порядку, а размер выбирается по месту на экране. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `h1`–`h6`.
 *
 * Для абзацев, подписей и прочего текста, который не озаглавливает раздел, используйте `Text`.
 *
 * @summary Заголовок h1–h6 со стилем Heading 1–6
 */
export function Heading({ as, className, ref, size, ...props }: HeadingProps): ReactElement {
  const Tag: HeadingTag = as ?? `h${size}`

  return <Tag className={cn('tw:font-semibold', sizes[size], className)} ref={ref} {...props} />
}
