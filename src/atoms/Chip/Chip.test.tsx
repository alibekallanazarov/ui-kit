import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Chip } from './Chip.tsx'

describe('Chip', () => {
  it('по умолчанию — span варианта secondary цвета default размера md', () => {
    render(<Chip>Кешбэк</Chip>)

    const chip = screen.getByText('Кешбэк')
    expect(chip.tagName).toBe('SPAN')
    expect([...chip.classList]).toEqual(
      expect.arrayContaining(['tw:bg-default', 'tw:px-2', 'tw:text-default-soft-foreground', 'tw:text-xs/5']),
    )
  })

  it.each([
    ['primary', 'accent', ['tw:bg-accent', 'tw:text-accent-foreground']],
    ['secondary', 'danger', ['tw:bg-default', 'tw:text-danger-soft-foreground']],
    ['soft', 'success', ['tw:bg-success-soft', 'tw:text-success-soft-foreground']],
    ['tertiary', 'warning', ['tw:text-warning-soft-foreground']],
  ] as const)('variant=%s и color=%s задают цвета', (variant, color, classes) => {
    render(
      <Chip color={color} variant={variant}>
        Статус
      </Chip>,
    )

    expect([...screen.getByText('Статус').classList]).toEqual(expect.arrayContaining([...classes]))
  })

  it('у tertiary нет подложки', () => {
    render(<Chip variant="tertiary">Статус</Chip>)

    expect([...screen.getByText('Статус').classList].some((name) => name.startsWith('tw:bg-'))).toBe(false)
  })

  it.each([
    ['lg', ['tw:px-3', 'tw:rounded-2xl', 'tw:text-sm/5']],
    ['sm', ['tw:px-1', 'tw:rounded-xl', 'tw:text-xs/5']],
  ] as const)('size=%s задаёт отступы, радиус и текст', (size, classes) => {
    render(<Chip size={size}>Статус</Chip>)

    expect([...screen.getByText('Статус').classList]).toEqual(expect.arrayContaining([...classes]))
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Chip className="tw:px-4">Статус</Chip>)

    const { classList } = screen.getByText('Статус')
    expect(classList.contains('tw:px-4')).toBe(true)
    expect(classList.contains('tw:px-2')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(
      <Chip id="status" title="Статус операции">
        Зачислен
      </Chip>,
    )

    expect(screen.getByTitle('Статус операции').id).toBe('status')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Chip ref={ref}>Статус</Chip>)

    expect(ref.current).toBe(screen.getByText('Статус'))
  })
})
