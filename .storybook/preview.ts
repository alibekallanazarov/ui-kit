import { createElement, type ReactElement } from 'react'

import { withThemeByClassName } from '@storybook/addon-themes'
import type { Decorator, Preview } from '@storybook/react-vite'

// Шрифт библиотеки Inter (ось начертания wght): потребители загружают его сами (README.md), Storybook — здесь.
import '@fontsource-variable/inter/wght.css'
// Стили библиотеки, которые получают потребители (Tailwind с префиксом tw и Preflight), плюс классы страниц MDX.
import './preview.css'
import { DocsPageWithoutControls } from './DocsPageWithoutControls.tsx'
import { ThemedDocsContainer } from './ThemedDocsContainer.tsx'

// Подложка карточки Card по умолчанию (фон surface, радиус 24px, отступ 16px, тень shadow-surface) для историй
// вариантов secondary, которые рассчитаны на приподнятую поверхность: на фоне страницы background они почти сливаются.
// История включает её параметром surface. Классы в историях не работают (.storybook/preview.css), а Card истории атомов
// импортировать не могут (storyImports), поэтому — style с переменными темы: цвет и тень — из @theme static библиотеки
// (выводятся всегда), радиус и шаг отступа — из темы Tailwind по умолчанию (выводятся, пока их используют компоненты).
const withSurface: Decorator = (Story, { parameters }): ReactElement =>
  parameters.surface === true
    ? createElement(
        'div',
        {
          style: {
            background: 'var(--tw-color-surface)',
            borderRadius: 'var(--tw-radius-3xl)',
            boxShadow: 'var(--tw-shadow-surface)',
            padding: 'calc(var(--tw-spacing) * 4)',
          },
        },
        createElement(Story),
      )
    : createElement(Story)

const preview: Preview = {
  // Переключатель темы на панели инструментов (рецепт Tailwind из документации аддона): тёмная тема — класс dark на
  // <html>, как у потребителей (README.md). На страницах документации, в том числе MDX, тему ставит
  // ThemedDocsContainer. withSurface — подложка историй с параметром surface (см. выше).
  decorators: [
    withSurface,
    withThemeByClassName({
      defaultTheme: 'light',
      themes: {
        dark: 'dark',
        light: '',
      },
    }),
  ],
  // Начальная тема превью — тема системы, как у интерфейса Storybook (.storybook/theme.ts): при открытии интерфейс,
  // истории и документация в одной теме. Параметр globals в URL её перекрывает. По ней же тесты историй идут в обеих
  // темах: у второго экземпляра тестового браузера (tooling/test.ts) схема тёмная. То же правило повторяет
  // .storybook/preview-head.html, чтобы класс dark стоял до первой отрисовки превью.
  initialGlobals: {
    theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  },
  parameters: {
    // Нарушение доступности валит тест истории, а не только показывается в панели.
    a11y: {
      test: 'error',
    },
    // Панель Controls показывает описание пропа (JSDoc) и значение по умолчанию: таблицы пропсов на страницах autodocs
    // нет (см. ниже), и без этого читатель их нигде бы не увидел.
    controls: {
      expanded: true,
    },
    // container — тема страниц документации (см. выше); page — шаблон страниц autodocs без таблицы пропсов.
    docs: {
      container: ThemedDocsContainer,
      page: DocsPageWithoutControls,
    },
  },
  // Страница документации генерируется для каждого компонента без отдельного файла MDX.
  tags: ['autodocs'],
}

export default preview
