import { describe, expect, it } from 'vitest'
import { AppException, type ApiErrorCode } from '@/core/handler/exception'
import { describeCheckInError, describeCheckOutError } from '@/presentation/pages/attendance/lib/check-in-errors'

const apiError = (code: ApiErrorCode, status = 409) => new AppException({ status, code, message: code })

describe('describeCheckOutError', () => {
  it('flags both 409s as stale status so the page refetches today', () => {
    expect(describeCheckOutError(apiError('NOT_CHECKED_IN')).alreadySubmitted).toBe(true)
    expect(describeCheckOutError(apiError('ALREADY_CHECKED_OUT')).alreadySubmitted).toBe(true)
  })

  it('puts file problems on the photo field, not the banner', () => {
    const tooLarge = describeCheckOutError(apiError('FILE_TOO_LARGE', 413))
    expect(tooLarge.message).toBeNull()
    expect(tooLarge.photo).toMatch(/5 MB/)

    const wrongType = describeCheckOutError(apiError('UNSUPPORTED_FILE_TYPE', 415))
    expect(wrongType.message).toBeNull()
    expect(wrongType.photo).toMatch(/JPEG/)
  })

  it('reassures that the captured photo survives a network failure', () => {
    expect(describeCheckOutError(apiError('NETWORK_ERROR', 0)).message).toMatch(/photo is still here/)
  })

  it('names the attempted action in the fallback message', () => {
    expect(describeCheckOutError(apiError('INTERNAL_ERROR', 500)).message).toMatch(/check out/)
    expect(describeCheckInError(apiError('INTERNAL_ERROR', 500)).message).toMatch(/check in/)
  })

  it('does not treat a check-in conflict as a check-out conflict', () => {
    const view = describeCheckOutError(apiError('ATTENDANCE_ALREADY_SUBMITTED'))
    expect(view.message).not.toMatch(/checked out/)
  })
})
