import type { HTMLAttributes, Ref } from 'react'

import type { InputBaseProps } from '~/atoms/Input/index.ts'

export type InputGroupAffixColor = 'active' | 'mute'

// Отдельный интерфейс без своих пропсов не нужен (typescript/no-empty-object-type): у поля группы те же пропсы, что у
// Input без варианта, и react-docgen разбирает их через interface extends в InputBaseProps.
export type InputGroupInputProps = InputBaseProps

export interface InputGroupPrefixProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /**
   * Цвет текста и иконок: `active` — цвета текста поля, для значимого содержимого (выбранный код страны), `mute` —
   * приглушённый, для оформления и подсказок (иконка, единица измерения, `https://`).
   */
  color?: InputGroupAffixColor
  /** Ссылка на DOM-элемент аффикса. */
  ref?: Ref<HTMLDivElement>
}

export interface InputGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Ссылка на DOM-элемент группы. */
  ref?: Ref<HTMLDivElement>
  /**
   * Отделить префикс и суффикс от поля промежутком 12px и линией (GapSpace макета): когда у них своё действие или
   * значение, например выбор валюты. Без него они стоят рядом с текстом поля, без линии: текст — через пробел, иконка —
   * в 8px.
   */
  separated?: boolean
  /**
   * Вариант по фону, на котором стоит группа, как у `Input`: `primary` — на фоне страницы, `secondary` — на приподнятых
   * поверхностях: в карточках, модальных окнах и панелях. По умолчанию `primary`, в `TextField` — его `variant`.
   */
  variant?: InputGroupVariant
}

export type InputGroupSuffixProps = InputGroupPrefixProps

export type InputGroupVariant = 'primary' | 'secondary'
