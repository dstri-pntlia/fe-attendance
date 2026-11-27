import { cn } from '@/common/lib/cn'
import { formatWorkDays, lateAfter } from '@/common/lib/work-days'
import type { WorkSchedule } from '@/data/models/work-schedule.model'
import { ClockIcon } from '@/presentation/components/ui/icons'

/** One-line summary of a work schedule: name, hours, days and when lateness starts. */
export function WorkScheduleNote({ schedule, className }: { schedule: WorkSchedule | null; className?: string }) {
  return (
    <span className={cn('flex items-start gap-2 text-[13px] text-slate-600', className)}>
      <ClockIcon size={15} className="mt-0.5 shrink-0 text-slate-400" />
      {schedule ? (
        <span>
          <span className="font-medium text-slate-800">{schedule.name}</span>
          <span className="tabular-nums">
            {' '}
            · {schedule.startTime}–{schedule.endTime} · {formatWorkDays(schedule.workDays)} · late after{' '}
            {lateAfter(schedule.startTime, schedule.lateToleranceMinutes)}
          </span>
        </span>
      ) : (
        <span>No work schedule assigned · the company default start time applies every day</span>
      )}
    </span>
  )
}
