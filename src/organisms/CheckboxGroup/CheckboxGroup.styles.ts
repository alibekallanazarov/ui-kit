import type { CheckboxGroupOrientation } from './CheckboxGroup.types.ts'

// Раскладка флажков из макета: в столбец с промежутком 12px или в строку с промежутком 16px, где флажки делят ширину
// поровну. min-w-0 позволяет флажку в строке сузиться меньше своей подписи, и длинная подпись переносится.
export const orientations: Record<CheckboxGroupOrientation, string> = {
  horizontal: 'tw:flex tw:gap-4 tw:*:min-w-0 tw:*:flex-1',
  vertical: 'tw:flex tw:flex-col tw:gap-3',
}

// Классы текста группы: подписи, описания и ошибки. Флажки заблокированной группы полупрозрачны сами (has-disabled у
// Checkbox срабатывает от disabled у fieldset), поэтому непрозрачность задана тексту группы отдельно, а не fieldset:
// иначе флажки были бы прозрачнее текста (25%). Вид задаёт состояние fieldset (:disabled), а не проп: fieldset
// заблокирован и внутри заблокированного fieldset потребителя.
export const textClassName = 'tw:wrap-break-word tw:group-disabled/checkbox-group:opacity-50'
