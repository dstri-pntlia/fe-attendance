import { useState } from 'react'
import type { Attendance } from '@/data/models/attendance.model'
import { AttendanceDetailModal } from '@/presentation/components/attendance/attendance-detail-modal'
import { ButtonLink } from '@/presentation/components/ui/button'
import { Card, CardBody, CardHeader } from '@/presentation/components/ui/card'
import { ArrowRightIcon, CalendarIcon, CheckCircleIcon, ChevronRightIcon, ClockIcon, HistoryIcon } from '@/presentation/components/ui/icons'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { EmptyState, ErrorState, LoadingBlock, Skeleton } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useNow } from '@/common/hooks/use-now'
import { useCurrentUser } from '@/common/store/hooks/use-session'
import { addDays, formatDate, formatTime, formatWeekday, greetingFor, startOfMonth, todayInJakarta } from '@/common/lib/datetime'
import { RecentDays } from '@/presentation/pages/attendance/components/recent-days'
import { TodayCard } from '@/presentation/pages/attendance/components/today-card'
import { useMyAttendances, useTodayAttendance } from '@/presentation/queries/attendance.queries'

export default function EmployeeDashboardPage() {
  const now = useNow(60_000)
  const today = todayInJakarta(now)
  const user = useCurrentUser()
  const firstName = user.employee?.fullName.split(' ')[0] ?? ''
  const [selected, setSelected] = useState<Attendance | null>(null)

  const todayQuery = useTodayAttendance()
  const week = useMyAttendances({ from: addDays(today, -6), to: today, limit: 7 })
  const month = useMyAttendances({ from: startOfMonth(today), to: today, limit: 100 })
  const recent = useMyAttendances({ page: 1, limit: 5 })

  const monthRecords = month.data?.data ?? []
  const lateThisMonth = monthRecords.filter((record) => record.status === 'LATE').length

  return (
    <>
      <PageHeader
        eyebrow={formatDate(today, 'long')}
        title={`${greetingFor(now)}, ${firstName}`}
        description="Here’s your attendance at a glance."
      />

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="contents lg:block lg:space-y-6">
          <div className="order-1">
          <TodayCard
            today={todayQuery.data}
            isPending={todayQuery.isPending}
            isError={todayQuery.isError}
            error={todayQuery.error}
            onRetry={todayQuery.refetch}
            onViewDetails={() => todayQuery.data?.attendance && setSelected(todayQuery.data.attendance)}
          />
          </div>

          <Card className="order-4">
            <CardHeader
              title="Recent check-ins"
              description="Your latest submitted attendance"
              actions={
                <ButtonLink to="/attendance/history" variant="ghost" size="sm" rightIcon={<ArrowRightIcon size={15} />}>
                  View all
                </ButtonLink>
              }
            />
            {recent.isError ? (
              <ErrorState error={recent.error} onRetry={recent.refetch} compact />
            ) : recent.isPending ? (
              <LoadingBlock label="Loading recent check-ins" className="space-y-px px-4 pb-4 sm:px-5 sm:pb-5">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="flex items-center gap-4 py-3">
                    <Skeleton className="size-11 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                ))}
              </LoadingBlock>
            ) : recent.data?.data.length === 0 ? (
              <EmptyState
                compact
                icon={<HistoryIcon size={20} />}
                title="No check-ins yet"
                description="Your submitted attendance will appear here."
              />
            ) : (
              <ul className="divide-y divide-line border-t border-line">
                {recent.data?.data.map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(record)}
                      className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left sm:gap-4 sm:px-5 transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2"
                    >
                      <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-slate-50 ring-1 ring-line">
                        <span className="text-2xs font-medium text-slate-500 uppercase">{formatWeekday(record.workDate)}</span>
                        <span className="text-sm leading-none font-semibold text-slate-900 tabular-nums">
                          {Number(record.workDate.slice(8))}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-900">
                          <span className="hidden sm:inline">{formatDate(record.workDate)} · </span>
                          <span className="tabular-nums">{formatTime(record.checkInAt)} WIB</span>
                        </span>
                        <span className="block truncate text-[13px] text-slate-500">
                          {record.notes ?? 'No note'}
                        </span>
                      </span>
                      <StatusBadge status={record.status} />
                      <ChevronRightIcon size={16} className="hidden shrink-0 text-slate-400 sm:block" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="contents lg:block lg:space-y-6">
          <Card className="order-2">
            <CardHeader title="Last 7 days" description="Each square is one calendar day" />
            <CardBody>
              {week.isError ? (
                <ErrorState error={week.error} onRetry={week.refetch} compact />
              ) : week.isPending ? (
                <LoadingBlock label="Loading last 7 days">
                  <Skeleton className="h-20 w-full" />
                </LoadingBlock>
              ) : (
                <RecentDays today={today} records={week.data?.data ?? []} />
              )}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon size={13} className="text-emerald-600" /> On time
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon size={13} className="text-amber-600" /> Late
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-2.5 rounded-full bg-slate-300" /> No check-in
                </span>
              </div>
            </CardBody>
          </Card>

          <Card className="order-3">
            <CardHeader
              title="This month"
              description={`Since ${formatDate(startOfMonth(today))}`}
              icon={<CalendarIcon size={18} />}
            />
            <CardBody>
              {month.isError ? (
                <ErrorState error={month.error} onRetry={month.refetch} compact />
              ) : (
                <dl className="grid grid-cols-3 divide-x divide-line rounded-xl bg-slate-50 py-4 ring-1 ring-line">
                  {[
                    { label: 'Check-ins', value: monthRecords.length },
                    { label: 'On time', value: monthRecords.length - lateThisMonth },
                    { label: 'Late', value: lateThisMonth },
                  ].map((stat) => (
                    <div key={stat.label} className="px-3 text-center">
                      <dt className="text-xs text-slate-500">{stat.label}</dt>
                      <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                        {month.isPending ? <Skeleton className="mx-auto h-7 w-8" /> : stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <AttendanceDetailModal attendance={selected} onClose={() => setSelected(null)} />
    </>
  )
}
