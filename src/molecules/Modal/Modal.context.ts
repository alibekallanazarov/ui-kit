import { createContext } from 'react'

import type { ModalScroll } from './Modal.types.ts'

// Прокрутка окна для ModalBody: при inside прокручивается тело, а не страница под окном.
export const ModalScrollContext = createContext<ModalScroll>('inside')
