import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'

import {
  UNSTABLE_ToastQueue as ToastQueuePrimitive,
  type ToastOptions as QueueOptions,
} from 'react-aria-components/Toast'

import type { ToastContentValue, ToastOptions, ToastQueueOptions } from './Toast.types.ts'

// Изменения очереди — внутри View Transition, как в документации React Aria: браузер анимирует появление и исчезновение
// уведомлений и сдвиг соседних (анимации — в src/styles.css), а flushSync даёт React отрисовать изменение внутри
// перехода. Переход помечен типом tw-toast: правила в src/styles.css по этому типу не снимают страницу и пропускают
// щелчки сквозь слой перехода, иначе страница приложения на время анимации застывала бы и теряла щелчки. Без поддержки
// типов переходов (ViewTransition.prototype.types) их не ограничить уведомлениями, поэтому там, как и без View
// Transitions и при уменьшении движения в системе, изменения применяются сразу. Если уведомления меняются подряд,
// браузер пропускает анимацию предыдущего перехода (изменение при этом применяется) и отклоняет его промис ready с
// AbortError — это не ошибка, поэтому отказ обрабатывается.
const wrapUpdate = (update: () => void): void => {
  if (
    typeof ViewTransition === 'undefined' ||
    !('types' in ViewTransition.prototype) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update()
    return
  }

  document
    .startViewTransition({
      types: ['tw-toast'],
      update: () => {
        flushSync(update)
      },
    })
    .ready.catch(() => undefined)
}

/**
 * Очередь уведомлений: хранит их вне React, поэтому уведомление можно показать из любого места приложения. Отдельная
 * очередь нужна для уведомлений, которые показываются в своей области (`ToastRegion` с `queue`) или со своим
 * `maxVisibleToasts`; остальные используют общую очередь функции `toast`. `add` возвращает ключ уведомления для
 * `close`; без `timeout` уведомление закрывается через 5 секунд, а с кнопкой действия (`actionProps` с `children`) — не
 * закрывается само, как и с `timeout: 0`. Если кнопку действия рисует функция `children` у `ToastRegion`, задайте
 * `timeout: 0` сами: очередь видит только содержимое.
 */
export class ToastQueue extends ToastQueuePrimitive<ToastContentValue> {
  constructor({ maxVisibleToasts = 3 }: ToastQueueOptions = {}) {
    super({ maxVisibleToasts, wrapUpdate })
  }

  // Тайм-аут по умолчанию — 5 секунд, минимум, который React Aria рекомендует для доступности. Уведомление с кнопкой
  // действия само не закрывается: с клавиатуры (F6, Tab) или скринридером до кнопки можно не успеть, а документация
  // React Aria советует закрывать само только то, что не важно или доступно в другом месте. Кнопка есть, только если у
  // actionProps есть подпись (children), как в ToastRegion.
  override add(
    content: ToastContentValue,
    { timeout = content.actionProps?.children ? 0 : 5000, ...options }: QueueOptions = {},
  ): string {
    return super.add(content, { ...options, timeout })
  }
}

// Общая очередь функции toast и ToastRegion без queue. Пометка @__PURE__ (её сохраняет и сборка пакета) разрешает
// сборщику приложения выбросить очередь и функцию toast, если их не используют, даже когда модуль попал в бандл:
// sideEffects из package.json отбрасывает только модули целиком, а вызов конструктора сборщик сам считает побочным
// эффектом.
export const toastQueue: ToastQueue = /* @__PURE__ */ new ToastQueue()

const show = (title: ReactNode, { onClose, timeout, ...content }: ToastOptions = {}): string =>
  toastQueue.add({ ...content, title }, { onClose, timeout })

/**
 * Показывает уведомление в общей очереди (её выводит `ToastRegion` без `queue`) и возвращает его ключ. Методы по типам
 * — `danger`, `info` (тип `accent`), `success`, `warning`; `clear` закрывает все уведомления, `close` — одно по ключу,
 * `pauseAll` и `resumeAll` останавливают и возобновляют тайм-ауты видимых.
 */
export const toast = /* @__PURE__ */ Object.assign(show, {
  /** Закрывает все уведомления, не вызывая их `onClose`. */
  clear: (): void => {
    toastQueue.clear()
  },
  /** Закрывает уведомление по ключу, который вернул `toast`. */
  close: (key: string): void => {
    toastQueue.close(key)
  },
  /** Ошибка: операция не выполнена. */
  danger: (title: ReactNode, options?: Omit<ToastOptions, 'variant'>): string =>
    show(title, { ...options, variant: 'danger' }),
  /** Новое или полезное: тип `accent`. */
  info: (title: ReactNode, options?: Omit<ToastOptions, 'variant'>): string =>
    show(title, { ...options, variant: 'accent' }),
  /**
   * Останавливает тайм-ауты видимых уведомлений. Уведомление, которое появится позже, запустит свой тайм-аут, а уход
   * указателя или фокуса из области возобновляет все.
   */
  pauseAll: (): void => {
    toastQueue.pauseAll()
  },
  /** Возобновляет тайм-ауты видимых уведомлений. */
  resumeAll: (): void => {
    toastQueue.resumeAll()
  },
  /** Успех: операция выполнена. */
  success: (title: ReactNode, options?: Omit<ToastOptions, 'variant'>): string =>
    show(title, { ...options, variant: 'success' }),
  /** Предупреждение: на что обратить внимание. */
  warning: (title: ReactNode, options?: Omit<ToastOptions, 'variant'>): string =>
    show(title, { ...options, variant: 'warning' }),
})
