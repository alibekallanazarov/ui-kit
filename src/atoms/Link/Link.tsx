import type { ReactElement } from 'react'

import { ArrowUpRight } from '@gravity-ui/icons'
import { cn } from 'cn'

import { sizes } from './Link.styles.ts'
import type { LinkProps } from './Link.types.ts'

/**
 * Ссылка: переход на другую страницу или сайт — в тексте, меню, списке или подвале карточки. Подчёркнута всегда, цвет —
 * как у текста; при наведении подчёркивание становится заметнее. Иконка (элемент `svg`) ставится в `children` после
 * текста и получает размер 10px (12px у `base`). Принимает `className` (объединяется со стилем через `cn`) и остальные
 * атрибуты элемента `a`.
 *
 * - Текст называет, куда ведёт ссылка: «Тарифы на переводы», а не «Нажмите здесь».
 * - Ссылку на другой сайт помечайте `external`, а не иконкой вручную.
 * - Не ставьте ссылки вплотную друг к другу: между ними нужен отступ, иначе в них легко промахнуться.
 *
 * Для действия на текущем экране (отправить, открыть окно, удалить) используйте `Button`.
 *
 * @summary Подчёркнутая ссылка со стилем Link base или Link sm, на другой сайт — со стрелкой ↗
 */
export function Link({
  children,
  className,
  disabled = false,
  download,
  external = false,
  href,
  hrefLang,
  onClick,
  ping,
  ref,
  referrerPolicy,
  rel,
  size = 'sm',
  target,
  type,
  ...props
}: LinkProps): ReactElement {
  // rel и target потребителя сильнее значений external, и скрытый текст о новой вкладке — только когда она
  // действительно откроется. Заблокированная ссылка без href никуда не ведёт: атрибуты перехода HTML требует у неё
  // опустить, новую вкладку она не открывает и не обещает скринридеру. Стрелка остаётся: она помечает ссылку на другой
  // сайт, как в макете. href задан атрибутом, а не в navigation: по нему jsx-a11y узнаёт в a ссылку.
  const linkTarget = target ?? (external ? '_blank' : undefined)
  const opensNewTab = !disabled && linkTarget === '_blank'
  const navigation: Pick<LinkProps, 'download' | 'hrefLang' | 'ping' | 'referrerPolicy' | 'rel' | 'target' | 'type'> =
    disabled
      ? {}
      : {
          download,
          hrefLang,
          ping,
          referrerPolicy,
          rel: rel ?? (external ? 'noopener noreferrer' : undefined),
          target: linkTarget,
          type,
        }

  return (
    <a
      // Заблокированная ссылка: a без href не получает фокус и роли link, поэтому роль задана явно (ARIA in HTML
      // разрешает её для a без href).
      aria-disabled={disabled || undefined}
      className={cn(
        // Стиль из макета: Medium цвета foreground-link, отступы по 2px (поле кольца фокуса со скруглением 12px),
        // подчёркивание стиля Link — цвета separator-tertiary, толщины и положения по шрифту, без разрывов у выносных
        // элементов; наведение и нажатие — цвет foreground-muted, как в состоянии hover макета (нажатия в макете нет, и
        // оно подчёркивает так же). Подчёркивание в покое — как в стилях Link base и Link sm страницы Typography
        // макета, а не как в состоянии default страницы Link (там его нет): цвет ссылки совпадает с цветом текста, и
        // без подчёркивания ссылку в тексте не отличить (WCAG 1.4.1). Фокус — кольцо Focus Ring. Иконка — в строке, по
        // верхнему краю текста, через 2px, приглушённая до 60%, при наведении и фокусе — непрозрачная, как в макете.
        // Заблокированная — полупрозрачная и без реакции на указатель.
        'tw:rounded-xl tw:px-0.5 tw:font-medium tw:text-foreground-link tw:underline tw:decoration-separator-tertiary tw:decoration-from-font tw:transition tw:[text-decoration-skip-ink:none] tw:[text-underline-position:from-font] tw:hover:decoration-foreground-muted tw:focus-visible:ring-2 tw:focus-visible:ring-focus-ring tw:focus-visible:ring-offset-2 tw:focus-visible:ring-offset-background tw:focus-visible:outline-hidden tw:active:decoration-foreground-muted tw:aria-disabled:pointer-events-none tw:aria-disabled:opacity-50 tw:motion-reduce:transition-none tw:[&>svg]:ms-0.5 tw:[&>svg]:inline tw:[&>svg]:align-text-top tw:[&>svg]:opacity-60 tw:[&>svg]:transition-opacity tw:hover:[&>svg]:opacity-100 tw:focus-visible:[&>svg]:opacity-100 tw:motion-reduce:[&>svg]:transition-none',
        sizes[size],
        className,
      )}
      href={disabled ? undefined : href}
      // Указатель заблокированная ссылка пропускает, но скринридер в режиме просмотра щёлкает её сам: обработчик
      // потребителя тогда не вызывается.
      onClick={disabled ? undefined : onClick}
      ref={ref}
      role={disabled ? 'link' : undefined}
      {...navigation}
      {...props}
    >
      {children}
      {/* Стрелка arrow-up-right Gravity UI на месте иконки external макета; иконка скрыта: о новой вкладке */}
      {/* скринридеру говорит скрытый текст, а у заблокированной ссылки новой вкладки нет. */}
      {external && <ArrowUpRight aria-hidden="true" />}
      {opensNewTab && <span className="tw:sr-only"> (откроется в новой вкладке)</span>}
    </a>
  )
}
