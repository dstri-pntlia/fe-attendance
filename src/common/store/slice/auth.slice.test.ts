import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { getAccessToken } from '@/common/http/session-token'
import { useAppStore } from '@/common/store/app.store'
import type IAuthRepository from '@/domain/repositories/auth/auth-repository'
import {
  apiError,
  employeeUser,
  hrUser,
  logoutSucceeds,
  refreshRejected,
  refreshSucceeds,
  sessionBody,
} from '../../../../tests/msw/auth-handlers'
import { API, server } from '../../../../tests/msw/server'

const auth = () => useAppStore.getState().auth

describe('auth slice', () => {
  it('bootstrap restores the session from the refresh cookie', async () => {
    server.use(refreshSucceeds(hrUser))

    await auth().actions.bootstrap()

    expect(auth().context).toEqual({ user: hrUser, status: 'AUTHENTICATED' })
    expect(getAccessToken()).toBe('refreshed-token')
  })

  it('bootstrap without a valid refresh cookie ends anonymous', async () => {
    server.use(refreshRejected())

    await auth().actions.bootstrap()

    expect(auth().context).toEqual({ user: null, status: 'ANONYMOUS' })
    expect(getAccessToken()).toBeNull()
  })

  it('bootstrap that never reaches the server reports UNREACHABLE', async () => {
    server.use(http.post(`${API}/auth/refresh`, () => HttpResponse.error()))

    await auth().actions.bootstrap()

    expect(auth().context.status).toBe('UNREACHABLE')
  })

  it('login keeps the token in memory and the user in the store', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.json(sessionBody(employeeUser, 'login-token'))))

    const result = await auth().actions.login({ email: 'budi@example.com', password: 'Employee123' })

    expect(result._tag).toBe('Right')
    expect(auth().context).toEqual({ user: employeeUser, status: 'AUTHENTICATED' })
    expect(getAccessToken()).toBe('login-token')
  })

  it('a failed login returns Left with the backend code and stays anonymous', async () => {
    server.use(refreshRejected())
    await auth().actions.bootstrap()
    server.use(http.post(`${API}/auth/login`, () => apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')))

    const result = await auth().actions.login({ email: 'budi@example.com', password: 'wrong' })

    expect(result).toMatchObject({ _tag: 'Left', left: { code: 'INVALID_CREDENTIALS', status: 401 } })
    expect(auth().context.status).toBe('ANONYMOUS')
  })

  it('logout clears the session even if the server cannot be reached', async () => {
    server.use(refreshSucceeds(hrUser))
    await auth().actions.bootstrap()
    server.use(http.post(`${API}/auth/logout`, () => HttpResponse.error()))

    await auth().actions.logout()

    expect(auth().context).toEqual({ user: null, status: 'ANONYMOUS' })
    expect(getAccessToken()).toBeNull()
  })

  it('a 401 the refresh cannot fix ends the session', async () => {
    server.use(refreshSucceeds(hrUser), logoutSucceeds())
    await auth().actions.bootstrap()
    server.use(
      refreshRejected(),
      http.get(`${API}/auth/me`, () => apiError(401, 'UNAUTHENTICATED', 'Authentication is required.')),
    )

    const result = await container.resolve<IAuthRepository>(TOKENS.AuthRepository).me()

    expect(result).toMatchObject({ _tag: 'Left', left: { code: 'UNAUTHENTICATED' } })
    expect(auth().context).toEqual({ user: null, status: 'ANONYMOUS' })
  })
})
