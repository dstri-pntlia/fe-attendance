import axios, { type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it } from 'vitest'
import { registerAuthHeaderInterceptor } from '@/common/http/auth-header.interceptor'
import { setAccessToken } from '@/common/http/session-token'

function echoClient() {
  const client = axios.create({ baseURL: 'http://api.test/api/v1' })
  registerAuthHeaderInterceptor(client)
  client.defaults.adapter = async (config: InternalAxiosRequestConfig) => ({
    data: config,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  })
  return client
}

describe('auth header interceptor', () => {
  afterEach(() => setAccessToken(null))

  it('sends credentials on /auth/* only', async () => {
    const client = echoClient()

    const auth = await client.post<InternalAxiosRequestConfig>('/auth/refresh')
    const other = await client.get<InternalAxiosRequestConfig>('/employees')

    expect(auth.data.withCredentials).toBe(true)
    expect(other.data.withCredentials).toBe(false)
  })

  it('adds the bearer token only when signed in', async () => {
    const client = echoClient()

    const anonymous = await client.get<InternalAxiosRequestConfig>('/departments')
    setAccessToken('abc')
    const signedIn = await client.get<InternalAxiosRequestConfig>('/departments')

    expect(anonymous.data.headers.get('Authorization')).toBeUndefined()
    expect(signedIn.data.headers.get('Authorization')).toBe('Bearer abc')
  })
})
