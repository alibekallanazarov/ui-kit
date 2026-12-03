import type { ReactElement } from 'react'

import { cn } from 'cn'

import { Card } from '~/molecules/Card/index.ts'

import { Heading } from '~/atoms/Heading/index.ts'

import type { AuthTemplateProps } from './AuthTemplate.types.ts'

/**
 * Шаблон экрана входа и регистрации: на фоне страницы по центру карточка с картинкой, заголовком `h1` и формой —
 * регистрация, вход по номеру телефона, восстановление доступа. Форму рисует шаблон: обработчик передайте в `action`,
 * поля и кнопку — в `children`. Занимает всю высоту окна; на узком экране карточка сужается вместе с ним. Принимает
 * `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `main`.
 *
 * - Шаблон сам рисует `main` экрана: размещайте его вне своего `main` (на странице один видимый `main`).
 * - Один экран — одно действие: одно-два поля и одна кнопка.
 * - Поля в карточке — `TextField` с `variant="secondary"`, кнопка — `Button` размера `sm` с `type="submit"`.
 *
 * @summary Экран входа или регистрации с картинкой, заголовком и формой в карточке по центру
 */
export function AuthTemplate({
  action,
  children,
  className,
  heading,
  image,
  ref,
  ...props
}: AuthTemplateProps): ReactElement {
  return (
    // Фон страницы background и карточка по центру окна, как в макете; отступ 16px не даёт карточке касаться краёв
    // узкого экрана.
    <main
      className={cn('tw:flex tw:min-h-dvh tw:items-center tw:justify-center tw:bg-background tw:p-4', className)}
      ref={ref}
      {...props}
    >
      {/* Карточка макета: ширина 312px, отступ 16px и промежуток 24px между частями. */}
      <Card className="tw:w-full tw:max-w-78 tw:gap-6">
        {/* Картинка 270×140px с рамкой border и радиусом 16px, по центру карточки, как в макете; на узком экране */}
        {/* сужается до ширины карточки. CardImage не подходит: в раскладке basic он задаёт картинке 56px. */}
        <img
          alt=""
          className="tw:h-35 tw:w-67.5 tw:max-w-full tw:self-center tw:rounded-2xl tw:border tw:border-border tw:object-cover"
          src={image}
        />
        {/* Стиль Heading 2 по центру, как в макете. */}
        <Heading as="h1" className="tw:text-center" size={2}>
          {heading}
        </Heading>
        {/* Поля и кнопка — в столбец через 24px, как части карточки макета; кнопка растягивается на ширину формы. */}
        <form action={action} className="tw:flex tw:flex-col tw:gap-6">
          {children}
        </form>
      </Card>
    </main>
  )
}
