import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Text } from '~/atoms/Text/index.ts'

import { Link } from './Link.tsx'

const meta = {
  component: Link,
} satisfies Meta<typeof Link>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Переход к подробностям в мелком тексте или подвале карточки. Размер по умолчанию (`sm`, стиль Link sm).
 *
 * @summary Ссылка в мелком тексте или подвале (sm)
 */
export const Default: Story = {
  args: { children: 'Тарифы на переводы', href: '#tariffs' },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Ссылка доступна с клавиатуры: фокус по Tab с кольцом (2px за зазором 2px).
    const link = canvas.getByRole('link', { name: 'Тарифы на переводы' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link).boxShadow).toContain('0px 0px 0px 4px')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Ссылка внутри абзаца основного текста: размер `base` (стиль Link base) совпадает с текстом, а подчёркивание отличает
 * ссылку от него.
 *
 * @summary Ссылка в абзаце основного текста (base)
 */
export const InText: Story = {
  args: { children: 'условиях вклада', href: '#deposit-terms', size: 'base' },
  render: (args) => (
    <Text>
      Проценты начисляются ежемесячно. Подробнее — в <Link {...args} />.
    </Text>
  ),
}

/**
 * Ссылка на другой сайт: открывается в новой вкладке, стрелка ↗ после текста предупреждает об этом, а скринридер
 * дочитывает «(откроется в новой вкладке)».
 *
 * @summary Ссылка на другой сайт в новой вкладке (external)
 */
export const External: Story = {
  args: { children: 'Курсы валют Центрального банка', external: true, href: 'https://cbu.uz/ru/arkhiv-kursov-valyut/' },
}

export const ExternalTest: Story = {
  ...External,
  play: async ({ canvas }) => {
    // Новая вкладка без доступа к открывшей её странице; скринридер слышит о новой вкладке.
    const link = canvas.getByRole('link', { name: 'Курсы валют Центрального банка (откроется в новой вкладке)' })
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Переход, который пока недоступен, например выписка до закрытия периода. Ссылка не получает фокус и не ведёт никуда,
 * поэтому рядом объясните, почему она недоступна.
 *
 * @summary Недоступная ссылка (disabled)
 */
export const Disabled: Story = {
  args: { children: 'Выписка за ноябрь', disabled: true, href: '#statement' },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Скринридер называет ссылку недоступной, Tab её пропускает.
    const link = canvas.getByRole('link', { name: 'Выписка за ноябрь' })
    await expect(link).toHaveAttribute('aria-disabled', 'true')
    await expect(link).not.toHaveAttribute('href')

    await userEvent.tab()
    await expect(link).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
