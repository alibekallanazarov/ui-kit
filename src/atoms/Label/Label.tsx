import type { ReactElement } from 'react'

import { cn } from 'cn'

import type { LabelProps } from './Label.types.ts'

/**
 * Подпись поля формы: называет поле и связывается с ним атрибутом `htmlFor` (`id` поля), поэтому щелчок по подписи
 * переводит фокус в поле, а скринридер читает её как имя поля. Принимает `className` (объединяется со стилем через
 * `cn`) и остальные атрибуты элемента `label`.
 *
 * - Пишите коротко, что вводить: «Номер карты», «Сумма перевода».
 * - Звёздочку (`required`) ставьте только у обязательных полей.
 * - Подсказки и ошибки в подпись не пишите: для них есть `description` у `Checkbox`, `CheckboxGroup`, `Radio`,
 *   `RadioGroup`, `Select`, `SwitchField` и `TextField` и `errorMessage` у `Checkbox`, `CheckboxGroup`, `Radio`,
 *   `RadioGroup`, `Select` и `TextField`.
 *
 * Для флажка используйте `Checkbox`, для группы флажков — `CheckboxGroup`, для радиокнопок — `RadioGroup` с `Radio`,
 * для поля выбора — `Select`, для переключателя — `Switch` или `SwitchField`, для текстового поля — `TextField`: они
 * рисуют подпись сами.
 *
 * @summary Подпись поля формы со звёздочкой обязательного поля
 */
export function Label({ children, className, ref, required = false, ...props }: LabelProps): ReactElement {
  return (
    // Стиль Body sm medium (14px/24px).
    <label className={cn('tw:text-sm/6 tw:font-medium tw:text-foreground', className)} ref={ref} {...props}>
      {children}
      {/* Отступ 4px — промежуток между текстом и звёздочкой в макете. */}
      {required && (
        <span aria-hidden="true" className="tw:ms-1 tw:text-danger">
          *
        </span>
      )}
    </label>
  )
}
