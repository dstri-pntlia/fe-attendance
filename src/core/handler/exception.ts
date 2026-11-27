export type ApiErrorCode =
  | 'VALIDATION_FAILED'
  | 'INVALID_ID'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_REFRESH_TOKEN'
  | 'CURRENT_PASSWORD_INCORRECT'
  | 'FORBIDDEN'
  | 'EMPLOYEE_PROFILE_REQUIRED'
  | 'NOT_FOUND'
  | 'EMPLOYEE_EMAIL_TAKEN'
  | 'EMPLOYEE_NUMBER_TAKEN'
  | 'ATTENDANCE_ALREADY_SUBMITTED'
  | 'NOT_CHECKED_IN'
  | 'ALREADY_CHECKED_OUT'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_FILE_TYPE'
  | 'CANNOT_DEACTIVATE_SELF'
  | 'DEPARTMENT_NOT_FOUND'
  | 'DEPARTMENT_CODE_TAKEN'
  | 'DEPARTMENT_NAME_TAKEN'
  | 'DEPARTMENT_IN_USE'
  | 'WORK_SCHEDULE_NOT_FOUND'
  | 'WORK_SCHEDULE_NAME_TAKEN'
  | 'WORK_SCHEDULE_IN_USE'
  | 'NOT_A_WORK_DAY'
  | 'TOO_MANY_REQUESTS'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'

export type TAppExceptionKind =
  | 'NETWORK'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION'
  | 'RATE_LIMITED'
  | 'SERVER'
  | 'UNKNOWN'

export type TAppException = {
  kind: TAppExceptionKind
  code: ApiErrorCode
  message: string
  status: number
  requestId?: string | null
}

export function kindFromStatus(status: number): TAppExceptionKind {
  if (status === 0) return 'NETWORK'
  if (status === 401) return 'UNAUTHORIZED'
  if (status === 403) return 'FORBIDDEN'
  if (status === 404) return 'NOT_FOUND'
  if (status === 409) return 'CONFLICT'
  if (status === 429) return 'RATE_LIMITED'
  if (status >= 400 && status < 500) return 'VALIDATION'
  if (status >= 500) return 'SERVER'
  return 'UNKNOWN'
}

export class AppException extends Error implements TAppException {
  readonly kind: TAppExceptionKind
  readonly code: ApiErrorCode
  readonly status: number
  readonly requestId: string | null

  constructor(init: Omit<TAppException, 'kind'> & { kind?: TAppExceptionKind }) {
    super(init.message)
    this.name = 'AppException'
    this.status = init.status
    this.code = init.code
    this.kind = init.kind ?? kindFromStatus(init.status)
    this.requestId = init.requestId ?? null
  }

  toJSON(): TAppException {
    return {
      kind: this.kind,
      code: this.code,
      message: this.message,
      status: this.status,
      requestId: this.requestId,
    }
  }
}

export function isAppException(error: unknown): error is AppException {
  return error instanceof AppException
}

export const UNKNOWN_EXCEPTION: TAppException = {
  kind: 'UNKNOWN',
  code: 'UNKNOWN_ERROR',
  message: 'Something went wrong. Please try again.',
  status: 0,
}

export function fieldForCode<F extends string>(
  error: unknown,
  fields: Partial<Record<ApiErrorCode, F>>,
): F | null {
  return isAppException(error) ? (fields[error.code] ?? null) : null
}
