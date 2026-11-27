import { useState } from 'react'
import type { Attendance } from '@/data/models/attendance.model'
import type { IsoDate } from '@/core/types/api'
import { AttendanceDetailModal } from '@/presentation/components/attendance/attendance-detail-modal'
import { Button, ButtonLink } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { ChipGroup } from '@/presentation/components/ui/chip-group'
import { DataTable, type Column } from '@/presentation/components/ui/data-table'
import { DateRangeFilter } from '@/presentation/components/ui/date-range-filter'
import { FilterDisclosure } from '@/presentation/components/ui/filter-disclosure'
import { CameraIcon, EyeIcon, FilterXIcon, HistoryIcon } from '@/presentation/components/ui/icons'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { Pagination } from '@/presentation/components/ui/pagination'
import { EmptyState } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useNow } from '@/common/hooks/use-now'
import { useUrlParams } from '@/common/hooks/use-url-params'
import { addDays, formatDate, formatTime, formatWeekday, startOfMonth, todayInJakarta } from '@/common/lib/datetime'
import { useMyAttendances } from '@/presentation/queries/attendance.queries'

const PAGE_SIZE = 10

function presetsFor(today: IsoDate) {
  return [
    { id: 'all', label: 'All time', from: '', to: '' },
    { id: '7d', label: 'Last 7 days', from: addDays(today, -6), to: today },
    { id: 'month', label: 'This month', from: startOfMonth(today), to: today },
    { id: '30d', label: 'Last 30 days', from: addDays(today, -29), to: today },
  ]
}

export default function HistoryPage() {
  const today = todayInJakarta(useNow(60_000))
  const url = useUrlParams()
  const from = url.get('from')
  const to = url.get('to')
  const page = url.getPage()
  const rangeInvalid = Boolean(from && to && from > to)
  const [selected, setSelected] = useState<Attendance | null>(null)

  const history = useMyAttendances({
    page,
    limit: PAGE_SIZE,
    from: rangeInvalid ? undefined : from || undefined,
    to: rangeInvalid ? undefined : to || undefined,
    sort: 'workDate:desc',
  })

  const presets = presetsFor(today)
  const activePreset = presets.find((preset) => preset.from === from && preset.to === to)?.id
  const filtered = Boolean(from || to)

  const columns: Column<Attendance>[] = [
    {
      id: 'date',
      header: 'Date',
      skeletonClassName: 'w-28',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <span className="hidden w-9 text-xs font-medium text-slate-400 uppercase sm:inline">{formatWeekday(row.workDate)}</span>
          <span className="font-medium whitespace-nowrap text-slate-900">{formatDate(row.workDate)}</span>
        </div>
      ),
    },
    {
      id: 'checkIn',
      header: 'Check-in',
      skeletonClassName: 'w-14',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatTime(row.checkInAt)} WIB</span>,
    },
    {
      id: 'status',
      header: 'Status',
      skeletonClassName: 'w-20',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: 'notes',
      header: 'Note',
      hideBelow: 'lg',
      className: 'max-w-xs',
      skeletonClassName: 'w-48',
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
      header: <span className="sr-only">Actions</span>,
      align: 'right',
      skeletonClassName: 'w-16',
      cell: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSelected(row)}
          leftIcon={<EyeIcon size={15} />}
          aria-label={`View photo and details for ${formatDate(row.workDate)}`}
        >
          <span className="hidden sm:inline">View</span>
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Dashboard', to: '/attendance' }, { label: 'My history' }]}
        title="My attendance history"
        description="Every check-in you’ve submitted, newest first. Open a record to see its photo."
      />

      <Card>
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 xl:flex-row xl:items-start xl:justify-between">
          <ChipGroup
            label="Quick ranges"
            options={presets.map((preset) => ({ id: preset.id, label: preset.label }))}
            value={activePreset}
            onChange={(id) => {
              const preset = presets.find((item) => item.id === id)
              if (preset) url.set({ from: preset.from, to: preset.to })
            }}
          />
          <FilterDisclosure label="Custom date range" activeCount={filtered && !activePreset ? 1 : 0}>
            <DateRangeFilter
              from={from}
              to={to}
              max={today}
              onChange={(range) => url.set({ from: range.from, to: range.to })}
              className="xl:w-80"
            />
          </FilterDisclosure>
        </div>

        <DataTable
          caption="My attendance history"
          columns={columns}
          rows={history.data?.data}
          rowKey={(row) => row.id}
          renderMobileItem={(row) => (
            <button
              type="button"
              onClick={() => setSelected(row)}
              className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2"
            >
              <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-slate-50 ring-1 ring-line">
                <span className="text-2xs font-medium text-slate-500 uppercase">{formatWeekday(row.workDate)}</span>
                <span className="text-sm leading-none font-semibold text-slate-900 tabular-nums">
                  {Number(row.workDate.slice(8))}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900 tabular-nums">
                  {formatTime(row.checkInAt)} WIB
                </span>
                <span className="block truncate text-[13px] text-slate-500">{row.notes ?? 'No note'}</span>
              </span>
              <StatusBadge status={row.status} size="sm" />
            </button>
          )}
          isLoading={history.isPending}
          isError={history.isError}
          error={history.error}
          onRetry={history.refetch}
          skeletonRows={PAGE_SIZE}
          empty={
            filtered ? (
              <EmptyState
                icon={<FilterXIcon size={20} />}
                title="No check-ins in this date range"
                description="Try a wider range, or clear the dates to see your full history."
                action={
                  <Button variant="secondary" size="sm" onClick={() => url.clear(['from', 'to'])}>
                    Clear dates
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<HistoryIcon size={20} />}
                title="No attendance yet"
                description="Once you check in, your records will show up here."
                action={
                  <ButtonLink to="/attendance/check-in" size="sm" leftIcon={<CameraIcon size={15} />}>
                    Check in now
                  </ButtonLink>
                }
              />
            )
          }
        />

        {history.data && (
          <Pagination
            meta={history.data.meta}
            noun={history.data.meta.total === 1 ? 'record' : 'records'}
            onPageChange={(next) => url.set({ page: next })}
          />
        )}
      </Card>

      <AttendanceDetailModal attendance={selected} onClose={() => setSelected(null)} />
    </>
  )
}
