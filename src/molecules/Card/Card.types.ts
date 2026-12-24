import type { HTMLAttributes, ImgHTMLAttributes, Ref } from 'react'

import type { CloseButtonProps } from '~/atoms/CloseButton/index.ts'
import type { TextBaseProps, TextTag } from '~/atoms/Text/index.ts'

export type CardCloseButtonProps = CloseButtonProps

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Ссылка на DOM-элемент содержимого. */
  ref?: Ref<HTMLDivElement>
}

export interface CardDescriptionProps extends TextBaseProps {
  /**
   * Тег элемента. По умолчанию `p` — абзац описания в шапке; `div` — для блока, который не является абзацем, `span` —
   * для строки в подвале рядом с другим текстом.
   */
  as?: TextTag
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Ссылка на DOM-элемент подвала. */
  ref?: Ref<HTMLDivElement>
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Ссылка на DOM-элемент шапки. */
  ref?: Ref<HTMLDivElement>
}

// children исключён: у img их не бывает, и React не отрисовал бы картинку.
export interface CardImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'children'> {
  /**
   * Текстовая замена картинки. Пустая строка — для декоративной картинки, которая повторяет текст карточки или служит
   * фоном.
   */
  alt: string
  /** Ссылка на DOM-элемент картинки. */
  ref?: Ref<HTMLImageElement>
}

export type CardLayout = 'basic' | 'full' | 'item' | 'side'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Раскладка частей (тип карточки макета): `basic` — иконка или картинка 56px, шапка и подвал в столбец (типы basic и
   * basic img); `side` — картинка слева, справа `CardContent` с шапкой и подвалом (в узкой карточке картинка меньше);
   * `item` — квадратная плитка коллекции: картинка и короткий подвал; `full` — картинка на весь фон, шапка сверху,
   * подвал снизу (типы basic full и item full). Текст в `full` — цвета темы, как в макете, поэтому картинку для него
   * подбирайте под тему: светлую для светлой, тёмную для тёмной.
   */
  layout?: CardLayout
  /** Ссылка на DOM-элемент карточки. */
  ref?: Ref<HTMLDivElement>
  /**
   * Подложка: `default` — белая карточка с тенью на фоне страницы, `secondary` и `tertiary` — серые, чтобы выделить
   * карточку внутри другой поверхности, `transparent` — без фона и тени, для строк списка.
   */
  variant?: CardVariant
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * Тег заголовка — его уровень в структуре страницы. По умолчанию `h3`: карточки обычно стоят в разделе с заголовком
   * `h2`. Задайте уровень на единицу ниже заголовка раздела, в котором стоит карточка.
   */
  as?: CardTitleTag
  /** Ссылка на DOM-элемент заголовка. */
  ref?: Ref<HTMLHeadingElement>
}

export type CardTitleTag = 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export type CardVariant = 'default' | 'secondary' | 'tertiary' | 'transparent'
