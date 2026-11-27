import { formatBytes } from '@/common/lib/format'

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const ACCEPT_ATTRIBUTE = ACCEPTED_PHOTO_TYPES.join(',')

const MAX_DIMENSION = 1280
const JPEG_QUALITY = 0.8

export interface CapturedPhoto {
  file: File
  previewUrl: string
  width: number
  height: number
  source: 'camera' | 'upload'
}

export function fitWithin(width: number, height: number, max = MAX_DIMENSION) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

export function checkPhotoType(file: File): string | null {
  return (ACCEPTED_PHOTO_TYPES as readonly string[]).includes(file.type)
    ? null
    : 'Choose a JPEG, PNG, or WebP image.'
}

export function checkPhotoSize(file: File): string | null {
  return file.size <= MAX_PHOTO_BYTES
    ? null
    : `This photo is ${formatBytes(file.size)} after compression. The limit is 5 MB.`
}

export function encodeJpeg(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  fileName: string,
): Promise<{ file: File; width: number; height: number }> {
  const { width, height } = fitWithin(sourceWidth, sourceHeight)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return Promise.reject(new Error('Canvas is not supported in this browser.'))
  context.drawImage(source, 0, 0, width, height)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not encode the photo.'))
          return
        }
        resolve({ file: new File([blob], fileName, { type: 'image/jpeg' }), width, height })
      },
      'image/jpeg',
      JPEG_QUALITY,
    )
  })
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This file could not be read as an image.'))
    }
    image.src = url
  })
}

export async function compressImageFile(file: File): Promise<CapturedPhoto> {
  const image = await loadImage(file)
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo'
  const encoded = await encodeJpeg(image, image.naturalWidth, image.naturalHeight, `${baseName}.jpg`)
  return { ...encoded, previewUrl: URL.createObjectURL(encoded.file), source: 'upload' }
}
