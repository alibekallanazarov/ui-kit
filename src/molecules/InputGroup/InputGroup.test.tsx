import { createRef } from 'react'

import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vite-plus/test'

import { TextFieldContext } from '~/atoms/Input/index.ts'

import { InputGroup, InputGroupInput, InputGroupPrefix, InputGroupSuffix } from './InputGroup.tsx'

describe('InputGroup', () => {
  it('по умолчанию — primary, промежуток 4px, аффиксы приглушённые, без линии и отступа со стороны поля', () => {
    render(
      <InputGroup data-testid="group">
        <InputGroupPrefix data-testid="prefix">$</InputGroupPrefix>
        <InputGroupInput aria-label="Сумма покупки валюты, USD" />
        <InputGroupSuffix data-testid="suffix">USD</InputGroupSuffix>
      </InputGroup>,
    )

    expect([...screen.getByTestId('group').classList]).toEqual(
      expect.arrayContaining(['tw:bg-field-background', 'tw:gap-1', 'tw:shadow-field']),
    )
    for (const affix of [screen.getByTestId('prefix'), screen.getByTestId('suffix')]) {
      expect(affix.classList.contains('tw:text-field-placeholder')).toBe(true)
      expect(affix.classList.contains('tw:border-field-placeholder/15')).toBe(false)
    }
    // Со стороны поля отступ только у иконки (has-[>svg]), у текста — нет.
    expect([...screen.getByTestId('prefix').classList]).toEqual(
      expect.arrayContaining(['tw:has-[>svg]:pe-1', 'tw:ps-3']),
    )
    expect(screen.getByTestId('prefix').classList.contains('tw:pe-3')).toBe(false)
    expect([...screen.getByTestId('suffix').classList]).toEqual(
      expect.arrayContaining(['tw:has-[>svg]:ps-1', 'tw:pe-3']),
    )
    expect(screen.getByTestId('suffix').classList.contains('tw:ps-3')).toBe(false)
  })

  it('separated отделяет аффиксы промежутком, отступом и линией на стыке с полем', () => {
    render(
      <InputGroup data-testid="group" separated>
        <InputGroupPrefix data-testid="prefix">$</InputGroupPrefix>
        <InputGroupInput aria-label="Сумма покупки валюты, USD" />
        <InputGroupSuffix data-testid="suffix">USD</InputGroupSuffix>
      </InputGroup>,
    )

    expect(screen.getByTestId('group').classList.contains('tw:gap-3')).toBe(true)
    expect([...screen.getByTestId('prefix').classList]).toEqual(
      expect.arrayContaining(['tw:border-e', 'tw:border-field-placeholder/15', 'tw:pe-3', 'tw:ps-3']),
    )
    expect([...screen.getByTestId('suffix').classList]).toEqual(
      expect.arrayContaining(['tw:border-field-placeholder/15', 'tw:border-s', 'tw:pe-3', 'tw:ps-3']),
    )
  })

  it('variant="secondary" — серый фон без тени', () => {
    render(<InputGroup data-testid="group" variant="secondary" />)

    const { classList } = screen.getByTestId('group')
    expect(classList.contains('tw:bg-default')).toBe(true)
    expect(classList.contains('tw:shadow-field')).toBe(false)
  })

  it('color="active" даёт аффиксам цвет текста поля', () => {
    render(
      <InputGroup>
        <InputGroupPrefix color="active" data-testid="prefix">
          +998
        </InputGroupPrefix>
        <InputGroupSuffix color="active" data-testid="suffix">
          UZS
        </InputGroupSuffix>
      </InputGroup>,
    )

    expect(screen.getByTestId('prefix').classList.contains('tw:text-field-foreground')).toBe(true)
    expect(screen.getByTestId('suffix').classList.contains('tw:text-field-foreground')).toBe(true)
  })

  it('поле по умолчанию текстовое, принимает ввод и атрибуты input', async () => {
    const user = userEvent.setup()
    render(
      <InputGroup>
        <InputGroupInput aria-invalid aria-label="Сумма перевода, сум" name="amount" />
      </InputGroup>,
    )
    const input = screen.getByRole('textbox', { name: 'Сумма перевода, сум' })

    await user.type(input, '150000')

    expect(input.getAttribute('type')).toBe('text')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('name')).toBe('amount')
    expect(input).toHaveProperty('value', '150000')
  })

  it('в TextField берёт его вариант и атрибуты поля, а свои пропсы поля, кроме id, их перекрывают', () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <TextFieldContext
        value={{ 'aria-invalid': true, id: 'amount', name: 'amount', placeholder: '0', ref, variant: 'secondary' }}
      >
        <InputGroup data-testid="group">
          <InputGroupInput id="sum" placeholder="0,00" />
          <InputGroupSuffix>сум</InputGroupSuffix>
        </InputGroup>
      </TextFieldContext>,
    )

    const input = screen.getByRole('textbox')
    expect(screen.getByTestId('group').classList.contains('tw:bg-default')).toBe(true)
    expect(input.id).toBe('amount')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('name')).toBe('amount')
    expect(input.getAttribute('placeholder')).toBe('0,00')
    expect(input.hasAttribute('variant')).toBe(false)
    expect(ref.current).toBe(input)
  })

  it('в TextField свой проп со значением undefined не стирает атрибут поля', () => {
    render(
      <TextFieldContext value={{ name: 'email', type: 'email' }}>
        <InputGroup>
          <InputGroupInput aria-label="Электронная почта" name={undefined} type={undefined} />
        </InputGroup>
      </TextFieldContext>,
    )

    const input = screen.getByRole('textbox')
    expect(input.getAttribute('name')).toBe('email')
    expect(input.getAttribute('type')).toBe('email')
  })

  // Как у aria-describedby и aria-invalid потребителя у самого TextField: связи частей поле дополняет, а не заменяет.
  it.each([true, 'true'] as const)(
    'в TextField с aria-invalid=%s дополняет aria-describedby поля, а свой aria-invalid не снимает ошибку',
    (fieldInvalid) => {
      render(
        <TextFieldContext value={{ 'aria-describedby': 'amount-error', 'aria-invalid': fieldInvalid }}>
          <InputGroup>
            <InputGroupInput aria-describedby="amount-limit" aria-invalid={false} aria-label="Сумма перевода, сум" />
          </InputGroup>
        </TextFieldContext>,
      )

      const input = screen.getByRole('textbox')
      expect(input.getAttribute('aria-describedby')).toBe('amount-error amount-limit')
      expect(input.getAttribute('aria-invalid')).toBe('true')
    },
  )

  it('объединяет className всех частей и передаёт ref', () => {
    const groupRef = createRef<HTMLDivElement>()
    const inputRef = createRef<HTMLInputElement>()
    const prefixRef = createRef<HTMLDivElement>()
    const suffixRef = createRef<HTMLDivElement>()
    render(
      <InputGroup className="tw:max-w-xs" data-testid="group" ref={groupRef}>
        <InputGroupPrefix className="tw:px-2" data-testid="prefix" ref={prefixRef} />
        <InputGroupInput aria-label="Пароль" className="tw:tracking-widest" ref={inputRef} type="password" />
        <InputGroupSuffix className="tw:px-2" data-testid="suffix" ref={suffixRef} />
      </InputGroup>,
    )

    const input = screen.getByLabelText('Пароль')
    expect(screen.getByTestId('group').classList.contains('tw:max-w-xs')).toBe(true)
    expect(input.classList.contains('tw:tracking-widest')).toBe(true)
    expect(input.getAttribute('type')).toBe('password')
    for (const name of ['prefix', 'suffix'] as const) {
      const { classList } = screen.getByTestId(name)
      expect(classList.contains('tw:px-2')).toBe(true)
      expect(classList.contains(name === 'prefix' ? 'tw:ps-3' : 'tw:pe-3')).toBe(false)
    }
    expect(groupRef.current).toBe(screen.getByTestId('group'))
    expect(inputRef.current).toBe(input)
    expect(prefixRef.current).toBe(screen.getByTestId('prefix'))
    expect(suffixRef.current).toBe(screen.getByTestId('suffix'))
  })

  it('children поля TypeScript отклоняет: у input их не бывает, и React не отрисовал бы группу', () => {
    // @ts-expect-error текст рядом с полем — InputGroupPrefix или InputGroupSuffix.
    const input = <InputGroupInput>сум</InputGroupInput>

    expect(() => render(<InputGroup>{input}</InputGroup>)).toThrow('input is a void element tag')
  })
})
