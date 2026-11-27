import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type RefObject } from 'react'
import { Button } from '@/presentation/components/ui/button'
import { AlertCircleIcon, CameraIcon, ImageIcon, RotateCcwIcon, UploadIcon } from '@/presentation/components/ui/icons'
import { cn } from '@/common/lib/cn'
import { formatBytes } from '@/common/lib/format'
import {
  ACCEPT_ATTRIBUTE,
  checkPhotoSize,
  checkPhotoType,
  compressImageFile,
  encodeJpeg,
  type CapturedPhoto,
} from '@/presentation/pages/attendance/lib/photo'

type Mode = 'camera' | 'upload'
type CameraStatus = 'idle' | 'starting' | 'live' | 'denied' | 'unavailable'

const cameraSupported = () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)

export interface CameraCaptureProps {
  value: CapturedPhoto | null
  onChange: (photo: CapturedPhoto | null) => void
  error?: string
  disabled?: boolean
}

export function CameraCapture({ value, onChange, error, disabled }: CameraCaptureProps) {
  const [mode, setMode] = useState<Mode>(() => (cameraSupported() ? 'camera' : 'upload'))
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>(() => (cameraSupported() ? 'idle' : 'unavailable'))
  const [processing, setProcessing] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const captureInputRef = useRef<HTMLInputElement>(null)
  const errorId = useId()

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }, [])

  useEffect(() => stopStream, [stopStream])

  useEffect(() => {
    if (cameraStatus === 'live' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [cameraStatus])

  useEffect(() => {
    if (!value) return
    const url = value.previewUrl
    return () => URL.revokeObjectURL(url)
  }, [value])

  async function startCamera() {
    setLocalError(null)
    setCameraStatus('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      streamRef.current = stream
      setCameraStatus('live')
    } catch (cause) {
      const denied = cause instanceof DOMException && (cause.name === 'NotAllowedError' || cause.name === 'SecurityError')
      setCameraStatus(denied ? 'denied' : 'unavailable')
    }
  }

  async function capture() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    setProcessing(true)
    try {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-')
      const encoded = await encodeJpeg(video, video.videoWidth, video.videoHeight, `check-in-${stamp}.jpg`)
      const sizeProblem = checkPhotoSize(encoded.file)
      if (sizeProblem) {
        setLocalError(sizeProblem)
        return
      }
      stopStream()
      setCameraStatus('idle')
      onChange({ ...encoded, previewUrl: URL.createObjectURL(encoded.file), source: 'camera' })
    } catch {
      setLocalError('Could not capture a photo. Try again or upload one instead.')
    } finally {
      setProcessing(false)
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return
    setLocalError(null)
    const typeProblem = checkPhotoType(file)
    if (typeProblem) {
      setLocalError(typeProblem)
      return
    }
    setProcessing(true)
    try {
      const photo = await compressImageFile(file)
      const sizeProblem = checkPhotoSize(photo.file)
      if (sizeProblem) {
        URL.revokeObjectURL(photo.previewUrl)
        setLocalError(sizeProblem)
        return
      }
      onChange(photo)
    } catch (cause) {
      setLocalError(cause instanceof Error ? cause.message : 'This file could not be read as an image.')
    } finally {
      setProcessing(false)
    }
  }

  function switchMode(next: Mode) {
    if (next === mode) return
    stopStream()
    if (cameraStatus === 'live' || cameraStatus === 'starting') setCameraStatus('idle')
    setLocalError(null)
    setMode(next)
  }

  function retake() {
    setLocalError(null)
    onChange(null)
    if (mode === 'camera' && cameraStatus === 'idle') void startCamera()
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (!disabled) void handleFile(event.dataTransfer.files[0])
  }

  const shownError = localError ?? error

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Photo source" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:inline-flex">
        {(
          [
            ['camera', 'Camera', CameraIcon],
            ['upload', 'Upload file', UploadIcon],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => switchMode(key)}
            aria-pressed={mode === key}
            disabled={disabled || Boolean(value)}
            className={cn(
              'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:opacity-50 sm:min-h-8 sm:text-[13px]',
              mode === key ? 'bg-surface text-slate-900 shadow-card' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      <div
        aria-describedby={shownError ? errorId : undefined}
        className={cn(
          'relative overflow-hidden rounded-2xl border bg-slate-50 transition-colors',
          shownError && !value ? 'border-rose-300' : 'border-line',
        )}
      >
        {value ? (
          <figure className="relative">
            <img
              src={value.previewUrl}
              alt="Preview of your check-in photo"
              className="aspect-[4/3] w-full bg-slate-900 object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 bg-gradient-to-t from-slate-950/75 to-transparent p-4 pt-12">
              <div className="text-white">
                <p className="text-sm font-medium">
                  {value.source === 'camera' ? 'Captured with camera' : 'Uploaded image'}
                </p>
                <p className="text-xs text-white/75 tabular-nums">
                  JPEG · {value.width}×{value.height} · {formatBytes(value.file.size)}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={retake}
                disabled={disabled}
                leftIcon={<RotateCcwIcon size={15} />}
              >
                {value.source === 'camera' ? 'Retake' : 'Choose another'}
              </Button>
            </figcaption>
          </figure>
        ) : mode === 'camera' ? (
          <CameraPanel
            status={cameraStatus}
            videoRef={videoRef}
            processing={processing}
            disabled={disabled}
            onStart={() => void startCamera()}
            onCapture={() => void capture()}
            onUseFile={() => captureInputRef.current?.click()}
            onSwitchToUpload={() => switchMode('upload')}
          />
        ) : (
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              'm-2 flex aspect-[4/3] flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 text-center transition-colors sm:aspect-[16/9]',
              dragging ? 'border-brand-400 bg-brand-50' : 'border-line-strong bg-surface',
            )}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
              {processing ? <span className="size-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" /> : <ImageIcon size={22} />}
            </span>
            <div>
              <p className="text-sm font-medium text-slate-800">
                {processing ? 'Optimising photo…' : 'Drag a photo here, or browse your files'}
              </p>
              <p className="mt-1 text-[13px] text-slate-500">JPEG, PNG or WebP · up to 5 MB · resized to 1280px</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || processing}
              leftIcon={<UploadIcon size={15} />}
            >
              Browse files
            </Button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      <input
        ref={captureInputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        capture="user"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          void handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      {shownError && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-[13px] text-rose-700">
          <AlertCircleIcon size={15} className="mt-px shrink-0" />
          {shownError}
        </p>
      )}
    </div>
  )
}

function CameraPanel({
  status,
  videoRef,
  processing,
  disabled,
  onStart,
  onCapture,
  onUseFile,
  onSwitchToUpload,
}: {
  status: CameraStatus
  videoRef: RefObject<HTMLVideoElement | null>
  processing: boolean
  disabled?: boolean
  onStart: () => void
  onCapture: () => void
  onUseFile: () => void
  onSwitchToUpload: () => void
}) {
  if (status === 'live') {
    return (
      <div className="relative bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Live camera preview"
          className="aspect-[4/3] w-full -scale-x-100 object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-[28px] border border-white/25 sm:inset-10"
        />
        <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-slate-950/70 to-transparent pt-10 pb-5">
          <button
            type="button"
            onClick={onCapture}
            disabled={processing || disabled}
            aria-label="Take photo"
            className="group flex size-16 items-center justify-center rounded-full bg-white/25 ring-4 ring-white/80 transition-transform active:scale-95 disabled:opacity-60"
          >
            <span className="size-12 rounded-full bg-white transition-colors group-hover:bg-brand-50" />
          </button>
        </div>
      </div>
    )
  }

  const blocked = status === 'denied' || status === 'unavailable'
  return (
    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-4 px-6 text-center sm:aspect-[16/9]">
      <span
        className={cn(
          'flex size-14 items-center justify-center rounded-2xl ring-1',
          blocked ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-surface text-brand-600 ring-line shadow-card',
        )}
      >
        <CameraIcon size={24} />
      </span>
      {blocked ? (
        <>
          <div className="max-w-sm">
            <p className="text-sm font-medium text-slate-800">
              {status === 'denied' ? 'Camera access was blocked' : 'No camera available'}
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              {status === 'denied'
                ? 'Allow camera access in your browser settings, or add a photo another way.'
                : 'This browser or device can’t open a camera here. You can still add a photo.'}
            </p>
          </div>
          <div className="flex w-full max-w-xs flex-col gap-2 sm:w-auto sm:flex-row sm:justify-center">
            <Button size="sm" onClick={onUseFile} leftIcon={<CameraIcon size={15} />} disabled={disabled}>
              Use device camera
            </Button>
            <Button variant="secondary" size="sm" onClick={onSwitchToUpload} disabled={disabled}>
              Upload a file
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="max-w-sm">
            <p className="text-sm font-medium text-slate-800">Take a quick photo at your workspace</p>
            <p className="mt-1 text-[13px] text-slate-500">
              Your browser will ask for camera permission. Nothing is recorded until you take the photo.
            </p>
          </div>
          <Button onClick={onStart} isLoading={status === 'starting'} loadingText="Opening camera…" disabled={disabled}>
            Turn on camera
          </Button>
        </>
      )}
    </div>
  )
}
