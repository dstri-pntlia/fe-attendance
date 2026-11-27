import type { ListMeta } from '@/core/types/api'
import { cn } from '@/common/lib/cn'
import { pageWindow } from '@/common/lib/pagination'
import { buttonClasses } from '@/presentation/components/ui/button-styles'
import { ChevronLeftIcon, ChevronRightIcon } from '@/presentation/components/ui/icons'

export function Pagination({
  meta,
  onPageChange,
  noun = 'results',
  className,
}: {
  meta: ListMeta
  onPageChange: (page: number) => void
  noun?: string
  className?: string
}) {
  const { page, limit, total, totalPages } = meta
  if (total === 0) return null
  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, total)

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-col items-center justify-between gap-2 border-t border-line px-4 py-3 sm:flex-row sm:gap-3 sm:px-5',
        className,
      )}
    >
      <p className="text-[13px] text-slate-500">
        Showing <span className="font-medium text-slate-700 tabular-nums">{start}</span>–
        <span className="font-medium text-slate-700 tabular-nums">{end}</span> of{' '}
        <span className="font-medium text-slate-700 tabular-nums">{total}</span> {noun}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={buttonClasses({ variant: 'secondary', size: 'icon-sm', className: 'sm:border-0 sm:shadow-none' })}
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeftIcon size={16} />
          </button>
          <div className="hidden items-center gap-1 sm:flex">
            {pageWindow(page, totalPages).map((item, index) =>
              item === 'gap' ? (
                <span key={`gap-${index}`} className="px-1 text-slate-400" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={item === page ? 'page' : undefined}
                  aria-label={`Page ${item}`}
                  className={cn(
                    buttonClasses({ variant: 'ghost', size: 'icon-sm' }),
                    'tabular-nums',
                    item === page && 'bg-brand-50 text-brand-800 ring-1 ring-brand-600/20 ring-inset hover:bg-brand-50',
                  )}
                >
                  {item}
                </button>
              ),
            )}
          </div>
          <span className="px-3 text-[13px] text-slate-500 tabular-nums sm:hidden">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className={buttonClasses({ variant: 'secondary', size: 'icon-sm', className: 'sm:border-0 sm:shadow-none' })}
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
          >
            <ChevronRightIcon size={16} />
          </button>
        </div>
      )}
    </nav>
  )
}
