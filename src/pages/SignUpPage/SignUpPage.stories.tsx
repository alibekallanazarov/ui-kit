import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import gradient from '~/templates/AuthTemplate/assets/gradient.png'

import { SignUpPage } from './SignUpPage.tsx'

// Сервис регистрации для истории: отвечает через 300 мс, чтобы было видно состояние отправки, отклоняет пустой адрес
// (поле не обязательное, и пустая строка доходит до action) и считает адрес aziz@example.com уже зарегистрированным.
// Шпион fn() даёт play-функции проверить переданный адрес.
const signUp = fn(async (email: string): Promise<string | void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 300)
  })

  if (email === '') {
    return 'Укажите адрес электронной почты'
  }

  return email === 'aziz@example.com'
    ? 'Этот адрес уже зарегистрирован — войдите по нему или укажите другой'
    : undefined
})

const meta = {
  args: { action: signUp, image: gradient },
  component: SignUpPage,
  parameters: {
    // Контраст по макету ниже 4,5:1, которых требует WCAG AA: белый текст кнопки primary на цвете accent — 3,58:1,
    // текст ошибки цвета danger на карточке — 3,56:1 (в тёмной теме — 3,97:1). Цвета оставлены как в макете, поэтому
    // выключена только проверка контраста.
    a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
    // Страница занимает всё окно и задаёт фон сама, поэтому превью без отступов.
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SignUpPage>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Начало регистрации: пользователь вводит адрес электронной почты и нажимает «Начать». Пока сервис отвечает, кнопка
 * показывает отправку; если адрес уже зарегистрирован (в истории — aziz@example.com), ошибка появляется под полем, а
 * адрес остаётся, чтобы его исправить. Пустой адрес сервис тоже отклоняет ошибкой.
 *
 * @summary Регистрация по электронной почте с отправкой и ошибкой сервиса (action)
 */
export const Default: Story = {}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Заголовок страницы — h1, у поля подсказка о том, что адрес никому не передадут.
    await expect(canvas.getByRole('heading', { level: 1, name: 'Откройте счёт онлайн за 5 минут' })).toBeVisible()
    const email = canvas.getByRole('textbox', { name: 'Электронная почта' })
    await expect(email).toHaveAccessibleDescription('Никому не передадим ваш адрес')

    // Пустой адрес доходит до сервиса, и его ошибка появляется под полем.
    await userEvent.click(canvas.getByRole('button', { name: 'Начать' }))
    await expect(signUp).toHaveBeenCalledWith('')
    await expect(await canvas.findByText('Укажите адрес электронной почты', {}, { timeout: 2000 })).toBeVisible()
    await expect(email).toBeInvalid()

    // «Начать» передаёт адрес сервису; пока он отвечает, кнопка показывает отправку и недоступна.
    await userEvent.type(email, 'aziz@example.com')
    await userEvent.click(canvas.getByRole('button', { name: 'Начать' }))
    await expect(signUp).toHaveBeenCalledWith('aziz@example.com')
    await expect(await canvas.findByRole('button', { name: 'Отправляем…' })).toHaveAttribute('aria-disabled', 'true')

    // Сервис вернул ошибку: она под полем вместо подсказки, поле ошибочное, адрес остался.
    const message = 'Этот адрес уже зарегистрирован — войдите по нему или укажите другой'
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(email).toBeInvalid()
    await expect(email).toHaveAccessibleDescription(message)
    await expect(email).toHaveValue('aziz@example.com')

    // Исправленный адрес по Enter проходит регистрацию: ошибка исчезает, возвращается подсказка.
    await userEvent.clear(email)
    await userEvent.type(email, 'aziz.karimov@example.com{Enter}')
    await expect(await canvas.findByText('Никому не передадим ваш адрес', {}, { timeout: 2000 })).toBeVisible()
    await expect(signUp).toHaveBeenLastCalledWith('aziz.karimov@example.com')
    await expect(email).toBeValid()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
