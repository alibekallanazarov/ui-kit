import type { OxlintConfig } from 'vite-plus/lint'

import { importBoundaries } from './import-boundaries.ts'
import type { StrictConfig } from './types.ts'

// Сортировка того, что не сортируют Oxfmt и встроенные правила Oxlint: Perfectionist, JS-плагин (lint.jsPlugins), набор
// recommended-natural, как в template. Не включены sort-imports (импорты сортирует Oxfmt, fmt.sortImports) и
// sort-objects (ключи объектов сортирует sort-keys). sort-named-imports, в отличие от template, включено: Oxfmt, в
// отличие от плагина Prettier, имена внутри фигурных скобок не сортирует. Имена правил JS-плагинов Oxlint не знает, а
// StrictConfig убирает индексную сигнатуру карты правил, поэтому они заданы отдельно и добавляются в rules разворотом.
const natural: ['error', { type: 'natural' }] = ['error', { type: 'natural' }]
const perfectionistRules: Record<`perfectionist/${string}`, typeof natural> = {
  'perfectionist/sort-array-includes': natural,
  'perfectionist/sort-classes': natural,
  'perfectionist/sort-decorators': natural,
  'perfectionist/sort-enums': natural,
  'perfectionist/sort-export-attributes': natural,
  'perfectionist/sort-exports': natural,
  'perfectionist/sort-heritage-clauses': natural,
  'perfectionist/sort-import-attributes': natural,
  'perfectionist/sort-interfaces': natural,
  'perfectionist/sort-intersection-types': natural,
  'perfectionist/sort-jsx-props': natural,
  'perfectionist/sort-maps': natural,
  'perfectionist/sort-modules': natural,
  'perfectionist/sort-named-exports': natural,
  'perfectionist/sort-named-imports': natural,
  'perfectionist/sort-object-types': natural,
  'perfectionist/sort-sets': natural,
  'perfectionist/sort-switch-case': natural,
  'perfectionist/sort-union-types': natural,
  'perfectionist/sort-variable-declarations': natural,
}

// Блок lint (Oxlint). dist/ здесь не исключён: Oxfmt и Oxlint сами пропускают всё, что перечислено в .gitignore.
export const lint = {
  // Правила категории correctness включены по умолчанию; добавлена suspicious — вероятные ошибки. Уровень warn у обеих
  // категорий не мешает: options.denyWarnings превращает предупреждения в отказ.
  categories: {
    suspicious: 'warn',
  },
  // JS-плагины ESLint, которые Oxlint загружает сам (правила — в perfectionistRules).
  jsPlugins: ['eslint-plugin-perfectionist'],
  options: {
    // Предупреждения линтера блокируют vp check и коммит так же, как ошибки.
    denyWarnings: true,
    // Директива oxlint-disable, которая ничего не отключает (правило исправлено или переименовано), — ошибка, как
    // linterOptions.reportUnusedDisableDirectives в ESLint 9 по умолчанию: иначе устаревшие исключения копятся.
    reportUnusedDisableDirectives: 'error',
    // Включены правила, которым нужна информация о типах (tsrs — порт компилятора TypeScript 7 на Rust, встроен в
    // Vite+).
    typeAware: true,
    // vp lint и vp check заодно проверяют типы TypeScript; отдельный запуск tsc не нужен.
    typeCheck: true,
  },
  // Правило слоёв atomic design (import-boundaries.ts).
  overrides: importBoundaries,
  // Список заменяет набор плагинов по умолчанию целиком, поэтому в нём перечислены все нужные плагины. vitest — правила
  // тестов: тест без проверок, it.only, it.skip, expect без сравнения.
  plugins: ['import', 'jsx-a11y', 'oxc', 'react', 'typescript', 'unicorn', 'vitest'],
  // Стилистические правила дают один стиль кода во всём проекте. Сверх правил порядка и хуков включены: набор
  // stylistic-type-checked typescript-eslint (правила no-empty-function и typescript/*), стиль компонентов и JSX из
  // документации React (react/function-component-definition, react/jsx-*, react/self-closing-comp), явный тип
  // результата функций (typescript/explicit-function-return-type) и общепринятые правила современного JS (остальные).
  // Из набора typescript-eslint не включено prefer-optional-chain: в Oxlint оно в категории nursery (в разработке);
  // no-confusing-non-null-assertion уже входит в suspicious. Правило typescript/consistent-type-imports не нужно:
  // импорт типов через import type требует verbatimModuleSyntax.
  rules: {
    ...perfectionistRules,
    // Тело стрелочной функции из одного return пишется выражением: () => value.
    'arrow-body-style': 'error',
    // Тело условий и циклов всегда в фигурных скобках. Значение по умолчанию 'all' не конфликтует с форматтером (README
    // eslint-config-prettier, раздел curly; Oxfmt форматирует как Prettier).
    curly: 'error',
    // Строгое сравнение (=== и !==): нестрогое неявно приводит типы.
    eqeqeq: 'error',
    // Циклические импорты: модули с взаимной зависимостью ломают порядок инициализации и tree-shaking.
    'import/no-cycle': 'error',
    // Импорты из одного модуля объединяются в одну инструкцию.
    'import/no-duplicates': 'error',
    // Импорт без имени (из категории suspicious) допустим только для стилей: src/index.ts подключает styles.css.
    'import/no-unassigned-import': ['warn', { allow: ['**/*.css'] }],
    // Пустая функция без комментария — вероятно, недописанный код (набор typescript-eslint; в Oxlint правило общее для
    // JS и TS).
    'no-empty-function': 'error',
    // История вызовов моков, шпионы и подмены глобальных объектов Vitest сбрасывает сам перед каждым тестом (clearMocks
    // по умолчанию, restoreMocks и unstubGlobals в test.ts), поэтому ручной сброс в тестах лишний.
    'no-restricted-properties': [
      'error',
      { message: 'Историю вызовов моков очищает clearMocks Vitest.', object: 'vi', property: 'clearAllMocks' },
      { message: 'Реализация мока задаётся в самом тесте.', object: 'vi', property: 'resetAllMocks' },
      { message: 'Шпионы восстанавливает restoreMocks в tooling/test.ts.', object: 'vi', property: 'restoreAllMocks' },
      {
        message: 'Подмены vi.stubGlobal снимает unstubGlobals в tooling/test.ts.',
        object: 'vi',
        property: 'unstubAllGlobals',
      },
      {
        message: 'Историю вызовов мока очищает clearMocks Vitest; число прежних вызовов — mock.calls.length.',
        property: 'mockClear',
      },
      { message: 'Реализация мока задаётся в самом тесте.', property: 'mockReset' },
      { message: 'Шпионы восстанавливает restoreMocks в tooling/test.ts.', property: 'mockRestore' },
    ],
    // Вычисляемый ключ из литерала ({ ['a']: 1 }) пишется обычным ключом.
    'no-useless-computed-key': 'error',
    // Переменные объявляются через const и let, а не var.
    'no-var': 'error',
    // Сокращённая запись свойств и методов объекта: { value } вместо { value: value }.
    'object-shorthand': 'error',
    // Колбэки — стрелочные функции, а не function-выражения.
    'prefer-arrow-callback': 'error',
    // Переменная, которой ничего не присваивается повторно, объявляется через const.
    'prefer-const': 'error',
    // Строки с подстановками — шаблонные литералы, а не конкатенация.
    'prefer-template': 'error',
    // Правила из категории suspicious дублируют react/exhaustive-deps и react/rules-of-hooks: каждое нарушение
    // выводилось бы дважды. Оставлены правила, совместимые с eslint-plugin-react-hooks.
    'react/exhaustive-effect-dependencies': 'off',
    // Компонент с именем объявляется функцией (function Text() {}), как в документации React; безымянный (например,
    // render истории) — стрелочной функцией.
    'react/function-component-definition': [
      'error',
      { namedComponents: 'function-declaration', unnamedComponents: 'arrow-function' },
    ],
    // Дублирует react/rules-of-hooks (см. комментарий к react/exhaustive-effect-dependencies).
    'react/hooks': 'off',
    // Логический проп со значением true пишется без значения: <Input disabled />.
    'react/jsx-boolean-value': 'error',
    // Строковые пропсы и текст в JSX — без лишних фигурных скобок: title="Перевод", а не title={'Перевод'}.
    'react/jsx-curly-brace-presence': 'error',
    // Фрагменты — краткой записью <>…</>; Fragment пишется, только когда нужен key.
    'react/jsx-fragments': 'error',
    // Фрагмент с единственным дочерним элементом лишний.
    'react/jsx-no-useless-fragment': 'error',
    // Правило из категории suspicious требует React в области видимости JSX, но при jsx: 'react-jsx'
    // (tsconfig.app.json) JSX компилируется без React, и правило срабатывало бы на каждом компоненте.
    'react/react-in-jsx-scope': 'off',
    // Хуки вызываются только на верхнем уровне компонента или хука. В Oxlint правило по умолчанию выключено (категория
    // pedantic), в отличие от react/exhaustive-deps (correctness).
    'react/rules-of-hooks': 'error',
    // Элемент без дочерних элементов закрывается сам: <Text />, а не <Text></Text>.
    'react/self-closing-comp': 'error',
    // Ключи объектов сортируются по алфавиту в естественном порядке (a2 раньше a10) без учёта регистра.
    'sort-keys': ['error', 'asc', { caseSensitive: false, natural: true }],
    // Набор stylistic-type-checked typescript-eslint с настройками по умолчанию (см. комментарий над rules): T[] вместо
    // Array<T>, interface вместо type для объектов, Record вместо индексной сигнатуры, as вместо <T>, obj.key вместо
    // obj['key'], ?? вместо ||, find, for…of, includes, startsWith и т. п.
    'typescript/adjacent-overload-signatures': 'error',
    'typescript/array-type': 'error',
    'typescript/ban-tslint-comment': 'error',
    'typescript/class-literal-property-style': 'error',
    'typescript/consistent-generic-constructors': 'error',
    'typescript/consistent-indexed-object-style': 'error',
    'typescript/consistent-type-assertions': 'error',
    'typescript/consistent-type-definitions': 'error',
    'typescript/dot-notation': 'error',
    // Не из набора stylistic-type-checked: у функции явно указан тип результата (function Text(): ReactElement), чтобы
    // изменение тела не меняло её тип незаметно. Колбэки, тип которых задан контекстом (play истории, аргумент
    // useEffect), правило по умолчанию не проверяет.
    'typescript/explicit-function-return-type': 'error',
    // Набор stylistic-type-checked (продолжение).
    'typescript/no-inferrable-types': 'error',
    'typescript/non-nullable-type-assertion-style': 'error',
    'typescript/prefer-find': 'error',
    'typescript/prefer-for-of': 'error',
    'typescript/prefer-function-type': 'error',
    'typescript/prefer-includes': 'error',
    'typescript/prefer-nullish-coalescing': 'error',
    'typescript/prefer-regexp-exec': 'error',
    'typescript/prefer-string-starts-ends-with': 'error',
    // Встроенные модули Node.js импортируются с префиксом node: (node:path), как рекомендует документация Node.js.
    'unicorn/prefer-node-protocol': 'error',
    // Правило из категории correctness требует vi.fn<() => void>(), но тип мока TypeScript и так выводит из места, куда
    // мок передан. В набор recommended @vitest/eslint-plugin, который использует template, правило не входит.
    'vitest/require-mock-type-parameters': 'off',
  },
} satisfies StrictConfig<OxlintConfig>
