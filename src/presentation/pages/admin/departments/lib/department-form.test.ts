import { describe, expect, it } from 'vitest'
import { validateDepartmentForm } from './department-form'

describe('validateDepartmentForm', () => {
  it('accepts a valid department, ignoring case and spaces in the code', () => {
    expect(validateDepartmentForm({ code: ' eng ', name: 'Engineering' })).toEqual({})
  })

  it('rejects a bad code and a too-short name', () => {
    expect(validateDepartmentForm({ code: 'E', name: ' x ' })).toEqual({
      code: expect.any(String),
      name: expect.any(String),
    })
    expect(validateDepartmentForm({ code: 'ENG!', name: 'Engineering' })).toHaveProperty('code')
  })
})
