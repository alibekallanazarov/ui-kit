import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Input } from './Input.tsx'

// В историях атома у полей нет видимой подписи, поэтому имя полю задаёт aria-label: поле с подписью, подсказкой и
// ошибкой собирает TextField, и его показывают истории TextField.
const meta = {
  component: Input,
} satisfies Meta<typeof Input>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Поле на фоне страницы, например поиск по списку операций, где назначение поля понятно без подписи. Вариант по
 * умолчанию.
 *
 * @summary Поле на фоне страницы (primary)
 */
export const Primary: Story = {
  args: { 'aria-label': 'Поиск по операциям', placeholder: 'Получатель или комментарий' },
}

export const PrimaryTest: Story = {
  ...Primary,
  play: async ({ canvas, userEvent }) => {
    // Поле получает фокус по Tab с кольцом 2px и принимает ввод.
    const input = canvas.getByRole('textbox', { name: 'Поиск по операциям' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).boxShadow).toContain('0px 0px 0px 2px')

    await userEvent.keyboard('Аренда')
    await expect(input).toHaveValue('Аренда')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле на приподнятой поверхности — в карточке, модальном окне или панели: заливка вместо тени.
 *
 * @summary Поле в карточке или модальном окне (secondary)
 */
export const Secondary: Story = {
  args: { 'aria-label': 'Поиск получателя', placeholder: 'Имя или номер телефона', variant: 'secondary' },
  parameters: { surface: true },
}

/**
 * Целое число в заданных пределах (`max`, `min`): браузер добавляет кнопки увеличения и уменьшения и меняет значение
 * стрелками. Для сумм и номеров карт `number` не подходит: он не допускает пробелов между разрядами, поэтому для них
 * задайте `inputMode="numeric"` у текстового поля.
 *
 * @summary Целое число в пределах (type="number")
 */
export const Numeric: Story = {
  args: { 'aria-label': 'Срок вклада в месяцах', defaultValue: 12, max: 36, min: 3, type: 'number' },
}

export const NumericTest: Story = {
  ...Numeric,
  play: async ({ canvas, userEvent }) => {
    // Значение поля — число, а не строка.
    const input = canvas.getByRole('spinbutton', { name: 'Срок вклада в месяцах' })
    await userEvent.clear(input)
    await userEvent.type(input, '24')
    await expect(input).toHaveValue(24)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Пароль или секретный код: символы скрыты точками.
 *
 * @summary Пароль со скрытыми символами (type="password")
 */
export const Password: Story = {
  args: { 'aria-label': 'Пароль от интернет-банка', autoComplete: 'current-password', type: 'password' },
}

export const PasswordTest: Story = {
  ...Password,
  play: async ({ canvas, userEvent }) => {
    // Введённые символы не видны, но значение сохраняется.
    const input = canvas.getByLabelText('Пароль от интернет-банка')
    await userEvent.type(input, 'secret')
    await expect(input).toHaveAttribute('type', 'password')
    await expect(input).toHaveValue('secret')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Значение, которое не прошло проверку: `aria-invalid` выделяет поле красной рамкой и сообщает об ошибке скринридеру.
 * Объяснение ошибки рядом с полем показывает `TextField`.
 *
 * @summary Ошибочное значение (aria-invalid)
 */
export const Invalid: Story = {
  args: { 'aria-invalid': true, 'aria-label': 'Номер карты', defaultValue: '8600 1234 5678' },
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Номер карты' })).toBeInvalid()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле, которое нельзя изменить, например счёт списания при повторе платежа. Заблокированное поле не получает фокус,
 * поэтому рядом объясните, почему его нельзя изменить.
 *
 * @summary Заблокированное поле (disabled)
 */
export const Disabled: Story = {
  args: { 'aria-label': 'Счёт списания', defaultValue: 'Основная карта •• 4521', disabled: true },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированное поле полупрозрачно и пропускается при переходе по Tab.
    const input = canvas.getByRole('textbox', { name: 'Счёт списания' })
    await expect(input).toHaveStyle({ opacity: '0.5' })

    await userEvent.tab()
    await expect(input).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
