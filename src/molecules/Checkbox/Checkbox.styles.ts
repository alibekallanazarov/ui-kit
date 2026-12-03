import type { CheckboxVariant } from './Checkbox.types.ts'

// Цвета неотмеченного флажка из макета, с наведением. У primary — тень shadow-field с её фоновым размытием (стиль
// эффекта blur); в фокусе тень убирается, остаётся только кольцо, как в макете. У secondary тени нет. Отмеченный флажок
// в обоих вариантах одинаковый (заливка accent), он задан в общих классах. Состояния квадрат берёт у input через
// варианты peer-*.
export const variants: Record<CheckboxVariant, string> = {
  primary:
    'tw:bg-field-background tw:shadow-field tw:backdrop-blur-blur tw:peer-hover:bg-field-background-hover tw:peer-focus-visible:shadow-none',
  secondary: 'tw:bg-default tw:peer-hover:bg-default-hover',
}

// Общее для обеих иконок: размер 12px (отступ 2px от края квадрата, как в макете), цвет accent-foreground, у ошибочного
// флажка — danger-foreground (на заливке danger). Невидимы, пока флажок не отмечен: в макете иконка неотмеченного
// флажка прозрачна, появление — сменой непрозрачности. relative нужен, чтобы иконка была поверх квадрата: у квадрата
// primary backdrop-filter, такой элемент рисуется над соседями без позиционирования, а позиционированная иконка — после
// него, по порядку в DOM. forced-color-adjust-auto — для режима принудительных цветов (контрастные темы Windows):
// заливку квадрата браузер там заменяет фоном Canvas, а у svg по умолчанию preserve-parent-color, и светлая иконка
// осталась бы на светлом фоне невидимой; с auto браузер красит её системным цветом текста.
export const iconClassName =
  'tw:relative tw:size-3 tw:text-accent-foreground tw:opacity-0 tw:transition-opacity tw:forced-color-adjust-auto tw:peer-aria-invalid:text-danger-foreground tw:motion-reduce:transition-none'
