import { createRef } from 'react'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { I18nProvider } from 'react-aria-components/I18nProvider'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Tooltip, TooltipTrigger } from './Tooltip.tsx'
import type { TooltipProps } from './Tooltip.types.ts'

// Подсказка, открытая с первого рендера. В jsdom у элементов нет размеров, места хватает, и React Aria оставляет
// подсказку над кнопкой (положение по умолчанию top): отступ от неё — style.bottom.
const renderOpenTooltip = (props: TooltipProps = {}): ReturnType<typeof render> =>
  render(
    <TooltipTrigger open>
      <button type="button">Скопировать номер счёта</button>
      <Tooltip {...props}>Скопировать номер счёта</Tooltip>
    </TooltipTrigger>,
  )

// Подменённые часы идут на ms вперёд.
const wait = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

afterEach(() => {
  vi.useRealTimers()
})

describe('Tooltip', () => {
  // Первым в файле: пока недавно была открыта другая подсказка, React Aria показывает следующую без задержки.
  it('delay и closeDelay задают задержки появления и исчезновения при наведении', () => {
    vi.useFakeTimers()
    render(
      <TooltipTrigger closeDelay={200} delay={300}>
        <button type="button">Скопировать</button>
        <Tooltip>Скопировать номер счёта</Tooltip>
      </TooltipTrigger>,
    )
    const button = screen.getByRole('button')

    // Подсказку показывает только указатель: React Aria отличает его от фокуса по последнему событию страницы.
    fireEvent.pointerMove(document.body, { pointerType: 'mouse' })
    fireEvent.pointerEnter(button, { pointerType: 'mouse' })
    wait(299)

    expect(screen.queryByRole('tooltip')).toBeNull()

    wait(1)

    expect(screen.queryByRole('tooltip')).not.toBeNull()

    fireEvent.pointerLeave(button, { pointerType: 'mouse' })
    wait(199)

    expect(screen.queryByRole('tooltip')).not.toBeNull()

    wait(1)

    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('TooltipTrigger открывает подсказку фокусом с клавиатуры и закрывает её по Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <TooltipTrigger onOpenChange={onOpenChange}>
        <button type="button">Скопировать</button>
        <Tooltip>Скопировать номер счёта</Tooltip>
      </TooltipTrigger>,
    )
    const button = screen.getByRole('button', { name: 'Скопировать' })

    await user.tab()

    const tooltip = screen.getByRole('tooltip', { name: 'Скопировать номер счёта' })
    expect(button.getAttribute('aria-describedby')).toBe(tooltip.id)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(button.hasAttribute('aria-describedby')).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('любая клавиша в элементе закрывает подсказку, как нажатие', async () => {
    const user = userEvent.setup()
    render(
      <TooltipTrigger>
        <input aria-label="Сумма перевода" />
        <Tooltip>Перевод без комиссии</Tooltip>
      </TooltipTrigger>,
    )

    await user.tab()

    expect(screen.getByRole('tooltip')).toBeTruthy()

    await user.keyboard('5')

    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('ссылка на открытую подсказку дополняет aria-describedby элемента, ref элемента сохраняется', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <TooltipTrigger open>
        <button aria-describedby="fee" ref={ref} type="button">
          Перевести
        </button>
        <Tooltip>Перевод по номеру телефона</Tooltip>
      </TooltipTrigger>,
    )

    const button = screen.getByRole('button')
    expect(button.getAttribute('aria-describedby')).toBe(`${screen.getByRole('tooltip').id} fee`)
    expect(ref.current).toBe(button)
  })

  // Новый key при открытии подсказки создал бы элемент заново, и фокус ушёл бы на body.
  it('открытая подсказка сохраняет key элемента со своим aria-describedby: он остаётся тем же и в фокусе', async () => {
    const user = userEvent.setup()
    render(
      <TooltipTrigger>
        <button aria-describedby="fee" key="transfer" type="button">
          Перевести
        </button>
        <Tooltip>Перевод по номеру телефона</Tooltip>
      </TooltipTrigger>,
    )
    const button = screen.getByRole('button')

    await user.tab()

    expect(screen.getByRole('tooltip')).toBeDefined()
    expect(screen.getByRole('button')).toBe(button)
    expect(document.activeElement).toBe(button)
  })

  it('пустой aria-describedby элемента не стирает ссылку на открытую подсказку', () => {
    // Условная ссылка на описание, которого сейчас нет: пустая строка, а не undefined.
    const hasFee = false
    render(
      <TooltipTrigger open>
        <button aria-describedby={hasFee ? 'fee' : ''} type="button">
          Перевести
        </button>
        <Tooltip>Перевод по номеру телефона</Tooltip>
      </TooltipTrigger>,
    )

    expect(screen.getByRole('button').getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id)
  })

  it('disabled не показывает подсказку, а элемент получает фокус', async () => {
    const user = userEvent.setup()
    render(
      <TooltipTrigger disabled>
        <button type="button">Скопировать</button>
        <Tooltip>Скопировать номер счёта</Tooltip>
      </TooltipTrigger>,
    )

    await user.tab()

    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Скопировать' }))
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  // У заблокированного элемента Focusable не ставит tabIndex (Link без href не попадает в порядок Tab) и не
  // предупреждает, что элемент не получает фокус.
  it('заблокированный элемент не получает tabIndex и не вызывает предупреждений', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    render(
      <TooltipTrigger>
        <button disabled type="button">
          Перевести
        </button>
        <Tooltip>Заполните сумму перевода</Tooltip>
      </TooltipTrigger>,
    )

    expect(screen.getByRole('button', { name: 'Перевести' }).hasAttribute('tabindex')).toBe(false)
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    ['focus', false],
    ['hover', true],
  ] as const)('trigger=%s: наведение открывает подсказку — %s', async (trigger, opens) => {
    const user = userEvent.setup()
    render(
      <TooltipTrigger delay={0} trigger={trigger}>
        <button type="button">Скопировать</button>
        <Tooltip>Скопировать номер счёта</Tooltip>
      </TooltipTrigger>,
    )

    // Указатель сначала проходит по странице: React Aria открывает подсказку наведением, только если последний ввод —
    // движение указателя.
    await user.hover(document.body)
    await user.hover(screen.getByRole('button'))

    expect(screen.queryByRole('tooltip') !== null).toBe(opens)
  })

  it('defaultOpen открывает подсказку при первом рендере', () => {
    render(
      <TooltipTrigger defaultOpen>
        <button type="button">Скопировать</button>
        <Tooltip>Скопировать номер счёта</Tooltip>
      </TooltipTrigger>,
    )

    expect(screen.getByRole('tooltip', { name: 'Скопировать номер счёта' })).toBeTruthy()
  })

  it('placement=start в локали справа налево — справа от элемента', () => {
    render(
      <I18nProvider locale="ar-AE">
        <TooltipTrigger open>
          <button type="button">Скопировать</button>
          <Tooltip placement="start">Скопировать номер счёта</Tooltip>
        </TooltipTrigger>
      </I18nProvider>,
    )

    expect(screen.getByRole('tooltip').getAttribute('data-placement')).toBe('right')
  })

  it('по умолчанию — обычный стиль без стрелки в 3px от элемента', () => {
    renderOpenTooltip()

    const tooltip = screen.getByRole('tooltip')
    expect([...tooltip.classList]).toEqual(expect.arrayContaining(['tw:bg-overlay', 'tw:text-foreground-overlay']))
    expect(tooltip.classList.contains('tw:bg-foreground-overlay')).toBe(false)
    expect(tooltip.children).toHaveLength(0)
    expect(tooltip.style.bottom).toBe('3px')
  })

  it('inverse задаёт инверсный стиль подсказке и стрелке, showArrow — стрелку в 7px от элемента', () => {
    renderOpenTooltip({ inverse: true, showArrow: true })

    const tooltip = screen.getByRole('tooltip')
    const arrow = tooltip.firstElementChild?.firstElementChild
    expect([...tooltip.classList]).toEqual(expect.arrayContaining(['tw:bg-foreground-overlay', 'tw:text-overlay']))
    expect(tooltip.classList.contains('tw:bg-overlay')).toBe(false)
    expect(arrow?.classList.contains('tw:bg-foreground-overlay')).toBe(true)
    expect(tooltip.style.bottom).toBe('7px')
  })

  it('offset задаёт отступ от элемента и со стрелкой', () => {
    renderOpenTooltip({ offset: 12, showArrow: true })

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.firstElementChild?.firstElementChild?.classList.contains('tw:bg-overlay')).toBe(true)
    expect(tooltip.style.bottom).toBe('12px')
  })

  it('передаёт className, ref и атрибуты элементу подсказки', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <TooltipTrigger open>
        <button type="button">Скопировать номер счёта</button>
        <Tooltip className="tw:max-w-60" data-testid="tooltip" ref={ref}>
          Скопировать номер счёта
        </Tooltip>
      </TooltipTrigger>,
    )

    const tooltip = screen.getByTestId('tooltip')
    expect(ref.current).toBe(tooltip)
    expect([...tooltip.classList]).toEqual(expect.arrayContaining(['tw:max-w-60', 'tw:rounded-xl']))
    expect(tooltip.classList.contains('tw:max-w-xs')).toBe(false)
  })

  it('имя подсказки TypeScript отклоняет: оно подменило бы её текст', () => {
    render(
      <>
        <TooltipTrigger open>
          <button type="button">Скопировать</button>
          {/* @ts-expect-error скринридер читает текст подсказки. */}
          <Tooltip aria-label="Номер счёта">Скопировать номер счёта</Tooltip>
        </TooltipTrigger>
        <TooltipTrigger open>
          <button id="share" type="button">
            Поделиться
          </button>
          {/* @ts-expect-error скринридер читает текст подсказки. */}
          <Tooltip aria-labelledby="share">Отправить номер счёта</Tooltip>
        </TooltipTrigger>
      </>,
    )

    expect(screen.queryByRole('tooltip', { name: 'Номер счёта' })).not.toBeNull()
    expect(screen.queryByRole('tooltip', { name: 'Поделиться' })).not.toBeNull()
  })
})
