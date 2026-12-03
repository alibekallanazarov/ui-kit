import { createRef } from 'react'

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Link } from './Link.tsx'

describe('Link', () => {
  it('по умолчанию — ссылка со стилем Link sm в той же вкладке', () => {
    render(<Link href="#tariffs">Тарифы</Link>)

    const link = screen.getByRole('link', { name: 'Тарифы' })
    expect(link.getAttribute('href')).toBe('#tariffs')
    expect(link.hasAttribute('target')).toBe(false)
    expect(link.hasAttribute('role')).toBe(false)
    expect(link.hasAttribute('aria-disabled')).toBe(false)
    expect([...link.classList]).toEqual(expect.arrayContaining(['tw:text-sm/5', 'tw:underline']))
  })

  it('size=base задаёт стиль Link base', () => {
    render(
      <Link href="#tariffs" size="base">
        Тарифы
      </Link>,
    )

    const { classList } = screen.getByRole('link')
    expect(classList.contains('tw:text-base/6')).toBe(true)
    expect(classList.contains('tw:text-sm/5')).toBe(false)
  })

  it('external открывает новую вкладку, добавляет стрелку и сообщает о вкладке скринридеру', () => {
    render(
      <Link external href="https://cbu.uz">
        Курсы валют
      </Link>,
    )

    // Имя ссылки с пробелом перед скобкой проверяет история External в Chrome: dom-accessibility-api в jsdom без CSS
    // отбрасывает пробел в начале скрытого span.
    const link = screen.getByRole('link')
    expect(link.textContent).toBe('Курсы валют (откроется в новой вкладке)')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('disabled убирает href и оставляет роль link с aria-disabled', () => {
    render(
      <Link disabled href="#statement">
        Выписка
      </Link>,
    )

    const link = screen.getByRole('link', { name: 'Выписка' })
    expect(link.hasAttribute('href')).toBe(false)
    expect(link.getAttribute('aria-disabled')).toBe('true')
  })

  it('disabled с external не открывает новую вкладку и не обещает её скринридеру, стрелка остаётся', () => {
    render(
      <Link disabled external href="https://cbu.uz">
        Курсы валют
      </Link>,
    )

    const link = screen.getByRole('link')
    expect(link.textContent).toBe('Курсы валют')
    expect(link.hasAttribute('target')).toBe(false)
    expect(link.hasAttribute('rel')).toBe(false)
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('disabled убирает атрибуты перехода потребителя: у a без href HTML их не допускает', () => {
    render(
      <Link
        disabled
        download
        href="/statement.pdf"
        hrefLang="ru"
        ping="/track"
        referrerPolicy="no-referrer"
        rel="noopener"
        target="_blank"
        type="application/pdf"
      >
        Выписка
      </Link>,
    )

    const link = screen.getByRole('link')
    for (const attribute of ['download', 'href', 'hreflang', 'ping', 'referrerpolicy', 'rel', 'target', 'type']) {
      expect(link.hasAttribute(attribute)).toBe(false)
    }
    expect(link.textContent).toBe('Выписка')
  })

  // fireEvent, а не userEvent: щелчок скринридера в режиме просмотра приходит событием click в обход pointer-events.
  it.each([
    [false, 1],
    [true, 0],
  ])('disabled=%s: щелчок вызывает onClick %i раз', (disabled, calls) => {
    const onClick = vi.fn()
    render(
      <Link disabled={disabled} href="#statement" onClick={onClick}>
        Выписка
      </Link>,
    )

    fireEvent.click(screen.getByRole('link'))

    expect(onClick).toHaveBeenCalledTimes(calls)
  })

  it('объединяет className со своими классами, и класс из className перекрывает конфликтующий', () => {
    render(
      <Link className="tw:px-0" href="#tariffs">
        Тарифы
      </Link>,
    )

    const { classList } = screen.getByRole('link')
    expect(classList.contains('tw:px-0')).toBe(true)
    expect(classList.contains('tw:px-0.5')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты, в том числе target и rel поверх external', () => {
    render(
      <Link download external href="/statement.pdf" rel="noopener" target="_self">
        Выписка
      </Link>,
    )

    const link = screen.getByRole('link')
    expect(link.hasAttribute('download')).toBe(true)
    expect(link.getAttribute('rel')).toBe('noopener')
    expect(link.getAttribute('target')).toBe('_self')
    // Новая вкладка не откроется, и скрытый текст о ней не нужен.
    expect(link.textContent).toBe('Выписка')
  })

  it('сообщает скринридеру о новой вкладке и при своём target="_blank" без external', () => {
    render(
      <Link href="/statement.pdf" target="_blank">
        Выписка
      </Link>,
    )

    expect(screen.getByRole('link').textContent).toBe('Выписка (откроется в новой вкладке)')
  })

  it('передаёт DOM-элемент в ref', () => {
    const ref = createRef<HTMLAnchorElement>()
    render(
      <Link href="#tariffs" ref={ref}>
        Тарифы
      </Link>,
    )

    expect(ref.current).toBe(screen.getByRole('link'))
  })
})
