import { useId, type ReactNode } from 'react'
import { cn } from '@/common/lib/cn'
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from '@/presentation/components/ui/icons'
import { Select } from '@/presentation/components/ui/select'
import { ErrorState, LoadingBlock, Skeleton } from '@/presentation/components/ui/states'

type Breakpoint = 'lg' | 'xl'

const hiddenBelow: Record<Breakpoint, string> = {
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
}

export interface Column<T> {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  sortField?: string
  align?: 'left' | 'right'
  hideBelow?: Breakpoint
  className?: string
  skeletonClassName?: string
}

export interface SortOption {
  value: string
  label: string
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[] | undefined
  rowKey: (row: T) => string
  caption: string
  renderMobileItem: (row: T) => ReactNode
  isLoading?: boolean
  isError?: boolean
  error?: unknown
  onRetry?: () => void
  empty: ReactNode
  sort?: string
  onSortChange?: (sort: string) => void
  sortOptions?: SortOption[]
  skeletonRows?: number
  rowClassName?: (row: T) => string | undefined
}

function nextSort(current: string | undefined, field: string): string {
  const [currentField, direction] = (current ?? '').split(':')
  if (currentField !== field) return `${field}:asc`
  return direction === 'asc' ? `${field}:desc` : `${field}:asc`
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  renderMobileItem,
  isLoading,
  isError,
  error,
  onRetry,
  empty,
  sort,
  onSortChange,
  sortOptions,
  skeletonRows = 8,
  rowClassName,
}: DataTableProps<T>) {
  const tableId = useId()
  const [sortField, sortDirection] = (sort ?? '').split(':')

  if (isError) return <ErrorState error={error} onRetry={onRetry} />
  if (!isLoading && rows && rows.length === 0) return <>{empty}</>

  const loading = isLoading || !rows

  if (loading) {
    return (
      <LoadingBlock label={`Loading ${caption.toLowerCase()}`}>
        <ul className="divide-y divide-line md:hidden">
          {Array.from({ length: Math.min(skeletonRows, 6) }, (_, index) => (
            <li key={index} className="flex items-center gap-3 px-4 py-4">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-2/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </li>
          ))}
        </ul>
        <div className="hidden md:block">
          <table className="w-full text-left text-sm">
            <tbody>
              {Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        'border-b border-line px-4 py-4 first:pl-5 last:pr-5',
                        column.hideBelow && hiddenBelow[column.hideBelow],
                      )}
                    >
                      <Skeleton
                        className={cn('h-3.5', column.skeletonClassName ?? 'w-24', column.align === 'right' && 'ml-auto')}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LoadingBlock>
    )
  }

  return (
    <>
      <div className="md:hidden">
        {sortOptions && sortOptions.length > 0 && onSortChange && (
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <label htmlFor={`${tableId}-sort`} className="shrink-0 text-[13px] text-slate-500">
              Sort
            </label>
            <Select
              id={`${tableId}-sort`}
              options={sortOptions}
              value={sort ?? sortOptions[0]?.value}
              onChange={(event) => onSortChange(event.target.value)}
              className="min-w-0 flex-1"
            />
          </div>
        )}
        <ul aria-label={caption} className="divide-y divide-line">
          {rows.map((row) => (
            <li key={rowKey(row)}>{renderMobileItem(row)}</li>
          ))}
        </ul>
      </div>

      <div className="relative hidden overflow-x-auto md:block">
        <table className="w-full min-w-full border-separate border-spacing-0 text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const active = column.sortField !== undefined && column.sortField === sortField
                const ariaSort = active ? (sortDirection === 'desc' ? 'descending' : 'ascending') : undefined
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={ariaSort}
                    className={cn(
                      'border-y border-line bg-slate-50/80 px-4 py-2.5 text-2xs font-semibold tracking-wider text-slate-500 uppercase first:pl-5 last:pr-5',
                      column.align === 'right' && 'text-right',
                      column.hideBelow && hiddenBelow[column.hideBelow],
                      column.className,
                    )}
                  >
                    {column.sortField && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(nextSort(sort, column.sortField as string))}
                        className={cn(
                          '-mx-1 -my-1.5 inline-flex min-h-8 items-center gap-1 rounded px-1 uppercase hover:text-slate-900',
                          active && 'text-slate-900',
                        )}
                      >
                        {column.header}
                        {active ? (
                          sortDirection === 'desc' ? (
                            <ArrowDownIcon size={13} strokeWidth={2.25} />
                          ) : (
                            <ArrowUpIcon size={13} strokeWidth={2.25} />
                          )
                        ) : (
                          <ChevronsUpDownIcon size={13} className="text-slate-400" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className={cn('group transition-colors hover:bg-slate-50/70', rowClassName?.(row))}>
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      'border-b border-line px-4 py-3 align-middle text-slate-700 group-last:border-b-0 first:pl-5 last:pr-5',
                      column.align === 'right' && 'text-right',
                      column.hideBelow && hiddenBelow[column.hideBelow],
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
