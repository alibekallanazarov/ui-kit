import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  addons: [
    // Проверка доступности (axe-core) в панели историй и в тестах историй.
    '@storybook/addon-a11y',
    // Страницы документации: автодокументация компонентов и страницы MDX.
    '@storybook/addon-docs',
    // MCP-сервер для AI-агентов на http://localhost:6006/mcp (подключён в .mcp.json). Аддон сам включает
    // features.componentsManifest, без которого не работают инструменты документации (docs-list, docs-show).
    '@storybook/addon-mcp',
    // Переключатель светлой и тёмной темы на панели инструментов (декоратор в .storybook/preview.ts).
    '@storybook/addon-themes',
    // Истории как тесты Vitest в браузере (проект storybook в test.projects в tooling/test.ts).
    '@storybook/addon-vitest',
  ],
  // Телеметрия Storybook не отправляется: CLI читает это значение до первого события.
  core: {
    disableTelemetry: true,
  },
  // Встроенный аддон фонов выключен вместе с кнопкой на панели инструментов: фон превью задаёт тема библиотеки (body в
  // .storybook/preview.css), и его меняет переключатель темы.
  features: {
    backgrounds: false,
  },
  // Сборщик Vite: Storybook подхватывает vite.config.ts проекта (алиас ~/, PostCSS с Tailwind).
  framework: '@storybook/react-vite',
  // Страницы MDX (src/foundations/*.mdx) и истории, которые лежат рядом с компонентами
  // (src/<слой>/<Имя>/<Имя>.stories.tsx).
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],
}

export default config
