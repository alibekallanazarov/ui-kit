import { createContext } from 'react'

import type { RadioGroupContextValue } from './Radio.types.ts'

// Состояние группы радиокнопок (ошибка со ссылкой на её сообщение, обязательность), которое RadioGroup передаёт каждому
// Radio внутри. Контекст объявлен в молекуле, а заполняет его организм: слой импортирует только из слоёв ниже себя.
export const RadioGroupContext = createContext<RadioGroupContextValue>({ invalid: false, required: false })
