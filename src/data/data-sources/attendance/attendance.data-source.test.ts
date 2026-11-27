import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { HttpService } from '@/common/http/http.service'
import { setAccessToken } from '@/common/http/session-token'
import { AttendanceDataSource } from '@/data/data-sources/attendance/attendance.data-source'
import { API, server } from '../../../../tests/msw/server'

const record = {
  id: 'c7e4b2a1-3d5f-4e6a-8b9c-1d2e3f4a5b6c',
  workDate: '2026-10-09',
  checkInAt: '2026-10-09T01:42:10.000Z',
  checkOutAt: null,
  status: 'ON_TIME',
  notes: 'Sprint work',
  photoUrl: '/api/v1/attendances/c7e4b2a1-3d5f-4e6a-8b9c-1d2e3f4a5b6c/photo',
}

const dataSource = () => new AttendanceDataSource(new HttpService())
const photo = () => new File([new Uint8Array([255, 216, 255])], 'photo.jpg', { type: 'image/jpeg' })

describe('AttendanceDataSource', () => {
  it('posts check-in as multipart with photo, notes and client time', async () => {
    let fields: Record<string, string> = {}
    server.use(
      http.post(`${API}/attendances/check-in`, async ({ request }) => {
        const form = await request.formData()
        fields = Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === 'string' ? v : `file:${v.type}`]))
        return HttpResponse.json(record, { status: 201 })
      }),
    )

    const result = await dataSource().checkIn({ photo: photo(), notes: 'Sprint work', clientReportedAt: '2026-10-09T01:42:00.000Z' })

    expect(result.id).toBe(record.id)
    expect(fields).toEqual({ photo: 'file:image/jpeg', notes: 'Sprint work', clientReportedAt: '2026-10-09T01:42:00.000Z' })
  })

  it('sends only the photo on check-out (the wire DTO has no other fields)', async () => {
    let keys: string[] = []
    server.use(
      http.post(`${API}/attendances/check-out`, async ({ request }) => {
        keys = [...(await request.formData()).keys()]
        return HttpResponse.json({ ...record, checkOutAt: '2026-10-09T10:00:00.000Z' })
      }),
    )

    await dataSource().checkOut({ photo: photo() })

    expect(keys).toEqual(['photo'])
  })

  it('fetches photoUrl against the API origin with the bearer token, as a blob', async () => {
    let auth: string | null = null
    server.use(
      http.get('http://api.test/api/v1/attendances/:id/photo', ({ request }) => {
        auth = request.headers.get('authorization')
        return new HttpResponse(new Uint8Array([255, 216, 255]), { headers: { 'Content-Type': 'image/jpeg' } })
      }),
    )
    setAccessToken('token-1')

    const blob = await dataSource().getPhoto(record.photoUrl)

    expect(blob.size).toBe(3)
    expect(auth).toBe('Bearer token-1')
    setAccessToken(null)
  })

  it('selects the check-out photo with ?type=checkout and omits the param otherwise', async () => {
    const seen: (string | null)[] = []
    server.use(
      http.get('http://api.test/api/v1/attendances/:id/photo', ({ request }) => {
        seen.push(new URL(request.url).searchParams.get('type'))
        return new HttpResponse(new Uint8Array([255, 216, 255]), { headers: { 'Content-Type': 'image/jpeg' } })
      }),
    )

    await dataSource().getPhoto(record.photoUrl, 'checkout')
    await dataSource().getPhoto(record.photoUrl)

    expect(seen).toEqual(['checkout', null])
  })
})
