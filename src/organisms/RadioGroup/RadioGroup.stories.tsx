import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Radio } from '~/molecules/Radio/index.ts'

import { RadioGroup } from './RadioGroup.tsx'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у описаний цвета foreground-muted на фоне страницы background
// — 4,43:1, у текста цвета danger (подписи и сообщение об ошибке) — 3,27:1. Цвета оставлены как в макете, поэтому в
// историях с описанием выключена только проверка контраста. Заблокированной группе (Disabled) это не нужно: текст
// внутри заблокированного fieldset axe не проверяет, как и WCAG, который не требует контраста от неактивных элементов.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: RadioGroup,
} satisfies Meta<typeof RadioGroup>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Обязательный выбор одного способа из списка: подпись группы называет, что выбирают, звёздочка — что без выбора форму
 * не отправить, описания радиокнопок объясняют разницу между способами. Радиокнопки стоят в столбец, потому что у них
 * описания.
 *
 * @summary Обязательный выбор из вариантов с описаниями в столбец (required, vertical)
 */
export const Default: Story = {
  args: {
    children: (
      <>
        <Radio
          description="Бесплатно, в течение 3 рабочих дней"
          label="Доставка курьером"
          name="cardDelivery"
          value="courier"
        />
        <Radio
          description="Через 1 день после заказа, в выбранном отделении"
          label="В отделении банка"
          name="cardDelivery"
          value="branch"
        />
        <Radio
          description="Сразу в приложении, без пластиковой карты"
          label="Только электронная карта"
          name="cardDelivery"
          value="virtual"
        />
      </>
    ),
    description: 'Карту выпустим сразу после оформления заявки',
    label: 'Как получить карту',
    required: true,
  },
  parameters: designColorContrast,
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Имя группы — подпись без звёздочки, описание связано с группой, обязательны группа и каждая радиокнопка.
    const group = canvas.getByRole('radiogroup', { name: 'Как получить карту' })
    await expect(group).toHaveAccessibleDescription('Карту выпустим сразу после оформления заявки')
    await expect(group).toBeRequired()
    for (const radio of canvas.getAllByRole('radio')) {
      await expect(radio).toBeRequired()
    }

    // Tab переводит фокус в группу, стрелка — на следующий вариант и сразу выбирает его.
    await userEvent.tab()
    await expect(canvas.getByRole('radio', { name: 'Доставка курьером' })).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    const branch = canvas.getByRole('radio', { name: 'В отделении банка' })
    await expect(branch).toHaveFocus()
    await expect(branch).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Форма не отправлена, потому что вариант не выбран: подпись группы и радиокнопки красные, сообщение под ними
 * объясняет, что сделать, а описание остаётся под подписью. Скринридер объявляет ошибочной группу.
 *
 * @summary Ошибка у всей группы (errorMessage)
 */
export const Invalid: Story = {
  args: {
    children: (
      <>
        <Radio label="3 месяца" name="depositTerm" value="3" />
        <Radio label="6 месяцев" name="depositTerm" value="6" />
        <Radio label="12 месяцев" name="depositTerm" value="12" />
      </>
    ),
    description: 'Чем дольше срок, тем выше ставка',
    errorMessage: 'Выберите срок вклада, чтобы рассчитать доход',
    label: 'Срок вклада',
    required: true,
  },
  parameters: designColorContrast,
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas, userEvent }) => {
    // Группа ошибочная, её описание — и описание, и сообщение об ошибке.
    const group = canvas.getByRole('radiogroup', { name: 'Срок вклада' })
    await expect(group).toBeInvalid()
    await expect(group).toHaveAccessibleDescription(
      'Чем дольше срок, тем выше ставка Выберите срок вклада, чтобы рассчитать доход',
    )

    // Радиокнопка ошибочной группы выбирается как обычная: ошибку снимает форма, когда передаёт пустой errorMessage.
    const sixMonths = canvas.getByRole('radio', { name: '6 месяцев' })
    await userEvent.click(sixMonths)
    await expect(sixMonths).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Два-три варианта с короткими подписями, например валюта перевода: радиокнопки стоят в строку и делят её ширину
 * поровну.
 *
 * @summary Короткие варианты в строку (horizontal)
 */
export const Horizontal: Story = {
  args: {
    children: (
      <>
        <Radio defaultChecked label="Сумы" name="transferCurrency" value="UZS" />
        <Radio label="Доллары США" name="transferCurrency" value="USD" />
        <Radio label="Евро" name="transferCurrency" value="EUR" />
      </>
    ),
    description: 'В этой валюте деньги придут получателю',
    label: 'Валюта перевода',
    orientation: 'horizontal',
  },
  parameters: designColorContrast,
}

export const HorizontalTest: Story = {
  ...Horizontal,
  play: async ({ canvas, userEvent }) => {
    // Tab переводит фокус на выбранный вариант, стрелка вправо выбирает следующий и снимает выбор с прежнего.
    const sums = canvas.getByRole('radio', { name: 'Сумы' })
    await userEvent.tab()
    await expect(sums).toHaveFocus()

    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('radio', { name: 'Доллары США' })).toBeChecked()
    await expect(sums).not.toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Выбор, который сейчас нельзя изменить: описание объясняет почему, вся группа полупрозрачная, радиокнопки не получают
 * фокус и сохраняют выбор.
 *
 * @summary Заблокированная группа с объяснением (disabled)
 */
export const Disabled: Story = {
  args: {
    children: (
      <>
        <Radio defaultChecked label="Стандартный" name="servicePlan" value="standard" />
        <Radio label="Премиальный" name="servicePlan" value="premium" />
      </>
    ),
    description: 'Тариф можно менять раз в месяц, следующая смена — с 1 декабря',
    disabled: true,
    label: 'Тариф обслуживания',
  },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Радиокнопки заблокированы от fieldset.
    const standard = canvas.getByRole('radio', { name: 'Стандартный' })
    await expect(standard).toBeDisabled()

    // Tab пропускает заблокированные радиокнопки, выбор остаётся.
    await userEvent.tab()
    await expect(standard).not.toHaveFocus()
    await expect(standard).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Группа, которую называет текст рядом, например заголовок шага формы: видимой подписи нет, имя для скринридера задаёт
 * `aria-label`.
 *
 * @summary Группа без видимой подписи (aria-label)
 */
export const WithoutLabel: Story = {
  args: {
    'aria-label': 'Периодичность автоплатежа',
    children: (
      <>
        <Radio label="Каждую неделю" name="autopayPeriod" value="week" />
        <Radio label="Каждый месяц" name="autopayPeriod" value="month" />
        <Radio label="Каждый квартал" name="autopayPeriod" value="quarter" />
      </>
    ),
  },
}

export const WithoutLabelTest: Story = {
  ...WithoutLabel,
  play: async ({ canvas, userEvent }) => {
    // Имя группы берётся из aria-label; щелчок по подписи радиокнопки выбирает её.
    await expect(canvas.getByRole('radiogroup', { name: 'Периодичность автоплатежа' })).toBeInTheDocument()

    await userEvent.click(canvas.getByText('Каждый месяц'))
    await expect(canvas.getByRole('radio', { name: 'Каждый месяц' })).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
