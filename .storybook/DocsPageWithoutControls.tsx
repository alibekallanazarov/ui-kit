import type { ReactElement } from 'react'

import { Description, Primary, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks'

// Шаблон страниц autodocs (рецепт «Write a custom template» из документации Storybook): шаблон по умолчанию DocsPage из
// @storybook/addon-docs без блока Controls, то есть без таблицы пропсов. Остальное повторяет DocsPage: описание
// компонента; если в файле одна история — её описание и без блока Stories, иначе — блок Stories с остальными историями.
export function DocsPageWithoutControls(): ReactElement {
  const { csfFile } = useOf('meta', ['meta'])
  const isSingleStory = Object.keys(csfFile.stories).length === 1

  return (
    <>
      <Title />
      <Subtitle />
      <Description of="meta" />
      {isSingleStory ? <Description of="story" /> : null}
      <Primary />
      {isSingleStory ? null : <Stories />}
    </>
  )
}
