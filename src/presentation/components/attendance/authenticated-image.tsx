import { useEffect, useRef } from 'react'
import { cn } from '@/common/lib/cn'
import type { AttendancePhotoType } from '@/data/models/attendance.model'
import { ImageIcon } from '@/presentation/components/ui/icons'
import { Skeleton } from '@/presentation/components/ui/states'
import { useAttendancePhoto } from '@/presentation/queries/attendance.queries'

export function AuthenticatedImage({
  path,
  alt,
  className,
  type,
}: {
  path: string
  alt: string
  className?: string
  type?: AttendancePhotoType
}) {
  const photo = useAttendancePhoto(path, type)
  const imageRef = useRef<HTMLImageElement>(null)
  const blob = photo.data

  useEffect(() => {
    const image = imageRef.current
    if (!blob || !image) return
    const url = URL.createObjectURL(blob)
    image.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob])

  return (
    <div className={cn('relative overflow-hidden bg-slate-100', className)}>
      {photo.isPending && <Skeleton className="absolute inset-0 rounded-none" />}
      {photo.isError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400">
          <ImageIcon size={24} />
          <span className="text-xs">Photo unavailable</span>
        </div>
      )}
      {blob && <img ref={imageRef} alt={alt} className="size-full object-cover" />}
    </div>
  )
}
