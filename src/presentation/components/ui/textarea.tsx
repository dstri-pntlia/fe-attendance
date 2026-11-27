import type { Ref, TextareaHTMLAttributes } from 'react'
import { cn } from '@/common/lib/cn'
import { controlClasses } from '@/presentation/components/ui/control-styles'
import { useFieldControl } from '@/presentation/components/ui/field-context'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ className, rows = 3, ...props }: TextareaProps) {
  const { invalid, ...wiring } = useFieldControl(props)
  return (
    <textarea
      rows={rows}
      {...props}
      {...wiring}
      className={controlClasses(invalid, cn('resize-y px-3 py-2.5 leading-relaxed', className))}
    />
  )
}
