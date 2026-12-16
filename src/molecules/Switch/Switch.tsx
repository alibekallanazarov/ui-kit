import { useId, type ReactElement } from 'react'

import { cn } from 'cn'

import { Label } from '~/atoms/Label/index.ts'

import { cells, inputs, labels, thumbs, tracks } from './Switch.styles.ts'
import type { SwitchProps } from './Switch.types.ts'

/**
 * Переключатель: включает или выключает настройку сразу, без отправки формы и подтверждения, — уведомления о списаниях,
 * оплату по QR-коду, вход по отпечатку пальца. Рисует нативный `input type="checkbox"` с ролью `switch` и подписью,
 * связанной через `htmlFor`; переключается щелчком по нему или по подписи и клавишей Space, `disabled` делает его
 * полупрозрачным целиком. Принимает `className` (объединяется со стилем корневого элемента `div` через `cn`), а `ref` и
 * остальные атрибуты передаёт элементу `input`, кроме `readOnly`, `required`, `role` и `type`: `checked`,
 * `defaultChecked`, `name`, `onChange`, `value`.
 *
 * - Подпись называет то, что включается: «Уведомления о списаниях», а не «Включить или выключить уведомления».
 * - Используйте для действия, которое легко отменить: состояние меняется сразу.
 *
 * Для настройки, которая применяется только после отправки формы, и для согласия с условиями используйте `Checkbox`,
 * для строки настроек с описанием, где переключатель справа от текста, — `SwitchField`.
 *
 * @summary Переключатель настройки с подписью трёх размеров и иконкой в бегунке
 */
export function Switch({ children, className, id, label, ref, size = 'md', ...props }: SwitchProps): ReactElement {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    // Промежуток 16px между переключателем и подписью — как в макете. Заблокированный переключатель макет делает
    // полупрозрачным целиком, вместе с подписью, поэтому непрозрачность задана корневому элементу. Наведение на подпись
    // даёт полю :hover, поэтому заблокированный переключатель пропускает наведение и щелчок целиком, вместе с подписью:
    // иначе дорожка меняла бы цвет. Вариант has-disabled срабатывает и от disabled у fieldset вокруг переключателя,
    // когда пропа disabled у самого переключателя нет.
    <div className={cn('tw:flex tw:gap-4 tw:has-disabled:pointer-events-none tw:has-disabled:opacity-50', className)}>
      {/* Поле, дорожка и бегунок — в одной ячейке сетки, друг над другом; isolate замыкает z-index поля внутри */}
      {/* переключателя. */}
      <div
        className={cn(
          'tw:isolate tw:grid tw:shrink-0 tw:place-items-center tw:*:col-start-1 tw:*:row-start-1',
          cells[size],
        )}
      >
        {/* Само поле прозрачное и лежит поверх дорожки и бегунка (z-10); pointer-events-none заблокированного поля */}
        {/* наследуется от корня. */}
        <input
          className={cn('tw:peer tw:z-10 tw:cursor-pointer tw:appearance-none tw:opacity-0', inputs[size])}
          id={inputId}
          ref={ref}
          // Роль switch у флажка — по ARIA in HTML: состояние aria-checked браузер берёт из checked самого поля, а
          // явный aria-checked разошёлся бы с ним у неуправляемого переключателя (defaultChecked). Правило этого не
          // учитывает.
          // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props
          role="switch"
          type="checkbox"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            // Выключенная дорожка — цвета default, включённая — accent. При наведении (в макете у состояния hover
            // меняется только курсор), выключенная светлеет до default с непрозрачностью 80%, включённая становится
            // accent-hover; наведение на подпись даёт полю :hover, поэтому действует и оно. Кольцо фокуса Focus Ring —
            // на дорожке. Кольцо — тень, а в режиме принудительных цветов (контрастные темы Windows) теней нет:
            // outline-hidden в этом режиме рисует прозрачный контур, которому браузер даёт системный цвет. Фон там
            // браузер заменяет фоном страницы, поэтому дорожка получает рамку только в этом режиме.
            'tw:bg-default tw:transition-colors tw:peer-checked:bg-accent tw:peer-hover:bg-default/80 tw:peer-checked:peer-hover:bg-accent-hover tw:peer-focus-visible:ring-2 tw:peer-focus-visible:ring-focus-ring tw:peer-focus-visible:ring-offset-2 tw:peer-focus-visible:ring-offset-background tw:peer-focus-visible:outline-hidden tw:motion-reduce:transition-none tw:forced-colors:border',
            tracks[size],
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            // Бегунок с отступом 2px от начала дорожки (start — логическое свойство: справа налево бегунок едет влево).
            // Выключенный — белый в обеих темах, с тенью shadow-field и её фоновым размытием, иконка чёрная; включённый
            // — цвета accent-foreground с тенью shadow-switch, иконка цвета accent. relative нужен для сдвига
            // (inset-inline-start); поверх дорожки бегунок и так: backdrop-filter создаёт контекст наложения. В режиме
            // принудительных цветов бегунок, как и дорожка, получает рамку: иначе его не отличить от дорожки.
            'tw:relative tw:inset-s-0 tw:ms-0.5 tw:grid tw:place-items-center tw:justify-self-start tw:bg-white tw:text-black tw:shadow-field tw:backdrop-blur-blur tw:transition-[background-color,box-shadow,color,inset-inline-start] tw:peer-checked:bg-accent-foreground tw:peer-checked:text-accent tw:peer-checked:shadow-switch tw:motion-reduce:transition-none tw:forced-colors:border',
            thumbs[size],
          )}
        >
          {children}
        </span>
      </div>
      {Boolean(label) && (
        // Подпись переносит длинные слова и занимает остаток строки: щелчок справа от текста тоже переключает, как у
        // Checkbox.
        <Label
          className={cn('tw:min-w-0 tw:flex-1 tw:cursor-pointer tw:wrap-anywhere', labels[size])}
          htmlFor={inputId}
        >
          {label}
        </Label>
      )}
    </div>
  )
}
