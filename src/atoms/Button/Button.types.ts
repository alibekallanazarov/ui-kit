import type { ButtonHTMLAttributes, Ref } from 'react'

/** Группа, в которой стоит кнопка: её ориентация и размер кнопок. */
export interface ButtonGroupContextValue {
  /** Ориентация группы: от неё зависит, на каких углах `Button` убирает скругления. */
  orientation: ButtonGroupOrientation
  /** Размер кнопок группы: `Button` берёт его, если свой `size` не задан. */
  size: ButtonSize
}

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Кнопка только с иконкой: квадратная, без боковых отступов. Обязательно задайте `aria-label` — иначе у кнопки нет
   * доступного имени.
   */
  iconOnly?: boolean
  /**
   * Действие выполняется: кнопка остаётся в фокусе, но не реагирует на нажатие и не отправляет форму, скринридер
   * называет её недоступной (`aria-disabled`). Поставьте в `children` `Spinner` с `aria-hidden` и `color="current"` и
   * смените текст на процесс («Переводим…»): о загрузке говорит текст, а без `aria-hidden` имя спиннера вошло бы в имя
   * кнопки.
   */
  pending?: boolean
  /** Ссылка на DOM-элемент кнопки. */
  ref?: Ref<HTMLButtonElement>
  /**
   * Размер: `sm` — для плотных мест, например строк списка (32px), `md` — обычный (36px), `lg` — для главного действия
   * экрана или формы (40px, текст 16px). По умолчанию `md`, в `ButtonGroup` — размер группы.
   */
  size?: ButtonSize
  /**
   * Тип кнопки. По умолчанию `button`, а не `submit`, как у HTML-элемента: кнопка внутри формы не отправляет её
   * случайно. Для отправки формы задайте `submit`.
   */
  type?: 'button' | 'reset' | 'submit'
  /**
   * Вариант по важности действия: `primary` — главное действие экрана, `secondary` — альтернатива главному, `tertiary`
   * — второстепенное рядом с ними, `outline` — заметное без заливки, `ghost` — незаметное, `danger` — необратимое
   * разрушительное действие, `dangerSoft` — разрушительное, но менее срочное.
   */
  variant?: ButtonVariant
}

export type ButtonSize = 'lg' | 'md' | 'sm'

export type ButtonVariant = 'danger' | 'dangerSoft' | 'ghost' | 'outline' | 'primary' | 'secondary' | 'tertiary'
