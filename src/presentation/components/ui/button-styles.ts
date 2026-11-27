import { cn } from '@/common/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'subtle'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white shadow-card hover:bg-brand-700 active:bg-brand-800',
  secondary:
    'border border-line-strong bg-surface text-slate-700 shadow-card hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200/70',
  subtle: 'bg-brand-50 text-brand-700 hover:bg-brand-100 active:bg-brand-200/70',
  danger: 'bg-rose-600 text-white shadow-card hover:bg-rose-700 active:bg-rose-800',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-10 px-3.5 text-sm sm:h-8 sm:px-3 sm:text-[13px]',
  md: 'h-11 px-4 text-[15px] sm:h-10 sm:text-sm',
  lg: 'h-12 px-5 text-base sm:text-[15px]',
  icon: 'size-11 sm:size-10',
  'icon-sm': 'size-10 sm:size-8',
}

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className)
}
