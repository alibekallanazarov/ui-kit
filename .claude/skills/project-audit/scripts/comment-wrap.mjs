// Перенос комментариев по 120 символов (experiments.md). Oxfmt комментарии не переносит, поэтому перенос жадный и
// проверяется этим скриптом: строка комментария заполняется словами, пока следующее не выйдет за 120 символов. Запуск
// из корня проекта: node .claude/skills/project-audit/scripts/comment-wrap.mjs [--write]. Без --write скрипт печатает
// абзацы, которые перенёс бы иначе, и строки комментариев длиннее 120 символов, которые перенос не исправит (одно
// слово, директива, однострочный JSDoc), и при любой находке завершается с кодом 1; с --write переносит абзацы на месте
// и завершается с кодом 1, только если остались длинные строки. Файлы — из git ls-files: .css, .js, .json (JSONC:
// .vscode и tsconfig), .mdx, .mjs, .ts, .tsx и файлы с комментариями через #: YAML, хуки .vite-hooks/ и служебные файлы
// EditorConfig и git; .md не переносятся (абзац — одна строка), pnpm-lock.yaml генерирует pnpm.
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const MAX = 120
const write = process.argv.includes('--write')
const hashFile = /\.(ya?ml)$|\.editorconfig$|\.gitattributes$|\.gitignore$|^\.vite-hooks\/[^/.]+$/
// -z: пути без кавычек и экранирования не-ASCII (core.quotePath). Файл, удалённый, но ещё не убранный из индекса, git
// перечисляет, поэтому отсутствующие на диске пропускаются.
const files = execSync('git ls-files -z --cached --others --exclude-standard', { encoding: 'utf8' })
  .split('\0')
  .filter((file) => existsSync(file))
  .filter((file) => /\.(css|js|json|mdx|mjs|ts|tsx)$/.test(file) || hashFile.test(file))
  .filter((file) => !file.endsWith('pnpm-lock.yaml'))

// Теги JSDoc, с которых начинается свой абзац; другое слово с @ в начале строки — продолжение текста.
const tags = /^@(default|deprecated|example|param|remarks|returns|see|summary)\b/

// Длина в символах, а не в единицах UTF-16.
const length = (text) => [...text].length

// Строка комментария: вид, начало (отступ и знак комментария с пробелом), текст и конец. Виды: строка // и строка
// внутри JSDoc, однострочные /* */ и {/* */}, которыми пишутся многострочные комментарии CSS и JSX, # в YAML и
// однострочный JSDoc: его не переносят (из него получился бы многострочный), а только проверяют длину.
const parse = (file, line, inDoc) => {
  let match
  if (hashFile.test(file)) {
    match = line.match(/^(\s*#) ?(.*)$/)
    return match ? { head: `${match[1]} `, kind: 'hash', tail: '', text: match[2] } : null
  }
  if (inDoc) {
    match = line.match(/^(\s*\*)(?: (.*))?$/)
    return match && !/^\s*\*\//.test(line)
      ? { head: `${match[1]} `, kind: 'doc', tail: '', text: match[2] ?? '' }
      : null
  }
  match = line.match(/^(\s*\/\/) ?(.*)$/)
  if (match) {
    return { head: `${match[1]} `, kind: 'line', tail: '', text: match[2] }
  }
  if (/^\s*\/\*\* .* \*\/$/.test(line)) {
    return { head: '', kind: 'jsdoc', tail: '', text: line }
  }
  match = line.match(/^(\s*\{\/\* )(.*) \*\/\}$/)
  if (match && !match[2].includes('*/')) {
    return { head: match[1], kind: 'jsx', tail: ' */}', text: match[2] }
  }
  match = line.match(/^(\s*\/\* )(.*) \*\/$/)
  if (match && !match[2].includes('*/')) {
    return { head: match[1], kind: 'block', tail: ' */', text: match[2] }
  }
  return null
}

// Слова по обычному пробелу; код в обратных кавычках с пробелами внутри не разрывается. Неразрывный пробел — часть
// слова.
const tokenize = (text) => {
  const tokens = []
  let current = ''
  let code = false
  for (const char of text) {
    if (char === '`') {
      code = !code
    }
    if (char === ' ' && !code) {
      if (current) {
        tokens.push(current)
      }
      current = ''
    } else {
      current += char
    }
  }
  if (current) {
    tokens.push(current)
  }
  return tokens
}

// Строки, которые не переносятся и не принимают слов: пустая (граница абзаца), директивы линтера и TypeScript,
// одиночная ссылка, shebang, текст с отступом (код или продолжение не пункта списка).
const fixed = (text) =>
  text === '' || /^\s/.test(text) || /^(!|@ts-|eslint-|https?:\/\/\S+$|oxlint-|prettier-)/.test(text)
const startsBlock = (text, kind) => /^(- |\d+\. |```)/.test(text) || (kind === 'doc' && tags.test(text))

// Жадный перенос. Слово, с которого строка читалась бы как пункт списка или тег, не начинает строку: его переносит
// вместе с предыдущим словом.
const wrap = (head, hang, tail, tokens, kind) => {
  const lines = []
  let words = []
  const line = (list) => (lines.length ? head + hang : head) + list.join(' ')
  for (const token of tokens) {
    if (!words.length || length(line([...words, token])) + length(tail) <= MAX) {
      words.push(token)
    } else if (words.length > 1 && startsBlock(`${token} `, kind)) {
      const last = words.pop()
      lines.push(line(words) + tail)
      words = [last, token]
    } else {
      lines.push(line(words) + tail)
      words = [token]
    }
  }
  lines.push(line(words) + tail)
  return lines
}

const findings = []
let long = false
for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const lines = source.split('\n')
  const result = []
  let inDoc = false
  let fence = false
  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    // Позиция находки — в файле, который увидит читатель: с --write — уже перенесённом.
    const at = `${file}:${(write ? result.length : index) + 1}`
    const opensDoc = /^\s*\/\*\*\s*$/.test(line)
    if (!inDoc && opensDoc) {
      inDoc = true
    } else if (inDoc && /^\s*\*\/\s*$/.test(line)) {
      inDoc = false
    }
    const comment = opensDoc ? null : parse(file, line, inDoc)
    if (comment && comment.text.startsWith('```')) {
      fence = !fence
    }
    if (!comment || fence || comment.text.startsWith('```') || comment.kind === 'jsdoc' || fixed(comment.text)) {
      if (comment && length(line) > MAX) {
        findings.push(`${at}: строка длиннее ${MAX} символов`)
        long = true
      }
      result.push(line)
      index++
      continue
    }
    // Абзац: пункт списка с висячим отступом продолжений или текст до пустой строки, пункта, тега или блока кода.
    const marker = comment.text.match(/^(- |\d+\. )/)
    const hang = marker ? ' '.repeat(marker[1].length) : ''
    const texts = [comment.text]
    let next = index + 1
    while (next < lines.length) {
      const following = parse(file, lines[next], inDoc)
      if (!following || following.kind !== comment.kind || following.head !== comment.head) {
        break
      }
      const rest = following.text.slice(hang.length)
      if (
        marker
          ? !following.text.startsWith(hang) || rest === '' || /^\s/.test(rest)
          : fixed(following.text) || startsBlock(following.text, comment.kind)
      ) {
        break
      }
      texts.push(marker ? rest : following.text)
      next++
    }
    const wrapped = wrap(comment.head, hang, comment.tail, tokenize(texts.join(' ')), comment.kind)
    if (wrapped.join('\n') !== lines.slice(index, next).join('\n')) {
      findings.push(`${at}: перенос абзаца`)
    }
    // Длиннее предела после переноса остаётся строка, которую он не сокращает: длинное слово или код в обратных
    // кавычках.
    if (wrapped.some((text) => length(text) > MAX)) {
      findings.push(`${at}: в абзаце строка длиннее ${MAX} символов`)
      long = true
    }
    result.push(...wrapped)
    index = next
  }
  if (write && result.join('\n') !== source) {
    writeFileSync(file, result.join('\n'))
  }
}

console.log(findings.length ? findings.join('\n') : 'Комментарии перенесены по 120 символов')
if (long || (findings.length && !write)) {
  process.exitCode = 1
}
