import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Input } from './Input.tsx'

describe('Input', () => {
  it('по умолчанию — поле type="text" варианта primary', () => {
    render(<Input aria-label="Сумма перевода" />)

    const input = screen.getByRole('textbox', { name: 'Сумма перевода' })
    expect(input.getAttribute('type')).toBe('text')
    expect([...input.classList]).toEqual(
      expect.arrayContaining([
        'tw:bg-field-background',
        'tw:h-9',
        'tw:shadow-field',
        'tw:sm:text-sm/5',
        'tw:text-base/6',
      ]),
    )
  })

  it('variant="secondary" — заливка без тени', () => {
    render(<Input aria-label="Сумма перевода" variant="secondary" />)

    const { classList } = screen.getByRole('textbox')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:bg-default', 'tw:hover:bg-default-hover']))
    expect(classList.contains('tw:shadow-field')).toBe(false)
  })

  it('type задаёт тип поля', () => {
    render(<Input aria-label="Срок вклада в месяцах" type="number" />)

    expect(screen.getByRole('spinbutton', { name: 'Срок вклада в месяцах' })).toBeDefined()
  })

  it('вызывает onChange при вводе', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Input aria-label="Сумма перевода" onChange={onChange} />)

    await user.type(screen.getByRole('textbox'), '500')

    expect(onChange).toHaveBeenCalledTimes(3)
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('500')
  })

  it('заблокированное поле не принимает ввод', async () => {
    const user = userEvent.setup()
    render(<Input aria-label="Сумма перевода" disabled />)

    await user.type(screen.getByRole('textbox'), '500')

    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('')
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Input aria-label="Сумма перевода" className="tw:h-10 tw:max-w-60" />)

    const { classList } = screen.getByRole('textbox')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:h-10', 'tw:max-w-60', 'tw:px-3']))
    expect(classList.contains('tw:h-9')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(<Input aria-invalid aria-label="Номер карты" autoComplete="cc-number" name="card" />)

    const input = screen.getByRole('textbox')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('autocomplete')).toBe('cc-number')
    expect(input.getAttribute('name')).toBe('card')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Input aria-label="Сумма перевода" ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('textbox'))
  })

  it('children TypeScript отклоняет: у input их не бывает, и React не отрисовал бы поле', () => {
    // @ts-expect-error подпись поля — Label или label у TextField.
    const input = <Input>Сумма перевода</Input>

    expect(() => render(input)).toThrow('input is a void element tag')
  })
})
