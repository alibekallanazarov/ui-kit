import { Lock } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { Switch } from './Switch.tsx'

const meta = {
  component: Switch,
} satisfies Meta<typeof Switch>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Настройка, которая применяется сразу: пользователь включает уведомления и ничего не отправляет. Размер `md` — для
 * большинства экранов.
 *
 * @summary Выключенная настройка, которая применяется сразу (md)
 */
export const Default: Story = {
  args: { label: 'Уведомления о списаниях', name: 'debitNotifications', onChange: fn() },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    // Переключатель с ролью switch и именем из подписи, выключен.
    const control = canvas.getByRole('switch', { name: 'Уведомления о списаниях' })
    await expect(control).not.toBeChecked()

    // Получает фокус по Tab. Само поле прозрачное, кольцо фокуса (2px за зазором 2px) рисует дорожка рядом с ним.
    const track = control.nextElementSibling!
    await userEvent.tab()
    await expect(control).toHaveFocus()
    await expect(getComputedStyle(track).boxShadow).toContain('0px 0px 0px 4px')

    // Space включает переключатель: у дорожки меняется заливка, бегунок сдвигается к её концу.
    const offColor = getComputedStyle(track).backgroundColor
    await expect(track.nextElementSibling!).toHaveStyle({ insetInlineStart: '0px' })
    await userEvent.keyboard(' ')
    await expect(control).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledOnce()
    await expect(getComputedStyle(track).backgroundColor).not.toBe(offColor)
    await expect(track.nextElementSibling!).toHaveStyle({ insetInlineStart: '16px' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Включённая настройка: щелчок по подписи выключает её так же, как щелчок по переключателю.
 *
 * @summary Включённая настройка (defaultChecked)
 */
export const Selected: Story = {
  args: { defaultChecked: true, label: 'Оплата по QR-коду' },
}

export const SelectedTest: Story = {
  ...Selected,
  play: async ({ canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Оплата по QR-коду' })
    await expect(control).toBeChecked()

    await userEvent.click(canvas.getByText('Оплата по QR-коду'))
    await expect(control).not.toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Переключатель в плотном списке или строке таблицы, где обычный размер выбивается из высоты строки.
 *
 * @summary Переключатель в плотном списке (sm)
 */
export const Small: Story = {
  args: { label: 'Скрыть баланс на главном экране', size: 'sm' },
}

/**
 * Заметная настройка или экран для сенсорного ввода: крупный переключатель легче найти и нажать пальцем.
 *
 * @summary Заметная настройка (lg)
 */
export const Large: Story = {
  args: { defaultChecked: true, label: 'Вход по отпечатку пальца', size: 'lg' },
}

/**
 * Включённая настройка, которую сейчас нельзя изменить: заблокированный переключатель не получает фокус и не
 * переключается.
 *
 * @summary Заблокированная включённая настройка (disabled)
 */
export const Disabled: Story = {
  args: { defaultChecked: true, disabled: true, label: 'SMS-подтверждение платежей' },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированный переключатель пропускается при переходе по Tab и остаётся включённым.
    const control = canvas.getByRole('switch', { name: 'SMS-подтверждение платежей' })
    await userEvent.tab()
    await expect(control).not.toHaveFocus()
    await expect(control).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Иконка в бегунке подсказывает, что включает переключатель: замок — блокировку карты. Иконка декоративная, имя
 * переключателю по-прежнему даёт подпись.
 *
 * @summary Иконка в бегунке (children)
 */
export const WithIcon: Story = {
  args: {
    // Иконка Gravity UI; размер задаёт бегунок.
    children: <Lock aria-hidden="true" />,
    label: 'Временно заблокировать карту',
  },
}

/**
 * Переключатель без видимой подписи, например в строке таблицы карт: строка сама показывает, что включают, а имя для
 * скринридера задаёт `aria-label`.
 *
 * @summary Переключатель без видимой подписи (aria-label)
 */
export const WithoutLabel: Story = {
  args: { 'aria-label': 'Оплата в интернете картой •• 4521' },
}

export const WithoutLabelTest: Story = {
  ...WithoutLabel,
  play: async ({ canvas, userEvent }) => {
    // Имя берётся из aria-label; щелчок по переключателю включает его.
    const control = canvas.getByRole('switch', { name: 'Оплата в интернете картой •• 4521' })
    await userEvent.click(control)
    await expect(control).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
