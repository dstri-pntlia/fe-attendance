import type { ReactNode } from 'react'
import { cn } from '@/common/lib/cn'
import { Card } from '@/presentation/components/ui/card'
import { Skeleton } from '@/presentation/components/ui/states'

const accents = {
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  neutral: 'bg-slate-100 text-slate-600',
}

export function StatCard({
  label,
  value,
  icon,
  accent = 'neutral',
  context,
  isLoading,
  className,
}: {
  label: string
  value: ReactNode
  icon: ReactNode
  accent?: keyof typeof accents
  context?: ReactNode
  isLoading?: boolean
  className?: string
}) {
  return (
    <Card className={cn('flex min-w-0 flex-col gap-3 p-4 sm:gap-4 sm:p-5', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] leading-tight font-medium text-slate-500">{label}</p>
        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', accents[accent])}>{icon}</span>
      </div>
      {isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-7 w-14 sm:h-8 sm:w-20" />
          <Skeleton className="h-3 w-24 max-w-full" />
        </div>
      ) : (
        <div className="min-w-0">
          <p className="text-[26px] leading-8 font-semibold tracking-tight text-slate-900 tabular-nums sm:text-[30px] sm:leading-9">
            {value}
          </p>
          {context && <p className="mt-0.5 text-xs text-slate-500 sm:mt-1 sm:text-[13px]">{context}</p>}
        </div>
      )}
    </Card>
  )
}
