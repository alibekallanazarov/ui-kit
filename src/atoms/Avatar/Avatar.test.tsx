import { createRef } from 'react'

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Avatar } from './Avatar.tsx'

// Картинка аватара: у неё пустой alt и нет роли img, поэтому она ищется по тегу.
const getImage = (container: HTMLElement): HTMLImageElement => {
  const image = container.querySelector('img')
  if (!image) {
    throw new Error('В аватаре нет картинки')
  }
  return image
}

describe('Avatar', () => {
  it('по умолчанию — серая подложка с запасным содержимым, скрытая от скринридеров', () => {
    render(<Avatar>ДК</Avatar>)

    const avatar = screen.getByText('ДК')
    expect(avatar.getAttribute('aria-hidden')).toBe('true')
    expect(avatar.hasAttribute('role')).toBe(false)
    expect([...avatar.classList]).toEqual(
      expect.arrayContaining(['tw:bg-default', 'tw:size-9', 'tw:text-default-foreground']),
    )
  })

  it('aria-label делает аватар картинкой с этим именем', () => {
    render(<Avatar aria-label="Дилноза Каримова">ДК</Avatar>)

    const avatar = screen.getByRole('img', { name: 'Дилноза Каримова' })
    expect(avatar.hasAttribute('aria-hidden')).toBe(false)
  })

  it('aria-labelledby делает аватар картинкой с именем из подписи', () => {
    render(
      <>
        <Avatar aria-labelledby="recipient">ДК</Avatar>
        <span id="recipient">Дилноза Каримова</span>
      </>,
    )

    const avatar = screen.getByRole('img', { name: 'Дилноза Каримова' })
    expect(avatar.hasAttribute('aria-hidden')).toBe(false)
  })

  it.each([
    ['default', 'accent', ['tw:bg-default', 'tw:text-accent-soft-foreground']],
    ['soft', 'danger', ['tw:bg-danger-soft', 'tw:text-danger-soft-foreground']],
    ['soft', 'default', ['tw:bg-default-soft', 'tw:text-default-soft-foreground']],
  ] as const)('variant=%s и color=%s задают цвета', (variant, color, classes) => {
    render(
      <Avatar color={color} variant={variant}>
        ДК
      </Avatar>,
    )

    expect([...screen.getByText('ДК').classList]).toEqual(expect.arrayContaining([...classes]))
  })

  it('картинка прозрачна до загрузки, а после неё заменяет запасное содержимое', () => {
    const { container } = render(
      <Avatar aria-label="Мадина Юсупова" src="/avatar.png">
        МЮ
      </Avatar>,
    )
    const image = getImage(container)

    expect(image.getAttribute('alt')).toBe('')
    expect(image.classList.contains('tw:opacity-0')).toBe(true)
    expect(screen.getByText('МЮ')).toBeDefined()

    fireEvent.load(image)

    expect(image.classList.contains('tw:opacity-0')).toBe(false)
    expect(screen.queryByText('МЮ')).toBeNull()
  })

  it('уже загруженную картинку (complete до события load) показывает сразу', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(160)

    const { container } = render(<Avatar src="/avatar.png">МЮ</Avatar>)

    expect(getImage(container).classList.contains('tw:opacity-0')).toBe(false)
    expect(screen.queryByText('МЮ')).toBeNull()
  })

  it('битая картинка из кеша (complete с нулевой шириной) оставляет запасное содержимое', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0)

    render(<Avatar src="/broken.png">МЮ</Avatar>)

    expect(screen.getByText('МЮ')).toBeDefined()
  })

  it('при смене src снова показывает запасное содержимое, пока новая картинка не загрузится', () => {
    const { container, rerender } = render(<Avatar src="/avatar.png">МЮ</Avatar>)
    fireEvent.load(getImage(container))

    rerender(<Avatar src="/avatar-new.png">МЮ</Avatar>)

    expect(screen.getByText('МЮ')).toBeDefined()
  })

  it('без src картинки нет', () => {
    const { container } = render(<Avatar>МЮ</Avatar>)

    expect(container.querySelector('img')).toBeNull()
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(<Avatar className="tw:size-12">ДК</Avatar>)

    const { classList } = screen.getByText('ДК')
    expect(classList.contains('tw:size-12')).toBe(true)
    expect(classList.contains('tw:size-9')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты', () => {
    render(
      <Avatar id="author" title="Автор перевода">
        ДК
      </Avatar>,
    )

    expect(screen.getByTitle('Автор перевода').id).toBe('author')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Avatar ref={ref}>ДК</Avatar>)

    expect(ref.current).toBe(screen.getByText('ДК'))
  })
})
