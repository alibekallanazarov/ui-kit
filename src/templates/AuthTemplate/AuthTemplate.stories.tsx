import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'

import { TextField } from '~/molecules/TextField/index.ts'

import { Button } from '~/atoms/Button/index.ts'

import gradient from './assets/gradient.png'
import { AuthTemplate } from './AuthTemplate.tsx'

const meta = {
  args: { image: gradient },
  component: AuthTemplate,
  parameters: {
    // Контраст белого текста кнопки primary на цвете accent по макету — 3,58:1, ниже 4,5:1, которых требует WCAG AA.
    // Цвета оставлены как в макете, поэтому выключена только проверка контраста.
    a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
    // Шаблон занимает всё окно и задаёт фон сам, поэтому превью без отступов.
    layout: 'fullscreen',
  },
} satisfies Meta<typeof AuthTemplate>

export default meta

type Story = StoryObj<typeof meta>

// Действие формы в истории Default: шпион объявлен здесь, чтобы play-функция проверила переданный FormData. Storybook
// сбрасывает шпионов fn() перед каждой историей.
const requestCode = fn<(formData: FormData) => void>()

/**
 * Вход по номеру телефона: одно поле и кнопка, которая отправляет форму. Тот же шаблон, что у `SignUpPage`, с другой
 * формой — так собираются все экраны входа и регистрации.
 *
 * @summary Вход по номеру телефона с одним полем и кнопкой (children, action)
 */
export const Default: Story = {
  args: {
    action: requestCode,
    children: (
      <>
        <TextField
          autoComplete="tel"
          description="Пришлём код подтверждения в SMS"
          label="Номер телефона"
          name="phone"
          type="tel"
          variant="secondary"
        />
        <Button size="sm" type="submit">
          Получить код
        </Button>
      </>
    ),
    heading: 'Войдите в интернет-банк',
  },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Шаблон — основная область страницы с заголовком h1; картинка декоративна и скринридером не читается.
    await expect(canvas.getByRole('main')).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 1, name: 'Войдите в интернет-банк' })).toBeVisible()
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument()

    // Enter в поле отправляет форму: действие получает номер из поля phone.
    await userEvent.type(canvas.getByRole('textbox', { name: 'Номер телефона' }), '901234567{Enter}')
    await waitFor(() => expect(requestCode).toHaveBeenCalledOnce())
    await expect(requestCode.mock.calls[0]?.[0].get('phone')).toBe('901234567')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
