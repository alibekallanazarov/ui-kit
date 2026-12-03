import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vite-plus/test'

import { SwitchField } from './SwitchField.tsx'

// Элементы, на которые ссылается aria-describedby переключателя, — то, что скринридер читает как его описание.
const describedBy = (control: HTMLElement): (HTMLElement | null)[] =>
  (control.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))

describe('SwitchField', () => {
  it('связывает подпись с переключателем: она даёт имя и переключает по щелчку', async () => {
    const user = userEvent.setup()
    render(<SwitchField label="Уведомления о списаниях" />)

    await user.click(screen.getByText('Уведомления о списаниях'))

    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Уведомления о списаниях' }).checked).toBe(true)
  })

  it('сохраняет id переключателя, переданный потребителем', () => {
    render(<SwitchField id="debit-notifications" label="Уведомления о списаниях" />)

    expect(screen.getByRole('switch', { name: 'Уведомления о списаниях' }).id).toBe('debit-notifications')
  })

  it('связывает описание с переключателем через aria-describedby', () => {
    render(<SwitchField description="Пришлём push-уведомление" label="Уведомления о списаниях" />)

    const description = screen.getByText('Пришлём push-уведомление')
    expect(describedBy(screen.getByRole('switch'))).toEqual([description])
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))
  })

  it('без описания не ставит aria-describedby', () => {
    render(<SwitchField label="Скрыть баланс" />)

    expect(screen.getByRole('switch').hasAttribute('aria-describedby')).toBe(false)
  })

  it('дополняет aria-describedby потребителя, а не заменяет его', () => {
    render(
      <>
        <SwitchField aria-describedby="limit" description="Пришлём push-уведомление" label="Уведомления о списаниях" />
        <p id="limit">Только для крупных списаний</p>
      </>,
    )

    expect(describedBy(screen.getByRole('switch'))).toEqual([
      screen.getByText('Пришлём push-уведомление'),
      screen.getByText('Только для крупных списаний'),
    ])
  })

  // Вид заблокированной строки задаёт состояние поля (has-disabled), поэтому он одинаков при пропе disabled и при
  // disabled у fieldset вокруг строки.
  it.each([
    { name: 'disabled', ui: <SwitchField disabled label="SMS-подтверждение" /> },
    {
      name: 'fieldset disabled',
      ui: (
        <fieldset disabled>
          <SwitchField label="SMS-подтверждение" />
        </fieldset>
      ),
    },
  ])('$name блокирует переключатель, а текст делает полупрозрачным и без наведения', ({ ui }) => {
    render(ui)

    const text = screen.getByText('SMS-подтверждение').parentElement
    expect(screen.getByRole('switch').matches(':disabled')).toBe(true)
    expect(text?.parentElement?.classList.contains('tw:group/switch-field')).toBe(true)
    expect([...(text?.classList ?? [])]).toEqual(
      expect.arrayContaining([
        'tw:group-has-disabled/switch-field:opacity-50',
        'tw:group-has-disabled/switch-field:pointer-events-none',
      ]),
    )
  })

  it('передаёт className корневому элементу, а атрибуты и ref — переключателю', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(
      <SwitchField className="tw:mt-4" label="Уведомления о списаниях" name="debitNotifications" ref={ref} />,
    )

    const control = screen.getByRole('switch')
    expect(container.firstElementChild?.classList.contains('tw:mt-4')).toBe(true)
    expect(control.getAttribute('name')).toBe('debitNotifications')
    expect(ref.current).toBe(control)
  })
})
