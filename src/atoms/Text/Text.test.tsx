import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Text } from './Text.tsx'

describe('Text', () => {
  it('по умолчанию — абзац со стилем Body base', () => {
    render(<Text>Текст</Text>)

    const text = screen.getByText('Текст')
    expect(text.tagName).toBe('P')
    expect([...text.classList]).toEqual(expect.arrayContaining(['tw:font-normal', 'tw:text-base/7']))
  })

  it.each([
    ['sm', 'medium', ['tw:font-medium', 'tw:text-sm/6']],
    ['xs', 'normal', ['tw:font-normal', 'tw:text-xs/5']],
  ] as const)('size=%s и weight=%s задают классы стиля', (size, weight, classes) => {
    render(
      <Text size={size} weight={weight}>
        Текст
      </Text>,
    )

    expect([...screen.getByText('Текст').classList]).toEqual(expect.arrayContaining([...classes]))
  })

  it('as меняет тег, но не стиль', () => {
    render(<Text as="span">Текст</Text>)

    const text = screen.getByText('Текст')
    expect(text.tagName).toBe('SPAN')
    expect([...text.classList]).toEqual(expect.arrayContaining(['tw:font-normal', 'tw:text-base/7']))
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Text className="tw:font-semibold tw:text-muted">Текст</Text>)

    const { classList } = screen.getByText('Текст')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:font-semibold', 'tw:text-base/7', 'tw:text-muted']))
    expect(classList.contains('tw:font-normal')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(
      <Text id="hint" title="Подсказка">
        Текст
      </Text>,
    )

    const text = screen.getByTitle('Подсказка')
    expect(text.id).toBe('hint')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLElement>()
    render(
      <Text as="div" ref={ref}>
        Текст
      </Text>,
    )

    expect(ref.current).toBe(screen.getByText('Текст'))
  })
})
