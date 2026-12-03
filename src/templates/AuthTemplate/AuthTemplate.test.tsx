import { createRef } from 'react'

import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { AuthTemplate } from './AuthTemplate.tsx'

const noop = (): void => undefined

describe('AuthTemplate', () => {
  it('рисует заголовок h1, декоративную картинку и форму с содержимым', () => {
    const { container } = render(
      <AuthTemplate action={noop} heading="Войдите в интернет-банк" image="gradient.png">
        <button type="submit">Получить код</button>
      </AuthTemplate>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Войдите в интернет-банк' })).toBeTruthy()
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('')
    expect(screen.getByRole('button').closest('form')).toBeTruthy()
  })

  it('отправка формы передаёт FormData в action', async () => {
    const user = userEvent.setup()
    const action = vi.fn<(formData: FormData) => void>()
    render(
      <AuthTemplate action={action} heading="Войдите в интернет-банк" image="gradient.png">
        <input aria-label="Номер телефона" name="phone" />
        <button type="submit">Получить код</button>
      </AuthTemplate>,
    )

    await user.type(screen.getByRole('textbox'), '901234567')
    await user.click(screen.getByRole('button'))

    await waitFor(() => expect(action).toHaveBeenCalledOnce())
    expect(action.mock.calls[0]?.[0].get('phone')).toBe('901234567')
  })

  it('объединяет className со своими классами, пробрасывает атрибуты и ref элементу main', () => {
    const ref = createRef<HTMLElement>()
    render(
      <AuthTemplate
        action={noop}
        className="tw:bg-surface"
        heading="Войдите в интернет-банк"
        id="auth"
        image="gradient.png"
        ref={ref}
      >
        <button type="submit">Получить код</button>
      </AuthTemplate>,
    )

    const main = screen.getByRole('main')
    expect(ref.current).toBe(main)
    expect(main.id).toBe('auth')
    expect(main.classList.contains('tw:bg-surface')).toBe(true)
    expect(main.classList.contains('tw:bg-background')).toBe(false)
  })
})
