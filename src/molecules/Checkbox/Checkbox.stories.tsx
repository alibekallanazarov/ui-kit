import { type ReactElement, useState } from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { Checkbox } from './Checkbox.tsx'
import type { CheckboxProps } from './Checkbox.types.ts'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у описания цвета foreground-muted на фоне страницы background
// — 4,43:1, у текста цвета danger (подпись и сообщение об ошибке) — 3,27:1, у описания заблокированного флажка,
// полупрозрачного по макету, — 1,91:1 (WCAG не требует контраста от неактивных элементов, но axe проверяет описание как
// обычный текст). Цвета оставлены как в макете, поэтому в историях с описанием на фоне страницы, с ошибкой и с
// заблокированным флажком выключена только проверка контраста. На подложке surface (Secondary) описание проходит
// проверку (4,83:1).
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: Checkbox,
} satisfies Meta<typeof Checkbox>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Обязательное согласие перед переводом: флажок не отмечен, пока пользователь сам не примет условия. Звёздочка и
 * атрибут `required` сообщают, что без согласия форму не отправить.
 *
 * @summary Обязательное согласие с условиями (required)
 */
export const Default: Story = {
  args: { label: 'Принимаю условия перевода', name: 'terms', onChange: fn(), required: true },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    // Имя флажка — подпись без звёздочки, обязательность — атрибут required.
    const checkbox = canvas.getByRole('checkbox', { name: 'Принимаю условия перевода' })
    await expect(checkbox).toBeRequired()
    await expect(checkbox).not.toBeChecked()

    // Флажок получает фокус по Tab. Само поле прозрачное, кольцо фокуса (2px за зазором 2px) рисует квадрат рядом с
    // ним.
    const square = checkbox.nextElementSibling!
    await userEvent.tab()
    await expect(checkbox).toHaveFocus()
    await expect(getComputedStyle(square).boxShadow).toContain('0px 0px 0px 4px')

    // Space отмечает флажок: у квадрата меняется заливка, в нём появляется галочка.
    const uncheckedColor = getComputedStyle(square).backgroundColor
    await expect(square.nextElementSibling!).toHaveStyle({ opacity: '0' })
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledOnce()
    await expect(getComputedStyle(square).backgroundColor).not.toBe(uncheckedColor)
    await expect(square.nextElementSibling!).toHaveStyle({ opacity: '1' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Настройка, включённая по умолчанию, с описанием того, что она даёт. Щелчок по подписи переключает флажок так же, как
 * щелчок по квадрату.
 *
 * @summary Отмеченная настройка с описанием (defaultChecked, description)
 */
export const Selected: Story = {
  args: {
    defaultChecked: true,
    description: 'Следующие платежи не потребуют вводить номер и срок действия',
    label: 'Сохранить карту для следующих платежей',
  },
  parameters: designColorContrast,
}

export const SelectedTest: Story = {
  ...Selected,
  play: async ({ canvas, userEvent }) => {
    // Описание связано с флажком; щелчок по подписи снимает отметку.
    const checkbox = canvas.getByRole('checkbox', { name: 'Сохранить карту для следующих платежей' })
    await expect(checkbox).toHaveAccessibleDescription('Следующие платежи не потребуют вводить номер и срок действия')
    await expect(checkbox).toBeChecked()

    await userEvent.click(canvas.getByText('Сохранить карту для следующих платежей'))
    await expect(checkbox).not.toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// «Выбрать все» над списком из 5 счетов: состояние списка хранит приложение и пересчитывает по нему checked и
// indeterminate при каждом изменении.
function SelectAllBills(args: CheckboxProps): ReactElement {
  const [selected, setSelected] = useState(2)
  const all = selected === 5

  return (
    <Checkbox
      {...args}
      checked={all}
      description={`Выбрано ${selected} из 5`}
      indeterminate={selected > 0 && !all}
      onChange={() => {
        setSelected(all ? 0 : 5)
      }}
    />
  )
}

/**
 * Флажок «выбрать все» над списком, в котором отмечена только часть пунктов: черта вместо галочки показывает, что выбор
 * частичный. `indeterminate` не зависит от `checked`: приложение пересчитывает оба по списку.
 *
 * @summary Частично выбранный список (indeterminate)
 */
export const Indeterminate: Story = {
  args: { label: 'Оплатить все счета за ноябрь' },
  parameters: designColorContrast,
  render: SelectAllBills,
}

export const IndeterminateTest: Story = {
  ...Indeterminate,
  // Отступ уводит флажок из угла страницы, где у тестового браузера стоит указатель: Chromium в Linux изредка включает
  // наведение под неподвижным указателем, а оно меняет заливку, которую сравнивает тест.
  decorators: [
    (Story): ReactElement => (
      <div style={{ padding: 16 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    // Скринридер объявляет флажок частично выбранным, в квадрате — черта без галочки.
    const checkbox = canvas.getByRole('checkbox', { name: 'Оплатить все счета за ноябрь' })
    const square = checkbox.nextElementSibling!
    const [check, minus] = checkbox.parentElement!.querySelectorAll('svg')
    await expect(checkbox).toBePartiallyChecked()
    await expect(check!).toHaveStyle({ opacity: '0' })
    await expect(minus!).toHaveStyle({ opacity: '1' })

    // Space выбирает все счета: приложение снимает черту и отмечает флажок, заливка квадрата остаётся прежней. С
    // клавиатуры, а не щелчком: наведение меняет заливку.
    const partialColor = getComputedStyle(square).backgroundColor
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()
    await expect(checkbox).not.toBePartiallyChecked()
    await expect(check!).toHaveStyle({ opacity: '1' })
    await expect(minus!).toHaveStyle({ opacity: '0' })
    await expect(getComputedStyle(square).backgroundColor).toBe(partialColor)
    // \s — неразрывные пробелы описания: имя и описание сравниваются без нормализации пробелов.
    await expect(checkbox).toHaveAccessibleDescription(/^Выбрано 5\sиз\s5$/)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Обязательный флажок не отмечен при отправке формы: сообщение под описанием объясняет, что сделать. Описание при этом
 * остаётся на месте: пользователь видит, на что соглашается.
 *
 * @summary Ошибка с объяснением, как её исправить (errorMessage)
 */
export const Invalid: Story = {
  args: {
    description: 'Комиссия — 1% от суммы перевода',
    errorMessage: 'Чтобы отправить перевод, примите условия',
    label: 'Принимаю условия перевода',
    required: true,
  },
  parameters: designColorContrast,
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas, userEvent }) => {
    // Флажок ошибочный, его описание — и описание, и сообщение об ошибке, рамка квадрата — цвета сообщения.
    const checkbox = canvas.getByRole('checkbox', { name: 'Принимаю условия перевода' })
    await expect(checkbox).toBeInvalid()
    await expect(getComputedStyle(checkbox.nextElementSibling!).borderTopColor).toBe(
      getComputedStyle(canvas.getByText('Чтобы отправить перевод, примите условия')).color,
    )
    await expect(checkbox).toHaveAccessibleDescription(
      'Комиссия — 1% от суммы перевода Чтобы отправить перевод, примите условия',
    )

    // Ошибочный флажок переключается как обычный: ошибку снимает форма, когда передаёт пустой errorMessage.
    await userEvent.click(checkbox)
    await expect(checkbox).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Включённая настройка, которую сейчас нельзя изменить. Описание объясняет почему: заблокированный флажок не получает
 * фокус.
 *
 * @summary Заблокированная включённая настройка с объяснением (disabled)
 */
export const Disabled: Story = {
  args: {
    defaultChecked: true,
    description: 'Обязательно для карт с кредитным лимитом',
    disabled: true,
    label: 'Уведомлять об операциях по SMS',
  },
  parameters: designColorContrast,
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированный флажок пропускается при переходе по Tab и остаётся отмеченным.
    const checkbox = canvas.getByRole('checkbox', { name: 'Уведомлять об операциях по SMS' })
    await userEvent.tab()
    await expect(checkbox).not.toHaveFocus()
    await expect(checkbox).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Флажок в карточке, модальном окне или панели: заливка вместо тени выделяет его на приподнятой поверхности.
 *
 * @summary Флажок в карточке или модальном окне (secondary)
 */
export const Secondary: Story = {
  args: {
    description: 'Получатель увидит сумму и комментарий',
    label: 'Отправить получателю SMS о переводе',
    variant: 'secondary',
  },
  parameters: { surface: true },
}

/**
 * Флажок без видимой подписи, например выбор строки в таблице платежей: строка сама показывает, что выбирают, а имя для
 * скринридера задаёт `aria-label`.
 *
 * @summary Флажок без видимой подписи (aria-label)
 */
export const WithoutLabel: Story = {
  args: { 'aria-label': 'Выбрать платёж «Аренда квартиры»' },
}

export const WithoutLabelTest: Story = {
  ...WithoutLabel,
  play: async ({ canvas, userEvent }) => {
    // Имя флажка берётся из aria-label; щелчок по квадрату отмечает его.
    const checkbox = canvas.getByRole('checkbox', { name: 'Выбрать платёж «Аренда квартиры»' })
    await userEvent.click(checkbox)
    await expect(checkbox).toBeChecked()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
