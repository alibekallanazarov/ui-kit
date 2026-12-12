import { useState, type ReactElement, type ReactNode } from 'react'

import { configurator } from '@dnd-kit/abstract'
import { RestrictToVerticalAxis } from '@dnd-kit/abstract/modifiers'
import { Accessibility, type DragDropManagerInput } from '@dnd-kit/dom'
import { move } from '@dnd-kit/helpers'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import {
  ArrowDown,
  ArrowUp,
  ChartPie,
  ChevronLeft,
  ChevronRight,
  CircleDollar,
  CircleInfo,
  CircleXmark,
  Eye,
  Magnifier,
  Pencil,
  TrashBin,
} from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type SortDirection,
} from '@tanstack/react-table'
import { expect, screen, waitFor } from 'storybook/test'

import { Checkbox } from '~/molecules/Checkbox/index.ts'

import { Avatar } from '~/atoms/Avatar/index.ts'
import { Button } from '~/atoms/Button/index.ts'
import { Chip, type ChipProps } from '~/atoms/Chip/index.ts'
import { Text } from '~/atoms/Text/index.ts'
import { Tooltip, TooltipTrigger } from '~/atoms/Tooltip/index.ts'

import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableContent,
  TableDragHandle,
  TableEmpty,
  TableFooter,
  TableHeader,
  TableRow,
} from './Table.tsx'
import type { TableColumnProps } from './Table.types.ts'

// Иконки — Gravity UI: кнопок действий и пагинации 16px (размер задаёт Button), подвала — 20px, пустого состояния —
// 20px (размер и приглушённый цвет задают TableFooter и TableEmpty), стрелки метки — 12px (Chip). Цвет — currentColor.
// Декоративны (aria-hidden): имя кнопке даёт aria-label или текст.

type PaymentStatus = 'active' | 'paused'

interface Payment {
  amount: number
  card: string
  id: string
  initials: string
  purpose: string
  recipient: string
  status: PaymentStatus
}

// Автоплатежи клиента: номер, получатель с картой, назначение, сумма и статус.
const payments: Payment[] = [
  {
    amount: 1_500_000,
    card: '8600 •••• 4521',
    id: '#4586932',
    initials: 'ДК',
    purpose: 'Аренда квартиры',
    recipient: 'Дилноза Каримова',
    status: 'active',
  },
  {
    amount: 120_000,
    card: '9860 •••• 1187',
    id: '#4586933',
    initials: 'АР',
    purpose: 'Мобильная связь',
    recipient: 'Алишер Рахимов',
    status: 'active',
  },
  {
    amount: 450_000,
    card: '8600 •••• 7730',
    id: '#4586934',
    initials: 'МУ',
    purpose: 'Детский сад',
    recipient: 'Мадина Усманова',
    status: 'paused',
  },
  {
    amount: 2_300_000,
    card: '5614 •••• 0092',
    id: '#4586935',
    initials: 'ТН',
    purpose: 'Погашение кредита',
    recipient: 'Тимур Назаров',
    status: 'active',
  },
  {
    amount: 85_000,
    card: '9860 •••• 3305',
    id: '#4586936',
    initials: 'СА',
    purpose: 'Интернет',
    recipient: 'Севара Алиева',
    status: 'active',
  },
  {
    amount: 300_000,
    card: '8600 •••• 6618',
    id: '#4586937',
    initials: 'БЮ',
    purpose: 'Спортзал',
    recipient: 'Бахтиёр Юлдашев',
    status: 'paused',
  },
  {
    amount: 640_000,
    card: '9860 •••• 2274',
    id: '#4586938',
    initials: 'НТ',
    purpose: 'Коммунальные услуги',
    recipient: 'Нигора Ташкентова',
    status: 'active',
  },
]

const statuses: Record<PaymentStatus, { color: ChipProps['color']; label: string }> = {
  active: { color: 'success', label: 'Активен' },
  paused: { color: 'warning', label: 'Приостановлен' },
}

// Сумма с разрядами и валютой; Intl разделяет разряды неразрывным пробелом, между числом и валютой — тоже он.
const formatAmount = (amount: number): string => `${new Intl.NumberFormat('ru-RU').format(amount)} сум`

// Ячейки строки автоплатежа — общие для историй: номер — заголовок строки, получатель — аватар с именем и картой,
// статус — метка, действия — кнопки-иконки.
function PaymentIdCell({ payment }: { payment: Payment }): ReactElement {
  return <TableCell as="th">{payment.id}</TableCell>
}

function RecipientCell({ payment }: { payment: Payment }): ReactElement {
  return (
    <TableCell>
      <Avatar>{payment.initials}</Avatar>
      <div>
        <Text size="xs">{payment.recipient}</Text>
        <Text size="xs">{payment.card}</Text>
      </div>
    </TableCell>
  )
}

function StatusCell({ payment }: { payment: Payment }): ReactElement {
  const status = statuses[payment.status]

  return (
    <TableCell>
      <Chip color={status.color} variant="soft">
        {status.label}
      </Chip>
    </TableCell>
  )
}

function ActionsCell({ disabled = false, payment }: { disabled?: boolean; payment: Payment }): ReactElement {
  return (
    <TableCell align="end">
      <Button aria-label={`Открыть автоплатёж ${payment.id}`} disabled={disabled} iconOnly size="sm" variant="tertiary">
        <Eye aria-hidden="true" />
      </Button>
      <Button
        aria-label={`Изменить автоплатёж ${payment.id}`}
        disabled={disabled}
        iconOnly
        size="sm"
        variant="tertiary"
      >
        <Pencil aria-hidden="true" />
      </Button>
      <Button
        aria-label={`Удалить автоплатёж ${payment.id}`}
        disabled={disabled}
        iconOnly
        size="sm"
        variant="dangerSoft"
      >
        <TrashBin aria-hidden="true" />
      </Button>
    </TableCell>
  )
}

// Шапка и строки автоплатежей без сортировки и выбора — для историй вида, подвала и состояний строки.
function PaymentsContent({ disabledId, rows = payments }: { disabledId?: string; rows?: Payment[] }): ReactElement {
  return (
    <TableContent aria-label="Автоплатежи">
      <TableHeader>
        <TableColumn>Номер</TableColumn>
        <TableColumn>Получатель</TableColumn>
        <TableColumn>Назначение</TableColumn>
        <TableColumn align="end">Сумма</TableColumn>
        <TableColumn>Статус</TableColumn>
        <TableColumn hideHeader>Действия</TableColumn>
      </TableHeader>
      <TableBody>
        {rows.map((payment) => {
          const disabled = payment.id === disabledId

          return (
            <TableRow disabled={disabled} key={payment.id}>
              <PaymentIdCell payment={payment} />
              <RecipientCell payment={payment} />
              <TableCell>{payment.purpose}</TableCell>
              <TableCell align="end">{formatAmount(payment.amount)}</TableCell>
              <StatusCell payment={payment} />
              <ActionsCell disabled={disabled} payment={payment} />
            </TableRow>
          )
        })}
      </TableBody>
    </TableContent>
  )
}

// Возможности TanStack Table для историй: сортировка, выбор строк и пагинация. Объявлены на уровне модуля, как требует
// TanStack Table v9 (стабильные входные данные).
const features = tableFeatures({
  paginatedRowModel: createPaginatedRowModel(),
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
})

const columnHelper = createColumnHelper<typeof features, Payment>()

const columns = columnHelper.columns([
  columnHelper.accessor('id', { header: 'Номер', sortFn: 'alphanumeric' }),
  columnHelper.accessor('recipient', { header: 'Получатель', sortFn: 'alphanumeric' }),
  columnHelper.accessor('purpose', { enableSorting: false, header: 'Назначение' }),
  columnHelper.accessor('amount', { header: 'Сумма', sortFn: 'basic' }),
])

// Направление сортировки TanStack Table ('asc' | 'desc' | false) в значение aria-sort для TableColumn.
const sortDirections: Record<SortDirection, TableColumnProps['sortDirection']> = {
  asc: 'ascending',
  desc: 'descending',
}

// Строки страницы с пагинацией TanStack Table: «1–5 из 7 автоплатежей».
const getPageRange = (pageIndex: number, pageSize: number, total: number): string =>
  `${pageIndex * pageSize + 1}–${Math.min((pageIndex + 1) * pageSize, total)}\u00A0из\u00A0${total}\u00A0автоплатежей`

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: заголовки колонок цвета foreground-muted на surface-secondary
// — 4,2:1 (в каждой истории). Цвета оставлены как в макете, поэтому проверка контраста выключена.
const meta = {
  component: Table,
  // Ширину таблицы задаёт контейнер; в историях — ширина таблицы макета. Классы в историях не работают
  // (.storybook/preview.css), поэтому — style.
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 980 }}>
        <Story />
      </div>
    ),
  ],
  parameters: { a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } } },
  subcomponents: {
    TableBody,
    TableCell,
    TableColumn,
    TableContent,
    TableDragHandle,
    TableEmpty,
    TableFooter,
    TableHeader,
    TableRow,
  },
} satisfies Meta<typeof Table>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Список записей, которые сравнивают и упорядочивают: колонки «Номер», «Получатель» и «Сумма» сортируются щелчком по
 * заголовку (TanStack Table): текст — сначала по возрастанию, суммы — сначала по убыванию, повторный щелчок меняет
 * направление. Вид и ширина колонок по умолчанию.
 *
 * @summary Таблица с сортировкой по колонкам (primary, leading)
 */
export const Default: Story = {
  render: function Render(args): ReactElement {
    // Сортировка только по одной колонке: aria-sort WAI-ARIA просит ставить одному заголовку, а Shift в TanStack Table
    // включил бы сортировку по нескольким.
    const table = useTable({
      columns,
      data: payments,
      enableMultiSort: false,
      features,
      getRowId: (row) => row.id,
    })

    return (
      <Table {...args}>
        <TableContent aria-label="Автоплатежи">
          <TableHeader>
            {table.getHeaderGroups()[0]?.headers.map((header) => {
              const sorted = header.column.getIsSorted()

              return (
                <TableColumn
                  align={header.column.id === 'amount' ? 'end' : 'start'}
                  key={header.id}
                  // TanStack Table возвращает обработчик и колонке без сортировки (проверка внутри него), а с
                  // обработчиком подпись стала бы кнопкой, которая ничего не делает.
                  onSort={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                  sortDirection={sorted ? sortDirections[sorted] : undefined}
                >
                  <table.FlexRender header={header} />
                </TableColumn>
              )
            })}
            <TableColumn>Статус</TableColumn>
            <TableColumn hideHeader>Действия</TableColumn>
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                <PaymentIdCell payment={row.original} />
                <RecipientCell payment={row.original} />
                <TableCell>{row.original.purpose}</TableCell>
                <TableCell align="end">{formatAmount(row.original.amount)}</TableCell>
                <StatusCell payment={row.original} />
                <ActionsCell payment={row.original} />
              </TableRow>
            ))}
          </TableBody>
        </TableContent>
      </Table>
    )
  },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    const amount = canvas.getByRole('columnheader', { name: 'Сумма' })
    await expect(amount).not.toHaveAttribute('aria-sort')
    await expect(canvas.queryByRole('button', { name: 'Назначение' })).not.toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: 'Сумма' }))
    await expect(amount).toHaveAttribute('aria-sort', 'descending')
    await expect(canvas.getAllByRole('rowheader')[0]).toHaveTextContent('#4586935')

    await userEvent.click(canvas.getByRole('button', { name: 'Сумма' }))
    await expect(amount).toHaveAttribute('aria-sort', 'ascending')
    await expect(canvas.getAllByRole('rowheader')[0]).toHaveTextContent('#4586936')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Таблица внутри карточки или панели, где серая рамка была бы лишней: строки без подложки, шапка на серой плашке.
 *
 * @summary Таблица без рамки (secondary)
 */
export const Secondary: Story = {
  args: { children: <PaymentsContent />, variant: 'secondary' },
  parameters: { surface: true },
}

/**
 * Массовые действия над строками: флажки выбора в служебной колонке, флажок в шапке выбирает все строки таблицы и
 * показывает частичный выбор (TanStack Table; в таблице с пагинацией только строки страницы выбирают
 * `getIsAllPageRowsSelected` и `getToggleAllPageRowsSelectedHandler`). Флажок в шапке — на сером фоне (`primary`), в
 * строках — на белой подложке (`secondary`), как в макете.
 *
 * @summary Выбор строк флажками с «выбрать все» (control="selection")
 */
export const Selection: Story = {
  render: function Render(args): ReactElement {
    const table = useTable({ columns, data: payments, features, getRowId: (row) => row.id })

    return (
      <Table {...args}>
        <TableContent aria-label="Автоплатежи">
          <TableHeader>
            <TableColumn control="selection">
              <Checkbox
                aria-label="Выбрать все автоплатежи"
                checked={table.getIsAllRowsSelected()}
                indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
                onChange={table.getToggleAllRowsSelectedHandler()}
              />
            </TableColumn>
            <TableColumn>Номер</TableColumn>
            <TableColumn>Получатель</TableColumn>
            <TableColumn>Назначение</TableColumn>
            <TableColumn align="end">Сумма</TableColumn>
            <TableColumn hideHeader>Действия</TableColumn>
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell control="selection">
                  <Checkbox
                    aria-label={`Выбрать автоплатёж ${row.original.id}`}
                    checked={row.getIsSelected()}
                    onChange={row.getToggleSelectedHandler()}
                    variant="secondary"
                  />
                </TableCell>
                <PaymentIdCell payment={row.original} />
                <RecipientCell payment={row.original} />
                <TableCell>{row.original.purpose}</TableCell>
                <TableCell align="end">{formatAmount(row.original.amount)}</TableCell>
                <ActionsCell payment={row.original} />
              </TableRow>
            ))}
          </TableBody>
        </TableContent>
      </Table>
    )
  },
}

export const SelectionTest: Story = {
  ...Selection,
  play: async ({ canvas, userEvent }) => {
    const selectAll = canvas.getByRole('checkbox', { name: 'Выбрать все автоплатежи' })
    await expect(selectAll).not.toBeChecked()

    await userEvent.click(canvas.getByRole('checkbox', { name: 'Выбрать автоплатёж #4586933' }))
    await expect(canvas.getByRole('checkbox', { name: 'Выбрать автоплатёж #4586933' })).toBeChecked()
    await expect(selectAll).toHaveProperty('indeterminate', true)

    await userEvent.click(selectAll)
    await expect(selectAll).toBeChecked()
    await expect(selectAll).toHaveProperty('indeterminate', false)
    await expect(canvas.getByRole('checkbox', { name: 'Выбрать автоплатёж #4586938' })).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Очередь списания для истории перетаскивания строк.
const paymentQueue: Payment[] = payments.slice(0, 4)

// Место в очереди для объявлений скринридера: «2 из 4».
const getQueuePosition = (index: number): string => `${index + 1} из ${paymentQueue.length}`

// Плагины dnd-kit: к плагинам по умолчанию — объявления и инструкция скринридера по-русски (по умолчанию dnd-kit
// говорит по-английски). Объявлены на уровне модуля: плагин доступности читает настройки один раз. Настройки — через
// configurator: он проверяет их по типу настроек плагина и выводит типы событий, а статический Accessibility.configure
// (от базового Plugin) принимает любой объект.
const dragDropPlugins: DragDropManagerInput['plugins'] = (defaults) => [
  ...defaults,
  configurator(Accessibility)({
    announcements: {
      dragend: ({ canceled, operation: { source } }) => {
        if (!isSortable(source)) {
          return undefined
        }
        return canceled
          ? `Перемещение отменено, автоплатёж ${source.id} остался на месте ${getQueuePosition(source.initialIndex)}.`
          : `Автоплатёж ${source.id} перемещён на место ${getQueuePosition(source.index)}.`
      },
      // Строки переставляются после события, поэтому новое место — индекс строки-цели. Событие с целью — самой строкой
      // (сразу после взятия) пропускается, как в объявлениях dnd-kit по умолчанию.
      dragover: ({ operation: { source, target } }) => {
        if (!isSortable(source) || !isSortable(target) || source.id === target.id) {
          return undefined
        }
        return `Автоплатёж ${source.id} на месте ${getQueuePosition(target.index)}.`
      },
      dragstart: ({ operation: { source } }) => {
        if (!isSortable(source)) {
          return undefined
        }
        return `Автоплатёж ${source.id} взят, место ${getQueuePosition(source.index)}.`
      },
    },
    screenReaderInstructions: {
      draggable:
        'Чтобы переместить автоплатёж, нажмите пробел, затем стрелками вверх и вниз выберите место и снова нажмите ' +
        'пробел. Escape отменяет перемещение.',
    },
  }),
]

// Строка очереди на useSortable: handleRef — ручка, за которую строку перетаскивают; isDragging — строка поднята, пока
// её перетаскивают; ref — сама сортируемая строка. Строка движется только по вертикали.
function SortablePaymentRow({ index, payment }: { index: number; payment: Payment }): ReactElement {
  const { handleRef, isDragging, ref } = useSortable({ id: payment.id, index, modifiers: [RestrictToVerticalAxis] })

  return (
    <TableRow dragging={isDragging} ref={ref}>
      <TableCell control="drag">
        <TableDragHandle
          aria-label={`Переместить автоплатёж ${payment.id}`}
          aria-roledescription="ручка перетаскивания"
          ref={handleRef}
        />
      </TableCell>
      <PaymentIdCell payment={payment} />
      <RecipientCell payment={payment} />
      <TableCell>{payment.purpose}</TableCell>
      <TableCell align="end">{formatAmount(payment.amount)}</TableCell>
    </TableRow>
  )
}

/**
 * Порядок, который задаёт пользователь, — очередь списания автоплатежей: строку перетаскивают за ручку мышью, касанием
 * или с клавиатуры (пробел, стрелки, пробел). Таблица показывает только ручки, перемещение даёт библиотека
 * перетаскивания (здесь dnd-kit): `handleRef` из `useSortable` передайте ручке, `isDragging` — в `dragging` строки,
 * `ref` — самой строке, а новый порядок сохраните в `onDragEnd`.
 *
 * @summary Перетаскивание строк за ручку (control="drag")
 */
export const RowReordering: Story = {
  render: function Render(args): ReactElement {
    const [queue, setQueue] = useState(paymentQueue)

    return (
      <DragDropProvider onDragEnd={(event) => setQueue((items) => move(items, event))} plugins={dragDropPlugins}>
        <Table {...args}>
          <TableContent aria-label="Очередь списания автоплатежей">
            <TableHeader>
              <TableColumn control="drag" hideHeader>
                Порядок
              </TableColumn>
              <TableColumn>Номер</TableColumn>
              <TableColumn>Получатель</TableColumn>
              <TableColumn>Назначение</TableColumn>
              <TableColumn align="end">Сумма</TableColumn>
            </TableHeader>
            <TableBody>
              {queue.map((payment, index) => (
                <SortablePaymentRow index={index} key={payment.id} payment={payment} />
              ))}
            </TableBody>
          </TableContent>
        </Table>
      </DragDropProvider>
    )
  },
}

export const RowReorderingTest: Story = {
  ...RowReordering,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('rowheader')[0]).toHaveTextContent('#4586932')

    await userEvent.tab()
    const handle = canvas.getByRole('button', { name: 'Переместить автоплатёж #4586932' })
    await expect(handle).toHaveFocus()
    // Инструкцию ручке и область объявлений плагин доступности dnd-kit добавляет в следующем кадре
    // (requestAnimationFrame) и до этого отбрасывает объявления: пробел раньше кадра — под нагрузкой тестов — оставлял
    // область пустой.
    await waitFor(() => expect(handle).toHaveAccessibleDescription(/^Чтобы переместить автоплатёж/))

    await userEvent.keyboard('[Space]')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Автоплатёж #4586932 взят, место 1'))
    await waitFor(() => expect(canvas.getByRole('row', { name: /#4586932/ })).toHaveAttribute('data-dragging', 'true'))

    await userEvent.keyboard('[ArrowDown]')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Автоплатёж #4586932 на месте 2'))

    await userEvent.keyboard('[Space]')
    await waitFor(() => expect(canvas.getAllByRole('rowheader')[1]).toHaveTextContent('#4586932'))
    await expect(canvas.getAllByRole('rowheader')[0]).toHaveTextContent('#4586933')
    await waitFor(() => expect(canvas.getByRole('row', { name: /#4586932/ })).not.toHaveAttribute('data-dragging'))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('перемещён на место 2'))
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Длинный список по страницам: подвал показывает, какие строки видны, и листает страницы (TanStack Table). На первой
 * странице кнопка «Назад» заблокирована, на последней — «Вперёд».
 *
 * @summary Подвал с пагинацией (TableFooter)
 */
export const Pagination: Story = {
  render: function Render(args): ReactElement {
    const table = useTable({
      columns,
      data: payments,
      features,
      getRowId: (row) => row.id,
      initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
    })
    const { pageIndex, pageSize } = table.state.pagination

    return (
      <Table {...args}>
        <PaymentsContent rows={table.getRowModel().rows.map((row) => row.original)} />
        <TableFooter>
          <div>{getPageRange(pageIndex, pageSize, table.getRowCount())}</div>
          <div>
            <Button
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              size="sm"
              variant="ghost"
            >
              <ChevronLeft aria-hidden="true" />
              Назад
            </Button>
            <Button disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} size="sm" variant="ghost">
              Вперёд
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </TableFooter>
      </Table>
    )
  },
}

export const PaginationTest: Story = {
  ...Pagination,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('1–5 из 7 автоплатежей')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Назад' })).toBeDisabled()

    await userEvent.click(canvas.getByRole('button', { name: 'Вперёд' }))
    await expect(canvas.getByText('6–7 из 7 автоплатежей')).toBeVisible()
    await expect(canvas.getAllByRole('row')).toHaveLength(3)
    await expect(canvas.getByRole('button', { name: 'Вперёд' })).toBeDisabled()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Итог под строками: сумма всех автоплатежей за месяц в подвале.
 *
 * @summary Подвал с итогом (TableFooter)
 */
export const Total: Story = {
  args: {
    children: (
      <>
        <PaymentsContent rows={payments.slice(0, 3)} />
        <TableFooter>
          <div>
            <CircleDollar aria-hidden="true" />
            Итого в месяц
          </div>
          <Text as="div" size="sm" weight="medium">
            {formatAmount(payments.slice(0, 3).reduce((sum, payment) => sum + payment.amount, 0))}
          </Text>
        </TableFooter>
      </>
    ),
  },
}

interface CategorySpending {
  amount: number
  category: string
  change: number
  count: number
}

const spending: CategorySpending[] = [
  { amount: 2_450_000, category: 'Коммунальные услуги', change: 12, count: 8 },
  { amount: 1_120_000, category: 'Мобильная связь', change: -5, count: 14 },
  { amount: 3_800_000, category: 'Переводы', change: 40, count: 21 },
  { amount: 760_000, category: 'Интернет', change: 0, count: 3 },
]

/**
 * Сводка, где колонки равноценны (дашборд): колонки делят ширину поровну, у категории — иконка-префикс 20px (тип value
 * с prefix ячейки макета), изменение показателя — метка рядом с суммой (тип compare): рост зелёным, снижение красным.
 *
 * @summary Сводка с изменением показателя и колонками равной ширины (equal)
 */
export const EqualColumns: Story = {
  args: {
    children: (
      // Минимальная ширина: при фиксированной раскладке колонки не расширяются под сумму с меткой, и на узком экране
      // таблица прокручивается целиком; классы в историях не работают, поэтому — style.
      <TableContent aria-label="Расходы по категориям за ноябрь" style={{ minWidth: 560 }}>
        <TableHeader>
          <TableColumn>Категория</TableColumn>
          <TableColumn align="end">Платежей</TableColumn>
          <TableColumn>Сумма</TableColumn>
        </TableHeader>
        <TableBody>
          {spending.map((row) => (
            <TableRow key={row.category}>
              <TableCell as="th">
                {/* Префикс 20px (_TableChart-eg макета): ячейка делает иконки 16px, если у них нет своего размера в */}
                {/* CSS; классы в историях не работают (.storybook/preview.css), поэтому — style. */}
                <ChartPie aria-hidden="true" style={{ height: 20, width: 20 }} />
                {row.category}
              </TableCell>
              <TableCell align="end">{row.count}</TableCell>
              <TableCell>
                {formatAmount(row.amount)}
                {row.change !== 0 && (
                  <Chip color={row.change > 0 ? 'success' : 'danger'} size="sm" variant="soft">
                    {row.change > 0 ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
                    {`${Math.abs(row.change)}%`}
                  </Chip>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableContent>
    ),
    layout: 'equal',
  },
}

/**
 * Запись, с которой сейчас ничего нельзя сделать, — автоплатёж на проверке банка: строка полупрозрачная, её кнопки
 * заблокированы.
 *
 * @summary Заблокированная строка (disabled)
 */
export const DisabledRow: Story = {
  args: { children: <PaymentsContent disabledId="#4586934" rows={payments.slice(0, 4)} /> },
}

export const DisabledRowTest: Story = {
  ...DisabledRow,
  play: async ({ canvas }) => {
    const row = canvas.getByRole('row', { name: /#4586934/ })
    await expect(row).toHaveAttribute('aria-disabled', 'true')
    await expect(canvas.getByRole('button', { name: 'Удалить автоплатёж #4586934' })).toBeDisabled()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Подсказка к заголовку: кнопка-иконка без стиля библиотеки (обычный button) и Tooltip над ней. Иконка 12px, как
// circle-info в макете: размер задан атрибутами, потому что обычный button размер иконке не задаёт.
function HintButton({ children }: { children: ReactNode }): ReactElement {
  return (
    <TooltipTrigger>
      <button aria-label="Что входит в комиссию" type="button">
        <CircleInfo aria-hidden="true" height={12} width={12} />
      </button>
      <Tooltip>{children}</Tooltip>
    </TooltipTrigger>
  )
}

/**
 * Пояснение к колонке, смысл которой неочевиден по подписи: иконка после подписи показывает подсказку при наведении и
 * фокусе.
 *
 * @summary Подсказка к заголовку колонки (TooltipTrigger)
 */
export const ColumnHint: Story = {
  args: {
    children: (
      <TableContent aria-label="Переводы за сегодня">
        <TableHeader>
          <TableColumn>Получатель</TableColumn>
          <TableColumn align="end">Сумма</TableColumn>
          <TableColumn align="end">
            Комиссия
            <HintButton>Комиссия банка-получателя и плата за срочный перевод</HintButton>
          </TableColumn>
        </TableHeader>
        <TableBody>
          {payments.slice(0, 3).map((payment) => (
            <TableRow key={payment.id}>
              <TableCell as="th">{payment.recipient}</TableCell>
              <TableCell align="end">{formatAmount(payment.amount)}</TableCell>
              <TableCell align="end">{formatAmount(payment.amount / 100)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableContent>
    ),
  },
}

export const ColumnHintTest: Story = {
  ...ColumnHint,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Что входит в комиссию' })).toHaveFocus()
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Комиссия банка-получателя')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поиск или фильтр не нашёл записей: вместо строк — пустое состояние с причиной и советом, что делать.
 *
 * @summary Пустое состояние (TableEmpty)
 */
export const Empty: Story = {
  args: {
    children: (
      <TableContent aria-label="Автоплатежи">
        <TableHeader>
          <TableColumn>Номер</TableColumn>
          <TableColumn>Получатель</TableColumn>
          <TableColumn>Назначение</TableColumn>
          <TableColumn align="end">Сумма</TableColumn>
        </TableHeader>
        <TableBody>
          <TableEmpty colSpan={4}>
            <Magnifier aria-hidden="true" />
            <Text size="sm" weight="medium">
              Ничего не найдено
            </Text>
            <Text size="xs">Измените запрос или сбросьте фильтры</Text>
          </TableEmpty>
        </TableBody>
      </TableContent>
    ),
  },
}

/**
 * Данные не загрузились: вместо строк — сообщение об ошибке с красной иконкой и советом, что делать. В таблице без
 * рамки (`secondary`) пустое состояние — серый блок под шапкой, как в макете.
 *
 * @summary Ошибка загрузки в таблице без рамки (secondary)
 */
export const LoadError: Story = {
  args: {
    children: (
      <TableContent aria-label="Автоплатежи">
        <TableHeader>
          <TableColumn>Номер</TableColumn>
          <TableColumn>Получатель</TableColumn>
          <TableColumn align="end">Сумма</TableColumn>
        </TableHeader>
        <TableBody>
          <TableEmpty colSpan={3}>
            {/* Иконка ошибки (circle-xmark макета) цвета danger: класс иконки перекрывает приглушённый цвет пустого */}
            {/* состояния. Класс tw:text-danger есть в CSS библиотеки (им окрашены ошибки полей), поэтому работает и */}
            {/* в истории. */}
            <CircleXmark aria-hidden="true" className="tw:text-danger" />
            <Text size="sm" weight="medium">
              Не удалось загрузить автоплатежи
            </Text>
            <Text size="xs">Обновите страницу или напишите в поддержку</Text>
          </TableEmpty>
        </TableBody>
      </TableContent>
    ),
    variant: 'secondary',
  },
  parameters: { surface: true },
}
