import type { OxfmtConfig } from 'vite-plus/fmt'

import { layers } from './layers.ts'
import type { StrictConfig } from './types.ts'

// Блок fmt (Oxfmt). LF, два пробела, пробельные отступы, перевод строки в конце и ширину 120 Oxfmt читает из
// .editorconfig. Здесь они не повторяются: значение из блока fmt перекрыло бы .editorconfig, и редактор с форматтером
// могли бы разойтись. Переносы строк в Markdown сохраняются как в исходнике: это поведение Oxfmt по умолчанию
// (proseWrap: 'preserve').
export const fmt = {
  // Точки с запятой в конце инструкций опущены для единого стиля кода.
  semi: false,
  // Одинарные кавычки в CSS, JS/TS, Markdown, MDX и YAML для единого стиля кода; в JSX остаются двойные.
  singleQuote: true,
  // Импорты группируются по внешним пакетам и слоям atomic design.
  sortImports: {
    // Свои группы имеют приоритет над встроенными (external, internal и т. п.).
    customGroups: [
      // React идёт перед остальными внешними зависимостями.
      { elementNamePattern: ['react', 'react/**'], groupName: 'react' },
      { elementNamePattern: ['react-dom', 'react-dom/**'], groupName: 'react-dom' },
      // Алиасы слоёв atomic design: по группе на каждый слой из списка layers.
      ...layers.map((layer) => ({ elementNamePattern: [`~/${layer}/**`], groupName: layer })),
    ],
    // Группы разделяются пустой строкой; маркер newlinesBetween: false её убирает.
    groups: [
      // Встроенные модули Node.js (node:path и т. п.) идут первыми.
      'builtin',
      { newlinesBetween: false },
      'react',
      { newlinesBetween: false },
      'react-dom',
      // Остальные внешние пакеты — отдельной группой.
      'external',
      // Алиасы идут сверху вниз по слоям: от страниц к атомам.
      ...layers.toReversed(),
      // Прочие импорты через ~/ (утилиты, хуки и т. п.) — вне слоёв, ниже всех.
      ['internal', 'subpath'],
      // Относительные импорты идут последними.
      ['index', 'parent', 'sibling'],
      'style',
      'unknown',
    ],
  },
  // Ключи верхнего уровня package.json Oxfmt расставляет в принятом порядке (name, version, …) по умолчанию;
  // dependencies и подобные поля сортирует по алфавиту. Здесь к ним добавлены scripts.
  sortPackageJson: {
    sortScripts: true,
  },
  // Классы Tailwind сортируются при форматировании.
  sortTailwindcss: {
    // Классы Tailwind сортируются и внутри вызовов cn() из пакета cn.
    functions: ['cn'],
    // Тема, утилиты и префикс Tailwind v4 берутся из входного CSS файла проекта.
    stylesheet: './src/styles.css',
  },
} satisfies StrictConfig<OxfmtConfig>
