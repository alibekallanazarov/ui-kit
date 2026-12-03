import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { SignUpPage } from './SignUpPage.tsx'

describe('SignUpPage', () => {
  it('поле адреса — email с автозаполнением, кнопка «Начать» отправляет форму', () => {
    render(<SignUpPage action={vi.fn()} image="gradient.png" />)

    const email = screen.getByRole('textbox', { name: 'Электронная почта' })
    expect(email.getAttribute('autocomplete')).toBe('email')
    expect(email.getAttribute('name')).toBe('email')
    expect(email.getAttribute('type')).toBe('email')
    expect(screen.getByRole('button', { name: 'Начать' }).getAttribute('type')).toBe('submit')
  })

  it('ошибка из action показывается под полем, адрес в поле остаётся', async () => {
    const user = userEvent.setup()
    const action = vi.fn(async (): Promise<string> => 'Этот адрес уже зарегистрирован')
    render(<SignUpPage action={action} image="gradient.png" />)

    await user.type(screen.getByRole('textbox'), 'aziz@example.com')
    await user.click(screen.getByRole('button'))

    expect((await screen.findByRole('alert')).textContent).toBe('Этот адрес уже зарегистрирован')
    expect(action).toHaveBeenCalledWith('aziz@example.com')
    expect(screen.getByDisplayValue('aziz@example.com').getAttribute('aria-invalid')).toBe('true')
  })

  it('во время отправки поле только для чтения, после ответа снова редактируется', async () => {
    const user = userEvent.setup()
    let resolve: ((message: string) => void) | undefined
    const response = new Promise<string>((settle) => {
      resolve = settle
    })
    render(<SignUpPage action={async () => response} image="gradient.png" />)
    const email = screen.getByRole('textbox')
    await user.type(email, 'aziz@example.com')

    await user.click(screen.getByRole('button'))

    await screen.findByText('Отправляем…')
    expect(email.hasAttribute('readonly')).toBe(true)

    resolve?.('Этот адрес уже зарегистрирован')

    await screen.findByRole('alert')
    expect(screen.getByRole('textbox').hasAttribute('readonly')).toBe(false)
  })

  it('та же ошибка после повторной отправки — новый элемент alert, чтобы скринридер объявил её снова', async () => {
    const user = userEvent.setup()
    const action = vi.fn(async (): Promise<string> => 'Этот адрес уже зарегистрирован')
    render(<SignUpPage action={action} image="gradient.png" />)
    await user.type(screen.getByRole('textbox'), 'aziz@example.com')
    await user.click(screen.getByRole('button'))
    const first = await screen.findByRole('alert')

    await user.click(screen.getByRole('button', { name: 'Начать' }))

    await vi.waitFor(() => expect(first.isConnected).toBe(false))
    expect(action).toHaveBeenCalledTimes(2)
    expect((await screen.findByRole('alert')).textContent).toBe('Этот адрес уже зарегистрирован')
  })

  it('отклонённый промис action — общее сообщение о сбое под полем, адрес остаётся', async () => {
    const user = userEvent.setup()
    const action = vi.fn(async (): Promise<void> => {
      throw new Error('Network error')
    })
    render(<SignUpPage action={action} image="gradient.png" />)

    await user.type(screen.getByRole('textbox'), 'aziz@example.com')
    await user.click(screen.getByRole('button'))

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Не удалось отправить адрес. Проверьте соединение и попробуйте ещё раз',
    )
    expect(screen.getByDisplayValue('aziz@example.com').getAttribute('aria-invalid')).toBe('true')
  })
})
