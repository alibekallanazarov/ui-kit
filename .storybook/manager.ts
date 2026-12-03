// Шрифт Inter для интерфейса Storybook (боковая панель, панели аддонов): он загружается отдельно от превью.
import '@fontsource-variable/inter/wght.css'
import { addons } from 'storybook/manager-api'

import { manager } from './theme.ts'

addons.setConfig({
  theme: manager,
})
