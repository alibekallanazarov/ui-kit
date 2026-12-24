import { type ReactElement, use } from 'react'

import { cn } from 'cn'

import { TextFieldContext } from '~/atoms/Input/index.ts'

import { InputGroupSeparatedContext } from './InputGroup.context.ts'
import { affixClassName, affixColors, affixDividerColor, variants } from './InputGroup.styles.ts'
import type {
  InputGroupInputProps,
  InputGroupPrefixProps,
  InputGroupProps,
  InputGroupSuffixProps,
} from './InputGroup.types.ts'

/**
 * Группа поля: поле ввода с содержимым перед ним и после него в одной рамке — иконка, единица измерения, код страны,
 * кнопка показа пароля. Собирается из частей: `InputGroupPrefix`, `InputGroupInput` и `InputGroupSuffix` (префикс и
 * суффикс необязательны). Вид поля — как у `Input`: наведение, фокус (кольцо вокруг всей группы), ошибка
 * (`aria-invalid` у `InputGroupInput`) и блокировка (`disabled` у `InputGroupInput`) показывает вся группа. Принимает
 * `className` (объединяется со стилем через `cn`; ширина — по контейнеру) и остальные атрибуты элемента `div`.
 *
 * - Полю нужно доступное имя: оберните группу в `TextField` с `label` (он связывает с полем подпись, подсказку и
 *   ошибку) или задайте `aria-label` у `InputGroupInput`.
 * - Префикс и суффикс скринридер не связывает с полем: если без них значение непонятно (валюта, единица), назовите их в
 *   подписи поля.
 * - Заблокированной группе блокируйте и кнопки в префиксе и суффиксе: группа только не пропускает к ним указатель.
 *
 * Для поля без префикса и суффикса используйте `Input`, а с подписью — `TextField` без `children`.
 *
 * @summary Поле ввода с префиксом и суффиксом в одной рамке, в 2 вариантах
 */
export function InputGroup({
  children,
  className,
  ref,
  separated = false,
  variant,
  ...props
}: InputGroupProps): ReactElement {
  // В TextField вариант по умолчанию — вариант поля: так его задают одним пропом TextField, как у Input.
  const field = use(TextFieldContext)
  const groupVariant = variant ?? field?.variant ?? 'primary'

  return (
    // Общее для вариантов, по полю макета: высота 36px, радиус и рамка поля, цвет текста; промежуток между частями 4px
    // (у текстового аффикса нет отступа со стороны поля, см. InputGroupPrefix), а в группе separated — 12px, как в
    // макете. Состояния — от поля внутри: фокус — кольцо Focus Ring Shield вокруг группы, ошибка — красная рамка,
    // заблокированное поле — группа полупрозрачна и не реагирует на указатель. В :has только input: кнопка в суффиксе
    // не должна давать группе вид фокуса или блокировки. Прозрачный контур фокуса — тоже у группы, а не у поля (см.
    // Input): в режиме принудительных цветов браузер даёт ему системный цвет, и он обводит всю группу по её скруглению.
    <div
      className={cn(
        'tw:flex tw:h-9 tw:w-full tw:items-center tw:rounded-xl tw:border tw:border-field-border tw:text-field-foreground tw:transition tw:has-[input:disabled]:pointer-events-none tw:has-[input:disabled]:opacity-50 tw:has-[input:focus-visible]:ring-2 tw:has-[input:focus-visible]:ring-focus-ring tw:has-[input:focus-visible]:outline-hidden tw:has-[input[aria-invalid=true]]:border-danger tw:motion-reduce:transition-none',
        separated ? 'tw:gap-3' : 'tw:gap-1',
        variants[groupVariant],
        className,
      )}
      ref={ref}
      {...props}
    >
      <InputGroupSeparatedContext value={separated}>{children}</InputGroupSeparatedContext>
    </div>
  )
}

/**
 * Поле группы: однострочный текст, как у `Input`, но без своей рамки и фона — их рисует `InputGroup`. Отступ 12px у
 * края группы, а со стороны префикса и суффикса — промежуток группы; `aria-invalid` и `disabled` меняют вид всей
 * группы. В `TextField` получает его атрибуты поля и `ref`: свои пропсы их перекрывают, кроме `id` (его задаёт
 * `TextField`, с ним связана подпись), а `aria-describedby` и `aria-invalid` — дополняют. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `input`, кроме `children`.
 *
 * @summary Поле ввода внутри InputGroup
 */
export function InputGroupInput(ownProps: InputGroupInputProps): ReactElement {
  // Атрибуты TextField вокруг группы — связи с подписью, подсказкой и ошибкой, id, name, onChange, ref — достаются
  // полю, а свои пропсы поля их перекрывают. variant TextField задаёт вид группы, а не поля. Связи частей TextField
  // свои пропсы дополняют, а не заменяют, как aria-describedby и aria-invalid потребителя у самого TextField: описание
  // поля добавляется к подсказке и ошибке, а свой aria-invalid не снимает ошибку errorMessage. id в TextField остаётся
  // его: с ним связана подпись (htmlFor), и свой id оторвал бы её от поля.
  const { variant: _variant, ...field } = use(TextFieldContext) ?? {}
  // Проп со значением undefined ничего не задаёт, как у любого компонента React, и не стирает атрибут TextField:
  // обёртка, которая передаёт полю необязательные пропсы (name={props.name}), не отрывает его от формы.
  const definedProps: InputGroupInputProps = Object.fromEntries(
    Object.entries(ownProps).filter(([, value]) => value !== undefined),
  )
  const {
    'aria-describedby': _ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    className,
    id,
    ref,
    type = 'text',
    ...props
  } = { ...field, ...definedProps }
  const fieldId = field.id ?? id
  const describedBy = [field['aria-describedby'], ownProps['aria-describedby']].filter(Boolean).join(' ') || undefined
  // Ошибочным TextField делает только aria-invalid, равный true (булевым или строкой), как в самом TextField.
  const invalid = String(field['aria-invalid']) === 'true' || ariaInvalid

  return (
    // Текст — как у Input: 16px до брейкпоинта sm (iOS Safari не увеличивает страницу при фокусе), дальше 14px. min-w-0
    // даёт полю сжаться в строке flex. Кольцо и контур фокуса рисует группа, поэтому у поля контура нет (outline-none —
    // outline-style: none, и в режиме принудительных цветов тоже). Скругление у края группы — по её радиусу:
    // автозаполнение браузера закрашивает фон поля, и без него квадратные углы фона выходили бы за скругление группы.
    <input
      aria-describedby={describedBy}
      aria-invalid={invalid}
      className={cn(
        'tw:h-full tw:min-w-0 tw:flex-1 tw:bg-transparent tw:text-base/6 tw:outline-none tw:placeholder:text-field-placeholder tw:first:rounded-s-xl tw:first:ps-3 tw:last:rounded-e-xl tw:last:pe-3 tw:sm:text-sm/5',
        className,
      )}
      id={fieldId}
      ref={ref}
      type={type}
      {...props}
    />
  )
}

/**
 * Префикс группы поля: содержимое перед полем — иконка (элемент `svg`, размер 16px задаёт префикс), протокол
 * `https://`, код страны, символ валюты. Ставьте его первым дочерним элементом `InputGroup`. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Иконка или текст перед полем в InputGroup
 */
export function InputGroupPrefix({ className, color = 'mute', ref, ...props }: InputGroupPrefixProps): ReactElement {
  const separated = use(InputGroupSeparatedContext)

  return (
    // Отступ 12px со стороны поля и линия — только в группе separated, как в макете. Без линии отступ макета вместе с
    // промежутком группы давал 14px пустоты, и код страны или единица читались отдельно от значения. Поэтому там текст
    // аффикса стоит в 4px от текста поля (промежуток группы — примерно ширина пробела, «+998 90 12» читается одной
    // строкой), а иконке, в том числе спиннеру, добавлено ещё 4px: вплотную к тексту она теснится.
    <div
      className={cn(
        affixClassName,
        affixColors[color],
        'tw:ps-3',
        separated ? ['tw:border-e tw:pe-3', affixDividerColor] : 'tw:has-[>svg]:pe-1',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}

/**
 * Суффикс группы поля: содержимое после поля — иконка, единица измерения, `Button` с `iconOnly` (показать пароль,
 * скопировать), `Spinner` проверки. Ставьте его последним дочерним элементом `InputGroup`. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Иконка, текст или кнопка после поля в InputGroup
 */
export function InputGroupSuffix({ className, color = 'mute', ref, ...props }: InputGroupSuffixProps): ReactElement {
  const separated = use(InputGroupSeparatedContext)

  return (
    <div
      // Отступы — зеркально InputGroupPrefix.
      className={cn(
        affixClassName,
        affixColors[color],
        'tw:pe-3',
        separated ? ['tw:border-s tw:ps-3', affixDividerColor] : 'tw:has-[>svg]:ps-1',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}
