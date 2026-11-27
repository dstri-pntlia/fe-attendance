import { cn } from '@/common/lib/cn'

export interface ChipOption {
  id: string
  label: string
}

export function ChipGroup({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string
  options: ChipOption[]
  value: string | undefined
  onChange: (id: string) => void
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const active = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              'inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-medium ring-1 transition-colors ring-inset sm:min-h-8 sm:px-3 sm:text-[13px]',
              active
                ? 'bg-brand-50 text-brand-800 ring-brand-600/25'
                : 'bg-surface text-slate-600 ring-line hover:bg-slate-50 hover:text-slate-900',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
