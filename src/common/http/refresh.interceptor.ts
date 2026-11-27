import { type AxiosInstance, isAxiosError } from 'axios'
import { expireSession, refreshSession } from '@/common/http/session-refresh'
import { getAccessToken } from '@/common/http/session-token'

declare module 'axios' {
  interface AxiosRequestConfig {
    _retriedAfterRefresh?: boolean
  }
}

const NO_REFRESH = ['/auth/login', '/auth/refresh', '/auth/logout']

export function registerRefreshInterceptor(client: AxiosInstance): void {
  client.interceptors.response.use(undefined, async (error: unknown) => {
    if (!isAxiosError(error) || error.response?.status !== 401) throw error
    const config = error.config
    if (!config || config._retriedAfterRefresh || NO_REFRESH.includes(config.url ?? '')) throw error

    const current = getAccessToken()
    const alreadyRefreshed = current !== null && config.headers.get('Authorization') !== `Bearer ${current}`

    if (!alreadyRefreshed) {
      try {
        await refreshSession()
      } catch {
        expireSession()
        throw error
      }
    }
    return client.request({ ...config, _retriedAfterRefresh: true })
  })
}
