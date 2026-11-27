import type { ReactNode } from 'react'
import type { AttendanceStatus } from '@/data/models/attendance.model'
import type { EmployeeStatus } from '@/data/models/employee.model'
import { cn } from '@/common/lib/cn'
import { CheckCircleIcon, ClockIcon, HourglassIcon, MinusCircleIcon } from '@/presentation/components/ui/icons'

export type BadgeTone = 'success' | 'warning' | 'neutral' | 'danger' | 'brand'

const tones: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  danger: 'bg-rose-50 text-rose-800 ring-rose-600/20',
  brand: 'bg-brand-50 text-brand-800 ring-brand-600/20',
}

export function Badge({
  tone = 'neutral',
  icon,
  children,
  size = 'md',
  className,
}: {
  tone?: BadgeTone
  icon?: ReactNode
  children: ReactNode
  size?: 'sm' | 'md'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap ring-1 ring-inset',
        size === 'sm' ? 'px-2 py-0.5 text-2xs' : 'px-2.5 py-0.5 text-xs leading-5',
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}

export type StatusKind = AttendanceStatus | EmployeeStatus | 'NOT_CHECKED_IN'

const statusConfig: Record<StatusKind, { label: string; tone: BadgeTone; Icon: typeof CheckCircleIcon }> = {
  ON_TIME: { label: 'On time', tone: 'success', Icon: CheckCircleIcon },
  LATE: { label: 'Late', tone: 'warning', Icon: ClockIcon },
  ACTIVE: { label: 'Active', tone: 'success', Icon: CheckCircleIcon },
  INACTIVE: { label: 'Inactive', tone: 'neutral', Icon: MinusCircleIcon },
  NOT_CHECKED_IN: { label: 'Not checked in', tone: 'neutral', Icon: HourglassIcon },
}

export function StatusBadge({ status, size, className }: { status: StatusKind; size?: 'sm' | 'md'; className?: string }) {
  const { label, tone, Icon } = statusConfig[status]
  return (
    <Badge tone={tone} size={size} icon={<Icon size={size === 'sm' ? 12 : 14} strokeWidth={2} />} className={className}>
      {label}
    </Badge>
  )
}
