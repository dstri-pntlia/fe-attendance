import { describe, expect, it } from 'vitest'
import { describeCheckInError } from '@/presentation/pages/attendance/lib/check-in-errors'
import { AppException } from '@/core/handler/exception'
import { checkPhotoSize, checkPhotoType, fitWithin, MAX_PHOTO_BYTES } from '@/presentation/pages/attendance/lib/photo'

describe('photo helpers', () => {
  it('scales the long edge down to 1280px and never up', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 1280, height: 960 })
    expect(fitWithin(3024, 4032)).toEqual({ width: 960, height: 1280 })
    expect(fitWithin(640, 480)).toEqual({ width: 640, height: 480 })
  })

  it('accepts only JPEG, PNG and WebP', () => {
    expect(checkPhotoType(new File([''], 'a.jpg', { type: 'image/jpeg' }))).toBeNull()
    expect(checkPhotoType(new File([''], 'a.webp', { type: 'image/webp' }))).toBeNull()
    expect(checkPhotoType(new File([''], 'a.gif', { type: 'image/gif' }))).not.toBeNull()
  })

  it('rejects files over 5 MB', () => {
    const big = new File([new Uint8Array(MAX_PHOTO_BYTES + 1)], 'big.jpg', { type: 'image/jpeg' })
    expect(checkPhotoSize(big)).toMatch(/limit is 5 MB/)
  })
})

describe('describeCheckInError', () => {
  it('flags a duplicate check-in so the page refreshes today’s status', () => {
    const view = describeCheckInError(
      new AppException({ status: 409, code: 'ATTENDANCE_ALREADY_SUBMITTED', message: 'x' }),
    )
    expect(view.alreadySubmitted).toBe(true)
    expect(view.message).toBe('You have already checked in today.')
  })

  it('maps file errors onto the photo field', () => {
    const view = describeCheckInError(new AppException({ status: 413, code: 'FILE_TOO_LARGE', message: 'x' }))
    expect(view.photo).toMatch(/5 MB/)
    expect(view.message).toBeNull()
  })

  it('shows validation failures as a form-level message', () => {
    const view = describeCheckInError(
      new AppException({
        status: 400,
        code: 'VALIDATION_FAILED',
        message: 'notes must be shorter than or equal to 500 characters',
      }),
    )
    expect(view.message).toBe('notes must be shorter than or equal to 500 characters')
    expect(view.notes).toBeUndefined()
  })
})
