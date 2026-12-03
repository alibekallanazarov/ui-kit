import { useEffect, useLayoutEffect, useState, type PropsWithChildren, type ReactElement } from 'react'

import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import type { Globals } from 'storybook/internal/types'

import { dark, light } from './theme.ts'

// Выбрана ли тёмная тема в глобальном параметре theme аддона @storybook/addon-themes.
const isDarkTheme = (globals: Globals | undefined): boolean => globals?.theme === 'dark'

// Контейнер страниц документации. Без него блоки документации (текст, таблица пропсов) оставались бы светлыми на тёмном
// фоне. Контейнер ставит класс dark на <html> и выбирает тему блоков документации. Тему он берёт из канала Storybook
// (хранилище globals в контексте документации защищено): при открытии страницы — из последнего события globalsUpdated
// или начального setGlobals, затем из каждого globalsUpdated. После запуска превью setGlobals повторяется только при
// перезагрузке его конфигурации, с теми же globals, поэтому подписка на него не нужна. Так же переключаются и страницы
// MDX. Фон страницы прозрачный: сквозь него виден фон body из темы библиотеки (.storybook/preview.css).
export function ThemedDocsContainer({ children, context }: PropsWithChildren<DocsContainerProps>): ReactElement {
  const [isDark, setIsDark] = useState(() => {
    const [event] = context.channel.last(GLOBALS_UPDATED) ?? context.channel.last(SET_GLOBALS) ?? []
    return isDarkTheme(event?.globals)
  })

  useEffect(() => {
    const update = ({ globals }: { globals: Globals }): void => setIsDark(isDarkTheme(globals))
    context.channel.on(GLOBALS_UPDATED, update)

    return (): void => context.channel.off(GLOBALS_UPDATED, update)
  }, [context.channel])

  // До отрисовки: иначе страница в тёмной теме на кадр показывалась бы светлой.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  return (
    <DocsContainer context={context} theme={{ ...(isDark ? dark : light), appContentBg: 'transparent' }}>
      {children}
    </DocsContainer>
  )
}
