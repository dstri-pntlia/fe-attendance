import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpService } from '@/common/http/http.service'
import { configureSessionHandlers } from '@/common/http/session-refresh'
import { getAccessToken, setAccessToken } from '@/common/http/session-token'
import { AppException } from '@/core/handler/exception'
import { API, server } from '../../../tests/msw/server'

const errorBody = (statusCode: number, code: string, message: string) => ({
  statusCode,
  code,
  message,
  timestamp: '2026-10-09T00:00:00.000Z',
})

function protectedEndpoint() {
  const seen: Array<string | null> = []
  server.use(
    http.get(`${API}/employees`, ({ request }) => {
      const auth = request.headers.get('authorization')
      seen.push(auth)
      return auth === 'Bearer fresh'
        ? HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } })
        : HttpResponse.json(errorBody(401, 'UNAUTHENTICATED', 'Authentication is required.'), { status: 401 })
    }),
  )
  return seen
}

describe('HttpService', () => {
  let httpService: HttpService

  beforeEach(() => {
    httpService = new HttpService()
    setAccessToken(null)
  })

  afterEach(() => configureSessionHandlers(null))

  it('attaches the in-memory bearer token', async () => {
    setAccessToken('fresh')
    const seen = protectedEndpoint()

    await httpService.get('/employees')

    expect(seen).toEqual(['Bearer fresh'])
  })

  it('normalises an API error to its code, message and X-Request-Id', async () => {
    server.use(
      http.post(`${API}/employees`, () =>
        HttpResponse.json(errorBody(409, 'EMPLOYEE_EMAIL_TAKEN', 'Email is already in use.'), {
          status: 409,
          headers: { 'X-Request-Id': 'req-123' },
        }),
      ),
    )

    const error = await httpService.post('/employees', {}).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(AppException)
    expect(error).toMatchObject({
      status: 409,
      kind: 'CONFLICT',
      code: 'EMPLOYEE_EMAIL_TAKEN',
      message: 'Email is already in use.',
      requestId: 'req-123',
    })
  })

  it('reports an unreachable server as NETWORK_ERROR', async () => {
    server.use(http.get(`${API}/health`, () => HttpResponse.error()))

    const error = await httpService.get('/health').catch((e: unknown) => e)

    expect(error).toMatchObject({ status: 0, kind: 'NETWORK', code: 'NETWORK_ERROR' })
  })

  it('on 401 refreshes once for parallel requests, then retries each once', async () => {
    setAccessToken('stale')
    const seen = protectedEndpoint()
    const refresh = vi.fn(async () => {
      setAccessToken('fresh')
      return 'fresh'
    })
    const onExpired = vi.fn()
    configureSessionHandlers({ refresh, onExpired })

    const results = await Promise.all([
      httpService.get('/employees'),
      httpService.get('/employees'),
      httpService.get('/employees'),
    ])

    expect(results.map((r) => r.status)).toEqual([200, 200, 200])
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(onExpired).not.toHaveBeenCalled()
    expect(seen.filter((auth) => auth === 'Bearer stale')).toHaveLength(3)
    expect(seen.filter((auth) => auth === 'Bearer fresh')).toHaveLength(3)
  })

  it('expires the session and rejects with the original 401 when refresh fails', async () => {
    setAccessToken('stale')
    const seen = protectedEndpoint()
    const refresh = vi.fn(() =>
      Promise.reject(new AppException({ status: 401, code: 'INVALID_REFRESH_TOKEN', message: 'Expired.' })),
    )
    const onExpired = vi.fn()
    configureSessionHandlers({ refresh, onExpired })

    const error = await httpService.get('/employees').catch((e: unknown) => e)

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHENTICATED' })
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(onExpired).toHaveBeenCalledTimes(1)
    expect(seen).toEqual(['Bearer stale'])
  })

  it('retries only once: a second 401 after refreshing is final', async () => {
    setAccessToken('stale')
    server.use(
      http.get(`${API}/employees`, () =>
        HttpResponse.json(errorBody(401, 'UNAUTHENTICATED', 'Authentication is required.'), { status: 401 }),
      ),
    )
    const refresh = vi.fn(async () => {
      setAccessToken('still-rejected')
      return 'still-rejected'
    })
    configureSessionHandlers({ refresh, onExpired: vi.fn() })

    const error = await httpService.get('/employees').catch((e: unknown) => e)

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHENTICATED' })
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('never refreshes for a failed login', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(errorBody(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'), { status: 401 }),
      ),
    )
    const refresh = vi.fn(async () => 'unused')
    configureSessionHandlers({ refresh, onExpired: vi.fn() })

    const error = await httpService.post('/auth/login', { email: 'a@b.co', password: 'x' }).catch((e: unknown) => e)

    expect(error).toMatchObject({ code: 'INVALID_CREDENTIALS' })
    expect(refresh).not.toHaveBeenCalled()
    expect(getAccessToken()).toBeNull()
  })
})
