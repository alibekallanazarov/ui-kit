import { use, useMemo, type ReactElement } from 'react'

import { cn } from 'cn'

import { ButtonGroupContext } from '~/atoms/Button/index.ts'

import { separatorOrientations, separatorWidths } from './ButtonGroup.styles.ts'
import type { ButtonGroupProps, ButtonGroupSeparatorProps } from './ButtonGroup.types.ts'

/**
 * Группа кнопок: связанные действия в одной плашке — главное действие с меню рядом, «Назад» и «Вперёд», выгрузка в
 * разных форматах. Кнопки — `Button` в `children`: группа задаёт им размер и скругляет только внешние углы, вариант
 * кнопки задаёт она сама. Между кнопками ставьте `ButtonGroupSeparator` — первым дочерним элементом каждой кнопки,
 * кроме первой. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * - Дайте группе доступное имя (`aria-label`), если её назначение не ясно из кнопок: скринридер называет её группой.
 * - В группе кнопки одного размера и варианта, как в макете.
 * - Не больше пяти кнопок, как в макете: для длинного списка вариантов нужно меню.
 *
 * Для одной кнопки используйте `Button`, для поля с кнопкой внутри — `InputGroup`.
 *
 * @summary Связанные кнопки в одной плашке в строку или столбец, с разделителями
 */
export function ButtonGroup({
  children,
  className,
  fullWidth = false,
  orientation = 'horizontal',
  ref,
  size = 'md',
  ...props
}: ButtonGroupProps): ReactElement {
  const group = useMemo(() => ({ orientation, size }), [orientation, size])

  return (
    // Кнопки вплотную, без промежутка, как в макете; в столбце они растягиваются до ширины самой широкой. fullWidth —
    // ширина fill макета: группа на всю ширину, в строке кнопки делят её поровну. В столбце flex-1 не нужен (ширину
    // кнопкам даёт растяжение) и вреден: нулевая основа flex по главной оси сжала бы кнопки до высоты текста.
    <div
      className={cn(
        'tw:inline-flex',
        orientation === 'vertical' ? 'tw:flex-col' : fullWidth && 'tw:*:flex-1',
        fullWidth && 'tw:flex tw:w-full',
        className,
      )}
      ref={ref}
      // Роль group: кнопки озвучиваются вместе, с именем из aria-label. Правило предлагает fieldset, но он — группа
      // полей формы, а кнопки группы — действия, не поля.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="group"
      {...props}
    >
      <ButtonGroupContext value={group}>{children}</ButtonGroupContext>
    </div>
  )
}

/**
 * Разделитель кнопок группы: линия 1px цвета текста кнопки с непрозрачностью 15%, как в макете, у края, которым кнопка
 * примыкает к предыдущей. Ставьте его первым дочерним элементом `Button` в `ButtonGroup`, кроме первой кнопки: так он
 * берёт цвет текста кнопки, на которой лежит, и подходит к любому её варианту. В столбце длина линии — по размеру
 * группы (`size`), поэтому свой `size` кнопкам вертикальной группы не задавайте. Скринридер его не читает. Принимает
 * `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `span`.
 *
 * @summary Линия-разделитель между кнопками ButtonGroup
 */
export function ButtonGroupSeparator({ className, ref, ...props }: ButtonGroupSeparatorProps): ReactElement {
  const group = use(ButtonGroupContext)
  const orientation = group?.orientation ?? 'horizontal'

  return (
    // В режиме принудительных цветов браузер заменил бы фон линии фоном страницы, и у кнопок outline, у которых рамки
    // на стыках убраны, границы между ними исчезли бы. Поэтому там линия сохраняет цвет (forced-color-adjust: none),
    // берёт системный цвет текста кнопки и становится непрозрачной.
    <span
      aria-hidden="true"
      className={cn(
        'tw:pointer-events-none tw:absolute tw:bg-current tw:opacity-15 tw:forced-color-adjust-none tw:forced-colors:bg-[ButtonText] tw:forced-colors:opacity-100',
        separatorOrientations[orientation],
        group?.orientation === 'vertical' && separatorWidths[group.size],
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}
