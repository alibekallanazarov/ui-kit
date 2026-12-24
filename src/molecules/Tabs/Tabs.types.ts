import type { HTMLAttributes, ReactNode, Ref } from 'react'

import type { Key } from 'react-aria-components'

/** Диапазон прокрутки списка, в котором выбранная вкладка видна вне зоны растворения, в пикселях от начала. */
export interface ScrollRange {
  /** Наибольшая прокрутка: у края стоит начало вкладки. */
  max: number
  /** Наименьшая прокрутка: у края стоит конец вкладки. */
  min: number
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Имя списка вкладок для скринридера: о чём переключаются вкладки («Период выписки»). Обязательно, если над списком
   * нет видимого заголовка; с заголовком задайте вместо него `aria-labelledby`.
   */
  'aria-label'?: string
  /** `id` видимого заголовка, который называет список вкладок, — вместо `aria-label`. */
  'aria-labelledby'?: string
  /** Вкладки — `Tab`. */
  children?: ReactNode
  /** Ссылка на DOM-элемент плашки списка (обёртка элемента с ролью `tablist` и кнопок прокрутки). */
  ref?: Ref<HTMLDivElement>
}
/** Пропсы внутреннего шеврона прокрутки списка вкладок `TabListScrollButton`. */
export interface TabListScrollButtonProps {
  /** Положение и поворот шеврона. */
  className: string
  /** Прокручивает список. */
  onPress: () => void
}
// Атрибуты — те, что TabPanel React Aria передаёт элементу, а не все атрибуты div: остальные он отбрасывает.
export interface TabPanelProps
  extends GlobalDOMAttributes<HTMLDivElement>, Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Содержимое раздела. */
  children?: ReactNode
  /** `id` вкладки `Tab`, которая показывает эту панель. */
  id: Key
  /** Ссылка на DOM-элемент панели. */
  ref?: Ref<HTMLDivElement>
}

// Атрибуты — те, что Tab React Aria передаёт элементу (атрибуты имени и описания и GlobalDOMAttributes, кроме onClick:
// щелчок обрабатывает он сам, а выбор сообщает onSelectionChange у Tabs), а не все атрибуты div: остальные он
// отбрасывает.
export interface TabProps
  extends
    AriaLabelingProps,
    Omit<GlobalDOMAttributes<HTMLDivElement>, 'onClick'>,
    Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Подпись вкладки и иконка — элемент `svg` перед подписью или после неё (16px); `TabSeparator` — первым. */
  children?: ReactNode
  /** Заблокировать вкладку: её нельзя выбрать ни щелчком, ни с клавиатуры. */
  disabled?: boolean
  /** Ключ вкладки: по нему вкладка связана со своей `TabPanel`, его получают `onSelectionChange` и `selectedKey`. */
  id: Key
  /** Ссылка на DOM-элемент вкладки (элемент с ролью `tab`). */
  ref?: Ref<HTMLDivElement>
}

export type TabsAlign = 'center' | 'end' | 'start'

/** Значение контекста вкладок для их частей: вид, заданный на корне `Tabs`. */
export interface TabsContextValue {
  /** Выравнивание вкладок в списке: от него зависит выравнивание содержимого вкладки. */
  align: TabsAlign
  /** Растянуты ли вкладки на ширину списка: от него зависят ширина плашки и вкладок. */
  fullWidth: boolean
  /** Направление списка: от него зависят раскладка, индикатор и прокрутка. */
  orientation: TabsOrientation
  /** Иконка над подписью вкладки: от него зависят раскладка и отступы вкладки. */
  stacked: boolean
  /** Вид вкладок: от него зависят плашка, индикатор, отступы и разделители. */
  variant: TabsVariant
}

export interface TabSeparatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ссылка на DOM-элемент разделителя. */
  ref?: Ref<HTMLSpanElement>
}

export type TabsKeyboardActivation = 'automatic' | 'manual'

export type TabsOrientation = 'horizontal' | 'vertical'

// Атрибуты — те, что Tabs React Aria передаёт элементу, а не все атрибуты div: остальные он отбрасывает.
export interface TabsProps
  extends DOMProps, GlobalDOMAttributes<HTMLDivElement>, Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /**
   * Выравнивание подписи и иконки внутри вкладки; `start` подходит вертикальному списку, как меню на боковой панели.
   */
  align?: TabsAlign
  /** `TabList` и панели `TabPanel`. */
  children?: ReactNode
  /** Ключ вкладки, выбранной при первом рендере, без управления состоянием. По умолчанию — первая доступная. */
  defaultSelectedKey?: Key
  /** Заблокировать все вкладки. */
  disabled?: boolean
  /**
   * Растянуть список на ширину контейнера (поведение fill макета): вкладки делят её поровну. Без него список шириной с
   * вкладки (hug). В вертикальном списке не действует.
   */
  fullWidth?: boolean
  /**
   * Активация с клавиатуры: `automatic` — стрелки сразу выбирают вкладку; `manual` — стрелки только переводят фокус, а
   * выбирают Enter и пробел: для панелей, которые долго загружаются.
   */
  keyboardActivation?: TabsKeyboardActivation
  /** Вызывается при выборе вкладки; получает её `id`. */
  onSelectionChange?: (key: Key) => void
  /**
   * Направление списка: `horizontal` — вкладки в строку над панелью, `vertical` — в столбец слева от панели, как меню
   * разделов настроек.
   */
  orientation?: TabsOrientation
  /** Ссылка на DOM-элемент корня вкладок. */
  ref?: Ref<HTMLDivElement>
  /** Ключ выбранной вкладки — для управления состоянием вместе с `onSelectionChange`. */
  selectedKey?: Key
  /**
   * Иконка над подписью (ориентация vertical элемента вкладки в макете): вкладка выше, подпись переносится на несколько
   * строк. Для коротких списков с иконками, где подписи длиннее одного-двух слов.
   */
  stacked?: boolean
  /**
   * Вид: `primary` — вкладки на серой плашке, выбранная — на белой «таблетке» (основной вид); `secondary` — вкладки над
   * линией, выбранная подчёркнута цветом accent: для второго уровня навигации и плотных интерфейсов.
   */
  variant?: TabsVariant
}

export type TabsVariant = 'primary' | 'secondary'

// Типы атрибутов React Aria (components.md) — через import(), а не import type: генератор манифеста Storybook 10.6.9
// разрешает импорты как модули JS, у @react-types/shared модуля нет (только типы), и разбор файла падает с «Cannot find
// module» — компонент остался бы в манифесте без пропсов.
type AriaLabelingProps = import('@react-types/shared').AriaLabelingProps

type DOMProps = import('@react-types/shared').DOMProps

type GlobalDOMAttributes<T> = import('@react-types/shared').GlobalDOMAttributes<T>
