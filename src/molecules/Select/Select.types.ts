import type { FocusEvent, HTMLAttributes, ReactNode, Ref } from 'react'

import type { Key } from 'react-aria-components'

import type { LabelProps } from '~/atoms/Label/index.ts'

/** Пропсы подписи, кнопки и сообщения `Select` — те же, что у корня. */
export interface SelectFieldProps {
  /** `id` описаний потребителя: дополняют подсказку и ошибку в `aria-describedby` кнопки. */
  'aria-describedby'?: string
  /** Подсказка под полем. */
  description?: ReactNode
  /** Сообщение об ошибке; если не задано, при ошибке встроенной проверки формы — её текст от браузера. */
  errorMessage?: ReactNode
  /** Подпись поля. */
  label: ReactNode
  /** Обязательное поле: звёздочка у подписи. */
  required: boolean
  /** Вариант оформления кнопки поля. */
  variant: SelectVariant
}
// Атрибуты — те, что ListBoxItem React Aria передаёт элементу (GlobalDOMAttributes, кроме onClick: щелчок обрабатывает
// он сам, а выбор сообщает onChange у Select), а не все атрибуты div: остальные он отбрасывает.
export interface SelectItemProps
  extends
    Omit<GlobalDOMAttributes<HTMLDivElement>, 'onClick'>,
    Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Подпись варианта. Её же показывает поле, когда вариант выбран. */
  children: ReactNode
  /** Заблокировать вариант: его нельзя выбрать ни щелчком, ни с клавиатуры. */
  disabled?: boolean
  /** Ключ варианта: его получают `onChange` и `value` у `Select` и форма (`name`). */
  id: Key
  /** Ссылка на DOM-элемент варианта (элемент с ролью `option`). */
  ref?: Ref<HTMLDivElement>
  /**
   * Подпись варианта строкой — для поиска по первым буквам, когда `children` не строка. Без неё такой вариант
   * клавиатурой по буквам не найти.
   */
  textValue?: string
}
/** Пропсы подписи `Select`: атом `Label` с атрибутами, которые дал ей React Aria. */
export type SelectLabelProps = LabelProps

// Атрибуты — те, что Select React Aria передаёт в DOM, а не все атрибуты div: остальные он отбрасывает. Корень получает
// GlobalDOMAttributes и style, кнопка поля — id и атрибуты имени и описания (AriaLabelingProps); onBlur и onFocus
// (FocusableProps у Select React Aria) вызываются при фокусе кнопки и списка.
export interface SelectProps
  extends
    AriaLabelingProps,
    DOMProps,
    GlobalDOMAttributes<HTMLDivElement>,
    Pick<HTMLAttributes<HTMLDivElement>, 'style'> {
  /** Подсказка браузеру для автозаполнения значения, например `country`. */
  autoComplete?: string
  /** Варианты — `SelectItem`, при необходимости сгруппированные в `SelectSection`. */
  children?: ReactNode
  /** Классы корневого элемента — для размещения поля: ширины, отступов. Стиль самого поля задают пропсы. */
  className?: string
  /** Открыт ли список при первом рендере, без управления состоянием. */
  defaultOpen?: boolean
  /** Ключ (`id`) варианта, выбранного при первом рендере, без управления состоянием. */
  defaultValue?: Key | null
  /**
   * Подсказка под полем: из чего выбирать, на что влияет выбор. Связана с полем через `aria-describedby`. Пока поле
   * ошибочное, подсказка скрыта: на её месте сообщение об ошибке.
   */
  description?: ReactNode
  /** Заблокировать поле: список не открывается, поле пропускается при переходе по Tab. */
  disabled?: boolean
  /**
   * Сообщение об ошибке: что не так и как исправить. Пока оно задано, поле ошибочное: красные рамка и подпись,
   * сообщение вместо подсказки и в `aria-describedby`. Чтобы убрать ошибку, передайте `undefined` или пустую строку.
   */
  errorMessage?: ReactNode
  /** `id` формы, с которой отправляется значение, — для поля вне её элемента `form`. */
  form?: string
  /** Подпись поля: коротко, что выбирать. Всегда видна и служит доступным именем поля. */
  label: ReactNode
  /** Имя поля в данных формы: при отправке формы передаётся ключ выбранного варианта. */
  name?: string
  /** Вызывается, когда поле теряет фокус, — например, чтобы отметить поле формы затронутым. */
  onBlur?: (event: FocusEvent) => void
  /** Вызывается при выборе варианта; получает его ключ (`id`). */
  onChange?: (value: Key | null) => void
  /** Вызывается, когда поле получает фокус. */
  onFocus?: (event: FocusEvent) => void
  /** Вызывается при открытии и закрытии списка; получает новое состояние. */
  onOpenChange?: (open: boolean) => void
  /** Открыт ли список — для управления состоянием вместе с `onOpenChange`. */
  open?: boolean
  /** Текст в поле, пока вариант не выбран: что выбрать («Выберите валюту»), а не пример значения. */
  placeholder?: string
  /** Ссылка на DOM-элемент корня поля. */
  ref?: Ref<HTMLDivElement>
  /**
   * Обязательное поле: звёздочка у подписи, а форма не отправляется без выбора. При отправке без выбора фокус переходит
   * на это поле, если в форме нет других незаполненных обязательных полей (`Checkbox`, `Radio`, `TextField`): иначе
   * фокус получает первое из них, даже если оно ниже.
   */
  required?: boolean
  /** Ключ (`id`) выбранного варианта — для управления состоянием вместе с `onChange`; `null` — ничего не выбрано. */
  value?: Key | null
  /**
   * Вариант по фону, на котором стоит поле: `primary` — на фоне страницы, `secondary` — на приподнятых поверхностях: в
   * карточках, модальных окнах и панелях.
   */
  variant?: SelectVariant
}

// Атрибуты — те, что ListBoxSection React Aria передаёт элементу section, а не все: остальные он отбрасывает.
export interface SelectSectionProps
  extends GlobalDOMAttributes<HTMLElement>, Pick<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  /** Варианты группы — `SelectItem`. */
  children: ReactNode
  /** Ссылка на DOM-элемент группы (`section`). */
  ref?: Ref<HTMLElement>
  /** Заголовок группы: называет её для скринридера. */
  title: ReactNode
}

export type SelectVariant = 'primary' | 'secondary'

// Типы атрибутов React Aria (components.md) — через import(), а не import type: генератор манифеста Storybook 10.6.9
// разрешает импорты как модули JS, у @react-types/shared модуля нет (только типы), и разбор файла падает с «Cannot find
// module» — компонент остался бы в манифесте без пропсов.
type AriaLabelingProps = import('@react-types/shared').AriaLabelingProps

type DOMProps = import('@react-types/shared').DOMProps

type GlobalDOMAttributes<T> = import('@react-types/shared').GlobalDOMAttributes<T>
