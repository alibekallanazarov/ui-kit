import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vite-plus/test'

import { Label } from './Label.tsx'

describe('Label', () => {
  it('по умолчанию — подпись со стилем Body sm medium без звёздочки', () => {
    render(<Label>Сумма перевода</Label>)

    const label = screen.getByText('Сумма перевода')
    expect(label.tagName).toBe('LABEL')
    expect([...label.classList]).toEqual(expect.arrayContaining(['tw:font-medium', 'tw:text-sm/6']))
    expect(screen.queryByText('*')).toBeNull()
  })

  it('связывается с полем через htmlFor: даёт ему имя и переводит в него фокус по щелчку', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Label htmlFor="amount">Сумма перевода</Label>
        <input id="amount" />
      </>,
    )

    await user.click(screen.getByText('Сумма перевода'))

    const input = screen.getByRole('textbox', { name: 'Сумма перевода' })
    expect(document.activeElement).toBe(input)
  })

  it('required показывает звёздочку, скрытую от скринридеров, и она не входит в имя поля', () => {
    render(
      <>
        <Label htmlFor="card" required>
          Номер карты
        </Label>
        <input id="card" />
      </>,
    )

    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByRole('textbox', { name: 'Номер карты' })).toBeDefined()
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Label className="tw:text-danger">Номер карты</Label>)

    const { classList } = screen.getByText('Номер карты')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:font-medium', 'tw:text-danger']))
    expect(classList.contains('tw:text-foreground')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(<Label id="card-label">Номер карты</Label>)

    expect(screen.getByText('Номер карты').id).toBe('card-label')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLLabelElement>()
    render(<Label ref={ref}>Номер карты</Label>)

    expect(ref.current).toBe(screen.getByText('Номер карты'))
  })
})
