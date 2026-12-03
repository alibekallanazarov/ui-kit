import type { FieldsetHTMLAttributes, ReactNode, Ref } from 'react'

export type RadioGroupOrientation = 'horizontal' | 'vertical'

// Без role: роль radiogroup задаёт группа, а другая (в том числе неявная group) по ARIA 1.2 не поддерживает
// aria-invalid и aria-required, и скринридер не узнал бы об ошибке и обязательности.
export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'role'> {
  /** Радиокнопки группы — элементы `Radio` с одним `name` и разными `value`. */
  children: ReactNode
  /** Классы корневого элемента `fieldset` — для размещения группы: ширины, отступов. Стиль частей задают пропсы. */
  className?: string
  /**
   * Описание под подписью группы: на что влияет выбор. Связано с группой через `aria-describedby` и остаётся на месте,
   * когда задан `errorMessage`.
   */
  description?: ReactNode
  /**
   * Сообщение об ошибке под радиокнопками: что не так и как исправить. Пока оно задано, группа ошибочная: красные
   * подпись группы, рамки и подписи радиокнопок, `aria-invalid` у группы, сообщение в её `aria-describedby`. Чтобы
   * убрать ошибку, передайте `undefined` или пустую строку. Без сообщения группу делает ошибочной `aria-invalid` —
   * когда ошибку объясняет текст вне группы, например сводка ошибок над формой.
   */
  errorMessage?: ReactNode
  /**
   * Подпись группы (`legend`): что выбирают радиокнопки. Служит доступным именем группы. Без видимой подписи задайте
   * `aria-label` или `aria-labelledby`.
   */
  label?: ReactNode
  /**
   * Расположение радиокнопок: `horizontal` — в строку равной ширины, для двух-трёх коротких подписей; `vertical` — в
   * столбец, для длинных подписей и радиокнопок с описанием.
   */
  orientation?: RadioGroupOrientation
  /** Ссылка на DOM-элемент группы (`fieldset`). */
  ref?: Ref<HTMLFieldSetElement>
  /**
   * Выбор обязателен: звёздочка у подписи группы, `aria-required` у группы и атрибут `required` у каждой радиокнопки,
   * поэтому форма не отправится, пока вариант не выбран, а скринридер сообщает об обязательности.
   */
  required?: boolean
}
