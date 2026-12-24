# ui-kit

Библиотека React-компонентов, собирается Vite+ в режиме библиотеки (`vp pack` — обёртка над tsdown). Проект для портфолио: пакет в npm не публикуется (`private` в `package.json`), публиковаться может только статический Storybook.

## Команды

Vite+ установлен локально в проекте, глобального `vp` нет. Запускай его через pnpm:

- `pnpm run browsers:install` — установить Chromium для тестов историй (один раз и после обновления `playwright`).
- `pnpm run build` — собрать библиотеку в `dist/` (`vp pack`), затем publint проверяет пакет, а `tooling/dist-check.ts` — содержимое `dist/` (директива `'use client'`, модуль на файл, один `style.css`, CSS без чужих имён).
- `pnpm run check` — проверка форматирования, линтинг, проверка типов и соглашений (`pnpm run conventions:check`), файлы не меняет; `pnpm run check:fix` — с форматированием, автоисправлением и переносом комментариев.
- `pnpm run conventions:check` — соглашения, которых не проверяют Oxfmt, Oxlint и tsc (`tooling/conventions.ts`): размер `CLAUDE.md`, пути и скрипты в документации, `paths` правил, закрепление действий GitHub, согласованные версии, истории-тесты, неразрывные пробелы, перенос комментариев по 120 символов. Новое такое соглашение, если его можно проверить детерминированно, добавляй туда.
- `pnpm run dev` — пересобирать при изменениях.
- `pnpm run fmt` — отформатировать файлы (`vp fmt`, запись на месте — режим Oxfmt по умолчанию); `pnpm run fmt:check` — только проверить форматирование.
- `pnpm run lint` — линтинг вместе с type-aware правилами и проверкой типов (`lint.options` в `tooling/lint.ts`), поэтому `--type-aware` не передаётся; `pnpm run lint:fix` — с автоисправлением.
- `pnpm run storybook` — запустить Storybook на `http://localhost:6006` (вместе с MCP-сервером на `/mcp`); `pnpm run storybook:build` — собрать статический Storybook в `storybook-static/`.
- `pnpm run test` — запустить тесты один раз (юнит-тесты и истории Storybook); `pnpm run test:coverage` — с отчётом о покрытии в `coverage/`; `pnpm run test:watch` — в режиме наблюдения. Только один проект: `pnpm exec vp test --project storybook` (истории в обеих темах; только тёмная — `--project storybook-dark`) или `--project unit`.

Любая другая команда: `pnpm exec vp <command>`.

Блок VITE PLUS в конце файла написан для глобального `vp`: здесь вместо `vp <команда>` и `vpx <файл>` — `pnpm exec vp <команда>` и `pnpm exec vpx <файл>`, а вместо его «Review Checklist» — раздел «Готовность»: `vp check` не проверяет соглашения, `pnpm run check` проверяет.

## Готовность

Задача готова, когда выполнено по порядку, каждое — один раз:

1. Проходят `pnpm run check` и `pnpm run test`, а если затронуты сборка, стили или публичный API — и `pnpm run build`.
2. Пройден скилл `checklist` по итоговому diff.
3. Итоговый diff прошёл ревью кода (`/code-review`), найденное исправлено, и проверки шага 1 снова проходят. Повторное ревью не нужно.

Решение пользователя записывай туда, где оно действует: правило всего проекта — в этот файл, правило области — в её правило `.claude/rules/`, причину настройки — в комментарий рядом с ней.

## Storybook MCP

Пока запущен `pnpm run storybook`, MCP-сервер `storybook` (`@storybook/addon-mcp`, подключён в `.mcp.json`) отдаёт документацию компонентов и правила написания историй и запускает тесты историй. Когда и какие его инструменты вызывать, сервер передаёт сам в своих инструкциях, поэтому здесь они не повторяются (документация Storybook: инструкции для MCP-сервера в файле агента не нужны). Если сервер недоступен, попроси пользователя запустить `pnpm run storybook`.

## Структура

- `src/index.ts` — единственная точка входа и публичный API. Компонент публичен, только если он экспортирован отсюда.
- Компоненты организованы по atomic design, по папке на слой: `src/atoms/`, `src/molecules/`, `src/organisms/`, `src/templates/`, `src/pages/`. Слой импортирует только из слоёв ниже себя (pages → templates → organisms → molecules → atoms), никогда из своего слоя или слоя выше: молекула не импортирует другую молекулу. Атомы — `Avatar`, `Button`, `Chip`, `CloseButton`, `Heading`, `Input`, `Label`, `Link`, `Spinner`, `Text`, `Tooltip`, молекулы — `ButtonGroup`, `Card`, `Checkbox`, `InputGroup`, `Modal`, `Radio`, `Select`, `Switch`, `Table`, `Tabs`, `TextField`, `Toast`, организмы — `CheckboxGroup`, `RadioGroup`, `SwitchField`, шаблоны — `AuthTemplate`, страницы — `SignUpPage`.
- Правило слоёв обеспечивает `no-restricted-imports` в `lint.overrides` (`importBoundaries` в `tooling/import-boundaries.ts`). Оно же запрещает относительные импорты, выходящие из папки компонента, чтобы правило нельзя было обойти через `../`; это действует для файлов в папке компонента и в её подпапках до двух уровней (`componentDepths`). Истории (`*.stories.tsx`) — исключение (`storyImports`): они не входят в сборку и показывают компонент вместе с компонентами своего слоя (`Button` со `Spinner` в `children`), но не со слоями выше (выбор пользователя: состояние загрузки `Button` собирается композицией). Новый слой нужно добавить в массив `layers` в `tooling/layers.ts`; из него же выводятся группы порядка импортов (`tooling/fmt.ts`).
- `.github/` — CI GitHub Actions (проверки, тесты, сборка и публикация Storybook на Vercel из `main`) и Dependabot для действий; устройство — в `.claude/rules/tooling.md`.
- `.mcp.json` — MCP-серверы проекта для Claude Code: `storybook` на `http://localhost:6006/mcp`.
- Код вне слоёв (утилиты, хуки) лежит в своей папке в `src/`, например `utils/`. Он никогда не импортирует компоненты — ни через `~/`, ни по относительному пути (`componentImports` в `tooling/import-boundaries.ts`); из слоёв импортирует только `src/index.ts`.
- `src/styles.css` — входной файл Tailwind; тема (`@theme`: цвета, шрифт, радиус, тени и размытие) — здесь.
- `.claude/rules/` — правила отдельных областей проекта. Правило с `paths` во frontmatter Claude Code загружает, только когда читает или меняет файл, подходящий под эти шаблоны, поэтому подробности одной области не занимают контекст в остальной работе (`@`-импорт так не умеет: импортированный файл загружается вместе с `CLAUDE.md`). Если начинаешь работу в области, файлы которой ещё не читал (например, создаёшь новый компонент), сначала прочитай её правило сам. После сжатия контекста правило загружается снова при следующем обращении к файлу области. Правила:
  - `auth-template-sign-up-page.md` — `AuthTemplate` и `SignUpPage`: экран входа и регистрации по макету, форма и `action` в шаблоне, картинка от приложения, пропсы и состояние отправки страницы;
  - `avatar-chip-link-spinner.md` — `Avatar`, `Chip`, `Link`, `Spinner` и состояние `pending` у `Button`: загрузка картинки, доступное имя, составные варианты, подчёркивание, внешние ссылки;
  - `button-group-input-group.md` — `Button` в группе, `ButtonGroup` и `InputGroup`: контекст группы, разделители, состояния группы поля, аффиксы;
  - `card.md` — `Card` и `CloseButton`: части карточки, раскладки, размытие, кнопка закрытия;
  - `components.md` — папки компонентов всех слоёв: файлы компонента, API, типографика, JSDoc;
  - `form-controls.md` — `Checkbox`, `CheckboxGroup`, `Input`, `Label`, `Radio`, `RadioGroup`, `Switch`, `SwitchField`, `TextField`: граница между пропсами и композицией, связывание частей поля, ошибки, группы, `indeterminate`;
  - `foundations.md` — страницы MDX в `src/foundations/`;
  - `modal.md` — `Modal` и его части: React Aria, открытие кнопкой, размеры и положение, прокрутка, анимации, отступы частей;
  - `select.md` — `Select` и его части: React Aria, граница пропсов и композиции, связывание подписи и сообщений через контексты React Aria, кнопка и список по макету, галочка выбранного, группы;
  - `storybook.md` — `.storybook/` и истории: файлы Storybook, переключатель темы, CSS превью, правила историй;
  - `styles.md` — компоненты, страницы основ, `src/styles.css` и CSS превью: Tailwind с префиксом, варианты, `cn`, тема, тёмная тема, эффекты, радиусы, шрифт;
  - `table.md` — `Table` и его части: только вид на семантической таблице, поведение — dnd-kit и TanStack Table у потребителя, варианты и ширина колонок по макету, служебные колонки, перетаскивание строк, сортировка, линии строк, пустое состояние, подвал;
  - `tabs.md` — `Tabs` и его части: React Aria, виды и размеры по макету, индикатор, прокрутка длинного списка, разделители;
  - `tests.md` — юнит-тесты, истории как тесты, покрытие;
  - `toast.md` — `Toast`, его части, `ToastQueue` и функция `toast`: React Aria, очередь и тайм-аут, область и положения, раскладка по макету, кнопка закрытия, анимации View Transitions;
  - `tooling.md` — `package.json`, `pnpm-workspace.yaml`, `tooling/`, tsconfig, `vite.config.ts` и другие файлы конфигурации: устройство конфигурации, линтер и форматтер, сборка и зависимости, версии инструментов;
  - `tooltip.md` — `Tooltip` и `TooltipTrigger`: React Aria, элемент через `Focusable`, положения по макету, стрелка, инверсный стиль, анимации.

  Правило, которое касается всего проекта, записывается в этот файл, а правило одной области — в правило этой области (новую область добавь файлом с `paths` по шаблонам её файлов и строкой в этот список).

## Соглашения

### Общее

- `CLAUDE.md`, `README.md`, комментарии в коде и конфигурации, а также правила и скиллы в `.claude/` пишутся по-русски; исключения — блок VITE PLUS (его генерирует `vp config`, не правь его) и скиллы зависимостей, которые pnpm ссылками кладёт в `.claude/skills/` (`.claude/rules/tooling.md`). При любом изменении кода или конфигурации документация обновляется в той же правке.
- Исправляя ошибку, сначала добавь тест (юнит-тест или проверку в истории) или правило линтера, которое без исправления падает: так она не вернётся.
- `README.md` — краткий: стек, подключение и общие правила для приложения (шрифт, стили, тема, каскад, локаль, иконки), доступность, требования, скрипты, структура, коммиты, CI и лицензия. Пропсы, состав и поведение компонентов описывают JSDoc и истории (Storybook); в `README.md` они не повторяются. Дата сборки во введении — дата, на которую версии зависимостей сверены с официальной документацией и лучшими практиками (каждая вышла не позже неё); обновляй её вместе с этой сверкой, а правки настроек и подходов без обновления зависимостей её не сдвигают. В нём нет ссылок на `.claude/` и описания инструментов для AI-агентов, а инструменты в «Стеке» перечислены без ссылок.
- Каждая настройка в файле конфигурации снабжена комментарием: зачем она нужна или что делает; очевидную группу настроек можно пояснить одним комментарием над ней. Исключения — файлы, формат которых не допускает комментариев: `.mcp.json`, `.node-version` и `package.json` (их поля поясняет `.claude/rules/tooling.md`).
- Порядок, который задают инструменты, вручную не переставляй: Oxfmt сортирует импорты, классы Tailwind и `package.json`, Oxlint — ключи объектов (`sort-keys`) и остальное в коде (Perfectionist, см. «Форматирование и линтинг»). Остальное — перечисления в тексте, комментариях и строках, элементы массивов, ключи JSON и YAML — по алфавиту, если порядок не несёт смысла: без учёта регистра и обратных кавычек Markdown, латиница перед кириллицей, числа в естественном порядке (a2 раньше a10); новый элемент ставь на его место, а не в конец. Смысловой порядок (иерархия, последовательность действий или выполнения, порядок макета или описываемого файла) сохраняется; если он не очевиден, поясни его комментарием рядом. Перечисления описаний, а не имён, и пункты-предложения идут по смыслу.
- Контраст цветов записывается так, как его считает axe (проверка доступности историй): два знака после запятой, лишние отбрасываются, а не округляются (3,589 — «3,58:1»). Так число в комментарии или документации совпадает с отчётом проверки и не завышает контраст у порога WCAG.
- Стиль текста. Обращение: к потребителю (JSDoc, MDX, `README.md`, истории) — на «вы», повелительно («используйте»); к агенту (`.claude/rules/`, `.claude/skills/`, `CLAUDE.md`) — на «ты»; комментарии в коде и конфигурации и сообщения линтера — безлично («Точки с запятой опущены…»), без «мы». JSDoc компонента — по порядку: «Имя: назначение» («Кнопка: действие на текущем экране…»), детали поведения, «Принимает `className` (объединяется со стилем через `cn`) и остальные атрибуты элемента `<тег>`» (у частей на React Aria — «`style` и глобальные атрибуты React Aria элемента `<тег>` (…)» со списком, см. `.claude/rules/components.md`), список правил использования (если есть), альтернативы («Для … используйте `…`»), `@summary` — назначение одной фразой без двоеточия («Заголовок h1–h6 со стилем Heading 1–6»). Описание пропа называет значение по умолчанию, только если оно неочевидно или отличается от HTML (`as`, `type`); остальные показывают панель Controls истории и манифест компонентов. `@summary` истории — «сценарий (значение API или стиль макета)», без двоеточия: «Главное действие экрана (primary)»; если сценарий не задан ни значением API, ни стилем макета (длинный список `Select`), — без скобок. `summary` страницы MDX — «Предмет: состав и классы Tailwind», начиная с существительного: «Радиусы скругления: шкала из 11 значений…»; если образцы страницы — компоненты библиотеки, вместо классов названы компоненты («Заголовки — компонент Heading…» в `Typography.mdx`).

### Импорты

- Импорты указываются с расширением файла (`./Button.tsx`, `~/atoms/Button/index.ts`); проект использует разрешение модулей `nodenext`.
- `~/` — алиас для `src/`, задан в `paths` в `tsconfig.app.json` (повтор в корневом `tsconfig.json` нужен только манифесту Storybook, см. `.claude/rules/tooling.md`). Сборка и проверка типов читают его оттуда; тестам, чтобы его разрешать, нужен `resolve.tsconfigPaths` в `vite.config.ts`. Используй его для импортов между слоями и папками; внутри одной папки компонента — относительные импорты.
- Порядок импортов и групп (встроенные модули Node с `react` и `react-dom`, прочие пакеты, слои сверху вниз, прочие `~/`, относительные) задаёт Oxfmt (`fmt.sortImports` в `tooling/fmt.ts`).

### Форматирование и линтинг

- Форматирование — Oxfmt: 120 колонок, без точек с запятой, одинарные кавычки (в JSX двойные), сортировка импортов и классов Tailwind. Никогда не форматируй вручную, запускай `pnpm run check:fix`.
- Пустая строка в теле функции отделяет логические шаги (подготовка, действие, проверка или очистка; в тестах — подготовка, действие, проверка), а не каждую инструкцию: инструкции одного шага идут подряд. Oxfmt сохраняет до одной пустой строки, но сам их не расставляет, а правила для этого в Oxlint нет, поэтому соглашение проверяет чек-лист.
- Ключи объектов в JS/TS сортируются по алфавиту, в естественном порядке, без учёта регистра (Oxlint `sort-keys`), остальное в коде — Perfectionist (JS-плагин Oxlint, набор `recommended-natural` в `tooling/lint.ts`): члены интерфейсов и типов-объектов, intersection- и union-типы, JSX-пропсы, именованные импорты и экспорты, `case`, члены классов и перечислений, объявления модуля; `pnpm run check:fix` переставляет их. Где порядок важен, отключи правило для этого места комментарием с объяснением причины.
- Компонент с именем объявляется функцией (`export function Text(): ReactElement {}`), как в документации React; стрелочная функция — для колбэков, безымянных компонентов (`render` истории) и вспомогательных функций (`const isDarkTheme = (…) => …`). В TS это проверяет `react/function-component-definition`, а в MDX линтер не работает, поэтому компоненты страниц MDX (`export function Swatch() {}`) пишутся так же вручную.
- О неиспользуемых переменных и параметрах сообщает Oxlint (`no-unused-vars`, включено по умолчанию), а не TypeScript: `noUnusedLocals` и `noUnusedParameters` намеренно не заданы. Имя намеренно неиспользуемого параметра начинай с `_`.
- Настройки форматтера и линтера (`.editorconfig`, `denyWarnings`, набор правил Oxlint, сортировка `package.json`) описаны в `.claude/rules/tooling.md`.

### TypeScript

- TypeScript работает в режиме `strict` и дополнительно с `noImplicitOverride` (переопределение метода требует `override`) и `noUncheckedIndexedAccess` (индексация массива или record даёт `T | undefined`).
- Типы указываются явно, а не выводятся из реализации. Функция объявляет тип результата (`function Text(): ReactElement`, `(…): boolean =>`); это проверяет `typescript/explicit-function-return-type`, кроме колбэков, тип которых задан контекстом (`play` истории, аргумент `useEffect`). Константа с литералом объекта или массива аннотируется типом (`const sizes: Record<TextSize, string>`, `designColorContrast: Story['parameters']`); правила для этого в Oxlint нет, поэтому соглашение соблюдается вручную. Не аннотируются: примитивы (`typescript/no-inferrable-types` это запрещает), значения из типизированных вызовов (`createRef<HTMLElement>()`, `screen.getByText(…)`), массивы `as const`, из которых выводится тип (`layers` в `tooling/layers.ts`: значения нужны и во время выполнения), и объекты, тип которых проверяется через `satisfies`, чтобы сохранить выведенный тип (`meta` историй — для `StoryObj<typeof meta>`, блоки конфигурации в `tooling/`). В MDX типов нет: это JavaScript.

### Git

- Сообщения коммитов следуют Conventional Commits (`type(scope): subject`); хук `commit-msg` проверяет их через commitlint.
- Pre-commit хук запускает `vp check --fix` на staged-файлах.

## Различия с template

Структура и стиль согласованы с template — шаблоном приложения того же автора. Его решения, которые задаёт назначение приложения или стек, сюда не переносятся:

- Oxfmt и Oxlint из Vite+ вместо ESLint и Prettier: Perfectionist подключён JS-плагином Oxlint без `sort-imports` и `sort-objects` (их заменяют Oxfmt и `sort-keys`), а JSON и YAML инструменты не сортируют (правил `jsonc/sort-*` и `yml/sort-*` в Oxlint нет).
- `CLAUDE.md` с правилами `.claude/rules/` по `paths` вместо `AGENTS.md`, и без `.agents/skills`: проект завязан на Claude Code (правила, Storybook MCP).
- JSDoc и обязательный тип результата функций: из JSDoc строится документация Storybook, у библиотеки публичный API.
- `moduleResolution` `nodenext` вместо `bundler`: пакет потребляют сборщики и Node.js.
- `.node-version` вместо `.nvmrc`: его читают `setup-vp` и Vite+.
- Тесты не запускаются в pre-commit хуке, только в CI: истории идут в браузере в двух темах, это долго.
- Нет `Readonly<Props>` (правило SonarJS, в Oxlint его нет) и правила «хуки рядом с местом использования» (его нет в документации React, линтер его не проверяет).
- Одна задача CI вместо параллельных, запуск в `main` не отменяется: публикация Storybook идёт после всех проверок и не прерывается.
- Между тестами не сбрасываются `mockReset` и `unstubEnvs`: в тестах нет `vi.stubEnv`, а реализацию меняют только у моков, созданных внутри самого теста.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
