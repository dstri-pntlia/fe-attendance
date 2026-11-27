import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import { cn } from '@/common/lib/cn'
import { controlClasses } from '@/presentation/components/ui/control-styles'
import { useFieldControl } from '@/presentation/components/ui/field-context'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode
  trailing?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function Input({ leadingIcon, trailing, className, ...props }: InputProps) {
  const { invalid, ...wiring } = useFieldControl(props)
  return (
    <div className="relative">
      {leadingIcon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
          {leadingIcon}
        </span>
      )}
      <input
        {...props}
        {...wiring}
        className={controlClasses(invalid, cn('h-11 px-3 sm:h-10', Boolean(leadingIcon) && 'pl-10 sm:pl-9.5', Boolean(trailing) && 'pr-12 sm:pr-10', className))}
      />
      {trailing && <span className="absolute inset-y-0 right-1 flex items-center">{trailing}</span>}
    </div>
  )
}
