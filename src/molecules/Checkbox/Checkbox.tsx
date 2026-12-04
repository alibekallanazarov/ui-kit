import { use, useId, useImperativeHandle, useLayoutEffect, useRef, type ReactElement } from 'react'

import { Check, Minus } from '@gravity-ui/icons'
import { cn } from 'cn'

import { Label } from '~/atoms/Label/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import { CheckboxGroupErrorContext } from './Checkbox.context.ts'
import { iconClassName, variants } from './Checkbox.styles.ts'
import type { CheckboxProps } from './Checkbox.types.ts'

/**
 * Флажок: включает или выключает одну настройку либо подтверждает согласие — сохранить карту, подключить автоплатёж,
 * принять условия перевода. Рисует нативный `input type="checkbox"` с подписью, описанием и сообщением об ошибке и
 * связывает их сам: подпись — через `htmlFor`, описание и ошибку — через `aria-describedby`; `required` ставит
 * звёздочку у подписи, `disabled` делает флажок полупрозрачным целиком. Переключается щелчком по флажку или подписи и
 * клавишей Space. Принимает `className` (объединяется со стилем корневого элемента `div` через `cn`), а `ref` и
 * остальные атрибуты передаёт элементу `input`, кроме `readOnly` и `type`: `checked`, `defaultChecked`, `name`,
 * `onChange`, `value`.
 *
 * - Подпись формулируйте утвердительно: «Сохранить карту», а не «Не сохранять карту».
 * - Сообщение об ошибке говорит, что сделать («Чтобы отправить перевод, примите условия»), и не повторяет описание:
 *   описание остаётся под подписью.
 * - `variant="secondary"` — для флажка в карточке, модальном окне или панели.
 *
 * Для нескольких связанных флажков под общей подписью, с общими описанием и ошибкой, используйте `CheckboxGroup`. Для
 * выбора одного варианта из нескольких — `RadioGroup`, для настройки, которая включается сразу, без отправки формы, —
 * `Switch` или `SwitchField`.
 *
 * @summary Флажок с подписью, описанием и сообщением об ошибке, в том числе выбранный частично
 */
export function Checkbox({
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  className,
  description,
  errorMessage,
  id,
  indeterminate = false,
  label,
  onChange,
  ref,
  required,
  variant = 'primary',
  ...props
}: CheckboxProps): ReactElement {
  const generatedId = useId()
  const descriptionId = useId()
  const errorId = useId()
  const inputId = id ?? generatedId
  // Пустое сообщение ('', null, undefined) ошибкой не считается: так ошибку из состояния формы можно передавать как
  // есть. aria-invalid потребителя дополняет errorMessage, а не перекрывает: иначе флажок с сообщением об ошибке
  // скринридер считал бы корректным. Остальные значения aria-invalid потребителя (false, 'grammar') передаются как
  // есть, ошибочным флажок делает только true. Ошибка CheckboxGroup вокруг флажка делает его ошибочным так же, как
  // errorMessage, но сообщение показывает группа.
  const hasErrorMessage = Boolean(errorMessage)
  const groupErrorId = use(CheckboxGroupErrorContext)
  const forcedInvalid = hasErrorMessage || groupErrorId !== undefined
  const invalid = forcedInvalid || String(ariaInvalid) === 'true'
  // По макету ошибка не заменяет описание, а стоит под ним; оба, как и ошибка группы, дополняют aria-describedby
  // потребителя.
  const describedBy =
    [description ? descriptionId : undefined, hasErrorMessage ? errorId : undefined, groupErrorId, ariaDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined

  // У indeterminate нет HTML-атрибута, только DOM-свойство, поэтому его ставит эффект; ref потребителя получает тот же
  // элемент. Эффект — layout: свойство ставится до отрисовки, и черта не мигает. Утверждение `!` верно: обе функции
  // React вызывает после того, как записал элемент в inputRef.
  const inputRef = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => inputRef.current!, [])
  useLayoutEffect(() => {
    inputRef.current!.indeterminate = indeterminate
  }, [indeterminate])

  return (
    // Промежуток 12px между флажком и текстом — как в макете. Заблокированный флажок макет делает полупрозрачным
    // целиком: квадрат, иконку, подпись и сообщение, — поэтому непрозрачность задана корневому элементу. Наведение на
    // подпись даёт полю :hover, поэтому заблокированный флажок пропускает наведение и щелчок целиком, вместе с
    // подписью: иначе квадрат менял бы цвет. Вариант has-disabled срабатывает и от disabled у fieldset вокруг флажка
    // (CheckboxGroup), когда пропа disabled у самого флажка нет.
    <div className={cn('tw:flex tw:gap-3 tw:has-disabled:pointer-events-none tw:has-disabled:opacity-50', className)}>
      {/* Поле, квадрат и иконки — в одной ячейке сетки, друг над другом; высота ячейки — строка подписи (24px), */}
      {/* поэтому флажок стоит по центру её первой строки. isolate замыкает z-index поля внутри флажка. */}
      <div className="tw:isolate tw:grid tw:h-6 tw:shrink-0 tw:place-items-center tw:*:col-start-1 tw:*:row-start-1">
        {/* Само поле прозрачное и больше квадрата: область нажатия 24×24px — минимум WCAG 2.5.8. Отрицательный */}
        {/* отступ оставляет в раскладке 16px, z-10 кладёт поле поверх квадрата и иконок; pointer-events-none */}
        {/* заблокированного поля наследуется от корня. */}
        <input
          aria-describedby={describedBy}
          aria-invalid={forcedInvalid || ariaInvalid}
          className="tw:peer tw:relative tw:z-10 tw:-m-1 tw:size-6 tw:cursor-pointer tw:appearance-none tw:opacity-0"
          id={inputId}
          // Щелчок снимает с флажка indeterminate (так ведёт себя браузер), а проп остаётся прежним: свойство
          // возвращается сразу, иначе черта пропала бы до следующего рендера.
          onChange={(event) => {
            event.currentTarget.indeterminate = indeterminate
            onChange?.(event)
          }}
          ref={inputRef}
          required={required}
          type="checkbox"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            // Общее для обоих вариантов: квадрат 16px с радиусом 6px, кольцо фокуса Focus Ring (с зазором цвета
            // background в обоих вариантах, как в макете и у кнопок), отмеченный и частично выбранный флажок — заливка
            // accent (при наведении accent-hover), ошибочный — красная рамка, а отмеченный ошибочный — заливка danger.
            // Рамка прозрачна (field-border), пока флажок не ошибочный. Кольцо — тень, а в режиме принудительных цветов
            // (контрастные темы Windows) теней нет: outline-hidden в этом режиме рисует прозрачный контур, которому
            // браузер даёт системный цвет, — так фокус виден и там, хотя само поле прозрачно.
            'tw:size-4 tw:rounded-md tw:border tw:border-field-border tw:transition tw:peer-checked:bg-accent tw:peer-indeterminate:bg-accent tw:peer-hover:border-field-border-hover tw:peer-checked:peer-hover:bg-accent-hover tw:peer-indeterminate:peer-hover:bg-accent-hover tw:peer-focus-visible:ring-2 tw:peer-focus-visible:ring-focus-ring tw:peer-focus-visible:ring-offset-2 tw:peer-focus-visible:ring-offset-background tw:peer-focus-visible:outline-hidden tw:peer-aria-invalid:border-danger tw:peer-aria-invalid:peer-checked:bg-danger tw:peer-aria-invalid:peer-indeterminate:bg-danger tw:motion-reduce:transition-none',
            variants[variant],
          )}
        />
        {/* Иконки макета check-2 и minus — Check и Minus Gravity UI в квадрате 12px; флажок задаёт им цвет */}
        {/* (currentColor) и видимость. Черта частичного выбора важнее галочки: у отмеченного флажка с indeterminate */}
        {/* видна только черта. */}
        <Check
          aria-hidden="true"
          className={cn(iconClassName, 'tw:peer-checked:opacity-100 tw:peer-indeterminate:opacity-0')}
        />
        <Minus aria-hidden="true" className={cn(iconClassName, 'tw:peer-indeterminate:opacity-100')} />
      </div>
      {(Boolean(label) || Boolean(description) || hasErrorMessage) && (
        // Колонка текста занимает остаток строки и переносит длинные слова, как в макете.
        <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:wrap-break-word">
          {Boolean(label) && (
            <Label
              className={cn('tw:cursor-pointer', invalid && 'tw:text-danger')}
              htmlFor={inputId}
              required={required}
            >
              {label}
            </Label>
          )}
          {/* Стиль Body xs (12px/20px), как у общего компонента Description & ErrorMessage макета и у TextField (на */}
          {/* странице Checkbox описание набрано вручную, 14px): описание — приглушённым цветом, ошибка — цветом */}
          {/* danger под ним, как на странице Checkbox макета. */}
          {Boolean(description) && (
            <Text className="tw:text-foreground-muted" id={descriptionId} size="xs">
              {description}
            </Text>
          )}
          {hasErrorMessage && (
            <Text className="tw:text-danger" id={errorId} size="xs">
              {errorMessage}
            </Text>
          )}
        </div>
      )}
    </div>
  )
}
