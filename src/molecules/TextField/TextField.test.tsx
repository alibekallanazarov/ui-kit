import { createRef, use, type ReactElement } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { TextFieldContext, type InputProps } from '~/atoms/Input/index.ts'

import { TextField } from './TextField.tsx'

// Потребитель TextFieldContext вместо InputGroup: молекула не импортирует другую молекулу и в тестах.
function FieldProbe({ onRender }: { onRender: (field: InputProps | null) => void }): ReactElement {
  onRender(use(TextFieldContext))

  return <span>Поле группы</span>
}

// Элементы, на которые ссылается aria-describedby поля, — то, что скринридер читает как его описание.
const describedBy = (input: HTMLElement): (HTMLElement | null)[] =>
  (input.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))

describe('TextField', () => {
  it('связывает подпись с полем: она даёт имя и переводит фокус по щелчку', async () => {
    const user = userEvent.setup()
    render(<TextField label="Сумма перевода" />)

    await user.click(screen.getByText('Сумма перевода'))

    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Сумма перевода' }))
  })

  it('сохраняет id поля, переданный потребителем', () => {
    render(<TextField id="amount" label="Сумма перевода" />)

    expect(screen.getByRole('textbox', { name: 'Сумма перевода' }).id).toBe('amount')
  })

  it('без подсказки и ошибки не задаёт aria-describedby и aria-invalid', () => {
    render(<TextField label="Сумма перевода" />)

    const input = screen.getByRole('textbox')
    expect(input.hasAttribute('aria-describedby')).toBe(false)
    expect(input.hasAttribute('aria-invalid')).toBe(false)
  })

  it('связывает подсказку с полем через aria-describedby', () => {
    render(<TextField description="16 цифр с лицевой стороны карты" label="Номер карты" />)

    const description = screen.getByText('16 цифр с лицевой стороны карты')
    expect(describedBy(screen.getByRole('textbox'))).toEqual([description])
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))
  })

  it('дополняет aria-describedby потребителя, а не заменяет его', () => {
    render(
      <>
        <TextField aria-describedby="limit" description="16 цифр с лицевой стороны карты" label="Номер карты" />
        <p id="limit">Перевод на карту другого банка</p>
      </>,
    )

    expect(describedBy(screen.getByRole('textbox'))).toEqual([
      screen.getByText('16 цифр с лицевой стороны карты'),
      screen.getByText('Перевод на карту другого банка'),
    ])
  })

  it('errorMessage делает поле ошибочным и заменяет подсказку сообщением об ошибке', () => {
    render(
      <TextField
        description="16 цифр с лицевой стороны карты"
        errorMessage="Номер карты состоит из 16 цифр"
        label="Номер карты"
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Номер карты' })
    const error = screen.getByText('Номер карты состоит из 16 цифр')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(input)).toEqual([error])
    expect(error.classList.contains('tw:text-danger')).toBe(true)
    expect(screen.queryByText('16 цифр с лицевой стороны карты')).toBeNull()
  })

  it('пустое errorMessage не считается ошибкой', () => {
    render(<TextField description="16 цифр с лицевой стороны карты" errorMessage="" label="Номер карты" />)

    expect(screen.getByRole('textbox').hasAttribute('aria-invalid')).toBe(false)
    expect(screen.getByText('16 цифр с лицевой стороны карты')).toBeDefined()
  })

  // Ошибочным поле делает только aria-invalid="true"; остальные значения передаются полю как есть. По этому атрибуту
  // CSS красит подпись — цвет проверяют истории InvalidTest и WithInputGroupInvalidTest в браузере.
  it.each([
    { attribute: 'true', name: 'aria-invalid без errorMessage', props: { 'aria-invalid': true } },
    { attribute: 'false', name: 'aria-invalid="false"', props: { 'aria-invalid': 'false' } },
    { attribute: 'grammar', name: 'aria-invalid="grammar"', props: { 'aria-invalid': 'grammar' } },
    {
      attribute: 'true',
      name: 'aria-invalid={false} с errorMessage',
      props: { 'aria-invalid': false, errorMessage: 'Номер карты состоит из 16 цифр' },
    },
  ] as const)('$name: у поля aria-invalid="$attribute"', ({ attribute, props }) => {
    render(<TextField label="Номер карты" {...props} />)

    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe(attribute)
  })

  it('aria-invalid без errorMessage оставляет подсказку под полем и в aria-describedby', () => {
    render(<TextField aria-invalid description="16 цифр с лицевой стороны карты" label="Номер карты" />)

    const description = screen.getByText('16 цифр с лицевой стороны карты')
    expect(describedBy(screen.getByRole('textbox'))).toEqual([description])
    expect(description.classList.contains('tw:text-foreground-muted')).toBe(true)
  })

  it('required делает поле обязательным и ставит звёздочку у подписи', () => {
    render(<TextField label="Номер карты" required />)

    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Номер карты' }).required).toBe(true)
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
  })

  // Вид заблокированного поля задаёт его состояние (has-[input:disabled]), поэтому он одинаков при пропе disabled и при
  // disabled у fieldset вокруг поля.
  it.each([
    {
      name: 'disabled',
      ui: <TextField description="Совпадает с исходным платежом" disabled label="Счёт списания" />,
    },
    {
      name: 'fieldset disabled',
      ui: (
        <fieldset disabled>
          <TextField description="Совпадает с исходным платежом" label="Счёт списания" />
        </fieldset>
      ),
    },
  ])('$name блокирует поле, а подпись и подсказку делает полупрозрачными, подпись — без наведения', ({ ui }) => {
    render(ui)

    const label = screen.getByText('Счёт списания')
    expect(screen.getByRole('textbox').matches(':disabled')).toBe(true)
    expect(label.parentElement?.classList.contains('tw:group/text-field')).toBe(true)
    expect([...label.classList]).toEqual(
      expect.arrayContaining([
        'tw:group-has-[input:disabled]/text-field:opacity-50',
        'tw:group-has-[input:disabled]/text-field:pointer-events-none',
      ]),
    )
    expect(
      screen
        .getByText('Совпадает с исходным платежом')
        .classList.contains('tw:group-has-[input:disabled]/text-field:opacity-50'),
    ).toBe(true)
  })

  it('передаёт className корневому элементу, а не полю', () => {
    const { container } = render(<TextField className="tw:max-w-80" label="Сумма перевода" />)

    expect(container.firstElementChild?.classList.contains('tw:max-w-80')).toBe(true)
    expect(screen.getByRole('textbox').classList.contains('tw:max-w-80')).toBe(false)
  })

  it('пробрасывает HTML-атрибуты и variant полю', () => {
    render(
      <TextField label="Комментарий к переводу" name="comment" placeholder="Например, за ужин" variant="secondary" />,
    )

    const input = screen.getByRole('textbox')
    expect(input.getAttribute('name')).toBe('comment')
    expect(input.getAttribute('placeholder')).toBe('Например, за ужин')
    expect(input.classList.contains('tw:bg-default')).toBe(true)
  })

  it('с children рисует их вместо Input и передаёт атрибуты поля через TextFieldContext', () => {
    const ref = createRef<HTMLInputElement>()
    const onRender = vi.fn<(field: InputProps | null) => void>()
    render(
      <TextField errorMessage="Сумма больше остатка" label="Сумма перевода" name="amount" ref={ref} variant="secondary">
        <FieldProbe onRender={onRender} />
      </TextField>,
    )

    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.getByText('Поле группы')).toBeDefined()
    expect(onRender).toHaveBeenLastCalledWith(
      expect.objectContaining({
        'aria-describedby': screen.getByText('Сумма больше остатка').id,
        'aria-invalid': true,
        id: screen.getByText('Сумма перевода').getAttribute('for'),
        name: 'amount',
        ref,
        variant: 'secondary',
      }),
    )
  })

  it('children — один элемент: условное поле с false TypeScript отклоняет, иначе TextField остался бы без поля', () => {
    const withUnit = false as boolean
    render(
      // @ts-expect-error children не принимает false.
      <TextField label="Сумма перевода">{withUnit && <FieldProbe onRender={vi.fn()} />}</TextField>,
    )

    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('передаёт в ref DOM-элемент поля', () => {
    const ref = createRef<HTMLInputElement>()
    render(<TextField label="Сумма перевода" ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('textbox'))
  })
})
