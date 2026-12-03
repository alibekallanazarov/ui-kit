import { createContext } from 'react'

import type { TabsContextValue } from './Tabs.types.ts'

// Вид вкладок для частей: TabList, Tab и TabSeparator берут его у корня Tabs. Значение по умолчанию — значения пропсов
// Tabs по умолчанию.
export const TabsContext = createContext<TabsContextValue>({
  align: 'center',
  fullWidth: false,
  orientation: 'horizontal',
  stacked: false,
  variant: 'primary',
})
