import { describe, expect, it } from 'vitest'
import { resolveApiPath } from '@/common/http/resolve-api-path'

describe('resolveApiPath', () => {
  it('resolves photoUrl against the API origin without doubling /api/v1', () => {
    expect(resolveApiPath('/api/v1/attendances/abc/photo', 'http://localhost:8080')).toBe(
      'http://localhost:8080/api/v1/attendances/abc/photo',
    )
  })

  it('defaults to the origin of VITE_API_BASE_URL', () => {
    expect(resolveApiPath('/api/v1/attendances/abc/photo')).toBe('http://api.test/api/v1/attendances/abc/photo')
  })
})
