import type { Employee } from '@/data/models/employee.model'
import { addDays } from '@/common/lib/datetime'

export interface EmployeeFormValues {
  employeeNumber: string
  fullName: string
  email: string
  phone: string
  position: string
  departmentId: string
  hireDate: string
  password: string
}

export type EmployeeFormErrors = Partial<Record<keyof EmployeeFormValues, string>>

export const emptyEmployeeForm: EmployeeFormValues = {
  employeeNumber: '',
  fullName: '',
  email: '',
  phone: '',
  position: '',
  departmentId: '',
  hireDate: '',
  password: '',
}

export function toFormValues(employee: Employee): EmployeeFormValues {
  return {
    employeeNumber: employee.employeeNumber,
    fullName: employee.fullName,
    email: employee.email,
    phone: employee.phone ?? '',
    position: employee.position,
    departmentId: employee.department.id,
    hireDate: employee.hireDate,
    password: '',
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMPLOYEE_NUMBER = /^[A-Za-z0-9-]{3,20}$/
const PHONE = /^\+?\d{8,20}$/

export function validateEmployeeForm(
  values: EmployeeFormValues,
  mode: 'create' | 'edit',
  today: string,
): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {}
  const number = values.employeeNumber.trim()
  const name = values.fullName.trim()
  const position = values.position.trim()

  if (!number) errors.employeeNumber = 'Employee number is required.'
  else if (!EMPLOYEE_NUMBER.test(number)) errors.employeeNumber = 'Use 3–20 letters, digits or dashes.'

  if (!name) errors.fullName = 'Full name is required.'
  else if (name.length < 2 || name.length > 150) errors.fullName = 'Use 2–150 characters.'

  if (!values.email.trim()) errors.email = 'Email is required.'
  else if (!EMAIL.test(values.email.trim()) || values.email.length > 255) errors.email = 'Enter a valid email address.'

  if (values.phone.trim() && !PHONE.test(values.phone.trim()))
    errors.phone = 'Use 8–20 digits, optionally starting with +.'

  if (!position) errors.position = 'Position is required.'
  else if (position.length < 2 || position.length > 100) errors.position = 'Use 2–100 characters.'

  if (!values.departmentId) errors.departmentId = 'Choose a department.'

  if (!values.hireDate) errors.hireDate = 'Hire date is required.'
  else if (values.hireDate > addDays(today, 365)) errors.hireDate = 'Hire date can’t be more than a year ahead.'

  if (mode === 'create') {
    if (!values.password) errors.password = 'Set an initial password.'
    else if (values.password.length < 8 || values.password.length > 128)
      errors.password = 'Use 8–128 characters.'
    else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password))
      errors.password = 'Include at least one letter and one digit.'
  }

  return errors
}
