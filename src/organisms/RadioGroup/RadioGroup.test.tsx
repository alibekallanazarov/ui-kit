import { createRef, type ReactElement } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Radio } from '~/molecules/Radio/index.ts'

import { RadioGroup } from './RadioGroup.tsx'

// Элементы, на которые ссылается aria-describedby группы, — то, что скринридер читает как её описание.
const describedBy = (group: HTMLElement): (HTMLElement | null)[] =>
  (group.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))

// Группа с подписью, описанием и ошибкой — для проверки заблокированного вида всех частей текста.
const planGroup = (disabled?: boolean): ReactElement => (
  <RadioGroup description="Раз в месяц" disabled={disabled} errorMessage="Нет доступа" label="Тариф">
    <Radio label="Стандартный" />
  </RadioGroup>
)

describe('RadioGroup', () => {
  it('подпись — legend: она даёт группе имя', () => {
    render(
      <RadioGroup label="Способ оплаты">
        <Radio label="Картой" />
      </RadioGroup>,
    )

    const group = screen.getByRole('radiogroup', { name: 'Способ оплаты' })
    expect(group.tagName).toBe('FIELDSET')
    expect(group.firstElementChild?.tagName).toBe('LEGEND')
  })

  it('без подписи и описания не рисует legend и отступ над радиокнопками, а имя берёт из aria-label', () => {
    const { container } = render(
      <RadioGroup aria-label="Периодичность автоплатежа">
        <Radio label="Каждый месяц" />
      </RadioGroup>,
    )

    const group = screen.getByRole('radiogroup', { name: 'Периодичность автоплатежа' })
    expect(container.querySelector('legend')).toBeNull()
    expect(group.hasAttribute('aria-describedby')).toBe(false)
    expect(group.firstElementChild?.classList.contains('tw:not-first:mt-4')).toBe(true)
  })

  it('связывает описание с группой и показывает его приглушённым под подписью', () => {
    render(
      <RadioGroup description="Ставка зависит от срока" label="Срок вклада">
        <Radio label="Полгода" />
      </RadioGroup>,
    )

    const description = screen.getByText('Ставка зависит от срока')
    expect(describedBy(screen.getByRole('radiogroup'))).toEqual([description])
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))
  })

  it('errorMessage делает ошибочными группу, подпись и радиокнопки; описание остаётся, сообщение — под ними', () => {
    render(
      <RadioGroup description="Ставка зависит от срока" errorMessage="Выберите срок вклада" label="Срок вклада">
        <Radio label="Полгода" />
        <Radio label="Год" />
      </RadioGroup>,
    )

    const group = screen.getByRole('radiogroup')
    const error = screen.getByText('Выберите срок вклада')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(group)).toEqual([screen.getByText('Ставка зависит от срока'), error])
    expect(error.classList.contains('tw:text-danger')).toBe(true)
    expect(error.previousElementSibling?.contains(screen.getByRole('radio', { name: 'Полгода' }))).toBe(true)
    expect(screen.getByText('Срок вклада').classList.contains('tw:text-danger')).toBe(true)
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio.nextElementSibling?.classList.contains('tw:border-danger')).toBe(true)
      expect(describedBy(radio)).toEqual([error])
    }
  })

  it('aria-invalid без errorMessage не добавляет радиокнопкам ссылку на сообщение', () => {
    render(
      <RadioGroup aria-invalid label="Срок вклада">
        <Radio label="Полгода" />
      </RadioGroup>,
    )

    expect(screen.getByRole('radio').hasAttribute('aria-describedby')).toBe(false)
  })

  it('пустое errorMessage не считается ошибкой', () => {
    render(
      <RadioGroup errorMessage="" label="Срок вклада">
        <Radio label="Полгода" />
      </RadioGroup>,
    )

    const group = screen.getByRole('radiogroup')
    expect(group.hasAttribute('aria-invalid')).toBe(false)
    expect(group.hasAttribute('aria-describedby')).toBe(false)
    expect(screen.getByText('Срок вклада').classList.contains('tw:text-foreground')).toBe(true)
    expect(screen.getByRole('radio').nextElementSibling?.classList.contains('tw:border-danger')).toBe(false)
  })

  // Ошибочной (красные подписи и рамки) группу делает только aria-invalid="true"; остальные значения передаются как
  // есть.
  it.each([
    { attribute: 'true', name: 'aria-invalid без errorMessage', props: { 'aria-invalid': true } },
    { attribute: 'false', name: 'aria-invalid="false"', props: { 'aria-invalid': 'false' } },
    {
      attribute: 'true',
      name: 'aria-invalid={false} с errorMessage',
      props: { 'aria-invalid': false, errorMessage: 'Выберите срок вклада' },
    },
  ] as const)('$name: у группы aria-invalid="$attribute"', ({ attribute, props }) => {
    render(
      <RadioGroup label="Срок вклада" {...props}>
        <Radio label="Полгода" />
      </RadioGroup>,
    )

    expect(screen.getByRole('radiogroup').getAttribute('aria-invalid')).toBe(attribute)
    expect(screen.getByText('Срок вклада').classList.contains('tw:text-danger')).toBe(attribute === 'true')
    expect(screen.getByText('Полгода').classList.contains('tw:text-danger')).toBe(attribute === 'true')
  })

  it('required делает обязательными группу и радиокнопки и ставит у подписи звёздочку, скрытую от скринридеров', () => {
    render(
      <RadioGroup label="Способ оплаты" required>
        <Radio label="Картой" />
        <Radio label="Наличными" />
      </RadioGroup>,
    )

    const group = screen.getByRole('radiogroup', { name: 'Способ оплаты' })
    expect(group.getAttribute('aria-required')).toBe('true')
    expect(group.hasAttribute('required')).toBe(false)
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
    for (const radio of screen.getAllByRole<HTMLInputElement>('radio')) {
      expect(radio.required).toBe(true)
    }
  })

  it('без required не делает радиокнопки обязательными и не ставит звёздочку', () => {
    render(
      <RadioGroup label="Способ оплаты">
        <Radio label="Картой" />
      </RadioGroup>,
    )

    expect(screen.getByRole('radiogroup').hasAttribute('aria-required')).toBe(false)
    expect(screen.getByRole<HTMLInputElement>('radio').required).toBe(false)
    expect(screen.queryByText('*')).toBeNull()
  })

  it('дополняет aria-describedby потребителя, а не заменяет его', () => {
    render(
      <>
        <RadioGroup aria-describedby="step" description="Ставка зависит от срока" label="Срок вклада">
          <Radio label="Полгода" />
        </RadioGroup>
        <p id="step">Последний шаг</p>
      </>,
    )

    expect(describedBy(screen.getByRole('radiogroup'))).toEqual([
      screen.getByText('Ставка зависит от срока'),
      screen.getByText('Последний шаг'),
    ])
  })

  // Вид заблокированной группы задаёт состояние fieldset (group-disabled), поэтому он одинаков при пропе disabled и при
  // disabled у fieldset потребителя вокруг группы.
  it.each([
    { name: 'disabled', ui: planGroup(true) },
    { name: 'fieldset disabled', ui: <fieldset disabled>{planGroup()}</fieldset> },
  ])('$name блокирует все радиокнопки, а текст группы делает полупрозрачным отдельно от них', ({ ui }) => {
    render(ui)

    const fieldset = screen.getByRole('radiogroup', { name: 'Тариф' })
    expect(screen.getByRole('radio').matches(':disabled')).toBe(true)
    expect(fieldset.classList.contains('tw:group/radio-group')).toBe(true)
    expect(fieldset.classList.contains('tw:opacity-50')).toBe(false)
    for (const text of [
      screen.getByText('Тариф').parentElement,
      screen.getByText('Раз в месяц'),
      screen.getByText('Нет доступа'),
    ]) {
      expect(text?.classList.contains('tw:group-disabled/radio-group:opacity-50')).toBe(true)
    }
  })

  it.each([
    { classes: ['tw:flex-col', 'tw:gap-3'], orientation: 'vertical' },
    { classes: ['tw:*:flex-1', 'tw:gap-4'], orientation: 'horizontal' },
  ] as const)('orientation="$orientation" раскладывает радиокнопки', ({ classes, orientation }) => {
    render(
      <RadioGroup label="Валюта перевода" orientation={orientation}>
        <Radio label="Сумы" />
      </RadioGroup>,
    )

    const items = screen.getByRole('radio').closest('fieldset > div')
    expect([...(items?.classList ?? [])]).toEqual(expect.arrayContaining([...classes]))
  })

  it('по умолчанию раскладывает радиокнопки в столбец', () => {
    render(
      <RadioGroup label="Валюта перевода">
        <Radio label="Сумы" />
      </RadioGroup>,
    )

    expect(screen.getByRole('radio').closest('fieldset > div')?.classList.contains('tw:flex-col')).toBe(true)
  })

  it('передаёт className, атрибуты и ref элементу fieldset', () => {
    const ref = createRef<HTMLFieldSetElement>()
    render(
      <RadioGroup className="tw:mt-4" form="payment" label="Способ оплаты" ref={ref}>
        <Radio label="Картой" />
      </RadioGroup>,
    )

    const group = screen.getByRole('radiogroup')
    expect([...group.classList]).toEqual(expect.arrayContaining(['tw:min-w-0', 'tw:mt-4']))
    expect(group.getAttribute('form')).toBe('payment')
    expect(ref.current).toBe(group)
  })
})
