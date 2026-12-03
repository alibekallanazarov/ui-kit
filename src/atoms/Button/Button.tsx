import { use, type ReactElement } from 'react'

import { cn } from 'cn'

import { ButtonGroupContext } from './Button.context.ts'
import { groupItems, groupOutlineItems, sizes, variants } from './Button.styles.ts'
import type { ButtonProps } from './Button.types.ts'

/**
 * Кнопка: действие на текущем экране — отправить форму, открыть окно, удалить запись. Иконка (элемент `svg`) ставится в
 * `children` перед текстом или после него и получает размер 16px. Принимает `className` (объединяется со стилем через
 * `cn`) и остальные атрибуты элемента `button`.
 *
 * - На одном уровне иерархии — одна кнопка `primary`, остальные — менее заметные варианты.
 * - `danger` и `dangerSoft` — только для разрушительных действий.
 * - Важное действие не прячьте в `ghost`.
 * - Кнопку только с иконкой (`iconOnly`) используйте для общепонятных действий и задавайте ей `aria-label`.
 * - Пока действие выполняется, задайте `pending` и поставьте `Spinner` с `aria-hidden` и `color="current"` перед
 *   текстом процесса («Переводим…»): кнопка не даст нажать себя повторно.
 *
 * Для набора связанных действий в одной плашке используйте `ButtonGroup`; для перехода на другую страницу — `Link`, а
 * не кнопку.
 *
 * @summary Кнопка действия в 7 вариантах и 3 размерах, с иконкой или только из иконки, с состоянием загрузки
 */
export function Button({
  'aria-disabled': ariaDisabled,
  className,
  iconOnly = false,
  onClick,
  pending = false,
  ref,
  size: sizeProp,
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps): ReactElement {
  const group = use(ButtonGroupContext)
  const size = sizeProp ?? group?.size ?? 'md'

  return (
    // pending — состояние загрузки (в макете его нет): не disabled, чтобы кнопка не теряла фокус, а aria-disabled и
    // отмена щелчка. preventDefault отменяет и отправку формы кнопкой submit — в том числе по Enter в поле, при котором
    // браузер имитирует щелчок по ней. Указатель кнопка не принимает, поэтому наведение и нажатие не меняют её вид;
    // нажатие с клавиатуры (зажатый пробел) даёт кнопке в фокусе :active и без указателя, поэтому уменьшение отменено
    // отдельно. Вид не тускнеет.
    <button
      aria-disabled={pending || ariaDisabled}
      className={cn(
        // Общее для всех вариантов: строка с иконкой, шрифт Medium, курсор-указатель (у кнопок обычный курсор браузера:
        // Preflight Tailwind v4 его не меняет), кольцо фокуса Focus Ring, нажатие — уменьшение (состояние pressed),
        // заблокированная кнопка — полупрозрачная и не реагирует на наведение и нажатие. Рамка в режиме принудительных
        // цветов (контрастные темы Windows): фон кнопки браузер там заменяет фоном страницы, и без рамки у кнопки не
        // видно границ — у кнопки только с иконкой остаётся один значок. Цвет рамки браузер задаёт сам; вне этого
        // режима класс не действует.
        'tw:inline-flex tw:cursor-pointer tw:items-center tw:justify-center tw:font-medium tw:whitespace-nowrap tw:transition tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:ring-offset-2 tw:focus-visible:ring-offset-background tw:focus-visible:outline-hidden tw:active:scale-97 tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:motion-reduce:transition-none tw:forced-colors:border tw:[&>svg]:size-4 tw:[&>svg]:shrink-0',
        sizes[size],
        variants[variant],
        // Квадрат со стороной, равной высоте размера.
        iconOnly && 'tw:aspect-square tw:px-0',
        pending && 'tw:pointer-events-none tw:active:scale-100',
        group && groupItems[group.orientation],
        group && variant === 'outline' && groupOutlineItems[group.orientation],
        className,
      )}
      onClick={pending ? (event) => event.preventDefault() : onClick}
      ref={ref}
      type={type}
      {...props}
    />
  )
}
