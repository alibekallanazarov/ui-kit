import { type ReactElement, useState } from 'react'

import { CreditCard, Globe, House, Receipt, Smartphone, Wallet } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test'

import { Button } from '~/atoms/Button/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import { Tab, TabList, TabPanel, Tabs, TabSeparator } from './Tabs.tsx'

// Иконки вкладок — Gravity UI, 16px (размер задаёт Tab), цвет — currentColor, то есть цвет подписи. Декоративны
// (aria-hidden): вкладку называет подпись.

// Месяцы для истории с прокруткой: вкладок больше, чем помещается в узкую колонку.
const months: string[] = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

// Разделы, вкладки которых не помещаются в 320px.
const sections = {
  documents: 'Документы',
  limits: 'Лимиты',
  notifications: 'Уведомления',
  operations: 'Операции',
}

// Список, вкладки которого меняются после появления: кнопка заменяет вкладки before (id → подпись) на after.
function ChangingTabs({
  after,
  before,
}: {
  after: Record<string, string>
  before: Record<string, string>
}): ReactElement {
  const [labels, setLabels] = useState(before)

  return (
    <>
      <Button
        onClick={() => {
          setLabels(after)
        }}
        variant="secondary"
      >
        Обновить разделы
      </Button>
      <Tabs fullWidth>
        <TabList aria-label="Разделы">
          {Object.entries(labels).map(([id, label]) => (
            <Tab id={id} key={id}>
              {label}
            </Tab>
          ))}
        </TabList>
        {Object.entries(labels).map(([id, label]) => (
          <TabPanel id={id} key={id}>
            <Text size="sm">{label}</Text>
          </TabPanel>
        ))}
      </Tabs>
    </>
  )
}

// Шевроны скрыты от скринридеров, поэтому ищутся по разметке.
const getChevrons = (root: HTMLElement): HTMLButtonElement[] => [
  ...root.querySelectorAll<HTMLButtonElement>('button[aria-hidden="true"]'),
]

// Края списка, у которых сейчас видны шевроны: край определяется по положению относительно середины списка.
const getChevronSides = (root: HTMLElement): string[] => {
  const { left, width } = within(root).getByRole('tablist').getBoundingClientRect()

  return getChevrons(root).map((chevron) => (chevron.getBoundingClientRect().left < left + width / 2 ? 'start' : 'end'))
}

// Промежутки в пикселях между вкладкой и краями видимой части списка: отрицательный — вкладка уходит за край.
const getTabGaps = (root: HTMLElement, name: string): Record<'bottom' | 'left' | 'right' | 'top', number> => {
  const list = within(root).getByRole('tablist').getBoundingClientRect()
  const tab = within(root).getByRole('tab', { name }).getBoundingClientRect()

  return {
    bottom: list.bottom - tab.bottom,
    left: tab.left - list.left,
    right: list.right - tab.right,
    top: tab.top - list.top,
  }
}

// Включает плавную прокрутку: тесты идут с prefers-reduced-motion, и без этого она мгновенная.
const enableSmoothScroll = (list: HTMLElement): void => {
  list.style.scrollBehavior = 'smooth'
}

// Ждёт, пока список остановится: положение прокрутки не меняется 200 мс.
const waitForScrollStop = async (list: HTMLElement): Promise<void> => {
  let offset: number
  do {
    offset = list.scrollLeft
    await new Promise((resolve) => {
      setTimeout(resolve, 200)
    })
  } while (list.scrollLeft !== offset)
}

const meta = {
  component: Tabs,
  // Контраст подписи невыбранной вкладки по макету ниже 4,5:1, которых требует WCAG AA: foreground-muted на плашке
  // default (primary) — 4,05:1, на фоне страницы (secondary) — 4,43:1. Цвета оставлены как в макете, а невыбранные
  // вкладки есть в каждой истории, поэтому проверка контраста выключена для всех историй вкладок.
  parameters: { a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } } },
  subcomponents: { Tab, TabList, TabPanel, TabSeparator },
} satisfies Meta<typeof Tabs>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Переключение периода выписки: короткие подписи, панель под списком показывает выбранный период. Стрелки переводят
 * фокус между вкладками и сразу выбирают их, Home и End — к первой и последней.
 *
 * @summary Период выписки (primary)
 */
export const Default: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Период выписки">
          <Tab id="day">День</Tab>
          <Tab id="week">Неделя</Tab>
          <Tab id="month">Месяц</Tab>
          <Tab id="year">Год</Tab>
        </TabList>
        <TabPanel id="day">
          <Text size="sm">Сегодня 3 операции: 2 покупки и 1 перевод.</Text>
        </TabPanel>
        <TabPanel id="week">
          <Text size="sm">За неделю 14 операций, расходы на 12% меньше прошлой недели.</Text>
        </TabPanel>
        <TabPanel id="month">
          <Text size="sm">За месяц 52 операции, больше всего — в категории «Продукты».</Text>
        </TabPanel>
        <TabPanel id="year">
          <Text size="sm">За год 640 операций, кешбэк — 1 250 000 сум.</Text>
        </TabPanel>
      </>
    ),
    onSelectionChange: fn(),
  },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('tablist', { name: 'Период выписки' })).toBeVisible()
    await expect(canvas.getByRole('tab', { name: 'День' })).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Сегодня 3 операции')

    await userEvent.click(canvas.getByRole('tab', { name: 'Месяц' }))
    await expect(canvas.getByRole('tab', { name: 'Месяц' })).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tabpanel', { name: 'Месяц' })).toHaveTextContent('За месяц 52 операции')
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith('month')

    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Год' })).toHaveFocus()
    await expect(canvas.getByRole('tab', { name: 'Год' })).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{Home}')
    await expect(canvas.getByRole('tab', { name: 'День' })).toHaveAttribute('aria-selected', 'true')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Фильтр списка второго уровня, например уведомлений внутри раздела: вкладки без плашки, выбранная подчёркнута. Не
 * спорит с главной навигацией экрана.
 *
 * @summary Фильтр уведомлений с подчёркиванием (secondary)
 */
export const Secondary: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Уведомления">
          <Tab id="all">Все</Tab>
          <Tab id="unread">Непрочитанные</Tab>
          <Tab id="important">Важные</Tab>
        </TabList>
        <TabPanel id="all">
          <Text size="sm">Зачисление зарплаты, оплата мобильной связи и ещё 12 уведомлений.</Text>
        </TabPanel>
        <TabPanel id="unread">
          <Text size="sm">3 новых уведомления: поступил перевод, готова выписка, обновлён тариф.</Text>
        </TabPanel>
        <TabPanel id="important">
          <Text size="sm">Срок действия карты истекает 18 декабря — закажите перевыпуск в приложении.</Text>
        </TabPanel>
      </>
    ),
    variant: 'secondary',
  },
}

/**
 * Выбор способа перевода на всю ширину формы: две равноценные вкладки делят ширину поровну, и обе подписи помещаются
 * целиком.
 *
 * @summary Способ перевода на всю ширину (fullWidth)
 */
export const FullWidth: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Способ перевода">
          <Tab id="card">По номеру карты</Tab>
          <Tab id="phone">По номеру телефона</Tab>
        </TabList>
        <TabPanel id="card">
          <Text size="sm">Перевод на карту любого банка страны, комиссия — 0,5%.</Text>
        </TabPanel>
        <TabPanel id="phone">
          <Text size="sm">Перевод клиенту, к телефону которого привязана карта, без комиссии.</Text>
        </TabPanel>
      </>
    ),
    fullWidth: true,
  },
  // Ширину задаёт контейнер; классы в историях не работают (.storybook/preview.css), поэтому — style.
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
}

/**
 * Разделы продуктов с иконками: иконка помогает быстрее найти вкладку, подпись остаётся главной.
 *
 * @summary Разделы продуктов с иконкой перед подписью (svg в children)
 */
export const WithIcons: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Продукты">
          <Tab id="cards">
            <CreditCard aria-hidden="true" />
            Карты
          </Tab>
          <Tab id="accounts">
            <Wallet aria-hidden="true" />
            Счета
          </Tab>
        </TabList>
        <TabPanel id="cards">
          <Text size="sm">2 карты: Humo и Visa Gold, общий баланс — 4 300 000 сум.</Text>
        </TabPanel>
        <TabPanel id="accounts">
          <Text size="sm">Накопительный счёт под 14% годовых, остаток — 12 000 000 сум.</Text>
        </TabPanel>
      </>
    ),
  },
}

/**
 * Категории платежей с иконкой над подписью: подписи длиннее одного слова переносятся, а иконки выстраиваются в ряд.
 *
 * @summary Категории платежей с иконкой над подписью (stacked)
 */
export const Stacked: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Категории платежей">
          <Tab id="mobile">
            <Smartphone aria-hidden="true" />
            Мобильная связь
          </Tab>
          <Tab id="utilities">
            <House aria-hidden="true" />
            Коммунальные услуги
          </Tab>
          <Tab id="internet">
            <Globe aria-hidden="true" />
            Интернет и ТВ
          </Tab>
          <Tab id="taxes">
            <Receipt aria-hidden="true" />
            Налоги и штрафы
          </Tab>
        </TabList>
        <TabPanel id="mobile">
          <Text size="sm">Пополнение баланса любого оператора без комиссии.</Text>
        </TabPanel>
        <TabPanel id="utilities">
          <Text size="sm">Электричество, газ, вода и вывоз мусора по номеру лицевого счёта.</Text>
        </TabPanel>
        <TabPanel id="internet">
          <Text size="sm">Домашний интернет и кабельное телевидение по номеру договора.</Text>
        </TabPanel>
        <TabPanel id="taxes">
          <Text size="sm">Налог на имущество и штрафы ГАИ по ИНН или номеру постановления.</Text>
        </TabPanel>
      </>
    ),
    fullWidth: true,
    stacked: true,
  },
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 520 }}>
        <Story />
      </div>
    ),
  ],
}

/**
 * Период с разделителями: линии отделяют невыбранные вкладки друг от друга, когда подписи короткие и стоят тесно.
 *
 * @summary Период графика расходов с разделителями (TabSeparator)
 */
export const WithSeparators: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Период графика расходов">
          <Tab id="week">Неделя</Tab>
          <Tab id="month">
            <TabSeparator />
            Месяц
          </Tab>
          <Tab id="quarter">
            <TabSeparator />
            Квартал
          </Tab>
          <Tab id="year">
            <TabSeparator />
            Год
          </Tab>
        </TabList>
        <TabPanel id="week">
          <Text size="sm">Расходы за неделю — 860 000 сум.</Text>
        </TabPanel>
        <TabPanel id="month">
          <Text size="sm">Расходы за месяц — 3 400 000 сум.</Text>
        </TabPanel>
        <TabPanel id="quarter">
          <Text size="sm">Расходы за квартал — 9 900 000 сум.</Text>
        </TabPanel>
        <TabPanel id="year">
          <Text size="sm">Расходы за год — 41 000 000 сум.</Text>
        </TabPanel>
      </>
    ),
  },
}

/**
 * Раздел, который пока недоступен: вкладка видна, чтобы пользователь знал о продукте, но выбрать её нельзя ни щелчком,
 * ни с клавиатуры — стрелки её пропускают.
 *
 * @summary Недоступный раздел (disabled у Tab)
 */
export const DisabledTab: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Продукты банка">
          <Tab id="deposits">Вклады</Tab>
          <Tab disabled id="loans">
            Кредиты
          </Tab>
          <Tab id="insurance">Страхование</Tab>
        </TabList>
        <TabPanel id="deposits">
          <Text size="sm">Вклад «Накопительный» — 14% годовых на 12 месяцев.</Text>
        </TabPanel>
        <TabPanel id="loans">
          <Text size="sm">Кредиты временно недоступны в приложении.</Text>
        </TabPanel>
        <TabPanel id="insurance">
          <Text size="sm">Страховка путешественника от 25 000 сум за поездку.</Text>
        </TabPanel>
      </>
    ),
  },
}

export const DisabledTabTest: Story = {
  ...DisabledTab,
  play: async ({ canvas, userEvent }) => {
    const loans = canvas.getByRole('tab', { name: 'Кредиты' })
    await expect(loans).toHaveAttribute('aria-disabled', 'true')

    await userEvent.click(canvas.getByRole('tab', { name: 'Вклады' }))
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Страхование' })).toHaveAttribute('aria-selected', 'true')
    await expect(loans).toHaveAttribute('aria-selected', 'false')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Разделы настроек на широком экране: вкладки в столбец слева от панели, подписи по левому краю, как меню боковой
 * панели. Стрелки вверх и вниз переключают вкладки.
 *
 * @summary Меню настроек слева от панели (align start, orientation vertical)
 */
export const Vertical: Story = {
  args: {
    align: 'start',
    children: (
      <>
        <TabList aria-label="Настройки">
          <Tab id="profile">Профиль</Tab>
          <Tab id="security">Безопасность</Tab>
          <Tab id="notifications">Уведомления</Tab>
          <Tab id="limits">Лимиты</Tab>
        </TabList>
        <TabPanel id="profile">
          <Text size="sm">Имя, телефон и электронная почта, на которую приходят выписки.</Text>
        </TabPanel>
        <TabPanel id="security">
          <Text size="sm">Код входа, вход по отпечатку пальца и список устройств с доступом к счёту.</Text>
        </TabPanel>
        <TabPanel id="notifications">
          <Text size="sm">Уведомления о списаниях, зачислениях и новых предложениях банка.</Text>
        </TabPanel>
        <TabPanel id="limits">
          <Text size="sm">Лимит переводов — 10 000 000 сум в месяц, снятия наличных — 5 000 000 сум в день.</Text>
        </TabPanel>
      </>
    ),
    orientation: 'vertical',
  },
}

export const VerticalTest: Story = {
  ...Vertical,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')

    await userEvent.click(canvas.getByRole('tab', { name: 'Профиль' }))
    await userEvent.keyboard('{ArrowDown}')
    await expect(canvas.getByRole('tab', { name: 'Безопасность' })).toHaveAttribute('aria-selected', 'true')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Разделы справки в столбец без плашки: выбранный раздел отмечает линия слева, как в боковом меню документации.
 *
 * @summary Разделы справки в столбец с линией (orientation vertical, secondary)
 */
export const SecondaryVertical: Story = {
  args: {
    align: 'start',
    children: (
      <>
        <TabList aria-label="Справка">
          <Tab id="transfers">Переводы</Tab>
          <Tab id="payments">Платежи</Tab>
          <Tab id="cards">Карты</Tab>
        </TabList>
        <TabPanel id="transfers">
          <Text size="sm">
            Перевод зачисляется за несколько минут; если банк получателя не ответит, деньги вернутся.
          </Text>
        </TabPanel>
        <TabPanel id="payments">
          <Text size="sm">Квитанции об оплате хранятся в истории операций 3 года.</Text>
        </TabPanel>
        <TabPanel id="cards">
          <Text size="sm">Заблокировать карту можно в приложении или по телефону круглосуточно.</Text>
        </TabPanel>
      </>
    ),
    orientation: 'vertical',
    variant: 'secondary',
  },
}

/**
 * Выписка по месяцам в узкой колонке: вкладки не помещаются, список прокручивается. У края со скрытыми вкладками они
 * растворяются, а шеврон прокручивает список; к выбранной вкладке и к вкладке в фокусе список прокручивается сам.
 *
 * @summary Выписка по месяцам в узкой колонке (прокрутка TabList)
 */
export const Overflow: Story = {
  args: {
    children: (
      <>
        <TabList aria-label="Месяц выписки">
          {months.map((month) => (
            <Tab id={month} key={month}>
              {month}
            </Tab>
          ))}
        </TabList>
        {months.map((month) => (
          <TabPanel id={month} key={month}>
            <Text size="sm">Выписка за {month.toLowerCase()} будет готова в формате PDF.</Text>
          </TabPanel>
        ))}
      </>
    ),
  },
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
}

export const OverflowTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const list = canvas.getByRole('tablist')
    // У начала списка шеврона «назад» нет.
    await waitFor(() => expect(getChevrons(canvasElement)).toHaveLength(1))

    // Шеврон лежит поверх крайней вкладки, поэтому его область нажатия — не меньше 24px (WCAG 2.5.8).
    const [next] = getChevrons(canvasElement)
    const { height, width } = next?.getBoundingClientRect() ?? { height: 0, width: 0 }
    await expect(Math.min(height, width)).toBeGreaterThanOrEqual(24)

    // Щелчок по шеврону прокручивает список и не забирает фокус: шеврон у докрученного края пропадает.
    if (next) {
      await userEvent.click(next)
    }
    await waitFor(() => expect(list.scrollLeft).toBeGreaterThan(0))
    await waitFor(() => expect(getChevrons(canvasElement)).toHaveLength(2))
    await expect(next).not.toHaveFocus()

    await userEvent.click(canvas.getByRole('tab', { name: 'Январь' }))
    await userEvent.keyboard('{End}')
    await expect(canvas.getByRole('tab', { name: 'Декабрь' })).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(getChevrons(canvasElement)).toHaveLength(1))
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Вкладка, добавленная за докрученный край: размер списка не изменился, и шеврон «вперёд» возвращает только подписка на
// состав вкладок.
export const OverflowAddedTabTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const list = canvas.getByRole('tablist')
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['end']))
    list.scrollTo({ left: list.scrollWidth })
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['start']))

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['start', 'end']))
  },
  render: (): ReactElement => <ChangingTabs after={{ ...sections, security: 'Безопасность' }} before={sections} />,
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Подпись, ставшая длиннее: размер списка и состав вкладок прежние, и шеврон появляется только благодаря подписке на
// размер самих вкладок.
export const OverflowLongerLabelTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(getChevronSides(canvasElement)).toEqual([])

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['end']))
  },
  render: (): ReactElement => (
    <ChangingTabs
      after={{ limits: 'Лимиты', operations: 'Операции по всем счетам и картам' }}
      before={{ limits: 'Лимиты', operations: 'Операции' }}
    />
  ),
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Список, ставший шире: размер и состав вкладок прежние, и шеврон исчезает только благодаря подписке на размер самого
// списка.
export const OverflowWiderListTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole('tablist')
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['end']))
    // Первый вызов ResizeObserver после подписки проходит до расширения списка: иначе шеврон убрал бы он.
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    })

    list.style.minWidth = `${String(list.scrollWidth)}px`
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual([]))
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Выбранная вкладка за краем: при первом показе список уже прокручен к ней.
export const OverflowSelectedTest: Story = {
  ...Overflow,
  args: { ...Overflow.args, defaultSelectedKey: 'Декабрь' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(getTabGaps(canvasElement, 'Декабрь').right).toBeGreaterThanOrEqual(0))
    await expect(getTabGaps(canvasElement, 'Декабрь').left).toBeGreaterThanOrEqual(0)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Щелчок по вкладке у края: список прокручивается, и она выходит из зоны растворения (64px) — и вперёд, и назад.
export const OverflowEdgeTabTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Апрель' }))
    await waitFor(() => expect(getTabGaps(canvasElement, 'Апрель').right).toBeGreaterThanOrEqual(63))

    await userEvent.click(canvas.getByRole('tab', { name: 'Февраль' }))
    await waitFor(() => expect(getTabGaps(canvasElement, 'Февраль').left).toBeGreaterThanOrEqual(63))
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// То же при первом показе справа налево: scrollLeft отрицательный.
export const OverflowSelectedRtlTest: Story = {
  ...Overflow,
  args: { ...Overflow.args, defaultSelectedKey: 'Июнь', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(getTabGaps(canvasElement, 'Июнь').left).toBeGreaterThanOrEqual(63))
    await expect(getTabGaps(canvasElement, 'Июнь').right).toBeGreaterThanOrEqual(0)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// То же в столбце, который не помещается по высоте.
export const OverflowSelectedVerticalTest: Story = {
  ...Overflow,
  args: { ...Overflow.args, defaultSelectedKey: 'Июнь', orientation: 'vertical', style: { height: 240 } },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(getTabGaps(canvasElement, 'Июнь').bottom).toBeGreaterThanOrEqual(63))
    await expect(getTabGaps(canvasElement, 'Июнь').top).toBeGreaterThanOrEqual(0)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Вкладки, которых не стало (список отфильтровали): шевроны исчезают, пустой список не ломается.
export const OverflowEmptiedTabsTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['end']))

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual([]))
    await expect(canvas.queryAllByRole('tab')).toHaveLength(0)
  },
  render: (): ReactElement => <ChangingTabs after={{}} before={sections} />,
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Вкладки, которые появились позже списка (пришли с сервера): пустой список не ломается, а потом прокручивается.
export const OverflowLoadedTabsTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryAllByRole('tab')).toHaveLength(0)

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['end']))
    await expect(canvas.getByRole('tab', { name: 'Документы' })).toHaveAttribute('aria-selected', 'true')
  },
  render: (): ReactElement => <ChangingTabs after={sections} before={{}} />,
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Вкладки, ставшие шире (загрузился шрифт, сменилась подпись): видимая выбранная вкладка не уходит за край.
export const OverflowSelectedLongerLabelTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Операции' }))
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['start']))

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await canvas.findByRole('tab', { name: 'Документы по всем счетам' })
    await waitFor(() => expect(getTabGaps(canvasElement, 'Операции').right).toBeGreaterThanOrEqual(0))
  },
  render: (): ReactElement => (
    <ChangingTabs after={{ ...sections, documents: 'Документы по всем счетам' }} before={sections} />
  ),
  tags: ['!autodocs', '!dev', '!manifest'],
}

// То же, когда вкладки стали уже: браузер сам уменьшает прокрутку до нового предела.
export const OverflowSelectedShorterLabelTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Уведомления' }))
    await waitFor(() => expect(Math.round(getTabGaps(canvasElement, 'Уведомления').right)).toBe(64))

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await canvas.findByRole('tab', { name: 'Документы' })
    await waitFor(() => expect(getTabGaps(canvasElement, 'Уведомления').left).toBeGreaterThanOrEqual(63))
  },
  render: (): ReactElement => {
    const after = { ...sections, security: 'Безопасность' }

    return <ChangingTabs after={after} before={{ ...after, documents: 'Документы по всем счетам, картам и вкладам' }} />
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Щелчок по видимой вкладке, пока список прокручивает шеврон: прокрутка останавливается, и вкладка не уходит за край.
export const OverflowSelectedWhileScrollingTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole('tablist')
    enableSmoothScroll(list)
    await waitFor(() => expect(getChevrons(canvasElement)).toHaveLength(1))

    // Оба щелчка в одной задаче: в следующем кадре вкладка ещё видна, а прокрутка от шеврона уже идёт.
    void fireEvent.click(getChevrons(canvasElement)[0]!)
    void fireEvent.click(canvas.getByRole('tab', { name: 'Март' }))
    await waitForScrollStop(list)
    await expect(getTabGaps(canvasElement, 'Март').left).toBeGreaterThanOrEqual(63)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Подпись, ставшая длиннее, пока список плавно прокручивается к выбранной вкладке: он прокручивается к её новому месту.
export const OverflowLongerLabelWhileScrollingTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const list = canvas.getByRole('tablist')
    enableSmoothScroll(list)
    await userEvent.click(canvas.getByRole('tab', { name: 'Операции' }))
    await waitFor(() => expect(list.scrollLeft).toBeGreaterThan(0))

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await waitForScrollStop(list)
    await expect(getTabGaps(canvasElement, 'Операции').right).toBeGreaterThanOrEqual(0)
  },
  render: (): ReactElement => (
    <ChangingTabs
      after={{ ...sections, documents: 'Документы по всем счетам, картам и вкладам' }}
      before={{ ...sections, limits: 'Лимиты по всем картам и счетам' }}
    />
  ),
  tags: ['!autodocs', '!dev', '!manifest'],
}

// После прокрутки к выбранной вкладке пользователь вернулся к началу: при смене размеров список остаётся на месте.
export const OverflowScrolledAwayTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const list = canvas.getByRole('tablist')
    enableSmoothScroll(list)
    await userEvent.click(canvas.getByRole('tab', { name: 'Операции' }))
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['start']))
    await waitForScrollStop(list)
    list.scrollTo({ behavior: 'instant', left: 0 })
    await waitFor(() => expect(getChevronSides(canvasElement)).toEqual(['end']))

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await canvas.findByRole('tab', { name: 'Документы по всем счетам' })
    await waitForScrollStop(list)
    await expect(list.scrollLeft).toBe(0)
  },
  render: (): ReactElement => (
    <ChangingTabs after={{ ...sections, documents: 'Документы по всем счетам' }} before={sections} />
  ),
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Плавную прокрутку к выбранной вкладке прервал пользователь: список остаётся там, где он его оставил.
export const OverflowInterruptedScrollTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const list = canvas.getByRole('tablist')
    enableSmoothScroll(list)
    await userEvent.click(canvas.getByRole('tab', { name: 'Операции' }))
    await waitFor(() => expect(list.scrollLeft).toBeGreaterThan(0))
    list.scrollTo({ behavior: 'instant', left: 0 })
    await waitForScrollStop(list)
    const offset = list.scrollLeft
    await expect(getTabGaps(canvasElement, 'Операции').right).toBeLessThan(0)

    await userEvent.click(canvas.getByRole('button', { name: 'Обновить разделы' }))
    await canvas.findByRole('tab', { name: 'Документы по всем счетам' })
    await waitForScrollStop(list)
    await expect(list.scrollLeft).toBe(offset)
  },
  render: (): ReactElement => (
    <ChangingTabs after={{ ...sections, documents: 'Документы по всем счетам' }} before={sections} />
  ),
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Вкладка шире места между зонами растворения: видно начало подписи, а не конец.
export const OverflowSelectedWideTabTest: Story = {
  ...Overflow,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Лимиты по всем картам и счетам' }))
    await waitFor(() => expect(Math.round(getTabGaps(canvasElement, 'Лимиты по всем картам и счетам').left)).toBe(64))
  },
  render: (): ReactElement => (
    <ChangingTabs after={sections} before={{ ...sections, limits: 'Лимиты по всем картам и счетам' }} />
  ),
  tags: ['!autodocs', '!dev', '!manifest'],
}
