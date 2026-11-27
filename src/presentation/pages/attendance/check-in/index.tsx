import { useState, type SubmitEvent, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import type { Attendance, TodayAttendance } from '@/data/models/attendance.model'
import { AttendanceDetailModal } from '@/presentation/components/attendance/attendance-detail-modal'
import { AuthenticatedImage } from '@/presentation/components/attendance/authenticated-image'
import { WorkScheduleNote } from '@/presentation/components/attendance/work-schedule-note'
import { Button, ButtonLink } from '@/presentation/components/ui/button'
import { Card, CardBody, CardHeader } from '@/presentation/components/ui/card'
import { FormField } from '@/presentation/components/ui/form-field'
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CalendarIcon,
  CameraIcon,
  CheckIcon,
  ClockIcon,
  HistoryIcon,
  ImageIcon,
  LockIcon,
} from '@/presentation/components/ui/icons'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { EmptyState, ErrorState, LoadingBlock, Skeleton } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { Textarea } from '@/presentation/components/ui/textarea'
import { useNow } from '@/common/hooks/use-now'
import { cn } from '@/common/lib/cn'
import { APP_TIMEZONE_LABEL, formatClock, formatDate, formatTime, todayInJakarta } from '@/common/lib/datetime'
import { CameraCapture } from '@/presentation/pages/attendance/components/camera-capture'
import { CheckOutForm } from '@/presentation/pages/attendance/components/check-out-form'
import { DayCompleteCard } from '@/presentation/pages/attendance/components/day-complete-card'
import { useCheckIn, useTodayAttendance } from '@/presentation/queries/attendance.queries'
import { describeCheckInError } from '@/presentation/pages/attendance/lib/check-in-errors'
import type { CapturedPhoto } from '@/presentation/pages/attendance/lib/photo'

const NOTES_MAX = 500

export default function CheckInPage() {
  const { key } = useLocation()
  return <CheckInPageView key={key} />
}

function CheckInPageView() {
  const today = useTodayAttendance()
  const checkIn = useCheckIn()
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null)
  const [notes, setNotes] = useState('')
  const [photoError, setPhotoError] = useState<string | undefined>()
  const [detail, setDetail] = useState<Attendance | null>(null)

  const serverError = checkIn.error ? describeCheckInError(checkIn.error) : null

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!photo) {
      setPhotoError('Add a photo to check in.')
      return
    }
    checkIn
      .mutateAsync({ photo: photo.file, notes: notes.trim() || undefined, clientReportedAt: new Date().toISOString() })
      .then(
        () => setPhoto(null),
        (error: unknown) => {
          if (describeCheckInError(error).alreadySubmitted) today.refetch()
        },
      )
  }

  let content: ReactNode
  if (checkIn.data) {
    content = <SuccessPanel attendance={checkIn.data} onViewDetails={() => setDetail(checkIn.data ?? null)} />
  } else if (today.isError) {
    content = (
      <Card>
        <ErrorState error={today.error} onRetry={today.refetch} />
      </Card>
    )
  } else if (today.isPending || !today.data) {
    content = <FormSkeleton />
  } else if (today.data.attendance?.checkOutAt) {
    content = (
      <DayCompleteCard attendance={today.data.attendance} onViewDetails={() => setDetail(today.data?.attendance ?? null)} />
    )
  } else if (today.data.checkedIn && today.data.attendance) {
    content = <CheckOutForm attendance={today.data.attendance} onStaleStatus={today.refetch} />
  } else if (today.data.isWorkDay === false) {
    content = (
      <Card>
        <EmptyState
          icon={<CalendarIcon size={20} />}
          title="Today is not a work day"
          description={<WorkScheduleNote schedule={today.data.workSchedule} className="justify-center" />}
          action={
            <ButtonLink to="/attendance" variant="secondary" size="sm">
              Back to dashboard
            </ButtonLink>
          }
        />
      </Card>
    )
  } else {
    content = (
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
      >
        <StatusStrip hasPhoto={Boolean(photo)} />

        <Card className="order-2 lg:order-none">
          <div className="space-y-8 p-4 sm:p-6">
            <Step number={1} title="Photo proof" description="A photo at your workspace, taken now." done={Boolean(photo)}>
              <CameraCapture
                value={photo}
                onChange={(next) => {
                  setPhoto(next)
                  setPhotoError(undefined)
                  checkIn.reset()
                }}
                error={photoError ?? serverError?.photo}
                disabled={checkIn.isPending}
              />
            </Step>
            <Step number={2} title="Add a note" description="Optional. What are you working on today?" last>
              <FormField
                label="Note"
                error={serverError?.notes}
                aside={
                  <span
                    className={cn('text-xs tabular-nums', notes.length >= NOTES_MAX ? 'text-amber-700' : 'text-slate-400')}
                  >
                    {notes.length}/{NOTES_MAX}
                  </span>
                }
              >
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={NOTES_MAX}
                  rows={3}
                  placeholder="e.g. Sprint planning, then working on the reporting module"
                  disabled={checkIn.isPending}
                />
              </FormField>
            </Step>
          </div>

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
                The server sets your check-in time when you submit.
              </p>
              <div className="hidden shrink-0 sm:block">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={checkIn.isPending}
                  loadingText="Submitting…"
                  leftIcon={<CheckIcon size={18} strokeWidth={2.25} />}
                >
                  Submit check-in
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <ContextPanel hasPhoto={Boolean(photo)} className="order-4 lg:order-none" />

        <div className="sticky bottom-nav z-10 order-3 -mx-4 border-t border-line bg-canvas/90 px-4 py-3 backdrop-blur-md sm:hidden">
          <Button
            type="submit"
            size="lg"
            isLoading={checkIn.isPending}
            loadingText="Submitting…"
            leftIcon={<CheckIcon size={18} strokeWidth={2.25} />}
            className="w-full"
          >
            Submit check-in
          </Button>
        </div>
      </form>
    )
  }

  const heading = headingFor(today.data, Boolean(checkIn.data))

  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Dashboard', to: '/attendance' }, { label: heading.crumb }]} {...heading.props} />
      {content}
      <AttendanceDetailModal attendance={detail} onClose={() => setDetail(null)} />
    </>
  )
}

function headingFor(today: TodayAttendance | undefined, justCheckedIn: boolean) {
  if (today?.attendance?.checkOutAt) {
    return {
      crumb: 'Today',
      props: { title: 'Today is complete', description: 'Both your check-in and check-out are recorded.' },
    }
  }
  if (today?.checkedIn && !justCheckedIn) {
    return {
      crumb: 'Check out',
      props: {
        title: 'Check out for today',
        description: 'Finish your day with a photo. Your check-in stays exactly as submitted.',
      },
    }
  }
  return {
    crumb: 'Check in',
    props: {
      title: 'Check in for today',
      description: 'Submit your WFH attendance with a photo as proof. It only takes a moment.',
    },
  }
}

function Step({
  number,
  title,
  description,
  done,
  last,
  children,
}: {
  number: number
  title: string
  description: string
  done?: boolean
  last?: boolean
  children: ReactNode
}) {
  return (
    <section aria-labelledby={`step-${number}`} className="relative">
      <div className="flex items-center gap-3 sm:items-start sm:gap-4">
        {!last && (
          <span
            aria-hidden="true"
            className="absolute top-10 bottom-[-24px] left-[15px] hidden w-px bg-line sm:block"
          />
        )}
        <span
          aria-hidden="true"
          className={cn(
            'relative flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ring-1 transition-colors',
            done ? 'bg-brand-600 text-white ring-brand-600' : 'bg-surface text-slate-600 ring-line-strong',
          )}
        >
          {done ? <CheckIcon size={16} strokeWidth={2.5} /> : number}
        </span>
        <div className="min-w-0 flex-1 sm:pt-1">
          <h2 id={`step-${number}`} className="text-[15px] font-semibold text-slate-900">
            {title}
            {done && <span className="sr-only"> (done)</span>}
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500">{description}</p>
        </div>
      </div>
      <div className="mt-4 min-w-0 sm:ml-12">{children}</div>
    </section>
  )
}

function StatusStrip({ hasPhoto }: { hasPhoto: boolean }) {
  const now = useNow(1000)
  const today = todayInJakarta(now)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-card lg:hidden">
      <div className="min-w-0 flex-1">
        <p className="truncate text-2xl leading-7 font-semibold tracking-tight text-slate-900 tabular-nums">
          {formatClock(now)}
          <span className="ml-1 text-sm font-medium text-slate-400">{APP_TIMEZONE_LABEL}</span>
        </p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{formatDate(today, 'long')}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <StatusBadge status="NOT_CHECKED_IN" size="sm" />
        <span className={cn('text-xs font-medium', hasPhoto ? 'text-emerald-700' : 'text-slate-400')}>
          {hasPhoto ? 'Photo ready' : 'No photo yet'}
        </span>
      </div>
    </div>
  )
}

function ContextPanel({ hasPhoto, className }: { hasPhoto: boolean; className?: string }) {
  const now = useNow(1000)
  const today = todayInJakarta(now)
  return (
    <div className={cn('space-y-6 lg:sticky lg:top-24', className)}>
      <Card className="hidden overflow-hidden lg:block">
        <div className="bg-ink-950 px-5 py-5 text-white">
          <p className="text-xs font-medium tracking-wider text-brand-300 uppercase">{formatDate(today, 'long')}</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
            {formatClock(now)}
            <span className="ml-2 text-base font-medium text-slate-400">{APP_TIMEZONE_LABEL}</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Shown for reference only. The server records the official time.</p>
        </div>
        <dl className="divide-y divide-line">
          <div className="flex items-center justify-between gap-3 px-5 py-3.5">
            <dt className="text-[13px] text-slate-500">Today’s status</dt>
            <dd>
              <StatusBadge status="NOT_CHECKED_IN" />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-5 py-3.5">
            <dt className="text-[13px] text-slate-500">Photo</dt>
            <dd className={cn('text-sm font-medium', hasPhoto ? 'text-emerald-700' : 'text-slate-400')}>
              {hasPhoto ? 'Ready' : 'Not added yet'}
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <CardHeader title="Before you submit" />
        <CardBody>
          <ul className="space-y-3 text-[13px] text-slate-600">
            {[
              { icon: CameraIcon, text: 'Use a clear photo of you at your workspace.' },
              { icon: ImageIcon, text: 'JPEG, PNG or WebP, up to 5 MB. Photos are resized automatically.' },
              { icon: ClockIcon, text: 'Check-ins after the work start time are marked Late.' },
              { icon: LockIcon, text: 'One check-in per day. It can’t be edited once submitted.' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3">
                <Icon size={16} className="mt-0.5 shrink-0 text-slate-400" />
                {text}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  )
}

function SuccessPanel({ attendance, onViewDetails }: { attendance: Attendance; onViewDetails: () => void }) {
  return (
    <Card className="mx-auto max-w-2xl animate-pop-in overflow-hidden">
      <div className="flex flex-col items-center px-6 pt-10 pb-8 text-center">
        <span className="relative flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
          <CheckIcon size={30} strokeWidth={2.5} />
        </span>
        <h2 role="status" className="mt-6 text-xl font-semibold tracking-tight text-slate-900">
          Check-in recorded
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">Thanks! Your attendance for {formatDate(attendance.workDate, 'long')} is saved.</p>
      </div>
      <div className="mx-4 mb-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-line sm:mx-6 sm:grid-cols-[160px_minmax(0,1fr)]">
        <AuthenticatedImage
          path={attendance.photoUrl}
          alt="Your submitted check-in photo"
          className="aspect-[4/3] rounded-lg ring-1 ring-line"
        />
        <dl className="grid content-center gap-4 min-[420px]:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Recorded time</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatTime(attendance.checkInAt)}{' '}
              <span className="text-sm font-medium text-slate-400">{APP_TIMEZONE_LABEL}</span>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Status</dt>
            <dd className="mt-1.5">
              <StatusBadge status={attendance.status} />
            </dd>
          </div>
          <div className="min-w-0 min-[420px]:col-span-2">
            <dt className="text-xs text-slate-500">Note</dt>
            <dd className="mt-1 truncate text-sm text-slate-700">{attendance.notes ?? '—'}</dd>
          </div>
        </dl>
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

function FormSkeleton() {
  return (
    <LoadingBlock label="Loading check-in" className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Card className="space-y-4 p-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
        <Skeleton className="h-20 w-full" />
      </Card>
      <Card className="space-y-3 p-6">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </Card>
    </LoadingBlock>
  )
}
