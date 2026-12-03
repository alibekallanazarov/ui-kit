import type { ReactElement } from 'react'

import { ArrowsRotateRight, CircleInfo, Copy, FileText } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, waitFor } from 'storybook/test'

import { Button } from '~/atoms/Button/index.ts'

import { Tooltip, TooltipTrigger } from './Tooltip.tsx'

// Иконки кнопок — Gravity UI, 16px (размер задаёт Button), цвет — currentColor. Декоративны (aria-hidden): имя кнопке
// даёт aria-label.

const meta = {
  args: { children: 'Скопировать номер счёта' },
  component: Tooltip,
  // Кнопка по центру превью: у края подсказке не хватило бы места с нужной стороны, и она перешла бы на
  // противоположную.
  parameters: { layout: 'centered' },
  subcomponents: { TooltipTrigger },
} satisfies Meta<typeof Tooltip>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Пояснение кнопки-иконки: подсказка над кнопкой повторяет её имя, чтобы назначение иконки было видно и без
 * скринридера. Стиль и положение по умолчанию.
 *
 * @summary Пояснение кнопки-иконки (top)
 */
export const Default: Story = {
  render: (args): ReactElement => (
    <TooltipTrigger>
      <Button aria-label="Скопировать номер счёта" iconOnly variant="tertiary">
        <Copy aria-hidden="true" />
      </Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Скопировать номер счёта' })

    // Фокус с клавиатуры открывает подсказку сразу, и кнопка ссылается на неё как на описание.
    await userEvent.tab()
    const tooltip = await screen.findByRole('tooltip', { name: 'Скопировать номер счёта' })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('aria-describedby', tooltip.id)

    // Escape закрывает подсказку, а фокус остаётся на кнопке.
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    await expect(button).not.toHaveAttribute('aria-describedby')
    await expect(button).toHaveFocus()

    // Подсказка снова открывается при следующем фокусе.
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await waitFor(async () => expect(await screen.findByRole('tooltip')).toBeVisible())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Подсказка со стрелкой, которая указывает на элемент: когда рядом несколько элементов и без стрелки неясно, к какому
 * из них относится подсказка. Появляется при наведении указателя через 1,5 с и исчезает через 0,5 с после ухода.
 *
 * @summary Подсказка со стрелкой к элементу (showArrow)
 */
export const WithArrow: Story = {
  args: { children: 'Курс обновляется каждые 5 минут', showArrow: true },
  render: (args): ReactElement => (
    <TooltipTrigger>
      <Button aria-label="Обновить курс валют" iconOnly variant="tertiary">
        <ArrowsRotateRight aria-hidden="true" />
      </Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
}

export const WithArrowTest: Story = {
  ...WithArrow,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Обновить курс валют' })

    // Указатель сначала проходит по превью, как настоящая мышь: React Aria открывает подсказку по наведению, только
    // если последний ввод — движение указателя. Подсказка появляется после задержки, со стрелкой (data-placement у
    // стрелки ставит OverlayArrow).
    await userEvent.hover(canvasElement)
    await userEvent.hover(button)
    const tooltip = await screen.findByRole('tooltip', {}, { timeout: 3000 })
    await expect(tooltip.textContent).toBe(args.children)
    await expect(tooltip.querySelector('[data-placement]')).not.toBeNull()

    // Уход указателя закрывает подсказку после задержки.
    await userEvent.unhover(button)
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull(), { timeout: 3000 })

    // Фокус с клавиатуры снова открывает подсказку.
    await userEvent.tab()
    await waitFor(async () => expect(await screen.findByRole('tooltip')).toBeVisible())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Инверсная подсказка — тёмная в светлой теме и светлая в тёмной: когда обычная сливается с поверхностью под ней или
 * пояснение нужно выделить сильнее.
 *
 * @summary Подсказка, выделенная инверсными цветами темы (inverse)
 */
export const Inverse: Story = {
  args: { children: 'Без комиссии до 10 000 000 сум в месяц', inverse: true, showArrow: true },
  render: (args): ReactElement => (
    <TooltipTrigger>
      <Button aria-label="Условия перевода" iconOnly variant="tertiary">
        <CircleInfo aria-hidden="true" />
      </Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
}

export const InverseTest: Story = {
  ...Inverse,
  play: async ({ args, userEvent }) => {
    await userEvent.tab()
    await expect((await screen.findByRole('tooltip')).textContent).toBe(args.children)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Подсказка сбоку от элемента: у кнопок вертикальной панели, где подсказка сверху закрыла бы соседнюю кнопку. `end` —
 * справа при направлении текста слева направо.
 *
 * @summary Подсказка справа от кнопки панели (end)
 */
export const Placement: Story = {
  args: { children: 'Выписка по счёту', placement: 'end', showArrow: true },
  render: (args): ReactElement => (
    <TooltipTrigger>
      <Button aria-label="Выписка по счёту" iconOnly variant="tertiary">
        <FileText aria-hidden="true" />
      </Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
}

export const PlacementTest: Story = {
  ...Placement,
  play: async ({ userEvent }) => {
    await userEvent.tab()
    await expect(await screen.findByRole('tooltip')).toHaveAttribute('data-placement', 'right')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Пояснение в две строки — предел для подсказки: строка шире 320px переносится. Для более длинного текста подсказка не
 * подходит.
 *
 * @summary Подсказка в две строки у кнопки с текстом (top)
 */
export const TwoLines: Story = {
  args: {
    children: 'Перевод через SWIFT зачисляется за 1–3 рабочих дня, комиссия — 0,1% от суммы',
    showArrow: true,
  },
  render: (args): ReactElement => (
    <TooltipTrigger>
      <Button variant="secondary">Перевод за границу</Button>
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
}

export const TwoLinesTest: Story = {
  ...TwoLines,
  play: async ({ userEvent }) => {
    // Текст переносится на вторую строку: подсказка выше одной строки (28px).
    await userEvent.tab()
    const tooltip = await screen.findByRole('tooltip')
    await expect(tooltip.getBoundingClientRect().height).toBeGreaterThan(28)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
