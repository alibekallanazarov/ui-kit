import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Heading } from './Heading.tsx'

const meta = {
  component: Heading,
} satisfies Meta<typeof Heading>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Главный заголовок экрана: он единственный и стоит первым, поэтому это `h1`. Основной текст под ним — `Text` (Body
 * base).
 *
 * @summary Заголовок экрана (Heading 1, h1)
 */
export const ScreenTitle: Story = {
  args: { children: 'Платежи и переводы', size: 1 },
}

/**
 * Заголовок основного раздела: делит экран на крупные части, по которым пользователь находит нужное.
 *
 * @summary Заголовок раздела экрана (Heading 2, h2)
 */
export const Section: Story = {
  args: { children: 'История операций', size: 2 },
}

/**
 * Заголовок подраздела: делит длинный раздел на части, чтобы его было удобно просматривать.
 *
 * @summary Заголовок подраздела (Heading 3, h3)
 */
export const Subsection: Story = {
  args: { children: 'Операции за ноябрь', size: 3 },
}

/**
 * Заголовок отдельного блока контента, например виджета на главном экране. Уровень заголовка не обязан совпадать с
 * размером: блок сразу под разделом получает `h3`, хотя размер заголовка — 4. Уровни заголовков идут по порядку, без
 * пропусков.
 *
 * @summary Заголовок блока с уровнем по структуре страницы (Heading 4, h3)
 */
export const BlockTitle: Story = {
  args: { as: 'h3', children: 'Автоплатежи', size: 4 },
}

export const BlockTitleTest: Story = {
  ...BlockTitle,
  play: async ({ canvas }) => {
    // Тег задаёт as, а не size.
    await expect(canvas.getByRole('heading', { level: 3, name: 'Автоплатежи' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Заголовок внутри плотного блока: панели, списка, формы.
 *
 * @summary Заголовок панели, списка или формы (Heading 5, h5)
 */
export const PanelTitle: Story = {
  args: { children: 'Реквизиты получателя', size: 5 },
}

/**
 * Самый мелкий заголовок: группа пунктов внутри плотного блока, например строк в панели профиля.
 *
 * @summary Заголовок группы пунктов в плотном блоке (Heading 6, h6)
 */
export const GroupTitle: Story = {
  args: { children: 'Контактные данные', size: 6 },
}
