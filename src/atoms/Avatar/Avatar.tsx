import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'

import { cn } from 'cn'

import { variants } from './Avatar.styles.ts'
import type { AvatarProps } from './Avatar.types.ts'

/**
 * Аватар: человек или организация — автор, получатель перевода, участник, владелец счёта. Круг 36px с фото (`src`), а
 * пока его нет — с инициалами или иконкой из `children`. Имя для скринридеров задаёт `aria-label` или
 * `aria-labelledby`; без него аватар — оформление и скрыт от них. Принимает `className` (объединяется со стилем через
 * `cn`) и остальные атрибуты элемента `span`.
 *
 * - Фото — для главных мест (профиль, счёт); в плотных списках подойдут инициалы или иконка в варианте `soft`.
 * - Задавайте `children` и вместе с `src`: они видны, пока фото загружается, и если оно не загрузилось.
 * - Если имя написано рядом с аватаром, `aria-label` не нужен: скринридер прочитает имя из текста.
 *
 * @summary Круглый аватар с фото, инициалами или иконкой в 2 вариантах и 5 цветах
 */
export function Avatar({
  'aria-label': ariaLabel,
  children,
  className,
  color = 'default',
  ref,
  src,
  variant = 'default',
  ...props
}: AvatarProps): ReactElement {
  const imageRef = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  // Имя задаёт aria-label или aria-labelledby (он остаётся в props и попадает на элемент); пустая строка — не имя.
  const named = Boolean(ariaLabel) || Boolean(props['aria-labelledby'])

  // При смене src картинка ещё не загружена. Исключение — уже загруженная, её узнаёт complete с ненулевой шириной (у
  // битой ширина 0). Картинка из кеша готова сразу, а событие load приходит задачей позже, и без проверки был бы кадр с
  // инициалами и проявление; при гидратации разметки с сервера картинка могла загрузиться до подписки на load, и
  // события не будет вовсе.
  useLayoutEffect(() => {
    const image = imageRef.current
    setLoaded(Boolean(image?.complete && image.naturalWidth > 0))
  }, [src])

  return (
    <span
      // Без имени аватар — оформление, и запасные инициалы скринридер не читает; с именем — картинка с этим именем, её
      // содержимое скринридер не читает.
      aria-hidden={named ? undefined : true}
      aria-label={ariaLabel}
      className={cn(
        // Стиль из макета: круг 36px (радиус 24px), отступ 8px, запасной текст — Body xs medium с интервалом 20px,
        // иконка 16px, размытие фона (стиль эффекта blur). relative и overflow-hidden — для картинки поверх.
        'tw:relative tw:inline-flex tw:size-9 tw:shrink-0 tw:items-center tw:justify-center tw:overflow-hidden tw:rounded-3xl tw:p-2 tw:align-middle tw:text-xs/5 tw:font-medium tw:backdrop-blur-blur tw:[&>svg]:size-4 tw:[&>svg]:shrink-0',
        variants[variant][color],
        className,
      )}
      ref={ref}
      role={named ? 'img' : undefined}
      {...props}
    >
      {loaded ? null : children}
      {src ? (
        // Картинка прозрачна, пока не загрузилась (битая так и остаётся невидимой), затем проявляется. alt пустой: имя
        // аватару задаёт aria-label.
        <img
          alt=""
          className={cn(
            'tw:absolute tw:inset-0 tw:size-full tw:object-cover tw:transition-opacity tw:duration-250 tw:motion-reduce:transition-none',
            !loaded && 'tw:opacity-0',
          )}
          onLoad={() => setLoaded(true)}
          ref={imageRef}
          src={src}
        />
      ) : null}
    </span>
  )
}
