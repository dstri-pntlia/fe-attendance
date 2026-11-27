import { QueryClient } from '@tanstack/react-query'
import { isAppException } from '@/core/handler/exception'

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isAppException(error) && error.status >= 400 && error.status < 500) return false
  return failureCount < 1
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  })
}
