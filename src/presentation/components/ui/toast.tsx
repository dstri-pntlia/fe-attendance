import { useCallback, useState, type ReactNode } from 'react'
import { cn } from '@/common/lib/cn'
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, XIcon } from '@/presentation/components/ui/icons'
import { ToastContext, type ToastInput } from '@/presentation/components/ui/toast-context'

interface ToastItem extends ToastInput {
  id: number
}

const toneStyles = {
  success: { Icon: CheckCircleIcon, className: 'text-emerald-600' },
  error: { Icon: AlertCircleIcon, className: 'text-rose-600' },
  info: { Icon: InfoIcon, className: 'text-brand-600' },
}

let nextId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((t) => t.id !== id)), [])

  const show = useCallback(
    (toast: ToastInput) => {
      const id = nextId++
      setToasts((items) => [...items.slice(-2), { ...toast, id }])
      window.setTimeout(() => dismiss(id), 4500)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-nav z-[60] mb-3 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end lg:bottom-6 lg:mb-0"
      >
        {toasts.map((toast) => {
          const { Icon, className } = toneStyles[toast.tone ?? 'success']
          return (
            <div
              key={toast.id}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              className="pointer-events-auto flex w-full max-w-sm animate-pop-in items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-overlay"
            >
              <Icon size={20} className={cn('mt-px shrink-0', className)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
                {toast.description && <p className="mt-0.5 text-[13px] text-slate-500">{toast.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="-m-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <XIcon size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
