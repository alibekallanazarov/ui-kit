import { createRef } from 'react'

import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { Tab, TabList, TabPanel, Tabs, TabSeparator } from './Tabs.tsx'
import type { TabsProps } from './Tabs.types.ts'

// В jsdom нет ResizeObserver и Web Animations API. Заглушка ResizeObserver отдаёт disconnect, чтобы проверить отписку;
// getAnimations нужен индикатору (SharedElement React Aria ждёт конца своих переходов).
const disconnect = vi.fn()
const getAnimations = (): Animation[] => []

class ResizeObserverStub {
  disconnect = disconnect
  observe = vi.fn()
  unobserve = vi.fn()
}

// Вкладки периода выписки с панелями.
const renderTabs = (props: Omit<TabsProps, 'children'> = {}): ReturnType<typeof render> =>
  render(
    <Tabs {...props}>
      <TabList aria-label="Период выписки">
        <Tab id="day">День</Tab>
        <Tab id="week">
          <TabSeparator data-testid="separator" />
          Неделя
        </Tab>
        <Tab disabled id="month">
          Месяц
        </Tab>
      </TabList>
      <TabPanel id="day">Операции за день</TabPanel>
      <TabPanel id="week">Операции за неделю</TabPanel>
      <TabPanel id="month">Операции за месяц</TabPanel>
    </Tabs>,
  )

// Задаёт списку размеры прокрутки (в jsdom они нулевые) и сообщает о прокрутке.
const setScroll = (
  list: HTMLElement,
  sizes: Partial<
    Record<'clientHeight' | 'clientWidth' | 'scrollHeight' | 'scrollLeft' | 'scrollTop' | 'scrollWidth', number>
  >,
): void => {
  for (const [name, value] of Object.entries(sizes)) {
    Object.defineProperty(list, name, { configurable: true, value })
  }
  fireEvent.scroll(list)
}

describe('Tabs', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub)
    Element.prototype.getAnimations = getAnimations
  })

  afterEach(() => {
    // @ts-expect-error -- в jsdom метода нет, заглушка удаляется после теста.
    delete Element.prototype.getAnimations
  })

  it('по умолчанию — primary в строку шириной с вкладки, выбрана первая вкладка и видна её панель', () => {
    renderTabs()

    const list = screen.getByRole('tablist', { name: 'Период выписки' })
    expect(list.getAttribute('aria-orientation')).toBe('horizontal')
    const container = list.parentElement
    expect([...(container?.classList ?? [])]).toEqual(
      expect.arrayContaining(['tw:bg-default', 'tw:rounded-3xl', 'tw:self-start']),
    )
    expect(container?.parentElement?.classList.contains('tw:flex-col')).toBe(true)
    const day = screen.getByRole('tab', { name: 'День' })
    expect(day.getAttribute('aria-selected')).toBe('true')
    expect([...day.classList]).toEqual(
      expect.arrayContaining(['tw:justify-center', 'tw:not-first:-ms-1.5', 'tw:py-1', 'tw:rounded-3xl', 'tw:shrink-0']),
    )
    expect(screen.getByRole('tabpanel', { name: 'День' }).textContent).toBe('Операции за день')
    expect(screen.getByTestId('separator').classList.contains('tw:w-px')).toBe(true)
  })

  it('вкладка только с иконкой называется своим aria-label', () => {
    render(
      <Tabs>
        <TabList aria-label="Способ оплаты">
          <Tab aria-label="Картой" id="card">
            <svg aria-hidden="true" />
          </Tab>
        </TabList>
        <TabPanel id="card">Оплата картой</TabPanel>
      </Tabs>,
    )

    expect(screen.getByRole('tab', { name: 'Картой' })).toBeTruthy()
  })

  it('выбирает вкладку щелчком и стрелками, пропуская заблокированную', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    renderTabs({ onSelectionChange })

    await user.click(screen.getByRole('tab', { name: 'Неделя' }))

    expect(onSelectionChange).toHaveBeenLastCalledWith('week')
    expect(screen.getByRole('tabpanel').textContent).toBe('Операции за неделю')

    await user.keyboard('{ArrowRight}')

    expect(screen.getByRole('tab', { name: 'Месяц' }).getAttribute('aria-disabled')).toBe('true')
    expect(screen.getByRole('tab', { name: 'День' }).getAttribute('aria-selected')).toBe('true')
  })

  it('selectedKey управляет выбором, keyboardActivation manual выбирает вкладку только по Enter', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    renderTabs({ keyboardActivation: 'manual', onSelectionChange, selectedKey: 'week' })

    expect(screen.getByRole('tab', { name: 'Неделя' }).getAttribute('aria-selected')).toBe('true')

    await user.tab()
    await user.keyboard('{ArrowLeft}')

    expect(onSelectionChange).not.toHaveBeenCalled()

    await user.keyboard('{Enter}')

    expect(onSelectionChange).toHaveBeenLastCalledWith('day')
    expect(screen.getByRole('tab', { name: 'Неделя' }).getAttribute('aria-selected')).toBe('true')
  })

  it('disabled блокирует все вкладки', () => {
    renderTabs({ disabled: true })

    for (const tab of screen.getAllByRole('tab')) {
      expect(tab.getAttribute('aria-disabled')).toBe('true')
    }
  })

  it('secondary — линия под списком и без разделителей; fullWidth растягивает список и вкладки', () => {
    renderTabs({ align: 'start', fullWidth: true, variant: 'secondary' })

    const list = screen.getByRole('tablist')
    expect(list.classList.contains('tw:-mb-px')).toBe(true)
    expect([...(list.parentElement?.classList ?? [])]).toEqual(
      expect.arrayContaining(['tw:border-b', 'tw:border-border']),
    )
    expect(list.parentElement?.classList.contains('tw:self-start')).toBe(false)
    const day = screen.getByRole('tab', { name: 'День' })
    expect([...day.classList]).toEqual(expect.arrayContaining(['tw:flex-1', 'tw:justify-start', 'tw:pt-1']))
    expect(day.classList.contains('tw:not-first:-ms-1.5')).toBe(false)
    expect(screen.queryByTestId('separator')).toBeNull()
  })

  it('vertical — список в столбец слева от панели; stacked ставит иконку над подписью', () => {
    renderTabs({ align: 'end', fullWidth: true, orientation: 'vertical', stacked: true })

    const list = screen.getByRole('tablist')
    expect(list.getAttribute('aria-orientation')).toBe('vertical')
    expect(list.parentElement?.classList.contains('tw:self-start')).toBe(true)
    expect(list.parentElement?.parentElement?.classList.contains('tw:flex-row')).toBe(true)
    const day = screen.getByRole('tab', { name: 'День' })
    expect([...day.classList]).toEqual(expect.arrayContaining(['tw:flex-col', 'tw:items-end', 'tw:py-3']))
    expect(day.classList.contains('tw:flex-1')).toBe(false)
    expect(screen.getByTestId('separator').classList.contains('tw:h-px')).toBe(true)
  })

  it('шевроны прокручивают переполненный список на 80% ширины, не дальше края, и исчезают у края', () => {
    renderTabs()
    const list = screen.getByRole('tablist')
    const scrollTo = vi.fn()
    list.scrollTo = scrollTo

    expect(document.querySelectorAll('button')).toHaveLength(0)

    setScroll(list, { clientWidth: 200, scrollLeft: 0, scrollWidth: 500 })
    const [next] = document.querySelectorAll('button')
    expect(document.querySelectorAll('button')).toHaveLength(1)

    next?.click()
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 160 })

    setScroll(list, { scrollLeft: 250 })
    expect(document.querySelectorAll('button')).toHaveLength(2)

    document.querySelectorAll('button')[1]?.click()
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 300 })

    setScroll(list, { scrollLeft: 300 })
    const [previous] = document.querySelectorAll('button')
    expect(document.querySelectorAll('button')).toHaveLength(1)

    previous?.click()
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 140 })
  })

  it('в направлении справа налево шеврон «вперёд» прокручивает влево', () => {
    renderTabs()
    const list = screen.getByRole('tablist')
    const scrollTo = vi.fn()
    list.scrollTo = scrollTo
    list.style.direction = 'rtl'

    setScroll(list, { clientWidth: 200, scrollLeft: 0, scrollWidth: 500 })
    document.querySelector('button')?.click()

    expect(scrollTo).toHaveBeenLastCalledWith({ left: -160 })
  })

  it('вертикальный список прокручивается по высоте, не дальше края', () => {
    renderTabs({ orientation: 'vertical' })
    const list = screen.getByRole('tablist')
    const scrollTo = vi.fn()
    list.scrollTo = scrollTo

    setScroll(list, { clientHeight: 100, scrollHeight: 300, scrollTop: 50 })
    expect(document.querySelectorAll('button')).toHaveLength(2)

    document.querySelector('button')?.click()
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
  })

  it('при размонтировании отписывается от размеров и прокрутки', () => {
    const { unmount } = renderTabs()
    const list = screen.getByRole('tablist')
    const removeEventListener = vi.spyOn(list, 'removeEventListener')
    const disconnectMutations = vi.spyOn(MutationObserver.prototype, 'disconnect')
    // disconnect вызывается и при каждой переподписке на вкладки; здесь важен вызов при размонтировании.
    const disconnectCalls = disconnect.mock.calls.length

    unmount()

    expect(disconnect).toHaveBeenCalledTimes(disconnectCalls + 1)
    expect(disconnectMutations).toHaveBeenCalled()
    expect(removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function))
    expect(removeEventListener).toHaveBeenCalledWith('scrollend', expect.any(Function))
  })

  it('передаёт ref, className и атрибуты частям', () => {
    const rootRef = createRef<HTMLDivElement>()
    const tabRef = createRef<HTMLDivElement>()
    const panelRef = createRef<HTMLDivElement>()
    render(
      <Tabs className="root" data-testid="root" ref={rootRef}>
        <TabList className="list" data-testid="list">
          <Tab className="tab" id="cards" ref={tabRef}>
            Карты
          </Tab>
        </TabList>
        <TabPanel className="panel" id="cards" ref={panelRef}>
          Две карты
        </TabPanel>
      </Tabs>,
    )

    expect(rootRef.current).toBe(screen.getByTestId('root'))
    expect(rootRef.current?.classList.contains('root')).toBe(true)
    expect(screen.getByTestId('list').classList.contains('list')).toBe(true)
    expect(tabRef.current?.classList.contains('tab')).toBe(true)
    expect(panelRef.current?.classList.contains('panel')).toBe(true)
  })
})
