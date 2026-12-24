import { createRef, type ReactElement, use } from 'react'

import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Button, ButtonGroupContext } from '~/atoms/Button/index.ts'
import { TextFieldContext } from '~/atoms/Input/index.ts'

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

// Окно, открытое с первого рендера: шапка с заголовком, тело и подвал.
const renderOpenModal = (props: Omit<ModalProps, 'open'> = {}): ReturnType<typeof render> =>
  render(
    <Modal open {...props}>
      <ModalHeader data-testid="header">
        <ModalHeading>Подтвердите перевод</ModalHeading>
      </ModalHeader>
      <ModalBody data-testid="body">Комиссии нет</ModalBody>
      <ModalFooter data-testid="footer" />
    </Modal>,
  )

// Показывает, получил ли он контекст поля. Его потребитель — InputGroupInput, молекула: тест окна её не импортирует.
function FieldContextProbe(): ReactElement {
  return <output>{use(TextFieldContext) ? 'поле' : 'нет поля'}</output>
}

const getParent = (element: HTMLElement): HTMLElement => {
  const parent = element.parentElement
  if (!parent) {
    throw new Error('У элемента нет родителя')
  }
  return parent
}

// Контейнер окна — родитель элемента с ролью dialog, подложка — родитель контейнера.
const getLayers = (): { container: HTMLElement; dialog: HTMLElement; overlay: HTMLElement } => {
  const dialog = screen.getByRole('dialog')
  const container = getParent(dialog)
  return { container, dialog, overlay: getParent(container) }
}

describe('Modal', () => {
  it('ModalTrigger открывает окно кнопкой и возвращает на неё фокус после закрытия', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <ModalTrigger onOpenChange={onOpenChange}>
        <button type="button">Перевести</button>
        <Modal>
          <ModalHeading>Подтвердите перевод</ModalHeading>
        </Modal>
      </ModalTrigger>,
    )
    const trigger = screen.getByRole('button', { name: 'Перевести' })

    await user.click(trigger)

    expect(screen.getByRole('dialog', { name: 'Подтвердите перевод' })).toBeTruthy()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(onOpenChange).toHaveBeenLastCalledWith(true)

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    // Фокус React Aria возвращает в следующем кадре.
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('кнопка в состоянии загрузки не открывает окно ни щелчком, ни с клавиатуры', async () => {
    // Щелчок — мимо проверки pointer-events: у кнопки в состоянии загрузки их нет, а проверяется именно отказ.
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(
      <ModalTrigger>
        <Button pending>Перевести</Button>
        <Modal>
          <ModalHeading>Подтвердите перевод</ModalHeading>
        </Modal>
      </ModalTrigger>,
    )
    const trigger = screen.getByRole('button', { name: 'Перевести' })

    await user.tab()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(document.activeElement).toBe(trigger)
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(trigger)

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('заблокированная кнопка не открывает окно и не вызывает предупреждений', async () => {
    // Щелчок — мимо проверки pointer-events: у заблокированной кнопки их нет, а проверяется именно отказ.
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    render(
      <ModalTrigger>
        <Button disabled>Перевести</Button>
        <Modal>
          <ModalHeading>Подтвердите перевод</ModalHeading>
        </Modal>
      </ModalTrigger>,
    )

    await user.click(screen.getByRole('button', { name: 'Перевести' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(warn).not.toHaveBeenCalled()
  })

  it('по умолчанию — размер md, подложка opaque, прокрутка внутри и положение auto', () => {
    renderOpenModal()

    const { container, dialog, overlay } = getLayers()
    expect(dialog.tagName).toBe('SECTION')
    expect([...dialog.classList]).toEqual(
      expect.arrayContaining(['tw:max-h-full', 'tw:mt-auto', 'tw:shadow-overlay', 'tw:sm:max-w-160', 'tw:sm:my-auto']),
    )
    expect([...container.classList]).toEqual(
      expect.arrayContaining(['tw:data-entering:scale-105', 'tw:h-(--visual-viewport-height)', 'tw:p-4']),
    )
    expect(overlay.classList.contains('tw:bg-backdrop')).toBe(true)
    expect(overlay.classList.contains('tw:overflow-y-auto')).toBe(false)
    expect(screen.getByTestId('body').classList.contains('tw:overflow-y-auto')).toBe(true)
  })

  it('backdrop, placement, scroll и size задают классы слоёв', () => {
    renderOpenModal({ backdrop: 'blur', placement: 'top', scroll: 'outside', size: 'full' })

    const { container, dialog, overlay } = getLayers()
    expect([...dialog.classList]).toEqual(expect.arrayContaining(['tw:h-full', 'tw:rounded-none']))
    // Окно сверху — в начале столбца, без автоматического отступа.
    expect(dialog.classList.contains('tw:mt-auto')).toBe(false)
    expect(dialog.classList.contains('tw:shrink-0')).toBe(true)
    // Окно на весь экран — без тени: в тёмной теме её внутренний слой был бы виден у края экрана.
    expect(dialog.classList.contains('tw:shadow-overlay')).toBe(false)
    expect([...container.classList]).toEqual(
      expect.arrayContaining(['tw:data-entering:-translate-y-1', 'tw:min-h-(--visual-viewport-height)', 'tw:p-0']),
    )
    // Окно на весь экран не масштабируется при появлении.
    expect(container.classList.contains('tw:data-entering:scale-105')).toBe(false)
    expect([...overlay.classList]).toEqual(expect.arrayContaining(['tw:backdrop-blur-backdrop', 'tw:overflow-y-auto']))
    expect(screen.getByTestId('body').classList.contains('tw:overflow-y-auto')).toBe(false)
  })

  it('без dismissable и с keyboardDismissDisabled Escape окно не закрывает', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    renderOpenModal({ dismissable: false, keyboardDismissDisabled: true, onOpenChange })

    await user.keyboard('{Escape}')

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('функция в children получает close, который закрывает окно', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Modal aria-label="Сеанс скоро завершится" onOpenChange={onOpenChange} open>
        {({ close }) => (
          <button onClick={close} type="button">
            Продолжить
          </button>
        )}
      </Modal>,
    )

    await user.click(screen.getByRole('button', { name: 'Продолжить' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('окно не передаёт содержимому контексты группы кнопок и поля, в которых его открыли', () => {
    render(
      <ButtonGroupContext value={{ orientation: 'horizontal', size: 'sm' }}>
        <TextFieldContext value={{ id: 'amount' }}>
          <Modal aria-label="Выбор способа перевода" open>
            <Button>По номеру карты</Button>
            <FieldContextProbe />
          </Modal>
        </TextFieldContext>
      </ButtonGroupContext>,
    )

    const button = screen.getByRole('button', { name: 'По номеру карты' })
    expect(button.classList.contains('tw:not-first:rounded-s-none')).toBe(false)
    expect(button.classList.contains('tw:h-9')).toBe(true)
    expect(screen.getByRole('status').textContent).toBe('нет поля')
  })

  it('кнопка закрытия вызывает onClick и закрывает окно', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <Modal aria-label="Перевод" onOpenChange={onOpenChange} open>
        <ModalCloseButton aria-label="Закрыть окно перевода" onClick={onClick} />
      </Modal>,
    )
    const close = screen.getByRole('button', { name: 'Закрыть окно перевода' })

    await user.click(close)

    expect([...close.classList]).toEqual(expect.arrayContaining(['tw:absolute', 'tw:inset-e-2.5', 'tw:top-4']))
    expect(onClick).toHaveBeenCalledOnce()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('кнопка закрытия без onClick и вне окна не падает', async () => {
    const user = userEvent.setup()
    render(<ModalCloseButton aria-label="Закрыть" />)

    await user.click(screen.getByRole('button', { name: 'Закрыть' }))

    expect(screen.getByRole('button', { name: 'Закрыть' })).toBeTruthy()
  })

  it('шапка, тело и подвал получают классы выравнивания и расположения', () => {
    const { rerender } = render(
      <>
        <ModalHeader data-testid="header" />
        <ModalFooter data-testid="footer" />
      </>,
    )

    expect(screen.getByTestId('header').classList.contains('tw:pe-6')).toBe(true)
    expect(screen.getByTestId('header').getAttribute('data-align')).toBe('start')
    expect(screen.getByTestId('footer').classList.contains('tw:sm:flex-row')).toBe(true)

    rerender(
      <>
        <ModalHeader align="center" data-testid="header" />
        <ModalFooter data-testid="footer" orientation="vertical" />
      </>,
    )

    expect(screen.getByTestId('header').classList.contains('tw:text-center')).toBe(true)
    expect(screen.getByTestId('header').getAttribute('data-align')).toBe('center')
    expect(screen.getByTestId('footer').classList.contains('tw:sm:flex-row')).toBe(false)
  })

  it('иконка — круг 40px: нейтральная на подложке default, цветная — на soft-подложке своего цвета', () => {
    const { rerender } = render(<ModalIcon data-testid="icon" />)

    expect([...screen.getByTestId('icon').classList]).toEqual(
      expect.arrayContaining(['tw:bg-default', 'tw:size-10', 'tw:text-default-foreground']),
    )
    expect(screen.getByTestId('icon').getAttribute('aria-hidden')).toBe('true')

    rerender(<ModalIcon color="danger" data-testid="icon" />)

    expect([...screen.getByTestId('icon').classList]).toEqual(
      expect.arrayContaining(['tw:bg-danger-soft', 'tw:text-danger-soft-foreground']),
    )
  })

  it('заголовок — h2, который называет окно', () => {
    renderOpenModal()

    expect(screen.getByRole('heading', { level: 2, name: 'Подтвердите перевод' })).toBeTruthy()
    expect(screen.getByRole('dialog', { name: 'Подтвердите перевод' })).toBeTruthy()
  })

  it('части объединяют className и передают DOM-элементы в ref', () => {
    const bodyRef = createRef<HTMLDivElement>()
    const dialogRef = createRef<HTMLElement>()
    const footerRef = createRef<HTMLDivElement>()
    const headerRef = createRef<HTMLDivElement>()
    const headingRef = createRef<HTMLHeadingElement>()
    const iconRef = createRef<HTMLSpanElement>()
    render(
      <Modal className="tw:max-w-96" open ref={dialogRef}>
        <ModalHeader className="tw:gap-2" ref={headerRef}>
          <ModalIcon className="tw:size-12" ref={iconRef} />
          <ModalHeading ref={headingRef}>Подтвердите перевод</ModalHeading>
        </ModalHeader>
        <ModalBody ref={bodyRef} />
        <ModalFooter ref={footerRef} />
      </Modal>,
    )

    const dialog = screen.getByRole('dialog')
    expect(dialogRef.current).toBe(dialog)
    expect(dialog.classList.contains('tw:max-w-96')).toBe(true)
    expect(headerRef.current?.classList.contains('tw:gap-2')).toBe(true)
    expect(headerRef.current?.classList.contains('tw:gap-3')).toBe(false)
    expect(iconRef.current?.classList.contains('tw:size-12')).toBe(true)
    expect(iconRef.current?.classList.contains('tw:size-10')).toBe(false)
    expect(headingRef.current).toBe(screen.getByRole('heading'))
    expect(dialog.contains(bodyRef.current)).toBe(true)
    expect(dialog.contains(footerRef.current)).toBe(true)
  })

  it('имя иконки TypeScript отклоняет: с ним она стала бы картинкой, хотя окно называет заголовок', () => {
    render(
      <>
        {/* @ts-expect-error имя окна — его заголовок. */}
        <ModalIcon aria-label="Предупреждение" />
        {/* @ts-expect-error имя окна — его заголовок. */}
        <ModalIcon aria-labelledby="warning" />
      </>,
    )

    expect(screen.getAllByRole('img')).toHaveLength(2)
  })
})
