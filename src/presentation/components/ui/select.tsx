import type { Ref, SelectHTMLAttributes } from 'react'
import { cn } from '@/common/lib/cn'
import { controlClasses } from '@/presentation/components/ui/control-styles'
import { useFieldControl } from '@/presentation/components/ui/field-context'
import { ChevronDownIcon } from '@/presentation/components/ui/icons'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[]
  placeholder?: string
  ref?: Ref<HTMLSelectElement>
}

export function Select({ options, placeholder, className, ...props }: SelectProps) {
  const { invalid, ...wiring } = useFieldControl(props)
  return (
    <div className={cn('relative', className)}>
      <select
        {...props}
        {...wiring}
        className={controlClasses(invalid, 'h-11 appearance-none truncate pr-9 pl-3 sm:h-10')}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        size={16}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
      />
    </div>
  )
}
