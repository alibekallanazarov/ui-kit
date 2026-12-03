import { defineConfig } from 'vite-plus'

import { fmt } from './tooling/fmt.ts'
import { lint } from './tooling/lint.ts'
import { pack } from './tooling/pack.ts'
import { postcss } from './tooling/postcss.ts'
import { test } from './tooling/test.ts'

// Единственный файл конфигурации инструментов. Крупные блоки вынесены в tooling/ и собираются здесь импортами, как
// советует документация Vite+ (Composing Configuration Files): настройки остаются в корневом конфиге, а не во
// вложенных.
export default defineConfig({
  // Vite (Storybook и тесты историй в браузере) обрабатывает CSS тем же PostCSS с Tailwind, что и сборка.
  css: {
    postcss,
  },
  fmt,
  lint,
  pack,
  // Алиас ~/ задан в paths в tsconfig.app.json. Сборка (vp pack) и проверка типов читают его оттуда сами, а тестам
  // (Vitest) нужна эта настройка: без неё импорты через ~/ в тестах не разрешаются.
  resolve: {
    tsconfigPaths: true,
  },
  // Pre-commit хук (vp staged) форматирует, линтит и проверяет типы во всех staged-файлах.
  staged: {
    '*': 'vp check --fix',
  },
  test,
})
