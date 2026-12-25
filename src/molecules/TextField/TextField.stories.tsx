import type { ReactElement } from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { InputGroup, InputGroupInput, InputGroupSuffix } from '~/molecules/InputGroup/index.ts'

import { TextField } from './TextField.tsx'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у подсказки цвета foreground-muted на фоне страницы
// background — 4,43:1, у текста цвета danger (подпись и сообщение об ошибке) — 3,27:1, у подсказки заблокированного
// поля, полупрозрачной по макету, — 1,91:1 (WCAG не требует контраста от неактивных элементов, но axe проверяет
// подсказку как обычный текст). Цвета оставлены как в макете, поэтому в историях с подсказкой на фоне страницы, с
// ошибкой и с заблокированным полем выключена только проверка контраста. На подложке surface (Secondary) подсказка
// проходит проверку (4,83:1), а плейсхолдер axe не проверяет.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: TextField,
} satisfies Meta<typeof TextField>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Обязательное поле с подсказкой о формате. Подпись, звёздочка и подсказка связаны с полем: скринридер читает имя,
 * обязательность и подсказку.
 *
 * @summary Обязательное поле с подсказкой (description, required)
 */
export const Default: Story = {
  args: {
    autoComplete: 'cc-number',
    description: '16 цифр с лицевой стороны карты',
    inputMode: 'numeric',
    label: 'Номер карты',
    placeholder: '0000 0000 0000 0000',
    required: true,
  },
  parameters: designColorContrast,
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Имя поля — подпись без звёздочки, описание — подсказка, обязательность — атрибут required.
    const input = canvas.getByRole('textbox', { name: 'Номер карты' })
    await expect(input).toHaveAccessibleDescription('16 цифр с лицевой стороны карты')
    await expect(input).toBeRequired()

    // Поле получает фокус по Tab и принимает ввод.
    await userEvent.tab()
    await expect(input).toHaveFocus()

    await userEvent.keyboard('8600123456789012')
    await expect(input).toHaveValue('8600123456789012')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Длинное слово без пробелов переносится: в узком контейнере оно выходило бы за поле и растягивало страницу.
export const DefaultLongWordTest: Story = {
  ...Default,
  args: {
    description: 'Например, 20208000900123456001',
    label: 'Внешнеэкономический контракт',
  },
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 120 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox').parentElement!
    await expect(field.scrollWidth).toBe(field.clientWidth)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Необязательное заполненное поле без подсказки: подписи достаточно, чтобы понять, что вводить.
 *
 * @summary Заполненное необязательное поле без подсказки (defaultValue)
 */
export const WithoutDescription: Story = {
  args: { defaultValue: 'Аренда квартиры за ноябрь', label: 'Комментарий к платежу' },
}

export const WithoutDescriptionTest: Story = {
  ...WithoutDescription,
  play: async ({ canvas, userEvent }) => {
    // Щелчок по подписи переводит фокус в поле.
    await userEvent.click(canvas.getByText('Комментарий к платежу'))
    await expect(canvas.getByRole('textbox', { name: 'Комментарий к платежу' })).toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Значение не прошло проверку: сообщение заменяет подсказку и объясняет, как исправить ошибку.
 *
 * @summary Ошибка с объяснением, как её исправить (errorMessage)
 */
export const Invalid: Story = {
  args: {
    defaultValue: '8600 1234 5678',
    description: '16 цифр с лицевой стороны карты',
    errorMessage: 'Номер карты состоит из 16 цифр',
    label: 'Номер карты',
    required: true,
  },
  parameters: designColorContrast,
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas }) => {
    // Поле ошибочное, описание — сообщение об ошибке, подсказка скрыта, подпись и рамка — цвета ошибки (как сообщение).
    const input = canvas.getByRole('textbox', { name: 'Номер карты' })
    const { color } = getComputedStyle(canvas.getByText(/^Номер карты состоит/))
    await expect(input).toBeInvalid()
    await expect(getComputedStyle(canvas.getByText('Номер карты')).color).toBe(color)
    await expect(getComputedStyle(input).borderTopColor).toBe(color)
    await expect(input).toHaveAccessibleDescription('Номер карты состоит из 16 цифр')
    await expect(canvas.queryByText('16 цифр с лицевой стороны карты')).not.toBeInTheDocument()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле, которое нельзя изменить, например счёт списания при повторе платежа. Подсказка объясняет почему:
 * заблокированное поле не получает фокус.
 *
 * @summary Заблокированное поле с объяснением (disabled)
 */
export const Disabled: Story = {
  args: {
    defaultValue: 'Основная карта •• 4521',
    description: 'Счёт списания совпадает с исходным платежом',
    disabled: true,
    label: 'Счёт списания',
  },
  parameters: designColorContrast,
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированное поле пропускается при переходе по Tab.
    await userEvent.tab()
    await expect(canvas.getByRole('textbox', { name: 'Счёт списания' })).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле в карточке, модальном окне или панели: заливка вместо тени выделяет поле на приподнятой поверхности.
 *
 * @summary Поле в карточке или модальном окне (secondary)
 */
export const Secondary: Story = {
  args: {
    description: 'Получатель увидит его в уведомлении о переводе',
    label: 'Комментарий к переводу',
    placeholder: 'Например, за ужин',
    variant: 'secondary',
  },
  parameters: { surface: true },
}

/**
 * Сумма перевода с валютой после неё: `InputGroup` в `children` вместо `Input`. Подпись, подсказку и обязательность
 * `TextField` связывает с полем группы так же, как с `Input`, и передаёт ему свои атрибуты поля. Валюта названа и в
 * подписи: суффикс скринридер с полем не связывает.
 *
 * @summary Поле с единицей измерения, подписью и подсказкой (InputGroup в children)
 */
export const WithInputGroup: Story = {
  args: {
    children: (
      <InputGroup>
        <InputGroupInput />
        <InputGroupSuffix>сум</InputGroupSuffix>
      </InputGroup>
    ),
    description: 'Без комиссии на карты Humo и Uzcard',
    inputMode: 'decimal',
    label: 'Сумма перевода, сум',
    placeholder: '0',
    required: true,
  },
  parameters: designColorContrast,
}

export const WithInputGroupTest: Story = {
  ...WithInputGroup,
  play: async ({ canvas, userEvent }) => {
    // Подпись, подсказка и обязательность связаны с полем группы.
    const input = canvas.getByRole('textbox', { name: 'Сумма перевода, сум' })
    await expect(input).toHaveAccessibleDescription('Без комиссии на карты Humo и Uzcard')
    await expect(input).toBeRequired()

    // Суффикс не входит в значение: в поле только введённое число.
    await userEvent.type(input, '150000')
    await expect(input).toHaveValue('150000')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Ошибка TextField доходит до поля группы: в браузере проверяются связи и доступность красной группы.
export const WithInputGroupErrorTest: Story = {
  ...WithInputGroup,
  args: { ...WithInputGroup.args, errorMessage: 'Сумма больше остатка на карте' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Сумма перевода, сум' })
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription('Сумма больше остатка на карте')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Свой aria-invalid поля группы (ошибку объясняет текст вне поля) TextField не видит, но подпись краснеет вместе с
// рамкой группы, как при aria-invalid у самого TextField: цвет подписи задаёт состояние поля, а не пропсы.
export const WithInputGroupInvalidTest: Story = {
  ...WithInputGroup,
  args: {
    ...WithInputGroup.args,
    children: (
      <InputGroup>
        <InputGroupInput aria-invalid />
        <InputGroupSuffix>сум</InputGroupSuffix>
      </InputGroup>
    ),
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Сумма перевода, сум' })
    const group = input.parentElement
    await expect(input).toBeInvalid()
    await expect(getComputedStyle(canvas.getByText('Сумма перевода, сум')).color).toBe(
      group ? getComputedStyle(group).borderTopColor : '',
    )
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
