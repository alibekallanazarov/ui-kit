import { createElement, type ReactElement } from 'react'

import { cn } from 'cn'

import { sizes, weights } from './Text.styles.ts'
import type { TextProps } from './Text.types.ts'

/**
 * Текст: стили Body base, sm и xs, обычным или средним начертанием. По умолчанию — абзац основного текста (`p`, Body
 * base). Отступ между абзацами (Paragraph spacing, 8px) `Text` не задаёт: его задаёт контейнер, например `gap-2`.
 * Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `div`, `p` или `span`.
 *
 * Для кнопок используйте `Button`, для статуса или метки отдельным элементом (не словом внутри фразы) — `Chip`, для
 * заголовков — `Heading`, для подписи поля формы — `Label`, для ссылок — `Link`, для полей ввода с подписью и
 * подсказкой — `TextField`.
 *
 * @summary Абзац или текст в строке со стилем Body
 */
export function Text({
  as: Tag = 'p',
  className,
  ref,
  size = 'base',
  weight = 'normal',
  ...props
}: TextProps): ReactElement {
  // createElement вместо JSX: JSX с объединением тегов требует ref, подходящий сразу всем их элементам (div, p, span),
  // а createElement принимает Ref<HTMLElement> — React записывает в него тот элемент, который отрисовал. Тип результата
  // ReactElement, а не выведенный тип createElement: тот перечисляет все атрибуты и раздувает .d.ts.
  return createElement(Tag, { ...props, className: cn(sizes[size], weights[weight], className), ref })
}
