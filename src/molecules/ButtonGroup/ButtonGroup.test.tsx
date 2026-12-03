import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Button } from '~/atoms/Button/index.ts'

import { ButtonGroup, ButtonGroupSeparator } from './ButtonGroup.tsx'

describe('ButtonGroup', () => {
  it('по умолчанию — группа в строку: кнопки размера md, скругления только на внешних углах', () => {
    render(
      <ButtonGroup aria-label="Перевод">
        <Button>Перевести</Button>
        <Button aria-label="Другие способы перевода" iconOnly>
          <ButtonGroupSeparator />
        </Button>
      </ButtonGroup>,
    )

    const group = screen.getByRole('group', { name: 'Перевод' })
    expect(group.classList.contains('tw:inline-flex')).toBe(true)
    expect(group.classList.contains('tw:flex-col')).toBe(false)
    const button = screen.getByRole('button', { name: 'Перевести' })
    expect([...button.classList]).toEqual(
      expect.arrayContaining(['tw:h-9', 'tw:not-first:rounded-s-none', 'tw:not-last:rounded-e-none', 'tw:relative']),
    )
    // Нажатие в группе не уменьшает кнопку: на стыке появился бы зазор.
    expect(button.classList.contains('tw:active:scale-100')).toBe(true)
    expect(button.classList.contains('tw:active:scale-97')).toBe(false)
  })

  it('size задаёт размер кнопкам, а свой size кнопки его перекрывает', () => {
    render(
      <ButtonGroup size="lg">
        <Button>Оплатить картой</Button>
        <Button size="sm">Другие способы</Button>
      </ButtonGroup>,
    )

    expect(screen.getByRole('button', { name: 'Оплатить картой' }).classList.contains('tw:h-10')).toBe(true)
    expect(screen.getByRole('button', { name: 'Другие способы' }).classList.contains('tw:h-8')).toBe(true)
  })

  it('orientation="vertical" ставит кнопки в столбец и убирает скругления сверху и снизу на стыках', () => {
    render(
      <ButtonGroup orientation="vertical">
        <Button variant="secondary">Пополнить</Button>
      </ButtonGroup>,
    )

    expect(screen.getByRole('group').classList.contains('tw:flex-col')).toBe(true)
    expect([...screen.getByRole('button').classList]).toEqual(
      expect.arrayContaining(['tw:not-first:rounded-t-none', 'tw:not-last:rounded-b-none']),
    )
  })

  it.each([
    ['horizontal', ['tw:not-first:border-s-0', 'tw:not-last:border-e-0']],
    ['vertical', ['tw:not-first:border-t-0', 'tw:not-last:border-b-0']],
  ] as const)('у кнопок outline в группе %s нет рамки на стыках', (orientation, classes) => {
    render(
      <ButtonGroup orientation={orientation}>
        <Button variant="outline">PDF</Button>
        <Button variant="tertiary">Excel</Button>
      </ButtonGroup>,
    )

    expect([...screen.getByRole('button', { name: 'PDF' }).classList]).toEqual(expect.arrayContaining([...classes]))
    expect(screen.getByRole('button', { name: 'Excel' }).classList.contains(classes[0])).toBe(false)
  })

  it('fullWidth растягивает группу на ширину контейнера и делит её между кнопками поровну', () => {
    render(
      <ButtonGroup fullWidth>
        <Button>Реквизиты</Button>
      </ButtonGroup>,
    )

    const { classList } = screen.getByRole('group')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:*:flex-1', 'tw:flex', 'tw:w-full']))
    expect(classList.contains('tw:inline-flex')).toBe(false)
  })

  it('fullWidth в столбце растягивает группу, но не задаёт кнопкам flex-1: он сжал бы их по высоте', () => {
    render(
      <ButtonGroup fullWidth orientation="vertical">
        <Button>Реквизиты</Button>
      </ButtonGroup>,
    )

    const { classList } = screen.getByRole('group')
    expect([...classList]).toEqual(expect.arrayContaining(['tw:flex-col', 'tw:w-full']))
    expect(classList.contains('tw:*:flex-1')).toBe(false)
  })

  it('объединяет className и пробрасывает атрибуты и ref группы', () => {
    const ref = createRef<HTMLDivElement>()
    render(<ButtonGroup className="tw:mt-4" data-testid="group" ref={ref} />)

    const group = screen.getByTestId('group')
    expect(group.classList.contains('tw:mt-4')).toBe(true)
    expect(ref.current).toBe(group)
  })
})

describe('ButtonGroupSeparator', () => {
  it('скрыт от скринридера и стоит у начального края кнопки в строке', () => {
    render(
      <ButtonGroup>
        <Button>
          <ButtonGroupSeparator data-testid="separator" />
          Excel
        </Button>
      </ButtonGroup>,
    )

    const separator = screen.getByTestId('separator')
    expect(separator.getAttribute('aria-hidden')).toBe('true')
    expect([...separator.classList]).toEqual(
      expect.arrayContaining(['tw:-inset-s-px', 'tw:bg-current', 'tw:inset-y-2', 'tw:opacity-15', 'tw:w-px']),
    )
    expect(screen.getByRole('button', { name: 'Excel' }).textContent).toBe('Excel')
  })

  it.each([
    ['lg', 'tw:w-5'],
    ['md', 'tw:w-4.5'],
    ['sm', 'tw:w-4'],
  ] as const)('в столбце размера %s — линия по горизонтали длиной в половину высоты кнопки', (size, width) => {
    render(
      <ButtonGroup orientation="vertical" size={size}>
        <Button>
          <ButtonGroupSeparator data-testid="separator" />
          Перевести
        </Button>
      </ButtonGroup>,
    )

    expect([...screen.getByTestId('separator').classList]).toEqual(
      expect.arrayContaining(['tw:-top-px', 'tw:h-px', width]),
    )
  })

  it('вне группы — линия в строку, объединяет className и передаёт ref', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<ButtonGroupSeparator className="tw:opacity-30" data-testid="separator" ref={ref} />)

    const separator = screen.getByTestId('separator')
    expect([...separator.classList]).toEqual(expect.arrayContaining(['tw:inset-y-2', 'tw:opacity-30']))
    expect(separator.classList.contains('tw:opacity-15')).toBe(false)
    expect(ref.current).toBe(separator)
  })
})
