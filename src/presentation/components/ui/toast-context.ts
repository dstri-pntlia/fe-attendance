import { createContext, useContext } from 'react'

export interface ToastInput {
  title: string
  description?: string
  tone?: 'success' | 'error' | 'info'
}

export const ToastContext = createContext<((toast: ToastInput) => void) | null>(null)

export function useToast() {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
