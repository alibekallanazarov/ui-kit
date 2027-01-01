import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'

// Соглашения, которых не проверяют Oxfmt, Oxlint и tsc (CLAUDE.md, «Готовность»). Запуск — pnpm run conventions:check
// (входит в pnpm run check); с --fix (pnpm run check:fix) комментарии переносятся на месте. Node.js выполняет файл без
// сборки. Находка — строка «[проверка] файл:строка: сообщение», при находках код выхода 1.

interface Comment {
  head: string
  kind: 'block' | 'doc' | 'hash' | 'jsdoc' | 'jsx' | 'line'
  tail: string
  text: string
}

interface PackageJson {
  devDependencies: Record<string, string>
  devEngines: { runtime: { version: string } }
  scripts: Record<string, string>
}

const MAX = 120
const fix = process.argv.includes('--fix')

const read = (file: string): string => readFileSync(file, 'utf8')
const lines = (file: string): string[] => read(file).replace(/\n$/, '').split('\n')
const major = (value: string | undefined): string | undefined => value?.match(/\d+/)?.[0]
// Длина в кодовых точках, а не в единицах UTF-16: так ширину строки считают редактор и Oxfmt.
const length = (text: string): number => Array.from(text).length

// Пути из вывода команды git. -z: без кавычек и экранирования не-ASCII (core.quotePath).
const git = (args: string): string[] =>
  execSync(`git ${args} -z`, { encoding: 'utf8' })
    .split('\0')
    .filter((file) => file !== '')
// Отслеживаемые и новые файлы без игнорируемых; удалённый, но ещё не убранный из индекса файл пропускается.
const files = git('ls-files --cached --others --exclude-standard').filter((file) => existsSync(file))
const pkg: PackageJson = JSON.parse(read('package.json'))
const docs = files.filter((file) => file.endsWith('.md'))

const findings: string[] = []
const report = (check: string, at: string, message: string): void => {
  findings.push(`[${check}] ${at}: ${message}`)
}
const compare = (at: string, what: string, actual: string | undefined, expected: string | undefined): void => {
  if (actual !== expected) {
    report('versions', at, `${what}: ${actual ?? 'нет'}, ожидается ${expected ?? 'нет'}`)
  }
}

// Размер инструкций агента: CLAUDE.md — до 200 строк и 40 000 символов, SKILL.md — до 500 строк (документация Claude
// Code: memory, skills). Длинные инструкции занимают контекст, и агент хуже их соблюдает; предел в символах нужен,
// потому что в одной строке бывает целый абзац.
const MAX_CHARS = 40_000
const limitOf = (file: string): number | undefined => {
  if (file.endsWith('SKILL.md')) {
    return 500
  }
  return file === 'CLAUDE.md' ? 200 : undefined
}
const checkInstructionSize = (): void => {
  for (const file of docs) {
    const limit = limitOf(file)
    const count = lines(file).length
    if (limit !== undefined && count > limit) {
      report('size', file, `${String(count)} строк, предел ${String(limit)}`)
    }
    const chars = read(file).length
    if (file === 'CLAUDE.md' && chars > MAX_CHARS) {
      report('size', file, `${String(chars)} символов, предел ${String(MAX_CHARS)}`)
    }
  }
}

// Ссылки в документации: путь в обратных кавычках, который начинается с отслеживаемого элемента корня (CLAUDE.md, src/,
// tooling/…), с каталога в src/ (atoms/, utils/…) или с алиаса ~/, существует, а pnpm run называет скрипт из
// package.json. Шаблоны и заполнители (<имя>, *, …, {}) не проверяются, как и разделы о файлах другого проекта, которых
// здесь нет намеренно.
const FOREIGN_SECTIONS = new Set(['## Различия с template'])
// Пути вместе с каталогами, в которых они лежат.
const withParents = (paths: string[]): Set<string> =>
  new Set(paths.flatMap((file) => file.split('/').map((_, index, parts) => parts.slice(0, index + 1).join('/'))))
// Файлы и каталоги из списка выше: файл, который git игнорирует (локальный или созданный установкой), ссылкой не
// считается, иначе проверка зависела бы от машины. Новый файл, ещё не добавленный в git, считается: без коммита его не
// будет в CI, и там проверка упадёт. Модуль назван и без расширения, как в импорте.
const tracked = withParents([...files, ...files.map((file) => file.replace(/\.tsx?$/, ''))])
// Удалённые файлы и каталоги: по ним находится ссылка на удалённый элемент корня, ведь начинается она уже не с
// отслеживаемого. Имя, которого в проекте не было (файл другого инструмента), ссылкой не считается. В CI история бывает
// неполной, тогда такую ссылку находит только локальный запуск.
const removed = withParents([
  ...git('ls-files --deleted'),
  ...git('diff --cached --diff-filter=D --name-only --no-renames'),
  // --all: без него git log в репозитории без коммитов завершается ошибкой.
  ...git('log --all --diff-filter=D --format= --name-only --no-renames'),
])
const isIn = (paths: Set<string>, target: string): boolean => paths.has(target) || paths.has(`src/${target}`)
const checkLine = (at: string, line: string): void => {
  // Команда из нескольких слов проверяется по словам: путь бывает и её аргументом.
  const words = [...line.matchAll(/`([^`]+)`/g)].flatMap(([, code = '']) => code.split(/\s+/))
  for (const word of words) {
    const target = word.replace(/\/$/, '').replace(/^~\//, 'src/')
    const [root = ''] = target.split('/')
    const isLink = isIn(tracked, root) || isIn(removed, target)
    if (!/[<>*…{}$]/.test(target) && isLink && !isIn(tracked, target)) {
      report('links', at, `нет файла или каталога ${target}`)
    }
  }

  for (const [, script = ''] of line.matchAll(/pnpm run ([\w:-]+)/g)) {
    if (!(script in pkg.scripts)) {
      report('links', at, `нет скрипта ${script} в package.json`)
    }
  }
}
const checkDocLinks = (): void => {
  for (const file of docs) {
    let foreign = false
    for (const [index, line] of lines(file).entries()) {
      foreign = line.startsWith('## ') ? FOREIGN_SECTIONS.has(line) : foreign
      if (!foreign) {
        checkLine(`${file}:${String(index + 1)}`, line)
      }
    }
  }
}

// У каждого правила .claude/rules/ есть paths, и каждый его шаблон совпадает хотя бы с одним файлом: иначе правило не
// загрузится никогда или, без paths, загружалось бы всегда (CLAUDE.md, «Структура»).
const checkRulePaths = (): void => {
  for (const file of files.filter((name) => /^\.claude\/rules\/[^/]+\.md$/.test(name))) {
    const [, frontmatter = ''] = /^---\n([\s\S]*?)\n---/.exec(read(file)) ?? []
    const patterns = [...frontmatter.matchAll(/^\s*- (['"]?)(.+)\1$/gm)].map((match) => match[2] ?? '')
    if (patterns.length === 0) {
      report('rules', file, 'нет шаблонов paths')
    }
    for (const pattern of patterns) {
      if (!files.some((name) => posix.matchesGlob(name, pattern))) {
        report('rules', file, `шаблону ${pattern} не соответствует ни один файл`)
      }
    }
  }
}

// Действия GitHub закреплены в lock-файле (.claude/rules/tooling.md, «CI и публикация»): запись каждого действия есть и
// в списке своего workflow, и в dependencies. Отступы и кавычки в файле задаёт gh actions-lock.
const ACTIONS_LOCK = '.github/workflows/actions.lock'
const checkPinnedActions = (): void => {
  const lock = existsSync(ACTIONS_LOCK) ? read(ACTIONS_LOCK) : ''

  for (const file of files.filter((name) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(name))) {
    const listed = lock.split(`    '${file}':\n`)[1]?.split(/^ {4}'/m)[0] ?? ''

    for (const [index, line] of lines(file).entries()) {
      const [, action = ''] = /uses: ([^\s@]+@\S+)/.exec(line) ?? []
      const isLocked = listed.includes(`- '${action}'\n`) && lock.includes(`    '${action}':\n`)
      if (action !== '' && !isLocked) {
        report('actions', `${file}:${String(index + 1)}`, `${action} нет в ${ACTIONS_LOCK}`)
      }
    }
  }
}

// Версии, которые обновляются вместе (.claude/rules/tooling.md, «Версии инструментов»): мажорная версия Node.js в
// .node-version, README.md, @types/node и devEngines.runtime; catalog pnpm-workspace.yaml — версии из установленного
// vite-plus.
const catalogVersion = (workspace: string, name: string): string | undefined =>
  new RegExp(`^ {2}'?${name}'?: (\\S+)$`, 'm').exec(workspace)?.[1]
const checkVersions = (): void => {
  const node = major(read('.node-version'))
  compare('README.md', 'мажорная версия Node.js', /Node\.js (\d+)/.exec(read('README.md'))?.[1], node)
  compare('package.json', 'мажорная версия @types/node', major(pkg.devDependencies['@types/node']), node)
  compare('package.json', 'мажорная версия devEngines.runtime', major(pkg.devEngines.runtime.version), node)

  const vitePlus: { dependencies: Record<string, string>; version: string } = JSON.parse(
    read('node_modules/vite-plus/package.json'),
  )
  const workspace = read('pnpm-workspace.yaml')
  const at = 'pnpm-workspace.yaml'
  compare(at, 'vite-plus', catalogVersion(workspace, 'vite-plus'), vitePlus.version)
  compare(at, 'алиас vite', catalogVersion(workspace, 'vite'), vitePlus.dependencies.vite)
  for (const name of ['@vitest/browser-playwright', '@vitest/coverage-v8', 'vitest']) {
    compare(at, name, catalogVersion(workspace, name), vitePlus.dependencies.vitest)
  }
}

// Истории-тесты (.claude/rules/storybook.md, «Истории»): play-функция — только в истории <Story>Test сразу после
// образца (варианты <Story><Вариант>Test с комментарием — подряд за ней), которая повторяет образец (...<Story>), без
// JSDoc и с тегами, скрывающими её от читателей; у истории для читателей play-функции нет, а JSDoc есть, если она не
// исключена из манифеста.
const TEST_TAGS = "  tags: ['!autodocs', '!dev', '!manifest'],"
interface Story {
  body: string[]
  comment: 'jsdoc' | 'line' | undefined
  line: number
  name: string
}
const storiesOf = (file: string): Story[] => {
  const source = lines(file)
  const stories: Story[] = []

  for (const [index, line] of source.entries()) {
    const name = /^export const (\w+): Story = \{/.exec(line)?.[1]
    const last = stories.at(-1)
    if (name !== undefined) {
      const before = source[index - 1] ?? ''
      const comment = before === ' */' ? 'jsdoc' : before.startsWith('//') ? 'line' : undefined
      stories.push({ body: [], comment, line: index + 1, name })
    } else if (/^export (?!default )/.test(line)) {
      // Историю в другой форме (satisfies, без типа) остальные проверки не увидели бы.
      report('stories', `${file}:${String(index + 1)}`, 'история объявляется в форме export const <Имя>: Story = {')
    } else if (last !== undefined && !line.startsWith('export ')) {
      last.body.push(line)
    }
  }

  return stories
}
const checkTestStory = (at: string, story: Story, base: Story | undefined, previous: Story | undefined): void => {
  const variant = previous !== undefined && previous.name !== base?.name
  if (base === undefined || !story.name.startsWith(base.name)) {
    report('stories', at, `${story.name} идёт не сразу после своего образца`)
  } else if (variant && (story.comment !== 'line' || !previous.name.startsWith(base.name))) {
    report('stories', at, `${story.name}: вариант образца без комментария о причине или не подряд за тестом образца`)
  }
  if (base !== undefined && !story.body.includes(`  ...${base.name},`)) {
    report('stories', at, `${story.name} не повторяет образец (...${base?.name ?? '<Story>'})`)
  }
  if (!story.body.some((line) => line.startsWith('  play: '))) {
    report('stories', at, `у ${story.name} нет play-функции`)
  }
  if (story.comment === 'jsdoc' || !story.body.includes(TEST_TAGS)) {
    report('stories', at, `${story.name}: JSDoc у истории-теста или теги не ['!autodocs', '!dev', '!manifest']`)
  }
}
const checkStories = (): void => {
  for (const file of files.filter((name) => name.endsWith('.stories.tsx'))) {
    let base: Story | undefined
    let previous: Story | undefined
    for (const story of storiesOf(file)) {
      const at = `${file}:${String(story.line)}`
      if (story.name.endsWith('Test')) {
        checkTestStory(at, story, base, previous)
      } else {
        base = story
        if (story.body.some((line) => line.startsWith('  play: '))) {
          report('stories', at, `play-функция в истории для читателей ${story.name}`)
        }
        if (story.comment !== 'jsdoc' && !story.body.some((line) => line.includes("'!manifest'"))) {
          report('stories', at, `у истории ${story.name} нет JSDoc`)
        }
      }
      previous = story
    }
  }
}

// Неразрывный пробел ставится у чисел (.claude/rules/storybook.md); между буквами он склеивает слова, и перенос посреди
// слова рвёт фразу. Намеренный случай — предлог в подсказке Tooltip.
const NBSP = String.fromCodePoint(0xa0)
const NBSP_ALLOWED: Record<string, string> = { 'src/atoms/Tooltip/Tooltip.stories.tsx': `в${NBSP}месяц` }
const checkNbsp = (): void => {
  for (const file of files.filter((name) => /\.(css|html|json|md|mdx|ts|tsx|ya?ml)$/.test(name))) {
    for (const [index, line] of lines(file).entries()) {
      const allowed = NBSP_ALLOWED[file]
      const rest = allowed === undefined ? line : line.replaceAll(allowed, '')
      if (new RegExp(`\\p{L}${NBSP}\\p{L}`, 'u').test(rest)) {
        report('nbsp', `${file}:${String(index + 1)}`, 'неразрывный пробел между буквами')
      }
    }
  }
}

// Перенос комментариев по 120 символов. Oxfmt комментарии не переносит, поэтому перенос жадный: строка комментария
// заполняется словами, пока следующее не выйдет за предел (абзац — до пустой строки комментария, пункта списка с
// висячим отступом, тега или блока кода). Строки длиннее предела, которые перенос не исправит (одно слово, директива,
// однострочный JSDoc), — находка и с --fix. Файлы: .css, .js, .json (JSONC: .vscode и tsconfig), .mdx, .ts, .tsx и
// файлы с комментариями через #: YAML, хуки .vite-hooks/ и служебные файлы EditorConfig и git; .md не переносятся
// (абзац — одна строка), .html — тоже: в нём комментарии <!-- -->.
const hashFile = /\.editorconfig$|\.gitattributes$|\.gitignore$|^\.vite-hooks\/[^/.]+$|\.ya?ml$/
// Теги JSDoc, с которых начинается свой абзац; другое слово с @ в начале строки — продолжение текста.
const TAGS = /^@(default|deprecated|example|param|remarks|returns|see|summary)\b/

// Строка комментария: вид, начало (отступ и знак комментария с пробелом), текст и конец. Виды: строка // и строка
// внутри JSDoc, однострочные /* */ и {/* */}, которыми пишутся многострочные комментарии CSS и JSX, # и однострочный
// JSDoc: его не переносят (из него получился бы многострочный), а только проверяют длину.
const parseComment = (file: string, line: string, inDoc: boolean): Comment | undefined => {
  if (hashFile.test(file)) {
    const [, head, text = ''] = /^(\s*#) ?(.*)$/.exec(line) ?? []
    return head === undefined ? undefined : { head: `${head} `, kind: 'hash', tail: '', text }
  }
  if (inDoc) {
    const [, head, text = ''] = /^(\s*\*)(?: (.*))?$/.exec(line) ?? []
    return head === undefined || /^\s*\*\//.test(line) ? undefined : { head: `${head} `, kind: 'doc', tail: '', text }
  }
  const [, slashes, text = ''] = /^(\s*\/\/) ?(.*)$/.exec(line) ?? []
  if (slashes !== undefined) {
    return { head: `${slashes} `, kind: 'line', tail: '', text }
  }
  if (/^\s*\/\*\* .* \*\/$/.test(line)) {
    return { head: '', kind: 'jsdoc', tail: '', text: line }
  }
  const [, jsxHead, jsxText = ''] = /^(\s*\{\/\* )(.*) \*\/\}$/.exec(line) ?? []
  if (jsxHead !== undefined && !jsxText.includes('*/')) {
    return { head: jsxHead, kind: 'jsx', tail: ' */}', text: jsxText }
  }
  const [, blockHead, blockText = ''] = /^(\s*\/\* )(.*) \*\/$/.exec(line) ?? []
  if (blockHead !== undefined && !blockText.includes('*/')) {
    return { head: blockHead, kind: 'block', tail: ' */', text: blockText }
  }
  return undefined
}

// Слова по обычному пробелу; код в обратных кавычках с пробелами внутри не разрывается. Неразрывный пробел — часть
// слова.
const tokenize = (text: string): string[] => {
  const tokens: string[] = []
  let current = ''
  let code = false

  for (const char of text) {
    if (char === '`') {
      code = !code
    }
    if (char === ' ' && !code) {
      tokens.push(current)
      current = ''
    } else {
      current += char
    }
  }

  tokens.push(current)
  return tokens.filter((token) => token !== '')
}

// Строки, которые не переносятся и не принимают слов: пустая (граница абзаца), директивы линтера и TypeScript,
// одиночная ссылка, shebang, директива /// (третья косая черта попадает в текст), маркеры блока, который ведёт pnpm в
// .gitignore скиллов, текст с отступом (код или продолжение не пункта списка).
const isFixed = (text: string): boolean =>
  text === '' ||
  /^\s/.test(text) ||
  /^(!|\/|@ts-|@vitest-|eslint-|https?:\/\/\S+$|oxlint-|pnpm( end)?$|prettier-)/.test(text)
const startsBlock = (text: string, kind: Comment['kind']): boolean =>
  /^(- |\d+\. |```)/.test(text) || (kind === 'doc' && TAGS.test(text))

// Жадный перенос. Слово, с которого строка читалась бы как пункт списка или тег, не начинает строку: его переносит
// вместе с предыдущим словом.
const wrap = (comment: Comment, hang: string, tokens: string[]): string[] => {
  const result: string[] = []
  let words: string[] = []
  const join = (list: string[]): string => (result.length > 0 ? comment.head + hang : comment.head) + list.join(' ')

  for (const token of tokens) {
    if (words.length === 0 || length(join([...words, token])) + length(comment.tail) <= MAX) {
      words.push(token)
    } else if (words.length > 1 && startsBlock(`${token} `, comment.kind)) {
      const last = words.pop() ?? ''
      result.push(join(words) + comment.tail)
      words = [last, token]
    } else {
      result.push(join(words) + comment.tail)
      words = [token]
    }
  }

  result.push(join(words) + comment.tail)
  return result
}

// Абзац с первой строки: пункт списка с висячим отступом продолжений или текст до пустой строки, пункта, тега или блока
// кода. Возвращает индекс строки после абзаца и его текст.
const paragraph = (
  file: string,
  source: string[],
  start: number,
  inDoc: boolean,
  comment: Comment,
): [number, string] => {
  const marker = /^(- |\d+\. )/.exec(comment.text)?.[1]
  const hang = ' '.repeat(marker?.length ?? 0)
  const texts = [comment.text]
  let next = start + 1

  for (; next < source.length; next++) {
    const following = parseComment(file, source[next] ?? '', inDoc)
    if (following === undefined || following.kind !== comment.kind || following.head !== comment.head) {
      break
    }
    const rest = following.text.slice(hang.length)
    const ends =
      marker === undefined
        ? isFixed(following.text) || startsBlock(following.text, comment.kind)
        : !following.text.startsWith(hang) || rest === '' || /^\s/.test(rest)
    if (ends) {
      break
    }
    texts.push(marker === undefined ? following.text : rest)
  }

  return [next, texts.join(' ')]
}

const wrapFile = (file: string): void => {
  const source = read(file).split('\n')
  const result: string[] = []
  let inDoc = false
  let fence = false
  let index = 0

  while (index < source.length) {
    const line = source[index] ?? ''
    // Позиция находки — в файле, который увидит читатель: с --fix — уже перенесённом.
    const at = `${file}:${String((fix ? result.length : index) + 1)}`
    const opensDoc = /^\s*\/\*\*\s*$/.test(line)
    const closesDoc: boolean = inDoc && line.trimEnd().endsWith('*/')
    if (closesDoc && line.trim() !== '*/') {
      report('comments', at, 'JSDoc закрывается на строке с текстом: */ ставится на своей строке')
    }
    inDoc = opensDoc || (inDoc && !closesDoc)
    const comment = opensDoc ? undefined : parseComment(file, line, inDoc)
    fence = comment?.text.startsWith('```') === true ? !fence : fence
    if (
      comment === undefined ||
      fence ||
      comment.text.startsWith('```') ||
      comment.kind === 'jsdoc' ||
      isFixed(comment.text)
    ) {
      // Комментарий после кода не переносится, у него проверяется только длина строки.
      const trailing = hashFile.test(file) ? /\S\s+# / : /\S\s+\/[*/] /
      if (length(line) > MAX && (comment !== undefined || trailing.test(line))) {
        report('comments', at, `строка длиннее ${String(MAX)} символов`)
      }
      // Текст такого комментария parseComment не разбирает, и его перенос остался бы непроверенным.
      if (!hashFile.test(file) && !opensDoc && /^\s*\{?\/\*/.test(line) && !line.includes('*/')) {
        const rule = line.includes('/**') ? 'текст JSDoc начинается со своей строки' : 'знаки ставятся в каждой строке'
        report('comments', at, `комментарий /* */ на несколько строк: ${rule}`)
      }
      result.push(line)
      index++
      continue
    }
    const [next, text] = paragraph(file, source, index, inDoc, comment)
    const hang = ' '.repeat(/^(- |\d+\. )/.exec(comment.text)?.[1]?.length ?? 0)
    const wrapped = wrap(comment, hang, tokenize(text))
    if (!fix && wrapped.join('\n') !== source.slice(index, next).join('\n')) {
      report('comments', at, 'абзац перенесён не по 120 символов (исправление — pnpm run check:fix)')
    }
    // Длиннее предела после переноса остаётся строка, которую он не сокращает: длинное слово или код в обратных
    // кавычках.
    if (wrapped.some((wrappedLine) => length(wrappedLine) > MAX)) {
      report('comments', at, `в абзаце строка длиннее ${String(MAX)} символов`)
    }
    result.push(...wrapped)
    index = next
  }

  if (fix && result.join('\n') !== source.join('\n')) {
    writeFileSync(file, result.join('\n'))
  }
}
const checkComments = (): void => {
  for (const file of files) {
    if ((/\.(css|js|json|mdx|ts|tsx)$/.test(file) || hashFile.test(file)) && !file.endsWith('pnpm-lock.yaml')) {
      wrapFile(file)
    }
  }
}

checkInstructionSize()
checkDocLinks()
checkRulePaths()
checkPinnedActions()
checkVersions()
checkStories()
checkNbsp()
checkComments()

console.log(findings.length > 0 ? findings.join('\n') : 'Соглашения соблюдены')
if (findings.length > 0) {
  process.exitCode = 1
}
