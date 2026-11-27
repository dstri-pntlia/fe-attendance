import { useEffect, useState } from 'react'
import { useDebounce } from '@/common/hooks/use-debounce'
import { cn } from '@/common/lib/cn'
import { controlClasses } from '@/presentation/components/ui/control-styles'
import { SearchIcon, XIcon } from '@/presentation/components/ui/icons'

export function SearchInput({
  value,
  onChange,
  label,
  placeholder = 'Search…',
  delayMs = 350,
  className,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  delayMs?: number
  className?: string
}) {
  const [draft, setDraft] = useState(value)
  const [committed, setCommitted] = useState(value)
  const debounced = useDebounce(draft, delayMs)

  if (value !== committed) {
    setCommitted(value)
    setDraft(value)
  }

  useEffect(() => {
    if (debounced !== committed) onChange(debounced)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <div className={cn('relative', className)}>
      <SearchIcon size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        aria-label={label}
        value={draft}
        placeholder={placeholder}
        onChange={(event) => setDraft(event.target.value)}
        className={controlClasses(false, 'h-11 pr-11 pl-10 sm:h-10 sm:pr-9 sm:pl-9.5 [&::-webkit-search-cancel-button]:hidden')}
      />
      {draft && (
        <button
          type="button"
          onClick={() => {
            setDraft('')
            onChange('')
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 sm:right-2 sm:size-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <XIcon size={14} />
        </button>
      )}
    </div>
  )
}
