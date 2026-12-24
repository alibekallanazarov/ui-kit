import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'

import type { QueuedToast, UNSTABLE_ToastQueue } from 'react-aria-components/Toast'

import type { ButtonProps } from '~/atoms/Button/index.ts'
import type { CloseButtonBaseProps } from '~/atoms/CloseButton/index.ts'

export type ToastActionButtonProps = ButtonProps
export interface ToastCloseButtonProps extends CloseButtonBaseProps {
  /** Доступное имя кнопки: что она закрывает. По умолчанию «Закрыть уведомление». */
  'aria-label'?: string
}

export interface ToastContentProps extends HTMLAttributes<HTMLDivElement> {
  /** `ToastTitle` и `ToastDescription`. */
  children?: ReactNode
  /** Ссылка на DOM-элемент текста уведомления (`div` с ролью `alert`). */
  ref?: Ref<HTMLDivElement>
}

/** Содержимое уведомления в очереди: из него `ToastRegion` собирает уведомление, если не задана функция `children`. */
export interface ToastContentValue {
  /**
   * Кнопка действия (`ToastActionButton`): пропсы `Button`, подпись — `children`, обработчик — `onClick`. Без них или
   * без подписи кнопки нет.
   */
  actionProps?: ButtonProps
  /** Подробности под заголовком — одна-две короткие строки. */
  description?: ReactNode
  /** Своя иконка (`svg`) вместо иконки типа по умолчанию; `false`, `null` или пустая строка убирает иконку. */
  // Без true: React его не рисует, и уведомление получило бы пустой блок иконки. Пустую строку тип исключить не может
  // (Exclude не вычитает литерал из string), поэтому её отсекает ToastRegion.
  indicator?: Exclude<ReactNode, true>
  /** Заголовок — суть сообщения одной короткой фразой. */
  title: ReactNode
  /** Тип уведомления; по умолчанию `default`. */
  variant?: ToastVariant
}

/** Значение контекста уведомления для его частей. */
export interface ToastContextValue {
  /** Ключ уведомления в очереди: по нему `ToastCloseButton` закрывает уведомление. */
  toastKey: string
  /** Тип уведомления: от него зависят цвет `ToastActionButton` и иконка `ToastIndicator`. */
  variant: ToastVariant
}

export interface ToastDescriptionProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ссылка на DOM-элемент описания. */
  ref?: Ref<HTMLSpanElement>
}

export interface ToastIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  /** Своя иконка — элемент `svg`, уведомление задаёт ей размер 16px; без неё — иконка типа уведомления. */
  children?: ReactNode
  /** Ссылка на DOM-элемент иконки. */
  ref?: Ref<HTMLDivElement>
}

/** Параметры `toast()`: всё содержимое, кроме заголовка (он — первый аргумент), и поведение в очереди. */
export interface ToastOptions extends Omit<ToastContentValue, 'title'> {
  /**
   * Вызывается, когда уведомление закрывается — кнопкой, по тайм-ауту или `toast.close`; `toast.clear` его не вызывает,
   * как `clear` очереди React Aria.
   */
  onClose?: () => void
  /**
   * Через сколько миллисекунд уведомление закроется само; по умолчанию 5000 — минимум, который React Aria рекомендует
   * для доступности, а у уведомления с кнопкой действия — `0`: с клавиатуры или скринридером до кнопки можно не успеть.
   * `0` — не закрывать само: задайте его важному сообщению без действия, которое нельзя пропустить.
   */
  timeout?: number
}

// Шесть положений области: край экрана и выравнивание вдоль него. Стороны по горизонтали — логические end и start: в
// локали справа налево они меняются местами.
export type ToastPlacement = 'bottom' | 'bottom end' | 'bottom start' | 'top' | 'top end' | 'top start'

// Атрибуты — те, что Toast React Aria объявляет в типах и передаёт элементу div, а не все: остальные он отбрасывает. id
// он тоже передаёт, но в его типах id нет, поэтому не принимается.
export interface ToastProps
  extends
    AriaLabelingProps,
    GlobalDOMAttributes<HTMLDivElement>,
    Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Части уведомления: `ToastIndicator`, `ToastContent`, `ToastActionButton`, `ToastCloseButton`. */
  children?: ReactNode
  /** Ссылка на DOM-элемент уведомления (`div` с ролью `alertdialog`). */
  ref?: Ref<HTMLDivElement>
  /** Уведомление из очереди — `toast` из функции `children` у `ToastRegion`. */
  toast: QueuedToast<ToastContentValue>
  /**
   * Тип уведомления (Type макета): `default` — нейтральное, `accent` — новое или полезное, `success` — успех, `warning`
   * — предупреждение, `danger` — ошибка. По умолчанию — `variant` из содержимого уведомления, а без него — `default`.
   */
  variant?: ToastVariant
}

export interface ToastQueueOptions {
  /**
   * Сколько уведомлений видно одновременно: видны самые новые, а более старые скрыты (их тайм-аут не идёт) и
   * возвращаются, когда новые закрываются. По умолчанию 3.
   */
  maxVisibleToasts?: number
}

// Атрибуты — те, что ToastRegion React Aria объявляет в типах и передаёт элементу div, а не все: остальные он
// отбрасывает. id он тоже передаёт, но в его типах id нет, поэтому не принимается. Из атрибутов имени useToastRegion
// передаёт только aria-label, а dir ToastRegion ставит сам по локали (useLocale) поверх переданного.
export interface ToastRegionProps
  extends
    Omit<GlobalDOMAttributes<HTMLDivElement>, 'dir'>,
    Pick<AriaLabelingProps, 'aria-label'>,
    Pick<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Не принимается: React Aria его отбрасывает. Имя области задаёт `aria-label`. */
  'aria-labelledby'?: never
  /**
   * Своё уведомление: функция получает `toast` из очереди и возвращает `Toast` из частей. Без неё уведомление
   * собирается из содержимого: иконка, заголовок, описание, кнопка действия и кнопка закрытия. Уведомлению с кнопкой
   * действия из этой функции задайте в очереди `timeout: 0`, иначе оно закроется через 5 секунд.
   */
  children?: (renderProps: { toast: QueuedToast<ToastContentValue> }) => ReactElement
  /**
   * Где на экране показываются уведомления: край (`bottom` или `top`) и выравнивание вдоль него (`end` — справа,
   * `start` — слева; в локали справа налево они меняются местами), без выравнивания — по центру. Новое уведомление
   * встаёт ближе всех к краю.
   */
  placement?: ToastPlacement
  /** Очередь уведомлений (`new ToastQueue()`); по умолчанию — общая очередь функции `toast`. */
  queue?: UNSTABLE_ToastQueue<ToastContentValue>
  /** Ссылка на DOM-элемент области уведомлений (`div` с ролью `region`). */
  ref?: Ref<HTMLDivElement>
}

export interface ToastTitleProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ссылка на DOM-элемент заголовка. */
  ref?: Ref<HTMLSpanElement>
}

export type ToastVariant = 'accent' | 'danger' | 'default' | 'success' | 'warning'

// Типы атрибутов React Aria (components.md) — через import(), а не import type: генератор манифеста Storybook 10.6.9
// разрешает импорты как модули JS, у @react-types/shared модуля нет (только типы), и разбор файла падает с «Cannot find
// module» — компонент остался бы в манифесте без пропсов.
type AriaLabelingProps = import('@react-types/shared').AriaLabelingProps

type GlobalDOMAttributes<T> = import('@react-types/shared').GlobalDOMAttributes<T>
