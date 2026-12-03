import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Text } from './Text.tsx'

const meta = {
  component: Text,
} satisfies Meta<typeof Text>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Основной текст: длинные описания и подробности. Это стиль по умолчанию (Body base, абзац `p`).
 *
 * @summary Абзац основного текста (Body base)
 */
export const Paragraph: Story = {
  args: {
    children:
      'Перевод поступит на счёт получателя в течение нескольких минут. Если банк получателя не ответит, деньги вернутся на вашу карту.',
  },
}

/**
 * Короткий блок, который нужно слегка выделить среди основного текста, например итог. Подпись поля формы задаёт
 * `Label`, а не `Text`.
 *
 * @summary Выделенный короткий блок основного размера (Body base medium)
 */
export const Emphasized: Story = {
  args: { children: 'Итого к оплате: 120 000 сум', weight: 'medium' },
}

/**
 * Второстепенный текст: подписи, метаданные, пояснения.
 *
 * @summary Второстепенный текст подписей и метаданных (Body sm)
 */
export const Caption: Story = {
  args: { children: 'Обновлено 18 ноября в 14:32', size: 'sm' },
}

/**
 * Индикатор статуса или подпись внутри строки: `as="span"` вкладывает текст в абзац, а не начинает новый.
 *
 * @summary Статус внутри строки текста (Body sm medium, span)
 */
export const InlineStatus: Story = {
  args: { as: 'span', children: 'одобрена', size: 'sm', weight: 'medium' },
  render: (args) => (
    <Text size="sm">
      Статус заявки: <Text {...args} />
    </Text>
  ),
}

export const InlineStatusTest: Story = {
  ...InlineStatus,
  play: async ({ canvas }) => {
    // Статус — часть абзаца, а не отдельный абзац.
    await expect(canvas.getByText('одобрена').parentElement?.tagName).toBe('P')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Сноска или мелкий шрифт. Используйте редко: при 12px текст читается хуже.
 *
 * @summary Сноска мелким шрифтом (Body xs)
 */
export const Footnote: Story = {
  args: { children: 'Комиссия банка получателя может взиматься дополнительно.', size: 'xs' },
}

/**
 * Короткий текст там, где мало места, например время операции в строке плотного списка. Текст ячейки таблицы задаёт
 * `TableCell`, подсказку под полем ввода — `description` у `TextField`, а статус отдельной меткой — `Chip`.
 *
 * @summary Текст плотного блока, например время операции в строке списка (Body xs medium)
 */
export const Dense: Story = {
  args: { children: 'Списано в 14:32', size: 'xs', weight: 'medium' },
}
