import { createRef } from 'react'
import { createPortal } from 'react-dom'

import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { toast, ToastQueue } from './Toast.queue.ts'
import {
  Toast,
  ToastActionButton,
  ToastCloseButton,
  ToastContent,
  ToastDescription,
  ToastIndicator,
  ToastRegion,
  ToastTitle,
} from './Toast.tsx'

// Уведомления общей очереди переживают тест: закрываются после каждого; часы снова настоящие, а подменённый
// document.startViewTransition убран, даже если проверка в тесте упала (matchMedia и ViewTransition снимает
// unstubGlobals).
afterEach(() => {
  act(() => {
    toast.clear()
  })
  vi.useRealTimers()
  Reflect.deleteProperty(document, 'startViewTransition')
})

// Наведение и уход указателя мыши: с подменёнными часами userEvent ждал бы настоящих.
const hoverAndLeave = (element: HTMLElement): void => {
  fireEvent.pointerMove(document.body, { pointerType: 'mouse' })
  fireEvent.pointerEnter(element, { pointerType: 'mouse' })
  fireEvent.pointerLeave(element, { pointerType: 'mouse' })
}

describe('Toast', () => {
  it('toast показывает уведомление из содержимого в области-ориентире, кнопка закрытия закрывает его', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<ToastRegion />)

    act(() => {
      toast('Шаблон сохранён', { description: 'Он появится в разделе «Платежи»', onClose })
    })

    const region = screen.getByRole('region')
    const notification = screen.getByRole('alertdialog', { name: 'Шаблон сохранён' })
    expect(region.contains(notification)).toBe(true)
    expect([...region.classList]).toEqual(expect.arrayContaining(['tw:bottom-4', 'tw:flex-col-reverse']))
    expect(notification.getAttribute('aria-describedby')).toBe(screen.getByText('Он появится в разделе «Платежи»').id)
    expect([...notification.classList]).toEqual(
      expect.arrayContaining(['tw:[view-transition-class:tw-toast_tw-toast-bottom]', 'tw:text-foreground-overlay']),
    )
    expect(notification.style.viewTransitionName).not.toBe('')
    expect(notification.querySelector('[aria-hidden="true"] > svg')).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Закрыть уведомление' }))

    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it.each([
    ['danger', toast.danger, 'tw:text-danger-soft-foreground', 'tw:bg-danger'],
    ['info', toast.info, 'tw:text-accent-soft-foreground', 'tw:bg-accent'],
    ['success', toast.success, 'tw:text-success-soft-foreground', 'tw:bg-success'],
    ['warning', toast.warning, 'tw:text-warning-soft-foreground', 'tw:bg-warning'],
  ])('toast.%s задаёт тип: цвет заголовка и кнопки действия', (_name, show, titleClass, actionClass) => {
    render(<ToastRegion />)

    act(() => {
      show('Перевод отправлен', { actionProps: { children: 'Чек' } })
    })

    expect(screen.getByRole('alertdialog').classList.contains(titleClass)).toBe(true)
    expect(screen.getByRole('button', { name: 'Чек' }).classList.contains(actionClass)).toBe(true)
  })

  it('у типа default кнопка действия — tertiary, без подписи кнопки нет', () => {
    render(<ToastRegion />)

    act(() => {
      toast('Курс обновлён', { actionProps: { children: 'Обменять' } })
      toast('Карта сохранена', { actionProps: { onClick: vi.fn() } })
    })

    expect(screen.getByRole('button', { name: 'Обменять' }).classList.contains('tw:bg-default')).toBe(true)
    expect(
      within(screen.getByRole('alertdialog', { name: 'Карта сохранена' }))
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Закрыть уведомление'])
  })

  it('indicator заменяет иконку типа, false, null и пустая строка убирают её вместе с блоком', () => {
    // Своя очередь на 4 видимых уведомления: в общей видны только 3.
    const queue = new ToastQueue({ maxVisibleToasts: 4 })
    render(<ToastRegion queue={queue} />)

    act(() => {
      queue.add({ indicator: <svg data-testid="user-icon" />, title: 'Запрос перевода' })
      queue.add({ indicator: null, title: 'Сервис недоступен' })
      queue.add({ indicator: false, title: 'Лимит обновлён' })
      queue.add({ indicator: '', title: 'Курс обновлён' })
    })

    expect(screen.getByTestId('user-icon').parentElement?.getAttribute('aria-hidden')).toBe('true')
    for (const name of ['Курс обновлён', 'Лимит обновлён', 'Сервис недоступен']) {
      expect(screen.getByRole('alertdialog', { name }).querySelector('[aria-hidden="true"]:not(button *)')).toBeNull()
    }
  })

  it('закрывается через 5 секунд по умолчанию, с timeout 0 — не закрывается', () => {
    vi.useFakeTimers()
    render(<ToastRegion />)

    act(() => {
      toast('Перевод отправлен')
      toast('Вход с нового устройства', { timeout: 0 })
    })
    act(() => {
      vi.advanceTimersByTime(5000)
    })

    expect(screen.getAllByRole('alertdialog')).toHaveLength(1)
    expect(screen.getByRole('alertdialog', { name: 'Вход с нового устройства' })).toBeDefined()
  })

  it('с кнопкой действия не закрывается само, пока не задан свой timeout', () => {
    vi.useFakeTimers()
    render(<ToastRegion />)

    act(() => {
      toast('Алишер просит перевод', { actionProps: { children: 'Перевести' } })
      toast('Курс обновлён', { actionProps: { children: 'Обменять' }, timeout: 3000 })
    })
    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    expect(screen.getAllByRole('alertdialog')).toHaveLength(1)
    expect(screen.getByRole('alertdialog', { name: 'Алишер просит перевод' })).toBeDefined()
  })

  it('pauseAll и resumeAll останавливают и возобновляют тайм-ауты, close закрывает уведомление по ключу', () => {
    vi.useFakeTimers()
    render(<ToastRegion />)
    let key = ''
    act(() => {
      key = toast('Перевод отправлен')
    })

    act(() => {
      toast.pauseAll()
      vi.advanceTimersByTime(6000)
    })

    expect(screen.getByRole('alertdialog')).toBeDefined()

    act(() => {
      toast.resumeAll()
      vi.advanceTimersByTime(4000)
    })

    expect(screen.getByRole('alertdialog')).toBeDefined()

    act(() => {
      toast.close(key)
    })

    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('ToastQueue показывает maxVisibleToasts самых новых уведомлений, старые ждут в очереди', () => {
    const queue = new ToastQueue({ maxVisibleToasts: 1 })
    render(<ToastRegion queue={queue} />)

    act(() => {
      queue.add({ title: 'Первый перевод' })
      queue.add({ title: 'Второй перевод' })
    })

    expect(screen.getAllByRole('alertdialog')).toHaveLength(1)
    expect(screen.getByRole('alertdialog', { name: 'Второй перевод' })).toBeDefined()
  })

  it('placement ставит область у края, уведомление выезжает от него; className и ref — области', () => {
    const ref = createRef<HTMLDivElement>()
    render(<ToastRegion className="tw:w-96" placement="top start" ref={ref} />)

    act(() => {
      toast('Карта сохранена')
    })

    const region = screen.getByRole('region')
    expect(ref.current).toBe(region)
    expect([...region.classList]).toEqual(
      expect.arrayContaining(['tw:flex-col', 'tw:inset-s-4', 'tw:top-4', 'tw:w-96']),
    )
    expect(region.classList.contains('tw:w-115')).toBe(false)
    expect(screen.getByRole('alertdialog').classList.contains('tw:[view-transition-class:tw-toast_tw-toast-top]')).toBe(
      true,
    )
  })

  it('части передают className, ref и атрибуты; variant у Toast и кнопки действия перекрывает тип', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const queue = new ToastQueue()
    const toastRef = createRef<HTMLDivElement>()
    render(
      <ToastRegion queue={queue}>
        {({ toast: item }) => (
          <Toast className="tw:w-80" ref={toastRef} style={{ maxWidth: 320 }} toast={item} variant="warning">
            <ToastIndicator className="tw:p-1" data-testid="indicator" />
            <ToastContent className="tw:gap-1" data-testid="content">
              <ToastTitle className="tw:text-base">{item.content.title}</ToastTitle>
              <ToastDescription className="tw:text-xs">Повысьте лимит в приложении</ToastDescription>
            </ToastContent>
            <ToastActionButton className="tw:ms-4" variant="ghost">
              Повысить
            </ToastActionButton>
            <ToastCloseButton aria-label="Скрыть предупреждение" className="tw:top-0" onClick={onClick} />
          </Toast>
        )}
      </ToastRegion>,
    )

    act(() => {
      queue.add({ title: 'Лимит почти исчерпан', variant: 'success' })
    })

    const notification = screen.getByRole('alertdialog', { name: 'Лимит почти исчерпан' })
    expect(toastRef.current).toBe(notification)
    expect([...notification.classList]).toEqual(expect.arrayContaining(['tw:text-warning-soft-foreground', 'tw:w-80']))
    expect(notification.style.maxWidth).toBe('320px')
    expect(screen.getByTestId('indicator').classList.contains('tw:p-1')).toBe(true)
    expect(screen.getByTestId('content').classList.contains('tw:gap-1')).toBe(true)
    expect(screen.getByText('Лимит почти исчерпан').classList.contains('tw:text-base')).toBe(true)
    expect(screen.getByText('Повысьте лимит в приложении').classList.contains('tw:text-xs')).toBe(true)
    const action = screen.getByRole('button', { name: 'Повысить' })
    expect([...action.classList]).toEqual(expect.arrayContaining(['tw:hover:bg-default', 'tw:ms-4']))
    expect(action.classList.contains('tw:bg-warning')).toBe(false)

    await user.click(screen.getByRole('button', { name: 'Скрыть предупреждение' }))

    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  // Нажатая кнопка исчезает вместе с уведомлением без события blur: если React Aria считала бы, что фокус остался в
  // области, уход указателя больше не запускал бы тайм-ауты.
  it.each(['Закрыть уведомление', 'Перевести'])(
    'после закрытия кнопкой «%s» следующее уведомление закрывается само и после наведения',
    async (name) => {
      const user = userEvent.setup()
      render(<ToastRegion />)
      act(() => {
        toast('Алишер просит перевод', { actionProps: { children: 'Перевести', onClick: toast.clear } })
      })
      // Щелчок по тексту переводит фокус в область.
      await user.click(screen.getByText('Алишер просит перевод'))
      await user.click(screen.getByRole('button', { name }))
      vi.useFakeTimers()
      act(() => {
        toast('Перевод отправлен')
      })

      hoverAndLeave(screen.getByRole('alertdialog'))
      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(screen.queryByRole('alertdialog')).toBeNull()
    },
  )

  it.each(['Закрыть уведомление', 'Открыть'])(
    'щелчок по кнопке «%s», которая закрывает уведомление, не останавливает тайм-аут соседнего',
    async (name) => {
      const user = userEvent.setup()
      render(<ToastRegion />)
      act(() => {
        toast('Перевод отправлен')
        const key = toast('Чек готов', {
          actionProps: {
            children: 'Открыть',
            onClick: () => {
              toast.close(key)
            },
          },
        })
      })
      const notification = screen.getByRole('alertdialog', { name: 'Чек готов' })
      await user.click(within(notification).getByRole('button', { name }))
      vi.useFakeTimers()

      hoverAndLeave(screen.getByRole('alertdialog'))
      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(screen.queryByRole('alertdialog')).toBeNull()
    },
  )

  // Свои обработчики дополняют защиту от перехода фокуса, а не заменяют её. Кнопка окна, открытого из уведомления, в
  // нём не лежит, хотя события React от неё доходят до уведомления.
  it.each([
    ['Закрыть уведомление', false],
    ['Открыть', false],
    ['Подробнее', false],
    ['Кнопка окна', true],
  ])('нажатие кнопки «%s» переводит на неё фокус: %s', async (name, isFocused) => {
    const user = userEvent.setup()
    const onButtonMouseDown = vi.fn()
    const onToastMouseDown = vi.fn()
    render(
      <ToastRegion>
        {({ toast: item }) => (
          <Toast onMouseDown={onToastMouseDown} toast={item}>
            <ToastContent>
              <ToastTitle>{item.content.title}</ToastTitle>
            </ToastContent>
            <button onMouseDown={onButtonMouseDown} type="button">
              Подробнее
            </button>
            <ToastActionButton onMouseDown={onButtonMouseDown}>Открыть</ToastActionButton>
            <ToastCloseButton onMouseDown={onButtonMouseDown} />
            {createPortal(
              <button onMouseDown={onButtonMouseDown} type="button">
                Кнопка окна
              </button>,
              document.body,
            )}
          </Toast>
        )}
      </ToastRegion>,
    )
    act(() => {
      toast('Чек готов')
    })
    const button = screen.getByRole('button', { name })

    await user.pointer({ keys: '[MouseLeft>]', target: button })

    expect(onButtonMouseDown).toHaveBeenCalledOnce()
    expect(onToastMouseDown).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(isFocused ? button : document.body)
  })

  it('ToastCloseButton вне области ничего не закрывает', async () => {
    const user = userEvent.setup()
    render(<ToastCloseButton />)

    await user.click(screen.getByRole('button', { name: 'Закрыть уведомление' }))

    expect(screen.getByRole('button', { name: 'Закрыть уведомление' })).toBeDefined()
  })

  it('меняет уведомления внутри View Transition с типом tw-toast, а при уменьшении движения — сразу', () => {
    // Пропущенный переход: изменение применено, а ready отклонён — отказ не должен стать необработанной ошибкой.
    const startViewTransition = vi.fn(({ update }: { types: string[]; update: () => void }) => {
      update()
      return { ready: Promise.reject(new DOMException('Transition was skipped', 'AbortError')) }
    })
    const matchMedia = vi.fn(() => ({ matches: false }))
    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: startViewTransition })
    vi.stubGlobal('matchMedia', matchMedia)
    vi.stubGlobal('ViewTransition', { prototype: { types: undefined } })
    render(<ToastRegion />)

    act(() => {
      toast('Перевод отправлен')
    })

    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(startViewTransition.mock.calls[0]?.[0].types).toEqual(['tw-toast'])
    expect(screen.getByRole('alertdialog')).toBeDefined()

    matchMedia.mockReturnValue({ matches: true })
    act(() => {
      toast.clear()
    })

    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  // Без типов переходов анимацию не ограничить уведомлениями: она сняла бы всю страницу.
  it('без поддержки типов переходов меняет уведомления сразу', () => {
    const startViewTransition = vi.fn()
    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: startViewTransition })
    vi.stubGlobal('ViewTransition', { prototype: {} })
    render(<ToastRegion />)

    act(() => {
      toast('Перевод отправлен')
    })

    expect(startViewTransition).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog')).toBeDefined()
  })

  it.each(['', null])('описание %o не выводится', (description) => {
    render(<ToastRegion />)

    act(() => {
      toast('Карта сохранена', { description })
    })

    const notification = screen.getByRole('alertdialog')
    expect(notification.hasAttribute('aria-describedby')).toBe(false)
    expect(notification.querySelector('[slot=description]')).toBeNull()
  })

  it('clear закрывает все уведомления, не вызывая onClose', () => {
    const onClose = vi.fn()
    render(<ToastRegion />)
    act(() => {
      toast('Перевод отправлен', { onClose })
    })

    act(() => {
      toast.clear()
    })

    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('aria-labelledby области TypeScript отклоняет: React Aria его отбрасывает, имя задаёт aria-label', () => {
    render(
      <>
        <h2 id="notifications">Уведомления банка</h2>
        {/* @ts-expect-error имя области — aria-label. */}
        <ToastRegion aria-labelledby="notifications" />
      </>,
    )
    act(() => {
      toast('Перевод отправлен')
    })

    expect(screen.getByRole('region').hasAttribute('aria-labelledby')).toBe(false)
  })
})
