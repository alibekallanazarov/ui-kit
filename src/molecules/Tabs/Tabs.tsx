import { use, useCallback, useMemo, useState, type ReactElement } from 'react'

import { ChevronRight } from '@gravity-ui/icons'
import { cn } from 'cn'
import { SelectionIndicator } from 'react-aria-components/SelectionIndicator'
import {
  Tab as TabPrimitive,
  TabList as TabListPrimitive,
  TabPanel as TabPanelPrimitive,
  Tabs as TabsPrimitive,
} from 'react-aria-components/Tabs'

import { TabsContext } from './Tabs.context.ts'
import {
  indicatorVariants,
  lineIndicators,
  listContainers,
  listEndMasks,
  lists,
  listStartMasks,
  scrollNextButtons,
  scrollPrevButtons,
  separators,
  stackedTabAligns,
  tabAligns,
  tabPaddings,
  tabVariants,
} from './Tabs.styles.ts'
import type {
  TabListProps,
  TabListScrollButtonProps,
  TabPanelProps,
  TabProps,
  TabSeparatorProps,
  TabsProps,
} from './Tabs.types.ts'

/**
 * Шеврон прокрутки списка вкладок. Только для указателя: с клавиатуры список прокручивается к вкладке в фокусе, поэтому
 * кнопка не в порядке Tab и скрыта от скринридеров, а подписи ей не нужно.
 */
function TabListScrollButton({ className, onPress }: TabListScrollButtonProps): ReactElement {
  return (
    <button
      aria-hidden="true"
      className={cn(
        'tw:absolute tw:flex tw:size-6 tw:cursor-pointer tw:items-center tw:justify-center tw:text-foreground tw:transition-opacity tw:hover:opacity-70 tw:motion-reduce:transition-none',
        className,
      )}
      onClick={onPress}
      // Щелчок не переводит на кнопку фокус: tabIndex={-1} этого не запрещает, а кнопка у докрученного края пропадает,
      // и фокус ушёл бы на body.
      onMouseDown={(event) => {
        event.preventDefault()
      }}
      tabIndex={-1}
      type="button"
    >
      <ChevronRight className="tw:size-4" />
    </button>
  )
}

/**
 * Вкладки: разделы одного уровня на одном месте экрана — переключаются без перехода на другую страницу (выписка за
 * день, неделю, месяц; входящие и непрочитанные). Собираются из частей: `TabList` с вкладками `Tab` и панели `TabPanel`
 * с тем же `id`, что у вкладки. Стрелки переводят фокус между вкладками и сразу выбирают их, Home и End — к первой и
 * последней; Tab уводит фокус из списка в панель. Без `selectedKey` вкладки управляют состоянием сами. Принимает
 * `className` (объединяется со стилем через `cn`), `id`, `style` и глобальные атрибуты React Aria элемента `div`
 * (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя, касания, прокрутки и
 * анимаций).
 *
 * - Подписи вкладок — одно-два слова; вкладок — столько, чтобы список помещался на экране: длинный список
 *   прокручивается, а скрытые вкладки легко не заметить.
 * - Содержимое вкладок — одного уровня иерархии, порядок перехода между ними не важен.
 * - Не делайте вкладки шагами: для последовательности действий нужен пошаговый сценарий.
 *
 * Для перехода между страницами используйте `Link`; для выбора значения в форме — `RadioGroup`.
 *
 * @summary Вкладки в 2 вариантах, в строку или столбец, с иконками, разделителями и прокруткой длинного списка
 */
export function Tabs({
  align = 'center',
  children,
  className,
  disabled = false,
  fullWidth = false,
  keyboardActivation = 'automatic',
  orientation = 'horizontal',
  ref,
  stacked = false,
  variant = 'primary',
  ...props
}: TabsProps): ReactElement {
  const context = useMemo(
    () => ({ align, fullWidth, orientation, stacked, variant }),
    [align, fullWidth, orientation, stacked, variant],
  )

  return (
    // Список и панель через 24px: с отступом панели 8px её содержимое начинается в 32px от списка.
    <TabsPrimitive
      className={cn('tw:flex tw:gap-6', orientation === 'vertical' ? 'tw:flex-row' : 'tw:flex-col', className)}
      isDisabled={disabled}
      keyboardActivation={keyboardActivation}
      orientation={orientation}
      ref={ref}
      {...props}
    >
      <TabsContext value={context}>{children}</TabsContext>
    </TabsPrimitive>
  )
}

/**
 * Список вкладок: плашка с вкладками `Tab`. Если вкладки не помещаются, список прокручивается: у края, за которым
 * остались вкладки, они растворяются, а шеврон у края прокручивает список на 80% видимой части (шевроны — для мыши; с
 * клавиатуры список прокручивается к вкладке в фокусе сам). Задайте `aria-label` или `aria-labelledby`: по ним
 * скринридер называет список. Принимает `className` (объединяется со стилем плашки через `cn`) и остальные атрибуты
 * элемента `div` плашки; имя получает элемент с ролью `tablist` внутри неё.
 *
 * @summary Плашка со списком вкладок, которая прокручивается, если вкладки не помещаются
 */
export function TabList({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  children,
  className,
  ...props
}: TabListProps): ReactElement {
  const { fullWidth, orientation, variant } = use(TabsContext)
  const [list, setList] = useState<HTMLDivElement | null>(null)
  const [canScrollStart, setCanScrollStart] = useState(false)
  const [canScrollEnd, setCanScrollEnd] = useState(false)

  // Можно ли прокрутить список к началу и к концу: пересчитывается при прокрутке и при изменении размеров списка или
  // вкладок. В направлении справа налево scrollLeft отрицательный, поэтому берётся его модуль; 1px — запас на дробные
  // размеры. Функция-ref с очисткой (React 19) получает элемент списка, как только он появился. Вкладки React Aria
  // добавляет в список позже (после сборки коллекции), поэтому при изменении состава вкладок MutationObserver заново
  // подписывает список и текущие вкладки: размер вкладки меняется без изменения размера списка, например когда
  // загрузился шрифт или сменилась подпись, а удалённые вкладки после disconnect не остаются под наблюдением.
  const observeList = useCallback(
    (element: HTMLDivElement): (() => void) => {
      const vertical = orientation === 'vertical'
      const update = (): void => {
        const offset = Math.abs(vertical ? element.scrollTop : element.scrollLeft)
        const maxOffset = vertical
          ? element.scrollHeight - element.clientHeight
          : element.scrollWidth - element.clientWidth
        setCanScrollStart(offset > 1)
        setCanScrollEnd(maxOffset - offset > 1)
      }
      const resizeObserver = new ResizeObserver(update)
      const observeSizes = (): void => {
        resizeObserver.disconnect()
        resizeObserver.observe(element)
        for (const tab of element.children) {
          resizeObserver.observe(tab)
        }
        update()
      }
      const mutationObserver = new MutationObserver(observeSizes)

      setList(element)
      mutationObserver.observe(element, { childList: true })
      element.addEventListener('scroll', update, { passive: true })
      observeSizes()

      return (): void => {
        setList(null)
        resizeObserver.disconnect()
        mutationObserver.disconnect()
        element.removeEventListener('scroll', update)
      }
    },
    [orientation],
  )

  // Прокрутка на 80% видимой части к концу (1) или к началу (-1); плавность задаёт класс scroll-smooth списка, и при
  // просьбе системы уменьшить движение прокрутка мгновенная. Цель ограничена краями списка вручную, а не браузером
  // (scrollBy): плавная прокрутка в iOS Safari уводит список за край, и видна пустая плашка (WebKit bug 281568). В
  // направлении справа налево конец списка слева, и scrollLeft отрицательный.
  const scrollList = (scroller: HTMLDivElement, direction: -1 | 1): void => {
    if (orientation === 'vertical') {
      const maxOffset = scroller.scrollHeight - scroller.clientHeight
      const offset = scroller.scrollTop + direction * scroller.clientHeight * 0.8
      scroller.scrollTo({ top: Math.min(Math.max(offset, 0), maxOffset) })
    } else {
      const sign = getComputedStyle(scroller).direction === 'rtl' ? -1 : 1
      const maxOffset = scroller.scrollWidth - scroller.clientWidth
      const offset = Math.abs(scroller.scrollLeft) + direction * scroller.clientWidth * 0.8
      scroller.scrollTo({ left: sign * Math.min(Math.max(offset, 0), maxOffset) })
    }
  }

  return (
    // Плашка шириной с вкладки (hug), но не шире контейнера; с fullWidth в строке — на всю ширину (fill).
    <div
      className={cn(
        'tw:relative tw:flex tw:max-h-full tw:max-w-full tw:min-w-0',
        (!fullWidth || orientation === 'vertical') && 'tw:self-start',
        listContainers[variant][orientation],
        className,
      )}
      {...props}
    >
      {/* Полоса прокрутки скрыта: на её месте — растворение у края и шевроны. */}
      <TabListPrimitive
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className={cn(
          'tw:flex tw:min-h-0 tw:min-w-0 tw:flex-1 tw:scrollbar-none tw:scroll-smooth tw:motion-reduce:scroll-auto',
          lists[variant][orientation],
          canScrollStart && listStartMasks[orientation],
          canScrollEnd && listEndMasks[orientation],
        )}
        ref={observeList}
      >
        {children}
      </TabListPrimitive>
      {list && canScrollStart && (
        <TabListScrollButton className={scrollPrevButtons[orientation]} onPress={() => scrollList(list, -1)} />
      )}
      {list && canScrollEnd && (
        <TabListScrollButton className={scrollNextButtons[orientation]} onPress={() => scrollList(list, 1)} />
      )}
    </div>
  )
}

/**
 * Вкладка: подпись раздела и, при необходимости, иконка — элемент `svg` перед подписью или после неё (16px); у `Tabs`
 * со `stacked` иконка над подписью. Выбранную вкладку отмечает индикатор, который переезжает к новой вкладке при
 * выборе. Ставьте её в `TabList`; её `id` связывает её с панелью `TabPanel`. Принимает `className` (объединяется со
 * стилем через `cn`), `style`, атрибуты имени и описания (`aria-describedby`, `aria-details`, `aria-label`,
 * `aria-labelledby`) и глобальные атрибуты React Aria элемента `div` (`data-*`, `dir`, `hidden`, `inert`, `lang`,
 * `translate`, обработчики мыши, указателя, касания, прокрутки и анимаций), кроме `onClick`: выбор сообщает
 * `onSelectionChange` у `Tabs`.
 *
 * - Вкладке только с иконкой задайте `aria-label`: без подписи у неё нет имени.
 *
 * @summary Вкладка с подписью и иконкой, выбранная — с индикатором
 */
export function Tab({ children, className, disabled = false, ref, ...props }: TabProps): ReactElement {
  const { align, fullWidth, orientation, stacked, variant } = use(TabsContext)
  const horizontal = orientation === 'horizontal'

  return (
    // isolate: индикатор с -z-1 лежит под подписью, но над фоном плашки. Наведение на невыбранную вкладку —
    // непрозрачность 70% (в макете — 50%, как у заблокированной, и наведение было бы не отличить от блокировки).
    // Заблокированная — 50%, как в макете, и не реагирует на указатель. В строке вкладки не сжимаются (лишние
    // прокручиваются), с fullWidth делят ширину поровну.
    <TabPrimitive
      className={cn(
        'tw:relative tw:isolate tw:flex tw:cursor-pointer tw:gap-1.5 tw:text-sm/6 tw:font-medium tw:text-foreground-muted tw:transition tw:not-data-selected:hover:opacity-70 tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:outline-hidden tw:data-disabled:pointer-events-none tw:data-disabled:opacity-50 tw:motion-reduce:transition-none tw:[&>svg]:size-4 tw:[&>svg]:shrink-0',
        stacked
          ? cn('tw:flex-col tw:justify-center', stackedTabAligns[align])
          : cn('tw:items-center tw:whitespace-nowrap', tabAligns[align]),
        tabPaddings[variant][stacked ? 'stacked' : 'default'],
        tabVariants[variant],
        horizontal && (fullWidth ? 'tw:flex-1' : 'tw:shrink-0'),
        // Соседние «таблетки» в строке заходят друг на друга на 6px — промежуток между подписями как в макете. Вкладка
        // в фокусе — над соседями: иначе при keyboardActivation="manual" «таблетка» выбранной вкладки справа закрывала
        // бы часть её кольца.
        horizontal && variant === 'primary' && 'tw:not-first:-ms-1.5 tw:focus-visible:z-1',
        className,
      )}
      isDisabled={disabled}
      ref={ref}
      {...props}
    >
      {children}
      <SelectionIndicator
        className={cn(
          'tw:absolute tw:inset-s-0 tw:-z-1 tw:transition-[height,translate,width] tw:duration-250 tw:ease-out-fluid tw:motion-reduce:transition-none',
          indicatorVariants[variant],
          variant === 'secondary' && lineIndicators[orientation],
        )}
      />
    </TabPrimitive>
  )
}

/**
 * Разделитель вкладок: тонкая линия между соседними вкладками `primary`, как в макете. Ставьте его первым дочерним
 * элементом `Tab`, кроме первой вкладки. Рядом с выбранной вкладкой он скрыт, у `secondary` не рисуется. Скринридер его
 * не читает. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `span`.
 *
 * @summary Линия-разделитель между вкладками primary
 */
export function TabSeparator({ className, ...props }: TabSeparatorProps): ReactElement | null {
  const { orientation, variant } = use(TabsContext)

  if (variant === 'secondary') {
    return null
  }

  return (
    // Скрыт у выбранной вкладки и у следующей за ней: «таблетка» сама отделяет выбранную вкладку от соседей.
    <span
      aria-hidden="true"
      className={cn(
        'tw:pointer-events-none tw:absolute tw:rounded-sm tw:bg-field-foreground/6 tw:transition-opacity tw:in-data-selected:opacity-0 tw:in-[[data-selected]+*]:opacity-0 tw:motion-reduce:transition-none',
        separators[orientation],
        className,
      )}
      {...props}
    />
  )
}

/**
 * Панель вкладки: содержимое раздела, которое видно, пока выбрана вкладка `Tab` с тем же `id`. Скринридер называет
 * панель по её вкладке. Если в панели нет элементов в порядке Tab, фокус получает сама панель. Принимает `className`
 * (объединяется со стилем через `cn`), `style` и глобальные атрибуты React Aria элемента `div` (`data-*`, `dir`,
 * `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя, касания, прокрутки и анимаций).
 *
 * @summary Содержимое выбранной вкладки
 */
export function TabPanel({ className, ...props }: TabPanelProps): ReactElement {
  return (
    // Отступ 8px: кольцо фокуса панели (Focus Ring Shield) не прилегает к её содержимому.
    <TabPanelPrimitive
      className={cn(
        'tw:min-w-0 tw:flex-1 tw:rounded-xl tw:p-2 tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:outline-hidden',
        className,
      )}
      {...props}
    />
  )
}
