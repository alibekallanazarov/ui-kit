import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { CloseButton } from './CloseButton.tsx'

const meta = {
  component: CloseButton,
} satisfies Meta<typeof CloseButton>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Скрывает прочитанный баннер или панель. Имя кнопки называет, что закрывается.
 *
 * @summary Кнопка закрытия баннера (aria-label)
 */
export const Default: Story = {
  args: { 'aria-label': 'Закрыть баннер о кешбэке', onClick: fn() },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    // Кнопка доступна с клавиатуры: фокус по Tab, нажатие по Enter.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Закрыть баннер о кешбэке' })).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Панель, которую нельзя закрыть, пока идёт операция, например отправка перевода: кнопка полупрозрачна и не получает
 * фокус.
 *
 * @summary Заблокированная кнопка во время операции (disabled)
 */
export const Disabled: Story = {
  args: { 'aria-label': 'Закрыть панель перевода', disabled: true },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированная кнопка пропускается при переходе по Tab.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Закрыть панель перевода' })).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
