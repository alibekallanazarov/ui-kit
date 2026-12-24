import type { ReactElement } from 'react'

import { Person } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'

import { Modal, ModalHeading, ModalTrigger } from '~/molecules/Modal/index.ts'

import { Button } from '~/atoms/Button/index.ts'

import { toast, ToastQueue } from './Toast.queue.ts'
import {
  Toast,
  ToastActionButton,
  ToastCloseButton,
  ToastContent,
  ToastDescription,
  ToastIndicator,
  ToastRegion,
  ToastTitle,
} from './Toast.tsx'

// Своя очередь для истории со своим уведомлением: её показывает только ToastRegion с queue. restore — отмена удаления,
// которую вызывает действие уведомления; Storybook сбрасывает шпионов fn() перед каждой историей.
const undoQueue: ToastQueue = new ToastQueue()
const restore = fn()

// Контраст белого текста с цветами макета accent и danger — 3,58:1 и 3,47:1, а WCAG AA требует 4,5:1: у кнопки действия
// уведомлений accent и danger и у кнопки primary, которая показывает уведомление success. Цвета оставлены как в макете,
// поэтому в историях с ними выключена только проверка контраста.
const designColorContrast: Story['parameters'] = {
  a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } },
}

const meta = {
  // Общая очередь функции toast переживает историю: уведомления закрываются после каждой, чтобы не попасть в следующую.
  beforeEach: () => (): void => {
    toast.clear()
    undoQueue.clear()
  },
  component: ToastRegion,
  parameters: {
    // Каждая история — в своём iframe: иначе области всех историй на странице документации показывали бы уведомления
    // общей очереди по нескольку раз.
    docs: { story: { height: '240px', inline: false } },
  },
  subcomponents: {
    Toast,
    ToastActionButton,
    ToastCloseButton,
    ToastContent,
    ToastDescription,
    ToastIndicator,
    ToastTitle,
  },
} satisfies Meta<typeof ToastRegion>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Нейтральное уведомление о событии со своей иконкой и действием: запрос перевода от другого клиента. `toast`
 * показывает его в общей очереди, `ToastRegion` в корне приложения выводит её у нижнего края по центру. Кнопка закрытия
 * появляется при наведении или фокусе.
 *
 * @summary Уведомление о событии с иконкой и действием (default)
 */
export const Default: Story = {
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast('Алишер просит 200 000 сум', {
            actionProps: { children: 'Перевести' },
            description: 'Перевод на карту •• 4521 по номеру телефона',
            // Иконка отправителя запроса — Person Gravity UI, 16px (размер задаёт ToastIndicator), цвет — currentColor,
            // то есть цвет типа уведомления.
            indicator: <Person aria-hidden="true" />,
          })
        }}
        variant="secondary"
      >
        Показать запрос
      </Button>
    </>
  ),
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    // Уведомление появляется в области-ориентире с заголовком, описанием, своей иконкой и кнопкой действия; кнопка
    // закрытия скрыта.
    await userEvent.click(canvas.getByRole('button', { name: 'Показать запрос' }))
    const notification = await screen.findByRole('alertdialog', { name: 'Алишер просит 200 000 сум' })
    await expect(notification).toHaveAccessibleDescription('Перевод на карту •• 4521 по номеру телефона')
    await expect(screen.getByRole('region')).toContainElement(notification)
    await expect(screen.getByRole('button', { name: 'Перевести' })).toBeVisible()
    const closeButton = screen.getByRole('button', { name: 'Закрыть уведомление' })
    await expect(closeButton).toHaveStyle({ opacity: '0' })

    // Фокус с клавиатуры переходит к уведомлению и показывает кнопку закрытия, как наведение.
    await userEvent.tab()
    await expect(notification).toHaveFocus()
    await waitFor(() => expect(closeButton).toHaveStyle({ opacity: '1' }))

    // Кнопка закрытия закрывает уведомление.
    await userEvent.click(closeButton)
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Окно, открытое после уведомления, не закрывает его собой: иначе щелчок по кнопке уведомления попал бы в подложку и
// закрыл окно.
export const DefaultAboveModalTest: Story = {
  ...Default,
  decorators: [
    (Story): ReactElement => (
      <>
        <Story />
        <ModalTrigger>
          <Button variant="secondary">Реквизиты карты</Button>
          <Modal>
            <ModalHeading>Реквизиты карты •• 4521</ModalHeading>
          </Modal>
        </ModalTrigger>
      </>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Показать запрос' }))
    const action = await screen.findByRole('button', { name: 'Перевести' })

    await userEvent.click(canvas.getByRole('button', { name: 'Реквизиты карты' }))
    await expect(await screen.findByRole('dialog')).toBeVisible()
    const { height, left, top, width } = action.getBoundingClientRect()
    await expect(document.elementFromPoint(left + width / 2, top + height / 2)).toBe(action)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Новое или полезное, на что стоит обратить внимание: `toast.info` (тип `accent`) с иконкой типа по умолчанию.
 *
 * @summary Полезная новость с действием (accent)
 */
export const Accent: Story = {
  parameters: designColorContrast,
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast.info('Курс валют обновлён', {
            actionProps: { children: 'Обменять' },
            description: '1 USD — 12 650 сум, на 0,4% выгоднее вчерашнего',
          })
        }}
        variant="secondary"
      >
        Обновить курс
      </Button>
    </>
  ),
}

export const AccentTest: Story = {
  ...Accent,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Обновить курс' }))
    await expect(await screen.findByRole('alertdialog', { name: 'Курс валют обновлён' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Подтверждение, что операция выполнена: `toast.success`. Действие ведёт к её результату.
 *
 * @summary Подтверждение выполненного перевода (success)
 */
export const Success: Story = {
  parameters: designColorContrast,
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast.success('Перевод отправлен', {
            actionProps: { children: 'Чек' },
            description: '150 000 сум зачислены на карту •• 4521',
          })
        }}
      >
        Перевести
      </Button>
    </>
  ),
}

export const SuccessTest: Story = {
  ...Success,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Перевести' }))
    await expect(await screen.findByRole('alertdialog', { name: 'Перевод отправлен' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Предупреждение о том, что скоро помешает: `toast.warning`. Действие помогает этого избежать.
 *
 * @summary Предупреждение о почти исчерпанном лимите (warning)
 */
export const Warning: Story = {
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast.warning('Лимит переводов почти исчерпан', {
            actionProps: { children: 'Повысить' },
            description: 'Осталось 500 000 сум из 10 000 000 сум в этом месяце',
          })
        }}
        variant="secondary"
      >
        Проверить лимит
      </Button>
    </>
  ),
}

export const WarningTest: Story = {
  ...Warning,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Проверить лимит' }))
    await expect(await screen.findByRole('alertdialog', { name: 'Лимит переводов почти исчерпан' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Ошибка: операция не выполнена — `toast.danger`. Описание называет причину и переносится на вторую строку — это предел
 * по макету, а что делать дальше, подсказывает действие.
 *
 * @summary Отклонённый платёж с описанием в две строки (danger)
 */
export const Danger: Story = {
  parameters: designColorContrast,
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast.danger('Платёж отклонён', {
            actionProps: { children: 'Пополнить' },
            description: 'На карте •• 4521 недостаточно средств для оплаты 1 250 000 сум',
          })
        }}
        variant="dangerSoft"
      >
        Оплатить
      </Button>
    </>
  ),
}

export const DangerTest: Story = {
  ...Danger,
  play: async ({ canvas, userEvent }) => {
    // Описание переносится: уведомление выше заголовка и одной строки описания с отступами (72px).
    await userEvent.click(canvas.getByRole('button', { name: 'Оплатить' }))
    const notification = await screen.findByRole('alertdialog', { name: 'Платёж отклонён' })
    await expect(notification.getBoundingClientRect().height).toBeGreaterThan(72)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Короткое сообщение одним заголовком, без описания и действия: когда всё понятно из одной фразы.
 *
 * @summary Сообщение одним заголовком (danger)
 */
export const TitleOnly: Story = {
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast.danger('Сервис оплаты недоступен')
        }}
        variant="secondary"
      >
        Оплатить через Click
      </Button>
    </>
  ),
}

export const TitleOnlyTest: Story = {
  ...TitleOnly,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Оплатить через Click' }))
    const notification = await screen.findByRole('alertdialog', { name: 'Сервис оплаты недоступен' })
    await expect(notification).not.toHaveAccessibleDescription()
    await expect(notification.querySelector('button:not([aria-label])')).toBeNull()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Важное уведомление, которое ждёт ответа пользователя, но не останавливает работу: с кнопкой действия оно не
 * закрывается само (для такого же сообщения без действия задайте `timeout: 0`). Действие закрывает его по ключу,
 * который вернул `toast`.
 *
 * @summary Уведомление без тайм-аута, которое закрывает действие (warning)
 */
export const Persistent: Story = {
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          const key = toast.warning('Вход с нового устройства', {
            actionProps: {
              children: 'Это я',
              onClick: () => {
                toast.close(key)
              },
            },
            description: 'iPhone 15, Ташкент, сегодня в 14:32',
          })
        }}
        variant="secondary"
      >
        Войти с нового устройства
      </Button>
    </>
  ),
}

export const PersistentTest: Story = {
  ...Persistent,
  play: async ({ canvas, userEvent }) => {
    // Действие закрывает уведомление.
    await userEvent.click(canvas.getByRole('button', { name: 'Войти с нового устройства' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Это я' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Несколько уведомлений подряд: новое встаёт ближе к краю, видно не больше трёх самых новых, а более старые скрыты и
 * возвращаются, когда новые закрываются. Указатель или фокус, пришедший в область, останавливает тайм-ауты показанных
 * уведомлений, а вернувшееся или новое уведомление запускает свой.
 *
 * @summary Столбец из трёх новых уведомлений, старые ждут в очереди
 */
export const Queue: Story = {
  render: (args): ReactElement => {
    let count = 0

    return (
      <>
        <ToastRegion {...args} />
        <Button
          onClick={() => {
            count += 1
            toast.success(`Поступил перевод №${count}`, { description: '50 000 сум на карту •• 4521' })
          }}
          variant="secondary"
        >
          Получить переводы
        </Button>
      </>
    )
  },
}

export const QueueTest: Story = {
  ...Queue,
  play: async ({ canvas, userEvent }) => {
    // Из четырёх уведомлений видны три новых, самое новое — внизу, ближе к краю; первое скрыто.
    const button = canvas.getByRole('button', { name: 'Получить переводы' })
    await userEvent.click(button)
    await userEvent.click(button)
    await userEvent.click(button)
    await userEvent.click(button)
    await waitFor(() => expect(screen.getAllByRole('alertdialog')).toHaveLength(3))
    const newest = screen.getByRole('alertdialog', { name: 'Поступил перевод №4' })
    const oldest = screen.getByRole('alertdialog', { name: 'Поступил перевод №2' })
    await expect(newest.getBoundingClientRect().top).toBeGreaterThan(oldest.getBoundingClientRect().top)
    await expect(screen.queryByRole('alertdialog', { name: 'Поступил перевод №1' })).toBeNull()

    // Закрытое новое уведомление освобождает место: скрытое первое возвращается.
    await userEvent.click(within(newest).getByRole('button', { name: 'Закрыть уведомление' }))
    await expect(await screen.findByRole('alertdialog', { name: 'Поступил перевод №1' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Уведомления в правом верхнем углу (`placement="top end"`), когда низ экрана занят — например, панелью оплаты.
 * Уведомление выезжает сверху.
 *
 * @summary Уведомления в правом верхнем углу (top end)
 */
export const Placement: Story = {
  args: { placement: 'top end' },
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args} />
      <Button
        onClick={() => {
          toast.success('Карта сохранена', { description: 'Её можно выбрать при следующей оплате' })
        }}
        variant="secondary"
      >
        Сохранить карту
      </Button>
    </>
  ),
}

export const PlacementTest: Story = {
  ...Placement,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Сохранить карту' }))
    const notification = await screen.findByRole('alertdialog', { name: 'Карта сохранена' })
    await expect(notification.getBoundingClientRect().top).toBeLessThan(window.innerHeight / 2)
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Своё уведомление из частей: функция `children` у `ToastRegion` собирает его для каждого уведомления своей очереди
 * (`new ToastQueue()`, проп `queue`). Здесь у каждого — действие «Вернуть», которое отменяет удаление и закрывает
 * уведомление.
 *
 * @summary Уведомление из частей с отменой действия (функция children)
 */
export const Composition: Story = {
  args: { queue: undoQueue },
  render: (args): ReactElement => (
    <>
      <ToastRegion {...args}>
        {({ toast: item }): ReactElement => (
          <Toast toast={item}>
            <ToastIndicator />
            <ToastContent>
              <ToastTitle>{item.content.title}</ToastTitle>
            </ToastContent>
            <ToastActionButton
              onClick={() => {
                restore()
                undoQueue.close(item.key)
              }}
              variant="tertiary"
            >
              Вернуть
            </ToastActionButton>
            <ToastCloseButton />
          </Toast>
        )}
      </ToastRegion>
      <Button
        onClick={() => {
          // Кнопку «Вернуть» рисует функция children, а не содержимое очереди, поэтому очередь о ней не знает: тайм-аут
          // 0 задан явно, чтобы уведомление с действием не закрывалось само.
          undoQueue.add({ title: 'Шаблон «Аренда квартиры» удалён' }, { timeout: 0 })
        }}
        variant="dangerSoft"
      >
        Удалить шаблон
      </Button>
    </>
  ),
}

export const CompositionTest: Story = {
  ...Composition,
  play: async ({ canvas, userEvent }) => {
    // Удаление показывает уведомление с действием.
    await userEvent.click(canvas.getByRole('button', { name: 'Удалить шаблон' }))
    await expect(await screen.findByRole('alertdialog', { name: 'Шаблон «Аренда квартиры» удалён' })).toBeVisible()

    // Действие отменяет удаление и закрывает уведомление.
    await userEvent.click(screen.getByRole('button', { name: 'Вернуть' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(restore).toHaveBeenCalledOnce()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
