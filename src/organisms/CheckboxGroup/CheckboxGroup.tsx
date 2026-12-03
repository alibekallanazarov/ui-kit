import { useId, type ReactElement } from 'react'

import { cn } from 'cn'

import { CheckboxGroupErrorContext } from '~/molecules/Checkbox/index.ts'

import { Text } from '~/atoms/Text/index.ts'

import { orientations, textClassName } from './CheckboxGroup.styles.ts'
import type { CheckboxGroupProps } from './CheckboxGroup.types.ts'

/**
 * Группа флажков: несколько связанных флажков `Checkbox` под общей подписью, с общими описанием и сообщением об ошибке
 * — каналы уведомлений, типы операций в выписке, счета для автоплатежа. Рисует `fieldset`: подпись — его `legend` и
 * доступное имя группы, описание и ошибку связывает с группой через `aria-describedby`; `errorMessage` делает
 * ошибочными все флажки, `disabled` блокирует их все и делает группу полупрозрачной. Состояние хранят сами флажки, как
 * нативные поля: форма отправляет отмеченные по их `name` и `value`. Принимает `className` (объединяется со стилем
 * через `cn`) и остальные атрибуты элемента `fieldset`, кроме `aria-invalid`.
 *
 * - Подпись называет, что выбирают: «Куда присылать чеки», а не «Выберите варианты».
 * - Ошибку показывайте у группы, а не у отдельных флажков: `errorMessage` у `Checkbox` внутри группы не задавайте.
 * - `orientation="horizontal"` — только для коротких подписей без описаний.
 *
 * Для одного флажка используйте `Checkbox`. Для выбора одного варианта из нескольких — `RadioGroup`, для настроек,
 * которые включаются сразу, без отправки формы, — `SwitchField`.
 *
 * @summary Группа флажков с подписью, описанием и общей ошибкой, в столбец или в строку
 */
export function CheckboxGroup({
  'aria-describedby': ariaDescribedBy,
  children,
  className,
  description,
  errorMessage,
  label,
  orientation = 'vertical',
  ref,
  ...props
}: CheckboxGroupProps): ReactElement {
  const descriptionId = useId()
  const errorId = useId()
  // Пустое сообщение ('', null, undefined) ошибкой не считается: так ошибку из состояния формы можно передавать как
  // есть. Описание и ошибка дополняют aria-describedby потребителя, а не заменяют его.
  const invalid = Boolean(errorMessage)
  const describedBy =
    [description ? descriptionId : undefined, invalid ? errorId : undefined, ariaDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    // fieldset передаёт disabled всем флажкам сам. Отступ между частями — 16px, как в макете; legend стоит над
    // содержимым fieldset вне его потока, поэтому отступы заданы частям, а не через gap. min-w-0 снимает ширину
    // fieldset по умолчанию (min-content), чтобы группа сужалась вместе с контейнером. Именованная группа
    // checkbox-group даёт тексту состояние fieldset; имя не даёт спутать её с группой Tailwind у предка.
    <fieldset
      aria-describedby={describedBy}
      className={cn('tw:group/checkbox-group tw:min-w-0', className)}
      ref={ref}
      {...props}
    >
      {/* Стиль Body sm medium, как у Label: подпись группы — legend, а не Label (label), потому что подписывает */}
      {/* группу, а не одно поле. */}
      {Boolean(label) && (
        <legend className={textClassName}>
          <Text as="span" className={invalid ? 'tw:text-danger' : 'tw:text-foreground'} size="sm" weight="medium">
            {label}
          </Text>
        </legend>
      )}
      {/* Стиль Body xs (12px/20px) приглушённым цветом, сразу под подписью, как в макете. */}
      {Boolean(description) && (
        <Text className={cn('tw:text-foreground-muted', textClassName)} id={descriptionId} size="xs">
          {description}
        </Text>
      )}
      {/* Отступ над флажками — только если над ними есть подпись или описание. */}
      <div className={cn('tw:not-first:mt-4', orientations[orientation])}>
        <CheckboxGroupErrorContext value={invalid ? errorId : undefined}>{children}</CheckboxGroupErrorContext>
      </div>
      {/* По макету ошибка стоит под флажками и не заменяет описание: оно остаётся под подписью. */}
      {invalid && (
        <Text className={cn('tw:mt-4 tw:text-danger', textClassName)} id={errorId} size="xs">
          {errorMessage}
        </Text>
      )}
    </fieldset>
  )
}
