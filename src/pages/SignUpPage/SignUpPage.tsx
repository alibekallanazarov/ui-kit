import { useActionState, type ReactElement } from 'react'

import { AuthTemplate } from '~/templates/AuthTemplate/index.ts'

import { TextField } from '~/molecules/TextField/index.ts'

import { Button } from '~/atoms/Button/index.ts'
import { Spinner } from '~/atoms/Spinner/index.ts'

import type { SignUpPageProps, SignUpState } from './SignUpPage.types.ts'

/**
 * Страница регистрации: шаблон `AuthTemplate` с полем электронной почты и кнопкой «Начать». Передаёт адрес в `action`;
 * пока он выполняется, поле только для чтения, кнопка показывает отправку и не нажимается повторно, а ошибку, которую
 * он вернул, показывает под полем, сохраняя введённый адрес, и сразу объявляет скринридеру. Если `action` отклонил
 * промис, под полем — общее сообщение о сбое. Формат адреса проверяет браузер (`type="email"`) до вызова `action`.
 * Картинку над заголовком задаёт приложение (`image`): библиотека не встраивает растровые картинки в сборку.
 *
 * Для другого экрана входа или регистрации соберите свою страницу на `AuthTemplate`.
 *
 * @summary Страница регистрации по электронной почте на шаблоне AuthTemplate
 */
export function SignUpPage({ action, image }: SignUpPageProps): ReactElement {
  // useActionState хранит адрес и ошибку последней отправки и сообщает, что она выполняется. Адрес нужен потому, что
  // React 19 после действия формы очищает её поля: defaultValue возвращает его в поле.
  const [state, formAction, pending] = useActionState(
    async (previous: SignUpState, formData: FormData): Promise<SignUpState> => {
      // Правило считает, что значение может быть файлом (File), но поле email — не input type="file", и в FormData оно
      // всегда строка; проверка типа дала бы ветку, которая не выполняется никогда.
      // oxlint-disable-next-line typescript/no-base-to-string
      const email = String(formData.get('email'))
      const submission = previous.submission + 1

      // Отклонённый промис (сбой сети, сервера) — тоже ошибка под полем: исключение из действия React отдал бы
      // ближайшему Error Boundary, и экран сломался бы. Ошибки возвращаются состоянием, как советует документация
      // useActionState.
      try {
        return { email, errorMessage: (await action(email)) ?? undefined, submission }
      } catch {
        return {
          email,
          errorMessage: 'Не удалось отправить адрес. Проверьте соединение и попробуйте ещё раз',
          submission,
        }
      }
    },
    { email: '', submission: 0 },
  )

  return (
    <AuthTemplate action={formAction} heading="Откройте счёт онлайн за 5 минут" image={image}>
      <TextField
        autoComplete="email"
        defaultValue={state.email}
        description="Никому не передадим ваш адрес"
        // Ошибка приходит после отправки, когда фокус на кнопке или в поле, и связь aria-describedby скринридер
        // прочитал бы только при следующем фокусе в поле. Элемент с ролью alert он объявляет сразу, как появится, — но
        // только новый или изменившийся: ключ по номеру отправки создаёт его заново, и та же ошибка после повторной
        // отправки объявляется снова.
        errorMessage={
          state.errorMessage && (
            <span key={state.submission} role="alert">
              {state.errorMessage}
            </span>
          )
        }
        label="Электронная почта"
        name="email"
        placeholder="name@example.com"
        // После действия React возвращает поле к отправленному адресу (defaultValue), и правка во время отправки
        // пропала бы: пока она идёт, поле только для чтения, но остаётся в фокусе.
        readOnly={pending}
        type="email"
        variant="secondary"
      />
      {/* Во время отправки — спиннер и текст процесса, как в истории Pending у Button. */}
      <Button pending={pending} size="sm" type="submit">
        {pending ? (
          <>
            <Spinner aria-hidden color="current" />
            Отправляем…
          </>
        ) : (
          'Начать'
        )}
      </Button>
    </AuthTemplate>
  )
}
