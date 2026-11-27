import { useId } from 'react'
import type { IsoDate } from '@/core/types/api'
import { cn } from '@/common/lib/cn'
import { controlClasses } from '@/presentation/components/ui/control-styles'

export function DateRangeFilter({
  from,
  to,
  onChange,
  max,
  className,
}: {
  from: IsoDate
  to: IsoDate
  onChange: (range: { from: IsoDate; to: IsoDate }) => void
  max?: IsoDate
  className?: string
}) {
  const id = useId()
  const invalid = Boolean(from && to && from > to)
  const inputClass = controlClasses(invalid, 'h-11 px-3 tabular-nums sm:h-10')
  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className="sr-only">Date range</legend>
      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={`${id}-from`} className="mb-1 block text-xs font-medium text-slate-500">
            From
          </label>
          <input
            id={`${id}-from`}
            type="date"
            value={from}
            max={to || max}
            onChange={(event) => onChange({ from: event.target.value, to })}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${id}-error` : undefined}
            className={inputClass}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-to`} className="mb-1 block text-xs font-medium text-slate-500">
            To
          </label>
          <input
            id={`${id}-to`}
            type="date"
            value={to}
            min={from}
            max={max}
            onChange={(event) => onChange({ from, to: event.target.value })}
            aria-invalid={invalid || undefined}
            className={inputClass}
          />
        </div>
      </div>
      {invalid && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-rose-700">
          Start date must be on or before the end date.
        </p>
      )}
    </fieldset>
  )
}
