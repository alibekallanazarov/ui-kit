import {
  type ComponentType,
  type MouseEvent,
  type ReactElement,
  type SVGProps,
  use,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from 'react'

import { CircleInfo, ShieldCheck, ShieldExclamation, SquareExclamation } from '@gravity-ui/icons'
import { cn } from 'cn'
import { Text } from 'react-aria-components/Text'
import {
  UNSTABLE_ToastContent as ToastContentPrimitive,
  UNSTABLE_Toast as ToastPrimitive,
  UNSTABLE_ToastRegion as ToastRegionPrimitive,
  UNSTABLE_ToastStateContext as ToastStateContext,
} from 'react-aria-components/Toast'

import { Button } from '~/atoms/Button/index.ts'
import { CloseButton } from '~/atoms/CloseButton/index.ts'

import { ToastContext, ToastPlacementContext } from './Toast.context.ts'
import { toastQueue } from './Toast.queue.ts'
import { actionClassNames, actionVariants, regionPlacements, transitionClassNames, variants } from './Toast.styles.ts'
import type {
  ToastActionButtonProps,
  ToastCloseButtonProps,
  ToastContentProps,
  ToastDescriptionProps,
  ToastIndicatorProps,
  ToastProps,
  ToastRegionProps,
  ToastTitleProps,
  ToastVariant,
} from './Toast.types.ts'

// Иконки типов по умолчанию — иконки Gravity UI из примеров макета (16px, заливка currentColor): circle-info у accent и
// default (у default в компоненте макета — заглушка circle-dashed, иконка — как у accent), square-exclamation у danger,
// shield-check у success, shield-exclamation у warning.
const icons: Record<ToastVariant, ComponentType<SVGProps<SVGSVGElement>>> = {
  accent: CircleInfo,
  danger: SquareExclamation,
  default: CircleInfo,
  success: ShieldCheck,
  warning: ShieldExclamation,
}

// Щелчок не переводит фокус на кнопку уведомления: если она закроет его, React Aria перевела бы фокус на соседнее
// уведомление, и тайм-ауты стояли бы, пока фокус в области. События React проходят и сквозь портал: кнопка окна,
// открытого из уведомления, в самом уведомлении не лежит, и фокус она получает как обычно.
const keepFocus = (event: MouseEvent<HTMLDivElement>): void => {
  if (event.target instanceof Element && event.currentTarget.contains(event.target.closest('button'))) {
    event.preventDefault()
  }
}

/**
 * Уведомление: короткое сообщение о результате действия или событии, которое появляется у края экрана и закрывается
 * само через тайм-аут или кнопкой. Обычно его собирает `ToastRegion` из содержимого очереди; `Toast` нужен для своего
 * уведомления в функции `children` у `ToastRegion`. Собирается из частей: `ToastIndicator`, `ToastContent` с
 * `ToastTitle` и `ToastDescription`, `ToastActionButton`, `ToastCloseButton`. Скринридер объявляет его текст при
 * появлении; уведомление получает фокус по Tab, а после закрытия с клавиатуры фокус переходит к соседнему (после щелчка
 * — туда, где был до перехода в область, а если до него ничего не было в фокусе — тоже к соседнему). Принимает
 * `className` (объединяется со стилем через `cn`), `style`, атрибуты имени и описания и глобальные атрибуты React Aria
 * элемента `div` (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя, касания,
 * прокрутки и анимаций).
 *
 * - Тип (`variant`) подкрепляет смысл сообщения: успех, предупреждение, ошибка.
 * - Текст — одна-две строки; кнопка действия — для простого быстрого действия («Открыть», «Отменить»).
 * - Описание и имя уведомлению дают `ToastDescription` и `ToastTitle`. Свой `aria-label` действует только без
 *   `ToastTitle`, свой `aria-describedby` заменяет связь с `ToastDescription`, а не дополняет её.
 *
 * @summary Уведомление в 5 типах с иконкой, текстом, кнопкой действия и кнопкой закрытия
 */
export function Toast({
  children,
  className,
  onMouseDown,
  style,
  toast,
  variant: variantProp,
  ...props
}: ToastProps): ReactElement {
  const placement = use(ToastPlacementContext)
  const variant = variantProp ?? toast.content.variant ?? 'default'
  const context = useMemo(() => ({ toastKey: toast.key, variant }), [toast.key, variant])

  return (
    <ToastContext value={context}>
      {/* Стиль Toast макета: фон overlay, радиус 24px, отступы 16px и 12px, тень shadow-overlay с размытием фона из */}
      {/* того же стиля эффекта. Сетка: иконка, текст и кнопка действия в строку, а на экране уже 640px кнопка — под */}
      {/* текстом: иначе она сжимала бы текст. С описанием части прижаты к верху, как в макете (иконка у первой */}
      {/* строки заголовка); без описания — по центру строки, чтобы однострочный заголовок стоял по центру кнопки, */}
      {/* которая выше него (такого случая в макете нет). Уведомление получает фокус (React Aria), кольцо — Focus */}
      {/* Ring. Контур в режиме принудительных цветов — как у Modal. view-transition-name — ключ уведомления: по */}
      {/* нему браузер анимирует его появление, исчезновение и сдвиг (src/styles.css). */}
      <ToastPrimitive
        className={cn(
          'tw:group/toast tw:pointer-events-auto tw:relative tw:grid tw:grid-cols-[auto_minmax(0,1fr)] tw:items-start tw:rounded-3xl tw:bg-overlay tw:px-4 tw:py-3 tw:shadow-overlay tw:backdrop-blur-blur tw:not-has-[[slot=description]]:items-center tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:ring-offset-2 tw:focus-visible:ring-offset-background tw:focus-visible:outline-hidden tw:sm:grid-cols-[auto_minmax(0,1fr)_auto] tw:forced-colors:outline tw:forced-colors:outline-solid',
          transitionClassNames[placement.startsWith('top') ? 'top' : 'bottom'],
          variants[variant],
          className,
        )}
        onMouseDown={(event) => {
          onMouseDown?.(event)
          keepFocus(event)
        }}
        style={{ viewTransitionName: toast.key, ...style }}
        toast={toast}
        {...props}
      >
        {children}
      </ToastPrimitive>
    </ToastContext>
  )
}

/**
 * Кнопка действия уведомления: простое быстрое действие, связанное с сообщением, — «Открыть», «Отменить», «Повторить».
 * `Button` размера `md` с цветом по типу уведомления, как в макете (`variant` его заменяет); стоит справа от текста, а
 * на экране уже 640px — под ним. Не закрывает уведомление: закройте его в `onClick` (`toast.close(key)`), если действие
 * его отменяет. Принимает `className` (объединяется со стилем через `cn`) и остальные пропсы `Button`.
 *
 * @summary Кнопка действия в уведомлении в цвете его типа
 */
export function ToastActionButton({ className, variant, ...props }: ToastActionButtonProps): ReactElement {
  const toast = use(ToastContext)

  return (
    <Button
      className={cn(
        'tw:col-start-2 tw:row-start-2 tw:mt-2 tw:justify-self-start tw:sm:col-start-3 tw:sm:row-start-1 tw:sm:ms-2 tw:sm:mt-0',
        variant === undefined && actionClassNames[toast.variant],
        className,
      )}
      variant={variant ?? actionVariants[toast.variant]}
      {...props}
    />
  )
}

/**
 * Кнопка закрытия уведомления: `CloseButton` в правом верхнем углу, на 8px за его краем, как в макете. Видна, пока
 * указатель или фокус в уведомлении, а на сенсорном экране — всегда. Закрывает уведомление и вызывает `onClick`.
 * Ставьте её последней в `Toast`, после `ToastContent`: скринридер не читает её вместе с текстом. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `button`, кроме `children` и `type`.
 *
 * @summary Кнопка-крестик в углу уведомления, которая его закрывает
 */
export function ToastCloseButton({
  'aria-label': ariaLabel = 'Закрыть уведомление',
  className,
  onClick,
  ...props
}: ToastCloseButtonProps): ReactElement {
  const state = use(ToastStateContext)
  const { toastKey } = use(ToastContext)

  return (
    <CloseButton
      aria-label={ariaLabel}
      className={cn(
        'tw:absolute tw:-inset-e-2 tw:-top-2 tw:opacity-0 tw:group-focus-within/toast:opacity-100 tw:group-hover/toast:opacity-100 tw:pointer-coarse:opacity-100',
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        state?.close(toastKey)
      }}
      {...props}
    />
  )
}

/**
 * Текст уведомления: `ToastTitle` и `ToastDescription` в столбец. Скринридер объявляет его при появлении уведомления
 * (роль `alert`). Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Заголовок и описание уведомления, которые объявляет скринридер
 */
export function ToastContent({ className, ...props }: ToastContentProps): ReactElement {
  return (
    // Текст Body sm с интервалом 24px, как в макете; длинное слово переносится.
    <ToastContentPrimitive
      className={cn(
        'tw:col-start-2 tw:row-start-1 tw:flex tw:min-w-0 tw:flex-col tw:text-sm/6 tw:wrap-anywhere',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Описание уведомления: подробности под заголовком — одна-две короткие строки. Стиль Body sm приглушённым цветом, как в
 * макете; скринридер читает его как описание уведомления. Ставьте его в `ToastContent` после `ToastTitle`. Принимает
 * `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `span`.
 *
 * @summary Подробности под заголовком уведомления
 */
export function ToastDescription({ className, ...props }: ToastDescriptionProps): ReactElement {
  // slot="description": Toast React Aria связывает с ним уведомление через aria-describedby.
  return <Text className={cn('tw:text-foreground-muted', className)} slot="description" {...props} />
}

/**
 * Иконка уведомления слева от текста: по умолчанию — иконка его типа, в `children` — своя (`svg`, размер 16px задаёт
 * уведомление). Цвет — цвет типа. Скрыта от скринридеров: смысл передаёт текст. Принимает `className` (объединяется со
 * стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Иконка типа уведомления или своя иконка 16px
 */
export function ToastIndicator({ children, className, ...props }: ToastIndicatorProps): ReactElement {
  const { variant } = use(ToastContext)
  const Icon = icons[variant]

  return (
    // Иконка 16px: по горизонтали поле 2px и отступ 8px до текста, как в макете; по вертикали поле 4px — блок высотой
    // 24px, как строка заголовка, и иконка стоит по центру первой строки (в макете поле 2px, и иконка на 2px выше
    // центра строки и прописных букв). Отступ до текста — у иконки, а не у сетки: без иконки её столбец пустой и
    // промежутка нет.
    <div
      aria-hidden="true"
      className={cn('tw:col-start-1 tw:row-start-1 tw:me-2 tw:flex tw:px-0.5 tw:py-1 tw:[&>svg]:size-4', className)}
      {...props}
    >
      {children ?? <Icon />}
    </div>
  )
}

/**
 * Область уведомлений: показывает уведомления очереди у края экрана поверх страницы (портал в `body`) и сама исчезает,
 * когда их нет. Это область-ориентир, которую React Aria называет числом уведомлений на языке локали («2 уведомления.»;
 * своё имя — `aria-label`): клавиша F6 переводит в неё фокус из любого места страницы. Shift+F6 идёт по ориентирам
 * React Aria в обратном порядке, а других в библиотеке нет, поэтому из области он фокус не возвращает. Указатель или
 * фокус, пришедший в область, останавливает тайм-ауты показанных уведомлений, но уведомление, появившееся после этого,
 * запускает свой. Без `children` уведомление собирается из содержимого очереди; функция `children` собирает своё из
 * частей `Toast`. Направление текста область берёт из локали (`I18nProvider`), а не из `dir`. Принимает `className`
 * (объединяется со стилем через `cn`), `style`, атрибут имени `aria-label` и глобальные атрибуты React Aria элемента
 * `div`, кроме `dir` (`data-*`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя, касания, прокрутки
 * и анимаций).
 *
 * Появление и исчезновение уведомлений анимируются через View Transitions там, где браузер их поддерживает. Переход в
 * документе идёт один, поэтому уведомление, показанное во время перехода приложения (навигации с View Transition),
 * обрывает его анимацию (показывайте его после перехода), а элементы приложения со своим `view-transition-name` на
 * время анимации уведомления (350 мс) заменяются снимком поверх страницы.
 *
 * - Ставьте одну область на очередь — в корне приложения: уведомления функции `toast` появятся в ней.
 * - Уведомление — для коротких сообщений о результате действия или событии, без ответа на которые работу можно
 *   продолжить.
 *
 * Для сообщения, без ответа на которое нельзя продолжить, используйте `Modal`.
 *
 * ```tsx
 * import { toast, ToastRegion } from 'ui-kit'
 *
 * // В корне приложения:
 * <ToastRegion />
 *
 * // В обработчике действия:
 * toast.success('Перевод отправлен', { description: 'Деньги зачислены на карту' })
 * ```
 *
 * @summary Область у края экрана, где показываются уведомления очереди
 */
export function ToastRegion({
  children,
  className,
  placement = 'bottom',
  queue = toastQueue,
  ...props
}: ToastRegionProps): ReactElement {
  // Без уведомлений область размонтируется, а не только ничего не выводит, как у React Aria: та помнит, что фокус в
  // области, а кнопка, исчезнувшая вместе с последним уведомлением, не присылает blur, — и после наведения на следующее
  // его тайм-аут не возобновился бы.
  const subscribe = useCallback((onChange: () => void) => queue.subscribe(onChange), [queue])
  const getIsEmpty = (): boolean => queue.visibleToasts.length === 0
  const isEmpty = useSyncExternalStore(subscribe, getIsEmpty, getIsEmpty)

  return (
    <ToastPlacementContext value={placement}>
      {/* Столбец уведомлений через 12px шириной 460px, как в макете, а на экране уже — на всю ширину с отступами */}
      {/* 16px. Область не принимает указатель (уведомления принимают): промежутки между ними не перекрывают */}
      {/* страницу. z-index 100050 — выше оверлеев React Aria (100000), как в React Spectrum: окно, открытое после */}
      {/* уведомления, не закрывает его подложкой. Кольцо фокуса — когда фокус в области по F6. */}
      {!isEmpty && (
        <ToastRegionPrimitive
          className={cn(
            'tw:pointer-events-none tw:fixed tw:z-100050 tw:flex tw:w-115 tw:max-w-[calc(100%-2rem)] tw:gap-3 tw:rounded-3xl tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:ring-offset-2 tw:focus-visible:ring-offset-background tw:focus-visible:outline-hidden',
            regionPlacements[placement],
            className,
          )}
          queue={queue}
          {...props}
        >
          {children ??
            (({ toast }): ReactElement => {
              const { actionProps, description, indicator, title } = toast.content

              return (
                <Toast toast={toast}>
                  {indicator !== null && indicator !== false && indicator !== '' && (
                    <ToastIndicator>{indicator}</ToastIndicator>
                  )}
                  <ToastContent>
                    <ToastTitle>{title}</ToastTitle>
                    {/* Пустое описание ('', null) не выводится, как пустые сообщения полей: иначе уведомление */}
                    {/* ссылалось бы на пустой элемент и стояло бы, как с описанием. */}
                    {Boolean(description) && <ToastDescription>{description}</ToastDescription>}
                  </ToastContent>
                  {/* Кнопка без подписи осталась бы без доступного имени, поэтому её нет. */}
                  {actionProps?.children ? <ToastActionButton {...actionProps} /> : null}
                  <ToastCloseButton />
                </Toast>
              )
            })}
        </ToastRegionPrimitive>
      )}
    </ToastPlacementContext>
  )
}

/**
 * Заголовок уведомления: суть сообщения одной короткой фразой («Перевод отправлен»). Стиль Body sm medium цвета типа,
 * как в макете; по нему скринридер называет уведомление. Ставьте его в `ToastContent`. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `span`.
 *
 * @summary Заголовок уведомления, который называет его для скринридеров
 */
export function ToastTitle({ className, ...props }: ToastTitleProps): ReactElement {
  // slot="title": Toast React Aria связывает с ним уведомление через aria-labelledby.
  return <Text className={cn('tw:font-medium', className)} slot="title" {...props} />
}
