import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import {
  Card,
  CardCloseButton,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
} from './Card.tsx'

describe('Card', () => {
  it('по умолчанию — раскладка basic на подложке default', () => {
    render(<Card data-testid="card" />)

    expect([...screen.getByTestId('card').classList]).toEqual(
      expect.arrayContaining(['tw:bg-surface', 'tw:flex-col', 'tw:p-4', 'tw:rounded-3xl', 'tw:shadow-surface']),
    )
  })

  it.each([
    ['full', 'secondary', ['tw:bg-surface-secondary', 'tw:justify-end', 'tw:min-h-70']],
    ['item', 'tertiary', ['tw:aspect-square', 'tw:bg-surface-tertiary', 'tw:p-1']],
    ['side', 'transparent', ['tw:bg-surface-transparent', 'tw:gap-4']],
  ] as const)('layout=%s и variant=%s задают классы', (layout, variant, classes) => {
    render(<Card data-testid="card" layout={layout} variant={variant} />)

    const { classList } = screen.getByTestId('card')
    expect([...classList]).toEqual(expect.arrayContaining([...classes]))
    expect(classList.contains('tw:shadow-surface')).toBe(variant !== 'transparent')
    // Контур в режиме принудительных цветов — только у карточки с подложкой: у transparent границ нет и так.
    expect(classList.contains('tw:forced-colors:outline')).toBe(variant !== 'transparent')
  })

  it.each([
    ['basic', 'tw:size-14'],
    ['full', 'tw:-z-10'],
    ['item', 'tw:flex-1'],
    ['side', 'tw:w-5/12'],
  ] as const)('в раскладке %s картинка получает классы раскладки', (layout, className) => {
    render(
      <Card layout={layout}>
        <CardImage alt="Карта Visa" src="card.svg" />
      </Card>,
    )

    expect(screen.getByRole('img', { name: 'Карта Visa' }).classList.contains(className)).toBe(true)
  })

  it('шапка растягивается только в раскладке full, подвал получает отступы только в раскладке item', () => {
    const { rerender } = render(
      <Card layout="full">
        <CardHeader data-testid="header" />
        <CardFooter data-testid="footer" />
      </Card>,
    )

    expect(screen.getByTestId('header').classList.contains('tw:flex-1')).toBe(true)
    expect(screen.getByTestId('footer').classList.contains('tw:px-3')).toBe(false)

    rerender(
      <Card layout="item">
        <CardHeader data-testid="header" />
        <CardFooter data-testid="footer" />
      </Card>,
    )

    expect(screen.getByTestId('header').classList.contains('tw:flex-1')).toBe(false)
    expect(screen.getByTestId('footer').classList.contains('tw:px-3')).toBe(true)
  })

  it('заголовок — h3 по умолчанию, уровень задаёт as', () => {
    const { rerender } = render(<CardTitle>Кешбэк 5% на заправках</CardTitle>)

    expect(screen.getByRole('heading', { level: 3, name: 'Кешбэк 5% на заправках' })).toBeTruthy()

    rerender(<CardTitle as="h2">Кешбэк 5% на заправках</CardTitle>)

    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
  })

  it('описание — абзац Body xs приглушённым цветом, тег задаёт as', () => {
    const { rerender } = render(<CardDescription>Действует до конца года</CardDescription>)

    const description = screen.getByText('Действует до конца года')
    expect(description.tagName).toBe('P')
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))

    rerender(<CardDescription as="span">Действует до конца года</CardDescription>)

    expect(screen.getByText('Действует до конца года').tagName).toBe('SPAN')
  })

  it('кнопка закрытия стоит в правом верхнем углу и называется по aria-label', () => {
    render(<CardCloseButton aria-label="Скрыть предложение" />)

    expect([...screen.getByRole('button', { name: 'Скрыть предложение' }).classList]).toEqual(
      expect.arrayContaining(['tw:absolute', 'tw:inset-e-2.5', 'tw:top-4']),
    )
  })

  it('части объединяют className со своими классами и пробрасывают HTML-атрибуты', () => {
    render(
      <Card className="tw:w-80" data-testid="card" title="Предложение">
        <CardContent className="tw:gap-2" data-testid="content" />
      </Card>,
    )

    const card = screen.getByTestId('card')
    expect(card.classList.contains('tw:w-80')).toBe(true)
    expect(card.getAttribute('title')).toBe('Предложение')
    const { classList } = screen.getByTestId('content')
    expect(classList.contains('tw:gap-2')).toBe(true)
    expect(classList.contains('tw:gap-3')).toBe(false)
  })

  it('части передают DOM-элементы в ref', () => {
    const cardRef = createRef<HTMLDivElement>()
    const contentRef = createRef<HTMLDivElement>()
    const footerRef = createRef<HTMLDivElement>()
    const headerRef = createRef<HTMLDivElement>()
    const imageRef = createRef<HTMLImageElement>()
    const titleRef = createRef<HTMLHeadingElement>()
    render(
      <Card ref={cardRef}>
        <CardImage alt="" ref={imageRef} src="card.svg" />
        <CardContent ref={contentRef}>
          <CardHeader ref={headerRef}>
            <CardTitle ref={titleRef}>Кешбэк 5% на заправках</CardTitle>
          </CardHeader>
          <CardFooter ref={footerRef} />
        </CardContent>
      </Card>,
    )

    expect(cardRef.current?.contains(imageRef.current)).toBe(true)
    expect(contentRef.current?.contains(footerRef.current)).toBe(true)
    expect(headerRef.current?.contains(titleRef.current)).toBe(true)
    expect(titleRef.current).toBe(screen.getByRole('heading'))
  })

  it('children картинки TypeScript отклоняет: у img их не бывает, и React не отрисовал бы карточку', () => {
    // @ts-expect-error текст карточки — в CardContent.
    const image = <CardImage alt="">Кешбэк 5% на заправках</CardImage>

    expect(() => render(<Card>{image}</Card>)).toThrow('img is a void element tag')
  })
})
