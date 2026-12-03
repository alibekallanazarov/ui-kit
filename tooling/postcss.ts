import path from 'node:path'

import tailwindcss from '@tailwindcss/postcss'
import type { CSSOptions } from 'vite-plus'

// Плагины PostCSS — общие для сборки (pack.css) и для Vite (css: Storybook, тесты историй), чтобы CSS обрабатывался
// одинаково. Заданы здесь, а не в postcss.config.*: загрузчик этого файла в vite-plus 1.8.0 падает с ошибкой
// "__filename is not defined". Тип — из Vite: у pack.css.postcss он нестрогий (Record<string, any>, plugins: any[]).
export const postcss = {
  // Классы Tailwind ищутся только в src/, а не в CLAUDE.md, README.md и прочих файлах проекта.
  plugins: [tailwindcss({ base: path.resolve(import.meta.dirname, '../src') })],
} satisfies CSSOptions['postcss']
