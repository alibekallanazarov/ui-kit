import { useId, type ReactElement } from 'react'

import { cn } from 'cn'

import { colors, tracks } from './Spinner.styles.ts'
import type { SpinnerProps } from './Spinner.types.ts'

/**
 * Спиннер: индикатор загрузки неизвестной длительности — данные загружаются, операция выполняется. Кольцо 24px с дугой,
 * которая вращается по часовой стрелке; при включённом в системе уменьшении движения дуга не вращается. Это элемент
 * `svg` с ролью `status` и доступным именем «Загрузка». Принимает `className` (объединяется со стилем через `cn`;
 * размер задаётся классом, например `size-8`) и остальные атрибуты элемента `svg`.
 *
 * - Показывайте спиннер на месте содержимого, которое загружается, а не поверх всего экрана.
 * - Появившийся спиннер скринридеры объявляют не всегда: живую область, которая появилась вместе с текстом, многие из
 *   них пропускают. Если о загрузке важно сообщить, пишите о ней в элемент с ролью `status`, который уже есть на
 *   странице.
 * - Для загрузки по кнопке задайте ей `pending`, а спиннер с `color="current"` поставьте в `children` перед текстом:
 *   кнопка задаёт ему размер 16px, как иконке. В кнопке с текстом задайте спиннеру `aria-hidden`: о загрузке говорит
 *   текст («Переводим…»).
 *
 * @summary Вращающийся индикатор загрузки в 5 цветах
 */
export function Spinner({
  'aria-label': ariaLabel = 'Загрузка',
  className,
  color = 'accent',
  ref,
  ...props
}: SpinnerProps): ReactElement {
  // Идентификаторы градиентов уникальны на странице: спиннеров может быть несколько.
  const id = useId()
  const tailId = `${id}-tail`
  const headId = `${id}-head`

  return (
    // Геометрия макета Spinner: кольцо радиусом 12 с обводкой 4 в поле 28×28 (обводка в Figma выходит за рамку 24px на
    // 2px), вписанное в 24px. Дорожка — цвет default-hover (у current — см. tracks); дуга в макете — угловой градиент
    // от цвета дорожки к цвету спиннера по всему кругу и круглый конец на «трёх часах». Углового градиента у обводки в
    // SVG нет, поэтому он собран из двух полуокружностей с линейными градиентами прозрачности цвета текста: хвост
    // (нижняя половина) — от 0 до 0,5, голова (верхняя) — от 0,5 до 1. Круглый конец — отдельный круг: скругление
    // концов обводки легло бы и на стык полуокружностей. Вращение — tw:animate-spin при разрешённом движении, как в
    // документации Tailwind.
    <svg
      aria-label={ariaLabel}
      className={cn('tw:size-6 tw:shrink-0 tw:motion-safe:animate-spin', colors[color], className)}
      fill="none"
      ref={ref}
      // Роль status: о загрузке сообщается скринридеру. Правило предлагает элемент output, но он — результат вычисления
      // или действия в форме, а не индикатор загрузки; к тому же корнем должен быть svg, чтобы Button задавал ему
      // размер.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="status"
      strokeWidth={4}
      viewBox="0 0 28 28"
      {...props}
    >
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id={tailId} x1={26} x2={2} y1={14} y2={14}>
          <stop stopColor="currentColor" stopOpacity={0} />
          <stop offset={1} stopColor="currentColor" stopOpacity={0.5} />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id={headId} x1={2} x2={26} y1={14} y2={14}>
          <stop stopColor="currentColor" stopOpacity={0.5} />
          <stop offset={1} stopColor="currentColor" />
        </linearGradient>
      </defs>
      <circle className={tracks[color]} cx={14} cy={14} r={12} />
      <path d="M26 14a12 12 0 0 1-24 0" stroke={`url(#${tailId})`} />
      <path d="M2 14a12 12 0 0 1 24 0" stroke={`url(#${headId})`} />
      <circle cx={26} cy={14} fill="currentColor" r={2} />
    </svg>
  )
}
