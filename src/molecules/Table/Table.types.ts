import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEventHandler,
  ReactNode,
  Ref,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react'

export type TableAlign = 'end' | 'start'

export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  /** Строки — `TableEmpty` или `TableRow`. */
  children?: ReactNode
  /** Ссылка на DOM-элемент тела таблицы (`tbody`). */
  ref?: Ref<HTMLTableSectionElement>
}

// Атрибут align исключён: в HTML он устарел, выравнивание задаёт одноимённый проп.
export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Выравнивание содержимого: `end` — для сумм и чисел, чтобы разряды стояли друг под другом, и для действий. */
  align?: TableAlign
  /**
   * Тег ячейки. По умолчанию `td`; `th` — заголовок строки (leading-ячейка макета): то, по чему строку называет
   * скринридер, например номер платежа или имя получателя. Ячейка `th` получает `scope="row"` и начертание Medium.
   */
  as?: TableCellTag
  /**
   * Содержимое: текст, иконка `svg` (16px; другой размер — классом или `style`), `Avatar` со столбцом текста (`div` из
   * двух `Text`: вторая строка приглушена), `Chip`, кнопки `Button`. Части ячейки стоят в строку через 8px, после
   * аватара — 12px, кнопки подряд — через 4px.
   */
  children?: ReactNode
  /**
   * Служебная ячейка: `drag` — ручка перетаскивания (`TableDragHandle`), `selection` — флажок выбора строки
   * (`Checkbox`). Задайте то же значение, что у `TableColumn` этой колонки.
   */
  control?: TableControl
  /** Ссылка на DOM-элемент ячейки. */
  ref?: Ref<HTMLTableCellElement>
}

export type TableCellTag = 'td' | 'th'

// Атрибут align исключён: в HTML он устарел, выравнивание задаёт одноимённый проп.
export interface TableColumnProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Выравнивание заголовка — то же, что у ячеек колонки. */
  align?: TableAlign
  /**
   * Заголовок колонки: короткая подпись и, при необходимости, кнопка с подсказкой (`TooltipTrigger`) после неё — через
   * 4px. В колонке `selection` — флажок «выбрать все», в колонке `drag` и в колонке действий — подпись с `hideHeader`.
   */
  children?: ReactNode
  /**
   * Служебная колонка: `drag` — ручки перетаскивания, `selection` — флажки выбора строк. Она шириной с элемент
   * управления, без разделителя, и до следующей колонки остаётся 16px, как в макете.
   */
  control?: TableControl
  /**
   * Скрыть подпись: её читает только скринридер, а линии-разделителя перед колонкой нет. Для колонок, назначение
   * которых видно по содержимому, — действий («Действия») и ручек перетаскивания («Порядок»), как в макете. Такая
   * колонка не сортируется: кнопки сортировки у скрытой подписи нет, поэтому `onSort` и `sortDirection` с ней не
   * задавайте.
   */
  hideHeader?: boolean
  /**
   * Сортирует таблицу по колонке: подпись становится кнопкой, щелчок по ней вызывает обработчик с событием щелчка.
   * Передайте `column.getToggleSortingHandler()` из TanStack Table, только если `column.getCanSort()`: обработчик
   * TanStack Table возвращает и колонке без сортировки. Без обработчика колонка не сортируется. Сортировку по
   * нескольким колонкам (Shift в TanStack Table) выключите — `enableMultiSort: false`: `sortDirection` задаёт
   * `aria-sort`, а WAI-ARIA просит ставить его только одной колонке.
   */
  onSort?: MouseEventHandler<HTMLButtonElement>
  /** Ссылка на DOM-элемент заголовка колонки (`th`). */
  ref?: Ref<HTMLTableCellElement>
  /**
   * Направление сортировки по колонке: шеврон вверх — по возрастанию, вниз — по убыванию, подпись темнее. Без значения
   * таблица по колонке не отсортирована. Без `onSort` шеврон показывает постоянную сортировку, которую пользователь не
   * меняет. Скринридер узнаёт направление из `aria-sort`, поэтому задавайте его только одной колонке — той, по которой
   * отсортирована таблица.
   */
  sortDirection?: TableSortDirection
}

export interface TableContentProps extends TableHTMLAttributes<HTMLTableElement> {
  /**
   * Имя таблицы для скринридера, если у неё нет видимого заголовка; с заголовком задайте вместо него `aria-labelledby`.
   */
  'aria-label'?: string
  /** `TableHeader` и `TableBody`. */
  children?: ReactNode
  /** Ссылка на DOM-элемент таблицы (`table`). */
  ref?: Ref<HTMLTableElement>
}

/** Значение контекста таблицы для её частей: вид и ширина колонок корня `Table`. */
export interface TableContextValue {
  /** Ширина колонок: от неё зависят перенос текста и ширина заголовков `TableColumn`. */
  layout: TableLayout
  /** Вид таблицы: от него зависят подложка строк, шапка и пустое состояние. */
  variant: TableVariant
}

export type TableControl = 'drag' | 'selection'

export interface TableDragHandleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Что перетаскивается — для скринридера: «Переместить платёж #4586932». */
  'aria-label': string
  /** Ссылка на DOM-элемент ручки (`button`): её получает библиотека перетаскивания. */
  ref?: Ref<HTMLButtonElement>
}

export interface TableEmptyProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /**
   * Иконка `svg` (20px, приглушённая; для ошибки задайте ей класс цвета danger), заголовок — `Text` размера `sm`
   * среднего начертания, пояснение — `Text` размера `xs`.
   */
  children?: ReactNode
  /** Число колонок таблицы: ячейка пустого состояния занимает всю строку. */
  colSpan: number
  /** Ссылка на DOM-элемент ячейки пустого состояния (`td`). */
  ref?: Ref<HTMLTableCellElement>
}

export interface TableFooterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Группы подвала — `div` с иконкой, текстом или кнопками: первая прижата к началу, последняя — к концу. Внутри группы
   * части через 8px, иконка — 20px, приглушённая.
   */
  children?: ReactNode
  /** Ссылка на DOM-элемент подвала. */
  ref?: Ref<HTMLDivElement>
}

export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  /** Заголовки колонок — `TableColumn`. */
  children?: ReactNode
  /** Ссылка на DOM-элемент шапки таблицы (`thead`). */
  ref?: Ref<HTMLTableSectionElement>
}

export type TableLayout = 'equal' | 'leading'

export interface TableProps extends HTMLAttributes<HTMLDivElement> {
  /** `TableContent` и, при необходимости, `TableFooter` под ним. */
  children?: ReactNode
  /**
   * Ширина колонок (свойство width макета): `leading` — колонки шириной с содержимое, а первая колонка с данными
   * занимает остаток (для таблиц с главной колонкой: номер, получатель); `equal` — колонки делят ширину поровну (сводки
   * и дашборды, где важнее единообразие), длинный текст переносится. При `equal` ширина колонок не зависит от
   * содержимого, и в узкой таблице оно выходит за ячейки: задайте `TableContent` минимальную ширину (`className`),
   * тогда на узком экране таблица прокручивается целиком.
   */
  layout?: TableLayout
  /** Ссылка на DOM-элемент корня таблицы. */
  ref?: Ref<HTMLDivElement>
  /**
   * Вид: `primary` — строки на белой подложке в серой рамке (для большинства экранов); `secondary` — без рамки и
   * подложки, шапка на серой плашке: для таблицы внутри карточки или панели.
   */
  variant?: TableVariant
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Ячейки — `TableCell`. */
  children?: ReactNode
  /**
   * Заблокировать строку: она полупрозрачная и не реагирует на указатель. Недоступной скринридеру браузер передаёт
   * только саму строку (`aria-disabled`), но не её ячейки, поэтому при чтении по ячейкам блокировку называют
   * заблокированные элементы управления. Их (флажок, кнопки) заблокируйте сами: с клавиатуры они остаются доступны.
   */
  disabled?: boolean
  /**
   * Строку перетаскивают: она поднята над таблицей — белая подложка со скруглением 16px и тень, без линии снизу.
   * Передайте состояние библиотеки перетаскивания (в dnd-kit — `isDragging` из `useSortable`).
   */
  dragging?: boolean
  /** Ссылка на DOM-элемент строки (`tr`). */
  ref?: Ref<HTMLTableRowElement>
}

export type TableSortDirection = 'ascending' | 'descending'

/** Пропсы внутреннего шеврона сортировки `TableSortIcon`. */
export interface TableSortIconProps {
  /** Направление сортировки: шеврон смотрит вверх при `ascending` и вниз при `descending`. */
  direction: TableSortDirection
}

export type TableVariant = 'primary' | 'secondary'
