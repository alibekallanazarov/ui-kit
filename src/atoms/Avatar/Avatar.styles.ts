import type { AvatarColor, AvatarVariant } from './Avatar.types.ts'

// Цвета из макета (варианты icon и letter — default, iconSoft и letterSoft — soft): вариант и цвет зависят друг от
// друга, поэтому карта двухуровневая — вариант → цвет → классы. default — подложка default и soft-foreground цвета (у
// default — default-foreground), soft — soft-подложка цвета и его soft-foreground. В макете soft-подложка лежит на
// белой заливке; здесь заливки нет, и подложка остаётся полупрозрачной, как у Chip.
export const variants: Record<AvatarVariant, Record<AvatarColor, string>> = {
  default: {
    accent: 'tw:bg-default tw:text-accent-soft-foreground',
    danger: 'tw:bg-default tw:text-danger-soft-foreground',
    default: 'tw:bg-default tw:text-default-foreground',
    success: 'tw:bg-default tw:text-success-soft-foreground',
    warning: 'tw:bg-default tw:text-warning-soft-foreground',
  },
  soft: {
    accent: 'tw:bg-accent-soft tw:text-accent-soft-foreground',
    danger: 'tw:bg-danger-soft tw:text-danger-soft-foreground',
    default: 'tw:bg-default-soft tw:text-default-soft-foreground',
    success: 'tw:bg-success-soft tw:text-success-soft-foreground',
    warning: 'tw:bg-warning-soft tw:text-warning-soft-foreground',
  },
}
