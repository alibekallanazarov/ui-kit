import type { ReactElement } from 'react'

import { Xmark } from '@gravity-ui/icons'
import { cn } from 'cn'

import type { CloseButtonProps } from './CloseButton.types.ts'

/**
 * Кнопка закрытия: квадрат 24px с крестиком, который убирает с экрана карточку, уведомление или панель. Всегда
 * `type="button"`: внутри формы она её не отправляет. Принимает `className` (объединяется со стилем через `cn`) и
 * остальные атрибуты элемента `button`, кроме `children` и `type`.
 *
 * - Имя кнопки (`aria-label`) называет, что закрывается, а не действие вообще: «Скрыть предложение», а не «Закрыть».
 * - Размещает кнопку контейнер: внутри карточки используйте `CardCloseButton`, окна — `ModalCloseButton`, уведомления —
 *   `ToastCloseButton`; они ставят её в угол.
 *
 * Для действия с текстом или другой иконкой используйте `Button`.
 *
 * @summary Кнопка-крестик 24px, закрывающая карточку, уведомление или панель
 */
export function CloseButton({ className, ref, ...props }: CloseButtonProps): ReactElement {
  return (
    <button
      className={cn(
        // Стиль CloseButton из макета: квадрат 24px с радиусом 12px, фон default, крестик 16px цвета foreground-muted.
        // Наведение и фокус — фон default-hover, фокус — ещё кольцо Focus Ring, как в макете. Нажатие — уменьшение (в
        // макете состояния нажатия нет). Курсор-указатель — у кнопок обычный курсор браузера. Заблокированная кнопка
        // полупрозрачна и не реагирует на наведение. Рамка в режиме принудительных цветов — как у Button: фон браузер
        // там заменяет фоном страницы, и без рамки остался бы один крестик.
        'tw:inline-flex tw:size-6 tw:shrink-0 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-xl tw:bg-default tw:text-foreground-muted tw:transition tw:hover:bg-default-hover tw:focus-visible:bg-default-hover tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:ring-offset-2 tw:focus-visible:ring-offset-background tw:focus-visible:outline-hidden tw:active:scale-93 tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:motion-reduce:transition-none tw:forced-colors:border',
        className,
      )}
      ref={ref}
      type="button"
      {...props}
    >
      {/* Иконка xmark из макета, 16px — её размер по умолчанию; имя кнопке даёт aria-label, поэтому иконка скрыта */}
      {/* от скринридеров. */}
      <Xmark aria-hidden="true" />
    </button>
  )
}
