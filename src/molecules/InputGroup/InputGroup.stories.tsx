import { type ReactElement, useState } from 'react'

import { CreditCard, Eye, EyeSlash } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Button } from '~/atoms/Button/index.ts'
import { Spinner } from '~/atoms/Spinner/index.ts'

import { InputGroup, InputGroupInput, InputGroupPrefix, InputGroupSuffix } from './InputGroup.tsx'
import type { InputGroupProps } from './InputGroup.types.ts'

// Иконки для историй — Gravity UI: префикс и суффикс задают иконке размер 16px, цвет — currentColor, то есть цвет
// аффикса. aria-hidden: иконка в аффиксе декоративна, поле называет aria-label, кнопку — свой aria-label.

// Поле пароля с кнопкой показа: состояние кнопки (aria-pressed), тип поля и иконка меняются вместе. Иконка показывает
// состояние для зрячих (перечёркнутый глаз — пароль виден, нажатие скроет его), имя кнопки постоянное, а нажата ли она,
// скринридер узнаёт из aria-pressed.
function PasswordInputGroup(props: InputGroupProps): ReactElement {
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup {...props}>
      <InputGroupInput aria-label="Пароль" autoComplete="current-password" type={visible ? 'text' : 'password'} />
      <InputGroupSuffix>
        <Button
          aria-label="Показать пароль"
          aria-pressed={visible}
          iconOnly
          onClick={() => setVisible(!visible)}
          size="sm"
          variant="ghost"
        >
          {visible ? <EyeSlash aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      </InputGroupSuffix>
    </InputGroup>
  )
}

// Контраст приглушённого аффикса (цвет field-placeholder) по макету ниже 4,5:1, которых требует WCAG AA: на фоне
// default варианта secondary — 4,05:1, у заблокированной группы, полупрозрачной по макету, — 2:1 (WCAG не требует
// контраста от неактивных элементов, но axe проверяет аффикс как обычный текст). Цвета оставлены как в макете, поэтому
// в историях с ними выключена только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: InputGroup,
  // Ширину группы задаёт контейнер; в историях — ширина группы в макете (280px), иначе она растянулась бы на всё
  // превью. Классы в историях не работают (.storybook/preview.css), поэтому — style.
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 280 }}>
        <Story />
      </div>
    ),
  ],
  subcomponents: { InputGroupInput, InputGroupPrefix, InputGroupSuffix },
} satisfies Meta<typeof InputGroup>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Сумма перевода с валютой после неё: единица измерения в суффиксе не мешает вводу и не попадает в значение поля.
 * Валюта названа и в имени поля: суффикс скринридер с полем не связывает.
 *
 * @summary Поле с единицей измерения после значения (InputGroupSuffix)
 */
export const Default: Story = {
  args: {
    children: (
      <>
        <InputGroupInput aria-label="Сумма перевода, сум" inputMode="decimal" placeholder="0" />
        <InputGroupSuffix>сум</InputGroupSuffix>
      </>
    ),
  },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Кольцо фокуса 2px обводит группу целиком, а не поле внутри неё.
    const input = canvas.getByRole('textbox', { name: 'Сумма перевода, сум' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input.parentElement!).boxShadow).toContain('0px 0px 0px 2px')

    // Суффикс не входит в значение: в поле только введённое число.
    await userEvent.type(input, '150000')
    await expect(input).toHaveValue('150000')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Номер карты с иконкой перед ним: иконка подсказывает, что вводить, а не называет поле.
 *
 * @summary Поле с иконкой перед значением (svg в InputGroupPrefix)
 */
export const WithIcon: Story = {
  args: {
    children: (
      <>
        <InputGroupPrefix>
          <CreditCard aria-hidden="true" />
        </InputGroupPrefix>
        <InputGroupInput aria-label="Номер карты получателя" inputMode="numeric" />
      </>
    ),
  },
}

/**
 * Номер телефона с кодом страны: код — часть значения, поэтому он цвета текста поля, а не приглушённый.
 *
 * @summary Значимый текст перед полем (InputGroupPrefix color active)
 */
export const ActivePrefix: Story = {
  args: {
    children: (
      <>
        <InputGroupPrefix color="active">+998</InputGroupPrefix>
        <InputGroupInput aria-label="Номер телефона получателя" type="tel" />
      </>
    ),
  },
}

/**
 * Сумма в валюте с кодом валюты, отделённым линией: аффикс читается как отдельное значение, а не как продолжение текста
 * поля.
 *
 * @summary Аффикс, отделённый от поля линией (separated)
 */
export const Separated: Story = {
  args: {
    children: (
      <>
        <InputGroupInput aria-label="Сумма покупки валюты, USD" inputMode="decimal" placeholder="0" />
        <InputGroupSuffix>USD</InputGroupSuffix>
      </>
    ),
    separated: true,
  },
}

/**
 * Пароль с кнопкой показа в суффиксе: кнопка — обычная `Button`, она получает фокус отдельно от поля, меняет его тип и
 * свою иконку.
 *
 * @summary Поле пароля с кнопкой показа (Button в InputGroupSuffix)
 */
export const WithButton: Story = {
  render: (args) => <PasswordInputGroup {...args} />,
}

export const WithButtonTest: Story = {
  ...WithButton,
  play: async ({ canvas, userEvent }) => {
    // Пароль скрыт, пока кнопка не нажата.
    const input = canvas.getByLabelText('Пароль')
    const button = canvas.getByRole('button', { name: 'Показать пароль' })
    await expect(input).toHaveAttribute('type', 'password')

    // Нажатие кнопки показывает пароль: поле становится текстовым, кнопка — нажатой.
    await userEvent.click(button)
    await expect(input).toHaveAttribute('type', 'text')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Номер карты, который проверяется после ввода: спиннер в суффиксе показывает, что проверка идёт, и не мешает
 * продолжать ввод.
 *
 * @summary Поле во время проверки значения (Spinner в InputGroupSuffix)
 */
export const Checking: Story = {
  args: {
    children: (
      <>
        <InputGroupInput aria-label="Номер карты получателя" defaultValue="8600 1234 5678 9012" inputMode="numeric" />
        <InputGroupSuffix>
          <Spinner aria-label="Проверяем карту" />
        </InputGroupSuffix>
      </>
    ),
  },
}

/**
 * Поле на приподнятой поверхности — в карточке, модальном окне или панели: серый фон без тени отделяет его от
 * поверхности.
 *
 * @summary Группа на приподнятой поверхности (secondary)
 */
export const Secondary: Story = {
  args: {
    children: (
      <>
        <InputGroupInput aria-label="Сумма пополнения, сум" inputMode="decimal" placeholder="0" />
        <InputGroupSuffix>сум</InputGroupSuffix>
      </>
    ),
    variant: 'secondary',
  },
  parameters: { ...designColorContrast, surface: true },
}

/**
 * Значение не прошло проверку: красная рамка обводит всю группу. Сообщение об ошибке покажите через `errorMessage` у
 * `TextField`, в `children` которого стоит группа: он сам свяжет его с полем.
 *
 * @summary Ошибочное значение (aria-invalid у InputGroupInput)
 */
export const Invalid: Story = {
  args: {
    children: (
      <>
        <InputGroupPrefix color="active">+998</InputGroupPrefix>
        <InputGroupInput aria-invalid aria-label="Номер телефона получателя" defaultValue="90 12" type="tel" />
      </>
    ),
  },
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Номер телефона получателя' })).toBeInvalid()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле, которое нельзя изменить, например сумма уже выставленного счёта: группа полупрозрачна и не реагирует на
 * наведение.
 *
 * @summary Заблокированное поле (disabled у InputGroupInput)
 */
export const Disabled: Story = {
  args: {
    children: (
      <>
        <InputGroupInput aria-label="Сумма счёта, сум" defaultValue="250000" disabled />
        <InputGroupSuffix>сум</InputGroupSuffix>
      </>
    ),
  },
  parameters: designColorContrast,
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Группа с заблокированным полем полупрозрачна целиком, поле пропускается при переходе по Tab.
    const input = canvas.getByRole('textbox', { name: 'Сумма счёта, сум' })
    await expect(input.parentElement!).toHaveStyle({ opacity: '0.5' })

    await userEvent.tab()
    await expect(input).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
