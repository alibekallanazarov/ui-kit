import { useId, type ReactElement } from 'react'

import { cn } from 'cn'

import { Switch } from '~/molecules/Switch/index.ts'

import { Label } from '~/atoms/Label/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import type { SwitchFieldProps } from './SwitchField.types.ts'

/**
 * Строка настройки: подпись и описание слева, переключатель `Switch` справа — для списка настроек в профиле, карточке
 * или панели: уведомления, лимиты, способы входа. Связывает части сам: подпись — с переключателем через `htmlFor`,
 * описание — через `aria-describedby`; `disabled` делает строку полупрозрачной целиком. Занимает ширину контейнера,
 * длинный текст переносится, переключатель остаётся у первой строки подписи. Принимает `className` (объединяется со
 * стилем корневого элемента `div` через `cn`), а `ref` и остальные атрибуты, кроме `readOnly`, `required`, `role`,
 * `size` и `type`, передаёт элементу `input` переключателя: `checked`, `defaultChecked`, `name`, `onChange`, `value`.
 *
 * - Описание объясняет последствия: «Пришлём SMS о каждом списании», а не повторяет подпись.
 * - Строки одного списка располагайте друг под другом в одном контейнере, чтобы переключатели стояли в столбец.
 *
 * Для переключателя с подписью справа, без описания, используйте `Switch`.
 *
 * @summary Строка настройки с подписью, описанием и переключателем справа
 */
export function SwitchField({
  'aria-describedby': ariaDescribedBy,
  className,
  description,
  id,
  label,
  ...props
}: SwitchFieldProps): ReactElement {
  const generatedId = useId()
  const descriptionId = useId()
  const switchId = id ?? generatedId
  // Описание дополняет aria-describedby потребителя, а не заменяет его.
  const describedBy = [description ? descriptionId : undefined, ariaDescribedBy].filter(Boolean).join(' ') || undefined

  return (
    // Промежуток 16px между текстом и переключателем — как в макете. Именованная группа switch-field даёт тексту
    // состояние переключателя (has-disabled): от пропа disabled и от disabled у fieldset вокруг строки; имя не даёт
    // спутать её с группой Tailwind у предка.
    <div className={cn('tw:group/switch-field tw:flex tw:gap-4', className)}>
      {/* Текст занимает остаток строки и переносит длинные слова. Заблокированную строку макет делает */}
      {/* полупрозрачной целиком; Switch — уже сам, поэтому непрозрачность задана тексту отдельно, а не корневому */}
      {/* элементу: иначе переключатель был бы прозрачнее текста (25%). Наведение на подпись даёт переключателю */}
      {/* :hover, поэтому текст заблокированной строки, как и сам переключатель, пропускает наведение и щелчок. */}
      <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:wrap-anywhere tw:group-has-disabled/switch-field:pointer-events-none tw:group-has-disabled/switch-field:opacity-50">
        <Label className="tw:cursor-pointer" htmlFor={switchId}>
          {label}
        </Label>
        {/* Стиль Body xs (12px/20px) приглушённым цветом, как в макете. */}
        {Boolean(description) && (
          <Text className="tw:text-foreground-muted" id={descriptionId} size="xs">
            {description}
          </Text>
        )}
      </div>
      {/* Размер md — единственный в строке настройки макета (SwitchGroup): высота его ячейки равна строке подписи */}
      {/* (24px). */}
      <Switch aria-describedby={describedBy} id={switchId} {...props} />
    </div>
  )
}
