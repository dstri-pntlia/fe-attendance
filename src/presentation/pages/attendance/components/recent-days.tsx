import type { Attendance } from '@/data/models/attendance.model'
import type { IsoDate } from '@/core/types/api'
import { CheckIcon, ClockIcon } from '@/presentation/components/ui/icons'
import { cn } from '@/common/lib/cn'
import { addDays, formatDate, formatTime, formatWeekday } from '@/common/lib/datetime'

export function RecentDays({ today, records }: { today: IsoDate; records: Attendance[] }) {
  const byDate = new Map(records.map((record) => [record.workDate, record]))
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6))

  return (
    <ol className="grid grid-cols-7 gap-1.5">
      {days.map((date) => {
        const record = byDate.get(date)
        const isToday = date === today
        const label = record
          ? `${formatDate(date)}: ${record.status === 'LATE' ? 'late' : 'on time'}, ${formatTime(record.checkInAt)}`
          : `${formatDate(date)}: no check-in${isToday ? ' yet' : ''}`
        return (
          <li key={date} className="flex flex-col items-center gap-1.5" title={label}>
            <span className={cn('text-2xs font-medium', isToday ? 'text-brand-700' : 'text-slate-400')}>
              {formatWeekday(date)}
            </span>
            <span
              className={cn(
                'flex aspect-square w-full max-w-10 items-center justify-center rounded-lg ring-1 ring-inset',
                record?.status === 'ON_TIME' && 'bg-emerald-50 text-emerald-700 ring-emerald-200',
                record?.status === 'LATE' && 'bg-amber-50 text-amber-700 ring-amber-200',
                !record && 'bg-slate-50 text-slate-300 ring-line',
                isToday && 'outline-2 outline-offset-2 outline-brand-400',
              )}
            >
              {record?.status === 'ON_TIME' && <CheckIcon size={16} strokeWidth={2.5} />}
              {record?.status === 'LATE' && <ClockIcon size={16} strokeWidth={2.25} />}
              {!record && <span className="h-0.5 w-2.5 rounded-full bg-current" />}
              <span className="sr-only">{label}</span>
            </span>
            <span className={cn('text-xs tabular-nums', isToday ? 'font-semibold text-slate-900' : 'text-slate-500')}>
              {Number(date.slice(8))}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
