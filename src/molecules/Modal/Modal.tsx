import { type ReactElement, use } from 'react'

import { cn } from 'cn'
import { Dialog, DialogTrigger, OverlayTriggerStateContext } from 'react-aria-components/Dialog'
import { Heading } from 'react-aria-components/Heading'
import { Modal as ModalContainer, ModalOverlay } from 'react-aria-components/Modal'
import { Pressable } from 'react-aria-components/Pressable'

import { Avatar } from '~/atoms/Avatar/index.ts'
import { ButtonGroupContext } from '~/atoms/Button/index.ts'
import { CloseButton } from '~/atoms/CloseButton/index.ts'
import { TextFieldContext } from '~/atoms/Input/index.ts'

import { ModalScrollContext } from './Modal.context.ts'
import {
  backdrops,
  containerPlacements,
  dialogPlacements,
  dialogSizes,
  footerOrientations,
  headerAligns,
} from './Modal.styles.ts'
import type {
  ModalBodyProps,
  ModalCloseButtonProps,
  ModalFooterProps,
  ModalHeaderProps,
  ModalHeadingProps,
  ModalIconProps,
  ModalProps,
  ModalTriggerProps,
} from './Modal.types.ts'

/**
 * Модальное окно: прерывает работу на странице ради решения или короткой задачи — подтвердить перевод, удалить шаблон,
 * заполнить небольшую форму. Окно поверх затемнённой страницы, фокус заперт в нём, страница под ним не прокручивается и
 * скрыта от скринридеров; Escape и щелчок по подложке закрывают окно. Собирается из частей: `ModalCloseButton`,
 * `ModalHeader` с `ModalIcon` и `ModalHeading`, `ModalBody`, `ModalFooter` с кнопками. Открывает окно `ModalTrigger`
 * или проп `open`. Принимает `className` (объединяется со стилем окна через `cn`), `id`, `style`, атрибуты имени и
 * описания (`aria-describedby`, `aria-details`, `aria-label`, `aria-labelledby`) и глобальные атрибуты React Aria
 * элемента `section` (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя, касания,
 * прокрутки и анимаций).
 *
 * - Одна задача на окно и одно главное действие в подвале; подробности — на отдельном экране.
 * - Заголовок обязателен: по `ModalHeading` скринридер называет окно. Без видимого заголовка задайте `aria-label`.
 * - Кнопки, которые закрывают окно («Отмена»), получают `close` из функции в `children`.
 * - Не открывайте окно поверх другого окна.
 * - Не ставьте кнопку, которая открывает окно, внутрь `CheckboxGroup` и `RadioGroup`: ошибка группы и её обязательность
 *   перешли бы к флажкам и радиокнопкам окна.
 *
 * Для сообщения, которое остаётся на странице, используйте `Card`; для сообщения о результате, которое не прерывает
 * работу, — уведомление `toast`.
 *
 * @summary Модальное окно с шапкой, телом и подвалом в 6 размерах, с подложкой и прокруткой
 */
export function Modal({
  backdrop = 'opaque',
  children,
  className,
  dismissable = true,
  keyboardDismissDisabled = false,
  onOpenChange,
  open,
  placement = 'auto',
  ref,
  scroll = 'inside',
  size = 'md',
  ...props
}: ModalProps): ReactElement {
  return (
    // Три слоя: подложка на весь экран (ModalOverlay React Aria), контейнер, который ставит окно на место (Modal React
    // Aria), и само окно (Dialog React Aria). Высота — видимая часть экрана, которую React Aria передаёт переменной
    // --visual-viewport-height: без экранной клавиатуры. Подложка и контейнер проявляются через переходы на атрибутах
    // data-entering и data-exiting, которые React Aria ставит, пока окно появляется и исчезает: подложка — 150 мс
    // (исчезает за 100 мс), контейнер — 250 мс с масштабом и сдвигом (исчезает за 100 мс). Исчезающая подложка не
    // перехватывает указатель, как список Select и Tooltip: иначе щелчок по странице сразу после закрытия окна терялся
    // бы. z-index — как у оверлеев React Aria (100000), чтобы окно было выше элементов страницы с собственным z-index.
    <ModalOverlay
      className={cn(
        'tw:fixed tw:inset-0 tw:z-100000 tw:flex tw:h-(--visual-viewport-height) tw:items-center tw:justify-center tw:transition-opacity tw:duration-150 tw:ease-out tw:data-entering:opacity-0 tw:data-exiting:pointer-events-none tw:data-exiting:opacity-0 tw:data-exiting:duration-100 tw:motion-reduce:transition-none',
        backdrops[backdrop],
        // При прокрутке снаружи прокручивается подложка, а окно начинается сверху.
        scroll === 'outside' && 'tw:items-start tw:overflow-y-auto',
      )}
      isDismissable={dismissable}
      isKeyboardDismissDisabled={keyboardDismissDisabled}
      isOpen={open}
      onOpenChange={onOpenChange}
    >
      {/* Контейнер не принимает указатель (окно принимает): React Aria считает щелчок по нему щелчком внутри окна, */}
      {/* и щелчок рядом с окном не закрывал бы его. */}
      <ModalContainer
        className={cn(
          'tw:pointer-events-none tw:flex tw:w-full tw:min-w-0 tw:flex-1 tw:flex-col tw:items-center tw:transition-[opacity,scale,translate] tw:duration-250 tw:ease-out-quad tw:data-entering:opacity-0 tw:data-exiting:opacity-0 tw:data-exiting:duration-100 tw:motion-reduce:transition-none',
          scroll === 'inside' ? 'tw:h-(--visual-viewport-height)' : 'tw:min-h-(--visual-viewport-height)',
          // Отступ окна от края экрана и масштаб при появлении и исчезновении; full занимает весь экран и только
          // проявляется.
          size === 'full' ? 'tw:p-0' : 'tw:p-4 tw:data-entering:scale-105 tw:data-exiting:scale-95 tw:sm:p-10',
          containerPlacements[placement],
        )}
      >
        <ModalScrollContext value={scroll}>
          {/* Стиль Modal макета: фон overlay, радиус 24px, отступ 24px, тень shadow-overlay с размытием фона из */}
          {/* того же стиля эффекта, цвет текста foreground-overlay. Контур в режиме принудительных цветов — как у */}
          {/* Card: фон и тень там пропадают. outline-solid нужен, потому что outline-none (окно получает фокус, но */}
          {/* кольца у него нет) обнуляет стиль контура, который берёт утилита outline. */}
          <Dialog
            className={cn(
              'tw:pointer-events-auto tw:relative tw:flex tw:w-full tw:flex-col tw:rounded-3xl tw:bg-overlay tw:p-6 tw:wrap-anywhere tw:text-foreground-overlay tw:backdrop-blur-blur tw:outline-none tw:forced-colors:outline tw:forced-colors:outline-solid',
              // Тень не перекрыть классом shadow-none: cn не знает токенов темы и оставил бы оба класса.
              size !== 'full' && 'tw:shadow-overlay',
              dialogSizes[size],
              dialogPlacements[placement],
              // Прокрутка внутри: окно не выше контейнера, прокручивается ModalBody; снаружи — окно не сжимается.
              scroll === 'inside' ? 'tw:max-h-full tw:min-h-0 tw:overflow-clip' : 'tw:shrink-0',
              className,
            )}
            ref={ref}
            {...props}
          >
            {/* Контекст React проходит сквозь портал, и окно, открытое кнопкой из ButtonGroup или суффикса */}
            {/* InputGroup, передало бы своим кнопкам и полям стиль группы и атрибуты чужого поля. Окно сбрасывает */}
            {/* контексты атомов, как clearContexts у оверлеев React Aria. Контексты молекул окну, тоже молекуле, */}
            {/* недоступны по правилу слоёв, поэтому кнопку окна внутрь группы полей не ставят (JSDoc). */}
            {(renderProps) => (
              <ButtonGroupContext value={null}>
                <TextFieldContext value={null}>
                  {typeof children === 'function' ? children(renderProps) : children}
                </TextFieldContext>
              </ButtonGroupContext>
            )}
          </Dialog>
        </ModalScrollContext>
      </ModalContainer>
    </ModalOverlay>
  )
}

/**
 * Тело окна: пояснение к заголовку и содержимое задачи — абзацы текста, поля формы — в столбец через 12px. Текст — Body
 * sm приглушённым цветом, как в макете; после шапки с `align="center"` — по центру. При `scroll="inside"` у `Modal`
 * длинное тело прокручивается, а шапка и подвал остаются на месте. Принимает `className` (объединяется со стилем через
 * `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Текст и поля окна в столбец с прокруткой длинного содержимого
 */
export function ModalBody({ className, ref, ...props }: ModalBodyProps): ReactElement {
  const scroll = use(ModalScrollContext)

  return (
    // Столбец через 12px — modal-body макета. Отступ 4px внутри и такой же отрицательный снаружи: кольца фокуса полей у
    // края тела не обрезаются при прокрутке, а текст стоит там же, где без них. После шапки — 8px (4px отступа и 4px
    // поля), как в макете; после шапки по центру текст тоже по центру, как в примерах макета. Тело растягивается в окне
    // cover и full, прижимая подвал к низу.
    <div
      className={cn(
        'tw:-m-1 tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:gap-3 tw:p-1 tw:text-sm/6 tw:text-foreground-muted tw:[[data-align=center]+&]:text-center tw:[[data-slot=modal-header]+&]:mt-1',
        scroll === 'inside' && 'tw:overflow-y-auto tw:overscroll-contain',
        className,
      )}
      data-slot="modal-body"
      ref={ref}
      {...props}
    />
  )
}

/**
 * Кнопка закрытия окна: `CloseButton` в правом верхнем углу (16px сверху, 10px от края, как в макете). Закрывает окно и
 * вызывает `onClick`. Ставьте её первой в `Modal`: тогда она первая и по Tab. Принимает `className` (объединяется со
 * стилем через `cn`) и остальные атрибуты элемента `button`, кроме `children` и `type`; `aria-label` обязателен.
 *
 * @summary Кнопка-крестик в углу окна, которая его закрывает
 */
export function ModalCloseButton({ className, onClick, ...props }: ModalCloseButtonProps): ReactElement {
  const state = use(OverlayTriggerStateContext)

  return (
    <CloseButton
      className={cn('tw:absolute tw:inset-e-2.5 tw:top-4', className)}
      onClick={(event) => {
        onClick?.(event)
        state?.close()
      }}
      {...props}
    />
  )
}

/**
 * Подвал окна: кнопки, которые решают его задачу, — второстепенная (`Button` варианта `tertiary`, «Отмена») и главная
 * (`primary`). Ставьте их в этом порядке: в строке главная справа, в столбце сверху. Расположение задаёт `orientation`.
 * Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `div`.
 *
 * - Одна главная кнопка; для разрушительного действия — `danger`.
 * - Подпись кнопки называет действие («Удалить»), а не «Да» или «ОК».
 *
 * @summary Строка или столбец кнопок окна
 */
export function ModalFooter({ className, orientation = 'horizontal', ref, ...props }: ModalFooterProps): ReactElement {
  return (
    // Промежуток между кнопками 8px, отступ от шапки или тела — 20px, как в макете.
    <div
      className={cn(
        'tw:flex tw:gap-2 tw:[:is([data-slot=modal-header],[data-slot=modal-body])+&]:mt-5',
        footerOrientations[orientation],
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}

/**
 * Шапка окна: о чём оно — иконка `ModalIcon` и заголовок `ModalHeading` в столбец через 12px. Выравнивание задаёт
 * `align`; при `start` справа оставлено место под `ModalCloseButton`. Принимает `className` (объединяется со стилем
 * через `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Шапка окна с иконкой и заголовком по левому краю или по центру
 */
export function ModalHeader({ align = 'start', className, ref, ...props }: ModalHeaderProps): ReactElement {
  return (
    // data-slot — для отступов между частями (ModalBody, ModalFooter), data-align — для выравнивания ModalBody.
    <div
      className={cn('tw:flex tw:flex-col tw:gap-3', headerAligns[align], className)}
      data-align={align}
      data-slot="modal-header"
      ref={ref}
      {...props}
    />
  )
}

/**
 * Заголовок окна: задача или вопрос одной короткой фразой («Удалить шаблон?»). Стиль Body base medium, как в макете, на
 * элементе `h2`; по нему скринридер называет окно (`aria-labelledby`). Ставьте его в `ModalHeader`. Принимает
 * `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `h2`.
 *
 * @summary Заголовок h2 окна, который называет его для скринридеров
 */
export function ModalHeading({ className, ...props }: ModalHeadingProps): ReactElement {
  // slot="title": Dialog React Aria даёт заголовку id, уровень 2 и связывает с ним окно. Цвет — foreground-overlay
  // окна, по наследованию.
  return <Heading className={cn('tw:text-base/7 tw:font-medium', className)} slot="title" {...props} />
}

/**
 * Иконка окна: круг 40px с иконкой 16px, цвет которого говорит о смысле окна — успех, предупреждение, удаление. Ставьте
 * её в `ModalHeader` перед `ModalHeading`. Оформление: скрыта от скринридеров, смысл передаёт заголовок. Принимает
 * `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `span`, кроме `aria-label` и
 * `aria-labelledby`.
 *
 * @summary Иконка 40px в шапке окна в 5 цветах
 */
export function ModalIcon({ className, color = 'default', ...props }: ModalIconProps): ReactElement {
  // Avatar 40px, как в макете: нейтральная иконка — на серой подложке default, цветная — на бледной подложке своего
  // цвета. Без имени (aria-label, aria-labelledby; их тип пропсов не принимает) Avatar скрыт от скринридеров.
  return (
    <Avatar
      className={cn('tw:size-10', className)}
      color={color}
      variant={color === 'default' ? 'default' : 'soft'}
      {...props}
    />
  )
}

/**
 * Открытие модального окна кнопкой: первый дочерний элемент — кнопка (`Button`), второй — `Modal`. Нажатие кнопки
 * открывает окно, после закрытия фокус возвращается на неё; кнопка получает `aria-expanded` и, пока окно открыто,
 * `aria-controls`. Заблокированная кнопка и кнопка в состоянии загрузки (`disabled` и `pending` у `Button`) окно не
 * открывают — ни указателем, ни с клавиатуры. Без `open` окно управляет состоянием само; `onOpenChange` и `open` —
 * чтобы управлять им из приложения. Своего DOM-элемента не рендерит.
 *
 * Для окна, которое открывает не кнопка, а событие (истёк сеанс, пришёл ответ сервера), используйте `Modal` с `open`
 * без `ModalTrigger`.
 *
 * @summary Открытие Modal кнопкой с возвратом фокуса на неё после закрытия
 */
export function ModalTrigger({
  children: [trigger, modal],
  defaultOpen,
  onOpenChange,
  open,
}: ModalTriggerProps): ReactElement {
  // Нажатие Pressable (usePress React Aria) смотрит только на isDisabled: aria-disabled кнопки в состоянии загрузки
  // (pending у Button) его не останавливает, и Enter или пробел открывали бы окно. Заблокированную кнопку (disabled)
  // Pressable тоже должен знать: иначе в режиме разработки он предупреждает, что элемент не получает фокус.
  const triggerDisabled =
    ('disabled' in trigger.props && trigger.props.disabled === true) ||
    ('pending' in trigger.props && trigger.props.pending === true)

  return (
    // DialogTrigger React Aria передаёт кнопке свойства нажатия через контекст, а Pressable — нативному элементу:
    // Button библиотеки — обычный button, а не кнопка React Aria.
    <DialogTrigger defaultOpen={defaultOpen} isOpen={open} onOpenChange={onOpenChange}>
      <Pressable isDisabled={triggerDisabled}>{trigger}</Pressable>
      {modal}
    </DialogTrigger>
  )
}
