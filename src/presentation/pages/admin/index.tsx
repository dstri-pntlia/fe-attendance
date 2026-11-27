import { useState } from 'react'
import { Link } from 'react-router'
import type { Attendance } from '@/data/models/attendance.model'
import { AttendanceDetailModal } from '@/presentation/components/attendance/attendance-detail-modal'
import { Avatar } from '@/presentation/components/ui/avatar'
import { ButtonLink } from '@/presentation/components/ui/button'
import { Card, CardBody, CardHeader } from '@/presentation/components/ui/card'
import {
  ActivityIcon,
  ArrowRightIcon,
  ClockIcon,
  HourglassIcon,
  UserCheckIcon,
  UserPlusIcon,
  UsersIcon,
} from '@/presentation/components/ui/icons'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { StatCard } from '@/presentation/components/ui/stat-card'
import { EmptyState, ErrorState, LoadingBlock, Skeleton } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useNow } from '@/common/hooks/use-now'
import { APP_TIMEZONE_LABEL, formatDate, formatTime, todayInJakarta } from '@/common/lib/datetime'
import { formatPercent } from '@/common/lib/format'
import { AttendanceBreakdown } from '@/presentation/pages/admin/components/attendance-breakdown'
import { useAttendanceSummary, useEmployeeCount, useLatestCheckIns } from '@/presentation/queries/dashboard.queries'

export default function HrDashboardPage() {
  const now = useNow(60_000)
  const today = todayInJakarta(now)
  const summary = useAttendanceSummary(today)
  const latest = useLatestCheckIns(today, 6)
  const activeCount = useEmployeeCount('ACTIVE')
  const inactiveCount = useEmployeeCount('INACTIVE')
  const [selected, setSelected] = useState<Attendance | null>(null)

  const s = summary.data

  return (
    <>
      <PageHeader
        eyebrow={formatDate(today, 'long')}
        title="Attendance overview"
        description="Today’s WFH check-ins across all active employees."
        actions={
          <>
            <ButtonLink to="/admin/employees/new" variant="secondary" leftIcon={<UserPlusIcon size={17} />}>
              Add employee
            </ButtonLink>
            <ButtonLink to="/admin/attendances" leftIcon={<ActivityIcon size={17} />}>
              Monitor attendance
            </ButtonLink>
          </>
        }
      />

      {summary.isError ? (
        <Card className="mb-6">
          <ErrorState error={summary.error} onRetry={summary.refetch} compact />
        </Card>
      ) : (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            label="Active employees"
            value={s?.activeEmployees}
            icon={<UsersIcon size={17} />}
            accent="brand"
            context="Expected to check in today"
            isLoading={summary.isPending}
          />
          <StatCard
            label="Checked in today"
            value={s?.checkedIn}
            icon={<UserCheckIcon size={17} />}
            accent="success"
            context={s && `${formatPercent(s.checkedIn, s.activeEmployees)} of active employees`}
            isLoading={summary.isPending}
          />
          <StatCard
            label="Late check-ins"
            value={s?.late}
            icon={<ClockIcon size={17} />}
            accent="warning"
            context={s && `${s.onTime} on time`}
            isLoading={summary.isPending}
          />
          <StatCard
            label="Not checked in yet"
            value={s?.notCheckedIn}
            icon={<HourglassIcon size={17} />}
            accent="neutral"
            context={`As of ${formatTime(now)} ${APP_TIMEZONE_LABEL}`}
            isLoading={summary.isPending}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Today’s breakdown" description="Share of active employees" />
            <CardBody>
              {summary.isError ? (
                <ErrorState error={summary.error} onRetry={summary.refetch} compact />
              ) : summary.isPending || !s ? (
                <LoadingBlock label="Loading breakdown" className="space-y-4">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-3 w-full rounded-full" />
                  <Skeleton className="h-24 w-full" />
                </LoadingBlock>
              ) : s.activeEmployees === 0 ? (
                <EmptyState compact title="No active employees" description="Add employees to start tracking attendance." />
              ) : (
                <AttendanceBreakdown summary={s} />
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Workforce"
              description="Employee accounts by status"
              actions={
                <ButtonLink to="/admin/employees" variant="ghost" size="sm" rightIcon={<ArrowRightIcon size={15} />}>
                  Manage
                </ButtonLink>
              }
            />
            <CardBody className="grid grid-cols-2 gap-3">
              {(
                [
                  ['ACTIVE', activeCount, 'Can sign in and check in'],
                  ['INACTIVE', inactiveCount, 'Access disabled, history kept'],
                ] as const
              ).map(([status, query, hint]) => (
                <Link
                  key={status}
                  to={`/admin/employees?status=${status}`}
                  className="rounded-xl p-4 ring-1 ring-line transition-colors hover:bg-slate-50 hover:ring-line-strong"
                >
                  <StatusBadge status={status} size="sm" />
                  <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                    {query.isPending ? <Skeleton className="h-8 w-10" /> : query.isError ? '—' : query.data}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
                </Link>
              ))}
            </CardBody>
          </Card>
        </div>

        <Card className="flex flex-col">
          <CardHeader
            title="Latest check-ins"
            description="Most recent submissions today"
            actions={
              <ButtonLink to="/admin/attendances" variant="ghost" size="sm" rightIcon={<ArrowRightIcon size={15} />}>
                View all
              </ButtonLink>
            }
          />
          {latest.isError ? (
            <ErrorState error={latest.error} onRetry={latest.refetch} compact />
          ) : latest.isPending ? (
            <LoadingBlock label="Loading latest check-ins" className="divide-y divide-line border-t border-line">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                  <Skeleton className="size-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              ))}
            </LoadingBlock>
          ) : latest.data?.data.length === 0 ? (
            <EmptyState
              icon={<HourglassIcon size={20} />}
              title="No check-ins yet today"
              description="Submissions will appear here as employees check in."
            />
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {latest.data?.data.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(record)}
                    className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2 sm:px-5"
                  >
                    <Avatar name={record.employee?.fullName ?? '?'} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {record.employee?.fullName}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {record.employee?.department.name} · {record.employee?.employeeNumber}
                      </span>
                      <span className="mt-1 block text-xs text-slate-500 tabular-nums sm:hidden">
                        {formatTime(record.checkInAt)} WIB
                      </span>
                    </span>
                    <span className="hidden text-sm text-slate-600 tabular-nums sm:block">
                      {formatTime(record.checkInAt)}
                    </span>
                    <StatusBadge status={record.status} size="sm" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <AttendanceDetailModal attendance={selected} onClose={() => setSelected(null)} />
    </>
  )
}
