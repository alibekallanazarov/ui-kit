import { readdirSync, readFileSync } from 'node:fs'

// Проверка dist/ после vp pack (входит в pnpm run build): то, что задают настройки сборки и CSS, но не проверяют
// publint и тесты (.claude/rules/tooling.md, «Сборка и зависимости»; .claude/rules/styles.md). Node.js выполняет файл
// без сборки. Находка — строка «файл: сообщение», при находках код выхода 1.

const findings: string[] = []
const report = (at: string, message: string): void => {
  findings.push(`${at}: ${message}`)
}

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath.replaceAll('\\', '/')}/${entry.name}`)
const read = (file: string): string => readFileSync(file, 'utf8')

// Структура src/ сохранена: у компонента свои модуль и декларация (pack.unbundle), а не один index.js на всю
// библиотеку.
for (const file of ['dist/atoms/Button/Button.js', 'dist/atoms/Button/Button.d.ts']) {
  if (!files.includes(file)) {
    report('dist', `нет ${file}`)
  }
}

// Каждый JS-модуль начинается с 'use client' (pack.banner.js), декларации — без неё; JSDoc из JS удалён
// (pack.outputOptions.comments.jsdoc), а пометки @__PURE__ для tree-shaking сохранены.
const js = files.filter((file) => file.endsWith('.js'))
for (const file of js) {
  const source = read(file)
  if (!source.startsWith("'use client'\n")) {
    report(file, "первая строка — не 'use client'")
  }
  if (source.includes('/**')) {
    report(file, 'в JS остался JSDoc')
  }
}
if (!js.some((file) => read(file).includes('@__PURE__'))) {
  report('dist', 'в JS нет пометок @__PURE__')
}
for (const file of files.filter((name) => name.endsWith('.d.ts') && read(name).includes('use client'))) {
  report(file, "директива 'use client' в декларации")
}

// CSS собран в один dist/style.css (pack.css.splitting: false), и его отдаёт exports пакета.
const css = files.filter((file) => file.endsWith('.css'))
if (css.length !== 1 || css[0] !== 'dist/style.css') {
  report('dist', `CSS-файлы: ${css.join(', ')}, ожидается один dist/style.css`)
}
const pkg: { exports: Record<string, string> } = JSON.parse(read('package.json'))
if (pkg.exports['./style.css'] !== './dist/style.css') {
  report('package.json', 'exports не отдаёт ./style.css')
}

// CSS не задевает имена приложения: ключевые кадры — с префиксом tw- (кадры Tailwind по умолчанию его не получают), нет
// @property --tw-gradient-* (сломал бы градиенты Tailwind v3 в приложении), тёмные значения цветов в .dark
// переопределяют цвета из :root, а переход уведомлений включается только своим типом View Transitions.
const style = css.includes('dist/style.css') ? read('dist/style.css') : ''
for (const [, name = ''] of style.matchAll(/@keyframes ([\w-]+)/g)) {
  if (!name.startsWith('tw-')) {
    report('dist/style.css', `ключевые кадры ${name} без префикса tw-`)
  }
}
if (style.includes('@property --tw-gradient-')) {
  report('dist/style.css', 'есть @property --tw-gradient-*')
}
const colors = (block: string): string[] => [...block.matchAll(/(--tw-color-[\w-]+):/g)].map((match) => match[1] ?? '')
const blocks = (selector: string): string =>
  [...style.matchAll(new RegExp(`(?:^|[{}])${selector}[^{]*\\{([^}]*)\\}`, 'g'))].map((match) => match[1]).join(';')
const root = colors(blocks(':root'))
const dark = colors(blocks('\\.dark'))
if (dark.length === 0) {
  report('dist/style.css', 'нет тёмных значений цветов в .dark')
}
for (const name of dark) {
  if (!root.includes(name)) {
    report('dist/style.css', `${name} есть в .dark, но нет в :root`)
  }
}
if (!style.includes(':active-view-transition-type(tw-toast)')) {
  report('dist/style.css', 'нет правил перехода :active-view-transition-type(tw-toast)')
}

console.log(findings.length > 0 ? findings.join('\n') : 'dist/ проверен')
if (findings.length > 0) {
  process.exitCode = 1
}
