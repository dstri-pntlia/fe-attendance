import type { IsoDate, IsoDateTime } from '@/core/types/api'
import type { Department } from '@/data/models/department.model'

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE'

export interface EmployeeSummary {
  id: string
  employeeNumber: string
  fullName: string
}

export interface Employee {
  id: string
  employeeNumber: string
  fullName: string
  email: string
  phone: string | null
  position: string
  department: Department
  hireDate: IsoDate
  status: EmployeeStatus
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}
