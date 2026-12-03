import type { FieldsetHTMLAttributes, ReactNode, Ref } from 'react'

export type CheckboxGroupOrientation = 'horizontal' | 'vertical'

// aria-invalid не принимается: у роли group его нет, ошибку группы задаёт errorMessage.
export interface CheckboxGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'aria-invalid'> {
  /** Флажки группы — элементы `Checkbox`, у каждого свои `checked` или `defaultChecked`, `name` и `value`. */
  children: ReactNode
  /** Классы корневого элемента `fieldset` — для размещения группы: ширины, отступов. Стиль частей задают пропсы. */
  className?: string
  /**
   * Описание под подписью группы: что выбрать и на что это влияет. Связано с группой через `aria-describedby` и
   * остаётся на месте, когда задан `errorMessage`.
   */
  description?: ReactNode
  /**
   * Сообщение об ошибке под флажками: что не так и как исправить. Пока оно задано, группа ошибочная: красные подпись
   * группы, рамки и подписи флажков, `aria-invalid` у каждого флажка, сообщение в `aria-describedby` группы. Чтобы
   * убрать ошибку, передайте `undefined` или пустую строку.
   */
  errorMessage?: ReactNode
  /**
   * Подпись группы (`legend`): что выбирают флажки. Служит доступным именем группы. Без видимой подписи задайте
   * `aria-label` или `aria-labelledby`.
   */
  label?: ReactNode
  /**
   * Расположение флажков: `horizontal` — в строку равной ширины, для двух-трёх коротких подписей; `vertical` — в
   * столбец, для длинных подписей и флажков с описанием.
   */
  orientation?: CheckboxGroupOrientation
  /** Ссылка на DOM-элемент группы (`fieldset`). */
  ref?: Ref<HTMLFieldSetElement>
}
