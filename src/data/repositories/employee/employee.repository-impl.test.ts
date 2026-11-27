import { isLeft, isRight } from 'fp-ts/Either'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import type IEmployeeRepository from '@/domain/repositories/employee/employee-repository'
import { apiError } from '../../../../tests/msw/auth-handlers'
import { API, server } from '../../../../tests/msw/server'

const repository = () => container.resolve<IEmployeeRepository>(TOKENS.EmployeeRepository)

describe('EmployeeRepository (resolved from the container)', () => {
  it('sends list filters as query params and wraps the envelope in Right', async () => {
    let query: URLSearchParams | null = null
    server.use(
      http.get(`${API}/employees`, ({ request }) => {
        query = new URL(request.url).searchParams
        return HttpResponse.json({ data: [], meta: { page: 2, limit: 10, total: 11, totalPages: 2 } })
      }),
    )

    const result = await repository().list({ page: 2, limit: 10, search: 'budi', status: 'ACTIVE' })

    expect(isRight(result)).toBe(true)
    if (isRight(result)) expect(result.right.meta.total).toBe(11)
    expect(Object.fromEntries(query!)).toEqual({ page: '2', limit: '10', search: 'budi', status: 'ACTIVE' })
  })

  it('normalises an API error into Left, keeping the backend code', async () => {
    server.use(
      http.post(`${API}/employees`, () => apiError(409, 'EMPLOYEE_EMAIL_TAKEN', 'Email is already in use.')),
    )

    const result = await repository().create({
      employeeNumber: 'EMP-0099',
      fullName: 'Siti Rahma',
      email: 'budi@example.com',
      position: 'Accountant',
      departmentId: '00000000-0000-4000-8000-000000000000',
      hireDate: '2026-10-01',
      password: 'Welcome123',
    })

    expect(isLeft(result)).toBe(true)
    if (isLeft(result)) expect(result.left).toMatchObject({ kind: 'CONFLICT', code: 'EMPLOYEE_EMAIL_TAKEN', status: 409 })
  })
})
