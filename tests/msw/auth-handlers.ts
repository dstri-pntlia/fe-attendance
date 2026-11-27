import { http, HttpResponse } from 'msw'
import type { SessionUser } from '@/data/models/session-user.model'
import { API } from './server'

export const hrUser: SessionUser = {
  id: 'e31ac95b-9697-488a-8840-8da024f8cec8',
  email: 'hr@example.com',
  role: 'HR_ADMIN',
  employee: null,
}

export const employeeUser: SessionUser = {
  id: '0b8c6a3e-6c1e-4b8e-9d0a-2f9f6c1b7a10',
  email: 'budi@example.com',
  role: 'EMPLOYEE',
  employee: { id: '8f2d1c34-5a6b-4c7d-8e9f-0a1b2c3d4e5f', employeeNumber: 'EMP-0001', fullName: 'Budi Santoso' },
}

export const sessionBody = (user: SessionUser, accessToken = 'access-token') => ({
  accessToken,
  expiresIn: 900,
  user,
})

export const apiError = (statusCode: number, code: string, message: string) =>
  HttpResponse.json({ statusCode, code, message, timestamp: '2026-10-09T00:00:00.000Z' }, { status: statusCode })

export const refreshSucceeds = (user: SessionUser) =>
  http.post(`${API}/auth/refresh`, () => HttpResponse.json(sessionBody(user, 'refreshed-token')))

export const refreshRejected = () =>
  http.post(`${API}/auth/refresh`, () => apiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.'))

export const logoutSucceeds = () => http.post(`${API}/auth/logout`, () => new HttpResponse(null, { status: 204 }))
