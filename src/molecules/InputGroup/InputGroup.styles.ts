import type { InputGroupAffixColor, InputGroupVariant } from './InputGroup.types.ts'

// Общее для префикса и суффикса, по Input Affix макета: высота группы, промежуток 6px, текст Text field sm (14px/20px),
// иконка 16px. Отступ 12px у аффикса только со стороны края группы, а со стороны поля — лишь в группе separated, где
// между ними линия (см. InputGroupPrefix).
export const affixClassName =
  'tw:flex tw:h-full tw:shrink-0 tw:items-center tw:gap-1.5 tw:text-sm/5 tw:[&>svg]:size-4 tw:[&>svg]:shrink-0'

// Цвет аффикса (Color макета): active — цвет текста поля, mute — цвет плейсхолдера.
export const affixColors: Record<InputGroupAffixColor, string> = {
  active: 'tw:text-field-foreground',
  mute: 'tw:text-field-placeholder',
}

// Линия на стыке аффикса с полем в группе separated (Divider макета): цвет плейсхолдера с непрозрачностью 15%.
export const affixDividerColor = 'tw:border-field-placeholder/15'

// Цвета вариантов — как у Input: у primary тень shadow-field с фоновым размытием (стиль эффекта blur), в фокусе тень
// убирается и остаётся кольцо; у secondary фон в фокусе не меняется. Наведение задано без :has, а фокус — с ним: у :has
// выше специфичность, поэтому фон фокуса и красная рамка ошибки не сменяются при наведении.
export const variants: Record<InputGroupVariant, string> = {
  primary:
    'tw:bg-field-background tw:shadow-field tw:backdrop-blur-blur tw:hover:border-field-border-hover tw:hover:bg-field-background-hover tw:has-[input:focus-visible]:bg-field-background-focus tw:has-[input:focus-visible]:shadow-none',
  secondary: 'tw:bg-default tw:hover:bg-default-hover',
}
