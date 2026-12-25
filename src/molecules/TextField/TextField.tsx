import { type ReactElement, useId } from 'react'

import { cn } from 'cn'

import { Input, type InputProps, TextFieldContext } from '~/atoms/Input/index.ts'
import { Label } from '~/atoms/Label/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import type { TextFieldProps } from './TextField.types.ts'

/**
 * Текстовое поле: подпись, поле ввода `Input` и подсказка или сообщение об ошибке под ним — для форм перевода, оплаты,
 * профиля. Связывает части сам: подпись — с полем через `htmlFor`, подсказку и ошибку — через `aria-describedby`;
 * `required` ставит звёздочку у подписи, `disabled` делает поле полупрозрачным целиком. Поле с иконкой, единицей
 * измерения или кнопкой — `InputGroup` с `InputGroupInput` в `children` вместо `Input`: `TextField` связывает части с
 * ним так же и передаёт ему свои атрибуты поля и `ref`, а `variant` — группе. Принимает `className` (объединяется со
 * стилем корневого элемента `div` через `cn`), а `ref` и остальные атрибуты передаёт элементу `input`: `autoComplete`,
 * `name`, `onChange`, `placeholder`, `value`.
 *
 * - Подсказку и сообщение об ошибке одновременно не показывайте: ошибка заменяет подсказку.
 * - Сообщение об ошибке объясняет, как её исправить: «Номер карты состоит из 16 цифр», а не «Неверное значение».
 * - `variant="secondary"` — для поля в карточке, модальном окне или панели.
 *
 * Для поля без видимой подписи, например поиска в шапке таблицы, используйте `Input` с `aria-label` или `InputGroup` с
 * `aria-label` у `InputGroupInput`.
 *
 * @summary Поле ввода с подписью, подсказкой и сообщением об ошибке
 */
export function TextField({
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  children,
  className,
  description,
  errorMessage,
  id,
  label,
  required,
  ...props
}: TextFieldProps): ReactElement {
  const generatedId = useId()
  const messageId = useId()
  const inputId = id ?? generatedId
  // Пустое сообщение ('', null, undefined) ошибкой не считается: так ошибку из состояния формы можно передавать как
  // есть. aria-invalid потребителя дополняет errorMessage, а не перекрывает: иначе поле с сообщением об ошибке
  // скринридер считал бы корректным. Остальные значения aria-invalid потребителя (false, 'grammar') передаются как
  // есть, ошибочным поле делает только true. Подсказку заменяет только сообщение: без него она остаётся под полем.
  const hasErrorMessage = Boolean(errorMessage)
  const message = hasErrorMessage ? errorMessage : description
  // Сообщение под полем дополняет описание, переданное потребителем, а не заменяет его.
  const describedBy = [message ? messageId : undefined, ariaDescribedBy].filter(Boolean).join(' ') || undefined
  // Атрибуты поля: их получает Input по умолчанию, а InputGroup в children читает их из контекста. Значение без
  // useMemo: в нём остальные атрибуты из props, которые — новый объект при каждом рендере.
  const inputProps: InputProps = {
    'aria-describedby': describedBy,
    'aria-invalid': hasErrorMessage || ariaInvalid,
    id: inputId,
    required,
    ...props,
  }

  return (
    // Промежуток 4px между подписью, полем и сообщением — как в макете. Именованная группа text-field даёт подписи и
    // сообщению состояние поля: блокировку (has-[input:disabled]) — от пропа disabled и от disabled у fieldset вокруг
    // поля, ошибку подписи (has-[input[aria-invalid=true]]) — от aria-invalid и errorMessage TextField и от своего
    // aria-invalid поля InputGroupInput, которого TextField не видит; только input — чтобы заблокированная кнопка в
    // суффиксе InputGroup не делала поле заблокированным на вид; имя не даёт спутать группу с группой Tailwind у
    // предка. Длинное слово подписи и сообщения переносится.
    <div className={cn('tw:group/text-field tw:flex tw:flex-col tw:gap-1 tw:wrap-anywhere', className)}>
      {/* Заблокированное поле макет делает полупрозрачным целиком; Input и InputGroup — уже сами, поэтому */}
      {/* непрозрачность задана подписи и сообщению отдельно, а не корневому элементу: иначе поле было бы прозрачнее */}
      {/* остального (25%). Наведение на подпись даёт полю :hover, поэтому подпись заблокированного поля, как и само */}
      {/* поле, пропускает наведение и щелчок: иначе поле меняло бы фон. */}
      <Label
        className="tw:group-has-[input:disabled]/text-field:pointer-events-none tw:group-has-[input:disabled]/text-field:opacity-50 tw:group-has-[input[aria-invalid=true]]/text-field:text-danger"
        htmlFor={inputId}
        required={required}
      >
        {label}
      </Label>
      <TextFieldContext value={inputProps}>{children ?? <Input {...inputProps} />}</TextFieldContext>
      {/* Стиль Body xs (12px/20px): подсказка — приглушённым цветом, ошибка — цветом danger. */}
      {Boolean(message) && (
        <Text
          className={cn(
            'tw:group-has-[input:disabled]/text-field:opacity-50',
            hasErrorMessage ? 'tw:text-danger' : 'tw:text-foreground-muted',
          )}
          id={messageId}
          size="xs"
        >
          {message}
        </Text>
      )}
    </div>
  )
}
