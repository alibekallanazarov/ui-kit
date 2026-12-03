import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Checkbox } from '~/molecules/Checkbox/index.ts'

import { CheckboxGroup } from './CheckboxGroup.tsx'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у описаний цвета foreground-muted на фоне страницы background
// — 4,43:1, у текста цвета danger (подписи и сообщение об ошибке) — 3,27:1. Цвета оставлены как в макете, поэтому в
// историях с описанием выключена только проверка контраста. Заблокированной группе (Disabled) это не нужно: текст
// внутри заблокированного fieldset axe не проверяет, как и WCAG, который не требует контраста от неактивных элементов.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: CheckboxGroup,
} satisfies Meta<typeof CheckboxGroup>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Несколько независимых способов из одного списка: подпись группы называет, что выбирают, описания флажков объясняют
 * разницу между способами. Флажки стоят в столбец, потому что у них описания.
 *
 * @summary Список вариантов с описаниями в столбец (vertical)
 */
export const Default: Story = {
  args: {
    children: (
      <>
        <Checkbox
          defaultChecked
          description="Сразу после зачисления, на номер, привязанный к карте"
          label="SMS"
          name="incomingTransferNotifications"
          value="sms"
        />
        <Checkbox
          description="В приложении банка, бесплатно"
          label="Push-уведомления"
          name="incomingTransferNotifications"
          value="push"
        />
        <Checkbox
          description="Сводка за день, раз в сутки в 21:00"
          label="Электронная почта"
          name="incomingTransferNotifications"
          value="email"
        />
      </>
    ),
    description: 'Как сообщать о зачислении денег на карту',
    label: 'Уведомления о входящих переводах',
  },
  parameters: designColorContrast,
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Имя группы — подпись, описание связано с группой.
    const group = canvas.getByRole('group', { name: 'Уведомления о входящих переводах' })
    await expect(group).toHaveAccessibleDescription('Как сообщать о зачислении денег на карту')

    // Флажки переключаются независимо друг от друга.
    const push = canvas.getByRole('checkbox', { name: 'Push-уведомления' })
    await userEvent.click(push)
    await expect(push).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'SMS' })).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Форма не отправлена, потому что не выбран ни один вариант: подпись группы и флажки красные, сообщение под флажками
 * объясняет, что сделать, а описание остаётся под подписью.
 *
 * @summary Ошибка у всей группы (errorMessage)
 */
export const Invalid: Story = {
  args: {
    children: (
      <>
        <Checkbox label="SMS" name="receiptChannels" value="sms" />
        <Checkbox label="Электронная почта" name="receiptChannels" value="email" />
        <Checkbox label="Чат в приложении" name="receiptChannels" value="chat" />
      </>
    ),
    description: 'Чеки об оплате коммунальных услуг',
    errorMessage: 'Выберите хотя бы один способ, чтобы получать чеки',
    label: 'Куда присылать чеки',
  },
  parameters: designColorContrast,
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas, userEvent }) => {
    // Описание группы — и описание, и сообщение об ошибке; каждый флажок ошибочный.
    await expect(canvas.getByRole('group', { name: 'Куда присылать чеки' })).toHaveAccessibleDescription(
      'Чеки об оплате коммунальных услуг Выберите хотя бы один способ, чтобы получать чеки',
    )
    for (const checkbox of canvas.getAllByRole('checkbox')) {
      await expect(checkbox).toBeInvalid()
    }

    // Ошибочный флажок переключается как обычный: ошибку снимает форма, когда передаёт пустой errorMessage.
    const sms = canvas.getByRole('checkbox', { name: 'SMS' })
    await userEvent.click(sms)
    await expect(sms).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Два-три варианта с короткими подписями, например фильтр выписки: флажки стоят в строку и делят её ширину поровну.
 *
 * @summary Короткие варианты в строку (horizontal)
 */
export const Horizontal: Story = {
  args: {
    children: (
      <>
        <Checkbox defaultChecked label="Пополнения" name="operationTypes" value="topUps" />
        <Checkbox defaultChecked label="Списания" name="operationTypes" value="debits" />
        <Checkbox label="Переводы" name="operationTypes" value="transfers" />
      </>
    ),
    description: 'Какие операции показать в выписке',
    label: 'Типы операций',
    orientation: 'horizontal',
  },
  parameters: designColorContrast,
}

export const HorizontalTest: Story = {
  ...Horizontal,
  play: async ({ canvas, userEvent }) => {
    // Флажки в строке проходятся по Tab слева направо.
    await userEvent.tab()
    await expect(canvas.getByRole('checkbox', { name: 'Пополнения' })).toHaveFocus()

    await userEvent.tab()
    await expect(canvas.getByRole('checkbox', { name: 'Списания' })).toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Варианты, которые сейчас нельзя изменить: описание объясняет почему, вся группа полупрозрачная, флажки не получают
 * фокус и сохраняют отметки.
 *
 * @summary Заблокированная группа с объяснением (disabled)
 */
export const Disabled: Story = {
  args: {
    children: (
      <>
        <Checkbox defaultChecked label="Покупки в интернете" name="cardOperations" value="online" />
        <Checkbox label="Снятие наличных за рубежом" name="cardOperations" value="foreignCash" />
      </>
    ),
    description: 'Изменить можно после подтверждения личности в отделении банка',
    disabled: true,
    label: 'Операции по карте',
  },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Флажки заблокированы от fieldset.
    const online = canvas.getByRole('checkbox', { name: 'Покупки в интернете' })
    await expect(online).toBeDisabled()

    // Tab пропускает заблокированные флажки, отметка остаётся.
    await userEvent.tab()
    await expect(online).not.toHaveFocus()
    await expect(online).toBeChecked()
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
    'aria-label': 'Счета для автоплатежа',
    children: (
      <>
        <Checkbox label="Электроэнергия" name="autopayBills" value="electricity" />
        <Checkbox label="Газ" name="autopayBills" value="gas" />
        <Checkbox label="Интернет" name="autopayBills" value="internet" />
      </>
    ),
  },
}

export const WithoutLabelTest: Story = {
  ...WithoutLabel,
  play: async ({ canvas, userEvent }) => {
    // Имя группы берётся из aria-label; щелчок по подписи флажка отмечает его.
    await expect(canvas.getByRole('group', { name: 'Счета для автоплатежа' })).toBeInTheDocument()

    await userEvent.click(canvas.getByText('Газ'))
    await expect(canvas.getByRole('checkbox', { name: 'Газ' })).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
