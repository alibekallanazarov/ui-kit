import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'

// Двенадцать положений arrowPosition макета (стрелка — на стороне подсказки, обращённой к элементу). Стороны по
// горизонтали — логические end и start React Aria: в локали справа налево они меняются местами.
export type TooltipPlacement =
  | 'bottom'
  | 'bottom end'
  | 'bottom start'
  | 'end'
  | 'end bottom'
  | 'end top'
  | 'start'
  | 'start bottom'
  | 'start top'
  | 'top'
  | 'top end'
  | 'top start'
// Атрибуты — те, что Tooltip React Aria объявляет в типах и передаёт элементу div, а не все: остальные он отбрасывает.
// id он тоже передаёт, но в его типах id нет, поэтому не принимается.
export interface TooltipProps
  extends GlobalDOMAttributes<HTMLDivElement>, Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Не принимается: скринридер читает текст подсказки как описание элемента, а имя подменило бы этот текст. */
  'aria-label'?: never
  /** Не принимается по той же причине, что `aria-label`. */
  'aria-labelledby'?: never
  /** Текст подсказки — одна-две короткие строки; строка шире 320px переносится. */
  children?: ReactNode
  /**
   * Инверсный стиль: тёмная подсказка в светлой теме и светлая в тёмной — для подсказок над поверхностями, на которых
   * обычная плохо читается, или когда нужен больший контраст.
   */
  inverse?: boolean
  /** Расстояние от элемента до подсказки в пикселях; по умолчанию 3, а со стрелкой — 7 (стрелка выступает на 6px). */
  offset?: number
  /**
   * Положение относительно элемента: сторона (`bottom`, `end` — справа, `start` — слева, `top`; в локали справа налево
   * `end` и `start` меняются местами) и выравнивание вдоль неё (`end` или `start` у `bottom` и `top`, `bottom` или
   * `top` у `end` и `start`), без выравнивания — по центру. Если с этой стороны не хватает места, подсказка переходит
   * на противоположную.
   */
  placement?: TooltipPlacement
  /** Ссылка на DOM-элемент подсказки (`div` с ролью `tooltip`). */
  ref?: Ref<HTMLDivElement>
  /** Показывать ли стрелку, которая указывает на центр элемента. */
  showArrow?: boolean
}

/** Пропсы элемента подсказки — внутренней части `TooltipTrigger`. */
export interface TooltipTriggerElementProps {
  /** Элемент, к которому относится подсказка: от его `aria-describedby` и `disabled` зависит, что он получит. */
  children: TooltipTriggerProps['children'][0]
}

export type TooltipTriggerMode = 'focus' | 'hover'

export interface TooltipTriggerProps {
  /**
   * Ровно два элемента: элемент, к которому относится подсказка (`Button`, `Link` или другой элемент, который получает
   * фокус и передаёт `ref` и атрибуты DOM-элементу), и `Tooltip`.
   */
  // Тип элемента — тот, что принимает Focusable React Aria (DOMAttributes из @react-types/shared, с атрибутами ARIA:
  // TooltipTrigger дополняет его aria-describedby). Проверяется только число детей: JSX-выражение имеет тип
  // ReactElement<any, any>, и тип элемента TypeScript не сужает.
  children: [trigger: ReactElement<DOMAttributes, string>, tooltip: ReactElement]
  /** Задержка в миллисекундах, через которую подсказка исчезает после ухода указателя. */
  closeDelay?: number
  /** Открыта ли подсказка при первом рендере, без управления состоянием. */
  defaultOpen?: boolean
  /**
   * Задержка в миллисекундах, через которую подсказка появляется при наведении. При фокусе с клавиатуры и сразу после
   * другой подсказки она появляется без задержки.
   */
  delay?: number
  /** Не показывать подсказку; сам элемент при этом работает как обычно. */
  disabled?: boolean
  /** Вызывается при открытии и закрытии подсказки; получает новое состояние. */
  onOpenChange?: (open: boolean) => void
  /** Открыта ли подсказка — для управления состоянием вместе с `onOpenChange`. */
  open?: boolean
  /**
   * Что открывает подсказку: `focus` — только фокус с клавиатуры, когда подсказка при наведении мешала бы; `hover` —
   * наведение указателя и фокус с клавиатуры.
   */
  trigger?: TooltipTriggerMode
}

// Типы атрибутов React Aria (components.md) — через import(), а не import type: генератор манифеста Storybook 10.6.9
// разрешает импорты как модули JS, у @react-types/shared модуля нет (только типы), и разбор файла падает с «Cannot find
// module» — компонент остался бы в манифесте без пропсов.
type DOMAttributes = import('@react-types/shared').DOMAttributes

type GlobalDOMAttributes<T> = import('@react-types/shared').GlobalDOMAttributes<T>
