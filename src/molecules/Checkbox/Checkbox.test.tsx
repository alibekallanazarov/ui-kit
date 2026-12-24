import { createRef, type ReactElement, useState } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { CheckboxGroupErrorContext } from './Checkbox.context.ts'
import { Checkbox } from './Checkbox.tsx'

// Элементы, на которые ссылается aria-describedby флажка, — то, что скринридер читает как его описание.
const describedBy = (checkbox: HTMLElement): (HTMLElement | null)[] =>
  (checkbox.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))

// Флажок «выбрать все» над двумя счетами: indeterminate, пока отмечен только один.
function SelectAll(): ReactElement {
  const [selected, setSelected] = useState([true, false])
  const all = selected.every(Boolean)

  return (
    <Checkbox
      checked={all}
      indeterminate={!all && selected.some(Boolean)}
      label="Оплатить все счета"
      onChange={() => {
        setSelected([!all, !all])
      }}
    />
  )
}

describe('Checkbox', () => {
  it('связывает подпись с флажком: она даёт имя и переключает его по щелчку', async () => {
    const user = userEvent.setup()
    render(<Checkbox label="Сохранить карту" />)

    await user.click(screen.getByText('Сохранить карту'))

    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Сохранить карту' }).checked).toBe(true)
  })

  it('сохраняет id флажка, переданный потребителем', () => {
    render(<Checkbox id="save-card" label="Сохранить карту" />)

    expect(screen.getByRole('checkbox', { name: 'Сохранить карту' }).id).toBe('save-card')
  })

  it('без подписи и описания рисует только флажок с именем из aria-label', () => {
    const { container } = render(<Checkbox aria-label="Выбрать платёж" />)

    const checkbox = screen.getByRole('checkbox', { name: 'Выбрать платёж' })
    expect(checkbox.hasAttribute('aria-describedby')).toBe(false)
    expect(checkbox.hasAttribute('aria-invalid')).toBe(false)
    expect(container.querySelector('label')).toBeNull()
  })

  it('связывает описание с флажком через aria-describedby', () => {
    render(<Checkbox description="Не нужно вводить номер заново" label="Сохранить карту" />)

    const description = screen.getByText('Не нужно вводить номер заново')
    expect(describedBy(screen.getByRole('checkbox'))).toEqual([description])
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))
  })

  it('дополняет aria-describedby потребителя, а не заменяет его', () => {
    render(
      <>
        <Checkbox aria-describedby="fee" description="Не нужно вводить номер заново" label="Сохранить карту" />
        <p id="fee">Без комиссии</p>
      </>,
    )

    expect(describedBy(screen.getByRole('checkbox'))).toEqual([
      screen.getByText('Не нужно вводить номер заново'),
      screen.getByText('Без комиссии'),
    ])
  })

  it('управляемый checked не меняется щелчком без нового пропа, щелчок вызывает onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Checkbox checked={false} label="Подключить автоплатёж" onChange={onChange} />)

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox')
    await user.click(checkbox)

    expect(onChange).toHaveBeenCalledOnce()
    expect(checkbox.checked).toBe(false)
  })

  it('переключается клавишей Space', async () => {
    const user = userEvent.setup()
    render(<Checkbox label="Подключить автоплатёж" />)

    await user.tab()
    await user.keyboard(' ')

    expect(screen.getByRole<HTMLInputElement>('checkbox').checked).toBe(true)
  })

  it('indeterminate делает флажок частично выбранным и сохраняет черту после щелчка, пока проп true', async () => {
    const user = userEvent.setup()
    render(<Checkbox indeterminate label="Оплатить все счета" />)

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox')
    expect(checkbox.indeterminate).toBe(true)

    await user.click(checkbox)

    expect(checkbox.checked).toBe(true)
    expect(checkbox.indeterminate).toBe(true)
  })

  it('снимает indeterminate, когда проп пересчитан в onChange', async () => {
    const user = userEvent.setup()
    render(<SelectAll />)

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox')
    expect(checkbox.indeterminate).toBe(true)

    await user.click(checkbox)

    expect(checkbox.checked).toBe(true)
    expect(checkbox.indeterminate).toBe(false)
  })

  it('errorMessage делает флажок ошибочным и показывает сообщение под описанием', () => {
    render(
      <Checkbox
        description="Комиссия — 1% от суммы"
        errorMessage="Чтобы отправить перевод, примите условия"
        label="Принимаю условия перевода"
      />,
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Принимаю условия перевода' })
    const description = screen.getByText('Комиссия — 1% от суммы')
    const error = screen.getByText('Чтобы отправить перевод, примите условия')
    expect(checkbox.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(checkbox)).toEqual([description, error])
    expect(description.nextElementSibling).toBe(error)
    expect(description.classList.contains('tw:text-foreground-muted')).toBe(true)
    expect(error.classList.contains('tw:text-danger')).toBe(true)
    expect(screen.getByText('Принимаю условия перевода').classList.contains('tw:text-danger')).toBe(true)
    // Отмеченный ошибочный флажок — с заливкой danger, а не accent.
    expect(checkbox.nextElementSibling?.classList.contains('tw:peer-aria-invalid:peer-checked:bg-danger')).toBe(true)
  })

  it('пустое errorMessage не считается ошибкой', () => {
    render(<Checkbox description="Комиссия — 1% от суммы" errorMessage="" label="Принимаю условия перевода" />)

    expect(screen.getByRole('checkbox').hasAttribute('aria-invalid')).toBe(false)
    expect(screen.getByText('Комиссия — 1% от суммы')).toBeDefined()
  })

  // Ошибочным (красная подпись) флажок делает только aria-invalid="true"; остальные значения передаются как есть.
  it.each([
    { attribute: 'true', name: 'aria-invalid без errorMessage', props: { 'aria-invalid': true } },
    { attribute: 'false', name: 'aria-invalid="false"', props: { 'aria-invalid': 'false' } },
    {
      attribute: 'true',
      name: 'aria-invalid={false} с errorMessage',
      props: { 'aria-invalid': false, errorMessage: 'Чтобы отправить перевод, примите условия' },
    },
  ] as const)('$name: у флажка aria-invalid="$attribute"', ({ attribute, props }) => {
    render(<Checkbox label="Принимаю условия перевода" {...props} />)

    expect(screen.getByRole('checkbox').getAttribute('aria-invalid')).toBe(attribute)
    expect(screen.getByText('Принимаю условия перевода').classList.contains('tw:text-danger')).toBe(
      attribute === 'true',
    )
  })

  it('aria-invalid без errorMessage оставляет описание под подписью и в aria-describedby', () => {
    render(<Checkbox aria-invalid description="Комиссия — 1% от суммы" label="Принимаю условия перевода" />)

    const description = screen.getByText('Комиссия — 1% от суммы')
    expect(describedBy(screen.getByRole('checkbox'))).toEqual([description])
    expect(description.classList.contains('tw:text-foreground-muted')).toBe(true)
  })

  it('показывает сообщение об ошибке и без подписи', () => {
    render(<Checkbox aria-label="Принимаю условия перевода" errorMessage="Примите условия" />)

    expect(describedBy(screen.getByRole('checkbox'))).toEqual([screen.getByText('Примите условия')])
  })

  it('required делает флажок обязательным и ставит звёздочку у подписи', () => {
    render(<Checkbox label="Принимаю условия перевода" required />)

    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Принимаю условия перевода' }).required).toBe(true)
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
  })

  // Вид заблокированного флажка задаёт его состояние (has-disabled), поэтому он одинаков при пропе disabled и при
  // disabled у fieldset вокруг флажка.
  it.each([
    { name: 'disabled', ui: <Checkbox disabled label="Подключить автоплатёж" /> },
    {
      name: 'fieldset disabled',
      ui: (
        <fieldset disabled>
          <Checkbox label="Подключить автоплатёж" />
        </fieldset>
      ),
    },
  ])('$name блокирует флажок, а корневой элемент вместе с подписью — полупрозрачный и без наведения', ({ ui }) => {
    render(ui)

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox.matches(':disabled')).toBe(true)
    const root = checkbox.closest('[class~="tw:has-disabled:opacity-50"]')
    expect(root?.textContent).toBe('Подключить автоплатёж')
    expect(root?.classList.contains('tw:has-disabled:pointer-events-none')).toBe(true)
  })

  it('внутри ошибочной группы становится ошибочным без своего сообщения и ссылается на сообщение группы', () => {
    render(
      <CheckboxGroupErrorContext value="group-error">
        <Checkbox description="Чек придёт по SMS" label="SMS" />
        <p id="group-error">Выберите хотя бы один канал</p>
      </CheckboxGroupErrorContext>,
    )

    const checkbox = screen.getByRole('checkbox', { name: 'SMS' })
    expect(checkbox.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('SMS').classList.contains('tw:text-danger')).toBe(true)
    expect(describedBy(checkbox)).toEqual([
      screen.getByText('Чек придёт по SMS'),
      screen.getByText('Выберите хотя бы один канал'),
    ])
  })

  it('передаёт className корневому элементу, а не флажку', () => {
    const { container } = render(<Checkbox className="tw:mt-4" label="Сохранить карту" />)

    expect(container.firstElementChild?.classList.contains('tw:mt-4')).toBe(true)
    expect(screen.getByRole('checkbox').classList.contains('tw:mt-4')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты флажку, а variant — квадрату рядом с ним', () => {
    render(<Checkbox label="Сохранить карту" name="saveCard" value="yes" variant="secondary" />)

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox.getAttribute('name')).toBe('saveCard')
    expect(checkbox.getAttribute('value')).toBe('yes')
    expect(checkbox.nextElementSibling?.classList.contains('tw:bg-default')).toBe(true)
  })

  it('область нажатия флажка — 24px, больше квадрата 16px', () => {
    render(<Checkbox aria-label="Выбрать платёж" />)

    const checkbox = screen.getByRole('checkbox')
    expect([...checkbox.classList]).toEqual(expect.arrayContaining(['tw:-m-1', 'tw:size-6']))
    expect(checkbox.nextElementSibling?.classList.contains('tw:size-4')).toBe(true)
  })

  it('передаёт в ref DOM-элемент флажка', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Checkbox label="Сохранить карту" ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('checkbox'))
  })

  it('children TypeScript отклоняет: у input их не бывает, и React не отрисовал бы флажок', () => {
    // @ts-expect-error подпись задаёт label.
    const checkbox = <Checkbox>Сохранить карту</Checkbox>

    expect(() => render(checkbox)).toThrow('input is a void element tag')
  })
})
