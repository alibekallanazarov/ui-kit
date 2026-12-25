import type { ReactElement } from 'react'

import { Wallet } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { Button } from '~/atoms/Button/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import bankCard from './assets/bank-card.svg'
import cashback from './assets/cashback.svg'
import travelDark from './assets/travel-dark.svg'
import travel from './assets/travel.svg'
import {
  Card,
  CardCloseButton,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
} from './Card.tsx'

// Иконка для раскладки basic — Gravity UI: карточка задаёт ей размер 24px, цвет — currentColor, то есть цвет текста
// карточки. aria-hidden: иконка декоративна, тему карточки называет заголовок.

// Контраст по макету ниже 4,5:1, которых требует WCAG AA: белый текст кнопки primary на цвете accent — 3,58:1, описания
// цвета foreground-muted на подложке secondary — 4,2:1, а у карточки transparent на фоне страницы background — 4,43:1.
// Цвета оставлены как в макете, поэтому в историях с ними выключена только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  component: Card,
  // Ширину карточки задаёт контейнер; в историях — ширина карточки этого типа в макете (параметр maxWidth), иначе
  // карточка растянулась бы на всё превью. Классы в историях не работают (.storybook/preview.css), поэтому — style.
  decorators: [
    (Story, { parameters }): ReactElement => (
      <div style={{ maxWidth: Number(parameters.maxWidth) }}>
        <Story />
      </div>
    ),
  ],
  parameters: { maxWidth: 360 },
  subcomponents: { CardCloseButton, CardContent, CardDescription, CardFooter, CardHeader, CardImage, CardTitle },
} satisfies Meta<typeof Card>

export default meta

type Story = StoryObj<typeof meta>

// Обработчик кнопки закрытия в истории Default: кнопка — часть children, а не аргумент Card, поэтому шпион объявлен
// здесь, чтобы play-функция проверила вызов. Storybook сбрасывает шпионов fn() перед каждой историей.
const hideTransfersMessage = fn()

/**
 * Сообщение о новой возможности, которое пользователь может скрыть: иконка, надзаголовок с темой, заголовок, описание и
 * действие внизу. Раскладка и подложка по умолчанию.
 *
 * @summary Сообщение с иконкой, действием и кнопкой закрытия (basic)
 */
export const Default: Story = {
  args: {
    children: (
      <>
        <Wallet aria-hidden="true" />
        <CardHeader>
          <Text size="xs" weight="medium">
            Переводы
          </Text>
          <CardTitle>Переводы по номеру телефона без комиссии</CardTitle>
          <CardDescription>
            Отправляйте деньги клиентам любого банка — до 5 000 000 сум в месяц бесплатно.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button size="sm" variant="tertiary">
            Перевести
          </Button>
        </CardFooter>
        <CardCloseButton aria-label="Скрыть сообщение о переводах" onClick={hideTransfersMessage} />
      </>
    ),
  },
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Заголовок карточки — заголовок h3 с её темой.
    await expect(canvas.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Переводы по номеру телефона без комиссии',
    )

    // Описание отделено от заголовка, а не стоит вплотную к нему.
    await expect(canvas.getByText(/^Отправляйте деньги/)).toHaveStyle({ marginTop: '16px' })

    // Кнопка закрытия доступна с клавиатуры после действия карточки и называет, что скрывает.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Перевести' })).toHaveFocus()

    await userEvent.tab()
    const close = canvas.getByRole('button', { name: 'Скрыть сообщение о переводах' })
    await expect(close).toHaveFocus()

    // Enter нажимает её: скрывает карточку обработчик потребителя.
    await userEvent.keyboard('{Enter}')
    await expect(hideTransfersMessage).toHaveBeenCalledOnce()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Предложение с картинкой вместо иконки: картинка 56px узнаётся быстрее текста. Подвал — справка, без действия:
 * карточка ведёт на подробности через список, в котором стоит.
 *
 * @summary Предложение с картинкой и справкой в подвале (basic с CardImage)
 */
export const WithImage: Story = {
  args: {
    children: (
      <>
        <CardImage alt="" src={cashback} />
        <CardHeader>
          <CardTitle>Кешбэк 5% на заправках</CardTitle>
          <CardDescription>Возвращаем часть стоимости топлива на карту каждый месяц</CardDescription>
        </CardHeader>
        <CardFooter>
          <CardDescription>Действует до 31 декабря</CardDescription>
        </CardFooter>
      </>
    ),
  },
}

/**
 * Предложение с условиями и главным действием: картинка слева, справа шапка и подвал с итогом и кнопкой. Для широкого
 * места — ленты предложений на главном экране.
 *
 * @summary Картинка слева, шапка и подвал с кнопкой справа (side)
 */
export const Side: Story = {
  args: {
    children: (
      <>
        <CardImage alt="" src={cashback} />
        <CardContent>
          <CardHeader>
            <Text size="xs" weight="medium">
              Новое
            </Text>
            <CardTitle>Кешбэк 5% на заправках</CardTitle>
            <CardDescription>
              Подключите категорию до конца месяца, и кешбэк начислят за все покупки декабря.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <div>
              <Text size="sm" weight="medium">
                Осталось 3 дня
              </Text>
              <CardDescription>Подключение до 30 ноября</CardDescription>
            </div>
            <Button size="sm">Подключить</Button>
          </CardFooter>
        </CardContent>
        <CardCloseButton aria-label="Скрыть предложение о кешбэке" />
      </>
    ),
    layout: 'side',
  },
  parameters: { ...designColorContrast, maxWidth: 480 },
}

/**
 * Плитка в сетке коллекции, например разделы каталога продуктов: картинка крупно, под ней название и количество.
 *
 * @summary Плитка коллекции с картинкой и подписью (item)
 */
export const Item: Story = {
  args: {
    children: (
      <>
        <CardImage alt="" src={bankCard} />
        <CardFooter>
          <Text as="span" size="sm" weight="medium">
            Карты
          </Text>
          <CardDescription as="span">12 предложений</CardDescription>
        </CardFooter>
      </>
    ),
    layout: 'item',
  },
  parameters: { maxWidth: 220 },
}

/**
 * Промо-карточка, где картинка важнее текста: она на весь фон, шапка сверху, подвал с действием снизу на размытой
 * полосе. Текст карточки — цвета темы, поэтому картинка своя для каждой темы: светлая для светлой, тёмная для тёмной.
 *
 * @summary Картинка на весь фон, шапка и подвал с действием (full)
 */
export const Full: Story = {
  args: { layout: 'full' },
  parameters: { maxWidth: 300 },
  render: (args, { globals }): ReactElement => (
    <Card {...args}>
      <CardImage alt="" src={globals.theme === 'dark' ? travelDark : travel} />
      <CardHeader>
        <Text size="xs" weight="medium">
          Путешествия
        </Text>
        <CardTitle>Карта для поездок за границу</CardTitle>
      </CardHeader>
      <CardFooter>
        <div>
          <Text size="sm" weight="medium">
            Скоро
          </Text>
          <CardDescription>Сообщим о запуске</CardDescription>
        </div>
        <Button size="sm" variant="tertiary">
          Уведомить
        </Button>
      </CardFooter>
    </Card>
  ),
}

/**
 * Продукт в витрине, который узнают по картинке: шапки нет, подвал с названием, ценой и действием прижат к низу.
 * Картинка, как у `Full`, своя для каждой темы.
 *
 * @summary Картинка на весь фон и подвал без шапки (full без CardHeader)
 */
export const FullWithoutHeader: Story = {
  args: { layout: 'full' },
  parameters: { maxWidth: 300 },
  render: (args, { globals }): ReactElement => (
    <Card {...args}>
      <CardImage alt="" src={globals.theme === 'dark' ? travelDark : travel} />
      <CardFooter>
        <div>
          <Text size="sm" weight="medium">
            Visa Platinum
          </Text>
          <CardDescription>Без платы за выпуск</CardDescription>
        </div>
        <Button size="sm" variant="tertiary">
          Оформить
        </Button>
      </CardFooter>
    </Card>
  ),
}

/**
 * Карточка внутри другой белой поверхности, например в панели или окне: серая подложка отделяет её без лишней рамки.
 *
 * @summary Серая карточка внутри другой поверхности (secondary)
 */
export const Secondary: Story = {
  args: {
    children: (
      <CardHeader>
        <CardTitle>Автоплатёж за мобильную связь</CardTitle>
        <CardDescription>Пополним баланс, когда на нём останется меньше 10 000 сум</CardDescription>
      </CardHeader>
    ),
    variant: 'secondary',
  },
  parameters: { ...designColorContrast, surface: true },
}

/**
 * Строка списка событий или операций: без фона и тени, картинка слева, рядом заголовок и время.
 *
 * @summary Строка списка без подложки (side, transparent)
 */
export const Transparent: Story = {
  args: {
    children: (
      <>
        <CardImage alt="" src={bankCard} />
        <CardContent>
          <CardHeader>
            <CardTitle>Перевыпуск карты</CardTitle>
            <CardDescription>Сегодня, 18:30</CardDescription>
          </CardHeader>
        </CardContent>
      </>
    ),
    layout: 'side',
    variant: 'transparent',
  },
  parameters: { ...designColorContrast, maxWidth: 320 },
}
