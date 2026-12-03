import { createContext } from 'react'

import type { ButtonGroupContextValue } from './Button.types.ts'

// Группа кнопок: ButtonGroup задаёт ориентацию и размер, и каждая Button внутри берёт размер группы, если свой не
// задан, и убирает скругления на стыках с соседями. null — кнопка не в группе. Контекст объявлен в атоме, а заполняет
// его молекула: слой импортирует только из слоёв ниже себя.
export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)
