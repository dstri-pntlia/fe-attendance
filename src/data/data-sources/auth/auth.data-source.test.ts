import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { HttpService } from '@/common/http/http.service'
import { AuthDataSource } from '@/data/data-sources/auth/auth.data-source'
import { apiError } from '../../../../tests/msw/auth-handlers'
import { API, server } from '../../../../tests/msw/server'

const dataSource = () => new AuthDataSource(new HttpService())

describe('AuthDataSource.changePassword', () => {
  it('patches /auth/me/password with both passwords and resolves on 204', async () => {
    let body: unknown = null
    server.use(
      http.patch(`${API}/auth/me/password`, async ({ request }) => {
        body = await request.json()
        return new HttpResponse(null, { status: 204 })
      }),
    )

    await expect(
      dataSource().changePassword({ currentPassword: 'Secret123', newPassword: 'NewSecret456' }),
    ).resolves.toBeUndefined()

    expect(body).toEqual({ currentPassword: 'Secret123', newPassword: 'NewSecret456' })
  })

  it('rejects when the current password is wrong', async () => {
    server.use(
      http.patch(`${API}/auth/me/password`, () =>
        apiError(400, 'CURRENT_PASSWORD_INCORRECT', 'Current password is incorrect.'),
      ),
    )

    await expect(
      dataSource().changePassword({ currentPassword: 'wrong', newPassword: 'NewSecret456' }),
    ).rejects.toMatchObject({ code: 'CURRENT_PASSWORD_INCORRECT' })
  })
})
