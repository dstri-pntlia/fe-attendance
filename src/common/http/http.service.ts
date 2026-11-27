import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { singleton } from 'tsyringe'
import { registerAuthHeaderInterceptor } from '@/common/http/auth-header.interceptor'
import { registerNetworkErrorInterceptor } from '@/common/http/network-error.interceptor'
import { registerRefreshInterceptor } from '@/common/http/refresh.interceptor'
import { env } from '@/core/constants/env'

@singleton()
export class HttpService {
  private readonly client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: env.apiBaseUrl,
      timeout: 20_000,
      headers: { Accept: 'application/json' },
    })

    registerAuthHeaderInterceptor(this.client)
    registerRefreshInterceptor(this.client)
    registerNetworkErrorInterceptor(this.client)
  }

  get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.get<T>(url, config)
  }

  post<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.post<T>(url, body, config)
  }

  patch<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.patch<T>(url, body, config)
  }

  delete<T = void>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.delete<T>(url, config)
  }
}
