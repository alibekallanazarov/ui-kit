import type { HTMLAttributes, Ref } from 'react'

/**
 * Пропсы текста без тега и стиля: общие для `CardDescription` (стиль у него задан, а тег описан по-своему) и `Text`.
 */
export interface TextBaseProps extends HTMLAttributes<HTMLElement> {
  /** Ссылка на DOM-элемент текста. */
  ref?: Ref<HTMLElement>
}

export interface TextProps extends TextBaseProps {
  /**
   * Тег элемента. По умолчанию `p` — абзац; `div` — для блока, который не является абзацем, `span` — для текста внутри
   * строки.
   */
  as?: TextTag
  /**
   * Размер стиля Body: `base` — основной текст (16px), `sm` — второстепенный текст, например подписи и метаданные
   * (14px), `xs` — сноски и плотные элементы (12px, используйте редко).
   */
  size?: TextSize
  /** Начертание: `medium` — Medium, чтобы слегка выделить подпись, статус или короткий блок, `normal` — Regular. */
  weight?: TextWeight
}

export type TextSize = 'base' | 'sm' | 'xs'

export type TextTag = 'div' | 'p' | 'span'

export type TextWeight = 'medium' | 'normal'
