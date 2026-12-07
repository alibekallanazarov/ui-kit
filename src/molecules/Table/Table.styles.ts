import type { TableAlign, TableControl, TableLayout, TableVariant } from './Table.types.ts'

// Выравнивание содержимого заголовка и ячейки: строка flex внутри них прижимается к началу или к концу.
export const aligns: Record<TableAlign, string> = {
  end: 'tw:justify-end tw:text-end',
  start: '',
}

// Скругления углов подложки строк у primary: у tbody своего скругления нет, поэтому оно задано угловым ячейкам; по ним
// же обрезается фон наведения. Последняя строка без линии снизу: под ней край подложки.
export const bodies: Record<TableVariant, string> = {
  primary:
    'tw:[&>tr:first-child>:first-child]:rounded-ss-2xl tw:[&>tr:first-child>:last-child]:rounded-se-2xl tw:[&>tr:last-child>*]:border-b-0 tw:[&>tr:last-child>*]:shadow-none tw:[&>tr:last-child>:first-child]:rounded-es-2xl tw:[&>tr:last-child>:last-child]:rounded-ee-2xl',
  secondary: '',
}

// Ячейки primary лежат на белой подложке (surface), secondary — прозрачные, на фоне под таблицей.
export const cellVariants: Record<TableVariant, string> = {
  primary: 'tw:bg-surface',
  secondary: '',
}

// Заголовки колонок по макету: 12px Medium цвета foreground-muted, отступы 16px и 10px. Высота шапки в макете — 40px у
// primary (интервал 20px) и 36px у secondary (16px). У secondary шапка — серая плашка со скруглёнными концами: фон у
// ячеек, а не у thead (так скругляются крайние ячейки).
export const columnVariants: Record<TableVariant, string> = {
  primary: 'tw:py-2.5 tw:leading-5',
  secondary: 'tw:bg-surface-secondary tw:py-2.5 tw:leading-4 tw:first:rounded-s-2xl tw:last:rounded-e-2xl',
}

// Служебные колонки — шириной с элемент управления плюс отступ 16px слева; справа отступа нет, поэтому до следующей
// колонки 16px, как между ручкой, флажком и первой колонкой в макете. Ручка 11px, флажок 16px. Разделителя после
// служебной колонки в макете нет.
export const controls: Record<TableControl, string> = {
  drag: 'tw:w-6.75 tw:pe-0 tw:after:hidden',
  selection: 'tw:w-8 tw:pe-0 tw:after:hidden',
}

// Пустое состояние (TableEmpty макета): у primary — на белой подложке строк, у secondary — серый блок со скруглением
// 20px, как в макете; прозрачная рамка 4px сверху (фон под ней не рисуется) отделяет его от плашки шапки того же цвета.
export const emptyVariants: Record<TableVariant, string> = {
  primary: 'tw:bg-surface',
  secondary: 'tw:rounded-2.5xl tw:border-t-4 tw:border-transparent tw:bg-surface-secondary tw:bg-clip-padding',
}

// Ширина колонок (свойство width макета). leading: текст не переносится, а у всех колонок шапки, кроме первой колонки с
// данными, ширина 0 — они сжимаются до содержимого, и остаток ширины получает первая. equal: фиксированная раскладка
// делит ширину между колонками с данными поровну (служебные колонки шириной заданы), длинный текст переносится по
// пробелам. Слова не разрываются (без wrap-anywhere): в узкой таблице он рвал бы посреди слова обычные слова колонки, а
// не только длинные; вместо этого TableContent задают минимальную ширину (JSDoc layout).
export const layouts: Record<TableLayout, string> = {
  equal: 'tw:table-fixed',
  leading: 'tw:whitespace-nowrap tw:[&>thead_th:not([data-control])~th:not([data-control])]:w-0',
}

// Корень: у primary — серая рамка 4px со скруглением 20px вокруг шапки, строк и подвала (Table макета). В режиме
// принудительных цветов фона нет, и границы таблицы видны по контуру, как у Card.
export const roots: Record<TableVariant, string> = {
  primary: 'tw:rounded-2.5xl tw:bg-surface-secondary tw:p-1 tw:forced-colors:outline',
  secondary: '',
}
