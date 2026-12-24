import { createRef, type ReactElement } from 'react'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { Checkbox } from '~/molecules/Checkbox/index.ts'

import { CheckboxGroup } from './CheckboxGroup.tsx'

// Элементы, на которые ссылается aria-describedby группы, — то, что скринридер читает как её описание.
const describedBy = (group: HTMLElement): (HTMLElement | null)[] =>
  (group.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id))

// Группа с подписью, описанием и ошибкой — для проверки заблокированного вида всех частей текста.
const operationsGroup = (disabled?: boolean): ReactElement => (
  <CheckboxGroup
    description="После подтверждения личности"
    disabled={disabled}
    errorMessage="Нет доступа"
    label="Операции"
  >
    <Checkbox label="Покупки в интернете" />
  </CheckboxGroup>
)

describe('CheckboxGroup', () => {
  it('подпись — legend: она даёт группе имя', () => {
    render(
      <CheckboxGroup label="Куда присылать чеки">
        <Checkbox label="SMS" />
      </CheckboxGroup>,
    )

    const group = screen.getByRole('group', { name: 'Куда присылать чеки' })
    expect(group.tagName).toBe('FIELDSET')
    expect(group.firstElementChild?.tagName).toBe('LEGEND')
  })

  it('без подписи и описания не рисует legend и отступ над флажками, а имя берёт из aria-label', () => {
    const { container } = render(
      <CheckboxGroup aria-label="Счета для автоплатежа">
        <Checkbox label="Газ" />
      </CheckboxGroup>,
    )

    const group = screen.getByRole('group', { name: 'Счета для автоплатежа' })
    expect(container.querySelector('legend')).toBeNull()
    expect(group.hasAttribute('aria-describedby')).toBe(false)
    expect(group.firstElementChild?.classList.contains('tw:not-first:mt-4')).toBe(true)
  })

  it('связывает описание с группой и показывает его приглушённым под подписью', () => {
    render(
      <CheckboxGroup description="Чеки об оплате" label="Куда присылать чеки">
        <Checkbox label="SMS" />
      </CheckboxGroup>,
    )

    const description = screen.getByText('Чеки об оплате')
    expect(describedBy(screen.getByRole('group'))).toEqual([description])
    expect([...description.classList]).toEqual(expect.arrayContaining(['tw:text-foreground-muted', 'tw:text-xs/5']))
  })

  it('errorMessage делает ошибочными подпись и флажки, а сообщение показывает под флажками вместе с описанием', () => {
    render(
      <CheckboxGroup
        description="Чеки об оплате"
        errorMessage="Выберите хотя бы один способ"
        label="Куда присылать чеки"
      >
        <Checkbox label="SMS" />
        <Checkbox label="Электронная почта" />
      </CheckboxGroup>,
    )

    const error = screen.getByText('Выберите хотя бы один способ')
    expect(describedBy(screen.getByRole('group'))).toEqual([screen.getByText('Чеки об оплате'), error])
    expect(error.classList.contains('tw:text-danger')).toBe(true)
    expect(error.previousElementSibling?.contains(screen.getByRole('checkbox', { name: 'SMS' }))).toBe(true)
    expect(screen.getByText('Куда присылать чеки').classList.contains('tw:text-danger')).toBe(true)
    for (const checkbox of screen.getAllByRole('checkbox')) {
      expect(checkbox.getAttribute('aria-invalid')).toBe('true')
    }
  })

  it('пустое errorMessage не считается ошибкой', () => {
    render(
      <CheckboxGroup errorMessage="" label="Куда присылать чеки">
        <Checkbox label="SMS" />
      </CheckboxGroup>,
    )

    expect(screen.getByRole('checkbox').hasAttribute('aria-invalid')).toBe(false)
    expect(screen.getByRole('group').hasAttribute('aria-describedby')).toBe(false)
    expect(screen.getByText('Куда присылать чеки').classList.contains('tw:text-foreground')).toBe(true)
  })

  it('дополняет aria-describedby потребителя, а не заменяет его', () => {
    render(
      <>
        <CheckboxGroup aria-describedby="step" description="Чеки об оплате" label="Куда присылать чеки">
          <Checkbox label="SMS" />
        </CheckboxGroup>
        <p id="step">Последний шаг</p>
      </>,
    )

    expect(describedBy(screen.getByRole('group'))).toEqual([
      screen.getByText('Чеки об оплате'),
      screen.getByText('Последний шаг'),
    ])
  })

  // Вид заблокированной группы задаёт состояние fieldset (group-disabled), поэтому он одинаков при пропе disabled и при
  // disabled у fieldset потребителя вокруг группы.
  it.each([
    { name: 'disabled', ui: operationsGroup(true) },
    { name: 'fieldset disabled', ui: <fieldset disabled>{operationsGroup()}</fieldset> },
  ])('$name блокирует все флажки, а текст группы делает полупрозрачным отдельно от них', ({ ui }) => {
    render(ui)

    const fieldset = screen.getByRole('group', { name: 'Операции' })
    expect(screen.getByRole('checkbox').matches(':disabled')).toBe(true)
    expect(fieldset.classList.contains('tw:group/checkbox-group')).toBe(true)
    expect(fieldset.classList.contains('tw:opacity-50')).toBe(false)
    for (const text of [
      screen.getByText('Операции').parentElement,
      screen.getByText('После подтверждения личности'),
      screen.getByText('Нет доступа'),
    ]) {
      expect(text?.classList.contains('tw:group-disabled/checkbox-group:opacity-50')).toBe(true)
    }
  })

  it.each([
    { classes: ['tw:flex-col', 'tw:gap-3'], orientation: 'vertical' },
    { classes: ['tw:*:flex-1', 'tw:gap-4'], orientation: 'horizontal' },
  ] as const)('orientation="$orientation" раскладывает флажки', ({ classes, orientation }) => {
    render(
      <CheckboxGroup label="Типы операций" orientation={orientation}>
        <Checkbox label="Пополнения" />
      </CheckboxGroup>,
    )

    const items = screen.getByRole('checkbox').closest('fieldset > div')
    expect([...(items?.classList ?? [])]).toEqual(expect.arrayContaining([...classes]))
  })

  it('по умолчанию раскладывает флажки в столбец', () => {
    render(
      <CheckboxGroup label="Типы операций">
        <Checkbox label="Пополнения" />
      </CheckboxGroup>,
    )

    expect(screen.getByRole('checkbox').closest('fieldset > div')?.classList.contains('tw:flex-col')).toBe(true)
  })

  it('передаёт className, атрибуты и ref элементу fieldset', () => {
    const ref = createRef<HTMLFieldSetElement>()
    render(
      <CheckboxGroup className="tw:mt-4" form="payment" label="Куда присылать чеки" ref={ref}>
        <Checkbox label="SMS" />
      </CheckboxGroup>,
    )

    const group = screen.getByRole('group')
    expect([...group.classList]).toEqual(expect.arrayContaining(['tw:min-w-0', 'tw:mt-4']))
    expect(group.getAttribute('form')).toBe('payment')
    expect(ref.current).toBe(group)
  })

  it('aria-invalid TypeScript отклоняет: флажки не стали бы ошибочными, ошибку группы задаёт errorMessage', () => {
    render(
      // @ts-expect-error у роли group нет aria-invalid.
      <CheckboxGroup aria-invalid="true" label="Уведомления">
        <Checkbox label="Пуш-уведомления" />
      </CheckboxGroup>,
    )

    expect(screen.getByRole('checkbox').hasAttribute('aria-invalid')).toBe(false)
  })
})
