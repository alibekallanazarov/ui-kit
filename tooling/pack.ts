import type { PackUserConfig } from 'vite-plus/pack'

import { postcss } from './postcss.ts'

// Блок pack (vp pack, tsdown). Точка входа не указана: по умолчанию vp pack берёт src/index.ts.
export const pack = {
  // Директива 'use client' в начале каждого JS-файла dist/ (с unbundle баннер получает каждый модуль): компоненты
  // используют хуки и контекст, а react-aria-components импортирует client-only, поэтому без неё импорт из серверного
  // компонента React (Next.js App Router) падает при загрузке модуля. Объект с ключом js задаёт баннер только для JS:
  // CSS и декларациям директива не нужна.
  banner: { js: "'use client'" },
  css: {
    // CSS минифицируется: файл стилей приложение подключает целиком, и минификация уменьшает пакет.
    minify: true,
    // Верхнеуровневый css сборка не читает, поэтому PostCSS передаётся и сюда.
    postcss,
    // Весь CSS собирается в один dist/style.css (fileName по умолчанию), как без unbundle: с unbundle по умолчанию CSS
    // разбивается по модулям, файл получил бы имя исходника (styles.css) и не попал бы в exports.
    splitting: false,
    // CSS обрабатывает PostCSS (по умолчанию — Lightning CSS, который плагины PostCSS не запускает).
    transformer: 'postcss',
  },
  // Сборка генерирует декларации типов (.d.ts) для потребителей.
  dts: true,
  // Поле exports в package.json генерируется по результату сборки; вручную оно не правится.
  exports: true,
  // JSDoc из JS удаляется: потребителю его показывают декларации (.d.ts), а в JS он почти удваивал размер. Пометки
  // чистоты вызовов (comments.annotation: @__PURE__) сохраняются: по ним сборщик приложения выбрасывает неиспользуемый
  // код.
  outputOptions: { comments: { jsdoc: false } },
  // JS выводится в .js, а не в .mjs (fixedExtension по умолчанию включён только у platform: 'node'), а встроенные
  // модули Node.js не считаются доступными: библиотека выполняется в браузере.
  platform: 'neutral',
  // После сборки publint проверяет, что пакет правильно оформлен для потребителей (exports, типы, файлы).
  publint: true,
  // Корневой tsconfig.json только ссылается на проекты; настройки кода библиотеки лежат в tsconfig.app.json.
  tsconfig: 'tsconfig.app.json',
  // Структура src/ сохраняется в dist/ (модуль на файл), а не склеивается в один index.js. Так sideEffects в
  // package.json работает по файлам: сборщик приложения отбрасывает модули неиспользуемых компонентов целиком, включая
  // вызовы createContext на верхнем уровне, которые в одном файле он сохранял бы (не знает, что они чистые).
  unbundle: true,
} satisfies PackUserConfig
