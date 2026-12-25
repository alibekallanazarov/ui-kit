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
    // Кнопка доступна с клавиатуры: фокус по Tab с кольцом (2px за зазором 2px), нажатие по Enter.
    const button = canvas.getByRole('button', { name: 'Закрыть баннер о кешбэке' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).boxShadow).toContain('0px 0px 0px 4px')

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
    // Заблокированная кнопка полупрозрачна и пропускается при переходе по Tab.
    const button = canvas.getByRole('button', { name: 'Закрыть панель перевода' })
    await expect(button).toHaveStyle({ opacity: '0.5' })

    await userEvent.tab()
    await expect(button).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
