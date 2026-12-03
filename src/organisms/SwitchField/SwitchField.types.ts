import type { ReactNode } from 'react'

import type { SwitchBaseProps } from '~/molecules/Switch/index.ts'

export interface SwitchFieldProps extends SwitchBaseProps {
  /**
   * Классы корневого элемента — для размещения строки: ширины, отступов. Размер переключателя — всегда `md`, как в
   * макете.
   */
  className?: string
  /**
   * Описание под подписью: что изменится, если включить настройку. Связано с переключателем через `aria-describedby`.
   */
  description?: ReactNode
  /** Подпись настройки: что включает переключатель. Служит его доступным именем, щелчок по ней переключает. */
  label: ReactNode
}
