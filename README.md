# ui-kit

Библиотека React-компонентов на TypeScript. Компоненты организованы по [atomic design](https://atomicdesign.bradfrost.com/). Это проект для портфолио: пакет в npm не публикуется.

Библиотека собрана 30 ноября 2026 года: зависимости, настройки и подходы соответствуют официальной документации и лучшим практикам на эту дату.

Документация и примеры компонентов — [Storybook](https://ui-kit-alibekallanazarov.vercel.app).

## Стек

- **Сборка:** TypeScript, Vite+ (`vp pack`)
- **UI:** React, React Aria, Tailwind CSS
- **Документация:** Storybook
- **Тесты:** Playwright, Testing Library, Vitest (юнит-тесты в jsdom и истории Storybook в Chromium)
- **Качество кода:** commitlint, Oxfmt, Oxlint, publint
- **CI/CD:** GitHub Actions, Vercel

## Использование

Импортируйте шрифт и таблицу стилей один раз, в корне приложения:

```ts
import '@fontsource-variable/inter'
import 'ui-kit/style.css'
```

Шрифт библиотеки — Inter. Таблица стилей задаёт его для всей страницы, а файлы шрифта загружает приложение из пакета `@fontsource-variable/inter`; без него текст отображается системным шрифтом.

Таблица стилей заранее скомпилирована, поэтому Tailwind в приложении не нужен. Классы и переменные темы библиотеки имеют префикс `tw` и не пересекаются с Tailwind приложения. Служебные переменные утилит (`--tw-shadow` и другие) Tailwind v4 называет так же и без префикса, поэтому с Tailwind v4 в приложении они общие, но это не мешает: каждое правило задаёт их само. Таблица стилей включает Preflight — базовые стили Tailwind для всей страницы.

Тёмная тема включается классом `dark`: на `<html>` — для всей страницы, на элементе — только внутри него. Окна, списки `Select`, подсказки и уведомления выводятся в конце `body`, поэтому для них класс должен стоять на `<body>` или `<html>`. По системной настройке тема не переключается: класс ставит приложение.

```ts
document.documentElement.classList.toggle('dark', isDark)
```

Фон и цвет текста страницы библиотека не задаёт. Задайте их переменными темы, иначе в тёмной теме текст останется чёрным:

```css
body {
  background: var(--tw-color-background);
  color: var(--tw-color-foreground);
}
```

Пример компонента:

```tsx
import type { ReactElement } from 'react'

import { TextField } from 'ui-kit'

export function CardNumberField({ error }: { error?: string }): ReactElement {
  return (
    <TextField
      autoComplete="cc-number"
      description="16 цифр с лицевой стороны карты"
      errorMessage={error}
      inputMode="numeric"
      label="Номер карты"
      name="cardNumber"
      required
    />
  )
}
```

Пропсы, состав и поведение каждого компонента описаны в Storybook. Большинство компонентов принимают `className`, `ref` и атрибуты своего элемента. Классы приложения не сливаются с классами библиотеки, а применяются вместе с ними, поэтому при совпадении свойства побеждает правило, которое идёт позже в каскаде. Подключайте свои стили после `ui-kit/style.css`: утилиты библиотеки лежат в каскадном слое `utilities`, а CSS вне слоёв приоритетнее любого слоя.

Компоненты на React Aria (`Modal`, `Select`, `Tabs`, `Toast`, `Tooltip`) берут язык из локали браузера, а все, кроме `Modal`, — ещё и направление текста. Чтобы задать их явно, оберните приложение в `I18nProvider` из `react-aria-components` с `locale` (например, `ru-RU`).

Иконки — [Gravity UI Icons](https://preview.gravity-ui.com/icons/). Иконки для `children` компонентов установите в приложение (`pnpm add @gravity-ui/icons`), импортируйте по имени (`import { Copy } from '@gravity-ui/icons'`) и задайте им `aria-hidden="true"`, если смысл передаёт текст или `aria-label`. Размер иконке задаёт компонент.

`@fontsource-variable/inter` 5, `react` и `react-dom` 19 — peer dependencies; `@gravity-ui/icons`, `@react-types/shared`, `cn` и `react-aria-components` менеджер пакетов ставит вместе с библиотекой.

## Доступность

Цвета библиотеки — цвета макета, и в двух критериях WCAG 2.2 уровня AA они не проходят:

- 1.4.3 (контраст текста, норма 4,5:1): текст `accent-foreground` на `accent` (кнопка `primary`) — 3,58:1; белый текст на `danger` (кнопка `danger`) — 3,47:1 в светлой теме и 4,34:1 в тёмной; текст `danger` (сообщение об ошибке под полем) на фоне страницы `background` — 3,27:1 в светлой теме, на `surface` — 3,56:1 в светлой теме и 3,97:1 в тёмной, `success-soft-foreground` на полупрозрачном `success-soft` (`Chip`) на фоне страницы — 4,46:1, приглушённый текст `foreground-muted` (подсказка под полем, подпись невыбранной вкладки) на `background` — 4,43:1, на `surface-secondary` — 4,2:1, на `default` — 4,05:1 (заголовки колонок `Table`, описание карточки `secondary`, плейсхолдер полей `secondary`).
- 1.4.11 (контраст нетекстовых элементов, норма 3:1): граница полей, флажка и радиокнопки прозрачная (`field-border`), и край поля видно только по заливке: `field-background` на фоне страницы `background` — 1,09:1 в светлой теме (неотмеченный флажок — белый квадрат на `#f5f5f5`) и 1,14:1 в тёмной, заливка `default` полей `secondary` на `surface` — 1,19:1 в светлой теме и 1,18:1 в тёмной; дуга `Spinner` цветов `success` и `warning` на `background` — 2,01:1 и 1,87:1 в светлой теме; дорожка выключенного `Switch` (`default`) на `background` — 1,09:1 в светлой теме и 1,35:1 в тёмной, белый бегунок на ней — 1,19:1 в светлой теме; ручка перетаскивания `TableDragHandle` (`foreground` 20%) на `surface` — 1,52:1 в светлой теме и 1,88:1 в тёмной.

Если вашему продукту нужен уровень AA, переопределите переменные темы (`--tw-color-…`) в своих стилях вне каскадных слоёв, после `ui-kit/style.css`: светлые значения — на `:root`, тёмные — на `.dark` ниже него. Объявление вне слоёв сильнее слоёв библиотеки, поэтому без своего `.dark` значение с `:root` действовало бы и в тёмной теме.

## Требования

- Node.js 26 (версия в `.node-version`)
- pnpm 12; точную версию pnpm берёт из поля `packageManager` в `package.json`

## Скрипты

Vite+ установлен как зависимость проекта, поэтому команды запускаются через pnpm; любая другая команда Vite+ — `pnpm exec vp <command>`.

| Команда                                 | Что делает                                                                                    |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm install`                          | Установка зависимостей                                                                        |
| `pnpm exec playwright install chromium` | Установка Chromium для тестов историй (один раз и после обновления `playwright`)              |
| `pnpm run build`                        | Сборка библиотеки в `dist/`                                                                   |
| `pnpm run check`                        | Проверка форматирования, линтинг и проверка типов без изменения файлов                        |
| `pnpm run check:fix`                    | То же с форматированием и автоисправлением                                                    |
| `pnpm run dev`                          | Пересборка при изменениях                                                                     |
| `pnpm run fmt`                          | Форматирование кода                                                                           |
| `pnpm run fmt:check`                    | Проверка форматирования                                                                       |
| `pnpm run lint`                         | Линтинг и проверка типов                                                                      |
| `pnpm run lint:fix`                     | Линтинг и проверка типов с автоисправлением                                                   |
| `pnpm run storybook`                    | Storybook на `http://localhost:6006`                                                          |
| `pnpm run storybook:build`              | Сборка статического Storybook в `storybook-static/`                                           |
| `pnpm run test`                         | Тесты однократно: юнит-тесты в jsdom и истории Storybook в Chromium, в светлой и тёмной темах |
| `pnpm run test:coverage`                | Тесты с отчётом о покрытии в `coverage/`                                                      |
| `pnpm run test:watch`                   | Тесты в режиме наблюдения                                                                     |

## Структура

```text
src/
  atoms/         атомы: кнопка, поле ввода, текст и другие базовые элементы
  molecules/     молекулы: поле формы, карточка, модальное окно, таблица
  organisms/     организмы: группы флажков и радиокнопок, строка настройки с переключателем
  templates/     шаблоны экранов
  pages/         готовые страницы
  foundations/   страницы основ дизайн-системы в Storybook: цвета, эффекты, радиусы, типографика
```

Слой импортирует только из слоёв ниже себя, никогда из своего слоя или слоя выше; за этим следит линтер. Импорты из других слоёв — через алиас `~/`. Код вне слоёв (утилиты, хуки) кладите в свою папку в `src/`, например `src/utils/`: компоненты он не импортирует.

Новый компонент:

1. Создайте `src/<layer>/<Name>/` с файлами `<Name>.stories.tsx`, `<Name>.test.tsx`, `<Name>.tsx`, `<Name>.types.ts` и `index.ts`, а если они нужны, — `<Name>.context.ts` и `<Name>.styles.ts`.
2. Опишите компонент, его пропсы и истории JSDoc-комментариями с тегом `@summary`: из них строится документация в Storybook.
3. Стилизуйте его классами Tailwind с префиксом (`tw:flex`, `tw:text-foreground`) и цветами из темы в `src/styles.css`; условные классы и `className` объединяйте через `cn`.
4. Экспортируйте компонент и тип его пропсов из `index.ts` папки, затем — из `src/index.ts`.
5. Запустите `pnpm run check:fix`.

## Коммиты

Сообщения коммитов — по [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): subject`. Перед коммитом Vite+ форматирует и проверяет изменения (`vp check --fix`), commitlint проверяет сообщение.

## CI

GitHub Actions (`.github/workflows/ci.yml`) на каждый pull request и push в `main` проверяет код, запускает тесты с покрытием и собирает библиотеку и Storybook; из `main` статический Storybook публикуется на Vercel. Для публикации задайте в секретах репозитория `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` и `VERCEL_TOKEN`; проект Vercel не подключайте к репозиторию через Git-интеграцию, иначе Vercel будет публиковать каждый push сам, в обход проверок. Версии GitHub Actions раз в неделю обновляет Dependabot (`.github/dependabot.yml`).

## Лицензия

[MIT](LICENSE)
