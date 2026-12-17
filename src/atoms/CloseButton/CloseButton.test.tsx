import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { CloseButton } from './CloseButton.tsx'

describe('CloseButton', () => {
  it('— кнопка type="button" с именем из aria-label и скрытой от скринридеров иконкой', () => {
    render(<CloseButton aria-label="Скрыть предложение" />)

    const button = screen.getByRole('button', { name: 'Скрыть предложение' })
    expect(button.getAttribute('type')).toBe('button')
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('внутри формы не отправляет её', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <form onSubmit={onSubmit}>
        <CloseButton aria-label="Скрыть предложение" />
      </form>,
    )

    await user.click(screen.getByRole('button'))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('вызывает onClick, а заблокированная — нет', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<CloseButton aria-label="Скрыть предложение" onClick={onClick} />)

    await user.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledOnce()

    rerender(<CloseButton aria-label="Скрыть предложение" disabled onClick={onClick} />)

    await user.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<CloseButton aria-label="Скрыть предложение" className="tw:absolute tw:rounded-full" />)

    const { classList } = screen.getByRole('button')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:absolute', 'tw:rounded-full', 'tw:size-6']))
    expect(classList.contains('tw:rounded-xl')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(<CloseButton aria-label="Скрыть предложение" id="close-offer" />)

    expect(screen.getByRole('button').id).toBe('close-offer')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<CloseButton aria-label="Скрыть предложение" ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('button'))
  })
})
