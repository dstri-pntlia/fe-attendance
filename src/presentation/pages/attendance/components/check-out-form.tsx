import { useState, type SubmitEvent } from 'react'
import type { Attendance } from '@/data/models/attendance.model'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardBody, CardHeader } from '@/presentation/components/ui/card'
import { AlertCircleIcon, CheckIcon, ClockIcon, FileTextIcon, LockIcon } from '@/presentation/components/ui/icons'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useNow } from '@/common/hooks/use-now'
import { cn } from '@/common/lib/cn'
import {
  APP_TIMEZONE_LABEL,
  formatClock,
  formatDate,
  formatDuration,
  formatTime,
  todayInJakarta,
} from '@/common/lib/datetime'
import { useCheckOut } from '@/presentation/queries/attendance.queries'
import { describeCheckOutError } from '@/presentation/pages/attendance/lib/check-in-errors'
import type { CapturedPhoto } from '@/presentation/pages/attendance/lib/photo'
import { CameraCapture } from '@/presentation/pages/attendance/components/camera-capture'

export function CheckOutForm({
  attendance,
  onStaleStatus,
}: {
  attendance: Attendance
  onStaleStatus: () => void
}) {
  const checkOut = useCheckOut()
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null)
  const [photoError, setPhotoError] = useState<string | undefined>()

  const serverError = checkOut.error ? describeCheckOutError(checkOut.error) : null

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!photo) {
      setPhotoError('Add a photo to check out.')
      return
    }
    checkOut
      .mutateAsync({ photo: photo.file })
      .then(undefined, (error: unknown) => {
        if (describeCheckOutError(error).alreadySubmitted) onStaleStatus()
      })
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
    >
      <WorkingStrip attendance={attendance} />

      <Card className="order-2 lg:order-none">
        <CardHeader
          title="Photo proof"
          description="A photo as you finish for the day."
          icon={<CheckIcon size={18} />}
        />
        <CardBody>
          <CameraCapture
            value={photo}
            onChange={(next) => {
              setPhoto(next)
              setPhotoError(undefined)
              checkOut.reset()
            }}
            error={photoError ?? serverError?.photo}
            disabled={checkOut.isPending}
          />
        </CardBody>

        <div className="space-y-3 rounded-b-xl border-t border-line bg-slate-50/70 px-4 py-4 sm:px-6">
          {serverError?.message && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              <AlertCircleIcon size={18} className="mt-px shrink-0" />
              <div className="min-w-0">
                <p>{serverError.message}</p>
                {serverError.requestId && (
                  <p className="mt-1 font-mono text-2xs break-all text-rose-700/70">
                    Request ID: {serverError.requestId}
                  </p>
                )}
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-1.5 text-xs text-slate-500">
              <LockIcon size={13} className="mt-0.5 shrink-0" />
              The server sets your check-out time when you submit.
            </p>
            <div className="hidden shrink-0 sm:block">
              <Button
                type="submit"
                size="lg"
                isLoading={checkOut.isPending}
                loadingText="Submitting…"
                leftIcon={<CheckIcon size={18} strokeWidth={2.25} />}
              >
                Check out
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <TodaySoFar attendance={attendance} className="order-4 lg:order-none" />

      <div className="sticky bottom-nav z-10 order-3 -mx-4 border-t border-line bg-canvas/90 px-4 py-3 backdrop-blur-md sm:hidden">
        <Button
          type="submit"
          size="lg"
          isLoading={checkOut.isPending}
          loadingText="Submitting…"
          leftIcon={<CheckIcon size={18} strokeWidth={2.25} />}
          className="w-full"
        >
          Check out
        </Button>
      </div>
    </form>
  )
}

function WorkingStrip({ attendance }: { attendance: Attendance }) {
  const now = useNow(1000)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-card lg:hidden">
      <div className="min-w-0 flex-1">
        <p className="truncate text-2xl leading-7 font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatClock(now)}
          <span className="ml-1 text-sm font-medium text-slate-400">{APP_TIMEZONE_LABEL}</span>
        </p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{formatDate(todayInJakarta(now), 'long')}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-2xs font-medium text-brand-800 ring-1 ring-brand-600/20 ring-inset">
          <ClockIcon size={12} strokeWidth={2} />
          Working
        </span>
        <span className="text-xs text-slate-500 tabular-nums">{formatDuration(attendance.checkInAt, now)} so far</span>
      </div>
    </div>
  )
}

function TodaySoFar({ attendance, className }: { attendance: Attendance; className?: string }) {
  const now = useNow(1000 * 30)
  return (
    <div className={cn('space-y-6 lg:sticky lg:top-24', className)}>
      <Card className="hidden overflow-hidden lg:block">
        <div className="bg-ink-950 px-5 py-5 text-white">
          <p className="text-xs font-medium tracking-wider text-brand-300 uppercase">Working since</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
            {formatTime(attendance.checkInAt)}
            <span className="ml-2 text-base font-medium text-slate-400">{APP_TIMEZONE_LABEL}</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">{formatDuration(attendance.checkInAt, now)} so far today.</p>
        </div>
        <dl className="divide-y divide-line">
          <div className="flex items-center justify-between gap-3 px-5 py-3.5">
            <dt className="text-[13px] text-slate-500">Check-in status</dt>
            <dd>
              <StatusBadge status={attendance.status} />
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <CardHeader title="Your check-in note" icon={<FileTextIcon size={18} />} />
        <CardBody>
          <p className="text-[13px] whitespace-pre-line text-slate-600">
            {attendance.notes ?? <span className="text-slate-400">No note added this morning.</span>}
          </p>
          <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
            <LockIcon size={13} className="mt-0.5 shrink-0" />
            Checking out does not change your check-in time, status or note.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}
