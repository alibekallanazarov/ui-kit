import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Spinner } from './Spinner.tsx'

describe('Spinner', () => {
  it('по умолчанию — svg с ролью status, именем «Загрузка» и цветом accent', () => {
    render(<Spinner />)

    const spinner = screen.getByRole('status', { name: 'Загрузка' })
    expect(spinner.tagName).toBe('svg')
    expect([...spinner.classList]).toEqual(expect.arrayContaining(['tw:size-6', 'tw:text-accent']))
  })

  it.each([
    ['danger', 'tw:text-danger'],
    ['success', 'tw:text-success'],
    ['warning', 'tw:text-warning'],
  ] as const)('color=%s задаёт цвет дуги', (color, colorClass) => {
    render(<Spinner color={color} />)

    expect(screen.getByRole('status').classList.contains(colorClass)).toBe(true)
  })

  it('color=current оставляет цвет текста вокруг, а дорожку берёт из него же', () => {
    render(<Spinner color="current" />)

    const spinner = screen.getByRole('status')
    expect([...spinner.classList].some((name) => name.startsWith('tw:text-'))).toBe(false)
    expect(spinner.querySelector('circle')?.classList.contains('tw:stroke-current/13')).toBe(true)
  })

  it('у остальных цветов дорожка — default-hover, как в макете', () => {
    render(<Spinner color="success" />)

    expect(screen.getByRole('status').querySelector('circle')?.classList.contains('tw:stroke-default-hover')).toBe(true)
  })

  it('у каждого спиннера свои градиенты: id не повторяются на странице', () => {
    const { container } = render(
      <>
        <Spinner />
        <Spinner />
      </>,
    )

    const ids = [...container.querySelectorAll('linearGradient')].map((gradient) => gradient.id)
    expect(new Set(ids).size).toBe(4)
    for (const path of container.querySelectorAll('path')) {
      expect(ids).toContain(/^url\(#(.+)\)$/.exec(path.getAttribute('stroke') ?? '')?.[1])
    }
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Spinner className="tw:size-8" />)

    const { classList } = screen.getByRole('status')
    expect(classList.contains('tw:size-8')).toBe(true)
    expect(classList.contains('tw:size-6')).toBe(false)
  })

  it('пробрасывает атрибуты и заменяет имя через aria-label', () => {
    render(<Spinner aria-label="Загрузка выписки" data-testid="spinner" />)

    expect(screen.getByRole('status', { name: 'Загрузка выписки' }).dataset.testid).toBe('spinner')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<SVGSVGElement>()
    render(<Spinner ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('status'))
  })
})
