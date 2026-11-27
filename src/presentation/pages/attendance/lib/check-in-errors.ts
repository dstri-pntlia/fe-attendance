import { isAppException } from '@/core/handler/exception'

export interface CheckInErrorView {
  message: string | null
  photo?: string
  notes?: string
  requestId?: string | null
  alreadySubmitted: boolean
}

function describeSharedError(error: unknown, action: 'check in' | 'check out'): CheckInErrorView | null {
  if (!isAppException(error)) {
    return { message: 'Something went wrong. Please try again.', alreadySubmitted: false }
  }
  switch (error.code) {
    case 'FILE_TOO_LARGE':
      return {
        message: null,
        photo: 'This photo is larger than 5 MB. Retake it or choose a smaller image.',
        alreadySubmitted: false,
      }
    case 'UNSUPPORTED_FILE_TYPE':
      return { message: null, photo: 'The photo must be a JPEG, PNG, or WebP image.', alreadySubmitted: false }
    case 'EMPLOYEE_PROFILE_REQUIRED':
    case 'FORBIDDEN':
      return { message: 'Your account can’t submit attendance. Please contact HR.', alreadySubmitted: false }
    case 'NETWORK_ERROR':
      return {
        message: 'Cannot reach the server. Your photo is still here, so you can try again.',
        alreadySubmitted: false,
      }
    case 'VALIDATION_FAILED':
      return { message: error.message, alreadySubmitted: false }
    case 'NOT_A_WORK_DAY':
      return { message: 'Today is not a work day in your schedule, so there is no attendance to submit.', alreadySubmitted: false }
    default:
      return error.code === 'ATTENDANCE_ALREADY_SUBMITTED' ||
        error.code === 'NOT_CHECKED_IN' ||
        error.code === 'ALREADY_CHECKED_OUT'
        ? null
        : {
            message: `Something went wrong while trying to ${action}. Please try again.`,
            requestId: error.requestId,
            alreadySubmitted: false,
          }
  }
}

export function describeCheckInError(error: unknown): CheckInErrorView {
  const shared = describeSharedError(error, 'check in')
  if (shared) return shared
  if (isAppException(error) && error.code === 'ATTENDANCE_ALREADY_SUBMITTED') {
    return { message: 'You have already checked in today.', alreadySubmitted: true }
  }
  return { message: 'Something went wrong while submitting. Please try again.', alreadySubmitted: false }
}

export function describeCheckOutError(error: unknown): CheckInErrorView {
  const shared = describeSharedError(error, 'check out')
  if (shared) return shared
  if (isAppException(error) && error.code === 'NOT_CHECKED_IN') {
    return { message: 'You have not checked in today, so there is nothing to check out from.', alreadySubmitted: true }
  }
  if (isAppException(error) && error.code === 'ALREADY_CHECKED_OUT') {
    return { message: 'You have already checked out today.', alreadySubmitted: true }
  }
  return { message: 'Something went wrong while submitting. Please try again.', alreadySubmitted: false }
}
