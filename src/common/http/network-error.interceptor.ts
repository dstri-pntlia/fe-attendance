import { type AxiosInstance, isAxiosError } from 'axios'
import { AppException, type ApiErrorCode } from '@/core/handler/exception'

interface ErrorBody {
  statusCode?: number
  code?: ApiErrorCode
  message?: string
}

const isErrorBody = (data: unknown): data is ErrorBody =>
  typeof data === 'object' && data !== null && typeof (data as ErrorBody).code === 'string'

export function toAppException(error: unknown): AppException {
  if (error instanceof AppException) return error

  if (isAxiosError(error)) {
    const response = error.response
    if (!response) {
      return new AppException({ status: 0, code: 'NETWORK_ERROR', message: 'Cannot reach the server.' })
    }

    const requestId = (response.headers['x-request-id'] as string | undefined) ?? null
    const body = response.data
    if (isErrorBody(body)) {
      return new AppException({
        status: response.status,
        code: body.code as ApiErrorCode,
        message: body.message?.trim() || 'Something went wrong. Please try again.',
        requestId,
      })
    }

    return new AppException({
      status: response.status,
      code: response.status >= 500 ? 'INTERNAL_ERROR' : 'UNKNOWN_ERROR',
      message: 'Something went wrong. Please try again.',
      requestId,
    })
  }

  return new AppException({ status: 0, code: 'UNKNOWN_ERROR', message: 'Something went wrong. Please try again.' })
}

export function registerNetworkErrorInterceptor(client: AxiosInstance): void {
  client.interceptors.response.use(undefined, (error: unknown) => Promise.reject(toAppException(error)))
}
