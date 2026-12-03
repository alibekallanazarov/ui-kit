import type { HTMLAttributes, ReactNode, Ref } from 'react'

export interface AuthTemplateProps extends HTMLAttributes<HTMLElement> {
  /**
   * Действие формы (`action` элемента `form` в React 19): получает `FormData` с полями формы, когда пользователь
   * нажимает кнопку отправки или Enter в поле. Обязательно: без него браузер отправил бы форму запросом GET, и
   * введённые данные оказались бы в адресе страницы. После действия React очищает поля формы; чтобы значение осталось
   * (например, рядом с ошибкой), храните его в состоянии `useActionState` и задайте полю `defaultValue`, а состояние
   * отправки для `pending` у кнопки и `readOnly` у поля берите оттуда же.
   */
  action: (formData: FormData) => Promise<void> | void
  /**
   * Содержимое формы под заголовком: поля (`TextField` с `name`) и кнопка отправки (`Button` с `type="submit"`). Шаблон
   * ставит их в столбец через 24px.
   */
  children: ReactNode
  /** Заголовок экрана: что пользователь здесь сделает. Это `h1` страницы. */
  heading: ReactNode
  /**
   * Адрес декоративной картинки над заголовком. Картинка обрезается по размеру 270×140px (`object-cover`) и
   * скринридером не читается: смысл экрана передаёт заголовок.
   */
  image: string
  /** Ссылка на DOM-элемент `main`. */
  ref?: Ref<HTMLElement>
}
