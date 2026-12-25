import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { Radio } from './Radio.tsx'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у описания цвета foreground-muted на фоне страницы background
// — 4,43:1, у текста цвета danger (подпись и сообщение об ошибке) — 3,27:1, у описания заблокированной радиокнопки,
// полупрозрачной по макету, — 1,91:1 (WCAG не требует контраста от неактивных элементов, но axe проверяет описание как
// обычный текст). Цвета оставлены как в макете, поэтому в историях с описанием на фоне страницы, с ошибкой и с
// заблокированной радиокнопкой выключена только проверка контраста. На подложке surface (Secondary) описание проходит
// проверку (4,83:1).
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: Radio,
} satisfies Meta<typeof Radio>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Вариант без выбора по умолчанию: пользователь выбирает сам, когда ни один способ не подходит большинству. Форма
 * отправит `value` выбранной радиокнопки по её `name`.
 *
 * @summary Невыбранный вариант (name, value)
 */
export const Default: Story = {
  args: { label: 'Картой Humo или Uzcard', name: 'paymentMethod', onChange: fn(), value: 'card' },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    // Имя радиокнопки — подпись.
    const radio = canvas.getByRole('radio', { name: 'Картой Humo или Uzcard' })
    await expect(radio).not.toBeChecked()

    // Радиокнопка получает фокус по Tab. Само поле прозрачное, кольцо фокуса (2px за зазором 2px) рисует круг рядом с
    // ним.
    const circle = radio.nextElementSibling!
    await userEvent.tab()
    await expect(radio).toHaveFocus()
    await expect(getComputedStyle(circle).boxShadow).toContain('0px 0px 0px 4px')

    // Space выбирает радиокнопку: у круга меняется заливка, в нём появляется точка.
    const uncheckedColor = getComputedStyle(circle).backgroundColor
    await expect(circle.nextElementSibling!).toHaveStyle({ opacity: '0' })
    await userEvent.keyboard(' ')
    await expect(radio).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledOnce()
    await expect(getComputedStyle(circle).backgroundColor).not.toBe(uncheckedColor)
    await expect(circle.nextElementSibling!).toHaveStyle({ opacity: '1' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Выбранный вариант с описанием того, чем он отличается от остальных. Щелчок по подписи выбирает радиокнопку, но не
 * снимает выбор: его снимает только выбор другого варианта группы.
 *
 * @summary Выбранный вариант с описанием (defaultChecked, description)
 */
export const Selected: Story = {
  args: {
    defaultChecked: true,
    description: 'Курьер принимает оплату только в сумах',
    label: 'Наличными при получении',
    name: 'paymentMethod',
    value: 'cash',
  },
  parameters: designColorContrast,
}

export const SelectedTest: Story = {
  ...Selected,
  play: async ({ canvas, userEvent }) => {
    // Описание связано с радиокнопкой; щелчок по подписи оставляет её выбранной.
    const radio = canvas.getByRole('radio', { name: 'Наличными при получении' })
    await expect(radio).toHaveAccessibleDescription('Курьер принимает оплату только в сумах')
    await expect(radio).toBeChecked()

    await userEvent.click(canvas.getByText('Наличными при получении'))
    await expect(radio).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Вариант, который нельзя выбрать в текущих условиях: сообщение под описанием объясняет, что сделать. Описание при этом
 * остаётся на месте.
 *
 * @summary Ошибка с объяснением, как её исправить (errorMessage)
 */
export const Invalid: Story = {
  args: {
    description: 'Комиссия — 1% от суммы',
    errorMessage: 'Кошелёк не подключён: подключите его в профиле',
    label: 'Электронным кошельком',
    name: 'paymentMethod',
    value: 'wallet',
  },
  parameters: designColorContrast,
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas, userEvent }) => {
    // Описание радиокнопки — и описание, и сообщение об ошибке: оно и сообщает скринридеру об ошибке.
    const radio = canvas.getByRole('radio', { name: 'Электронным кошельком' })
    await expect(radio).toHaveAccessibleDescription(
      'Комиссия — 1% от суммы Кошелёк не подключён: подключите его в профиле',
    )

    // Ошибочная радиокнопка выбирается как обычная: ошибку снимает форма, когда передаёт пустой errorMessage.
    await userEvent.click(radio)
    await expect(radio).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Вариант, который сейчас недоступен. Описание объясняет почему: заблокированная радиокнопка не получает фокус.
 *
 * @summary Недоступный вариант с объяснением (disabled)
 */
export const Disabled: Story = {
  args: {
    description: 'Доступна для покупок от 1 000 000 сум',
    disabled: true,
    label: 'Рассрочка на 12 месяцев',
    name: 'paymentMethod',
    value: 'installments',
  },
  parameters: designColorContrast,
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    const radio = canvas.getByRole('radio', { name: 'Рассрочка на 12 месяцев' })
    await expect(radio).toBeDisabled()

    // Заблокированная радиокнопка пропускается при переходе по Tab и остаётся невыбранной.
    await userEvent.tab()
    await expect(radio).not.toHaveFocus()
    await expect(radio).not.toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Радиокнопка в карточке, модальном окне или панели: заливка вместо тени выделяет её на приподнятой поверхности.
 *
 * @summary Радиокнопка в карточке или модальном окне (secondary)
 */
export const Secondary: Story = {
  args: {
    description: 'Получатель увидит ваше имя и сумму',
    label: 'По номеру телефона',
    name: 'transferMethod',
    value: 'phone',
    variant: 'secondary',
  },
  parameters: { surface: true },
}

/**
 * Радиокнопка без видимой подписи, например выбор карты списания в строке таблицы: строка сама показывает вариант, а
 * имя для скринридера задаёт `aria-label`.
 *
 * @summary Радиокнопка без видимой подписи (aria-label)
 */
export const WithoutLabel: Story = {
  args: { 'aria-label': 'Списать с карты •• 4521', name: 'debitCard', value: '4521' },
}

export const WithoutLabelTest: Story = {
  ...WithoutLabel,
  play: async ({ canvas, userEvent }) => {
    // Имя радиокнопки берётся из aria-label; щелчок по кругу выбирает её.
    const radio = canvas.getByRole('radio', { name: 'Списать с карты •• 4521' })
    await userEvent.click(radio)
    await expect(radio).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
