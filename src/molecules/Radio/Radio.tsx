import { use, useId, type ReactElement } from 'react'

import { cn } from 'cn'

import { Label } from '~/atoms/Label/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import { RadioGroupContext } from './Radio.context.ts'
import { variants } from './Radio.styles.ts'
import type { RadioProps } from './Radio.types.ts'

/**
 * Радиокнопка: один вариант из нескольких взаимоисключающих — способ оплаты, срок вклада, валюта перевода. Рисует
 * нативный `input type="radio"` с подписью, описанием и сообщением об ошибке и связывает их сам: подпись — через
 * `htmlFor`, описание и ошибку — через `aria-describedby`; `disabled` делает радиокнопку полупрозрачной целиком.
 * Радиокнопки с одним `name` образуют группу: выбор одной снимает выбор с остальных, Tab переводит фокус в группу, а
 * стрелки — между вариантами, сразу выбирая их. Выбирается щелчком по радиокнопке или подписи. Принимает `className`
 * (объединяется со стилем корневого элемента `div` через `cn`), а `ref` и остальные атрибуты передаёт элементу `input`,
 * кроме `readOnly` и `type`: `checked`, `defaultChecked`, `name`, `onChange`, `value`.
 *
 * - Давайте всем радиокнопкам группы одно `name` и разные `value`: форма отправит `value` выбранной.
 * - Подпись называет вариант: «Картой», «Наличными при получении».
 * - Выбор по умолчанию (`defaultChecked`) задавайте, только если один вариант подходит большинству.
 *
 * Для радиокнопок под общей подписью, с общими описанием, ошибкой и обязательностью используйте `RadioGroup`. Для одной
 * настройки «включено или выключено» — `Checkbox` или `Switch`, для нескольких независимых вариантов — `CheckboxGroup`.
 *
 * @summary Радиокнопка с подписью, описанием и сообщением об ошибке
 */
export function Radio({
  'aria-describedby': ariaDescribedBy,
  className,
  description,
  errorMessage,
  id,
  label,
  ref,
  required,
  variant = 'primary',
  ...props
}: RadioProps): ReactElement {
  const group = use(RadioGroupContext)
  const generatedId = useId()
  const descriptionId = useId()
  const errorId = useId()
  const inputId = id ?? generatedId
  // Пустое сообщение ('', null, undefined) ошибкой не считается: так ошибку из состояния формы можно передавать как
  // есть. Ошибочный вид радиокнопке дают errorMessage, ошибка RadioGroup вокруг неё (сообщение тогда показывает группа)
  // и aria-invalid="true" потребителя. Сама радиокнопка aria-invalid не получает: по ARIA 1.2 его поддерживает роль
  // radiogroup, а не radio, поэтому ошибку группы скринридеру сообщает RadioGroup, а ошибку отдельной радиокнопки —
  // сообщение в aria-describedby. aria-invalid потребителя передаётся полю как есть, в составе props.
  const hasErrorMessage = Boolean(errorMessage)
  const invalid = hasErrorMessage || group.invalid || String(props['aria-invalid']) === 'true'
  // По макету ошибка не заменяет описание, а стоит под ним; оба, как и сообщение об ошибке группы, дополняют
  // aria-describedby потребителя.
  const describedBy =
    [description ? descriptionId : undefined, hasErrorMessage ? errorId : undefined, group.errorId, ariaDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    // Промежуток 12px между радиокнопкой и текстом — как в макете. Заблокированную радиокнопку макет делает
    // полупрозрачной целиком: круг, точку, подпись и сообщения, — поэтому непрозрачность задана корневому элементу.
    // Наведение на подпись даёт полю :hover, поэтому заблокированная радиокнопка пропускает наведение и щелчок целиком,
    // вместе с подписью: иначе круг менял бы цвет. Вариант has-disabled срабатывает и от disabled у fieldset вокруг
    // радиокнопки (RadioGroup), когда пропа disabled у самой радиокнопки нет.
    <div className={cn('tw:flex tw:gap-3 tw:has-disabled:pointer-events-none tw:has-disabled:opacity-50', className)}>
      {/* Поле, круг и точка — в одной ячейке сетки, друг над другом; высота ячейки — строка подписи (24px), поэтому */}
      {/* радиокнопка стоит по центру её первой строки. isolate замыкает z-index поля внутри радиокнопки. */}
      <div className="tw:isolate tw:grid tw:h-6 tw:shrink-0 tw:place-items-center tw:*:col-start-1 tw:*:row-start-1">
        {/* Само поле прозрачное и больше круга: область нажатия 24×24px — минимум WCAG 2.5.8, как у Checkbox. */}
        {/* Отрицательный отступ оставляет в раскладке 16px, z-10 кладёт поле поверх круга и точки; */}
        {/* pointer-events-none заблокированного поля наследуется от корня. required группы дополняет required самой */}
        {/* радиокнопки. */}
        <input
          aria-describedby={describedBy}
          className="tw:peer tw:relative tw:z-10 tw:-m-1 tw:size-6 tw:cursor-pointer tw:appearance-none tw:opacity-0"
          id={inputId}
          ref={ref}
          required={group.required || required}
          type="radio"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            // Общее для обоих вариантов: круг 16px и кольцо фокуса Focus Ring (с зазором цвета background, как у
            // Checkbox). Кольцо — тень, а в режиме принудительных цветов (контрастные темы Windows) теней нет:
            // outline-hidden в этом режиме рисует прозрачный контур, которому браузер даёт системный цвет, — так фокус
            // виден и там, хотя само поле прозрачно.
            'tw:size-4 tw:rounded-full tw:border tw:transition tw:peer-focus-visible:ring-2 tw:peer-focus-visible:ring-focus-ring tw:peer-focus-visible:ring-offset-2 tw:peer-focus-visible:ring-offset-background tw:peer-focus-visible:outline-hidden tw:motion-reduce:transition-none',
            variants[variant],
            // Ошибочная радиокнопка — красная рамка и при наведении, выбранная ошибочная — заливка danger и при
            // наведении, как у Checkbox (иначе её перекрыла бы заливка наведения варианта той же специфичности, и
            // выбранная выглядела бы невыбранной). Обычная — прозрачная рамка field-border, выбранная — заливка accent
            // (при наведении accent-hover).
            invalid
              ? 'tw:border-danger tw:peer-checked:bg-danger tw:peer-checked:peer-hover:bg-danger'
              : 'tw:border-field-border tw:peer-checked:bg-accent tw:peer-hover:border-field-border-hover tw:peer-checked:peer-hover:bg-accent-hover',
          )}
        />
        {/* Точка выбранной радиокнопки — 6px цвета accent-foreground (у ошибочной — danger-foreground) с тенью из */}
        {/* макета. У невыбранной она 2px и прозрачна: выбор увеличивает и проявляет её. relative рисует точку */}
        {/* поверх круга: у круга primary backdrop-filter, такой элемент рисуется над соседями без позиционирования. */}
        {/* Точка — svg с forced-color-adjust-auto, как иконки Checkbox: в режиме принудительных цветов заливку */}
        {/* круга браузер заменяет фоном Canvas, а svg с auto красит системным цветом текста, и выбранную */}
        {/* радиокнопку видно. */}
        <svg
          aria-hidden="true"
          className={cn(
            'tw:relative tw:size-1.5 tw:scale-33 tw:rounded-full tw:opacity-0 tw:shadow-[0_1px_1px_0_#0000000d] tw:transition tw:forced-color-adjust-auto tw:peer-checked:scale-100 tw:peer-checked:opacity-100 tw:motion-reduce:transition-none',
            invalid ? 'tw:text-danger-foreground' : 'tw:text-accent-foreground',
          )}
          fill="currentColor"
          viewBox="0 0 6 6"
        >
          <circle cx="3" cy="3" r="3" />
        </svg>
      </div>
      {(Boolean(label) || Boolean(description) || hasErrorMessage) && (
        // Колонка текста занимает остаток строки и переносит длинные слова, как в макете.
        <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:wrap-break-word">
          {/* Звёздочки у подписи нет, как в макете: обязателен выбор в группе, а не эта радиокнопка, и звёздочку */}
          {/* ставит подпись RadioGroup. */}
          {Boolean(label) && (
            <Label className={cn('tw:cursor-pointer', invalid && 'tw:text-danger')} htmlFor={inputId}>
              {label}
            </Label>
          )}
          {/* Стиль Body xs (12px/20px), как у общего компонента Description & ErrorMessage макета: описание — */}
          {/* приглушённым цветом, ошибка — цветом danger под ним. */}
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
