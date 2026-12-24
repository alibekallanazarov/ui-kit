import { createElement, type ReactElement, use } from 'react'

import { cn } from 'cn'
import {
  Focusable,
  OverlayArrow,
  TooltipContext,
  Tooltip as TooltipPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
  TooltipTriggerStateContext,
} from 'react-aria-components/Tooltip'

import type { TooltipProps, TooltipTriggerElementProps, TooltipTriggerProps } from './Tooltip.types.ts'

/**
 * Всплывающая подсказка: короткий текст, который поясняет иконку, элемент управления или сокращение. Появляется рядом с
 * элементом поверх страницы, с ролью `tooltip`; скринридер читает её как описание элемента после его имени. Обычный
 * стиль — светлый, `inverse` — тёмный (в тёмной теме наоборот); `showArrow` добавляет стрелку к элементу. Открывает
 * подсказку `TooltipTrigger`. Принимает `className` (объединяется со стилем через `cn`), `style` и глобальные атрибуты
 * React Aria элемента `div` (`data-*`, `dir`, `hidden`, `inert`, `lang`, `translate`, обработчики мыши, указателя,
 * касания, прокрутки и анимаций).
 *
 * - Одна-две короткие строки без ссылок и кнопок: фокус в подсказку не попадает, и с клавиатуры до них не дойти.
 * - Подсказка не заменяет имя: у кнопки-иконки задайте `aria-label`, а подсказка его покажет и дополнит.
 *
 * Для пояснения, которое нужно прочитать до действия, используйте текст на странице (`Text`) или подсказку поля
 * (`description` у `TextField`).
 *
 * @summary Всплывающая подсказка к элементу в обычном и инверсном стиле, со стрелкой или без
 */
export function Tooltip({
  children,
  className,
  inverse = false,
  offset,
  placement = 'top',
  ref,
  showArrow = false,
  ...props
}: TooltipProps): ReactElement {
  return (
    // Стиль _TooltipContainer макета: радиус 12px, отступы 8px и 4px, текст Body xs, тень shadow-overlay с размытием
    // фона из того же стиля эффекта; обычный — фон overlay и текст foreground-overlay, инверсный — наоборот. Ширина —
    // до 320px: в макете текст в одну строку, но по описанию макета подсказка бывает в 2 строки. Появление и
    // исчезновение: проявление с масштабом 90% и сдвигом 4px от элемента за 150 мс, исчезновение до 95% за 100 мс,
    // кривая ease-smooth, из точки элемента (--trigger-anchor-point); React Aria ставит data-entering и data-exiting и
    // ждёт конца перехода. Исчезающая подсказка не перехватывает указатель. Контур в режиме принудительных цветов — как
    // у Modal: фон и тень там пропадают. Отступ от элемента — 3px, а со стрелкой 7px (стрелка выступает на 6px).
    // Стрелка указывает на центр элемента, но не подходит к краю подсказки ближе 9px: так она не ложится на скругление
    // и стоит посередине однострочной подсказки сбоку от элемента (высота 28px — 9px, стрелка 10px и ещё 9px).
    <TooltipPrimitive
      arrowBoundaryOffset={9}
      className={cn(
        'tw:max-w-xs tw:origin-(--trigger-anchor-point) tw:rounded-xl tw:px-2 tw:py-1 tw:text-xs/5 tw:wrap-anywhere tw:shadow-overlay tw:backdrop-blur-blur tw:transition-[opacity,scale,translate] tw:duration-150 tw:ease-smooth tw:data-entering:scale-90 tw:data-entering:opacity-0 tw:data-exiting:pointer-events-none tw:data-exiting:scale-95 tw:data-exiting:opacity-0 tw:data-exiting:duration-100 tw:data-[placement=bottom]:data-entering:-translate-y-1 tw:data-[placement=left]:data-entering:translate-x-1 tw:data-[placement=right]:data-entering:-translate-x-1 tw:data-[placement=top]:data-entering:translate-y-1 tw:motion-reduce:transition-none tw:forced-colors:outline',
        inverse ? 'tw:bg-foreground-overlay tw:text-overlay' : 'tw:bg-overlay tw:text-foreground-overlay',
        className,
      )}
      offset={offset ?? (showArrow ? 7 : 3)}
      placement={placement}
      ref={ref}
      {...props}
    >
      {showArrow && (
        // Стрелка макета — квадрат 10px с радиусом 4px, повёрнутый на 45°, цвета фона подсказки; выступает на 6px.
        // OverlayArrow ставит свой блок вплотную к стороне подсказки, обращённой к элементу, и центрирует его сдвигом
        // через transform, поэтому поворот — у вложенного элемента, а отрицательный отступ возвращает центр ромба на
        // 1px внутрь подсказки. В режиме принудительных цветов стрелка скрыта: её фон браузер заменяет фоном страницы,
        // и она перекрывала бы контур подсказки.
        <OverlayArrow className="tw:size-2.5 tw:data-[placement=bottom]:-mb-1.5 tw:data-[placement=left]:-ml-1.5 tw:data-[placement=right]:-mr-1.5 tw:data-[placement=top]:-mt-1.5 tw:forced-colors:hidden">
          <span
            className={cn(
              'tw:block tw:size-full tw:rotate-45 tw:rounded-sm',
              inverse ? 'tw:bg-foreground-overlay' : 'tw:bg-overlay',
            )}
          />
        </OverlayArrow>
      )}
      {children}
    </TooltipPrimitive>
  )
}

/**
 * Подсказка к элементу: первый дочерний элемент — элемент, к которому она относится (кнопка, ссылка), второй —
 * `Tooltip`. Подсказка появляется при наведении указателя через `delay` и сразу при фокусе с клавиатуры, а пока одна
 * подсказка открыта, соседние появляются без задержки. Исчезает через `closeDelay` после ухода указателя, сразу при
 * потере фокуса, нажатии элемента и любой клавиши в нём (Escape, Tab, стрелки — поэтому подсказка к полю ввода исчезает
 * с первым символом). Пока подсказка открыта, элемент связан с ней через `aria-describedby` (ссылка дополняет свой
 * `aria-describedby` элемента). Без `open` подсказка управляет состоянием сама; `onOpenChange` и `open` — чтобы
 * управлять им из приложения. Своего DOM-элемента не рендерит.
 *
 * - Элемент должен получать фокус: у заблокированного элемента (`disabled` у `Button` или `Link`) нет ни наведения, ни
 *   фокуса, и подсказка не появится.
 * - На сенсорных экранах наведения нет: не прячьте в подсказку то, без чего нельзя выполнить действие.
 *
 * @summary Показ Tooltip при наведении и фокусе на элементе
 */
export function TooltipTrigger({
  children: [trigger, tooltip],
  closeDelay = 500,
  defaultOpen,
  delay = 1500,
  disabled = false,
  onOpenChange,
  open,
  trigger: triggerMode = 'hover',
}: TooltipTriggerProps): ReactElement {
  return (
    // TooltipTrigger React Aria передаёт элементу обработчики наведения и фокуса через контекст, а Focusable —
    // нативному элементу: Button библиотеки — обычный button, а не кнопка React Aria.
    <TooltipTriggerPrimitive
      closeDelay={closeDelay}
      defaultOpen={defaultOpen}
      delay={delay}
      isDisabled={disabled}
      isOpen={open}
      onOpenChange={onOpenChange}
      trigger={triggerMode}
    >
      <TooltipTriggerElement>{trigger}</TooltipTriggerElement>
      {tooltip}
    </TooltipTriggerPrimitive>
  )
}

// Элемент подсказки в Focusable. Focusable объединяет свои пропсы с пропсами элемента через mergeProps, где
// aria-describedby элемента заменил бы ссылку на открытую подсказку, поэтому ссылка дописывается к нему здесь — по id
// подсказки и состоянию из публичных контекстов TooltipTrigger React Aria.
function TooltipTriggerElement({ children }: TooltipTriggerElementProps): ReactElement {
  const state = use(TooltipTriggerStateContext)
  const tooltip = use(TooltipContext)
  const ownDescribedBy = children.props['aria-describedby']
  // id в TooltipProps React Aria не объявлен (его кладёт useTooltipTrigger), поэтому тип сужает проверка.
  const tooltipId =
    state?.isOpen && tooltip && 'id' in tooltip && typeof tooltip.id === 'string' ? tooltip.id : undefined
  // Заблокированный элемент (disabled у Button или Link) Focusable должен знать: иначе он ставит ему tabIndex 0 — Link
  // без href попадает в порядок Tab, — а у button[disabled] в режиме разработки предупреждает, что элемент не получает
  // фокус.
  const disabled = 'disabled' in children.props && children.props.disabled === true

  return (
    <Focusable isDisabled={disabled}>
      {/* createElement с типом и пропсами элемента, а не cloneElement: его тип результата теряет строковый тип */}
      {/* элемента, которого требует Focusable. */}
      {typeof ownDescribedBy === 'string' && tooltipId
        ? createElement(children.type, {
            ...children.props,
            // Пустая строка тоже заменила бы ссылку при слиянии, поэтому ссылка дописывается и к ней.
            'aria-describedby': `${tooltipId} ${ownDescribedBy}`.trim(),
            // key, в отличие от ref, не входит в пропсы: без него React создал бы элемент заново, и он потерял бы
            // фокус. null стал бы строкой "null".
            key: children.key ?? undefined,
          })
        : children}
    </Focusable>
  )
}
