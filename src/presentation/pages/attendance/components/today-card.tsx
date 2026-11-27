import type { Attendance, TodayAttendance } from '@/data/models/attendance.model'
import type { WorkSchedule } from '@/data/models/work-schedule.model'
import { AuthenticatedImage } from '@/presentation/components/attendance/authenticated-image'
import { WorkScheduleNote } from '@/presentation/components/attendance/work-schedule-note'
import { Button, ButtonLink } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { ArrowRightIcon, CameraIcon, CheckIcon, ClockIcon, FileTextIcon } from '@/presentation/components/ui/icons'
import { ErrorState, LoadingBlock, Skeleton } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useNow } from '@/common/hooks/use-now'
import { APP_TIMEZONE_LABEL, formatDuration, formatTime } from '@/common/lib/datetime'

interface TodayCardProps {
  today: TodayAttendance | undefined
  isPending: boolean
  isError: boolean
  error: unknown
  onRetry: () => void
  onViewDetails: () => void
}

export function TodayCard({ today, isPending, isError, error, onRetry, onViewDetails }: TodayCardProps) {
  if (isError) {
    return (
      <Card>
        <ErrorState error={error} onRetry={onRetry} compact />
      </Card>
    )
  }

  if (isPending || !today) {
    return (
      <Card className="p-5 sm:p-6">
        <LoadingBlock label="Loading today’s attendance" className="flex gap-5">
          <Skeleton className="hidden aspect-[4/3] w-44 rounded-xl sm:block" />
          <div className="flex-1 space-y-3 py-1">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
            <Skeleton className="mt-6 h-10 w-36" />
          </div>
        </LoadingBlock>
      </Card>
    )
  }

  const attendance = today.attendance
  if (!today.checkedIn || !attendance) return <PendingCard schedule={today.workSchedule ?? null} isWorkDay={today.isWorkDay !== false} />
  if (!attendance.checkOutAt)
    return <WorkingCard attendance={attendance} schedule={today.workSchedule} onViewDetails={onViewDetails} />

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <AuthenticatedImage
          path={attendance.photoUrl}
          alt="Your check-in photo for today"
          className="aspect-[16/9] sm:aspect-auto sm:min-h-56 sm:w-56 sm:shrink-0"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700">
              <span className="flex size-5 items-center justify-center rounded-full bg-emerald-100">
                <CheckIcon size={13} strokeWidth={2.5} />
              </span>
              You’re done for today
            </span>
            <StatusBadge status={attendance.status} size="sm" />
          </div>
          <dl className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div>
              <dt className="text-xs text-slate-500">In</dt>
              <dd className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                {formatTime(attendance.checkInAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Out</dt>
              <dd className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                {attendance.checkOutAt ? formatTime(attendance.checkOutAt) : '—'}
              </dd>
            </div>
            <div className="mb-1">
              <dt className="text-xs text-slate-500">Total</dt>
              <dd className="text-sm font-medium text-slate-700 tabular-nums">
                {attendance.checkOutAt ? formatDuration(attendance.checkInAt, attendance.checkOutAt) : '—'}
                <span className="ml-1 font-normal text-slate-400">{APP_TIMEZONE_LABEL}</span>
              </dd>
            </div>
          </dl>
          <p className="flex items-start gap-2 text-sm text-slate-600">
            <FileTextIcon size={16} className="mt-0.5 shrink-0 text-slate-400" />
            {attendance.notes ?? <span className="text-slate-400">No note added</span>}
          </p>
          <div className="mt-auto flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">Recorded by the server · can’t be edited</p>
            <Button variant="secondary" size="sm" onClick={onViewDetails} className="w-full sm:w-auto">
              View submission
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

function WorkingCard({
  attendance,
  schedule,
  onViewDetails,
}: {
  attendance: Attendance
  schedule: WorkSchedule | null
  onViewDetails: () => void
}) {
  const now = useNow(1000)
  return (
    <Card className="relative overflow-hidden border-brand-200 bg-gradient-to-br from-brand-50 via-surface to-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full border-[28px] border-brand-100/70"
      />
      <div className="relative flex flex-col gap-6 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0 sm:max-w-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-line">
              <ClockIcon size={13} />
              Checked in {formatTime(attendance.checkInAt)}
            </span>
            <StatusBadge status={attendance.status} size="sm" />
          </div>
          <h2 className="mt-4 text-xl font-semibold tracking-tight text-balance text-slate-900">
            You’ve been working {formatDuration(attendance.checkInAt, now)}.
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            When you finish, take a photo and check out. The server records your check-out time.
          </p>
          <WorkScheduleNote schedule={schedule} className="mt-3" />
          <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:items-center">
            <ButtonLink
              to="/attendance/check-in"
              size="lg"
              className="w-full sm:w-auto"
              leftIcon={<CameraIcon size={18} />}
              rightIcon={<ArrowRightIcon size={17} />}
            >
              Check out now
            </ButtonLink>
            <Button variant="ghost" size="lg" onClick={onViewDetails} className="w-full sm:w-auto">
              View check-in
            </Button>
          </div>
        </div>
        <div className="hidden shrink-0 rounded-2xl bg-surface/80 px-6 py-5 text-center shadow-card ring-1 ring-line sm:block sm:min-w-44">
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">Current time</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{formatTime(now)}</p>
          <p className="text-xs text-slate-500">Asia/Jakarta ({APP_TIMEZONE_LABEL})</p>
        </div>
      </div>
    </Card>
  )
}

function PendingCard({ schedule, isWorkDay }: { schedule: WorkSchedule | null; isWorkDay: boolean }) {
  const now = useNow(1000)
  return (
    <Card className="relative overflow-hidden border-brand-200 bg-gradient-to-br from-brand-50 via-surface to-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full border-[28px] border-brand-100/70"
      />
      <div className="relative flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0 sm:max-w-md">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-line">
              <ClockIcon size={13} />
              {isWorkDay ? 'Not checked in yet' : 'Day off'}
            </span>
            <span className="text-sm font-semibold text-slate-900 tabular-nums sm:hidden">
              {formatTime(now)} <span className="font-medium text-slate-400">{APP_TIMEZONE_LABEL}</span>
            </span>
          </div>
          <h2 className="mt-4 text-xl font-semibold tracking-tight text-balance text-slate-900">
            {isWorkDay ? 'Ready to start? Check in for today.' : 'Today is not a work day.'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {isWorkDay
              ? 'Take a photo at your workspace and submit. The server records your check-in time.'
              : 'Your schedule has no work today, so there is nothing to check in. Enjoy your day.'}
          </p>
          <WorkScheduleNote schedule={schedule} className="mt-3" />
          {isWorkDay && (
            <ButtonLink
              to="/attendance/check-in"
              size="lg"
              className="mt-5 w-full sm:mt-6 sm:w-auto"
              leftIcon={<CameraIcon size={18} />}
              rightIcon={<ArrowRightIcon size={17} />}
            >
              Check in now
            </ButtonLink>
          )}
        </div>
        <div className="hidden shrink-0 rounded-2xl bg-surface/80 px-6 py-5 text-center shadow-card ring-1 ring-line sm:block sm:min-w-44">
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">Current time</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{formatTime(now)}</p>
          <p className="text-xs text-slate-500">Asia/Jakarta ({APP_TIMEZONE_LABEL})</p>
        </div>
      </div>
    </Card>
  )
}
