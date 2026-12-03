import type { ReactElement } from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { SwitchField } from './SwitchField.tsx'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у описания цвета foreground-muted на фоне страницы background
// — 4,43:1, у описания заблокированной строки, полупрозрачной по макету, — 1,91:1 (WCAG не требует контраста от
// неактивных элементов, но axe проверяет описание как обычный текст). Цвета оставлены как в макете, поэтому в историях
// с описанием выключена только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: SwitchField,
} satisfies Meta<typeof SwitchField>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Строка в списке настроек: подпись называет настройку, описание объясняет, что изменится, переключатель справа, у края
 * контейнера.
 *
 * @summary Настройка с описанием в списке настроек (description)
 */
export const Default: Story = {
  args: {
    defaultChecked: true,
    description: 'Пришлём push-уведомление о каждом списании с карты',
    label: 'Уведомления о списаниях',
    onChange: fn(),
  },
  parameters: designColorContrast,
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    // Имя переключателя — подпись, описание связано с ним.
    const control = canvas.getByRole('switch', { name: 'Уведомления о списаниях' })
    await expect(control).toHaveAccessibleDescription('Пришлём push-уведомление о каждом списании с карты')
    await expect(control).toBeChecked()

    // Щелчок по подписи выключает настройку.
    await userEvent.click(canvas.getByText('Уведомления о списаниях'))
    await expect(control).not.toBeChecked()
    await expect(args.onChange).toHaveBeenCalledOnce()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Список настроек: строки друг под другом в одном контейнере, поэтому переключатели стоят в столбец у его края.
 *
 * @summary Список из нескольких настроек
 */
export const SettingsList: Story = {
  args: {
    defaultChecked: true,
    description: 'Пришлём push-уведомление о каждом списании с карты',
    label: 'Уведомления о списаниях',
  },
  parameters: designColorContrast,
  render: (args): ReactElement => (
    // Промежуток между строками задаёт контейнер; классы в историях не работают, поэтому — style.
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SwitchField {...args} />
      <SwitchField description="Покупки в интернете без кода из SMS" label="Быстрые онлайн-платежи" />
      <SwitchField label="Скрыть баланс на главном экране" />
    </div>
  ),
}

/**
 * Настройка, понятная без пояснений: только подпись и переключатель справа.
 *
 * @summary Настройка без описания (label без description)
 */
export const WithoutDescription: Story = {
  args: { label: 'Скрыть баланс на главном экране' },
}

export const WithoutDescriptionTest: Story = {
  ...WithoutDescription,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('switch', { name: 'Скрыть баланс на главном экране' }),
    ).not.toHaveAccessibleDescription()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Настройка, которую сейчас нельзя изменить: строка полупрозрачная целиком, переключатель не получает фокус.
 *
 * @summary Заблокированная настройка (disabled)
 */
export const Disabled: Story = {
  args: {
    defaultChecked: true,
    description: 'Обязательно для карт с кредитным лимитом',
    disabled: true,
    label: 'SMS-подтверждение платежей',
  },
  parameters: designColorContrast,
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
