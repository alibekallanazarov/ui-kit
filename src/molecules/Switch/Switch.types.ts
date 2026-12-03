import type { InputHTMLAttributes, ReactNode, Ref } from 'react'

/**
 * Пропсы переключателя без подписи, иконки и размера: общие для `Switch` и `SwitchField`, который задаёт их сам.
 * `className` каждый описывает по-своему: он размещает разные корневые элементы. `required` не принимается, как у
 * Switch React Aria: переключатель применяет настройку сразу, а не проверяется при отправке формы. `readOnly` по HTML
 * на флажок не действует, а `role` заменил бы роль `switch`.
 */
export interface SwitchBaseProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'children' | 'readOnly' | 'required' | 'role' | 'size' | 'type'
> {
  /** Ссылка на DOM-элемент переключателя (`input`). */
  ref?: Ref<HTMLInputElement>
}

export interface SwitchProps extends SwitchBaseProps {
  /**
   * Иконка в бегунке — элемент `svg` с цветом `currentColor`: подсказывает, что включает переключатель. Размер (10px у
   * `lg` и `md`, 8px у `sm`) и цвет (чёрный у выключенного, accent у включённого) задаёт переключатель. Иконка
   * декоративная и скрыта от скринридеров: состояние они объявляют сами.
   */
  children?: ReactNode
  /**
   * Классы корневого элемента — для размещения переключателя: ширины, отступов. Стиль самого переключателя задают
   * пропсы.
   */
  className?: string
  /**
   * Подпись переключателя: что он включает. Служит доступным именем, щелчок по ней переключает. Без видимой подписи,
   * например в строке таблицы или в `SwitchField`, задайте `aria-label` или подпись с `htmlFor`.
   */
  label?: ReactNode
  /**
   * Размер переключателя и подписи: `sm` — в плотных списках и таблицах, `md` — в большинстве случаев, `lg` — для
   * заметной настройки и сенсорных экранов.
   */
  size?: SwitchSize
}

export type SwitchSize = 'lg' | 'md' | 'sm'
