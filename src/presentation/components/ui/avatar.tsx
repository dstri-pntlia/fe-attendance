import { cn } from '@/common/lib/cn'
import { initialsOf } from '@/common/lib/format'

const palettes = [
  'bg-brand-100 text-brand-800',
  'bg-sky-100 text-sky-800',
  'bg-violet-100 text-violet-800',
  'bg-amber-100 text-amber-900',
  'bg-rose-100 text-rose-800',
  'bg-lime-100 text-lime-900',
  'bg-slate-200 text-slate-700',
]

const sizes = {
  sm: 'size-8 text-xs',
  md: 'size-9 text-[13px]',
  lg: 'size-12 text-base',
  xl: 'size-16 text-xl',
}

export function Avatar({
  name,
  size = 'md',
  muted = false,
  className,
}: {
  name: string
  size?: keyof typeof sizes
  muted?: boolean
  className?: string
}) {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide select-none',
        muted ? 'bg-slate-100 text-slate-400' : palettes[hash % palettes.length],
        sizes[size],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
