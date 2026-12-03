import type { AnchorHTMLAttributes, Ref } from 'react'

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * Ссылка недоступна: без `href` и других атрибутов перехода (`download`, `rel`, `target` …), вне порядка Tab,
   * полупрозрачная; скринридер называет её недоступной (`aria-disabled`). Рядом объясните, почему переход недоступен.
   */
  disabled?: boolean
  /**
   * Ссылка на другой сайт: открывается в новой вкладке (`rel="noopener noreferrer"`, `target="_blank"`), после текста
   * стоит стрелка ↗, а скринридер дочитывает «(откроется в новой вкладке)». Свой `rel` и `target` перекрывают эти
   * значения, и о новой вкладке скринридер слышит, только если итоговый `target` — `_blank` (так же без `external`). У
   * заблокированной ссылки (`disabled`) остаётся только стрелка. Свой `aria-label` заменяет имя ссылки целиком, вместе
   * со скрытым текстом: включите предупреждение о новой вкладке в него.
   */
  external?: boolean
  /**
   * Адрес перехода. Обязателен, если ссылка не заблокирована (`disabled`): `a` без `href` — не ссылка, он не получает
   * фокус и не нажимается с клавиатуры.
   */
  href?: string
  /** Ссылка на DOM-элемент ссылки. */
  ref?: Ref<HTMLAnchorElement>
  /**
   * Размер: `base` — стиль Link base (16px) для основного текста, `sm` — Link sm (14px) для мелкого текста и подвалов.
   * По умолчанию `sm`, как у компонента Link макета.
   */
  size?: LinkSize
}

export type LinkSize = 'base' | 'sm'
