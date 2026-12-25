import { Copy, Plus } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { Spinner } from '~/atoms/Spinner/index.ts'

import { Button } from './Button.tsx'

// Иконки для историй — Gravity UI: кнопка задаёт иконке размер, цвет — currentColor, то есть цвет текста варианта.
// aria-hidden: иконка рядом с текстом декоративна, а у кнопки только с иконкой имя задаёт aria-label.

// Контраст белого текста с цветами макета accent и danger — 3,58:1 и 3,47:1, а WCAG AA требует 4,5:1. Цвета оставлены
// как в макете, поэтому в историях с ними выключена только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: Button,
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Главное действие экрана, ради которого пользователь на нём оказался. Вариант по умолчанию; на одном уровне иерархии
 * должна быть только одна такая кнопка.
 *
 * @summary Главное действие экрана (primary)
 */
export const Primary: Story = {
  args: { children: 'Перевести', onClick: fn() },
  parameters: designColorContrast,
}

export const PrimaryTest: Story = {
  ...Primary,
  play: async ({ args, canvas, userEvent }) => {
    // Кнопка доступна с клавиатуры: фокус по Tab с кольцом (2px за зазором 2px), нажатие по Enter.
    const button = canvas.getByRole('button', { name: 'Перевести' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).boxShadow).toContain('0px 0px 0px 4px')

    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Альтернатива главному действию средней важности, рядом с кнопкой `primary`.
 *
 * @summary Альтернатива главному действию (secondary)
 */
export const Secondary: Story = {
  args: { children: 'Сохранить как шаблон', variant: 'secondary' },
}

/**
 * Второстепенное действие рядом с главным или альтернативным, например отмена в форме.
 *
 * @summary Второстепенное действие рядом с главным (tertiary)
 */
export const Tertiary: Story = {
  args: { children: 'Отмена', variant: 'tertiary' },
}

/**
 * Действие, которое должно быть заметным, но без заливки: не спорит с главной кнопкой экрана.
 *
 * @summary Заметное действие без заливки (outline)
 */
export const Outline: Story = {
  args: { children: 'Скачать выписку', variant: 'outline' },
}

/**
 * Незаметное действие, которое не отвлекает от содержимого. Важные действия так не оформляют.
 *
 * @summary Незаметное вспомогательное действие (ghost)
 */
export const Ghost: Story = {
  args: { children: 'Подробнее о комиссии', variant: 'ghost' },
}

/**
 * Необратимое разрушительное действие, обычно в окне подтверждения.
 *
 * @summary Необратимое разрушительное действие (danger)
 */
export const Danger: Story = {
  args: { children: 'Удалить карту', variant: 'danger' },
  parameters: designColorContrast,
}

/**
 * Разрушительное действие, которое требует осторожности, но не срочно: его можно повторить или отменить.
 *
 * @summary Разрушительное, но менее срочное действие (dangerSoft)
 */
export const DangerSoft: Story = {
  args: { children: 'Отменить автоплатёж', variant: 'dangerSoft' },
}

/**
 * Компактная кнопка в плотном интерфейсе, например в строке списка операций.
 *
 * @summary Компактная кнопка в строке списка (sm)
 */
export const Small: Story = {
  args: { children: 'Повторить', size: 'sm', variant: 'tertiary' },
}

/**
 * Крупная кнопка главного действия формы или экрана оплаты.
 *
 * @summary Крупная кнопка главного действия формы (lg)
 */
export const Large: Story = {
  args: { children: 'Оплатить 120 000 сум', size: 'lg' },
  parameters: designColorContrast,
}

/**
 * Иконка перед текстом помогает быстрее узнать действие. Иконка — элемент `svg` в `children`, кнопка задаёт ей размер.
 *
 * @summary Кнопка с иконкой перед текстом (svg в children)
 */
export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Plus aria-hidden="true" />
        Пополнить
      </>
    ),
  },
  parameters: designColorContrast,
}

/**
 * Кнопка только с иконкой для общепонятного действия там, где мало места. Имя кнопки для скринридеров задаёт
 * `aria-label`.
 *
 * @summary Кнопка только с иконкой и aria-label (iconOnly)
 */
export const IconOnly: Story = {
  args: {
    'aria-label': 'Скопировать номер счёта',
    children: <Copy aria-hidden="true" />,
    iconOnly: true,
    variant: 'tertiary',
  },
}

export const IconOnlyTest: Story = {
  ...IconOnly,
  play: async ({ canvas }) => {
    // Имя кнопки берётся из aria-label.
    await expect(canvas.getByRole('button', { name: 'Скопировать номер счёта' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Действие выполняется после нажатия, например перевод отправлен в банк. Кнопка остаётся в фокусе, но повторно не
 * нажимается; спиннер цвета текста стоит перед текстом процесса, о загрузке говорит текст.
 *
 * @summary Кнопка во время выполнения действия (pending и Spinner)
 */
export const Pending: Story = {
  args: {
    children: (
      <>
        <Spinner aria-hidden color="current" />
        Переводим…
      </>
    ),
    onClick: fn(),
    pending: true,
  },
  parameters: designColorContrast,
}

export const PendingTest: Story = {
  ...Pending,
  play: async ({ args, canvas, userEvent }) => {
    // Кнопка остаётся в фокусе, скринридер объявляет её недоступной, нажатие не вызывает onClick.
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Переводим…' })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('aria-disabled', 'true')

    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).not.toHaveBeenCalled()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Действие, которое пока недоступно, например до заполнения обязательных полей. Заблокированная кнопка не получает
 * фокус и не реагирует на нажатие, поэтому рядом объясните, почему действие недоступно.
 *
 * @summary Заблокированная кнопка недоступного действия (disabled)
 */
export const Disabled: Story = {
  args: { children: 'Перевести', disabled: true },
}

export const DisabledTest: Story = {
  ...Disabled,
  play: async ({ canvas, userEvent }) => {
    // Заблокированная кнопка полупрозрачна и пропускается при переходе по Tab.
    const button = canvas.getByRole('button', { name: 'Перевести' })
    await expect(button).toHaveStyle({ opacity: '0.5' })

    await userEvent.tab()
    await expect(button).not.toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
