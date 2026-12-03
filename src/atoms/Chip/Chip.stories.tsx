import { Check } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Chip } from './Chip.tsx'

// Иконка для истории — Gravity UI: метка задаёт ей размер, цвет — currentColor, то есть цвет текста метки. aria-hidden:
// смысл передаёт текст.

// Контраст белого текста с цветами макета accent и danger — 3,58:1 и 3,47:1, текста success-soft-foreground на подложке
// success-soft — 4,46:1, а WCAG AA требует 4,5:1. Цвета оставлены как в макете, поэтому в историях с ними выключена
// только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: Chip,
} satisfies Meta<typeof Chip>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Самая заметная метка: заливка цветом. Для того, что пользователь должен увидеть сразу, например новинки в списке
 * продуктов.
 *
 * @summary Заметная метка с заливкой цветом (primary)
 */
export const Primary: Story = {
  args: { children: 'Новое', color: 'accent', variant: 'primary' },
  parameters: designColorContrast,
}

/**
 * Статус на серой подложке с цветным текстом — вариант по умолчанию, например статус операции в истории.
 *
 * @summary Статус на серой подложке (secondary)
 */
export const Secondary: Story = {
  args: { children: 'Зачислен', color: 'success' },
}

/**
 * Неприметная метка без подложки: цветной текст для второстепенных сведений рядом с основными.
 *
 * @summary Метка без подложки (tertiary)
 */
export const Tertiary: Story = {
  args: { children: 'Ожидает подтверждения', color: 'warning', variant: 'tertiary' },
}

/**
 * Спокойная метка на бледной подложке цвета: для метаданных, которые не должны спорить с содержимым.
 *
 * @summary Метка на бледной подложке цвета (soft)
 */
export const Soft: Story = {
  args: { children: 'Отклонён', color: 'danger', variant: 'soft' },
}

/**
 * Крупная метка рядом с крупным текстом, например с заголовком карты или тарифа.
 *
 * @summary Крупная метка рядом с заголовком (lg)
 */
export const Large: Story = {
  args: { children: 'Премиум', color: 'accent', size: 'lg', variant: 'soft' },
}

/**
 * Компактная метка в плотной строке таблицы или списка.
 *
 * @summary Компактная метка в строке таблицы (sm)
 */
export const Small: Story = {
  args: { children: 'Кешбэк 5%', size: 'sm' },
}

/**
 * Иконка перед текстом помогает быстрее узнать статус. Иконка — элемент `svg` в `children`, метка задаёт ей размер.
 *
 * @summary Метка с иконкой перед текстом (svg в children)
 */
export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Check aria-hidden="true" />
        Оплачен
      </>
    ),
    color: 'success',
    variant: 'soft',
  },
  parameters: designColorContrast,
}

/**
 * Счётчик (бейдж): число новых или непрочитанных рядом с разделом. Если без контекста число непонятно, дополните его
 * скрытым текстом (класс `sr-only`): скринридер прочитает его вместе с числом, в том числе когда число меняется внутри
 * живой области.
 *
 * @summary Счётчик новых элементов (бейдж)
 */
export const Counter: Story = {
  args: {
    // Класс sr-only библиотеки: в историях работают только её классы, приложение использует свой.
    children: (
      <>
        3<span className="tw:sr-only"> новых уведомления</span>
      </>
    ),
    color: 'danger',
    size: 'sm',
    variant: 'primary',
  },
  parameters: designColorContrast,
}

export const CounterTest: Story = {
  ...Counter,
  play: async ({ canvas }) => {
    // Скринридер читает число вместе с тем, что оно считает.
    await expect(canvas.getByText('3')).toHaveTextContent('3 новых уведомления')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
