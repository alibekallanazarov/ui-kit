import type { DummyRuleMap, OxlintOverride } from 'vite-plus/lint'

import { layers, type Layer } from './layers.ts'
import type { StrictConfig } from './types.ts'

// Значение правила no-restricted-imports из типов Oxlint.
type RestrictedImports = NonNullable<DummyRuleMap['no-restricted-imports']>

// Паттерн запрета (RestrictedPattern): Oxlint его не экспортирует, поэтому он выводится из значения правила — из его
// настроек (не уровня, не пути-строки и не RestrictedPath с name), а из них берётся элемент patterns, не строка.
type RestrictedImportsOptions = Exclude<
  Extract<RestrictedImports, unknown[]>[number],
  number | string | { name: string }
>
type ImportPattern = Exclude<NonNullable<RestrictedImportsOptions['patterns']>[number], string>

// Запрет импортов через ~/ из своего слоя и слоёв выше — для каждого файла слоя.
const layerImports = (layer: Layer): ImportPattern => ({
  group: layers.slice(layers.indexOf(layer)).map((name) => `~/${name}/**`),
  message: `Слой ${layer} импортирует только из слоёв ниже себя (pages → templates → organisms → molecules → atoms).`,
})

// Запрет относительных импортов наружу из папки компонента: иначе правило слоёв обходится через ../. depth — глубина
// файла внутри папки компонента: 1 — прямо в ней, 2 — в её подпапке и т. д. Столько подряд идущих ../ выводят из папки
// компонента. Они ищутся в любом месте пути, а не только в начале: ./../ тоже выводит наружу.
const outsideImports = (depth: number): ImportPattern => ({
  message: 'Относительные импорты — только внутри папки компонента; остальные импорты — через ~/.',
  regex: String.raw`(^|/)(\.\./){${depth}}`,
})

// Истории — примеры для потребителя, в сборку они не входят. Поэтому они, в отличие от кода слоя, показывают компонент
// вместе с компонентами своего слоя (Button со Spinner в children); слои выше им по-прежнему запрещены. Истории лежат
// прямо в папке компонента, поэтому относительный выход из неё запрещается на глубине 1.
const storyImports = (layer: Layer): ImportPattern[] => {
  const higherLayers = layers.slice(layers.indexOf(layer) + 1)

  return [
    ...(higherLayers.length
      ? [
          {
            group: higherLayers.map((name) => `~/${name}/**`),
            message: `Истории слоя ${layer} импортируют компоненты своего слоя и слоёв ниже.`,
          },
        ]
      : []),
    outsideImports(1),
  ]
}

// Глубина вложенности файлов в папке компонента, для которой действует запрет: до двух уровней подпапок.
const componentDepths: number[] = [1, 2, 3]

// Значение правила no-restricted-imports. Тип результата указан явно: внутри map TypeScript иначе выводит обычный
// массив, а Oxlint ждёт кортеж [уровень, настройки].
const restrictImports = (patterns: ImportPattern[]): RestrictedImports => ['error', { patterns }]

// Код вне слоёв (утилиты, хуки) не импортирует компоненты ни через ~/, ни относительным путём.
const componentImportsMessage = 'Код вне слоёв не импортирует компоненты.'
const componentImports: ImportPattern[] = [
  { group: layers.map((name) => `~/${name}/**`), message: componentImportsMessage },
  { message: componentImportsMessage, regex: String.raw`^(\./)?(\.\./)+(${layers.join('|')})(/|$)` },
]

// Переопределения lint.overrides, которые обеспечивают правило слоёв atomic design. Применяются по порядку: для файла
// действует последнее подходящее значение правила.
export const importBoundaries = [
  {
    // Файлы src/ вне слоёв, кроме src/index.ts: публичный API экспортирует компоненты всех слоёв.
    excludeFiles: ['src/index.ts', ...layers.map((layer) => `src/${layer}/**`)],
    files: ['src/**'],
    rules: {
      'no-restricted-imports': restrictImports(componentImports),
    },
  },
  // Глубина 0 — любой файл слоя (src/<слой>/**): для него действует только правило слоёв. Остальные — файлы в папке
  // компонента (src/<слой>/<Имя>/) и в её подпапках: * в шаблоне не пересекает границу папки, поэтому каждому уровню
  // вложенности соответствует свой шаблон и своё число ../.
  ...layers.flatMap((layer) =>
    [0, ...componentDepths].map((depth) => ({
      files: [depth ? `src/${layer}/${'*/'.repeat(depth)}*` : `src/${layer}/**`],
      rules: {
        'no-restricted-imports': restrictImports(
          depth ? [layerImports(layer), outsideImports(depth)] : [layerImports(layer)],
        ),
      },
    })),
  ),
  // Истории (storyImports) — после правил глубины 1, чтобы перекрыть их для файлов *.stories.tsx.
  ...layers.map((layer) => ({
    files: [`src/${layer}/*/*.stories.tsx`],
    rules: {
      'no-restricted-imports': restrictImports(storyImports(layer)),
    },
  })),
] satisfies StrictConfig<OxlintOverride>[]
