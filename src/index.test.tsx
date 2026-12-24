import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vite-plus/test'

import { I18nProvider, Select, SelectItem } from './index.ts'

describe('публичный API', () => {
  it('I18nProvider задаёт язык строк React Aria в компонентах библиотеки', () => {
    render(
      <I18nProvider locale="ru-RU">
        <Select label="Валюта счёта">
          <SelectItem id="uzs">Узбекский сум</SelectItem>
        </Select>
      </I18nProvider>,
    )

    // Без placeholder поле показывает строку React Aria.
    expect(screen.getByRole('button').textContent).toContain('Выберите элемент')
  })
})
