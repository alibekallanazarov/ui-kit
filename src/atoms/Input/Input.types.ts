import type { InputHTMLAttributes, Ref } from 'react'

// children исключён: у input их не бывает, и React не отрисовал бы поле.
/** Пропсы поля без варианта оформления: общие для `Input` и `InputGroupInput`, фон которого рисует группа. */
export interface InputBaseProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> {
  /** Ссылка на DOM-элемент поля. */
  ref?: Ref<HTMLInputElement>
  /**
   * Тип вводимого текста. Определяет клавиатуру на телефоне, автозаполнение и проверку браузера: `number` добавляет
   * кнопки увеличения и уменьшения, `password` скрывает символы. Для выбора даты, флажков и файлов поле не
   * предназначено: флажок — `Checkbox`.
   */
  type?: InputType
}

export interface InputProps extends InputBaseProps {
  /**
   * Вариант по фону, на котором стоит поле: `primary` — на фоне страницы, `secondary` — на приподнятых поверхностях: в
   * карточках, модальных окнах и панелях.
   */
  variant?: InputVariant
}

export type InputType = 'email' | 'number' | 'password' | 'search' | 'tel' | 'text' | 'url'

export type InputVariant = 'primary' | 'secondary'
