import { createContext } from 'react'

import type { InputProps } from './Input.types.ts'

// Поле TextField: атрибуты, которые TextField передал бы своему Input, — связи с подписью, подсказкой и ошибкой
// (aria-describedby, aria-invalid), disabled, id, ref, required, variant и остальные атрибуты поля (name, onChange,
// placeholder, value). Их читает InputGroup внутри TextField: группа берёт вариант, а InputGroupInput — остальное,
// поэтому подпись, подсказка и ошибка связываются с полем группы так же, как с Input. null — поле не в TextField.
// Контекст объявлен в атоме, а заполняет и читает его слой выше: молекула не импортирует другую молекулу.
export const TextFieldContext = createContext<InputProps | null>(null)
