import { createRef, type FormEvent } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { ButtonGroupContext } from './Button.context.ts'
import { Button } from './Button.tsx'

describe('Button', () => {
  it('по умолчанию — кнопка type="button" варианта primary размера md', () => {
    render(<Button>Перевести</Button>)

    const button = screen.getByRole('button', { name: 'Перевести' })
    expect(button.getAttribute('type')).toBe('button')
    expect([...button.classList]).toEqual(expect.arrayContaining(['tw:bg-accent', 'tw:h-9', 'tw:px-4']))
  })

  it.each([
    ['sm', 'danger', ['tw:bg-danger', 'tw:h-8', 'tw:px-3']],
    ['lg', 'ghost', ['tw:h-10', 'tw:hover:bg-default', 'tw:text-base']],
  ] as const)('size=%s и variant=%s задают классы стиля', (size, variant, classes) => {
    render(
      <Button size={size} variant={variant}>
        Перевести
      </Button>,
    )

    expect([...screen.getByRole('button').classList]).toEqual(expect.arrayContaining([...classes]))
  })

  // В режиме принудительных цветов фон кнопки пропадает, и границы показывает только рамка.
  it.each(['danger', 'dangerSoft', 'ghost', 'outline', 'primary', 'secondary', 'tertiary'] as const)(
    'variant=%s получает рамку в режиме принудительных цветов',
    (variant) => {
      render(
        <Button aria-label="Скопировать номер счёта" iconOnly variant={variant}>
          <svg />
        </Button>,
      )

      expect(screen.getByRole('button').classList.contains('tw:forced-colors:border')).toBe(true)
    },
  )

  it('вне группы сохраняет свои скругления и уменьшается при нажатии', () => {
    render(<Button>Перевести</Button>)

    const { classList } = screen.getByRole('button')
    expect(classList.contains('tw:active:scale-97')).toBe(true)
    expect(classList.contains('tw:not-first:rounded-s-none')).toBe(false)
  })

  it('в группе берёт её размер, скругляет только внешние углы и не уменьшается при нажатии', () => {
    render(
      <ButtonGroupContext value={{ orientation: 'horizontal', size: 'lg' }}>
        <Button>Перевести</Button>
      </ButtonGroupContext>,
    )

    const { classList } = screen.getByRole('button')
    expect([...classList]).toEqual(
      expect.arrayContaining(['tw:active:scale-100', 'tw:h-10', 'tw:not-first:rounded-s-none', 'tw:relative']),
    )
    expect(classList.contains('tw:active:scale-97')).toBe(false)
  })

  it('iconOnly делает кнопку квадратной без боковых отступов', () => {
    render(<Button aria-label="Скопировать номер счёта" iconOnly size="sm" />)

    const { classList } = screen.getByRole('button', { name: 'Скопировать номер счёта' })
    expect([...classList]).toEqual(expect.arrayContaining(['tw:aspect-square', 'tw:px-0']))
    expect(classList.contains('tw:px-3')).toBe(false)
  })

  it('type="submit" отправляет форму', async () => {
    const user = userEvent.setup()
    // preventDefault: jsdom не реализует отправку формы и сообщал бы об ошибке.
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Перевести</Button>
      </form>,
    )

    await user.click(screen.getByRole('button'))

    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('заблокированная кнопка не вызывает onClick', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Перевести
      </Button>,
    )

    await user.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('pending оставляет кнопку в фокусе: щелчок не вызывает onClick и не отправляет форму', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button onClick={onClick} pending type="submit">
          Переводим…
        </Button>
      </form>,
    )
    const button = screen.getByRole('button')

    // Стилей Tailwind в jsdom нет, pointer-events: none не действует, поэтому щелчок доходит до кнопки и проверяет её
    // обработчик.
    await user.click(button)

    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(button.classList.contains('tw:pointer-events-none')).toBe(true)
    expect(button.classList.contains('tw:active:scale-100')).toBe(true)
    expect(button.classList.contains('tw:active:scale-97')).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('без pending передаёт aria-disabled потребителя и вызывает onClick', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button aria-disabled="false" onClick={onClick}>
        Перевести
      </Button>,
    )
    const button = screen.getByRole('button')

    await user.click(button)

    expect(button.getAttribute('aria-disabled')).toBe('false')
    expect(button.classList.contains('tw:pointer-events-none')).toBe(false)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Button className="tw:w-full tw:px-6">Перевести</Button>)

    const { classList } = screen.getByRole('button')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:h-9', 'tw:px-6', 'tw:w-full']))
    expect(classList.contains('tw:px-4')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(
      <Button aria-describedby="fee" name="action" value="transfer">
        Перевести
      </Button>,
    )

    const button = screen.getByRole('button')
    expect(button.getAttribute('aria-describedby')).toBe('fee')
    expect(button.getAttribute('name')).toBe('action')
    expect(button.getAttribute('value')).toBe('transfer')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Перевести</Button>)

    expect(ref.current).toBe(screen.getByRole('button'))
  })
})
