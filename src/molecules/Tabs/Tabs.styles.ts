import type { TabsAlign, TabsOrientation, TabsVariant } from './Tabs.types.ts'

// Индикатор выбранной вкладки — SelectionIndicator React Aria: при выборе другой вкладки он переезжает к ней, плавно
// меняя положение и размер (250 мс, кривая ease-out-fluid). Ширина и высота заданы явно (size-full, w-full), а не
// отступами: переход между значениями auto не анимируется. primary — белая «таблетка» с тенью shadow-tab; в режиме
// принудительных цветов фон и тень пропадают, и выбранную вкладку обводит рамка. secondary — линия 2px цвета accent у
// края списка (lineIndicators); там она сохраняет цвет (forced-color-adjust: none) и берёт системный цвет выделения.
export const indicatorVariants: Record<TabsVariant, string> = {
  primary: 'tw:top-0 tw:size-full tw:rounded-3xl tw:bg-segment tw:shadow-tab tw:forced-colors:border',
  secondary: 'tw:bg-accent tw:forced-color-adjust-none tw:forced-colors:bg-[Highlight]',
}

// Линия индикатора secondary: под вкладкой в строке, слева от неё в столбце — там же, где линия плашки.
export const lineIndicators: Record<TabsOrientation, string> = {
  horizontal: 'tw:bottom-0 tw:h-0.5 tw:w-full',
  vertical: 'tw:top-0 tw:h-full tw:w-0.5',
}

// Плашка списка: primary — серая плашка с радиусом 24px; secondary — линия 1px цвета border под списком (в вертикальном
// — слева от него).
export const listContainers: Record<TabsVariant, Record<TabsOrientation, string>> = {
  primary: {
    horizontal: 'tw:rounded-3xl tw:bg-default',
    vertical: 'tw:flex-col tw:rounded-3xl tw:bg-default',
  },
  secondary: {
    horizontal: 'tw:border-b tw:border-border',
    vertical: 'tw:flex-col tw:border-s tw:border-border',
  },
}

// Прокрутка длинного списка: у края, за которым остались вкладки, они растворяются на 64px (маска; ScrollShadow
// макета). Горизонтальный край — логический: в направлении справа налево начало списка справа.
export const listEndMasks: Record<TabsOrientation, string> = {
  horizontal: 'tw:ltr:mask-r-from-[calc(100%-4rem)] tw:rtl:mask-l-from-[calc(100%-4rem)]',
  vertical: 'tw:mask-b-from-[calc(100%-4rem)]',
}

// Список вкладок. primary: отступ 4px от края плашки до «таблетки», как в макете (отступ плашки 8px по горизонтали
// минус выступ «таблетки» 4px за вкладку); вертикальный — вкладки через 4px. secondary: без отступов, список заходит на
// 1px на линию плашки, и линия индикатора лежит поверх неё, как в макете. Отступ прокрутки 64px (scroll-padding, его
// учитывает и React Aria): вкладку в фокусе и выбранную вкладку список прокручивает за пределы растворения у края.
export const lists: Record<TabsVariant, Record<TabsOrientation, string>> = {
  primary: {
    horizontal: 'tw:scroll-px-16 tw:overflow-x-auto tw:p-1',
    vertical: 'tw:scroll-py-16 tw:flex-col tw:gap-1 tw:overflow-y-auto tw:p-1',
  },
  secondary: {
    horizontal: 'tw:-mb-px tw:scroll-px-16 tw:overflow-x-auto',
    vertical: 'tw:-ms-px tw:scroll-py-16 tw:flex-col tw:overflow-y-auto',
  },
}

export const listStartMasks: Record<TabsOrientation, string> = {
  horizontal: 'tw:ltr:mask-l-from-[calc(100%-4rem)] tw:rtl:mask-r-from-[calc(100%-4rem)]',
  vertical: 'tw:mask-t-from-[calc(100%-4rem)]',
}

// Кнопки прокрутки — квадрат 24px у края плашки (минимальная область нажатия WCAG 2.5.8) с шевроном 16px по центру:
// шеврон в 4px от края, как в макете. Один значок «вперёд» повёрнут: назад — на 180°, в вертикальном списке — вверх и
// вниз; в направлении справа налево горизонтальные меняются местами.
export const scrollNextButtons: Record<TabsOrientation, string> = {
  horizontal: 'tw:inset-e-0 tw:top-1/2 tw:-translate-y-1/2 tw:rtl:rotate-180',
  vertical: 'tw:bottom-0 tw:left-1/2 tw:-translate-x-1/2 tw:rotate-90',
}

export const scrollPrevButtons: Record<TabsOrientation, string> = {
  horizontal: 'tw:inset-s-0 tw:top-1/2 tw:-translate-y-1/2 tw:rotate-180 tw:rtl:rotate-0',
  vertical: 'tw:top-0 tw:left-1/2 tw:-translate-x-1/2 tw:-rotate-90',
}

// Разделитель (Separator макета: 1px, цвет field-foreground 6%, радиус 4px). В строке — вертикальная линия 20px
// посередине промежутка между вкладками, в столбце — горизонтальная посередине промежутка 4px.
export const separators: Record<TabsOrientation, string> = {
  horizontal: 'tw:inset-s-0.75 tw:top-1/2 tw:h-5 tw:w-px tw:-translate-y-1/2',
  vertical: 'tw:inset-x-4 tw:-top-0.5 tw:h-px',
}

// Выравнивание содержимого вкладки: в строке — по главной оси, у вкладки с иконкой сверху (stacked) — по поперечной.
export const stackedTabAligns: Record<TabsAlign, string> = {
  center: 'tw:items-center tw:text-center',
  end: 'tw:items-end tw:text-end',
  start: 'tw:items-start tw:text-start',
}

export const tabAligns: Record<TabsAlign, string> = {
  center: 'tw:justify-center tw:text-center',
  end: 'tw:justify-end tw:text-end',
  start: 'tw:justify-start tw:text-start',
}

// Отступы вкладки (_TabsElement макета). primary: высота 32px, как у вкладок в компоненте Tabs макета; по бокам 16px —
// отступ 12px макета плюс выступ «таблетки» 4px, поэтому «таблетка» совпадает с вкладкой и с кольцом фокуса. Соседние
// вкладки в строке заходят друг на друга на 6px: между подписями остаётся 26px, как в макете (12 + 2 + 12). secondary:
// 4px сверху и 2px снизу — под линию индикатора, высота 30px, как в макете; по бокам 12px. У вкладки с иконкой сверху
// (stacked) отступы ориентации vertical элемента макета: 12px (primary) и 8px сверху, 12px снизу (secondary).
export const tabPaddings: Record<TabsVariant, Record<'default' | 'stacked', string>> = {
  primary: { default: 'tw:px-4 tw:py-1', stacked: 'tw:px-4 tw:py-3' },
  secondary: { default: 'tw:px-3 tw:pt-1 tw:pb-0.5', stacked: 'tw:px-3 tw:pt-2 tw:pb-3' },
}

// Вкладка по виду. Подпись — Body sm medium цвета foreground-muted; выбранная — цвета foreground-segment на «таблетке»
// (primary) или foreground (secondary). Фокус primary — Focus Ring вокруг «таблетки» (4px снаружи умещаются в отступ
// списка); у secondary отступа нет, и прокручиваемый список обрезал бы внешнее кольцо, поэтому кольцо внутри вкладки.
export const tabVariants: Record<TabsVariant, string> = {
  primary:
    'tw:rounded-3xl tw:focus-visible:ring-offset-2 tw:focus-visible:ring-offset-background tw:data-selected:text-foreground-segment',
  secondary: 'tw:focus-visible:ring-inset tw:data-selected:text-foreground',
}
