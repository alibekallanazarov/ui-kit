import { createContext } from 'react'

import type { CardLayout } from './Card.types.ts'

// Раскладка карточки: Card задаёт её, части читают её из контекста и подстраивают свой вид (CardImage, CardHeader,
// CardFooter). Так раскладку выбирают одним пропом, а не классами у каждой части.
export const CardLayoutContext = createContext<CardLayout>('basic')
