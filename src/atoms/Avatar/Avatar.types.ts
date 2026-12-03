import type { HTMLAttributes, ReactNode, Ref } from 'react'

export type AvatarColor = 'accent' | 'danger' | 'default' | 'success' | 'warning'

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  /**
   * Чей это аватар: имя человека или название организации. С ним (или с `aria-labelledby`) аватар — картинка с этим
   * именем (`role="img"`), без них — оформление, скрытое от скринридеров (`aria-hidden`): так и задумано, когда имя
   * написано рядом.
   */
  'aria-label'?: string
  /**
   * Запасное содержимое, пока картинка не загрузилась или если её нет: инициалы (одна-две буквы) или иконка (элемент
   * `svg`, размер 16px).
   */
  children?: ReactNode
  /**
   * Цвет запасного содержимого: `default` — нейтральный, остальные (`accent`, `success`, `warning`, `danger`) — чтобы
   * различать людей или организации в списке либо показать их статус.
   */
  color?: AvatarColor
  /** Ссылка на DOM-элемент аватара. */
  ref?: Ref<HTMLSpanElement>
  /**
   * Адрес картинки: фото человека или логотип. Пока картинка загружается или если она не загрузилась, виден `children`;
   * загруженная проявляется поверх и обрезается по кругу.
   */
  src?: string
  /**
   * Вид подложки запасного содержимого: `default` — серая подложка и цветной текст, `soft` — бледная подложка цвета,
   * для плотных списков и второстепенных мест.
   */
  variant?: AvatarVariant
}

export type AvatarVariant = 'default' | 'soft'
