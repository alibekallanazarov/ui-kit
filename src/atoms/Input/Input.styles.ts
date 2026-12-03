import type { InputVariant } from './Input.types.ts'

// Цвета вариантов из макета, с наведением и фокусом. У primary — тень shadow-field с её фоновым размытием (стиль
// эффекта blur); в фокусе тень убирается, остаётся только кольцо, как в макете. У secondary фон в фокусе не меняется.
export const variants: Record<InputVariant, string> = {
  primary:
    'tw:bg-field-background tw:shadow-field tw:backdrop-blur-blur tw:hover:border-field-border-hover tw:hover:bg-field-background-hover tw:focus-visible:bg-field-background-focus tw:focus-visible:shadow-none',
  secondary: 'tw:bg-default tw:hover:bg-default-hover',
}
