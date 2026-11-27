import type { IsoDate, PageParams } from '@/core/types/api'
import type { EmployeeStatus } from '@/data/models/employee.model'

export interface EmployeeListParams extends PageParams {
  search?: string
  departmentId?: string
  status?: EmployeeStatus
}

export interface CreateEmployeeDto {
  employeeNumber: string
  fullName: string
  email: string
  phone?: string | null
  position: string
  departmentId: string
  hireDate: IsoDate
  password: string
}

export type UpdateEmployeeDto = Partial<Omit<CreateEmployeeDto, 'password'>>
