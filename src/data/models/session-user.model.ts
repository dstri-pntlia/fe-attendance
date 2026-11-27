import type { EmployeeSummary } from '@/data/models/employee.model'

export type Role = 'EMPLOYEE' | 'HR_ADMIN'

export interface SessionUser {
  id: string
  email: string
  role: Role
  employee: EmployeeSummary | null
}
