import type { Attendance, AttendancePhotoType } from '@/data/models/attendance.model'
import { AuthenticatedImage } from '@/presentation/components/attendance/authenticated-image'
import { Button, ButtonLink } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { ArrowRightIcon, CheckIcon, HistoryIcon, LockIcon } from '@/presentation/components/ui/icons'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { APP_TIMEZONE_LABEL, formatDate, formatDuration, formatTime } from '@/common/lib/datetime'

function Thumbnail({ label, path, type }: { label: string; path: string; type: AttendancePhotoType }) {
  return (
    <figure>
      <AuthenticatedImage
        path={path}
        type={type}
        alt={`Your ${label.toLowerCase()} photo`}
        className="aspect-[4/3] rounded-lg ring-1 ring-line"
      />
      <figcaption className="mt-1 text-center text-[11px] font-medium text-slate-500">{label}</figcaption>
    </figure>
  )
}

export function DayCompleteCard({
  attendance,
  onViewDetails,
}: {
  attendance: Attendance
  onViewDetails: () => void
}) {
  const checkOutAt = attendance.checkOutAt
  return (
    <Card className="mx-auto max-w-2xl animate-pop-in overflow-hidden">
      <div className="flex flex-col items-center px-4 pt-10 pb-8 text-center sm:px-6">
        <span className="relative flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
          <CheckIcon size={30} strokeWidth={2.5} />
        </span>
        <h2 role="status" className="mt-6 text-xl font-semibold tracking-tight text-slate-900">
          You’re done for today
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Your attendance for {formatDate(attendance.workDate, 'long')} is complete.
        </p>
      </div>

      <div className="mx-4 mb-6 rounded-xl bg-slate-50 p-4 ring-1 ring-line sm:mx-6">
        <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
          <div className="space-y-2 self-start">
            <Thumbnail label="Check-in" path={attendance.photoUrl} type="checkin" />
            {checkOutAt && <Thumbnail label="Check-out" path={attendance.photoUrl} type="checkout" />}
          </div>
          <dl className="grid grid-cols-2 content-center gap-x-4 gap-y-3">
            <div className="min-w-0">
              <dt className="text-xs text-slate-500">Checked in</dt>
              <dd className="mt-1 text-xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-2xl">
                {formatTime(attendance.checkInAt)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-slate-500">Checked out</dt>
              <dd className="mt-1 text-xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-2xl">
                {checkOutAt ? formatTime(checkOutAt) : '—'}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-slate-500">Total</dt>
              <dd className="mt-1 text-sm font-medium text-slate-800 tabular-nums">
                {checkOutAt ? formatDuration(attendance.checkInAt, checkOutAt) : '—'}
                <span className="ml-1 font-normal text-slate-400">{APP_TIMEZONE_LABEL}</span>
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-slate-500">Status</dt>
              <dd className="mt-1.5">
                <StatusBadge status={attendance.status} />
              </dd>
            </div>
          </dl>
        </div>
        <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-xs text-slate-500">
          <LockIcon size={13} className="mt-0.5 shrink-0" />
          Recorded by the server. Attendance records can’t be changed.
        </p>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-line bg-slate-50/60 px-4 py-4 sm:flex-row sm:justify-between sm:px-6">
        <Button variant="ghost" onClick={onViewDetails} className="w-full sm:w-auto">
          View submission
        </Button>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <ButtonLink
            to="/attendance/history"
            variant="secondary"
            leftIcon={<HistoryIcon size={16} />}
            className="w-full sm:w-auto"
          >
            My history
          </ButtonLink>
          <ButtonLink to="/attendance" rightIcon={<ArrowRightIcon size={16} />} className="w-full sm:w-auto">
            Back to dashboard
          </ButtonLink>
        </div>
      </div>
    </Card>
  )
}
