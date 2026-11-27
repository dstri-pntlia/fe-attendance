import { cn } from '@/common/lib/cn'

export function controlClasses(invalid: boolean, className?: string) {
  return cn(
    'w-full min-w-0 rounded-lg border bg-surface text-base text-slate-900 shadow-[0_1px_1px_rgb(15_30_27/0.03)] transition-colors sm:text-sm',
    'placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
    'focus:outline-none focus-visible:outline-none focus:ring-4',
    invalid
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-line-strong hover:border-slate-400 focus:border-brand-500 focus:ring-brand-500/15',
    className,
  )
}
