import { createContext } from 'react'

// Отделены ли префикс и суффикс от поля (separated у InputGroup): InputGroupPrefix и InputGroupSuffix читают его и
// рисуют линию на стыке с полем. Так вид задают одним пропом группы, а не у каждой части.
export const InputGroupSeparatedContext = createContext(false)
