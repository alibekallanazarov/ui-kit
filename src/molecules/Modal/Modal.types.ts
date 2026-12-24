import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'

import type { AvatarColor } from '~/atoms/Avatar/index.ts'
import type { CloseButtonProps } from '~/atoms/CloseButton/index.ts'

export type ModalBackdrop = 'blur' | 'opaque' | 'transparent'
export interface ModalBodyProps extends HTMLAttributes<HTMLDivElement> {
  /** Ссылка на DOM-элемент тела окна. */
  ref?: Ref<HTMLDivElement>
}
export type ModalCloseButtonProps = CloseButtonProps
export type ModalFooterOrientation = 'horizontal' | 'vertical'

export interface ModalFooterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Расположение кнопок (тип подвала макета): `horizontal` — в строку справа на широком экране и в столбец на узком (до
   * 640px); `vertical` — в столбец на всю ширину на любом экране, чтобы выделить действия или уместить длинные подписи.
   * В столбце главное действие оказывается сверху: ставьте кнопки в порядке строки — второстепенную, затем главную.
   */
  orientation?: ModalFooterOrientation
  /** Ссылка на DOM-элемент подвала. */
  ref?: Ref<HTMLDivElement>
}

export type ModalHeaderAlign = 'center' | 'start'

export interface ModalHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Выравнивание иконки и заголовка (тип шапки макета): `center` — по центру, для подтверждений и коротких сообщений о
   * результате, вместе с текстом `ModalBody` после шапки; `start` — по левому краю, для информационных окон и окон с
   * длинным содержимым.
   */
  align?: ModalHeaderAlign
  /** Ссылка на DOM-элемент шапки. */
  ref?: Ref<HTMLDivElement>
}

export interface ModalHeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Ссылка на DOM-элемент заголовка. */
  ref?: Ref<HTMLHeadingElement>
}

export interface ModalIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  /** Не принимается: иконка скрыта от скринридера, окно называет заголовок `ModalHeading`. */
  'aria-label'?: never
  /** Не принимается по той же причине, что `aria-label`. */
  'aria-labelledby'?: never
  /** Иконка — элемент `svg`; окно задаёт ей размер 16px. */
  children?: ReactNode
  /**
   * Цвет по смыслу окна: `default` — нейтральный, на серой подложке; `accent`, `success`, `warning` и `danger` — на
   * бледной подложке своего цвета: новое, успех, предупреждение, разрушительное действие.
   */
  color?: AvatarColor
  /** Ссылка на DOM-элемент иконки. */
  ref?: Ref<HTMLSpanElement>
}

export type ModalPlacement = 'auto' | 'bottom' | 'center' | 'top'

// Атрибуты — те, что Dialog React Aria передаёт элементу section, а не все: остальные он отбрасывает. role он передал
// бы (useDialog), но его нет: роль alertdialog — компонент AlertDialog, которого в библиотеке нет.
export interface ModalProps
  extends
    AriaLabelingProps,
    DOMProps,
    GlobalDOMAttributes<HTMLElement>,
    Pick<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  /**
   * Подложка под окном: `blur` — затемнение с размытием страницы, `opaque` — затемнение, `transparent` — без них, когда
   * страница под окном должна оставаться видимой.
   */
  backdrop?: ModalBackdrop
  /**
   * Содержимое окна: `ModalCloseButton`, `ModalHeader`, `ModalBody`, `ModalFooter`. Функция получает `close` — она
   * закрывает окно, например по кнопке «Отмена» в подвале.
   */
  children?: ((renderProps: ModalRenderProps) => ReactNode) | ReactNode
  /**
   * Закрывать ли окно щелчком по подложке. Выключайте, если закрытие без решения потеряет данные пользователя или
   * действие обязательно.
   */
  dismissable?: boolean
  /**
   * Не закрывать окно клавишей Escape. Задавайте вместе с `dismissable={false}`, когда без решения закрыть окно нельзя.
   */
  keyboardDismissDisabled?: boolean
  /** Вызывается при открытии и закрытии окна без `ModalTrigger`; получает новое состояние. */
  onOpenChange?: (open: boolean) => void
  /**
   * Открыто ли окно без `ModalTrigger`: для окна, которое открывает не кнопка, а событие (истёк сеанс, пришёл ответ
   * сервера). Внутри `ModalTrigger` состояние задаётся на нём.
   */
  open?: boolean
  /**
   * Положение окна по вертикали: `auto` — внизу экрана на узком экране (до 640px, ближе к пальцу) и по центру на
   * широком; `bottom`, `center` и `top` — на любом экране.
   */
  placement?: ModalPlacement
  /** Ссылка на DOM-элемент окна (`section` с ролью `dialog`). */
  ref?: Ref<HTMLElement>
  /**
   * Прокрутка длинного содержимого: `inside` — окно не выше экрана, прокручивается `ModalBody`, а шапка и подвал
   * остаются на месте; `outside` — окно растёт по содержимому и прокручивается вместе с подложкой; страница под ней не
   * прокручивается.
   */
  scroll?: ModalScroll
  /**
   * Размер окна: `xs`, `sm`, `md` и `lg` — ширина 320, 480, 640 и 800px (на экране уже 640px — во всю ширину с отступом
   * 16px); `cover` — почти весь экран с отступом 16px на узком экране и 40px на широком; `full` — весь экран без
   * скруглений и тени, для пошаговых сценариев.
   */
  size?: ModalSize
}

export interface ModalRenderProps {
  /** Закрывает окно. */
  close: () => void
}

export type ModalScroll = 'inside' | 'outside'

export type ModalSize = 'cover' | 'full' | 'lg' | 'md' | 'sm' | 'xs'

export interface ModalTriggerProps {
  /**
   * Ровно два элемента: кнопка, которая открывает окно (`Button` или другой элемент, который передаёт `ref` и атрибуты
   * DOM-элементу с ролью кнопки), и `Modal`.
   */
  // Тип кнопки — тот, что принимает Pressable React Aria (DOMAttributes из @react-types/shared). Проверяется только
  // число детей: JSX-выражение имеет тип ReactElement<any, any>, и тип элемента TypeScript не сужает.
  children: [trigger: ReactElement<DOMAttributes, string>, modal: ReactElement]
  /** Открыто ли окно при первом рендере, без управления состоянием. */
  defaultOpen?: boolean
  /** Вызывается при открытии и закрытии окна; получает новое состояние. */
  onOpenChange?: (open: boolean) => void
  /** Открыто ли окно — для управления состоянием вместе с `onOpenChange`. */
  open?: boolean
}

// Типы атрибутов React Aria (components.md) — через import(), а не import type: генератор манифеста Storybook 10.6.9
// разрешает импорты как модули JS, у @react-types/shared модуля нет (только типы), и разбор файла падает с «Cannot find
// module» — компонент остался бы в манифесте без пропсов.
type AriaLabelingProps = import('@react-types/shared').AriaLabelingProps

type DOMAttributes = import('@react-types/shared').DOMAttributes

type DOMProps = import('@react-types/shared').DOMProps

type GlobalDOMAttributes<T> = import('@react-types/shared').GlobalDOMAttributes<T>
