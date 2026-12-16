import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import type { ViteUserConfig } from 'vite-plus'
import { playwright } from 'vite-plus/test/browser-playwright'

// Блок test (Vitest). Тип — тип поля test конфигурации, а не TestUserConfig: тот шире, с опциями CLI (project, shard и
// т. п.), и пропустил бы их здесь.
export const test = {
  // Покрытие (pnpm run test:coverage) считается по обоим проектам: провайдер v8 и отчёты clover, html, json, text в
  // coverage/ — по умолчанию.
  coverage: {
    // Без include в отчёт попадают только файлы, загруженные тестами: непокрытые компоненты не видны, а превью
    // Storybook (.storybook/) считается вместе с кодом библиотеки. Тесты, истории и setupFiles Vitest исключает сам.
    include: ['src/**/*.{ts,tsx}'],
    // pnpm run test:coverage падает, если хоть одна строка, ветка или функция кода библиотеки не покрыта тестами:
    // компоненты небольшие, и каждая ветка (тег по умолчанию, вариант стиля) должна быть проверена.
    thresholds: {
      100: true,
    },
  },
  // Настройки проектов не задаются на верхнем уровне: встроенные проекты Vitest 5 наследуют его по умолчанию (extends
  // по умолчанию true), а плагин Storybook дописывает свои include и setupFiles к унаследованным.
  projects: [
    {
      test: {
        // Компоненты тестируются в DOM, эмулированном jsdom.
        environment: 'jsdom',
        // Тесты лежат рядом с проверяемым кодом: src/<слой>/<Имя>/<Имя>.test.tsx, тесты утилит и хуков — *.test.ts.
        include: ['src/**/*.test.{ts,tsx}'],
        // Имя проекта для --project (CLAUDE.md, «Команды»).
        name: 'unit',
        // Очистка DOM Testing Library после каждого теста.
        setupFiles: ['src/test-setup.ts'],
      },
    },
    {
      // Каждая история становится тестом: рендер, play-функция и проверка доступности; файлы берутся из stories в
      // .storybook/main.ts.
      plugins: [storybookTest()],
      test: {
        // Истории рендерятся в настоящем Chromium через Playwright, без окна браузера. Контекст — с уменьшением
        // движения (prefers-reduced-motion: reduce): View Transition, внутри которого очередь Toast убирает уведомление
        // после щелчка по его кнопке, закрывает страницу тестов Vitest (VITEST_BROWSER_CONNECTION_CLOSED; в Chrome и в
        // том же Chromium вне Vitest — нет), а при уменьшении движения очередь меняет уведомления без перехода.
        // Переходы компонентов при этом выключены (motion-reduce), и тесты не ждут анимаций.
        browser: {
          enabled: true,
          headless: true,
          // Истории проверяются в обеих темах: начальную тему превью задаёт prefers-color-scheme (initialGlobals в
          // .storybook/preview.ts), а его — colorScheme контекста. Второй экземпляр — тёмная тема: проверка доступности
          // ловит в ней контраст, которого нет в светлой. Провайдер экземпляра заменяет общий, поэтому reducedMotion в
          // нём повторён: без него истории Toast в тёмной теме закрывают страницу тестов.
          instances: [
            { browser: 'chromium', name: 'storybook' },
            {
              browser: 'chromium',
              name: 'storybook-dark',
              provider: playwright({ contextOptions: { colorScheme: 'dark', reducedMotion: 'reduce' } }),
            },
          ],
          provider: playwright({ contextOptions: { reducedMotion: 'reduce' } }),
        },
        // Имя проекта для --project; --project storybook запускает оба экземпляра браузера.
        name: 'storybook',
      },
    },
  ],
  // Перед каждым тестом шпионы vi.spyOn восстанавливаются, а подмены vi.stubGlobal снимаются, поэтому тесты не
  // восстанавливают их сами в afterEach и упавшая проверка не оставляет подмену следующему тесту.
  restoreMocks: true,
  unstubGlobals: true,
} satisfies NonNullable<ViteUserConfig['test']>
