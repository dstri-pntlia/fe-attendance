import type { AxiosInstance } from 'axios'
import { getAccessToken } from '@/common/http/session-token'

export const isAuthRoute = (url: string | undefined): boolean => Boolean(url?.startsWith('/auth/'))

export function registerAuthHeaderInterceptor(client: AxiosInstance): void {
  client.interceptors.request.use((config) => {
    const token = getAccessToken()
    if (token) config.headers.set('Authorization', `Bearer ${token}`)
    config.withCredentials = isAuthRoute(config.url)
    return config
  })
}
