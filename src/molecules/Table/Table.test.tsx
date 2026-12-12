import { createRef, type ReactNode } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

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
import type { TableProps } from './Table.types.ts'

// Таблица из одной колонки и одной строки: части читают вид и ширину колонок из Table.
function renderTable({ column, row, ...props }: TableProps & { column?: ReactNode; row?: ReactNode }): void {
  render(
    <Table data-testid="table" {...props}>
      <TableContent aria-label="Автоплатежи">
        <TableHeader>{column ?? <TableColumn>Номер</TableColumn>}</TableHeader>
        <TableBody data-testid="body">
          {row ?? (
            <TableRow>
              <TableCell>#4586932</TableCell>
            </TableRow>
          )}
        </TableBody>
      </TableContent>
    </Table>,
  )
}

const hasClasses = (element: Element, classes: string[]): boolean =>
  classes.every((className) => element.classList.contains(className))

describe('Table', () => {
  it('по умолчанию — primary: серая рамка, белая подложка строк, колонки по содержимому (leading)', () => {
    renderTable({})

    expect(hasClasses(screen.getByTestId('table'), ['tw:bg-surface-secondary', 'tw:p-1', 'tw:rounded-2.5xl'])).toBe(
      true,
    )
    expect(screen.getByRole('table', { name: 'Автоплатежи' }).classList.contains('tw:whitespace-nowrap')).toBe(true)
    expect(screen.getByRole('cell').classList.contains('tw:bg-surface')).toBe(true)
    expect(screen.getByRole('columnheader').classList.contains('tw:leading-5')).toBe(true)
  })

  it('secondary — без рамки и подложки, шапка на серой плашке; equal — фиксированная раскладка', () => {
    renderTable({ layout: 'equal', variant: 'secondary' })

    expect(screen.getByTestId('table').classList.contains('tw:bg-surface-secondary')).toBe(false)
    expect(screen.getByRole('table').classList.contains('tw:table-fixed')).toBe(true)
    expect(screen.getByRole('cell').classList.contains('tw:bg-surface')).toBe(false)
    expect(hasClasses(screen.getByRole('columnheader'), ['tw:bg-surface-secondary', 'tw:leading-4'])).toBe(true)
    expect(screen.getByTestId('body').classList.contains('tw:[&>tr:last-child>*]:border-b-0')).toBe(false)
  })

  it('передаёт ref и атрибуты частям', () => {
    const tableRef = createRef<HTMLTableElement>()
    const rowRef = createRef<HTMLTableRowElement>()
    renderTable({ row: <TableRow ref={rowRef} title="Аренда" /> })

    render(<TableContent ref={tableRef} />)

    expect(tableRef.current).toBeInstanceOf(HTMLTableElement)
    expect(rowRef.current?.getAttribute('title')).toBe('Аренда')
  })

  it('части объединяют className со своим стилем, класс из className перекрывает конфликтующий', () => {
    render(
      <Table className="tw:p-2" data-testid="table">
        <TableContent aria-label="Автоплатежи" className="tw:text-xs">
          <TableHeader className="tw:sticky">
            <TableColumn className="tw:w-40">Номер</TableColumn>
          </TableHeader>
          <TableBody className="tw:align-top" data-testid="body">
            <TableRow>
              <TableCell className="tw:italic">#4586932</TableCell>
            </TableRow>
            <TableEmpty className="tw:h-60" colSpan={1}>
              Нет автоплатежей
            </TableEmpty>
          </TableBody>
        </TableContent>
      </Table>,
    )

    const table = screen.getByTestId('table')
    const content = screen.getByRole('table')
    expect(table.classList.contains('tw:p-2')).toBe(true)
    expect(table.classList.contains('tw:p-1')).toBe(false)
    expect(content.classList.contains('tw:text-xs')).toBe(true)
    expect(content.classList.contains('tw:text-sm/6')).toBe(false)
    expect(screen.getAllByRole('rowgroup')[0]?.classList.contains('tw:sticky')).toBe(true)
    expect(screen.getByRole('columnheader').classList.contains('tw:w-40')).toBe(true)
    expect(screen.getByTestId('body').classList.contains('tw:align-top')).toBe(true)
    expect(screen.getAllByRole('cell')[0]?.classList.contains('tw:italic')).toBe(true)
    expect(screen.getByText('Нет автоплатежей').closest('td')?.classList.contains('tw:h-60')).toBe(true)
  })
})

describe('TableColumn', () => {
  it('заголовок колонки с scope="col" и подписью без сортировки', () => {
    renderTable({ column: <TableColumn align="end">Сумма</TableColumn> })

    const column = screen.getByRole('columnheader', { name: 'Сумма' })
    expect(column.getAttribute('scope')).toBe('col')
    expect(column.hasAttribute('aria-sort')).toBe(false)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('Сумма').classList.contains('tw:justify-end')).toBe(true)
  })

  it('с onSort подпись — кнопка сортировки; без sortDirection шеврона нет', async () => {
    const user = userEvent.setup()
    const onSort = vi.fn()
    renderTable({ column: <TableColumn onSort={onSort}>Сумма</TableColumn> })

    expect(screen.getByRole('button', { name: 'Сумма' }).querySelector('svg')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Сумма' }))

    expect(onSort).toHaveBeenCalledOnce()
  })

  it.each([
    ['ascending', false],
    ['descending', true],
  ] as const)('sortDirection=%s: aria-sort, тёмная подпись и шеврон', (direction, rotated) => {
    renderTable({
      column: (
        <TableColumn onSort={vi.fn()} sortDirection={direction}>
          Сумма
        </TableColumn>
      ),
    })

    const column = screen.getByRole('columnheader')
    expect(column.getAttribute('aria-sort')).toBe(direction)
    expect(column.classList.contains('tw:text-foreground')).toBe(true)
    expect(column.querySelector('svg')?.classList.contains('tw:rotate-180')).toBe(rotated)
  })

  it('sortDirection без onSort: шеврон без кнопки сортировки', () => {
    renderTable({ column: <TableColumn sortDirection="descending">Дата</TableColumn> })

    const column = screen.getByRole('columnheader', { name: 'Дата' })
    expect(column.getAttribute('aria-sort')).toBe('descending')
    expect(screen.queryByRole('button')).toBeNull()
    expect(column.querySelector('svg')?.classList.contains('tw:rotate-180')).toBe(true)
  })

  it('hideHeader оставляет подпись только скринридеру и помечает колонку для разделителя', () => {
    renderTable({ column: <TableColumn hideHeader>Действия</TableColumn> })

    const column = screen.getByRole('columnheader', { name: 'Действия' })
    expect(column.getAttribute('data-hide-header')).toBe('true')
    expect(screen.getByText('Действия').classList.contains('tw:sr-only')).toBe(true)
  })

  it('без подписи заголовок пустой; служебная колонка шириной с элемент управления', () => {
    renderTable({ column: <TableColumn control="drag" /> })

    const column = screen.getByRole('columnheader')
    expect(column.childElementCount).toBe(0)
    expect(column.getAttribute('data-control')).toBe('drag')
    expect(hasClasses(column, ['tw:pe-0', 'tw:w-6.75'])).toBe(true)
  })
})

describe('TableCell', () => {
  it('as="th" — заголовок строки с scope="row" и начертанием Medium', () => {
    renderTable({
      row: (
        <TableRow>
          <TableCell as="th">#4586932</TableCell>
        </TableRow>
      ),
    })

    const header = screen.getByRole('rowheader', { name: '#4586932' })
    expect(header.getAttribute('scope')).toBe('row')
    expect(header.classList.contains('tw:font-medium')).toBe(true)
  })

  it('align="end" прижимает содержимое к концу; control="selection" — служебная ячейка', () => {
    renderTable({
      row: (
        <TableRow>
          <TableCell control="selection">
            <input aria-label="Выбрать" type="checkbox" />
          </TableCell>
          <TableCell align="end">Аренда квартиры</TableCell>
        </TableRow>
      ),
    })

    const [selection, purpose] = screen.getAllByRole('cell')
    expect(selection?.getAttribute('data-control')).toBe('selection')
    expect(selection?.classList.contains('tw:w-8')).toBe(true)
    expect(selection?.hasAttribute('scope')).toBe(false)
    expect(screen.getByText('Аренда квартиры').classList.contains('tw:justify-end')).toBe(true)
    expect(purpose?.hasAttribute('data-control')).toBe(false)
  })
})

describe('TableRow', () => {
  it('disabled — aria-disabled и без реакции на указатель', () => {
    renderTable({
      row: (
        <TableRow disabled>
          <TableCell>#4586934</TableCell>
        </TableRow>
      ),
    })

    const row = screen.getByRole('row', { name: '#4586934' })
    expect(row.getAttribute('aria-disabled')).toBe('true')
    expect(row.classList.contains('tw:pointer-events-none')).toBe(true)
  })

  it('без disabled строка доступна', () => {
    renderTable({})

    expect(screen.getByRole('row', { name: '#4586932' }).hasAttribute('aria-disabled')).toBe(false)
  })

  it('dragging — поднятая строка с тенью и data-dragging', () => {
    renderTable({
      row: (
        <TableRow dragging>
          <TableCell>#4586932</TableCell>
        </TableRow>
      ),
    })

    const row = screen.getByRole('row', { name: '#4586932' })
    expect(row.getAttribute('data-dragging')).toBe('true')
    expect(hasClasses(row, ['tw:bg-surface', 'tw:rounded-2xl', 'tw:shadow-overlay'])).toBe(true)
  })

  it('без dragging строка без тени и data-dragging', () => {
    renderTable({})

    const row = screen.getByRole('row', { name: '#4586932' })
    expect(row.hasAttribute('data-dragging')).toBe(false)
    expect(row.classList.contains('tw:shadow-overlay')).toBe(false)
  })
})

describe('TableDragHandle', () => {
  it('кнопка type="button" с доступным именем', () => {
    render(<TableDragHandle aria-label="Переместить автоплатёж #4586932" />)

    expect(screen.getByRole('button', { name: 'Переместить автоплатёж #4586932' }).getAttribute('type')).toBe('button')
  })
})

describe('TableEmpty', () => {
  it('строка с одной ячейкой на все колонки, текст переносится и в раскладке leading', () => {
    renderTable({
      row: (
        <TableEmpty colSpan={4}>
          <p>Ничего не найдено</p>
        </TableEmpty>
      ),
    })

    const cell = screen.getByRole('cell', { name: 'Ничего не найдено' })
    expect(cell.getAttribute('colspan')).toBe('4')
    expect(cell.classList.contains('tw:bg-surface')).toBe(true)
    expect(cell.classList.contains('tw:whitespace-normal')).toBe(true)
  })

  it('у secondary — серый блок со скруглением 20px', () => {
    renderTable({ row: <TableEmpty colSpan={1}>Не удалось загрузить</TableEmpty>, variant: 'secondary' })

    const cell = screen.getByRole('cell', { name: 'Не удалось загрузить' })
    expect(hasClasses(cell, ['tw:bg-surface-secondary', 'tw:rounded-2.5xl'])).toBe(true)
  })
})

describe('TableFooter', () => {
  it('подвал передаёт атрибуты и объединяет className', () => {
    render(<TableFooter className="footer" data-testid="footer" />)

    expect(hasClasses(screen.getByTestId('footer'), ['footer', 'tw:justify-between'])).toBe(true)
  })
})
