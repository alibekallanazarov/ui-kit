import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Label } from './Label.tsx'

const meta = {
  component: Label,
} satisfies Meta<typeof Label>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Подпись необязательного поля. С полем её связывает `htmlFor`; подпись вместе с полем показывают истории `TextField`.
 *
 * @summary Подпись необязательного поля (Body sm medium)
 */
export const Default: Story = {
  args: { children: 'Комментарий к платежу' },
}

/**
 * Подпись обязательного поля: звёздочка предупреждает до отправки формы, а не после ошибки.
 *
 * @summary Подпись обязательного поля со звёздочкой (required)
 */
export const Required: Story = {
  args: { children: 'Номер карты', required: true },
}

export const RequiredTest: Story = {
  ...Required,
  play: async ({ canvas }) => {
    // Звёздочка скрыта от скринридеров: об обязательности они сообщают по атрибуту required поля.
    await expect(canvas.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
