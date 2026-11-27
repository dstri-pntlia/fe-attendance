import type { ComponentType, ReactNode } from 'react'
import type { AttendanceListParams } from '@/domain/dto/attendance.dto'
import type { IsoDate } from '@/core/types/api'
import { CheckCircleIcon, ClockIcon, ClipboardCheckIcon, HourglassIcon, type IconProps } from '@/presentation/components/ui/icons'
import { Skeleton } from '@/presentation/components/ui/states'
import { cn } from '@/common/lib/cn'
import { useAttendanceCount, useDailySummary } from '@/presentation/queries/monitoring.queries'

function Metric({
  label,
  icon: Icon,
  iconClass,
  value,
  isPending,
  note,
}: {
  label: string
  icon: ComponentType<IconProps>
  iconClass: string
  value: ReactNode
  isPending: boolean
  note?: string
}) {
  return (
    <div className="flex items-center gap-2.5 bg-surface px-4 py-3 sm:gap-3 sm:px-5 sm:py-4">
      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-9', iconClass)}>
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-slate-500">
          {label}
          {note && <span className="hidden text-slate-400 sm:inline"> · {note}</span>}
        </p>
        <div className="text-lg font-semibold tracking-tight text-slate-900 tabular-nums sm:text-xl">
          {isPending ? <Skeleton className="mt-1 h-6 w-10" /> : value}
        </div>
      </div>
    </div>
  )
}

function NotCheckedInMetric({ date }: { date: IsoDate }) {
  const summary = useDailySummary(date)
  return (
    <Metric
      label="Not checked in"
      note="all departments"
      icon={HourglassIcon}
      iconClass="bg-slate-100 text-slate-600"
      value={summary.isError ? '—' : summary.data?.notCheckedIn}
      isPending={summary.isPending}
    />
  )
}

export function MonitoringSummary({ filters, singleDay }: { filters: AttendanceListParams; singleDay: IsoDate | null }) {
  const total = useAttendanceCount(filters)
  const onTime = useAttendanceCount({ ...filters, status: 'ON_TIME' })
  const late = useAttendanceCount({ ...filters, status: 'LATE' })
  const show = (query: { isError: boolean; data: number | undefined }) => (query.isError ? '—' : query.data)

  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-px border-b border-line bg-line',
        singleDay ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
      )}
    >
      <Metric
        label="Records"
        icon={ClipboardCheckIcon}
        iconClass="bg-brand-50 text-brand-700"
        value={show(total)}
        isPending={total.isPending}
      />
      <Metric
        label="On time"
        icon={CheckCircleIcon}
        iconClass="bg-emerald-50 text-emerald-700"
        value={show(onTime)}
        isPending={onTime.isPending}
      />
      <Metric
        label="Late"
        icon={ClockIcon}
        iconClass="bg-amber-50 text-amber-700"
        value={show(late)}
        isPending={late.isPending}
      />
      {singleDay && <NotCheckedInMetric date={singleDay} />}
    </div>
  )
}
