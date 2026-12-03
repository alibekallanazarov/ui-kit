import type { ReactElement, ReactNode } from 'react'

import type { InputProps } from '~/atoms/Input/index.ts'

export interface TextFieldProps extends InputProps {
  /**
   * Поле вместо `Input`: `InputGroup` с `InputGroupInput` — для поля с иконкой, единицей измерения или кнопкой.
   * `InputGroupInput` получает `id`, связи с подписью, подсказкой и ошибкой и остальные атрибуты поля `TextField` (свои
   * пропсы `InputGroupInput` их перекрывают, кроме `id`: его задайте у `TextField`, иначе подпись потеряет поле;
   * `aria-describedby` и `aria-invalid` — дополняют: ошибку `errorMessage` они не снимают), а `InputGroup` — его
   * `variant`.
   */
  // Один элемент, а не ReactNode: условное поле (withUnit && <InputGroup>…) с false оставило бы TextField без поля, и
  // TypeScript такой вызов отклоняет.
  children?: ReactElement
  /** Классы корневого элемента — для размещения поля: ширины, отступов. Стиль самого поля задают пропсы. */
  className?: string
  /**
   * Подсказка под полем: что и в каком формате вводить, ограничения. Связана с полем через `aria-describedby`. Пока
   * задан `errorMessage`, подсказка скрыта: на её месте сообщение об ошибке.
   */
  description?: ReactNode
  /**
   * Сообщение об ошибке: что не так и как исправить. Пока оно задано, поле ошибочное: красные рамка и подпись,
   * `aria-invalid` у поля, сообщение вместо подсказки и в `aria-describedby`. Чтобы убрать ошибку, передайте
   * `undefined` или пустую строку. Без сообщения поле делает ошибочным `aria-invalid` — когда ошибку объясняет текст
   * вне поля, например сводка ошибок над формой.
   */
  errorMessage?: ReactNode
  /** Подпись поля: коротко, что вводить. Всегда видна и служит доступным именем поля. */
  label: ReactNode
}
