import type { ReactElement } from 'react'

import { ChevronDown, ChevronLeft, ChevronRight } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { Button } from '~/atoms/Button/index.ts'

import { ButtonGroup, ButtonGroupSeparator } from './ButtonGroup.tsx'

// Иконки для историй — Gravity UI: кнопка задаёт иконке размер 16px, цвет — currentColor, то есть цвет текста варианта.
// aria-hidden: у кнопки только с иконкой имя задаёт aria-label.

// Контраст белого текста с цветом макета accent — 3,58:1, а WCAG AA требует 4,5:1. Цвет оставлен как в макете, поэтому
// в историях с кнопками primary выключена только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: ButtonGroup,
  subcomponents: { ButtonGroupSeparator },
} satisfies Meta<typeof ButtonGroup>

export default meta

type Story = StoryObj<typeof meta>

// Обработчик кнопки меню в истории Default: кнопка — часть children, а не аргумент ButtonGroup, поэтому шпион объявлен
// здесь, чтобы play-функция проверила вызов. Storybook сбрасывает шпионов fn() перед каждой историей. Сама кнопка —
// кнопка меню по шаблону WAI-ARIA APG Menu Button: aria-expanded, который меню приложения ставит в true, пока открыто
// (меню в библиотеке нет, поэтому здесь оно всегда закрыто), и aria-haspopup.
const openTransferMenu = fn()

/**
 * Главное действие и меню других способов рядом: кнопка только с иконкой открывает выбор, а основная кнопка выполняет
 * самый частый вариант. Разделитель показывает, что это два разных действия, а не одна кнопка.
 *
 * @summary Главное действие с кнопкой меню (Button primary и ButtonGroupSeparator)
 */
export const Default: Story = {
  args: {
    'aria-label': 'Перевод',
    children: (
      <>
        <Button>Перевести</Button>
        <Button
          aria-expanded={false}
          aria-haspopup="menu"
          aria-label="Другие способы перевода"
          iconOnly
          onClick={openTransferMenu}
        >
          <ButtonGroupSeparator />
          <ChevronDown aria-hidden="true" />
        </Button>
      </>
    ),
  },
  parameters: designColorContrast,
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Группа с именем объединяет кнопки, каждая доступна с клавиатуры отдельно.
    await expect(canvas.getByRole('group', { name: 'Перевод' })).toBeVisible()

    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Перевести' })).toHaveFocus()

    await userEvent.tab()
    const menuButton = canvas.getByRole('button', { name: 'Другие способы перевода' })
    await expect(menuButton).toHaveFocus()
    await expect(menuButton).toHaveAttribute('aria-haspopup', 'menu')

    await userEvent.keyboard('{Enter}')
    await expect(openTransferMenu).toHaveBeenCalledOnce()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Выгрузка одного документа в разных форматах: равнозначные действия без заливки, которые не спорят с главной кнопкой
 * экрана. Рамка обводит всю группу, а не каждую кнопку.
 *
 * @summary Равнозначные действия без заливки (Button outline)
 */
export const Outline: Story = {
  args: {
    'aria-label': 'Скачать выписку',
    children: (
      <>
        <Button variant="outline">PDF</Button>
        <Button variant="outline">
          <ButtonGroupSeparator />
          Excel
        </Button>
        <Button variant="outline">
          <ButtonGroupSeparator />
          CSV
        </Button>
      </>
    ),
  },
}

/**
 * Переход по страницам истории операций в плотном интерфейсе. Размер задаёт группа, кнопки получают его сами.
 *
 * @summary Компактные кнопки «Назад» и «Вперёд» (size sm, Button tertiary)
 */
export const Small: Story = {
  args: {
    'aria-label': 'Страницы истории операций',
    children: (
      <>
        <Button variant="tertiary">
          <ChevronLeft aria-hidden="true" />
          Назад
        </Button>
        <Button variant="tertiary">
          <ButtonGroupSeparator />
          Вперёд
          <ChevronRight aria-hidden="true" />
        </Button>
      </>
    ),
    size: 'sm',
  },
}

/**
 * Главное действие формы оплаты с выбором способа: крупные кнопки, как у главной кнопки экрана.
 *
 * @summary Крупное главное действие с меню (size lg)
 */
export const Large: Story = {
  args: {
    'aria-label': 'Оплата',
    children: (
      <>
        <Button>Оплатить картой</Button>
        <Button aria-expanded={false} aria-haspopup="menu" aria-label="Другие способы оплаты" iconOnly>
          <ButtonGroupSeparator />
          <ChevronDown aria-hidden="true" />
        </Button>
      </>
    ),
    size: 'lg',
  },
  parameters: designColorContrast,
}

/**
 * Действия с картой в узкой колонке, например на боковой панели: кнопки в столбец одной ширины, разделители — по
 * горизонтали.
 *
 * @summary Кнопки в столбец (orientation vertical)
 */
export const Vertical: Story = {
  args: {
    'aria-label': 'Действия с картой',
    children: (
      <>
        <Button variant="secondary">Пополнить</Button>
        <Button variant="secondary">
          <ButtonGroupSeparator />
          Перевести
        </Button>
        <Button variant="secondary">
          <ButtonGroupSeparator />
          Заблокировать
        </Button>
      </>
    ),
    orientation: 'vertical',
  },
}

/**
 * Действия на всю ширину узкого экрана или карточки: группа растягивается по контейнеру, кнопки делят ширину поровну.
 *
 * @summary Группа на всю ширину контейнера (fullWidth)
 */
export const FullWidth: Story = {
  args: {
    'aria-label': 'Счёт',
    children: (
      <>
        <Button variant="tertiary">Реквизиты</Button>
        <Button variant="tertiary">
          <ButtonGroupSeparator />
          Выписка
        </Button>
        <Button variant="tertiary">
          <ButtonGroupSeparator />
          Закрыть
        </Button>
      </>
    ),
    fullWidth: true,
  },
  // Ширину задаёт контейнер; классы в историях не работают (.storybook/preview.css), поэтому — style.
  decorators: [
    (Story): ReactElement => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
}
