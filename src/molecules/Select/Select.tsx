import { type ReactElement, use, useId } from 'react'

import { Check, ChevronDown } from '@gravity-ui/icons'
import { cn } from 'cn'
import { Button as ButtonPrimitive } from 'react-aria-components/Button'
import { FieldErrorContext } from 'react-aria-components/FieldError'
import { Header } from 'react-aria-components/Header'
import { LabelContext } from 'react-aria-components/Label'
import { ListBox, ListBoxItem, ListBoxSection } from 'react-aria-components/ListBox'
import { Popover } from 'react-aria-components/Popover'
import { Select as SelectPrimitive, SelectValue } from 'react-aria-components/Select'
import { useSlottedContext } from 'react-aria-components/slots'

import { Label } from '~/atoms/Label/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import { triggerVariants } from './Select.styles.ts'
import type {
  SelectFieldProps,
  SelectItemProps,
  SelectLabelProps,
  SelectProps,
  SelectSectionProps,
} from './Select.types.ts'

/**
 * Поле выбора: подпись, кнопка с выбранным вариантом и список вариантов под ней — валюта, страна, тип перевода. Список
 * открывают щелчок, Enter, пробел и стрелки вверх и вниз (стрелки влево и вправо и первые буквы подписи меняют выбор,
 * не открывая его); стрелки и первые буквы подписи переводят фокус по вариантам, Enter выбирает, Escape закрывает
 * список без выбора. Связывает части сам: подпись и выбранный вариант называют поле, подсказка и ошибка — в
 * `aria-describedby`; `required` ставит звёздочку у подписи, а форма без выбора не отправляется. Варианты —
 * `SelectItem` в `children`, группы с заголовком — `SelectSection`. Без `value` поле управляет состоянием само.
 * Принимает `className` (объединяется со стилем корневого элемента `div` через `cn`), `style` и глобальные атрибуты
 * React Aria этого элемента (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя,
 * касания, прокрутки и анимаций); `id` и атрибуты имени и описания (`aria-describedby`, `aria-details`, `aria-label`,
 * `aria-labelledby`) получает кнопка поля.
 *
 * - Подсказку и сообщение об ошибке одновременно не показывайте: ошибка заменяет подсказку.
 * - Сообщение об ошибке объясняет, как её исправить: «Выберите счёт списания», а не «Неверное значение».
 * - `variant="secondary"` — для поля в карточке, модальном окне или панели.
 *
 * Для 2–5 вариантов, которые важно видеть сразу, используйте `RadioGroup`; для включения настройки — `Switch`; для
 * значения, которое вводят, — `TextField`.
 *
 * @summary Поле выбора одного варианта из списка с подписью, подсказкой и сообщением об ошибке
 */
export function Select({
  'aria-describedby': ariaDescribedBy,
  children,
  className,
  description,
  disabled = false,
  errorMessage,
  label,
  open,
  ref,
  required = false,
  variant = 'primary',
  ...props
}: SelectProps): ReactElement {
  return (
    // Промежуток 4px между подписью, полем и сообщением и перенос длинного слова — как у TextField. Именованная группа
    // select даёт частям состояние поля (заблокированная кнопка, data-open React Aria); имя не даёт спутать её с
    // группой у предка. isInvalid не передаётся: React Aria при встроенной проверке формы (validationBehavior native)
    // сделал бы скрытый select недействительным, и форма с выбранным вариантом не отправилась бы, пока задано
    // сообщение. Ошибку показывает SelectField по errorMessage, как TextField, а встроенная проверка (required)
    // работает сама.
    <SelectPrimitive
      className={cn('tw:group/select tw:flex tw:flex-col tw:gap-1 tw:wrap-anywhere', className)}
      isDisabled={disabled}
      isOpen={open}
      isRequired={required}
      ref={ref}
      {...props}
    >
      <SelectField
        aria-describedby={ariaDescribedBy}
        description={description}
        errorMessage={errorMessage}
        label={label}
        required={required}
        variant={variant}
      />
      {/* Список — Dropdown макета: шириной с поле, в 8px под ним (над ним, если снизу не хватает места), фон */}
      {/* overlay, радиус 24px, тень shadow-overlay с размытием фона из того же стиля эффекта. Появление и */}
      {/* исчезновение: проявление с масштабом 95% и сдвигом 4px от поля за 150 мс, исчезновение за 100 мс, кривая */}
      {/* ease-smooth; React Aria ставит data-entering и data-exiting и ждёт конца перехода. Исчезающий список не */}
      {/* перехватывает указатель. Контур в режиме принудительных цветов — как у Modal: фон и тень там пропадают. */}
      <Popover className="tw:flex tw:w-(--trigger-width) tw:origin-(--trigger-anchor-point) tw:flex-col tw:overflow-clip tw:rounded-3xl tw:bg-overlay tw:text-foreground-overlay tw:shadow-overlay tw:backdrop-blur-blur tw:transition-[opacity,scale,translate] tw:duration-150 tw:ease-smooth tw:outline-none tw:data-entering:scale-95 tw:data-entering:opacity-0 tw:data-exiting:pointer-events-none tw:data-exiting:scale-95 tw:data-exiting:opacity-0 tw:data-exiting:duration-100 tw:data-[placement=bottom]:data-entering:-translate-y-1 tw:data-[placement=top]:data-entering:translate-y-1 tw:motion-reduce:transition-none tw:forced-colors:outline tw:forced-colors:outline-solid">
        {/* Отступ 4px, как в макете; прокручивается сам список (React Aria прокручивает его к варианту в фокусе), а */}
        {/* scroll-py-1 оставляет вокруг варианта место под кольцо фокуса. Перенос длинного слова наследуют варианты */}
        {/* и заголовки групп: от корня поля он не доходит, список — в портале. */}
        <ListBox className="tw:min-h-0 tw:flex-1 tw:scroll-py-1 tw:overflow-y-auto tw:overscroll-contain tw:p-1 tw:wrap-anywhere tw:outline-none">
          {children}
        </ListBox>
      </Popover>
    </SelectPrimitive>
  )
}

/**
 * Вариант списка `Select`: подпись — строка, число или текст с разметкой (тогда задайте `textValue`). Выбранный вариант
 * отмечен галочкой справа. Принимает `className` (объединяется со стилем через `cn`), `style` и глобальные атрибуты
 * React Aria элемента `div` (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя,
 * касания, прокрутки и анимаций), кроме `onClick`: выбор сообщает `onChange` у `Select`.
 *
 * @summary Вариант списка Select с галочкой у выбранного
 */
export function SelectItem({
  children,
  className,
  disabled = false,
  textValue,
  ...props
}: SelectItemProps): ReactElement {
  return (
    // ListBoxItem макета: высота от 36px, отступы 12px и 6px, радиус 20px, текст Body sm medium. Наведение — фон
    // default; фокус с клавиатуры — фон и кольцо Focus Ring (4px снаружи умещаются в отступ списка), как в макете.
    // Нажатие слегка уменьшает вариант. Заблокированный — 50% и не реагирует на указатель.
    <ListBoxItem
      className={cn(
        'tw:flex tw:min-h-9 tw:cursor-pointer tw:items-center tw:gap-3 tw:rounded-2.5xl tw:px-3 tw:py-1.5 tw:text-sm/6 tw:font-medium tw:text-default-foreground tw:transition tw:outline-none tw:data-disabled:pointer-events-none tw:data-disabled:opacity-50 tw:data-focus-visible:bg-default tw:data-focus-visible:ring-2 tw:data-focus-visible:ring-focus-ring tw:data-focus-visible:ring-offset-2 tw:data-focus-visible:ring-offset-background tw:data-focus-visible:outline-hidden tw:data-hovered:bg-default tw:data-pressed:scale-98 tw:motion-reduce:transition-none',
        className,
      )}
      isDisabled={disabled}
      // Подпись-строка или число — сама себе textValue; React Aria не берёт её из children: в них ещё галочка.
      textValue={
        textValue ?? (typeof children === 'string' || typeof children === 'number' ? String(children) : undefined)
      }
      {...props}
    >
      {children}
      {/* Галочка видна только у выбранного варианта: так и в поле, где React Aria повторяет children варианта, её */}
      {/* нет. Оформление: выбор скринридеру сообщает aria-selected. */}
      <Check aria-hidden="true" className="tw:ms-auto tw:hidden tw:size-4 tw:shrink-0 tw:[[data-selected]>&]:block" />
    </ListBoxItem>
  )
}

/**
 * Группа вариантов `Select` с заголовком: счета и карты, страны по регионам. Между группами — линия-разделитель.
 * Принимает `className` (объединяется со стилем через `cn`), `style` и глобальные атрибуты React Aria элемента
 * `section` (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя, касания, прокрутки и
 * анимаций).
 *
 * @summary Группа вариантов Select с заголовком и разделителем
 */
export function SelectSection({ children, className, title, ...props }: SelectSectionProps): ReactElement {
  return (
    // Dropdown макета: части через 2px, перед группой (кроме первой) — линия Separator цвета separator с отступами 12px
    // по бокам. В тёмной теме — separator-secondary: тёмный separator (#1a1a1d) рассчитан на фон страницы и на фоне
    // списка overlay (#18181b) не виден.
    <ListBoxSection
      className={cn(
        'tw:flex tw:flex-col tw:not-first:mt-0.5 tw:not-first:before:mx-3 tw:not-first:before:mb-0.5 tw:not-first:before:h-px tw:not-first:before:bg-separator tw:dark:not-first:before:bg-separator-secondary',
        className,
      )}
      {...props}
    >
      {/* Заголовок группы макета: Body xs medium приглушённым цветом, отступы 10px сверху, 4px снизу, 12px по */}
      {/* бокам. React Aria связывает с ним группу (aria-labelledby). */}
      <Header className="tw:mb-0.5 tw:px-3 tw:pt-2.5 tw:pb-1 tw:text-xs/5 tw:font-medium tw:text-foreground-muted">
        {title}
      </Header>
      {children}
    </ListBoxSection>
  )
}

/**
 * Подпись, кнопка поля и подсказка или сообщение об ошибке под ним. Отдельный компонент внутри `Select` React Aria: ему
 * нужна ошибка встроенной проверки формы из `FieldErrorContext`, который тот заполняет.
 */
function SelectField({
  'aria-describedby': ariaDescribedBy,
  description,
  errorMessage,
  label,
  required,
  variant,
}: SelectFieldProps): ReactElement {
  const validation = use(FieldErrorContext)
  const messageId = useId()
  // Ошибка — сообщение из пропа, а без него — текст ошибки встроенной проверки формы (required), который React Aria
  // берёт у браузера: иначе поле стало бы красным без объяснения. Пустое сообщение ('', null, undefined) ошибкой не
  // считается, как у TextField, поэтому проверки через Boolean, а не ??.
  const nativeError = validation?.isInvalid ? validation.validationErrors.join(' ') : ''
  const hasErrorMessage = Boolean(errorMessage)
  const error = hasErrorMessage ? errorMessage : nativeError
  const hasError = Boolean(error)
  const message = hasError ? error : description
  // Сообщение связывается с полем своим id, как у TextField, а не слотами Text React Aria: те находят элемент сообщения
  // только при смене ошибки, и подсказка, появившаяся позже (например, после загрузки), осталась бы не связанной с
  // полем. Описание потребителя дополняет сообщение, а не заменяет его.
  const describedBy = [message ? messageId : undefined, ariaDescribedBy].filter(Boolean).join(' ') || undefined

  return (
    <>
      {/* Ошибочное поле — с красной подписью, заблокированное — полупрозрачное по частям, как у TextField: поле уже */}
      {/* полупрозрачно само, и непрозрачность корня сложилась бы с ним. Блокировку части берут от :disabled кнопки, */}
      {/* а не от data-disabled React Aria: так поле полупрозрачно и в заблокированном fieldset, где пропа нет. */}
      <SelectLabel
        className={cn(
          'tw:w-fit tw:group-has-[button:disabled]/select:pointer-events-none tw:group-has-[button:disabled]/select:opacity-50',
          hasError && 'tw:text-danger',
        )}
        required={required}
      >
        {label}
        {/* Звёздочка скрыта от скринридеров, а кнопке поля aria-required не положен (роль button), и обязательность */}
        {/* скринридер узнаёт из подписи, которая входит в имя кнопки, — как у Picker React Spectrum. */}
        {required && <span className="tw:sr-only"> (обязательно)</span>}
      </SelectLabel>
      {/* Кнопка поля — TextField с InputGroup макета: высота 36px, радиус, рамка и тень поля, отступы 12px, шеврон */}
      {/* 16px через 12px от текста. Ошибка — красная рамка, заблокированное поле полупрозрачно и не реагирует на */}
      {/* указатель. Кольцо фокуса — Focus Ring Shield, как у полей ввода. Свой aria-describedby (сообщение и */}
      {/* описание потребителя) перекрывает атрибут React Aria: в нём были бы только id слотов description и */}
      {/* errorMessage, которые здесь не используются. data-invalid кнопке ставит компонент по сообщению об ошибке: */}
      {/* класс data-invalid: в CSS идёт после hover:, и наведение не снимает красную рамку, как aria-invalid: у */}
      {/* Input. */}
      <ButtonPrimitive
        aria-describedby={describedBy}
        className={cn(
          'tw:flex tw:h-9 tw:w-full tw:cursor-pointer tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-field-border tw:px-3 tw:text-start tw:text-field-foreground tw:transition tw:outline-none tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:data-focus-visible:ring-2 tw:data-focus-visible:ring-focus-ring tw:data-focus-visible:outline-hidden tw:data-invalid:border-danger tw:motion-reduce:transition-none',
          triggerVariants[variant],
        )}
        data-invalid={hasError ? true : undefined}
      >
        {/* Текст — как у Input: 16px до брейкпоинта sm, дальше 14px (Text field sm макета); плейсхолдер — цветом */}
        {/* field-placeholder. Длинная подпись обрезается многоточием: поле в одну строку, как в макете. */}
        <SelectValue className="tw:min-w-0 tw:flex-1 tw:truncate tw:text-base/6 tw:data-placeholder:text-field-placeholder tw:sm:text-sm/5" />
        {/* Шеврон макета: вниз — цветом field-placeholder, у открытого списка — вверх (поворот) и цветом */}
        {/* field-foreground. Оформление: состояние списка скринридеру сообщает aria-expanded кнопки. */}
        <ChevronDown
          aria-hidden="true"
          className="tw:size-4 tw:shrink-0 tw:text-field-placeholder tw:transition tw:group-data-open/select:rotate-180 tw:group-data-open/select:text-field-foreground tw:motion-reduce:transition-none"
        />
      </ButtonPrimitive>
      {/* Стиль Body xs (12px/20px): подсказка — приглушённым цветом, ошибка — цветом danger, как у TextField. */}
      {Boolean(message) && (
        <Text
          className={cn(
            'tw:group-has-[button:disabled]/select:opacity-50',
            hasError ? 'tw:text-danger' : 'tw:text-foreground-muted',
          )}
          id={messageId}
          size="xs"
        >
          {message}
        </Text>
      )}
    </>
  )
}

/**
 * Подпись поля: атом `Label` с `id`, обработчиком щелчка (переводит фокус на поле, не открывая список) и `ref` от React
 * Aria: по `ref` он узнаёт, что подпись есть, и называет ею поле и список.
 */
function SelectLabel(props: SelectLabelProps): ReactElement {
  // elementType React Aria задаёт для своего Label (span), у атома тег свой.
  const { elementType: _elementType, ...labelProps } = { ...useSlottedContext(LabelContext) }

  return <Label {...labelProps} {...props} />
}
