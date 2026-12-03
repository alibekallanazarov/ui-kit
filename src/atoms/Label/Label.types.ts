import type { LabelHTMLAttributes, Ref } from 'react'

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Ссылка на DOM-элемент подписи. */
  ref?: Ref<HTMLLabelElement>
  /**
   * Показывает звёздочку обязательного поля. Задавайте вместе с атрибутом `required` у самого поля: звёздочка скрыта от
   * скринридеров, они сообщают об обязательности по атрибуту поля.
   */
  required?: boolean
}
