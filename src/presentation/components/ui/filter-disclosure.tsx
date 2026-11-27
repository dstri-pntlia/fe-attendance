import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/common/lib/cn'
import { ChevronDownIcon, SlidersIcon } from '@/presentation/components/ui/icons'

export function FilterDisclosure({
  label,
  activeCount = 0,
  children,
  className,
}: {
  label: string
  activeCount?: number
  children: ReactNode
  className?: string
}) {
  const panelId = useId()
  const [open, setOpen] = useState(activeCount > 0)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-1 text-sm font-medium text-slate-600 hover:text-slate-900 lg:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersIcon size={16} className="text-slate-400" />
          {label}
          {activeCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-600 text-2xs font-semibold text-white tabular-nums">
              {activeCount}
            </span>
          )}
        </span>
        <ChevronDownIcon
          size={18}
          className={cn('shrink-0 text-slate-400 transition-transform', open && 'rotate-180')}
        />
      </button>
      <div id={panelId} className={cn(className, 'lg:contents', !open && 'hidden')}>
        {children}
      </div>
    </>
  )
}
