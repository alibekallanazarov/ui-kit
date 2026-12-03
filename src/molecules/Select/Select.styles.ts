import type { SelectVariant } from './Select.types.ts'

// Цвета вариантов поля — как у Input: у primary тень shadow-field с её фоновым размытием, в фокусе тень убирается и
// остаётся только кольцо; у secondary — заливка default. Фокус — по data-focus-visible React Aria: кнопка поля получает
// фокус и программно (щелчок по подписи, возврат фокуса после закрытия списка), а :focus-visible браузер для
// программного фокуса ставит не всегда.
export const triggerVariants: Record<SelectVariant, string> = {
  primary:
    'tw:bg-field-background tw:shadow-field tw:backdrop-blur-blur tw:hover:border-field-border-hover tw:hover:bg-field-background-hover tw:data-focus-visible:bg-field-background-focus tw:data-focus-visible:shadow-none',
  secondary: 'tw:bg-default tw:hover:bg-default-hover',
}
