import type { RadioGroupOrientation } from './RadioGroup.types.ts'

// Раскладка радиокнопок из макета, как у CheckboxGroup: в столбец с промежутком 12px или в строку с промежутком 16px,
// где радиокнопки делят ширину поровну. min-w-0 позволяет радиокнопке в строке сузиться меньше своей подписи, и длинная
// подпись переносится.
export const orientations: Record<RadioGroupOrientation, string> = {
  horizontal: 'tw:flex tw:gap-4 tw:*:min-w-0 tw:*:flex-1',
  vertical: 'tw:flex tw:flex-col tw:gap-3',
}

// Классы текста группы: подписи, описания и ошибки. Радиокнопки заблокированной группы полупрозрачны сами (has-disabled
// у Radio срабатывает от disabled у fieldset), поэтому непрозрачность задана тексту группы отдельно, а не fieldset:
// иначе радиокнопки были бы прозрачнее текста (25%). Вид задаёт состояние fieldset (:disabled), а не проп: fieldset
// заблокирован и внутри заблокированного fieldset потребителя.
export const textClassName = 'tw:wrap-break-word tw:group-disabled/radio-group:opacity-50'
