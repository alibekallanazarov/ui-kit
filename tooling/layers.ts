// Слои atomic design снизу вверх: слой импортирует только из слоёв, стоящих в этом списке раньше него. Из списка
// выводятся группы порядка импортов (fmt.ts) и правило слоёв линтера (import-boundaries.ts). as const: имя слоя —
// литеральный тип, и опечатка в нём ловится при проверке типов.
export const layers = ['atoms', 'molecules', 'organisms', 'templates', 'pages'] as const

// Имя слоя atomic design.
export type Layer = (typeof layers)[number]
