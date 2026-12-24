import { createRef } from 'react'

import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Select, SelectItem, SelectSection } from './Select.tsx'
import type { SelectProps } from './Select.types.ts'

// Поле валюты с тремя вариантами.
const renderSelect = (props: Partial<SelectProps> = {}): ReturnType<typeof render> =>
  render(
    <Select label="Валюта счёта" placeholder="Выберите валюту" {...props}>
      <SelectItem id="uzs">Узбекский сум</SelectItem>
      <SelectItem id="usd">Доллар США</SelectItem>
      <SelectItem id="eur">Евро</SelectItem>
    </Select>,
  )

const getTrigger = (): HTMLElement => screen.getByRole('button', { name: /Валюта счёта/ })

describe('Select', () => {
  it('подпись и плейсхолдер называют поле; обязательность — текстом в подписи, звёздочка скрыта от скринридера', () => {
    renderSelect({ required: true })

    const trigger = getTrigger()
    expect(trigger.textContent).toContain('Выберите валюту')
    expect(trigger.getAttribute('aria-labelledby')?.split(' ')).toContain(screen.getByText('Валюта счёта').id)
    expect(screen.getByText('Валюта счёта').textContent).toBe('Валюта счёта (обязательно)*')
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
    // По умолчанию — вариант primary.
    expect(trigger.classList.contains('tw:shadow-field')).toBe(true)
  })

  it('щелчок открывает список, выбор вызывает onChange, закрывает список и показывает вариант в поле', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onOpenChange = vi.fn()
    renderSelect({ onChange, onOpenChange })

    await user.click(getTrigger())

    expect(screen.getByRole('listbox', { name: 'Валюта счёта' })).toBeTruthy()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    await user.click(screen.getByRole('option', { name: 'Евро' }))

    expect(onChange).toHaveBeenCalledWith('eur')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    expect(getTrigger().textContent).toContain('Евро')
  })

  it('onFocus и onBlur вызываются, когда поле получает и теряет фокус', async () => {
    const user = userEvent.setup()
    const onBlur = vi.fn()
    const onFocus = vi.fn()
    renderSelect({ onBlur, onFocus })

    await user.tab()

    expect(document.activeElement).toBe(getTrigger())
    expect(onFocus).toHaveBeenCalledTimes(1)

    await user.tab()

    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('щелчок по подписи переводит фокус в поле, не открывая список', async () => {
    const user = userEvent.setup()
    renderSelect()

    await user.click(screen.getByText('Валюта счёта'))

    expect(document.activeElement).toBe(getTrigger())
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('подсказка описывает поле, а сообщение об ошибке заменяет её', () => {
    const { rerender } = renderSelect({ description: 'В этой валюте будут храниться деньги' })

    expect(getTrigger().getAttribute('aria-describedby')).toBe(
      screen.getByText('В этой валюте будут храниться деньги').id,
    )
    expect(getTrigger().hasAttribute('data-invalid')).toBe(false)

    rerender(
      <Select
        description="В этой валюте будут храниться деньги"
        errorMessage="Выберите валюту, чтобы открыть счёт"
        label="Валюта счёта"
      >
        <SelectItem id="uzs">Узбекский сум</SelectItem>
      </Select>,
    )

    const error = screen.getByText('Выберите валюту, чтобы открыть счёт')
    expect(error.classList.contains('tw:text-danger')).toBe(true)
    expect(screen.queryByText('В этой валюте будут храниться деньги')).toBeNull()
    // Красную рамку кнопка берёт из своего data-invalid, а не из группы корня: так наведение её не снимает.
    expect(getTrigger().hasAttribute('data-invalid')).toBe(true)
  })

  it('подсказка, появившаяся после первого рендера, тоже описывает поле', () => {
    const { rerender } = renderSelect()

    expect(getTrigger().hasAttribute('aria-describedby')).toBe(false)

    rerender(
      <Select description="В этой валюте будут храниться деньги" label="Валюта счёта">
        <SelectItem id="uzs">Узбекский сум</SelectItem>
      </Select>,
    )

    expect(getTrigger().getAttribute('aria-describedby')).toBe(
      screen.getByText('В этой валюте будут храниться деньги').id,
    )
  })

  it('aria-describedby потребителя дополняет подсказку, а не заменяет её', () => {
    render(
      <>
        <p id="limits">Лимит — 3 счёта в одной валюте</p>
        <Select aria-describedby="limits" description="В этой валюте будут храниться деньги" label="Валюта счёта">
          <SelectItem id="uzs">Узбекский сум</SelectItem>
        </Select>
      </>,
    )

    const messageId = screen.getByText('В этой валюте будут храниться деньги').id
    expect(getTrigger().getAttribute('aria-describedby')).toBe(`${messageId} limits`)
  })

  it('пустое сообщение об ошибке ошибкой не считается', () => {
    renderSelect({ errorMessage: '' })

    expect(getTrigger().closest('[data-invalid]')).toBeNull()
  })

  it('сообщение об ошибке не мешает отправить форму с выбранным вариантом', () => {
    const { container } = render(
      <form>
        <Select defaultValue="usd" errorMessage="Счёт в этой валюте уже открыт" label="Валюта счёта" name="currency">
          <SelectItem id="usd">Доллар США</SelectItem>
        </Select>
      </form>,
    )

    expect(getTrigger().hasAttribute('data-invalid')).toBe(true)
    expect(container.querySelector('form')?.checkValidity()).toBe(true)
  })

  it('обязательное поле без выбора не даёт отправить форму', () => {
    const { container } = render(
      <form>
        <Select label="Валюта счёта" name="currency" required>
          <SelectItem id="usd">Доллар США</SelectItem>
        </Select>
      </form>,
    )

    expect(container.querySelector('form')?.checkValidity()).toBe(false)
  })

  it('form отправляет значение с формой, вне элемента которой стоит поле', () => {
    const { container } = render(
      <>
        <form id="account" />
        <Select defaultValue="usd" form="account" label="Валюта счёта" name="currency">
          <SelectItem id="usd">Доллар США</SelectItem>
        </Select>
      </>,
    )
    const form = container.querySelector('form')

    expect(form && new FormData(form).get('currency')).toBe('usd')
  })

  it('в заблокированном fieldset кнопка поля заблокирована, а все части полупрозрачны, как с disabled', () => {
    render(
      <fieldset disabled>
        <Select description="Валюту открытого счёта изменить нельзя" label="Валюта счёта">
          <SelectItem id="usd">Доллар США</SelectItem>
        </Select>
      </fieldset>,
    )

    // Полупрозрачность подписи, кнопки и подсказки — от :disabled кнопки, а не от пропа disabled.
    expect(getTrigger().matches(':disabled')).toBe(true)
    expect(getTrigger().classList.contains('tw:disabled:opacity-50')).toBe(true)
    for (const text of ['Валюта счёта', 'Валюту открытого счёта изменить нельзя']) {
      expect(
        screen.getByText(text).closest('[class~="tw:group-has-[button:disabled]/select:opacity-50"]'),
      ).not.toBeNull()
    }
  })

  it('заблокированное поле не открывает список', async () => {
    const user = userEvent.setup()
    renderSelect({ disabled: true })

    await user.click(getTrigger())

    expect(getTrigger().hasAttribute('disabled')).toBe(true)
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('variant secondary — заливка default без тени', () => {
    renderSelect({ variant: 'secondary' })

    expect(getTrigger().classList.contains('tw:bg-default')).toBe(true)
    expect(getTrigger().classList.contains('tw:shadow-field')).toBe(false)
  })

  it('выбранный вариант отмечен, недоступный нельзя выбрать', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Select defaultOpen defaultValue="card" label="Способ перевода" onChange={onChange}>
        <SelectItem id="card">На карту</SelectItem>
        <SelectItem disabled id="swift">
          Международный перевод SWIFT
        </SelectItem>
      </Select>,
    )

    expect(screen.getByRole('option', { name: 'На карту' }).getAttribute('aria-selected')).toBe('true')
    const swift = screen.getByRole('option', { name: 'Международный перевод SWIFT' })
    expect(swift.getAttribute('aria-disabled')).toBe('true')

    await user.click(swift)

    expect(onChange).not.toHaveBeenCalled()
  })

  it('textValue даёт найти по первым буквам вариант с разметкой в подписи', async () => {
    const user = userEvent.setup()
    render(
      <Select defaultOpen label="Карта">
        <SelectItem id="uzcard">Основная карта</SelectItem>
        <SelectItem id="humo" textValue="Зарплатная карта Humo">
          Зарплатная карта <strong>Humo</strong>
        </SelectItem>
      </Select>,
    )

    await user.keyboard('З')

    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Зарплатная карта Humo' }))
  })

  it('вариант с числом в подписи находится по первым цифрам', async () => {
    const user = userEvent.setup()
    render(
      <Select defaultOpen label="Срок вклада, месяцев">
        <SelectItem id="6">{6}</SelectItem>
        <SelectItem id="12">{12}</SelectItem>
      </Select>,
    )

    await user.keyboard('1')

    expect(document.activeElement).toBe(screen.getByRole('option', { name: '12' }))
  })

  it('вариант с разметкой без textValue называется своим текстом', () => {
    // React Aria предупреждает, что такой вариант не найти по первым буквам: здесь это ожидаемо.
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    render(
      <Select defaultOpen label="Карта">
        <SelectItem id="humo">
          Зарплатная карта <strong>Humo</strong>
        </SelectItem>
      </Select>,
    )

    expect(screen.getByRole('option', { name: 'Зарплатная карта Humo' })).toBeTruthy()
  })

  it('группа называется заголовком', () => {
    render(
      <Select defaultOpen label="Счёт зачисления">
        <SelectSection title="Карты">
          <SelectItem id="uzcard">Основная карта Uzcard</SelectItem>
        </SelectSection>
      </Select>,
    )

    expect(screen.getByRole('group', { name: 'Карты' })).toBeTruthy()
  })

  it('части объединяют className и передают DOM-элементы в ref', () => {
    const itemRef = createRef<HTMLDivElement>()
    const ref = createRef<HTMLDivElement>()
    const sectionRef = createRef<HTMLElement>()
    render(
      <Select className="tw:w-64" defaultOpen label="Счёт зачисления" ref={ref}>
        <SelectSection className="tw:gap-1" ref={sectionRef} title="Карты">
          <SelectItem className="tw:px-4" id="uzcard" ref={itemRef}>
            Основная карта Uzcard
          </SelectItem>
        </SelectSection>
      </Select>,
    )

    expect(ref.current?.classList.contains('tw:w-64')).toBe(true)
    expect(sectionRef.current?.classList.contains('tw:gap-1')).toBe(true)
    expect(itemRef.current).toBe(screen.getByRole('option'))
    expect(itemRef.current?.classList.contains('tw:px-4')).toBe(true)
    expect(itemRef.current?.classList.contains('tw:px-3')).toBe(false)
  })
})
