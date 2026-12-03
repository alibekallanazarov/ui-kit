import { useId, useMemo, type ReactElement } from 'react'

import { cn } from 'cn'

import { RadioGroupContext } from '~/molecules/Radio/index.ts'

import { Text } from '~/atoms/Text/index.ts'

import { orientations, textClassName } from './RadioGroup.styles.ts'
import type { RadioGroupProps } from './RadioGroup.types.ts'

/**
 * Группа радиокнопок: выбор одного варианта из нескольких под общей подписью, с общими описанием и сообщением об ошибке
 * — способ оплаты, срок вклада, валюта перевода. Рисует `fieldset` с ролью `radiogroup`: подпись — его `legend` и
 * доступное имя группы, описание и ошибку связывает с группой через `aria-describedby`; `errorMessage` делает
 * ошибочными группу и все радиокнопки, `required` — обязательными, `disabled` блокирует радиокнопки и делает группу
 * полупрозрачной. Tab переводит фокус в группу, стрелки — между вариантами, сразу выбирая их. Состояние хранят сами
 * радиокнопки, как нативные поля: выбор задают их `checked` или `defaultChecked`, форма отправляет `value` выбранной по
 * общему `name`. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `fieldset`,
 * кроме `role`.
 *
 * - Подпись называет, что выбирают: «Способ оплаты», а не «Выберите вариант».
 * - Ошибку показывайте у группы, а не у отдельных радиокнопок: `errorMessage` у `Radio` внутри группы не задавайте.
 * - `orientation="horizontal"` — только для коротких подписей без описаний.
 *
 * Для одной настройки «включено или выключено» используйте `Checkbox` или `Switch`, для нескольких независимых
 * вариантов — `CheckboxGroup`.
 *
 * @summary Группа радиокнопок с подписью, описанием и общей ошибкой, в столбец или в строку
 */
export function RadioGroup({
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  children,
  className,
  description,
  errorMessage,
  label,
  orientation = 'vertical',
  ref,
  required = false,
  ...props
}: RadioGroupProps): ReactElement {
  const descriptionId = useId()
  const errorId = useId()
  // Пустое сообщение ('', null, undefined) ошибкой не считается: так ошибку из состояния формы можно передавать как
  // есть. aria-invalid потребителя дополняет errorMessage, а не перекрывает: иначе группу с сообщением об ошибке
  // скринридер считал бы корректной. Остальные значения aria-invalid потребителя (false, 'grammar') передаются как
  // есть, ошибочной группу делает только true. Описание и ошибка дополняют aria-describedby потребителя, а не заменяют
  // его.
  const hasErrorMessage = Boolean(errorMessage)
  const invalid = hasErrorMessage || String(ariaInvalid) === 'true'
  const describedBy =
    [description ? descriptionId : undefined, hasErrorMessage ? errorId : undefined, ariaDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined
  const groupErrorId = hasErrorMessage ? errorId : undefined
  const group = useMemo(() => ({ errorId: groupErrorId, invalid, required }), [groupErrorId, invalid, required])

  return (
    // fieldset передаёт disabled всем радиокнопкам сам. Отступ между частями — 16px, как в макете; legend стоит над
    // содержимым fieldset вне его потока, поэтому отступы заданы частям, а не через gap. min-w-0 снимает ширину
    // fieldset по умолчанию (min-content), чтобы группа сужалась вместе с контейнером. Именованная группа radio-group
    // даёт тексту состояние fieldset; имя не даёт спутать её с группой Tailwind у предка. Роль radiogroup (ARIA in HTML
    // разрешает её у fieldset) вместо неявной group — ради aria-invalid и aria-required: по ARIA 1.2 их поддерживает
    // radiogroup, а не group и не radio.
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={hasErrorMessage || ariaInvalid}
      aria-required={required || undefined}
      className={cn('tw:group/radio-group tw:min-w-0', className)}
      ref={ref}
      role="radiogroup"
      {...props}
    >
      {/* Стиль Body sm medium, как у Label: подпись группы — legend, а не Label (label), потому что подписывает */}
      {/* группу, а не одно поле. Звёздочка — как у Label: отступ 4px, скрыта от скринридеров, они сообщают об */}
      {/* обязательности по aria-required группы и required радиокнопок. */}
      {Boolean(label) && (
        <legend className={textClassName}>
          <Text as="span" className={invalid ? 'tw:text-danger' : 'tw:text-foreground'} size="sm" weight="medium">
            {label}
            {required && (
              <span aria-hidden="true" className="tw:ms-1 tw:text-danger">
                *
              </span>
            )}
          </Text>
        </legend>
      )}
      {/* Стиль Body xs (12px/20px) приглушённым цветом, сразу под подписью, как в макете. */}
      {Boolean(description) && (
        <Text className={cn('tw:text-foreground-muted', textClassName)} id={descriptionId} size="xs">
          {description}
        </Text>
      )}
      {/* Отступ над радиокнопками — только если над ними есть подпись или описание. */}
      <div className={cn('tw:not-first:mt-4', orientations[orientation])}>
        <RadioGroupContext value={group}>{children}</RadioGroupContext>
      </div>
      {/* По макету ошибка стоит под радиокнопками и не заменяет описание: оно остаётся под подписью. */}
      {hasErrorMessage && (
        <Text className={cn('tw:mt-4 tw:text-danger', textClassName)} id={errorId} size="xs">
          {errorMessage}
        </Text>
      )}
    </fieldset>
  )
}
