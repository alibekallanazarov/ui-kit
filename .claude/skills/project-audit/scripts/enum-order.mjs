// Порядок перечислений (раздел «Общее» в CLAUDE.md, experiments.md). Ни один инструмент его не проверяет, а отличить
// перечисление от соседних имён по тексту нельзя, поэтому скрипт печатает кандидатов, и каждого разбирают по контексту:
// исключения из decisions.md, сокращения путей (`react-aria-components/Button`, `/Header`), имена из соседних
// перечислений и пояснений в скобках, пары «имя — значение» — не ошибки.
//
// Запуск из корня проекта: node .claude/skills/project-audit/scripts/enum-order.mjs. Файлы — из git ls-files, кроме
// двоичных и сгенерированных (.patch, .png, .svg, LICENSE, pnpm-lock.yaml). Проверки:
// - text: цепочки имён через запятую, «и» или «или» — в обратных кавычках во всех текстовых файлах, а без кавычек
//   (латиница) — в комментариях и в тексте .md и .mdx; строки, где «— в» с файлом .md встречается дважды;
// - ts: члены интерфейсов и литералов типов, объявления в *.types.ts, union и массивы строк (в строку и в столбец);
// - json: ключи объектов и массивы строк (кроме верхнего уровня и devEngines в package.json: их сортирует Oxfmt);
// - editorconfig, gitignore, yaml: свойства секции, строки блока, ключи одного уровня и элементы списков.
// В каждом списке скрипт называет первую пару не по порядку, поэтому после исправления его запускают снова. Код выхода
// всегда 0: находки — кандидаты, а не ошибки.
import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

// -z: пути без кавычек и экранирования не-ASCII (core.quotePath). Файл, удалённый, но ещё не убранный из индекса, git
// перечисляет, поэтому отсутствующие на диске пропускаются.
const files = execSync('git ls-files -z --cached --others --exclude-standard', { encoding: 'utf8' })
  .split('\0')
  .filter((file) => existsSync(file) && !/\.(png|svg|patch)$|pnpm-lock\.yaml$|LICENSE$/.test(file))

// Ключ сравнения по CLAUDE.md: без обратных кавычек и кавычек, в нижнем регистре, посимвольно по коду символа, числа —
// в естественном порядке (с ведущими нулями).
const key = (name) =>
  name
    .replaceAll(/[`'"]/g, '')
    .toLowerCase()
    .replace(/\d+/g, (digits) => digits.padStart(8, '0'))
const findings = []
const report = (kind, at, names, text = names.join(', ')) => {
  const index = names.findIndex((name, position) => position > 0 && key(names[position - 1]) > key(name))
  if (index > 0) {
    findings.push(`[${kind}] ${at}: ${names[index - 1]} > ${names[index]} | ${text.slice(0, 160)}`)
  }
}

const separator = /, | и | или /
const quoted = '`[^`\\n]+`(?: \\([^()\\n]*\\))?'
const quotedChain = new RegExp(`${quoted}(?:(?:, | и | или )${quoted})+`, 'g')
// Имя латиницей: начинается с буквы или знака пути и не соседствует с другим латинским словом через пробел (иначе это
// часть многословного названия: «Gravity UI, React Aria»).
const word = "[A-Za-z@.~/_$*-][\\w@.~/:*$<>=+'\\[\\]-]*"
const plainChain = new RegExp(
  `(?<![\\w@.~/*-] ?)(?<![A-Za-z0-9] )${word}(?:(?:, | и | или )${word})+(?! ?[A-Za-z0-9(])`,
  'g',
)
const isComment = (file) => /\.(css|js|json|mjs|ts|tsx|ya?ml)$|^\.vite-hooks\/|\.editorconfig$|\.gitignore$/.test(file)
const commentText = (line) => line.match(/^\s*(?:\/\/|\/\*\*?|\*(?!\/)|\{\/\*|#)\s?(.*?)(?:\s*\*\/\}?)?$/)?.[1]

const checkText = (file, lines) => {
  let fence = false
  for (const [number, line] of lines.entries()) {
    const at = `${file}:${number + 1}`
    for (const [text] of line.matchAll(quotedChain)) {
      // Имя звена — первое имя в обратных кавычках; части пояснения в скобках, разрезанного запятой, — не звенья.
      const names = text
        .split(separator)
        .map((part) => part.match(/^`([^`]+)`/)?.[1])
        .filter((part) => part !== undefined)
      report('text', at, names, text)
    }
    report(
      'text',
      at,
      [...line.matchAll(/— в `([^`]+\.md)`/g)].map((match) => match[1]),
      line,
    )
    if (/^\s*```/.test(line)) {
      fence = !fence
    }
    const prose = /\.mdx?$/.test(file) && !fence && !/^\s*(<|import |export |[{}])/.test(line)
    const text = prose ? line : isComment(file) ? commentText(line) : undefined
    if (text === undefined) {
      continue
    }
    // Код в обратных кавычках и пояснения в скобках разрывают цепочку без кавычек.
    const bare = text.replaceAll(/`[^`]*`/g, '\u0000').replaceAll(/\([^()]*\)/g, '\u0000')
    for (const [chain] of bare.matchAll(plainChain)) {
      report('text', at, chain.split(separator), chain)
    }
  }
}

// Проверяет накопленный список элементов union-типа или массива, если в нём больше одного элемента.
const flush = (list, at) => list.length > 1 && report('ts', at, list)

const checkTs = (file, lines) => {
  const blocks = []
  let union = []
  let array = []
  for (const [number, line] of lines.entries()) {
    const at = `${file}:${number + 1}`
    // Члены интерфейса или литерала типа (и вложенного литерала у члена): имена на отступ глубже открывающей строки.
    const block = blocks.at(-1)
    if (block && line.startsWith(`${block.indent.slice(2)}}`)) {
      report('ts', block.at, block.names)
      blocks.pop()
    } else if (block) {
      const member = line.match(/^(\s*)(?:readonly )?['"]?([\w-]+)['"]?\??[:(]/)
      if (member && member[1] === block.indent) {
        block.names.push(member[2])
      }
    }
    const open = line.match(
      /^(\s*)(?:(?:export )?interface \w+[^{]*|(?:export )?type \w+(?:<[^>]*>)? =|(?:readonly )?['"]?[\w-]+['"]?\??:) \{\s*$/,
    )
    if (open && (blocks.length || !/^\s*['"\w-]+\??:/.test(line))) {
      blocks.push({ at, indent: `${open[1]}  `, names: [] })
    }
    for (const [text] of line.matchAll(/'[^'\n]*'(?: \| '[^'\n]*')+/g)) {
      report('ts', at, text.split(' | '), text)
    }
    for (const [, text] of line.matchAll(/\[('[^'\n]*'(?:, '[^'\n]*')+)\]/g)) {
      report('ts', at, text.split(', '), text)
    }
    const unionItem = line.match(/^\s*\| (.+?)\s*$/)
    if (unionItem) {
      union.push(unionItem[1])
    } else {
      flush(union, at)
      union = []
    }
    const arrayItem = line.match(/^\s*('[^']*'),?\s*$/)
    if (arrayItem) {
      array.push(arrayItem[1])
    } else {
      flush(array, at)
      array = []
    }
  }
  if (file.endsWith('.types.ts')) {
    report(
      'ts',
      `${file}:1`,
      lines.map((line) => line.match(/^(?:export )?(?:interface|type) (\w+)/)?.[1]).filter(Boolean),
    )
  }
}

const checkJson = (file, source) => {
  // JSONC: без строк-комментариев и висячих запятых.
  const text = source
    .split('\n')
    .filter((line) => !/^\s*\/\//.test(line))
    .join('\n')
    .replaceAll(/,(\s*[}\]])/g, '$1')
  const walk = (value, path) => {
    if (Array.isArray(value)) {
      if (value.every((item) => typeof item === 'string')) {
        report('json', `${file} ${path}`, value)
      }
      value.forEach((item, index) => walk(item, `${path}[${index}]`))
    } else if (value && typeof value === 'object') {
      // Верхний уровень package.json и объекты, которые сортирует sortPackageJson Oxfmt (devEngines), — в его порядке.
      const sorted = file === 'package.json' && (path === '' || path.startsWith('/devEngines'))
      if (!sorted) {
        report('json', `${file} ${path === '' ? '/' : path}`, Object.keys(value))
      }
      for (const [name, item] of Object.entries(value)) {
        walk(item, `${path}/${name}`)
      }
    }
  }
  // Комментарий в конце строки или /* */ упрощённый разбор JSONC не убирает: такой файл называется находкой, а
  // остальные проверяются дальше.
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    findings.push(`[json] ${file}: не разобран, проверь вручную (${error.message})`)
    return
  }
  walk(parsed, '')
}

const checkIndented = (file, lines) => {
  // Ключи одного уровня YAML под общим родителем и элементы списков. Двоеточие допустимо внутри ключа (override pnpm
  // storybook>vite-plus:peer): ключ кончается на первом двоеточии перед пробелом или концом строки. Содержимое блочного
  // скаляра (run: | в workflow GitHub Actions) — текст, а не ключи: строки глубже ключа, после которого стоит | или >,
  // пропускаются.
  const levels = []
  let scalar = null
  for (const [number, line] of lines.entries()) {
    if (/^\s*(#|$)/.test(line)) {
      continue
    }
    const indent = line.match(/^\s*/)[0].length
    if (scalar !== null && indent > scalar) {
      continue
    }
    scalar = /:\s*[|>][+-]?\s*$/.test(line) ? indent : null
    const match = line.match(/^(\s*)(- )?(?:['"]?([^'"#]+?)['"]?:(?:\s|$)|(.+))/)
    if (!match) {
      continue
    }
    const depth = match[1].length + (match[2] ? 0.5 : 0)
    while (levels.length && levels.at(-1).indent > depth) {
      const done = levels.pop()
      report('yaml', done.at, done.names)
    }
    let level = levels.at(-1)
    if (!level || level.indent < depth) {
      level = { at: `${file}:${number + 1}`, indent: depth, names: [] }
      levels.push(level)
    }
    level.names.push(match[2] ? (match[3] ?? match[4]) : match[3])
  }
  for (const level of levels.toReversed()) {
    report('yaml', level.at, level.names)
  }
}

const checkBlocks = (file, lines, pattern) => {
  // Строки .gitignore и свойства .editorconfig: блок — строки подряд до пустой строки, комментария или секции.
  let block = []
  let start = 0
  for (const [number, line] of [...lines, ''].entries()) {
    const match = line.match(pattern)
    if (match) {
      if (!block.length) {
        start = number + 1
      }
      block.push(match[1])
    } else {
      report(file.endsWith('.gitignore') ? 'gitignore' : 'editorconfig', `${file}:${start}`, block)
      block = []
    }
  }
}

for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const lines = source.split('\n')
  checkText(file, lines)
  if (/\.tsx?$/.test(file)) {
    checkTs(file, lines)
  }
  if (file.endsWith('.json')) {
    checkJson(file, source)
  }
  if (/\.ya?ml$/.test(file)) {
    checkIndented(file, lines)
  }
  if (file.endsWith('.gitignore')) {
    checkBlocks(file, lines, /^([^#\s].*)$/)
  }
  if (file.endsWith('.editorconfig')) {
    checkBlocks(file, lines, /^(\w+)\s*=/)
  }
}

console.log(findings.length ? findings.join('\n') : 'Кандидатов нет')
