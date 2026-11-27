import { describe, expect, it } from 'vitest'
import { emptyEmployeeForm, validateEmployeeForm, type EmployeeFormValues } from '@/presentation/pages/admin/employees/form/employee-form'

const valid: EmployeeFormValues = {
  employeeNumber: 'EMP-0007',
  fullName: 'Siti Rahma',
  email: 'siti@example.com',
  phone: '',
  position: 'Accountant',
  departmentId: 'dept-1',
  hireDate: '2026-10-01',
  password: 'Welcome123',
}

describe('validateEmployeeForm', () => {
  it('accepts a valid new employee', () => {
    expect(validateEmployeeForm(valid, 'create', '2026-10-08')).toEqual({})
  })

  it('requires every mandatory field on create', () => {
    const errors = validateEmployeeForm(emptyEmployeeForm, 'create', '2026-10-08')
    expect(Object.keys(errors).sort()).toEqual(
      ['departmentId', 'email', 'employeeNumber', 'fullName', 'hireDate', 'password', 'position'].sort(),
    )
  })

  it('enforces the password policy on create only', () => {
    expect(validateEmployeeForm({ ...valid, password: 'abcdefgh' }, 'create', '2026-10-08').password).toBeDefined()
    expect(validateEmployeeForm({ ...valid, password: '' }, 'edit', '2026-10-08').password).toBeUndefined()
  })

  it('rejects hire dates more than a year ahead', () => {
    expect(validateEmployeeForm({ ...valid, hireDate: '2027-10-09' }, 'create', '2026-10-08').hireDate).toBeDefined()
  })

  it('validates optional phone format when given', () => {
    expect(validateEmployeeForm({ ...valid, phone: '12ab' }, 'create', '2026-10-08').phone).toBeDefined()
    expect(validateEmployeeForm({ ...valid, phone: '+6281234567890' }, 'create', '2026-10-08').phone).toBeUndefined()
  })
})
