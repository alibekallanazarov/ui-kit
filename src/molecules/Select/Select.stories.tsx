import type { ReactElement } from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor } from 'storybook/test'

import { Button } from '~/atoms/Button/index.ts'

import { Select, SelectItem, SelectSection } from './Select.tsx'

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: у подсказки цвета foreground-muted на фоне страницы
// background — 4,43:1, у плейсхолдера того же цвета на заливке default варианта secondary — 4,05:1, у текста цвета
// danger (подпись и сообщение об ошибке) — 3,27:1, у полупрозрачных по макету заблокированного поля и варианта — меньше
// 2:1 (WCAG не требует контраста от неактивных элементов, но axe проверяет их как обычный текст). Цвета оставлены как в
// макете, поэтому в историях с подсказкой, ошибкой, блокировкой и вариантом secondary выключена только проверка
// контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

// Варианты валюты счёта — для историй, где содержимое списка не главное.
const currencies: ReactElement = (
  <>
    <SelectItem id="uzs">Узбекский сум</SelectItem>
    <SelectItem id="usd">Доллар США</SelectItem>
    <SelectItem id="eur">Евро</SelectItem>
    <SelectItem id="rub">Российский рубль</SelectItem>
    <SelectItem id="kzt">Казахстанский тенге</SelectItem>
  </>
)

const meta = {
  args: { children: currencies, label: 'Валюта счёта', placeholder: 'Выберите валюту' },
  component: Select,
  // Ширину поля задаёт контейнер; в историях — ширина Select в макете (256px), иначе поле растянулось бы на всё превью.
  // Классы в историях не работают (.storybook/preview.css), поэтому — style.
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 256 }}>
        <Story />
      </div>
    ),
  ],
  subcomponents: { SelectItem, SelectSection },
} satisfies Meta<typeof Select>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Обязательный выбор из короткого списка с подсказкой. Подпись, звёздочка и подсказка связаны с полем; щелчок открывает
 * список под полем, выбор закрывает его и показывает вариант в поле.
 *
 * @summary Обязательный выбор с подсказкой (description, required)
 */
export const Default: Story = {
  args: { description: 'В этой валюте будут храниться деньги', onChange: fn(), required: true },
  parameters: designColorContrast,
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ args, canvas, userEvent }) => {
    // Поле называют подпись и плейсхолдер, описывает — подсказка; список закрыт.
    const trigger = canvas.getByRole('button', { name: /Валюта счёта/ })
    await expect(trigger).toHaveAccessibleDescription('В этой валюте будут храниться деньги')
    await expect(trigger).toHaveTextContent('Выберите валюту')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    // Щелчок открывает список, который называет подпись поля, вместе с обязательностью.
    await userEvent.click(trigger)
    const listbox = await screen.findByRole('listbox', { name: 'Валюта счёта (обязательно)' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(screen.getAllByRole('option')).toHaveLength(5)

    // Выбор варианта закрывает список и показывает вариант в поле.
    await userEvent.click(screen.getByRole('option', { name: 'Доллар США' }))
    await expect(args.onChange).toHaveBeenCalledWith('usd')
    await waitFor(() => expect(listbox).not.toBeInTheDocument())
    await expect(trigger).toHaveTextContent('Доллар США')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Длинное слово без пробелов переносится и в поле, и в заголовке группы: в узком контейнере оно выходило бы за поле и
// растягивало страницу, а в списке обрезалось бы.
export const DefaultLongWordTest: Story = {
  ...Default,
  args: {
    children: (
      <SelectSection title="Внешнеэкономические">
        <SelectItem id="usd">Доллар США</SelectItem>
      </SelectSection>
    ),
    description: 'Например, 20208000900123456001',
    label: 'Внешнеэкономический контракт',
  },
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 120 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button')
    const field = trigger.parentElement!
    await expect(field.scrollWidth).toBe(field.clientWidth)

    await userEvent.click(trigger)
    const listbox = await screen.findByRole('listbox')
    await expect(listbox.scrollWidth).toBe(listbox.clientWidth)

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(listbox).not.toBeInTheDocument())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Выбор с клавиатуры, когда вариант уже выбран: список открывается с фокусом на выбранном варианте, отмеченном
 * галочкой; стрелки переводят фокус, Enter выбирает, и фокус возвращается в поле.
 *
 * @summary Смена выбранного варианта с клавиатуры (defaultValue)
 */
export const KeyboardSelection: Story = {
  args: {
    children: (
      <>
        <SelectItem id="uzcard">Основная карта Uzcard</SelectItem>
        <SelectItem id="humo">Зарплатная карта Humo</SelectItem>
        <SelectItem id="savings">Сберегательный счёт</SelectItem>
      </>
    ),
    defaultValue: 'uzcard',
    label: 'Счёт списания',
    placeholder: 'Выберите счёт',
  },
}

export const KeyboardSelectionTest: Story = {
  ...KeyboardSelection,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /Счёт списания/ })

    // Поле в порядке Tab и показывает выбранный вариант.
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveTextContent('Основная карта Uzcard')

    // Enter открывает список, фокус — на выбранном варианте, с кольцом (2px за зазором 2px).
    await userEvent.keyboard('{Enter}')
    const selected = await screen.findByRole('option', { name: 'Основная карта Uzcard' })
    await expect(selected).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(selected).toHaveFocus())
    await expect(getComputedStyle(selected).boxShadow).toContain('0px 0px 0px 4px')

    // Стрелка вниз и Enter выбирают следующий вариант, список закрывается, фокус — в поле.
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    await expect(trigger).toHaveTextContent('Зарплатная карта Humo')
    await waitFor(() => expect(trigger).toHaveFocus())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Выбор не прошёл проверку: красные рамка и подпись, сообщение заменяет подсказку и объясняет, что сделать.
 *
 * @summary Ошибка с объяснением, как её исправить (errorMessage)
 */
export const Invalid: Story = {
  args: {
    description: 'В этой валюте будут храниться деньги',
    errorMessage: 'Выберите валюту, чтобы открыть счёт',
    required: true,
  },
  parameters: designColorContrast,
}

export const InvalidTest: Story = {
  ...Invalid,
  play: async ({ canvas }) => {
    // Описание поля — сообщение об ошибке, подсказка скрыта.
    const trigger = canvas.getByRole('button', { name: /Валюта счёта/ })
    await expect(trigger).toHaveAccessibleDescription('Выберите валюту, чтобы открыть счёт')
    await expect(canvas.queryByText('В этой валюте будут храниться деньги')).not.toBeInTheDocument()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Отправка формы истории RequiredInForm: форма — часть render, а не аргумент Select, поэтому шпион объявлен здесь.
// Storybook сбрасывает шпионов fn() перед каждой историей.
const submitTransfer = fn()

/**
 * Обязательное поле в форме без своего сообщения об ошибке: форма без выбора не отправляется, фокус переходит в поле, а
 * под ним — текст встроенной проверки браузера. После выбора ошибка исчезает, а форма передаёт ключ варианта под именем
 * поля.
 *
 * @summary Проверка обязательного поля при отправке формы (name, required)
 */
export const RequiredInForm: Story = {
  args: { name: 'currency', required: true },
  parameters: designColorContrast,
  render: (args) => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submitTransfer(new FormData(event.currentTarget).get('currency'))
      }}
      style={{ display: 'grid', gap: 16 }}
    >
      <Select {...args} />
      <Button type="submit">Открыть счёт</Button>
    </form>
  ),
}

export const RequiredInFormTest: Story = {
  ...RequiredInForm,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /Валюта счёта/ })

    // Отправка без выбора: форма не отправлена, фокус в поле, под ним — сообщение об ошибке.
    await userEvent.click(canvas.getByRole('button', { name: 'Открыть счёт' }))
    await expect(submitTransfer).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())
    await expect(trigger).not.toHaveAccessibleDescription('')

    // Выбор варианта снимает ошибку, и форма отправляет ключ варианта.
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole('option', { name: 'Евро' }))
    await waitFor(() => expect(trigger).toHaveAccessibleDescription(''))

    await userEvent.click(canvas.getByRole('button', { name: 'Открыть счёт' }))
    await expect(submitTransfer).toHaveBeenCalledWith('eur')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле, которое нельзя изменить, например счёт списания при повторе платежа. Подсказка объясняет почему:
 * заблокированное поле не получает фокус и не открывает список.
 *
 * @summary Заблокированное поле с объяснением (disabled)
 */
export const Disabled: Story = {
  args: {
    children: <SelectItem id="uzcard">Основная карта Uzcard</SelectItem>,
    defaultValue: 'uzcard',
    description: 'Счёт списания совпадает с исходным платежом',
    disabled: true,
    label: 'Счёт списания',
    placeholder: 'Выберите счёт',
  },
  parameters: designColorContrast,
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированное поле пропускается при переходе по Tab.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: /Счёт списания/ })).not.toHaveFocus()
    await expect(canvas.getByRole('button', { name: /Счёт списания/ })).toBeDisabled()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Варианты, которые сейчас недоступны, остаются в списке, но их нельзя выбрать: пользователь видит, что они есть. Фокус
 * с клавиатуры их пропускает.
 *
 * @summary Недоступные варианты в списке (disabled у SelectItem)
 */
export const DisabledOptions: Story = {
  args: {
    children: (
      <>
        <SelectItem id="card">На карту</SelectItem>
        <SelectItem id="account">На счёт по реквизитам</SelectItem>
        <SelectItem disabled id="swift">
          Международный перевод SWIFT
        </SelectItem>
        <SelectItem id="phone">По номеру телефона</SelectItem>
      </>
    ),
    label: 'Способ перевода',
    placeholder: 'Выберите способ',
  },
  parameters: designColorContrast,
}

export const DisabledOptionsTest: Story = {
  ...DisabledOptions,
  play: async ({ canvas, userEvent }) => {
    // Недоступный вариант помечен для скринридера.
    await userEvent.click(canvas.getByRole('button', { name: /Способ перевода/ }))
    await expect(await screen.findByRole('option', { name: 'Международный перевод SWIFT' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    // Стрелки пропускают недоступный вариант.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('option', { name: 'По номеру телефона' })).toHaveFocus())

    // Escape закрывает список без выбора.
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    await expect(canvas.getByRole('button', { name: /Способ перевода/ })).toHaveTextContent('Выберите способ')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Варианты двух видов в одном списке: группы с заголовком и линией между ними помогают найти нужный быстрее.
 *
 * @summary Варианты, сгруппированные с заголовками (SelectSection)
 */
export const WithSections: Story = {
  args: {
    children: (
      <>
        <SelectSection title="Карты">
          <SelectItem id="uzcard">Основная карта Uzcard</SelectItem>
          <SelectItem id="humo">Зарплатная карта Humo</SelectItem>
        </SelectSection>
        <SelectSection title="Счета">
          <SelectItem id="current">Текущий счёт</SelectItem>
          <SelectItem id="savings">Сберегательный счёт</SelectItem>
        </SelectSection>
      </>
    ),
    label: 'Счёт зачисления',
    placeholder: 'Выберите счёт',
  },
}

export const WithSectionsTest: Story = {
  ...WithSections,
  play: async ({ canvas, userEvent }) => {
    // Группы называют их заголовки.
    await userEvent.click(canvas.getByRole('button', { name: /Счёт зачисления/ }))
    const cards = await screen.findByRole('group', { name: 'Карты' })
    await expect(cards).toContainElement(screen.getByRole('option', { name: 'Зарплатная карта Humo' }))
    await expect(screen.getByRole('group', { name: 'Счета' })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Длинный список не выше свободного места на экране и прокручивается; первые буквы подписи переводят фокус к варианту.
 *
 * @summary Длинный список с прокруткой и поиском по первым буквам
 */
export const LongList: Story = {
  args: {
    children: (
      <>
        <SelectItem id="andijan">Андижанская область</SelectItem>
        <SelectItem id="bukhara">Бухарская область</SelectItem>
        <SelectItem id="jizzakh">Джизакская область</SelectItem>
        <SelectItem id="kashkadarya">Кашкадарьинская область</SelectItem>
        <SelectItem id="navoi">Навоийская область</SelectItem>
        <SelectItem id="namangan">Наманганская область</SelectItem>
        <SelectItem id="karakalpakstan">Республика Каракалпакстан</SelectItem>
        <SelectItem id="samarkand">Самаркандская область</SelectItem>
        <SelectItem id="surkhandarya">Сурхандарьинская область</SelectItem>
        <SelectItem id="syrdarya">Сырдарьинская область</SelectItem>
        <SelectItem id="tashkent-city">Ташкент</SelectItem>
        <SelectItem id="tashkent">Ташкентская область</SelectItem>
        <SelectItem id="fergana">Ферганская область</SelectItem>
        <SelectItem id="khorezm">Хорезмская область</SelectItem>
      </>
    ),
    label: 'Регион',
    placeholder: 'Выберите регион',
  },
}

export const LongListTest: Story = {
  ...LongList,
  play: async ({ canvas, userEvent }) => {
    // Первые буквы подписи переводят фокус к варианту в конце списка.
    await userEvent.click(canvas.getByRole('button', { name: /Регион/ }))
    await screen.findByRole('listbox')
    await userEvent.keyboard('Хор')
    await waitFor(() => expect(screen.getByRole('option', { name: 'Хорезмская область' })).toHaveFocus())

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Поле в карточке, модальном окне или панели: заливка вместо тени выделяет поле на приподнятой поверхности.
 *
 * @summary Поле в карточке или модальном окне (secondary)
 */
export const Secondary: Story = {
  args: { variant: 'secondary' },
  parameters: { ...designColorContrast, surface: true },
}
