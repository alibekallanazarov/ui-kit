import { create, themes } from 'storybook/theming'

// Темы интерфейса Storybook и страниц документации: шрифт библиотеки Inter вместо шрифта Storybook по умолчанию.
// Переменных Tailwind в интерфейсе Storybook нет, поэтому имя шрифта указано здесь, а запасной шрифт — общий.
const fontBase = "'Inter Variable', sans-serif"

// Страницы документации переключаются вместе с темой библиотеки (.storybook/ThemedDocsContainer.tsx).
export const dark = create({ base: 'dark', fontBase })

export const light = create({ base: 'light', fontBase })

// Интерфейс Storybook — в теме системы: themes.normal — светлая или тёмная тема Storybook по prefers-color-scheme на
// момент загрузки. Связать его с кнопкой темы @storybook/addon-themes документированным API нельзя: аддон переключает
// только превью.
export const manager = create({ base: themes.normal.base, fontBase })
