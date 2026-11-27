import type { ReactNode } from 'react'
import { isAppException } from '@/core/handler/exception'
import { cn } from '@/common/lib/cn'
import { Button } from '@/presentation/components/ui/button'
import { AlertTriangleIcon, CloudOffIcon, InboxIcon, RefreshIcon } from '@/presentation/components/ui/icons'

function StateFrame({
  icon,
  iconClassName,
  title,
  description,
  action,
  compact,
  className,
  role,
}: {
  icon: ReactNode
  iconClassName: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
  role?: 'alert' | 'status'
}) {
  return (
    <div
      role={role}
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-2 px-4 py-8' : 'gap-3 px-6 py-14',
        className,
      )}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-xl ring-1 ring-inset',
          compact ? 'size-10' : 'size-12',
          iconClassName,
        )}
      >
        {icon}
      </span>
      <div className="max-w-sm">
        <p className="text-[15px] font-semibold text-slate-900">{title}</p>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  compact,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  compact?: boolean
  className?: string
}) {
  return (
    <StateFrame
      icon={icon ?? <InboxIcon size={22} />}
      iconClassName="bg-slate-50 text-slate-500 ring-line"
      title={title}
      description={description}
      action={action}
      compact={compact}
      className={className}
    />
  )
}

export function ErrorState({
  error,
  onRetry,
  title,
  compact,
  className,
}: {
  error?: unknown
  onRetry?: () => void
  title?: string
  compact?: boolean
  className?: string
}) {
  const offline = isAppException(error) && error.code === 'NETWORK_ERROR'
  const requestId = isAppException(error) ? error.requestId : null
  return (
    <StateFrame
      role="alert"
      icon={offline ? <CloudOffIcon size={22} /> : <AlertTriangleIcon size={22} />}
      iconClassName="bg-rose-50 text-rose-600 ring-rose-200"
      title={title ?? (offline ? 'Cannot reach the server' : 'Something went wrong')}
      description={
        <>
          {offline
            ? 'Check your connection. The data will load once the server is reachable again.'
            : 'We couldn’t load this data. Please try again in a moment.'}
          {requestId && (
            <span className="mt-2 block font-mono text-2xs text-slate-400">Request ID: {requestId}</span>
          )}
        </>
      }
      action={
        onRetry && (
          <Button variant="secondary" size="sm" leftIcon={<RefreshIcon size={15} />} onClick={onRetry}>
            Try again
          </Button>
        )
      }
      compact={compact}
      className={className}
    />
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('block animate-pulse rounded-md bg-slate-200/70', className)} />
}

export function LoadingBlock({ label = 'Loading', children, className }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  )
}
