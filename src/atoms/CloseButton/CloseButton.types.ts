import type { ButtonHTMLAttributes, Ref } from 'react'

/**
 * Пропсы кнопки закрытия без имени: общие для `CloseButton` и `ToastCloseButton` (имя у него по умолчанию, поэтому
 * `aria-label` описан по-своему).
 */
export interface CloseButtonBaseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** Ссылка на DOM-элемент кнопки. */
  ref?: Ref<HTMLButtonElement>
}

export interface CloseButtonProps extends CloseButtonBaseProps {
  /**
   * Доступное имя кнопки: что она закрывает — «Скрыть предложение», «Закрыть уведомление». Видимого текста у кнопки
   * нет, поэтому имя обязательно.
   */
  'aria-label': string
}
