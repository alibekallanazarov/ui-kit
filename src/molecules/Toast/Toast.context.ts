import { createContext } from 'react'

import type { ToastContextValue, ToastPlacement } from './Toast.types.ts'

// Уведомление для его частей: ключ — для ToastCloseButton, тип — для ToastActionButton и ToastIndicator. Значение по
// умолчанию — для частей вне Toast: ключа нет, и закрывать нечего.
export const ToastContext = createContext<ToastContextValue>({ toastKey: '', variant: 'default' })

// Положение области для Toast: от края зависит, откуда уведомление выезжает при появлении.
export const ToastPlacementContext = createContext<ToastPlacement>('bottom')
