import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { RadioGroupContext } from './Radio.context.ts'
import { Radio } from './Radio.tsx'

// Элементы, на которые ссылается aria-describedby радиокнопки, — то, что скринридер читает как её описание.
const describedBy = (radio: HTMLElement): (HTMLElement | null)[] =>
  (radio.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))

describe('Radio', () => {
  it('связывает подпись с радиокнопкой: она даёт имя и выбирает её по щелчку', async () => {
    const user = userEvent.setup()
    render(<Radio label="Картой" />)

    await user.click(screen.getByText('Картой'))

    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Картой' }).checked).toBe(true)
  })

  it('сохраняет id радиокнопки, переданный потребителем', () => {
    render(<Radio id="pay-by-card" label="Картой" />)

    expect(screen.getByRole('radio', { name: 'Картой' }).id).toBe('pay-by-card')
  })

  it('без подписи и описания рисует только радиокнопку с именем из aria-label', () => {
    const { container } = render(<Radio aria-label="Списать с карты •• 4521" />)

    const radio = screen.getByRole('radio', { name: 'Списать с карты •• 4521' })
    expect(radio.hasAttribute('aria-describedby')).toBe(false)
    expect(container.querySelector('label')).toBeNull()
  })

  it('связывает описание с радиокнопкой через aria-describedby', () => {
    render(<Radio description="Комиссия 0%" label="Картой" />)

    const description = screen.getByText('Комиссия 0%')
    expect(describedBy(screen.getByRole('radio'))).toEqual([description])
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))
  })

  it('дополняет aria-describedby потребителя, а не заменяет его', () => {
    render(
      <>
        <Radio aria-describedby="fee" description="Без пластика" label="Электронная карта" />
        <p id="fee">Выпуск бесплатный</p>
      </>,
    )

    expect(describedBy(screen.getByRole('radio'))).toEqual([
      screen.getByText('Без пластика'),
      screen.getByText('Выпуск бесплатный'),
    ])
  })

  it('выбор другой радиокнопки с тем же name снимает выбор с прежней', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Radio defaultChecked label="Картой" name="paymentMethod" />
        <Radio label="Наличными" name="paymentMethod" />
      </>,
    )

    await user.click(screen.getByRole('radio', { name: 'Наличными' }))

    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Картой' }).checked).toBe(false)
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Наличными' }).checked).toBe(true)
  })

  it('управляемый checked не меняется щелчком без нового пропа, щелчок вызывает onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Radio checked={false} label="Картой" onChange={onChange} />)

    const radio = screen.getByRole<HTMLInputElement>('radio')
    await user.click(radio)

    expect(onChange).toHaveBeenCalledOnce()
    expect(radio.checked).toBe(false)
  })

  it('errorMessage делает радиокнопку красной и показывает сообщение под описанием, не ставя ей aria-invalid', () => {
    render(
      <Radio description="Комиссия — 1% от суммы" errorMessage="Кошелёк не подключён" label="Электронным кошельком" />,
    )

    const radio = screen.getByRole('radio', { name: 'Электронным кошельком' })
    const description = screen.getByText('Комиссия — 1% от суммы')
    const error = screen.getByText('Кошелёк не подключён')
    expect(radio.hasAttribute('aria-invalid')).toBe(false)
    expect(describedBy(radio)).toEqual([description, error])
    expect(description.nextElementSibling).toBe(error)
    expect(error.classList.contains('tw:text-danger')).toBe(true)
    expect(screen.getByText('Электронным кошельком').classList.contains('tw:text-danger')).toBe(true)
    expect(radio.nextElementSibling?.classList.contains('tw:border-danger')).toBe(true)
    // Заливка danger выбранной радиокнопки остаётся и при наведении: иначе её перекрыл бы фон наведения варианта.
    expect(radio.nextElementSibling?.classList.contains('tw:peer-checked:peer-hover:bg-danger')).toBe(true)
    expect(radio.nextElementSibling?.nextElementSibling?.classList.contains('tw:text-danger-foreground')).toBe(true)
  })

  it('пустое errorMessage не считается ошибкой', () => {
    render(<Radio description="Комиссия — 1% от суммы" errorMessage="" label="Электронным кошельком" />)

    const radio = screen.getByRole('radio')
    expect(describedBy(radio)).toEqual([screen.getByText('Комиссия — 1% от суммы')])
    expect(radio.nextElementSibling?.classList.contains('tw:border-field-border')).toBe(true)
    expect(radio.nextElementSibling?.nextElementSibling?.classList.contains('tw:text-accent-foreground')).toBe(true)
  })

  // Красной радиокнопку делает только aria-invalid="true"; значение передаётся полю как есть.
  it.each([
    { attribute: 'true', invalid: true, name: 'aria-invalid', props: { 'aria-invalid': true } },
    { attribute: 'false', invalid: false, name: 'aria-invalid="false"', props: { 'aria-invalid': 'false' } },
  ] as const)('$name передаётся полю и задаёт вид радиокнопки', ({ attribute, invalid, props }) => {
    render(<Radio label="Электронным кошельком" {...props} />)

    expect(screen.getByRole('radio').getAttribute('aria-invalid')).toBe(attribute)
    expect(screen.getByText('Электронным кошельком').classList.contains('tw:text-danger')).toBe(invalid)
  })

  it('показывает сообщение об ошибке и без подписи', () => {
    render(<Radio aria-label="Электронным кошельком" errorMessage="Кошелёк не подключён" />)

    expect(describedBy(screen.getByRole('radio'))).toEqual([screen.getByText('Кошелёк не подключён')])
  })

  it('required делает радиокнопку обязательной без звёздочки у подписи', () => {
    render(<Radio label="Картой" required />)

    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Картой' }).required).toBe(true)
    expect(screen.queryByText('*')).toBeNull()
  })

  it('внутри ошибочной обязательной группы становится красной и обязательной без своих пропсов', () => {
    render(
      <RadioGroupContext value={{ invalid: true, required: true }}>
        <Radio description="Бесплатно" label="Доставка курьером" />
      </RadioGroupContext>,
    )

    const radio = screen.getByRole<HTMLInputElement>('radio', { name: 'Доставка курьером' })
    expect(radio.required).toBe(true)
    expect(radio.nextElementSibling?.classList.contains('tw:border-danger')).toBe(true)
    expect(screen.getByText('Доставка курьером').classList.contains('tw:text-danger')).toBe(true)
    expect(describedBy(radio)).toEqual([screen.getByText('Бесплатно')])
  })

  // Вид заблокированной радиокнопки задаёт её состояние (has-disabled), поэтому он одинаков при пропе disabled и при
  // disabled у fieldset вокруг неё.
  it.each([
    { name: 'disabled', ui: <Radio disabled label="Рассрочка" /> },
    {
      name: 'fieldset disabled',
      ui: (
        <fieldset disabled>
          <Radio label="Рассрочка" />
        </fieldset>
      ),
    },
  ])('$name блокирует радиокнопку, а корневой элемент вместе с подписью делает без наведения', ({ ui }) => {
    render(ui)

    const radio = screen.getByRole('radio')
    expect(radio.matches(':disabled')).toBe(true)
    expect(radio.closest('[class~="tw:has-disabled:opacity-50"]')?.textContent).toBe('Рассрочка')
    expect(radio.closest('[class~="tw:has-disabled:pointer-events-none"]')).not.toBeNull()
  })

  it('передаёт className корневому элементу, а не радиокнопке', () => {
    const { container } = render(<Radio className="tw:mt-4" label="Картой" />)

    expect(container.firstElementChild?.classList.contains('tw:mt-4')).toBe(true)
    expect(screen.getByRole('radio').classList.contains('tw:mt-4')).toBe(false)
  })

  it.each([
    { className: 'tw:shadow-field', variant: 'primary' },
    { className: 'tw:bg-default', variant: 'secondary' },
  ] as const)(
    'пробрасывает HTML-атрибуты радиокнопке, а variant="$variant" — кругу рядом с ней',
    ({ className, variant }) => {
      render(<Radio label="Картой" name="paymentMethod" value="card" variant={variant} />)

      const radio = screen.getByRole('radio')
      expect(radio.getAttribute('name')).toBe('paymentMethod')
      expect(radio.getAttribute('value')).toBe('card')
      expect(radio.nextElementSibling?.classList.contains(className)).toBe(true)
    },
  )

  it('область нажатия радиокнопки — 24px, больше круга 16px', () => {
    render(<Radio aria-label="Списать с карты •• 4521" />)

    const radio = screen.getByRole('radio')
    expect([...radio.classList]).toEqual(expect.arrayContaining(['tw:-m-1', 'tw:size-6']))
    expect([...(radio.nextElementSibling?.classList ?? [])]).toEqual(
      expect.arrayContaining(['tw:rounded-full', 'tw:size-4']),
    )
  })

  it('передаёт в ref DOM-элемент радиокнопки', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Radio label="Картой" ref={ref} />)

    expect(ref.current).toBe(screen.getByRole('radio'))
  })

  it('children TypeScript отклоняет: у input их не бывает, и React не отрисовал бы радиокнопку', () => {
    // @ts-expect-error подпись задаёт label.
    const radio = <Radio>Картой</Radio>

    expect(() => render(radio)).toThrow('input is a void element tag')
  })
})
