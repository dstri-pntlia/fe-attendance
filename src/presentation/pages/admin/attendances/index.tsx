import { useState } from 'react'
import type { Attendance, AttendanceStatus } from '@/data/models/attendance.model'
import type { AttendanceListParams } from '@/domain/dto/attendance.dto'
import { AttendanceDetailModal } from '@/presentation/components/attendance/attendance-detail-modal'
import { Avatar } from '@/presentation/components/ui/avatar'
import { Button } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { ChipGroup } from '@/presentation/components/ui/chip-group'
import { DataTable, type Column } from '@/presentation/components/ui/data-table'
import { DateRangeFilter } from '@/presentation/components/ui/date-range-filter'
import { FilterDisclosure } from '@/presentation/components/ui/filter-disclosure'
import { FilterXIcon, HourglassIcon, ImageIcon, LockIcon } from '@/presentation/components/ui/icons'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { Pagination } from '@/presentation/components/ui/pagination'
import { SearchInput } from '@/presentation/components/ui/search-input'
import { Select } from '@/presentation/components/ui/select'
import { EmptyState } from '@/presentation/components/ui/states'
import { Badge, StatusBadge } from '@/presentation/components/ui/status-badge'
import { useDepartments } from '@/presentation/queries/department.queries'
import { useNow } from '@/common/hooks/use-now'
import { useUrlParams } from '@/common/hooks/use-url-params'
import { addDays, formatDate, formatTime, todayInJakarta } from '@/common/lib/datetime'
import { MonitoringSummary } from '@/presentation/pages/admin/attendances/components/monitoring-summary'
import { useAttendances } from '@/presentation/queries/monitoring.queries'

const PAGE_SIZE = 20
const FILTER_KEYS = ['search', 'departmentId', 'status', 'from', 'to']
const DEFAULT_SORT = 'workDate:desc'
const statusOptions = [
  { value: 'ON_TIME', label: 'On time' },
  { value: 'LATE', label: 'Late' },
]
const SORT_OPTIONS = [
  { value: 'workDate:desc', label: 'Newest first' },
  { value: 'workDate:asc', label: 'Oldest first' },
  { value: 'checkInAt:asc', label: 'Earliest check-in' },
  { value: 'employeeName:asc', label: 'Employee name' },
]

export default function MonitoringPage() {
  const today = todayInJakarta(useNow(60_000))
  const url = useUrlParams()
  const search = url.get('search')
  const departmentId = url.get('departmentId')
  const status = url.get('status') as AttendanceStatus | ''
  const from = url.get('from', today)
  const to = url.get('to', today)
  const sort = url.get('sort', DEFAULT_SORT)
  const page = url.getPage()
  const rangeInvalid = from > to
  const [selected, setSelected] = useState<Attendance | null>(null)
  const activeAdvancedCount = [departmentId, status, from !== today || to !== today].filter(Boolean).length

  const departments = useDepartments()
  const filters: AttendanceListParams = {
    from: rangeInvalid ? today : from,
    to: rangeInvalid ? today : to,
    search: search || undefined,
    departmentId: departmentId || undefined,
    status: status || undefined,
  }
  const attendances = useAttendances({ ...filters, page, limit: PAGE_SIZE, sort })

  const singleDay = filters.from === filters.to ? (filters.from ?? null) : null
  const isDefaultView = !search && !departmentId && !status && from === today && to === today
  const quickRanges = [
    { label: 'Today', from: today, to: today },
    { label: 'Yesterday', from: addDays(today, -1), to: addDays(today, -1) },
    { label: 'Last 7 days', from: addDays(today, -6), to: today },
  ]

  const columns: Column<Attendance>[] = [
    {
      id: 'employee',
      header: 'Employee',
      sortField: 'employeeName',
      skeletonClassName: 'w-40',
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={row.employee?.fullName ?? '?'} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{row.employee?.fullName}</p>
            <p className="font-mono text-xs text-slate-500">{row.employee?.employeeNumber}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'department',
      header: 'Department',
      hideBelow: 'lg',
      cell: (row) => <span className="whitespace-nowrap">{row.employee?.department.name}</span>,
    },
    {
      id: 'date',
      header: 'Date',
      sortField: 'workDate',
      hideBelow: 'lg',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDate(row.workDate)}</span>,
    },
    {
      id: 'checkIn',
      header: 'Check-in',
      sortField: 'checkInAt',
      skeletonClassName: 'w-12',
      cell: (row) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatTime(row.checkInAt)} <span className="text-xs text-slate-400">WIB</span>
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      skeletonClassName: 'w-16',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: 'notes',
      header: 'Note',
      hideBelow: 'xl',
      className: 'max-w-[16rem]',
      skeletonClassName: 'w-40',
      cell: (row) =>
        row.notes ? (
          <span className="line-clamp-1 text-slate-600" title={row.notes}>
            {row.notes}
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      id: 'photo',
      header: <span className="sr-only">Photo</span>,
      align: 'right',
      skeletonClassName: 'w-14',
      cell: (row) => (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ImageIcon size={15} />}
          onClick={() => setSelected(row)}
          aria-label={`View photo from ${row.employee?.fullName} on ${formatDate(row.workDate)}`}
        >
          <span className="hidden sm:inline">Photo</span>
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Attendance monitoring"
        description="Review WFH check-ins across employees, dates and departments."
        actions={
          <span>
            <Badge tone="neutral" icon={<LockIcon size={13} />}>
              Read-only
            </Badge>
          </span>
        }
      />

      <Card>
        <div className="space-y-3 border-b border-line p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
            <SearchInput
              label="Search by employee name or number"
              placeholder="Search employees"
              value={search}
              onChange={(value) => url.set({ search: value })}
              className="lg:max-w-xs lg:flex-1"
            />
            <FilterDisclosure
              label="Department, status and dates"
              activeCount={activeAdvancedCount}
              className="grid grid-cols-2 gap-3"
            >
              <Select
                aria-label="Filter by department"
                placeholder="All departments"
                options={(departments.data ?? []).map((d) => ({ value: d.id, label: d.name }))}
                value={departmentId}
                onChange={(event) => url.set({ departmentId: event.target.value })}
                className="lg:w-44"
              />
              <Select
                aria-label="Filter by status"
                placeholder="All statuses"
                options={statusOptions}
                value={status}
                onChange={(event) => url.set({ status: event.target.value })}
                className="lg:w-36"
              />
              <DateRangeFilter
                from={from}
                to={to}
                max={today}
                onChange={(range) => url.set({ from: range.from || today, to: range.to || today })}
                className="col-span-2 lg:ml-auto lg:w-80"
              />
            </FilterDisclosure>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ChipGroup
              label="Quick ranges"
              options={quickRanges.map((range) => ({ id: range.label, label: range.label }))}
              value={quickRanges.find((range) => from === range.from && to === range.to)?.label}
              onChange={(id) => {
                const range = quickRanges.find((item) => item.label === id)
                if (range) url.set({ from: range.from, to: range.to })
              }}
            />
            {!isDefaultView && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => url.clear(FILTER_KEYS)}
                leftIcon={<FilterXIcon size={15} />}
              >
                Reset filters
              </Button>
            )}
          </div>
        </div>

        <MonitoringSummary filters={filters} singleDay={singleDay} />

        <DataTable
          caption="Attendance records"
          columns={columns}
          rows={attendances.data?.data}
          rowKey={(row) => row.id}
          renderMobileItem={(row) => (
            <button
              type="button"
              onClick={() => setSelected(row)}
              aria-label={`View photo from ${row.employee?.fullName} on ${formatDate(row.workDate)}`}
              className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2"
            >
              <Avatar name={row.employee?.fullName ?? '?'} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-900">{row.employee?.fullName}</span>
                <span className="block truncate text-xs text-slate-500">
                  {row.employee?.department.name} · {row.employee?.employeeNumber}
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <StatusBadge status={row.status} size="sm" />
                  <span className="text-xs text-slate-500 tabular-nums">
                    {formatDate(row.workDate)} · {formatTime(row.checkInAt)} WIB
                  </span>
                </span>
              </span>
              <ImageIcon size={18} className="shrink-0 text-slate-400" />
            </button>
          )}
          isLoading={attendances.isPending}
          isError={attendances.isError}
          error={attendances.error}
          onRetry={attendances.refetch}
          sort={sort}
          onSortChange={(next) => url.set({ sort: next === DEFAULT_SORT ? null : next })}
          sortOptions={SORT_OPTIONS}
          skeletonRows={10}
          empty={
            isDefaultView ? (
              <EmptyState
                icon={<HourglassIcon size={20} />}
                title="No check-ins yet today"
                description="Records appear here as employees submit their attendance."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => url.set({ from: addDays(today, -1), to: addDays(today, -1) })}
                  >
                    View yesterday
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<FilterXIcon size={20} />}
                title="No attendance matches these filters"
                description={`Nothing found between ${formatDate(filters.from ?? today)} and ${formatDate(filters.to ?? today)}.`}
                action={
                  <Button variant="secondary" size="sm" onClick={() => url.clear(FILTER_KEYS)}>
                    Reset filters
                  </Button>
                }
              />
            )
          }
        />

        {attendances.data && (
          <Pagination
            meta={attendances.data.meta}
            noun={attendances.data.meta.total === 1 ? 'record' : 'records'}
            onPageChange={(next) => url.set({ page: next })}
          />
        )}
      </Card>

      <AttendanceDetailModal attendance={selected} onClose={() => setSelected(null)} />
    </>
  )
}
