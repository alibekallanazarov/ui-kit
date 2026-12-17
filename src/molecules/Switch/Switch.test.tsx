import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Switch } from './Switch.tsx'

describe('Switch', () => {
  it('рисует поле с ролью switch и связывает подпись: она даёт имя и переключает по щелчку', async () => {
    const user = userEvent.setup()
    render(<Switch label="Уведомления о списаниях" />)

    await user.click(screen.getByText('Уведомления о списаниях'))

    const control = screen.getByRole<HTMLInputElement>('switch', { name: 'Уведомления о списаниях' })
    expect(control.type).toBe('checkbox')
    expect(control.checked).toBe(true)
  })

  it('растягивает подпись на остаток строки: щелчок справа от текста тоже переключает, как у Checkbox', () => {
    render(<Switch label="Уведомления о списаниях" />)

    expect(screen.getByText('Уведомления о списаниях').classList.contains('tw:flex-1')).toBe(true)
  })

  it('сохраняет id, переданный потребителем', () => {
    render(<Switch id="qr-payments" label="Оплата по QR-коду" />)

    expect(screen.getByRole('switch', { name: 'Оплата по QR-коду' }).id).toBe('qr-payments')
  })

  it('без подписи рисует только переключатель с именем из aria-label', () => {
    const { container } = render(<Switch aria-label="Оплата в интернете" />)

    expect(screen.getByRole('switch', { name: 'Оплата в интернете' })).toBeDefined()
    expect(container.querySelector('label')).toBeNull()
  })

  it('переключается клавишей Space и вызывает onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Switch label="Оплата по QR-коду" onChange={onChange} />)

    await user.tab()
    await user.keyboard(' ')

    expect(screen.getByRole<HTMLInputElement>('switch').checked).toBe(true)
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('управляемый checked не меняется щелчком без нового пропа', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Switch checked={false} label="Оплата по QR-коду" onChange={onChange} />)

    const control = screen.getByRole<HTMLInputElement>('switch')
    await user.click(control)

    expect(onChange).toHaveBeenCalledOnce()
    expect(control.checked).toBe(false)
  })

  // Вид заблокированного переключателя задаёт его состояние (has-disabled), поэтому он одинаков при пропе disabled и
  // при disabled у fieldset вокруг переключателя.
  it.each([
    { name: 'disabled', ui: <Switch disabled label="SMS-подтверждение платежей" /> },
    {
      name: 'fieldset disabled',
      ui: (
        <fieldset disabled>
          <Switch label="SMS-подтверждение платежей" />
        </fieldset>
      ),
    },
  ])('$name блокирует переключатель, а корневой элемент вместе с подписью делает без наведения', ({ ui }) => {
    render(ui)

    const control = screen.getByRole('switch')
    expect(control.matches(':disabled')).toBe(true)
    expect(control.closest('[class~="tw:has-disabled:opacity-50"]')?.textContent).toBe('SMS-подтверждение платежей')
    expect(control.closest('[class~="tw:has-disabled:pointer-events-none"]')).not.toBeNull()
  })

  // Размеры дорожки, бегунка и подписи — по макету; область нажатия — 24px в высоту у всех размеров.
  it.each([
    { label: 'tw:text-xs/5', size: 'sm', thumb: 'tw:w-4', track: 'tw:w-8' },
    { label: 'tw:text-sm/6', size: 'md', thumb: 'tw:w-5', track: 'tw:w-10' },
    { label: 'tw:text-base/7', size: 'lg', thumb: 'tw:w-7', track: 'tw:w-12' },
  ] as const)('размер $size: дорожка $track, бегунок $thumb, подпись $label', ({ label, size, thumb, track }) => {
    render(<Switch label="Оплата по QR-коду" size={size} />)

    const control = screen.getByRole('switch')
    expect([...control.classList]).toEqual(expect.arrayContaining(['tw:h-6', track]))
    expect(control.nextElementSibling?.classList.contains(track)).toBe(true)
    expect(control.nextElementSibling?.nextElementSibling?.classList.contains(thumb)).toBe(true)
    expect(screen.getByText('Оплата по QR-коду').classList.contains(label)).toBe(true)
  })

  it('при наведении меняет цвет дорожки: выключенной — default/80, включённой — accent-hover', () => {
    render(<Switch aria-label="Оплата по QR-коду" />)

    expect([...(screen.getByRole('switch').nextElementSibling?.classList ?? [])]).toEqual(
      expect.arrayContaining(['tw:peer-checked:peer-hover:bg-accent-hover', 'tw:peer-hover:bg-default/80']),
    )
  })

  it('по умолчанию размер md', () => {
    render(<Switch aria-label="Оплата по QR-коду" />)

    expect(screen.getByRole('switch').classList.contains('tw:w-10')).toBe(true)
  })

  it('рисует иконку в бегунке и скрывает её от скринридеров', () => {
    render(
      <Switch label="Временно заблокировать карту">
        <svg data-testid="lock" />
      </Switch>,
    )

    const thumb = screen.getByTestId('lock').parentElement
    expect(thumb?.getAttribute('aria-hidden')).toBe('true')
    expect(thumb?.classList.contains('tw:[&>svg]:size-2.5')).toBe(true)
  })

  it('передаёт className корневому элементу, а атрибуты — полю', () => {
    const { container } = render(<Switch className="tw:mt-4" label="Оплата по QR-коду" name="qr" value="on" />)

    const control = screen.getByRole('switch')
    expect(container.firstElementChild?.classList.contains('tw:mt-4')).toBe(true)
    expect(control.classList.contains('tw:mt-4')).toBe(false)
    expect(control.getAttribute('name')).toBe('qr')
    expect(control.getAttribute('value')).toBe('on')
  })

  it('передаёт в ref DOM-элемент поля', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Switch label="Оплата по QR-коду" ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('switch'))
  })
})
