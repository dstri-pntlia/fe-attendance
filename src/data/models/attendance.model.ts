import type { WorkSchedule } from '@/data/models/work-schedule.model'
import type { IsoDate, IsoDateTime } from '@/core/types/api'
import type { Department } from '@/data/models/department.model'
import type { EmployeeSummary } from '@/data/models/employee.model'

export type AttendanceStatus = 'ON_TIME' | 'LATE'

export type AttendancePhotoType = 'checkin' | 'checkout'

export interface Attendance {
  id: string
  workDate: IsoDate
  checkInAt: IsoDateTime
  checkOutAt: IsoDateTime | null
  status: AttendanceStatus
  notes: string | null
  photoUrl: string
  employee?: EmployeeSummary & { department: Department }
}

export interface TodayAttendance {
  workDate: IsoDate
  checkedIn: boolean
  attendance: Attendance | null
  /** null: the department has no schedule, so the default start time applies on every day. */
  workSchedule: WorkSchedule | null
  isWorkDay: boolean
}

export interface AttendanceSummary {
  date: IsoDate
  activeEmployees: number
  checkedIn: number
  onTime: number
  late: number
  notCheckedIn: number
}
