import type { ReactElement } from 'react'

import { cn } from 'cn'

import { variants } from './Input.styles.ts'
import type { InputProps } from './Input.types.ts'

/**
 * Поле ввода: однострочный текст — сумма, номер карты, комментарий. Ошибку показывает атрибут `aria-invalid` (красная
 * рамка), заблокированное поле (`disabled`) — полупрозрачное и не реагирует на наведение. Текст — 16px на экранах
 * шириной меньше 640px (iOS Safari не увеличивает страницу при фокусе) и 14px от брейкпоинта `sm`. Принимает
 * `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `input`, кроме `children`.
 *
 * - Полю нужно доступное имя: подпись `Label` с `htmlFor` или, если подписи на экране нет, `aria-label`.
 * - `placeholder` — пример значения, а не подпись: он исчезает при вводе.
 *
 * Для поля с иконкой, единицей измерения или кнопкой в одной рамке используйте `InputGroup`; для поля с подписью,
 * подсказкой и сообщением об ошибке — `TextField`: он связывает их с полем сам.
 *
 * @summary Однострочное поле ввода в 2 вариантах
 */
export function Input({ className, ref, type = 'text', variant = 'primary', ...props }: InputProps): ReactElement {
  return (
    <input
      className={cn(
        // Общее для всех вариантов: высота, отступы и радиус поля, текст, цвета текста и плейсхолдера, кольцо фокуса
        // Focus Ring Shield (без зазора), рамка ошибки, заблокированное поле — полупрозрачное и не реагирует на
        // наведение. Рамка прозрачна (field-border), пока поле не ошибочное. Текст — стиль Text field base (16px/24px)
        // на узких экранах и Text field sm (14px/20px) от брейкпоинта sm: iOS Safari увеличивает страницу при фокусе в
        // поле с текстом мельче 16px. min-w-0: без него поле в строке flex не сжимается уже ширины по умолчанию.
        'tw:h-9 tw:w-full tw:min-w-0 tw:rounded-xl tw:border tw:border-field-border tw:px-3 tw:text-base/6 tw:text-field-foreground tw:transition tw:placeholder:text-field-placeholder tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:outline-hidden tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:aria-invalid:border-danger tw:motion-reduce:transition-none tw:sm:text-sm/5',
        variants[variant],
        className,
      )}
      ref={ref}
      type={type}
      {...props}
    />
  )
}
