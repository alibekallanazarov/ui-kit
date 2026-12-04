import { use, useMemo, type ReactElement } from 'react'

import { ChevronUp, Grip } from '@gravity-ui/icons'
import { cn } from 'cn'

import { TableContext } from './Table.context.ts'
import {
  aligns,
  bodies,
  cellVariants,
  columnVariants,
  controls,
  emptyVariants,
  layouts,
  roots,
} from './Table.styles.ts'
import type {
  TableBodyProps,
  TableCellProps,
  TableColumnProps,
  TableContentProps,
  TableDragHandleProps,
  TableEmptyProps,
  TableFooterProps,
  TableHeaderProps,
  TableProps,
  TableRowProps,
  TableSortIconProps,
} from './Table.types.ts'

// Шеврон сортировки 10px (chevron-down и chevron-up макета — ChevronUp Gravity UI): один рисунок, по убыванию повёрнут
// вниз.
function TableSortIcon({ direction }: TableSortIconProps): ReactElement {
  return (
    <ChevronUp
      aria-hidden="true"
      className={cn(
        'tw:size-2.5 tw:shrink-0 tw:transition-transform tw:duration-100 tw:ease-out tw:motion-reduce:transition-none',
        direction === 'descending' && 'tw:rotate-180',
      )}
    />
  )
}

/**
 * Таблица: данные в строках и колонках, которые сравнивают между собой, — платежи, переводы, операции по счёту. Только
 * вид: перетаскивание, сортировку, выбор строк и пагинацию дают headless-библиотеки (dnd-kit, TanStack Table), а части
 * таблицы показывают их состояние. Собирается из частей: `TableContent` с `TableHeader` (заголовки `TableColumn`) и
 * `TableBody` (строки `TableRow` с ячейками `TableCell` или `TableEmpty`), под ним — `TableFooter`. Широкая таблица
 * прокручивается по горизонтали внутри `TableContent`, подвал остаётся на месте. Принимает `className` (объединяется со
 * стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * - Первая колонка с данными — то, по чему строку узнают (номер, получатель); её ячейки — `TableCell` с `as="th"`.
 * - Действия над строкой — кнопки `Button` в последней колонке: просмотр, изменение, удаление.
 * - Статус и категория — `Chip`, изменение показателя — `Chip` рядом со значением.
 * - Подвал с пагинацией — только если строки не помещаются на одну страницу.
 *
 * Для списка однотипных элементов без колонок используйте `Card` или список; для пар «название — значение» об одном
 * предмете — список описаний `dl`.
 *
 * @summary Таблица в 2 вариантах с сортировкой, выбором и перетаскиванием строк, пустым состоянием и подвалом
 */
export function Table({
  children,
  className,
  layout = 'leading',
  ref,
  variant = 'primary',
  ...props
}: TableProps): ReactElement {
  const context = useMemo(() => ({ layout, variant }), [layout, variant])

  return (
    // min-w-0: в строке flex или сетке корень сжимается до ширины контейнера, и прокручивается таблица, а не страница.
    <div className={cn('tw:flex tw:min-w-0 tw:flex-col', roots[variant], className)} ref={ref} {...props}>
      <TableContext value={context}>{children}</TableContext>
    </div>
  )
}

/**
 * Сама таблица (`table`) в области прокрутки: широкая таблица прокручивается по горизонтали, а корень `Table` и подвал
 * остаются шириной с контейнер. Задайте `aria-label` или `aria-labelledby` — по ним скринридер называет таблицу.
 * Принимает `className` (объединяется со стилем таблицы через `cn`) и остальные атрибуты элемента `table`.
 *
 * @summary Таблица с шапкой и строками в области горизонтальной прокрутки
 */
export function TableContent({ className, ref, ...props }: TableContentProps): ReactElement {
  const { layout } = use(TableContext)

  return (
    // border-separate: у ячеек со схлопнутыми границами нет скруглений, а углы подложки primary скруглены у ячеек.
    <div className="tw:overflow-x-auto">
      <table
        className={cn(
          'tw:w-full tw:border-separate tw:border-spacing-0 tw:text-sm/6 tw:text-foreground',
          layouts[layout],
          className,
        )}
        ref={ref}
        {...props}
      />
    </div>
  )
}

/**
 * Шапка таблицы: строка заголовков колонок `TableColumn`. Ставьте её первой в `TableContent`. Своего стиля у неё нет;
 * принимает `className` и остальные атрибуты элемента `thead`.
 *
 * @summary Шапка таблицы со строкой заголовков колонок
 */
export function TableHeader({ children, ...props }: TableHeaderProps): ReactElement {
  return (
    <thead {...props}>
      <tr>{children}</tr>
    </thead>
  )
}

/**
 * Заголовок колонки: короткая подпись данных колонки. С `onSort` подпись — кнопка сортировки; `sortDirection`
 * показывает направление шевроном (`aria-sort` для скринридера) и без `onSort`, если сортировку пользователь не меняет.
 * Колонки разделены короткой линией, как в макете; перед колонкой со скрытой подписью и после служебной колонки линии
 * нет. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `th`.
 *
 * - Подсказку к подписи (`TooltipTrigger` с кнопкой-иконкой) ставьте только в колонку без сортировки: кнопка внутри
 *   кнопки недопустима.
 * - Колонке действий и колонке ручек перетаскивания дайте подпись с `hideHeader`: в макете она не видна, но скринридер
 *   называет по ней колонку.
 *
 * @summary Заголовок колонки с сортировкой, подсказкой или флажком «выбрать все»
 */
export function TableColumn({
  align = 'start',
  children,
  className,
  control,
  hideHeader = false,
  onSort,
  ref,
  sortDirection,
  ...props
}: TableColumnProps): ReactElement {
  const { variant } = use(TableContext)

  let content: ReactElement | null = null
  if (hideHeader) {
    content = <span className="tw:sr-only">{children}</span>
  } else if (onSort) {
    content = (
      // Наведение на сортируемую колонку делает подпись темнее (в макете не нарисовано); фокус — Focus Ring Shield
      // вокруг подписи (умещается в отступы заголовка). text-start: браузер центрирует текст кнопки.
      <button
        className="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-sm tw:text-start tw:transition-colors tw:hover:text-foreground tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:outline-hidden tw:motion-reduce:transition-none"
        onClick={onSort}
        type="button"
      >
        <span className={cn('tw:flex-1', aligns[align])}>{children}</span>
        {sortDirection && <TableSortIcon direction={sortDirection} />}
      </button>
    )
  } else if (sortDirection) {
    // Постоянная сортировка без кнопки: шеврон там же, где у кнопки сортировки, чтобы направление, которое скринридер
    // узнаёт из aria-sort, было видно.
    content = (
      <div className="tw:flex tw:items-center tw:gap-2">
        <span className={cn('tw:flex-1', aligns[align])}>{children}</span>
        <TableSortIcon direction={sortDirection} />
      </div>
    )
  } else if (children) {
    // Подпись и кнопка подсказки после неё — через 4px, как иконка circle-info в макете. Высота — строка подписи (lh):
    // флажок «выбрать все» с областью нажатия 24px выступает за неё и не делает шапку выше, чем в макете.
    content = <div className={cn('tw:flex tw:h-lh tw:items-center tw:gap-1', aligns[align])}>{children}</div>
  }

  return (
    // Разделитель — линия 1×16px цвета separator у конца колонки, посередине промежутка 32px между подписями. У
    // последней колонки и перед колонкой со скрытой подписью (колонка действий) его нет, как в макете.
    <th
      aria-sort={sortDirection}
      className={cn(
        'tw:relative tw:px-4 tw:text-start tw:align-middle tw:text-xs tw:font-medium tw:text-foreground-muted tw:after:pointer-events-none tw:after:absolute tw:after:inset-e-0 tw:after:top-1/2 tw:after:h-4 tw:after:w-px tw:after:-translate-y-1/2 tw:after:rounded-sm tw:after:bg-separator tw:last:after:hidden tw:has-[+th[data-hide-header]]:after:hidden',
        columnVariants[variant],
        // Отсортированная колонка — подпись цвета foreground, как sortingHighest и sortingLowest в макете.
        sortDirection && 'tw:text-foreground',
        control && controls[control],
        className,
      )}
      data-control={control}
      data-hide-header={hideHeader || undefined}
      ref={ref}
      scope="col"
      {...props}
    >
      {content}
    </th>
  )
}

/**
 * Тело таблицы: строки `TableRow`, а если строк нет — `TableEmpty`. У `primary` строки лежат на белой подложке со
 * скруглёнными углами. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `tbody`.
 *
 * @summary Тело таблицы со строками на подложке
 */
export function TableBody({ className, ref, ...props }: TableBodyProps): ReactElement {
  const { variant } = use(TableContext)

  return <tbody className={cn(bodies[variant], className)} ref={ref} {...props} />
}

/**
 * Строка таблицы: одна запись — платёж, перевод, операция. Строки разделены линией; при наведении строка подсвечена.
 * `disabled` делает строку полупрозрачной и недоступной для указателя, но не для клавиатуры: кнопки и флажок в её
 * ячейках заблокируйте сами (`disabled`). `dragging` делает строку поднятой над таблицей, пока её перетаскивают.
 * Выбранную строку показывает флажок в колонке `selection`. Принимает `className` (объединяется со стилем через `cn`) и
 * остальные атрибуты элемента `tr`.
 *
 * @summary Строка таблицы с наведением, заблокированным состоянием и перетаскиванием
 */
export function TableRow({
  className,
  disabled = false,
  dragging = false,
  ref,
  ...props
}: TableRowProps): ReactElement {
  return (
    // group/row: наведение и блокировку строки рисуют её ячейки (фон tr не скругляется вместе с углами подложки).
    // Поднятая строка — белая подложка со скруглением 16px, как у угловых ячеек подложки, и тень overlay; ячейки при
    // этом прозрачные, иначе их фон закрыл бы светлый внутренний край тени (в тёмной теме по нему строку и видно).
    // dnd-kit сбрасывает фон поднятого элемента в слое @layer dnd-kit, но вставляет свой стиль в начало head, поэтому
    // слой объявлен раньше слоёв Tailwind и класс фона его перекрывает. В режиме принудительных цветов теней нет, и
    // строку обводит контур, как Card.
    <tr
      aria-disabled={disabled || undefined}
      className={cn(
        'tw:group/row',
        disabled && 'tw:pointer-events-none',
        dragging && 'tw:rounded-2xl tw:bg-surface tw:shadow-overlay tw:forced-colors:outline',
        className,
      )}
      data-dragging={dragging || undefined}
      ref={ref}
      {...props}
    />
  )
}

/**
 * Ячейка таблицы: значение одной колонки в строке. Части содержимого стоят в строку по центру высоты (как типы actions,
 * chip, compare, value, visual и visualSupport ячейки макета): текст, иконка `svg` 16px, `Avatar` со столбцом из двух
 * `Text` (вторая строка приглушена), `Chip`, кнопки `Button`. Ячейка первой колонки с данными — `as="th"`: заголовок
 * строки, начертание Medium. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента
 * `td` или `th`.
 *
 * @summary Ячейка со значением, аватаром, меткой или кнопками действий
 */
export function TableCell({
  align = 'start',
  as: Tag = 'td',
  children,
  className,
  control,
  ref,
  ...props
}: TableCellProps): ReactElement {
  const { variant } = use(TableContext)

  return (
    // Высота строки 56px, отступы 16px по бокам, как у строки макета. Линия separator-tertiary 50% снизу — внутренняя
    // тень, а не рамка: рамку ячейки Chrome прибавляет к её высоте, и строка была бы выше 56px; тень лежит внутри
    // строки, как линия макета, и поверх слоя наведения. В режиме принудительных цветов теней нет, и линия — рамка.
    // Наведение — слой default 30% поверх подложки (фоновая картинка, чтобы не заменить цвет подложки), как слой bg
    // макета. Картинка — произвольный градиент, а не утилиты from-* и to-*: они регистрируют глобальные @property
    // --tw-gradient-* с типом <color>, и градиенты Tailwind v3 приложения стали бы прозрачными. Заблокированная строка
    // — непрозрачность 50%. У перетаскиваемой строки (TableRow с dragging) подложку рисует сама строка: ячейки
    // прозрачные, линии снизу нет (и рамки в режиме принудительных цветов: строку обводит контур).
    <Tag
      className={cn(
        'tw:h-14 tw:px-4 tw:py-2 tw:text-start tw:align-middle tw:shadow-[inset_0_-1px_0_color-mix(in_oklab,var(--tw-color-separator-tertiary)_50%,transparent)] tw:group-hover/row:bg-[linear-gradient(color-mix(in_oklab,var(--tw-color-default)_30%,transparent),color-mix(in_oklab,var(--tw-color-default)_30%,transparent))] tw:group-aria-disabled/row:opacity-50 tw:group-data-dragging/row:border-b-0 tw:group-data-dragging/row:bg-transparent tw:group-data-dragging/row:shadow-none tw:forced-colors:border-b',
        cellVariants[variant],
        Tag === 'th' && 'tw:font-medium',
        control && controls[control],
        className,
      )}
      data-control={control}
      ref={ref}
      scope={Tag === 'th' ? 'row' : undefined}
      {...props}
    >
      {/* Промежутки — по типам ячейки макета: 8px, после аватара (span с aria-hidden или role="img") 12px, между */}
      {/* кнопками действий 4px. Вторая строка текста рядом с аватаром — приглушённая (visualSupport). Иконка — */}
      {/* 16px, если у неё нет своего размера в CSS: класса или style (например, 20px у префикса макета; правило в */}
      {/* :where с нулевой специфичностью). Атрибуты width и height CSS перекрывает: их ставят иконки Gravity UI. */}
      <div
        className={cn(
          'tw:flex tw:items-center tw:gap-2 tw:has-[>button+button]:gap-1 tw:has-[>span[aria-hidden=true],>span[role=img]]:gap-3 tw:[&_p+p]:text-foreground-muted tw:[&>svg]:shrink-0 tw:[:where(&>svg)]:size-4',
          aligns[align],
        )}
      >
        {children}
      </div>
    </Tag>
  )
}

/**
 * Ручка перетаскивания строки: шесть точек, как в макете. Только вид и доступное имя — перемещение даёт библиотека
 * перетаскивания (например, dnd-kit: `handleRef` из `useSortable` передайте ручке, `ref` — строке `TableRow`). Ставьте
 * её в `TableCell` с `control="drag"`, а колонке — `TableColumn` с `control="drag"`. Принимает `className`
 * (объединяется со стилем через `cn`) и остальные атрибуты элемента `button`, кроме `children`.
 *
 * @summary Ручка перетаскивания строки
 */
export function TableDragHandle({ className, ref, ...props }: TableDragHandleProps): ReactElement {
  return (
    // Точки — иконка grip Gravity UI 10px: блок точек 5×8px, как в макете (точки около 1,9px через 1,25px, в макете —
    // 2px через 1px); цвет foreground 20%. touch-none — чтобы касание ручки не прокручивало страницу, пока библиотека
    // ждёт начала перетаскивания (dnd-kit начинает его после удержания). Нажатие делает точки темнее.
    <button
      className={cn(
        'tw:flex tw:h-4 tw:w-2.75 tw:cursor-grab tw:touch-none tw:items-center tw:justify-center tw:rounded-xs tw:text-foreground/20 tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:outline-hidden tw:active:cursor-grabbing tw:active:text-foreground/40',
        className,
      )}
      ref={ref}
      type="button"
      {...props}
    >
      <Grip aria-hidden="true" className="tw:size-2.5 tw:shrink-0" />
    </button>
  )
}

/**
 * Пустое состояние: строка на всю ширину вместо строк данных — ничего не найдено, данных ещё нет или их не удалось
 * загрузить (TableEmpty макета). По центру — иконка `svg` (20px, приглушённая), заголовок — `Text` размера `sm`
 * среднего начертания и пояснение — `Text` размера `xs` (приглушённое). Ставьте её в `TableBody` вместо строк и
 * передайте в `colSpan` число колонок. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты
 * элемента `td`.
 *
 * @summary Пустое состояние таблицы с иконкой, заголовком и пояснением
 */
export function TableEmpty({ children, className, ref, ...props }: TableEmptyProps): ReactElement {
  const { variant } = use(TableContext)

  return (
    <tr>
      {/* Высота 480px и промежутки по макету: иконка, через 16px заголовок, через 2px пояснение. Цвет и размер */}
      {/* иконки — в :where (нулевая специфичность): класс иконки перекрывает их, например danger у ошибки (type */}
      {/* error). whitespace-normal отменяет nowrap раскладки leading у таблицы: иначе пояснение шло бы одной */}
      {/* строкой и на узком экране растягивало таблицу шире области прокрутки. */}
      <td
        className={cn('tw:h-120 tw:px-4 tw:text-center tw:whitespace-normal', emptyVariants[variant], className)}
        ref={ref}
        {...props}
      >
        <div className="tw:flex tw:flex-col tw:items-center tw:gap-0.5 tw:[&>p+p]:text-foreground-muted tw:[&>svg]:mb-3.5 tw:[:where(&>svg)]:size-5 tw:[:where(&>svg)]:text-foreground-muted">
          {children}
        </div>
      </td>
    </tr>
  )
}

/**
 * Подвал таблицы под строками: итог (иконка, подпись и сумма) или пагинация (сколько показано и кнопки страниц),
 * TableFooter макета. Группы подвала — `div`: первая прижата к началу, последняя — к концу; на узком экране они
 * переносятся. Ставьте его в `Table` после `TableContent`. Принимает `className` (объединяется со стилем через `cn`) и
 * остальные атрибуты элемента `div`.
 *
 * @summary Подвал таблицы с итогом или пагинацией
 */
export function TableFooter({ className, ref, ...props }: TableFooterProps): ReactElement {
  return (
    // Отступы 16px и 10px; с кнопками справа отступ 8px — у кнопок свой внутренний отступ, как в макете. Внутри группы
    // части через 8px, иконка 20px цвета foreground-muted (circle-dollar макета), если у неё нет своего размера и цвета
    // в классе (правила в :where с нулевой специфичностью). Последняя группа прижата к концу и после переноса на узком
    // экране.
    <div
      className={cn(
        'tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-4 tw:px-4 tw:py-2.5 tw:text-sm/6 tw:text-foreground tw:*:flex tw:*:items-center tw:*:gap-2 tw:*:last:ms-auto tw:has-[button]:pe-2 tw:[&>*>svg]:shrink-0 tw:[:where(&>*>svg)]:size-5 tw:[:where(&>*>svg)]:text-foreground-muted',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}
