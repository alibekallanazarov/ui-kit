import { useState, type ReactElement } from 'react'

import { ArrowRightArrowLeft, Check, FileText, TrashBin, TriangleExclamation } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor } from 'storybook/test'

import { Checkbox } from '~/molecules/Checkbox/index.ts'
import { TextField } from '~/molecules/TextField/index.ts'

import { Button } from '~/atoms/Button/index.ts'

import {
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  ModalHeader,
  ModalHeading,
  ModalIcon,
  ModalTrigger,
} from './Modal.tsx'
import type { ModalProps } from './Modal.types.ts'

// Иконки окна — Gravity UI, 16px (размер задаёт ModalIcon), цвет — currentColor, то есть цвет иконки окна. Декоративны
// (aria-hidden): смысл окна называет заголовок.

// Абзацы условий тарифа для историй с прокруткой: текст длиннее высоты экрана превью.
const tariffTerms: string[] = [
  'Обслуживание карты бесплатное при покупках от 3 000 000 сум в месяц, иначе — 25 000 сум в месяц.',
  'Кешбэк 1% начисляется на все покупки по карте и 5% — в выбранных категориях, не больше 500 000 сум в месяц.',
  'Переводы по номеру телефона клиентам любого банка бесплатны до 10 000 000 сум в месяц, сверх лимита — 0,5%.',
  'Снятие наличных в банкоматах банка бесплатное, в банкоматах других банков — 1% от суммы, не меньше 5 000 сум.',
  'На остаток по накопительному счёту начисляется 14% годовых, проценты выплачиваются ежемесячно.',
  'Страховка путешественника действует за границей для владельца карты и двух членов семьи до 30 дней за поездку.',
  'Доступ в бизнес-залы аэропортов — 4 прохода в год, дальше — по тарифу программы Priority Pass.',
  'Условия могут меняться: о новых условиях банк сообщает в приложении за 30 дней до вступления их в силу.',
]

const meta = {
  args: { size: 'sm' },
  component: Modal,
  // Контраст по макету ниже 4,5:1, которых требует WCAG AA: белый текст кнопки primary на цвете accent — 3,58:1. Цвета
  // оставлены как в макете, а кнопка primary — почти в каждом окне и на кнопке-триггере, поэтому проверка контраста
  // выключена для всех историй окна.
  parameters: { a11y: { config: { rules: [{ enabled: false, id: 'color-contrast' }] } } },
  subcomponents: { ModalBody, ModalCloseButton, ModalFooter, ModalHeader, ModalHeading, ModalIcon, ModalTrigger },
} satisfies Meta<typeof Modal>

export default meta

type Story = StoryObj<typeof meta>

// Обработчик главного действия истории Default: кнопка — часть children, а не аргумент Modal, поэтому шпион объявлен
// здесь, чтобы play-функция проверила вызов. Storybook сбрасывает шпионов fn() перед каждой историей.
const confirmTransfer = fn()

/**
 * Подтверждение действия перед тем, как его выполнить: шапка с иконкой и заголовком, пояснение и две кнопки — отменить
 * и подтвердить. Обе кнопки закрывают окно через `close`; размер и положение по умолчанию.
 *
 * @summary Подтверждение действия с отменой (ModalTrigger, md)
 */
export const Default: Story = {
  args: { size: 'md' },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button>Перевести 250 000 сум</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть окно перевода" />
            <ModalHeader>
              <ModalIcon>
                <ArrowRightArrowLeft aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Подтвердите перевод</ModalHeading>
            </ModalHeader>
            <ModalBody>
              Получатель — Алишер Каримов, карта •••• 4417. Комиссии нет, деньги придут в течение минуты.
            </ModalBody>
            <ModalFooter>
              <Button onClick={close} variant="tertiary">
                Отмена
              </Button>
              <Button
                onClick={() => {
                  confirmTransfer()
                  close()
                }}
              >
                Перевести
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

export const DefaultTest: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Перевести 250 000 сум' })

    // Кнопка открывает окно: его называет заголовок, кнопка ссылается на него, фокус — внутри окна. Фокус React Aria
    // переносит после рендера, а возвращает после перехода исчезновения, поэтому проверки фокуса ждут его.
    // aria-haspopup у кнопки нет: React Aria ставит его только меню и списку (modal.md).
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Подтвердите перевод' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    await expect(trigger).not.toHaveAttribute('aria-haspopup')
    await waitFor(() => expect(dialog).toHaveFocus())

    // Tab переходит по кнопкам окна: первая — кнопка закрытия.
    await userEvent.tab()
    await expect(screen.getByRole('button', { name: 'Закрыть окно перевода' })).toHaveFocus()

    // Escape закрывает окно, и фокус возвращается на кнопку, которая его открыла.
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())

    // Главное действие выполняет обработчик потребителя и закрывает окно.
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole('button', { name: 'Перевести' }))
    await expect(confirmTransfer).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    // Щелчок рядом с окном закрывает его. Элемент под точкой у края экрана — подложка, потому что контейнер окна
    // пропускает указатель; без этого щелчок пришёлся бы в контейнер, и React Aria счёл бы его щелчком внутри окна.
    await userEvent.click(trigger)
    await screen.findByRole('dialog')
    await userEvent.click(document.elementFromPoint(1, 1) ?? document.body)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Разрушительное действие, которое нельзя отменить: красная иконка и кнопка `danger` с названием действия. Узкое окно —
 * для короткого вопроса.
 *
 * @summary Подтверждение удаления (xs, ModalIcon color=danger)
 */
export const Destructive: Story = {
  args: { size: 'xs' },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button variant="dangerSoft">Удалить шаблон</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть окно удаления" />
            <ModalHeader>
              <ModalIcon color="danger">
                <TrashBin aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Удалить шаблон «Аренда квартиры»?</ModalHeading>
            </ModalHeader>
            <ModalBody>Шаблон пропадёт из списка платежей. Проведённые по нему платежи останутся в истории.</ModalBody>
            <ModalFooter>
              <Button onClick={close} variant="tertiary">
                Отмена
              </Button>
              <Button onClick={close} variant="danger">
                Удалить
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

export const DestructiveTest: Story = {
  ...Destructive,
  play: async ({ canvas, userEvent }) => {
    // «Отмена» закрывает окно, ничего не удаляя.
    await userEvent.click(canvas.getByRole('button', { name: 'Удалить шаблон' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Отмена' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Результат, который нужно увидеть до продолжения работы (о результате, который её не прерывает, сообщает `toast`):
 * иконка и заголовок по центру и одна кнопка на всю ширину. Без кнопки закрытия — её заменяет «Готово».
 *
 * @summary Сообщение об успехе по центру (ModalHeader align=center, ModalFooter orientation=vertical)
 */
export const Success: Story = {
  args: { size: 'xs' },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button>Оплатить 85 000 сум</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalHeader align="center">
              <ModalIcon color="success">
                <Check aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Платёж проведён</ModalHeading>
            </ModalHeader>
            <ModalBody>Интернет «Uzonline» оплачен на 85 000 сум. Квитанция — в истории операций.</ModalBody>
            <ModalFooter orientation="vertical">
              <Button onClick={close}>Готово</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

// Проверка доступности идёт после play-функции, поэтому истории-тесты, которые только открывают окно, оставляют его
// открытым: так она охватывает окно в портале, а не одну кнопку.
export const SuccessTest: Story = {
  ...Success,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Оплатить/ }))
    await screen.findByRole('dialog', { name: 'Платёж проведён' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Небольшая форма, которая не стоит отдельного экрана: поля — вариант `secondary`, для приподнятых поверхностей.
 * Сохранение и отмена — в подвале.
 *
 * @summary Форма в окне (TextField variant=secondary)
 */
export const WithForm: Story = {
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button variant="secondary">Новый шаблон</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть окно шаблона" />
            <ModalHeader>
              <ModalIcon>
                <FileText aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Новый шаблон платежа</ModalHeading>
            </ModalHeader>
            <ModalBody>
              <p>Шаблон сохранит получателя, чтобы в следующий раз ввести только сумму.</p>
              <TextField label="Название" variant="secondary" />
              <TextField
                description="16 цифр с лицевой стороны карты"
                label="Номер карты получателя"
                variant="secondary"
              />
              <Checkbox label="Напоминать об оплате каждый месяц" variant="secondary" />
            </ModalBody>
            <ModalFooter>
              <Button onClick={close} variant="tertiary">
                Отмена
              </Button>
              <Button onClick={close}>Сохранить</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

export const WithFormTest: Story = {
  ...WithForm,
  play: async ({ canvas, userEvent }) => {
    // Окно с формой: фокус переходит по полям, ввод работает.
    await userEvent.click(canvas.getByRole('button', { name: 'Новый шаблон' }))
    const name = await screen.findByRole('textbox', { name: 'Название' })
    await userEvent.click(name)
    await userEvent.type(name, 'Аренда квартиры')
    await expect(name).toHaveValue('Аренда квартиры')

    await userEvent.tab()
    await expect(screen.getByRole('textbox', { name: 'Номер карты получателя' })).toHaveFocus()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

// Окно с условиями тарифа для историй с прокруткой: шапка, длинное тело и подвал.
function TariffTermsModal(args: ModalProps): ReactElement {
  return (
    <ModalTrigger>
      <Button variant="tertiary">Условия тарифа</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть условия тарифа" />
            <ModalHeader>
              <ModalHeading>Условия тарифа «Премиум»</ModalHeading>
            </ModalHeader>
            <ModalBody>
              {tariffTerms.map((term) => (
                <p key={term}>{term}</p>
              ))}
            </ModalBody>
            <ModalFooter>
              <Button onClick={close}>Понятно</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  )
}

/**
 * Длинный текст в окне не выше экрана: прокручивается тело, а заголовок и кнопка остаются на виду. Значение по
 * умолчанию.
 *
 * @summary Длинное содержимое с прокруткой тела (scroll=inside)
 */
export const ScrollInside: Story = {
  args: { scroll: 'inside' },
  render: TariffTermsModal,
}

export const ScrollInsideTest: Story = {
  ...ScrollInside,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Условия тарифа' }))
    await screen.findByRole('dialog', { name: 'Условия тарифа «Премиум»' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Длинный текст в окне, которое растёт по содержимому и прокручивается вместе с подложкой: для документа, который
 * читают целиком, а кнопка нужна только в конце.
 *
 * @summary Длинное содержимое с прокруткой страницы (scroll=outside)
 */
export const ScrollOutside: Story = {
  args: { scroll: 'outside' },
  render: TariffTermsModal,
}

/**
 * Окно, где кнопки важнее текста или их подписи длинные: кнопки на всю ширину в столбец, главная — сверху.
 *
 * @summary Кнопки в столбец (ModalFooter orientation=vertical)
 */
export const VerticalFooter: Story = {
  args: { size: 'xs' },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button variant="tertiary">Автоплатёж</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть предложение автоплатежа" />
            <ModalHeader>
              <ModalIcon color="accent">
                <ArrowRightArrowLeft aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Платить за связь автоматически?</ModalHeading>
            </ModalHeader>
            <ModalBody>Пополним баланс Beeline на 50 000 сум, когда на нём останется меньше 10 000 сум.</ModalBody>
            <ModalFooter orientation="vertical">
              <Button onClick={close} variant="tertiary">
                Не сейчас
              </Button>
              <Button onClick={close}>Подключить автоплатёж</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

/**
 * Обязательное решение: окно не закрывается ни щелчком по подложке, ни клавишей Escape, кнопки закрытия нет — только
 * кнопки подвала.
 *
 * @summary Окно без закрытия по подложке и Escape (dismissable=false, keyboardDismissDisabled)
 */
export const Required: Story = {
  args: { dismissable: false, keyboardDismissDisabled: true },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button>Открыть вклад</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalIcon color="warning">
                <TriangleExclamation aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Изменились условия вклада</ModalHeading>
            </ModalHeader>
            <ModalBody>
              С 1 декабря ставка по вкладу «Надёжный» — 18% годовых. Чтобы открыть вклад, примите новые условия.
            </ModalBody>
            <ModalFooter>
              <Button onClick={close} variant="tertiary">
                Отказаться
              </Button>
              <Button onClick={close}>Принять условия</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

export const RequiredTest: Story = {
  ...Required,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Открыть вклад' }))
    const dialog = await screen.findByRole('dialog', { name: 'Изменились условия вклада' })

    // Escape окно не закрывает.
    await userEvent.keyboard('{Escape}')
    await expect(dialog).toBeInTheDocument()

    // Щелчок рядом с окном (по подложке у края экрана) — тоже.
    await userEvent.click(document.elementFromPoint(1, 1) ?? document.body)
    await expect(dialog).toBeInTheDocument()

    // Закрывает только решение в подвале.
    await userEvent.click(screen.getByRole('button', { name: 'Принять условия' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Окно на размытой странице: страница угадывается, но не отвлекает — для коротких окон поверх насыщенного экрана.
 *
 * @summary Подложка с размытием (backdrop=blur)
 */
export const BlurBackdrop: Story = {
  args: { backdrop: 'blur', size: 'xs' },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button variant="tertiary">Сменить PIN-код</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть смену PIN-кода" />
            <ModalHeader align="center">
              <ModalIcon>
                <FileText aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Сменить PIN-код карты?</ModalHeading>
            </ModalHeader>
            <ModalBody>Старый PIN-код перестанет работать сразу после смены.</ModalBody>
            <ModalFooter orientation="vertical">
              <Button onClick={close} variant="tertiary">
                Отмена
              </Button>
              <Button onClick={close}>Сменить</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

export const BlurBackdropTest: Story = {
  ...BlurBackdrop,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Сменить PIN-код' }))
    await screen.findByRole('dialog', { name: 'Сменить PIN-код карты?' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Большой документ или таблица, которым нужен почти весь экран: окно с отступами от краёв, подвал прижат к низу.
 *
 * @summary Окно почти на весь экран (size=cover)
 */
export const Cover: Story = {
  args: { size: 'cover' },
  render: TariffTermsModal,
}

/**
 * Пошаговый сценарий, который заменяет экран: окно на весь экран без скруглений и тени.
 *
 * @summary Окно на весь экран (size=full)
 */
export const Full: Story = {
  args: { size: 'full' },
  render: TariffTermsModal,
}

export const FullTest: Story = {
  ...Full,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Условия тарифа' }))
    await screen.findByRole('dialog', { name: 'Условия тарифа «Премиум»' })
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Окно сверху экрана на любой ширине, а не внизу на телефоне: например, сообщение о том, что пропало соединение.
 *
 * @summary Окно у верхнего края (placement=top)
 */
export const Top: Story = {
  args: { placement: 'top', size: 'xs' },
  render: (args): ReactElement => (
    <ModalTrigger>
      <Button variant="tertiary">Проверить соединение</Button>
      <Modal {...args}>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalIcon color="warning">
                <TriangleExclamation aria-hidden="true" />
              </ModalIcon>
              <ModalHeading>Нет соединения с банком</ModalHeading>
            </ModalHeader>
            <ModalBody>Проверьте интернет. Платежи, начатые до обрыва, банк проведёт сам.</ModalBody>
            <ModalFooter>
              <Button onClick={close}>Понятно</Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  ),
}

// Окно, которое открывает не кнопка, а событие: состояние хранит приложение и передаёт в open.
function SessionExpiringModal(args: ModalProps): ReactElement {
  const [open, setOpen] = useState(true)

  return (
    <Modal
      {...args}
      onOpenChange={(next) => {
        setOpen(next)
        args.onOpenChange?.(next)
      }}
      open={open}
    >
      {({ close }) => (
        <>
          <ModalHeader>
            <ModalHeading>Сеанс скоро завершится</ModalHeading>
          </ModalHeader>
          <ModalBody>Через 1 минуту приложение закроется ради безопасности. Продолжить работу?</ModalBody>
          <ModalFooter>
            <Button onClick={close} variant="tertiary">
              Выйти
            </Button>
            <Button onClick={close}>Продолжить</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}

/**
 * Окно, которое открывает событие, а не кнопка, — истёк сеанс, пришёл ответ сервера: состояние в приложении, `open` и
 * `onOpenChange` у `Modal` без `ModalTrigger`.
 *
 * @summary Окно, открытое состоянием приложения (open, onOpenChange)
 */
export const Controlled: Story = {
  args: { onOpenChange: fn(), size: 'xs' },
  // Окно открыто с первого рендера: на странице документации история в своём iframe, иначе портал накрыл бы всю
  // страницу.
  parameters: { docs: { story: { height: '360px', inline: false } } },
  render: SessionExpiringModal,
}

export const ControlledTest: Story = {
  ...Controlled,
  play: async ({ args, userEvent }) => {
    // Окно открыто с первого рендера.
    await screen.findByRole('dialog', { name: 'Сеанс скоро завершится' })

    // Кнопка закрывает его и сообщает приложению новое состояние.
    await userEvent.click(screen.getByRole('button', { name: 'Продолжить' }))
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
