import { createContext } from 'react'

import type { TableContextValue } from './Table.types.ts'

// Вид и ширина колонок таблицы: Table задаёт их, части читают их из контекста и подстраивают свой стиль (TableContent,
// TableColumn, TableBody, TableCell, TableEmpty). Так вид выбирают одним пропом, а не классами частей.
export const TableContext = createContext<TableContextValue>({ layout: 'leading', variant: 'primary' })
