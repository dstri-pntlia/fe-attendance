import type { ComponentType } from 'react'
import type { AttendanceSummary } from '@/data/models/attendance.model'
import { CheckCircleIcon, ClockIcon, HourglassIcon, type IconProps } from '@/presentation/components/ui/icons'
import { cn } from '@/common/lib/cn'
import { formatPercent } from '@/common/lib/format'

interface Segment {
  key: string
  label: string
  value: number
  bar: string
  icon: ComponentType<IconProps>
  iconClass: string
}

export function AttendanceBreakdown({ summary }: { summary: AttendanceSummary }) {
  const total = summary.activeEmployees
  const segments: Segment[] = [
    { key: 'onTime', label: 'On time', value: summary.onTime, bar: 'bg-emerald-500', icon: CheckCircleIcon, iconClass: 'text-emerald-600' },
    { key: 'late', label: 'Late', value: summary.late, bar: 'bg-amber-400', icon: ClockIcon, iconClass: 'text-amber-600' },
    { key: 'pending', label: 'Not checked in', value: summary.notCheckedIn, bar: 'bg-slate-200', icon: HourglassIcon, iconClass: 'text-slate-400' },
  ]

  return (
    <div>
      <div className="flex items-baseline gap-2">
        <p className="text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatPercent(summary.checkedIn, total)}
        </p>
        <p className="text-sm text-slate-500">
          checked in · {summary.checkedIn} of {total}
        </p>
      </div>

      <div
        role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(', ')}
        className="mt-5 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100"
      >
        {total > 0 &&
          segments
            .filter((segment) => segment.value > 0)
            .map((segment) => (
              <div
                key={segment.key}
                title={`${segment.label}: ${segment.value} (${formatPercent(segment.value, total)})`}
                className={cn('h-full first:rounded-l-full last:rounded-r-full', segment.bar)}
                style={{ width: `${(segment.value / total) * 100}%` }}
              />
            ))}
      </div>

      <ul className="mt-5 space-y-1">
        {segments.map(({ key, label, value, icon: Icon, iconClass, bar }) => (
          <li key={key} className="flex items-center gap-3 rounded-lg px-2 py-2 -mx-2 hover:bg-slate-50">
            <span aria-hidden="true" className={cn('h-4 w-1 rounded-full', bar)} />
            <Icon size={16} className={iconClass} />
            <span className="flex-1 text-sm text-slate-700">{label}</span>
            <span className="text-sm font-semibold text-slate-900 tabular-nums">{value}</span>
            <span className="w-10 text-right text-xs text-slate-500 tabular-nums">{formatPercent(value, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
