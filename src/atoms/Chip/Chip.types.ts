import type { HTMLAttributes, Ref } from 'react'

export type ChipColor = 'accent' | 'danger' | 'default' | 'success' | 'warning'

export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  /**
   * Смысл метки: `default` — нейтральная (категория, тег), `accent` — информационная или новая, `success` — успех
   * («Зачислен»), `warning` — требует внимания («Ожидает подтверждения»), `danger` — ошибка или отказ («Отклонён»).
   */
  color?: ChipColor
  /** Ссылка на DOM-элемент метки. */
  ref?: Ref<HTMLSpanElement>
  /**
   * Размер: `sm` — в плотных строках таблиц и списков (20px), `md` — обычный (24px), `lg` — рядом с крупным текстом,
   * например заголовком (28px, текст 14px).
   */
  size?: ChipSize
  /**
   * Заметность: `primary` — заливка цветом, самая заметная, `secondary` — серая подложка и цветной текст, `tertiary` —
   * только цветной текст, `soft` — бледная подложка цвета, для спокойных метаданных. По умолчанию `secondary`.
   */
  variant?: ChipVariant
}

export type ChipSize = 'lg' | 'md' | 'sm'

export type ChipVariant = 'primary' | 'secondary' | 'soft' | 'tertiary'
