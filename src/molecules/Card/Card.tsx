import { type ReactElement, use } from 'react'

import { cn } from 'cn'

import { CloseButton } from '~/atoms/CloseButton/index.ts'
import { Text } from '~/atoms/Text/index.ts'

import { CardLayoutContext } from './Card.context.ts'
import { images, layouts, variants } from './Card.styles.ts'
import type {
  CardCloseButtonProps,
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardImageProps,
  CardProps,
  CardTitleProps,
} from './Card.types.ts'

/**
 * Карточка: контейнер, который объединяет содержимое и действия об одном предмете — предложение банка, уведомление,
 * карту, подборку. Собирается из частей: `CardImage` (или иконка `svg` первым дочерним элементом в раскладке `basic`),
 * `CardHeader` с `CardTitle` и `CardDescription`, `CardContent` (в раскладке `side` — столбец шапки и подвала рядом с
 * картинкой), `CardFooter` с действием и `CardCloseButton`. Раскладку частей задаёт `layout`, подложку — `variant`.
 * Ширину задаёт контейнер, длинный текст переносится. Принимает `className` (объединяется со стилем через `cn`) и
 * остальные атрибуты элемента `div`.
 *
 * - В карточке одна тема и одно главное действие; подробности — на отдельном экране.
 * - Карточки одного списка делайте одной раскладки и подложки.
 * - Вся карточка не кликабельна: действие — `Button` или `Link` в `CardFooter`.
 *
 * Для группы полей формы используйте `CheckboxGroup`, `fieldset` или `RadioGroup`, для строки настройки —
 * `SwitchField`.
 *
 * @summary Карточка из картинки, шапки и подвала в 4 раскладках и 4 вариантах подложки
 */
export function Card({
  children,
  className,
  layout = 'basic',
  ref,
  variant = 'default',
  ...props
}: CardProps): ReactElement {
  return (
    // Общее для раскладок: радиус 24px и цвет текста поверхности, как у Surface макета; relative — для кнопки закрытия
    // и фоновой картинки, isolate — чтобы картинка с отрицательным z-index не ушла под фон карточки.
    <div
      className={cn(
        'tw:relative tw:isolate tw:flex tw:rounded-3xl tw:wrap-anywhere tw:text-foreground',
        layouts[layout],
        variants[variant],
        className,
      )}
      ref={ref}
      {...props}
    >
      <CardLayoutContext value={layout}>{children}</CardLayoutContext>
    </div>
  )
}

/**
 * Кнопка закрытия карточки: `CloseButton` в правом верхнем углу (16px сверху, 10px от края, как в макете), над фоновой
 * картинкой. Для карточек, которые пользователь может скрыть: предложение, подсказка, уведомление. Скрывает карточку
 * потребитель в `onClick`. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента
 * `button`, кроме `children` и `type`; `aria-label` обязателен.
 *
 * @summary Кнопка-крестик в углу карточки, которая её скрывает
 */
export function CardCloseButton({ className, ...props }: CardCloseButtonProps): ReactElement {
  return <CloseButton className={cn('tw:absolute tw:inset-e-2.5 tw:top-4', className)} {...props} />
}

/**
 * Содержимое карточки рядом с картинкой в раскладке `side`: столбец из `CardHeader` и `CardFooter` через 12px, по
 * центру высоты картинки, высотой не меньше 80px, как в макете. Принимает `className` (объединяется со стилем через
 * `cn`) и остальные атрибуты элемента `div`.
 *
 * @summary Столбец шапки и подвала рядом с картинкой в раскладке side
 */
export function CardContent({ className, ref, ...props }: CardContentProps): ReactElement {
  return (
    // min-w-0 даёт столбцу сузиться меньше самого длинного слова, и текст переносится.
    <div
      className={cn('tw:flex tw:min-h-20 tw:min-w-0 tw:flex-1 tw:flex-col tw:justify-center tw:gap-3', className)}
      ref={ref}
      {...props}
    />
  )
}

/**
 * Описание карточки: подробность к заголовку в шапке или второстепенная строка в подвале — срок, количество, автор.
 * Стиль Body xs приглушённым цветом, как в макете. По умолчанию абзац `p`. Принимает `className` (объединяется со
 * стилем через `cn`) и остальные атрибуты элемента `div`, `p` или `span`.
 *
 * @summary Приглушённый текст Body xs в шапке или подвале карточки
 */
export function CardDescription({ className, ...props }: CardDescriptionProps): ReactElement {
  return <Text className={cn('tw:text-foreground-muted', className)} size="xs" {...props} />
}

/**
 * Подвал карточки: действие или справка о ней — `Button` или `Link`, итог («Осталось 10 мест»), количество, автор
 * (`Avatar` с именем). Строка: первый элемент слева, последний справа, по центру высоты строки. В раскладке `item` — с
 * отступами 16px по бокам и 8px снизу, как в макете. Принимает `className` (объединяется со стилем через `cn`) и
 * остальные атрибуты элемента `div`.
 *
 * - Текст с пояснением слева (например, `CardDescription` и `Text` в одном `div`), кнопка справа.
 * - Одно действие на карточку: главное — `Button`, остальное — на экране, куда оно ведёт.
 *
 * @summary Строка действия или справки внизу карточки
 */
export function CardFooter({ className, ref, ...props }: CardFooterProps): ReactElement {
  const layout = use(CardLayoutContext)

  return (
    // Промежуток 24px — отступ текста от кнопки в подвале макета. Кнопка не переносит текст (whitespace-nowrap),
    // поэтому в узкой карточке строка переносится: последний элемент уходит под первый через 12px (промежуток частей
    // карточки), а не выходит за её край.
    <div
      className={cn(
        'tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-x-6 tw:gap-y-3',
        layout === 'item' && 'tw:px-3 tw:pb-1',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}

/**
 * Шапка карточки: вводит её содержимое — надзаголовок, заголовок `CardTitle` и описание `CardDescription` в столбец.
 * Надзаголовок (категория, метка «Новое») — `Text` размера `xs` среднего начертания перед заголовком, вплотную к нему;
 * описание отделено от заголовка отступом 16px. Справа оставлено место под `CardCloseButton`. В раскладке `full` шапка
 * занимает высоту над подвалом. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента
 * `div`.
 *
 * @summary Шапка карточки с надзаголовком, заголовком и описанием
 */
export function CardHeader({ className, ref, ...props }: CardHeaderProps): ReactElement {
  const layout = use(CardLayoutContext)

  return (
    // Отступы — по шапке макета: надзаголовок и заголовок вплотную, следующий за заголовком элемент — через 16px;
    // справа 24px под кнопку закрытия.
    <div
      className={cn(
        'tw:flex tw:flex-col tw:pe-6 tw:[&>:is(h2,h3,h4,h5,h6)+*]:mt-4',
        layout === 'full' && 'tw:flex-1',
        className,
      )}
      ref={ref}
      {...props}
    />
  )
}

/**
 * Картинка карточки: размер и место задаёт раскладка `Card` (`basic` — 56px над шапкой; `side` — 116px слева, в узкой
 * карточке меньше, до 56px; `item` — над подвалом; `full` — фон всей карточки); картинка заполняет их с обрезкой
 * (`object-cover`). Ставьте её первым дочерним элементом `Card`. Принимает `className` (объединяется со стилем через
 * `cn`) и остальные атрибуты элемента `img`, кроме `children`.
 *
 * - В раскладке `full` текст карточки лежит на картинке и берёт цвет из темы: тёмный в светлой, светлый в тёмной.
 *   Передавайте в `src` картинку под текущую тему, иначе текст сольётся с ней.
 *
 * Для иконки используйте `svg` первым дочерним элементом `Card` в раскладке `basic`: карточка задаёт ей размер 24px.
 *
 * @summary Картинка карточки, размер и место которой задаёт раскладка
 */
export function CardImage({ alt, className, ref, ...props }: CardImageProps): ReactElement {
  const layout = use(CardLayoutContext)

  return <img alt={alt} className={cn('tw:shrink-0 tw:object-cover', images[layout], className)} ref={ref} {...props} />
}

/**
 * Заголовок карточки: о чём она, одной короткой фразой. Стиль Body sm medium, как в макете, на элементе `h2`–`h6`.
 * Ставьте его в `CardHeader`. Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента
 * `h2`–`h6`.
 *
 * Для заголовков разделов и экранов используйте `Heading`.
 *
 * @summary Заголовок карточки со стилем Body sm medium
 */
export function CardTitle({ as: Tag = 'h3', className, ref, ...props }: CardTitleProps): ReactElement {
  return <Tag className={cn('tw:text-sm/6 tw:font-medium', className)} ref={ref} {...props} />
}
