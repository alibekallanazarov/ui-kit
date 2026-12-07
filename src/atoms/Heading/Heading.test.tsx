import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Heading } from './Heading.tsx'

describe('Heading', () => {
  it.each([1, 2, 3, 4, 5, 6] as const)('по умолчанию для size=%i рендерит заголовок того же уровня', (size) => {
    render(<Heading size={size}>Заголовок</Heading>)

    expect(screen.getByRole('heading', { level: size, name: 'Заголовок' })).toBeDefined()
  })

  it('as меняет тег, но не стиль', () => {
    render(
      <Heading as="h2" size={4}>
        Заголовок
      </Heading>,
    )

    const { classList } = screen.getByRole('heading', { level: 2 })
    expect([...classList]).toEqual(expect.arrayContaining(['tw:font-semibold', 'tw:text-xl']))
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(
      <Heading className="tw:mb-4 tw:font-bold" size={1}>
        Заголовок
      </Heading>,
    )

    const { classList } = screen.getByRole('heading')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:font-bold', 'tw:mb-4', 'tw:text-4xl']))
    expect(classList.contains('tw:font-semibold')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(
      <Heading data-testid="title" id="title" size={1}>
        Заголовок
      </Heading>,
    )

    expect(screen.getByTestId('title').id).toBe('title')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLHeadingElement>()
    render(
      <Heading ref={ref} size={1}>
        Заголовок
      </Heading>,
    )

    expect(ref.current).toBe(screen.getByRole('heading'))
  })
})
