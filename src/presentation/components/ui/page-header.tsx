import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/common/lib/cn'
import { ChevronLeftIcon, ChevronRightIcon } from '@/presentation/components/ui/icons'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const parent = [...items].reverse().find((item, index) => index > 0 && item.to)
  return (
    <>
      {parent?.to && (
        <Link
          to={parent.to}
          className="-ml-2 inline-flex min-h-10 items-center gap-1 self-start rounded-lg pr-3 pl-1 text-sm font-medium text-slate-600 hover:text-slate-900 sm:hidden"
        >
          <ChevronLeftIcon size={18} />
          {parent.label}
        </Link>
      )}
      <nav aria-label="Breadcrumb" className="hidden sm:block">
        <ol className="flex flex-wrap items-center gap-1 text-[13px] text-slate-500">
          {items.map((item, index) => {
            const last = index === items.length - 1
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-1">
                {item.to && !last ? (
                  <Link to={item.to} className="rounded hover:text-slate-900 hover:underline underline-offset-4">
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={last ? 'page' : undefined} className={cn(last && 'text-slate-700')}>
                    {item.label}
                  </span>
                )}
                {!last && <ChevronRightIcon size={14} className="text-slate-400" />}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}

export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
  eyebrow,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  breadcrumbs?: Crumb[]
  eyebrow?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('mb-5 flex flex-col gap-2 sm:mb-8 sm:gap-3', className)}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <div className="mb-1 text-[13px] font-medium text-brand-700 sm:mb-1.5">{eyebrow}</div>}
          <h1 className="text-[22px] leading-7 font-semibold tracking-tight text-balance text-slate-900 sm:text-[28px] sm:leading-9">
            {title}
          </h1>
          {description && (
            <p className="mt-1 max-w-2xl text-sm text-slate-500 sm:mt-1.5 sm:text-[15px]">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">{actions}</div>
        )}
      </div>
    </header>
  )
}
