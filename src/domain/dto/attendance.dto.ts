import type { IsoDate, IsoDateTime, PageParams } from '@/core/types/api'
import type { AttendanceStatus } from '@/data/models/attendance.model'

export interface MyAttendanceParams extends PageParams {
  from?: IsoDate
  to?: IsoDate
}

export interface AttendanceListParams extends PageParams {
  from?: IsoDate
  to?: IsoDate
  employeeId?: string
  departmentId?: string
  status?: AttendanceStatus
  search?: string
}

export interface CheckInDto {
  photo: File
  notes?: string
  clientReportedAt?: IsoDateTime
}

export interface CheckOutDto {
  photo: File
}
