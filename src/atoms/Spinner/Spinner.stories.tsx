import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Chip } from '~/atoms/Chip/index.ts'

import { Spinner } from './Spinner.tsx'

const meta = {
  component: Spinner,
} satisfies Meta<typeof Spinner>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Загрузка содержимого на его месте, например списка операций. Цвет по умолчанию; имя для скринридеров уточняет, что
 * загружается.
 *
 * @summary Загрузка содержимого на его месте (accent)
 */
export const Default: Story = {
  args: { 'aria-label': 'Загрузка истории операций' },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas }) => {
    // Скринридер узнаёт спиннер по роли status и имени.
    await expect(canvas.getByRole('status', { name: 'Загрузка истории операций' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Загрузка внутри компонента с цветом текста: спиннер берёт цвет текста вокруг, а размер ему задаёт компонент, как
 * иконке. Здесь — метка статуса, которая обрабатывается; о загрузке говорит её текст, поэтому спиннер скрыт от
 * скринридеров. Для загрузки по кнопке задайте `pending` у `Button`.
 *
 * @summary Спиннер цвета текста внутри метки (current)
 */
export const Current: Story = {
  args: { 'aria-hidden': true, color: 'current' },
  render: (args) => (
    <Chip color="accent" variant="soft">
      <Spinner {...args} />
      Обрабатывается
    </Chip>
  ),
}

/**
 * Загрузка, которая завершает успешное действие, например зачисление перевода после подтверждения.
 *
 * @summary Загрузка после успешного действия (success)
 */
export const Success: Story = {
  args: { 'aria-label': 'Зачисление перевода', color: 'success' },
}

/**
 * Загрузка, на время которой пользователю стоит быть внимательнее, например проверка операции банком.
 *
 * @summary Загрузка, требующая внимания (warning)
 */
export const Warning: Story = {
  args: { 'aria-label': 'Проверка операции банком', color: 'warning' },
}

/**
 * Загрузка разрушительного действия, например отмены платежа.
 *
 * @summary Загрузка разрушительного действия (danger)
 */
export const Danger: Story = {
  args: { 'aria-label': 'Отмена платежа', color: 'danger' },
}
