import { useId, type ReactNode } from 'react'
import { cn } from '@/common/lib/cn'
import { FieldContext } from '@/presentation/components/ui/field-context'
import { AlertCircleIcon } from '@/presentation/components/ui/icons'

export interface FormFieldProps {
  label: ReactNode
  children: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  aside?: ReactNode
  id?: string
  className?: string
}

export function FormField({ label, children, hint, error, required = false, aside, id, className }: FormFieldProps) {
  const generatedId = useId()
  const controlId = id ?? `field-${generatedId}`
  const errorId = error ? `${controlId}-error` : undefined
  const hintId = hint && !error ? `${controlId}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={controlId} className="text-sm font-medium text-slate-800">
          {label}
          {required && (
            <span className="ml-0.5 text-rose-600" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {aside}
      </div>
      <FieldContext.Provider
        value={{
          id: controlId,
          describedBy: [errorId, hintId].filter(Boolean).join(' ') || undefined,
          invalid: Boolean(error),
          required,
        }}
      >
        {children}
      </FieldContext.Provider>
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-[13px] text-rose-700">
          <AlertCircleIcon size={15} className="mt-px shrink-0" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-[13px] text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
